/** Bahasa antarmuka (Indonesia / English). `tx(teksIndonesia)` mengembalikan terjemahan bila bahasa aktif English.
 * Konten belajar (materi, soal, cerita) tetap berbahasa Indonesia. */
import { useSyncExternalStore } from 'react';
import { KAMUS_EN } from './kamus-en';

export type KodeBahasa = 'id' | 'en';
const KUNCI = 'tempa-bahasa';

function baca(): KodeBahasa {
  try {
    const v = localStorage.getItem(KUNCI);
    if (v === 'id' || v === 'en') return v;
  } catch { /* penyimpanan tidak tersedia */ }
  return 'id';
}

let aktif: KodeBahasa = baca();
const pendengar = new Set<() => void>();
if (typeof document !== 'undefined') document.documentElement.lang = aktif;

export function bahasaAktif(): KodeBahasa {
  return aktif;
}

export function aturBahasa(b: KodeBahasa) {
  if (b === aktif) return;
  aktif = b;
  try { localStorage.setItem(KUNCI, b); } catch { /* abaikan */ }
  document.documentElement.lang = b;
  pendengar.forEach((f) => f());
}

/** Terjemahkan teks antarmuka. Teks yang belum ada di kamus tetap tampil dalam bahasa Indonesia. */
export function tx(teks: string): string {
  return aktif === 'en' ? KAMUS_EN[teks] ?? teks : teks;
}

/** Pilih langsung di tempat: `pilih('Halo', 'Hello')` (untuk teks dengan angka/variabel). */
export function pilih(id: string, en: string): string {
  return aktif === 'en' ? en : id;
}

function langganan(f: () => void) {
  pendengar.add(f);
  return () => pendengar.delete(f);
}

/** Komponen yang memanggil hook ini ikut digambar ulang saat bahasa diganti. */
export function useBahasa(): KodeBahasa {
  return useSyncExternalStore(langganan, bahasaAktif, () => 'id' as KodeBahasa);
}
