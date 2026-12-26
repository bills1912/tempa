/** Paket berbayar dan batas isi gratis. Dipakai server (penegakan) dan tampilan (ikon kunci). */
import type { Tantangan } from './kurikulum/tipe.ts';

export type Varian = 'reguler' | 'pro';
export type Periode = 1 | 6 | 12;
export type KodePaket = `${Varian}-${Periode}`;
export const PERIODE: Periode[] = [1, 6, 12];
export const VARIAN: Varian[] = ['reguler', 'pro'];
const paket = (varian: Varian, bulan: Periode, harga: number) => ({ varian, bulan, harga, hari: bulan === 12 ? 365 : bulan * 30 });
export const PAKET: Record<KodePaket, { varian: Varian; bulan: Periode; harga: number; hari: number }> = {
  'reguler-1': paket('reguler', 1, 59000), 'reguler-6': paket('reguler', 6, 249000), 'reguler-12': paket('reguler', 12, 399000),
  'pro-1': paket('pro', 1, 150000), 'pro-6': paket('pro', 6, 629000), 'pro-12': paket('pro', 12, 999000),
};
export const DAFTAR_PAKET = Object.keys(PAKET) as KodePaket[];
export const paketSah = (x: unknown): x is KodePaket => typeof x === 'string' && Object.hasOwn(PAKET, x);
/** Alamat dan pesanan sebelum v2.61 memakai 'bulanan' dan 'tahunan', yang waktu itu membuka semua isi. */
export const varianPesanan = (kode: string): Varian => (kode.startsWith('reguler') ? 'reguler' : 'pro');
export const NAMA_VARIAN: Record<Varian, [string, string]> = { reguler: ['Reguler', 'Regular'], pro: ['Pro', 'Pro'] };
export const NAMA_PERIODE: Record<Periode, [string, string]> = { 1: ['bulanan', 'monthly'], 6: ['6 bulan', '6 months'], 12: ['tahunan', 'yearly'] };
export function namaPaket(kode: string): [string, string] {
  const b: Periode = paketSah(kode) ? PAKET[kode].bulan : kode === 'tahunan' ? 12 : 1, v = NAMA_VARIAN[varianPesanan(kode)];
  return [`${v[0]} ${NAMA_PERIODE[b][0]}`, `${v[1]} ${NAMA_PERIODE[b][1]}`];
}
export const hematPersen = (harga: Record<KodePaket, number>, v: Varian, b: Periode) => Math.max(0, Math.round((1 - harga[`${v}-${b}`] / (harga[`${v}-1`] * b)) * 100));

/** 0 = gratis, 1 = Reguler, 2 = Pro (termasuk semua isi Reguler) */
export type Tingkat = 0 | 1 | 2;
export type MasaAktif = { langganan_sampai?: number | null; reguler_sampai?: number | null };
export function paketAktif(p: MasaAktif, kini = Date.now()): { varian: Varian; sampai: number } | null {
  if ((p.langganan_sampai ?? 0) > kini) return { varian: 'pro', sampai: p.langganan_sampai! };
  if ((p.reguler_sampai ?? 0) > kini) return { varian: 'reguler', sampai: p.reguler_sampai! };
  return null;
}
/** tutup = tanpa harga; tunggu = harga perkenalan + daftar tunggu; buka = bisa dibeli dan isi Pro terkunci */
export type ModeJual = 'tutup' | 'tunggu' | 'buka';
export const USAHA = 'Van Data Alchemist';
export const PEMILIK = 'Bill Van Ricardo Zalukhu';
export type KodeCek = { kode: string; jenis: 'diskon' | 'akses'; nilai: number; varian: Varian; organisasi: string | null };
export const potonganDiskon = (harga: number, persen: number) => Math.min(Math.round((harga * persen) / 100), Math.max(0, harga - 10000));
export type InvoicePesanan = { potongan: number; kodeDiskon: string | null; kode: string; paket: string; hari: number; jumlah: number; status: 'menunggu' | 'lunas' | 'batal' | 'refund'; metode: string | null; uji: boolean; dibuat: number; dibayar: number | null; nama: string; username: string; email: string | null; penjual: string; kontak: string };
export type InfoJual = { mode: ModeJual; harga: Record<KodePaket, number>; kontak: string; penjual: string };

const MODUL_GRATIS = new Set(['py-langkah', 'rs-langkah']);
const PELAJARAN_GRATIS = new Set<string>();
export const tandaiPelajaranGratis = (id: string) => PELAJARAN_GRATIS.add(id);

/** Gratis: modul pertama tiap bahasa, bab pertama tiap cerita, dan tantangan Tier 1. Reguler: semua modul, cerita, dan Tier 2-3. Pro: sisanya. */
export function butuhSoal(c: Pick<Tantangan, 'mode' | 'tier' | 'modul' | 'cerita'>): Tingkat {
  if (c.mode === 'modul') return MODUL_GRATIS.has(c.modul?.id ?? '') ? 0 : 1;
  if (c.mode === 'cerita') return c.cerita?.bab === 1 ? 0 : 1;
  return c.tier === 1 ? 0 : c.tier <= 3 ? 1 : 2;
}
export const butuhPelajaran = (id: string): Tingkat => (PELAJARAN_GRATIS.has(id) ? 0 : 2);
export const butuhModul = (id: string): Tingkat => (MODUL_GRATIS.has(id) ? 0 : 1);
export const butuhVisualizer = (k: string): Tingkat => (k === 'rfdetr' || k === 'yolo26' ? 1 : 2);
export const rupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID');
