/** Daftar lengkap tantangan + metadata tier/jalur/bahasa. Tambah tantangan baru di python.ts / lainnya.ts. */
import PYTHON from './python.ts';
import LAINNYA, { PLACEMENT } from './lainnya.ts';
import GRAF from './graf.ts';
import { KISAH, SAGA, KESULITAN } from './cerita.ts';
import type { Bahasa, Jalur, Kesulitan, Tantangan, Tier } from './tipe.ts';
import { PELAJARAN_MODUL, POIN_MODUL } from '../modul/index.ts';

export type { Bahasa, Jalur, Tantangan, Tier, Soal, Kesulitan, Cerita, GayaKisah, Adegan } from './tipe.ts';
export { KISAH, SAGA, KESULITAN };

export const TANTANGAN: Tantangan[] = [...PYTHON, ...LAINNYA, ...GRAF];
export const SOAL_PENEMPATAN = PLACEMENT;
/** Semua tantangan, termasuk Mode Cerita (KISAH). Mode Cerita TIDAK ikut rating/sertifikasi tier. */
/** Termasuk juga pelajaran Modul Belajar (mode 'modul'), yang juga tidak ikut rating/sertifikasi. */
export const PER_ID = new Map([...TANTANGAN, ...KISAH, ...PELAJARAN_MODUL].map((c) => [c.id, c]));

/** Poin dasar per tier */
export const POIN: Record<Tier, number> = { 1: 100, 2: 200, 3: 350, 4: 550, 5: 800 };
/** Poin Mode Cerita per tingkat kesulitan */
export const POIN_KISAH: Record<Kesulitan, number> = { 1: 80, 2: 150, 3: 250, 4: 400 };
export const poinMaks = (c: Tantangan) =>
  c.mode === 'cerita' && c.kesulitan ? POIN_KISAH[c.kesulitan] : c.mode === 'modul' ? POIN_MODUL[c.tier] : POIN[c.tier];
/** Bintang Mode Cerita: ≥50% = 1, ≥80% = 2, 100% = 3 */
export const bintang = (skor: number | undefined, maks: number) => (!skor ? 0 : skor >= maks ? 3 : skor >= 0.8 * maks ? 2 : skor >= 0.5 * maks ? 1 : 0);

export const TIER: Record<Tier, { nama: string; sub: string }> = {
  1: { nama: 'Fondasi', sub: 'Vanilla, from scratch' },
  2: { nama: 'Praktisi', sub: 'Algoritma inti data science' },
  3: { nama: 'Engineer', sub: 'Siap produksi' },
  4: { nama: 'Industri', sub: 'Standar klien & SLA' },
  5: { nama: 'Riset', sub: 'Setara komponen paper' },
};

export const JALUR: Record<Jalur, string> = {
  fondasi: 'Fondasi engineering',
  data: 'Data & SQL',
  ml: 'Machine learning',
  dl: 'Deep learning',
  cv: 'Computer vision & RS',
  pr: 'Pattern recognition',
  ai: 'AI engineering',
  sim: 'Simulasi & kontrol',
  graf: 'Graph database & KG',
};

export const BAHASA: Record<Bahasa, string> = { python: 'Python', javascript: 'JavaScript', r: 'R', sql: 'SQL', sparql: 'SPARQL', rust: 'Rust' };
/** Bahasa yang punya kurikulum bertier (dipakai statistik, rating, tangga tier). */
export const BAHASA_KURIKULUM = (Object.keys(BAHASA) as Bahasa[]).filter((l) => TANTANGAN.some((c) => c.lang === l));
export const DAFTAR_TIER: Tier[] = [1, 2, 3, 4, 5];
