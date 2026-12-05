import React, { useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  Globe,
  Lock,
  Menu,
  Plus,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../core/appContext';
import { LANGUAGES } from '../core/i18n';
import VoiceFab from './VoiceFab';

const TOP_NAV = [
  { id: 'home', labelKey: 'home_nav' },
  { id: 'learn', labelKey: 'learn' },
  { id: 'goh2', labelKey: 'goh2_nav' },
  { id: 'checkin', labelKey: 'checkin' },
  { id: 'plan', labelKey: 'plan' },
  { id: 'helplines', labelKey: 'support' },
  { id: 'health', labelKey: 'health' },
  { id: 'tutor', labelKey: 'ask' },
  { id: 'plans', labelKey: 'b2b_nav' },
];

export default function AppShell({ children }) {
  const { lang, setLang, tr, route, navigate, quickExit, isOnline, toast, auth } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isHome = route.page === 'home';

  const handleNav = (id) => {
    setMobileMenuOpen(false);
    navigate(id);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--cream)' }}>
      {/* Top Announcement / Safety Bar */}
      <div
        style={{
          background: 'var(--espresso)',
          color: '#ffedd5',
          fontSize: 12,
          padding: '6px 0',
        }}
      >
        <div
          className="website-container"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {isOnline ? <Wifi size={13} color="#fb923c" /> : <WifiOff size={13} color="#fb923c" />}
            <span>{isOnline ? tr('online_badge') : tr('offline_badge')}</span>
            <span className="hide-mobile" style={{ opacity: 0.75 }}>• {tr('demo_ribbon')}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="hide-mobile" style={{ opacity: 0.85 }}>
              {tr('esc_hint')}
            </span>
            <button
              onClick={() => navigate('privacy')}
              style={{
                background: 'none',
                border: 'none',
                color: '#fdba74',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
                padding: 0,
                textDecoration: 'underline',
              }}
            >
              {tr('privacy_title')}
            </button>
          </div>
        </div>
      </div>

      {/* Sticky Website Header / Navbar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 400,
          background: 'rgba(255, 250, 245, 0.94)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1.5px solid var(--border)',
        }}
      >
        <div
          className="website-container"
          style={{
            height: 70,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          {/* Brand Logo */}
          <button
            onClick={() => handleNav('home')}
            style={{
              background: 'none',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              cursor: 'pointer',
              padding: 0,
              flexShrink: 0,
            }}
          >
            <div
              className="shape-hex"
              style={{
                width: 42,
                height: 42,
                background: 'var(--grad-orange)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(234, 88, 12, 0.28)',
                overflow: 'hidden',
              }}
            >
              <img
                src="/assets/goh-logo.png"
                alt="Goh"
                style={{ width: 26, height: 26, objectFit: 'contain', filter: 'brightness(0) invert(1)' }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 21, fontWeight: 800, color: 'var(--espresso)', lineHeight: 1.05 }}>Goh</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--orange-700)' }} className="hide-mobile">{tr('young_women_tag')}</div>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="desktop-nav" aria-label="Main navigation">
            {TOP_NAV.map((item) => {
              const active = route.page === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  style={{
                    background: active ? 'var(--orange-100)' : 'transparent',
                    color: active ? 'var(--orange-800)' : 'var(--espresso)',
                    border: 'none',
                    borderRadius: 999,
                    padding: '8px 11px',
                    fontSize: 13,
                    fontWeight: active ? 700 : 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'background 0.15s ease',
                  }}
                >
                  {item.raw ? item.labelKey : tr(item.labelKey)}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <div
              className="shape-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '6px 10px',
                background: 'var(--orange-50)',
                border: '1px solid var(--border)',
                color: 'var(--espresso)',
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              <Globe size={14} color="var(--orange-600)" />
              <select
                className="mobile-lang-select"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                aria-label={tr('language')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--espresso)',
                  fontWeight: 700,
                  fontSize: 12.5,
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.menuName}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => navigate('login')}
              className="shape-pill hide-mobile"
              style={{
                background: auth ? 'var(--orange-100)' : '#fff',
                color: 'var(--orange-800)',
                border: '1px solid var(--orange-300)',
                padding: '7px 12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontWeight: 700,
                fontSize: 12.5,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <Lock size={13} />
              <span>{auth ? `@${auth.username}` : 'Sign In'}</span>
            </button>

            <button
              onClick={quickExit}
              className="shape-pill"
              title="Quick Disguise as Calculator (Esc twice)"
              aria-label="Disguise as Calculator"
              style={{
                background: 'var(--grad-orange)',
                color: '#ffffff',
                border: 'none',
                width: 36,
                height: 36,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(234, 88, 12, 0.28)',
                flexShrink: 0,
              }}
            >
              <Plus size={18} />
            </button>

            <button
              onClick={() => navigate('login')}
              className="shape-pill hide-mobile"
              style={{
                background: auth ? 'var(--orange-100)' : '#fff',
                color: 'var(--orange-800)',
                border: '1px solid var(--orange-300)',
                padding: '7px 12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontWeight: 700,
                fontSize: 12.5,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <Lock size={13} />
              <span>{auth ? `@${auth.username}` : 'Sign In'}</span>
            </button>

            <button
              onClick={quickExit}
              className="shape-pill hide-mobile"
              title={`${tr('exit')} (Esc twice)`}
              style={{
                background: '#c62828',
                color: '#ffffff',
                border: 'none',
                padding: '8px 13px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontWeight: 800,
                fontSize: 12.5,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(198, 40, 40, 0.28)',
                whiteSpace: 'nowrap',
              }}
            >
              <Calculator size={14} />
              <span>{tr('exit')}</span>
            </button>

            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              style={{
                background: 'var(--orange-100)',
                border: 'none',
                borderRadius: 12,
                width: 38,
                height: 38,
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--orange-800)',
                cursor: 'pointer',
              }}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div >

        {/* Mobile / Tablet Dropdown Menu */}
        {
          mobileMenuOpen && (
            <div
              style={{
                background: '#fff',
                borderTop: '1px solid var(--border)',
                padding: '12px 20px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              {TOP_NAV.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  style={{
                    textAlign: 'left',
                    padding: '10px 14px',
                    borderRadius: 12,
                    border: 'none',
                    background: route.page === item.id ? 'var(--orange-100)' : 'transparent',
                    color: route.page === item.id ? 'var(--orange-800)' : 'var(--espresso)',
                    fontWeight: 700,
                    fontSize: 14.5,
                    cursor: 'pointer',
                  }}
                >
                  {item.raw ? item.labelKey : tr(item.labelKey)}
                </button>
              ))
              }
              <button
                onClick={() => handleNav('login')}
                style={{
                  textAlign: 'left',
                  padding: '10px 14px',
                  borderRadius: 12,
                  border: 'none',
                  background: route.page === 'login' ? 'var(--orange-100)' : 'var(--orange-50)',
                  color: 'var(--orange-800)',
                  fontWeight: 700,
                  fontSize: 14.5,
                  cursor: 'pointer',
                }}
              >
                {auth ? `@${auth.username}` : 'Sign In (Encrypted Vault)'}
              </button>
            </div >
          )
        }
      </header >

      {/* Subpage Breadcrumb Bar */}
      {
        !isHome && (
          <div style={{ background: 'var(--orange-50)', borderBottom: '1px solid var(--border)' }}>
            <div
              className="website-container"
              style={{
                paddingTop: 10,
                paddingBottom: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <button
                onClick={() => navigate('home')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--orange-800)',
                  fontWeight: 700,
                  fontSize: 13.5,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <ArrowLeft size={16} />
                {tr('back_home')}
              </button>
              <span style={{ fontSize: 12.5, color: 'var(--muted)', fontWeight: 600 }}>
                Session-only • Private browsing
              </span>
            </div>
          </div>
        )
      }

      {/* Main Website Content */}
      <main className="website-container" style={{ flex: 1, paddingTop: 28, paddingBottom: 48 }}>
        {children}
      </main>

      {/* Website Footer */}
      <footer
        style={{
          background: '#fff3e6',
          borderTop: '1.5px solid var(--border)',
          padding: '40px 0 28px',
          marginTop: 'auto',
        }}
      >
        <div className="website-container">
          <div className="footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div
                  className="shape-hex"
                  style={{
                    width: 34,
                    height: 34,
                    background: 'var(--grad-orange)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                  }}
                >
                  G
                </div>
                <span style={{ fontSize: 18, fontWeight: 800 }}>{tr('footer_brand')}</span>
              </div>
              <p style={{ margin: '0 0 10px', fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.55 }}>
                {tr('footer_desc')}
              </p>
              <div style={{ fontSize: 12.5, color: 'var(--orange-800)', fontWeight: 700 }}>
                {tr('footer_unlock')} <code>1357=</code>
              </div>
            </div>

            <div>
              <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 10 }}>{tr('footer_col_1')}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <FooterLink label={tr('learn')} onClick={() => navigate('learn')} />
                <FooterLink label={tr('goh2_nav')} onClick={() => navigate('goh2')} />
                <FooterLink label={tr('myths')} onClick={() => navigate('myths')} />
                <FooterLink label={tr('ask')} onClick={() => navigate('tutor')} />
              </div>
            </div>

            <div>
              <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 10 }}>{tr('footer_col_2')}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <FooterLink label={tr('checkin')} onClick={() => navigate('checkin')} />
                <FooterLink label={tr('plan')} onClick={() => navigate('plan')} />
                <FooterLink label={tr('prepare')} onClick={() => navigate('prepare')} />
                <FooterLink label={tr('friend_guide')} onClick={() => navigate('friend')} />
                <FooterLink label={tr('support')} onClick={() => navigate('helplines')} />
              </div>
            </div>

            <div>
              <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 10 }}>{tr('footer_col_3')}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <FooterLink label={tr('period')} onClick={() => navigate('period')} />
                <FooterLink label={tr('pregnancy')} onClick={() => navigate('pregnancy')} />
                <FooterLink label={tr('postpartum')} onClick={() => navigate('postpartum')} />
                <FooterLink label={tr('ussd')} onClick={() => navigate('ussd')} />
                <FooterLink label={tr('b2b_nav')} onClick={() => navigate('plans')} />
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 28,
              paddingTop: 18,
              borderTop: '1px solid var(--orange-200)',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              fontSize: 12.5,
              color: 'var(--muted)',
            }}
          >
            <span>{tr('demo_ribbon')}</span>
            <button
              onClick={() => navigate('privacy')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--orange-800)',
                fontWeight: 700,
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {tr('privacy_settings_link')}
            </button>
          </div>
        </div>
      </footer >

      {/* Toast Notification */}
      {toast && (
        <div
          className="shape-pill"
          style={{
            position: 'fixed',
            top: 84,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--espresso)',
            color: '#fff',
            padding: '10px 20px',
            fontSize: 14,
            fontWeight: 600,
            zIndex: 900,
            boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
          }}
        >
          {toast}
        </div>
      )}

      <VoiceFab />
    </div>
  );
}

function FooterLink({ label, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: 'none',
        border: 'none',
        textAlign: 'left',
        padding: 0,
        color: 'var(--espresso)',
        fontSize: 13.5,
        fontWeight: 600,
        cursor: 'pointer',
      }}
    >
      {label}
    </button>
  );
}
