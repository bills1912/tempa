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
import { DALAM_PY } from './py-dalam.ts';

/** Penjelasan mendalam tambahan: disisipkan sebelum Ringkasan pelajaran. */
const DALAM_RUST: Record<string, Tantangan['materi']> = { ...DALAM_1, ...DALAM_2, ...DALAM_3, ...DALAM_4, ...DALAM_5, ...DALAM_6, ...DALAM_7, ...DALAM_8, ...DALAM_9 };

const MATERI_RUST: Record<string, Tantangan['materi']> = { ...MATERI_2, ...MATERI_3, ...MATERI_4 };

export { LEVEL, ringkasLevel, type Level, type Modul, type Soal };

export const MODUL: Modul[] = [PY_L1_LANGKAH, PY_L1_FUNGSI, PY_L1_KONDISI, PY_L1_ULANG, PY_L1_KOLEKSI, PY_L2_LANJUT, PY_L2_NUMPY, PY_L2_PANDAS, PY_L3_EDA, PY_L4_SKLEARN, PY_L4_ALUR, PY_L5_DARI_NOL, PY_L5_PYTORCH, PY_L5_INDUSTRI, RS_L1_LANGKAH, RS_L1_FUNGSI, RS_L1_KONDISI, RS_L1_ULANG, RS_L1_DATA, RS_L2_MILIK, RS_L2_STRUCT, RS_L2_OPTION, RS_L2_KOLEKSI, RS_L2_ITER, RS_L3_TRAIT, RS_L3_LANJUT, RS_L4_KONKURENSI, RS_L5_DATA, RS_L5_WEB];

for (const m of MODUL) {
  for (const mt of m.materiList ?? []) {
    const dalam = DALAM_PY[mt.id];
    if (!dalam) continue;
    for (const p of m.pelajaran) {
      const i = mt.task.includes(p.id) ? (p.materi ?? []).findLastIndex((b) => b.t === 'h' && b.teks === 'Ringkasan') : -1;
      if (i >= 0) p.materi = [...p.materi!.slice(0, i), ...dalam, ...p.materi!.slice(i)];
    }
  }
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

/** Visual interaktif (src/modulvisual) per materi: disisipkan setelah daftar "Yang akan kamu kuasai". */
export const VISUAL_MATERI: Record<string, { id: string; skenario?: string }[]> = {
  'rs-l1-m3': [{ id: 'rs-variable', skenario: 'mut' }],
  'rs-l1-m5': [{ id: 'rs-variable', skenario: 'mut' }],
  'rs-l1-m6': [{ id: 'rs-variable', skenario: 'bayang' }],
  'rs-l1f-m2': [{ id: 'rs-fungsi', skenario: 'type' }],
  'rs-l1f-m3': [{ id: 'rs-fungsi', skenario: 'return' }],
  'rs-l1f-m4': [{ id: 'rs-fungsi', skenario: 'titikkoma' }],
  'rs-l1k-m3': [{ id: 'rs-kondisi', skenario: 'if' }],
  'rs-l1k-m4': [{ id: 'rs-kondisi', skenario: 'if' }],
  'rs-l1k-m5': [{ id: 'rs-kondisi', skenario: 'match' }],
  'rs-l1u-m1': [{ id: 'rs-loop', skenario: 'loop' }],
  'rs-l1u-m2': [{ id: 'rs-loop', skenario: 'while' }],
  'rs-l1u-m3': [{ id: 'rs-loop', skenario: 'for' }],
  'rs-l1u-m4': [{ id: 'rs-loop', skenario: 'for' }],
  'rs-l1d-m2': [{ id: 'rs-array', skenario: 'index' }],
  'rs-l1d-m3': [{ id: 'rs-array', skenario: 'slice' }],
  'rs-l2m-m1': [{ id: 'rs-ownership', skenario: 'string' }],
  'rs-l2m-m2': [{ id: 'rs-ownership', skenario: 'move' }],
  'rs-l2m-m3': [{ id: 'rs-ownership', skenario: 'borrow' }],
  'rs-l2m-m5': [{ id: 'rs-ownership', skenario: 'borrow' }],
  'rs-l2s-m2': [{ id: 'rs-enum', skenario: 'struct' }],
  'rs-l2s-m4': [{ id: 'rs-enum', skenario: 'enum' }],
  'rs-l2s-m5': [{ id: 'rs-enum', skenario: 'enum' }],
  'rs-l2o-m1': [{ id: 'rs-option', skenario: 'option' }],
  'rs-l2o-m3': [{ id: 'rs-option', skenario: 'tanya' }],
  'rs-l2o-m4': [{ id: 'rs-option', skenario: 'tanya' }],
  'rs-l2k-m1': [{ id: 'rs-vec', skenario: 'vec' }],
  'rs-l2k-m3': [{ id: 'rs-vec', skenario: 'map' }],
  'rs-l2i-m2': [{ id: 'rs-iterator' }],
  'rs-l2i-m3': [{ id: 'rs-iterator' }],
  'rs-l3t-m2': [{ id: 'rs-trait', skenario: 'generic' }],
  'rs-l3t-m4': [{ id: 'rs-trait', skenario: 'dyn' }],
  'rs-l3l-m1': [{ id: 'rs-lifetime', skenario: 'lifetime' }],
  'rs-l3l-m3': [{ id: 'rs-lifetime', skenario: 'rc' }],
  'rs-l4k-m1': [{ id: 'rs-konkurensi', skenario: 'thread' }],
  'rs-l4k-m2': [{ id: 'rs-konkurensi', skenario: 'channel' }],
  'rs-l4k-m3': [{ id: 'rs-konkurensi', skenario: 'mutex' }],
  'rs-l5d-m3': [{ id: 'rs-regresi' }],
  'rs-l5d-m4': [{ id: 'rs-regresi' }],
  'rs-l5w-m1': [{ id: 'rs-web' }],
  'rs-l5w-m2': [{ id: 'rs-web' }],
  'rs-l5w-m5': [{ id: 'rs-web' }],
  // Python
  'py-l1-m1': [{ id: 'py-langkah', skenario: 'm1' }],
  'py-l1-m2': [{ id: 'py-langkah', skenario: 'm2' }],
  'py-l1-m3': [{ id: 'py-langkah', skenario: 'm3' }],
  'py-l1-m4': [{ id: 'py-langkah', skenario: 'm4' }],
  'py-l1-m5': [{ id: 'py-langkah', skenario: 'm5' }],
  'py-l1-m6': [{ id: 'py-langkah', skenario: 'm6' }],
  'py-l1f-m1': [{ id: 'py-fungsi', skenario: 'def' }],
  'py-l1f-m2': [{ id: 'py-fungsi', skenario: 'param' }],
  'py-l1f-m3': [{ id: 'py-fungsi', skenario: 'return' }],
  'py-l1f-m4': [{ id: 'py-fungsi', skenario: 'komposisi' }],
  'py-l1f-m5': [{ id: 'py-fungsi', skenario: 'scope' }],
  'py-l1k-m1': [{ id: 'py-kondisi', skenario: 'banding' }],
  'py-l1k-m2': [{ id: 'py-kondisi', skenario: 'logika' }],
  'py-l1k-m3': [{ id: 'py-kondisi', skenario: 'if' }],
  'py-l1k-m4': [{ id: 'py-kondisi', skenario: 'ekspresi' }],
  'py-l1k-m5': [{ id: 'py-kondisi', skenario: 'match' }],
  'py-l1u-m1': [{ id: 'py-loop', skenario: 'while' }],
  'py-l1u-m2': [{ id: 'py-loop', skenario: 'for' }],
  'py-l1u-m3': [{ id: 'py-loop', skenario: 'break' }],
  'py-l1u-m4': [{ id: 'py-loop', skenario: 'bersarang' }],
  'py-l1u-m5': [{ id: 'py-loop', skenario: 'pola' }],
  'py-l1l-m1': [{ id: 'py-koleksi', skenario: 'list' }],
  'py-l1l-m2': [{ id: 'py-koleksi', skenario: 'slice' }],
  'py-l1l-m3': [{ id: 'py-koleksi', skenario: 'tuple' }],
  'py-l1l-m4': [{ id: 'py-koleksi', skenario: 'dict' }],
  'py-l1l-m5': [{ id: 'py-koleksi', skenario: 'set' }],
  'py-lanjut-m1': [{ id: 'py-lanjut', skenario: 'comprehension' }],
  'py-lanjut-m2': [{ id: 'py-lanjut', skenario: 'error' }],
  'py-lanjut-m3': [{ id: 'py-lanjut', skenario: 'teks' }],
  'py-lanjut-m4': [{ id: 'py-lanjut', skenario: 'class' }],
  'py-numpy-task-m1': [{ id: 'py-numpy', skenario: 'vektor' }],
  'py-numpy-task-m2': [{ id: 'py-numpy', skenario: 'broadcast' }],
  'py-pandas-task-m1': [{ id: 'py-pandas', skenario: 'filter' }],
  'py-pandas-task-m2': [{ id: 'py-pandas', skenario: 'waktu' }],
  'py-eda-task-m1': [{ id: 'py-eda', skenario: 'profil' }],
  'py-eda-task-m2': [{ id: 'py-eda', skenario: 'korelasi' }],
  'py-eda-task-m3': [{ id: 'py-eda', skenario: 'wilayah' }],
  'py-sklearn-task-m1': [{ id: 'py-ml', skenario: 'split' }],
  'py-sklearn-task-m2': [{ id: 'py-ml', skenario: 'kmeans' }],
  'py-sklearn-task-m3': [{ id: 'py-ml', skenario: 'forest' }],
  'py-sklearn-task-m4': [{ id: 'py-ml', skenario: 'ambang' }],
  'py-alur-m1': [{ id: 'py-alur', skenario: 'tanya' }],
  'py-alur-m2': [{ id: 'py-alur', skenario: 'bersih' }],
  'py-alur-m3': [{ id: 'py-alur', skenario: 'eda' }],
  'py-alur-m4': [{ id: 'py-alur', skenario: 'split' }],
  'py-alur-m5': [{ id: 'py-alur', skenario: 'latih' }],
  'py-alur-m6': [{ id: 'py-alur', skenario: 'evaluasi' }],
  'py-dari-nol-task-m1': [{ id: 'py-dari-nol', skenario: 'gd' }],
  'py-dari-nol-task-m2': [{ id: 'py-dari-nol', skenario: 'mlp' }],
  'py-torch-m1': [{ id: 'py-torch', skenario: 'tensor' }],
  'py-torch-m2': [{ id: 'py-torch', skenario: 'autograd' }],
  'py-torch-m3': [{ id: 'py-torch', skenario: 'modul' }],
  'py-torch-m4': [{ id: 'py-torch', skenario: 'loop' }],
  'py-torch-m5': [{ id: 'py-torch', skenario: 'loader' }],
  'py-industri-task-m1': [{ id: 'py-industri', skenario: 'shape' }],
  'py-industri-task-m2': [{ id: 'py-industri', skenario: 'produksi' }],
  'py-industri-task-m3': [{ id: 'py-industri', skenario: 'evaluasi' }],
};
{
  const sudah = new Map<Tantangan['materi'], Tantangan['materi']>();
  for (const m of MODUL) for (const p of m.pelajaran) {
    const v = p.modul?.materi && VISUAL_MATERI[p.modul.materi.id];
    if (!v || !p.materi) continue;
    let baru = sudah.get(p.materi);
    if (!baru) {
      const blok = v.map((x) => ({ t: 'visual' as const, ...x }));
      const i = p.materi.findIndex((b) => b.t === 'h' && b.teks === 'Yang akan kamu kuasai');
      const pos = i >= 0 && p.materi[i + 1]?.t === 'poin' ? i + 2 : 0;
      baru = [...p.materi.slice(0, pos), ...blok, ...p.materi.slice(pos)];
      sudah.set(p.materi, baru);
    }
    p.materi = baru;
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
