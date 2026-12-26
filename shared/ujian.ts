/** Ujian akhir per bahasa: aturan dan bentuk data yang dipakai server dan halaman. */
import type { SoalBongkar } from './bongkar.ts';
import type { SertifikatPublik } from './sertifikat.ts';

export type BahasaUjian = 'python' | 'rust';
export const UJIAN = { menit: 50, total: 30, lulus: 80, jedaJam: 24 };
export const MINIMAL_BENAR = Math.ceil(UJIAN.total * UJIAN.lulus / 100);
/** bongkar = jumlah soal mencari baris yang salah; sisanya menulis output. */
export const UJIAN_BAHASA: Record<BahasaUjian, { nama: string; bongkar: number }> = { python: { nama: 'Python & Data', bongkar: 6 }, rust: { nama: 'Rust', bongkar: 0 } };
export type Topik = 'dasar' | 'alur' | 'koleksi' | 'data' | 'sql' | 'bongkar' | 'rs-dasar' | 'rs-alur' | 'rs-milik' | 'rs-tipe' | 'rs-koleksi' | 'rs-galat';
export const TOPIK: Record<Topik, [string, string]> = { dasar: ['Dasar Python', 'Python basics'], alur: ['Function & control flow', 'Functions & control flow'], koleksi: ['List, dict & set', 'Lists, dicts & sets'], data: ['NumPy & pandas', 'NumPy & pandas'], sql: ['SQL', 'SQL'], bongkar: ['Menangkap kesalahan kode', 'Catching code mistakes'], 'rs-dasar': ['Dasar Rust', 'Rust basics'], 'rs-alur': ['Kondisi & perulangan', 'Conditions & loops'], 'rs-milik': ['Ownership & borrowing', 'Ownership & borrowing'], 'rs-tipe': ['Struct, enum & trait', 'Structs, enums & traits'], 'rs-koleksi': ['Koleksi & iterator', 'Collections & iterators'], 'rs-galat': ['Option, Result & lifetime', 'Option, Result & lifetimes'] };
export type SoalUjian = { jenis: 'output'; topik: Topik; kode: string; data?: string } | ({ jenis: 'bongkar' } & SoalBongkar);
export type Rincian = Partial<Record<Topik, [benar: number, total: number]>>;
export type StatusUjian = {
  sertifikat: SertifikatPublik | null; berjalan: { id: number; batas: number } | null; bolehLagi: number;
  terakhir: { skor: number; total: number; rincian: Rincian; selesai: number } | null;
};
export type UjianBerjalan = { id: number; bahasa: BahasaUjian; batas: number; sekarang: number; soal: SoalUjian[]; jawaban: (string | number | null)[] };
