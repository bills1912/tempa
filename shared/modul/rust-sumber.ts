/** Mengambil bagian materi lama (per judul) agar bisa disusun ulang ke format materi + 5 task. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { RS_FONDASI } from './rust-1.ts';
import { RS_KEPEMILIKAN } from './rust-2.ts';
import { RS_TIPE } from './rust-3.ts';
import { RS_KOLEKSI } from './rust-4.ts';
import { RS_TRAIT } from './rust-5.ts';
import { RS_LANJUT } from './rust-6.ts';
import { RS_KONKURENSI } from './rust-7.ts';
import { RS_DATA } from './rust-8.ts';
import { RS_WEB } from './rust-9.ts';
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

const MATERI_BARU: Record<string, BlokMateri[]> = { ...MATERI_2, ...MATERI_3, ...MATERI_4 };
const DALAM: Record<string, BlokMateri[]> = { ...DALAM_1, ...DALAM_2, ...DALAM_3, ...DALAM_4, ...DALAM_5, ...DALAM_6, ...DALAM_7, ...DALAM_8, ...DALAM_9 };
const LAMA = [RS_FONDASI, RS_KEPEMILIKAN, RS_TIPE, RS_KOLEKSI, RS_TRAIT, RS_LANJUT, RS_KONKURENSI, RS_DATA, RS_WEB].flatMap((m) => m.pelajaran);

function sumber(id: string): BlokMateri[] {
  const p = LAMA.find((x) => x.id === id);
  if (!p) throw new Error('pelajaran sumber tidak ada: ' + id);
  return [...(MATERI_BARU[id] ?? p.materi ?? []), ...(DALAM[id] ?? [])];
}

/** Bagian = heading beserta blok sesudahnya sampai heading berikutnya. Judul baru boleh diberikan lewat `judul => baru`. */
export function ambil(id: string, ...judul: string[]): BlokMateri[] {
  const blok = sumber(id);
  const hasil: BlokMateri[] = [];
  for (const j of judul) {
    const [cari, ganti] = j.split(' => ');
    const i = blok.findIndex((b) => b.t === 'h' && b.teks === cari);
    if (i < 0) throw new Error(`bagian "${cari}" tidak ada di ${id}`);
    let akhir = blok.findIndex((b, k) => k > i && b.t === 'h');
    if (akhir < 0) akhir = blok.length;
    hasil.push(ganti ? { t: 'h', teks: ganti } : blok[i], ...blok.slice(i + 1, akhir));
  }
  return hasil;
}

/** Seluruh isi pelajaran lama (materi + pendalaman) tanpa bagian "Yang akan kamu kuasai" dan "Ringkasan". `kecuali` = judul yang dilewati. */
export function isi(id: string, ...kecuali: string[]): BlokMateri[] {
  const blok = sumber(id);
  const lewati = new Set(['Yang akan kamu kuasai', 'Ringkasan', ...kecuali]);
  const hasil: BlokMateri[] = [];
  let buang = false;
  for (const b of blok) {
    if (b.t === 'h') buang = lewati.has(b.teks);
    if (!buang) hasil.push(b);
  }
  return hasil;
}
