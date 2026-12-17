/** Daftar Modul Belajar per bahasa. Python lengkap Pemula–Industri; bahasa lain menyusul. */
import type { Bahasa, Tantangan } from '../kurikulum/tipe.ts';
import { LEVEL, type Level, type Modul } from './tipe.ts';
import { PY_PEMULA } from './python-1.ts';
import { PY_NUMPY, PY_PANDAS } from './python-2.ts';
import { PY_EDA } from './python-3.ts';
import { PY_SKLEARN } from './python-4.ts';
import { PY_DARI_NOL, PY_INDUSTRI } from './python-5.ts';
import { PENJELASAN } from './penjelasan/index.ts';

export { LEVEL, type Level, type Modul };

export const MODUL: Modul[] = [PY_PEMULA, PY_NUMPY, PY_PANDAS, PY_EDA, PY_SKLEARN, PY_DARI_NOL, PY_INDUSTRI];

for (const m of MODUL) {
  for (const p of m.pelajaran) {
    const x = PENJELASAN[p.id];
    if (!x) continue;
    p.materi = [...x.awal, ...(p.materi ?? []), ...(x.akhir ?? [])];
    p.panduan = x.panduan;
  }
}

export const MODUL_PER_BAHASA = (b: Bahasa) => MODUL.filter((m) => m.bahasa === b);
export const PELAJARAN_MODUL: Tantangan[] = MODUL.flatMap((m) => m.pelajaran);
export const MODUL_PER_ID = new Map(MODUL.map((m) => [m.id, m]));

/** Poin maksimum latihan modul per level (di luar Tempa Rating & sertifikasi tier). */
export const POIN_MODUL: Record<Level, number> = { 1: 50, 2: 80, 3: 120, 4: 180, 5: 250 };

/** Pelajaran sesudahnya dalam urutan bahasa yang sama (lintas modul & level). */
export function pelajaranBerikut(id: string): Tantangan | undefined {
  const c = PELAJARAN_MODUL.find((p) => p.id === id);
  if (!c) return undefined;
  const urut = PELAJARAN_MODUL.filter((p) => p.lang === c.lang);
  return urut[urut.indexOf(c) + 1];
}
