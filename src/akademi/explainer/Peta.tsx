/** Kanvas peta aktivasi + gambar dengan kotak, dipakai overview dan tampilan detail explainer. */
import { useEffect, useRef } from 'react';
import { N, type Kotak } from './mesin';

export type Skema = 'beda' | 'mentah' | 'urut' | 'merah' | 'hijau' | 'biru';

export function warnaSkema(v: number, skema: Skema): [number, number, number] {
  if (skema === 'beda' || skema === 'mentah') {
    const t = Math.max(-1, Math.min(1, v));
    return t >= 0 ? [255 - t * 6, 255 - t * 140, 255 - t * 233] : [255 + t * 196, 255 + t * 125, 255 + t * 9];
  }
  const t = Math.max(0, Math.min(1, v));
  if (skema === 'merah') return [255, 255 - t * 215, 255 - t * 215];
  if (skema === 'hijau') return [255 - t * 215, 255 - t * 95, 255 - t * 200];
  if (skema === 'biru') return [255 - t * 200, 255 - t * 160, 255 - t * 20];
  return [255 - t * 20, 255 - t * 160, 255 - t * 230];
}

export function normalisasi(data: Float32Array, skema: Skema) {
  if (skema === 'mentah') {
    let m = 1e-9; for (const v of data) m = Math.max(m, Math.abs(v));
    return (v: number) => v / m;
  }
  if (skema === 'beda') {
    let r = 0; for (const v of data) r += v; r /= data.length;
    let m = 1e-9; for (const v of data) m = Math.max(m, Math.abs(v - r));
    return (v: number) => (v - r) / m;
  }
  let lo = Infinity, hi = -Infinity; for (const v of data) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  return (v: number) => (v - lo) / (hi - lo || 1);
}

export function Peta({ data, sisi, tinggi, skema, className, sorot }: { data: Float32Array; sisi: number; tinggi?: number; skema: Skema; className?: string; sorot?: Float32Array }) {
  const h = tinggi ?? sisi;
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c) return;
    const img = c.createImageData(sisi, h);
    const f = normalisasi(data, skema);
    for (let i = 0; i < sisi * h; i++) {
      const [r, g, b] = warnaSkema(f(data[i]), skema);
      const s = sorot ? sorot[i] : 1;
      img.data[i * 4] = r * s + 214 * (1 - s); img.data[i * 4 + 1] = g * s + 211 * (1 - s); img.data[i * 4 + 2] = b * s + 209 * (1 - s); img.data[i * 4 + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  }, [data, sisi, h, skema, sorot]);
  return <canvas ref={ref} width={sisi} height={h} className={className} style={{ imageRendering: 'pixelated' }} />;
}

export function GambarKotak({ url, kotak, className, warna = '#f97316', tebal = 2, children }: { url: string; kotak: { k: Kotak; skor?: number; warna?: string }[]; className?: string; warna?: string; tebal?: number; children?: React.ReactNode }) {
  return (
    <svg viewBox={`0 0 ${N} ${N}`} className={className}>
      <image href={url} width={N} height={N} />
      {kotak.map(({ k, skor, warna: w }, i) => (
        <rect key={i} x={k.cx - k.w / 2} y={k.cy - k.h / 2} width={k.w} height={k.h} fill="none" stroke={w ?? warna} strokeWidth={tebal} opacity={skor === undefined ? 1 : 0.35 + 0.65 * skor} />
      ))}
      {children}
    </svg>
  );
}
