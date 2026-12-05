import React from 'react';
import { PhoneCall, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../core/appContext';

export function DistressModal() {
  const { distressOpen, setDistressOpen, navigate } = useApp();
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
            <h2 style={{ margin: 0, fontSize: 20 }}>Are you safe right now?</h2>
          </div>
          <button
            onClick={() => setDistressOpen(false)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6e4e3a' }}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
        <p style={{ color: '#432818', lineHeight: 1.55, marginTop: 0 }}>
          It sounds like you might be in immediate danger. Your safety comes first. If you can, move to a safe place and
          reach out immediately:
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14, fontSize: 13.5, fontWeight: 700 }}>
          <a href="tel:7711" className="shape-pill" style={{ background: '#fee2e2', color: '#991b1b', padding: '6px 12px', textDecoration: 'none' }}>
            National GBV Helpline: 7711
          </a>
          <a href="tel:991" className="shape-pill" style={{ background: '#fee2e2', color: '#991b1b', padding: '6px 12px', textDecoration: 'none' }}>
            Police: 991
          </a>
          <a href="tel:+251115508394" className="shape-pill" style={{ background: '#ffedd5', color: '#9a3412', padding: '6px 12px', textDecoration: 'none' }}>
            EWLA Legal: +251 11 550 8394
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
            View Helplines & Support
          </button>
          <button
            className="btn-outline-orange"
            onClick={() => {
              setDistressOpen(false);
              navigate('plan');
            }}
          >
            Open Safety Plan
          </button>
          <button className="btn-ghost-orange" onClick={() => setDistressOpen(false)}>
            I am safe right now
          </button>
        </div>
      </div>
    </div>
  );
}

export function PrivacyIntroModal() {
  const { seenIntro, markIntroSeen, navigate } = useApp();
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
            <h2 style={{ margin: 0, fontSize: 20, color: 'var(--espresso)' }}>Welcome to Goh — Your Privacy First</h2>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>Built for safety, offline access & discretion</div>
          </div>
        </div>

        <ul style={{ paddingLeft: 18, color: '#432818', lineHeight: 1.6, margin: '10px 0 18px' }}>
          <li>
            <strong>Session-only data:</strong> Posts, check-ins, safety plans, and health logs stay in memory only and
            wipe immediately on Quick Exit.
          </li>
          <li>
            <strong>Quick Exit & Calculator Disguise:</strong> Tap the red <em>Quick Exit</em> button (or press{' '}
            <code>Esc</code> twice) to switch instantly to a working calculator.
          </li>
          <li>
            <strong>Unlock Code:</strong> Type <code>1357=</code> on the calculator to return. You can set your own
            custom code in Privacy settings.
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
            Privacy Settings
          </button>
          <button className="btn-orange" onClick={markIntroSeen}>
            Got it, Continue
          </button>
        </div>
      </div>
    </div>
  );
}
