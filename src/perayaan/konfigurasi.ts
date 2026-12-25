/**
 * KONFIGURASI PERAYAAN — ubah di sini untuk menyesuaikan animasi saat tantangan selesai.
 *
 * - GAYA: tampilan & partikel tiap gaya (warna, jumlah partikel, efek).
 * - TEKS: kalimat yang diacak untuk tiap jenis perayaan.
 * - DURASI_MS: berapa lama perayaan tampil sebelum menutup otomatis.
 * - SKALA_INTENSITAS: pengali jumlah partikel untuk intensitas 1 (lembut) … 3 (meriah).
 *
 * Pengguna memilih gaya/intensitas/suara di Pengaturan → Perayaan; developer bisa menambah gaya baru
 * dengan menambah entri di GAYA dan menangani `efek` barunya di `partikel.ts`.
 */
import type { GayaPerayaan } from '../../shared/progres.ts';

export type JenisPerayaan = 'lulus' | 'rekor' | 'tier';
export type Efek = 'percikan' | 'konfeti' | 'kembang-api' | 'tidak-ada';

export const GAYA: Record<GayaPerayaan, { nama: string; deskripsi: string; efek: Efek; warna: string[]; partikel: number }> = {
  tempa: { nama: 'Percikan Tempa', deskripsi: 'Palu menghantam landasan, percikan bara memancar.', efek: 'percikan', warna: ['#ffd08a', '#ffb067', '#ff7a3d', '#f75a17', '#fff4e6'], partikel: 140 },
  konfeti: { nama: 'Konfeti', deskripsi: 'Hujan kertas warna-warni dari dua sisi layar.', efek: 'konfeti', warna: ['#f75a17', '#ffb067', '#22a391', '#3b82f6', '#a855f7', '#facc15'], partikel: 160 },
  'kembang-api': { nama: 'Kembang Api', deskripsi: 'Ledakan kembang api beruntun di langit layar.', efek: 'kembang-api', warna: ['#ff7a3d', '#facc15', '#f472b6', '#60a5fa', '#34d399', '#fff'], partikel: 90 },
  minimal: { nama: 'Minimal', deskripsi: 'Kartu skor dengan animasi halus, tanpa partikel.', efek: 'tidak-ada', warna: ['#f75a17'], partikel: 0 },
};

export const SKALA_INTENSITAS: Record<1 | 2 | 3, number> = { 1: 0.45, 2: 1, 3: 1.8 };

export const DURASI_MS: Record<JenisPerayaan, number> = { lulus: 3800, rekor: 2400, tier: 5600 };

export const TEKS: Record<JenisPerayaan, string[]> = {
  lulus: ['Tertempa sempurna!', 'Semua tes lulus!', 'Bilahmu makin tajam!', 'Panas, pukul, jadi!', 'Kode lulus uji tempa!'],
  rekor: ['Rekor pribadi baru!', 'Skor terbaik naik!', 'Selangkah lebih tajam!'],
  tier: ['Lencana tier didapat!', 'Naik kelas, pandai besi!', 'Gelar baru ditempa!'],
};

export const acak = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]!;
