/** Perangkat gaya "kurz": ilustrasi luar angkasa vektor datar untuk panggung visual (diadaptasi dari skill
 * `kurzgesagt` di artemnovitckii/claude-animation-skills, lisensi MIT; tidak berafiliasi dengan Kurzgesagt dan tidak
 * memakai karakter atau artwork mereka). Aturan gaya (lihat docs/gaya-kurz.md):
 * - Latar: gradien vertikal #140c3f → #0c0830 → #26103f, kabut ungu lembut, bintang kecil ungu/putih, kilau 4 sudut.
 * - Benda: warna dasar datar, bercak/pita lebih gelap, sisi malam gelap di KIRI (cahaya selalu dari kanan), halo blur.
 * - Label: pil membulat berwarna cerah, teks putih Poppins 600; satu tag pahlawan saat payoff.
 * - Gerak: masuk satu per satu dengan sedikit overshoot (back.out), payoff mendarat dengan denyut kecil,
 *   kamera melayang pelan; satu teks keterangan putih rendah di bingkai. */
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { motion, useSpring } from 'motion/react';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';

export const POP = "'Poppins', ui-sans-serif, system-ui, sans-serif";
export const KODE = 'ui-monospace,SFMono-Regular,Menlo,monospace';

/** Palet benda (dasar, gelap, terang/pita). */
export const PALET = {
  str: ['#3cf2a0', '#1fb978', '#b8ffe0'], int: ['#ffc93b', '#e39b2a', '#fff1b8'], float: ['#ff8a4b', '#d9572f', '#ffd0a8'],
  bool: ['#b48cff', '#7c55e0', '#e5d6ff'], list: ['#4aa8ff', '#2b74e0', '#c6e4ff'], None: ['#9a96c2', '#6b6794', '#dcdaf2'],
  bumi: ['#3aa0ff', '#2b7fe0', '#3fd28f'], merah: ['#ff3d6e', '#c41d4c', '#ffc2d2'], toska: ['#2fe0d9', '#139c99', '#c7fffb'],
} as const;
export type Palet = readonly [string, string, string];
export const warnaPil = { biru: '#2f8cff', ungu: '#8d7dff', hijau: '#3cf2a0', merah: '#ff3d6e', kuning: '#ffc93b', oranye: '#ff8a4b', abu: '#7d7aa8', toska: '#2fe0d9' };

/** PRNG kecil deterministik (bintang sama setiap render). */
function acak(benih: number) {
  let s = benih;
  return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Latar angkasa: gradien, kabut, bintang berkelip (CSS, ringan), kilau empat sudut, planet jauh dengan parallax. */
export function LatarKurz({ benih = 11, planetJauh = true }: { benih?: number; planetJauh?: boolean }) {
  const id = useId().replace(/:/g, '');
  const { bintang, kilau } = useMemo(() => {
    const r = acak(benih);
    return {
      bintang: Array.from({ length: 90 }, () => ({ x: r() * 800, y: r() * 450, r: r() < 0.85 ? 0.6 + r() * 1.2 : 1.8 + r() * 0.8, c: r() < 0.6 ? '#6f5fd6' : '#d9d2ff', o: 0.35 + r() * 0.6, d: 1.6 + r() * 2.4, t: r() * 3 })),
      kilau: Array.from({ length: 8 }, () => ({ x: r() * 800, y: r() * 450, s: 3.5 + r() * 4, t: r() * 3 })),
    };
  }, [benih]);
  return (
    <g>
      <defs>
        <linearGradient id={`bg${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#140c3f" /><stop offset=".55" stopColor="#0c0830" /><stop offset="1" stopColor="#26103f" />
        </linearGradient>
        <radialGradient id={`hz${id}`} cx=".5" cy=".55" r=".6"><stop offset="0" stopColor="#3a1f86" stopOpacity=".45" /><stop offset="1" stopColor="#3a1f86" stopOpacity="0" /></radialGradient>
        <style>{`@keyframes kz-kedip{0%,100%{opacity:var(--o)}50%{opacity:.1}}.kz-b{animation:kz-kedip var(--d) ease-in-out infinite;animation-delay:var(--t)}`}</style>
      </defs>
      <rect x={-200} y={-200} width={1200} height={850} fill={`url(#bg${id})`} />
      <rect x={-200} y={-200} width={1200} height={850} fill={`url(#hz${id})`} />
      {bintang.map((b, k) => <circle key={k} className="kz-b" cx={b.x} cy={b.y} r={b.r} fill={b.c} style={{ ['--o' as string]: b.o, ['--d' as string]: `${b.d}s`, ['--t' as string]: `${b.t}s`, opacity: b.o }} />)}
      {kilau.map((k, j) => <path key={j} className="kz-b" d={`M${k.x},${k.y - k.s} Q${k.x},${k.y} ${k.x + k.s},${k.y} Q${k.x},${k.y} ${k.x},${k.y + k.s} Q${k.x},${k.y} ${k.x - k.s},${k.y} Q${k.x},${k.y} ${k.x},${k.y - k.s}Z`} fill="#b9aaff" style={{ ['--o' as string]: 0.7, ['--d' as string]: '2.2s', ['--t' as string]: `${k.t}s`, opacity: 0.7 }} />)}
      {planetJauh && (
        <motion.g animate={{ y: [0, 6, 0] }} transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }} opacity={0.55}>
          <Benda x={745} y={60} r={58} palet={PALET.float} jenis="pita" cincin />
        </motion.g>
      )}
    </g>
  );
}

/** Benda langit datar: halo, cincin belakang, permukaan (bercak/pita/benua), sisi malam di kiri, kilau, cincin depan. */
export function Benda({ x, y, r, palet, jenis = 'bercak', cincin, halo = true, children, redup, malam = 0.72 }: {
  x: number; y: number; r: number; palet: Palet; jenis?: 'bercak' | 'pita' | 'benua' | 'polos'; cincin?: boolean; halo?: boolean; children?: ReactNode; redup?: boolean; malam?: number;
}) {
  const id = useId().replace(/:/g, '');
  const bercak = useMemo(() => {
    const rr = acak(Math.round(r * 13 + x));
    return Array.from({ length: 5 }, () => ({ dx: (rr() - 0.3) * 1.2, dy: (rr() - 0.5) * 1.4, a: 0.18 + rr() * 0.2, b: 0.1 + rr() * 0.12 }));
  }, [r, x]);
  return (
    <g transform={`translate(${x} ${y})`} opacity={redup ? 0.35 : 1} style={redup ? { filter: 'saturate(.3)' } : undefined}>
      <defs>
        <clipPath id={`k${id}`}><circle r={r} /></clipPath>
        <filter id={`h${id}`} x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation={Math.max(4, r * 0.28)} /></filter>
        <filter id={`s${id}`} x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation={Math.max(1.5, r * 0.08)} /></filter>
      </defs>
      {halo && <circle r={r * 1.14} fill={palet[0]} opacity={0.5} filter={`url(#h${id})`} />}
      {cincin && <ellipse rx={r * 2.05} ry={r * 0.42} fill="none" stroke={palet[2]} strokeWidth={r * 0.18} opacity={0.75} transform="rotate(-14)" />}
      <g clipPath={`url(#k${id})`}>
        <circle r={r} fill={palet[0]} />
        {jenis === 'pita' && Array.from({ length: 6 }, (_, k) => <rect key={k} x={-r} y={-r + (k + 0.4) * (2 * r / 6)} width={2 * r} height={r * (0.1 + (k % 3) * 0.05)} fill={k % 2 ? palet[1] : palet[2]} opacity={0.75} />)}
        {jenis === 'bercak' && bercak.map((b, k) => <ellipse key={k} cx={b.dx * r} cy={b.dy * r} rx={b.a * r} ry={b.b * r} fill={palet[1]} opacity={0.7} />)}
        {jenis === 'benua' && [[-0.3, -0.2, 0.5, 0.35], [0.35, 0.25, 0.4, 0.3], [0.1, -0.55, 0.3, 0.18]].map(([dx, dy, a, b], k) => <ellipse key={k} cx={dx! * r} cy={dy! * r} rx={a! * r} ry={b! * r} fill={palet[2]} />)}
        <ellipse cx={-r * 0.55} rx={r * 1.02} ry={r * 1.25} fill="#1c1653" opacity={malam} />
        <circle cx={r * 0.35} cy={-r * 0.38} r={r * 0.22} fill="#fff" opacity={0.22} filter={`url(#s${id})`} />
      </g>
      {cincin && <path d={`M${-r * 2.05},0 A${r * 2.05},${r * 0.42} 0 0 0 ${r * 2.05},0`} fill="none" stroke={palet[2]} strokeWidth={r * 0.18} opacity={0.95} transform="rotate(-14)" />}
      {children}
    </g>
  );
}

/** Pil label: teks putih Poppins 600 di atas pil berwarna; muncul dengan pop overshoot. `arah` = sisi jangkar. */
export function Pil({ x, y, teks, warna = warnaPil.biru, arah = 'kiri', besar, tinta = '#fff', ikon, mono, tunda = 0 }: {
  x: number; y: number; teks: string; warna?: string; arah?: 'kiri' | 'kanan' | 'tengah'; besar?: boolean; tinta?: string; ikon?: string; mono?: boolean; tunda?: number;
}) {
  const uk = besar ? 17 : 12.5;
  const lebar = teks.length * uk * (mono ? 0.62 : 0.58) + (besar ? 34 : 22) + (ikon ? uk + 10 : 0);
  const tinggi = besar ? 38 : 26;
  const x0 = arah === 'kiri' ? 0 : arah === 'kanan' ? -lebar : -lebar / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g initial={{ scale: 0, rotate: besar ? -8 : 0 }} animate={{ scale: 1, rotate: besar ? -3 : 0 }} transition={{ type: 'spring', stiffness: 420, damping: 16, delay: tunda }} style={{ originX: arah === 'kiri' ? 0 : arah === 'kanan' ? 1 : 0.5, originY: 0.5 }}>
        <rect x={x0} y={-tinggi / 2} width={lebar} height={tinggi} rx={besar ? 14 : 9} fill={warna} />
        {ikon && <g transform={`translate(${x0 + 12 + uk / 2} 0)`}><circle r={uk * 0.7} fill="#ffc93b" /><text textAnchor="middle" y={uk * 0.36} fontSize={uk} fontWeight={700} fill="#2a1250" fontFamily={POP}>{ikon}</text></g>}
        <text x={x0 + lebar / 2 + (ikon ? (uk + 10) / 2 : 0)} y={uk * 0.36} textAnchor="middle" fontSize={uk} fontWeight={600} fill={tinta} fontFamily={mono ? KODE : POP}>{teks}</text>
      </motion.g>
    </g>
  );
}

/** Garis penunjuk tipis dari label ke benda. */
export function Penunjuk({ dari, ke, warna = '#8d7dff' }: { dari: { x: number; y: number }; ke: { x: number; y: number }; warna?: string }) {
  const d = `M ${dari.x} ${dari.y} L ${ke.x} ${ke.y}`;
  return <motion.path initial={{ pathLength: 0, d }} animate={{ pathLength: 1, d }} stroke={warna} strokeWidth={2} strokeDasharray="4 6" fill="none" transition={{ duration: 0.6, ease: 'easeInOut' }} />;
}

/** Kamera: fokus ke titik (fx, fy) dengan zoom z, pegas lembut + drift pelan; `denyut` berubah → denyut payoff kecil.
 * Transform ditulis sebagai atribut SVG (satuan user, origin 0 0) lewat ref, bukan CSS, agar zoom tepat di semua browser. */
export function Kamera({ fx = 400, fy = 225, z = 1, denyut, children }: { fx?: number; fy?: number; z?: number; denyut?: number | string; children: ReactNode }) {
  const pegas = { stiffness: 55, damping: 18, mass: 1 };
  const sx = useSpring(400 - fx * z, pegas), sy = useSpring(225 - fy * z, pegas), sz = useSpring(z, pegas);
  const sd = useSpring(1, { stiffness: 300, damping: 12 });
  const ref = useRef<SVGGElement>(null);
  useEffect(() => { sx.set(400 - fx * z); sy.set(225 - fy * z); sz.set(z); }, [fx, fy, z, sx, sy, sz]);
  useEffect(() => { if (denyut === undefined) return; sd.jump(1.04); sd.set(1); }, [denyut, sd]);
  useEffect(() => {
    const tulis = () => {
      const d = sd.get();
      ref.current?.setAttribute('transform', `translate(400 225) scale(${d}) translate(-400 -225) translate(${sx.get()} ${sy.get()}) scale(${sz.get()})`);
    };
    tulis();
    const lepas = [sx, sy, sz, sd].map((m) => m.on('change', tulis));
    return () => lepas.forEach((f) => f());
  }, [sx, sy, sz, sd]);
  return (
    <g ref={ref}>
      <motion.g animate={{ x: [0, 4, 0, -4, 0], y: [0, -3, 0, 3, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}>
        {children}
      </motion.g>
    </g>
  );
}

/** Keterangan putih rendah di bingkai (satu kalimat pendek), ganti dengan fade-slide. */
export function Keterangan({ teks }: { teks?: string }) {
  if (!teks) return null;
  return (
    <g>
    <defs><linearGradient id="kz-ket" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#080520" stopOpacity="0" /><stop offset="1" stopColor="#080520" stopOpacity=".8" /></linearGradient></defs>
    <rect x={0} y={384} width={800} height={66} fill="url(#kz-ket)" />
    <motion.text key={teks} x={400} y={428} textAnchor="middle" fontSize={17} fontWeight={500} fill="#fff" fontFamily={POP} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}
      style={{ paintOrder: 'stroke', stroke: 'rgba(10,5,40,.65)', strokeWidth: 6 }}>{teks}</motion.text>
    </g>
  );
}

/** Ledakan partikel kecil (dipakai saat benda mendarat/menyatu). */
export function Semburat({ x, y, warna = '#fde68a', n = 10, r = 46 }: { x: number; y: number; warna?: string; n?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: n }, (_, k) => {
        const a = (k / n) * Math.PI * 2;
        return <motion.circle key={k} fill={warna} initial={{ cx: 0, cy: 0, r: 3.5, opacity: 1 }} animate={{ cx: Math.cos(a) * r, cy: Math.sin(a) * r, r: 0.5, opacity: 0 }} transition={{ duration: 0.8, ease: 'easeOut' }} />;
      })}
      <motion.circle fill="none" stroke={warna} strokeWidth={3} initial={{ r: 4, opacity: 0.9 }} animate={{ r: r * 0.9, opacity: 0 }} transition={{ duration: 0.6 }} />
    </g>
  );
}

/** Masuk dengan overshoot dari samping/atas (satu per satu lewat `tunda`). */
export function Masuk({ children, dari = 'atas', tunda = 0, kunci }: { children: ReactNode; dari?: 'atas' | 'kiri' | 'kanan' | 'bawah' | 'skala'; tunda?: number; kunci?: string }) {
  const awal = dari === 'atas' ? { y: -60, opacity: 0 } : dari === 'bawah' ? { y: 60, opacity: 0 } : dari === 'kiri' ? { x: -120, opacity: 0, rotate: -20 } : dari === 'kanan' ? { x: 120, opacity: 0, rotate: 20 } : { scale: 0, opacity: 0 };
  return (
    <motion.g key={kunci} initial={awal} animate={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 170, damping: 13, delay: tunda }}>
      {children}
    </motion.g>
  );
}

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
  return <text x={14} y={y} fontSize={12.5} fontWeight={700} fill="#a7f3d0" fontFamily={KODE} style={{ whiteSpace: 'pre' }}>{teks.slice(0, n)}</text>;
}

/** Layar monitor melayang (gaya datar, berpendar): baris lama teks biasa, baris yang dipecah tampil sebagai keping
 * (argumen hijau, sep kuning, end biru) agar terlihat dari mana setiap karakter berasal. */
export function Layar({ x, y, w = 210, h = 150, baris, judul = 'python main.py' }: { x: number; y: number; w?: number; h?: number; baris: BarisLayar[]; judul?: string }) {
  const id = useId().replace(/:/g, '');
  const maks = Math.floor((h - 42) / 21);
  const tampil = baris.slice(-maks);
  const geser = baris.length - tampil.length;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><filter id={`l${id}`} x="-.3" y="-.3" width="1.6" height="1.6"><feGaussianBlur stdDeviation="14" /></filter></defs>
      <rect x={-6} y={-6} width={w + 12} height={h + 12} rx={22} fill="#2f8cff" opacity={0.28} filter={`url(#l${id})`} />
      <rect x={w / 2 - 16} y={h} width={32} height={22} fill="#3a2f7a" />
      <rect x={w / 2 - 46} y={h + 18} width={92} height={9} rx={4.5} fill="#4b3f99" />
      <rect width={w} height={h} rx={16} fill="#1b1550" />
      <rect x={6} y={6} width={w - 12} height={h - 12} rx={11} fill="#070418" />
      <rect x={6} y={6} width={w - 12} height={22} rx={11} fill="#1d1648" />
      {['#ff5f57', '#febc2e', '#28c840'].map((c, k) => <circle key={c} cx={20 + k * 12} cy={17} r={3.6} fill={c} />)}
      <text x={60} y={21} fontSize={9.5} fontWeight={600} fill="#8d7dff" fontFamily={KODE}>{judul}</text>
      <path d={`M 12 34 L ${w * 0.45} 34`} stroke="#fff" strokeOpacity={0.05} strokeWidth={10} strokeLinecap="round" />
      {tampil.map((b, k) => {
        const yy = 48 + k * 21;
        if (typeof b === 'string') return <BarisKetik key={`${k + geser}-${b}`} teks={b} y={yy} baru={k + geser === baris.length - 1} />;
        let xx = 14;
        return (
          <g key={`${k + geser}-p`}>
            {b.map((p, j) => {
              const w2 = p.j === 'sep' || p.j === 'end' ? Math.max(16, p.t.length * 7.6 + 8) : p.t.length * 7.6 + 6;
              const el = (
                <motion.g key={j} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.9 + j * 0.18, type: 'spring', stiffness: 300, damping: 15 }}>
                  <rect x={xx} y={yy - 13} width={w2} height={17} rx={5} fill={p.j === 'sep' ? '#ffc93b' : p.j === 'end' ? '#2f8cff' : '#3cf2a0'} opacity={p.j ? 0.9 : 0.22} />
                  <text x={xx + w2 / 2} y={yy} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.j ? '#14102a' : '#a7f3d0'} fontFamily={KODE} style={{ whiteSpace: 'pre' }}>{p.t}</text>
                </motion.g>
              );
              xx += w2 + 2;
              return el;
            })}
          </g>
        );
      })}
      <motion.rect x={14} y={48 + tampil.length * 21 - 12} width={7} height={14} fill="#3cf2a0" animate={{ opacity: [1, 1, 0, 0] }} transition={{ duration: 0.9, repeat: Infinity, times: [0, 0.5, 0.51, 1] }} />
    </g>
  );
}
