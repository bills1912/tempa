/** Visual: struct sebagai cetak biru → instance (Kapal::new, method &self / &mut self) dan
 * enum + match sebagai state machine lampu lalu lintas (lengkap dengan mobil yang lewat saat hijau). */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { TerminalMini } from './bersama';

type Lampu = 'Merah' | 'Kuning' | 'Hijau';
type S =
  | { jenis: 'struct'; instance: { nama: string; panjang: number; muatan: number } | null; sorot?: 'nama' | 'panjang' | 'muatan'; method?: string; mode?: 'baca' | 'tulis'; keluar: string[] }
  | { jenis: 'enum'; lampu: Lampu; lengan?: number; transisi?: string; keluar: string[] };

function GambarStruct({ s }: { s: Extract<S, { jenis: 'struct' }> }) {
  const bidang: [keyof NonNullable<typeof s.instance>, string][] = [['nama', 'String'], ['panjang', 'u32'], ['muatan', 'u32']];
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      {/* cetak biru */}
      <g transform="translate(36 60)">
        <rect width={300} height={220} rx={18} fill="#0f2747" stroke="#60a5fa" strokeWidth={2} />
        {Array.from({ length: 10 }, (_, i) => <line key={i} x1={0} x2={300} y1={20 + i * 20} y2={20 + i * 20} stroke="#60a5fa" strokeOpacity={0.12} />)}
        <text x={18} y={34} fill="#93c5fd" fontSize={12} fontWeight={900} letterSpacing={2}>CETAK BIRU · struct</text>
        <text x={18} y={64} fill="#e0f2fe" fontSize={18} fontWeight={900} fontFamily="ui-monospace,monospace">Kapal</text>
        {bidang.map(([f, t], i) => (
          <g key={f} transform={`translate(18 ${96 + i * 38})`}>
            <rect width={264} height={30} rx={8} fill="#ffffff08" stroke="#60a5fa55" strokeDasharray="5 4" />
            <text x={12} y={20} fill="#bfdbfe" fontSize={13} fontFamily="ui-monospace,monospace">{f}: <tspan fill="#7dd3fc">{t}</tspan></text>
          </g>
        ))}
      </g>
      {/* panah stempel */}
      <motion.path d="M346 170 C 390 170, 410 170, 440 170" stroke="#ffd08a" strokeWidth={3} fill="none" strokeDasharray="7 6" animate={{ strokeDashoffset: [0, -26] }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
      <text x={392} y={156} textAnchor="middle" fill="#ffd08a" fontSize={12} fontWeight={800} fontFamily="ui-monospace,monospace">::new()</text>
      {/* instance */}
      <AnimatePresence>
        {s.instance && (
          <motion.g key="inst" initial={{ opacity: 0, y: -60, rotate: -6 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 180, damping: 14 }}>
            <g transform="translate(450 60)">
              <rect width={310} height={220} rx={18} fill="#3a2614" stroke="var(--a-300)" strokeWidth={2.5} />
              <text x={18} y={34} fill="#fcd9a8" fontSize={12} fontWeight={900} letterSpacing={2}>INSTANCE · let kapal</text>
              {/* ikon kapal */}
              <g transform="translate(230 52)"><motion.g animate={{ y: [0, -3, 0], rotate: [0, 1.5, 0] }} transition={{ duration: 2.6, repeat: Infinity }}>
                <path d="M-40 6 L40 6 L28 22 L-28 22 Z" fill="#e2481b" />
                <rect x={-14} y={-12} width={28} height={18} rx={3} fill="#f6efe2" />
                <rect x={-4} y={-26} width={6} height={14} fill="#94a3b8" />
                <path d="M-48 26 Q-36 20 -24 26 T0 26 T24 26 T48 26" stroke="#60a5fa" strokeWidth={2.5} fill="none" />
              </motion.g></g>
              {bidang.map(([f], i) => {
                const aktif = s.sorot === f;
                return (
                  <g key={f} transform={`translate(18 ${96 + i * 38})`}>
                    <rect width={274} height={30} rx={8} fill={aktif ? (s.mode === 'tulis' ? '#6d4a12' : '#0e3a52') : '#ffffff10'} stroke={aktif ? (s.mode === 'tulis' ? '#fbbf24' : '#38bdf8') : '#ffffff22'} strokeWidth={aktif ? 2.5 : 1} />
                    <text x={12} y={20} fill="#f6efe2" fontSize={13} fontFamily="ui-monospace,monospace">{f}:</text>
                    <motion.text key={String(s.instance![f])} x={262} y={20} textAnchor="end" fill="#ffd08a" fontSize={14} fontWeight={900} fontFamily="ui-monospace,monospace" initial={{ opacity: 0, scale: 1.6 }} animate={{ opacity: 1, scale: 1 }}>{f === 'nama' ? `"${s.instance![f]}"` : s.instance![f]}</motion.text>
                  </g>
                );
              })}
            </g>
          </motion.g>
        )}
      </AnimatePresence>
      {s.method && (
        <motion.g key={s.method} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <rect x={450} y={300} width={310} height={44} rx={12} fill={s.mode === 'tulis' ? '#3b2a0c' : '#0c2a3b'} stroke={s.mode === 'tulis' ? '#fbbf24' : '#38bdf8'} />
          <text x={466} y={327} fill="#f6efe2" fontSize={13} fontFamily="ui-monospace,monospace">{s.method}</text>
        </motion.g>
      )}
      <foreignObject x={36} y={300} width={300} height={110}><TerminalMini baris={s.keluar} /></foreignObject>
    </svg>
  );
}

const WARNA: Record<Lampu, string> = { Merah: '#ef4444', Kuning: '#facc15', Hijau: '#22c55e' };
const URUT: Lampu[] = ['Merah', 'Kuning', 'Hijau'];
const LENGAN = ['Lampu::Merah => Lampu::Hijau', 'Lampu::Hijau => Lampu::Kuning', 'Lampu::Kuning => Lampu::Merah'];

function GambarEnum({ s }: { s: Extract<S, { jenis: 'enum' }> }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      {/* jalan */}
      <rect x={0} y={330} width={800} height={90} fill="#1f2333" />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 70 + 10} y={372} width={36} height={6} rx={3} fill="#ffffff44" />)}
      <rect x={230} y={328} width={10} height={94} fill="#f6efe2" opacity={0.8} />
      {/* mobil */}
      <motion.g key={s.lampu} initial={{ x: s.lampu === 'Hijau' ? 60 : 150 }} animate={{ x: s.lampu === 'Hijau' ? 860 : 150 }} transition={{ duration: s.lampu === 'Hijau' ? 2.4 : 0.6, ease: 'easeIn' }}>
        <g transform="translate(0 340)">
          <rect x={-60} y={8} width={110} height={30} rx={10} fill="#3b82f6" />
          <path d="M-40 8 L-26 -10 L22 -10 L34 8 Z" fill="#60a5fa" />
          <rect x={-22} y={-6} width={20} height={12} rx={2} fill="#dbeafe" />
          <rect x={4} y={-6} width={22} height={12} rx={2} fill="#dbeafe" />
          <circle cx={-34} cy={40} r={11} fill="#111" /><circle cx={28} cy={40} r={11} fill="#111" />
          {s.lampu === 'Hijau' && <path d="M-70 20 h-30 M-70 30 h-20" stroke="#ffffff66" strokeWidth={3} strokeLinecap="round" />}
        </g>
      </motion.g>
      {/* tiang lampu */}
      <rect x={285} y={110} width={12} height={220} fill="#475569" />
      <rect x={250} y={20} width={82} height={210} rx={18} fill="#111827" stroke="#334155" strokeWidth={3} />
      {URUT.map((l, i) => {
        const nyala = s.lampu === l;
        return (
          <g key={l}>
            {nyala && <motion.circle cx={291} cy={58 + i * 66} r={40} fill={WARNA[l]} opacity={0.25} animate={{ r: [34, 44, 34] }} transition={{ duration: 1.4, repeat: Infinity }} />}
            <circle cx={291} cy={58 + i * 66} r={25} fill={nyala ? WARNA[l] : '#1f2937'} stroke="#000" strokeWidth={2} />
          </g>
        );
      })}
      {/* definisi enum + match */}
      <g transform="translate(380 26)">
        <rect width={396} height={290} rx={18} fill="#141830" stroke="#ffffff22" />
        <text x={18} y={32} fill="#c4b5fd" fontSize={12} fontWeight={900} letterSpacing={2}>enum Lampu · state sekarang</text>
        {URUT.map((l, i) => (
          <g key={l} transform={`translate(${18 + i * 124} 48)`}>
            <rect width={112} height={40} rx={12} fill={s.lampu === l ? WARNA[l] : '#ffffff0a'} stroke={WARNA[l]} strokeWidth={2} />
            <text x={56} y={26} textAnchor="middle" fill={s.lampu === l ? '#111' : '#e5e7eb'} fontSize={14} fontWeight={900} fontFamily="ui-monospace,monospace">{l}</text>
          </g>
        ))}
        <text x={18} y={122} fill="#94a3b8" fontSize={12} fontFamily="ui-monospace,monospace">match self {'{'}</text>
        {LENGAN.map((t, i) => (
          <g key={i} transform={`translate(18 ${136 + i * 42})`}>
            <rect width={360} height={34} rx={10} fill={s.lengan === i ? '#3b2a0c' : '#ffffff06'} stroke={s.lengan === i ? '#fbbf24' : '#ffffff1a'} strokeWidth={s.lengan === i ? 2.5 : 1} />
            <text x={12} y={22} fill={s.lengan === i ? '#fde68a' : '#cbd5e1'} fontSize={13} fontFamily="ui-monospace,monospace">{t},</text>
          </g>
        ))}
        <text x={18} y={272} fill="#94a3b8" fontSize={12} fontFamily="ui-monospace,monospace">{'}'}</text>
      </g>
      {s.transisi && <motion.text key={s.transisi} x={580} y={350} textAnchor="middle" fill="#fde68a" fontSize={15} fontWeight={900} fontFamily="ui-monospace,monospace" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}>{s.transisi}</motion.text>}
    </svg>
  );
}

function Gambar({ s }: { s: S }) {
  return s.jenis === 'struct' ? <GambarStruct s={s} /> : <GambarEnum s={s} />;
}

const SK_STRUCT: Skenario<S> = {
  id: 'struct', nama: 'struct, impl & method',
  kode: `struct Kapal { nama: String, panjang: u32, muatan: u32 }

impl Kapal {
    fn new(nama: &str, panjang: u32) -> Self {
        Self { nama: nama.to_string(), panjang, muatan: 0 }
    }
    fn muat(&mut self, ton: u32) { self.muatan += ton; }
    fn info(&self) -> String { format!("{} {}m {}t", self.nama, self.panjang, self.muatan) }
}

let mut kapal = Kapal::new("Sinar", 40);
kapal.muat(12);
println!("{}", kapal.info());`,
  langkah: [
    { baris: [1], kata: '`struct` adalah **cetak biru**: daftar field dan type-nya. Belum ada kapal sungguhan di memori.', s: { jenis: 'struct', instance: null, keluar: [] } },
    { baris: [4, 5, 11], kata: '`Kapal::new` adalah *associated function* (tanpa `self`) yang mengisi semua field dan mengembalikan `Self`. Instance pertama lahir!', mood: 'bangga', efek: 'percik', s: { jenis: 'struct', instance: { nama: 'Sinar', panjang: 40, muatan: 0 }, keluar: [] } },
    { baris: [7, 12], kata: '`kapal.muat(12)` memanggil method dengan `&mut self`: method **meminjam untuk menulis**, jadi field `muatan` boleh diubah. Karena itu `kapal` harus `let mut`.', mood: 'jelas', s: { jenis: 'struct', instance: { nama: 'Sinar', panjang: 40, muatan: 12 }, sorot: 'muatan', mode: 'tulis', method: 'muat(&mut self, 12) → muatan += 12', keluar: [] } },
    { baris: [8, 13], kata: '`info(&self)` hanya **meminjam untuk membaca**: membentuk teks dari field tanpa mengubah apa pun.', mood: 'senang', efek: 'sukses', s: { jenis: 'struct', instance: { nama: 'Sinar', panjang: 40, muatan: 12 }, sorot: 'nama', mode: 'baca', method: 'info(&self) → "Sinar 40m 12t"', keluar: ['Sinar 40m 12t'] } },
    { baris: [7, 8], kata: 'Pilih penerima method sesuai kebutuhan: `&self` membaca, `&mut self` mengubah, `self` mengambil alih (instance dipakai habis).', mood: 'jelas', s: { jenis: 'struct', instance: { nama: 'Sinar', panjang: 40, muatan: 12 }, keluar: ['Sinar 40m 12t'] } },
  ],
};

function skEnum(): Skenario<S> {
  const L: Langkah<S>[] = [{ baris: [1], kata: '`enum Lampu` punya tepat tiga **variant**. Nilai bertype `Lampu` selalu salah satunya, tidak mungkin "setengah merah".', s: { jenis: 'enum', lampu: 'Merah', keluar: [] } }];
  let l: Lampu = 'Merah';
  for (let k = 0; k < 4; k++) {
    const i = l === 'Merah' ? 0 : l === 'Hijau' ? 1 : 2;
    const baru: Lampu = l === 'Merah' ? 'Hijau' : l === 'Hijau' ? 'Kuning' : 'Merah';
    L.push({ baris: [5], kata: `\`berikut()\`: \`match self\` mencocokkan \`Lampu::${l}\` dengan lengan ke-${i + 1}.`, mood: 'mikir', s: { jenis: 'enum', lampu: l, lengan: i, keluar: [] } });
    L.push({ baris: [6 + i], kata: baru === 'Hijau' ? 'Lampu berubah menjadi `Hijau`, mobil boleh jalan! Inilah **state machine**: state berikutnya ditentukan oleh `match` atas state sekarang.' : `State berubah menjadi \`${baru}\`.`, mood: baru === 'Hijau' ? 'bangga' : 'senang', efek: baru === 'Hijau' ? 'sukses' : 'percik', s: { jenis: 'enum', lampu: baru, lengan: i, transisi: `${l} → ${baru}`, keluar: [] } });
    l = baru;
  }
  L.push({ baris: [5], kata: 'Bila kelak ditambah variant `Rusak`, compiler langsung menunjuk semua `match` yang belum menanganinya (*non-exhaustive*). State yang terlupa tidak bisa lolos.', mood: 'jelas', s: { jenis: 'enum', lampu: l, keluar: [] } });
  return { id: 'enum', nama: 'enum + match', kode: `enum Lampu { Merah, Kuning, Hijau }

impl Lampu {
    fn berikut(self) -> Lampu {
        match self {
            Lampu::Merah => Lampu::Hijau,
            Lampu::Hijau => Lampu::Kuning,
            Lampu::Kuning => Lampu::Merah,
        }
    }
}`, langkah: L };
}

export default function EnumMesin({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> judul="Struct & enum: cetak biru dan mesin keadaan" skenario={[SK_STRUCT, skEnum()]} awal={skenario} Gambar={Gambar} />;
}
