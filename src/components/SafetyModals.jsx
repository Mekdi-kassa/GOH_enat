import React from 'react';
import { PhoneCall, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../core/appContext';

export function DistressModal() {
  const { distressOpen, setDistressOpen, navigate, tr } = useApp();
  if (!distressOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(42, 21, 9, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 1000,
      }}
    >
      <div
        className="orange-card"
        style={{
          maxWidth: 460,
          width: '100%',
          padding: 24,
          borderColor: '#ef4444',
          background: '#fffaf7',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#b91c1c' }}>
            <ShieldAlert size={26} />
            <h2 style={{ margin: 0, fontSize: 20 }}>{tr('sm_safe_title')}</h2>
          </div>
          <button
            onClick={() => setDistressOpen(false)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6e4e3a' }}
            aria-label={tr('sm_close')}
          >
            <X size={20} />
          </button>
        </div>
        <p style={{ color: '#432818', lineHeight: 1.55, marginTop: 0 }}>
          {tr('sm_danger_text')}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14, fontSize: 13.5, fontWeight: 700 }}>
          <a href="tel:7711" className="shape-pill" style={{ background: '#fee2e2', color: '#991b1b', padding: '6px 12px', textDecoration: 'none' }}>
            {tr('sm_helpline')}
          </a>
          <a href="tel:991" className="shape-pill" style={{ background: '#fee2e2', color: '#991b1b', padding: '6px 12px', textDecoration: 'none' }}>
            {tr('sm_police')}
          </a>
          <a href="tel:+251115508394" className="shape-pill" style={{ background: '#ffedd5', color: '#9a3412', padding: '6px 12px', textDecoration: 'none' }}>
            {tr('sm_ewla')}
          </a>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
          <button
            className="btn-orange"
            style={{ background: '#c62828' }}
            onClick={() => {
              setDistressOpen(false);
              navigate('helplines');
            }}
          >
            <PhoneCall size={18} />
            {tr('sm_view_helplines')}
          </button>
          <button
            className="btn-outline-orange"
            onClick={() => {
              setDistressOpen(false);
              navigate('plan');
            }}
          >
            {tr('sm_open_plan')}
          </button>
          <button className="btn-ghost-orange" onClick={() => setDistressOpen(false)}>
            {tr('sm_i_am_safe')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PrivacyIntroModal() {
  const { seenIntro, markIntroSeen, navigate, tr } = useApp();
  if (seenIntro) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(42, 21, 9, 0.58)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 950,
      }}
    >
      <div className="orange-card shape-squircle" style={{ maxWidth: 480, width: '100%', padding: 26 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <div
            className="shape-hex"
            style={{
              width: 48,
              height: 48,
              background: 'var(--grad-orange)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              flexShrink: 0,
            }}
          >
            <ShieldCheck size={24} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, color: 'var(--espresso)' }}>{tr('sm_welcome_title')}</h2>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>{tr('sm_welcome_sub')}</div>
          </div>
        </div>

        <ul style={{ paddingLeft: 18, color: '#432818', lineHeight: 1.6, margin: '10px 0 18px' }}>
          <li>
            <strong>{tr('sm_b1_h')}</strong> {tr('sm_b1')}
          </li>
          <li>
            <strong>{tr('sm_b2_h')}</strong> {tr('sm_b2')}
          </li>
          <li>
            <strong>{tr('sm_b3_h')}</strong> {tr('sm_b3')}
          </li>
        </ul>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button
            className="btn-outline-orange"
            onClick={() => {
              markIntroSeen();
              navigate('privacy');
            }}
          >
            {tr('sm_privacy_settings')}
          </button>
          <button className="btn-orange" onClick={markIntroSeen}>
            {tr('sm_got_it')}
          </button>
        </div>
      </div>
    </div>
  );
}
