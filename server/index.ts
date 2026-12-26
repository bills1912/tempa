/**
 * TEMPA — SERVER
 * API (/api/...) + tampilan web hasil build (folder dist/). Jalankan: npm start
 */
import { Hono, type Context } from 'hono';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { bodyLimit } from 'hono/body-limit';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { db, ambilPengaturan, kunciRahasia, transaksi, DATA_DIR } from './db.ts';
import { kendali } from './fitur.ts';
import {
  bacaSesi, bersihkanSesi, buatSesi, cabutSemuaSesi, cabutSesi, cocokSandi, cocokSandiTiruan, hapusCookie, hashSandi,
  penggunaDariSesi, samaPersis, wajibLogin, type Env,
} from './auth.ts';
import { buatPembatas, cekEmail, cekKodeTotp, cekSandiBaru, cekTurnstile, KUNCI_SITUS, turnstileAktif } from './keamanan.ts';
import { GagalError, bacaJson, ipKlien, teks } from './util.ts';
import { akun } from './routes/akun.ts';
import { admin, hashToken } from './routes/admin.ts';
import { apiMaster } from './routes/master.ts';
import { isi } from './routes/isi.ts';
import { buatKodePulih, cariDenganKode, gantiDenganKode, punyaKodePulih } from './kodePulih.ts';
import { asalSnap, keadaanBayar, periksaKunci } from './midtrans.ts';
import { bukaPenjualanSekali } from './langganan.ts';
import { ujian, ujianPublik } from './routes/ujian.ts';
import { publik, bayar, adminJual } from './routes/jual.ts';
import { infoJual, tingkat } from './langganan.ts';
import { emailAktif, kirimEmail } from './email.ts';
import { jadwalkanCadangan } from './cadangan.ts';
import { jalankanPemulihanAdmin } from './pemulihan.ts';
import { TANTANGAN } from '../shared/kurikulum/index.ts';

const app = new Hono<Env>();
const PRODUKSI = process.env.NODE_ENV === 'production';
const DIST = path.resolve(import.meta.dirname, '../dist');

app.onError((err, c) => {
  if (err instanceof GagalError) return c.json({ pesan: err.message }, err.status as 400);
  console.error(err);
  return c.json({ pesan: PRODUKSI ? 'Terjadi kesalahan pada server.' : 'Terjadi kesalahan pada server: ' + err.message }, 500);
});

/* ---------- Header keamanan ----------
 * Halaman utama: CSP ketat (tanpa unsafe-eval / skrip inline).
 * Worker runner & iframe R: CSP sendiri yang lebih longgar untuk eval/WASM, tetapi TANPA akses ke API aplikasi. */
const TS = 'https://challenges.cloudflare.com';
const JSD = 'https://cdn.jsdelivr.net';
const WEBR = 'https://webr.r-wasm.org';
const BAYAR = asalSnap().join(' ');
const CSP_HALAMAN = [
  "default-src 'self'", `script-src 'self' ${TS} ${JSD} ${BAYAR} 'wasm-unsafe-eval'`, `frame-src 'self' ${TS} ${BAYAR}`,
  `connect-src 'self' ${JSD} ${BAYAR}`, "style-src 'self' 'unsafe-inline'", `img-src 'self' data: blob: ${BAYAR}`, "font-src 'self' data:",
  "worker-src 'self' blob:", "manifest-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'",
].join('; ');
const CSP_WORKER: Record<string, string> = {
  '/runner/js-worker.js': "default-src 'none'; script-src 'self' 'unsafe-eval'; connect-src 'none'",
  '/runner/sim-worker.js': "default-src 'none'; script-src 'self' 'unsafe-eval'; connect-src 'none'",
  '/runner/py-worker.js': `default-src 'none'; script-src ${JSD} 'unsafe-eval' 'wasm-unsafe-eval'; connect-src ${JSD}`,
  '/runner/sql-worker.js': `default-src 'none'; script-src ${JSD} 'wasm-unsafe-eval'; connect-src ${JSD}`,
  '/runner/rs-worker.js': "default-src 'none'; script-src 'self'; connect-src https://play.rust-lang.org",
};
let cspSandboxR = "default-src 'none'";
const fileSandbox = path.join(DIST, 'r-sandbox.html');
if (fs.existsSync(fileSandbox)) {
  const isi = fs.readFileSync(fileSandbox, 'utf8').match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? '';
  const hash = crypto.createHash('sha256').update(isi).digest('base64');
  cspSandboxR = [`default-src 'none'`, `script-src 'sha256-${hash}' ${WEBR} 'unsafe-eval' 'wasm-unsafe-eval'`, `connect-src ${WEBR}`,
    'worker-src blob:', "frame-ancestors 'self'", "base-uri 'none'", "form-action 'none'"].join('; ');
}
app.use('*', async (c, next) => {
  await next();
  const p = c.req.path;
  const h = c.res.headers;
  h.set('Content-Security-Policy', p === '/r-sandbox.html' ? cspSandboxR : CSP_WORKER[p] ?? CSP_HALAMAN);
  h.set('X-Frame-Options', p === '/r-sandbox.html' ? 'SAMEORIGIN' : 'DENY');
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Referrer-Policy', 'same-origin');
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Resource-Policy', 'same-origin');
  if (PRODUKSI) h.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  if (p.startsWith('/api/')) h.set('Cache-Control', 'no-store');
  else if (p.startsWith('/assets/') || (p.startsWith('/suara/') && c.res.ok)) h.set('Cache-Control', 'public, max-age=31536000, immutable');
  else if (p.startsWith('/img/') && c.res.ok) h.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
  else if (!h.has('Cache-Control')) h.set('Cache-Control', 'no-cache');
});

/* ---------- Batas ukuran kiriman ---------- */
const terlaluBesar = (batas: string) => (c: Context) => c.json({ pesan: `Data yang dikirim terlalu besar (maksimal ${batas}).` }, 413);
app.use('/api/auth/*', bodyLimit({ maxSize: 16 * 1024, onError: terlaluBesar('16 KB') }));
app.use('/api/*', bodyLimit({ maxSize: 320 * 1024, onError: terlaluBesar('320 KB') }));

/* ---------- Anti CSRF: perubahan data hanya dari halaman aplikasi sendiri ---------- */
const ALAMAT_SAH = new Set([process.env.RAILWAY_PUBLIC_DOMAIN, ...(process.env.ALAMAT_APLIKASI ?? '').split(',')].map((x) => (x ?? '').trim().toLowerCase()).filter(Boolean));
function asalSah(c: Context) {
  const situs = c.req.header('sec-fetch-site');
  if (situs && situs !== 'same-origin' && situs !== 'none') return false;
  const asal = c.req.header('origin');
  if (!asal) return true;
  let host: string;
  try { host = new URL(asal).host.toLowerCase(); } catch { return false; }
  return host === (c.req.header('host') ?? '').toLowerCase() || ALAMAT_SAH.has(host);
}
app.use('/api/*', async (c, next) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(c.req.method)) {
    if (!asalSah(c)) return c.json({ pesan: 'Permintaan ditolak: asal halaman tidak dikenal.' }, 403);
    if (!(c.req.header('content-type') ?? '').startsWith('application/json')) return c.json({ pesan: 'Format kiriman harus JSON.' }, 415);
  }
  await next();
});

app.get('/api/sehat', (c) => c.json({ ok: true, bayar: keadaanBayar() }));

/* ---------- Pembatas laju ---------- */
const gagalPerAkun = buatPembatas(6, 10 * 60e3);
const gagalPerIp = buatPembatas(25, 15 * 60e3);
const daftarPerIp = buatPembatas(6, 60 * 60e3);
const cekUndanganPerIp = buatPembatas(30, 15 * 60e3);
const permintaanPerIp = buatPembatas(600, 60e3, 50000);
const PESAN_BANYAK = 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.';
const PESAN_CAPTCHA = 'Verifikasi keamanan gagal. Muat ulang halaman lalu coba lagi.';
app.use('/api/*', async (c, next) => {
  const ip = ipKlien(c);
  if (permintaanPerIp.penuh(ip)) return c.json({ pesan: 'Terlalu banyak permintaan. Coba lagi sebentar lagi.' }, 429);
  permintaanPerIp.tambah(ip);
  await next();
});

/* ---------- Auth ---------- */
const jumlahPengguna = () => (db.prepare('SELECT COUNT(*) n FROM pengguna').get() as { n: number }).n;
const SETUP_TOKEN = (process.env.SETUP_TOKEN ?? '').trim();
function catatMasuk(c: Context, username: string, hasil: string) {
  db.prepare('INSERT INTO log_masuk (username, ip, user_agent, hasil) VALUES (?, ?, ?, ?)')
    .run(username.slice(0, 64) || '-', ipKlien(c), (c.req.header('user-agent') ?? '').slice(0, 300), hasil);
}

app.get('/api/auth/saya', (c) => {
  const perluSetup = jumlahPengguna() === 0;
  const saya = penggunaDariSesi(c);
  return c.json({
    pengguna: saya, tingkat: saya ? tingkat(saya) : 0, jual: infoJual(), lupaSandi: emailAktif(), punyaKode: saya ? punyaKodePulih(saya.id) : false, perluSetup, perluKodeSetup: perluSetup && Boolean(SETUP_TOKEN),
    // fitur yang dimatikan dari Master Admin untuk akun ini → menunya disembunyikan
    fiturNonaktif: (() => { const p = penggunaDariSesi(c); return p ? kendali.nonaktif({ peran: p.peran, penggunaId: p.id }) : []; })(),
    modePendaftaran: ambilPengaturan().mode_pendaftaran, turnstile: turnstileAktif() ? KUNCI_SITUS : null,
  });
});

type Undangan = { id: number; peran: string; untuk: string | null; organisasi: string | null };
const cariUndangan = (token: unknown) => (typeof token === 'string' && token.length >= 20 && token.length <= 100
  ? db.prepare("SELECT id, peran, untuk, organisasi FROM undangan WHERE hash_token = ? AND dipakai IS NULL AND dibatalkan IS NULL AND kedaluwarsa > datetime('now','localtime')").get(hashToken(token)) as Undangan | undefined
  : undefined);
app.get('/api/auth/undangan/:token', (c) => {
  const ip = ipKlien(c);
  if (cekUndanganPerIp.penuh(ip)) throw new GagalError(PESAN_BANYAK, 429);
  const u = cariUndangan(c.req.param('token'));
  if (!u) cekUndanganPerIp.tambah(ip);
  return c.json(u ? { sah: true, peran: u.peran, untuk: u.untuk } : { sah: false });
});

/**
 * Pendaftaran:
 * - Pendaftar PERTAMA menjadi admin (wajib kode setup bila SETUP_TOKEN diisi).
 * - Selanjutnya tergantung mode: 'undangan' (bawaan, hanya lewat tautan), 'persetujuan' (menunggu admin), 'terbuka'.
 */
app.post('/api/auth/daftar', async (c) => {
  const body = await bacaJson(c);
  const ip = ipKlien(c);
  if (daftarPerIp.penuh(ip)) throw new GagalError(PESAN_BANYAK, 429);
  if (!(await cekTurnstile(body.turnstile, ip, 'daftar'))) throw new GagalError(PESAN_CAPTCHA, 403);
  const nama = teks(body.nama, 120), username = teks(body.username, 40);
  if (!nama || !username || typeof body.sandi !== 'string') throw new GagalError('Semua isian wajib diisi.');
  if (nama.length > 100) throw new GagalError('Nama maksimal 100 karakter.');
  if (!/^[A-Za-z0-9._-]{3,30}$/.test(username)) throw new GagalError('Username 3–30 karakter: huruf, angka, titik, garis bawah, atau strip.');
  const pertama = jumlahPengguna() === 0;
  const undangan = pertama ? undefined : cariUndangan(body.undangan);
  const mode = ambilPengaturan().mode_pendaftaran;
  const peran = pertama ? 'admin' : undangan ? undangan.peran : 'pelajar';
  cekSandiBaru(body.sandi, username, peran);
  if (!pertama && !undangan) {
    if (body.undangan) { daftarPerIp.tambah(ip); throw new GagalError('Tautan undangan tidak berlaku (sudah dipakai, dibatalkan, atau lewat 72 jam).', 403); }
    if (mode === 'undangan') throw new GagalError('Pendaftaran hanya lewat tautan undangan dari admin.', 403);
  }
  if (pertama && SETUP_TOKEN && !samaPersis(teks(body.kode_setup, 200), SETUP_TOKEN)) {
    daftarPerIp.tambah(ip);
    throw new GagalError('Kode setup salah. Kode ada di Railway → Variables → SETUP_TOKEN.', 403);
  }
  const email = teks(body.email, 200) || !(pertama || undangan) ? cekEmail(body.email) : null;
  if (email && db.prepare('SELECT 1 FROM pengguna WHERE email = ?').get(email)) { daftarPerIp.tambah(ip); throw new GagalError('Email itu sudah terdaftar. Silakan masuk.'); }
  const hash = await hashSandi(body.sandi);
  daftarPerIp.tambah(ip);
  const aktif = pertama || Boolean(undangan) || mode === 'terbuka';
  let id = 0;
  try {
    transaksi(() => {
      id = Number(db.prepare('INSERT INTO pengguna (username, nama, password_hash, peran, status, email, organisasi) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(username, nama, hash, peran, aktif ? 'aktif' : 'menunggu', email, undangan?.organisasi ?? null).lastInsertRowid);
      if (undangan) {
        const t = db.prepare("UPDATE undangan SET dipakai = datetime('now','localtime'), dipakai_oleh = ? WHERE id = ? AND dipakai IS NULL").run(username, undangan.id);
        if (!t.changes) throw new Error('undangan terpakai');
      }
    });
  } catch {
    throw new GagalError('Username sudah dipakai. Pilih username lain.');
  }
  const kode = buatKodePulih(id);
  if (aktif) buatSesi(c, id);
  return c.json({ ok: true, masuk: aktif, kode });
});

/* Tiket 2 langkah: diberikan setelah sandi benar, berlaku 5 menit, ditandatangani server. */
const ttdTiket = (isi: string) => crypto.createHmac('sha256', kunciRahasia()).update('tiket2fa:' + isi).digest('base64url');
const buatTiket = (id: number) => { const isi = Buffer.from(JSON.stringify({ id, exp: Date.now() + 5 * 60e3 })).toString('base64url'); return `${isi}.${ttdTiket(isi)}`; };
function bacaTiket(t: unknown): number | null {
  if (typeof t !== 'string' || t.length > 300) return null;
  const [isi, tanda] = t.split('.');
  if (!isi || !tanda || !samaPersis(ttdTiket(isi), tanda)) return null;
  try { const { id, exp } = JSON.parse(Buffer.from(isi, 'base64url').toString()); return typeof exp === 'number' && Date.now() < exp && Number.isInteger(id) ? id : null; } catch { return null; }
}

app.post('/api/auth/masuk', async (c) => {
  const body = await bacaJson(c);
  const ip = ipKlien(c);
  const u = teks(body.username, 64).toLowerCase();
  const sandi = typeof body.sandi === 'string' ? body.sandi.slice(0, 256) : '';
  // penguncian dihitung per (username, IP) agar penyerang tidak bisa mengunci akun orang lain dari IP-nya
  const kunciAkun = `${u}|${ip}`;
  if (gagalPerAkun.penuh(kunciAkun) || gagalPerIp.penuh(ip)) { catatMasuk(c, u, 'dikunci sementara'); throw new GagalError(PESAN_BANYAK, 429); }
  if (!(await cekTurnstile(body.turnstile, ip, 'masuk'))) { gagalPerIp.tambah(ip); catatMasuk(c, u, 'gagal CAPTCHA'); throw new GagalError(PESAN_CAPTCHA, 403); }
  const akunDb = u ? db.prepare('SELECT id, password_hash, status, totp_aktif FROM pengguna WHERE username = ?').get(u) as
    { id: number; password_hash: string; status: string; totp_aktif: number } | undefined : undefined;
  const benar = akunDb ? await cocokSandi(sandi, akunDb.password_hash) : await cocokSandiTiruan(sandi);
  if (!akunDb || !benar) {
    gagalPerAkun.tambah(kunciAkun); gagalPerIp.tambah(ip);
    catatMasuk(c, u, akunDb ? 'sandi salah' : 'username tidak dikenal');
    throw new GagalError('Username atau kata sandi salah.', 401);
  }
  if (akunDb.status === 'menunggu') { catatMasuk(c, u, 'belum disetujui'); throw new GagalError('Akun Anda menunggu persetujuan admin.', 403); }
  if (akunDb.status !== 'aktif') { catatMasuk(c, u, 'akun nonaktif'); throw new GagalError('Akun ini dinonaktifkan. Hubungi admin.', 403); }
  if (akunDb.totp_aktif) { catatMasuk(c, u, 'sandi benar, menunggu kode 2 langkah'); return c.json({ ok: true, perlu2fa: true, tiket: buatTiket(akunDb.id) }); }
  gagalPerAkun.hapus(kunciAkun);
  buatSesi(c, akunDb.id);
  catatMasuk(c, u, 'berhasil');
  return c.json({ ok: true });
});

app.post('/api/auth/masuk-2fa', async (c) => {
  const body = await bacaJson(c);
  const ip = ipKlien(c);
  const id = bacaTiket(body.tiket);
  if (!id) throw new GagalError('Waktu memasukkan kode habis. Silakan masuk ulang.', 401);
  const a = db.prepare("SELECT id, username, totp_rahasia, totp_aktif FROM pengguna WHERE id = ? AND status = 'aktif'").get(id) as
    { id: number; username: string; totp_rahasia: string | null; totp_aktif: number } | undefined;
  if (!a) throw new GagalError('Akun tidak ditemukan.', 401);
  const k = `${a.username.toLowerCase()}|${ip}`;
  if (gagalPerAkun.penuh(k) || gagalPerIp.penuh(ip)) throw new GagalError(PESAN_BANYAK, 429);
  if (!a.totp_aktif || !a.totp_rahasia || !cekKodeTotp(a.totp_rahasia, body.kode)) {
    gagalPerAkun.tambah(k); gagalPerIp.tambah(ip);
    catatMasuk(c, a.username, 'kode 2 langkah salah');
    throw new GagalError('Kode salah. Periksa 6 angka terbaru di aplikasi autentikator.', 401);
  }
  gagalPerAkun.hapus(k);
  buatSesi(c, a.id);
  catatMasuk(c, a.username, 'berhasil (2 langkah)');
  return c.json({ ok: true });
});

/* ---------- Lupa kata sandi: kode pemulihan, tautan dari admin, atau email bila server email diatur ---------- */
const lupaPerIp = buatPembatas(5, 60 * 60e3), lupaPerEmail = buatPembatas(3, 60 * 60e3), aturPerIp = buatPembatas(15, 60 * 60e3), pulihPerIp = buatPembatas(10, 60 * 60e3);
const MASA_TOKEN = 30 * 60e3;
app.post('/api/auth/pulihkan', async (c) => {
  const body = await bacaJson(c);
  const ip = ipKlien(c);
  if (pulihPerIp.penuh(ip)) throw new GagalError(PESAN_BANYAK, 429);
  pulihPerIp.tambah(ip);
  if (!(await cekTurnstile(body.turnstile, ip, 'lupa'))) throw new GagalError(PESAN_CAPTCHA, 403);
  const username = teks(body.username, 40);
  const u = cariDenganKode(username, body.kode);
  if (!u) { catatMasuk(c, username, 'kode pemulihan salah'); throw new GagalError('Username atau kode pemulihan salah.', 403); }
  const baru = await hashSandi(cekSandiBaru(body.sandi, u.username, u.peran));
  if (!gantiDenganKode(u, baru)) throw new GagalError('Username atau kode pemulihan salah.', 403);
  db.prepare('DELETE FROM token_sandi WHERE pengguna_id = ?').run(u.id);
  cabutSemuaSesi(u.id);
  catatMasuk(c, u.username, 'kata sandi diatur ulang dengan kode pemulihan');
  return c.json({ ok: true, kode: buatKodePulih(u.id) });
});
app.post('/api/auth/lupa', async (c) => {
  if (!emailAktif()) throw new GagalError('Pemulihan lewat email belum aktif. Hubungi admin.', 503);
  const body = await bacaJson(c);
  const ip = ipKlien(c);
  const email = cekEmail(body.email);
  if (lupaPerIp.penuh(ip)) throw new GagalError(PESAN_BANYAK, 429);
  lupaPerIp.tambah(ip);
  if (!(await cekTurnstile(body.turnstile, ip, 'lupa'))) throw new GagalError(PESAN_CAPTCHA, 403);
  const u = db.prepare("SELECT id, nama FROM pengguna WHERE email = ? COLLATE NOCASE AND status = 'aktif'").get(email) as { id: number; nama: string } | undefined;
  if (u && !lupaPerEmail.penuh(email)) {
    lupaPerEmail.tambah(email);
    const token = crypto.randomBytes(32).toString('base64url');
    db.prepare('DELETE FROM token_sandi WHERE pengguna_id = ?').run(u.id);
    db.prepare('INSERT INTO token_sandi (hash, pengguna_id, kedaluwarsa) VALUES (?, ?, ?)').run(hashToken(token), u.id, Date.now() + MASA_TOKEN);
    // tidak ditunggu, supaya lama respons tidak membocorkan email mana yang terdaftar
    void kirimEmail(email, 'Atur ulang kata sandi Tempa', `Halo ${u.nama},\n\nBuka tautan ini untuk membuat kata sandi baru. Tautan berlaku 30 menit dan hanya bisa dipakai sekali.\n\n{alamat}/atur-ulang#${token}\n\nKalau kamu tidak memintanya, abaikan email ini.`);
  }
  return c.json({ ok: true });
});
app.post('/api/auth/atur-ulang', async (c) => {
  const body = await bacaJson(c);
  const ip = ipKlien(c);
  if (aturPerIp.penuh(ip)) throw new GagalError(PESAN_BANYAK, 429);
  aturPerIp.tambah(ip);
  const hash = hashToken(teks(body.token, 100));
  const u = db.prepare("SELECT p.id, p.username, p.peran FROM token_sandi t JOIN pengguna p ON p.id = t.pengguna_id WHERE t.hash = ? AND t.kedaluwarsa > ? AND p.status = 'aktif'").get(hash, Date.now()) as { id: number; username: string; peran: string } | undefined;
  if (!u) throw new GagalError('Tautan tidak berlaku atau sudah lewat waktunya. Minta tautan baru.', 403);
  const baru = await hashSandi(cekSandiBaru(body.sandi, u.username, u.peran));
  if (!db.prepare('DELETE FROM token_sandi WHERE hash = ?').run(hash).changes) throw new GagalError('Tautan sudah dipakai.', 403);
  db.prepare('UPDATE pengguna SET password_hash = ? WHERE id = ?').run(baru, u.id);
  cabutSemuaSesi(u.id);
  catatMasuk(c, u.username, 'kata sandi diatur ulang lewat tautan');
  return c.json({ ok: true });
});

app.post('/api/auth/keluar', (c) => {
  const s = bacaSesi(c);
  if (s) cabutSesi(s.id);
  hapusCookie(c);
  return c.json({ ok: true });
});

/* ---------- API yang memerlukan login ---------- */
/* API Master Admin (tanda tangan HMAC) & login sekali klik — sebelum wajibLogin */
app.route('/api', apiMaster);
app.route('/api', publik);
app.route('/api', ujianPublik);
app.use('/api/*', wajibLogin);
/* Kendali fitur dari Master Admin (per peran / pengguna) */
app.use('/api/*', async (c, next) => {
  const p = c.get('pengguna');
  const tolak = kendali.periksa(c.req.method, c.req.path, { peran: p.peran, penggunaId: p.id });
  if (tolak) return c.json(tolak, 403);
  await next();
});
app.route('/api', akun);
app.route('/api', isi);
app.route('/api', ujian);
app.route('/api', bayar);
app.route('/api', admin);
app.route('/api', adminJual);
app.all('/api/*', (c) => c.json({ pesan: 'Alamat API tidak ditemukan.' }, 404));

/* ---------- Tampilan web ---------- */
if (fs.existsSync(DIST)) {
  const root = path.relative(process.cwd(), DIST);
  app.use('/*', serveStatic({ root, precompressed: true }));
  const indexHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  // judul dan deskripsi untuk pratinjau tautan yang dibagikan
  const pratinjau = (judul: string, isi: string, jalur: string) => indexHtml
    .replace(/<title>[^<]*<\/title>/, `<title>${judul}</title>`)
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, `$1${isi}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${judul}`)
    .replace(/(<meta property="og:url" content="https:\/\/[^/"]*\/)[^"]*/, `$1${jalur}`);
  const bongkarHtml = pratinjau('Bongkar Kode AI · Tempa', 'Kodenya jalan tanpa error, tetapi angkanya mungkin salah. Tunjuk barisnya sebelum melihat jawaban. 10 soal, tanpa akun.', 'bongkar');
  const sertifikatHtml = pratinjau('Sertifikat · Tempa', 'Periksa keaslian sertifikat modul dan ujian akhir dari Tempa.', 'sertifikat');
  app.get('/bongkar', (c) => c.html(bongkarHtml));
  app.get('/sertifikat/:kode', (c) => c.html(sertifikatHtml));
  app.get('*', (c) => (path.extname(c.req.path) ? c.text('Tidak ditemukan', 404) : c.html(indexHtml)));
}

await jalankanPemulihanAdmin().catch((e) => console.error('[pemulihan] gagal:', e));

jadwalkanCadangan();
bukaPenjualanSekali();
void periksaKunci();

const PORT = Number(process.env.PORT || 3000);
serve({ fetch: app.fetch, port: PORT, hostname: '0.0.0.0' }, () => {
  console.log(`Tempa berjalan di :${PORT} (data: ${DATA_DIR}, ${TANTANGAN.length} tantangan, turnstile: ${turnstileAktif() ? 'aktif' : 'nonaktif'})`);
});
setInterval(() => { try { bersihkanSesi(); } catch (e) { console.error(e); } }, 6 * 3600e3).unref();
