// Client-side Zero-Knowledge End-to-End Encryption (AES-256-GCM + PBKDF2).
// The encryption key is derived in the browser and NEVER sent to the backend.

const enc = new TextEncoder();
const dec = new TextDecoder();

function toBase64(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

function fromBase64(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function generateSaltHex() {
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function deriveAuthVerifier(passphrase) {
  const hash = await window.crypto.subtle.digest('SHA-256', enc.encode(`${passphrase}:goh-auth-v1`));
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function deriveAesKey(passphrase, saltHex) {
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: enc.encode(saltHex),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptVault(aesKey, dataObj) {
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const plainBytes = enc.encode(JSON.stringify(dataObj));
  const cipherBuf = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, plainBytes);
  return {
    iv: toBase64(iv),
    ciphertext: toBase64(cipherBuf),
  };
}

export async function decryptVault(aesKey, payload) {
  if (!payload?.iv || !payload?.ciphertext) return null;
  const iv = fromBase64(payload.iv);
  const cipherBytes = fromBase64(payload.ciphertext);
  const plainBuf = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, cipherBytes);
  return JSON.parse(dec.decode(plainBuf));
}
