/**
 * Tampilan: mode (terang / gelap / ikuti sistem) + palet aksen.
 * Disimpan per perangkat di localStorage. public/tema-awal.js menerapkan nilai yang sama
 * sebelum React dimuat agar tidak ada kedipan warna saat halaman dibuka.
 */
import { useSyncExternalStore } from 'react';

export type ModeTampilan = 'terang' | 'gelap' | 'sistem';
export type NamaTema = 'kobalt' | 'bara' | 'zamrud' | 'anggrek' | 'delima' | 'grafit';

export const DAFTAR_TEMA: { id: NamaTema; nama: string; kesan: string; warna: [string, string, string] }[] = [
  { id: 'kobalt', nama: 'Kobalt', kesan: 'Fokus & tenang', warna: ['#93b4fd', '#3b6cf6', '#1e35af'] },
  { id: 'bara', nama: 'Bara', kesan: 'Hangat bengkel tempa', warna: ['#ffa671', '#f75a17', '#932913'] },
  { id: 'zamrud', nama: 'Zamrud', kesan: 'Segar & seimbang', warna: ['#7fe0b8', '#20ae7c', '#125a45'] },
  { id: 'anggrek', nama: 'Anggrek', kesan: 'Kreatif & berani', warna: ['#cbb2ff', '#9655f8', '#5e20aa'] },
  { id: 'delima', nama: 'Delima', kesan: 'Energik & tegas', warna: ['#ffa0b1', '#f43b62', '#9f103d'] },
  { id: 'grafit', nama: 'Grafit', kesan: 'Minimal & elegan', warna: ['#b0b8c9', '#667491', '#3a4153'] },
];

const KUNCI = 'tempa:tampilan';
type Simpan = { mode: ModeTampilan; tema: NamaTema };
const AWAL: Simpan = { mode: 'sistem', tema: 'kobalt' };

function baca(): Simpan {
  try {
    const v = JSON.parse(localStorage.getItem(KUNCI) || 'null');
    const mode = ['terang', 'gelap', 'sistem'].includes(v?.mode) ? v.mode : AWAL.mode;
    const tema = DAFTAR_TEMA.some((t) => t.id === v?.tema) ? v.tema : AWAL.tema;
    return { mode, tema };
  } catch { return AWAL; }
}

const mq = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
let keadaan = baca();
let gelapSistem = mq?.matches ?? false;
const pendengar = new Set<() => void>();
let potret = { ...keadaan, gelap: keadaan.mode === 'gelap' || (keadaan.mode === 'sistem' && gelapSistem) };

function terapkan() {
  const gelap = keadaan.mode === 'gelap' || (keadaan.mode === 'sistem' && gelapSistem);
  potret = { ...keadaan, gelap };
  const el = document.documentElement;
  el.dataset.tema = keadaan.tema;
  el.dataset.mode = gelap ? 'gelap' : 'terang';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', getComputedStyle(el).getPropertyValue('--kanvas').trim() || '#f4f6fb');
  pendengar.forEach((f) => f());
  window.dispatchEvent(new Event('tempa:tema'));
}

mq?.addEventListener('change', (e) => { gelapSistem = e.matches; if (keadaan.mode === 'sistem') terapkan(); });
window.addEventListener('storage', (e) => { if (e.key === KUNCI) { keadaan = baca(); terapkan(); } });

export function aturTampilan(ubah: Partial<Simpan>) {
  keadaan = { ...keadaan, ...ubah };
  try { localStorage.setItem(KUNCI, JSON.stringify(keadaan)); } catch { /* mode privat */ }
  // Transisi warna halus hanya saat pengguna mengganti tema (bukan saat memuat).
  const el = document.documentElement;
  el.classList.add('ganti-tema');
  terapkan();
  window.setTimeout(() => el.classList.remove('ganti-tema'), 450);
}

export function useTampilan() {
  return useSyncExternalStore((f) => { pendengar.add(f); return () => pendengar.delete(f); }, () => potret);
}

/** Warna tema terkini untuk menggambar di <canvas>. */
export function warnaKanvas() {
  const s = getComputedStyle(document.documentElement);
  const v = (n: string, cad: string) => s.getPropertyValue(n).trim() || cad;
  return {
    aksen: v('--a-500', '#3b6cf6'), aksenTua: v('--a-700', '#1d3fd8'), aksenMuda: v('--a-300', '#93b4fd'),
    tinta: v('--n-900', '#171a20'), redup: v('--n-500', '#6b7383'), garis: v('--n-200', '#e3e6ec'), latar: v('--n-50', '#f8f9fb'),
    permukaan: v('--permukaan', '#ffffff'), gelap: document.documentElement.dataset.mode === 'gelap',
  };
}
