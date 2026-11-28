/* Tempa — server Node.js tanpa dependensi eksternal.
 * - File statis dengan CSP ketat (CSP terpisah per worker runner)
 * - Akun (scrypt), sesi HttpOnly (token di-hash SHA-256 di DB), proteksi CSRF
 * - Rate limiting + lockout login, validasi skema progres di server
 * Butuh Node >= 22.13 (node:sqlite).
 */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const { DatabaseSync } = require('node:sqlite');

const scrypt = promisify(crypto.scrypt);
const PORT = Number(process.env.PORT) || 3000;
const PUBLIC = path.join(__dirname, 'public');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const PROD = process.env.NODE_ENV === 'production';
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const REG_CODE = process.env.REGISTRATION_CODE || '';
const REG_CLOSED = process.env.REGISTRATION === 'closed';
const SESSION_DAYS = 30;
const SCRYPT = { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };

/* ---------- ID tantangan (untuk validasi progres) ---------- */
require(path.join(PUBLIC, 'js', 'data-py.js'));
require(path.join(PUBLIC, 'js', 'data-other.js'));
const ALL = [...(globalThis.TEMPA_PY || []), ...(globalThis.TEMPA_OTHER || [])];
const IDS = new Set(ALL.map((c) => c.id));
const MAXPTS = Object.fromEntries(ALL.map((c) => [c.id, [0, 100, 200, 350, 550, 800][c.tier]]));
const TRACKS = new Set(['fondasi', 'data', 'ml', 'dl', 'cv', 'pr', 'ai', 'sim']);

/* ---------- database ---------- */
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'tempa.db'));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE, pass TEXT NOT NULL, created INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created INTEGER NOT NULL, expires INTEGER NOT NULL);
  CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
  CREATE TABLE IF NOT EXISTS progress (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, data TEXT NOT NULL, updated INTEGER NOT NULL);
`);
const q = {
  userByName: db.prepare('SELECT id, username, pass FROM users WHERE username = ?'),
  insertUser: db.prepare('INSERT INTO users (username, pass, created) VALUES (?, ?, ?)'),
  insertSession: db.prepare('INSERT INTO sessions (token_hash, user_id, created, expires) VALUES (?, ?, ?, ?)'),
  sessionUser: db.prepare('SELECT u.id, u.username FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires > ?'),
  deleteSession: db.prepare('DELETE FROM sessions WHERE token_hash = ?'),
  purgeSessions: db.prepare('DELETE FROM sessions WHERE expires <= ?'),
  userSessions: db.prepare('SELECT token_hash FROM sessions WHERE user_id = ? ORDER BY created DESC'),
  getProgress: db.prepare('SELECT data FROM progress WHERE user_id = ?'),
  putProgress: db.prepare('INSERT INTO progress (user_id, data, updated) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated = excluded.updated')
};
setInterval(() => q.purgeSessions.run(Date.now()), 3600 * 1000).unref();

/* ---------- keamanan: header ---------- */
const JSD = 'https://cdn.jsdelivr.net';
const WEBR = 'https://webr.r-wasm.org';
// CSP iframe R: skrip inline diizinkan lewat hash SHA-256 (dihitung saat start).
const R_SANDBOX_HTML = fs.readFileSync(path.join(PUBLIC, 'r-sandbox.html'), 'utf8');
const R_SCRIPT_HASH = crypto.createHash('sha256').update(R_SANDBOX_HTML.match(/<script>([\s\S]*?)<\/script>/)[1]).digest('base64');
const R_SANDBOX_CSP = [
  "default-src 'none'",
  `script-src 'sha256-${R_SCRIPT_HASH}' ${WEBR} 'unsafe-eval' 'wasm-unsafe-eval'`,
  `connect-src ${WEBR}`,
  'worker-src blob:',
  "frame-ancestors 'self'",
  "base-uri 'none'",
  "form-action 'none'"
].join('; ');
const PAGE_CSP = [
  "default-src 'self'",
  `script-src 'self' ${JSD} 'wasm-unsafe-eval'`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self' data: blob:",
  `connect-src 'self' ${JSD}`,
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'"
].join('; ');
// Worker runner: tanpa akses ke API aplikasi ('self' tidak ada di connect-src).
const WORKER_CSP = {
  '/js/workers/js-worker.js': "default-src 'none'; script-src 'self' 'unsafe-eval'; connect-src 'none'",
  '/js/workers/sim-worker.js': "default-src 'none'; script-src 'self' 'unsafe-eval'; connect-src 'none'",
  '/js/workers/py-worker.js': `default-src 'none'; script-src ${JSD} 'unsafe-eval' 'wasm-unsafe-eval'; connect-src ${JSD}`,
  '/js/workers/sql-worker.js': `default-src 'none'; script-src ${JSD} 'wasm-unsafe-eval'; connect-src ${JSD}`,
};
function isSecure(req) {
  if (TRUST_PROXY) return String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
  return !!req.socket.encrypted;
}
function baseHeaders(req, extra = {}) {
  const h = {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    ...extra
  };
  if (isSecure(req)) h['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains';
  return h;
}

/* ---------- util ---------- */
function clientIp(req) {
  if (TRUST_PROXY) {
    const real = req.headers['x-real-ip'];
    if (typeof real === 'string' && real.length < 64) return real.trim();
    const xff = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (xff.length) return xff[xff.length - 1].slice(0, 64);
  }
  return req.socket.remoteAddress || 'unknown';
}
function sendJson(req, res, status, obj, extra = {}) {
  const body = JSON.stringify(obj);
  if (status === 413) {
    extra = { ...extra, Connection: 'close' };
    res.on('finish', () => req.destroy());
  }
  res.writeHead(status, baseHeaders(req, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body),
    ...extra
  }));
  res.end(req.method === 'HEAD' ? undefined : body);
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    let over = false;
    req.on('data', (c) => {
      if (over) return;
      size += c.length;
      if (size > limit) { over = true; reject(Object.assign(new Error('Payload terlalu besar'), { status: 413 })); return; }
      chunks.push(c);
    });
    req.on('end', () => { if (!over) resolve(Buffer.concat(chunks).toString('utf8')); });
    req.on('error', reject);
  });
}
function parseJson(txt) {
  return JSON.parse(txt, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v));
}
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
function parseCookies(header) {
  const out = Object.create(null);
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('=');
    if (i < 1) continue;
    const k = part.slice(0, i).trim();
    if (k.length > 64) continue;
    out[k] = part.slice(i + 1).trim();
  }
  return out;
}
const cookieName = (req) => (isSecure(req) ? '__Host-tempa' : 'tempa');
function sessionCookie(req, token, maxAge) {
  return `${cookieName(req)}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${isSecure(req) ? '; Secure' : ''}`;
}

/* ---------- rate limiting ---------- */
class Limiter {
  constructor(rate, burst, maxKeys = 50000) { this.rate = rate; this.burst = burst; this.maxKeys = maxKeys; this.map = new Map(); }
  take(key, cost = 1) {
    const now = Date.now() / 1000;
    let b = this.map.get(key);
    if (!b) {
      if (this.map.size >= this.maxKeys) this.map.delete(this.map.keys().next().value);
      b = { t: this.burst, last: now };
      this.map.set(key, b);
    }
    b.t = Math.min(this.burst, b.t + (now - b.last) * this.rate);
    b.last = now;
    if (b.t >= cost) { b.t -= cost; return 0; }
    return Math.ceil((cost - b.t) / this.rate);
  }
}
const authLimiter = new Limiter(10 / 60, 10);
const apiLimiter = new Limiter(4, 240);
const failures = new Map(); // username|ip -> { n, until }
const LOCK_AFTER = 8, LOCK_MS = 15 * 60 * 1000;

/* ---------- validasi progres (cermin dari sanitize() di klien) ---------- */
const numv = (v, a, b, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d);
const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);
const ents = (o) => (isObj(o) ? Object.keys(o).map((k) => [k, o[k]]) : []);
function sanitizeProgress(o) {
  const s = { v: 1, best: {}, attempts: [], days: {}, hints: {}, revealed: {}, placement: null,
    reminder: { enabled: false, days: [1, 3, 5], time: '19:30', dur: 45, updatedAt: 0 }, updatedAt: 0 };
  if (!isObj(o)) return s;
  for (const [k, v] of ents(o.best)) if (IDS.has(k) && isObj(v)) s.best[k] = { s: numv(v.s, 0, MAXPTS[k]), p: numv(v.p, 0, 100), n: numv(v.n, 0, 100), at: numv(v.at, 0, 9e15) };
  if (Array.isArray(o.attempts)) {
    s.attempts = o.attempts.filter((a) => isObj(a) && IDS.has(a.id)).slice(-400)
      .map((a) => ({ id: a.id, t: numv(a.t, 0, 9e15), s: numv(a.s, 0, MAXPTS[a.id]), p: numv(a.p, 0, 100), n: numv(a.n, 0, 100) }));
  }
  for (const [k, v] of ents(o.days).slice(-500)) if (/^\d{4}-\d{2}-\d{2}$/.test(k)) s.days[k] = numv(v, 0, 1440);
  for (const [k, v] of ents(o.hints)) if (IDS.has(k)) s.hints[k] = Math.round(numv(v, 0, 10));
  for (const [k, v] of ents(o.revealed)) if (IDS.has(k) && v === true) s.revealed[k] = true;
  if (isObj(o.placement)) {
    const p = o.placement, perTier = {}, perTrack = {};
    for (const [k, v] of ents(p.perTier)) if (/^[1-5]$/.test(k) && Array.isArray(v)) perTier[k] = [numv(v[0], 0, 99), numv(v[1], 0, 99)];
    for (const [k, v] of ents(p.perTrack)) if (TRACKS.has(k) && Array.isArray(v)) perTrack[k] = [numv(v[0], 0, 99), numv(v[1], 0, 99)];
    s.placement = { at: numv(p.at, 0, 9e15), start: Math.round(numv(p.start, 1, 5, 1)), perTier, perTrack };
  }
  if (isObj(o.reminder)) {
    const r = o.reminder;
    s.reminder = {
      enabled: r.enabled === true,
      days: Array.isArray(r.days) ? [...new Set(r.days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))] : [1, 3, 5],
      time: typeof r.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.time) ? r.time : '19:30',
      dur: Math.round(numv(r.dur, 5, 240, 45)),
      updatedAt: numv(r.updatedAt, 0, 9e15)
    };
  }
  s.updatedAt = numv(o.updatedAt, 0, 9e15);
  return s;
}

/* ---------- auth ---------- */
async function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(pw.normalize('NFKC'), salt, 64, SCRYPT);
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString('base64')}$${key.toString('base64')}`;
}
const DUMMY_HASH = `scrypt$${SCRYPT.N}$8$1$${crypto.randomBytes(16).toString('base64')}$${crypto.randomBytes(64).toString('base64')}`;
async function verifyPassword(pw, stored) {
  const parts = String(stored).split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [, N, r, p, saltB64, keyB64] = parts;
  const expected = Buffer.from(keyB64, 'base64');
  const key = await scrypt(pw.normalize('NFKC'), Buffer.from(saltB64, 'base64'), expected.length,
    { N: Number(N), r: Number(r), p: Number(p), maxmem: SCRYPT.maxmem });
  return key.length === expected.length && crypto.timingSafeEqual(key, expected);
}
function currentUser(req) {
  const token = parseCookies(req.headers.cookie)[cookieName(req)];
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  return q.sessionUser.get(sha256(token), Date.now()) || null;
}
function startSession(req, userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  const now = Date.now();
  q.insertSession.run(sha256(token), userId, now, now + SESSION_DAYS * 86400000);
  // batasi sesi aktif per pengguna (10 terbaru)
  const all = q.userSessions.all(userId);
  for (const s of all.slice(10)) q.deleteSession.run(s.token_hash);
  return sessionCookie(req, token, SESSION_DAYS * 86400);
}
function validCreds(body) {
  const u = typeof body?.username === 'string' ? body.username.trim().toLowerCase() : '';
  const p = typeof body?.password === 'string' ? body.password : '';
  if (!/^[a-z0-9._-]{3,32}$/.test(u)) return { error: 'Username 3–32 karakter: huruf kecil, angka, titik, garis bawah, atau strip.' };
  if (p.length < 10 || p.length > 128) return { error: 'Kata sandi harus 10–128 karakter.' };
  return { u, p };
}

/* ---------- CSRF ---------- */
function csrfOk(req) {
  if (req.headers['x-tempa-csrf'] !== '1') return false;
  const site = req.headers['sec-fetch-site'];
  if (site && site !== 'same-origin' && site !== 'none') return false;
  const origin = req.headers.origin;
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.host) return false;
    } catch (e) { return false; }
  }
  return true;
}

/* ---------- API ---------- */
async function handleApi(req, res, pathname) {
  const ip = clientIp(req);
  const wait = apiLimiter.take(ip);
  if (wait) return sendJson(req, res, 429, { error: 'Terlalu banyak permintaan.' }, { 'Retry-After': String(wait) });
  const method = req.method;
  if (method !== 'GET' && method !== 'HEAD') {
    if (!csrfOk(req)) return sendJson(req, res, 403, { error: 'Permintaan ditolak (CSRF).' });
    const ct = String(req.headers['content-type'] || '');
    if (!ct.startsWith('application/json')) return sendJson(req, res, 415, { error: 'Content-Type harus application/json.' });
  }

  if (pathname === '/api/me' && method === 'GET') {
    const u = currentUser(req);
    return sendJson(req, res, 200, { username: u ? u.username : null });
  }

  if ((pathname === '/api/login' || pathname === '/api/register') && method === 'POST') {
    const w = authLimiter.take(ip);
    if (w) return sendJson(req, res, 429, { error: `Terlalu banyak percobaan. Coba lagi dalam ${w} detik.` }, { 'Retry-After': String(w) });
    let body;
    try { body = parseJson(await readBody(req, 4096)); } catch (e) { return sendJson(req, res, e.status || 400, { error: e.status ? e.message : 'JSON tidak valid.' }); }
    const c = validCreds(body);
    if (c.error) return sendJson(req, res, 400, { error: c.error });

    if (pathname === '/api/register') {
      if (REG_CLOSED) return sendJson(req, res, 403, { error: 'Pendaftaran sedang ditutup.' });
      if (REG_CODE) {
        const code = typeof body.code === 'string' ? body.code : '';
        const a = Buffer.from(sha256(code)), b = Buffer.from(sha256(REG_CODE));
        if (!crypto.timingSafeEqual(a, b)) return sendJson(req, res, 403, { error: 'Kode undangan salah.' });
      }
      const hash = await hashPassword(c.p);
      let id;
      try {
        id = Number(q.insertUser.run(c.u, hash, Date.now()).lastInsertRowid);
      } catch (e) {
        return sendJson(req, res, 409, { error: 'Username sudah dipakai.' });
      }
      return sendJson(req, res, 201, { username: c.u }, { 'Set-Cookie': startSession(req, id) });
    }

    const fkey = c.u + '|' + ip; // per username+IP: penyerang tidak bisa mengunci akun orang lain dari IP-nya
    const f = failures.get(fkey);
    if (f && f.until > Date.now()) {
      return sendJson(req, res, 429, { error: 'Akun dikunci sementara karena terlalu banyak percobaan gagal. Coba lagi nanti.' });
    }
    const row = q.userByName.get(c.u);
    const ok = await verifyPassword(c.p, row ? row.pass : DUMMY_HASH);
    if (!row || !ok) {
      const n = (f && f.until <= Date.now() && f.n >= LOCK_AFTER ? 0 : (f?.n || 0)) + 1;
      failures.set(fkey, { n, until: n >= LOCK_AFTER ? Date.now() + LOCK_MS : 0 });
      if (failures.size > 50000) failures.delete(failures.keys().next().value);
      return sendJson(req, res, 401, { error: 'Username atau kata sandi salah.' });
    }
    failures.delete(fkey);
    return sendJson(req, res, 200, { username: row.username }, { 'Set-Cookie': startSession(req, row.id) });
  }

  if (pathname === '/api/logout' && method === 'POST') {
    const token = parseCookies(req.headers.cookie)[cookieName(req)];
    if (token) q.deleteSession.run(sha256(token));
    return sendJson(req, res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) });
  }

  if (pathname === '/api/progress') {
    const u = currentUser(req);
    if (!u) return sendJson(req, res, 401, { error: 'Belum masuk.' });
    if (method === 'GET') {
      const row = q.getProgress.get(u.id);
      return sendJson(req, res, 200, { progress: row ? JSON.parse(row.data) : null });
    }
    if (method === 'PUT') {
      let body;
      try { body = parseJson(await readBody(req, 300 * 1024)); } catch (e) { return sendJson(req, res, e.status || 400, { error: e.status ? e.message : 'JSON tidak valid.' }); }
      const clean = sanitizeProgress(body && body.progress);
      const data = JSON.stringify(clean);
      if (data.length > 256 * 1024) return sendJson(req, res, 413, { error: 'Progres terlalu besar.' });
      q.putProgress.run(u.id, data, Date.now());
      return sendJson(req, res, 200, { ok: true });
    }
  }
  return sendJson(req, res, 404, { error: 'Tidak ditemukan.' });
}

/* ---------- file statis ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8'
};
async function serveStatic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, baseHeaders(req, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' }));
    return res.end('Metode tidak diizinkan');
  }
  let rel;
  try { rel = decodeURIComponent(pathname); } catch (e) { rel = null; }
  if (!rel || rel.includes('\0') || rel.includes('\\')) return notFound(req, res);
  if (rel === '/') rel = '/index.html';
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC + path.sep)) return notFound(req, res);
  if (path.basename(file).startsWith('.')) return notFound(req, res);
  const ext = path.extname(file);
  if (!MIME[ext]) return notFound(req, res);
  let st;
  try { st = await fsp.stat(file); } catch (e) { return notFound(req, res); }
  if (!st.isFile()) return notFound(req, res);
  const etag = `"${st.size.toString(16)}-${Math.floor(st.mtimeMs).toString(16)}"`;
  const urlPath = rel.replace(/\\/g, '/');
  const csp = urlPath === '/r-sandbox.html' ? R_SANDBOX_CSP : (WORKER_CSP[urlPath] || PAGE_CSP);
  const headers = baseHeaders(req, {
    'Content-Type': MIME[ext],
    'Content-Security-Policy': csp,
    ETag: etag,
    'Cache-Control': ext === '.html' || urlPath === '/sw.js' ? 'no-cache' : 'public, max-age=3600'
  });
  if (urlPath === '/r-sandbox.html') headers['X-Frame-Options'] = 'SAMEORIGIN';
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, headers); return res.end(); }
  headers['Content-Length'] = st.size;
  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
}
function notFound(req, res) {
  res.writeHead(404, baseHeaders(req, { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Security-Policy': "default-src 'none'" }));
  res.end('Tidak ditemukan');
}

/* ---------- server ---------- */
const server = http.createServer(async (req, res) => {
  let pathname;
  try {
    pathname = new URL(req.url, 'http://x').pathname;
  } catch (e) {
    res.writeHead(400); return res.end();
  }
  try {
    if (pathname === '/healthz') return sendJson(req, res, 200, { ok: true });
    if (pathname.startsWith('/api/')) return await handleApi(req, res, pathname);
    return await serveStatic(req, res, pathname);
  } catch (e) {
    console.error('request error', req.method, pathname, e && e.message);
    if (!res.headersSent) sendJson(req, res, 500, { error: 'Terjadi kesalahan server.' });
    else res.destroy();
  }
});
server.headersTimeout = 15000;
server.requestTimeout = 30000;
server.keepAliveTimeout = 65000;
server.listen(PORT, () => console.log(`Tempa berjalan di :${PORT} (prod=${PROD}, trustProxy=${TRUST_PROXY}, ${IDS.size} tantangan)`));
function shutdown() {
  server.close(() => { try { db.close(); } catch (e) { /* sudah tertutup */ } process.exit(0); });
  setTimeout(() => process.exit(0), 8000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
