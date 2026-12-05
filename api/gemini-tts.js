import { callGemini, getKeys } from './_lib/gemini.js';

// Vercel Serverless Function: Real Amharic & English Speech via Gemini TTS
// Wraps 24 kHz 16-bit mono PCM in a 44-byte WAV header for instant browser playback.

function buildWav(pcmBuffer, sampleRate = 24000) {
  const header = Buffer.alloc(44);
  const dataSize = pcmBuffer.length;
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(1, 22); // Mono
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28); // Byte rate
  header.writeUInt16LE(2, 32); // Block align
  header.writeUInt16LE(16, 34); // Bits per sample
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, pcmBuffer]);
}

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
    return res.status(503).json({ error: 'GEMINI_API_KEY not configured' });
  }

  try {
    const { text, voice = 'Kore' } = req.body || {};
    const clean = String(text || '').trim().slice(0, 600);
    if (!clean) {
      return res.status(400).json({ error: 'text is required' });
    }

    const allowedVoices = ['Kore', 'Aoede', 'Charon', 'Fenrir', 'Puck'];
    const safeVoice = allowedVoices.includes(voice) ? voice : 'Kore';

    const isAmharic = /[ሀ-፿]/.test(clean);
    const prompt = isAmharic
      ? `Read the following Amharic (አማርኛ) text aloud, slowly and warmly, exactly as written: ${clean}`
      : `Read the following text aloud, slowly and warmly, exactly as written: ${clean}`;
    const model = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';

    const body = (text) => ({
      contents: [{ parts: [{ text }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: safeVoice } } },
      },
    });

    // The TTS model sometimes returns no audio (finishReason OTHER), especially for
    // very short or instruction-style text. Retry with simpler prompts before giving up.
    const attempts = isAmharic
      ? [prompt, `Say warmly in Amharic: ${clean}`, clean.length < 12 ? `${clean} ${clean}`.trim() : clean]
      : [prompt, clean];

    let data = null;
    let audioPart = null;
    let lastFail = null;
    for (const text of attempts) {
      const result = await callGemini(model, body(text));
      if (!result.ok) {
        lastFail = result;
        break; // key/quota/request problem: callGemini already tried every key
      }
      const parts = result.data?.candidates?.[0]?.content?.parts || [];
      const part = parts.find((p) => p?.inlineData?.data);
      if (part) {
        data = result.data;
        audioPart = part;
        break;
      }
      lastFail = { ok: false, status: 502, detail: JSON.stringify(result.data).slice(0, 300) };
    }

    if (!audioPart) {
      const st = lastFail?.status === 429 ? 429 : 502;
      return res.status(st).json({ error: 'Gemini TTS error', status: lastFail?.status, detail: lastFail?.detail });
    }

    const b64 = audioPart.inlineData.data;

    const rateMatch = /rate=(\d+)/i.exec(audioPart.inlineData.mimeType || '');
    const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
    const pcm = Buffer.from(b64, 'base64');
    const wav = buildWav(pcm, sampleRate);
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(wav);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
