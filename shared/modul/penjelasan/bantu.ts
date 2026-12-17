/** Alat bantu menulis penjelasan pemula untuk Modul Belajar. */
import type { BlokMateri } from '../../kurikulum/tipe.ts';

export type Penjelasan = {
  /** Diletakkan di awal tab Materi: pengantar konsep dari nol. */
  awal: BlokMateri[];
  /** Diletakkan di akhir tab Materi: bedah kode, kesalahan umum, ringkasan. */
  akhir?: BlokMateri[];
  /** Tab Latihan: panduan langkah demi langkah tanpa membocorkan solusi. */
  panduan: BlokMateri[];
};

export const R = String.raw;
export const h = (teks: string): BlokMateri => ({ t: 'h', teks });
export const p = (teks: string): BlokMateri => ({ t: 'p', teks });
export const poin = (...item: string[]): BlokMateri => ({ t: 'poin', item });
export const langkah = (...item: string[]): BlokMateri => ({ t: 'langkah', item });
export const awas = (teks: string): BlokMateri => ({ t: 'awas', teks });
export const info = (teks: string): BlokMateri => ({ t: 'info', teks });
export const kode = (judul: string, isi: string, catatan?: string): BlokMateri => ({ t: 'kode', judul, kode: isi, catatan });
export const tabel = (kolom: string[], ...baris: string[][]): BlokMateri => ({ t: 'tabel', kolom, baris });
export const contoh = (...baris: [string, string][]): BlokMateri => ({ t: 'tabel', kolom: ['Masukan', 'Hasil yang diharapkan'], baris });
export const tujuan = (...item: string[]): BlokMateri[] => [h('Yang akan kamu kuasai'), poin(...item)];
export const ringkasan = (...item: string[]): BlokMateri[] => [h('Ringkasan'), poin(...item)];
export const gaya = (aturan: string[], teks: string, buruk?: string, baik?: string): BlokMateri => ({ t: 'pep8', aturan, teks, buruk, baik });
/** Blok teks bukan kode yang bisa dijalankan (keluaran terminal, pesan compiler, teks HTTP, struktur folder). */
export const teks = (judul: string, isi: string, catatan?: string): BlokMateri => ({ t: 'kode', judul, kode: isi, catatan, coba: false });
/** Contoh yang dijalankan apa adanya, tanpa dibungkus fn main (misalnya untuk menunjukkan error di tingkat atas file). */
export const kodeMentah = (judul: string, isi: string, catatan?: string): BlokMateri => ({ t: 'kode', judul, kode: isi, catatan, mentah: true });
