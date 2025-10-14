// Simple Node.js serverless function for Vercel
const GH_RAW_BASE =
  process.env.GH_RAW_BASE ||
  "https://raw.githubusercontent.com/Paxica/visa-eligibility-engine/main";

let cache = {};
let cacheTime = 0;

async function fetchJSON(path) {
  const now = Date.now();
  const key = `__${path}`;
  if (cache[key] && now - cacheTime < 5 * 60 * 1000) return cache[key];

  const res = await fetch(`${GH_RAW_BASE}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`GitHub fetch failed ${path}: ${res.status}`);
  const data = await res.json();
  cache[key] = data;
  cacheTime = now;
  return data;
}

function matches(input, cond) {
  const inList = (v, arr) => !arr || arr.length === 0 || (v && arr.includes(v));
  return (
    inList(input.citizenship, cond.citizenship) &&
    inList(input.residence, cond.residence) &&
    inList(input.destination, cond.destination) &&
    inList(input.purpose, cond.purpose) &&
    inList(input.passport_type || "ORDINARY", cond.passport_type)
  );
}

// Basic CORS for browser/Framer requests
function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    const action = req.query.action;

    if (req.method === "GET" && action === "lookups") {
      const [countries, purposes, passports] = await Promise.all([
        fetchJSON("visa-engine/data/lookups/countries.json"),
        fetchJSON("visa-engine/data/lookups/purposes.json"),
        fetchJSON("visa-engine/data/lookups/passport_types.json"),
      ]);
      return res.status(200).json({ countries, purposes, passports });
    }

    if (req.method === "POST" && action === "eligibility") {
      const input =
        typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      const rules = await fetchJSON("/data/rules/rules.v1.json");

      let result = { requires_visa: false, notes: "" };
      for (const r of rules.sort(
        (a, b) => (a.priority ?? 999) - (b.priority ?? 999)
      )) {
        if (matches(input, r.condition_json)) {
          result = r.outcome_json;
          break;
        }
      }
      return res.status(200).json({ input, ...result });
    }

    res.status(404).json({ error: "Not found" });
  } catch (e) {
    res.status(500).json({ error: String(e?.message || e) });
  }
}
