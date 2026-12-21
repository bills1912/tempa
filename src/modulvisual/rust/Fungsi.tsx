/** Visual: function sebagai mesin — argumen masuk ke parameter, body menghitung, nilai keluar lewat `-> i32`.
 * Termasuk jebakan titik koma (statement menghasilkan `()`) dan type argumen yang salah. */
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Geser, PanggungLangkah, type Skenario } from '../Panggung';
import { GelembungError, TerminalMini, useLintasan } from './bersama';

type Fase = 'diam' | 'panggil' | 'masuk' | 'proses' | 'keluar' | 'simpan' | 'cetak' | 'gagal' | 'tolak-arg';
type S = { fase: Fase; layar: string; keluar: string[]; error?: { kode: string; teks: string }; hasil?: string; salah?: boolean };

function Roda({ x, y, r, putar, arah = 1, warna }: { x: number; y: number; r: number; putar: boolean; arah?: number; warna: string }) {
  const gigi = Math.round(r / 3.2);
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g animate={{ rotate: putar ? 360 * arah : 0 }} transition={putar ? { duration: 2.2, repeat: Infinity, ease: 'linear' } : { duration: 0.6 }}>
        {Array.from({ length: gigi }, (_, i) => <rect key={i} x={-4} y={-r - 6} width={8} height={10} rx={2} fill={warna} transform={`rotate(${(360 / gigi) * i})`} />)}
        <circle r={r} fill={warna} />
        <circle r={r * 0.45} fill="#141830" />
        <circle r={r * 0.18} fill={warna} />
      </motion.g>
    </g>
  );
}

function Bola({ x, y, teks, warna, tampil = true }: { x: number; y: number; teks: string; warna: string; tampil?: boolean }) {
  const lintas = useLintasan({ x, y }, 'busur', 1.15);
  return (
    <motion.g initial={false} animate={{ ...lintas.animate, opacity: tampil ? 1 : 0, scale: tampil ? 1 : 0.4 }} transition={{ ...lintas.transition, opacity: { duration: 0.4 }, scale: { duration: 0.4 } }}>
      <motion.g animate={{ rotate: [0, 360] }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}><circle r={26} fill="none" stroke={warna} strokeOpacity={0.35} strokeDasharray="4 6" /></motion.g>
      <circle r={22} fill={warna} stroke="#fff" strokeOpacity={0.4} strokeWidth={2} />
      <circle r={22} fill="url(#kilau-bola)" />
      <text textAnchor="middle" y={6} fontSize={teks.length > 3 ? 13 : 17} fontWeight={800} fill="#14101f" fontFamily="ui-monospace,monospace">{teks}</text>
    </motion.g>
  );
}

function Gambar({ s, p, l, salahType }: { s: S; p: number; l: number; salahType: boolean }) {
  const f = s.fase;
  const urut: Fase[] = ['diam', 'panggil', 'masuk', 'proses', 'keluar', 'simpan', 'cetak'];
  const k = urut.indexOf(f);
  const argMasuk = k >= 2 || f === 'gagal';
  const pos = (slot: number) => (f === 'tolak-arg' ? { x: 330 + slot * 80, y: 112 } : argMasuk ? { x: 362 + slot * 76, y: k >= 3 || f === 'gagal' ? 196 : 128 } : k >= 1 ? { x: 92 + slot * 58, y: 160 } : { x: 92 + slot * 58, y: 160 });
  const keluarPos = f === 'keluar' ? { x: 690, y: 330 } : k >= 5 ? { x: 128, y: 338 } : { x: 560, y: 300 };
  const tampilHasil = f === 'keluar' || k >= 5;
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <defs>
        <radialGradient id="kilau-bola" cx="35%" cy="30%" r="60%"><stop offset="0%" stopColor="#fff" stopOpacity={0.7} /><stop offset="60%" stopColor="#fff" stopOpacity={0} /></radialGradient>
        <linearGradient id="badan-mesin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#38406b" /><stop offset="100%" stopColor="#1d2240" /></linearGradient>
      </defs>
      {/* main */}
      <rect x={24} y={70} width={220} height={330} rx={22} fill="#ffffff08" stroke="#ffffff22" strokeDasharray="6 6" />
      <text x={40} y={98} fill="var(--a-300)" fontSize={14} fontWeight={800} fontFamily="ui-monospace,monospace">fn main</text>
      <text x={40} y={126} fill="#cbd2e4" fontSize={12.5} fontFamily="ui-monospace,monospace">luas({salahType ? '4.5' : p}, {l})</text>
      <rect x={70} y={300} width={118} height={76} rx={14} fill="#5a3a26" stroke={k >= 5 ? 'var(--a-300)' : '#ffffff22'} strokeWidth={k >= 5 ? 3 : 1.5} />
      <rect x={140 - 54} y={290} width={70} height={20} rx={10} fill="#f6efe2" />
      <text x={121} y={304} textAnchor="middle" fontSize={12} fontWeight={800} fill="#3b2416" fontFamily="ui-monospace,monospace">hasil</text>
      {/* mesin */}
      <motion.g animate={f === 'gagal' || f === 'tolak-arg' ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }} transition={{ duration: 0.5 }}>
        <rect x={290} y={150} width={330} height={230} rx={28} fill="url(#badan-mesin)" stroke={f === 'gagal' || f === 'tolak-arg' ? '#f43f5e' : '#ffffff33'} strokeWidth={2.5} />
        <text x={455} y={176} textAnchor="middle" fill="#ffd08a" fontSize={15} fontWeight={800} fontFamily="ui-monospace,monospace">fn luas(p: i32, l: i32) -&gt; i32</text>
        {/* corong parameter */}
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${362 + i * 76} 106)`}>
            <path d="M-34 0 L34 0 L16 44 L-16 44 Z" fill="#2c3358" stroke={f === 'tolak-arg' && i === 0 ? '#f43f5e' : '#7d97ff'} strokeWidth={2} />
            <text textAnchor="middle" y={-8} fill="#a8b8ff" fontSize={12} fontWeight={800} fontFamily="ui-monospace,monospace">{i === 0 ? 'p: i32' : 'l: i32'}</text>
          </g>
        ))}
        <Roda x={348} y={300} r={26} putar={f === 'proses'} warna="#8b93a7" />
        <Roda x={398} y={318} r={18} putar={f === 'proses'} arah={-1} warna="#b6a07a" />
        {/* layar body */}
        <rect x={430} y={226} width={168} height={70} rx={12} fill="#0b0e1c" stroke="#ffffff22" />
        <text x={442} y={246} fill="#6b7493" fontSize={10.5} fontFamily="ui-monospace,monospace">body</text>
        <AnimatePresence mode="wait">
          <motion.text key={s.layar} x={514} y={276} textAnchor="middle" fill={s.layar.includes('()') ? '#fb7185' : '#7ef0b4'} fontSize={20} fontWeight={800} fontFamily="ui-monospace,monospace"
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>{s.layar}</motion.text>
        </AnimatePresence>
        {/* corong keluar */}
        <path d="M620 300 L690 300 L690 352 L620 352 Z" fill="#2c3358" stroke="#7ef0b4" strokeWidth={2} />
        <text x={655} y={292} textAnchor="middle" fill="#7ef0b4" fontSize={12} fontWeight={800} fontFamily="ui-monospace,monospace">-&gt; i32</text>
        {/* lampu */}
        {[0, 1, 2].map((i) => (
          <motion.circle key={i} cx={322 + i * 18} cy={196} r={5} fill={f === 'gagal' || f === 'tolak-arg' ? '#f43f5e' : f === 'proses' ? '#7ef0b4' : '#ffffff33'}
            animate={f === 'proses' ? { opacity: [0.3, 1, 0.3] } : { opacity: 1 }} transition={{ duration: 0.6, repeat: f === 'proses' ? Infinity : 0, delay: i * 0.15 }} />
        ))}
      </motion.g>
      <Bola {...pos(0)} teks={salahType ? '4.5' : String(p)} warna={salahType ? '#fda4af' : '#ffd08a'} tampil={!(k >= 4) || f === 'gagal'} />
      <Bola {...pos(1)} teks={String(l)} warna="#ffd08a" tampil={!(k >= 4) || f === 'gagal'} />
      <Bola {...keluarPos} teks={s.hasil ?? ''} warna="#7ef0b4" tampil={tampilHasil && !!s.hasil} />
      <AnimatePresence>{s.error && <foreignObject x={150} y={14} width={500} height={60}><div className="flex justify-center"><GelembungError kode={s.error.kode} teks={s.error.teks} /></div></foreignObject>}</AnimatePresence>
      <foreignObject x={606} y={14} width={180} height={110}><TerminalMini baris={s.keluar} /></foreignObject>
    </svg>
  );
}

function skenario(p: number, l: number): Skenario<S>[] {
  const h = String(p * l);
  const kodeBenar = `fn luas(p: i32, l: i32) -> i32 {
    p * l
}

fn main() {
    let hasil = luas(${p}, ${l});
    println!("{hasil}");
}`;
  const dasar: S = { fase: 'diam', layar: 'p * l', keluar: [] };
  return [
    {
      id: 'return', nama: 'expression jadi return value', kode: kodeBenar,
      langkah: [
        { baris: [6], kata: `\`main\` memanggil \`luas(${p}, ${l})\`. Dua nilai disiapkan sebagai **argumen**.`, s: { ...dasar, fase: 'panggil' } },
        { baris: [1], kata: 'Argumen masuk ke corong **parameter** sesuai urutan: yang pertama menjadi `p`, yang kedua `l`. Compiler memastikan type-nya cocok dengan `i32`.', mood: 'jelas', efek: 'percik', s: { ...dasar, fase: 'masuk' } },
        { baris: [2], kata: `Body menghitung expression \`p * l\` → \`${p} * ${l}\` → \`${h}\`. Roda berputar, tidak ada yang dicetak di sini.`, mood: 'mikir', s: { ...dasar, fase: 'proses', layar: `${p} * ${l} = ${h}` } },
        { baris: [2, 3], kata: 'Baris terakhir body **tanpa titik koma** adalah expression, jadi nilainya otomatis menjadi **return value** dan keluar lewat corong `-> i32`.', mood: 'senang', efek: 'percik', s: { ...dasar, fase: 'keluar', layar: h, hasil: h } },
        { baris: [6], kata: `Nilai ${h} kembali ke \`main\` dan disimpan di variable \`hasil\`.`, mood: 'jelas', s: { ...dasar, fase: 'simpan', layar: h, hasil: h } },
        { baris: [7], kata: `\`println!\` mencetak ${h}. Coba geser nilai \`p\` dan \`l\` di atas panggung, lalu putar lagi.`, mood: 'bangga', efek: 'sukses', s: { ...dasar, fase: 'cetak', layar: h, hasil: h, keluar: [h] } },
      ],
    },
    {
      id: 'titikkoma', nama: 'jebakan titik koma',
      kode: kodeBenar.replace('    p * l\n', '    p * l;\n'),
      langkah: [
        { baris: [6], kata: 'Kode yang sama, hanya beda satu karakter: ada `;` setelah `p * l`.', s: { ...dasar, fase: 'panggil' } },
        { baris: [1], kata: 'Argumen masuk ke parameter seperti biasa.', s: { ...dasar, fase: 'masuk' } },
        { baris: [2], kata: 'Titik koma mengubah expression menjadi **statement**. Statement dikerjakan lalu nilainya dibuang; hasil body menjadi `()` (unit, "tidak ada nilai").', mood: 'kaget', s: { ...dasar, fase: 'proses', layar: `${p} * ${l};  → ()` } },
        { baris: [1, 2], siapa: 'cek', vonis: 'tolak', mood: 'kaget', efek: 'tolak', kata: 'Signature menjanjikan `-> i32`, tetapi body menghasilkan `()`. Janji dilanggar, program ditolak.', s: { ...dasar, fase: 'gagal', layar: '()', error: { kode: 'E0308', teks: 'mismatched types: expected `i32`, found `()`' } } },
        { baris: [2], siapa: 'cek', mood: 'jelas', kata: 'Compiler bahkan menyarankan: *remove this semicolon to return this value*. Hapus `;` di baris terakhir, atau tulis `return p * l;`.', s: { ...dasar, fase: 'proses', layar: 'p * l' } },
      ],
    },
    {
      id: 'type', nama: 'type argumen salah',
      kode: kodeBenar.replace(`luas(${p}, ${l})`, `luas(4.5, ${l})`),
      langkah: [
        { baris: [6], kata: 'Sekarang argumen pertama `4.5`, sebuah angka desimal (`f64`).', mood: 'mikir', s: { ...dasar, fase: 'panggil', salah: true } },
        { baris: [1, 6], siapa: 'cek', vonis: 'tolak', mood: 'kaget', efek: 'tolak', kata: 'Corong `p` hanya menerima `i32`. Rust tidak mengubah type diam-diam, jadi `4.5` ditolak di depan pintu.', s: { ...dasar, fase: 'tolak-arg', salah: true, error: { kode: 'E0308', teks: 'mismatched types: expected `i32`, found floating-point number' } } },
        { baris: [1], siapa: 'cek', mood: 'jelas', kata: 'Pilihannya: kirim bilangan bulat, atau ubah signature menjadi `p: f64` bila memang butuh desimal. Type parameter adalah kontrak yang dicek **sebelum** program jalan.', s: { ...dasar, fase: 'diam', salah: true } },
      ],
    },
  ];
}

export default function Fungsi({ skenario: awal }: { skenario?: string }) {
  const [p, setP] = useState(4);
  const [l, setL] = useState(3);
  const daftar = useMemo(() => skenario(p, l), [p, l]);
  return (
    <PanggungLangkah<S> judul="Function sebagai mesin: parameter masuk, return value keluar" skenario={daftar} awal={awal} kunci={`${p}-${l}`}
      kontrol={<div className="flex flex-wrap gap-4"><Geser label="p" nilai={p} min={1} max={9} ubah={setP} /><Geser label="l" nilai={l} min={1} max={9} ubah={setL} /></div>}
      Gambar={({ s }) => <Gambar s={s} p={p} l={l} salahType={!!s.salah} />} />
  );
}
