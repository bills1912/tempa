/** Visual (gaya kurz): print sebagai stasiun pemancar kecil di angkasa. Kapsul argumen (warna per type) melayang
 * antre, tersedot ke portal, roda gigi stasiun berputar, berkas foton terbang ke layar, dan baris output tersusun
 * dari keping argumen + pemisah (sep) + akhiran (end). Escape: dua ubin `\` dan `n` melebur jadi satu karakter.
 * Comment: drone pemindai menyusuri lempeng kode; lempeng berawalan # meredup dan dilewati. */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { Gir } from './bersama';
import { Benda, Cahaya, DepanKurz, KODE, Kamera, Keterangan, LatarKurz, Layar, Mata, Neon, PALET, Pil, POP, Semburat, warnaPil, type BarisLayar, type Potong } from './kurz';

type Arg = { teks: string; tipe: keyof typeof PALET };
type Ubin = { c: string; khusus?: string; pecah?: [string, string] };
type BarisKode = { teks: string; st?: 'jalan' | 'lewat' };
type Kam = { x: number; y: number; z: number };
type S = {
  kam: Kam; ket?: string; tag?: string; layar: BarisLayar[];
  args?: Arg[]; masuk?: boolean; sep?: string; end?: string;
  ubin?: Ubin[]; lebur?: boolean; sorot?: number;
  kode?: BarisKode[]; pindai?: number;
};

const PORTAL = { x: 300, y: 128 };
const LAYAR = { x: 545, y: 112 };

const ORBIT = 'M -150 -10 A 150 40 0 1 1 150 -10 A 150 40 0 1 1 -150 -10';

function Panel({ sisi, aktif }: { sisi: number; aktif: boolean }) {
  return (
    <g transform={`translate(${sisi * 118} 8)`}>
      <rect x={sisi < 0 ? 40 : -64} y={-4} width={24} height={8} rx={2} fill="#4a3aa8" />
      <rect x={sisi < 0 ? 40 : -64} y={-4} width={24} height={4} rx={2} fill="#6a5ad0" />
      <motion.g animate={{ rotate: aktif ? [sisi * 6, sisi * -10, sisi * 6] : [sisi * 6, sisi * 2, sisi * 6] }} transition={{ duration: aktif ? 0.9 : 6, repeat: Infinity, ease: 'easeInOut' }}>
        <rect x={-42} y={-21} width={84} height={42} rx={6} fill="#1b2a8a" />
        {[0, 1, 2, 3].map((c) => [0, 1].map((rw) => (
          <g key={`${c}-${rw}`}>
            <rect x={-38 + c * 19.5} y={-17 + rw * 18} width={17} height={16} rx={2} fill="#2f4fe0" />
            <path d={`M ${-38 + c * 19.5} ${-17 + rw * 18} h 17 l -17 9 Z`} fill="#5c7dff" opacity={0.55} />
          </g>
        )))}
        <rect x={-42} y={-21} width={84} height={4} rx={2} fill="#7d9bff" opacity={0.5} />
        <motion.circle cx={sisi * 40} cy={-21} r={2.6} fill="#ffd21f" animate={{ opacity: [1, 0.15, 1] }} transition={{ duration: 1.4, repeat: Infinity, delay: sisi > 0 ? 0.7 : 0 }} />
      </motion.g>
    </g>
  );
}

function Drone({ tunda, warna }: { tunda: number; warna: string }) {
  return (
    <motion.g initial={{ offsetDistance: '0%' }} animate={{ offsetDistance: ['0%', '100%'] }} transition={{ duration: 11, repeat: Infinity, ease: 'linear', delay: -tunda }} style={{ offsetPath: `path('${ORBIT}')`, offsetRotate: '0deg' }}>
      <g transform="scale(0.85)">
        <rect x={-13} y={-2} width={26} height={4} rx={2} fill="#4a3aa8" />
        <circle r={8} fill={warna} />
        <path d="M -8 0 A 8 8 0 0 0 8 0 Z" fill="#1d0f5c" opacity={0.3} />
        <circle cx={1.5} cy={-1} r={3.2} fill="#fff" /><circle cx={2.3} cy={-0.8} r={1.6} fill="#1d0f5c" />
        <motion.circle cy={-10} r={1.8} fill="#ff5f8e" animate={{ opacity: [1, 0.1, 1] }} transition={{ duration: 0.9, repeat: Infinity }} />
      </g>
    </motion.g>
  );
}

function Uap({ aktif }: { aktif: boolean }) {
  return (
    <g transform="translate(0 70)">
      {Array.from({ length: 5 }, (_, k) => (
        <motion.circle key={k} cx={(k - 2) * 7} r={6 + (k % 2) * 3} fill="#c9b8ff" initial={{ cy: 0, opacity: 0 }}
          animate={{ cy: [0, 26 + k * 3], opacity: [0, 0.35, 0], scale: [0.5, 1.4] }} transition={{ duration: aktif ? 0.9 : 3.4, repeat: Infinity, delay: k * 0.6, ease: 'easeOut' }} />
      ))}
    </g>
  );
}

function Stasiun({ aktif }: { aktif: boolean }) {
  return (
    <g transform="translate(300 222)">
      <path d={ORBIT} fill="none" stroke="#7d6bff" strokeWidth={1.5} strokeDasharray="3 7" opacity={0.45} />
      <Uap aktif={aktif} />
      <Drone tunda={0} warna="#22e0d5" />
      <Drone tunda={5.5} warna="#ffcc33" />
      <Panel sisi={-1} aktif={aktif} />
      <Panel sisi={1} aktif={aktif} />
      <motion.g animate={aktif ? { scaleY: [1, 0.93, 1.05, 1], scaleX: [1, 1.06, 0.97, 1] } : { y: [0, -3, 0] }} transition={aktif ? { duration: 0.45, repeat: 2 } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
        <path d="M 30 -52 Q 58 -60 66 -34" stroke="#2a1c78" strokeWidth={4} fill="none" strokeLinecap="round" />
        <Benda x={0} y={0} r={62} palet={PALET.bool} jenis="polos" malam={0.6}>
          <defs><clipPath id="stasiun-sabuk"><circle r={62} /></clipPath></defs>
          <g clipPath="url(#stasiun-sabuk)">
            <path d="M -70 30 Q 0 48 70 30 L 70 46 Q 0 64 -70 46 Z" fill="#4b2aa8" />
            <path d="M -70 30 Q 0 48 70 30 L 70 34 Q 0 52 -70 34 Z" fill="#9b7bff" opacity={0.6} />
            {[-44, -22, 0, 22, 44].map((x) => <circle key={x} cx={x} cy={41 + (1 - (x / 62) ** 2) * 8} r={2.2} fill="#d9ccff" />)}
          </g>
          <ellipse cx={-28} cy={6} rx={7} ry={4} fill="#ff7aa8" opacity={0.5} />
          <ellipse cx={30} cy={6} rx={7} ry={4} fill="#ff7aa8" opacity={0.5} />
          <Mata x={-20} y={-14} r={14} lirik={aktif ? 1 : -0.6} benih={2} />
          <Mata x={19} y={-14} r={14} lirik={aktif ? 1 : -0.6} benih={3} />
          <g transform="translate(0 15)">
            <rect x={-18} y={-8} width={36} height={16} rx={8} fill="#1a1046" />
            <Gir x={-7} y={0} r={5} gigi={7} warna="#c4b5fd" laju={aktif ? 0.6 : 8} />
            <Gir x={7} y={0} r={5} gigi={7} warna="#e5d6ff" laju={aktif ? 0.5 : 6} balik />
          </g>
        </Benda>
        <g transform="translate(64 -34)"><motion.g animate={{ rotate: aktif ? [-28, -40, -28] : [-28, -22, -28] }} transition={{ duration: aktif ? 0.6 : 5, repeat: Infinity, ease: 'easeInOut' }} style={{ originX: 0, originY: 0.5 }}>
          <path d="M0 -28 Q 30 0 0 28 Z" fill="#c9b4ff" />
          <path d="M0 -28 Q 18 0 0 28 Z" fill="#8f6bf0" />
          <path d="M0 -28 Q 8 -10 4 0" stroke="#fff" strokeWidth={2} fill="none" opacity={0.6} />
          <line x1={2} y1={0} x2={24} y2={0} stroke="#e5d6ff" strokeWidth={3} />
          <motion.circle cx={26} r={4.5} animate={{ fill: aktif ? ['#3cf2a0', '#ffffff', '#3cf2a0'] : '#7c55e0' }} transition={{ duration: 0.3, repeat: aktif ? Infinity : 0 }} />
        </motion.g></g>
        <line x1={-22} y1={-58} x2={-32} y2={-86} stroke="#e5d6ff" strokeWidth={2.5} />
        <motion.circle cx={-32} cy={-88} r={4.5} fill="#ff3d6e" animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.1, repeat: Infinity }} />
      </motion.g>
      <g transform={`translate(0 ${PORTAL.y - 222})`}>
        <ellipse rx={36} ry={11} fill="#140c3f" />
        <motion.ellipse rx={36} ry={11} fill="none" stroke="#3cf2a0" strokeWidth={3} strokeDasharray="8 6" animate={{ strokeDashoffset: [0, -28] }} transition={{ duration: aktif ? 0.4 : 2.4, repeat: Infinity, ease: 'linear' }} />
        {aktif && [0, 1, 2].map((k) => (
          <motion.ellipse key={k} rx={36} ry={11} fill="none" stroke="#3cf2a0" strokeWidth={2} initial={{ scale: 1, opacity: 0.8 }} animate={{ scale: [1, 2.2], opacity: [0.8, 0] }} transition={{ duration: 1, repeat: Infinity, delay: k * 0.33, ease: 'easeOut' }} />
        ))}
      </g>
      <Pil x={0} y={100} teks="print()" warna={warnaPil.magenta} arah="tengah" mono ekor="atas" />
    </g>
  );
}

/** Rangka antena raksasa di latar paling depan: buram, sebagian keluar bingkai (kedalaman). */
function RangkaDepan() {
  return (
    <g style={{ filter: 'blur(3.5px)' }} opacity={0.95}>
      <path d="M -40 470 L 150 300 L 172 318 L -10 490 Z" fill="#160b44" />
      <path d="M -40 470 L 150 300 L 156 306 L -32 478 Z" fill="#3a2694" />
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M ${-6 + k * 42} ${452 - k * 38} L ${28 + k * 42} ${470 - k * 38}`} stroke="#2a1c78" strokeWidth={6} />)}
      <circle cx={161} cy={309} r={16} fill="#2a1c78" />
      <motion.circle cx={161} cy={309} r={6} fill="#ff3d6e" animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.6, repeat: Infinity }} />
    </g>
  );
}

function Berkas({ aktif }: { aktif: boolean }) {
  if (!aktif) return null;
  const d = `M 384 186 C 450 150, 500 160, ${LAYAR.x + 20} ${LAYAR.y + 70}`;
  return (
    <g>
      <Neon d={d} warna="#2ee6a6" lebar={4} tunda={0.6} putus />
      {Array.from({ length: 7 }, (_, k) => (
        <motion.circle key={k} r={3.5} fill="#b8ffe0" initial={{ offsetDistance: '0%', opacity: 0 }} animate={{ offsetDistance: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.8, delay: 0.75 + k * 0.1, repeat: 1, repeatDelay: 0.2 }} style={{ offsetPath: `path('${d}')` }} />
      ))}
    </g>
  );
}

function Kapsul({ a, k, masuk }: { a: Arg; k: number; masuk?: boolean }) {
  const p = PALET[a.tipe];
  const lebar = Math.max(58, a.teks.length * 10 + 28);
  const x0 = 70, y0 = 90 + k * 74;
  return (
    <motion.g initial={{ x: -140, y: y0, opacity: 0 }}
      animate={masuk ? { x: [x0, (x0 + PORTAL.x) / 2 - lebar / 2, PORTAL.x - lebar / 2], y: [y0, 40, PORTAL.y - 12], scale: [1, 0.9, 0.15], opacity: [1, 1, 0] } : { x: x0, y: y0, scale: 1, opacity: 1 }}
      transition={masuk ? { duration: 1.05, delay: k * 0.22, ease: [0.5, 0, 0.3, 1] } : { type: 'spring', stiffness: 140, damping: 13, delay: k * 0.12 }}>
      <motion.g animate={{ y: [0, -4, 0], rotate: [-2, 2, -2] }} transition={{ duration: 2.6 + k * 0.4, repeat: Infinity, ease: 'easeInOut' }}>
        <rect x={-6} y={-6} width={lebar + 12} height={48} rx={24} fill={p[0]} opacity={0.22} style={{ filter: 'blur(4px)' }} />
        <ellipse cx={lebar / 2} cy={46} rx={lebar * 0.4} ry={4} fill="#02010a" opacity={0.4} />
        <rect y={4} width={lebar} height={36} rx={18} fill={p[1]} />
        <rect width={lebar} height={36} rx={18} fill={p[0]} />
        <path d={`M 18 36 A 18 18 0 0 1 0 18 L 0 18 Q ${lebar / 2} 30 ${lebar} 18 A 18 18 0 0 1 ${lebar - 18} 36 Z`} fill={p[1]} opacity={0.55} />
        <rect x={10} y={5} width={lebar * 0.5} height={6} rx={3} fill={p[2]} opacity={0.8} />
        <circle cx={lebar - 14} cy={9} r={2.5} fill="#fff" opacity={0.8} />
        <text x={lebar / 2} y={24} textAnchor="middle" fontSize={14} fontWeight={700} fill="#14102a" fontFamily={KODE}>{a.teks}</text>
        <Pil x={lebar / 2} y={56} teks={a.tipe} warna={p[1]} arah="tengah" ekor="atas" />
      </motion.g>
    </motion.g>
  );
}

function Balok({ c, warna, gelap, terang, tinta, lebar = 34 }: { c: string; warna: string; gelap: string; terang: string; tinta: string; lebar?: number }) {
  return (
    <g>
      <ellipse cx={lebar / 2} cy={54} rx={lebar * 0.55} ry={4} fill="#02010a" opacity={0.55} />
      <rect y={6} width={lebar} height={44} rx={9} fill={gelap} />
      <rect width={lebar} height={44} rx={9} fill={warna} />
      <path d={`M ${lebar * 0.5} 0 L ${lebar - 9} 0 Q ${lebar} 0 ${lebar} 9 L ${lebar} 35 Q ${lebar} 44 ${lebar - 9} 44 L ${lebar * 0.5} 44 Z`} fill={gelap} opacity={0.35} />
      <rect x={5} y={4} width={lebar * 0.45} height={5} rx={2.5} fill={terang} opacity={0.6} />
      <text x={lebar / 2} y={29} textAnchor="middle" fontSize={18} fontWeight={700} fill={tinta} fontFamily={POP}>{c}</text>
    </g>
  );
}

function Pita({ s }: { s: S }) {
  const ubin = s.ubin!;
  const langkah = 40;
  const lebar = ubin.length * langkah;
  const x0 = Math.max(20, 400 - lebar / 2);
  return (
    <g transform={`translate(${x0} 118)`}>
      <Neon d={`M -30 66 L ${lebar + 20} 66`} warna="#22e0d5" lebar={4} />
      <motion.circle r={5} cy={66} fill="#e9fffa" animate={{ cx: [-30, lebar + 20] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }} style={{ filter: 'blur(1px)' }} />
      {ubin.map((u, k) => {
        const x = k * langkah;
        const on = s.sorot === k;
        const pecah = u.pecah && !s.lebur;
        return (
          <g key={k} transform={`translate(${x} 0)`}>
            <motion.g animate={{ y: [0, -3, 0] }} transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: k * 0.12 }}>
              {pecah ? (
                <>
                  <g transform="translate(-10 0)"><Balok c={u.pecah![0]!} warna="#f2a33a" gelap="#a8551b" terang="#ffe1a6" tinta="#3a1600" lebar={26} /></g>
                  <g transform="translate(20 0)"><Balok c={u.pecah![1]!} warna="#f2a33a" gelap="#a8551b" terang="#ffe1a6" tinta="#3a1600" lebar={26} /></g>
                </>
              ) : (
                <motion.g initial={u.khusus ? { scale: 0.3 } : false} animate={{ scale: on ? 1.15 : 1, y: on ? -14 : 0 }} transition={{ type: 'spring', stiffness: 240, damping: 14 }} style={{ originX: 0.5, originY: 1 }}>
                  {u.khusus && <Cahaya x={17} y={22} r={on ? 14 : 10} hidup={on} benih={k} />}
                  {u.khusus
                    ? <Balok c={u.c} warna="#ffd21f" gelap="#d48a0c" terang="#fff6c8" tinta="#3a1d00" />
                    : <Balok c={u.c} warna="#4b39c8" gelap="#271a7e" terang="#9d8bff" tinta="#f2eeff" />}
                </motion.g>
              )}
            </motion.g>
            {u.khusus && !pecah && <Pil x={17} y={94} teks={u.khusus} warna={warnaPil.magenta} arah="tengah" ekor="atas" tunda={0.2} />}
            {u.pecah && s.lebur && <Semburat x={17} y={22} warna="#ffd21f" r={38} />}
          </g>
        );
      })}
    </g>
  );
}

function Lempeng({ s, i }: { s: S; i: number }) {
  const kode = s.kode!;
  return (
    <g transform="translate(36 76)">
      {kode.map((b, k) => {
        const kom = b.teks.trim().startsWith('#');
        return (
          <motion.g key={k} initial={{ x: -80, opacity: 0 }} animate={{ x: b.st === 'lewat' ? 10 : 0, opacity: b.st === 'lewat' ? 0.5 : 1 }} transition={{ type: 'spring', stiffness: 120, damping: 14, delay: k * 0.06 }}>
            <g transform={`translate(0 ${k * 52})`}>
              <rect x={4} y={6} width={440} height={40} rx={13} fill="#05031a" opacity={0.5} />
              <rect width={440} height={40} rx={13} fill={b.st === 'jalan' ? '#123d36' : '#1d1752'} />
              <rect width={8} height={40} rx={4} fill={b.st === 'jalan' ? '#3cf2a0' : kom ? '#7d7aa8' : '#8d7dff'} />
              <text x={22} y={26} fontSize={14} fontWeight={700} fill={kom ? '#9d98c8' : '#efeaff'} fontStyle={kom ? 'italic' : undefined} fontFamily={KODE} style={{ whiteSpace: 'pre' }}>{b.teks}</text>
              {b.st === 'lewat' && <Pil x={432} y={20} teks="dilewati" warna={warnaPil.abu} arah="kanan" />}
              {b.st === 'jalan' && <Pil x={432} y={20} teks="dijalankan" warna="#1fb978" arah="kanan" />}
            </g>
          </motion.g>
        );
      })}
      {s.pindai !== undefined && (
        <motion.g initial={false} animate={{ y: s.pindai * 52 + 20 }} transition={{ type: 'spring', stiffness: 80, damping: 14 }}>
          <motion.g animate={{ y: [0, -4, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>
            <path d="M -14 0 L -60 -24 L -60 24 Z" fill="#3cf2a0" opacity={0.2} />
            <Benda x={-22} y={0} r={13} palet={PALET.toska} jenis="polos" malam={0.4}><Mata x={3} y={0} r={6} lirik={1} benih={5} /></Benda>
          </motion.g>
          <motion.line key={i} x1={0} x2={440} y1={0} y2={0} stroke="#3cf2a0" strokeWidth={2} initial={{ pathLength: 0, opacity: 0.9 }} animate={{ pathLength: 1, opacity: 0 }} transition={{ duration: 0.8 }} />
        </motion.g>
      )}
    </g>
  );
}

function Gambar({ s, i }: { s: S; i: number }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <LatarKurz benih={7} tema="toska" kam={s.kam} />
      <Kamera fx={s.kam.x} fy={s.kam.y} z={s.kam.z} denyut={s.tag}>
        {s.args && (
          <>
            <Stasiun aktif={!!s.masuk} />
            <AnimatePresence>{s.args.map((a, k) => <Kapsul key={`${i}-${k}-${a.teks}`} a={a} k={k} masuk={s.masuk} />)}</AnimatePresence>
            {s.masuk && <g key={`sb${i}`}><Semburat x={PORTAL.x} y={PORTAL.y} warna="#3cf2a0" /></g>}
            {s.masuk && <Berkas key={`bk${i}`} aktif />}
            {s.sep !== undefined && <Pil x={210} y={352} teks={`sep=${JSON.stringify(s.sep)}`} warna={warnaPil.kuning} tinta="#2a1250" arah="tengah" mono />}
            {s.end !== undefined && <Pil x={390} y={352} teks={`end=${JSON.stringify(s.end)}`} warna={warnaPil.biru} arah="tengah" mono tunda={0.1} />}
          </>
        )}
        {s.ubin && <Pita s={s} />}
        {s.kode && <Lempeng s={s} i={i} />}
        <Layar x={LAYAR.x} y={s.kode ? 300 : s.ubin ? 262 : LAYAR.y} w={220} h={s.kode ? 112 : 150} baris={s.layar} />
        {s.tag && <Pil key={s.tag} x={400} y={46} teks={s.tag} warna={warnaPil.merah} arah="tengah" besar ikon="✓" />}
      </Kamera>
      {s.args && <Kamera fx={s.kam.x} fy={s.kam.y} z={s.kam.z} faktor={1.35}><RangkaDepan /></Kamera>}
      <DepanKurz kam={s.kam} benih={9} />
      <Keterangan teks={s.ket} />
    </svg>
  );
}

const A = (teks: string, tipe: Arg['tipe'] = 'str'): Arg => ({ teks, tipe });
const P = (...x: [string, Potong['j']?][]): Potong[] => x.map(([t, j]) => ({ t, j }));
const SEMUA: Kam = { x: 400, y: 225, z: 1 };

function skPrint(): Skenario<S> {
  const satu: BarisLayar = P(['Halo, Tempa!'], ['↵', 'end']);
  const dua: BarisLayar = P(['Umur:'], ['␣', 'sep'], ['17'], ['␣', 'sep'], ['1.5'], ['↵', 'end']);
  const tiga: BarisLayar = P(['a'], ['-', 'sep'], ['b'], ['-', 'sep'], ['c'], ['!↵', 'end']);
  const L: Langkah<S>[] = [
    { baris: [1], kata: '`print` adalah **function bawaan** Python. Apa pun yang dimasukkan ke dalam kurung (argumen) dikirim ke layar. Argumen pertama kita: satu string.', s: { kam: { x: 240, y: 200, z: 1.18 }, ket: 'argumen = isi di dalam kurung', args: [A('"Halo, Tempa!"')], layar: [] } },
    { baris: [1], kata: 'Kapsul tersedot ke portal, stasiun memproses, lalu berkas cahaya membawanya ke layar. Tanda kutip **tidak ikut tercetak**: kutip hanya penanda awal dan akhir string.', mood: 'bangga', efek: 'percik', s: { kam: SEMUA, ket: 'kutip tidak ikut tercetak', args: [A('"Halo, Tempa!"')], masuk: true, layar: [satu] } },
    { baris: [2], kata: 'Satu `print` boleh menerima banyak argumen, dipisah koma, dan type-nya boleh berbeda: string, int, dan float.', mood: 'mikir', s: { kam: { x: 190, y: 190, z: 1.22 }, ket: 'beberapa argumen, dipisah koma', args: [A('"Umur:"'), A('17', 'int'), A('1.5', 'float')], layar: [satu] } },
    { baris: [2], kata: 'Lihat baris di layar: `print` menyisipkan **satu spasi** (keping kuning) di antara argumen, lalu menutup dengan **pindah baris** (keping biru).', efek: 'percik', s: { kam: { x: 600, y: 190, z: 1.3 }, ket: 'spasi di antara argumen, ↵ di akhir', args: [A('"Umur:"'), A('17', 'int'), A('1.5', 'float')], masuk: true, layar: [satu, dua] } },
    { baris: [3], kata: 'Dua keping itu bisa diganti. `sep` mengatur pemisah antar-argumen, `end` mengatur akhiran baris (bawaan `"\\n"`).', mood: 'mikir', s: { kam: { x: 300, y: 270, z: 1.18 }, ket: 'sep = pemisah, end = akhiran', args: [A('"a"'), A('"b"'), A('"c"')], sep: '-', end: '!\n', layar: [satu, dua] } },
    { baris: [3], kata: 'Hasilnya `a-b-c!` lalu pindah baris. `sep` dan `end` adalah **keyword argument**: ditulis dengan namanya agar maksudnya jelas.', mood: 'bangga', efek: 'sukses', s: { kam: SEMUA, ket: 'a-b-c!', tag: 'sep & end dikuasai', args: [A('"a"'), A('"b"'), A('"c"')], sep: '-', end: '!\n', masuk: true, layar: [satu, dua, tiga] } },
  ];
  return { id: 'print', nama: 'print & argumen', kode: `print("Halo, Tempa!")
print("Umur:", 17, 1.5)
print("a", "b", "c", sep="-", end="!\\n")`, langkah: L };
}

function skEscape(): Skenario<S> {
  const huruf = (t: string): Ubin[] => [...t].map((c) => ({ c }));
  const ubin: Ubin[] = [...huruf('Halo'), { c: '↵', khusus: 'baris baru', pecah: ['\\', 'n'] }, ...huruf('Dunia'), { c: '⇥', khusus: 'tab', pecah: ['\\', 't'] }, ...huruf('OK')];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'String adalah **deretan karakter**. Di kode tertulis `\\n` dan `\\t`: masing-masing terlihat seperti dua huruf.', s: { kam: { x: 400, y: 180, z: 1.15 }, ket: 'string = deretan karakter', ubin, layar: [] } },
    { baris: [1], kata: 'Garis miring terbalik `\\` memulai **escape sequence**: Python melebur `\\` dan huruf sesudahnya menjadi **satu** karakter khusus.', mood: 'kaget', efek: 'percik', s: { kam: { x: 400, y: 180, z: 1.15 }, ket: '\\ + huruf → satu karakter khusus', ubin, lebur: true, layar: [] } },
    { baris: [1], kata: '`\\n` = pindah baris (*newline*).', s: { kam: { x: 317, y: 175, z: 1.5 }, ket: '\\n = baris baru', ubin, lebur: true, sorot: 4, layar: [] } },
    { baris: [1], kata: '`\\t` = tab, loncatan ke kolom berikutnya.', mood: 'mikir', s: { kam: { x: 557, y: 175, z: 1.5 }, ket: '\\t = tab', ubin, lebur: true, sorot: 10, layar: [] } },
    { baris: [1], kata: 'Saat dicetak, karakter baris baru membuat "Dunia" turun ke baris kedua, dan tab memberi jarak lebar.', mood: 'bangga', efek: 'percik', s: { kam: { x: 520, y: 250, z: 1.15 }, ket: 'dua baris dari satu string', ubin, lebur: true, layar: ['Halo', 'Dunia\tOK'] } },
    { baris: [2, 3], kata: 'Escape lain: `\\"` untuk kutip di dalam string berkutip sama, dan `\\\\` untuk garis miringnya sendiri.', mood: 'jelas', efek: 'sukses', s: { kam: SEMUA, ket: '\\" dan \\\\', tag: 'escape sequence', ubin, lebur: true, layar: ['Halo', 'Dunia\tOK', 'Dia bilang "hai"', 'C:\\data'] } },
  ];
  return { id: 'escape', nama: 'escape sequence', kode: `print("Halo\\nDunia\\tOK")
print("Dia bilang \\"hai\\"")
print("C:\\\\data")`, langkah: L };
}

function skKomentar(): Skenario<S> {
  const baris = ['# Hitung luas kamar', 'panjang = 8', 'lebar = 5  # meter', '# print("debug")', 'print(panjang * lebar)'];
  const kode = (st: (BarisKode['st'])[]) => baris.map((t, k) => ({ teks: t, st: st[k] }));
  const L: Langkah<S>[] = [
    { kata: 'Interpreter membaca program **dari atas ke bawah**, satu baris setiap kali. Drone pemindai menunjukkan baris yang sedang dibaca.', siapa: 'cek', s: { kam: { x: 260, y: 190, z: 1.1 }, ket: 'dibaca dari atas ke bawah', kode: kode([]), pindai: 0, layar: [] } },
    { baris: [1], kata: 'Baris yang diawali `#` adalah **comment**: catatan untuk manusia. Interpreter langsung melewatinya.', siapa: 'cek', mood: 'jelas', s: { kam: { x: 250, y: 110, z: 1.45 }, ket: '# … = comment, dilewati', kode: kode(['lewat']), pindai: 0, layar: [] } },
    { baris: [2], kata: '`panjang = 8` dijalankan.', siapa: 'cek', s: { kam: { x: 250, y: 150, z: 1.35 }, ket: 'baris kode biasa dijalankan', kode: kode(['lewat', 'jalan']), pindai: 1, layar: [] } },
    { baris: [3], kata: 'Comment juga boleh di **akhir baris**: kode sebelum `#` tetap jalan, sisanya diabaikan.', siapa: 'cek', s: { kam: { x: 250, y: 200, z: 1.35 }, ket: 'comment di akhir baris', kode: kode(['lewat', 'jalan', 'jalan']), pindai: 2, layar: [] } },
    { baris: [4], kata: 'Trik umum: menonaktifkan baris sementara dengan menaruh `#` di depannya (*comment out*).', mood: 'mikir', s: { kam: { x: 250, y: 250, z: 1.35 }, ket: 'comment out = nonaktif sementara', kode: kode(['lewat', 'jalan', 'jalan', 'lewat']), pindai: 3, layar: [] } },
    { baris: [5], kata: 'Baris terakhir mencetak 40. Comment yang baik menjelaskan **kenapa**, bukan mengulang apa yang sudah jelas dari kode.', mood: 'bangga', efek: 'sukses', s: { kam: SEMUA, ket: 'tulis kenapa, bukan apa', tag: 'hasil: 40', kode: kode(['lewat', 'jalan', 'jalan', 'lewat', 'jalan']), pindai: 4, layar: ['40'] } },
  ];
  return { id: 'comment', nama: 'comment', kode: baris.join('\n'), langkah: L };
}

const DAFTAR = [skPrint(), skEscape(), skKomentar()];

export default function Cetak({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py kurz judul="Stasiun print: dari kode ke layar" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
