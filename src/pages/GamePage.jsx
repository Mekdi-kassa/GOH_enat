import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Dices,
  Gamepad2,
  Grid3X3,
  Lock,
  Map,
  RotateCcw,
  Shield,
  Smartphone,
  Sparkles,
  Trophy,
  Users,
  Volume2,
} from 'lucide-react';
import { useApp } from '../core/appContext';
import { resolveLText } from '../core/i18n';
import { speakText, isSpeechSupported } from '../core/tts';
import storyData from '../data/story_game.json';
import minigamesData from '../data/minigames.json';

const BINGO_TILES = [
  {
    id: 0,
    topic: 'Digital Privacy',
    question: 'Your girlfriend (age 22) has a password on her phone. What is the respectful mindset?',
    options: [
      'Demand her password to prove she has nothing to hide',
      'Respect her privacy—trust does not require monitoring her phone',
      'Check her messages when she is asleep',
    ],
    answer: 1,
    why: 'Healthy relationships respect personal privacy. Demanding passwords is a form of digital control.',
  },
  {
    id: 1,
    topic: 'Financial Respect',
    question: 'Your partner starts a new job and wants to keep her own bank account. How should you respond?',
    options: [
      'Support her independence and plan shared expenses openly together',
      'Insist she hands over her salary to you',
      'Tell her she does not need her own account',
    ],
    answer: 0,
    why: 'Financial independence keeps both partners safe and equal. Controlling someone’s income is financial abuse.',
  },
  {
    id: 2,
    topic: 'Group Chat Ally',
    question: 'In a male group chat, a friend shares a woman’s private photo without her consent. What should you do?',
    options: [
      'Laugh or stay silent so you fit in',
      'Speak up clearly: "Delete that, it is not okay" and refuse to forward it',
      'Save it to your phone',
    ],
    answer: 1,
    why: 'Active allies interrupt non-consensual sharing immediately instead of staying silent.',
  },
  {
    id: 3,
    topic: 'Consent',
    question: 'When is consent valid in dating or marriage?',
    options: [
      'Only when it is freely given, enthusiastic, and can be withdrawn anytime',
      'Once someone agrees to go on a date or accepts a gift',
      'When someone is too tired or afraid to say no',
    ],
    answer: 0,
    why: 'Consent must be free, ongoing, and reversible at any moment—gifts or marriage never replace consent.',
  },
  {
    id: 4,
    topic: 'Social Freedom',
    question: 'Your partner wants to spend Saturday with her university friends. What is healthy?',
    options: [
      'Tell her her friends are a bad influence and forbid her from going',
      'Encourage her friendships and enjoy your own hobbies too',
      'Make her send live location updates every 15 minutes',
    ],
    answer: 1,
    why: 'Isolating someone from friends and family is a core warning sign of emotional abuse.',
  },
  {
    id: 5,
    topic: 'Bystander Action',
    question: 'At a bus stop, you see a man harassing a young woman who looks uncomfortable. What is a safe way to help?',
    options: [
      'Distract by asking her a casual question like the time, giving her an easy exit',
      'Ignore it completely',
      'Start a physical fight immediately',
    ],
    answer: 0,
    why: 'The Distract method interrupts harassment calmly without escalating physical danger.',
  },
  {
    id: 6,
    topic: 'Handling Anger',
    question: 'You feel angry during an argument with your partner. What is the right step?',
    options: [
      'Say "I need 20 minutes to cool down, then let us talk calmly"',
      'Throw something or block the doorway so she cannot leave',
      'Give her the silent treatment for a week until she apologizes',
    ],
    answer: 0,
    why: 'Taking a respectful pause prevents intimidation, threats, or silent-treatment manipulation.',
  },
  {
    id: 7,
    topic: 'Workplace Respect',
    question: 'A young woman colleague (24) presents an idea and gets talked over. How can a male ally support?',
    options: [
      'Repeat her idea as your own',
      'Say "Let us hear the rest of her point—she was saying something important"',
      'Tell her she is too sensitive afterwards',
    ],
    answer: 1,
    why: 'Amplifying women’s voices in classrooms and workplaces builds everyday equality.',
  },
  {
    id: 8,
    topic: 'Listening & Believing',
    question: 'A female friend tells you she is experiencing abuse at home. What helps most?',
    options: [
      'Ask "Why did you not just leave?"',
      'Say "I believe you, it is not your fault" and let her choose her next steps',
      'Confront her partner directly without telling her',
    ],
    answer: 1,
    why: 'Believing her and respecting her pace keeps her safer than confronting an abuser.',
  },
];

const BINGO_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const LUDO_CHALLENGES = {
  2: {
    q: 'Ludo Checkpoint 1: What does "emotional abuse" include?',
    options: ['Repeatedly belittling, isolating, or blaming someone for feeling hurt', 'Only physical hitting'],
    answer: 0,
  },
  4: {
    q: 'Ludo Checkpoint 2: A partner threatens self-harm if you leave. What is true?',
    options: ['That is manipulation/control—you are not responsible, seek support', 'You must obey everything they say'],
    answer: 0,
  },
  6: {
    q: 'Ludo Checkpoint 3: If someone is being stalked online, what should a friend avoid doing?',
    options: ['Changing all their passwords secretly without a safety plan', 'Helping them talk to a specialist first'],
    answer: 0,
  },
  8: {
    q: 'Ludo Checkpoint 4: Who is responsible for preventing gender-based violence?',
    options: ['Everyone—including men and boys speaking up as allies', 'Only women'],
    answer: 0,
  },
  10: {
    q: 'Final Ludo Gate: What is the #1 rule of supporting a survivor?',
    options: ['Respect her choices and safety—never take control away from her', 'Force her to report immediately'],
    answer: 0,
  },
};

function CharacterSvg({ actor, castMember }) {
  const skin = castMember?.skin || '#8D5A3B';
  const hair = castMember?.hair || '#1E1410';
  const outfit = castMember?.outfit || '#FF6B1A';
  const style = castMember?.style || 'short';
  const emotion = actor.emotion || 'neutral';
  const flip = actor.face === 'left' ? -1 : 1;

  const mouthPath =
    emotion === 'happy' || emotion === 'confident'
      ? 'M 43 44 Q 50 51 57 44'
      : emotion === 'worried' || emotion === 'sad'
        ? 'M 44 48 Q 50 43 56 48'
        : 'M 45 46 L 55 46';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <svg
        width="92"
        height="130"
        viewBox="0 0 100 140"
        style={{ transform: `scaleX(${flip})`, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.14))' }}
      >
        {style === 'braids' && (
          <>
            <rect x="26" y="28" width="10" height="44" rx="5" fill={hair} />
            <rect x="64" y="28" width="10" height="44" rx="5" fill={hair} />
          </>
        )}
        {style === 'bun' && <circle cx="50" cy="14" r="11" fill={hair} />}
        <path d="M 28 70 Q 50 62 72 70 L 78 128 L 22 128 Z" fill={outfit} />
        <rect x="44" y="54" width="12" height="16" rx="4" fill={skin} />
        <circle cx="50" cy="36" r="20" fill={skin} />
        <path d="M 30 34 Q 32 14 50 14 Q 68 14 70 34 Q 60 24 50 24 Q 40 24 30 34 Z" fill={hair} />
        <circle cx="43" cy="36" r="2.3" fill="#1a120b" />
        <circle cx="57" cy="36" r="2.3" fill="#1a120b" />
        <path d={mouthPath} stroke="#2a1509" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M 28 74 L 22 108" stroke={skin} strokeWidth="8" strokeLinecap="round" />
        <path d="M 72 74 L 78 108" stroke={skin} strokeWidth="8" strokeLinecap="round" />
      </svg>
      <span
        className="shape-pill"
        style={{
          background: 'rgba(255,255,255,0.92)',
          padding: '2px 10px',
          fontSize: 11.5,
          fontWeight: 700,
          color: 'var(--espresso)',
        }}
      >
        {actor.who}
      </span>
    </div>
  );
}

export default function GamePage() {
  const { lang, tr, session, setSession, showToast } = useApp();
  const [tab, setTab] = useState('bingo'); // 'bingo' | 'ludo' | 'story' | 'red_flags' | 'phone_checkup'
  const [activeEp, setActiveEp] = useState(null);
  const [nodeId, setNodeId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  // Level 1: Respect Bingo (Teaches Men & Allies)
  const [markedTiles, setMarkedTiles] = useState([]);
  const [activeTile, setActiveTile] = useState(null);
  const [tileFeedback, setTileFeedback] = useState(null);

  // Level 2: Ally Ludo (Unlocked by winning Bingo!)
  const [ludoPos, setLudoPos] = useState(0); // 0..11
  const [lastRoll, setLastRoll] = useState(null);
  const [ludoChallenge, setLudoChallenge] = useState(null);
  const [ludoWon, setLudoWon] = useState(false);

  // Mini-game states
  const [rfSetIdx, setRfSetIdx] = useState(0);
  const [rfTapped, setRfTapped] = useState({});
  const [phoneToggles, setPhoneToggles] = useState({ location: true, password: true });

  const hasBingo = BINGO_LINES.some((line) => line.every((idx) => markedTiles.includes(idx)));
  const tracks = storyData.tracks || [];
  const cast = storyData.cast || {};
  const confidence = session.storyState?.confidence ?? 50;
  const completed = session.storyState?.completedChapters || [];

  const answerBingoTile = (optIdx) => {
    if (!activeTile) return;
    const isRight = optIdx === activeTile.answer;
    if (isRight) {
      const nextMarked = markedTiles.includes(activeTile.id) ? markedTiles : [...markedTiles, activeTile.id];
      setMarkedTiles(nextMarked);
      setTileFeedback({ ok: true, text: activeTile.why });
      const wonNow = BINGO_LINES.some((line) => line.every((idx) => nextMarked.includes(idx)));
      if (wonNow && !hasBingo) {
        showToast('BINGO! Level 2: Ally Ludo is now unlocked!');
      }
    } else {
      setTileFeedback({ ok: false, text: `Not quite. ${activeTile.why}` });
    }
  };

  const rollLudoDice = () => {
    if (ludoWon || ludoChallenge) return;
    const roll = Math.floor(Math.random() * 6) + 1;
    setLastRoll(roll);
    const next = Math.min(11, ludoPos + roll);
    setLudoPos(next);
    if (next === 11) {
      setLudoWon(true);
      showToast('You reached HOME! Certified Ally Level Complete!');
      return;
    }
    if (LUDO_CHALLENGES[next]) {
      setLudoChallenge({ pos: next, ...LUDO_CHALLENGES[next] });
    }
  };

  const answerLudoChallenge = (optIdx) => {
    if (!ludoChallenge) return;
    if (optIdx === ludoChallenge.answer) {
      showToast('Correct! You hold your spot on the Ludo board.');
      setLudoChallenge(null);
    } else {
      showToast('Not quite—step back 1 tile and learn for the next roll!');
      setLudoPos((p) => Math.max(0, p - 1));
      setLudoChallenge(null);
    }
  };

  const startEpisode = (ep) => {
    setActiveEp(ep);
    setNodeId(ep.start || 'n1');
    setFeedback(null);
  };

  const handleChoice = (choice) => {
    const delta = typeof choice.confidence === 'number' ? choice.confidence : choice.delta ?? 8;
    setSession((s) => ({
      ...s,
      storyState: {
        ...s.storyState,
        confidence: Math.max(0, Math.min(100, (s.storyState?.confidence ?? 50) + delta)),
      },
    }));
    if (choice.feedback) {
      setFeedback({ text: resolveLText(choice.feedback, lang), next: choice.next });
    } else if (choice.next) {
      setNodeId(choice.next);
    }
  };

  const finishEpisode = (epId) => {
    setSession((s) => ({
      ...s,
      storyState: {
        ...s.storyState,
        completedChapters: s.storyState.completedChapters.includes(epId)
          ? s.storyState.completedChapters
          : [...s.storyState.completedChapters, epId],
      },
    }));
    setActiveEp(null);
    setNodeId(null);
    setFeedback(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Unique Feature Banner */}
      <div className="orange-card shape-wave-card" style={{ padding: 24, background: 'var(--grad-warm)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ maxWidth: 680 }}>
            <span
              className="shape-pill"
              style={{
                background: 'var(--grad-orange)',
                color: '#fff',
                padding: '5px 12px',
                fontSize: 11.5,
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                marginBottom: 8,
              }}
            >
              <Users size={14} />
              UNIQUE FEATURE • TEACHING MEN &amp; ALLIES TOO
            </span>
            <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>
              Respect Bingo, Ally Ludo &amp; Story Games
            </h2>
            <p style={{ margin: '6px 0 0', fontSize: 14.5, color: 'var(--muted)', lineHeight: 1.5 }}>
              Gamified GBV prevention &amp; male-ally education (educational only, no wagering). Complete{' '}
              <strong>Level 1: Respect Bingo</strong> to unlock <strong>Level 2: Ally Ludo</strong>—to advance to the
              next level, players must master consent, digital privacy, and bystander respect.
            </p>
          </div>

          <div style={{ minWidth: 220, flex: '0 1 250px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
              <span>Ally &amp; Confidence Score</span>
              <span style={{ color: 'var(--orange-700)' }}>{confidence}%</span>
            </div>
            <div style={{ height: 12, background: '#fff', borderRadius: 999, border: '1px solid var(--border)', overflow: 'hidden' }}>
              <div style={{ width: `${confidence}%`, height: '100%', background: 'var(--grad-orange)', transition: 'width 0.35s ease' }} />
            </div>
          </div>
        </div>

        {/* Game Mode Tabs */}
        <div style={{ display: 'flex', gap: 8, marginTop: 18, flexWrap: 'wrap' }}>
          <button className={tab === 'bingo' ? 'btn-orange' : 'btn-outline-orange'} onClick={() => setTab('bingo')}>
            <Grid3X3 size={16} />
            Level 1: Respect Bingo {hasBingo ? '✓' : ''}
          </button>
          <button
            className={tab === 'ludo' ? 'btn-orange' : 'btn-outline-orange'}
            onClick={() => {
              if (!hasBingo) {
                showToast('Get 3 in a row on Respect Bingo first to unlock Level 2: Ally Ludo!');
                return;
              }
              setTab('ludo');
            }}
          >
            {hasBingo ? <Dices size={16} /> : <Lock size={16} />}
            Level 2: Ally Ludo {ludoWon ? '✓' : ''}
          </button>
          <button
            className={tab === 'story' ? 'btn-orange' : 'btn-outline-orange'}
            onClick={() => {
              setTab('story');
              setActiveEp(null);
            }}
          >
            <Map size={16} />
            Women&apos;s Story Map
          </button>
          <button className={tab === 'red_flags' ? 'btn-orange' : 'btn-outline-orange'} onClick={() => setTab('red_flags')}>
            <AlertTriangle size={16} />
            Red Flags
          </button>
          <button className={tab === 'phone_checkup' ? 'btn-orange' : 'btn-outline-orange'} onClick={() => setTab('phone_checkup')}>
            <Smartphone size={16} />
            Phone Checkup
          </button>
        </div>
      </div>

      {/* LEVEL 1: RESPECT BINGO (FOR MEN & ALLIES) */}
      {tab === 'bingo' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20, alignItems: 'start' }}>
          <div className="orange-card shape-squircle" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>Respect Bingo Board (3×3)</h3>
                <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                  Tap any tile and answer correctly to stamp it. Get 3 in a row to unlock Level 2!
                </p>
              </div>
              {hasBingo && (
                <button className="btn-orange" style={{ padding: '8px 14px', fontSize: 12.5 }} onClick={() => setTab('ludo')}>
                  Play Level 2: Ludo →
                </button>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {BINGO_TILES.map((tile) => {
                const isMarked = markedTiles.includes(tile.id);
                const isSelected = activeTile?.id === tile.id;
                return (
                  <button
                    key={tile.id}
                    onClick={() => {
                      setActiveTile(tile);
                      setTileFeedback(null);
                    }}
                    className="shape-squircle"
                    style={{
                      minHeight: 92,
                      padding: 10,
                      border: `2px solid ${isSelected ? 'var(--orange-600)' : isMarked ? '#16a34a' : 'var(--border)'}`,
                      background: isMarked ? 'var(--grad-orange)' : isSelected ? 'var(--orange-50)' : '#fff',
                      color: isMarked ? '#fff' : 'var(--espresso)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      textAlign: 'center',
                      fontWeight: 700,
                      fontSize: 12.5,
                    }}
                  >
                    {isMarked ? <CheckCircle2 size={22} /> : <Gamepad2 size={18} color="var(--orange-600)" />}
                    <span>{tile.topic}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question Panel */}
          <div className="orange-card shape-squircle" style={{ padding: 22 }}>
            {!activeTile ? (
              <div style={{ textAlign: 'center', padding: '24px 10px', color: 'var(--muted)' }}>
                <Trophy size={36} color="var(--orange-500)" style={{ marginBottom: 8 }} />
                <h4 style={{ margin: '0 0 6px', fontSize: 17, color: 'var(--espresso)' }}>Select a Bingo Square</h4>
                <p style={{ margin: 0, fontSize: 14 }}>
                  Built to train men &amp; young allies on everyday respect, consent, and bystander action.
                </p>
              </div>
            ) : (
              <div>
                <span
                  className="shape-pill"
                  style={{
                    background: 'var(--orange-100)',
                    color: 'var(--orange-800)',
                    padding: '4px 10px',
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                >
                  {activeTile.topic}
                </span>
                <h3 style={{ margin: '10px 0 14px', fontSize: 17.5, fontWeight: 800 }}>{activeTile.question}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {activeTile.options.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => answerBingoTile(idx)}
                      style={{
                        textAlign: 'left',
                        padding: '12px 14px',
                        borderRadius: 14,
                        border: '1.5px solid var(--border)',
                        background: '#fffaf5',
                        fontWeight: 600,
                        fontSize: 14,
                        cursor: 'pointer',
                        color: 'var(--espresso)',
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {tileFeedback && (
                  <div
                    style={{
                      marginTop: 14,
                      padding: 14,
                      borderRadius: 14,
                      background: tileFeedback.ok ? '#f0fdf4' : '#fef2f2',
                      border: `1px solid ${tileFeedback.ok ? '#16a34a' : '#dc2626'}`,
                      fontSize: 13.5,
                      lineHeight: 1.5,
                    }}
                  >
                    <strong>{tileFeedback.ok ? '✓ Stamped! ' : 'Try again: '}</strong>
                    {tileFeedback.text}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* LEVEL 2: ALLY LUDO */}
      {tab === 'ludo' && (
        <div className="orange-card shape-squircle" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Level 2: Ally Ludo Path</h3>
              <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--muted)' }}>
                Roll the dice to move your orange token from START to HOME. Answer checkpoint lessons correctly to keep your spot!
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {lastRoll && (
                <span className="shape-pill" style={{ background: 'var(--orange-100)', padding: '6px 14px', fontWeight: 800 }}>
                  Rolled: {lastRoll}
                </span>
              )}
              <button className="btn-orange" onClick={rollLudoDice} disabled={ludoWon || Boolean(ludoChallenge)}>
                <Dices size={18} />
                {ludoWon ? 'Completed!' : 'Roll Dice'}
              </button>
            </div>
          </div>

          {/* 12-tile Ludo Track */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(84px, 1fr))', gap: 10, marginBottom: 18 }}>
            {Array.from({ length: 12 }, (_, idx) => {
              const isHere = ludoPos === idx;
              const isChallenge = Boolean(LUDO_CHALLENGES[idx]);
              const label = idx === 0 ? 'START' : idx === 11 ? 'HOME' : `#${idx}`;
              return (
                <div
                  key={idx}
                  className={idx === 11 ? 'shape-hex' : 'shape-squircle'}
                  style={{
                    minHeight: 74,
                    padding: 8,
                    border: `2px solid ${isHere ? 'var(--orange-600)' : isChallenge ? 'var(--orange-300)' : 'var(--border)'}`,
                    background: isHere ? 'var(--grad-orange)' : idx === 11 ? '#fef3c7' : isChallenge ? 'var(--orange-50)' : '#fff',
                    color: isHere ? '#fff' : 'var(--espresso)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: 12.5,
                  }}
                >
                  <span>{label}</span>
                  {isHere && <span style={{ fontSize: 11, marginTop: 4 }}>● YOU</span>}
                  {!isHere && isChallenge && <span style={{ fontSize: 10, color: 'var(--orange-700)', marginTop: 2 }}>Quiz</span>}
                </div>
              );
            })}
          </div>

          {ludoChallenge && (
            <div style={{ padding: 18, borderRadius: 18, background: 'var(--orange-50)', border: '2px solid var(--orange-400)' }}>
              <h4 style={{ margin: '0 0 12px', fontSize: 16.5, fontWeight: 800 }}>{ludoChallenge.q}</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {ludoChallenge.options.map((opt, idx) => (
                  <button
                    key={idx}
                    className="btn-outline-orange"
                    style={{ justifyContent: 'flex-start', borderRadius: 14, padding: '12px 14px' }}
                    onClick={() => answerLudoChallenge(idx)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {ludoWon && (
            <div style={{ padding: 18, borderRadius: 18, background: '#f0fdf4', border: '1.5px solid #16a34a', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ fontWeight: 800, color: '#166534', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Trophy size={22} />
                Level 2 Complete! You passed Respect Bingo &amp; Ally Ludo.
              </div>
              <button
                className="btn-outline-orange"
                onClick={() => {
                  setLudoPos(0);
                  setLudoWon(false);
                  setLastRoll(null);
                }}
              >
                <RotateCcw size={15} /> Play Again
              </button>
            </div>
          )}
        </div>
      )}

      {/* STORY MODE: JOURNEY MAP */}
      {tab === 'story' && !activeEp && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {tracks.map((track) => (
            <div key={track.id} className="orange-card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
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
                  <Sparkles size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{resolveLText(track.title, lang)}</h3>
                  <p style={{ margin: '2px 0 0', fontSize: 13.5, color: 'var(--muted)' }}>
                    {resolveLText(track.blurb, lang)}
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 12 }}>
                {(track.episodes || []).map((ep, idx) => {
                  const isDone = completed.includes(ep.id);
                  return (
                    <button
                      key={ep.id}
                      onClick={() => startEpisode(ep)}
                      style={{
                        textAlign: 'left',
                        padding: 14,
                        borderRadius: 18,
                        border: `1.5px solid ${isDone ? '#16a34a' : 'var(--border)'}`,
                        background: isDone ? '#f0fdf4' : 'var(--orange-50)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--orange-700)' }}>
                          EPISODE {idx + 1}
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--espresso)' }}>
                          {resolveLText(ep.title, lang)}
                        </div>
                      </div>
                      {isDone ? <CheckCircle2 size={20} color="#16a34a" /> : <ArrowRight size={18} color="var(--orange-600)" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* STORY MODE: ACTIVE STAGE */}
      {tab === 'story' && activeEp && (
        <div style={{ maxWidth: 740, margin: '0 auto', width: '100%' }}>
          {(() => {
            const node = activeEp.nodes?.[nodeId];
            if (!node) return null;
            const nodeText = resolveLText(node.text, lang);
            const isEnd = !node.next && (!node.choices || node.choices.length === 0);

            return (
              <div className="orange-card shape-squircle" style={{ overflow: 'hidden' }}>
                <div
                  style={{
                    background: 'linear-gradient(180deg, #ffedd5 0%, #fed7aa 65%, #fdba74 100%)',
                    padding: '22px 20px 16px',
                    minHeight: 195,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button className="btn-outline-orange" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => setActiveEp(null)}>
                      ← Map
                    </button>
                    <span className="shape-pill" style={{ background: 'rgba(255,255,255,0.85)', padding: '4px 12px', fontSize: 12, fontWeight: 700, color: 'var(--orange-800)' }}>
                      {resolveLText(activeEp.title, lang)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 28, alignItems: 'flex-end', marginTop: 14 }}>
                    {(node.actors || []).map((actor, i) => (
                      <CharacterSvg key={i} actor={actor} castMember={cast[actor.who]} />
                    ))}
                  </div>
                </div>

                <div style={{ padding: 22 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    {node.speaker && (
                      <span className="shape-pill" style={{ background: 'var(--orange-100)', color: 'var(--orange-900)', padding: '4px 12px', fontSize: 12.5, fontWeight: 800 }}>
                        {resolveLText(cast[node.speaker]?.name, lang) || node.speaker}
                      </span>
                    )}
                    {isSpeechSupported() && (
                      <button className="btn-ghost-orange" onClick={() => speakText(nodeText, lang)}>
                        <Volume2 size={16} /> Listen
                      </button>
                    )}
                  </div>
                  <p style={{ fontSize: 16.5, lineHeight: 1.6, margin: '0 0 18px' }}>{nodeText}</p>
                  {feedback ? (
                    <div style={{ background: 'var(--orange-50)', border: '1.5px solid var(--orange-300)', borderRadius: 18, padding: 16 }}>
                      <div style={{ fontWeight: 800, color: 'var(--orange-800)', marginBottom: 6 }}>Reflection</div>
                      <p style={{ margin: '0 0 14px', lineHeight: 1.5 }}>{feedback.text}</p>
                      <button
                        className="btn-orange"
                        onClick={() => {
                          const next = feedback.next;
                          setFeedback(null);
                          if (next) setNodeId(next);
                        }}
                      >
                        Continue <ArrowRight size={16} />
                      </button>
                    </div>
                  ) : node.choices && node.choices.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {node.choices.map((c, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleChoice(c)}
                          style={{
                            textAlign: 'left',
                            padding: '14px 16px',
                            borderRadius: 16,
                            border: '2px solid var(--orange-200)',
                            background: '#fffaf5',
                            fontWeight: 700,
                            fontSize: 14.5,
                            color: 'var(--espresso)',
                            cursor: 'pointer',
                          }}
                        >
                          {resolveLText(c.text, lang)}
                        </button>
                      ))}
                    </div>
                  ) : isEnd ? (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#15803d', fontWeight: 800 }}>
                        <Award size={20} /> Episode Completed!
                      </div>
                      <button className="btn-orange" onClick={() => finishEpisode(activeEp.id)}>
                        Save &amp; Return to Map
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button className="btn-orange" onClick={() => setNodeId(node.next)}>
                        {tr('next')} <ArrowRight size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* RED FLAGS */}
      {tab === 'red_flags' && (
        <div className="orange-card shape-squircle" style={{ padding: 22 }}>
          {(() => {
            const sets = minigamesData.red_flags || [];
            const current = sets[rfSetIdx] || sets[0];
            if (!current) return null;
            return (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>{resolveLText(current.title, lang)}</h3>
                    <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--muted)' }}>{resolveLText(current.intro, lang)}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {sets.map((s, idx) => (
                      <button
                        key={s.id}
                        className={idx === rfSetIdx ? 'btn-orange' : 'btn-outline-orange'}
                        style={{ padding: '6px 12px', fontSize: 12.5 }}
                        onClick={() => {
                          setRfSetIdx(idx);
                          setRfTapped({});
                        }}
                      >
                        Set {idx + 1}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {(current.items || []).map((item, idx) => {
                    const key = `${current.id}:${idx}`;
                    const revealed = Boolean(rfTapped[key]);
                    return (
                      <button
                        key={key}
                        onClick={() => setRfTapped((r) => ({ ...r, [key]: true }))}
                        style={{
                          textAlign: 'left',
                          padding: 16,
                          borderRadius: 18,
                          border: `2px solid ${!revealed ? 'var(--border)' : item.flag ? '#dc2626' : '#16a34a'}`,
                          background: !revealed ? '#fff' : item.flag ? '#fef2f2' : '#f0fdf4',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--espresso)' }}>
                          “{resolveLText(item.text, lang)}”
                        </div>
                        {revealed && (
                          <div style={{ marginTop: 8, fontSize: 13.5, lineHeight: 1.5, color: item.flag ? '#991b1b' : '#166534' }}>
                            <strong>{item.flag ? '🚩 Red Flag: ' : '✓ Healthy / Normal: '}</strong>
                            {resolveLText(item.why, lang)}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* PHONE CHECKUP */}
      {tab === 'phone_checkup' && (
        <div className="orange-card shape-squircle" style={{ padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <Shield size={22} color="var(--orange-600)" />
            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Phone Safety Checkup</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(minigamesData.phone_checkup || []).map((item) => {
              const isOn = Boolean(phoneToggles[item.id]);
              const isRisky = item.risky_when_on ? isOn : !isOn;
              return (
                <div
                  key={item.id}
                  style={{
                    padding: 16,
                    borderRadius: 18,
                    border: `2px solid ${isRisky ? '#f59e0b' : '#16a34a'}`,
                    background: isRisky ? '#fffbeb' : '#f0fdf4',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{resolveLText(item.label, lang)}</span>
                    <button
                      className={isOn ? 'btn-orange' : 'btn-outline-orange'}
                      style={{ padding: '6px 14px', fontSize: 12.5 }}
                      onClick={() => setPhoneToggles((p) => ({ ...p, [item.id]: !p[item.id] }))}
                    >
                      {isOn ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <p style={{ margin: '8px 0 0', fontSize: 13.5, color: '#432818', lineHeight: 1.5 }}>
                    {resolveLText(item.why, lang)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
