import React, { useState } from 'react';
import { KeyRound, Lock, LogIn, LogOut, ShieldCheck, Trash2, UserCheck, UserPlus } from 'lucide-react';
import { useApp } from '../core/appContext';

export default function AuthPage() {
  const { auth, registerVaultUser, loginVaultUser, logoutVaultUser, deleteRemoteVault, navigate } = useApp();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (username.trim().length < 3 || passphrase.length < 6) {
      setError('Use a pseudonym (min 3 chars) and passphrase (min 6 chars).');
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
      setError(err.message || 'Could not reach vault server (make sure backend is running on port 4000).');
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
                End-to-End Encrypted (AES-256-GCM) • 1-to-1 Private Vault
              </div>
            </div>
          </div>

          <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.55, marginTop: 0 }}>
            Your encryption key is derived in your browser and never leaves your device. The server only stores an
            opaque encrypted blob for your account—nobody else can read your Safety Plan, Check-ins, or Health logs.
          </p>

          <div style={{ padding: 12, borderRadius: 14, background: 'var(--orange-50)', fontSize: 13, marginBottom: 18 }}>
            Last encrypted sync:{' '}
            <strong>{auth.syncedAt ? new Date(auth.syncedAt).toLocaleTimeString() : 'Syncing...'}</strong>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn-orange" onClick={logoutVaultUser}>
              <LogOut size={16} />
              Sign Out &amp; Clear Memory
            </button>
            <button
              className="btn-outline-orange"
              style={{ borderColor: '#dc2626', color: '#b91c1c' }}
              onClick={deleteRemoteVault}
            >
              <Trash2 size={16} />
              Wipe Server Vault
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
              {mode === 'login' ? 'Sign In to Encrypted Vault' : 'Create Anonymous Vault'}
            </h2>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>
              Zero-Knowledge AES-256-GCM • No email or phone required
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
            <LogIn size={15} /> Sign In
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
            <UserPlus size={15} /> Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
              Pseudonym / Anonymous Username (do not use your real name)
            </label>
            <input
              className="input-orange"
              placeholder="e.g. sunrise_24"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
              Secret Passphrase (derives your AES-256 key locally)
            </label>
            <input
              type="password"
              className="input-orange"
              placeholder="Minimum 6 characters"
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
              Your passphrase never leaves your browser. Only an encrypted 1-to-1 vault blob is stored on the server.
            </span>
          </div>

          <button type="submit" className="btn-orange" disabled={busy}>
            <KeyRound size={16} />
            {busy ? 'Encrypting...' : mode === 'login' ? 'Unlock Private Vault' : 'Create Encrypted Vault'}
          </button>

          <button
            type="button"
            className="btn-outline-orange"
            onClick={() => navigate('home')}
          >
            Continue Anonymously (No Login Needed)
          </button>
        </form>
      </div>
    </div>
  );
}
