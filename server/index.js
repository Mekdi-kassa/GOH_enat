import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, 'vault_store.json');
const PORT = Number(process.env.VAULT_PORT || 4000);
const TOKEN_SECRET = process.env.VAULT_TOKEN_SECRET || crypto.randomBytes(32).toString('hex');

function loadStore() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    }
  } catch {
    // ignore corrupt store
  }
  return { users: {}, vaults: {} };
}

function saveStore(store) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf8');
}

function hashAuthVerifier(verifier, salt) {
  return crypto.scryptSync(String(verifier), String(salt), 32).toString('hex');
}

function signToken(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (data.exp && Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

function sendJson(res, status, obj) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  });
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const store = loadStore();

  try {
    if (req.method === 'GET' && url.pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, e2ee: true });
    }

    if (req.method === 'POST' && url.pathname === '/api/auth/register') {
      const { username, authVerifier, encSalt } = await readBody(req);
      const cleanUser = String(username || '').trim().toLowerCase();
      if (!cleanUser || cleanUser.length < 3 || !authVerifier || !encSalt) {
        return sendJson(res, 400, { error: 'Username (min 3 chars) and passphrase required' });
      }
      if (store.users[cleanUser]) {
        return sendJson(res, 409, { error: 'Username already taken' });
      }
      const userId = crypto.randomUUID();
      const authSalt = crypto.randomBytes(16).toString('hex');
      const authHash = hashAuthVerifier(authVerifier, authSalt);

      store.users[cleanUser] = {
        userId,
        username: cleanUser,
        authSalt,
        authHash,
        encSalt: String(encSalt),
        createdAt: Date.now(),
      };
      saveStore(store);

      const token = signToken({ userId, username: cleanUser, exp: Date.now() + 1000 * 60 * 60 * 24 });
      return sendJson(res, 201, { token, username: cleanUser, encSalt: String(encSalt) });
    }

    if (req.method === 'POST' && url.pathname === '/api/auth/login') {
      const { username, authVerifier } = await readBody(req);
      const cleanUser = String(username || '').trim().toLowerCase();
      const user = store.users[cleanUser];
      if (!user || !authVerifier) {
        return sendJson(res, 401, { error: 'Invalid username or passphrase' });
      }
      const candidate = Buffer.from(hashAuthVerifier(authVerifier, user.authSalt), 'hex');
      const actual = Buffer.from(user.authHash, 'hex');
      if (candidate.length !== actual.length || !crypto.timingSafeEqual(candidate, actual)) {
        return sendJson(res, 401, { error: 'Invalid username or passphrase' });
      }

      const token = signToken({ userId: user.userId, username: cleanUser, exp: Date.now() + 1000 * 60 * 60 * 24 });
      return sendJson(res, 200, { token, username: cleanUser, encSalt: user.encSalt });
    }

    // Authenticated 1-to-1 Encrypted Vault Routes
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    const claims = verifyToken(token);
    if (!claims) {
      return sendJson(res, 401, { error: 'Unauthorized' });
    }

    if (req.method === 'GET' && url.pathname === '/api/vault') {
      const vault = store.vaults[claims.userId] || null;
      return sendJson(res, 200, { vault });
    }

    if (req.method === 'PUT' && url.pathname === '/api/vault') {
      const { iv, ciphertext } = await readBody(req);
      if (!iv || !ciphertext) {
        return sendJson(res, 400, { error: 'Encrypted payload (iv + ciphertext) required' });
      }
      // Server stores ONLY opaque encrypted bytes—never plaintext
      store.vaults[claims.userId] = {
        iv: String(iv),
        ciphertext: String(ciphertext),
        updatedAt: Date.now(),
      };
      saveStore(store);
      return sendJson(res, 200, { ok: true, updatedAt: store.vaults[claims.userId].updatedAt });
    }

    if (req.method === 'DELETE' && url.pathname === '/api/vault') {
      delete store.vaults[claims.userId];
      saveStore(store);
      return sendJson(res, 200, { ok: true });
    }

    return sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    return sendJson(res, 400, { error: err.message || 'Bad request' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Goh E2EE Vault backend listening on http://127.0.0.1:${PORT}`);
});
