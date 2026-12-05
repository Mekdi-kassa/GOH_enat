import React, { useState } from 'react';
import { KeyRound, Lock, LogIn, LogOut, ShieldCheck, Trash2, UserCheck, UserPlus } from 'lucide-react';
import { useApp } from '../core/appContext';

export default function AuthPage() {
  const { auth, registerVaultUser, loginVaultUser, logoutVaultUser, deleteRemoteVault, navigate, tr } = useApp();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (username.trim().length < 3 || passphrase.length < 6) {
      setError(tr('au_err_short'));
      return;
    }
    setBusy(true);
    try {
      if (mode === 'register') {
        await registerVaultUser(username.trim(), passphrase);
      } else {
        await loginVaultUser(username.trim(), passphrase);
      }
    } catch (err) {
      setError(err.message || tr('au_err_server'));
    } finally {
      setBusy(false);
    }
  };

  if (auth) {
    return (
      <div style={{ maxWidth: 540, margin: '0 auto' }}>
        <div className="orange-card shape-squircle" style={{ padding: 26 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <div
              className="shape-hex"
              style={{
                width: 48,
                height: 48,
                background: 'var(--grad-orange)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <UserCheck size={22} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>@{auth.username}</h2>
              <div style={{ fontSize: 13, color: '#15803d', fontWeight: 700 }}>
                {tr('au_e2e')}
              </div>
            </div>
          </div>

          <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.55, marginTop: 0 }}>
            {tr('au_key_note')}
          </p>

          <div style={{ padding: 12, borderRadius: 14, background: 'var(--orange-50)', fontSize: 13, marginBottom: 18 }}>
            {tr('au_last_sync')}{' '}
            <strong>{auth.syncedAt ? new Date(auth.syncedAt).toLocaleTimeString() : tr('au_syncing')}</strong>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn-orange" onClick={logoutVaultUser}>
              <LogOut size={16} />
              {tr('au_signout')}
            </button>
            <button
              className="btn-outline-orange"
              style={{ borderColor: '#dc2626', color: '#b91c1c' }}
              onClick={deleteRemoteVault}
            >
              <Trash2 size={16} />
              {tr('au_wipe')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto' }}>
      <div className="orange-card shape-squircle" style={{ padding: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <div
            className="shape-hex"
            style={{
              width: 48,
              height: 48,
              background: 'var(--grad-orange)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Lock size={22} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>
              {mode === 'login' ? tr('au_title_login') : tr('au_title_register')}
            </h2>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>
              {tr('au_sub')}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 8,
            background: 'var(--orange-50)',
            padding: 5,
            borderRadius: 999,
            marginBottom: 18,
          }}
        >
          <button
            type="button"
            className={mode === 'login' ? 'btn-orange' : 'btn-ghost-orange'}
            style={{ flex: 1, padding: '8px 12px', fontSize: 13.5 }}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            <LogIn size={15} /> {tr('au_tab_login')}
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'btn-orange' : 'btn-ghost-orange'}
            style={{ flex: 1, padding: '8px 12px', fontSize: 13.5 }}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            <UserPlus size={15} /> {tr('au_tab_register')}
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
              {tr('au_label_user')}
            </label>
            <input
              className="input-orange"
              placeholder={tr('au_ph_user')}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
              {tr('au_label_pass')}
            </label>
            <input
              type="password"
              className="input-orange"
              placeholder={tr('au_ph_pass')}
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </div>

          {error && (
            <div style={{ padding: '10px 12px', borderRadius: 12, background: '#fef2f2', color: '#991b1b', fontSize: 13.5, fontWeight: 600 }}>
              {error}
            </div>
          )}

          <div style={{ padding: 12, borderRadius: 14, background: 'var(--orange-50)', fontSize: 12.5, color: 'var(--espresso)', display: 'flex', gap: 8 }}>
            <ShieldCheck size={18} color="var(--orange-600)" style={{ flexShrink: 0 }} />
            <span>
              {tr('au_pass_note')}
            </span>
          </div>

          <button type="submit" className="btn-orange" disabled={busy}>
            <KeyRound size={16} />
            {busy ? tr('au_encrypting') : mode === 'login' ? tr('au_unlock') : tr('au_create_vault')}
          </button>

          <button
            type="button"
            className="btn-outline-orange"
            onClick={() => navigate('home')}
          >
            {tr('au_anon')}
          </button>
        </form>
      </div>
    </div>
  );
}
