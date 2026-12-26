/** Memasang adegan bengkel: di Web Worker bila browsernya bisa, selain itu di halaman seperti biasa. */
import { opsiAdegan, type Pesan } from './opsi';

export type Panggung = { jalan: (hidup: boolean) => void; pukul: () => void; buang: () => void };

export function pasang(kanvas: HTMLCanvasElement, kecil: boolean, siap: (v: boolean) => void): Panggung {
  const dpr = Math.min(devicePixelRatio || 1, 1.5), ukuran: [number, number] = [kanvas.clientWidth, kanvas.clientHeight];
  let kirim: (p: Pesan) => void = () => {}, tutup = () => {}, hidup = false;
  let bisa = false;
  try { bisa = 'transferControlToOffscreen' in kanvas && !!new OffscreenCanvas(1, 1).getContext('webgl2'); } catch { /* browser lama */ }
  if (bisa) {
    const w = new Worker(new URL('./pekerja.ts', import.meta.url), { type: 'module' });
    w.onmessage = (e) => siap(e.data as boolean);
    w.onerror = () => siap(false);
    const k = kanvas.transferControlToOffscreen();
    w.postMessage({ t: 'mulai', kanvas: k, kecil, dpr, ukuran } satisfies Pesan, [k]);
    kirim = (p) => w.postMessage(p); tutup = () => w.terminate();
  } else {
    let batal = false;
    tutup = () => { batal = true; };
    import('./bengkel').then(({ pasangBengkel }) => {
      if (batal) return;
      const b = pasangBengkel(kanvas, { ...opsiAdegan(kecil), dpr, ukuran, siap: () => siap(true), lambat: () => siap(false) });
      kirim = (p) => { if (p.t === 'jalan') b.jalan(p.v); else if (p.t === 'ubah') b.ubah(p.l, p.h); else if (p.t === 'tunjuk') b.tunjuk(p.x, p.y); else if (p.t === 'pukul') b.pukul(); };
      tutup = b.buang; b.jalan(hidup);
    }).catch(() => siap(false));
  }
  const amati = new ResizeObserver(() => { const l = kanvas.clientWidth, h = kanvas.clientHeight; if (l && h && (l !== ukuran[0] || h !== ukuran[1])) { ukuran[0] = l; ukuran[1] = h; kirim({ t: 'ubah', l, h }); } });
  amati.observe(kanvas);
  const gerak = (e: PointerEvent) => { if (e.pointerType !== 'touch') kirim({ t: 'tunjuk', x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 }); };
  addEventListener('pointermove', gerak, { passive: true });
  return {
    jalan: (v) => { hidup = v; kirim({ t: 'jalan', v }); },
    pukul: () => kirim({ t: 'pukul' }),
    buang: () => { amati.disconnect(); removeEventListener('pointermove', gerak); tutup(); },
  };
}
