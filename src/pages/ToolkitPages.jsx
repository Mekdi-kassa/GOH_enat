import React from 'react';
import { CheckSquare, Copy, HeartHandshake, Shield, Square, Users } from 'lucide-react';
import { useApp } from '../core/appContext';
import { resolveLText } from '../core/i18n';
import safetyPlanData from '../data/safety_plan.json';

export function SafetyPlanPage() {
  const { lang, tr, session, setSession } = useApp();
  const sections = safetyPlanData.sections || [];
  const checked = session.safetyChecked || {};

  const allItems = sections.flatMap((s) => s.items || []);
  const doneCount = allItems.filter((i) => checked[i.id]).length;
  const pct = allItems.length ? Math.round((doneCount / allItems.length) * 100) : 0;

  const toggleItem = (id) => {
    setSession((s) => ({
      ...s,
      safetyChecked: { ...s.safetyChecked, [id]: !s.safetyChecked[id] },
    }));
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="orange-card shape-wave-card" style={{ padding: 22, background: 'var(--grad-warm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{tr('plan')}</h2>
            <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--muted)' }}>
              Personal checklist to think through your safety options. Kept in session memory only.
            </p>
          </div>
          <div
            className="shape-pill"
            style={{
              background: '#fff',
              padding: '8px 16px',
              fontWeight: 800,
              color: 'var(--orange-700)',
              border: '1.5px solid var(--orange-200)',
            }}
          >
            {doneCount} / {allItems.length} ({pct}%)
          </div>
        </div>
      </div>

      {sections.map((sec) => (
        <div key={sec.id} className="orange-card" style={{ padding: 20 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 800, color: 'var(--orange-800)' }}>
            {resolveLText(sec.title, lang)}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(sec.items || []).map((item) => {
              const isDone = Boolean(checked[item.id]);
              return (
                <button
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  style={{
                    textAlign: 'left',
                    padding: '12px 14px',
                    borderRadius: 14,
                    border: `1.5px solid ${isDone ? 'var(--orange-500)' : 'var(--border)'}`,
                    background: isDone ? 'var(--orange-50)' : '#fff',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    cursor: 'pointer',
                    color: 'var(--espresso)',
                  }}
                >
                  {isDone ? (
                    <CheckSquare size={20} color="var(--orange-600)" style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <Square size={20} color="var(--muted)" style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <span style={{ fontSize: 14.5, lineHeight: 1.5 }}>{resolveLText(item.text, lang)}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function PreparePage() {
  const { tr, session, setSession, showToast } = useApp();
  const notes = session.prepareNotes || {};

  const update = (field, val) => {
    setSession((s) => ({
      ...s,
      prepareNotes: { ...s.prepareNotes, [field]: val },
    }));
  };

  const copySummary = async () => {
    const summary = [
      notes.who && `Who I'm talking to: ${notes.who}`,
      notes.when && `When/context: ${notes.when}`,
      notes.what && `What happened: ${notes.what}`,
      notes.need && `What I need right now: ${notes.need}`,
      notes.safePlace && `Safe place / contact: ${notes.safePlace}`,
    ]
      .filter(Boolean)
      .join('\n');
    if (!summary) {
      showToast('Write at least one note first');
      return;
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(summary);
      showToast('Notes copied to clipboard');
    }
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="orange-card shape-wave-card" style={{ padding: 22, background: 'var(--grad-warm)' }}>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{tr('prepare')}</h2>
        <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' }}>
          Organize your thoughts before speaking with a counsellor, friend, or support service. Session-only.
        </p>
      </div>

      <div className="orange-card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
            Who I want to talk to (e.g., trusted friend, helpline, doctor)
          </label>
          <input className="input-orange" value={notes.who || ''} onChange={(e) => update('who', e.target.value)} />
        </div>
        <div>
          <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
            What happened (in my own words)
          </label>
          <textarea
            className="input-orange"
            rows={3}
            value={notes.what || ''}
            onChange={(e) => update('what', e.target.value)}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
            When or how often this has been happening
          </label>
          <input className="input-orange" value={notes.when || ''} onChange={(e) => update('when', e.target.value)} />
        </div>
        <div>
          <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
            What kind of support I want right now
          </label>
          <input className="input-orange" value={notes.need || ''} onChange={(e) => update('need', e.target.value)} />
        </div>
        <div>
          <label style={{ display: 'block', fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
            A safe time or place to have this conversation
          </label>
          <input
            className="input-orange"
            value={notes.safePlace || ''}
            onChange={(e) => update('safePlace', e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn-orange" onClick={copySummary}>
            <Copy size={16} />
            Copy Summary
          </button>
        </div>
      </div>
    </div>
  );
}

export function FriendGuidePage() {
  const { tr, navigate } = useApp();

  const tips = [
    {
      title: '1. Listen without judging',
      body: 'Let her tell her story at her own pace. Avoid interrupting or asking "Why did you stay?"',
    },
    {
      title: '2. Believe her',
      body: 'Tell her clearly: "I believe you, and this is not your fault."',
    },
    {
      title: '3. Respect her choices',
      body: 'Do not pressure her to leave immediately or confront the abusive partner—leaving can increase danger.',
    },
    {
      title: '4. Offer practical, safe help',
      body: 'Offer to keep copies of important documents, a spare key, or agree on a simple code word.',
    },
    {
      title: '5. Share support options gently',
      body: 'Offer verified helpline numbers or go with her to a support service if she asks.',
    },
  ];

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="orange-card shape-wave-card" style={{ padding: 22, background: 'var(--grad-warm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Users size={24} color="var(--orange-600)" />
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{tr('friend_guide')}</h2>
        </div>
        <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' }}>
          How to be a safe, supportive ally when someone you care about shares what they are going through.
        </p>
      </div>

      {tips.map((t, i) => (
        <div key={i} className="orange-card" style={{ padding: 18, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <div
            className="shape-hex"
            style={{
              width: 38,
              height: 38,
              background: 'var(--grad-orange)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              flexShrink: 0,
            }}
          >
            {i + 1}
          </div>
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: 16.5, fontWeight: 800 }}>{t.title}</h3>
            <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5, color: '#432818' }}>{t.body}</p>
          </div>
        </div>
      ))}

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button className="btn-orange" onClick={() => navigate('helplines')}>
          <HeartHandshake size={16} />
          Find Support Services
        </button>
        <button className="btn-outline-orange" onClick={() => navigate('myths')}>
          <Shield size={16} />
          Share Myth vs Fact Cards
        </button>
      </div>
    </div>
  );
}
