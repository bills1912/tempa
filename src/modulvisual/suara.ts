import { useSyncExternalStore } from 'react';
import MANIFES from './suara-manifes.json' with { type: 'json' };

/** f = berkas, d = lama (detik), m = bentuk mulut tokoh 12 kali per detik (0 sampai 9), bila ada. */
export type Rekaman = { f: string; d: number; m?: string };
export const rekaman = (bahasa: string, kunci: string): Rekaman | undefined => (MANIFES as unknown as Record<string, Rekaman>)[`${bahasa}/${kunci}`];

const KUNCI = 'tempa-suara-visual';
let nyala = (() => { try { return localStorage.getItem(KUNCI) !== 'mati'; } catch { return true; } })();
const pendengar = new Set<() => void>();
export function aturSuara(v: boolean) { nyala = v; try { localStorage.setItem(KUNCI, v ? 'nyala' : 'mati'); } catch { /* abaikan */ } pendengar.forEach((f) => f()); }
export const useSuaraNyala = () => useSyncExternalStore((f) => { pendengar.add(f); return () => pendengar.delete(f); }, () => nyala, () => true);

let el: HTMLAudioElement | null = null, kini: Rekaman | null = null, pemilik: object | null = null;
let kabar: ((e: 'selesai' | 'gagal') => void) | null = null;
/** Satu elemen audio untuk semua panggung, jadi suara tidak pernah bertumpuk (dan tetap diizinkan di iPhone). */
function elemen() {
  if (!el) { el = new Audio(); el.preload = 'auto'; el.addEventListener('ended', () => kabar?.('selesai')); el.addEventListener('error', () => { if (kini) kabar?.('gagal'); }); }
  return el;
}
export const pemutar = {
  putar(siapa: object, r: Rekaman, laju: number, lapor: (e: 'selesai' | 'gagal') => void) {
    const a = elemen(); kabar = null; a.pause(); kini = r; pemilik = siapa;
    a.src = `/suara/${r.f}`; a.playbackRate = laju; a.preservesPitch = true; kabar = lapor;
    a.play().catch((e: Error) => { if (e.name !== 'AbortError' && kini === r) lapor('gagal'); });
  },
  jeda(siapa: object) { if (pemilik === siapa) el?.pause(); },
  /** Lanjutkan bila memang terjeda di tengah; false bila tidak ada yang bisa dilanjutkan. */
  lanjut(siapa: object, r?: Rekaman) { if (pemilik !== siapa || (r && r !== kini) || !el || !kini || el.ended || el.currentTime === 0) return false; void el.play().catch(() => {}); return true; },
  terjeda: (siapa: object) => pemilik === siapa && !!el && el.paused && !el.ended && el.currentTime > 0,
  laju(siapa: object, v: number) { if (pemilik === siapa && el) el.playbackRate = v; },
  henti(siapa: object) { if (pemilik !== siapa) return; kabar = null; el?.pause(); kini = null; pemilik = null; },
  mulut(siapa: object) {
    if (pemilik !== siapa || !el || !kini || el.paused || el.ended) return 0;
    const v = Number(kini.m?.[Math.floor(el.currentTime * 12)] ?? 0);
    return v < 2 ? 0 : v < 4 ? 1 : v < 7 ? 2 : 3;
  },
  siapkan(r?: Rekaman) { if (r) void fetch(`/suara/${r.f}`).catch(() => {}); },
};
