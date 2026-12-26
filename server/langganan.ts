/** Mode penjualan, hak akses isi Pro, dan masa langganan. */
import { ambilNilai, db, simpanModePendaftaran, simpanNilai, transaksi } from './db.ts';
import type { Pengguna } from './auth.ts';
import { GagalError } from './util.ts';
import { DAFTAR_PAKET, PAKET, USAHA, paketAktif, varianPesanan, type InfoJual, type KodePaket, type ModeJual, type Tingkat, type Varian } from '../shared/paket.ts';

const angka = (k: string, bawaan: number) => { const n = Number(ambilNilai(k)); return Number.isInteger(n) && n >= 1000 ? n : bawaan; };
export function infoJual(): InfoJual {
  const m = ambilNilai('jual_mode');
  return {
    mode: m === 'tutup' || m === 'buka' ? m : 'tunggu',
    harga: Object.fromEntries(DAFTAR_PAKET.map((k) => [k, angka(`harga:${k}`, PAKET[k].harga)])) as Record<KodePaket, number>,
    kontak: ambilNilai('kontak') || '082166174086', penjual: ambilNilai('penjual') || USAHA,
  };
}
export const instruksiBayar = () => ambilNilai('instruksi_bayar') || 'Kirim nomor pesananmu lewat WhatsApp. Kami balas dengan cara bayarnya, lalu paketmu aktif setelah pembayaran diterima.';
export function simpanJual(x: Partial<{ mode: ModeJual; harga: Partial<Record<KodePaket, number>>; kontak: string; penjual: string; instruksi: string }>) {
  const kunci = { mode: 'jual_mode', kontak: 'kontak', penjual: 'penjual', instruksi: 'instruksi_bayar' } as const;
  const { harga, ...teks } = x;
  for (const [k, v] of Object.entries(harga ?? {})) if (v !== undefined) simpanNilai(`harga:${k}`, String(v));
  for (const [k, v] of Object.entries(teks)) if (v !== undefined) simpanNilai(kunci[k as keyof typeof kunci], String(v));
}

/** Selama penjualan belum dibuka, semua akun yang sudah ada tetap bisa membuka seluruh isi. */
export const tingkat = (p: Pengguna): Tingkat => {
  if (infoJual().mode !== 'buka' || p.peran !== 'pelajar') return 2;
  const a = paketAktif(p);
  return a ? (a.varian === 'pro' ? 2 : 1) : 0;
};
export function pastikanTingkat(p: Pengguna, butuh: Tingkat) {
  if (tingkat(p) < butuh) throw new GagalError(`Bagian ini termasuk paket ${butuh === 2 ? 'Pro' : 'Reguler'}.`, 402);
}

/** Reguler dimulai setelah Pro habis, dan membeli Pro menunda sisa Reguler, jadi tidak ada hari yang hangus. */
export function tambahMasa(id: number, hari: number, varian: Varian = 'pro'): number | null {
  const r = db.prepare('SELECT COALESCE(langganan_sampai, 0) pro, COALESCE(reguler_sampai, 0) reg FROM pengguna WHERE id = ?').get(id) as { pro: number; reg: number } | undefined;
  if (!r) return null;
  const kini = Date.now(), tambah = hari * 864e5;
  if (varian === 'reguler') {
    const sampai = Math.max(kini, r.pro, r.reg) + tambah;
    db.prepare('UPDATE pengguna SET reguler_sampai = ? WHERE id = ?').run(sampai, id);
    return sampai;
  }
  const sampai = Math.max(kini, r.pro) + tambah;
  db.prepare('UPDATE pengguna SET langganan_sampai = ?, reguler_sampai = ? WHERE id = ?').run(sampai, r.reg > kini ? r.reg + tambah : r.reg || null, id);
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

export type Pesanan = { id: number; kode: string; pengguna_id: number | null; username: string; paket: string; hari: number; jumlah: number; status: 'menunggu' | 'lunas' | 'batal' | 'refund'; gerbang: string; tautan: string | null; metode: string | null; dibuat: number; dibayar: number | null; oleh: string | null; kode_diskon: string | null; potongan: number };
export const cariPesanan = (kode: string) => db.prepare('SELECT * FROM pesanan WHERE kode = ?').get(kode) as Pesanan | undefined;

/** Aman dipanggil berulang: masa aktif hanya bertambah pada perubahan pertama ke status lunas. */
export const lunaskan = (kode: string, metode: string, oleh: string) => transaksi(() => {
  const n = db.prepare("UPDATE pesanan SET status = 'lunas', dibayar = ?, metode = ?, oleh = ? WHERE kode = ? AND status IN ('menunggu','batal')").run(Date.now(), metode.slice(0, 40), oleh.slice(0, 60), kode).changes;
  const p = cariPesanan(kode);
  if (n && p?.pengguna_id) tambahMasa(p.pengguna_id, p.hari, varianPesanan(p.paket));
  return Boolean(n);
});
export const batalkan = (kode: string, oleh: string) => Boolean(db.prepare("UPDATE pesanan SET status = 'batal', oleh = ? WHERE kode = ? AND status = 'menunggu'").run(oleh.slice(0, 60), kode).changes);
export const refundkan = (kode: string, oleh: string) => transaksi(() => {
  const n = db.prepare("UPDATE pesanan SET status = 'refund', oleh = ? WHERE kode = ? AND status = 'lunas'").run(oleh.slice(0, 60), kode).changes;
  const p = cariPesanan(kode);
  if (n && p?.pengguna_id) {
    const m = db.prepare('SELECT COALESCE(langganan_sampai, 0) pro, COALESCE(reguler_sampai, 0) reg FROM pengguna WHERE id = ?').get(p.pengguna_id) as { pro: number; reg: number } | undefined;
    if (!m) return true;
    // Reguler yang mengantre di belakang Pro ikut maju saat Pro direfund
    const kurang = p.hari * 864e5, pro = varianPesanan(p.paket) === 'pro' ? Math.max(0, m.pro - kurang) : m.pro, reg = m.reg > m.pro ? m.reg - kurang : m.reg;
    db.prepare('UPDATE pengguna SET langganan_sampai = ?, reguler_sampai = ? WHERE id = ?').run(pro, reg > pro ? reg : null, p.pengguna_id);
  }
  return Boolean(n);
});
