/**
 * TIPE AKADEMI — kursus bercerita & interaktif (terpisah dari kurikulum bertier dan Mode Cerita).
 * Satu kursus = beberapa bab; satu bab = beberapa pelajaran; satu pelajaran = urutan LANGKAH.
 *
 * Teks mendukung: [[kode inline]] dan **tebal**. Paragraf dipisah baris kosong.
 */

export type Pemeran = 'ratna' | 'dika' | 'kamu' | 'narator';

/** Satu ucapan dalam dialog. `tampil` & `sorot` mengendalikan panggung graf saat ucapan ini muncul. */
export type Ucapan = {
  siapa: Pemeran;
  teks: string;
  /** tampilkan triple dari baris Turtle 1..n (panggung) */
  tampil?: number;
  /** label simpul yang disorot, mis. ['ex:Budi'] */
  sorot?: string[];
};

export type Panggung =
  | { jenis: 'graf'; ttl: string }
  | { jenis: 'tabel'; kolom: string[]; baris: string[][]; judul?: string; sorotBaris?: number[] }
  | { jenis: 'banding'; ttl: string; kolom: string[]; baris: string[][] };

export type CekTurtle = { pesan: string; /** regex yang wajib cocok pada kode (komentar dibuang) */ re?: string; /** potongan Turtle (prefiks solusi otomatis ditambahkan) yang semua triple-nya WAJIB ada */ ada?: string; /** jumlah triple minimal */ minimal?: number; /** potongan Turtle yang triple-nya TIDAK boleh ada */ tidak?: string };

export type Langkah =
  | { jenis: 'cerita'; judul?: string; dialog: Ucapan[]; panggung?: Panggung }
  | { jenis: 'materi'; judul: string; isi: string; kode?: { bahasa: 'turtle' | 'sparql' | 'teks' | 'python'; teks: string }; ttl?: string; poin?: string[]; awas?: string; rumus?: { r: string; arti: string }[] }
  | { jenis: 'walkthrough'; judul: string; pengantar: string; bahasa: 'turtle'; kode: string; langkah: { baris: number[]; teks: string }[] }
  | { jenis: 'walkthrough'; judul: string; pengantar: string; bahasa: 'sparql'; data: string; kode: string; catatan?: string[]; inferensi?: boolean }
  | { jenis: 'rakit'; judul: string; instruksi: string; kalimat: string; subjek: string[]; predikat: string[]; objek: string[]; jawaban: [string, string, string]; penjelasan: string; ttl?: string }
  | { jenis: 'kuis'; pertanyaan: string; kode?: string; opsi: string[]; jawaban: number; penjelasan: string }
  | { jenis: 'celah'; judul: string; instruksi: string; kode: string; pilihan: string[]; jawaban: string[]; penjelasan: string; bahasa?: 'python' }
  | { jenis: 'visual'; judul: string; pengantar: string; komponen: KomponenVisual; tugas?: string[]; catatan?: string }
  | { jenis: 'bedah'; judul: string; pengantar: string; sumber: string; kode: string; langkah: { baris: number[]; teks: string; tensor?: { nama: string; bentuk: string; arti?: string }[] }[] }
  | { jenis: 'jelajah'; judul: string; instruksi: string; ttl: string; mulai: string; tujuan: string; penjelasan: string }
  | {
      jenis: 'latihan'; judul: string; instruksi: string; mode: 'turtle'; awal: string; solusi: string;
      cek: CekTurtle[]; petunjuk: string[];
    }
  | {
      jenis: 'latihan'; judul: string; instruksi: string; mode: 'sparql'; data: string; awal: string; solusi: string;
      /** wajib urutan baris sama dengan solusi */
      urut?: boolean; petunjuk: string[]; inferensi?: boolean;
      /** regex tambahan (pada kueri pengguna, tanpa komentar) agar konsep yang diajarkan benar-benar dipakai */
      wajib?: { re: string; pesan: string }[];
    };

/** Komponen panggung interaktif untuk langkah `visual` (didaftarkan di src/akademi/visual/index.tsx). */
export const KOMPONEN_VISUAL = [
  'arsitektur', 'patch', 'atensi', 'tensor', 'kelaparan', 'deformable', 'grup',
  'hungarian', 'iabce', 'kotak', 'heatmap', 'multitask', 'jarak', 'tiling', 'explainer',
] as const;
export type KomponenVisual = typeof KOMPONEN_VISUAL[number];

export type Pelajaran = {
  id: string;
  judul: string;
  ringkas: string;
  menit: number;
  langkah: Langkah[];
  /** Uji Bab: set soal di akhir bab, skor = benar pada percobaan pertama. */
  uji?: boolean;
};
export type Bab = { judul: string; sub: string; pelajaran: Pelajaran[] };
export type Kursus = {
  id: string;
  judul: string;
  sub: string;
  deskripsi: string;
  warna: string;
  bab: Bab[];
  pemeran: Partial<Record<Pemeran, { nama: string; peran: string; emoji: string }>>;
  /** label kartu catatan di langkah materi, mis. 'Catatan Bu Ratna' */
  labelCatatan?: string;
  /** tautan ke halaman eksplorasi interaktif kursus */
  jelajah?: { judul: string; ke: string };
};
