import React, { useState } from 'react';
import { Check, Copy, Share2, Sparkles, Volume2 } from 'lucide-react';
import { useApp } from '../core/appContext';
import { resolveLText } from '../core/i18n';
import { isSpeechSupported, speakText } from '../core/tts';
import mythsData from '../data/myths.json';

export default function MythsPage() {
  const { lang, tr, showToast } = useApp();
  const myths = mythsData.myths || [];
  const [copiedId, setCopiedId] = useState(null);

  const shareMyth = async (m) => {
    const text = `${tr('myth_label')}: ${resolveLText(m.myth, lang)}\n${tr('fact_label')}: ${resolveLText(m.fact, lang)}`;
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        // fallback
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      setCopiedId(m.id);
      showToast('Copied myth & fact card (unbranded for safety)');
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="orange-card shape-chamfer" style={{ padding: 22, background: 'var(--grad-warm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Sparkles size={22} color="var(--orange-600)" />
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{tr('myths')}</h2>
        </div>
        <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: 14 }}>
          Shareable awareness cards. Intentionally unbranded so they can be shared safely without naming this app.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {myths.map((m, idx) => {
          const mythText = resolveLText(m.myth, lang);
          const factText = resolveLText(m.fact, lang);
          return (
            <div
              key={m.id}
              className="orange-card shape-wave-card"
              style={{
                padding: 20,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 14,
              }}
            >
              <div>
                <div
                  style={{
                    display: 'inline-block',
                    background: '#fee2e2',
                    color: '#991b1b',
                    padding: '4px 12px',
                    borderRadius: 999,
                    fontSize: 11.5,
                    fontWeight: 800,
                    marginBottom: 8,
                  }}
                >
                  #{idx + 1} • {tr('myth_label').toUpperCase()}
                </div>
                <p style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 700, color: '#451a03' }}>
                  “{mythText}”
                </p>

                <div
                  style={{
                    background: 'var(--orange-50)',
                    borderLeft: '4px solid var(--orange-500)',
                    padding: '12px 14px',
                    borderRadius: '0 14px 14px 0',
                  }}
                >
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--orange-700)', marginBottom: 4 }}>
                    {tr('fact_label').toUpperCase()}
                  </div>
                  <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5, color: 'var(--espresso)' }}>{factText}</p>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {isSpeechSupported() ? (
                  <button className="btn-ghost-orange" onClick={() => speakText(`${mythText}. ${factText}`, lang)}>
                    <Volume2 size={16} />
                    Listen
                  </button>
                ) : (
                  <div />
                )}
                <button className="btn-outline-orange" onClick={() => shareMyth(m)}>
                  {copiedId === m.id ? <Check size={16} /> : navigator.share ? <Share2 size={16} /> : <Copy size={16} />}
                  <span>{copiedId === m.id ? 'Copied' : 'Share'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
