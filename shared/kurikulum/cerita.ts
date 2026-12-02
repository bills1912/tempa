/**
 * MODE CERITA — modul soal cerita/game, terpisah dari kurikulum bertier.
 * Tidak memengaruhi Tempa Rating maupun sertifikasi tier; skornya pakai POIN_KISAH.
 * Tambah misi: tulis di file saga (cerita-*.ts) memakai kisah(), sertakan ref yang lulus semua tes & lint.
 */
import type { Kesulitan, Tantangan } from './tipe.ts';
import GUDANG from './cerita-gudang.ts';
import KEDAI from './cerita-kedai.ts';
import SATELIT from './cerita-satelit.ts';
import PELABUHAN from './cerita-pelabuhan.ts';
import DETEKTIF from './cerita-detektif.ts';
import BENTENG from './cerita-benteng.ts';
import BENGKEL from './cerita-bengkel.ts';
import GRAF from './cerita-graf.ts';

export const KESULITAN: Record<Kesulitan, { nama: string; singkat: string; sub: string }> = {
  1: { nama: 'Advanced-Easy', singkat: 'A-Easy', sub: 'Lengkapi 1–3 baris kode yang hilang' },
  2: { nama: 'Medium', singkat: 'Medium', sub: 'Tulis satu-dua fungsi dengan panduan langkah' },
  3: { nama: 'Hard', singkat: 'Hard', sub: 'Rancang solusi sendiri, kasus tepi & performa' },
  4: { nama: 'Very Hard', singkat: 'V-Hard', sub: 'Teka-teki algoritmik kelas wawancara' },
};

/** Ikon saga: public/img/saga/<id>.webp (ilustrasi Canva). Warna kartu mengikuti tema aktif (lihat src/components/IkonSaga.tsx). */
export type Saga = { id: string; judul: string; tokoh: string; peran: string; ringkas: string };

export const SAGA: Saga[] = [
  { id: 'gudang', judul: 'Robot Gudang BOT-7', tokoh: 'Rara', peran: 'Kepala gudang', ringkas: 'Program robot gudang: gerak, sensor, sampai rute optimal di papan permainan.' },
  { id: 'kedai', judul: 'Kedai Kopi Senja', tokoh: 'Bu Senja', peran: 'Pemilik kedai', ringkas: 'Kasir, promo, antrean barista, stok bahan, hingga paket hemat optimal.' },
  { id: 'satelit', judul: 'Misi Satelit Nusantara', tokoh: 'Dr. Laksmi', peran: 'Kepala analis citra', ringkas: 'Olah citra Garuda-1: NDVI, masker awan, pulau, sampai peringatan banjir.' },
  { id: 'pelabuhan', judul: 'Pelabuhan Pesisir', tokoh: 'Pak Tigor', peran: 'Syahbandar', ringkas: 'Timbangan ikan, jadwal sandar, lelang subuh, hingga rute antar pulau.' },
  { id: 'detektif', judul: 'Detektif Data: Kasus Gudang 17', tokoh: 'Inspektur Bayu', peran: 'Penyidik', ringkas: 'Pecahkan kasus pencurian dengan SQL: log akses, alibi, transfer, jejak peti.' },
  { id: 'bengkel', judul: 'Bengkel Nusantara', tokoh: 'Pak Hendra', peran: 'Kepala bengkel', ringkas: 'Mobil 3D interaktif: diagnosa mogok, robot ganti busi, irama pengapian, peta ECU.' },
  { id: 'graf', judul: 'Benang Merah Koperasi', tokoh: 'Kak Sinta', peran: 'Auditor inspektorat', ringkas: 'Graph database untuk investigasi: lingkar kenalan, aliran kas, perusahaan cangkang, dan jejak ATM (SPARQL + GeoSPARQL).' },
  { id: 'benteng', judul: 'Benteng Siber', tokoh: 'Kapten Nara', peran: 'Komandan pertahanan', ringkas: 'JavaScript untuk keamanan: sandi, validasi, rate limit, deteksi penyusup.' },
];

export const KISAH: Tantangan[] = [...GUDANG, ...KEDAI, ...SATELIT, ...PELABUHAN, ...DETEKTIF, ...BENTENG, ...BENGKEL, ...GRAF];
