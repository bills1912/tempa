/** Visual (gaya kurz): laboratorium angka. "bagi": 17 kristal dibagikan ke 5 makhluk bulan (/, //, %).
 * "urutan": pohon ekspresi sebagai rasi bintang yang runtuh dari cabang terdalam. "tipe": reaktor fusi dua bola angka
 * yang menyatu menjadi hasil, warnanya menunjukkan type (int emas, float oranye). */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { Benda, Cahaya, DepanKurz, KODE, Kamera, Keterangan, LatarKurz, Layar, Mata, Neon, PALET, Pil, POP, Semburat, warnaPil, type BarisLayar, type Palet } from './kurz';

type Simpul = { id: string; label: string; x: number; y: number; induk?: string; op?: boolean; baru?: boolean };
type Reaksi = { a: string; ta: 'int' | 'float'; op: string; b?: string; tb?: 'int' | 'float'; hasil: string; th: 'int' | 'float'; besar?: boolean; mikro?: string };
type S = {
  kam: { x: number; y: number; z: number }; ket?: string; tag?: string; layar: BarisLayar[];
  kristal?: { tahap: 'awal' | 'bagi' | 'sisa'; hologram?: string };
  pohon?: Simpul[];
  reaksi?: Reaksi;
};

const N = 17, ORANG = 5;
const XT = (k: number) => 92 + k * 96;
const WAJAH: Palet[] = [PALET.list, PALET.merah, PALET.str, PALET.bool, PALET.float];

function Kristal({ sisa }: { sisa?: boolean }) {
  const [w, g, t] = sisa ? ['#ff4f8e', '#b3165e', '#ffc2dc'] : ['#ffd21f', '#c98a0a', '#fff4b8'];
  return (
    <g>
      <motion.circle r={14} fill={w} opacity={0.25} style={{ filter: 'blur(5px)' }} animate={sisa ? { scale: [1, 1.5, 1], opacity: [0.35, 0.1, 0.35] } : {}} transition={{ duration: 1.4, repeat: Infinity }} />
      <path d="M -8 -5 L -4 -11 L 4 -11 L 8 -5 L 0 11 Z" fill={w} />
      <path d="M -8 -5 L 0 11 L -3 -5 Z" fill={g} opacity={0.75} />
      <path d="M 3 -5 L 0 11 L 8 -5 Z" fill={g} opacity={0.4} />
      <path d="M -8 -5 L -4 -11 L 4 -11 L 8 -5 Z" fill={t} opacity={0.85} />
      <path d="M -4 -11 L -1 -5 L -6 -5 Z" fill="#fff" opacity={0.7} />
    </g>
  );
}

function Makhluk({ k, holo, senang }: { k: number; holo?: string; senang?: boolean }) {
  const p = WAJAH[k]!;
  return (
    <g transform={`translate(${XT(k)} 350)`}>
      <ellipse cx={0} cy={36} rx={24} ry={5} fill="#02010a" opacity={0.5} />
      <motion.g animate={{ y: [0, -5, 0], rotate: [-2, 2, -2] }} transition={{ duration: 2 + k * 0.25, repeat: Infinity, ease: 'easeInOut' }}>
        <path d="M -12 -26 Q -16 -40 -10 -44" stroke={p[1]} strokeWidth={3} strokeLinecap="round" fill="none" />
        <circle cx={-10} cy={-45} r={4} fill={p[2]} />
        <Benda x={0} y={0} r={30} palet={p} jenis="polos" malam={0.5}>
          <ellipse cx={-14} cy={10} rx={5} ry={3} fill="#ff7aa8" opacity={0.55} />
          <ellipse cx={15} cy={10} rx={5} ry={3} fill="#ff7aa8" opacity={0.55} />
          <Mata x={-8} y={-2} r={8.5} lirik={0.2} benih={k} />
          <Mata x={9} y={-2} r={8.5} lirik={0.2} benih={k + 2} />
          <path d={senang ? 'M -5 10 Q 0 16 5 10' : 'M -4 11 Q 0 13 4 11'} stroke="#1d0f5c" strokeWidth={2.4} strokeLinecap="round" fill="none" />
        </Benda>
      </motion.g>
      {holo && <Pil key={holo} x={0} y={-118} teks={holo} warna={warnaPil.magenta} arah="tengah" mono tunda={0.1 + k * 0.08} ekor="bawah" />}
    </g>
  );
}

function Bagi({ tahap, holo }: { tahap: 'awal' | 'bagi' | 'sisa'; holo?: string }) {
  const per = Math.floor(N / ORANG);
  const KIPAS = [{ dx: -20, dy: 6 }, { dx: 0, dy: -4 }, { dx: 20, dy: 6 }];
  return (
    <g>
      <Pil x={64} y={92} teks="17 kristal untuk 5 teman" warna={warnaPil.ungu} />
      {tahap !== 'awal' && (
        <g transform="translate(608 330)">
          <ellipse cx={0} cy={22} rx={46} ry={9} fill="#02010a" opacity={0.45} />
          <path d="M -44 4 Q 0 34 44 4 Z" fill="#3a2a9e" />
          <path d="M -44 4 Q 0 22 44 4 Z" fill="#5a48d0" />
        </g>
      )}
      {Array.from({ length: N }, (_, k) => {
        const ke = k < per * ORANG ? k % ORANG : -1;
        const lapis = Math.floor(k / ORANG);
        const awal = { x: 96 + (k % 9) * 36, y: 140 + Math.floor(k / 9) * 40 };
        const tujuan = ke >= 0 ? { x: XT(ke) + KIPAS[lapis]!.dx, y: 286 + KIPAS[lapis]!.dy } : { x: 590 + (k - per * ORANG) * 36, y: 318 };
        const pindah = tahap === 'bagi' ? ke >= 0 : tahap === 'sisa';
        return (
          <motion.g key={k} initial={false}
            animate={pindah ? { x: [awal.x, (awal.x + tujuan.x) / 2, tujuan.x], y: [awal.y, Math.min(awal.y, tujuan.y) - 60, tujuan.y] } : { x: awal.x, y: awal.y }}
            transition={pindah ? { duration: 0.9, delay: ke >= 0 ? lapis * 0.35 + ke * 0.06 : 0.2, ease: [0.45, 0, 0.25, 1] } : { duration: 0.6 }}>
            <motion.g animate={{ y: [0, -3, 0], rotate: [-6, 6, -6] }} transition={{ duration: 2 + (k % 4) * 0.4, repeat: Infinity, ease: 'easeInOut' }}>
              <Kristal sisa={ke < 0 && tahap === 'sisa'} />
            </motion.g>
          </motion.g>
        );
      })}
      {Array.from({ length: ORANG }, (_, k) => <Makhluk key={k} k={k} holo={holo} senang={tahap !== 'awal'} />)}
      {tahap === 'sisa' && <Pil x={608} y={272} teks="sisa 2" warna={warnaPil.merah} arah="tengah" ekor="bawah" />}
    </g>
  );
}

function Rasi({ p }: { p: Simpul[] }) {
  const m = new Map(p.map((n) => [n.id, n]));
  return (
    <g>
      {p.filter((n) => n.induk && m.has(n.induk)).map((n) => {
        const a = m.get(n.induk!)!;
        const tengahY = (a.y + n.y) / 2;
        return <Neon key={`g-${n.id}`} d={`M ${a.x} ${a.y} L ${a.x} ${tengahY - 14} Q ${a.x} ${tengahY} ${a.x + Math.sign(n.x - a.x) * 14} ${tengahY} L ${n.x - Math.sign(n.x - a.x) * 14} ${tengahY} Q ${n.x} ${tengahY} ${n.x} ${tengahY + 14} L ${n.x} ${n.y}`} warna="#3d7bff" lebar={5} />;
      })}
      <AnimatePresence>
        {p.map((n) => (
          <motion.g key={n.id} initial={{ x: n.x, y: n.y, scale: 0, opacity: 0 }} animate={{ x: n.x, y: n.y, scale: 1, opacity: 1 }}
            exit={{ scale: 0.2, opacity: 0, transition: { duration: 0.45, ease: 'easeIn' } }}
            transition={{ type: 'spring', stiffness: 170, damping: 12, delay: n.baru ? 0.45 : 0 }}>
            {n.op ? (
              <g>
                <Cahaya x={0} y={0} r={16} warna="#ffd21f" />
                <text textAnchor="middle" y={7} fontSize={19} fontWeight={700} fill="#3a1d00" fontFamily={KODE}>{n.label}</text>
              </g>
            ) : (
              <Benda x={0} y={0} r={n.baru ? 30 : 24} palet={PALET.int} jenis="bercak" cincin={n.baru}>
                <text textAnchor="middle" y={6} fontSize={n.label.length > 2 ? 15 : 17} fontWeight={700} fill="#fff" fontFamily={KODE} style={{ paintOrder: 'stroke', stroke: '#140c3f', strokeWidth: 4 }}>{n.label}</text>
              </Benda>
            )}
          </motion.g>
        ))}
      </AnimatePresence>
      {p.filter((n) => n.baru).map((n) => <g key={`s${n.id}`}><Semburat x={n.x} y={n.y} warna="#ffc93b" r={56} /></g>)}
    </g>
  );
}

function Bola({ nilai, tipe, r = 30 }: { nilai: string; tipe: 'int' | 'float'; r?: number }) {
  return (
    <Benda x={0} y={0} r={r} palet={PALET[tipe]} jenis={tipe === 'float' ? 'pita' : 'bercak'} cincin={tipe === 'int' && r > 30}>
      <text textAnchor="middle" y={r > 40 ? 8 : 6} fontSize={Math.min(r > 40 ? 22 : 16, (r * 2.4) / Math.max(nilai.length, 1))} fontWeight={700} fill="#fff" fontFamily={KODE} style={{ paintOrder: 'stroke', stroke: '#140c3f', strokeWidth: 4 }}>{nilai}</text>
    </Benda>
  );
}

function Reaktor({ r, kunci }: { r: Reaksi; kunci: number }) {
  const cx = 300, cy = 210;
  const rh = r.besar ? 56 : 36;
  return (
    <g>
      <g transform={`translate(${cx} ${cy})`}>
        <ellipse rx={150} ry={46} fill="none" stroke="#22e0d5" strokeOpacity={0.18} strokeWidth={18} />
        <ellipse rx={150} ry={46} fill="none" stroke="#22e0d5" strokeOpacity={0.5} strokeWidth={5} />
        <motion.ellipse rx={150} ry={46} fill="none" stroke="#2fe0d9" strokeWidth={2.5} strokeDasharray="14 10" animate={{ strokeDashoffset: [0, -48] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }} />
      </g>
      <g key={kunci}>
        <motion.g initial={{ x: cx - 220, y: cy, opacity: 0 }} animate={{ x: [cx - 140, cx - 140, cx], y: cy, opacity: [1, 1, 0] }} transition={{ duration: 1.1, times: [0, 0.4, 1], ease: 'easeIn' }}>
          <Bola nilai={r.a} tipe={r.ta} />
        </motion.g>
        {r.b !== undefined && (
          <motion.g initial={{ x: cx + 220, y: cy, opacity: 0 }} animate={{ x: [cx + 140, cx + 140, cx], y: cy, opacity: [1, 1, 0] }} transition={{ duration: 1.1, times: [0, 0.4, 1], ease: 'easeIn' }}>
            <Bola nilai={r.b} tipe={r.tb ?? 'int'} />
          </motion.g>
        )}
        <motion.g initial={{ opacity: 1 }} animate={{ opacity: [1, 1, 0] }} transition={{ duration: 0.9, times: [0, 0.6, 1] }}>
          <Pil x={cx} y={cy - 78} teks={r.op} warna={warnaPil.magenta} arah="tengah" besar mono ekor="bawah" />
        </motion.g>
        <motion.g initial={{ x: cx, y: cy, scale: 0, opacity: 0 }} animate={{ x: cx, y: cy, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 10, delay: 1.05 }}>
          <Bola nilai={r.hasil} tipe={r.th} r={rh} />
          <Pil x={0} y={rh + 26} teks={r.th} warna={PALET[r.th][1]} arah="tengah" mono ekor="atas" />
        </motion.g>
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}><Semburat x={cx} y={cy} warna={PALET[r.th][0]} r={70} /></motion.g>
        {r.mikro && (
          <g transform={`translate(${cx + 96} ${cy + 46})`}>
            <motion.g initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.6, type: 'spring', stiffness: 160, damping: 13 }}>
              <circle r={48} fill="#140c3f" stroke="#e5d6ff" strokeWidth={4} />
              <line x1={34} y1={34} x2={62} y2={62} stroke="#e5d6ff" strokeWidth={8} strokeLinecap="round" />
              <text textAnchor="middle" y={-6} fontSize={9.5} fontWeight={600} fill="#b9aaff" fontFamily={POP}>disimpan:</text>
              <text textAnchor="middle" y={12} fontSize={11} fontWeight={700} fill="#ffd0a8" fontFamily={KODE}>{r.mikro}</text>
            </motion.g>
          </g>
        )}
      </g>
    </g>
  );
}

function Gambar({ s, i }: { s: S; i: number }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <LatarKurz benih={31} tema={s.pohon ? 'malam' : 'ungu'} kam={s.kam} raksasa={s.kristal ? { x: 470, y: 58, r: 30 } : undefined} />
      <Kamera fx={s.kam.x} fy={s.kam.y} z={s.kam.z} denyut={s.tag}>
        {s.kristal && <Bagi tahap={s.kristal.tahap} holo={s.kristal.hologram} />}
        {s.pohon && <Rasi p={s.pohon} />}
        {s.reaksi && <Reaktor r={s.reaksi} kunci={i} />}
        <Layar x={582} y={s.kristal ? 40 : 250} w={196} h={s.kristal ? 140 : 130} baris={s.layar} />
        {s.tag && <Pil key={s.tag} x={s.pohon ? 560 : 400} y={s.pohon ? 160 : 44} teks={s.tag} warna={warnaPil.merah} arah="tengah" besar ikon="✓" />}
      </Kamera>
      <DepanKurz kam={s.kam} benih={17} />
      <Keterangan teks={s.ket} />
    </svg>
  );
}

const SEMUA = { x: 400, y: 225, z: 1 };

function skBagi(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '17 kristal dibagi rata ke 5 teman. Python punya **tiga** cara menjawab "17 dibagi 5".', s: { kam: SEMUA, ket: '17 kristal, 5 teman', kristal: { tahap: 'awal' }, layar: [] } },
    { baris: [3], kata: '`/` adalah pembagian biasa: hasilnya **selalu float**, `3.4`. Cocok untuk rata-rata, tetapi kristal tidak bisa dipotong 0.4.', mood: 'mikir', s: { kam: { x: 300, y: 240, z: 1.1 }, ket: '17 / 5 = 3.4 (float)', kristal: { tahap: 'awal', hologram: '3.4' }, layar: ['3.4'] } },
    { baris: [4], kata: '`//` (*floor division*) = berapa kristal **utuh** per orang: 3. Lihat, setiap teman menerima tiga.', efek: 'percik', s: { kam: { x: 300, y: 250, z: 1.1 }, ket: '17 // 5 = 3', kristal: { tahap: 'bagi', hologram: '3' }, layar: ['3.4', '3'] } },
    { baris: [5], kata: '`%` (*modulo*) = **sisa** yang tidak terbagi: 2 kristal merah. Rumus kuncinya `17 == 5 * 3 + 2`.', mood: 'bangga', efek: 'sukses', s: { kam: SEMUA, ket: '17 % 5 = 2', tag: '17 = 5 × 3 + 2', kristal: { tahap: 'sisa' }, layar: ['3.4', '3', '2'] } },
    { baris: [6], kata: '`%` sering dipakai untuk mengecek genap/ganjil: `n % 2 == 0` berarti genap. 17 menyisakan 1 → ganjil.', mood: 'jelas', s: { kam: SEMUA, ket: '17 % 2 == 0 → False', kristal: { tahap: 'sisa' }, layar: ['3.4', '3', '2', 'False'] } },
  ];
  return { id: 'bagi', nama: '/  //  %', kode: `kristal = 17
teman = 5
print(kristal / teman)
print(kristal // teman)
print(kristal % teman)
print(kristal % 2 == 0)`, langkah: L };
}

function skUrutan(): Skenario<S> {
  const p1: Simpul[] = [
    { id: 'plus', label: '+', x: 230, y: 92, op: true },
    { id: 'a', label: '2', x: 110, y: 180, induk: 'plus' },
    { id: 'kali', label: '*', x: 330, y: 180, op: true, induk: 'plus' },
    { id: 'b', label: '3', x: 240, y: 270, induk: 'kali' },
    { id: 'pangkat', label: '**', x: 420, y: 270, op: true, induk: 'kali' },
    { id: 'c', label: '4', x: 360, y: 355, induk: 'pangkat' },
    { id: 'd', label: '2', x: 480, y: 355, induk: 'pangkat' },
  ];
  const p2: Simpul[] = [p1[0]!, p1[1]!, p1[2]!, p1[3]!, { id: 'r16', label: '16', x: 420, y: 270, induk: 'kali', baru: true }];
  const p3: Simpul[] = [p1[0]!, p1[1]!, { id: 'r48', label: '48', x: 330, y: 180, induk: 'plus', baru: true }];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Python membaca `2 + 3 * 4 ** 2` sebagai **pohon**, seperti rasi bintang. Operator yang lebih kuat berada lebih dalam dan dihitung lebih dulu.', s: { kam: { x: 300, y: 225, z: 1.05 }, ket: 'ekspresi = pohon', pohon: p1, layar: [] } },
    { baris: [1], kata: '`**` (pangkat) paling kuat: cabang `4 ** 2` runtuh menjadi 16.', efek: 'percik', s: { kam: { x: 400, y: 290, z: 1.35 }, ket: '4 ** 2 = 16', pohon: p2, layar: [] } },
    { baris: [1], kata: 'Lalu `*`: `3 * 16` = 48. Perkalian dan pembagian sebelum penjumlahan, seperti di matematika.', efek: 'percik', s: { kam: { x: 290, y: 200, z: 1.3 }, ket: '3 * 16 = 48', pohon: p3, layar: [] } },
    { baris: [1], kata: 'Terakhir `+`: `2 + 48` = **50**.', mood: 'bangga', efek: 'sukses', s: { kam: SEMUA, ket: '2 + 48 = 50', tag: 'hasil 50', pohon: [{ id: 'r50', label: '50', x: 230, y: 160, baru: true }], layar: ['50'] } },
    { baris: [2], kata: 'Kurung mengubah bentuk pohon: `(2 + 3) * 4` = 20. Bila ragu, pakai kurung agar maksudnya jelas bagi pembaca.', mood: 'jelas', s: { kam: SEMUA, ket: '(2 + 3) * 4 = 20', pohon: [{ id: 'r20', label: '20', x: 230, y: 160, baru: true }], layar: ['50', '20'] } },
  ];
  return { id: 'urutan', nama: 'urutan operator', kode: `print(2 + 3 * 4 ** 2)
print((2 + 3) * 4)`, langkah: L };
}

function skTipe(): Skenario<S> {
  const R = (a: string, ta: Reaksi['ta'], op: string, b: string | undefined, tb: Reaksi['tb'], hasil: string, th: Reaksi['th'], lain: Partial<Reaksi> = {}): Reaksi => ({ a, ta, op, b, tb, hasil, th, ...lain });
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Reaktor angka: dua bola masuk, satu hasil keluar. `int + int` tetap **int** (emas).', efek: 'percik', s: { kam: { x: 320, y: 215, z: 1.15 }, ket: '7 + 2 = 9 (int)', reaksi: R('7', 'int', '+', '2', 'int', '9', 'int'), layar: ['9'] } },
    { baris: [2], kata: 'Begitu ada satu **float**, hasilnya ikut float (oranye bergaris): Python menaikkan type ke yang lebih umum.', mood: 'mikir', efek: 'percik', s: { kam: { x: 320, y: 215, z: 1.15 }, ket: '7 + 2.0 = 9.0 (float)', reaksi: R('7', 'int', '+', '2.0', 'float', '9.0', 'float'), layar: ['9', '9.0'] } },
    { baris: [3], kata: '`/` **selalu** menghasilkan float, walaupun hasilnya bulat.', mood: 'kaget', efek: 'percik', s: { kam: { x: 320, y: 215, z: 1.15 }, ket: '6 / 3 = 2.0', reaksi: R('6', 'int', '/', '3', 'int', '2.0', 'float'), layar: ['9', '9.0', '2.0'] } },
    { baris: [4], kata: 'int di Python **tidak punya batas ukuran**: `2 ** 10` = 1024, dan `2 ** 100` pun dihitung tepat.', efek: 'percik', s: { kam: SEMUA, ket: '2 ** 10 = 1024', reaksi: R('2', 'int', '**', '10', 'int', '1024', 'int', { besar: true }), layar: ['9', '9.0', '2.0', '1024'] } },
    { baris: [5], kata: 'Hati-hati: float disimpan dalam biner, jadi `2.675` sebenarnya 2.67499999…, dan `round` memberi 2.67, bukan 2.68.', mood: 'kaget', siapa: 'cek', s: { kam: { x: 360, y: 240, z: 1.3 }, ket: 'float tidak selalu tepat', reaksi: R('2.675', 'float', 'round(…, 2)', undefined, undefined, '2.67', 'float', { mikro: '2.67499999…' }), layar: ['9', '9.0', '2.0', '1024', '2.67'] } },
    { baris: [6], kata: 'Function angka bawaan lain: `abs`, `round`, `min`, `max`, `pow`.', mood: 'bangga', efek: 'sukses', s: { kam: SEMUA, ket: 'abs(-5) = 5', tag: 'int & float', reaksi: R('-5', 'int', 'abs()', undefined, undefined, '5', 'int'), layar: ['9', '9.0', '2.0', '1024', '2.67', '5'] } },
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
  return <PanggungLangkah<S> py kurz judul="Laboratorium angka & operator" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
