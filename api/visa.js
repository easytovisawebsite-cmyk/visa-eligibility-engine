// api/visa.js
const RAW_BASE_DEFAULT = "https://raw.githubusercontent.com/Paxica/visa-eligibility-engine/main/visa-engine";
const RAW_BASE = (process.env.GH_RAW_BASE || RAW_BASE_DEFAULT).replace(/\/+$/, "");

const GH_OWNER = process.env.GITHUB_OWNER || "Paxica";
const GH_REPO = process.env.GITHUB_REPO || "visa-eligibility-engine";
const GH_REF = process.env.GITHUB_REF || "main";
const GH_BASE_PATH = (process.env.GITHUB_BASE_PATH || "visa-engine").replace(/\/+$/, "");
const GH_TOKEN = process.env.GITHUB_TOKEN || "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";

function fullRaw(p) {
  return `${RAW_BASE}/${p.replace(/^\/+/, "")}`;
}

async function fetchViaRaw(url) {
  const r = await fetch(url, { cache: "no-store" });
  if (r.ok) return r.json();
  const err = new Error(`RAW ${r.status}`);
  err.status = r.status;
  throw err;
}

async function fetchViaGithubAPI(path) {
  const contentPath = `${GH_BASE_PATH}/${path.replace(/^\/+/, "")}`;
  const apiUrl = `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/contents/${contentPath}?ref=${encodeURIComponent(GH_REF)}`;

  const r = await fetch(apiUrl, {
    headers: GH_TOKEN ? { Authorization: `Bearer ${GH_TOKEN}`, Accept: "application/vnd.github+json" } : { Accept: "application/vnd.github+json" },
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`GitHub API ${r.status} for ${apiUrl}`);
  const data = await r.json(); // { content: base64, encoding: 'base64', ... }
  if (!data.content || data.encoding !== "base64") throw new Error("Unexpected GitHub API response");
  const json = Buffer.from(data.content, "base64").toString("utf8");
  return JSON.parse(json);
}

let cache = {}, cacheTime = 0;
async function fetchJSON(path) {
  const now = Date.now(), key = `__${path}`;
  if (cache[key] && now - cacheTime < 5 * 60 * 1000) return cache[key];

  const rawURL = fullRaw(path);
  try {
    const data = await fetchViaRaw(rawURL);
    cache[key] = data; cacheTime = now; return data;
  } catch (e) {
    // If RAW 404s (likely private), fall back to API (requires token)
    if ((e && e.status === 404) || GH_TOKEN) {
      const data = await fetchViaGithubAPI(path);
      cache[key] = data; cacheTime = now; return data;
    }
    throw new Error(`GitHub fetch failed ${rawURL}: ${e?.status || e}`);
  }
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
      return res.status(200).json({
        countries, purposes, passports,
        source: GH_TOKEN ? "github-api" : "raw",
        base: GH_TOKEN ? `${GH_OWNER}/${GH_REPO}@${GH_REF}/${GH_BASE_PATH}` : RAW_BASE
      });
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

    return res.status(200).json({ ok: true, hint: "Use ?action=lookups (GET) or ?action=eligibility (POST)" });
  } catch (e) {
    return res.status(500).json({ error: String(e?.message || e) });
  }
};
