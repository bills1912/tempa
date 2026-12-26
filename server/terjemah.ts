/** Terjemahan English yang ditulis tangan untuk isi materi: server/terjemah/<modul>.json (teks Indonesia → English).
 *  Yang dikirim ke browser hanya terjemahan untuk isi yang memang sedang diminta. */
import fs from 'node:fs';
import { MODUL } from '../shared/modul/index.ts';
import { ATURAN } from '../shared/modul/pep8.ts';

const DIR = new URL('./terjemah/', import.meta.url);
const baca = (f: string) => JSON.parse(fs.readFileSync(new URL(f, DIR), 'utf8')) as Record<string, string>;
/** Judul, ringkasan, dan teks halaman umum: dikirim sekaligus karena tampil sebelum isinya dibuka. */
export const JUDUL_EN: Record<string, string> = { ...baca('umum.json'), ...baca('judul.json') };
const KAMUS = new Map<string, string>(Object.entries(JUDUL_EN));
for (const f of fs.readdirSync(DIR)) if (f !== 'judul.json' && f !== 'umum.json') for (const [k, v] of Object.entries(baca(f))) KAMUS.set(k, v);
// kutipan aslinya sudah berbahasa Inggris
for (const a of Object.values(ATURAN)) for (const x of [a.bagian, a.kutipan]) if (x) JUDUL_EN[x] = x;
for (const m of MODUL) for (const p of m.pelajaran) { const en = KAMUS.get(p.kasus); if (en) JUDUL_EN[p.kasus] = en; }

const TEKS = new Set(['judul', 'ringkas', 'tanya', 'opsi', 'alasan', 'standar', 'kasus', 'title', 'brief', 'hints', 'teks', 'item', 'catatan', 'kolom', 'baris', 'konsep']);
export function terjemah(s: string): string | undefined {
  const k = KAMUS.get(s);
  if (k !== undefined) return k;
  if (s.startsWith('Output yang diminta:\n')) return 'Required output:' + s.slice(20);
  if (s.startsWith('Keluaran: ')) return 'Output: ' + s.slice(10);
  return undefined;
}
const BAKU = new Set(['None', 'Escape sequence', 'Augmented assignment', 'str, int, float, bool, None.', 'int, float, str', 'return value', 'PEP 257.', '1 (default)', '"-" (default)', 'Local vs global', 'if, elif, else', 'match / case', 'for & range', 'break, continue & for-else', 'tuple, enumerate & zip']);
/** Teks yang tetap sama di kedua bahasa: kode, nama error, dan istilah baku. */
export const samaSaja = (s: string) => BAKU.has(s) || !/\s\S/.test(s.trim()) || !/[A-Za-z]{2}/.test(s.replace(/`[^`]*`/g, ''));

export function kumpulkan(x: unknown): { en: Record<string, string>; belum: string[] } {
  const en: Record<string, string> = {}, belum = new Set<string>();
  const jalan = (y: unknown, k: string) => {
    if (typeof y === 'string') {
      if (!TEKS.has(k)) return;
      const t = terjemah(y);
      if (t !== undefined) en[y] = t; else if (!samaSaja(y)) belum.add(y); else if (/[A-Za-z]{2}/.test(y)) en[y] = y;
    } else if (Array.isArray(y)) y.forEach((z) => jalan(z, k));
    else if (y && typeof y === 'object') for (const [n, z] of Object.entries(y)) jalan(z, n);
  };
  jalan(x, '');
  return { en, belum: [...belum] };
}
const siap = new WeakMap<object, { en: Record<string, string>; enLengkap: boolean }>();
export function denganEnglish<T extends object>(x: T) {
  let r = siap.get(x);
  if (!r) { const { en, belum } = kumpulkan(x); r = { en, enLengkap: belum.length === 0 }; siap.set(x, r); }
  return r;
}
