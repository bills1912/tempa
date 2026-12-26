/**
 * LOGIN & SESI
 * - Kata sandi: scrypt (async) dengan garam acak.
 * - Sesi: baris di tabel `sesi`; cookie hanya berisi id acak + tanda tangan HMAC.
 *   Berlaku maks. 14 hari sejak masuk, berakhir bila 3 hari tidak aktif, bisa dicabut kapan saja.
 */
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import type { Context, Next } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { db, kunciRahasia } from './db.ts';
import { ipKlien } from './util.ts';

export type Peran = 'admin' | 'mentor' | 'pelajar';
export type Pengguna = { id: number; username: string; nama: string; peran: Peran; totp_aktif: number; email?: string | null; organisasi?: string | null; langganan_sampai?: number | null; reguler_sampai?: number | null; /** nama pengelola bila sesi dibuka dari Master Admin */ lewat?: string | null };
export type Env = { Variables: { pengguna: Pengguna } };

const PRODUKSI = process.env.NODE_ENV === 'production';
const COOKIE = PRODUKSI ? '__Host-tempa' : 'tempa_sesi';
export const MASA_SESI_HARI = 14;
export const BATAS_DIAM_HARI = 3;
const MS_HARI = 864e5;

const scrypt = promisify(crypto.scrypt) as (s: string, g: string, n: number, o: crypto.ScryptOptions) => Promise<Buffer>;
const OPSI_SCRYPT: crypto.ScryptOptions = { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };

export async function hashSandi(sandi: string): Promise<string> {
  const garam = crypto.randomBytes(16).toString('hex');
  const hash = await scrypt(sandi.normalize('NFKC'), garam, 64, OPSI_SCRYPT);
  return `s2:${garam}:${hash.toString('hex')}`;
}
export async function cocokSandi(sandi: string, simpanan: string): Promise<boolean> {
  const [ver, garam, hash] = String(simpanan).split(':');
  if (ver !== 's2' || !garam || !hash) return false;
  const uji = await scrypt(sandi.normalize('NFKC'), garam, 64, OPSI_SCRYPT);
  const asli = Buffer.from(hash, 'hex');
  return asli.length === uji.length && crypto.timingSafeEqual(uji, asli);
}
/** Dipakai bila username tidak ada, agar lama respons tidak membocorkan username terdaftar. */
const HASH_TIRUAN = `s2:${'0'.repeat(32)}:${'0'.repeat(128)}`;
export const cocokSandiTiruan = (sandi: string) => cocokSandi(sandi, HASH_TIRUAN).then(() => false);

const ttd = (isi: string) => crypto.createHmac('sha256', kunciRahasia()).update('sesi:' + isi).digest('base64url');
export function samaPersis(a: string, b: string) {
  const x = crypto.createHash('sha256').update(a).digest(), y = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(x, y);
}

export function buatSesi(c: Context, idPengguna: number, lewat: string | null = null) {
  const id = crypto.randomBytes(24).toString('base64url');
  const kini = Date.now();
  db.prepare('INSERT INTO sesi (id, pengguna_id, dibuat, terakhir_aktif, ip, user_agent, lewat) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(id, idPengguna, kini, kini, ipKlien(c), (c.req.header('user-agent') ?? '').slice(0, 300) || null, lewat);
  // batasi 10 sesi aktif per pengguna (yang paling lama dicabut)
  db.prepare(`UPDATE sesi SET dicabut = ? WHERE pengguna_id = ? AND dicabut IS NULL AND id NOT IN
    (SELECT id FROM sesi WHERE pengguna_id = ? AND dicabut IS NULL ORDER BY dibuat DESC LIMIT 10)`).run(kini, idPengguna, idPengguna);
  setCookie(c, COOKIE, `${id}.${ttd(id)}`, { httpOnly: true, sameSite: 'Lax', secure: PRODUKSI, path: '/', maxAge: MASA_SESI_HARI * 86400 });
}
export const hapusCookie = (c: Context) => deleteCookie(c, COOKIE, { path: '/', secure: PRODUKSI });
export const cabutSesi = (id: string) => db.prepare('UPDATE sesi SET dicabut = ? WHERE id = ? AND dicabut IS NULL').run(Date.now(), id);
export const cabutSemuaSesi = (idPengguna: number, kecuali = '') =>
  db.prepare('UPDATE sesi SET dicabut = ? WHERE pengguna_id = ? AND dicabut IS NULL AND id <> ?').run(Date.now(), idPengguna, kecuali);

type BarisSesi = { id: string; pengguna_id: number; dibuat: number; terakhir_aktif: number; dicabut: number | null; lewat: string | null };
const tembolok = new WeakMap<Request, BarisSesi | null>();
export function bacaSesi(c: Context): BarisSesi | null {
  if (tembolok.has(c.req.raw)) return tembolok.get(c.req.raw)!;
  let hasil: BarisSesi | null = null;
  const nilai = getCookie(c, COOKIE);
  if (nilai && nilai.length <= 200) {
    const [id, tanda] = nilai.split('.');
    if (id && tanda && samaPersis(ttd(id), tanda)) {
      const s = db.prepare('SELECT id, pengguna_id, dibuat, terakhir_aktif, dicabut, lewat FROM sesi WHERE id = ?').get(id) as BarisSesi | undefined;
      const kini = Date.now();
      if (s && !s.dicabut && kini - s.dibuat < MASA_SESI_HARI * MS_HARI && kini - s.terakhir_aktif < BATAS_DIAM_HARI * MS_HARI) {
        if (kini - s.terakhir_aktif > 60e3) db.prepare('UPDATE sesi SET terakhir_aktif = ? WHERE id = ?').run(kini, s.id);
        hasil = s;
      }
    }
  }
  tembolok.set(c.req.raw, hasil);
  return hasil;
}
export function penggunaDariSesi(c: Context): Pengguna | null {
  const s = bacaSesi(c);
  if (!s) return null;
  const p = db.prepare("SELECT id, username, nama, peran, totp_aktif, email, organisasi, langganan_sampai, reguler_sampai FROM pengguna WHERE id = ? AND status = 'aktif'").get(s.pengguna_id) as Pengguna | undefined;
  return p ? { ...p, lewat: s.lewat } : null;
}
export function bersihkanSesi() {
  db.prepare('DELETE FROM sesi WHERE dibuat < ?').run(Date.now() - 30 * MS_HARI);
  db.prepare("DELETE FROM log_masuk WHERE waktu < datetime('now','localtime','-90 days')").run();
  db.prepare('DELETE FROM token_sandi WHERE kedaluwarsa < ?').run(Date.now());
  db.prepare("DELETE FROM undangan WHERE kedaluwarsa < datetime('now','localtime','-30 days')").run();
}

export async function wajibLogin(c: Context<Env>, next: Next) {
  const p = penggunaDariSesi(c);
  if (!p) return c.json({ pesan: 'Sesi berakhir, silakan masuk kembali.' }, 401);
  c.set('pengguna', p);
  // sesi dari Master Admin: kata sandi & verifikasi 2 langkah hanya bisa diubah pemilik akun
  if (p.lewat && (['/api/akun/ganti-sandi', '/api/akun/email', '/api/akun/hapus'].includes(c.req.path) || c.req.path.startsWith('/api/akun/2fa'))) {
    return c.json({ pesan: 'Sesi ini dibuka dari Master Admin. Kata sandi dan verifikasi 2 langkah hanya bisa diubah oleh pemilik akun.' }, 403);
  }
  await next();
}
export async function wajibAdmin(c: Context<Env>, next: Next) {
  if (c.get('pengguna')?.peran !== 'admin') return c.json({ pesan: 'Hanya admin yang dapat melakukan ini.' }, 403);
  await next();
}
export async function wajibMentor(c: Context<Env>, next: Next) {
  const peran = c.get('pengguna')?.peran;
  if (peran !== 'admin' && peran !== 'mentor') return c.json({ pesan: 'Hanya admin atau mentor yang dapat melihat ini.' }, 403);
  await next();
}
