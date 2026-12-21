/** Tipe data kurikulum — dipakai bersama oleh server (validasi) dan tampilan. */
export type Bahasa = 'python' | 'javascript' | 'r' | 'sql' | 'sparql' | 'rust';
export type Jalur = 'fondasi' | 'data' | 'ml' | 'dl' | 'cv' | 'pr' | 'ai' | 'sim' | 'graf';
export type Tier = 1 | 2 | 3 | 4 | 5;

export type Tantangan = {
  id: string;
  lang: Bahasa;
  track: Jalur;
  tier: Tier;
  minutes: number;
  title: string;
  kasus: string;
  brief: string[];
  konsep: string[];
  standar: string[];
  hints: string[];
  starter: string;
  ref: string;
  /** Python/JS/R: kode tes. SQL: tidak dipakai (dibandingkan dengan hasil ref). */
  tests?: string;
  forbid?: string[];
  pkgs?: string[];
  viz?: 'boxes' | 'points' | 'grid';
  /** Level simulasi Autopilot (1–5) */
  sim?: number;
  /** SQL: skrip pembuatan tabel. SPARQL: data graf dalam Turtle. */
  setup?: string;
  /** SPARQL: aktifkan inferensi RDFS pada data */
  inferensi?: boolean;
  sqlChecks?: { name: string; re: string }[];
  /** Mode Cerita (soal cerita) atau Modul Belajar (materi + latihan berjenjang) — keduanya di luar kurikulum bertier */
  mode?: 'cerita' | 'modul';
  kesulitan?: Kesulitan;
  cerita?: Cerita;
  /** Adegan 3D interaktif di atas panel misi (lihat src/adegan/) */
  adegan?: Adegan;
  /** Modul Belajar: materi yang dibaca sebelum latihan */
  materi?: BlokMateri[];
  /** Modul Belajar: panduan langkah demi langkah di tab Latihan */
  panduan?: BlokMateri[];
  /** Modul Belajar: letak pelajaran (id modul & urutan di dalamnya). `materi` = task ke-n dari sebuah materi. */
  modul?: { id: string; urut: number; tugas?: boolean; materi?: { id: string; judul: string; urut: number; task: number; jumlah: number; sendiri?: boolean } };
  /** Rust: keluaran fn main yang diharapkan (dibandingkan per baris, spasi di akhir baris diabaikan). */
  keluaran?: string;
  /** Pola wajib (regex, dicocokkan pada kode tanpa komentar) beserta pesan bila tidak ditemukan. */
  wajib?: { re: string; pesan: string }[];
};

/** Blok materi Modul Belajar. Teks mendukung [[kode]] dan **tebal**. */
export type BlokMateri =
  | { t: 'h'; teks: string }
  | { t: 'p'; teks: string }
  | { t: 'poin'; item: string[] }
  | { t: 'kode'; kode: string; judul?: string; catatan?: string; coba?: boolean; mentah?: boolean }
  | { t: 'pep8'; teks: string; aturan?: string[]; buruk?: string; baik?: string }
  | { t: 'tabel'; kolom: string[]; baris: string[][] }
  | { t: 'info'; teks: string }
  | { t: 'langkah'; item: string[] }
  | { t: 'awas'; teks: string }
  /** Panggung visual interaktif (src/modulvisual): `id` komponen, `skenario` awal opsional. */
  | { t: 'visual'; id: string; skenario?: string };

export type Adegan = 'bengkel-diagnosa' | 'bengkel-busi' | 'bengkel-pengapian' | 'bengkel-ecu' | 'detektif-lineup';

/** 1 = Advanced-Easy, 2 = Medium, 3 = Hard, 4 = Very Hard */
export type Kesulitan = 1 | 2 | 3 | 4;
export type GayaKisah = 'lanjutkan' | 'teka-teki' | 'game' | 'debug';
export type Cerita = {
  /** id saga (lihat SAGA di cerita.ts) */
  kisah: string;
  bab: number;
  /** Narasi pembuka sebelum misi (paragraf dipisah baris kosong) */
  pembuka: string;
  /** Narasi yang muncul setelah semua tes lulus */
  penutup: string;
  gaya: GayaKisah;
};

export type Soal = {
  tier: Tier;
  track: Jalur;
  q: string;
  code?: string;
  opts: string[];
  ans: number;
  why: string;
};
