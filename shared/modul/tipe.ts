/** Modul Belajar: jalur materi + latihan berjenjang per bahasa (Pemula sampai Industri). */
import type { Bahasa, BlokMateri, Jalur, Tantangan, Tier } from '../kurikulum/tipe.ts';

export type Level = Tier;
export const LEVEL: Record<Level, { nama: string; ringkas: string }> = {
  1: { nama: 'Pemula', ringkas: 'Sintaks, tipe data, fungsi, dan kebiasaan PEP 8 sejak awal.' },
  2: { nama: 'Dasar', ringkas: 'NumPy dan pandas: vektorisasi, seleksi, agregasi, missing value.' },
  3: { nama: 'Menengah', ringkas: 'EDA menyeluruh: profil data, outlier, korelasi, transformasi.' },
  4: { nama: 'Mahir', ringkas: 'Machine learning dengan scikit-learn: pipeline, tuning, evaluasi.' },
  5: { nama: 'Industri', ringkas: 'Model dari nol, deep learning, deteksi objek, dan kode produksi.' },
};

export type Modul = { id: string; bahasa: Bahasa; level: Level; judul: string; ringkas: string; pelajaran: Tantangan[] };

export type Masukan = Omit<Tantangan, 'lang' | 'mode' | 'tier' | 'modul' | 'konsep' | 'standar'> & { konsep?: string[]; standar?: string[]; materi: BlokMateri[] };

/** Satu modul berisi beberapa pelajaran; setiap pelajaran = materi + latihan bertes. */
export type Pelajaran = Omit<Masukan, 'track'>;

export function modul(m: { id: string; bahasa: Bahasa; level: Level; track: Jalur; judul: string; ringkas: string }, daftar: Omit<Masukan, 'track'>[]): Modul {
  return {
    id: m.id, bahasa: m.bahasa, level: m.level, judul: m.judul, ringkas: m.ringkas,
    pelajaran: daftar.map((p, i) => ({
      konsep: [], standar: ['Semua tes lulus', 'Nol catatan PEP 8 (lint)'], ...p,
      lang: m.bahasa, track: m.track, tier: m.level, mode: 'modul' as const, modul: { id: m.id, urut: i + 1 },
    })),
  };
}
