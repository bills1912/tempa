/** Angka dan nama dari katalog untuk halaman depan. Saat build dihitung di muka oleh alat/isi-ringkas.ts, jadi katalognya tidak ikut diunduh. */
import * as K from '../../shared/kurikulum/index.ts';
import { MODUL } from '../../shared/modul/index.ts';
import { KURSUS, pelajaranKursus } from '../../shared/akademi/index.ts';

export const { BAHASA, TIER, DAFTAR_TIER, POIN, JALUR } = K;
export const TANTANGAN = K.TANTANGAN.map(({ tier, track, lang, minutes }) => ({ tier, track, lang, minutes }));
export const SAGA = K.SAGA.map(({ id, judul }) => ({ id, judul }));
export const JUMLAH = {
  misi: K.KISAH.length, penempatan: K.SOAL_PENEMPATAN.length, kursus: KURSUS.length,
  python: MODUL.filter((m) => m.bahasa === 'python').length, rust: MODUL.filter((m) => m.bahasa === 'rust').length,
  task: MODUL.reduce((n, m) => n + m.pelajaran.length, 0), materi: MODUL.reduce((n, m) => n + (m.materiList?.length ?? 0), 0),
  pelajaran: KURSUS.reduce((n, k) => n + pelajaranKursus(k).length, 0),
};
