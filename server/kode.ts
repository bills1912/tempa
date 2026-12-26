/** Kode diskon (dipakai saat memesan) dan kode akses (dijual ke tim, langsung mengaktifkan paket). */
import crypto from 'node:crypto';
import { db, transaksi } from './db.ts';
import { tambahMasa } from './langganan.ts';
import { GagalError, teks } from './util.ts';
import type { KodeCek, Varian } from '../shared/paket.ts';

export type Kode = { kode: string; jenis: 'diskon' | 'akses'; nilai: number; varian: Varian; kuota: number; sampai: number | null; organisasi: string | null; catatan: string | null; aktif: number; dibuat: number };
const HURUF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const acak = () => 'TIM-' + Array.from({ length: 10 }, (_, i) => (i === 5 ? '-' : '') + HURUF[crypto.randomInt(HURUF.length)]).join('');
const rapi = (x: unknown) => teks(x, 40).toUpperCase().replace(/\s+/g, '');

/** Kuota diskon dihitung dari pesanan lunas; kuota akses dari orang yang sudah menukar kodenya. */
const terpakai = (k: Kode) => (db.prepare(k.jenis === 'diskon' ? "SELECT COUNT(*) n FROM pesanan WHERE kode_diskon = ? AND status = 'lunas'" : 'SELECT COUNT(*) n FROM kode_pakai WHERE kode = ?').get(k.kode) as { n: number }).n;

export function periksaKode(x: unknown, penggunaId: number): Kode {
  const k = db.prepare('SELECT * FROM kode WHERE kode = ?').get(rapi(x)) as Kode | undefined;
  if (!k || !k.aktif) throw new GagalError('Kode tidak ditemukan.', 404);
  if (k.sampai && k.sampai < Date.now()) throw new GagalError('Kode ini sudah tidak berlaku.', 410);
  const pernah = k.jenis === 'akses' ? db.prepare('SELECT 1 FROM kode_pakai WHERE kode = ? AND pengguna_id = ?').get(k.kode, penggunaId) : db.prepare("SELECT 1 FROM pesanan WHERE kode_diskon = ? AND pengguna_id = ? AND status IN ('lunas','refund')").get(k.kode, penggunaId);
  if (pernah) throw new GagalError('Kamu sudah pernah memakai kode ini.', 409);
  if (terpakai(k) >= k.kuota) throw new GagalError('Kuota kode ini sudah habis.', 410);
  return k;
}
export const ringkasKode = (k: Kode): KodeCek => ({ kode: k.kode, jenis: k.jenis, nilai: k.nilai, varian: k.varian, organisasi: k.organisasi });

export const tukarKode = (x: unknown, penggunaId: number) => transaksi(() => {
  const k = periksaKode(x, penggunaId);
  if (k.jenis !== 'akses') throw new GagalError('Ini kode diskon. Pakai saat memesan paket.');
  db.prepare('INSERT INTO kode_pakai (kode, pengguna_id, dibuat) VALUES (?, ?, ?)').run(k.kode, penggunaId, Date.now());
  if (k.organisasi) db.prepare('UPDATE pengguna SET organisasi = ? WHERE id = ? AND organisasi IS NULL').run(k.organisasi, penggunaId);
  return { sampai: tambahMasa(penggunaId, k.nilai, k.varian), hari: k.nilai, varian: k.varian };
});

export const daftarKode = () => (db.prepare('SELECT * FROM kode ORDER BY dibuat DESC LIMIT 200').all() as Kode[]).map((k) => ({ ...k, terpakai: terpakai(k) }));
export function buatKode(b: Record<string, unknown>): string {
  const jenis = b.jenis === 'diskon' || b.jenis === 'akses' ? b.jenis : null;
  if (!jenis) throw new GagalError('Jenis kode tidak valid.');
  const nilai = Number(b.nilai), kuota = Number(b.kuota);
  if (!Number.isInteger(nilai) || (jenis === 'diskon' ? nilai < 5 || nilai > 90 : nilai < 1 || nilai > 1100)) throw new GagalError(jenis === 'diskon' ? 'Diskon 5 sampai 90 persen.' : 'Masa akses 1 sampai 1.100 hari.');
  if (!Number.isInteger(kuota) || kuota < 1 || kuota > 5000) throw new GagalError('Kuota 1 sampai 5.000.');
  let sampai: number | null = null;
  if (b.sampai) { sampai = Date.parse(`${String(b.sampai)}T23:59:59+07:00`); if (!Number.isFinite(sampai) || sampai < Date.now()) throw new GagalError('Tanggal berakhir harus setelah hari ini.'); }
  const kode = jenis === 'diskon' ? rapi(b.kode) : acak();
  if (!/^[A-Z0-9-]{4,24}$/.test(kode)) throw new GagalError('Kode 4 sampai 24 karakter: huruf, angka, atau strip.');
  if (db.prepare('SELECT 1 FROM kode WHERE kode = ?').get(kode)) throw new GagalError('Kode itu sudah ada.', 409);
  db.prepare('INSERT INTO kode (kode, jenis, nilai, varian, kuota, sampai, organisasi, catatan, dibuat) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(kode, jenis, nilai, b.varian === 'reguler' ? 'reguler' : 'pro', kuota, sampai, jenis === 'akses' ? teks(b.organisasi, 80) || null : null, teks(b.catatan, 120) || null, Date.now());
  return kode;
}
export const aturAktif = (kode: string, aktif: boolean) => Boolean(db.prepare('UPDATE kode SET aktif = ? WHERE kode = ?').run(aktif ? 1 : 0, kode).changes);
