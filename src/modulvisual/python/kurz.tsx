/** Perangkat gaya "kurz" v2: ilustrasi vektor datar ala video sains (diadaptasi dari skill `kurzgesagt` di
 * artemnovitckii/claude-animation-skills, MIT, dan contoh visual yang dilampirkan pengguna; tidak berafiliasi dengan
 * Kurzgesagt dan TIDAK memakai karakter atau artwork mereka). Lihat docs/gaya-kurz.md.
 * Ciri: latar gradien pekat (indigo → biru/toska), lapisan partikel & bokeh dengan parallax, grain halus,
 * benda bercahaya dari kanan dengan terminator lembut + rim light + kilau mengilap, bloom, garis neon,
 * awan bergerigi di latar depan, label pil ber-ekor, mata besar yang lucu, kamera selalu bergerak pelan. */
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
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
  ungu: { atas: '#05021a', tengah: '#130845', bawah: '#2a1480', cahaya: '#5b3cff', bokeh: ['#6a2cff', '#3d5bff', '#a12cd6'], partikel: ['#ff4f9e', '#a99bff', '#7fc8ff'] },
  toska: { atas: '#02040f', tengah: '#060f2e', bawah: '#0a1d48', cahaya: '#2fe0c4', bokeh: ['#1fd1c4', '#3d6bff', '#5a2cd6'], partikel: ['#9ff7e6', '#ff5fa8', '#8fd0ff'] },
  malam: { atas: '#04061a', tengah: '#0a0c33', bawah: '#151a5a', cahaya: '#5a2cd6', bokeh: ['#5a2cd6', '#2f5bff', '#c0257a'], partikel: ['#c8bcff', '#ffffff', '#ff5fa8'] },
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

/** Cabang neuron/sirkuit organik (untuk latar `malam`). */
function cabang(q: () => number, x: number, y: number, sudut: number, panjang: number, tingkat: number, out: string[]) {
  const x2 = x + Math.cos(sudut) * panjang, y2 = y + Math.sin(sudut) * panjang;
  const kx = (x + x2) / 2 + (q() - 0.5) * panjang * 0.4, ky = (y + y2) / 2 + (q() - 0.5) * panjang * 0.4;
  out.push(`M ${x} ${y} Q ${kx} ${ky} ${x2} ${y2}`);
  if (tingkat <= 0) return;
  const n = 2 + (q() < 0.3 ? 1 : 0);
  for (let k = 0; k < n; k++) cabang(q, x2, y2, sudut + (q() - 0.5) * 1.6, panjang * (0.55 + q() * 0.2), tingkat - 1, out);
}

/** Latar terkomposisi (bukan acak): langit gelap bersih + bintang halus, lalu SATU elemen besar sesuai tema:
 * `toska` = cakrawala planet raksasa di bawah dengan atmosfer bercahaya, `ungu` = raksasa gas bercincin jauh di
 * sudut kiri atas + pita nebula lembut, `malam` = jaringan neuron buram di kedalaman. Semua ber-parallax. */
export type Raksasa = { x: number; y: number; r: number } | false;
export function LatarKurz({ benih = 11, tema = 'ungu', kam = { x: 400, y: 225, z: 1 }, raksasa }: { benih?: number; tema?: Tema; kam?: Kam; planetJauh?: boolean; raksasa?: Raksasa }) {
  const gas = raksasa === undefined ? { x: 70, y: 46, r: 74 } : raksasa;
  const id = useId().replace(/:/g, '');
  const t = TEMA[tema];
  const sangatJauh = useKameraTransform(kam, 0.06);
  const jauh = useKameraTransform(kam, 0.16);
  const tengah = useKameraTransform(kam, 0.4);
  const { bintang, bokeh, kilau, saraf, simpul } = useMemo(() => {
    const r = acak(benih);
    const saraf: string[] = [];
    const simpul: { x: number; y: number; r: number }[] = [];
    if (tema === 'malam') {
      for (let k = 0; k < 7; k++) {
        const x = 60 + (k % 4) * 230 + r() * 80, y = 60 + Math.floor(k / 4) * 260 + r() * 90;
        simpul.push({ x, y, r: 5 + r() * 4 });
        const n = 5 + Math.floor(r() * 3);
        for (let j = 0; j < n; j++) cabang(r, x, y, (j / n) * Math.PI * 2 + r() * 0.5, 34 + r() * 26, 2, saraf);
      }
    }
    return {
      bintang: Array.from({ length: 220 }, () => ({ x: r() * 1100 - 150, y: r() * 750 - 150, r: r() < 0.9 ? 0.35 + r() * 0.7 : 1 + r() * 0.8, o: 0.25 + r() * 0.65 })),
      bokeh: Array.from({ length: 9 }, () => ({ x: r() * 900 - 50, y: r() * 500 - 25, r: 3 + r() * 7, c: t.partikel[Math.floor(r() * t.partikel.length)]!, o: 0.25 + r() * 0.3, kabur: 2 + r() * 4, d: 12 + r() * 10, dy: 10 + r() * 16 })),
      kilau: Array.from({ length: 7 }, () => ({ x: r() * 800, y: r() * 450, s: 3 + r() * 4, t: r() * 3 })),
      saraf, simpul,
    };
  }, [benih, t, tema]);
  return (
    <g>
      <defs>
        <linearGradient id={`bg${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.atas} /><stop offset=".65" stopColor={t.tengah} /><stop offset="1" stopColor={t.bawah} />
        </linearGradient>
        <radialGradient id={`atm${id}`} cx=".5" cy=".5" r=".5"><stop offset=".86" stopColor={t.cahaya} stopOpacity="0" /><stop offset=".93" stopColor={t.cahaya} stopOpacity=".55" /><stop offset=".96" stopColor="#e9fffa" stopOpacity=".9" /><stop offset="1" stopColor={t.cahaya} stopOpacity="0" /></radialGradient>
        <linearGradient id={`hz${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1aa7b0" /><stop offset=".08" stopColor="#0e5d86" /><stop offset=".3" stopColor="#0a2a55" /><stop offset="1" stopColor="#050c26" /></linearGradient>
        <linearGradient id={`neb${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={t.bokeh[0]} stopOpacity="0" /><stop offset=".5" stopColor={t.bokeh[0]} stopOpacity=".38" /><stop offset="1" stopColor={t.bokeh[2]} stopOpacity="0" /></linearGradient>
        <style>{`@keyframes kz-kedip{0%,100%{opacity:var(--o)}50%{opacity:.1}}.kz-b{animation:kz-kedip var(--d) ease-in-out infinite;animation-delay:var(--t)}`}</style>
      </defs>
      <rect x={-300} y={-300} width={1400} height={1050} fill={`url(#bg${id})`} />
      <g ref={sangatJauh}>
        {bintang.map((b, k) => <circle key={`s${k}`} cx={b.x} cy={b.y} r={b.r} fill="#e4ddff" opacity={b.o} />)}
        {tema === 'ungu' && (
          <g>
            <rect x={-200} y={-60} width={1200} height={260} fill={`url(#neb${id})`} transform="rotate(18 400 225)" style={{ filter: 'blur(40px)' }} />
            <path d="M -100 330 C 150 250, 420 300, 900 120" stroke="#07021c" strokeWidth={34} strokeLinecap="round" fill="none" opacity={0.45} style={{ filter: 'blur(14px)' }} />
            {gas && <g transform={`translate(${gas.x} ${gas.y})`} style={{ filter: 'blur(1px)' }} opacity={0.72}>
              <Benda x={0} y={0} r={gas.r} palet={['#7a4bff', '#3a1a9e', '#c9b4ff']} jenis="pita" cincin halo={false} kilap={false} />
            </g>}
          </g>
        )}
      </g>
      <g ref={jauh}>
        {tema === 'toska' && (
          <g>
            <ellipse cx={400} cy={1180} rx={1050} ry={830} fill={`url(#atm${id})`} style={{ filter: 'blur(6px)' }} />
            <ellipse cx={400} cy={1180} rx={1000} ry={790} fill={`url(#hz${id})`} />
            <g opacity={0.55}>
              {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M ${-120 + k * 190} ${405 + (k % 2) * 14} q 60 -16 130 -2 t 120 4`} stroke="#3fe0d0" strokeWidth={5 - (k % 3)} strokeLinecap="round" fill="none" opacity={0.5} />)}
            </g>
            <motion.g animate={{ y: [0, -6, 0] }} transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}>
              <Benda x={690} y={70} r={20} palet={['#9a8cff', '#4b3aa8', '#e6e0ff']} jenis="bercak" halo={false} />
            </motion.g>
          </g>
        )}
        {tema === 'malam' && (
          <g style={{ filter: 'blur(1.6px)' }} opacity={0.5}>
            <path d={saraf.join(' ')} stroke="#1f8c8a" strokeWidth={3} strokeLinecap="round" fill="none" />
            {simpul.map((n, k) => <circle key={k} cx={n.x} cy={n.y} r={n.r} fill="#2fd6c4" />)}
          </g>
        )}
        {tema !== 'toska' && <Galaksi x={tema === 'malam' ? 690 : 640} y={tema === 'malam' ? 380 : 400} />}
        {tema === 'toska' && <Asteroid benih={benih} />}
        <Meteor benih={benih} />
        <Wahana benih={benih} />
        {kilau.map((k, j) => <path key={j} className="kz-b" d={`M${k.x},${k.y - k.s} Q${k.x},${k.y} ${k.x + k.s},${k.y} Q${k.x},${k.y} ${k.x},${k.y + k.s} Q${k.x},${k.y} ${k.x - k.s},${k.y} Q${k.x},${k.y} ${k.x},${k.y - k.s}Z`} fill="#fff4c4" style={{ ['--o' as string]: 0.85, ['--d' as string]: '2.6s', ['--t' as string]: `${k.t}s`, opacity: 0.85 }} />)}
      </g>
      <g ref={tengah}>
        {bokeh.map((p, k) => (
          <motion.circle key={k} cx={p.x} cy={p.y} r={p.r} fill={p.c} opacity={p.o} style={{ filter: `blur(${p.kabur}px)` }}
            animate={{ cy: [p.y, p.y - p.dy, p.y] }} transition={{ duration: p.d, repeat: Infinity, ease: 'easeInOut', delay: -k * 1.3 }} />
        ))}
      </g>
      <Grain id={id} opacity={0.07} />
    </g>
  );
}

/** Galaksi spiral kecil yang jauh, berputar sangat pelan. */
function Galaksi({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-24) scale(1 0.42)`} opacity={0.7} style={{ filter: 'blur(0.8px)' }}>
      <circle r={30} fill="#7a5cff" opacity={0.18} style={{ filter: 'blur(8px)' }} />
      <motion.g animate={{ rotate: 360 }} transition={{ duration: 160, repeat: Infinity, ease: 'linear' }}>
        {[0, 180].map((a) => <path key={a} d="M 0 0 C 10 -12, 26 -8, 30 6 C 33 18, 22 28, 8 26" stroke="#c9b9ff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.55} transform={`rotate(${a})`} />)}
        {[90, 270].map((a) => <path key={a} d="M 0 0 C 8 -6, 18 -4, 20 4" stroke="#ff9ed2" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.45} transform={`rotate(${a})`} />)}
      </motion.g>
      <circle r={6} fill="#fff4d6" />
      <circle r={11} fill="#ffd9a8" opacity={0.35} />
    </g>
  );
}

/** Bintang jatuh: garis cahaya meruncing yang melintas sesekali. */
function Meteor({ benih }: { benih: number }) {
  const m = useMemo(() => { const q = acak(benih * 5 + 1); return Array.from({ length: 2 }, (_, k) => ({ x: 120 + q() * 520, y: 20 + q() * 120, jeda: 5 + q() * 6 + k * 4, d: 0.9 + q() * 0.4 })); }, [benih]);
  return (
    <g pointerEvents="none">
      <defs><linearGradient id={`met${benih}`} x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#fff" /><stop offset=".15" stopColor="#d9ccff" /><stop offset="1" stopColor="#d9ccff" stopOpacity="0" /></linearGradient></defs>
      {m.map((t, k) => (
        <motion.g key={k} initial={{ x: t.x, y: t.y, opacity: 0 }} animate={{ x: [t.x, t.x + 220], y: [t.y, t.y + 90], opacity: [0, 1, 1, 0] }}
          transition={{ duration: t.d, repeat: Infinity, repeatDelay: t.jeda, ease: 'easeIn', times: [0, 0.2, 0.7, 1] }}>
          <g transform="rotate(22)"><rect x={-90} y={-1.2} width={90} height={2.4} rx={1.2} fill={`url(#met${benih})`} /><circle r={2.2} fill="#fff" /></g>
        </motion.g>
      ))}
    </g>
  );
}

/** Sabuk asteroid di kejauhan: batu-batu kecil dua nada yang hanyut pelan. */
function Asteroid({ benih }: { benih: number }) {
  const b = useMemo(() => { const q = acak(benih * 11 + 3); return Array.from({ length: 16 }, (_, k) => { const t = k / 16; return { x: -40 + t * 880, y: 300 - t * 230 + (q() - 0.5) * 40, r: 2 + q() * 5, a: q() * 360, d: 20 + q() * 20 }; }); }, [benih]);
  return (
    <g opacity={0.8}>
      {b.map((a, k) => (
        <motion.g key={k} animate={{ x: [0, 18, 0], rotate: [a.a, a.a + 40, a.a] }} transition={{ duration: a.d, repeat: Infinity, ease: 'easeInOut' }}>
          <g transform={`translate(${a.x} ${a.y})`}>
            <path d={`M ${-a.r} 0 Q ${-a.r} ${-a.r} 0 ${-a.r * 0.9} Q ${a.r} ${-a.r * 0.8} ${a.r} 0 Q ${a.r * 0.8} ${a.r} 0 ${a.r * 0.85} Q ${-a.r * 0.9} ${a.r} ${-a.r} 0 Z`} fill="#3b3f8f" />
            <path d={`M 0 ${-a.r * 0.9} Q ${a.r} ${-a.r * 0.8} ${a.r} 0 Q ${a.r * 0.6} ${a.r * 0.5} 0 ${a.r * 0.3} Z`} fill="#7f86d6" opacity={0.8} />
          </g>
        </motion.g>
      ))}
    </g>
  );
}

/** Wahana kecil (orisinal) yang melintas sangat pelan di kejauhan dengan lampu berkedip. */
function Wahana({ benih }: { benih: number }) {
  const y = 60 + (benih % 5) * 18;
  return (
    <motion.g initial={{ x: -60 }} animate={{ x: [-60, 860] }} transition={{ duration: 70, repeat: Infinity, ease: 'linear', delay: -(benih % 7) * 9 }}>
      <g transform={`translate(0 ${y}) scale(0.9)`}>
        <rect x={-10} y={-3} width={20} height={6} rx={3} fill="#6b5fc8" />
        <rect x={-4} y={-8} width={8} height={16} rx={2} fill="#4a3fa0" />
        <rect x={-18} y={-2} width={7} height={4} fill="#3d6bff" opacity={0.8} /><rect x={11} y={-2} width={7} height={4} fill="#3d6bff" opacity={0.8} />
        <motion.circle cx={0} cy={-9} r={1.6} fill="#ff5f8e" animate={{ opacity: [1, 0.1, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />
      </g>
    </motion.g>
  );
}

/** Lapisan paling depan: bokeh besar buram yang bergerak lebih cepat dari kamera (kedalaman ruang). */
export function DepanKurz({ benih = 5, kam = { x: 400, y: 225, z: 1 }, warna = ['#ff3f8e', '#7a3cff', '#22e0d5'] }: { benih?: number; kam?: Kam; warna?: string[] }) {
  const id = useId().replace(/:/g, '');
  const ref = useKameraTransform(kam, 1.5);
  const bingkai = useKameraTransform(kam, 1.1);
  const b = useMemo(() => { const r = acak(benih); return Array.from({ length: 2 }, (_, k) => ({ x: k % 2 ? 780 + r() * 60 : -20 + r() * 50, y: 40 + r() * 380, r: 18 + r() * 28, c: warna[k % warna.length]!, d: 10 + r() * 8 })); }, [benih, warna]);
  return (
    <g pointerEvents="none">
      <g ref={ref}>
        {b.map((p, k) => (
          <motion.circle key={k} cx={p.x} cy={p.y} r={p.r} fill={p.c} opacity={0.5} style={{ filter: 'blur(12px)' }}
            animate={{ cy: [p.y, p.y - 24, p.y] }} transition={{ duration: p.d, repeat: Infinity, ease: 'easeInOut' }} />
        ))}
      </g>
      <g ref={bingkai}>
        <motion.path d="M -80 480 C -70 420, -10 395, 50 410 S 120 450, 140 500 Z" fill="#05021a" style={{ filter: 'blur(5px)' }} animate={{ y: [0, -6, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.path d="M 880 -30 C 820 -10, 790 30, 815 70 S 870 95, 890 110 Z" fill="#05021a" style={{ filter: 'blur(6px)' }} animate={{ y: [0, 6, 0] }} transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }} />
      </g>
      <defs><radialGradient id={`v${id}`} cx=".5" cy=".5" r=".72"><stop offset=".55" stopColor="#030110" stopOpacity="0" /><stop offset="1" stopColor="#030110" stopOpacity=".72" /></radialGradient></defs>
      <rect width={800} height={450} fill={`url(#v${id})`} />
      <Grain id={`d${id}`} opacity={0.05} />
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
export function Benda({ x, y, r, palet, jenis = 'bercak', cincin, halo = true, children, redup, malam = 0.92, kilap = true }: {
  x: number; y: number; r: number; palet: Palet; jenis?: 'bercak' | 'pita' | 'benua' | 'polos' | 'gelembung'; cincin?: boolean; halo?: boolean; children?: ReactNode; redup?: boolean; malam?: number; kilap?: boolean;
}) {
  const id = useId().replace(/:/g, '');
  const pola = useMemo(() => {
    const rr = acak(Math.round(r * 17 + x * 3 + y));
    return Array.from({ length: 7 }, () => ({ dx: (rr() - 0.35) * 1.3, dy: (rr() - 0.5) * 1.5, a: 0.12 + rr() * 0.22, b: 0.08 + rr() * 0.12, k: rr() }));
  }, [r, x, y]);
  const permukaan = useMemo(() => {
    const q = acak(Math.round(r * 29 + x * 7 + y * 3));
    const L = 1.1 * r;
    const out: ReactNode[] = [];
    if (jenis === 'pita') {
      const nada = [palet[1], palet[2], palet[0], '#ffffff', palet[1], palet[2]];
      for (let k = 0; k < 22; k++) {
        const yy = -r + (k + q() * 0.6) * (2 * r / 22);
        const x1 = -L + q() * L * 1.2, x2 = x1 + L * (0.25 + q() * 0.9);
        const w = r * (0.035 + q() * 0.1);
        const c = nada[k % nada.length]!;
        const lengkung = (yy / r) * r * 0.12;
        out.push(<path key={`p${k}`} d={`M ${x1} ${yy} Q ${(x1 + x2) / 2} ${yy + lengkung + r * 0.05} ${x2} ${yy}`} stroke={c} strokeWidth={w} strokeLinecap="round" fill="none" opacity={c === '#ffffff' ? 0.3 : 0.8} />);
        if (q() < 0.45) out.push(<path key={`d${k}`} d={`M ${x2 + r * 0.08} ${yy} L ${x2 + r * (0.14 + q() * 0.12)} ${yy}`} stroke={c} strokeWidth={w * 0.8} strokeLinecap="round" opacity={0.7} />);
      }
      const sx = -L * 0.2 + q() * L * 0.6, sy = r * (0.1 + q() * 0.3);
      out.push(<g key="badai" transform={`translate(${sx} ${sy})`}><ellipse rx={r * 0.26} ry={r * 0.13} fill={palet[1]} opacity={0.9} /><ellipse rx={r * 0.18} ry={r * 0.08} fill="none" stroke={palet[2]} strokeWidth={r * 0.035} strokeDasharray={`${r * 0.08} ${r * 0.05}`} /><ellipse rx={r * 0.07} ry={r * 0.035} fill={palet[2]} opacity={0.8} /></g>);
    } else if (jenis === 'bercak') {
      for (let k = 0; k < 9; k++) {
        const cx = -L + q() * 2 * L, cy = (q() - 0.5) * 1.7 * r, rr = r * (0.08 + q() * 0.17);
        out.push(<g key={`c${k}`} transform={`translate(${cx} ${cy})`}>
          <ellipse rx={rr} ry={rr * 0.82} fill={palet[1]} opacity={0.85} />
          <path d={`M ${-rr * 0.9} ${-rr * 0.1} A ${rr} ${rr * 0.82} 0 0 0 ${rr * 0.6} ${rr * 0.62} A ${rr * 0.8} ${rr * 0.6} 0 0 1 ${-rr * 0.9} ${-rr * 0.1} Z`} fill="#1a0b3a" opacity={0.35} />
          <path d={`M ${-rr * 0.2} ${-rr * 0.8} A ${rr} ${rr * 0.82} 0 0 1 ${rr * 0.95} ${rr * 0.1}`} stroke={palet[2]} strokeWidth={rr * 0.18} strokeLinecap="round" fill="none" opacity={0.7} />
        </g>);
      }
      for (let k = 0; k < 14; k++) out.push(<circle key={`t${k}`} cx={-L + q() * 2 * L} cy={(q() - 0.5) * 1.8 * r} r={r * (0.02 + q() * 0.03)} fill={palet[1]} opacity={0.7} />);
    } else if (jenis === 'benua') {
      for (let k = 0; k < 5; k++) {
        const cx = -L + q() * 2 * L, cy = (q() - 0.5) * 1.4 * r, a = r * (0.22 + q() * 0.3), b = r * (0.12 + q() * 0.18);
        out.push(<path key={`b${k}`} d={`M ${cx - a} ${cy} C ${cx - a} ${cy - b * 1.4}, ${cx + a * 0.3} ${cy - b * 1.2}, ${cx + a} ${cy - b * 0.2} S ${cx + a * 0.2} ${cy + b * 1.3}, ${cx - a} ${cy} Z`} fill={palet[2]} opacity={0.9} />);
        out.push(<path key={`bt${k}`} d={`M ${cx - a * 0.4} ${cy - b * 0.3} Q ${cx} ${cy - b * 0.7} ${cx + a * 0.5} ${cy - b * 0.3}`} stroke={palet[1]} strokeWidth={r * 0.04} strokeLinecap="round" fill="none" opacity={0.5} />);
      }
      for (let k = 0; k < 7; k++) {
        const cx = -L + q() * 2 * L, cy = (q() - 0.5) * 1.7 * r, l = r * (0.2 + q() * 0.4);
        out.push(<path key={`a${k}`} d={`M ${cx} ${cy} Q ${cx + l / 2} ${cy - r * 0.06} ${cx + l} ${cy}`} stroke="#fff" strokeWidth={r * (0.04 + q() * 0.05)} strokeLinecap="round" fill="none" opacity={0.75} />);
      }
    }
    return out;
  }, [jenis, palet, r, x, y]);
  const titik = useMemo(() => {
    const q = acak(Math.round(r * 13 + x + y * 5));
    return Array.from({ length: Math.round(r * 2.2) }, () => {
      const t = q() * 2 - 1;
      const u = (q() - 0.5) * r * 0.28;
      return { x: t * r * 0.42 + u - r * 0.02, y: t * r * 0.92, rr: r * (0.006 + q() * 0.01), o: 0.2 + q() * 0.35 };
    });
  }, [r, x, y]);
  const cincinD = (depan: boolean) => `M${-r * 2},0 A${r * 2},${r * 0.44} 0 0 ${depan ? 0 : 1} ${r * 2},0`;
  return (
    <g transform={`translate(${x} ${y})`} opacity={redup ? 0.35 : 1}>
      <defs>
        <clipPath id={`k${id}`}><circle r={r} /></clipPath>
        <radialGradient id={`d${id}`} cx=".66" cy=".32" r=".85"><stop offset="0" stopColor={palet[2]} /><stop offset=".38" stopColor={palet[0]} /><stop offset="1" stopColor={palet[1]} /></radialGradient>
        <linearGradient id={`m${id}`} x1="0" y1=".25" x2="1" y2=".75"><stop offset="0" stopColor="#030110" stopOpacity={malam} /><stop offset=".3" stopColor="#030110" stopOpacity={malam * 0.92} /><stop offset=".5" stopColor="#0a0530" stopOpacity={malam * 0.45} /><stop offset=".64" stopColor="#0a0530" stopOpacity="0" /></linearGradient>
        <radialGradient id={`h${id}`}><stop offset=".55" stopColor={palet[0]} stopOpacity=".55" /><stop offset="1" stopColor={palet[0]} stopOpacity="0" /></radialGradient>
        <filter id={`g${id}`} x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" /><feColorMatrix values="0 0 0 0 0.05  0 0 0 0 0.02  0 0 0 0 0.2  0 0 0 2.2 -1" /></filter>
        <mask id={`mm${id}`}><rect x={-r} y={-r} width={2 * r} height={2 * r} fill={`url(#m${id})`} /></mask>
      </defs>
      {halo && <circle r={r * 1.75} fill={`url(#h${id})`} />}
      {cincin && <path d={cincinD(false)} fill="none" stroke={palet[1]} strokeWidth={r * 0.2} opacity={0.8} transform="rotate(-16)" />}
      {cincin && <path d={cincinD(false)} fill="none" stroke={palet[2]} strokeWidth={r * 0.06} opacity={0.9} transform="rotate(-16) translate(0 -3)" />}
      <g clipPath={`url(#k${id})`}>
        <circle r={r} fill={palet[1]} />
        <circle cx={r * 0.26} cy={-r * 0.2} r={r * 1.0} fill={palet[0]} />
        <circle cx={r * 0.46} cy={-r * 0.42} r={r * 0.62} fill={palet[2]} opacity={0.35} />
        <circle cx={r * 0.6} cy={-r * 0.56} r={r * 0.3} fill={palet[2]} opacity={0.45} />
        <circle r={r} fill={`url(#d${id})`} opacity={0.3} />
        {(jenis === 'pita' || jenis === 'bercak' || jenis === 'benua') && (
          <motion.g animate={{ x: [0, -2.2 * r] }} transition={{ duration: 34 + r * 0.6, repeat: Infinity, ease: 'linear' }}>
            {[0, 2.2 * r].map((dx) => <g key={dx} transform={`translate(${dx} 0)`}>{permukaan}</g>)}
          </motion.g>
        )}
        {jenis === 'pita' && <ellipse cx={-r * 0.05} cy={r * 0.62} rx={r * 0.9} ry={r * 0.18} fill={palet[1]} opacity={0.18} />}
        {jenis === 'gelembung' && pola.slice(0, 5).map((p, k) => (
          <g key={k}>
            <circle cx={p.dx * r * 0.8} cy={p.dy * r * 0.7} r={r * (0.28 + p.k * 0.12)} fill={palet[0]} stroke={palet[1]} strokeWidth={r * 0.04} />
            <circle cx={p.dx * r * 0.8 + r * 0.08} cy={p.dy * r * 0.7 - r * 0.1} r={r * 0.07} fill="#fff" opacity={0.6} />
          </g>
        ))}
        <rect x={-r} y={-r} width={2 * r} height={2 * r} fill={`url(#m${id})`} />
        <rect x={-r} y={-r} width={2 * r} height={2 * r} filter={`url(#g${id})`} mask={`url(#mm${id})`} opacity={0.7} />
        {malam > 0.6 && titik.map((t, k) => <circle key={k} cx={t.x} cy={t.y} r={t.rr} fill="#030110" opacity={t.o * malam} />)}
      </g>
      <path d={`M ${r * Math.cos(-1.35)} ${r * Math.sin(-1.35)} A ${r} ${r} 0 0 1 ${r * Math.cos(1.05)} ${r * Math.sin(1.05)}`} stroke="#fff4d6" strokeWidth={Math.max(1.6, r * 0.045)} fill="none" strokeLinecap="round" opacity={0.85} />
      {kilap && <>
        <path d={`M ${r * 0.18} ${-r * 0.72} Q ${r * 0.5} ${-r * 0.66} ${r * 0.66} ${-r * 0.42}`} stroke="#fff" strokeWidth={r * 0.09} strokeLinecap="round" fill="none" opacity={0.5} />
        <circle cx={r * 0.74} cy={-r * 0.24} r={r * 0.05} fill="#fff" opacity={0.75} />
      </>}
      {cincin && <path d={cincinD(true)} fill="none" stroke={palet[1]} strokeWidth={r * 0.2} opacity={0.95} transform="rotate(-16)" />}
      {cincin && <path d={cincinD(true)} fill="none" stroke={palet[2]} strokeWidth={r * 0.06} transform="rotate(-16) translate(0 -3)" />}
      {cincin && <path d={cincinD(true)} fill="none" stroke="#fff4d6" strokeWidth={r * 0.025} opacity={0.7} transform="rotate(-16) translate(0 4) scale(1.08 1.08)" />}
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

/** Starburst bercahaya: inti putih, lingkar kuning, sinar runcing beragam panjang, bloom, kilau kecil di sekitar. */
export function Cahaya({ x, y, r = 22, warna = '#ffd21f', hidup = true, benih = 7 }: { x: number; y: number; r?: number; warna?: string; hidup?: boolean; benih?: number }) {
  const id = useId().replace(/:/g, '');
  const { sinar, kilau } = useMemo(() => {
    const q = acak(benih * 31 + Math.round(x + y));
    return {
      sinar: Array.from({ length: 22 }, (_, k) => ({ a: (k / 22) * 360 + q() * 10, p: r * (1.3 + q() * 1.9), l: r * (0.1 + q() * 0.12) })),
      kilau: Array.from({ length: 7 }, () => ({ a: q() * Math.PI * 2, d: r * (1.6 + q() * 1.6), s: 2.5 + q() * 3.5, t: q() * 2 })),
    };
  }, [benih, r, x, y]);
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <defs>
        <radialGradient id={`c${id}`}><stop offset="0" stopColor="#fff" /><stop offset=".22" stopColor="#fffbe0" /><stop offset=".4" stopColor={warna} stopOpacity=".85" /><stop offset="1" stopColor={warna} stopOpacity="0" /></radialGradient>
        <linearGradient id={`s${id}`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fff6c0" /><stop offset=".4" stopColor={warna} /><stop offset="1" stopColor={warna} stopOpacity="0" /></linearGradient>
      </defs>
      <circle r={r * 4.2} fill={warna} opacity={hidup ? 0.12 : 0} style={{ filter: `blur(${r * 0.9}px)` }} />
      <motion.circle r={r * 2.6} fill={`url(#c${id})`} opacity={hidup ? 0.55 : 0.15} animate={hidup ? { scale: [1, 1.08, 1] } : { scale: 0.5 }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.g animate={hidup ? { rotate: 360, scale: [1, 1.06, 1] } : { scale: 0.4 }} transition={{ rotate: { duration: 26, repeat: Infinity, ease: 'linear' }, scale: { duration: 1.8, repeat: Infinity } }}>
        {sinar.map((s, k) => <path key={k} d={`M ${-s.l} 0 L 0 ${-s.p} L ${s.l} 0 Z`} fill={`url(#s${id})`} opacity={hidup ? 0.9 : 0.25} transform={`rotate(${s.a})`} />)}
      </motion.g>
      <circle r={r * 0.78} fill={warna} opacity={hidup ? 1 : 0.4} />
      <circle r={r * 0.58} fill="#fff" opacity={hidup ? 1 : 0.5} />
      {hidup && kilau.map((k, j) => (
        <motion.path key={j} d={`M0 ${-k.s} Q0 0 ${k.s} 0 Q0 0 0 ${k.s} Q0 0 ${-k.s} 0 Q0 0 0 ${-k.s}Z`} fill={j % 2 ? '#fff' : warna}
          transform={`translate(${Math.cos(k.a) * k.d} ${Math.sin(k.a) * k.d})`} animate={{ opacity: [0.2, 1, 0.2], scale: [0.6, 1.1, 0.6] }} transition={{ duration: 1.6 + k.t, repeat: Infinity, delay: k.t }} />
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ teks */
/** Pil label: Poppins 600 putih di pil warna cerah, boleh ber-ekor (callout) ke bawah/atas. Muncul pop overshoot. */
export function Pil({ x, y, teks, warna = warnaPil.magenta, arah = 'kiri', besar, tinta = '#fff', ikon, mono, tunda = 0, ekor }: {
  x: number; y: number; teks: string; warna?: string; arah?: 'kiri' | 'kanan' | 'tengah'; besar?: boolean; tinta?: string; ikon?: string; mono?: boolean; tunda?: number; ekor?: 'bawah' | 'atas';
}) {
  const uk = besar ? 17 : 12.5;
  const tRef = useRef<SVGTextElement>(null);
  const [ukur, setUkur] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = tRef.current;
    if (!el) return;
    const f = () => { try { const w = el.getComputedTextLength(); if (w > 0) setUkur(w); } catch { /* belum dirender */ } };
    f();
    const mo = new MutationObserver(f);
    mo.observe(el, { characterData: true, subtree: true, childList: true });
    void document.fonts?.ready.then(f);
    return () => mo.disconnect();
  }, [teks]);
  const lebar = (ukur ?? teks.length * uk * (mono ? 0.62 : 0.58)) + (besar ? 30 : 20) + (ikon ? uk + 10 : 0);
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
        <text ref={tRef} x={x0 + lebar / 2 + (ikon ? (uk + 10) / 2 : 0)} y={uk * 0.36} textAnchor="middle" fontSize={uk} fontWeight={600} fill={tinta} fontFamily={mono ? KODE : POP} style={{ whiteSpace: 'pre' }}>{teks}</text>
      </motion.g>
    </g>
  );
}

/** Garis neon tebal membulat dengan glow (untuk rasi, sirkuit, berkas). */
export function Neon({ d, warna = '#4f8bff', lebar = 6, tunda = 0, putus }: { d: string; warna?: string; lebar?: number; tunda?: number; putus?: boolean }) {
  return (
    <g pointerEvents="none">
      <motion.path initial={{ pathLength: 0, d }} animate={{ pathLength: 1, d }} transition={{ duration: 0.9, delay: tunda, ease: HALUS_K }} stroke={warna} strokeWidth={lebar * 3} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.35} style={{ filter: `blur(${lebar * 0.9}px)` }} />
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
  const maks = Math.floor((h - 46) / 21);
  const tampil = baris.slice(-maks);
  const geser = baris.length - tampil.length;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <radialGradient id={`lg${id}`}><stop offset=".5" stopColor="#2f7dff" stopOpacity=".45" /><stop offset="1" stopColor="#2f7dff" stopOpacity="0" /></radialGradient>
        <linearGradient id={`lb${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d0a3e" /><stop offset="1" stopColor="#050218" /></linearGradient>
      </defs>
      <motion.g animate={{ y: [0, -4, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
        <ellipse cx={w / 2} cy={h / 2} rx={w * 0.85} ry={h * 0.85} fill={`url(#lg${id})`} />
        <path d={`M ${w / 2 - 16} ${h - 2} L ${w / 2 + 16} ${h - 2} L ${w / 2 + 22} ${h + 18} L ${w / 2 - 22} ${h + 18} Z`} fill="#2a1c78" />
        <path d={`M ${w / 2} ${h - 2} L ${w / 2 + 16} ${h - 2} L ${w / 2 + 22} ${h + 18} L ${w / 2} ${h + 18} Z`} fill="#3a2a9e" />
        <rect x={w / 2 - 50} y={h + 15} width={100} height={11} rx={5.5} fill="#4a38c0" />
        <rect x={w / 2} y={h + 15} width={50} height={11} rx={5.5} fill="#5c4ad6" />
        <rect width={w} height={h} rx={18} fill="#3b2aa8" />
        <path d={`M ${w * 0.5} 0 L ${w - 18} 0 Q ${w} 0 ${w} 18 L ${w} ${h - 18} Q ${w} ${h} ${w - 18} ${h} L ${w * 0.5} ${h} Z`} fill="#4a38c8" />
        <rect x={10} y={10} width={w - 20} height={h - 20} rx={10} fill={`url(#lb${id})`} />
        <path d={`M ${w * 0.55} 10 L ${w * 0.75} 10 L ${w * 0.45} ${h - 10} L ${w * 0.25} ${h - 10} Z`} fill="#fff" opacity={0.035} />
        <text x={22} y={27} fontSize={9.5} fontWeight={600} fill="#7d6bff" fontFamily={KODE}>{judul}</text>
        <rect x={w - 30} y={20} width={8} height={8} rx={4} fill="#2ee6a6" />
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
