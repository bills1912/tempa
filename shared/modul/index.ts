/** Daftar Modul Belajar per bahasa. Python lengkap Pemula–Industri; bahasa lain menyusul. */
import type { Bahasa, Tantangan } from '../kurikulum/tipe.ts';
import { LEVEL, ringkasLevel, type Level, type Modul, type Soal } from './tipe.ts';
import { PENJELASAN } from './penjelasan/index.ts';
import { RS_L1_LANGKAH } from './rust-l1-langkah.ts';
import { PY_L1_LANGKAH } from './py-l1-langkah.ts';
import { PY_L1_FUNGSI } from './py-l1-fungsi.ts';
import { PY_L1_KONDISI } from './py-l1-kondisi.ts';
import { PY_L1_ULANG } from './py-l1-ulang.ts';
import { PY_L1_KOLEKSI } from './py-l1-koleksi.ts';
import { PY_L4_ALUR } from './py-alur.ts';
import { PY_L5_PYTORCH } from './py-pytorch.ts';
import { PY_L2_LANJUT, PY_L2_NUMPY, PY_L2_PANDAS, PY_L3_EDA, PY_L4_SKLEARN, PY_L5_DARI_NOL, PY_L5_INDUSTRI } from './py-lanjut.ts';
import { RS_L1_FUNGSI } from './rust-l1-fungsi.ts';
import { RS_L1_KONDISI } from './rust-l1-kondisi.ts';
import { RS_L1_ULANG } from './rust-l1-ulang.ts';
import { RS_L1_DATA } from './rust-l1-data.ts';
import { RS_L2_MILIK } from './rust-l2-milik.ts';
import { RS_L2_STRUCT } from './rust-l2-struct.ts';
import { RS_L2_OPTION } from './rust-l2-option.ts';
import { RS_L2_KOLEKSI } from './rust-l2-koleksi.ts';
import { RS_L2_ITER } from './rust-l2-iter.ts';
import { RS_L3_TRAIT } from './rust-l3-trait.ts';
import { RS_L3_LANJUT } from './rust-l3-lanjut.ts';
import { RS_L4_KONKURENSI } from './rust-l4-konkurensi.ts';
import { RS_L5_DATA } from './rust-l5-data.ts';
import { RS_L5_WEB } from './rust-l5-web.ts';
import { MATERI_2 } from './rust-materi-2.ts';
import { MATERI_3 } from './rust-materi-3.ts';
import { MATERI_4 } from './rust-materi-4.ts';
import { DALAM_1 } from './rust-dalam-1.ts';
import { DALAM_2 } from './rust-dalam-2.ts';
import { DALAM_3 } from './rust-dalam-3.ts';
import { DALAM_4 } from './rust-dalam-4.ts';
import { DALAM_5 } from './rust-dalam-5.ts';
import { DALAM_6 } from './rust-dalam-6.ts';
import { DALAM_7 } from './rust-dalam-7.ts';
import { DALAM_8 } from './rust-dalam-8.ts';
import { DALAM_9 } from './rust-dalam-9.ts';

/** Penjelasan mendalam tambahan: disisipkan sebelum Ringkasan pelajaran. */
const DALAM_RUST: Record<string, Tantangan['materi']> = { ...DALAM_1, ...DALAM_2, ...DALAM_3, ...DALAM_4, ...DALAM_5, ...DALAM_6, ...DALAM_7, ...DALAM_8, ...DALAM_9 };

const MATERI_RUST: Record<string, Tantangan['materi']> = { ...MATERI_2, ...MATERI_3, ...MATERI_4 };

export { LEVEL, ringkasLevel, type Level, type Modul, type Soal };

export const MODUL: Modul[] = [PY_L1_LANGKAH, PY_L1_FUNGSI, PY_L1_KONDISI, PY_L1_ULANG, PY_L1_KOLEKSI, PY_L2_LANJUT, PY_L2_NUMPY, PY_L2_PANDAS, PY_L3_EDA, PY_L4_SKLEARN, PY_L4_ALUR, PY_L5_DARI_NOL, PY_L5_PYTORCH, PY_L5_INDUSTRI, RS_L1_LANGKAH, RS_L1_FUNGSI, RS_L1_KONDISI, RS_L1_ULANG, RS_L1_DATA, RS_L2_MILIK, RS_L2_STRUCT, RS_L2_OPTION, RS_L2_KOLEKSI, RS_L2_ITER, RS_L3_TRAIT, RS_L3_LANJUT, RS_L4_KONKURENSI, RS_L5_DATA, RS_L5_WEB];

for (const m of MODUL) {
  for (const p of m.pelajaran) {
    if (MATERI_RUST[p.id]) p.materi = MATERI_RUST[p.id];
    const dalam = DALAM_RUST[p.id];
    if (dalam?.length && p.materi) {
      const i = p.materi.findLastIndex((b) => b.t === 'h' && b.teks === 'Ringkasan');
      p.materi = i < 0 ? [...p.materi, ...dalam] : [...p.materi.slice(0, i), ...dalam, ...p.materi.slice(i)];
    }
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
