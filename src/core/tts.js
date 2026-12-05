// Central text-to-speech controller.
// - Gemini TTS (/api/gemini-tts) first, browser speechSynthesis as fallback.
// - One request at a time: a newer call or stopSpeech() invalidates older ones,
//   so stale audio can never play over newer audio.
// - stopSpeech() always fires the pending onEnd exactly once, so UI "loading"
//   flags never get stuck.
// - Exposes status (idle | loading | playing | paused) via useTts().
import { useSyncExternalStore } from 'react';

const MAX_CHUNK = 480; // server accepts up to 600 chars
const CACHE_LIMIT = 30;

let snapshot = { status: 'idle', error: null };
const listeners = new Set();

let reqId = 0;
let controller = null;
let audio = null;
let usingSynth = false;
let pendingEnd = null;
let resolvePlayback = null;

const cache = new Map(); // key -> blob url (LRU by insertion order)

function setSnapshot(patch) {
  const next = { ...snapshot, ...patch };
  if (next.status === snapshot.status && next.error === snapshot.error) return;
  snapshot = next;
  listeners.forEach((fn) => fn());
}

export function subscribeTts(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getTtsSnapshot() {
  return snapshot;
}

export function useTts() {
  return useSyncExternalStore(subscribeTts, getTtsSnapshot, getTtsSnapshot);
}

export function clearTtsError() {
  setSnapshot({ error: null });
}

export function isSpeechSupported() {
  return typeof window !== 'undefined';
}

function teardown() {
  reqId += 1;
  if (controller) {
    controller.abort();
    controller = null;
  }
  if (audio) {
    audio.onended = null;
    audio.onerror = null;
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch {
      // ignore
    }
    audio = null;
  }
  if (usingSynth && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  usingSynth = false;
  if (resolvePlayback) {
    const r = resolvePlayback;
    resolvePlayback = null;
    r(false);
  }
}

export function stopSpeech() {
  const cb = pendingEnd;
  pendingEnd = null;
  teardown();
  setSnapshot({ status: 'idle' });
  if (cb) cb();
}

export function pauseSpeech() {
  if (snapshot.status !== 'playing') return;
  if (audio) audio.pause();
  else if (usingSynth) window.speechSynthesis.pause();
  setSnapshot({ status: 'paused' });
}

export function resumeSpeech() {
  if (snapshot.status !== 'paused') return;
  if (audio) {
    audio.play().catch(() => stopSpeech());
  } else if (usingSynth) {
    window.speechSynthesis.resume();
  }
  setSnapshot({ status: 'playing' });
}

function chunkText(text) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= MAX_CHUNK) return clean ? [clean] : [];
  const sentences = clean.match(/[^.!?።፧!?]+[.!?።፧!?]*\s*/g) || [clean];
  const chunks = [];
  let cur = '';
  for (const s of sentences) {
    if ((cur + s).length > MAX_CHUNK && cur) {
      chunks.push(cur.trim());
      cur = '';
    }
    if (s.length > MAX_CHUNK) {
      for (let i = 0; i < s.length; i += MAX_CHUNK) chunks.push(s.slice(i, i + MAX_CHUNK).trim());
    } else {
      cur += s;
    }
  }
  if (cur.trim()) chunks.push(cur.trim());
  return chunks;
}

async function getAudioUrl(text, voice, signal) {
  const key = `${voice}|${text}`;
  if (cache.has(key)) {
    const url = cache.get(key);
    cache.delete(key);
    cache.set(key, url);
    return url;
  }
  const res = await fetch('/api/gemini-tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice }),
    signal,
  });
  const type = res.headers.get('content-type') || '';
  if (!res.ok || !type.startsWith('audio/')) {
    let detail = '';
    try {
      detail = (await res.text()).slice(0, 200);
    } catch {
      // ignore
    }
    const err = new Error(`TTS HTTP ${res.status}`);
    err.status = res.status;
    err.detail = detail;
    throw err;
  }
  const url = URL.createObjectURL(await res.blob());
  cache.set(key, url);
  if (cache.size > CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    URL.revokeObjectURL(cache.get(oldest));
    cache.delete(oldest);
  }
  return url;
}

function playUrl(url, id) {
  return new Promise((resolve) => {
    if (id !== reqId) return resolve(false);
    const el = new Audio(url);
    audio = el;
    resolvePlayback = resolve;
    el.onended = () => {
      resolvePlayback = null;
      resolve(true);
    };
    el.onerror = () => {
      resolvePlayback = null;
      resolve(false);
    };
    el.play().then(
      () => {
        if (id === reqId && snapshot.status !== 'paused') setSnapshot({ status: 'playing' });
      },
      (err) => {
        resolvePlayback = null;
        if (err && err.name === 'NotAllowedError') setSnapshot({ error: 'autoplay_blocked' });
        resolve(false);
      }
    );
  });
}

function findVoice(langPrefix) {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  return voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(langPrefix)) || null;
}

function synthChunk(text, lang, id) {
  return new Promise((resolve) => {
    if (id !== reqId || typeof window === 'undefined' || !('speechSynthesis' in window)) return resolve(false);
    const prefix = lang === 'am' ? 'am' : lang === 'om' ? 'om' : lang === 'ti' ? 'ti' : 'en';
    const voice = findVoice(prefix);
    if (!voice && prefix !== 'en') {
      if (!snapshot.error) setSnapshot({ error: 'no_voice' });
      return resolve(false);
    }
    const utter = new SpeechSynthesisUtterance(text);
    if (voice) utter.voice = voice;
    utter.lang = voice ? voice.lang : 'en-US';
    utter.rate = 0.95;
    usingSynth = true;
    resolvePlayback = resolve;
    utter.onend = () => {
      resolvePlayback = null;
      resolve(true);
    };
    utter.onerror = () => {
      resolvePlayback = null;
      resolve(false);
    };
    window.speechSynthesis.speak(utter);
    setSnapshot({ status: 'playing' });
  });
}

async function playChunk(text, lang, voice, id, signal) {
  if (navigator.onLine) {
    try {
      const url = await getAudioUrl(text, voice, signal);
      if (id !== reqId) return false;
      if (await playUrl(url, id)) return true;
      if (id !== reqId) return false;
    } catch (err) {
      if (err && err.name === 'AbortError') return false;
      console.warn('[tts] Gemini TTS failed, using fallback:', err?.message, err?.detail || '');
      if (id === reqId) setSnapshot({ error: err?.status === 503 ? 'no_key' : 'tts_failed' });
    }
  }
  if (id !== reqId || snapshot.error === 'autoplay_blocked') return false;
  return synthChunk(text, lang, id);
}

// Speaks text (long text is split into chunks and played in sequence).
// Resolves to true if any audio played. `onEnd` is called exactly once when
// playback finishes, fails, or is stopped.
export async function speakText(text, lang = 'en', onEnd, voice = 'Kore') {
  if (typeof window === 'undefined' || !text) {
    if (onEnd) onEnd();
    return false;
  }
  stopSpeech();
  const id = reqId + 1;
  reqId = id;
  const ctrl = new AbortController();
  controller = ctrl;
  pendingEnd = onEnd || null;
  setSnapshot({ status: 'loading', error: null });

  let played = false;
  for (const chunk of chunkText(String(text))) {
    if (id !== reqId) return played;
    const ok = await playChunk(chunk, lang, voice, id, ctrl.signal);
    if (id !== reqId) return played;
    if (!ok) break;
    played = true;
    if (snapshot.status === 'playing') setSnapshot({ status: 'loading' });
  }

  if (id === reqId) {
    const cb = pendingEnd;
    pendingEnd = null;
    audio = null;
    usingSynth = false;
    controller = null;
    setSnapshot({ status: 'idle' });
    if (cb) cb();
  }
  return played;
}
