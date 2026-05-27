// api/visa.js — RAW first if public, else GitHub API with PAT (private repos)
const RAW_BASE_DEFAULT = "https://raw.githubusercontent.com/Paxica/visa-eligibility-engine/main/visa-engine";
const RAW_BASE = (process.env.GH_RAW_BASE || RAW_BASE_DEFAULT).replace(/\/+$/, "");

const GH_OWNER = process.env.GITHUB_OWNER || "Paxica";
const GH_REPO = process.env.GITHUB_REPO || "visa-eligibility-engine";
const GH_REF = process.env.GITHUB_REF || "main";
const GH_BASE_PATH = (process.env.GITHUB_BASE_PATH || "visa-engine").replace(/\/+$/, "");
const GH_TOKEN = process.env.GITHUB_TOKEN || "";
const crypto = require("crypto");

async function readJsonOrText(r) {
  const text = await r.text();
  try {
    return { ok: true, json: text ? JSON.parse(text) : {} };
  } catch {
    return { ok: false, text };
  }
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

function describeGithubApiIssue({ status, apiUrl, json, text, parsedOk }) {
  const message = json?.message;
  if (status === 403 && typeof message === "string") {
    if (message.toLowerCase().includes("rate limit")) {
      return `Rate limited (very common): ${JSON.stringify({ message })}`;
    }
    if (message.toLowerCase().includes("requires authentication")) {
      return `Forbidden / requires auth: ${JSON.stringify({ message })}`;
    }
  }
  if (status === 404 && typeof message === "string" && message.toLowerCase().includes("not found")) {
    return `Not found (wrong URL/path/branch): ${JSON.stringify({ message })}`;
  }
  if (!parsedOk && typeof text === "string") {
    const trimmed = text.trim();
    if (trimmed.startsWith("<!DOCTYPE") || trimmed.startsWith("<html")) {
      return "Returned HTML instead of JSON (bad URL or redirect)";
    }
  }
  if (parsedOk) {
    if (Array.isArray(json)) {
      return "GitHub Contents API shape mismatch (expects a file but got a directory array)";
    }
    if (json && !json.content && json.type === "dir") {
      return "GitHub Contents API shape mismatch (expects a file but got a directory object)";
    }
  }
  return `GitHub API ${status} for ${apiUrl}${message ? `: ${message}` : ""}`;
}

async function fetchViaGithubAPI(path) {
  const contentPath = `${GH_BASE_PATH}/${path.replace(/^\/+/, "")}`;
  const apiUrl = `https://api.github.com/repos/${GH_OWNER}/${GH_REPO}/contents/${contentPath}?ref=${encodeURIComponent(GH_REF)}`;
  const headers = { Accept: "application/vnd.github+json" };
  if (GH_TOKEN) headers.Authorization = `Bearer ${GH_TOKEN}`;

  const r = await fetch(apiUrl, { headers, cache: "no-store" });
  const bodyText = await r.text();
  let parsedOk = false;
  let json = null;
  try {
    json = bodyText ? JSON.parse(bodyText) : {};
    parsedOk = true;
  } catch {
    parsedOk = false;
  }

  if (!r.ok) {
    const issue = describeGithubApiIssue({
      status: r.status,
      apiUrl,
      json,
      text: bodyText,
      parsedOk
    });
    throw new Error(issue);
  }

  if (!parsedOk) {
    const issue = describeGithubApiIssue({
      status: r.status,
      apiUrl,
      json,
      text: bodyText,
      parsedOk
    });
    throw new Error(issue);
  }

  if (!json?.content || json.encoding !== "base64") {
    if (json?.download_url) {
      const rawResponse = await fetch(json.download_url, { cache: "no-store" });
      if (!rawResponse.ok) {
        const rawIssue = describeGithubApiIssue({
          status: rawResponse.status,
          apiUrl: json.download_url,
          json: null,
          text: await rawResponse.text(),
          parsedOk: false
        });
        throw new Error(rawIssue);
      }
      return rawResponse.json();
    }
    const issue = describeGithubApiIssue({
      status: r.status,
      apiUrl,
      json,
      text: bodyText,
      parsedOk
    });
    throw new Error(issue);
  }
  const txt = Buffer.from(json.content, "base64").toString("utf8");
  return JSON.parse(txt);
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

function buildSelectionCode(input) {
  const normalized = [input.nationality, input.residence, input.destination].join("|");
  const digest = crypto.createHash("sha256").update(normalized).digest("hex");
  return `VE-${digest.slice(0, 10).toUpperCase()}`;
}

module.exports = async (req, res) => {
  setCors(res);
  if (req.method === "OPTIONS") return res.status(204).end();

  try {
    const action = req.query.action || (req.method === "GET" ? "lookups" : "");

    if (action === "lookups") {
      const lang = (req.query.lang || "en").toLowerCase();
      const [rawCountries] = await Promise.all([
        getJSON("/data/lookups/countries.json"),
      ]);
      const langLabels = {
        sr: { residence: "Zemlja boravka", nationality: "Državljanstvo", destination: "Odredište" },
        mk: { residence: "Zemja na zhiveenje", nationality: "Drzhavjanstvo", destination: "Destinacija" },
        ka: { residence: "საცხოვრებელი ქვეყანა", nationality: "მოქალაქეობა", destination: "დანიშნულება" },
        sq: { residence: "Vendi i qëndrimit", nationality: "Shtetësia", destination: "Destinacioni" },
      };
      const nameField = `name_${lang}`;
      const countries = (lang !== "en" && langLabels[lang])
        ? rawCountries.map((c) => ({ code: c.code, name: c[nameField] || c.name }))
        : rawCountries.map(({ code, name }) => ({ code, name }));
      const labels = langLabels[lang] || { residence: "Residence", nationality: "Nationality", destination: "Destination" };
      return res.status(200).json({
        fields: [
          { key: "residence", label: labels.residence },
          { key: "nationality", label: labels.nationality },
          { key: "destination", label: labels.destination }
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
      return res.status(200).json({
        input: body,
        selection_summary: {
          nationality: body.nationality,
          residence: body.residence,
          destination: body.destination
        },
        selection_code: buildSelectionCode(body),
        ...result
      });
    }

    return res.status(200).json({ ok: true, hint: "Use ?action=lookups (GET) or ?action=eligibility (POST)" });
  } catch (e) {
    return res.status(500).json({ error: String(e?.message || e) });
  }
};
