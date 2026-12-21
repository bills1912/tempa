/** Visual: print sebagai mesin cetak kecil. Argumen (kapsul berwarna sesuai type) terbang masuk corong, roda gigi
 * berputar, lalu teks keluar ke terminal. Skenario escape memecah string jadi ubin karakter; skenario comment
 * menunjukkan interpreter melewati baris berawalan #. */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { DefPanah, Gir, MONO, T, TerminalPy, warnaTipe } from './bersama';

type Arg = { teks: string; tipe: string };
type Ubin = { c: string; khusus?: string };
type BarisKode = { teks: string; status?: 'baca' | 'lewat' | 'jalan' };
type S = {
  args?: Arg[]; masuk?: boolean; sep?: string; end?: string; out: string[];
  ubin?: Ubin[]; sorot?: number; kode?: BarisKode[]; pindai?: number;
};

function Mesin({ aktif }: { aktif: boolean }) {
  return (
    <g transform="translate(400 210)">
      <motion.g animate={aktif ? { y: [0, -4, 0, -2, 0] } : { y: 0 }} transition={{ duration: 0.5, repeat: aktif ? 2 : 0 }}>
        {/* corong */}
        <path d="M-70 -120 L70 -120 L30 -70 L-30 -70 Z" fill="#7c3aed" />
        <path d="M-70 -120 L70 -120 L64 -112 L-64 -112 Z" fill="#a78bfa" />
        {/* badan */}
        <rect x={-80} y={-72} width={160} height={130} rx={26} fill="#4c1d95" />
        <rect x={-80} y={-72} width={160} height={30} rx={26} fill="#6d28d9" />
        <rect x={-62} y={-30} width={124} height={52} rx={14} fill="#1e1240" />
        <Gir x={-30} y={-4} r={14} warna="#a78bfa" laju={aktif ? 1 : 8} />
        <Gir x={4} y={-4} r={10} gigi={7} warna="#c4b5fd" laju={aktif ? 0.8 : 6} balik />
        <Gir x={34} y={-4} r={12} warna="#8b5cf6" laju={aktif ? 1.2 : 9} />
        <text textAnchor="middle" y={46} fontSize={15} fontWeight={900} fill="#ede9fe" fontFamily={MONO}>print()</text>
        {/* lampu */}
        <motion.circle cx={58} cy={-56} r={6} animate={{ fill: aktif ? ['#4ade80', '#bbf7d0', '#4ade80'] : '#334155' }} transition={{ duration: 0.4, repeat: aktif ? Infinity : 0 }} />
        {/* mulut keluar */}
        <rect x={80} y={-10} width={34} height={22} rx={6} fill="#6d28d9" />
      </motion.g>
    </g>
  );
}

function Gambar({ s, i }: { s: S; i: number }) {
  const n = s.args?.length ?? 0;
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <DefPanah />
      {s.args && (
        <>
          <motion.path d="M 514 210 C 560 210, 560 260, 600 262" stroke="#a78bfa" strokeWidth={4} strokeDasharray="2 10" strokeLinecap="round" fill="none"
            animate={{ strokeDashoffset: [0, -24] }} transition={{ duration: s.masuk ? 0.4 : 2, repeat: Infinity, ease: 'linear' }} opacity={0.7} />
          <Mesin aktif={!!s.masuk} />
          <AnimatePresence>
            {s.args.map((a, k) => {
              const lebar = Math.max(54, a.teks.length * 9.5 + 26);
              const x0 = 40, y0 = 70 + k * 62;
              const tujuan = { x: 400 - lebar / 2, y: 70 };
              return (
                <motion.g key={`${k}-${a.teks}`} initial={{ x: -120, y: y0, opacity: 0 }}
                  animate={s.masuk ? { x: [x0, 200, tujuan.x], y: [y0, 20, tujuan.y + 10], opacity: [1, 1, 0], scale: [1, 1, 0.4] } : { x: x0, y: y0, opacity: 1, scale: 1 }}
                  transition={s.masuk ? { duration: 1.2, delay: k * 0.25, ease: [0.45, 0, 0.25, 1] } : { type: 'spring', stiffness: 120, damping: 15, delay: k * 0.08 }}>
                  <rect width={lebar} height={38} rx={19} fill={warnaTipe(a.tipe)} />
                  <rect width={lebar} height={14} rx={7} fill="#fff" opacity={0.25} />
                  <text x={lebar / 2} y={25} textAnchor="middle" fontSize={14} fontWeight={900} fill="#15102a" fontFamily={MONO}>{a.teks}</text>
                  <text x={lebar / 2} y={52} textAnchor="middle" fontSize={9.5} fontWeight={800} fill={warnaTipe(a.tipe)} fontFamily={MONO}>{a.tipe}</text>
                </motion.g>
              );
            })}
          </AnimatePresence>
          {n > 0 && !s.masuk && <T x={40} y={50} ukuran={11} warna="#94a3b8">argumen →</T>}
          {(s.sep !== undefined || s.end !== undefined) && (
            <g transform="translate(300 330)">
              {s.sep !== undefined && <g><rect width={98} height={30} rx={10} fill="#0f172a" stroke="#f59e0b" /><T x={49} y={20} tengah mono ukuran={12} warna="#fbbf24">sep={JSON.stringify(s.sep)}</T></g>}
              {s.end !== undefined && <g transform="translate(108 0)"><rect width={98} height={30} rx={10} fill="#0f172a" stroke="#22d3ee" /><T x={49} y={20} tengah mono ukuran={12} warna="#67e8f9">end={JSON.stringify(s.end)}</T></g>}
            </g>
          )}
        </>
      )}

      {s.ubin && (
        <g transform="translate(40 120)">
          <T x={0} y={-30} ukuran={11} warna="#94a3b8">isi string, karakter demi karakter</T>
          {s.ubin.map((u, k) => {
            const on = s.sorot === k;
            const x = (k % 14) * 34, y = Math.floor(k / 14) * 54;
            return (
              <g key={k} transform={`translate(${x} ${y})`}>
                <motion.g initial={{ y: -30, opacity: 0 }} animate={{ y: on ? -8 : 0, opacity: 1, scale: on ? 1.15 : 1 }} transition={{ delay: k * 0.03 }}>
                  <rect width={30} height={40} rx={8} fill={u.khusus ? (on ? '#f59e0b' : '#78350f') : '#1e293b'} stroke={on ? '#fde68a' : '#ffffff22'} />
                  <text x={15} y={u.khusus ? 18 : 26} textAnchor="middle" fontSize={u.khusus ? 12 : 16} fontWeight={900} fill={u.khusus ? '#fff7ed' : '#e2e8f0'} fontFamily={MONO}>{u.c === ' ' ? '␣' : u.c}</text>
                  {u.khusus && <text x={15} y={33} textAnchor="middle" fontSize={8.5} fontWeight={800} fill="#fde68a">{u.khusus}</text>}
                </motion.g>
              </g>
            );
          })}
        </g>
      )}

      {s.kode && (
        <g transform="translate(40 60)">
          {s.kode.map((b, k) => (
            <g key={k} transform={`translate(0 ${k * 44})`}>
              <motion.rect width={440} height={36} rx={10} initial={false} animate={{ fill: b.status === 'lewat' ? '#1e293b' : b.status === 'jalan' ? '#14532d' : '#111735', opacity: b.status === 'lewat' ? 0.55 : 1 }} stroke="#ffffff1a" />
              <text x={14} y={23} fontSize={13} fontFamily={MONO} fontWeight={700} fill={b.teks.trim().startsWith('#') ? '#7b8394' : '#e8ebf5'} fontStyle={b.teks.trim().startsWith('#') ? 'italic' : undefined}>{b.teks}</text>
              {b.status === 'lewat' && <motion.g initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}><rect x={346} y={7} width={84} height={22} rx={11} fill="#334155" /><T x={388} y={22} tengah ukuran={10.5} warna="#cbd5e1">dilewati</T></motion.g>}
              {b.status === 'jalan' && <motion.g initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}><rect x={346} y={7} width={84} height={22} rx={11} fill="#22c55e" /><T x={388} y={22} tengah ukuran={10.5} warna="#052e16">dijalankan</T></motion.g>}
            </g>
          ))}
          {s.pindai !== undefined && (
            <motion.g initial={false} animate={{ y: s.pindai * 44 }} transition={{ type: 'spring', stiffness: 90, damping: 15 }}>
              <rect x={-8} y={-4} width={456} height={44} rx={12} fill="none" stroke="var(--a-300)" strokeWidth={2.5} />
              <motion.rect x={-8} y={-4} width={6} height={44} rx={3} fill="var(--a-300)" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />
            </motion.g>
          )}
        </g>
      )}

      <foreignObject x={530} y={s.kode ? 60 : 250} width={250} height={s.kode ? 200 : 170}>
        <TerminalPy baris={s.out} />
      </foreignObject>
      <AnimatePresence>
        {s.masuk && (
          <motion.g key={`kertas-${i}`} initial={{ x: 515, y: 205, opacity: 0, scaleX: 0 }} animate={{ x: 530, y: 205, opacity: [0, 1, 0], scaleX: 1 }} transition={{ duration: 1.4, delay: 0.9 }}>
            <rect width={60} height={18} rx={4} fill="#f8fafc" />
            <rect x={8} y={6} width={40} height={3} rx={1.5} fill="#94a3b8" />
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  );
}

const A = (teks: string, tipe = 'str'): Arg => ({ teks, tipe });

function skPrint(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: '`print` adalah **function bawaan**: apa pun yang dimasukkan di dalam kurung (argumen) akan ditampilkan di layar. Di sini argumennya satu string.', s: { args: [A('"Halo, Tempa!"')], out: [] } },
    { baris: [1], kata: 'Argumen masuk corong, mesin bekerja, dan teksnya keluar di terminal **tanpa tanda kutip**. Tanda kutip hanya penanda awal-akhir string di kode.', mood: 'bangga', efek: 'percik', s: { args: [A('"Halo, Tempa!"')], masuk: true, out: ['Halo, Tempa!'] } },
    { baris: [2], kata: 'Argumen boleh lebih dari satu, dipisah koma, dan type-nya boleh berbeda: string, int, float.', mood: 'mikir', s: { args: [A('"Umur:"'), A('17', 'int'), A('1.5', 'float')], out: ['Halo, Tempa!'] } },
    { baris: [2], kata: 'Secara default `print` menaruh **satu spasi** di antara argumen, lalu pindah baris di akhir.', efek: 'percik', s: { args: [A('"Umur:"'), A('17', 'int'), A('1.5', 'float')], masuk: true, out: ['Halo, Tempa!', 'Umur: 17 1.5'] } },
    { baris: [3], kata: 'Parameter `sep` mengganti pemisah antar-argumen, dan `end` mengganti akhiran baris (bawaan `"\\n"`).', mood: 'mikir', s: { args: [A('"a"'), A('"b"'), A('"c"')], sep: '-', end: '!\n', out: ['Halo, Tempa!', 'Umur: 17 1.5'] } },
    { baris: [3], kata: 'Hasilnya `a-b-c!`. `sep` dan `end` adalah **keyword argument**: ditulis dengan nama agar jelas maksudnya.', mood: 'bangga', efek: 'sukses', s: { args: [A('"a"'), A('"b"'), A('"c"')], sep: '-', end: '!\n', masuk: true, out: ['Halo, Tempa!', 'Umur: 17 1.5', 'a-b-c!'] } },
  ];
  return { id: 'print', nama: 'print & argumen', kode: `print("Halo, Tempa!")
print("Umur:", 17, 1.5)
print("a", "b", "c", sep="-", end="!\\n")`, langkah: L };
}

function skEscape(): Skenario<S> {
  const ubin: Ubin[] = [...'Halo'].map((c): Ubin => ({ c })).concat([{ c: '\\n', khusus: 'baris baru' }], [...'Dunia'].map((c) => ({ c })), [{ c: '\\t', khusus: 'tab' }], [...'"OK"'].map((c) => ({ c })));
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'String disimpan sebagai **deretan karakter**. Garis miring terbalik `\\` memulai *escape sequence*: dua karakter di kode yang mewakili satu karakter khusus.', s: { ubin, out: [] } },
    { baris: [1], kata: '`\\n` hanya **satu** karakter: perintah "pindah baris". Lihat ubin oranye.', mood: 'kaget', s: { ubin, sorot: 4, out: [] } },
    { baris: [1], kata: '`\\t` juga satu karakter: tab, loncatan ke kolom berikutnya.', mood: 'mikir', s: { ubin, sorot: 10, out: [] } },
    { baris: [1], kata: 'Saat dicetak, `\\n` membuat "Dunia" turun ke baris kedua, dan tab memberi jarak lebar.', mood: 'bangga', efek: 'percik', s: { ubin, out: ['Halo', 'Dunia\t"OK"'] } },
    { baris: [2], kata: 'Tanda kutip ganda di dalam string berkutip ganda bisa ditulis `\\"`, atau cukup pakai kutip tunggal di luar. Untuk garis miringnya sendiri tulis `\\\\`.', s: { ubin, out: ['Halo', 'Dunia\t"OK"', 'C:\\data'] } },
  ];
  return { id: 'escape', nama: 'escape sequence', kode: `print("Halo\\nDunia\\t\\"OK\\"")
print("C:\\\\data")`, langkah: L };
}

function skKomentar(): Skenario<S> {
  const baris = ['# Program menghitung luas', 'panjang = 8', 'lebar = 5  # dalam meter', '# print("debug")', 'print(panjang * lebar)'];
  const kode = (st: (BarisKode['status'])[]) => baris.map((t, k) => ({ teks: t, status: st[k] }));
  const L: Langkah<S>[] = [
    { kata: 'Interpreter Python membaca kode **dari atas ke bawah**, satu baris per satu baris.', siapa: 'cek', s: { kode: kode([]), pindai: 0, out: [] } },
    { baris: [1], kata: 'Baris yang diawali `#` adalah **comment**: catatan untuk manusia. Interpreter langsung melewatinya.', siapa: 'cek', mood: 'jelas', s: { kode: kode(['lewat']), pindai: 0, out: [] } },
    { baris: [2], kata: '`panjang = 8` dijalankan.', siapa: 'cek', s: { kode: kode(['lewat', 'jalan']), pindai: 1, out: [] } },
    { baris: [3], kata: 'Comment juga boleh di **akhir baris**: kode sebelum `#` tetap jalan, sisanya diabaikan.', siapa: 'cek', s: { kode: kode(['lewat', 'jalan', 'jalan']), pindai: 2, out: [] } },
    { baris: [4], kata: 'Trik umum: menonaktifkan baris sementara dengan menaruh `#` di depannya ("comment out").', mood: 'mikir', s: { kode: kode(['lewat', 'jalan', 'jalan', 'lewat']), pindai: 3, out: [] } },
    { baris: [5], kata: 'Baris terakhir mencetak 40. Comment yang baik menjelaskan **kenapa**, bukan mengulang apa yang sudah jelas dari kode.', mood: 'bangga', efek: 'sukses', s: { kode: kode(['lewat', 'jalan', 'jalan', 'lewat', 'jalan']), pindai: 4, out: ['40'] } },
  ];
  return { id: 'comment', nama: 'comment', kode: baris.join('\n'), langkah: L };
}

const DAFTAR = [skPrint(), skEscape(), skKomentar()];

export default function Cetak({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py judul="Mesin print: dari kode ke layar" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
