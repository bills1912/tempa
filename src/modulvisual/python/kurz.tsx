/** Perangkat gaya "kurz" v2: ilustrasi vektor datar ala video sains (diadaptasi dari skill `kurzgesagt` di
 * artemnovitckii/claude-animation-skills, MIT, dan contoh visual yang dilampirkan pengguna; tidak berafiliasi dengan
 * Kurzgesagt dan TIDAK memakai karakter atau artwork mereka). Lihat docs/gaya-kurz.md.
 * Ciri: latar gradien pekat (indigo → biru/toska), lapisan partikel & bokeh dengan parallax, grain halus,
 * benda bercahaya dari kanan dengan terminator lembut + rim light + kilau mengilap, bloom, garis neon,
 * awan bergerigi di latar depan, label pil ber-ekor, mata besar yang lucu, kamera selalu bergerak pelan. */
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { motion, useSpring } from 'motion/react';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';

export const POP = "'Poppins', ui-sans-serif, system-ui, sans-serif";
export const KODE = 'ui-monospace,SFMono-Regular,Menlo,monospace';
/** Kurva gerak halus (ease in-out kuat) untuk perpindahan besar. */
export const HALUS_K = [0.65, 0, 0.35, 1] as const;

/** Palet benda: [dasar, gelap, terang]. */
export const PALET = {
  str: ['#2ee6a6', '#139e7c', '#c8ffe9'], int: ['#ffcc33', '#e8901f', '#fff4c2'], float: ['#ff8b52', '#d4512e', '#ffd6b8'],
  bool: ['#a77bff', '#6a3fe0', '#e6d9ff'], list: ['#3d9bff', '#2160d8', '#cfe6ff'], None: ['#9a96c2', '#6b6794', '#dcdaf2'],
  bumi: ['#38a8ff', '#2172e0', '#47e29b'], merah: ['#ff3f8e', '#c4166a', '#ffc6de'], toska: ['#22e0d5', '#0f9a9a', '#c9fffb'],
  ungu: ['#b65cff', '#7a2fd6', '#f0d6ff'],
} as const;
export type Palet = readonly [string, string, string];
export const warnaPil = { biru: '#2f7dff', ungu: '#8b5cff', hijau: '#1fcf8f', merah: '#ff3f8e', magenta: '#e0338a', kuning: '#ffcc33', oranye: '#ff8b52', abu: '#6e6a9e', toska: '#16bfb8' };

export type Tema = 'ungu' | 'toska' | 'malam';
const TEMA: Record<Tema, { atas: string; tengah: string; bawah: string; cahaya: string; bokeh: string[]; partikel: string[] }> = {
  ungu: { atas: '#14073f', tengah: '#2c1290', bawah: '#2a63d6', cahaya: '#6c4bff', bokeh: ['#7a3cff', '#3d7bff', '#c13cff'], partikel: ['#ff3f8e', '#8f7bff', '#4fb2ff'] },
  toska: { atas: '#0d1747', tengah: '#124a86', bawah: '#29d3b8', cahaya: '#4ef0d0', bokeh: ['#1fd1c4', '#3d7bff', '#7a3cff'], partikel: ['#7ff5e0', '#ff3f8e', '#4fb2ff'] },
  malam: { atas: '#05030f', tengah: '#130a3c', bawah: '#2b0f5c', cahaya: '#7a3cff', bokeh: ['#7a3cff', '#2f7dff', '#e0338a'], partikel: ['#b8a6ff', '#ffffff', '#ff3f8e'] },
};

/** PRNG kecil deterministik. */
export function acak(benih: number) {
  let s = benih;
  return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ------------------------------------------------------------------ kamera & parallax */
type Kam = { x: number; y: number; z: number };
function useKameraTransform(kam: Kam, faktor: number, denyut?: number | string) {
  const pegas = { stiffness: 38, damping: 17, mass: 1.1 };
  const z = 1 + (kam.z - 1) * faktor;
  const fx = 400 + (kam.x - 400) * faktor, fy = 225 + (kam.y - 225) * faktor;
  const sx = useSpring(400 - fx * z, pegas), sy = useSpring(225 - fy * z, pegas), sz = useSpring(z, pegas);
  const sd = useSpring(1, { stiffness: 220, damping: 11 });
  const ref = useRef<SVGGElement>(null);
  useEffect(() => { sx.set(400 - fx * z); sy.set(225 - fy * z); sz.set(z); }, [fx, fy, z, sx, sy, sz]);
  useEffect(() => { if (denyut === undefined || faktor < 1) return; sd.jump(1.045); sd.set(1); }, [denyut, sd, faktor]);
  useEffect(() => {
    const tulis = () => ref.current?.setAttribute('transform', `translate(400 225) scale(${sd.get()}) translate(-400 -225) translate(${sx.get()} ${sy.get()}) scale(${sz.get()})`);
    tulis();
    const lepas = [sx, sy, sz, sd].map((m) => m.on('change', tulis));
    return () => lepas.forEach((f) => f());
  }, [sx, sy, sz, sd]);
  return ref;
}

/** Kamera utama: pegas lembut ke fokus (x, y, z), drift pelan, denyut saat payoff. */
export function Kamera({ fx = 400, fy = 225, z = 1, denyut, children, faktor = 1 }: { fx?: number; fy?: number; z?: number; denyut?: number | string; children: ReactNode; faktor?: number }) {
  const ref = useKameraTransform({ x: fx, y: fy, z }, faktor, denyut);
  return (
    <g ref={ref}>
      <motion.g animate={{ x: [0, 5, 0, -5, 0], y: [0, -4, 0, 4, 0] }} transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}>
        {children}
      </motion.g>
    </g>
  );
}

/* ------------------------------------------------------------------ latar */
function Grain({ id, opacity = 0.09 }: { id: string; opacity?: number }) {
  return (
    <>
      <filter id={`grain${id}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.4 -0.55" />
      </filter>
      <rect width={800} height={450} filter={`url(#grain${id})`} opacity={opacity} style={{ mixBlendMode: 'overlay' }} pointerEvents="none" />
    </>
  );
}

/** Latar lengkap: gradien pekat + cahaya lembut dari bawah, gumpalan bokeh jauh, partikel melayang di kedalaman
 * tengah (parallax terhadap kamera), kilau 4 sudut, grain. */
export function LatarKurz({ benih = 11, tema = 'ungu', kam = { x: 400, y: 225, z: 1 }, planetJauh = false }: { benih?: number; tema?: Tema; kam?: Kam; planetJauh?: boolean }) {
  const id = useId().replace(/:/g, '');
  const t = TEMA[tema];
  const jauh = useKameraTransform(kam, 0.18);
  const tengah = useKameraTransform(kam, 0.45);
  const { blob, partikel, kilau } = useMemo(() => {
    const r = acak(benih);
    return {
      blob: Array.from({ length: 6 }, (_, k) => ({ x: r() * 800, y: r() * 450, rx: 140 + r() * 160, ry: 60 + r() * 90, rot: r() * 180, c: t.bokeh[k % t.bokeh.length]!, o: 0.18 + r() * 0.16, d: 18 + r() * 14 })),
      partikel: Array.from({ length: 40 }, () => ({ x: r() * 900 - 50, y: r() * 520 - 35, r: r() < 0.75 ? 1.6 + r() * 2.6 : 4 + r() * 4, c: t.partikel[Math.floor(r() * t.partikel.length)]!, o: 0.35 + r() * 0.55, d: 9 + r() * 12, dy: 10 + r() * 22, ring: r() < 0.12 })),
      kilau: Array.from({ length: 6 }, () => ({ x: r() * 800, y: r() * 450, s: 3 + r() * 4, t: r() * 3 })),
    };
  }, [benih, t]);
  return (
    <g>
      <defs>
        <linearGradient id={`bg${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.atas} /><stop offset=".55" stopColor={t.tengah} /><stop offset="1" stopColor={t.bawah} />
        </linearGradient>
        <radialGradient id={`ca${id}`} cx=".5" cy="1" r=".75"><stop offset="0" stopColor={t.cahaya} stopOpacity=".55" /><stop offset="1" stopColor={t.cahaya} stopOpacity="0" /></radialGradient>
        <style>{`@keyframes kz-kedip{0%,100%{opacity:var(--o)}50%{opacity:.08}}.kz-b{animation:kz-kedip var(--d) ease-in-out infinite;animation-delay:var(--t)}`}</style>
      </defs>
      <rect x={-300} y={-300} width={1400} height={1050} fill={`url(#bg${id})`} />
      <rect x={-300} y={0} width={1400} height={700} fill={`url(#ca${id})`} />
      <g ref={jauh}>
        {blob.map((b, k) => (
          <g key={k} transform={`rotate(${b.rot} ${b.x} ${b.y})`}>
            <motion.ellipse cx={b.x} cy={b.y} rx={b.rx} ry={b.ry} fill={b.c} opacity={b.o}
              animate={{ cx: [b.x, b.x + 30, b.x], cy: [b.y, b.y - 18, b.y] }} transition={{ duration: b.d, repeat: Infinity, ease: 'easeInOut' }} style={{ filter: 'blur(30px)' }} />
          </g>
        ))}
        {planetJauh && <motion.g animate={{ y: [0, 8, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} opacity={0.6}><Benda x={720} y={70} r={62} palet={PALET.toska} jenis="pita" cincin /></motion.g>}
        {kilau.map((k, j) => <path key={j} className="kz-b" d={`M${k.x},${k.y - k.s} Q${k.x},${k.y} ${k.x + k.s},${k.y} Q${k.x},${k.y} ${k.x},${k.y + k.s} Q${k.x},${k.y} ${k.x - k.s},${k.y} Q${k.x},${k.y} ${k.x},${k.y - k.s}Z`} fill="#d9ccff" style={{ ['--o' as string]: 0.8, ['--d' as string]: '2.4s', ['--t' as string]: `${k.t}s`, opacity: 0.8 }} />)}
      </g>
      <g ref={tengah}>
        {partikel.map((p, k) => (
          <motion.g key={k} animate={{ y: [0, -p.dy, 0], x: [0, p.dy * 0.4, 0] }} transition={{ duration: p.d, repeat: Infinity, ease: 'easeInOut', delay: -k * 0.7 }}>
            {p.ring ? <circle cx={p.x} cy={p.y} r={p.r + 2} fill="none" stroke={p.c} strokeWidth={2} opacity={p.o * 0.7} /> : <circle cx={p.x} cy={p.y} r={p.r} fill={p.c} opacity={p.o} />}
          </motion.g>
        ))}
      </g>
      <Grain id={id} opacity={0.07} />
    </g>
  );
}

/** Lapisan paling depan: bokeh besar buram yang bergerak lebih cepat dari kamera (kedalaman ruang). */
export function DepanKurz({ benih = 5, kam = { x: 400, y: 225, z: 1 }, warna = ['#ff3f8e', '#7a3cff', '#22e0d5'] }: { benih?: number; kam?: Kam; warna?: string[] }) {
  const ref = useKameraTransform(kam, 1.5);
  const b = useMemo(() => { const r = acak(benih); return Array.from({ length: 5 }, (_, k) => ({ x: k % 2 ? 770 + r() * 70 : -30 + r() * 60, y: 40 + r() * 380, r: 16 + r() * 26, c: warna[k % warna.length]!, d: 10 + r() * 8 })); }, [benih, warna]);
  return (
    <g ref={ref} pointerEvents="none">
      {b.map((p, k) => (
        <motion.circle key={k} cx={p.x} cy={p.y} r={p.r} fill={p.c} opacity={0.55} style={{ filter: 'blur(9px)' }}
          animate={{ cy: [p.y, p.y - 24, p.y] }} transition={{ duration: p.d, repeat: Infinity, ease: 'easeInOut' }} />
      ))}
    </g>
  );
}

/** Awan bergerigi berlapis (siluet gelap dengan tepi bercahaya), untuk latar depan bawah. */
export function Awan({ y = 400, warna = '#0d0a3a', tepi = '#e0338a', benih = 3, lebar = 900, x = -50 }: { y?: number; warna?: string; tepi?: string; benih?: number; lebar?: number; x?: number }) {
  const lingkaran = useMemo(() => { const r = acak(benih); const out: { cx: number; cy: number; r: number }[] = []; for (let cx = x; cx < x + lebar; cx += 36 + r() * 30) out.push({ cx, cy: y + r() * 22, r: 34 + r() * 30 }); return out; }, [benih, y, x, lebar]);
  return (
    <motion.g animate={{ x: [0, -10, 0] }} transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }} pointerEvents="none">
      {lingkaran.map((c, k) => <circle key={`t${k}`} cx={c.cx + 4} cy={c.cy - 5} r={c.r} fill={tepi} opacity={0.75} />)}
      {lingkaran.map((c, k) => <circle key={k} cx={c.cx} cy={c.cy} r={c.r} fill={warna} />)}
      <rect x={x} y={y + 10} width={lebar} height={200} fill={warna} />
    </motion.g>
  );
}

/* ------------------------------------------------------------------ benda */
/** Benda bulat bercahaya dari kanan-atas: gradien radial, terminator lembut ke sisi malam (kiri) dengan grain,
 * rim light di tepi terang, kilau mengilap, halo radial (tanpa blur filter agar ringan). */
export function Benda({ x, y, r, palet, jenis = 'bercak', cincin, halo = true, children, redup, malam = 0.8, kilap = true }: {
  x: number; y: number; r: number; palet: Palet; jenis?: 'bercak' | 'pita' | 'benua' | 'polos' | 'gelembung'; cincin?: boolean; halo?: boolean; children?: ReactNode; redup?: boolean; malam?: number; kilap?: boolean;
}) {
  const id = useId().replace(/:/g, '');
  const pola = useMemo(() => {
    const rr = acak(Math.round(r * 17 + x * 3 + y));
    return Array.from({ length: 7 }, () => ({ dx: (rr() - 0.35) * 1.3, dy: (rr() - 0.5) * 1.5, a: 0.12 + rr() * 0.22, b: 0.08 + rr() * 0.12, k: rr() }));
  }, [r, x, y]);
  const cincinD = (depan: boolean) => `M${-r * 2},0 A${r * 2},${r * 0.44} 0 0 ${depan ? 0 : 1} ${r * 2},0`;
  return (
    <g transform={`translate(${x} ${y})`} opacity={redup ? 0.35 : 1}>
      <defs>
        <clipPath id={`k${id}`}><circle r={r} /></clipPath>
        <radialGradient id={`d${id}`} cx=".66" cy=".32" r=".85"><stop offset="0" stopColor={palet[2]} /><stop offset=".38" stopColor={palet[0]} /><stop offset="1" stopColor={palet[1]} /></radialGradient>
        <linearGradient id={`m${id}`} x1="0" y1=".3" x2="1" y2=".7"><stop offset="0" stopColor="#0a0530" stopOpacity={malam} /><stop offset=".42" stopColor="#0a0530" stopOpacity={malam * 0.55} /><stop offset=".62" stopColor="#0a0530" stopOpacity="0" /></linearGradient>
        <radialGradient id={`h${id}`}><stop offset=".55" stopColor={palet[0]} stopOpacity=".55" /><stop offset="1" stopColor={palet[0]} stopOpacity="0" /></radialGradient>
        <filter id={`g${id}`} x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" /><feColorMatrix values="0 0 0 0 0.05  0 0 0 0 0.02  0 0 0 0 0.2  0 0 0 2.2 -1" /></filter>
        <mask id={`mm${id}`}><rect x={-r} y={-r} width={2 * r} height={2 * r} fill={`url(#m${id})`} /></mask>
      </defs>
      {halo && <circle r={r * 1.75} fill={`url(#h${id})`} />}
      {cincin && <path d={cincinD(false)} fill="none" stroke={palet[1]} strokeWidth={r * 0.2} opacity={0.8} transform="rotate(-16)" />}
      {cincin && <path d={cincinD(false)} fill="none" stroke={palet[2]} strokeWidth={r * 0.06} opacity={0.9} transform="rotate(-16) translate(0 -3)" />}
      <g clipPath={`url(#k${id})`}>
        <circle r={r} fill={`url(#d${id})`} />
        {jenis === 'pita' && pola.map((p, k) => (
          <path key={k} d={`M ${-r * 1.1} ${(k - 3) * r * 0.28} Q 0 ${(k - 3) * r * 0.28 + r * 0.18} ${r * 1.1} ${(k - 3) * r * 0.28 - r * 0.05}`} stroke={k % 2 ? palet[1] : palet[2]} strokeWidth={r * (0.06 + p.k * 0.1)} strokeLinecap="round" strokeDasharray={p.k > 0.6 ? `${r * 0.5} ${r * 0.2}` : undefined} fill="none" opacity={0.8} />
        ))}
        {jenis === 'bercak' && pola.slice(0, 5).map((p, k) => (
          <g key={k}>
            <ellipse cx={p.dx * r} cy={p.dy * r} rx={p.a * r} ry={p.b * r * 1.2} fill={palet[1]} opacity={0.75} />
            <ellipse cx={p.dx * r + r * 0.03} cy={p.dy * r - r * 0.03} rx={p.a * r * 0.7} ry={p.b * r * 0.8} fill={palet[2]} opacity={0.25} />
          </g>
        ))}
        {jenis === 'benua' && [[-0.25, -0.15, 0.48, 0.3], [0.38, 0.32, 0.36, 0.24], [0.08, -0.6, 0.32, 0.16], [-0.5, 0.45, 0.25, 0.14]].map(([dx, dy, a, b], k) => (
          <ellipse key={k} cx={dx! * r} cy={dy! * r} rx={a! * r} ry={b! * r} fill={palet[2]} opacity={0.85} transform={`rotate(${k * 22} ${dx! * r} ${dy! * r})`} />
        ))}
        {jenis === 'gelembung' && pola.slice(0, 5).map((p, k) => (
          <g key={k}>
            <circle cx={p.dx * r * 0.8} cy={p.dy * r * 0.7} r={r * (0.28 + p.k * 0.12)} fill={palet[0]} stroke={palet[1]} strokeWidth={r * 0.04} />
            <circle cx={p.dx * r * 0.8 + r * 0.08} cy={p.dy * r * 0.7 - r * 0.1} r={r * 0.07} fill="#fff" opacity={0.6} />
          </g>
        ))}
        <rect x={-r} y={-r} width={2 * r} height={2 * r} fill={`url(#m${id})`} />
        <rect x={-r} y={-r} width={2 * r} height={2 * r} filter={`url(#g${id})`} mask={`url(#mm${id})`} opacity={0.55} />
      </g>
      <path d={`M ${r * Math.cos(-1.25)} ${r * Math.sin(-1.25)} A ${r} ${r} 0 0 1 ${r * Math.cos(0.75)} ${r * Math.sin(0.75)}`} stroke={palet[2]} strokeWidth={Math.max(1.5, r * 0.06)} fill="none" strokeLinecap="round" opacity={0.9} />
      {kilap && <>
        <ellipse cx={r * 0.32} cy={-r * 0.42} rx={r * 0.24} ry={r * 0.14} fill="#fff" opacity={0.42} transform={`rotate(-28 ${r * 0.32} ${-r * 0.42})`} />
        <circle cx={r * 0.55} cy={-r * 0.2} r={r * 0.06} fill="#fff" opacity={0.7} />
      </>}
      {cincin && <path d={cincinD(true)} fill="none" stroke={palet[1]} strokeWidth={r * 0.2} opacity={0.95} transform="rotate(-16)" />}
      {cincin && <path d={cincinD(true)} fill="none" stroke={palet[2]} strokeWidth={r * 0.06} transform="rotate(-16) translate(0 -3)" />}
      {children}
    </g>
  );
}

/** Mata besar yang lucu (putih, pupil gelap, dua kilau), berkedip sesekali; pupil melirik ke `lirik`. */
export function Mata({ x, y, r = 10, lirik = 0.3, kedip = true, benih = 1 }: { x: number; y: number; r?: number; lirik?: number; kedip?: boolean; benih?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={-r * 0.08} cy={r * 0.14} r={r * 1.04} fill="#b9a7ff" />
      <motion.g animate={kedip ? { scaleY: [1, 1, 0.08, 1] } : {}} transition={{ duration: 4 + (benih % 3), repeat: Infinity, times: [0, 0.94, 0.97, 1] }} style={{ originY: 0.5, originX: 0.5 }}>
        <circle r={r} fill="#fff" />
        <circle cx={r * 0.3 * lirik} cy={r * 0.08} r={r * 0.62} fill="#1d0f5c" />
        <ellipse cx={r * 0.3 * lirik} cy={r * 0.4} rx={r * 0.34} ry={r * 0.16} fill="#7a6bd6" opacity={0.7} />
        <circle cx={r * 0.3 * lirik + r * 0.24} cy={-r * 0.2} r={r * 0.2} fill="#fff" />
      </motion.g>
    </g>
  );
}

/** Ledakan cahaya: inti terang, sinar berputar, bloom (seperti percikan neuron). */
export function Cahaya({ x, y, r = 22, warna = '#ffe14d', hidup = true }: { x: number; y: number; r?: number; warna?: string; hidup?: boolean }) {
  const id = useId().replace(/:/g, '');
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <defs><radialGradient id={`c${id}`}><stop offset="0" stopColor="#fff" /><stop offset=".25" stopColor="#fffbe0" /><stop offset=".45" stopColor={warna} stopOpacity=".9" /><stop offset="1" stopColor={warna} stopOpacity="0" /></radialGradient></defs>
      <motion.g animate={hidup ? { rotate: 360 } : {}} transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}>
        {Array.from({ length: 10 }, (_, k) => <path key={k} d={`M ${-r * 0.12} 0 L 0 ${-r * (1.5 + (k % 3) * 0.5)} L ${r * 0.12} 0 Z`} fill={warna} opacity={hidup ? 0.55 : 0.15} transform={`rotate(${k * 36})`} />)}
      </motion.g>
      <motion.circle r={r * 1.5} fill={`url(#c${id})`} animate={hidup ? { scale: [1, 1.12, 1] } : { scale: 0.6 }} transition={{ duration: 1.6, repeat: Infinity }} />
      <circle r={r * 0.42} fill="#fff" opacity={hidup ? 1 : 0.4} />
    </g>
  );
}

/* ------------------------------------------------------------------ teks */
/** Pil label: Poppins 600 putih di pil warna cerah, boleh ber-ekor (callout) ke bawah/atas. Muncul pop overshoot. */
export function Pil({ x, y, teks, warna = warnaPil.magenta, arah = 'kiri', besar, tinta = '#fff', ikon, mono, tunda = 0, ekor }: {
  x: number; y: number; teks: string; warna?: string; arah?: 'kiri' | 'kanan' | 'tengah'; besar?: boolean; tinta?: string; ikon?: string; mono?: boolean; tunda?: number; ekor?: 'bawah' | 'atas';
}) {
  const uk = besar ? 17 : 12.5;
  const lebar = teks.length * uk * (mono ? 0.62 : 0.58) + (besar ? 34 : 22) + (ikon ? uk + 10 : 0);
  const tinggi = besar ? 38 : 26;
  const x0 = arah === 'kiri' ? 0 : arah === 'kanan' ? -lebar : -lebar / 2;
  const ex = x0 + lebar / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g initial={{ scale: 0, rotate: besar ? -8 : 0 }} animate={{ scale: 1, rotate: besar ? -2.5 : 0 }} transition={{ type: 'spring', stiffness: 380, damping: 15, delay: tunda }} style={{ originX: 0.5, originY: ekor === 'bawah' ? 1 : ekor === 'atas' ? 0 : 0.5 }}>
        <rect x={x0 + 2} y={-tinggi / 2 + 3} width={lebar} height={tinggi} rx={besar ? 12 : 8} fill="#0a0530" opacity={0.35} />
        {ekor === 'bawah' && <path d={`M ${ex - 8} ${tinggi / 2 - 1} L ${ex} ${tinggi / 2 + 9} L ${ex + 8} ${tinggi / 2 - 1} Z`} fill={warna} />}
        {ekor === 'atas' && <path d={`M ${ex - 8} ${-tinggi / 2 + 1} L ${ex} ${-tinggi / 2 - 9} L ${ex + 8} ${-tinggi / 2 + 1} Z`} fill={warna} />}
        <rect x={x0} y={-tinggi / 2} width={lebar} height={tinggi} rx={besar ? 12 : 8} fill={warna} />
        <rect x={x0 + 4} y={-tinggi / 2 + 3} width={lebar - 8} height={tinggi * 0.32} rx={6} fill="#fff" opacity={0.14} />
        {ikon && <g transform={`translate(${x0 + 12 + uk / 2} 0)`}><circle r={uk * 0.72} fill="#ffcc33" /><text textAnchor="middle" y={uk * 0.36} fontSize={uk * 0.95} fontWeight={700} fill="#2a1250" fontFamily={POP}>{ikon}</text></g>}
        <text x={x0 + lebar / 2 + (ikon ? (uk + 10) / 2 : 0)} y={uk * 0.36} textAnchor="middle" fontSize={uk} fontWeight={600} fill={tinta} fontFamily={mono ? KODE : POP}>{teks}</text>
      </motion.g>
    </g>
  );
}

/** Garis neon tebal membulat dengan glow (untuk rasi, sirkuit, berkas). */
export function Neon({ d, warna = '#4f8bff', lebar = 6, tunda = 0, putus }: { d: string; warna?: string; lebar?: number; tunda?: number; putus?: boolean }) {
  return (
    <g pointerEvents="none">
      <motion.path initial={{ pathLength: 0, d }} animate={{ pathLength: 1, d }} transition={{ duration: 0.9, delay: tunda, ease: HALUS_K }} stroke={warna} strokeWidth={lebar * 2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.22} />
      <motion.path initial={{ pathLength: 0, d }} animate={{ pathLength: 1, d }} transition={{ duration: 0.9, delay: tunda, ease: HALUS_K }} stroke={warna} strokeWidth={lebar} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={putus ? `${lebar * 0.2} ${lebar * 2}` : undefined} />
    </g>
  );
}

/** Garis penunjuk melengkung dari label ke benda, dengan glow. */
export function Penunjuk({ dari, ke, warna = '#8b5cff' }: { dari: { x: number; y: number }; ke: { x: number; y: number }; warna?: string }) {
  const d = `M ${dari.x} ${dari.y} C ${dari.x} ${(dari.y + ke.y) / 2}, ${ke.x} ${(dari.y + ke.y) / 2}, ${ke.x} ${ke.y}`;
  return (
    <g pointerEvents="none">
      <motion.path initial={{ pathLength: 0, d }} animate={{ pathLength: 1, d }} stroke={warna} strokeWidth={8} opacity={0.2} fill="none" strokeLinecap="round" transition={{ duration: 0.8, ease: HALUS_K }} />
      <motion.path initial={{ pathLength: 0, d }} animate={{ pathLength: 1, d }} stroke={warna} strokeWidth={3} fill="none" strokeLinecap="round" transition={{ duration: 0.8, ease: HALUS_K }} />
      <motion.circle r={4.5} fill={warna} initial={false} animate={{ cx: ke.x, cy: ke.y }} transition={{ duration: 0.8, ease: HALUS_K }} />
    </g>
  );
}

/** Keterangan putih rendah di bingkai, di atas pita gelap lembut. */
export function Keterangan({ teks }: { teks?: string }) {
  if (!teks) return null;
  return (
    <g pointerEvents="none">
      <defs><linearGradient id="kz-ket" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#070420" stopOpacity="0" /><stop offset="1" stopColor="#070420" stopOpacity=".78" /></linearGradient></defs>
      <rect x={0} y={378} width={800} height={72} fill="url(#kz-ket)" />
      <motion.text key={teks} x={400} y={428} textAnchor="middle" fontSize={18} fontWeight={600} fill="#fff" fontFamily={POP} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, ease: HALUS_K }}
        style={{ paintOrder: 'stroke', stroke: 'rgba(10,5,40,.6)', strokeWidth: 6 }}>{teks}</motion.text>
    </g>
  );
}

/** Ledakan partikel kecil (dipakai saat benda mendarat/menyatu). */
export function Semburat({ x, y, warna = '#ffe14d', n = 12, r = 46 }: { x: number; y: number; warna?: string; n?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <motion.circle r={r * 0.5} fill={warna} initial={{ opacity: 0.55, scale: 0.2 }} animate={{ opacity: 0, scale: 1.6 }} transition={{ duration: 0.7, ease: 'easeOut' }} />
      {Array.from({ length: n }, (_, k) => {
        const a = (k / n) * Math.PI * 2 + (k % 2) * 0.2;
        const jarak = r * (0.8 + (k % 3) * 0.25);
        return k % 3 === 0
          ? <motion.path key={k} d="M0 -5 L1.4 -1.4 L5 0 L1.4 1.4 L0 5 L-1.4 1.4 L-5 0 L-1.4 -1.4 Z" fill="#fff" initial={{ x: 0, y: 0, opacity: 1, scale: 1 }} animate={{ x: Math.cos(a) * jarak, y: Math.sin(a) * jarak, opacity: 0, scale: 0.3, rotate: 90 }} transition={{ duration: 0.9, ease: 'easeOut' }} />
          : <motion.circle key={k} fill={warna} initial={{ cx: 0, cy: 0, r: 3.5, opacity: 1 }} animate={{ cx: Math.cos(a) * jarak, cy: Math.sin(a) * jarak, r: 0.6, opacity: 0 }} transition={{ duration: 0.8, ease: 'easeOut' }} />;
      })}
      <motion.circle fill="none" stroke={warna} strokeWidth={3} initial={{ r: 4, opacity: 0.9 }} animate={{ r: r, opacity: 0 }} transition={{ duration: 0.65, ease: 'easeOut' }} />
    </g>
  );
}

/* ------------------------------------------------------------------ layar output */
/** Potongan satu baris output: teks argumen, pemisah (sep), atau akhiran (end). */
export type Potong = { t: string; j?: 'arg' | 'sep' | 'end' };
export type BarisLayar = string | Potong[];

function BarisKetik({ teks, y, baru: baruAwal }: { teks: string; y: number; baru: boolean }) {
  const [baru] = useState(baruAwal);
  const [n, setN] = useState(baru ? 0 : teks.length);
  useEffect(() => {
    if (!baru) return;
    let k = 0;
    const t = setInterval(() => { k += 1; setN(k); if (k >= teks.length) clearInterval(t); }, Math.max(18, Math.min(45, 700 / Math.max(teks.length, 1))));
    return () => clearInterval(t);
  }, [teks, baru]);
  return <text x={14} y={y} fontSize={12.5} fontWeight={700} fill="#b8ffe6" fontFamily={KODE} style={{ whiteSpace: 'pre' }}>{teks.slice(0, n)}</text>;
}

/** Layar monitor melayang berpendar; baris yang dipecah tampil sebagai keping (argumen, sep kuning, end biru). */
export function Layar({ x, y, w = 210, h = 150, baris, judul = 'python main.py' }: { x: number; y: number; w?: number; h?: number; baris: BarisLayar[]; judul?: string }) {
  const id = useId().replace(/:/g, '');
  const maks = Math.floor((h - 42) / 21);
  const tampil = baris.slice(-maks);
  const geser = baris.length - tampil.length;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <radialGradient id={`lg${id}`}><stop offset=".5" stopColor="#2f7dff" stopOpacity=".45" /><stop offset="1" stopColor="#2f7dff" stopOpacity="0" /></radialGradient>
        <linearGradient id={`lb${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b0838" /><stop offset="1" stopColor="#05031a" /></linearGradient>
      </defs>
      <motion.g animate={{ y: [0, -4, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
        <ellipse cx={w / 2} cy={h / 2} rx={w * 0.85} ry={h * 0.85} fill={`url(#lg${id})`} />
        <rect x={w / 2 - 14} y={h} width={28} height={20} fill="#3b2a8f" />
        <rect x={w / 2 - 44} y={h + 16} width={88} height={10} rx={5} fill="#5040b8" />
        <rect x={4} y={6} width={w} height={h} rx={16} fill="#06031c" opacity={0.5} />
        <rect width={w} height={h} rx={16} fill="#2a1f86" />
        <rect x={w * 0.55} y={3} width={w * 0.4} height={6} rx={3} fill="#fff" opacity={0.18} />
        <rect x={6} y={6} width={w - 12} height={h - 12} rx={11} fill={`url(#lb${id})`} />
        <rect x={6} y={6} width={w - 12} height={22} rx={11} fill="#1c1660" />
        {['#ff5f87', '#ffcc33', '#2ee6a6'].map((c, k) => <circle key={c} cx={20 + k * 12} cy={17} r={3.6} fill={c} />)}
        <text x={60} y={21} fontSize={9.5} fontWeight={600} fill="#9d8bff" fontFamily={KODE}>{judul}</text>
        {tampil.map((b, k) => {
          const yy = 48 + k * 21;
          if (typeof b === 'string') return <BarisKetik key={`${k + geser}-${b}`} teks={b} y={yy} baru={k + geser === baris.length - 1} />;
          let xx = 14;
          return (
            <g key={`${k + geser}-p`}>
              {b.map((p, j) => {
                const w2 = p.j === 'sep' || p.j === 'end' ? Math.max(16, p.t.length * 7.6 + 8) : p.t.length * 7.6 + 6;
                const el = (
                  <motion.g key={j} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9 + j * 0.16, type: 'spring', stiffness: 260, damping: 16 }}>
                    <rect x={xx} y={yy - 13} width={w2} height={17} rx={5} fill={p.j === 'sep' ? '#ffcc33' : p.j === 'end' ? '#2f7dff' : '#2ee6a6'} opacity={p.j ? 0.95 : 0.2} />
                    <text x={xx + w2 / 2} y={yy} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.j ? '#14102a' : '#b8ffe6'} fontFamily={KODE} style={{ whiteSpace: 'pre' }}>{p.t}</text>
                  </motion.g>
                );
                xx += w2 + 2;
                return el;
              })}
            </g>
          );
        })}
        <motion.rect x={14} y={48 + tampil.length * 21 - 12} width={7} height={14} fill="#2ee6a6" animate={{ opacity: [1, 1, 0, 0] }} transition={{ duration: 0.9, repeat: Infinity, times: [0, 0.5, 0.51, 1] }} />
      </motion.g>
    </g>
  );
}

/** Masuk dengan overshoot (satu per satu lewat `tunda`). */
export function Masuk({ children, dari = 'atas', tunda = 0, kunci }: { children: ReactNode; dari?: 'atas' | 'kiri' | 'kanan' | 'bawah' | 'skala'; tunda?: number; kunci?: string }) {
  const awal = dari === 'atas' ? { y: -60, opacity: 0 } : dari === 'bawah' ? { y: 60, opacity: 0 } : dari === 'kiri' ? { x: -120, opacity: 0, rotate: -20 } : dari === 'kanan' ? { x: 120, opacity: 0, rotate: 20 } : { scale: 0, opacity: 0 };
  return (
    <motion.g key={kunci} initial={awal} animate={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 150, damping: 14, delay: tunda }}>
      {children}
    </motion.g>
  );
}
