/** Visual: perulangan sebagai orbit. Satelit mengelilingi planet satu kali per iterasi; nilai `for` berupa manik di
 * lintasan dan label variable melompat ke manik aktif; `while` dijaga gerbang kondisi; `break` melempar satelit
 * keluar orbit, `continue` melompati sisa body. Skenario bersarang mewarnai grid baris demi kolom; skenario pola
 * menunjukkan akumulator (tangki terisi) dan pencari maksimum (mahkota berpindah). */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { Bola, MONO, T, TerminalPy } from './bersama';

type Manik = { nilai: string; st: 'tunggu' | 'aktif' | 'selesai' | 'lewat' };
type Var = { nama: string; nilai: string; st?: 'ubah' | 'baca' };
type S = {
  putaran: number; orbit?: boolean; keluar?: boolean; manik?: Manik[]; namaVar?: string; gerbang?: { label: string; hasil?: boolean };
  aksi?: 'break' | 'continue' | 'else'; vars: Var[]; out: string[];
  grid?: { baris: number; kolom: number; terisi: number; aktif?: [number, number] };
  batang?: { nilai: number[]; aktif?: number; terbesar?: number; total?: number };
};

const CX = 250, CY = 235, RX = 190, RY = 112;
const titik = (t: number) => ({ x: CX + RX * Math.cos(Math.PI / 2 + t * Math.PI * 2), y: CY + RY * Math.sin(Math.PI / 2 + t * Math.PI * 2) });
const JALUR = Array.from({ length: 41 }, (_, k) => titik(k / 40));

function Satelit() {
  return (
    <g>
      <rect x={-22} y={-5} width={14} height={10} rx={2} fill="#38bdf8" />
      <rect x={8} y={-5} width={14} height={10} rx={2} fill="#38bdf8" />
      <circle r={10} fill="#e2e8f0" />
      <circle r={10} fill="none" stroke="#94a3b8" strokeWidth={2} />
      <circle cx={-3} cy={-3} r={3} fill="#fff" />
      <line x1={0} y1={-10} x2={0} y2={-18} stroke="#e2e8f0" strokeWidth={2} />
      <motion.circle cy={-19} r={2.5} fill="#f43f5e" animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />
    </g>
  );
}

function Orbit({ s, kunci }: { s: S; kunci: number }) {
  const awal = titik(0);
  return (
    <g>
      <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="none" stroke="#7d97ff" strokeOpacity={0.35} strokeWidth={2} strokeDasharray="3 7" />
      {/* planet */}
      <g transform={`translate(${CX} ${CY})`}>
        <motion.g animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}>
          <Bola r={52} warna="#6366f1">
            <path d="M-44 -14 Q-10 -22 30 -10 Q44 -6 50 0" stroke="#818cf8" strokeWidth={7} fill="none" opacity={0.7} />
            <path d="M-48 14 Q-6 4 38 18" stroke="#4f46e5" strokeWidth={6} fill="none" opacity={0.7} />
          </Bola>
        </motion.g>
        <ellipse rx={78} ry={14} fill="none" stroke="#c7d2fe" strokeOpacity={0.5} strokeWidth={3} transform="rotate(-14)" />
        <text textAnchor="middle" y={-4} fontSize={10} fontWeight={900} fill="#e0e7ff" letterSpacing={2}>ITERASI</text>
        <motion.text key={s.putaran} textAnchor="middle" y={24} fontSize={30} fontWeight={900} fill="#fff" fontFamily={MONO} initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{s.putaran}</motion.text>
      </g>
      {/* manik nilai */}
      {s.manik?.map((m, k) => {
        const p = titik(0.1 + (k / Math.max(s.manik!.length, 1)) * 0.8);
        const w = m.st === 'aktif' ? '#fde68a' : m.st === 'selesai' ? '#34d399' : m.st === 'lewat' ? '#fbbf24' : '#475569';
        return (
          <g key={k} transform={`translate(${p.x} ${p.y})`}>
            <motion.g initial={false} animate={{ scale: m.st === 'aktif' ? 1.3 : 1 }}>
              <circle r={15} fill={w} opacity={m.st === 'tunggu' ? 0.6 : 1} />
              <text textAnchor="middle" y={5} fontSize={12} fontWeight={900} fill="#15102a" fontFamily={MONO}>{m.nilai}</text>
            </motion.g>
            {m.st === 'lewat' && <text y={-22} textAnchor="middle" fontSize={9.5} fontWeight={900} fill="#fbbf24">skip</text>}
          </g>
        );
      })}
      {s.namaVar && s.manik && (() => {
        const k = s.manik.findIndex((m) => m.st === 'aktif');
        if (k < 0) return null;
        const p = titik(0.1 + (k / s.manik.length) * 0.8);
        return (
          <motion.g initial={false} animate={{ x: p.x, y: p.y - 44 }} transition={{ type: 'spring', stiffness: 120, damping: 14 }}>
            <rect x={-20} y={-13} width={40} height={24} rx={8} fill="#f6efe2" />
            <text textAnchor="middle" y={4} fontSize={12} fontWeight={900} fill="#1f1530" fontFamily={MONO}>{s.namaVar}</text>
            <path d="M0 11 L0 26" stroke="#f6efe2" strokeWidth={2} strokeDasharray="3 3" />
          </motion.g>
        );
      })()}
      {/* gerbang */}
      {s.gerbang && (
        <g transform={`translate(${awal.x} ${awal.y + 38})`}>
          <rect x={-86} y={-15} width={172} height={30} rx={11} fill="#141830" stroke={s.gerbang.hasil === undefined ? '#7d97ff' : s.gerbang.hasil ? '#34d399' : '#f43f5e'} strokeWidth={2.4} />
          <text textAnchor="middle" y={5} fill="#e8ebf5" fontSize={12} fontWeight={800} fontFamily={MONO}>{s.gerbang.label}{s.gerbang.hasil === undefined ? '' : s.gerbang.hasil ? '  ✓' : '  ✕'}</text>
        </g>
      )}
      {/* satelit */}
      {s.keluar ? (
        <motion.g key={`k-${kunci}`} initial={{ x: awal.x, y: awal.y }} animate={{ x: [awal.x, awal.x + 140, 530], y: [awal.y, awal.y + 20, 440] }} transition={{ duration: 1.4, ease: 'easeIn' }}><Satelit /></motion.g>
      ) : s.orbit ? (
        <g>
          <motion.path key={`j-${kunci}`} d={`M${CX} ${CY + RY} A ${RX} ${RY} 0 1 1 ${CX} ${CY - RY} A ${RX} ${RY} 0 1 1 ${CX} ${CY + RY}`} fill="none" stroke="#7dd3fc" strokeWidth={4} strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.9 }} animate={{ pathLength: 1, opacity: [0.9, 0.9, 0] }} transition={{ duration: 2, ease: [0.45, 0, 0.55, 1], opacity: { duration: 2.6, times: [0, 0.75, 1] } }} />
          <motion.g key={`o-${kunci}`} initial={{ x: awal.x, y: awal.y }} animate={{ x: JALUR.map((p) => p.x), y: JALUR.map((p) => p.y) }} transition={{ duration: 2, ease: [0.45, 0, 0.55, 1] }}><Satelit /></motion.g>
        </g>
      ) : <motion.g initial={false} animate={{ x: awal.x, y: awal.y }}><Satelit /></motion.g>}
      <AnimatePresence>
        {s.aksi && (
          <g key={`${s.aksi}-${kunci}`} transform={`translate(${CX} ${CY - RY - 26})`}>
            <motion.g initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: -5 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 240, damping: 13 }}>
              <rect x={-58} y={-17} width={116} height={32} rx={10} fill={s.aksi === 'break' ? '#f43f5e' : s.aksi === 'continue' ? '#fbbf24' : '#22c55e'} />
              <text textAnchor="middle" y={6} fontSize={15} fontWeight={900} fill="#14101f" fontFamily={MONO}>{s.aksi}</text>
            </motion.g>
          </g>
        )}
      </AnimatePresence>
    </g>
  );
}

function Grid({ g }: { g: NonNullable<S['grid']> }) {
  const uk = 44;
  return (
    <g transform="translate(70 80)">
      <T x={0} y={-24} ukuran={11} warna="#94a3b8">loop luar = baris, loop dalam = kolom</T>
      {Array.from({ length: g.baris * g.kolom }, (_, k) => {
        const r = Math.floor(k / g.kolom), c = k % g.kolom;
        const isi = k < g.terisi;
        const aktif = g.aktif && g.aktif[0] === r && g.aktif[1] === c;
        return (
          <g key={k} transform={`translate(${c * (uk + 8)} ${r * (uk + 8)})`}>
            <motion.rect width={uk} height={uk} rx={10} initial={false} animate={{ fill: isi ? ['#f472b6', '#fb923c', '#facc15', '#4ade80', '#38bdf8'][r % 5] : '#1e293b', scale: aktif ? 1.12 : 1 }} stroke={aktif ? '#fff' : '#ffffff1a'} strokeWidth={aktif ? 3 : 1} />
            {isi && <text x={uk / 2} y={uk / 2 + 6} textAnchor="middle" fontSize={16} fontWeight={900} fill="#15102a">★</text>}
          </g>
        );
      })}
      {g.aktif && (
        <>
          <motion.rect initial={false} animate={{ y: g.aktif[0] * (uk + 8) - 4 }} x={-10} width={g.kolom * (uk + 8) + 12} height={uk + 8} rx={12} fill="none" stroke="#a78bfa" strokeWidth={2} strokeDasharray="6 5" />
          <motion.text initial={false} animate={{ y: g.aktif[0] * (uk + 8) + uk / 2 + 5 }} x={-18} textAnchor="end" fontSize={12} fontWeight={900} fill="#c4b5fd" fontFamily={MONO}>{`baris=${g.aktif[0]}`}</motion.text>
          <motion.text initial={false} animate={{ x: g.aktif[1] * (uk + 8) + uk / 2 }} y={g.baris * (uk + 8) + 16} textAnchor="middle" fontSize={12} fontWeight={900} fill="#fde68a" fontFamily={MONO}>{`kol=${g.aktif[1]}`}</motion.text>
        </>
      )}
    </g>
  );
}

function Batang({ b }: { b: NonNullable<S['batang']> }) {
  const maks = Math.max(...b.nilai);
  return (
    <g transform="translate(50 60)">
      {b.nilai.map((v, k) => {
        const h = (v / maks) * 230;
        const on = b.aktif === k;
        return (
          <g key={k} transform={`translate(${k * 62} ${260 - h})`}>
            <motion.rect width={46} height={h} rx={10} initial={{ scaleY: 0 }} animate={{ scaleY: 1, fill: on ? '#fde68a' : k === b.terbesar ? '#f59e0b' : '#3b82f6' }} style={{ originY: '100%' }} transition={{ delay: k * 0.05 }} />
            <text x={23} y={h + 22} textAnchor="middle" fontSize={13} fontWeight={800} fill="#e8ebf5" fontFamily={MONO}>{v}</text>
          </g>
        );
      })}
      {b.terbesar !== undefined && (
        <motion.g initial={false} animate={{ x: b.terbesar * 62 + 23, y: 260 - (b.nilai[b.terbesar]! / maks) * 230 - 26 }} transition={{ type: 'spring', stiffness: 110, damping: 12 }}>
          <path d="M-16 8 L-16 -6 L-8 2 L0 -10 L8 2 L16 -6 L16 8 Z" fill="#facc15" stroke="#a16207" strokeWidth={1.5} />
        </motion.g>
      )}
      {b.total !== undefined && (
        <g transform="translate(400 30)">
          <rect width={70} height={230} rx={16} fill="#0f172a" stroke="#22d3ee" strokeOpacity={0.6} />
          <motion.rect x={4} width={62} rx={12} initial={false} animate={{ y: 226 - Math.min(222, (b.total / b.nilai.reduce((a, c) => a + c, 0)) * 222), height: Math.min(222, (b.total / b.nilai.reduce((a, c) => a + c, 0)) * 222) }} fill="#22d3ee" opacity={0.8} />
          <text x={35} y={-10} textAnchor="middle" fontSize={11} fontWeight={900} fill="#67e8f9">total</text>
          <motion.text key={b.total} x={35} y={120} textAnchor="middle" fontSize={18} fontWeight={900} fill="#fff" fontFamily={MONO} initial={{ scale: 1.5 }} animate={{ scale: 1 }}>{b.total}</motion.text>
        </g>
      )}
    </g>
  );
}

function Gambar({ s, i }: { s: S; i: number }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      {s.grid ? <Grid g={s.grid} /> : s.batang ? <Batang b={s.batang} /> : <Orbit s={s} kunci={i} />}
      <g transform="translate(570 30)">
        {s.vars.map((v, k) => (
          <g key={v.nama} transform={`translate(0 ${k * 50})`}>
            <rect width={210} height={40} rx={12} fill="#111735" stroke={v.st === 'ubah' ? '#fbbf24' : v.st === 'baca' ? '#38bdf8' : '#ffffff22'} strokeWidth={v.st ? 2.5 : 1} />
            <text x={14} y={25} fill="#c4b5fd" fontSize={13} fontWeight={800} fontFamily={MONO}>{v.nama}</text>
            <motion.text key={v.nilai} x={196} y={26} textAnchor="end" fill="#fde68a" fontSize={16} fontWeight={900} fontFamily={MONO} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}>{v.nilai}</motion.text>
          </g>
        ))}
      </g>
      <foreignObject x={560} y={250} width={225} height={180}>
        <TerminalPy baris={s.out} />
      </foreignObject>
    </svg>
  );
}

function skWhile(): Skenario<S> {
  const L: Langkah<S>[] = [{ baris: [1], kata: 'Saldo 100 ribu, setiap minggu jajan 30 ribu. `while` memeriksa gerbang **sebelum** setiap putaran.', s: { putaran: 0, vars: [{ nama: 'saldo', nilai: '100' }, { nama: 'minggu', nilai: '0' }], gerbang: { label: 'saldo >= 30' }, out: [] } }];
  let saldo = 100, mg = 0; const out: string[] = [];
  while (saldo >= 30) {
    L.push({ baris: [3], kata: `\`${saldo} >= 30\` True: masuk putaran.`, s: { putaran: mg, vars: [{ nama: 'saldo', nilai: String(saldo), st: 'baca' }, { nama: 'minggu', nilai: String(mg) }], gerbang: { label: 'saldo >= 30', hasil: true }, out: [...out] } });
    saldo -= 30; mg++; out.push(`minggu ${mg}: sisa ${saldo}`);
    L.push({ baris: [4, 5, 6], kata: `Satu orbit: saldo turun jadi ${saldo}, minggu jadi ${mg}.`, mood: 'senang', s: { putaran: mg, orbit: true, vars: [{ nama: 'saldo', nilai: String(saldo), st: 'ubah' }, { nama: 'minggu', nilai: String(mg), st: 'ubah' }], gerbang: { label: 'saldo >= 30' }, out: [...out] } });
  }
  L.push({ baris: [3], kata: `\`${saldo} >= 30\` False: gerbang menutup, loop selesai setelah ${mg} putaran.`, mood: 'jelas', efek: 'percik', s: { putaran: mg, keluar: true, vars: [{ nama: 'saldo', nilai: String(saldo), st: 'baca' }, { nama: 'minggu', nilai: String(mg) }], gerbang: { label: 'saldo >= 30', hasil: false }, out: [...out] } });
  L.push({ kata: 'Ingat: sesuatu di body **harus** mendekatkan kondisi ke False (di sini saldo berkurang). Kalau tidak, loop berputar selamanya.', mood: 'mikir', siapa: 'cek', s: { putaran: mg, vars: [{ nama: 'saldo', nilai: String(saldo) }, { nama: 'minggu', nilai: String(mg) }], gerbang: { label: 'saldo >= 30', hasil: false }, out: [...out] } });
  return { id: 'while', nama: 'while', kode: `saldo = 100
minggu = 0
while saldo >= 30:
    saldo -= 30
    minggu += 1
    print(f"minggu {minggu}: sisa {saldo}")`, langkah: L };
}

function skFor(): Skenario<S> {
  const nilai = ['0', '2', '4', '6', '8'];
  const M = (a: number): Manik[] => nilai.map((v, k) => ({ nilai: v, st: k === a ? 'aktif' : k < a ? 'selesai' : 'tunggu' }));
  const L: Langkah<S>[] = [{ baris: [1], kata: '`range(0, 10, 2)` menghasilkan 0, 2, 4, 6, 8: mulai 0, berhenti **sebelum** 10, lompat 2. Nilainya jadi manik di orbit.', s: { putaran: 0, manik: M(-1), vars: [{ nama: 'jumlah', nilai: '0' }], out: [] } }];
  let j = 0;
  nilai.forEach((v, k) => {
    j += Number(v);
    L.push({ baris: [2, 3], kata: `Label \`i\` melompat ke manik ${v}. \`jumlah += i\` → ${j}.`, efek: k === 0 ? 'percik' : undefined, s: { putaran: k + 1, orbit: true, manik: M(k), namaVar: 'i', vars: [{ nama: 'i', nilai: v, st: 'baca' }, { nama: 'jumlah', nilai: String(j), st: 'ubah' }], out: [] } });
  });
  L.push({ baris: [4], kata: 'Manik habis, `for` berhenti sendiri. Tidak perlu penghitung manual dan tidak mungkin lupa menaikkan `i`.', mood: 'bangga', efek: 'sukses', s: { putaran: 5, manik: nilai.map((v) => ({ nilai: v, st: 'selesai' })), vars: [{ nama: 'jumlah', nilai: String(j) }], out: [String(j)] } });
  L.push({ baris: [6, 7], kata: '`for` bisa menyusuri **apa saja yang iterable**: list, string (per huruf), dict, file. `range` hanya salah satunya.', mood: 'jelas', s: { putaran: 3, manik: [{ nilai: 'k', st: 'selesai' }, { nilai: 'o', st: 'selesai' }, { nilai: 'p', st: 'aktif' }, { nilai: 'i', st: 'tunggu' }], namaVar: 'h', vars: [{ nama: 'h', nilai: '"p"', st: 'baca' }], out: [String(j), 'K', 'O', 'P'] } });
  return { id: 'for', nama: 'for & range', kode: `jumlah = 0
for i in range(0, 10, 2):
    jumlah += i
print(jumlah)

for h in "kopi":
    print(h.upper())`, langkah: L };
}

function skBreak(): Skenario<S> {
  const isi = ['4', '-1', '7', '0', '9'];
  const M = (a: number, lewat: number[]): Manik[] => isi.map((v, k) => ({ nilai: v, st: k === a ? 'aktif' : lewat.includes(k) ? 'lewat' : k < a ? 'selesai' : 'tunggu' }));
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Mencari angka 0 di data, sambil melewati angka negatif.', s: { putaran: 0, manik: M(-1, []), vars: [], out: [] } },
    { baris: [2, 3, 5], kata: '4 bukan negatif, bukan 0: dicetak.', s: { putaran: 1, orbit: true, manik: M(0, []), namaVar: 'x', vars: [{ nama: 'x', nilai: '4', st: 'baca' }], out: ['cek 4'] } },
    { baris: [3, 4], kata: '-1 negatif → `continue`: sisa body dilompati, **langsung** ke manik berikutnya.', mood: 'kaget', efek: 'percik', s: { putaran: 2, orbit: true, aksi: 'continue', manik: M(1, [1]), namaVar: 'x', vars: [{ nama: 'x', nilai: '-1', st: 'baca' }], out: ['cek 4'] } },
    { baris: [5, 6], kata: '7 diperiksa dan dicetak.', s: { putaran: 3, orbit: true, manik: M(2, [1]), namaVar: 'x', vars: [{ nama: 'x', nilai: '7', st: 'baca' }], out: ['cek 4', 'cek 7'] } },
    { baris: [6, 7, 8], kata: 'Ketemu 0 → `break`: satelit dilempar keluar orbit. 9 **tidak pernah** diperiksa.', mood: 'kaget', efek: 'percik', s: { putaran: 4, keluar: true, aksi: 'break', manik: M(3, [1]), namaVar: 'x', vars: [{ nama: 'x', nilai: '0', st: 'baca' }], out: ['cek 4', 'cek 7', 'cek 0', 'ketemu nol'] } },
    { baris: [9, 10], kata: 'Blok `else` milik `for` hanya jalan bila loop selesai **tanpa** `break`. Di sini dilewati. Pola ini rapi untuk "cari, kalau tidak ketemu beri tahu".', mood: 'jelas', s: { putaran: 4, aksi: 'else', manik: M(3, [1]), vars: [], out: ['cek 4', 'cek 7', 'cek 0', 'ketemu nol'] } },
  ];
  return { id: 'break', nama: 'break, continue, else', kode: `data = [4, -1, 7, 0, 9]
for x in data:
    if x < 0:
        continue
    print("cek", x)
    if x == 0:
        print("ketemu nol")
        break
else:
    print("tidak ada nol")`, langkah: L };
}

function skBersarang(): Skenario<S> {
  const L: Langkah<S>[] = [{ baris: [1], kata: 'Loop di dalam loop: untuk **setiap** baris, loop dalam berjalan penuh untuk semua kolom.', s: { putaran: 0, grid: { baris: 3, kolom: 4, terisi: 0 }, vars: [], out: [] } }];
  const out: string[] = [];
  for (let r = 0; r < 3; r++) {
    let teks = '';
    for (let c = 0; c < 4; c++) {
      teks += '*';
      if (c === 0 || c === 3) L.push({ baris: [2, 3], kata: c === 0 ? `Baris ${r}: loop dalam mulai dari kolom 0.` : `Kolom 3 selesai: loop dalam habis, teks baris "${teks}" dicetak.`, s: { putaran: r * 4 + c + 1, grid: { baris: 3, kolom: 4, terisi: r * 4 + c + 1, aktif: [r, c] }, vars: [{ nama: 'baris', nilai: String(r) }, { nama: 'kol', nilai: String(c), st: 'ubah' }, { nama: 'teks', nilai: `"${teks}"`, st: 'ubah' }], out: c === 3 ? [...out, teks] : [...out] } });
    }
    out.push(teks);
  }
  L.push({ baris: [5], kata: 'Total `3 × 4 = 12` kali body dalam dijalankan. Loop bersarang mengalikan jumlah kerja, jadi hati-hati dengan data besar.', mood: 'bangga', efek: 'sukses', s: { putaran: 12, grid: { baris: 3, kolom: 4, terisi: 12 }, vars: [], out } });
  return { id: 'bersarang', nama: 'loop bersarang', kode: `for baris in range(3):
    teks = ""
    for kol in range(4):
        teks += "*"
    print(teks)`, langkah: L };
}

function skPola(): Skenario<S> {
  const d = [12, 30, 18, 42, 25];
  const L: Langkah<S>[] = [{ baris: [1, 2, 3], kata: 'Dua pola paling sering: **akumulator** (menjumlah) dan **pencari maksimum** (mengingat yang terbaik sejauh ini).', s: { putaran: 0, batang: { nilai: d, total: 0 }, vars: [{ nama: 'total', nilai: '0' }, { nama: 'terbesar', nilai: '12' }], out: [] } }];
  let tot = 0, best = 0;
  d.forEach((v, k) => {
    tot += v; const naik = v > d[best]!; if (naik) best = k;
    L.push({ baris: naik ? [5, 6, 7] : [5], kata: naik ? `${v} lebih besar dari juara lama → mahkota pindah. total = ${tot}.` : `${v} ditambahkan ke tangki: total = ${tot}. Juara tetap ${d[best]}.`, mood: naik ? 'kaget' : 'senang', efek: naik ? 'percik' : undefined, s: { putaran: k + 1, batang: { nilai: d, aktif: k, terbesar: best, total: tot }, vars: [{ nama: 'total', nilai: String(tot), st: 'ubah' }, { nama: 'terbesar', nilai: String(d[best]), st: naik ? 'ubah' : 'baca' }], out: [] } });
  });
  L.push({ baris: [8], kata: 'Selesai. Python juga punya `sum()` dan `max()` untuk pola ini, tetapi memahami loop-nya membuatmu bisa menulis variasi sendiri (misalnya total bersyarat).', mood: 'bangga', efek: 'sukses', s: { putaran: 5, batang: { nilai: d, terbesar: best, total: tot }, vars: [{ nama: 'total', nilai: String(tot) }, { nama: 'terbesar', nilai: String(d[best]) }], out: [`${tot} ${d[best]}`] } });
  return { id: 'pola', nama: 'akumulator & maksimum', kode: `data = [12, 30, 18, 42, 25]
total = 0
terbesar = data[0]
for x in data:
    total += x
    if x > terbesar:
        terbesar = x
print(total, terbesar)`, langkah: L };
}

const DAFTAR = [skWhile(), skFor(), skBreak(), skBersarang(), skPola()];

export default function Loop({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py judul="Orbit perulangan" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
