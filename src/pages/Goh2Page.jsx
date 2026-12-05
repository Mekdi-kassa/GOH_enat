import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  Gamepad2,
  MessageSquare,
  RotateCcw,
  Search,
  Shield,
  Volume2,
} from 'lucide-react';
import { useApp } from '../core/appContext';
import { isSpeechSupported, speakText, stopSpeech } from '../core/tts';
import Stage3D from '../components/Stage3D';
import storyJson from '../data/goh2/story.json';
import whisperJson from '../data/goh2/whisper.json';
import enDict from '../data/goh2/en.json';
import amDict from '../data/goh2/am.json';
import omDict from '../data/goh2/om.json';
import tiDict from '../data/goh2/ti.json';

const DICTS = { en: enDict, am: amDict, om: omDict, ti: tiDict };

function tGoh2(key, lang) {
  if (!key) return '';
  return DICTS[lang]?.[key] || enDict[key] || key;
}

const CAST_STYLE = {
  hana: { skin: '#8D5A3B', hair: '#1E1410', outfit: '#ff6b1a', label: 'Hana' },
  dawit: { skin: '#7A4B2E', hair: '#14100D', outfit: '#4A6FA5', label: 'Dawit' },
  elder: { skin: '#9B6A4A', hair: '#cbd5e1', outfit: '#7c2d12', label: 'Elder' },
  mother: { skin: '#A0694A', hair: '#241711', outfit: '#b45309', label: 'Mother' },
  narrator: { skin: '#8D5A3B', hair: '#1E1410', outfit: '#ea580c', label: 'Narrator' },
};

function CharacterCard({ who, mood }) {
  const c = CAST_STYLE[who] || CAST_STYLE.narrator;
  const mouth =
    mood === 'upset' || mood === 'worried'
      ? 'M 38 46 Q 45 41 52 46'
      : mood === 'happy'
        ? 'M 37 42 Q 45 50 53 42'
        : 'M 39 44 L 51 44';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <svg width="78" height="106" viewBox="0 0 90 120" style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.14))' }}>
        <path d="M 22 64 Q 45 56 68 64 L 74 114 L 16 114 Z" fill={c.outfit} />
        <rect x="39" y="50" width="12" height="14" rx="4" fill={c.skin} />
        <circle cx="45" cy="34" r="18" fill={c.skin} />
        <path d="M 27 32 Q 30 14 45 14 Q 60 14 63 32 Q 54 22 45 22 Q 36 22 27 32 Z" fill={c.hair} />
        <circle cx="38" cy="34" r="2.2" fill="#1a120b" />
        <circle cx="52" cy="34" r="2.2" fill="#1a120b" />
        <path d={mouth} stroke="#2a1509" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </svg>
      <span className="shape-pill" style={{ background: 'rgba(255,255,255,0.9)', padding: '2px 10px', fontSize: 11.5, fontWeight: 800 }}>
        {c.label}
      </span>
    </div>
  );
}

export default function Goh2Page() {
  const { lang } = useApp();
  const [mode, setMode] = useState('story'); // 'story' | 'whisper'

  // Story 1: The Line We Must Not Cross
  const scenes = storyJson.scenes || [];
  const [sceneIdx, setSceneIdx] = useState(0);
  const [lineIdx, setLineIdx] = useState(0);
  const [chosenOpt, setChosenOpt] = useState(null);
  const [firstTryWrong, setFirstTryWrong] = useState(false);
  const [points, setPoints] = useState(0);
  const [storyDone, setStoryDone] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [autoVoice, setAutoVoice] = useState(true);

  // Story 2: The Long Walk Home (Whisper)
  const [foundClues, setFoundClues] = useState([]);
  const [wNodeId, setWNodeId] = useState('start');
  const [wStats, setWStats] = useState({ trust: 3, safety: 5, support: 0 });
  const [wPanel, setWPanel] = useState('clues'); // 'clues' | 'talk'

  const curScene = scenes[sceneIdx];
  const curLines = curScene?.lines || [];
  const inDecision = curScene?.decision && lineIdx >= curLines.length;

  useEffect(() => {
    if (!autoVoice || mode !== 'story' || storyDone || inDecision) return;
    const line = curLines[lineIdx];
    if (!line) return;
    const text = tGoh2(line.key, lang);
    const v = line.who === 'dawit' || line.who === 'elder' ? 'Charon' : 'Kore';
    let cancelled = false;
    setVoiceLoading(true);
    speakText(text, lang, () => {
      if (!cancelled) setVoiceLoading(false);
    }, v).then((ok) => {
      if (!ok && !cancelled) setVoiceLoading(false);
    });
    return () => {
      cancelled = true;
      stopSpeech();
      setVoiceLoading(false);
    };
  }, [autoVoice, mode, storyDone, inDecision, sceneIdx, lineIdx, lang]);

  const resetStory = () => {
    stopSpeech();
    setSceneIdx(0);
    setLineIdx(0);
    setChosenOpt(null);
    setFirstTryWrong(false);
    setPoints(0);
    setStoryDone(false);
  };

  const advanceScene = () => {
    stopSpeech();
    if (sceneIdx + 1 < scenes.length) {
      setSceneIdx((i) => i + 1);
      setLineIdx(0);
      setChosenOpt(null);
      setFirstTryWrong(false);
    } else {
      setPoints((p) => p + 100);
      setStoryDone(true);
    }
  };

  const handleOption = (opt, idx) => {
    setChosenOpt({ idx, good: opt.good });
    if (opt.good && !firstTryWrong) {
      setPoints((p) => p + 25);
    } else if (!opt.good) {
      setFirstTryWrong(true);
    }
  };

  const discoverClue = (clueKey) => {
    if (!clueKey) return;
    setFoundClues((c) => (c.includes(clueKey) ? c : [...c, clueKey]));
  };

  const chooseWhisperOpt = (opt) => {
    setWStats((s) => ({
      trust: Math.max(0, Math.min(10, s.trust + (opt.trust || 0))),
      safety: Math.max(0, Math.min(10, s.safety + (opt.safety || 0))),
      support: Math.max(0, Math.min(10, s.support + (opt.support || 0))),
    }));
    if (opt.to && whisperJson.nodes?.[opt.to]) {
      setWNodeId(opt.to);
    }
  };

  const resetWhisper = () => {
    setFoundClues([]);
    setWNodeId('start');
    setWStats({ trust: 3, safety: 5, support: 0 });
    setWPanel('clues');
  };

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header */}
      <div className="orange-card shape-wave-card" style={{ padding: 22, background: 'var(--grad-warm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <span
              className="shape-pill"
              style={{
                background: 'var(--grad-orange)',
                color: '#fff',
                padding: '4px 12px',
                fontSize: 11.5,
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                marginBottom: 6,
              }}
            >
              <Gamepad2 size={14} />
              GOH 2 INTERACTIVE STORY GAME
            </span>
            <h2 style={{ margin: 0, fontSize: 23, fontWeight: 800 }}>
              {mode === 'story' ? 'The Line We Must Not Cross (Level 1)' : 'The Long Walk Home: The Whisper'}
            </h2>
          </div>

          <div className="shape-pill" style={{ background: '#fff', padding: '8px 16px', fontWeight: 800, color: 'var(--orange-700)', border: '1.5px solid var(--orange-200)' }}>
            {mode === 'story' ? `Points: ${points}` : `Clues: ${foundClues.length} / 6`}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap', alignItems: 'center' }}>
          <button className={mode === 'story' ? 'btn-orange' : 'btn-outline-orange'} onClick={() => setMode('story')}>
            1. Marriage &amp; Consent
          </button>
          <button className={mode === 'whisper' ? 'btn-orange' : 'btn-outline-orange'} onClick={() => setMode('whisper')}>
            2. The Whisper (Clue Mystery)
          </button>
          <button
            className={autoVoice ? 'btn-orange' : 'btn-outline-orange'}
            style={{ marginLeft: 'auto', padding: '7px 14px', fontSize: 12.5 }}
            onClick={() => {
              if (autoVoice) stopSpeech();
              setAutoVoice((a) => !a);
            }}
          >
            <Volume2 size={15} />
            Auto-Voice: {autoVoice ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* STORY 1: THE LINE WE MUST NOT CROSS */}
      {mode === 'story' && !storyDone && curScene && (
        <div className="orange-card shape-squircle" style={{ overflow: 'hidden' }}>
          {/* Interactive 3D WebGL Stage */}
          <div style={{ position: 'relative' }}>
            <Stage3D
              cast={curScene.cast || curLines[lineIdx]?.show || [curLines[lineIdx]?.who || 'hana']}
              speaker={curLines[lineIdx]?.who || 'hana'}
              bg={curLines[lineIdx]?.bg || curScene.bg || 'campus'}
            />
            <div
              style={{
                position: 'absolute',
                top: 10,
                left: 12,
                right: 12,
                display: 'flex',
                justifyContent: 'space-between',
                pointerEvents: 'none',
              }}
            >
              <span className="shape-pill" style={{ background: 'rgba(255,255,255,0.88)', padding: '4px 12px', fontSize: 12, fontWeight: 800, color: 'var(--orange-900)' }}>
                Scene {sceneIdx + 1} / {scenes.length}
              </span>
              <span className="shape-pill" style={{ background: 'rgba(255,255,255,0.88)', padding: '4px 12px', fontSize: 12, fontWeight: 800, color: 'var(--orange-900)', textTransform: 'capitalize' }}>
                {curLines[lineIdx]?.bg || curScene.bg || 'campus'}
              </span>
            </div>
          </div>

          {/* Dialogue / Decision */}
          <div style={{ padding: 22 }}>
            {!inDecision && curLines[lineIdx] && (
              <>
                {(() => {
                  const line = curLines[lineIdx];
                  const text = tGoh2(line.key, lang);
                  return (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <span className="shape-pill" style={{ background: 'var(--orange-100)', color: 'var(--orange-900)', padding: '4px 12px', fontSize: 12.5, fontWeight: 800, textTransform: 'capitalize' }}>
                          {line.who}
                        </span>
                        {isSpeechSupported() && (
                          <button
                            className="btn-ghost-orange"
                            disabled={voiceLoading}
                            onClick={async () => {
                              setVoiceLoading(true);
                              const v = line.who === 'dawit' || line.who === 'elder' ? 'Charon' : 'Kore';
                              await speakText(text, lang, () => setVoiceLoading(false), v);
                            }}
                          >
                            <Volume2 size={16} /> {voiceLoading ? 'Speaking...' : 'Listen (Gemini Voice)'}
                          </button>
                        )}
                      </div>
                      <p style={{ fontSize: 16.5, lineHeight: 1.6, margin: '0 0 20px' }}>{text}</p>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                          className="btn-orange"
                          onClick={() => {
                            stopSpeech();
                            if (lineIdx + 1 < curLines.length) setLineIdx((i) => i + 1);
                            else if (!curScene.decision) advanceScene();
                            else setLineIdx(curLines.length);
                          }}
                        >
                          Next <ArrowRight size={16} />
                        </button>
                      </div>
                    </>
                  );
                })()}
              </>
            )}

            {inDecision && (
              <div>
                <h3 style={{ margin: '0 0 14px', fontSize: 18, fontWeight: 800 }}>
                  {tGoh2(curScene.decision.question, lang)}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {curScene.decision.options.map((opt, idx) => {
                    const isPicked = chosenOpt?.idx === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleOption(opt, idx)}
                        style={{
                          textAlign: 'left',
                          padding: '13px 16px',
                          borderRadius: 16,
                          border: `2px solid ${isPicked ? (opt.good ? '#16a34a' : '#dc2626') : 'var(--border)'}`,
                          background: isPicked ? (opt.good ? '#f0fdf4' : '#fef2f2') : '#fffaf5',
                          fontWeight: 700,
                          fontSize: 14.5,
                          color: 'var(--espresso)',
                          cursor: 'pointer',
                        }}
                      >
                        {tGoh2(opt.key, lang)}
                      </button>
                    );
                  })}
                </div>

                {chosenOpt && (
                  <div style={{ marginTop: 16, padding: 16, borderRadius: 16, background: 'var(--orange-50)', border: '1.5px solid var(--orange-300)' }}>
                    <div style={{ fontWeight: 800, color: chosenOpt.good ? '#15803d' : '#b91c1c', marginBottom: 6 }}>
                      {chosenOpt.good ? '✓ Right choice!' : 'Try thinking about consent & safety:'}
                    </div>
                    {chosenOpt.good ? (
                      <>
                        {curScene.decision.reply && (
                          <p style={{ margin: '0 0 8px', fontSize: 14.5, fontStyle: 'italic', color: 'var(--espresso)' }}>
                            <strong>{curScene.decision.reply.who}:</strong> “{tGoh2(curScene.decision.reply.key, lang)}”
                          </p>
                        )}
                        <p style={{ margin: '0 0 8px', fontSize: 14.5 }}>{tGoh2(curScene.decision.feedback, lang)}</p>
                        <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--orange-900)', fontWeight: 700 }}>
                          Key Learning: {tGoh2(curScene.decision.learning, lang)}
                        </p>
                        <button className="btn-orange" onClick={advanceScene}>
                          Continue <ArrowRight size={16} />
                        </button>
                      </>
                    ) : (
                      <p style={{ margin: 0, fontSize: 14 }}>Pick another option above to advance.</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {mode === 'story' && storyDone && (
        <div className="orange-card shape-squircle" style={{ padding: 28, textAlign: 'center' }}>
          <Award size={44} color="var(--orange-600)" style={{ marginBottom: 10 }} />
          <h3 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800 }}>Level 1 Complete!</h3>
          <p style={{ margin: '0 0 18px', fontSize: 16, color: 'var(--muted)' }}>
            You earned <strong>{points} points</strong> (100 completion + 25 per first-try answer).
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn-outline-orange" onClick={resetStory}>
              <RotateCcw size={16} /> Replay Story
            </button>
            <button className="btn-orange" onClick={() => setMode('whisper')}>
              Play Episode 2: The Whisper →
            </button>
          </div>
        </div>
      )}

      {/* STORY 2: THE LONG WALK HOME - THE WHISPER */}
      {mode === 'whisper' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="orange-card shape-squircle" style={{ overflow: 'hidden' }}>
            <Stage3D cast={['hana']} speaker="hana" bg="whisper" />
          </div>

          {/* Trust / Safety / Support Bars */}
          <div className="orange-card" style={{ padding: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
            <StatBar label="Trust" value={wStats.trust} />
            <StatBar label="Safety" value={wStats.safety} />
            <StatBar label="Support" value={wStats.support} />
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className={wPanel === 'clues' ? 'btn-orange' : 'btn-outline-orange'} onClick={() => setWPanel('clues')}>
              <Search size={15} /> 1. Find Clues ({foundClues.length}/6)
            </button>
            <button className={wPanel === 'talk' ? 'btn-orange' : 'btn-outline-orange'} onClick={() => setWPanel('talk')}>
              <MessageSquare size={15} /> 2. Talk with Hanna
            </button>
            <button className="btn-ghost-orange" onClick={resetWhisper}>
              <RotateCcw size={15} /> Reset
            </button>
          </div>

          {wPanel === 'clues' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 16 }}>
              <div className="orange-card" style={{ padding: 18 }}>
                <h3 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 800 }}>Tap Objects Around Hanna</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {(whisperJson.hotspots || []).map((h) => {
                    const seen = foundClues.includes(h.clue);
                    return (
                      <button
                        key={h.id}
                        onClick={() => discoverClue(h.clue)}
                        style={{
                          textAlign: 'left',
                          padding: 12,
                          borderRadius: 14,
                          border: `1.5px solid ${seen ? '#16a34a' : 'var(--border)'}`,
                          background: seen ? '#f0fdf4' : 'var(--orange-50)',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', justifyContent: 'space-between' }}>
                          <span>{h.label}</span>
                          {seen ? <CheckCircle2 size={16} color="#16a34a" /> : <Eye size={16} color="var(--orange-600)" />}
                        </div>
                        {seen && <div style={{ fontSize: 13, marginTop: 6, color: '#166534' }}>{h.text}</div>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="orange-card" style={{ padding: 18 }}>
                <h3 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 800 }}>Check Messages &amp; Group Chats</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {Object.entries(whisperJson.chats || {}).map(([chatId, msgs]) => {
                    const clueKey = whisperJson.chat_clues?.[chatId];
                    const seen = clueKey && foundClues.includes(clueKey);
                    return (
                      <button
                        key={chatId}
                        onClick={() => discoverClue(clueKey)}
                        style={{
                          textAlign: 'left',
                          padding: 12,
                          borderRadius: 14,
                          border: `1.5px solid ${seen ? '#16a34a' : 'var(--border)'}`,
                          background: seen ? '#f0fdf4' : '#fff',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontWeight: 800, fontSize: 13.5, textTransform: 'capitalize', marginBottom: 4 }}>
                          Chat: {chatId} {seen ? '✓ Clue Found' : ''}
                        </div>
                        <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                          {(msgs || []).map((m, i) => (
                            <div key={i}><strong>{m.who}:</strong> {m.text}</div>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {wPanel === 'talk' && (
            <div className="orange-card shape-squircle" style={{ padding: 22 }}>
              {(() => {
                const node = whisperJson.nodes?.[wNodeId];
                if (!node) return null;
                return (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <span className="shape-pill" style={{ background: 'var(--orange-100)', color: 'var(--orange-900)', padding: '4px 12px', fontWeight: 800, fontSize: 13 }}>
                        {node.who || 'Hanna'}
                      </span>
                      {isSpeechSupported() && (
                        <button className="btn-ghost-orange" onClick={() => speakText(node.text, 'en')}>
                          <Volume2 size={16} /> Listen
                        </button>
                      )}
                    </div>
                    <p style={{ fontSize: 16.5, lineHeight: 1.6, margin: '0 0 18px' }}>{node.text}</p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {(node.options || []).map((opt, idx) => {
                        const missing = (opt.need || []).filter((c) => !foundClues.includes(c));
                        const locked = missing.length > 0;
                        return (
                          <button
                            key={idx}
                            disabled={locked}
                            onClick={() => chooseWhisperOpt(opt)}
                            style={{
                              textAlign: 'left',
                              padding: '12px 15px',
                              borderRadius: 14,
                              border: '1.5px solid var(--orange-300)',
                              background: locked ? '#f8fafc' : '#fffaf5',
                              opacity: locked ? 0.55 : 1,
                              fontWeight: 700,
                              fontSize: 14,
                              cursor: locked ? 'not-allowed' : 'pointer',
                              color: 'var(--espresso)',
                            }}
                          >
                            {opt.text}
                            {locked && (
                              <span style={{ display: 'block', fontSize: 11.5, color: 'var(--orange-700)', marginTop: 3 }}>
                                (Find clue first: {missing.join(', ')})
                              </span>
                            )}
                          </button>
                        );
                      })}
                      {(!node.options || node.options.length === 0) && (
                        <div style={{ padding: 14, borderRadius: 14, background: 'var(--orange-50)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Shield size={18} color="var(--orange-600)" />
                          Chapter Complete! Trust: {wStats.trust}/10 • Safety: {wStats.safety}/10 • Support: {wStats.support}/10
                        </div>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatBar({ label, value }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
        <span>{label}</span>
        <span>{value} / 10</span>
      </div>
      <div style={{ height: 8, background: 'var(--orange-100)', borderRadius: 999, overflow: 'hidden' }}>
        <div style={{ width: `${value * 10}%`, height: '100%', background: 'var(--grad-orange)', transition: 'width 0.3s' }} />
      </div>
    </div>
  );
}
