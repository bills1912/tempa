/** Tipe data kurikulum — dipakai bersama oleh server (validasi) dan tampilan. */
export type Bahasa = 'python' | 'javascript' | 'r' | 'sql' | 'sparql';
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
  /** Mode Cerita (modul game/soal cerita, terpisah dari kurikulum bertier) */
  mode?: 'cerita';
  kesulitan?: Kesulitan;
  cerita?: Cerita;
  /** Adegan 3D interaktif di atas panel misi (lihat src/adegan/) */
  adegan?: Adegan;
};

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
