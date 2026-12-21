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

/** Ringkasan level khusus bahasa (bawaan: Python di LEVEL). */
export const LEVEL_BAHASA: Partial<Record<Bahasa, Record<Level, string>>> = {
  rust: {
    1: 'Benar-benar dari nol: output, variable, angka, function, kondisi, perulangan, tuple, array, dan teks.',
    2: 'Ownership & borrowing, struct, enum, pattern matching, Option/Result, koleksi & iterator.',
    3: 'Trait, generik, error handling rapi, lifetime, smart pointer, modul.',
    4: 'Konkurensi aman: thread, channel, Arc/Mutex, dan performa.',
    5: 'Penerapan: Rust untuk data science dan pengembangan web.',
  },
};
export const ringkasLevel = (b: Bahasa, l: Level) => LEVEL_BAHASA[b]?.[l] ?? LEVEL[l].ringkas;

/** Soal pilihan ganda untuk Ujian Modul. */
export type Soal = { tanya: string; kode?: string; opsi: string[]; jawab: number; alasan: string };

export type Modul = { id: string; bahasa: Bahasa; level: Level; judul: string; ringkas: string; pelajaran: Tantangan[]; ujian?: Soal[]; materiList?: MateriModul[] };

export type Masukan = Omit<Tantangan, 'lang' | 'mode' | 'tier' | 'modul' | 'konsep' | 'standar'> & { konsep?: string[]; standar?: string[]; materi: BlokMateri[]; tugas?: boolean };

/** Satu modul berisi beberapa pelajaran; setiap pelajaran = materi + latihan bertes. */
export type Pelajaran = Omit<Masukan, 'track'>;

const STANDAR: Partial<Record<Bahasa, string[]>> = {
  python: ['Semua tes lulus', 'Nol catatan PEP 8 (lint)'],
  rust: ['Semua tes lulus', 'Nol peringatan Clippy & compiler', 'Format sesuai rustfmt'],
};

export function modul(m: { id: string; bahasa: Bahasa; level: Level; track: Jalur; judul: string; ringkas: string; ujian?: Soal[] }, daftar: Omit<Masukan, 'track'>[]): Modul {
  return {
    id: m.id, bahasa: m.bahasa, level: m.level, judul: m.judul, ringkas: m.ringkas, ujian: m.ujian,
    pelajaran: daftar.map(({ tugas, ...p }, i) => ({
      konsep: [], standar: STANDAR[m.bahasa] ?? ['Semua tes lulus'], ...p,
      lang: m.bahasa, track: m.track, tier: m.level, mode: 'modul' as const, modul: { id: m.id, urut: i + 1, tugas },
    })),
  };
}

/** Satu task latihan di bawah sebuah materi (materi dibaca sekali, lalu dipraktikkan lewat beberapa task). */
export type Task = Omit<Masukan, 'track' | 'materi' | 'konsep' | 'kasus'> & {
  kasus?: string; konsep?: string[];
  /** Penjelasan materi khusus task ini (menggantikan bacaan materi bersama; tab Materi dibuka otomatis). */
  materiTask?: BlokMateri[];
};

/** Materi = bacaan + daftar konsep yang diajarkannya + beberapa task bertingkat. */
export type MateriMasukan = {
  id: string;
  judul: string;
  ringkas: string;
  /** Token/konsep yang DIAJARKAN di materi ini; task hanya boleh memakai yang sudah diajarkan (dicek tes). */
  ajarkan: string[];
  materi: BlokMateri[];
  task: Task[];
};

export type MateriModul = { id: string; judul: string; ringkas: string; menit: number; task: string[]; ajarkan: string[] };

export function modulTask(m: { id: string; bahasa: Bahasa; level: Level; track: Jalur; judul: string; ringkas: string; ujian?: Soal[] }, daftar: MateriMasukan[]): Modul {
  const pelajaran: Tantangan[] = [];
  const materiList: MateriModul[] = [];
  daftar.forEach((mt, im) => {
    const ids: string[] = [];
    mt.task.forEach(({ tugas, kasus, konsep, materiTask, ...t }, it) => {
      ids.push(t.id);
      pelajaran.push({
        konsep: konsep ?? [], standar: STANDAR[m.bahasa] ?? ['Semua tes lulus'], kasus: kasus ?? mt.ringkas, ...t,
        materi: materiTask ?? mt.materi, lang: m.bahasa, track: m.track, tier: m.level, mode: 'modul' as const,
        modul: { id: m.id, urut: pelajaran.length + 1, tugas, materi: { id: mt.id, judul: mt.judul, urut: im + 1, task: it + 1, jumlah: mt.task.length, ...(materiTask ? { sendiri: true } : {}) } },
      });
    });
    materiList.push({ id: mt.id, judul: mt.judul, ringkas: mt.ringkas, menit: mt.task.reduce((s, t) => s + t.minutes, 0), task: ids, ajarkan: mt.ajarkan });
  });
  return { id: m.id, bahasa: m.bahasa, level: m.level, judul: m.judul, ringkas: m.ringkas, ujian: m.ujian, pelajaran, materiList };
}
