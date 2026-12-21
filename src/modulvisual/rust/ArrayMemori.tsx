/** Visual: array di memori — sel berurutan, alamat = awal + index × 4 byte, bounds check (panic), dan slice
 * sebagai fat pointer (ptr + len) yang meminjam sebagian array. */
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Geser, PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { TerminalMini } from './bersama';

const DATA = [28, 31, 30, 27, 33];
type S = { tampil: number; tunjuk?: number; rumus?: string; potong?: [number, number]; fat?: boolean; baca?: number[]; panic?: boolean; keluar: string[] };

function Gambar({ s }: { s: S }) {
  const w = 104, x0 = 120, y0 = 150;
  const xs = (k: number) => x0 + k * w;
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <text x={x0} y={y0 - 54} fill="var(--a-300)" fontSize={13} fontWeight={800} fontFamily="ui-monospace,monospace">suhu: [i32; 5]   (stack, 20 byte berurutan)</text>
      {DATA.map((v, k) => {
        const muncul = k < s.tampil;
        const dalamPotong = s.potong && k >= s.potong[0] && k < s.potong[1];
        const aktif = s.tunjuk === k || s.baca?.includes(k);
        return (
          <motion.g key={k} initial={false} animate={{ opacity: muncul ? 1 : 0, y: muncul ? 0 : -40 }} transition={{ type: 'spring', stiffness: 200, damping: 16, delay: k * 0.06 }}>
            <rect x={xs(k)} y={y0} width={w - 6} height={86} rx={12} fill={aktif ? '#3a2a14' : '#1b2040'} stroke={aktif ? '#ffd08a' : dalamPotong ? '#38bdf8' : '#ffffff33'} strokeWidth={aktif || dalamPotong ? 3 : 1.5} />
            <text x={xs(k) + (w - 6) / 2} y={y0 + 52} textAnchor="middle" fill="#ffd08a" fontSize={26} fontWeight={900} fontFamily="ui-monospace,monospace">{v}</text>
            <text x={xs(k) + (w - 6) / 2} y={y0 + 108} textAnchor="middle" fill="#94a3b8" fontSize={12} fontWeight={800} fontFamily="ui-monospace,monospace">[{k}]</text>
            <text x={xs(k) + (w - 6) / 2} y={y0 + 126} textAnchor="middle" fill="#5b6372" fontSize={10.5} fontFamily="ui-monospace,monospace">0x{(0x1000 + k * 4).toString(16)}</text>
          </motion.g>
        );
      })}
      {/* sel hantu di luar batas */}
      {s.panic && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <rect x={xs(5)} y={y0} width={w - 6} height={86} rx={12} fill="none" stroke="#f43f5e" strokeWidth={2.5} strokeDasharray="8 6" />
          <text x={xs(5) + 49} y={y0 + 52} textAnchor="middle" fill="#f43f5e" fontSize={26} fontWeight={900}>?</text>
          <g transform={`translate(${xs(5) + 49} ${y0 + 43})`}><motion.g initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1] }} transition={{ duration: 0.5 }}>
            {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(i / 12 * Math.PI * 2) * 70} y2={Math.sin(i / 12 * Math.PI * 2) * 70} stroke="#fb7185" strokeWidth={3} strokeLinecap="round" opacity={0.7} />)}
          </motion.g></g>
        </motion.g>
      )}
      {/* penunjuk index */}
      <AnimatePresence>
        {s.tunjuk !== undefined && (
          <motion.g key="tunjuk" initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0, x: xs(Math.min(s.tunjuk, 5)) + 49 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 16 }}>
            <path d={`M0 ${y0 - 8} L-12 ${y0 - 30} L12 ${y0 - 30} Z`} fill={s.panic ? '#f43f5e' : '#ffd08a'} />
          </motion.g>
        )}
      </AnimatePresence>
      {s.rumus && <motion.text key={s.rumus} x={400} y={y0 + 170} textAnchor="middle" fill={s.panic ? '#fb7185' : '#a5f3fc'} fontSize={15} fontWeight={700} fontFamily="ui-monospace,monospace" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{s.rumus}</motion.text>}
      {/* slice: kurung + fat pointer */}
      <AnimatePresence>
        {s.potong && (
          <motion.g key={s.potong.join('-')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <path d={`M${xs(s.potong[0]) - 4} ${y0 + 140} v12 H${xs(s.potong[1]) - 2} v-12`} stroke="#38bdf8" strokeWidth={3} fill="none" />
            {s.fat && (
              <g transform="translate(120 352)">
                <rect width={250} height={60} rx={14} fill="#0e2a3b" stroke="#38bdf8" strokeWidth={2} />
                <text x={14} y={22} fill="#7dd3fc" fontSize={12} fontWeight={800} fontFamily="ui-monospace,monospace">bagian: &amp;[i32]</text>
                <text x={14} y={46} fill="#e0f2fe" fontSize={13} fontFamily="ui-monospace,monospace">ptr=0x{(0x1000 + s.potong[0] * 4).toString(16)}  len={s.potong[1] - s.potong[0]}</text>
                <motion.path d={`M60 0 C 60 -40, ${xs(s.potong[0]) - 120 + 30} -40, ${xs(s.potong[0]) - 120 + 30} -64`} stroke="#38bdf8" strokeWidth={2.5} fill="none" strokeDasharray="6 5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
              </g>
            )}
          </motion.g>
        )}
      </AnimatePresence>
      <foreignObject x={600} y={340} width={180} height={100}><TerminalMini baris={s.keluar} /></foreignObject>
    </svg>
  );
}

function skIndex(i: number): Skenario<S> {
  const dasar: S = { tampil: 5, keluar: [] };
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Array `[28, 31, 30, 27, 33]` diletakkan di **stack** sebagai 5 sel `i32` yang **berurutan**, masing-masing 4 byte.', efek: 'percik', s: { ...dasar } },
    { baris: [2], kata: `Index diminta: \`i = ${i}\`. Index Rust dimulai dari 0 dan bertype \`usize\`.`, mood: 'mikir', s: { ...dasar, tunjuk: i } },
    { baris: [3], kata: 'Alamat sel dihitung, bukan dicari: alamat awal + index × ukuran element. Karena itu akses index sangat cepat (O(1)).', mood: 'jelas', s: { ...dasar, tunjuk: i, rumus: `0x1000 + ${i} × 4 = 0x${(0x1000 + i * 4).toString(16)}` } },
  ];
  if (i < 5) {
    L.push({ baris: [3], kata: `Sebelum membaca, Rust mengecek \`${i} < len (5)\` → aman. Nilainya ${DATA[i]}.`, mood: 'bangga', efek: 'sukses', s: { ...dasar, tunjuk: i, baca: [i], rumus: `${i} < 5 ✓  →  suhu[${i}] = ${DATA[i]}`, keluar: [String(DATA[i])] } });
  } else {
    L.push({ baris: [3], siapa: 'cek', mood: 'kaget', vonis: 'tolak', efek: 'tolak', kata: `\`${i} < 5\` salah! Di C, program akan membaca memori milik orang lain diam-diam. Rust memilih **panic**: program berhenti dengan pesan jelas, bukan membaca sampah.`, s: { ...dasar, tunjuk: i, panic: true, rumus: `index out of bounds: the len is 5 but the index is ${i}`, keluar: ['thread main panicked'] } });
    L.push({ baris: [3], siapa: 'cek', mood: 'jelas', kata: 'Bila index berasal dari luar program, pakai `suhu.get(i)`: hasilnya `Option`, `None` bila di luar batas, tanpa panic.', s: { ...dasar, tunjuk: i, rumus: 'suhu.get(7) → None' } });
  }
  return { id: 'index', nama: 'index & bounds check', kode: `let suhu = [28, 31, 30, 27, 33];
let i: usize = baca_index(); // ${i}
println!("{}", suhu[i]);`, langkah: L };
}

function skSlice(a: number, b: number): Skenario<S> {
  const isi = DATA.slice(a, b);
  const dasar: S = { tampil: 5, keluar: [] };
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Array lengkap ada di stack.', s: dasar },
    { baris: [2], kata: `\`&suhu[${a}..${b}]\` membuat **slice**: pinjaman sebagian array dari index ${a} sampai **sebelum** ${b} (${b - a} element). Tidak ada data yang disalin.`, mood: 'jelas', efek: 'percik', s: { ...dasar, potong: [a, b] } },
    { baris: [2], kata: 'Slice disimpan sebagai **fat pointer**: alamat element pertama (`ptr`) + panjang (`len`). Dua angka ini cukup untuk tahu batasnya.', mood: 'senang', s: { ...dasar, potong: [a, b], fat: true } },
  ];
  isi.forEach((v, k) => L.push({ baris: [3, 4], kata: `\`for x in bagian\` membaca element ke-${k} slice (= \`suhu[${a + k}]\`) = ${v}.`, s: { ...dasar, potong: [a, b], fat: true, baca: [a + k], keluar: isi.slice(0, k + 1).map(String) } }));
  L.push({ baris: [6], kata: `\`bagian.len()\` = ${b - a}. Function yang menerima \`&[i32]\` bisa dipakai untuk array, Vec, maupun potongannya: itulah kekuatan slice.`, mood: 'bangga', efek: 'sukses', s: { ...dasar, potong: [a, b], fat: true, keluar: [...isi.map(String), `len = ${b - a}`] } });
  return { id: 'slice', nama: 'slice &[i32]', kode: `let suhu = [28, 31, 30, 27, 33];
let bagian = &suhu[${a}..${b}];
for x in bagian {
    println!("{x}");
}
println!("len = {}", bagian.len());`, langkah: L };
}

export default function ArrayMemori({ skenario }: { skenario?: string }) {
  const [i, setI] = useState(2);
  const [a, setA] = useState(1);
  const [b, setB] = useState(4);
  const daftar = useMemo(() => [skIndex(i), skSlice(Math.min(a, b - 1), Math.max(b, a + 1))], [i, a, b]);
  return (
    <PanggungLangkah<S> judul="Array & slice di dalam memori" skenario={daftar} awal={skenario} kunci={`${i}-${a}-${b}`} Gambar={Gambar}
      kontrol={<div className="flex flex-wrap gap-4"><Geser label="i" nilai={i} min={0} max={7} ubah={setI} /><Geser label="awal" nilai={a} min={0} max={4} ubah={setA} /><Geser label="akhir" nilai={b} min={1} max={5} ubah={setB} /></div>} />
  );
}
