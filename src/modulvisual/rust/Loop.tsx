/** Visual: perulangan sebagai lintasan lari. Bara berlari satu putaran per iterasi; gerbang start memeriksa
 * kondisi `while`, bendera range menunjukkan nilai `i` pada `for`, `continue` melompati sisa body, `break` keluar lintasan. */
import { motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';

type Var = { nama: string; nilai: string; status?: 'ubah' | 'baca' };
type Bendera = { nilai: string; status: 'tunggu' | 'aktif' | 'selesai' | 'lewati' };
type S = { putaran: number; lari: boolean; keluar: boolean; vars: Var[]; gerbang?: { label: string; hasil?: boolean }; bendera?: Bendera[]; aksi?: 'break' | 'continue' };

const CX = 330, CY = 230, RX = 230, RY = 140;
const titik = (t: number) => ({ x: CX + RX * Math.cos(Math.PI / 2 + t * Math.PI * 2), y: CY + RY * Math.sin(Math.PI / 2 + t * Math.PI * 2) });
const JALUR = Array.from({ length: 33 }, (_, k) => titik(k / 32));

function Pelari({ s, kunci }: { s: S; kunci: number }) {
  const awal = titik(0);
  if (s.keluar) {
    return (
      <motion.g key={`keluar-${kunci}`} initial={{ x: awal.x, y: awal.y }} animate={{ x: [awal.x, awal.x + 120, 700], y: [awal.y, awal.y + 30, awal.y + 30] }} transition={{ duration: 1.6, ease: [0.45, 0, 0.25, 1] }}>
        <MiniBara lari />
      </motion.g>
    );
  }
  if (s.lari) {
    return (
      <g>
        <motion.path key={`jejak-${kunci}`} d={`M${CX} ${CY + RY} A ${RX} ${RY} 0 1 1 ${CX} ${CY - RY} A ${RX} ${RY} 0 1 1 ${CX} ${CY + RY}`} fill="none" stroke="#ffd08a" strokeWidth={6} strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.9 }} animate={{ pathLength: 1, opacity: [0.9, 0.9, 0] }} transition={{ duration: 2.2, ease: [0.45, 0, 0.55, 1], opacity: { duration: 2.8, times: [0, 0.75, 1] } }} />
        <motion.g key={`lari-${kunci}`} initial={{ x: awal.x, y: awal.y }} animate={{ x: JALUR.map((p) => p.x), y: JALUR.map((p) => p.y) }} transition={{ duration: 2.2, ease: [0.45, 0, 0.55, 1] }}>
          <MiniBara lari />
        </motion.g>
      </g>
    );
  }
  return <motion.g initial={false} animate={{ x: awal.x, y: awal.y }}><MiniBara /></motion.g>;
}

function MiniBara({ lari }: { lari?: boolean }) {
  return (
    <motion.g animate={lari ? { y: [0, -6, 0] } : { y: 0 }} transition={{ duration: 0.25, repeat: lari ? Infinity : 0 }}>
      <ellipse cy={22} rx={16} ry={4} fill="#000" opacity={0.35} />
      <path d="M0 -22 C14 -22 18 -8 17 4 C16 16 8 22 0 22 C-8 22 -16 16 -17 4 C-18 -8 -14 -22 0 -22 Z" fill="#ff8a3d" stroke="#ffd08a" strokeWidth={2} />
      <path d="M-6 -20 Q-8 -32 0 -36 Q-2 -28 4 -28 Q4 -34 10 -32 Q6 -26 8 -20 Z" fill="#ffd66b" />
      <circle cx={-6} cy={-6} r={3} fill="#1f1530" /><circle cx={6} cy={-6} r={3} fill="#1f1530" />
      <path d="M-5 4 Q0 9 5 4" stroke="#5c1b0f" strokeWidth={2} fill="none" strokeLinecap="round" />
    </motion.g>
  );
}

function Gambar({ s, i }: { s: S; i: number }) {
  const start = titik(0);
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <defs>
        <linearGradient id="trek" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#b4472a" /><stop offset="100%" stopColor="#7c2d1b" /></linearGradient>
      </defs>
      <ellipse cx={CX} cy={CY} rx={RX + 26} ry={RY + 26} fill="#1d6b45" opacity={0.25} />
      <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="none" stroke="url(#trek)" strokeWidth={40} />
      <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={2} strokeDasharray="12 14" />
      <ellipse cx={CX} cy={CY} rx={RX - 60} ry={RY - 50} fill="#12301f" opacity={0.6} />
      <ellipse cx={CX} cy={CY} rx={RX + 14} ry={RY + 14} fill="none" stroke="#fff" strokeOpacity={0.12} strokeWidth={1.5} />
      <ellipse cx={CX} cy={CY} rx={RX - 14} ry={RY - 14} fill="none" stroke="#fff" strokeOpacity={0.12} strokeWidth={1.5} />
      {Array.from({ length: 22 }, (_, k) => { const p = titik(k / 22); const dx = (p.x - CX) * 0.22, dy = (p.y - CY) * 0.3; return <motion.circle key={k} cx={p.x + dx} cy={p.y + dy} r={3} fill={['#f472b6', '#38bdf8', '#fbbf24', '#a3e635'][k % 4]} opacity={0.5} animate={{ cy: [p.y + dy, p.y + dy - 4, p.y + dy] }} transition={{ duration: 0.6 + (k % 3) * 0.2, repeat: Infinity, delay: k * 0.05 }} />; })}
      {/* garis start + gerbang */}
      <rect x={start.x - 4} y={start.y - 24} width={8} height={48} fill="#fff" />
      {s.gerbang && (
        <g transform={`translate(${start.x} ${start.y - 64})`}>
          <rect x={-90} y={-20} width={180} height={36} rx={12} fill="#141830" stroke={s.gerbang.hasil === undefined ? '#7d97ff' : s.gerbang.hasil ? '#34d399' : '#f43f5e'} strokeWidth={2.5} />
          <text textAnchor="middle" y={4} fill="#e8ebf5" fontSize={13} fontWeight={700} fontFamily="ui-monospace,monospace">{s.gerbang.label}{s.gerbang.hasil === undefined ? '' : s.gerbang.hasil ? '  ✓' : '  ✕'}</text>
        </g>
      )}
      {/* jalan keluar */}
      <path d={`M${start.x} ${start.y + 30} L700 ${start.y + 30}`} stroke="#2b3157" strokeWidth={22} strokeLinecap="round" opacity={0.7} />
      <text x={690} y={start.y + 60} textAnchor="end" fill="#94a3b8" fontSize={11} fontWeight={700}>keluar loop →</text>
      {/* tengah: penghitung putaran */}
      <text x={CX} y={CY - 18} textAnchor="middle" fill="#9fe3bd" fontSize={12} fontWeight={800} letterSpacing={2}>ITERASI</text>
      <motion.text key={s.putaran} x={CX} y={CY + 30} textAnchor="middle" fill="#fff" fontSize={52} fontWeight={900} fontFamily="ui-monospace,monospace" initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{s.putaran}</motion.text>
      {s.aksi && (
        <g key={`${s.aksi}-${i}`} transform={`translate(${CX} ${CY + 80})`}><motion.g initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: -6 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
          <rect x={-62} y={-18} width={124} height={34} rx={10} fill={s.aksi === 'break' ? '#f43f5e' : '#fbbf24'} />
          <text textAnchor="middle" y={6} fontSize={16} fontWeight={900} fill="#14101f" fontFamily="ui-monospace,monospace">{s.aksi};</text>
        </motion.g></g>
      )}
      {/* bendera range */}
      {s.bendera?.map((b, k) => {
        const p = titik(0.08 + (k / s.bendera!.length) * 0.84);
        const w = b.status === 'aktif' ? '#ffd08a' : b.status === 'selesai' ? '#34d399' : b.status === 'lewati' ? '#fbbf24' : '#64748b';
        return (
          <g key={k} transform={`translate(${p.x} ${p.y - 34})`}><motion.g animate={{ scale: b.status === 'aktif' ? 1.25 : 1 }}>
            <line x1={0} y1={0} x2={0} y2={30} stroke="#cbd5e1" strokeWidth={2} />
            <path d="M0 0 L26 7 L0 14 Z" fill={w} />
            <text x={9} y={11} fontSize={10} fontWeight={900} fill="#14101f">{b.nilai}</text>
            {b.status === 'lewati' && <text x={-4} y={-6} fontSize={10} fill="#fbbf24" fontWeight={800}>skip</text>}
          </motion.g></g>
        );
      })}
      <Pelari s={s} kunci={i} />
      {/* variable */}
      <g transform="translate(610 40)">
        {s.vars.map((v, k) => (
          <g key={v.nama} transform={`translate(0 ${k * 62})`}>
            <rect width={160} height={50} rx={12} fill="#5a3a26" stroke={v.status === 'ubah' ? '#fbbf24' : v.status === 'baca' ? '#38bdf8' : '#ffffff22'} strokeWidth={v.status ? 3 : 1.5} />
            <text x={12} y={20} fill="#f6efe2" fontSize={11} fontWeight={800} fontFamily="ui-monospace,monospace">{v.nama}</text>
            <motion.text key={v.nilai} x={148} y={38} textAnchor="end" fill="#ffd08a" fontSize={22} fontWeight={900} fontFamily="ui-monospace,monospace" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}>{v.nilai}</motion.text>
          </g>
        ))}
      </g>
    </svg>
  );
}

function skLoop(): Skenario<S> {
  const L: Langkah<S>[] = [{ baris: [1], kata: '`let mut n = 0;` lalu masuk `loop`. `loop` tidak punya syarat: ia berputar **selamanya** sampai bertemu `break`.', s: { putaran: 0, lari: false, keluar: false, vars: [{ nama: 'n', nilai: '0' }] } }];
  for (let n = 1; n <= 4; n++) {
    L.push({ baris: [3], kata: `Putaran ke-${n}: \`n += 1\` → n = ${n}.`, mood: 'senang', s: { putaran: n, lari: true, keluar: false, vars: [{ nama: 'n', nilai: String(n), status: 'ubah' }] } });
    if (n < 4) L.push({ baris: [4], kata: `\`n == 4\`? ${n} bukan 4, jadi \`break\` dilewati dan Bara lari lagi.`, mood: 'mikir', s: { putaran: n, lari: false, keluar: false, vars: [{ nama: 'n', nilai: String(n), status: 'baca' }] } });
  }
  L.push({ baris: [4, 5], kata: '`n == 4` true → `break;` dijalankan: Bara langsung keluar lintasan, sisa body tidak dikerjakan.', mood: 'kaget', efek: 'percik', s: { putaran: 4, lari: false, keluar: true, aksi: 'break', vars: [{ nama: 'n', nilai: '4', status: 'baca' }] } });
  L.push({ baris: [8], kata: '`break n * 10` bahkan bisa membawa nilai keluar: `loop` adalah expression, jadi `hasil` = 40.', mood: 'bangga', efek: 'sukses', s: { putaran: 4, lari: false, keluar: true, vars: [{ nama: 'n', nilai: '4' }, { nama: 'hasil', nilai: '40', status: 'ubah' }] } });
  return { id: 'loop', nama: 'loop & break', kode: `let mut n = 0;
let hasil = loop {
    n += 1;
    if n == 4 {
        break n * 10;
    }
};
// hasil == 40`, langkah: L };
}

function skWhile(): Skenario<S> {
  const L: Langkah<S>[] = [{ baris: [1], kata: 'Tangki berisi 10 liter. `while` memeriksa syarat di **gerbang start sebelum setiap putaran**.', s: { putaran: 0, lari: false, keluar: false, vars: [{ nama: 'tangki', nilai: '10' }], gerbang: { label: 'tangki > 0' } } }];
  let t = 10, put = 0;
  while (t > 0) {
    L.push({ baris: [2], kata: `\`tangki > 0\` → \`${t} > 0\` true: boleh masuk putaran.`, mood: 'senang', s: { putaran: put, lari: false, keluar: false, vars: [{ nama: 'tangki', nilai: String(t), status: 'baca' }], gerbang: { label: 'tangki > 0', hasil: true } } });
    t -= 3; put++;
    L.push({ baris: [3], kata: `Satu putaran menghabiskan 3 liter: tangki = ${t}.`, s: { putaran: put, lari: true, keluar: false, vars: [{ nama: 'tangki', nilai: String(t), status: 'ubah' }], gerbang: { label: 'tangki > 0' } } });
  }
  L.push({ baris: [2], kata: `\`${t} > 0\` false. Gerbang menolak, Bara keluar tanpa menjalankan body lagi. Total ${put} putaran.`, mood: 'jelas', efek: 'percik', s: { putaran: put, lari: false, keluar: true, vars: [{ nama: 'tangki', nilai: String(t), status: 'baca' }], gerbang: { label: 'tangki > 0', hasil: false } } });
  L.push({ baris: [5], kata: 'Perhatikan: tangki berakhir negatif (−2) karena syarat baru dicek **di awal** putaran berikutnya. Pakai `while` saat jumlah putaran tidak diketahui sebelumnya.', mood: 'mikir', s: { putaran: put, lari: false, keluar: true, vars: [{ nama: 'tangki', nilai: String(t) }], gerbang: { label: 'tangki > 0', hasil: false } } });
  return { id: 'while', nama: 'while', kode: `let mut tangki = 10;
while tangki > 0 {
    tangki -= 3;
}
println!("{tangki}"); // -2`, langkah: L };
}

function skFor(): Skenario<S> {
  const B = (aktif: number, sel: number[], skip: number[]): Bendera[] => [1, 2, 3, 4, 5].map((v) => ({ nilai: String(v), status: v === aktif ? 'aktif' : skip.includes(v) ? 'lewati' : sel.includes(v) ? 'selesai' : 'tunggu' }));
  const L: Langkah<S>[] = [{ baris: [2], kata: '`1..=5` adalah **range inklusif**: 1, 2, 3, 4, 5 (ditandai bendera). `for` mengambil satu nilai per putaran ke variable `i`.', s: { putaran: 0, lari: false, keluar: false, vars: [{ nama: 'total', nilai: '0' }], bendera: B(0, [], []) } }];
  let total = 0; const sel: number[] = []; const skip: number[] = [];
  for (let i = 1; i <= 5; i++) {
    if (i === 3) {
      skip.push(3);
      L.push({ baris: [3, 4], kata: '`i == 3` → `continue;` Sisa body (`total += i`) **dilewati**, tetapi loop lanjut ke nilai berikutnya.', mood: 'kaget', efek: 'percik', s: { putaran: i, lari: true, keluar: false, aksi: 'continue', vars: [{ nama: 'i', nilai: '3', status: 'baca' }, { nama: 'total', nilai: String(total) }], bendera: B(3, sel, skip) } });
      continue;
    }
    total += i; sel.push(i);
    L.push({ baris: [6], kata: `i = ${i}: \`total += i\` → total = ${total}.`, mood: 'senang', s: { putaran: i, lari: true, keluar: false, vars: [{ nama: 'i', nilai: String(i) }, { nama: 'total', nilai: String(total), status: 'ubah' }], bendera: B(i, sel, skip) } });
  }
  L.push({ baris: [8], kata: `Range habis, \`for\` berhenti sendiri tanpa \`break\`. total = 1 + 2 + 4 + 5 = ${total}. \`for\` tidak bisa kelebihan putaran: tidak ada index yang bisa keluar batas.`, mood: 'bangga', efek: 'sukses', s: { putaran: 5, lari: false, keluar: true, vars: [{ nama: 'total', nilai: String(total), status: 'baca' }], bendera: B(0, sel, skip) } });
  return { id: 'for', nama: 'for, range & continue', kode: `let mut total = 0;
for i in 1..=5 {
    if i == 3 {
        continue;
    }
    total += i;
}
println!("{total}"); // 12`, langkah: L };
}

const DAFTAR = [skLoop(), skWhile(), skFor()];

export default function Loop({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> judul="Lintasan perulangan: loop, while, for" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
