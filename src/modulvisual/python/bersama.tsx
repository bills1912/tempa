/** Potongan grafis bersama visual Python (gaya ilustrasi datar ala video sains: bentuk bulat, bayangan sabit,
 * kilau tepi, warna cerah). Semua koordinat memakai viewBox 800×450. */
import { useMemo, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { TerminalMini } from '../rust/bersama';

export const MONO = 'ui-monospace,SFMono-Regular,Menlo,monospace';
export const SANS = 'ui-sans-serif,system-ui,sans-serif';

/** Warna per type Python (dipakai konsisten di semua visual). */
export const WARNA: Record<string, string> = {
  int: '#fbbf24', float: '#fb923c', str: '#34d399', bool: '#a78bfa', list: '#60a5fa', tuple: '#38bdf8',
  dict: '#f472b6', set: '#2dd4bf', None: '#94a3b8', fungsi: '#c084fc', objek: '#f87171', array: '#22d3ee', df: '#a3e635',
};
export const warnaTipe = (t: string) => WARNA[t] ?? '#cbd5e1';

export function TerminalPy({ baris, className, tinggiMaks = 104 }: { baris: string[]; className?: string; tinggiMaks?: number }) {
  return <TerminalMini baris={baris} className={className} perintah="$ python main.py" tinggiMaks={tinggiMaks} />;
}

/** Teks SVG dengan gaya default panggung. */
export function T({ x, y, children, ukuran = 13, warna = '#e8ebf5', tebal = 700, mono, tengah, kanan, className, opacity }: {
  x: number; y: number; children: ReactNode; ukuran?: number; warna?: string; tebal?: number; mono?: boolean; tengah?: boolean; kanan?: boolean; className?: string; opacity?: number;
}) {
  return <text x={x} y={y} fontSize={ukuran} fill={warna} fontWeight={tebal} fontFamily={mono ? MONO : SANS} textAnchor={tengah ? 'middle' : kanan ? 'end' : 'start'} className={className} opacity={opacity}>{children}</text>;
}

/** Bola datar: dasar + bayangan sabit + kilau. Dipakai sebagai "objek" Python. */
export function Bola({ r, warna, children, glow }: { r: number; warna: string; children?: ReactNode; glow?: boolean }) {
  return (
    <g>
      {glow && <motion.circle r={r + 10} fill={warna} opacity={0.18} animate={{ r: [r + 6, r + 14, r + 6] }} transition={{ duration: 2.4, repeat: Infinity }} />}
      <circle r={r} fill={warna} />
      <path d={`M ${r * 0.2} ${-r} A ${r} ${r} 0 0 1 ${r * 0.2} ${r} A ${r * 0.82} ${r} 0 0 0 ${r * 0.2} ${-r} Z`} fill="#000" opacity={0.18} transform={`translate(${r * 0.45} 0)`} />
      <ellipse cx={-r * 0.38} cy={-r * 0.42} rx={r * 0.28} ry={r * 0.16} fill="#fff" opacity={0.45} transform={`rotate(-30 ${-r * 0.38} ${-r * 0.42})`} />
      {children}
    </g>
  );
}

/** Objek Python: bola berwarna sesuai type, nilai di tengah, chip type di bawah. Posisi lewat `x`,`y` (dianimasikan). */
export function Objek({ x, y, nilai, tipe, r = 34, mati, sorot, kecil, id }: { x: number; y: number; nilai: string; tipe: string; r?: number; mati?: boolean; sorot?: boolean; kecil?: boolean; id?: string }) {
  const w = warnaTipe(tipe);
  const uk = Math.max(10, Math.min(kecil ? 13 : 18, (r * 2.4) / Math.max(nilai.length, 1)));
  return (
    <motion.g initial={{ x, y: y - 60, opacity: 0, scale: 0.3 }} animate={{ x, y, opacity: mati ? 0.25 : 1, scale: sorot ? 1.12 : 1 }} exit={{ opacity: 0, scale: 0.2 }}
      transition={{ type: 'spring', stiffness: 120, damping: 14 }}>
      <motion.g animate={{ y: [0, -3, 0] }} transition={{ duration: 3 + (r % 5) * 0.3, repeat: Infinity, ease: 'easeInOut' }}>
        <Bola r={r} warna={w} glow={sorot} />
        <text textAnchor="middle" y={uk * 0.36} fontSize={uk} fontWeight={900} fill="#15102a" fontFamily={MONO}>{nilai}</text>
        <g transform={`translate(0 ${r + 12})`}>
          <rect x={-22} y={-8} width={44} height={16} rx={8} fill="#0b0e1c" stroke={w} strokeWidth={1.5} />
          <text textAnchor="middle" y={4} fontSize={9.5} fontWeight={800} fill={w} fontFamily={MONO}>{tipe}</text>
        </g>
        {id && <text textAnchor="middle" y={-r - 6} fontSize={8.5} fill="#64748b" fontFamily={MONO}>{id}</text>}
      </motion.g>
    </motion.g>
  );
}

/** Label nama (Python: nama adalah label yang menempel ke objek, bukan kotak). Tali melengkung ke objek tujuan. */
export function Label({ x, y, nama, ke, warna = 'var(--a-300)', redup }: { x: number; y: number; nama: string; ke?: { x: number; y: number }; warna?: string; redup?: boolean }) {
  const lebar = Math.max(46, nama.length * 9 + 22);
  const d = ke ? `M ${x} ${y + 14} C ${x} ${(y + ke.y) / 2 + 20}, ${ke.x} ${(y + ke.y) / 2 - 20}, ${ke.x} ${ke.y - 40}` : '';
  return (
    <g opacity={redup ? 0.35 : 1}>
      {ke && <motion.path d={d} stroke={warna} strokeWidth={2.4} strokeDasharray="5 5" fill="none" initial={{ pathLength: 0 }} animate={{ d, pathLength: 1 }} transition={{ duration: 0.9, ease: 'easeInOut' }} />}
      {ke && <motion.circle r={4} fill={warna} initial={false} animate={{ cx: ke.x, cy: ke.y - 40 }} />}
      <motion.g initial={{ x, y: y - 30, opacity: 0 }} animate={{ x, y, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 16 }}>
        <motion.g animate={{ rotate: [-3, 3, -3] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}>
          <rect x={-lebar / 2} y={-14} width={lebar} height={28} rx={9} fill="#f6efe2" />
          <circle cx={-lebar / 2 + 10} cy={0} r={3.5} fill="#0b0e1c" />
          <text x={6} y={5} textAnchor="middle" fontSize={13} fontWeight={900} fill="#1f1530" fontFamily={MONO}>{nama}</text>
        </motion.g>
      </motion.g>
    </g>
  );
}

/** Roda gigi berputar (hiasan mesin). */
export function Gir({ x, y, r = 18, gigi = 9, warna = '#475569', laju = 6, balik }: { x: number; y: number; r?: number; gigi?: number; warna?: string; laju?: number; balik?: boolean }) {
  const d = useMemo(() => {
    const p: string[] = [];
    for (let k = 0; k < gigi * 2; k++) {
      const a = (k / (gigi * 2)) * Math.PI * 2, rr = k % 2 ? r : r + 5;
      p.push(`${k ? 'L' : 'M'} ${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`);
    }
    return p.join(' ') + ' Z';
  }, [r, gigi]);
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g animate={{ rotate: balik ? -360 : 360 }} transition={{ duration: laju, repeat: Infinity, ease: 'linear' }}>
        <path d={d} fill={warna} />
        <circle r={r * 0.42} fill="#0b0e1c" />
      </motion.g>
    </g>
  );
}

/** Kartu/panel datar di SVG. */
export function Kartu({ x, y, w, h, judul, warna = '#7d97ff', children, sorot }: { x: number; y: number; w: number; h: number; judul?: string; warna?: string; children?: ReactNode; sorot?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.rect width={w} height={h} rx={16} fill="#121735" stroke={warna} initial={false} animate={{ strokeWidth: sorot ? 3 : 1.5, strokeOpacity: sorot ? 1 : 0.5 }} />
      {judul && <>
        <rect width={w} height={26} rx={16} fill={warna} opacity={0.18} />
        <text x={14} y={17} fontSize={11} fontWeight={900} fill={warna} fontFamily={SANS} letterSpacing={1.2}>{judul}</text>
      </>}
      {children}
    </g>
  );
}

/** Panah yang tergambar (pathLength). */
export function Panah({ d, warna = '#94a3b8', lebar = 2.5, tunda = 0, putus }: { d: string; warna?: string; lebar?: number; tunda?: number; putus?: boolean }) {
  return (
    <motion.path d={d} stroke={warna} strokeWidth={lebar} fill="none" strokeLinecap="round" strokeDasharray={putus ? '6 6' : undefined} markerEnd="url(#ujung-panah)"
      initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.8, delay: tunda, ease: 'easeInOut' }} />
  );
}

/** Definisi penanda ujung panah (taruh sekali di dalam <svg>). */
export function DefPanah() {
  return <defs><marker id="ujung-panah" viewBox="0 0 10 10" refX={7} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="context-stroke" /></marker></defs>;
}

/** Kilau bintang kecil yang muncul lalu hilang. */
export function Kilau({ x, y, warna = '#fde68a', n = 6, kunci }: { x: number; y: number; warna?: string; n?: number; kunci?: string | number }) {
  return (
    <g key={kunci} transform={`translate(${x} ${y})`}>
      {Array.from({ length: n }, (_, k) => {
        const a = (k / n) * Math.PI * 2;
        return <motion.circle key={k} r={3} fill={warna} initial={{ cx: 0, cy: 0, opacity: 1 }} animate={{ cx: Math.cos(a) * 40, cy: Math.sin(a) * 40, opacity: 0, r: 1 }} transition={{ duration: 0.9, ease: 'easeOut' }} />;
      })}
    </g>
  );
}

/** Sel tabel kecil (dipakai visual pandas/numpy). */
export function Sel({ x, y, w = 56, h = 28, teks, warna = '#1b2146', tinta = '#e8ebf5', garis = '#ffffff22', tebal, mati }: { x: number; y: number; w?: number; h?: number; teks: string; warna?: string; tinta?: string; garis?: string; tebal?: boolean; mati?: boolean }) {
  return (
    <motion.g initial={{ x, y, opacity: 0, scale: 0.6 }} animate={{ x, y, opacity: mati ? 0.25 : 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }} transition={{ type: 'spring', stiffness: 140, damping: 18 }}>
      <motion.rect width={w} height={h} rx={6} initial={false} animate={{ fill: warna }} stroke={garis} />
      <text x={w / 2} y={h / 2 + 4.5} textAnchor="middle" fontSize={12} fontWeight={tebal ? 900 : 700} fill={tinta} fontFamily={MONO}>{teks}</text>
    </motion.g>
  );
}
