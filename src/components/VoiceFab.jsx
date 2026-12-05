import React, { useState } from 'react';
import { Loader2, Pause, Play, Square, Volume2, X } from 'lucide-react';
import { useApp } from '../core/appContext';
import { pauseSpeech, resumeSpeech, speakText, stopSpeech, useTts } from '../core/tts';

const MAX_READ_CHARS = 2400;

// Floating, chatbot-style voice controller shown at the bottom right.
// Works for any audio started through core/tts (story game, lessons, hotline TTS, read-page).
export default function VoiceFab() {
  const { lang, tr } = useApp();
  const { status } = useTts();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');

  const active = status !== 'idle';
  const showPanel = open || active;

  const readPage = () => {
    const main = document.querySelector('main');
    const text = (main?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, MAX_READ_CHARS);
    if (!text) {
      setNote(tr('fab_nothing_to_read'));
      return;
    }
    setNote('');
    speakText(text, lang);
  };

  const label =
    status === 'loading'
      ? tr('fab_status_loading')
      : status === 'paused'
        ? tr('fab_status_paused')
        : status === 'playing'
          ? tr('fab_status_playing')
          : tr('fab_idle_hint');

  const btn = {
    border: 'none',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
    fontWeight: 700,
    fontSize: 13,
  };

  return (
    <div
      className="voice-fab"
      style={{
        position: 'fixed',
        right: 'max(16px, env(safe-area-inset-right))',
        bottom: 'max(16px, env(safe-area-inset-bottom))',
        zIndex: 850,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 10,
      }}
    >
      {showPanel && (
        <div
          role="region"
          aria-label={tr('fab_open')}
          className="orange-card"
          style={{
            padding: 12,
            borderRadius: 18,
            background: '#fff',
            border: '1.5px solid var(--orange-200)',
            boxShadow: '0 12px 32px rgba(0,0,0,0.18)',
            width: 'min(280px, calc(100vw - 32px))',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {status === 'loading' ? (
              <Loader2 size={16} className="voice-fab-spin" />
            ) : status === 'playing' ? (
              <span className="voice-fab-bars" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            ) : (
              <Volume2 size={16} />
            )}
            <span aria-live="polite" style={{ fontSize: 13, fontWeight: 700, flex: 1 }}>
              {label}
            </span>
            {!active && (
              <button
                aria-label={tr('fab_close')}
                onClick={() => {
                  setOpen(false);
                  setNote('');
                }}
                style={{ ...btn, background: 'none', padding: 4 }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {active ? (
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={status === 'paused' ? resumeSpeech : pauseSpeech}
                disabled={status === 'loading'}
                style={{
                  ...btn,
                  flex: 1,
                  padding: '9px 12px',
                  background: 'var(--grad-orange)',
                  color: '#fff',
                  opacity: status === 'loading' ? 0.55 : 1,
                }}
              >
                {status === 'paused' ? <Play size={15} /> : <Pause size={15} />}
                {status === 'paused' ? tr('voice_resume') : tr('voice_pause')}
              </button>
              <button
                onClick={stopSpeech}
                style={{ ...btn, flex: 1, padding: '9px 12px', background: 'var(--orange-100)', color: 'var(--orange-900)' }}
              >
                <Square size={14} /> {tr('voice_stop')}
              </button>
            </div>
          ) : (
            <button
              onClick={readPage}
              style={{ ...btn, padding: '9px 12px', background: 'var(--grad-orange)', color: '#fff' }}
            >
              <Volume2 size={15} /> {tr('fab_read_page')}
            </button>
          )}
          {note && !active && (
            <span role="status" style={{ fontSize: 12, color: 'var(--muted)' }}>
              {note}
            </span>
          )}
        </div>
      )}

      <button
        aria-label={tr('fab_open')}
        aria-expanded={showPanel}
        onClick={() => setOpen((o) => !o)}
        style={{
          ...btn,
          width: 54,
          height: 54,
          background: 'var(--grad-orange)',
          color: '#fff',
          boxShadow: '0 10px 26px rgba(234, 88, 12, 0.45)',
        }}
      >
        {active ? <Volume2 size={24} /> : <Volume2 size={24} style={{ opacity: 0.9 }} />}
      </button>
    </div>
  );
}
