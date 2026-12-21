/** Visual: operator angka. Skenario "bagi" membagi kue ke teman (/, //, %); "urutan" meruntuhkan pohon ekspresi
 * sesuai prioritas operator; "tipe" menunjukkan int vs float dan pembulatan. */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { DefPanah, MONO, T, TerminalPy, warnaTipe } from './bersama';

type Simpul = { id: string; label: string; x: number; y: number; induk?: string; op?: boolean; tipe?: string; baru?: boolean };
type S = { kue?: { total: number; orang: number; tahap: 'awal' | 'bagi' | 'sisa' }; pohon?: Simpul[]; out: string[]; papan?: { e: string; h: string; tipe: string; on?: boolean }[] };

function Kue({ x, y, warna = '#f59e0b' }: { x: number; y: number; warna?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={13} fill={warna} />
      <circle r={13} fill="none" stroke="#92400e" strokeWidth={2} />
      <circle cx={-4} cy={-3} r={2.2} fill="#78350f" /><circle cx={4} cy={2} r={2.2} fill="#78350f" /><circle cx={-2} cy={6} r={1.8} fill="#78350f" />
      <ellipse cx={-5} cy={-6} rx={4} ry={2} fill="#fff" opacity={0.35} />
    </g>
  );
}

function Teman({ x, k }: { x: number; k: number }) {
  const warna = ['#60a5fa', '#f472b6', '#34d399', '#a78bfa', '#fb923c'][k % 5];
  return (
    <g transform={`translate(${x} 380)`}>
      <motion.g animate={{ y: [0, -3, 0] }} transition={{ duration: 1.8 + k * 0.2, repeat: Infinity }}>
        <rect x={-24} y={-20} width={48} height={50} rx={22} fill={warna} />
        <circle cx={0} cy={-34} r={20} fill={warna} />
        <circle cx={-7} cy={-36} r={3} fill="#0b0e1c" /><circle cx={7} cy={-36} r={3} fill="#0b0e1c" />
        <path d="M-6 -27 Q0 -22 6 -27" stroke="#0b0e1c" strokeWidth={2} fill="none" strokeLinecap="round" />
        <ellipse cx={-8} cy={-44} rx={5} ry={3} fill="#fff" opacity={0.35} />
      </motion.g>
    </g>
  );
}

function Gambar({ s }: { s: S }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <DefPanah />
      {s.kue && (() => {
        const { total, orang, tahap } = s.kue;
        const per = Math.floor(total / orang);
        const xTeman = (k: number) => 80 + k * (420 / Math.max(orang - 1, 1));
        return (
          <g>
            <T x={40} y={40} ukuran={11} warna="#94a3b8">{total} kue untuk {orang} teman</T>
            {Array.from({ length: total }, (_, k) => {
              const ke = k < per * orang ? k % orang : -1;
              const lapis = Math.floor(k / orang);
              const awal = { x: 70 + (k % 9) * 34, y: 90 + Math.floor(k / 9) * 34 };
              const tujuan = ke >= 0 ? { x: xTeman(ke), y: 300 - lapis * 24 } : { x: 620 + (k - per * orang) * 34, y: 300 };
              const pindah = tahap !== 'awal' && (ke >= 0 || tahap === 'sisa');
              return (
                <motion.g key={k} initial={false} animate={pindah ? { x: [awal.x, (awal.x + tujuan.x) / 2, tujuan.x], y: [awal.y, Math.min(awal.y, tujuan.y) - 60, tujuan.y] } : { x: awal.x, y: awal.y }}
                  transition={{ duration: 1, delay: pindah ? (ke >= 0 ? lapis * 0.25 + ke * 0.05 : 0.2) : 0, ease: [0.45, 0, 0.25, 1] }}>
                  <Kue x={0} y={0} warna={ke < 0 && tahap === 'sisa' ? '#fb7185' : '#f59e0b'} />
                </motion.g>
              );
            })}
            {Array.from({ length: orang }, (_, k) => <Teman key={k} x={xTeman(k)} k={k} />)}
            {tahap === 'sisa' && <g transform="translate(620 250)"><T x={30} y={0} tengah ukuran={11} warna="#fb7185">sisa</T></g>}
          </g>
        );
      })()}

      {s.pohon && (() => {
        const p = new Map(s.pohon.map((n) => [n.id, n]));
        return (
          <g transform="translate(-110 -20)">
            {s.pohon.filter((n) => n.induk && p.has(n.induk)).map((n) => {
              const a = p.get(n.induk!)!;
              return <motion.line key={`g-${n.id}`} initial={false} animate={{ x1: a.x, y1: a.y, x2: n.x, y2: n.y }} stroke="#7d97ff" strokeOpacity={0.5} strokeWidth={3} />;
            })}
            <AnimatePresence>
              {s.pohon.map((n) => (
                <motion.g key={n.id} initial={{ x: n.x, y: n.y, scale: n.baru ? 0 : 1, opacity: 0 }} animate={{ x: n.x, y: n.y, scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0, transition: { duration: 0.35 } }}
                  transition={{ type: 'spring', stiffness: 150, damping: 15 }}>
                  {n.op ? (
                    <g><circle r={24} fill="#312e81" stroke="#a5b4fc" strokeWidth={2} /><text textAnchor="middle" y={7} fontSize={20} fontWeight={900} fill="#e0e7ff" fontFamily={MONO}>{n.label}</text></g>
                  ) : (
                    <g>
                      {n.baru && <motion.circle r={30} fill={warnaTipe(n.tipe ?? 'int')} initial={{ opacity: 0.6, scale: 0.6 }} animate={{ opacity: 0, scale: 2 }} transition={{ duration: 0.9 }} />}
                      <rect x={-30} y={-20} width={60} height={40} rx={14} fill={warnaTipe(n.tipe ?? 'int')} />
                      <rect x={-30} y={-20} width={60} height={14} rx={7} fill="#fff" opacity={0.25} />
                      <text textAnchor="middle" y={7} fontSize={17} fontWeight={900} fill="#15102a" fontFamily={MONO}>{n.label}</text>
                    </g>
                  )}
                </motion.g>
              ))}
            </AnimatePresence>
          </g>
        );
      })()}

      {s.papan && (
        <g transform="translate(40 50)">
          {s.papan.map((b, k) => (
            <motion.g key={b.e} initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1, scale: b.on ? 1.04 : 1 }} transition={{ delay: k * 0.06 }}>
              <g transform={`translate(0 ${k * 50})`}>
                <rect width={440} height={40} rx={12} fill={b.on ? '#1e1b4b' : '#111735'} stroke={b.on ? '#a5b4fc' : '#ffffff14'} strokeWidth={b.on ? 2 : 1} />
                <text x={16} y={26} fontSize={16} fontWeight={800} fill="#e8ebf5" fontFamily={MONO}>{b.e}</text>
                <text x={250} y={26} fontSize={16} fill="#64748b" fontFamily={MONO}>→</text>
                <rect x={286} y={7} width={84} height={26} rx={9} fill={warnaTipe(b.tipe)} />
                <text x={328} y={25} textAnchor="middle" fontSize={15} fontWeight={900} fill="#15102a" fontFamily={MONO}>{b.h}</text>
                <text x={384} y={25} fontSize={11} fontWeight={800} fill={warnaTipe(b.tipe)} fontFamily={MONO}>{b.tipe}</text>
              </g>
            </motion.g>
          ))}
        </g>
      )}

      <foreignObject x={560} y={s.kue ? 40 : 290} width={225} height={140}>
        <TerminalPy baris={s.out} />
      </foreignObject>
    </svg>
  );
}

function skBagi(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '17 kue dibagi rata ke 5 teman. Python punya **tiga** cara menjawab "17 dibagi 5".', s: { kue: { total: 17, orang: 5, tahap: 'awal' }, out: [] } },
    { baris: [3], kata: '`/` adalah pembagian biasa: hasilnya **selalu float**, `3.4`. Cocok untuk rata-rata, tetapi kue tidak bisa dipotong 0.4.', mood: 'mikir', s: { kue: { total: 17, orang: 5, tahap: 'awal' }, out: ['3.4'] } },
    { baris: [4], kata: '`//` (floor division) = berapa kue **utuh** per orang: 3. Setiap teman mendapat 3.', efek: 'percik', s: { kue: { total: 17, orang: 5, tahap: 'bagi' }, out: ['3.4', '3'] } },
    { baris: [5], kata: '`%` (modulo) = **sisa** yang tidak terbagi: 2 kue. Rumus kuncinya: `17 == 5 * 3 + 2`.', mood: 'bangga', efek: 'sukses', s: { kue: { total: 17, orang: 5, tahap: 'sisa' }, out: ['3.4', '3', '2'] } },
    { baris: [6], kata: '`%` sering dipakai untuk mengecek genap/ganjil: `n % 2 == 0` berarti genap.', mood: 'jelas', s: { kue: { total: 17, orang: 5, tahap: 'sisa' }, out: ['3.4', '3', '2', 'False'] } },
  ];
  return { id: 'bagi', nama: '/  //  %', kode: `kue = 17
teman = 5
print(kue / teman)
print(kue // teman)
print(kue % teman)
print(kue % 2 == 0)`, langkah: L };
}

function skUrutan(): Skenario<S> {
  const p1: Simpul[] = [
    { id: 'plus', label: '+', x: 300, y: 90, op: true },
    { id: 'a', label: '2', x: 170, y: 190, induk: 'plus' },
    { id: 'kali', label: '*', x: 420, y: 190, op: true, induk: 'plus' },
    { id: 'b', label: '3', x: 330, y: 290, induk: 'kali' },
    { id: 'pangkat', label: '**', x: 510, y: 290, op: true, induk: 'kali' },
    { id: 'c', label: '4', x: 450, y: 390, induk: 'pangkat' },
    { id: 'd', label: '2', x: 570, y: 390, induk: 'pangkat' },
  ];
  const p2: Simpul[] = [p1[0]!, p1[1]!, p1[2]!, p1[3]!, { id: 'r16', label: '16', x: 510, y: 290, induk: 'kali', baru: true }];
  const p3: Simpul[] = [p1[0]!, p1[1]!, { id: 'r48', label: '48', x: 420, y: 190, induk: 'plus', baru: true }];
  const p4: Simpul[] = [{ id: 'r50', label: '50', x: 300, y: 90, baru: true }];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Python membaca `2 + 3 * 4 ** 2` sebagai **pohon**. Operator yang lebih kuat berada lebih dalam dan dihitung lebih dulu.', s: { pohon: p1, out: [] } },
    { baris: [1], kata: '`**` (pangkat) paling kuat: `4 ** 2` runtuh menjadi 16.', efek: 'percik', s: { pohon: p2, out: [] } },
    { baris: [1], kata: 'Lalu `*`: `3 * 16` = 48. Perkalian dan pembagian sebelum penjumlahan, seperti di matematika.', efek: 'percik', s: { pohon: p3, out: [] } },
    { baris: [1], kata: 'Terakhir `+`: `2 + 48` = **50**.', mood: 'bangga', efek: 'sukses', s: { pohon: p4, out: ['50'] } },
    { baris: [2], kata: 'Kurung mengubah bentuk pohon: `(2 + 3) * 4` = 20. Bila ragu, pakai kurung agar maksudnya jelas bagi pembaca.', mood: 'jelas', s: { pohon: [{ id: 'r20', label: '20', x: 300, y: 90, baru: true }], out: ['50', '20'] } },
  ];
  return { id: 'urutan', nama: 'urutan operator', kode: `print(2 + 3 * 4 ** 2)
print((2 + 3) * 4)`, langkah: L };
}

function skTipe(): Skenario<S> {
  const semua = [
    { e: '7 + 2', h: '9', tipe: 'int' }, { e: '7 + 2.0', h: '9.0', tipe: 'float' }, { e: '6 / 3', h: '2.0', tipe: 'float' },
    { e: '2 ** 10', h: '1024', tipe: 'int' }, { e: 'round(2.675, 2)', h: '2.67', tipe: 'float' }, { e: 'abs(-5)', h: '5', tipe: 'int' },
  ];
  const sampai = (n: number, on?: number) => semua.slice(0, n).map((b, k) => ({ ...b, on: k === on }));
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'int + int tetap int.', s: { papan: sampai(1, 0), out: ['9'] } },
    { baris: [2], kata: 'Begitu ada satu float, hasilnya ikut **float** (Python "menaikkan" type ke yang lebih umum).', mood: 'mikir', s: { papan: sampai(2, 1), out: ['9', '9.0'] } },
    { baris: [3], kata: '`/` selalu menghasilkan float, walaupun hasilnya bulat.', mood: 'kaget', s: { papan: sampai(3, 2), out: ['9', '9.0', '2.0'] } },
    { baris: [4], kata: 'int di Python tidak punya batas ukuran: `2 ** 100` pun dihitung tepat.', s: { papan: sampai(4, 3), out: ['9', '9.0', '2.0', '1024'] } },
    { baris: [5], kata: 'Hati-hati: float disimpan dalam biner, jadi `2.675` sebenarnya 2.67499999…, dan `round` memberi 2.67.', mood: 'kaget', s: { papan: sampai(5, 4), out: ['9', '9.0', '2.0', '1024', '2.67'] } },
    { baris: [6], kata: 'Function angka bawaan lain: `abs`, `round`, `min`, `max`, `pow`.', mood: 'bangga', efek: 'sukses', s: { papan: sampai(6, 5), out: ['9', '9.0', '2.0', '1024', '2.67', '5'] } },
  ];
  return { id: 'tipe', nama: 'int vs float', kode: `print(7 + 2)
print(7 + 2.0)
print(6 / 3)
print(2 ** 10)
print(round(2.675, 2))
print(abs(-5))`, langkah: L };
}

const DAFTAR = [skBagi(), skUrutan(), skTipe()];

export default function Operator({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py judul="Laboratorium angka & operator" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
