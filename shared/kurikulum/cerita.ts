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

export const KESULITAN: Record<Kesulitan, { nama: string; singkat: string; sub: string }> = {
  1: { nama: 'Advanced-Easy', singkat: 'A-Easy', sub: 'Lengkapi 1–3 baris kode yang hilang' },
  2: { nama: 'Medium', singkat: 'Medium', sub: 'Tulis satu-dua fungsi dengan panduan langkah' },
  3: { nama: 'Hard', singkat: 'Hard', sub: 'Rancang solusi sendiri, kasus tepi & performa' },
  4: { nama: 'Very Hard', singkat: 'V-Hard', sub: 'Teka-teki algoritmik kelas wawancara' },
};

export type Saga = { id: string; judul: string; tokoh: string; peran: string; ikon: string; ringkas: string; warna: [string, string] };

export const SAGA: Saga[] = [
  { id: 'gudang', judul: 'Robot Gudang BOT-7', tokoh: 'Rara', peran: 'Kepala gudang', ikon: '🤖', ringkas: 'Program robot gudang: gerak, sensor, sampai rute optimal di papan permainan.', warna: ['#6366f1', '#22d3ee'] },
  { id: 'kedai', judul: 'Kedai Kopi Senja', tokoh: 'Bu Senja', peran: 'Pemilik kedai', ikon: '☕', ringkas: 'Kasir, promo, antrean barista, stok bahan, hingga paket hemat optimal.', warna: ['#f59e0b', '#ef4444'] },
  { id: 'satelit', judul: 'Misi Satelit Nusantara', tokoh: 'Dr. Laksmi', peran: 'Kepala analis citra', ikon: '🛰️', ringkas: 'Olah citra Garuda-1: NDVI, masker awan, pulau, sampai peringatan banjir.', warna: ['#10b981', '#3b82f6'] },
  { id: 'pelabuhan', judul: 'Pelabuhan Pesisir', tokoh: 'Pak Tigor', peran: 'Syahbandar', ikon: '⚓', ringkas: 'Timbangan ikan, jadwal sandar, lelang subuh, hingga rute antar pulau.', warna: ['#0ea5e9', '#14b8a6'] },
  { id: 'detektif', judul: 'Detektif Data: Kasus Gudang 17', tokoh: 'Inspektur Bayu', peran: 'Penyidik', ikon: '🕵️', ringkas: 'Pecahkan kasus pencurian dengan SQL: log akses, alibi, transfer, jejak peti.', warna: ['#64748b', '#a855f7'] },
  { id: 'benteng', judul: 'Benteng Siber', tokoh: 'Kapten Nara', peran: 'Komandan pertahanan', ikon: '🛡️', ringkas: 'JavaScript untuk keamanan: sandi, validasi, rate limit, deteksi penyusup.', warna: ['#ec4899', '#8b5cf6'] },
];

export const KISAH: Tantangan[] = [...GUDANG, ...KEDAI, ...SATELIT, ...PELABUHAN, ...DETEKTIF, ...BENTENG];
