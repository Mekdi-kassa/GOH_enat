import React, { useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Headphones,
  Lock,
  LogOut,
  PhoneCall,
  Search,
  ShieldCheck,
  Smartphone,
  Volume2,
} from 'lucide-react';
import { useApp } from '../core/appContext';
import { resolveLText } from '../core/i18n';
import { speakText, isSpeechSupported } from '../core/tts';
import checkinData from '../data/checkin.json';
import servicesData from '../data/services.json';

export function CheckInPage() {
  const { lang, tr, session, setSession, navigate } = useApp();
  const questions = checkinData.questions || [];
  const answers = checkinData.answers || [];
  const chosen = session.checkinAnswers || {};
  const answeredCount = Object.keys(chosen).length;
  const totalScore = Object.values(chosen).reduce((sum, v) => sum + v, 0);

  const setAnswer = (idx, val) => {
    setSession((s) => ({
      ...s,
      checkinAnswers: { ...s.checkinAnswers, [idx]: val },
    }));
  };

  return (
    <div style={{ maxWidth: 740, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="orange-card shape-wave-card" style={{ padding: 22, background: 'var(--grad-warm)' }}>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{tr('checkin')}</h2>
        <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' }}>
          A private self-reflection tool—not a diagnosis. Your answers stay in memory only and clear on Quick Exit.
        </p>
      </div>

      {questions.map((q, idx) => (
        <div key={idx} className="orange-card" style={{ padding: 18 }}>
          <div style={{ fontWeight: 700, fontSize: 15.5, marginBottom: 12 }}>
            {idx + 1}. {resolveLText(q, lang)}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {answers.map((ans, aIdx) => {
              const selected = chosen[idx] === aIdx;
              return (
                <button
                  key={aIdx}
                  onClick={() => setAnswer(idx, aIdx)}
                  className={selected ? 'btn-orange' : 'btn-outline-orange'}
                  style={{ padding: '8px 16px', fontSize: 13.5 }}
                >
                  {resolveLText(ans, lang)}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {answeredCount > 0 && (
        <div
          className="orange-card shape-squircle"
          style={{
            padding: 22,
            background: totalScore >= 5 ? '#fff7ed' : '#f0fdf4',
            borderColor: totalScore >= 5 ? 'var(--orange-500)' : '#16a34a',
          }}
        >
          <h3 style={{ margin: '0 0 8px', fontSize: 19, fontWeight: 800 }}>
            {totalScore >= 5
              ? 'Some warning signs came up'
              : totalScore > 0
                ? 'A few things felt uncomfortable'
                : 'No warning signs selected'}
          </h3>
          <p style={{ margin: '0 0 14px', lineHeight: 1.55, fontSize: 14.5 }}>
            {totalScore >= 5
              ? 'You deserve to feel safe and respected. Even if there is no physical violence, control, fear, or humiliation is never okay. Consider making a safety plan or talking to a support service.'
              : 'Trust your instincts. If something ever feels wrong or unsafe, you can explore the Safety Plan or reach out to support anytime.'}
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn-orange" onClick={() => navigate('plan')}>
              Open Safety Plan
            </button>
            <button className="btn-outline-orange" onClick={() => navigate('helplines')}>
              {tr('support')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function HelplinesPage() {
  const { lang, tr, navigate } = useApp();
  const [type, setType] = useState(null);
  const [query, setQuery] = useState('');
  const all = servicesData.services || [];
  const types = [...new Set(all.map((s) => s.type))];

  const filtered = all.filter((s) => {
    if (type && s.type !== type) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      resolveLText(s.name, lang).toLowerCase().includes(q) ||
      resolveLText(s.what, lang).toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="orange-card shape-wave-card" style={{ padding: 22, background: 'var(--grad-warm)' }}>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{tr('support')}</h2>
        <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' }}>
          Offline directory of support services. Phone numbers are only displayed once verified by local operators.
        </p>
      </div>

      {/* Voice Support Banner */}
      <div
        className="orange-card"
        style={{
          padding: 18,
          background: 'var(--grad-orange)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            className="shape-hex"
            style={{
              width: 44,
              height: 44,
              background: 'rgba(255,255,255,0.22)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Headphones size={22} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>{tr('voice_support')}</div>
            <div style={{ fontSize: 13, opacity: 0.92 }}>Learn how the confidential voice hotline works</div>
          </div>
        </div>
        <button
          className="shape-pill"
          onClick={() => navigate('voice')}
          style={{
            background: '#fff',
            color: 'var(--orange-700)',
            border: 'none',
            padding: '9px 16px',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          Open Voice Guide
        </button>
      </div>

      {/* Search & Filter */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ position: 'relative' }}>
          <Search size={18} color="var(--muted)" style={{ position: 'absolute', left: 14, top: 14 }} />
          <input
            className="input-orange"
            style={{ paddingLeft: 42 }}
            placeholder={tr('support_search')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={!type ? 'btn-orange' : 'btn-outline-orange'}
            style={{ padding: '7px 14px', fontSize: 13 }}
            onClick={() => setType(null)}
          >
            {tr('support_all')}
          </button>
          {types.map((t) => (
            <button
              key={t}
              className={type === t ? 'btn-orange' : 'btn-outline-orange'}
              style={{ padding: '7px 14px', fontSize: 13 }}
              onClick={() => setType(t)}
            >
              {tr(`type_${t}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Service Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 14 }}>
        {filtered.map((s) => (
          <div key={s.id} className="orange-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                className="shape-pill"
                style={{
                  background: 'var(--orange-100)',
                  color: 'var(--orange-800)',
                  padding: '4px 10px',
                  fontSize: 11.5,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                }}
              >
                {tr(`type_${s.type}`)}
              </span>
              <PhoneCall size={18} color="var(--orange-600)" />
            </div>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{resolveLText(s.name, lang)}</h3>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)', lineHeight: 1.45 }}>
              {resolveLText(s.what, lang)}
            </p>
            <div style={{ marginTop: 'auto', paddingTop: 8, fontSize: 13, fontWeight: 700, color: 'var(--orange-800)' }}>
              {s.verified && s.phone ? (
                <a href={`tel:${s.phone}`} className="btn-orange" style={{ textDecoration: 'none' }}>
                  <PhoneCall size={15} />
                  {s.phone}
                </a>
              ) : (
                <span style={{ color: 'var(--muted)', fontWeight: 600 }}>
                  Number pending local verification
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PrivacyPage() {
  const { lang, tr, hasCustomCode, setUnlockCode, quickExit, showToast } = useApp();
  const [newCode, setNewCode] = useState('');
  const [showCodeForm, setShowCodeForm] = useState(false);

  const handleSaveCode = async (e) => {
    e.preventDefault();
    if (!/^\d{4,6}$/.test(newCode)) {
      showToast('Please enter 4 to 6 digits');
      return;
    }
    await setUnlockCode(newCode);
    setNewCode('');
    setShowCodeForm(false);
    showToast(tr('privacy_code_saved'));
  };

  const sections = [
    { icon: Smartphone, title: tr('privacy_stored_title'), body: tr('privacy_stored_body') },
    { icon: Cloud, title: tr('privacy_sent_title'), body: tr('privacy_sent_body') },
    { icon: LogOut, title: tr('privacy_exit_title'), body: tr('privacy_exit_body') },
  ];

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="orange-card shape-wave-card" style={{ padding: 22, background: 'var(--grad-warm)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ShieldCheck size={24} color="var(--orange-600)" />
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>{tr('privacy_title')}</h2>
        </div>
      </div>

      {sections.map((sec, idx) => {
        const Icon = sec.icon;
        return (
          <div key={idx} className="orange-card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <Icon size={20} color="var(--orange-600)" />
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{sec.title}</h3>
            </div>
            <p style={{ margin: 0, lineHeight: 1.55, color: '#432818', fontSize: 14.5 }}>{sec.body}</p>
          </div>
        );
      })}

      {/* Unlock Code Section */}
      <div className="orange-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <Lock size={20} color="var(--orange-600)" />
          <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{tr('privacy_code_title')}</h3>
        </div>
        <p style={{ margin: '0 0 12px', lineHeight: 1.55, fontSize: 14.5 }}>
          {hasCustomCode ? tr('privacy_code_custom') : tr('privacy_code_default')}
          <br />
          {tr('privacy_code_howto')}
        </p>

        {!showCodeForm ? (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn-orange" onClick={() => setShowCodeForm(true)}>
              {tr('privacy_code_change')}
            </button>
            <button className="btn-outline-orange" onClick={quickExit}>
              Test Calculator Disguise
            </button>
          </div>
        ) : (
          <form onSubmit={handleSaveCode} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              className="input-orange"
              style={{ maxWidth: 180 }}
              type="password"
              inputMode="numeric"
              placeholder="4–6 digits"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
            />
            <button type="submit" className="btn-orange">
              <CheckCircle2 size={16} />
              Save
            </button>
            <button type="button" className="btn-outline-orange" onClick={() => setShowCodeForm(false)}>
              Cancel
            </button>
          </form>
        )}
      </div>

      {/* Voice Help */}
      <div className="orange-card" style={{ padding: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <Volume2 size={20} color="var(--orange-600)" />
          <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>{tr('voice_help_title')}</h3>
        </div>
        <p style={{ margin: '0 0 12px', fontSize: 14.5 }}>{tr('voice_help_intro')}</p>
        {isSpeechSupported() && (
          <button
            className="btn-outline-orange"
            onClick={() =>
              speakText(
                `${tr('privacy_exit_title')}. ${tr('privacy_exit_body')}`,
                lang
              )
            }
          >
            <Volume2 size={16} />
            Play Audio Guide
          </button>
        )}
      </div>
    </div>
  );
}
