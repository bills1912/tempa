/** Paket berbayar dan batas isi gratis. Dipakai server (penegakan) dan tampilan (ikon kunci). */
import type { Tantangan } from './kurikulum/tipe.ts';

export type KodePaket = 'bulanan' | 'tahunan';
export const PAKET: Record<KodePaket, { nama: string; hari: number; harga: number }> = {
  bulanan: { nama: 'Pro bulanan', hari: 30, harga: 59000 },
  tahunan: { nama: 'Pro tahunan', hari: 365, harga: 399000 },
};
/** tutup = tanpa harga; tunggu = harga perkenalan + daftar tunggu; buka = bisa dibeli dan isi Pro terkunci */
export type ModeJual = 'tutup' | 'tunggu' | 'buka';
export const USAHA = 'Van Data Alchemist';
export const PEMILIK = 'Bill Van Ricardo Zalukhu';
export type KodeCek = { kode: string; jenis: 'diskon' | 'akses'; nilai: number; organisasi: string | null };
export const potonganDiskon = (harga: number, persen: number) => Math.min(Math.round((harga * persen) / 100), Math.max(0, harga - 10000));
export type InvoicePesanan = { potongan: number; kodeDiskon: string | null; kode: string; paket: KodePaket; hari: number; jumlah: number; status: 'menunggu' | 'lunas' | 'batal' | 'refund'; metode: string | null; uji: boolean; dibuat: number; dibayar: number | null; nama: string; username: string; email: string | null; penjual: string; kontak: string };
export type InfoJual = { mode: ModeJual; harga: Record<KodePaket, number>; kontak: string; penjual: string };

const MODUL_GRATIS = new Set(['py-langkah', 'rs-langkah']);
const PELAJARAN_GRATIS = new Set<string>();
export const tandaiPelajaranGratis = (id: string) => PELAJARAN_GRATIS.add(id);

/** Gratis: modul pertama tiap bahasa, bab pertama tiap cerita, dan semua tantangan Tier 1. */
export function soalGratis(c: Pick<Tantangan, 'mode' | 'tier' | 'modul' | 'cerita'>): boolean {
  if (c.mode === 'modul') return MODUL_GRATIS.has(c.modul?.id ?? '');
  if (c.mode === 'cerita') return c.cerita?.bab === 1;
  return c.tier === 1;
}
export const pelajaranGratis = (id: string) => PELAJARAN_GRATIS.has(id);
export const ujianGratis = (id: string) => MODUL_GRATIS.has(id);
export const rupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID');
