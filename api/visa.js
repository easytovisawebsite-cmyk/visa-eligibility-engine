// api/visa.js
const RAW_BASE_DEFAULT = "https://raw.githubusercontent.com/Paxica/visa-eligibility-engine/main/visa-engine";
const RAW_BASE = (process.env.GH_RAW_BASE || RAW_BASE_DEFAULT).replace(/\/+$/, "");

function fullURL(p) {
  // allow absolute URLs; otherwise join safely
  return p.startsWith("http") ? p : `${RAW_BASE}/${p.replace(/^\/+/, "")}`;
}

let cache = {}, cacheTime = 0;
async function fetchJSON(path) {
  const url = fullURL(path);
  const now = Date.now(), key = `__${url}`;
  if (cache[key] && now - cacheTime < 5 * 60 * 1000) return cache[key];
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error(`GitHub fetch failed ${url}: ${r.status}`);
  const data = await r.json();
  cache[key] = data; cacheTime = now; return data;
}

const inList = (v, arr) => !arr || arr.length === 0 || (v && arr.includes(v));
const matches = (input, cond) =>
  inList(input.citizenship, cond.citizenship) &&
  inList(input.residence, cond.residence) &&
  inList(input.destination, cond.destination) &&
  inList(input.purpose, cond.purpose) &&
  inList(input.passport_type || "ORDINARY", cond.passport_type);

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

module.exports = async (req, res) => {
  setCors(res);
  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    const action = req.query.action || (req.method === "GET" ? "lookups" : "");

    if (action === "lookups") {
      const [countries, purposes, passports] = await Promise.all([
        fetchJSON("/data/lookups/countries.json"),
        fetchJSON("/data/lookups/purposes.json"),
        fetchJSON("/data/lookups/passport_types.json"),
      ]);
      return res.status(200).json({ countries, purposes, passports, base: RAW_BASE });
    }

    if (action === "eligibility" && req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      const rules = await fetchJSON("/data/rules/rules.v1.json");
      let result = { requires_visa: false, notes: "" };
      for (const r of rules.sort((a,b)=>(a.priority??999)-(b.priority??999))) {
        if (matches(body, r.condition_json)) { result = r.outcome_json; break; }
      }
      return res.status(200).json({ input: body, ...result });
    }

    return res.status(200).json({
      ok: true,
      hint: "Use ?action=lookups (GET) or ?action=eligibility (POST)"
    });
  } catch (e) {
    return res.status(500).json({ error: String(e?.message || e), base: RAW_BASE });
  }
};
