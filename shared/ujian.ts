/** Ujian sertifikat Python & Data: aturan dan bentuk data yang dipakai server dan halaman. */
import type { SoalBongkar } from './bongkar.ts';

export const UJIAN = { nama: 'Python & Data', menit: 50, output: 24, bongkar: 6, lulus: 80, jedaJam: 24 };
export const TOTAL_UJIAN = UJIAN.output + UJIAN.bongkar;
export type Topik = 'dasar' | 'alur' | 'koleksi' | 'data' | 'sql' | 'bongkar';
export const TOPIK: Record<Topik, [string, string]> = { dasar: ['Dasar Python', 'Python basics'], alur: ['Function & control flow', 'Functions & control flow'], koleksi: ['List, dict & set', 'Lists, dicts & sets'], data: ['NumPy & pandas', 'NumPy & pandas'], sql: ['SQL', 'SQL'], bongkar: ['Menangkap kesalahan kode', 'Catching code mistakes'] };
export type SoalUjian = { jenis: 'output'; topik: Topik; kode: string; data?: string } | ({ jenis: 'bongkar' } & SoalBongkar);
export type Rincian = Partial<Record<Topik, [benar: number, total: number]>>;
export type SertifikatPublik = { kode: string; nama: string; skor: number; total: number; rincian: Rincian; dibuat: number };
export type StatusUjian = {
  sertifikat: SertifikatPublik | null; berjalan: { id: number; batas: number } | null; bolehLagi: number;
  terakhir: { skor: number; total: number; rincian: Rincian; selesai: number } | null;
};
export type UjianBerjalan = { id: number; batas: number; sekarang: number; soal: SoalUjian[]; jawaban: (string | number | null)[] };
