/** Tipe data kurikulum — dipakai bersama oleh server (validasi) dan tampilan. */
export type Bahasa = 'python' | 'javascript' | 'r' | 'sql';
export type Jalur = 'fondasi' | 'data' | 'ml' | 'dl' | 'cv' | 'pr' | 'ai' | 'sim';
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
  viz?: 'boxes' | 'points';
  /** Level simulasi Autopilot (1–5) */
  sim?: number;
  /** SQL */
  setup?: string;
  sqlChecks?: { name: string; re: string }[];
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
