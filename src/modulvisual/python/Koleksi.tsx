/** Visual: koleksi. list = kereta gerbong ber-index (positif & negatif); slicing = jendela yang menyorot potongan;
 * sort = gerbong bertukar tempat; tuple = kapsul tersegel; enumerate/zip = resleting; dict = loker berlabel key yang
 * dicari dengan sinar hash; set = gelembung yang menyatu bila kembar + diagram Venn; method teks = rantai perubahan. */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { MONO, T, TerminalPy, warnaTipe } from './bersama';

type Gerbong = { id: string; nilai: string; tipe?: string; st?: 'pilih' | 'redup' | 'baru' };
type Loker = { kunci: string; nilai: string; st?: 'cari' | 'baru' | 'ubah' };
type S = {
  gerbong?: Gerbong[]; nama?: string; jendela?: { dari: number; sampai: number; langkah?: number }; tinggi?: boolean;
  kapsul?: { isi: string[]; tolak?: boolean };
  resleting?: { kiri: string[]; kanan: string[]; n: number; judul: string; nomor?: boolean };
  loker?: Loker[]; sinar?: string; hilang?: boolean;
  gelembung?: { a: string[]; b?: string[]; mode?: 'gabung' | 'irisan' | 'selisih'; dup?: string };
  rantai?: { teks: string; method?: string }[];
  out: string[];
};

const GX = (k: number) => 50 + k * 80;
function Kereta({ s }: { s: S }) {
  const g = s.gerbong!;
  const n = g.length;
  return (
    <g>
      {s.nama && <g transform="translate(50 92)"><rect x={-4} y={-18} width={s.nama.length * 9 + 24} height={28} rx={9} fill="#f6efe2" /><text x={8} y={1} fontSize={13} fontWeight={900} fill="#1f1530" fontFamily={MONO}>{s.nama}</text></g>}
      {/* rel */}
      <line x1={30} y1={300} x2={GX(n) + 10} y2={300} stroke="#475569" strokeWidth={4} />
      {Array.from({ length: Math.max(n + 1, 2) * 3 }, (_, k) => <rect key={k} x={34 + k * 27} y={296} width={14} height={10} rx={2} fill="#334155" />)}
      {/* lokomotif */}
      <motion.g initial={false} animate={{ x: GX(n) }} transition={{ type: 'spring', stiffness: 80, damping: 14 }}>
        <g transform="translate(0 216)">
          <rect width={64} height={64} rx={14} fill="#ef4444" />
          <rect x={30} y={-22} width={16} height={26} rx={4} fill="#b91c1c" />
          <rect x={8} y={10} width={26} height={22} rx={5} fill="#fecaca" />
          <circle cx={16} cy={72} r={10} fill="#1e293b" /><circle cx={48} cy={72} r={10} fill="#1e293b" />
          <motion.circle cx={38} cy={-30} r={7} fill="#e2e8f0" animate={{ cy: [-30, -60], opacity: [0.7, 0], r: [6, 14] }} transition={{ duration: 1.6, repeat: Infinity }} />
        </g>
      </motion.g>
      <AnimatePresence>
        {g.map((b, k) => {
          const h = s.tinggi ? 30 + Number(b.nilai) * 1.6 : 64;
          const w = warnaTipe(b.tipe ?? 'int');
          return (
            <motion.g key={b.id} initial={{ x: GX(n) + 120, y: 0, opacity: 0 }} animate={{ x: GX(k), y: b.st === 'pilih' ? -16 : 0, opacity: b.st === 'redup' ? 0.3 : 1 }} exit={{ y: -140, opacity: 0, rotate: 20, transition: { duration: 0.6 } }}
              transition={{ type: 'spring', stiffness: 80, damping: 14 }}>
              <g transform={`translate(0 ${280 - h})`}>
                <rect width={70} height={h} rx={12} fill={w} />
                <rect width={70} height={12} rx={6} fill="#fff" opacity={0.25} />
                <text x={35} y={h / 2 + 6} textAnchor="middle" fontSize={b.nilai.length > 5 ? 12 : 16} fontWeight={900} fill="#15102a" fontFamily={MONO}>{b.nilai}</text>
                <circle cx={16} cy={h + 8} r={9} fill="#1e293b" /><circle cx={54} cy={h + 8} r={9} fill="#1e293b" />
              </g>
              <text x={35} y={330} textAnchor="middle" fontSize={12} fontWeight={900} fill="#c4b5fd" fontFamily={MONO}>{k}</text>
              <text x={35} y={348} textAnchor="middle" fontSize={11} fontWeight={800} fill="#64748b" fontFamily={MONO}>{k - n}</text>
            </motion.g>
          );
        })}
      </AnimatePresence>
      <T x={14} y={331} ukuran={9.5} warna="#c4b5fd">index</T>
      <T x={14} y={349} ukuran={9.5} warna="#64748b">neg</T>
      {s.jendela && (
        <motion.g initial={false} animate={{ x: GX(s.jendela.dari) - 8 }} transition={{ type: 'spring', stiffness: 90, damping: 15 }}>
          <motion.rect y={140} height={220} rx={16} fill="#fde68a" fillOpacity={0.08} stroke="#fde68a" strokeWidth={3} strokeDasharray="8 6" initial={false} animate={{ width: Math.max(0, (s.jendela.sampai - s.jendela.dari) * 80 - 4) }} />
          <text x={6} y={132} fontSize={13} fontWeight={900} fill="#fde68a" fontFamily={MONO}>[{s.jendela.dari}:{s.jendela.sampai}{s.jendela.langkah ? `:${s.jendela.langkah}` : ''}]</text>
        </motion.g>
      )}
    </g>
  );
}

function Kapsul({ k }: { k: NonNullable<S['kapsul']> }) {
  const w = k.isi.length * 86 + 40;
  return (
    <g transform={`translate(${290 - w / 2} 160)`}>
      <motion.g animate={k.tolak ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }} transition={{ duration: 0.5 }}>
        <rect width={w} height={110} rx={55} fill="#0c4a6e" stroke="#38bdf8" strokeWidth={3} />
        <rect x={10} y={8} width={w - 20} height={26} rx={13} fill="#fff" opacity={0.12} />
        {k.isi.map((v, j) => (
          <g key={j} transform={`translate(${40 + j * 86} 30)`}>
            <rect width={70} height={50} rx={14} fill={warnaTipe(/"/.test(v) ? 'str' : /\./.test(v) ? 'float' : 'int')} />
            <text x={35} y={31} textAnchor="middle" fontSize={15} fontWeight={900} fill="#15102a" fontFamily={MONO}>{v}</text>
            <text x={35} y={70} textAnchor="middle" fontSize={11} fontWeight={800} fill="#7dd3fc" fontFamily={MONO}>{j}</text>
          </g>
        ))}
        <g transform={`translate(${w - 10} 10)`}>
          <circle r={18} fill={k.tolak ? '#f43f5e' : '#0ea5e9'} />
          <rect x={-7} y={-2} width={14} height={11} rx={2} fill="#fff" />
          <path d="M-4 -2 V-6 A4 4 0 0 1 4 -6 V-2" stroke="#fff" strokeWidth={2.4} fill="none" />
        </g>
      </motion.g>
      <text x={w / 2} y={140} textAnchor="middle" fontSize={11} fontWeight={800} fill="#7dd3fc">tuple: tersegel, isinya tidak bisa diganti</text>
    </g>
  );
}

function Resleting({ r }: { r: NonNullable<S['resleting']> }) {
  return (
    <g>
      <T x={40} y={60} ukuran={11} warna="#94a3b8">{r.judul}</T>
      {r.kiri.map((v, k) => {
        const jadi = k < r.n;
        return (
          <g key={`a${k}`}>
            <motion.g initial={false} animate={{ x: 60 + k * 96, y: jadi ? 260 : 110 }} transition={{ type: 'spring', stiffness: 90, damping: 14, delay: jadi ? 0 : 0 }}>
              <rect width={84} height={40} rx={12} fill={r.nomor ? '#a78bfa' : '#60a5fa'} />
              <text x={42} y={26} textAnchor="middle" fontSize={14} fontWeight={900} fill="#15102a" fontFamily={MONO}>{v}</text>
            </motion.g>
          </g>
        );
      })}
      {r.kanan.map((v, k) => {
        const jadi = k < r.n;
        return (
          <motion.g key={`b${k}`} initial={false} animate={{ x: 60 + k * 96, y: jadi ? 302 : 180 }} transition={{ type: 'spring', stiffness: 90, damping: 14 }}>
            <rect width={84} height={40} rx={12} fill="#34d399" />
            <text x={42} y={26} textAnchor="middle" fontSize={14} fontWeight={900} fill="#15102a" fontFamily={MONO}>{v}</text>
          </motion.g>
        );
      })}
      {Array.from({ length: r.n }, (_, k) => (
        <g key={`kur${k}`} transform={`translate(${52 + k * 96} 250)`}><motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}>
          <rect width={100} height={102} rx={18} fill="none" stroke="#fde68a" strokeWidth={2.5} />
          <text x={-2} y={10} fontSize={20} fontWeight={900} fill="#fde68a" fontFamily={MONO}>(</text>
          <text x={92} y={10} fontSize={20} fontWeight={900} fill="#fde68a" fontFamily={MONO}>)</text>
        </motion.g></g>
      ))}
      {r.n > 0 && <motion.path d={`M 40 236 H ${60 + r.n * 96}`} stroke="#fde68a" strokeWidth={3} strokeDasharray="2 8" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />}
    </g>
  );
}

function Lemari({ s }: { s: S }) {
  const l = s.loker!;
  return (
    <g transform="translate(40 70)">
      {l.map((b, k) => {
        const x = (k % 3) * 160, y = Math.floor(k / 3) * 120;
        const cari = b.st === 'cari';
        return (
          <motion.g key={b.kunci} initial={{ opacity: 0, y: y - 30, x }} animate={{ opacity: 1, y, x }} transition={{ type: 'spring', stiffness: 120, damping: 14 }}>
            <rect width={146} height={104} rx={14} fill="#1e293b" stroke={cari ? '#fde68a' : b.st === 'baru' ? '#34d399' : b.st === 'ubah' ? '#f472b6' : '#ffffff22'} strokeWidth={cari || b.st ? 3 : 1} />
            <rect x={10} y={10} width={126} height={26} rx={8} fill="#f6efe2" />
            <text x={73} y={28} textAnchor="middle" fontSize={13} fontWeight={900} fill="#1f1530" fontFamily={MONO}>{b.kunci}</text>
            <motion.g animate={{ rotateY: cari ? 0 : 0 }}>
              <rect x={20} y={46} width={106} height={46} rx={10} fill={warnaTipe(/"/.test(b.nilai) ? 'str' : 'int')} opacity={cari ? 1 : 0.85} />
              <motion.text key={b.nilai} x={73} y={75} textAnchor="middle" fontSize={15} fontWeight={900} fill="#15102a" fontFamily={MONO} initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{b.nilai}</motion.text>
            </motion.g>
            <circle cx={132} cy={66} r={4} fill="#94a3b8" />
          </motion.g>
        );
      })}
      {s.sinar !== undefined && (() => {
        const k = l.findIndex((b) => b.st === 'cari');
        const tx = k >= 0 ? (k % 3) * 160 + 73 : 520, ty = k >= 0 ? Math.floor(k / 3) * 120 + 50 : 140;
        return (
          <g>
            <g transform="translate(40 300)"><rect x={-14} y={-18} width={(s.sinar.length + 6) * 8.6 + 24} height={34} rx={12} fill="#422006" stroke="#fbbf24" /><text x={0} y={4} fontSize={13} fontWeight={900} fill="#fde68a" fontFamily={MONO}>hash({s.sinar})</text></g>
            <motion.path d={`M 60 280 Q ${(60 + tx) / 2} 360 ${tx} ${ty + 54}`} stroke={s.hilang ? '#f43f5e' : '#fde68a'} strokeWidth={4} fill="none" strokeDasharray="6 6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
            {s.hilang && <g transform="translate(430 330)"><motion.g initial={{ scale: 0 }} animate={{ scale: 1 }}><rect x={-70} y={-18} width={140} height={34} rx={10} fill="#7f1d1d" stroke="#f87171" /><text textAnchor="middle" y={4} fontSize={13} fontWeight={900} fill="#fecaca" fontFamily={MONO}>KeyError</text></motion.g></g>}
          </g>
        );
      })()}
    </g>
  );
}

function Gelembung({ g }: { g: NonNullable<S['gelembung']> }) {
  const A = new Set(g.a), B = new Set(g.b ?? []);
  const semua = [...new Set([...g.a, ...(g.b ?? [])])];
  const isi = (v: string) => (A.has(v) && B.has(v) ? 'irisan' : A.has(v) ? 'a' : 'b');
  const hidup = (v: string) => !g.mode || (g.mode === 'gabung') || (g.mode === 'irisan' ? isi(v) === 'irisan' : isi(v) === 'a');
  const pos: Record<string, number> = { a: 0, irisan: 0, b: 0 };
  return (
    <g>
      <motion.circle cx={g.b ? 210 : 270} cy={220} r={140} fill="#2dd4bf" fillOpacity={g.mode && g.mode !== 'irisan' ? 0.18 : 0.08} stroke="#2dd4bf" strokeWidth={2} initial={false} animate={{ cx: g.b ? 210 : 270 }} />
      {g.b && <motion.circle cx={360} cy={220} r={140} fill="#f472b6" fillOpacity={g.mode === 'gabung' ? 0.18 : 0.08} stroke="#f472b6" strokeWidth={2} initial={{ opacity: 0, cx: 500 }} animate={{ opacity: 1, cx: 360 }} />}
      {g.b && <><T x={120} y={70} ukuran={13} warna="#5eead4" mono>a</T><T x={450} y={70} ukuran={13} warna="#f9a8d4" mono>b</T></>}
      {semua.map((v) => {
        const zona = g.b ? isi(v) : 'a';
        const n = pos[zona]!++;
        const x = (g.b ? (zona === 'a' ? 140 : zona === 'b' ? 430 : 285) : 220 + (n % 3) * 70 - 70) + (g.b ? (n % 2) * 40 - 20 : 70);
        const y = 150 + (g.b ? n * 52 : Math.floor(n / 3) * 70);
        return (
          <motion.g key={v} initial={{ x, y: y + 40, opacity: 0 }} animate={{ x, y, opacity: hidup(v) ? 1 : 0.15 }} transition={{ type: 'spring', stiffness: 100, damping: 13 }}>
            <motion.g animate={{ y: [0, -5, 0] }} transition={{ duration: 2.4 + v.length * 0.2, repeat: Infinity }}>
              <circle r={24} fill="#0f172a" stroke={zona === 'irisan' ? '#fde68a' : zona === 'a' ? '#5eead4' : '#f9a8d4'} strokeWidth={2.5} />
              <ellipse cx={-8} cy={-10} rx={7} ry={4} fill="#fff" opacity={0.3} />
              <text textAnchor="middle" y={5} fontSize={12} fontWeight={900} fill="#e8ebf5" fontFamily={MONO}>{v}</text>
            </motion.g>
          </motion.g>
        );
      })}
      {g.dup && (
        <motion.g initial={{ x: 120, y: 360, opacity: 1 }} animate={{ x: 220, y: 150, opacity: 0, scale: 0.3 }} transition={{ duration: 1.4 }}>
          <circle r={24} fill="#0f172a" stroke="#f43f5e" strokeWidth={2.5} />
          <text textAnchor="middle" y={5} fontSize={12} fontWeight={900} fill="#fecaca" fontFamily={MONO}>{g.dup}</text>
        </motion.g>
      )}
    </g>
  );
}

function Rantai({ r }: { r: NonNullable<S['rantai']> }) {
  return (
    <g transform="translate(40 50)">
      {r.map((b, k) => (
        <motion.g key={k} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <g transform={`translate(0 ${k * 78})`}>
            {k > 0 && <line x1={30} y1={-36} x2={30} y2={0} stroke="#64748b" strokeWidth={3} strokeDasharray="4 4" />}
            {b.method && <g transform="translate(46 -30)"><rect width={b.method.length * 8.4 + 20} height={24} rx={12} fill="#7c3aed" /><text x={10} y={16} fontSize={12} fontWeight={900} fill="#f5f3ff" fontFamily={MONO}>{b.method}</text></g>}
            <rect width={480} height={40} rx={12} fill={k === r.length - 1 ? '#064e3b' : '#111735'} stroke={k === r.length - 1 ? '#34d399' : '#ffffff1a'} />
            <text x={14} y={26} fontSize={15} fontWeight={800} fill="#a7f3d0" fontFamily={MONO} style={{ whiteSpace: 'pre' }}>{b.teks}</text>
          </g>
        </motion.g>
      ))}
    </g>
  );
}

function Gambar({ s }: { s: S }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      {s.gerbong && <Kereta s={s} />}
      {s.kapsul && <Kapsul k={s.kapsul} />}
      {s.resleting && <Resleting r={s.resleting} />}
      {s.loker && <Lemari s={s} />}
      {s.gelembung && <Gelembung g={s.gelembung} />}
      {s.rantai && <Rantai r={s.rantai} />}
      <foreignObject x={560} y={s.gerbong ? 20 : 290} width={225} height={140}>
        <TerminalPy baris={s.out} />
      </foreignObject>
    </svg>
  );
}

const G = (id: string, nilai: string, st?: Gerbong['st'], tipe = 'str'): Gerbong => ({ id, nilai, st, tipe });

function skList(): Skenario<S> {
  const a = G('a', '"apel"'), b = G('b', '"mangga"'), c = G('c', '"jeruk"'), d = G('d', '"kiwi"');
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'list = kereta gerbong berurutan. Setiap gerbong punya **index** mulai dari **0**, dan index negatif dari belakang (-1 = terakhir).', s: { gerbong: [a, b, c], nama: 'buah', out: [] } },
    { baris: [2], kata: '`buah[0]` mengambil gerbong pertama, `buah[-1]` yang terakhir.', efek: 'percik', s: { gerbong: [{ ...a, st: 'pilih' }, b, { ...c, st: 'pilih' }], nama: 'buah', out: ['apel jeruk'] } },
    { baris: [3], kata: '`append` menyambung gerbong baru di **ujung**. list bisa diubah (*mutable*): objeknya sama, isinya bertambah.', efek: 'percik', s: { gerbong: [a, b, c, { ...d, st: 'baru' }], nama: 'buah', out: ['apel jeruk'] } },
    { baris: [4], kata: '`buah[1] = "nanas"` mengganti isi gerbong index 1.', s: { gerbong: [a, { ...G('b2', '"nanas"'), st: 'pilih' }, c, d], nama: 'buah', out: ['apel jeruk'] } },
    { baris: [5], kata: '`pop()` melepas gerbong terakhir dan mengembalikannya. `len(buah)` sekarang 3.', mood: 'kaget', s: { gerbong: [a, G('b2', '"nanas"'), c], nama: 'buah', out: ['apel jeruk', 'kiwi 3'] } },
    { baris: [6], kata: '`buah[5]` tidak ada gerbongnya → `IndexError`. Index terbesar selalu `len - 1`.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { gerbong: [a, G('b2', '"nanas"'), c], nama: 'buah', out: ['apel jeruk', 'kiwi 3', 'IndexError: list index out of range'] } },
  ];
  return { id: 'list', nama: 'list', kode: `buah = ["apel", "mangga", "jeruk"]
print(buah[0], buah[-1])
buah.append("kiwi")
buah[1] = "nanas"
print(buah.pop(), len(buah))
buah[5]  # IndexError`, langkah: L };
}

function skSlice(): Skenario<S> {
  const v = [40, 12, 55, 23, 70, 31];
  const awal = v.map((x, k) => G(`n${k}`, String(x), undefined, 'int'));
  const urut = [...v].map((x, k) => ({ x, k })).sort((p, q) => p.x - q.x).map(({ x, k }) => G(`n${k}`, String(x), undefined, 'int'));
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Enam nilai. Slicing `a[mulai:berhenti]` mengambil potongan: **mulai ikut, berhenti tidak**.', s: { gerbong: awal, nama: 'nilai', tinggi: true, out: [] } },
    { baris: [2], kata: '`nilai[1:4]` → index 1, 2, 3. Jendela kuning menyorotnya. Hasilnya **list baru**, aslinya tidak berubah.', efek: 'percik', s: { gerbong: awal.map((g, k) => ({ ...g, st: k >= 1 && k < 4 ? 'pilih' : 'redup' })), nama: 'nilai', tinggi: true, jendela: { dari: 1, sampai: 4 }, out: ['[12, 55, 23]'] } },
    { baris: [3], kata: 'Langkah ketiga = lompatan: `nilai[::2]` ambil setiap gerbong kedua dari awal sampai akhir.', s: { gerbong: awal.map((g, k) => ({ ...g, st: k % 2 === 0 ? 'pilih' : 'redup' })), nama: 'nilai', tinggi: true, jendela: { dari: 0, sampai: 6, langkah: 2 }, out: ['[12, 55, 23]', '[40, 55, 70]'] } },
    { baris: [4], kata: '`nilai[-2:]` = dua terakhir. Bagian yang dikosongkan berarti "dari awal" atau "sampai akhir".', s: { gerbong: awal.map((g, k) => ({ ...g, st: k >= 4 ? 'pilih' : 'redup' })), nama: 'nilai', tinggi: true, jendela: { dari: 4, sampai: 6 }, out: ['[12, 55, 23]', '[40, 55, 70]', '[70, 31]'] } },
    { baris: [5], kata: '`sorted(nilai)` membuat list baru yang terurut: gerbong bertukar tempat dari kecil ke besar.', mood: 'kaget', efek: 'percik', s: { gerbong: urut, nama: 'sorted(nilai)', tinggi: true, out: ['[12, 55, 23]', '[40, 55, 70]', '[70, 31]', '[12, 23, 31, 40, 55, 70]'] } },
    { baris: [6], kata: '`reverse=True` membalik urutan. Bedanya dengan `nilai.sort()`: method itu **mengubah list aslinya** dan mengembalikan `None`.', mood: 'bangga', efek: 'sukses', s: { gerbong: [...urut].reverse(), nama: 'sorted(..., reverse=True)', tinggi: true, out: ['[12, 55, 23]', '[40, 55, 70]', '[70, 31]', '[12, 23, 31, 40, 55, 70]', '[70, 55, 40, 31, 23, 12]'] } },
  ];
  return { id: 'slice', nama: 'slicing & sorting', kode: `nilai = [40, 12, 55, 23, 70, 31]
print(nilai[1:4])
print(nilai[::2])
print(nilai[-2:])
print(sorted(nilai))
print(sorted(nilai, reverse=True))`, langkah: L };
}

function skTuple(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'tuple ditulis dengan kurung biasa. Seperti list ia berurutan dan ber-index, tetapi **tersegel**: tidak bisa diubah (*immutable*).', s: { kapsul: { isi: ['3.59', '98.67'] }, out: [] } },
    { baris: [2], kata: 'Mengganti isi tuple ditolak dengan `TypeError`. Cocok untuk data yang memang satu paket tetap, seperti koordinat.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { kapsul: { isi: ['3.59', '98.67'], tolak: true }, out: ["TypeError: 'tuple' object does not support item assignment"] } },
    { baris: [3, 4], kata: '`enumerate` memasangkan setiap nilai dengan nomor urutnya, seperti resleting dengan gigi bernomor.', s: { resleting: { kiri: ['0', '1', '2'], kanan: ['"Ani"', '"Budi"', '"Cici"'], n: 0, judul: 'enumerate(nama)', nomor: true }, out: [] } },
    { baris: [3, 4], kata: 'Setiap putaran menghasilkan tuple `(nomor, nilai)` yang langsung dibongkar ke `i, n`.', efek: 'percik', s: { resleting: { kiri: ['0', '1', '2'], kanan: ['"Ani"', '"Budi"', '"Cici"'], n: 3, judul: 'enumerate(nama)', nomor: true }, out: ['0 Ani', '1 Budi', '2 Cici'] } },
    { baris: [6, 7], kata: '`zip` menutup resleting dua list: elemen yang posisinya sama dipasangkan. Berhenti di list **terpendek**.', s: { resleting: { kiri: ['"Ani"', '"Budi"', '"Cici"'], kanan: ['90', '75', '82'], n: 0, judul: 'zip(nama, skor)' }, out: ['0 Ani', '1 Budi', '2 Cici'] } },
    { baris: [6, 7], kata: 'Hasilnya pasangan `("Ani", 90)`, `("Budi", 75)`, `("Cici", 82)`.', mood: 'bangga', efek: 'sukses', s: { resleting: { kiri: ['"Ani"', '"Budi"', '"Cici"'], kanan: ['90', '75', '82'], n: 3, judul: 'zip(nama, skor)' }, out: ['0 Ani', '1 Budi', '2 Cici', 'Ani 90', 'Budi 75', 'Cici 82'] } },
  ];
  return { id: 'tuple', nama: 'tuple, enumerate, zip', kode: `titik = (3.59, 98.67)
titik[0] = 0  # TypeError
for i, n in enumerate(["Ani", "Budi", "Cici"]):
    print(i, n)

for n, s in zip(["Ani", "Budi", "Cici"], [90, 75, 82]):
    print(n, s)`, langkah: L };
}

function skDict(): Skenario<S> {
  const awal: Loker[] = [{ kunci: '"nama"', nilai: '"Dewi"' }, { kunci: '"kota"', nilai: '"Medan"' }, { kunci: '"umur"', nilai: '21' }];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'dict = lemari loker. Setiap loker diberi label **key** yang unik, isinya **value**.', s: { loker: awal, out: [] } },
    { baris: [2], kata: '`siswa["kota"]`: key di-*hash* menjadi alamat, sinar langsung menuju lokernya tanpa memeriksa satu per satu. Karena itu dict sangat cepat.', efek: 'percik', s: { loker: awal.map((l) => (l.kunci === '"kota"' ? { ...l, st: 'cari' } : l)), sinar: '"kota"', out: ['Medan'] } },
    { baris: [3], kata: 'Assign ke key yang **sudah ada** mengganti isinya.', s: { loker: awal.map((l) => (l.kunci === '"umur"' ? { ...l, nilai: '22', st: 'ubah' } : l)), out: ['Medan'] } },
    { baris: [4], kata: 'Assign ke key **baru** membuat loker baru.', efek: 'percik', s: { loker: [...awal.map((l) => (l.kunci === '"umur"' ? { ...l, nilai: '22' } : l)), { kunci: '"hobi"', nilai: '"catur"', st: 'baru' }], out: ['Medan'] } },
    { baris: [5], kata: 'Key yang tidak ada → `KeyError`.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { loker: [...awal.map((l) => (l.kunci === '"umur"' ? { ...l, nilai: '22' } : l)), { kunci: '"hobi"', nilai: '"catur"' }], sinar: '"email"', hilang: true, out: ['Medan', "KeyError: 'email'"] } },
    { baris: [6, 7, 8], kata: '`.get(key, cadangan)` lebih aman: mengembalikan cadangan bila key tidak ada. `.items()` memberi pasangan key-value untuk di-loop.', mood: 'bangga', efek: 'sukses', s: { loker: [...awal.map((l) => (l.kunci === '"umur"' ? { ...l, nilai: '22' } : l)), { kunci: '"hobi"', nilai: '"catur"' }], out: ['Medan', '-', 'nama Dewi', 'kota Medan', 'umur 22', 'hobi catur'] } },
  ];
  return { id: 'dict', nama: 'dict', kode: `siswa = {"nama": "Dewi", "kota": "Medan", "umur": 21}
print(siswa["kota"])
siswa["umur"] = 22
siswa["hobi"] = "catur"
siswa["email"]  # KeyError
print(siswa.get("email", "-"))
for k, v in siswa.items():
    print(k, v)`, langkah: L };
}

function skSet(): Skenario<S> {
  const a = ['"py"', '"sql"', '"r"'], b = ['"sql"', '"js"', '"py"', '"go"'];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'set = kumpulan gelembung **tanpa duplikat** dan tanpa urutan. `"py"` yang kedua langsung menyatu dengan yang pertama.', efek: 'percik', s: { gelembung: { a, dup: '"py"' }, out: ["{'py', 'sql', 'r'}"] } },
    { baris: [2, 3], kata: 'Dua set bisa dibandingkan seperti diagram Venn.', s: { gelembung: { a, b }, out: [] } },
    { baris: [3], kata: '`a & b` (irisan) = yang ada di keduanya.', efek: 'percik', s: { gelembung: { a, b, mode: 'irisan' }, out: ["{'py', 'sql'}"] } },
    { baris: [4], kata: '`a | b` (gabungan) = semuanya, tanpa duplikat.', s: { gelembung: { a, b, mode: 'gabung' }, out: ["{'py', 'sql'}", "{'py', 'sql', 'r', 'js', 'go'}"] } },
    { baris: [5], kata: '`a - b` (selisih) = yang hanya ada di `a`.', mood: 'bangga', efek: 'sukses', s: { gelembung: { a, b, mode: 'selisih' }, out: ["{'py', 'sql'}", "{'py', 'sql', 'r', 'js', 'go'}", "{'r'}"] } },
    { baris: [7, 8, 9], kata: 'Method string tidak mengubah teks aslinya (string juga immutable): setiap method mengembalikan **string baru**, jadi bisa dirantai.', mood: 'mikir', s: { rantai: [{ teks: '"  Belajar Python Seru  "' }, { teks: '"Belajar Python Seru"', method: '.strip()' }, { teks: '"belajar python seru"', method: '.lower()' }, { teks: "['belajar', 'python', 'seru']", method: '.split()' }, { teks: '"belajar-python-seru"', method: '"-".join(...)' }], out: ['belajar-python-seru'] } },
  ];
  return { id: 'set', nama: 'set & method teks', kode: `a = {"py", "sql", "r", "py"}
b = {"sql", "js", "py", "go"}
print(a & b)
print(a | b)
print(a - b)

teks = "  Belajar Python Seru  "
kata = teks.strip().lower().split()
print("-".join(kata))`, langkah: L };
}

const DAFTAR = [skList(), skSlice(), skTuple(), skDict(), skSet()];

export default function Koleksi({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py judul="Gudang koleksi Python" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
