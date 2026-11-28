/** Daftar lengkap tantangan + metadata tier/jalur/bahasa. Tambah tantangan baru di python.ts / lainnya.ts. */
import PYTHON from './python.ts';
import LAINNYA, { PLACEMENT } from './lainnya.ts';
import type { Bahasa, Jalur, Tantangan, Tier } from './tipe.ts';

export type { Bahasa, Jalur, Tantangan, Tier, Soal } from './tipe.ts';

export const TANTANGAN: Tantangan[] = [...PYTHON, ...LAINNYA];
export const SOAL_PENEMPATAN = PLACEMENT;
export const PER_ID = new Map(TANTANGAN.map((c) => [c.id, c]));

/** Poin dasar per tier */
export const POIN: Record<Tier, number> = { 1: 100, 2: 200, 3: 350, 4: 550, 5: 800 };
export const poinMaks = (c: Tantangan) => POIN[c.tier];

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
};

export const BAHASA: Record<Bahasa, string> = { python: 'Python', javascript: 'JavaScript', r: 'R', sql: 'SQL' };
export const DAFTAR_TIER: Tier[] = [1, 2, 3, 4, 5];
