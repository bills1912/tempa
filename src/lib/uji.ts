/** Skor terbaik Uji Bab Akademi (disimpan lokal per peramban; progres selesai tetap tersinkron di server). */
export type SkorUji = { skor: number; total: number; t: number };
const kunci = (id: string) => `tempa:uji:${id}`;

export function bacaSkorUji(id: string): SkorUji | null {
  try { const v = JSON.parse(localStorage.getItem(kunci(id)) ?? 'null'); return v && typeof v.skor === 'number' ? v : null; } catch { return null; }
}

/** Simpan bila lebih baik dari skor sebelumnya; kembalikan skor terbaik. */
export function simpanSkorUji(id: string, skor: number, total: number): SkorUji {
  const lama = bacaSkorUji(id);
  const baru = { skor, total, t: Date.now() };
  const terbaik = !lama || skor / total >= lama.skor / lama.total ? baru : lama;
  try { localStorage.setItem(kunci(id), JSON.stringify(terbaik)); } catch { /* penyimpanan penuh/diblokir */ }
  return terbaik;
}

/** Jenis langkah yang dihitung sebagai soal. */
export const JENIS_SOAL = new Set(['kuis', 'rakit', 'celah', 'latihan', 'jelajah']);
