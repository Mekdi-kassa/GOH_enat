import React, { useState } from 'react';
import { BookMarked, Bot, PhoneCall, Send, ShieldCheck, Volume2 } from 'lucide-react';
import { useApp } from '../core/appContext';
import { looksUrgent } from '../core/distressGuard';
import { isSpeechSupported, speakText } from '../core/tts';
import corpusData from '../data/tutor_corpus.json';

const STOP_WORDS = new Set([
  'about', 'after', 'again', 'being', 'could', 'does', 'from', 'have',
  'into', 'just', 'like', 'make', 'more', 'only', 'other', 'over', 'some',
  'such', 'than', 'that', 'their', 'them', 'then', 'there', 'these', 'they',
  'this', 'very', 'what', 'when', 'where', 'which', 'while', 'with', 'would',
  'your', 'you', 'are', 'can', 'how', 'why', 'who',
]);

function scrubPii(input) {
  let t = input;
  t = t.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[removed]');
  t = t.replace(/(?:https?:\/\/|www\.)\S+/gi, '[removed]');
  t = t.replace(/(?<!\d)\+?(?:\d[\s\-.()]*){7,}\d(?!\d)/g, '[removed]');
  return t;
}

function tokenize(text) {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9\u1200-\u137f]+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
  );
}

function searchCorpus(query) {
  const qTokens = tokenize(query);
  const passages = corpusData.passages || [];
  if (qTokens.size === 0) return [];

  const scored = passages
    .map((p) => {
      const titleTokens = tokenize(p.title);
      const bodyTokens = tokenize(`${p.title} ${p.text}`);
      let score = 0;
      for (const tok of qTokens) {
        if (titleTokens.has(tok)) score += 3;
        else if (bodyTokens.has(tok)) score += 1;
      }
      return { passage: p, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 2).map((s) => s.passage);
}

const SUGGESTIONS = [
  'What is emotional abuse?',
  'How do I spot digital stalking?',
  'What is financial control?',
  'How can I be an active bystander?',
];

export default function TutorPage() {
  const { lang, tr, session, setSession, setDistressOpen, navigate, isOnline } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const turns = session.tutorTurns || [];
  const consented = Boolean(session.tutorConsent);

  const askQuestion = async (rawText) => {
    const q = rawText.trim();
    if (!q || loading) return;

    if (looksUrgent(q)) {
      setDistressOpen(true);
      return;
    }

    const scrubbed = scrubPii(q);
    const wasScrubbed = scrubbed !== q;
    setInput('');
    setSession((s) => ({
      ...s,
      tutorTurns: [...s.tutorTurns, { isUser: true, text: scrubbed }],
    }));

    setLoading(true);
    let reply = null;

    if (isOnline) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 2500);
        const res = await fetch('http://localhost:3000/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: scrubbed,
            lang,
            history: turns.slice(-6).map((t) => ({ role: t.isUser ? 'user' : 'assistant', text: t.text })),
          }),
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        if (res.ok) {
          const data = await res.json();
          if (data.urgent) {
            setDistressOpen(true);
          }
          const passagesById = Object.fromEntries((corpusData.passages || []).map((p) => [p.id, p.title]));
          reply = {
            isUser: false,
            grounded: Boolean(data.grounded),
            scrubbed: wasScrubbed,
            text: data.answer,
            sources: (data.sources || []).map((id) => ({ id, title: passagesById[id] || id })),
          };
        }
      } catch {
        // Fall back to offline corpus search
      }
    }

    if (!reply) {
      const matches = searchCorpus(scrubbed);
      const fallbackPassages = matches.length > 0 ? matches : (corpusData.passages || []).slice(0, 3);

      if (isOnline) {
        try {
          const gRes = await fetch('/api/gemini-chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              mode: 'tutor',
              lang,
              message: scrubbed,
              passages: fallbackPassages,
              history: turns.slice(-6),
            }),
          });
          if (gRes.ok) {
            const gData = await gRes.json();
            if (gData?.reply) {
              reply = {
                isUser: false,
                grounded: matches.length > 0,
                scrubbed: wasScrubbed,
                text: gData.reply,
                sources: matches.map((m) => ({ id: m.id, title: m.title })),
              };
            }
          }
        } catch {
          // fall back to offline corpus text below
        }
      }

      if (!reply) {
        reply =
          matches.length > 0
            ? {
              isUser: false,
              grounded: true,
              scrubbed: wasScrubbed,
              text: matches.map((m) => m.text).join('\n\n'),
              sources: matches.map((m) => ({ id: m.id, title: m.title })),
            }
            : {
              isUser: false,
              grounded: false,
              scrubbed: wasScrubbed,
              text: 'I could not find a verified passage matching that exact question. You can try asking about emotional abuse, financial control, digital stalking, myths, or talk to a human support service.',
              sources: [],
            };
      }
    }

    setLoading(false);
    setSession((s) => ({
      ...s,
      tutorTurns: [...s.tutorTurns, reply],
    }));
  };

  return (
    <div style={{ maxWidth: 740, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="orange-card shape-wave-card" style={{ padding: 20, background: 'var(--grad-warm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className="shape-hex"
              style={{
                width: 44,
                height: 44,
                background: 'var(--grad-orange)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Bot size={22} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>{tr('ask')}</h2>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                {tr('tutor_subtitle')}
              </div>
            </div>
          </div>

          <button className="btn-outline-orange" onClick={() => navigate('helplines')}>
            <PhoneCall size={15} />
            {tr('talk_to_human')}
          </button>
        </div>
      </div>

      {!consented ? (
        <div className="orange-card shape-squircle" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--orange-700)', marginBottom: 8 }}>
            <ShieldCheck size={22} />
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{tr('before_you_ask')}</h3>
          </div>
          <ul style={{ paddingLeft: 18, lineHeight: 1.6, color: '#432818', fontSize: 14.5 }}>
            <li>{tr('tutor_rule_1')}</li>
            <li>{tr('tutor_rule_2')}</li>
            <li>{tr('tutor_rule_3')}</li>
          </ul>
          <button
            className="btn-orange"
            onClick={() => setSession((s) => ({ ...s, tutorConsent: true }))}
          >
            {tr('start_tutor_btn')}
          </button>
        </div>
      ) : (
        <>
          {/* Suggested Questions */}
          {turns.length === 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  className="btn-outline-orange"
                  style={{ fontSize: 13, padding: '8px 14px' }}
                  onClick={() => askQuestion(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Conversation */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {turns.map((t, idx) => (
              <div
                key={idx}
                className="orange-card"
                style={{
                  padding: 16,
                  alignSelf: t.isUser ? 'flex-end' : 'flex-start',
                  maxWidth: '88%',
                  background: t.isUser ? 'var(--grad-orange)' : '#ffffff',
                  color: t.isUser ? '#ffffff' : 'var(--espresso)',
                  borderRadius: t.isUser ? '22px 22px 4px 22px' : '22px 22px 22px 4px',
                }}
              >
                {!t.isUser && t.scrubbed && (
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--orange-700)', marginBottom: 6 }}>
                    Personal contact details were removed from your question for safety.
                  </div>
                )}
                <div style={{ whiteSpace: 'pre-line', lineHeight: 1.55, fontSize: 14.5 }}>{t.text}</div>

                {!t.isUser && t.sources && t.sources.length > 0 && (
                  <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--orange-100)' }}>
                    <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--orange-800)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 5 }}>
                      <BookMarked size={13} />
                      GROUNDED SOURCES
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {t.sources.map((src) => (
                        <span
                          key={src.id}
                          className="shape-pill"
                          style={{
                            background: 'var(--orange-50)',
                            border: '1px solid var(--orange-200)',
                            padding: '3px 10px',
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        >
                          {src.title}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {!t.isUser && isSpeechSupported() && (
                  <div style={{ marginTop: 8 }}>
                    <button className="btn-ghost-orange" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => speakText(t.text, lang)}>
                      <Volume2 size={14} /> Listen
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askQuestion(input);
            }}
            style={{ display: 'flex', gap: 8 }}
          >
            <input
              className="input-orange"
              placeholder={tr('tutor_placeholder')}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn-orange">
              <Send size={16} />
            </button>
          </form>
        </>
      )}
    </div>
  );
}
