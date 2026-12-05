import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  Gamepad2,
  MessageSquare,
  Pause,
  Play,
  RotateCcw,
  Search,
  Shield,
  Square,
  Volume2,
} from 'lucide-react';
import { useApp } from '../core/appContext';
import { isSpeechSupported, speakText, stopSpeech, pauseSpeech, resumeSpeech, useTts } from '../core/tts';
import Stage3D from '../components/Stage3D';
import storyJson from '../data/goh2/story.json';
import whisperJson from '../data/goh2/whisper.json';
import enDict from '../data/goh2/en.json';
import amDict from '../data/goh2/am.json';
import omDict from '../data/goh2/om.json';
import tiDict from '../data/goh2/ti.json';
import whisperAm from '../data/goh2/whisper.am.json';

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
  const { lang, tr } = useApp();
  const [mode, setMode] = useState('story'); // 'story' | 'whisper'

  // Story 1: The Line We Must Not Cross
  const scenes = storyJson.scenes || [];
  const [sceneIdx, setSceneIdx] = useState(0);
  const [lineIdx, setLineIdx] = useState(0);
  const [chosenOpt, setChosenOpt] = useState(null);
  const [firstTryWrong, setFirstTryWrong] = useState(false);
  const [points, setPoints] = useState(0);
  const [storyDone, setStoryDone] = useState(false);
  const { status: voiceStatus, error: voiceError } = useTts();
  const [autoVoice, setAutoVoice] = useState(true);

  // Story 2: The Long Walk Home (Whisper)
  const [foundClues, setFoundClues] = useState([]);
  const [wNodeId, setWNodeId] = useState('start');
  const [wStats, setWStats] = useState({ trust: 3, safety: 5, support: 0 });
  const [wPanel, setWPanel] = useState('clues'); // 'clues' | 'talk'

  const W = lang === 'am' ? whisperAm : null; // Amharic overlay for the whisper episode
  const whoLabel = (w) => {
    if (!w) return '';
    const v = tr(`g2_who_${w}`);
    return v === `g2_who_${w}` ? w : v;
  };

  const curScene = scenes[sceneIdx];
  const curLines = curScene?.lines || [];
  const inDecision = curScene?.decision && lineIdx >= curLines.length;

  useEffect(() => {
    if (!autoVoice || mode !== 'story' || storyDone || inDecision) return;
    const line = curLines[lineIdx];
    if (!line) return;
    const text = tGoh2(line.key, lang);
    const v = line.who === 'dawit' || line.who === 'elder' ? 'Charon' : 'Kore';
    speakText(text, lang, undefined, v);
    return () => {
      stopSpeech();
    };
  }, [autoVoice, mode, storyDone, inDecision, sceneIdx, lineIdx, lang]);

  // Stop any voice when leaving the page.
  useEffect(() => () => stopSpeech(), []);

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
    const keys = [].concat(clueKey || []);
    if (!keys.length) return;
    setFoundClues((c) => [...c, ...keys.filter((k) => !c.includes(k))]);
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
              {tr('g2_badge')}
            </span>
            <h2 style={{ margin: 0, fontSize: 23, fontWeight: 800 }}>
              {mode === 'story' ? tr('g2_title_story') : tr('g2_title_whisper')}
            </h2>
          </div>

          <div className="shape-pill" style={{ background: '#fff', padding: '8px 16px', fontWeight: 800, color: 'var(--orange-700)', border: '1.5px solid var(--orange-200)' }}>
            {mode === 'story' ? tr('g2_points', { n: points }) : tr('g2_clues', { n: foundClues.length })}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap', alignItems: 'center' }}>
          <button className={mode === 'story' ? 'btn-orange' : 'btn-outline-orange'} onClick={() => setMode('story')}>
            {tr('g2_tab_story')}
          </button>
          <button className={mode === 'whisper' ? 'btn-orange' : 'btn-outline-orange'} onClick={() => setMode('whisper')}>
            {tr('g2_tab_whisper')}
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
            {tr('g2_autovoice')}: {autoVoice ? tr('g2_on') : tr('g2_off')}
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
                {tr('g2_scene', { a: sceneIdx + 1, b: scenes.length })}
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
                          {whoLabel(line.who) || line.who}
                        </span>
                        {isSpeechSupported() && (
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            {voiceStatus === 'idle' ? (
                              <button
                                className="btn-ghost-orange"
                                onClick={() => {
                                  const v = line.who === 'dawit' || line.who === 'elder' ? 'Charon' : 'Kore';
                                  speakText(text, lang, undefined, v);
                                }}
                              >
                                <Volume2 size={16} /> {tr('listen_btn')}
                              </button>
                            ) : (
                              <>
                                <button
                                  className="btn-ghost-orange"
                                  disabled={voiceStatus === 'loading'}
                                  onClick={voiceStatus === 'paused' ? resumeSpeech : pauseSpeech}
                                >
                                  {voiceStatus === 'paused' ? <Play size={16} /> : <Pause size={16} />}{' '}
                                  {voiceStatus === 'loading'
                                    ? tr('voice_loading')
                                    : voiceStatus === 'paused'
                                      ? tr('voice_resume')
                                      : tr('voice_pause')}
                                </button>
                                <button className="btn-ghost-orange" onClick={stopSpeech}>
                                  <Square size={14} /> {tr('voice_stop')}
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                      <p style={{ fontSize: 16.5, lineHeight: 1.6, margin: '0 0 20px' }}>{text}</p>
                      {voiceError && (
                        <p role="status" style={{ fontSize: 13, color: 'var(--danger)', margin: '-10px 0 14px' }}>
                          {voiceError === 'no_key'
                            ? tr('voice_err_no_key')
                            : voiceError === 'no_voice'
                            ? tr('voice_err_no_voice')
                            : voiceError === 'autoplay_blocked'
                              ? tr('voice_err_autoplay')
                              : tr('voice_err_failed')}
                        </p>
                      )}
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
                          {tr('g2_next')} <ArrowRight size={16} />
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
                      {chosenOpt.good ? tr('g2_right') : tr('g2_try')}
                    </div>
                    {chosenOpt.good ? (
                      <>
                        {curScene.decision.reply && (
                          <p style={{ margin: '0 0 8px', fontSize: 14.5, fontStyle: 'italic', color: 'var(--espresso)' }}>
                            <strong>{whoLabel(curScene.decision.reply.who) || curScene.decision.reply.who}:</strong> “{tGoh2(curScene.decision.reply.key, lang)}”
                          </p>
                        )}
                        <p style={{ margin: '0 0 8px', fontSize: 14.5 }}>{tGoh2(curScene.decision.feedback, lang)}</p>
                        <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--orange-900)', fontWeight: 700 }}>
                          {tr('g2_learning')} {tGoh2(curScene.decision.learning, lang)}
                        </p>
                        <button className="btn-orange" onClick={advanceScene}>
                          {tr('g2_continue')} <ArrowRight size={16} />
                        </button>
                      </>
                    ) : (
                      <p style={{ margin: 0, fontSize: 14 }}>{tr('g2_pick_other')}</p>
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
          <h3 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800 }}>{tr('g2_level_done')}</h3>
          <p style={{ margin: '0 0 18px', fontSize: 16, color: 'var(--muted)' }}>
            {tr('g2_earned', { n: points })}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn-outline-orange" onClick={resetStory}>
              <RotateCcw size={16} /> {tr('g2_replay')}
            </button>
            <button className="btn-orange" onClick={() => setMode('whisper')}>
              {tr('g2_play_ep2')}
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
            <StatBar label={tr('g2_trust')} value={wStats.trust} />
            <StatBar label={tr('g2_safety')} value={wStats.safety} />
            <StatBar label={tr('g2_support')} value={wStats.support} />
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className={wPanel === 'clues' ? 'btn-orange' : 'btn-outline-orange'} onClick={() => setWPanel('clues')}>
              <Search size={15} /> {tr('g2_find_clues', { n: foundClues.length })}
            </button>
            <button className={wPanel === 'talk' ? 'btn-orange' : 'btn-outline-orange'} onClick={() => setWPanel('talk')}>
              <MessageSquare size={15} /> {tr('g2_talk')}
            </button>
            <button className="btn-ghost-orange" onClick={resetWhisper}>
              <RotateCcw size={15} /> {tr('g2_reset')}
            </button>
          </div>

          {wPanel === 'clues' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 16 }}>
              <div className="orange-card" style={{ padding: 18 }}>
                <h3 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 800 }}>{tr('g2_tap_objects')}</h3>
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
                          <span>{W?.hotspots?.[h.id]?.label || h.label}</span>
                          {seen ? <CheckCircle2 size={16} color="#16a34a" /> : <Eye size={16} color="var(--orange-600)" />}
                        </div>
                        {seen && <div style={{ fontSize: 13, marginTop: 6, color: '#166534' }}>{W?.hotspots?.[h.id]?.text || h.text}</div>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="orange-card" style={{ padding: 18 }}>
                <h3 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 800 }}>{tr('g2_check_msgs')}</h3>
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
                          {tr('g2_chat')} {W?.chatNames?.[chatId] || chatId} {seen ? tr('g2_clue_found') : ''}
                        </div>
                        <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                          {((W?.chats?.[chatId]) || msgs || []).map((m, i) => {
                            const [who, text] = Array.isArray(m) ? m : [m.who, m.text];
                            return (
                              <div key={i}><strong>{who}:</strong> {text}</div>
                            );
                          })}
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
                const nodeAm = W?.nodes?.[wNodeId];
                return (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <span className="shape-pill" style={{ background: 'var(--orange-100)', color: 'var(--orange-900)', padding: '4px 12px', fontWeight: 800, fontSize: 13 }}>
                        {nodeAm?.who || node.who || 'Hanna'}
                      </span>
                      {isSpeechSupported() && (
                        <button className="btn-ghost-orange" onClick={() => speakText(nodeAm?.text || node.text, lang === 'am' ? 'am' : 'en')}>
                          <Volume2 size={16} /> {tr('listen_btn')}
                        </button>
                      )}
                    </div>
                    <p style={{ fontSize: 16.5, lineHeight: 1.6, margin: '0 0 18px' }}>{nodeAm?.text || node.text}</p>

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
                            {nodeAm?.options?.[idx] || opt.text}
                            {locked && (
                              <span style={{ display: 'block', fontSize: 11.5, color: 'var(--orange-700)', marginTop: 3 }}>
                                {tr('g2_find_first', { list: missing.map((k) => W?.clues?.[k] || whisperJson.clues?.[k] || k).join(' / ') })}
                              </span>
                            )}
                          </button>
                        );
                      })}
                      {(!node.options || node.options.length === 0) && (
                        <div style={{ padding: 14, borderRadius: 14, background: 'var(--orange-50)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Shield size={18} color="var(--orange-600)" />
                          {tr('g2_chapter_done', { t: wStats.trust, s: wStats.safety, u: wStats.support })}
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
