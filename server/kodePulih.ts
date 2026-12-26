/** Kode pemulihan sekali pakai untuk membuat kata sandi baru tanpa email. Yang disimpan hanya hash-nya. */
import crypto from 'node:crypto';
import { db } from './db.ts';

const HURUF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const hash = (kode: string) => crypto.createHash('sha256').update('pulih:' + kode).digest('hex');
const rapikan = (kode: unknown) => (typeof kode === 'string' ? kode.slice(0, 60).toUpperCase().replace(/[^A-Z0-9]/g, '') : '');

/** Kode lama langsung tidak berlaku begitu kode baru dibuat. */
export function buatKodePulih(idPengguna: number): string {
  const kode = Array.from({ length: 20 }, () => HURUF[crypto.randomInt(HURUF.length)]).join('');
  db.prepare('UPDATE pengguna SET kode_pulih = ? WHERE id = ?').run(hash(kode), idPengguna);
  return kode.match(/.{5}/g)!.join('-');
}
export const punyaKodePulih = (idPengguna: number) => Boolean((db.prepare('SELECT kode_pulih k FROM pengguna WHERE id = ?').get(idPengguna) as { k: string | null } | undefined)?.k);
export function cariDenganKode(username: string, kode: unknown) {
  const u = db.prepare("SELECT id, username, peran, kode_pulih FROM pengguna WHERE username = ? COLLATE NOCASE AND status = 'aktif'").get(username) as { id: number; username: string; peran: string; kode_pulih: string | null } | undefined;
  const uji = Buffer.from(hash(rapikan(kode))), asli = Buffer.from(u?.kode_pulih ?? hash(crypto.randomUUID()));
  return crypto.timingSafeEqual(uji, asli) && u ? u : null;
}
/** Mengembalikan false bila kodenya sudah dipakai permintaan lain. */
export const gantiDenganKode = (u: { id: number; kode_pulih: string | null }, passwordHash: string) =>
  Boolean(db.prepare('UPDATE pengguna SET password_hash = ?, kode_pulih = NULL WHERE id = ? AND kode_pulih = ?').run(passwordHash, u.id, u.kode_pulih).changes);
