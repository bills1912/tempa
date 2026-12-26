/** Sertifikat modul (selesai semua latihan) dan sertifikat ujian akhir per bahasa. */
import type { BahasaUjian, Rincian } from './ujian.ts';

export type SertifikatPublik = {
  kode: string; jenis: 'ujian' | 'modul'; bahasa: BahasaUjian; judul: [id: string, en: string];
  nama: string; skor: number; total: number; menit: number; rincian: Rincian; dibuat: number;
};
export type SertifikatSaya = { daftar: { kode: string; jenis: 'ujian' | 'modul'; acuan: string; dibuat: number }[] };

/** Judul modul dalam bahasa Inggris untuk sertifikat. */
export const JUDUL_MODUL_EN: Record<string, string> = {
  'py-langkah': 'First steps: output, variables & numbers', 'py-fungsi': 'Functions: breaking programs into small parts', 'py-kondisi': 'Conditions: comparison, logic, if & match', 'py-ulang': 'Loops: while & for',
  'py-koleksi': 'Collections & text: list, tuple, dict, set', 'py-lanjut': 'Advanced Python: comprehensions, errors & classes', 'py-numpy-task': 'NumPy: thinking in arrays', 'py-pandas-task': 'pandas: working with tables',
  'py-eda-task': 'EDA from raw data', 'py-sklearn-task': 'Machine learning with scikit-learn', 'py-alur-analisis': 'End-to-end data analysis workflow', 'py-dari-nol-task': 'Models from scratch: ML & deep learning with NumPy',
  'py-pytorch': 'Deep learning with PyTorch', 'py-industri-task': 'Industry practice: from debugging to a full project',
  'rs-langkah': 'First steps: output, variables & numbers', 'rs-fungsi': 'Functions: breaking programs into small parts', 'rs-kondisi': 'Conditions: comparison, logic, if & match', 'rs-ulang': 'Loops: loop, while & for',
  'rs-data-dasar': 'Tuples, arrays & text', 'rs-milik': 'Ownership & borrowing', 'rs-struct': 'Structs & enums', 'rs-option': 'Option, Result & patterns', 'rs-koleksi-dasar': 'Collections: Vec, HashMap & Set', 'rs-iter': 'Iterators & closures',
  'rs-trait-dasar': 'Traits, generics & clean errors', 'rs-lanjut-dasar': 'Lifetimes, smart pointers, modules & tests', 'rs-konkurensi-dasar': 'Fearless concurrency', 'rs-data-sains': 'Rust for data science', 'rs-web-dasar': 'Rust for web development',
};
