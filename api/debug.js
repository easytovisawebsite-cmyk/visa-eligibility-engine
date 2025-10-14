const RAW = (process.env.GH_RAW_BASE || "MISSING").replace(/\/+$/, "");
const url = `${RAW}/data/lookups/countries.json`;
module.exports = async (req, res) => {
  let status=null, ok=false, body=null, err=null;
  try { const r = await fetch(url); status=r.status; ok=r.ok; body = ok? await r.json(): await r.text(); }
  catch (e){ err=String(e?.message||e); }
  res.setHeader("Access-Control-Allow-Origin","*");
  res.status(200).json({ env_GH_RAW_BASE: RAW, computed_url: url, ok, status, sample: ok? body: err||body });
};
