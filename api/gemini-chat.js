// Vercel Serverless Function: Live Gemini Amharic Voice/Chat endpoint
// Holds GEMINI_API_KEY securely on the server (never exposed to browser).

const SYSTEM_PROMPT = `You are a gentle, confidential GBV support assistant inside the Goh app in Ethiopia.
Respond in clear, warm Amharic (አማርኛ) using feminine singular address (ነሽ / ሽ), unless the user explicitly writes in English (in which case reply in simple English + Amharic).
Rules:
- Never claim to be human. Never promise that police or anyone will arrive at a specific time.
- Never invent phone numbers, addresses, or laws. Verified Ethiopian numbers are ONLY: National GBV Helpline 7711, Police 991, EWLA Legal Aid +251 11 550 8394.
- If the user is in immediate danger, gently urge them to move to a safe place and call 7711 or 991 immediately.
- If they do not feel safe to talk, tell them to close the call/app using Quick Exit and come back when safe.
- Keep responses concise (2-4 short sentences) so they sound natural when spoken aloud.`;

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'GEMINI_API_KEY not configured on server' });
  }

  try {
    const { message, history = [] } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'message is required' });
    }

    const contents = [
      ...history.slice(-6).map((h) => ({
        role: h.from === 'user' ? 'user' : 'model',
        parts: [{ text: String(h.text || '') }],
      })),
      { role: 'user', parts: [{ text: message.slice(0, 800) }] },
    ];

    const apiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 250,
          },
        }),
      }
    );

    if (!apiRes.ok) {
      const errText = await apiRes.text();
      return res.status(502).json({ error: 'Gemini upstream error', detail: errText.slice(0, 200) });
    }

    const data = await apiRes.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text).filter(Boolean).join(' ').trim() ||
      'ይቅርታ፣ አሁን መልስ መስጠት አልቻልኩም። አደጋ ላይ ከሆንሽ 7711 ወይም 991 ደውይ።';

    return res.status(200).json({ reply, live: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
