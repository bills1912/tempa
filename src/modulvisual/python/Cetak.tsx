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

function Stasiun({ aktif }: { aktif: boolean }) {
  return (
    <g transform="translate(300 222)">
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 104} 6) rotate(${s * 8})`}>
          <rect x={-34} y={-16} width={68} height={32} rx={5} fill="#2b4fd8" />
          <path d="M-34 0 H34 M-17 -16 V16 M0 -16 V16 M17 -16 V16" stroke="#7da2ff" strokeWidth={1.5} opacity={0.6} />
          <rect x={s < 0 ? 34 : -46} y={-3} width={12} height={6} fill="#6d5fd6" />
        </g>
      ))}
      <motion.g animate={aktif ? { scaleY: [1, 0.94, 1.04, 1], scaleX: [1, 1.05, 0.97, 1] } : { y: [0, -3, 0] }} transition={aktif ? { duration: 0.45, repeat: 2 } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
        <Benda x={0} y={0} r={58} palet={PALET.bool} jenis="polos" malam={0.55}>
          <Mata x={-20} y={-12} r={13} lirik={aktif ? 1 : -0.6} benih={2} />
          <Mata x={18} y={-12} r={13} lirik={aktif ? 1 : -0.6} benih={3} />
          <g transform="translate(0 26)">
            <rect x={-22} y={-11} width={44} height={22} rx={11} fill="#1a1046" />
            <Gir x={-8} y={0} r={6} gigi={7} warna="#c4b5fd" laju={aktif ? 0.6 : 8} />
            <Gir x={8} y={0} r={6} gigi={7} warna="#e5d6ff" laju={aktif ? 0.5 : 6} balik />
          </g>
        </Benda>
        <g transform="translate(62 -22) rotate(-28)">
          <path d="M0 -26 Q 26 0 0 26 Z" fill="#e5d6ff" />
          <path d="M0 -26 Q 16 0 0 26" fill="#b48cff" />
          <line x1={2} y1={0} x2={22} y2={0} stroke="#e5d6ff" strokeWidth={3} />
          <motion.circle cx={24} r={4} animate={{ fill: aktif ? ['#3cf2a0', '#ffffff', '#3cf2a0'] : '#7c55e0' }} transition={{ duration: 0.3, repeat: aktif ? Infinity : 0 }} />
        </g>
        <line x1={-20} y1={-56} x2={-28} y2={-80} stroke="#e5d6ff" strokeWidth={2.5} />
        <motion.circle cx={-28} cy={-82} r={4.5} fill="#ff3d6e" animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.1, repeat: Infinity }} />
      </motion.g>
      <g transform={`translate(0 ${PORTAL.y - 222})`}>
        <ellipse rx={34} ry={10} fill="#140c3f" />
        <motion.ellipse rx={34} ry={10} fill="none" stroke="#3cf2a0" strokeWidth={3} strokeDasharray="8 6" animate={{ strokeDashoffset: [0, -28] }} transition={{ duration: aktif ? 0.4 : 2.4, repeat: Infinity, ease: 'linear' }} />
        <motion.ellipse rx={40} ry={13} fill="none" stroke="#3cf2a0" strokeWidth={2} animate={{ opacity: aktif ? [0.8, 0.2, 0.8] : 0.15 }} transition={{ duration: 0.5, repeat: Infinity }} />
      </g>
      <Pil x={0} y={90} teks="print()" warna={warnaPil.magenta} arah="tengah" mono ekor="atas" />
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
  const x0 = 70, y0 = 96 + k * 64;
  return (
    <motion.g initial={{ x: -140, y: y0, opacity: 0 }}
      animate={masuk ? { x: [x0, (x0 + PORTAL.x) / 2 - lebar / 2, PORTAL.x - lebar / 2], y: [y0, 40, PORTAL.y - 12], scale: [1, 0.9, 0.15], opacity: [1, 1, 0] } : { x: x0, y: y0, scale: 1, opacity: 1 }}
      transition={masuk ? { duration: 1.05, delay: k * 0.22, ease: [0.5, 0, 0.3, 1] } : { type: 'spring', stiffness: 140, damping: 13, delay: k * 0.12 }}>
      <motion.g animate={{ y: [0, -4, 0], rotate: [-2, 2, -2] }} transition={{ duration: 2.6 + k * 0.4, repeat: Infinity, ease: 'easeInOut' }}>
        <rect x={-4} y={-4} width={lebar + 8} height={44} rx={22} fill={p[0]} opacity={0.25} />
        <rect width={lebar} height={36} rx={18} fill={p[0]} />
        <rect width={lebar * 0.45} height={36} rx={18} fill="#1c1653" opacity={0.22} />
        <rect x={lebar * 0.55} y={6} width={lebar * 0.32} height={6} rx={3} fill="#fff" opacity={0.45} />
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
