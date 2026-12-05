import React, { useState, useEffect, useRef } from 'react';
import {
  Delete,
  Headphones,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Radio,
  Send,
  ShieldAlert,
  Volume2,
} from 'lucide-react';
import { useApp } from '../core/appContext';
import { LANGUAGES, resolveLText } from '../core/i18n';
import { isSpeechSupported, speakText, stopSpeech } from '../core/tts';
import { looksUrgent } from '../core/distressGuard';
import lessonsData from '../data/lessons.json';
import mythsData from '../data/myths.json';
import servicesData from '../data/services.json';

const GREETING_AM =
  'ሰላም። እኔ የኮምፒውተር ረዳት ነኝ፤ ሰው አይደለሁም። ይህ ጥሪ ሚስጥራዊ ነው። አሁን ደህና ነሽ? ለማውራትስ ነፃ ነሽ?';
const NOT_SAFE_AM =
  'ለማውራት ደህንነት ካልተሰማሽ ስልኩን ዝጊው። ደህንነት ሲሰማሽ በሌላ ጊዜ ደግመሽ ደውይ።';
const EMERGENCY_AM =
  'አሁን አደጋ ላይ ከሆንሽ፣ መጀመሪያ እነዚህን የአደጋ ጊዜ ቁጥሮች ደውይ፦ 7711 ወይም 991።';
const CONSENT_ASK_AM =
  'የነገርሽኝን ነገር ያለ ስምሽ ለአንድ ተቆጣጣሪ ወይም አማካሪ ማስተላለፍ እችላለሁ። ይህንን የማደርገው ከፈቀድሽ ብቻ ነው። ትፈቅጃለሽ?';

export function VoicePage() {
  const { lang, tr, setDistressOpen } = useApp();
  const [inCall, setInCall] = useState(false);
  const [liveConnected, setLiveConnected] = useState(false);
  const [cloudLive, setCloudLive] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState([]);
  const [spokenInput, setSpokenInput] = useState('');

  const wsRef = useRef(null);
  const micStreamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const playCtxRef = useRef(null);
  const nextPlayTimeRef = useRef(0);
  const mutedRef = useRef(false);
  const callIdRef = useRef(0);
  const readyRef = useRef(false);
  const connectTimerRef = useRef(null);
  const recRef = useRef(null);
  const activeSourcesRef = useRef([]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    if (!inCall) return;
    const id = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [inCall]);

  useEffect(
    () => () => {
      cleanupLiveAudio();
      stopSpeech();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const stopLiveSources = () => {
    activeSourcesRef.current.forEach((s) => {
      try {
        s.stop();
      } catch {
        // already stopped
      }
    });
    activeSourcesRef.current = [];
    nextPlayTimeRef.current = playCtxRef.current?.currentTime || 0;
  };

  const cleanupLiveAudio = () => {
    callIdRef.current += 1; // invalidates pending fallbacks / timers of the old call
    if (connectTimerRef.current) {
      clearTimeout(connectTimerRef.current);
      connectTimerRef.current = null;
    }
    if (recRef.current) {
      const r = recRef.current;
      recRef.current = null;
      r.onresult = null;
      r.onerror = null;
      r.onend = null;
      try {
        r.abort();
      } catch {
        // ignore
      }
    }
    stopLiveSources();
    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      // Detach handlers first so closing never triggers the cloud fallback.
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      try {
        ws.close();
      } catch {
        // ignore
      }
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (playCtxRef.current) {
      playCtxRef.current.close().catch(() => {});
      playCtxRef.current = null;
    }
    setLiveConnected(false);
  };

  const playPcm24k = (arrayBuffer) => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!playCtxRef.current) {
      playCtxRef.current = new AudioCtx({ sampleRate: 24000 });
      nextPlayTimeRef.current = playCtxRef.current.currentTime;
    }
    const ctx = playCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const int16 = new Int16Array(arrayBuffer);
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) {
      float32[i] = int16[i] / 32768;
    }
    const buf = ctx.createBuffer(1, float32.length, 24000);
    buf.getChannelData(0).set(float32);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    activeSourcesRef.current.push(src);
    src.onended = () => {
      activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== src);
    };
    const startAt = Math.max(ctx.currentTime, nextPlayTimeRef.current);
    src.start(startAt);
    nextPlayTimeRef.current = startAt + buf.duration;
  };

  const startMicStream = async (ws) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (wsRef.current !== ws) {
        // call ended while waiting for mic permission
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      micStreamRef.current = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx({ sampleRate: 16000 });
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const processor = ctx.createScriptProcessor(2048, 1, 1);
      processor.onaudioprocess = (e) => {
        if (mutedRef.current || ws.readyState !== WebSocket.OPEN) return;
        const input = e.inputBuffer.getChannelData(0);
        const pcm = new Int16Array(input.length);
        for (let i = 0; i < input.length; i++) {
          const s = Math.max(-1, Math.min(1, input[i]));
          pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
        ws.send(pcm.buffer);
      };
      source.connect(processor);
      processor.connect(ctx.destination);
    } catch {
      // Mic permission denied or unavailable; user can still use text/chips
    }
  };

  const formatTimer = (sec) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  const addAiTurn = (amText, enText) => {
    const line = lang === 'am' ? amText : `${amText}\n(${enText})`;
    setTranscript((t) => [...t, { from: 'ai', text: line }]);
    if (isSpeechSupported()) {
      speakText(amText, 'am');
    }
  };

  const startCall = () => {
    stopSpeech();
    cleanupLiveAudio();
    readyRef.current = false;
    setInCall(true);
    setCallSeconds(0);
    setMuted(false);
    setTranscript([]);

    const wsUrl = import.meta.env.VITE_HOTLINE_WS_URL || 'ws://127.0.0.1:8765';
    const myCall = callIdRef.current;
    const stale = () => myCall !== callIdRef.current;
    let fellBack = false;
    const callCloudGemini = async (msg, hist = []) => {
      const res = await fetch('/api/gemini-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, history: hist }),
      });
      if (!res.ok) throw new Error('Cloud Gemini unavailable');
      return res.json();
    };

    const fallbackToCloudOrDemo = async () => {
      if (fellBack || stale()) return;
      fellBack = true;
      setLiveConnected(false);
      try {
        const data = await callCloudGemini('The call just connected. Greet the caller warmly in Amharic (2 short sentences) and ask if she is safe and free to talk.');
        if (stale()) return;
        if (data?.reply) {
          setCloudLive(true);
          setTranscript((t) => [...t, { from: 'ai', text: data.reply }]);
          if (isSpeechSupported()) speakText(data.reply, 'am');
          return;
        }
      } catch {
        // Offline fallback
      }
      if (stale()) return;
      setCloudLive(false);
      addAiTurn(
        GREETING_AM,
        'Hello. I am a computer assistant, not a person. This call is confidential. Are you safe? Are you free to talk now?'
      );
    };

    try {
      const ws = new WebSocket(wsUrl);
      ws.binaryType = 'arraybuffer';
      wsRef.current = ws;

      const connectTimer = setTimeout(() => {
        if (ws.readyState !== WebSocket.OPEN && !stale()) {
          ws.onclose = null;
          ws.onerror = null;
          ws.close();
          fallbackToCloudOrDemo();
        }
      }, 1000);
      connectTimerRef.current = connectTimer;

      ws.onopen = () => {
        clearTimeout(connectTimer);
      };

      ws.onmessage = (ev) => {
        if (ev.data instanceof ArrayBuffer) {
          playPcm24k(ev.data);
          return;
        }
        try {
          const msg = JSON.parse(ev.data);
          if (msg.type === 'ready') {
            readyRef.current = true;
            setLiveConnected(true);
            setTranscript((t) => [
              ...t,
              { from: 'ai', text: tr('vh_connected') },
            ]);
            startMicStream(ws);
          } else if (msg.type === 'interrupted') {
            stopLiveSources();
          } else if (msg.type === 'tool_sent') {
            setTranscript((t) => [...t, { from: 'ai', text: tr('vh_alert_sent') }]);
          }
        } catch {
          // ignore
        }
      };

      ws.onerror = () => {
        clearTimeout(connectTimer);
        fallbackToCloudOrDemo();
      };

      ws.onclose = () => {
        clearTimeout(connectTimer);
        // Only fall back if this call never became live (handlers are detached on hang-up).
        if (!stale() && !readyRef.current) fallbackToCloudOrDemo();
        else if (!stale()) setLiveConnected(false);
      };
    } catch {
      fallbackToCloudOrDemo();
    }
  };

  const endCall = () => {
    stopSpeech();
    cleanupLiveAudio();
    setCloudLive(false);
    setInCall(false);
    setListening(false);
  };

  const handleCallerReply = async (text) => {
    const clean = text.trim();
    if (!clean) return;
    const nextHist = [...transcript, { from: 'user', text: clean }];
    setTranscript(nextHist);
    setSpokenInput('');

    if (liveConnected && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'text', text: clean }));
      return;
    }

    if (looksUrgent(clean) || clean.toLowerCase().includes('danger') || clean.includes('አደጋ')) {
      setDistressOpen(true);
    }

    // Always ask the AI first (it may have failed at call start but work now); scripted rules are only the offline fallback.
    if (navigator.onLine) {
      try {
        const res = await fetch('/api/gemini-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: clean, history: transcript.slice(-8) }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.reply) {
            setCloudLive(true);
            setTranscript((t) => [...t, { from: 'ai', text: data.reply }]);
            if (isSpeechSupported()) speakText(data.reply, /[ሀ-፿]/.test(data.reply) ? 'am' : 'en');
            return;
          }
        }
      } catch {
        // fall through to offline rules
      }
    }

    const lower = clean.toLowerCase();
    if (looksUrgent(clean) || lower.includes('danger') || clean.includes('አደጋ')) {
      addAiTurn(
        EMERGENCY_AM,
        'If you are in danger now, call these emergency numbers first: 7711 or 991.'
      );
      return;
    }

    if (lower.includes('not safe') || lower.includes('no') || clean.includes('ደህና አይደለሁም')) {
      addAiTurn(
        NOT_SAFE_AM,
        'If you do not feel safe to talk, hang up the phone. Call again when you are safe.'
      );
      setTimeout(endCall, 3200);
      return;
    }

    addAiTurn(
      CONSENT_ASK_AM,
      'I can connect your message anonymously to a counsellor or legal support responder—only if you give consent. Would you like that?'
    );
  };

  const startVoiceMic = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec || muted) return;
    if (recRef.current) return; // already listening
    stopSpeech(); // don't let the mic hear the AI voice
    const rec = new SpeechRec();
    rec.lang = lang === 'am' ? 'am-ET' : 'en-US';
    rec.interimResults = false;
    recRef.current = rec;
    setListening(true);
    rec.onresult = (e) => {
      const said = e.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      if (said) handleCallerReply(said);
    };
    rec.onerror = (e) => {
      recRef.current = null;
      setListening(false);
      const code = e?.error;
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        setTranscript((t) => [...t, { from: 'ai', text: tr('mic_denied') }]);
      } else if (code === 'language-not-supported') {
        setTranscript((t) => [...t, { from: 'ai', text: tr('mic_lang_unsupported') }]);
      }
    };
    rec.onend = () => {
      recRef.current = null;
      setListening(false);
    };
    try {
      rec.start();
    } catch {
      recRef.current = null;
      setListening(false);
    }
  };

  const guideSteps = [tr('vh_step1'), tr('vh_step2'), tr('vh_step3'), tr('vh_step4')];

  return (
    <div style={{ maxWidth: 740, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div className="orange-card shape-wave-card" style={{ padding: 22, background: 'var(--grad-warm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            className="shape-hex"
            style={{
              width: 48,
              height: 48,
              background: 'var(--grad-orange)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Headphones size={22} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 23, fontWeight: 800 }}>{tr('voice_support')}</h2>
            <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--muted)' }}>{tr('voice_help_intro')}</p>
          </div>
        </div>
      </div>

      {/* Interactive Gemini Live Amharic Call Panel */}
      <div
        className="orange-card shape-squircle"
        style={{
          padding: 24,
          background: inCall ? 'linear-gradient(135deg, #2a1509 0%, #4a200b 100%)' : '#ffffff',
          color: inCall ? '#ffffff' : 'var(--espresso)',
          border: inCall ? '2px solid var(--orange-500)' : '1.5px solid var(--border)',
        }}
      >
        {!inCall ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
            <div>
              <h3 style={{ margin: '0 0 6px', fontSize: 19, fontWeight: 800 }}>
                {tr('vh_session_title')}
              </h3>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
                {tr('vh_session_desc')}
              </p>
            </div>
            <button className="btn-orange" onClick={startCall}>
              <PhoneCall size={17} />
              {tr('vh_start_call')}
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: liveConnected || cloudLive ? '#86efac' : '#fdba74', letterSpacing: '0.06em' }}>
                  {liveConnected || cloudLive ? tr('vh_live_online') : tr('vh_live_offline')}
                </div>
                <div style={{ fontSize: 22, fontWeight: 800 }}>{formatTimer(callSeconds)}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => setMuted((m) => !m)}
                  className="shape-pill"
                  style={{
                    background: muted ? '#7c2d12' : 'rgba(255,255,255,0.16)',
                    color: '#fff',
                    border: 'none',
                    padding: '9px 14px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontWeight: 700,
                  }}
                >
                  {muted ? <MicOff size={16} /> : <Mic size={16} />}
                  {muted ? tr('vh_muted') : tr('vh_mic_on')}
                </button>
                <button
                  onClick={endCall}
                  className="shape-pill"
                  style={{
                    background: '#dc2626',
                    color: '#fff',
                    border: 'none',
                    padding: '9px 16px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontWeight: 800,
                  }}
                >
                  <PhoneOff size={16} />
                  {tr('vh_end_call')}
                </button>
              </div>
            </div>

            {/* Transcript */}
            <div
              style={{
                background: 'rgba(255,255,255,0.08)',
                borderRadius: 16,
                padding: 14,
                maxHeight: 230,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              {transcript.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: item.from === 'user' ? 'flex-end' : 'flex-start',
                    background: item.from === 'user' ? 'var(--orange-600)' : 'rgba(255,255,255,0.14)',
                    padding: '9px 12px',
                    borderRadius: 12,
                    maxWidth: '88%',
                    fontSize: 13.5,
                    whiteSpace: 'pre-line',
                    lineHeight: 1.45,
                  }}
                >
                  {item.text}
                </div>
              ))}
            </div>

            {/* Quick Voice Reply Chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                className="shape-pill"
                onClick={() => handleCallerReply('አዎ ደህና ነኝ፣ ለማውራት ነፃ ነኝ')}
                style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', padding: '6px 12px', fontSize: 12.5, cursor: 'pointer' }}
              >
                {tr('vh_chip_safe')}
              </button>
              <button
                className="shape-pill"
                onClick={() => handleCallerReply('ደህና አይደለሁም')}
                style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', padding: '6px 12px', fontSize: 12.5, cursor: 'pointer' }}
              >
                {tr('vh_chip_notsafe')}
              </button>
              <button
                className="shape-pill"
                onClick={() => handleCallerReply('አደጋ ላይ ነኝ')}
                style={{ background: '#991b1b', color: '#fff', border: 'none', padding: '6px 12px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}
              >
                {tr('vh_chip_danger')}
              </button>
            </div>

            {/* Mic / Text Input */}
            <div style={{ display: 'flex', gap: 8 }}>
              {(window.SpeechRecognition || window.webkitSpeechRecognition) && (
                <button
                  type="button"
                  onClick={startVoiceMic}
                  disabled={muted || listening}
                  className="btn-orange"
                  style={{ padding: '8px 14px' }}
                >
                  <Mic size={16} />
                  {listening ? tr('vh_listening') : tr('vh_speak')}
                </button>
              )}
              <input
                className="input-orange"
                style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.25)' }}
                placeholder={tr('vh_type_ph')}
                value={spokenInput}
                onChange={(e) => setSpokenInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCallerReply(spokenInput)}
              />
              <button className="btn-orange" onClick={() => handleCallerReply(spokenInput)}>
                <Send size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Guide + Direct Crisis Lines */}
      <div className="orange-card" style={{ padding: 20 }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 800 }}>
          {tr('vh_how_title')}
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {guideSteps.map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <span
                className="shape-pill"
                style={{
                  background: 'var(--orange-100)',
                  color: 'var(--orange-800)',
                  padding: '2px 9px',
                  fontWeight: 800,
                  fontSize: 12.5,
                }}
              >
                {i + 1}
              </span>
              <span style={{ fontSize: 14.5, lineHeight: 1.5 }}>{step}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap', alignItems: 'center' }}>
          <a href="tel:7711" className="btn-orange" style={{ textDecoration: 'none' }}>
            <PhoneCall size={16} />
            {tr('vh_call_gbv')}
          </a>
          <a href="tel:991" className="btn-outline-orange" style={{ textDecoration: 'none' }}>
            {tr('vh_call_police')}
          </a>
          <a href="tel:+251115508394" className="btn-outline-orange" style={{ textDecoration: 'none' }}>
            {tr('vh_call_ewla')}
          </a>
          {isSpeechSupported() && (
            <button className="btn-ghost-orange" onClick={() => speakText(guideSteps.join(' '), lang)}>
              <Volume2 size={16} />
              {tr('listen_btn')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ussdChunks(text, max = 140) {
  const words = text.split(/\s+/).filter(Boolean);
  const out = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= max) cur += ` ${w}`;
    else {
      out.push(cur);
      cur = w;
    }
  }
  if (cur) out.push(cur);
  return out.length ? out : [''];
}

export function UssdPage() {
  const { lang, setLang, tr } = useApp();
  const [screen, setScreen] = useState({ view: 'main', notice: '' });
  const [input, setInput] = useState('');

  const lessons = lessonsData.lessons || [];
  const myths = mythsData.myths || [];
  const helplines = servicesData.services || [];

  const getScreenText = () => {
    switch (screen.view) {
      case 'main':
        return `${tr('app_title')}\n1 ${tr('learn')}\n2 ${tr('help')}\n3 ${tr('language')}\n4 ${tr('myths')}\n0 ${tr('close')}`;
      case 'lessons': {
        const lines = [tr('learn'), ...lessons.map((l, i) => `${i + 1} ${resolveLText(l.title, lang)}`), `0 ${tr('back')}`];
        return lines.join('\n');
      }
      case 'lesson_page': {
        const lesson = lessons[screen.lessonIdx];
        const pages = lesson.scenes.flatMap((s) => ussdChunks(resolveLText(s.text, lang)));
        return `${pages[screen.pageIdx]}\n\n1 ${tr('next')}\n0 ${tr('back')}`;
      }
      case 'help': {
        const lines = [
          tr('help'),
          ...helplines.map((h, i) => `${i + 1} ${resolveLText(h.name, lang)}${h.verified && h.phone ? ` (${h.phone})` : ''}`),
          `0 ${tr('back')}`,
        ];
        return lines.join('\n');
      }
      case 'language': {
        const lines = [tr('language'), ...LANGUAGES.map((l, i) => `${i + 1} ${l.name}`), `0 ${tr('back')}`];
        return lines.join('\n');
      }
      case 'myth': {
        const m = myths[screen.mythIdx || 0];
        return `${tr('myth_label')}: ${resolveLText(m.myth, lang)}\n${tr('fact_label')}: ${resolveLText(m.fact, lang)}\n\n1 ${tr('next')}\n0 ${tr('back')}`;
      }
      case 'ended':
        return tr('vh_ussd_ended');
      default:
        return '';
    }
  };

  const submitInput = (val = input) => {
    const choice = val.trim();
    setInput('');
    if (!choice) return;

    if (screen.view === 'ended') {
      if (choice === '*123#') setScreen({ view: 'main', notice: '' });
      return;
    }

    if (screen.view === 'main') {
      if (choice === '1') setScreen({ view: 'lessons', notice: '' });
      else if (choice === '2') setScreen({ view: 'help', notice: '' });
      else if (choice === '3') setScreen({ view: 'language', notice: '' });
      else if (choice === '4' && myths.length) setScreen({ view: 'myth', mythIdx: 0, notice: '' });
      else if (choice === '0') setScreen({ view: 'ended', notice: '' });
      else setScreen((s) => ({ ...s, notice: tr('ussd_invalid') }));
      return;
    }

    if (screen.view === 'lessons') {
      if (choice === '0') return setScreen({ view: 'main', notice: '' });
      const n = Number(choice);
      if (n >= 1 && n <= lessons.length) {
        return setScreen({ view: 'lesson_page', lessonIdx: n - 1, pageIdx: 0, notice: '' });
      }
      return setScreen((s) => ({ ...s, notice: tr('ussd_invalid') }));
    }

    if (screen.view === 'lesson_page') {
      const lesson = lessons[screen.lessonIdx];
      const pages = lesson.scenes.flatMap((s) => ussdChunks(resolveLText(s.text, lang)));
      if (choice === '1') {
        if (screen.pageIdx + 1 < pages.length) {
          return setScreen({ ...screen, pageIdx: screen.pageIdx + 1, notice: '' });
        }
        return setScreen({ view: 'lessons', notice: 'Lesson finished!' });
      }
      if (choice === '0') {
        if (screen.pageIdx > 0) return setScreen({ ...screen, pageIdx: screen.pageIdx - 1, notice: '' });
        return setScreen({ view: 'lessons', notice: '' });
      }
      return setScreen((s) => ({ ...s, notice: tr('ussd_invalid') }));
    }

    if (screen.view === 'help') {
      if (choice === '0') return setScreen({ view: 'main', notice: '' });
      return setScreen((s) => ({ ...s, notice: tr('ussd_invalid') }));
    }

    if (screen.view === 'language') {
      if (choice === '0') return setScreen({ view: 'main', notice: '' });
      const n = Number(choice);
      if (n >= 1 && n <= LANGUAGES.length) {
        setLang(LANGUAGES[n - 1].code);
        return setScreen({ view: 'main', notice: '' });
      }
      return setScreen((s) => ({ ...s, notice: tr('ussd_invalid') }));
    }

    if (screen.view === 'myth') {
      if (choice === '0') return setScreen({ view: 'main', notice: '' });
      if (choice === '1') {
        const nextIdx = ((screen.mythIdx || 0) + 1) % myths.length;
        return setScreen({ view: 'myth', mythIdx: nextIdx, notice: '' });
      }
      return setScreen((s) => ({ ...s, notice: tr('ussd_invalid') }));
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="orange-card shape-wave-card" style={{ padding: 18, background: 'var(--grad-warm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Radio size={20} color="var(--orange-600)" />
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>USSD *123# Simulator</h2>
        </div>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
          Text-only menu for feature phones using the exact same offline content.
        </p>
      </div>

      {/* Feature Phone Frame */}
      <div
        style={{
          background: '#2a1509',
          borderRadius: 32,
          padding: 20,
          boxShadow: 'var(--shadow-lg)',
          border: '3px solid var(--orange-500)',
        }}
      >
        <div
          style={{
            background: '#d9f99d',
            color: '#1a2e05',
            borderRadius: 14,
            padding: 14,
            minHeight: 200,
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 13.5,
            whiteSpace: 'pre-wrap',
            lineHeight: 1.45,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontWeight: 800, borderBottom: '1px dashed #65a30d', paddingBottom: 4, marginBottom: 8 }}>
              *123# USSD
            </div>
            {screen.notice && (
              <div style={{ background: '#fef08a', padding: '3px 6px', borderRadius: 4, marginBottom: 6, fontWeight: 700 }}>
                {screen.notice}
              </div>
            )}
            <div>{getScreenText()}</div>
          </div>

          <div style={{ marginTop: 12, display: 'flex', gap: 6 }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitInput()}
              placeholder="Reply..."
              style={{
                flex: 1,
                background: '#ecfccb',
                border: '1px solid #84cc16',
                borderRadius: 6,
                padding: '6px 8px',
                fontFamily: 'inherit',
                fontSize: 13,
                outline: 'none',
              }}
            />
            <button
              onClick={() => submitInput()}
              style={{
                background: '#365314',
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                padding: '6px 10px',
                cursor: 'pointer',
              }}
            >
              <Send size={14} />
            </button>
          </div>
        </div>

        {/* Keypad */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 14 }}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
            <button
              key={k}
              onClick={() => setInput((v) => v + k)}
              style={{
                height: 44,
                borderRadius: 12,
                border: 'none',
                background: '#432818',
                color: '#fff',
                fontSize: 17,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {k}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <button
            onClick={() => setInput((v) => v.slice(0, -1))}
            style={{
              flex: 1,
              height: 40,
              borderRadius: 12,
              border: 'none',
              background: '#7c2d12',
              color: '#fff',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Delete size={16} /> Clear
          </button>
          <button
            onClick={() => submitInput()}
            style={{
              flex: 2,
              height: 40,
              borderRadius: 12,
              border: 'none',
              background: 'var(--orange-500)',
              color: '#fff',
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
