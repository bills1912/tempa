/** Mode penjualan, hak akses isi Pro, dan masa langganan. */
import { ambilNilai, db, simpanModePendaftaran, simpanNilai, transaksi } from './db.ts';
import type { Pengguna } from './auth.ts';
import { PAKET, USAHA, type InfoJual, type KodePaket, type ModeJual } from '../shared/paket.ts';

const angka = (k: string, bawaan: number) => { const n = Number(ambilNilai(k)); return Number.isInteger(n) && n >= 1000 ? n : bawaan; };
export function infoJual(): InfoJual {
  const m = ambilNilai('jual_mode');
  return {
    mode: m === 'tutup' || m === 'buka' ? m : 'tunggu',
    harga: { bulanan: angka('harga_bulanan', PAKET.bulanan.harga), tahunan: angka('harga_tahunan', PAKET.tahunan.harga) },
    kontak: ambilNilai('kontak') || '082166174086', penjual: ambilNilai('penjual') || USAHA,
  };
}
export const instruksiBayar = () => ambilNilai('instruksi_bayar') || 'Kirim nomor pesananmu lewat WhatsApp. Kami balas dengan cara bayarnya, lalu paketmu aktif setelah pembayaran diterima.';
export function simpanJual(x: Partial<{ mode: ModeJual; bulanan: number; tahunan: number; kontak: string; penjual: string; instruksi: string }>) {
  const kunci = { mode: 'jual_mode', bulanan: 'harga_bulanan', tahunan: 'harga_tahunan', kontak: 'kontak', penjual: 'penjual', instruksi: 'instruksi_bayar' } as const;
  for (const [k, v] of Object.entries(x)) if (v !== undefined) simpanNilai(kunci[k as keyof typeof kunci], String(v));
}

/** Selama penjualan belum dibuka, semua akun yang sudah ada tetap bisa membuka seluruh isi. */
export const aksesPenuh = (p: Pengguna) => infoJual().mode !== 'buka' || p.peran !== 'pelajar' || (p.langganan_sampai ?? 0) > Date.now();

export function tambahMasa(id: number, hari: number) {
  const r = db.prepare('SELECT langganan_sampai s FROM pengguna WHERE id = ?').get(id) as { s: number | null } | undefined;
  if (!r) return null;
  const sampai = Math.max(Date.now(), r.s ?? 0) + hari * 864e5;
  db.prepare('UPDATE pengguna SET langganan_sampai = ? WHERE id = ?').run(sampai, id);
  return sampai;
}

/** Pembukaan penjualan pertama di production: sekali saja, setelah itu diatur dari Pengaturan atau Master Admin. */
export function bukaPenjualanSekali() {
  if (process.env.RAILWAY_ENVIRONMENT_NAME !== 'production' || ambilNilai('jual_dibuka')) return;
  const n = transaksi(() => {
    const lama = db.prepare("SELECT id FROM pengguna WHERE peran = 'pelajar'").all() as { id: number }[];
    for (const p of lama) tambahMasa(p.id, 365);
    simpanModePendaftaran('terbuka');
    simpanJual({ mode: 'buka' });
    simpanNilai('jual_dibuka', String(Date.now()));
    return lama.length;
  });
  console.log(`[jual] penjualan dibuka, ${n} akun pelajar lama diberi akses 365 hari`);
}

export type Pesanan = { id: number; kode: string; pengguna_id: number | null; username: string; paket: KodePaket; hari: number; jumlah: number; status: 'menunggu' | 'lunas' | 'batal' | 'refund'; gerbang: string; tautan: string | null; metode: string | null; dibuat: number; dibayar: number | null; oleh: string | null; kode_diskon: string | null; potongan: number };
export const cariPesanan = (kode: string) => db.prepare('SELECT * FROM pesanan WHERE kode = ?').get(kode) as Pesanan | undefined;

/** Aman dipanggil berulang: masa aktif hanya bertambah pada perubahan pertama ke status lunas. */
export const lunaskan = (kode: string, metode: string, oleh: string) => transaksi(() => {
  const n = db.prepare("UPDATE pesanan SET status = 'lunas', dibayar = ?, metode = ?, oleh = ? WHERE kode = ? AND status IN ('menunggu','batal')").run(Date.now(), metode.slice(0, 40), oleh.slice(0, 60), kode).changes;
  const p = cariPesanan(kode);
  if (n && p?.pengguna_id) tambahMasa(p.pengguna_id, p.hari);
  return Boolean(n);
});
export const batalkan = (kode: string, oleh: string) => Boolean(db.prepare("UPDATE pesanan SET status = 'batal', oleh = ? WHERE kode = ? AND status = 'menunggu'").run(oleh.slice(0, 60), kode).changes);
export const refundkan = (kode: string, oleh: string) => transaksi(() => {
  const n = db.prepare("UPDATE pesanan SET status = 'refund', oleh = ? WHERE kode = ? AND status = 'lunas'").run(oleh.slice(0, 60), kode).changes;
  const p = cariPesanan(kode);
  if (n && p?.pengguna_id) db.prepare('UPDATE pengguna SET langganan_sampai = MAX(0, COALESCE(langganan_sampai, 0) - ?) WHERE id = ?').run(p.hari * 864e5, p.pengguna_id);
  return Boolean(n);
});
