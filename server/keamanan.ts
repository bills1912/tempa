/**
 * Modul keamanan kecil: kebijakan kata sandi, TOTP (2 langkah), Cloudflare Turnstile, dan pembatas laju.
 */
import fs from 'node:fs';
import path from 'node:path';
import * as OTPAuth from 'otpauth';
import { GagalError } from './util.ts';

/* ---------- Kebijakan kata sandi ---------- */
const SANDI_UMUM = new Set(
  fs.readFileSync(path.join(import.meta.dirname, 'data/sandi-umum.txt'), 'utf8')
    .split(/\r?\n/).map((s) => s.trim().toLowerCase()).filter((s) => s && !s.startsWith('#')),
);
export const PANJANG_MIN = { admin: 12, lain: 8 };
export function cekSandiBaru(sandi: unknown, username: string, peran: string): string {
  if (typeof sandi !== 'string' || !sandi) throw new GagalError('Kata sandi wajib diisi.');
  const min = peran === 'admin' ? PANJANG_MIN.admin : PANJANG_MIN.lain;
  if (sandi.length < min) throw new GagalError(`Kata sandi minimal ${min} karakter${peran === 'admin' ? ' untuk admin' : ''}.`);
  if (sandi.length > 128) throw new GagalError('Kata sandi maksimal 128 karakter.');
  const kecil = sandi.toLowerCase(), u = username.trim().toLowerCase();
  if (u && (kecil === u || (u.length >= 4 && kecil.includes(u)))) throw new GagalError('Kata sandi tidak boleh sama dengan atau memuat username.');
  if (SANDI_UMUM.has(kecil)) throw new GagalError('Kata sandi ini terlalu umum. Coba gabungan beberapa kata, mis. "palu-kopi-sigmoid".');
  return sandi;
}

export function cekEmail(v: unknown): string {
  const e = typeof v === 'string' ? v.trim().toLowerCase() : '';
  if (e.length > 160 || !/^[^\s@"'<>(),;:\\]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(e)) throw new GagalError('Alamat email tidak valid.');
  return e;
}

/* ---------- Verifikasi 2 langkah (TOTP) ---------- */
const totp = (rahasia: string, label = 'akun') =>
  new OTPAuth.TOTP({ issuer: 'Tempa', label, algorithm: 'SHA1', digits: 6, period: 30, secret: OTPAuth.Secret.fromBase32(rahasia) });
export const rahasiaTotpBaru = () => new OTPAuth.Secret({ size: 20 }).base32;
export const alamatOtpauth = (rahasia: string, username: string) => totp(rahasia, username).toString();
export function cekKodeTotp(rahasia: string, kode: unknown) {
  const k = String(kode ?? '').replace(/\s+/g, '');
  return /^\d{6}$/.test(k) && totp(rahasia).validate({ token: k, window: 1 }) !== null;
}

/* ---------- Cloudflare Turnstile (CAPTCHA) ---------- */
const RAHASIA_TS = (process.env.TURNSTILE_SECRET_KEY ?? '').trim();
export const KUNCI_SITUS = (process.env.TURNSTILE_SITE_KEY ?? '').trim();
export const turnstileAktif = () => Boolean(RAHASIA_TS && KUNCI_SITUS);
if (!turnstileAktif() && process.env.NODE_ENV === 'production') {
  console.warn('[turnstile] NONAKTIF — isi TURNSTILE_SITE_KEY dan TURNSTILE_SECRET_KEY di Railway → Variables.');
}
/** true bila token sah. Gagal menghubungi Cloudflare = ditolak (fail-closed). */
export async function cekTurnstile(token: unknown, ip: string, aksi: 'masuk' | 'daftar' | 'lupa' | 'tunggu'): Promise<boolean> {
  if (!turnstileAktif()) return true;
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  const isi = new URLSearchParams({ secret: RAHASIA_TS, response: token });
  if (ip && ip !== 'lokal') isi.set('remoteip', ip);
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: isi, signal: AbortSignal.timeout(5000) });
    const d = (await r.json()) as { success: boolean; action?: string; 'error-codes'?: string[] };
    if (!d.success) console.warn('[turnstile] ditolak:', d['error-codes']?.join(','));
    // kunci uji Cloudflare tidak mengembalikan action yang sama, jadi action hanya dicek bila ada
    return d.success === true && (!d.action || d.action === aksi);
  } catch (e) {
    console.error('[turnstile] gagal menghubungi Cloudflare:', (e as Error).message);
    return false;
  }
}

/* ---------- Pembatas laju (jendela tetap, di memori) ---------- */
export function buatPembatas(maks: number, jendelaMs: number, ukuranMaks = 20000) {
  const peta = new Map<string, { n: number; sampai: number }>();
  const ambil = (k: string) => {
    const e = peta.get(k);
    if (e && Date.now() > e.sampai) { peta.delete(k); return undefined; }
    return e;
  };
  setInterval(() => { const t = Date.now(); for (const [k, e] of peta) if (t > e.sampai) peta.delete(k); }, 5 * 60e3).unref();
  return {
    penuh: (k: string) => (ambil(k)?.n ?? 0) >= maks,
    tambah: (k: string) => {
      const e = ambil(k);
      if (e) { e.n++; return; }
      if (peta.size >= ukuranMaks) peta.delete(peta.keys().next().value!);
      peta.set(k, { n: 1, sampai: Date.now() + jendelaMs });
    },
    hapus: (k: string) => { peta.delete(k); },
  };
}
