import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { trKey } from './i18n';
import { stopSpeech } from './tts';
import {
  decryptVault,
  deriveAesKey,
  deriveAuthVerifier,
  encryptVault,
  generateSaltHex,
} from './cryptoVault';

const VAULT_API = import.meta.env.VITE_VAULT_API || 'http://127.0.0.1:4000';

const STORAGE_KEYS = {
  HASH: 'goh_unlock_hash',
  SALT: 'goh_unlock_salt',
  SEEN_INTRO: 'goh_seen_intro',
};

const DEFAULT_CODE = '1357';

async function hashWithSalt(code, salt) {
  const input = `${salt}:${code}`;
  if (window.crypto?.subtle) {
    const data = new TextEncoder().encode(input);
    const buf = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash if crypto.subtle is unavailable
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function createInitialSession() {
  const today = new Date();
  const dateOnly = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const addDays = (d, days) => {
    const r = new Date(d);
    r.setDate(r.getDate() + days);
    return dateOnly(r);
  };

  return {
    posts: [],
    likes: {},
    comments: {},
    checkinAnswers: {},
    safetyChecked: {},
    safetyNotes: {},
    prepareNotes: {
      who: '',
      when: '',
      what: '',
      need: '',
      safePlace: '',
    },
    tutorConsent: false,
    tutorTurns: [],
    storyState: {
      completedChapters: [],
      confidence: 50,
    },
    period: {
      lastPeriodStart: addDays(today, -14).toISOString().slice(0, 10),
      cycleLength: 28,
      periodLength: 5,
      symptoms: {},
      notes: {},
      history: [],
    },
    pregnancy: {
      dueDate: addDays(today, 119).toISOString().slice(0, 10),
      kicks: 0,
      lastKick: null,
      appointments: [],
      checklist: {
        'Prenatal vitamins': false,
        'Drink enough water': false,
        'Kick counting': false,
        'Rest and stretch': false,
      },
    },
    postpartum: {
      birthDate: addDays(today, -14).toISOString().slice(0, 10),
      feedings: [],
      mood: null,
      diapers: 0,
      lastDiaper: null,
      sleepStart: null,
      lastSleepMinutes: null,
    },
  };
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem('goh_lang');
      return saved && ['en', 'am', 'om', 'ti'].includes(saved) ? saved : 'en';
    } catch {
      return 'en';
    }
  });
  const setLang = useCallback((code) => {
    setLangState(code);
    try {
      localStorage.setItem('goh_lang', code);
    } catch {
      // ignore (private mode)
    }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const [route, setRoute] = useState({ page: 'home', params: {} });
  const [camouflaged, setCamouflaged] = useState(false);
  const [seenIntro, setSeenIntro] = useState(() => localStorage.getItem(STORAGE_KEYS.SEEN_INTRO) === '1');
  const [hasCustomCode, setHasCustomCode] = useState(() => Boolean(localStorage.getItem(STORAGE_KEYS.HASH)));
  const [session, setSession] = useState(() => createInitialSession());
  const [distressOpen, setDistressOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [toast, setToast] = useState(null);
  const [auth, setAuth] = useState(null); // { username, token, aesKey, syncedAt }
  const syncTimerRef = useRef(null);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  }, []);

  const quickExit = useCallback(() => {
    stopSpeech();
    setAuth(null);
    setSession(createInitialSession());
    setRoute({ page: 'home', params: {} });
    setDistressOpen(false);
    setToast(null);
    setCamouflaged(true);
  }, []);

  // Auto-encrypt & sync 1-to-1 vault when signed in
  useEffect(() => {
    if (!auth?.token || !auth?.aesKey) return;
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(async () => {
      try {
        const encrypted = await encryptVault(auth.aesKey, session);
        const res = await fetch(`${VAULT_API}/api/vault`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${auth.token}`,
          },
          body: JSON.stringify(encrypted),
        });
        if (res.ok) {
          const data = await res.json();
          setAuth((a) => (a ? { ...a, syncedAt: data.updatedAt } : null));
        }
      } catch {
        // Offline or backend unreachable; stays in memory
      }
    }, 600);
    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [session, auth?.token, auth?.aesKey]);

  const navigate = useCallback((page, params = {}) => {
    setRoute({ page, params });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const registerVaultUser = useCallback(async (username, passphrase) => {
    const encSalt = generateSaltHex();
    const authVerifier = await deriveAuthVerifier(passphrase);
    const res = await fetch(`${VAULT_API}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, authVerifier, encSalt }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');

    const aesKey = await deriveAesKey(passphrase, data.encSalt);
    // Encrypt current session into the new 1-to-1 vault immediately
    const encrypted = await encryptVault(aesKey, session);
    await fetch(`${VAULT_API}/api/vault`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${data.token}`,
      },
      body: JSON.stringify(encrypted),
    });

    setAuth({ username: data.username, token: data.token, aesKey, syncedAt: Date.now() });
    showToast(`Encrypted vault created for @${data.username}`);
    navigate('home');
  }, [session, showToast, navigate]);

  const loginVaultUser = useCallback(async (username, passphrase) => {
    const authVerifier = await deriveAuthVerifier(passphrase);
    const res = await fetch(`${VAULT_API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, authVerifier }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');

    const aesKey = await deriveAesKey(passphrase, data.encSalt);
    const vaultRes = await fetch(`${VAULT_API}/api/vault`, {
      headers: { Authorization: `Bearer ${data.token}` },
    });
    if (vaultRes.ok) {
      const { vault } = await vaultRes.json();
      if (vault) {
        const decrypted = await decryptVault(aesKey, vault);
        if (decrypted) setSession(decrypted);
      }
    }

    setAuth({ username: data.username, token: data.token, aesKey, syncedAt: Date.now() });
    showToast(`Unlocked 1-to-1 encrypted vault for @${data.username}`);
    navigate('home');
  }, [showToast, navigate]);

  const logoutVaultUser = useCallback(() => {
    setAuth(null);
    setSession(createInitialSession());
    showToast('Signed out & cleared session memory');
    navigate('home');
  }, [showToast, navigate]);

  const deleteRemoteVault = useCallback(async () => {
    if (!auth?.token) return;
    await fetch(`${VAULT_API}/api/vault`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${auth.token}` },
    });
    setSession(createInitialSession());
    showToast('Encrypted vault permanently wiped from server');
  }, [auth?.token, showToast]);

  // Double-Escape keyboard shortcut for Quick Exit
  useEffect(() => {
    let lastEsc = 0;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !camouflaged) {
        const now = Date.now();
        if (now - lastEsc < 900) {
          quickExit();
        }
        lastEsc = now;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [camouflaged, quickExit]);

  const tryUnlock = useCallback(async (recentKeys) => {
    if (!recentKeys.endsWith('=')) return false;
    const storedHash = localStorage.getItem(STORAGE_KEYS.HASH);
    const storedSalt = localStorage.getItem(STORAGE_KEYS.SALT);

    if (!storedHash || !storedSalt) {
      if (recentKeys.endsWith(`${DEFAULT_CODE}=`)) {
        setCamouflaged(false);
        return true;
      }
      return false;
    }

    // Check 4..6 digit suffixes before '='
    const body = recentKeys.slice(0, -1);
    for (let len = 4; len <= 6; len++) {
      if (body.length >= len) {
        const candidate = body.slice(-len);
        const candidateHash = await hashWithSalt(candidate, storedSalt);
        if (candidateHash === storedHash) {
          setCamouflaged(false);
          return true;
        }
      }
    }
    return false;
  }, []);

  const setUnlockCode = useCallback(async (digits) => {
    const salt = Math.random().toString(36).slice(2) + Date.now().toString(36);
    const hash = await hashWithSalt(digits, salt);
    localStorage.setItem(STORAGE_KEYS.SALT, salt);
    localStorage.setItem(STORAGE_KEYS.HASH, hash);
    setHasCustomCode(true);
  }, []);

  const markIntroSeen = useCallback(() => {
    localStorage.setItem(STORAGE_KEYS.SEEN_INTRO, '1');
    setSeenIntro(true);
  }, []);

  const tr = useCallback((key, vars) => trKey(key, lang, vars), [lang]);

  const value = {
    lang,
    setLang,
    tr,
    route,
    navigate,
    camouflaged,
    setCamouflaged,
    quickExit,
    tryUnlock,
    seenIntro,
    markIntroSeen,
    hasCustomCode,
    setUnlockCode,
    session,
    setSession,
    distressOpen,
    setDistressOpen,
    isOnline,
    toast,
    showToast,
    auth,
    registerVaultUser,
    loginVaultUser,
    logoutVaultUser,
    deleteRemoteVault,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
