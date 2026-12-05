// Shared Gemini caller with API-key failover.
// Keys are read from (in order): GEMINI_API_KEY, GEMINI_API_KEY_FALLBACK,
// and GEMINI_API_KEYS (comma-separated extras). If a key is expired, invalid,
// out of quota, or blocked, the next key is tried automatically.

const BAD_KEY_COOLDOWN_MS = 10 * 60 * 1000;
const badUntil = new Map(); // key -> timestamp until which we skip it

export function getKeys() {
  const raw = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_FALLBACK,
    ...(process.env.GEMINI_API_KEYS || '').split(','),
  ];
  const seen = new Set();
  const out = [];
  for (const k of raw) {
    const key = (k || '').trim();
    if (key && !seen.has(key)) {
      seen.add(key);
      out.push(key);
    }
  }
  return out;
}

// True when a failed response means "this key is the problem" (try the next one).
function isKeyProblem(status, bodyText) {
  if (status === 401 || status === 403 || status === 429) return true;
  if (status === 400 && /api key|API_KEY|expired|invalid/i.test(bodyText)) return true;
  return false;
}

// POSTs `body` to the Gemini model's generateContent, failing over across keys.
// Returns { ok:true, data } or { ok:false, status, detail, noKey }.
export async function callGemini(model, body) {
  const keys = getKeys();
  if (!keys.length) return { ok: false, noKey: true, status: 503, detail: 'No GEMINI_API_KEY configured' };

  const now = Date.now();
  // Healthy keys first, recently-bad keys last (still tried as a last resort).
  const ordered = [...keys].sort((a, b) => (badUntil.get(a) > now ? 1 : 0) - (badUntil.get(b) > now ? 1 : 0));

  let last = { ok: false, status: 502, detail: 'Gemini request failed' };
  for (const key of ordered) {
    let res;
    try {
      res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify(body),
        }
      );
    } catch (err) {
      last = { ok: false, status: 502, detail: String(err.message || err) };
      continue; // network error: try the next key anyway
    }
    if (res.ok) {
      badUntil.delete(key);
      return { ok: true, data: await res.json() };
    }
    const text = (await res.text()).slice(0, 300);
    last = { ok: false, status: res.status, detail: text };
    if (isKeyProblem(res.status, text)) {
      badUntil.set(key, Date.now() + BAD_KEY_COOLDOWN_MS);
      continue;
    }
    if (res.status >= 500) continue;
    break; // a request problem (not the key): another key won't help
  }
  return last;
}
