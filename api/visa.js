// api/visa.js — RAW first if public, else GitHub API with PAT (private repos)
const RAW_BASE_DEFAULT = "https://raw.githubusercontent.com/Paxica/visa-eligibility-engine/main/visa-engine";
const RAW_BASE = (process.env.GH_RAW_BASE || RAW_BASE_DEFAULT).replace(/\/+$/, "");

const GH_OWNER = process.env.GITHUB_OWNER || "Paxica";
const GH_REPO = process.env.GITHUB_REPO || "visa-eligibility-engine";
const GH_REF = process.env.GITHUB_REF || "main";
const GH_BASE_PATH = (process.env.GITHUB_BASE_PATH || "visa-engine").replace(/\/+$/, "");
const GH_TOKEN = process.env.GITHUB_TOKEN || "";

async function readJsonOrText(r) {
  const text = await r.text();
  try {
    return { ok: true, json: text ? JSON.parse(text) : {} };
  } catch {
    return { ok: false, text };
  }
}

async function githubFetchJson(githubUrl, headers) {
  const r = await fetch(githubUrl, { headers, cache: "no-store" });
  if (!r.ok) {
    const detail = await readJsonOrText(r);
    const detailText = detail.ok ? JSON.stringify(detail.json) : detail.text;
    throw new Error(`GitHub API ${r.status} for ${githubUrl}${detailText ? `: ${detailText}` : ""}`);
  }
  const data = await r.json();
  return { data };
}

function rawUrl(path) {
  return `${RAW_BASE}/${path.replace(/^\/+/, "")}`;
}

async function fetchViaRaw(path) {
  const url = rawUrl(path);
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) {
    const detail = await readJsonOrText(r);
    const detailText = detail.ok ? JSON.stringify(detail.json) : detail.text;
    const err = new Error(`RAW ${r.status}${detailText ? `: ${detailText}` : ""}`);
    err.status = r.status;
    err.url = url;
    throw err;
  }
  return r.json();
}

async function fetchViaGithubAPI(path) {
  const contentPath = `${GH_BASE_PATH}/${path.replace(/^\/+/, "")}`;
  const githubUrl = `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/contents/${contentPath}?ref=${encodeURIComponent(GH_REF)}`;
  const headers = { Accept: "application/vnd.github+json" };
  if (GH_TOKEN) headers.Authorization = `Bearer ${GH_TOKEN}`;

  const { data } = await githubFetchJson(githubUrl, headers);

  // Contents API:
  // - directory => array
  // - file => object with { content: "base64..." }
  if (Array.isArray(data)) {
    // directory listing
    return data;
  }

  if (data && typeof data === "object" && typeof data.content === "string") {
    // file content
    const txt = Buffer.from(data.content, "base64").toString("utf8");
    return JSON.parse(txt);
  }

  // This is the important part: show what we actually got
  throw new Error(
    `Unexpected GitHub API response shape: ${JSON.stringify(data).slice(0, 300)}`
  );
}


let cache = {}, cacheTime = 0;
async function getJSON(path) {
  const now = Date.now(), key = `__${path}`;
  if (cache[key] && now - cacheTime < 5 * 60 * 1000) return cache[key];

  // If token exists, prefer API (works for private repos).
  if (GH_TOKEN) {
    const data = await fetchViaGithubAPI(path);
    cache[key] = data; cacheTime = now; return data;
  }

  // Otherwise try RAW (public).
  try {
    const data = await fetchViaRaw(path);
    cache[key] = data; cacheTime = now; return data;
  } catch (e) {
    // For safety, if RAW 404s and token exists, fall back to API.
    if ((e && e.status === 404) && GH_TOKEN) {
      const data = await fetchViaGithubAPI(path);
      cache[key] = data; cacheTime = now; return data;
    }
    throw new Error(`GitHub fetch failed ${e.url || path}: ${e.status || e}`);
  }
}

const inList = (v, arr) => !arr || arr.length === 0 || (v && arr.includes(v));
const matches = (input, cond) =>
  inList(input.nationality, cond.nationality) &&
  inList(input.residence,   cond.residence) &&
  inList(input.destination, cond.destination);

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
      const [countries] = await Promise.all([
        getJSON("/data/lookups/countries.json"),
      ]);
      return res.status(200).json({
        fields: [
          { key: "residence", label: "Residence" },
          { key: "nationality", label: "Nationality" },
          { key: "destination", label: "Destination" }
        ],
        countries,
        source: GH_TOKEN ? "github-api" : "raw",
        base: GH_TOKEN
          ? `${GH_OWNER}/${GH_REPO}@${GH_REF}/${GH_BASE_PATH}`
          : RAW_BASE
      });
    }

    if (action === "eligibility" && req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      const missingFields = ["residence", "nationality", "destination"].filter(
        (field) => !body || !body[field]
      );
      if (missingFields.length) {
        return res.status(400).json({
          error: `Missing required fields: ${missingFields.join(", ")}`
        });
      }
      const rules = await getJSON("/data/rules/rules.v1.json");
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
