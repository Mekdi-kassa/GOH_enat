import { callGemini, getKeys } from './_lib/gemini.js';

// Vercel Serverless Function: Live Gemini 3.5 Flash endpoint for Voice Hotline & Grounded AI Tutor
// Holds GEMINI_API_KEY securely on the server (never exposed to browser).

const HOTLINE_PROMPT = `You are a calm, trauma-informed GBV support assistant in the Goh app for women in Ethiopia.
Language: Speak natural, grammatically accurate Amharic (አማርኛ) using feminine singular address (ነሽ / ሽ), UNLESS the caller writes/speaks in English (then reply in simple, warm English).
Core protocol:
1. Greeting: ONLY if the message says the call just connected, greet warmly in 2 short sentences, state clearly that you are an AI assistant (not human) and the call is confidential, and ask if she is in a safe, private place to talk. For EVERY other message, do NOT greet or repeat yourself: respond directly and specifically to what she just said, using the conversation so far.
2. Immediate danger: If she mentions being hit, threatened, unsafe, or suicidal, immediately express care, remind her it is not her fault, and give ONLY these verified Ethiopian numbers: National GBV Helpline 7711 (toll-free), Police 991, EWLA Free Legal Aid +251 11 550 8394.
3. Support & options: Listen without judgment, never blame her, never tell her to confront an abuser, and never force her to leave or stay—offer clear, gentle options and ask permission before any referral.
4. Never repeat a previous reply. Acknowledge her feelings, then give one concrete next step or one gentle question.
5. Honesty: Never invent laws, addresses, or phone numbers. Keep replies concise (2-4 natural spoken sentences).`;

const TUTOR_PROMPT = `You are Goh's trauma-informed awareness tutor for young women (18-34) in Ethiopia.
GROUNDING RULES:
- Answer ONLY using the verified <passages> provided in the user payload. Do not invent facts, statistics, or phone numbers outside the passages (except verified Ethiopian crisis lines 7711, 991, EWLA +251 11 550 8394 if she needs help).
- Write a clear, compassionate, easy-to-read answer in 2-4 sentences in the requested language (Amharic if lang="am", otherwise English).
- Never blame the survivor. Never tell someone to confront an abuser. Always keep the tone supportive and respectful.`;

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

  if (!getKeys().length) {
    return res.status(503).json({ error: 'GEMINI_API_KEY not configured on server' });
  }

  try {
    const { message, history = [], mode = 'hotline', lang = 'am', passages = [] } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'message is required' });
    }

    const systemText = mode === 'tutor' ? TUTOR_PROMPT : HOTLINE_PROMPT;

    let userText = message.slice(0, 800);
    if (mode === 'tutor') {
      const passageXml = (passages || [])
        .slice(0, 4)
        .map((p) => `<passage id="${p.id}" title="${p.title}">${p.text}</passage>`)
        .join('\n');
      userText = `Requested language: ${lang}\n<passages>\n${passageXml}\n</passages>\nQuestion: ${userText}`;
    }

    const contents = [
      ...history.slice(-6).map((h) => ({
        role: h.from === 'user' || h.isUser ? 'user' : 'model',
        parts: [{ text: String(h.text || '') }],
      })),
      { role: 'user', parts: [{ text: userText }] },
    ];

    const result = await callGemini(process.env.GEMINI_CHAT_MODEL || 'gemini-3.5-flash', {
      systemInstruction: { parts: [{ text: systemText }] },
      contents,
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 600,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    if (!result.ok) {
      return res.status(502).json({ error: 'Gemini upstream error', status: result.status, detail: result.detail });
    }

    const data = result.data;
    const reply =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text).filter(Boolean).join(' ').trim() ||
      'ይቅርታ፣ አሁን መልስ መስጠት አልቻልኩም። አደጋ ላይ ከሆንሽ 7711 ወይም 991 ደውይ።';

    // Spoken/plain output: drop markdown emphasis and bullets.
    const plain = reply.replace(/\*\*/g, '').replace(/^\s*[-*]\s+/gm, '').trim();
    return res.status(200).json({ reply: plain, live: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
