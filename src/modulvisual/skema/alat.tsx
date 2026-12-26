/** Bahan gambar skema: bidang 400 × 300, semua elemen berpindah dan berubah warna dengan transisi CSS antar-langkah. */
import type { CSSProperties, ReactNode } from 'react';
import { motion } from 'motion/react';

/** Warna mengikuti mode terang atau gelap; nilainya di `.skema` pada index.css. */
export const W = { tinta: 'var(--sk-tinta)', redup: 'var(--sk-redup)', garis: 'var(--sk-garis)', biru: 'var(--sk-biru)', biruMuda: 'var(--sk-biru-muda)', kuning: '#ffcf4d', toska: 'var(--sk-toska)', toskaMuda: 'var(--sk-toska-muda)', merah: 'var(--sk-merah)', merahMuda: 'var(--sk-merah-muda)', putih: 'var(--sk-kartu)', abu: 'var(--sk-abu)', panel: 'var(--sk-panel)' };
const BIRU = '#2c5cf0', PUTIH = '#fff', GELAP = '#1a2045';
const MONO = "'Google Sans Code Variable', ui-monospace, monospace";
const GERAK = 'transform .7s cubic-bezier(.3,.75,.2,1), opacity .45s ease, fill .4s ease, stroke .4s ease';
export const lebar = (t: string, s = 13) => [...t].length * s * 0.6;
const gaya = (x: number, y: number, on: boolean, tunda = 0): CSSProperties => ({ transform: `translate(${x}px, ${y}px)`, opacity: on ? 1 : 0, transition: GERAK, transitionDelay: on ? `${tunda}s` : '0s' });

export function T({ x, y, children, s = 13, b = 500, c = W.tinta, a = 'start', on = true, d = 0, sans }: { x: number; y: number; children: ReactNode; s?: number; b?: number; c?: string; a?: 'start' | 'middle' | 'end'; on?: boolean; d?: number; sans?: boolean }) {
  return <text style={{ ...gaya(x, y, on, d), fontFamily: sans ? 'inherit' : MONO, fontSize: s, fontWeight: b, fill: c, whiteSpace: 'pre' }} textAnchor={a} xmlSpace="preserve">{children}</text>;
}
export const Judul = (p: { x: number; y: number; children: ReactNode; on?: boolean; a?: 'start' | 'middle' | 'end' }) => <T s={11.5} b={700} c={W.redup} sans {...p} />;

export type Rupa = 'putih' | 'biru' | 'kuning' | 'gelap' | 'toska' | 'merah' | 'redup' | 'muda';
const RUPA: Record<Rupa, [string, string, string]> = {
  putih: [W.putih, W.tinta, W.tinta], biru: [BIRU, W.biru, PUTIH], kuning: [W.kuning, 'var(--sk-tepi-kuning)', GELAP], gelap: [W.panel, W.garis, PUTIH],
  toska: [W.toskaMuda, W.toska, W.toska], merah: [W.merahMuda, W.merah, W.merah], redup: [W.abu, W.garis, W.redup], muda: [W.biruMuda, W.biru, W.tinta],
};
/** Kotak berisi teks; `x` adalah tepi kiri. */
export function Kotak({ x, y, isi, w, h = 26, rupa = 'putih', on = true, d = 0, s = 13, coret }: { x: number; y: number; isi: string; w?: number; h?: number; rupa?: Rupa; on?: boolean; d?: number; s?: number; coret?: boolean }) {
  const l = w ?? lebar(isi, s) + 16, [latar, tepi, huruf] = RUPA[rupa];
  return (
    <g style={gaya(x, y, on, d)}>
      <rect width={l} height={h} rx={5} style={{ fill: latar, stroke: tepi, strokeWidth: 1.5, transition: GERAK }} />
      <text x={l / 2} y={h / 2 + s * 0.35} textAnchor="middle" xmlSpace="preserve" style={{ fontFamily: MONO, fontSize: s, fontWeight: 600, fill: huruf, transition: GERAK, whiteSpace: 'pre' }}>{isi}</text>
      {coret && <line x1={5} x2={l - 5} y1={h / 2} y2={h / 2} stroke={W.merah} strokeWidth={2} />}
    </g>
  );
}

export function Panah({ d, on = true, c = W.tinta, t = 0, polos }: { d: string; on?: boolean; c?: string; t?: number; polos?: boolean }) {
  const u = 'p' + c.replace(/\W/g, '');
  return (
    <g style={{ opacity: on ? 1 : 0, transition: 'opacity .3s ease', transitionDelay: on ? `${t}s` : '0s' }}>
      <defs><marker id={u} viewBox="0 0 8 8" refX={7} refY={4} markerWidth={7} markerHeight={7} orient="auto-start-reverse"><path d="M0 0.5 7.5 4 0 7.5z" fill={c} /></marker></defs>
      <path d={d} fill="none" stroke={c} strokeWidth={1.8} pathLength={1} strokeDasharray={1} markerEnd={polos ? undefined : `url(#${u})`} style={{ strokeDashoffset: on ? 0 : 1, transition: 'stroke-dashoffset .7s ease', transitionDelay: on ? `${t}s` : '0s' }} />
    </g>
  );
}

const POLA = /(#[^\n]*)|([rbf]?"(?:[^"\\]|\\.)*"?|[rbf]?'(?:[^'\\]|\\.)*'?)|\b(print|int|float|str|type|round)\b|\b(\d[\d_]*(?:\.\d+)?)\b/g;
function warna(b: string): ReactNode[] {
  const out: ReactNode[] = []; let z = 0;
  for (const m of b.matchAll(POLA)) {
    if (m.index > z) out.push(b.slice(z, m.index));
    out.push(<tspan key={m.index} fill={m[1] ? '#98a2c9' : m[2] ? '#a9e3a0' : m[3] ? '#8fc4ff' : '#ffd27a'}>{m[0]}</tspan>); z = m.index + m[0].length;
  }
  out.push(b.slice(z)); return out;
}
export const TB = 21;
/** Panel kode gelap; `aktif` = nomor baris yang sedang dijalankan. */
export function Kode({ y = 10, x = 12, w = 376, baris, aktif, galat, tampil = baris.length }: { y?: number; x?: number; w?: number; baris: string[]; aktif?: number; galat?: number; tampil?: number }) {
  return (
    <g style={{ transform: `translate(${x}px, ${y}px)` }}>
      <rect width={w} height={baris.length * TB + 14} rx={8} fill={W.panel} stroke="var(--sk-tepi-panel)" />
      <rect x={5} width={w - 10} height={TB} rx={4} style={{ fill: galat && galat === aktif ? '#c02f1d' : '#3a55c4', transform: `translateY(${7 + ((aktif ?? 1) - 1) * TB}px)`, opacity: aktif ? 1 : 0, transition: GERAK }} />
      {baris.map((b, i) => (
        <text key={i} y={7 + i * TB + 15} xmlSpace="preserve" style={{ fontFamily: MONO, fontSize: 13, fill: '#eef2ff', opacity: i < tampil ? 1 : 0, transition: GERAK, whiteSpace: 'pre' }}>
          <tspan x={13} fill={aktif === i + 1 ? '#fff' : '#98a2c9'}>{i + 1}</tspan><tspan x={34}>{warna(b)}</tspan>
        </text>
      ))}
    </g>
  );
}
/** Panel output; hanya `n` baris pertama yang tampil. */
export function Layar({ y, x = 12, w = 376, h, baris, n = baris.length, label = 'Output', c = W.tinta }: { y: number; x?: number; w?: number; h: number; baris: string[]; n?: number; label?: string; c?: string }) {
  return (
    <g style={{ transform: `translate(${x}px, ${y}px)` }}>
      <rect width={w} height={h} rx={8} fill={W.putih} stroke={W.tinta} strokeWidth={1.5} />
      <T x={12} y={16} s={11} b={700} c={W.redup} sans>{label}</T>
      {baris.map((b, i) => <T key={i} x={12} y={35 + i * 19} on={i < n} d={0.35} c={c}>{b}</T>)}
    </g>
  );
}
/** Titik yang berjalan dari satu tempat ke tempat lain; ganti `key` setiap langkah. */
export function Kirim({ dari, ke, c = W.biru }: { dari: [number, number]; ke: [number, number]; c?: string }) {
  return <motion.circle r={5} fill={c} stroke="#fff" strokeWidth={1.5} initial={{ cx: dari[0], cy: dari[1], opacity: 1 }} animate={{ cx: ke[0], cy: ke[1], opacity: [1, 1, 0] }} transition={{ duration: 0.65, ease: 'easeInOut', opacity: { duration: 0.75, times: [0, 0.85, 1] } }} />;
}
export function Simpul({ teks, on }: { teks: string; on: boolean }) {
  return (
    <g style={gaya(12, on ? 264 : 272, on)}>
      <rect width={376} height={28} rx={6} fill="var(--sk-simpul)" />
      <text x={188} y={18.5} textAnchor="middle" xmlSpace="preserve" style={{ fontFamily: MONO, fontSize: Math.min(13, 356 / (teks.length * 0.6)), fontWeight: 600, fill: '#fff', whiteSpace: 'pre' }}>{teks}</text>
    </g>
  );
}
