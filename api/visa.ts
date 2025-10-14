import type { VercelRequest, VercelResponse } from '@vercel/node';

const GITHUB_RAW_BASE = process.env.GH_RAW_BASE || 'https://raw.githubusercontent.com/Paxica/visa-eligibility-engine/main';

let cache: Record<string, any> = {};
let cacheTime = 0;

async function fetchJSON(path: string) {
  const now = Date.now();
  const key = `__${path}`;
  if (cache[key] && now - cacheTime < 5 * 60 * 1000) return cache[key];

  const res = await fetch(`${GITHUB_RAW_BASE}${path}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`GitHub fetch failed ${path}: ${res.status}`);
  const data = await res.json();
  cache[key] = data;
  cacheTime = now;
  return data;
}

function matches(input: any, cond: any) {
  const inList = (v?: string, arr?: string[]) => !arr || arr.length === 0 || (v && arr.includes(v));
  return inList(input.citizenship, cond.citizenship)
      && inList(input.residence,   cond.residence)
      && inList(input.destination, cond.destination)
      && inList(input.purpose,     cond.purpose)
      && inList(input.passport_type ?? 'ORDINARY', cond.passport_type);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const action = req.query.action;

    if (req.method === 'GET' && action === 'lookups') {
      const [countries, purposes, passports] = await Promise.all([
        fetchJSON('/data/lookups/countries.json'),
        fetchJSON('/data/lookups/purposes.json'),
        fetchJSON('/data/lookups/passport_types.json'),
      ]);
      return res.status(200).json({ countries, purposes, passports });
    }

    if (req.method === 'POST' && action === 'eligibility') {
      const input = req.body;
      const rules = await fetchJSON('/data/rules/rules.v1.json');

      let result: any = { requires_visa: false, notes: '' };
      for (const r of rules.sort((a: any, b: any) => (a.priority ?? 999) - (b.priority ?? 999))) {
        if (matches(input, r.condition_json)) {
          result = r.outcome_json;
          break;
        }
      }

      return res.status(200).json({ input, ...result });
    }

    res.status(404).json({ error: 'Not found' });
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'Server error' });
  }
}
