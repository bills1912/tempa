/** Visual "model dari nol": gradient descent (bola menggelinding di lembah loss sambil garis regresi menyesuaikan),
 * sigmoid yang stabil, MLP dengan forward (cahaya maju) & backprop (gradien merah mundur), konvolusi & pooling
 * (kernel bergeser), Adam vs SGD di lembah memanjang + jadwal laju belajar, dan K-Means dari nol (k-means++ & Lloyd). */
import { motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { Bola, MONO, T, TerminalPy } from './bersama';

type S = {
  gd?: { w: number; jejak: number[]; lr: number };
  sig?: { z?: number; stabil?: boolean; meledak?: boolean };
  mlp?: { arah: 'diam' | 'maju' | 'mundur'; loss?: string };
  konv?: { pos: number; peta: (number | null)[]; pool?: boolean };
  opt?: { langkah: number; jadwal?: boolean };
  km?: { tahap: number; pusat: [number, number][] };
  out: string[];
};

/* ---------- gradient descent ---------- */
const DATA: [number, number][] = [[1, 2.1], [2, 3.9], [3, 6.2], [4, 7.8], [5, 10.1]];
const loss = (w: number) => DATA.reduce((a, [x, y]) => a + (w * x - y) ** 2, 0) / DATA.length;
function GD({ g }: { g: NonNullable<S['gd']> }) {
  const X = (w: number) => 50 + ((w + 0.5) / 4.5) * 230;
  const Y = (l: number) => 330 - Math.min(l, 60) * 3.6;
  const kurva = Array.from({ length: 61 }, (_, k) => { const w = -0.5 + (k / 60) * 4.5; return `${k ? 'L' : 'M'} ${X(w)} ${Y(loss(w))}`; }).join(' ');
  return (
    <g>
      <T x={50} y={80} ukuran={11} warna="#94a3b8">lembah loss (MSE terhadap w)</T>
      <path d={`${kurva} L ${X(4)} 340 L ${X(-0.5)} 340 Z`} fill="#4338ca" opacity={0.25} />
      <path d={kurva} stroke="#818cf8" strokeWidth={3} fill="none" />
      {g.jejak.map((w, k) => <circle key={k} cx={X(w)} cy={Y(loss(w))} r={3} fill="#fde68a" opacity={0.3 + (k / g.jejak.length) * 0.6} />)}
      <motion.g initial={false} animate={{ x: X(g.w), y: Y(loss(g.w)) - 14 }} transition={{ type: 'spring', stiffness: 50, damping: 10 }}>
        <motion.g animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}><Bola r={13} warna="#facc15" /></motion.g>
      </motion.g>
      <text x={X(g.w)} y={360} textAnchor="middle" fontSize={11} fontWeight={900} fill="#fde68a" fontFamily={MONO}>w={g.w.toFixed(2)}</text>
      {/* garis regresi */}
      <g transform="translate(320 110)">
        <rect width={220} height={170} rx={14} fill="#0f172a" stroke="#ffffff14" />
        {DATA.map(([x, y]) => <circle key={x} cx={20 + x * 36} cy={160 - y * 14} r={5} fill="#22d3ee" />)}
        <motion.line x1={20} y1={160} initial={false} animate={{ x2: 20 + 5.5 * 36, y2: 160 - g.w * 5.5 * 14 }} stroke="#f472b6" strokeWidth={3} transition={{ type: 'spring', stiffness: 50, damping: 10 }} />
        <text x={110} y={-8} textAnchor="middle" fontSize={11} fontWeight={900} fill="#f9a8d4" fontFamily={MONO}>y = w·x</text>
      </g>
    </g>
  );
}

/* ---------- sigmoid ---------- */
function Sig({ s }: { s: NonNullable<S['sig']> }) {
  const X = (z: number) => 60 + ((z + 8) / 16) * 440;
  const Y = (p: number) => 320 - p * 220;
  const kurva = Array.from({ length: 81 }, (_, k) => { const z = -8 + k * 0.2; return `${k ? 'L' : 'M'} ${X(z)} ${Y(1 / (1 + Math.exp(-z)))}`; }).join(' ');
  return (
    <g>
      <line x1={60} y1={320} x2={500} y2={320} stroke="#475569" /><line x1={X(0)} y1={90} x2={X(0)} y2={330} stroke="#475569" strokeDasharray="4 4" />
      <line x1={60} y1={Y(0.5)} x2={500} y2={Y(0.5)} stroke="#334155" strokeDasharray="4 4" />
      <motion.path d={kurva} stroke="#34d399" strokeWidth={4} fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} />
      <T x={64} y={Y(1) - 6} ukuran={10.5} warna="#94a3b8">1</T><T x={64} y={Y(0) - 6} ukuran={10.5} warna="#94a3b8">0</T>
      {s.z !== undefined && (
        <motion.g initial={false} animate={{ x: X(s.z), y: Y(1 / (1 + Math.exp(-s.z))) }} transition={{ type: 'spring', stiffness: 60, damping: 11 }}>
          <circle r={9} fill="#fde68a" />
          <text y={-16} textAnchor="middle" fontSize={11} fontWeight={900} fill="#fde68a" fontFamily={MONO}>z={s.z} → {(1 / (1 + Math.exp(-s.z))).toFixed(3)}</text>
        </motion.g>
      )}
      {s.meledak && (
        <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 12 }}>
          <rect x={120} y={360} width={330} height={40} rx={12} fill="#7f1d1d" stroke="#f87171" />
          <text x={285} y={386} textAnchor="middle" fontSize={12} fontWeight={900} fill="#fecaca" fontFamily={MONO}>np.exp(1000) → inf  (overflow!)</text>
        </motion.g>
      )}
      {s.stabil && (
        <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 12 }}>
          <rect x={120} y={360} width={330} height={40} rx={12} fill="#052e16" stroke="#4ade80" />
          <text x={285} y={386} textAnchor="middle" fontSize={12} fontWeight={900} fill="#bbf7d0" fontFamily={MONO}>z&lt;0: exp(z)/(1+exp(z)) aman ✓</text>
        </motion.g>
      )}
    </g>
  );
}

/* ---------- MLP ---------- */
const LAPIS = [3, 4, 4, 1];
const posNeuron = (l: number, k: number) => ({ x: 70 + l * 140, y: 230 + (k - (LAPIS[l]! - 1) / 2) * 62 });
function Mlp({ m }: { m: NonNullable<S['mlp']> }) {
  const garis: { a: { x: number; y: number }; b: { x: number; y: number }; l: number; i: number }[] = [];
  LAPIS.slice(0, -1).forEach((n, l) => { for (let a = 0; a < n; a++) for (let b = 0; b < LAPIS[l + 1]!; b++) garis.push({ a: posNeuron(l, a), b: posNeuron(l + 1, b), l, i: a * 7 + b }); });
  return (
    <g>
      {garis.map((g, k) => <line key={k} x1={g.a.x} y1={g.a.y} x2={g.b.x} y2={g.b.y} stroke="#334155" strokeWidth={1.5 + ((g.i * 13) % 5) * 0.5} />)}
      {m.arah !== 'diam' && garis.map((g, k) => {
        const maju = m.arah === 'maju';
        const tunda = (maju ? g.l : LAPIS.length - 2 - g.l) * 0.55;
        return (
          <motion.circle key={`p${k}-${m.arah}`} r={3.5} fill={maju ? '#fde68a' : '#f43f5e'}
            initial={{ cx: maju ? g.a.x : g.b.x, cy: maju ? g.a.y : g.b.y, opacity: 0 }}
            animate={{ cx: maju ? [g.a.x, g.b.x] : [g.b.x, g.a.x], cy: maju ? [g.a.y, g.b.y] : [g.b.y, g.a.y], opacity: [0, 1, 0] }}
            transition={{ duration: 0.55, delay: tunda + (k % 5) * 0.03, repeat: Infinity, repeatDelay: 1.6 }} />
        );
      })}
      {LAPIS.map((n, l) => Array.from({ length: n }, (_, k) => {
        const p = posNeuron(l, k);
        return (
          <g key={`${l}-${k}`} transform={`translate(${p.x} ${p.y})`}>
            <motion.circle r={18} fill={l === 0 ? '#0ea5e9' : l === LAPIS.length - 1 ? '#f59e0b' : '#7c3aed'} animate={m.arah === 'maju' ? { scale: [1, 1.2, 1] } : m.arah === 'mundur' ? { stroke: ['#0b0e1c', '#f43f5e', '#0b0e1c'] } : {}} transition={{ duration: 0.5, delay: (m.arah === 'maju' ? l : LAPIS.length - 1 - l) * 0.55, repeat: m.arah === 'diam' ? 0 : Infinity, repeatDelay: 1.6 }} stroke="#0b0e1c" strokeWidth={3} />
            <ellipse cx={-6} cy={-7} rx={6} ry={3} fill="#fff" opacity={0.35} />
          </g>
        );
      }))}
      {['input', 'hidden ReLU', 'hidden ReLU', 'output σ'].map((t, l) => <T key={l} x={70 + l * 140} y={400} tengah ukuran={10.5} warna="#94a3b8">{t}</T>)}
      {m.loss && <g transform="translate(470 100)"><rect x={-50} y={-18} width={100} height={34} rx={12} fill="#422006" stroke="#fbbf24" /><text textAnchor="middle" y={5} fontSize={12} fontWeight={900} fill="#fde68a" fontFamily={MONO}>loss {m.loss}</text></g>}
    </g>
  );
}

/* ---------- konvolusi ---------- */
const CITRA = [[0, 0, 1, 1, 0], [0, 1, 1, 1, 0], [1, 1, 0, 1, 1], [0, 1, 1, 1, 0], [0, 0, 1, 0, 0]];
const KERNEL = [[1, 0, -1], [1, 0, -1], [1, 0, -1]];
const hasilKonv = (r: number, c: number) => KERNEL.reduce((a, b, i) => a + b.reduce((x, k, j) => x + k * CITRA[r + i]![c + j]!, 0), 0);
function Konv({ k }: { k: NonNullable<S['konv']> }) {
  const uk = 40, r = Math.floor(k.pos / 3), c = k.pos % 3;
  return (
    <g>
      <g transform="translate(40 110)">
        <text y={-12} fontSize={11} fontWeight={900} fill="#7dd3fc" fontFamily={MONO}>citra 5×5</text>
        {CITRA.map((b, i) => b.map((v, j) => <rect key={`${i}${j}`} x={j * uk} y={i * uk} width={uk - 3} height={uk - 3} rx={6} fill={v ? '#e2e8f0' : '#1e293b'} />))}
        {CITRA.map((b, i) => b.map((v, j) => <text key={`t${i}${j}`} x={j * uk + 18} y={i * uk + 24} textAnchor="middle" fontSize={11} fontWeight={900} fill={v ? '#0b0e1c' : '#64748b'} fontFamily={MONO}>{v}</text>))}
        {k.pos >= 0 && <motion.rect initial={false} animate={{ x: c * uk - 3, y: r * uk - 3 }} width={uk * 3 + 3} height={uk * 3 + 3} rx={8} fill="#f59e0b" fillOpacity={0.15} stroke="#fbbf24" strokeWidth={3} transition={{ type: 'spring', stiffness: 90, damping: 14 }} />}
      </g>
      <g transform="translate(262 150)">
        <text y={-12} fontSize={11} fontWeight={900} fill="#fbbf24" fontFamily={MONO}>kernel</text>
        <text y={106} fontSize={10} fontWeight={800} fill="#fcd34d">tepi vertikal</text>
        {KERNEL.map((b, i) => b.map((v, j) => <g key={`${i}${j}`}><rect x={j * 30} y={i * 30} width={27} height={27} rx={5} fill={v > 0 ? '#16a34a' : v < 0 ? '#dc2626' : '#334155'} /><text x={j * 30 + 13} y={i * 30 + 18} textAnchor="middle" fontSize={11} fontWeight={900} fill="#fff" fontFamily={MONO}>{v}</text></g>))}
      </g>
      <g transform="translate(400 110)">
        <text y={-12} fontSize={11} fontWeight={900} fill="#f9a8d4" fontFamily={MONO}>{k.pool ? 'max pool → 1×1' : 'feature map 3×3'}</text>
        {k.peta.map((v, j) => (
          <g key={j} transform={`translate(${(j % 3) * 42} ${Math.floor(j / 3) * 42})`}>
            <motion.rect width={39} height={39} rx={7} initial={false} animate={{ fill: v === null ? '#1e293b' : v > 0 ? `rgba(34,197,94,${0.3 + Math.abs(v) / 4})` : v < 0 ? `rgba(239,68,68,${0.3 + Math.abs(v) / 4})` : '#334155', opacity: k.pool && v !== Math.max(...(k.peta as number[])) ? 0.3 : 1 }} stroke={j === k.pos ? '#fde68a' : 'none'} strokeWidth={2.5} />
            {v !== null && <motion.text key={v} x={19} y={25} textAnchor="middle" fontSize={13} fontWeight={900} fill="#fff" fontFamily={MONO} initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{v}</motion.text>}
          </g>
        ))}
      </g>
    </g>
  );
}

/* ---------- optimizer ---------- */
function Opt({ o }: { o: NonNullable<S['opt']> }) {
  const cx = 290, cy = 220;
  const sgd: [number, number][] = [[-210, -70]];
  const adam: [number, number][] = [[-210, -70]];
  for (let k = 0; k < 14; k++) {
    const [x, y] = sgd[sgd.length - 1]!; sgd.push([x * 0.9 + 4, -y * 0.82]);
    const [ax, ay] = adam[adam.length - 1]!; adam.push([ax * 0.78, ay * 0.7]);
  }
  const n = Math.min(o.langkah, 14);
  const jalur = (p: [number, number][]) => p.slice(0, n + 1).map(([x, y], k) => `${k ? 'L' : 'M'} ${cx + x} ${cy + y}`).join(' ');
  return (
    <g>
      {[1, 0.78, 0.56, 0.36, 0.18].map((s, k) => <ellipse key={k} cx={cx} cy={cy} rx={250 * s} ry={90 * s} fill="none" stroke="#6366f1" strokeOpacity={0.2 + k * 0.1} strokeWidth={2} />)}
      <circle cx={cx} cy={cy} r={6} fill="#fde68a" />
      <motion.path d={jalur(sgd)} stroke="#f472b6" strokeWidth={3} fill="none" initial={false} animate={{ d: jalur(sgd) }} />
      <motion.path d={jalur(adam)} stroke="#22d3ee" strokeWidth={3.5} fill="none" initial={false} animate={{ d: jalur(adam) }} />
      <circle cx={cx + sgd[n]![0]} cy={cy + sgd[n]![1]} r={7} fill="#f472b6" />
      <circle cx={cx + adam[n]![0]} cy={cy + adam[n]![1]} r={7} fill="#22d3ee" />
      <rect x={40} y={360} width={14} height={14} rx={3} fill="#f472b6" /><T x={60} y={372} ukuran={11} warna="#f9a8d4">SGD: zig-zag di sisi curam</T>
      <rect x={260} y={360} width={14} height={14} rx={3} fill="#22d3ee" /><T x={280} y={372} ukuran={11} warna="#67e8f9">Adam: momentum + skala per arah</T>
      {o.jadwal && (
        <g transform="translate(60 80)">
          <text y={-6} fontSize={11} fontWeight={900} fill="#fde68a" fontFamily={MONO}>lr (step decay)</text>
          <path d="M 0 10 H 60 V 30 H 120 V 44 H 180 V 52" stroke="#fde68a" strokeWidth={3} fill="none" />
        </g>
      )}
    </g>
  );
}

/* ---------- k-means ---------- */
const PT: [number, number][] = Array.from({ length: 36 }, (_, k) => { const c = [[150, 140], [380, 150], [260, 300]][k % 3]!; return [c[0]! + ((k * 41) % 70) - 35, c[1]! + ((k * 59) % 60) - 30]; });
function Km({ k }: { k: NonNullable<S['km']> }) {
  const W = ['#38bdf8', '#f472b6', '#a3e635'];
  const dekat = (p: [number, number]) => k.pusat.reduce((b, c, j) => ((p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 < (p[0] - k.pusat[b]![0]) ** 2 + (p[1] - k.pusat[b]![1]) ** 2 ? j : b), 0);
  return (
    <g>
      {PT.map((p, j) => {
        const c = dekat(p);
        return (
          <g key={j}>
            {k.tahap >= 2 && <motion.line x1={p[0]} y1={p[1]} initial={false} animate={{ x2: k.pusat[c]![0], y2: k.pusat[c]![1] }} stroke={W[c]} strokeOpacity={0.25} />}
            <motion.circle cx={p[0]} cy={p[1]} r={6} initial={false} animate={{ fill: k.tahap >= 2 ? W[c] : '#94a3b8' }} />
          </g>
        );
      })}
      {k.pusat.map((p, j) => (
        <motion.g key={j} initial={{ scale: 0 }} animate={{ x: p[0], y: p[1], scale: 1 }} transition={{ type: 'spring', stiffness: 50, damping: 11, delay: k.tahap === 1 ? j * 0.4 : 0 }}>
          <circle r={15} fill="#0b0e1c" stroke={W[j]} strokeWidth={4} />
          <path d="M-8 0 H8 M0 -8 V8" stroke={W[j]} strokeWidth={4} strokeLinecap="round" />
        </motion.g>
      ))}
    </g>
  );
}

function Gambar({ s }: { s: S }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      {s.gd && <GD g={s.gd} />}
      {s.sig && <Sig s={s.sig} />}
      {s.mlp && <Mlp m={s.mlp} />}
      {s.konv && <Konv k={s.konv} />}
      {s.opt && <Opt o={s.opt} />}
      {s.km && <Km k={s.km} />}
      <foreignObject x={560} y={290} width={225} height={150}>
        <TerminalPy baris={s.out} />
      </foreignObject>
    </svg>
  );
}

function skGd(): Skenario<S> {
  const lr = 0.02;
  const ws = [0.2];
  for (let k = 0; k < 6; k++) { const w = ws[ws.length - 1]!; const grad = DATA.reduce((a, [x, y]) => a + 2 * (w * x - y) * x, 0) / DATA.length; ws.push(w - lr * grad); }
  const L: Langkah<S>[] = [{ baris: [1, 2], kata: 'Model `y = w·x`. Loss MSE membentuk **lembah**; tujuan kita mencari w di dasar lembah. Mulai dari tebakan w = 0.2: garisnya terlalu landai.', s: { gd: { w: ws[0]!, jejak: [], lr }, out: [`w=0.20 loss=${loss(0.2).toFixed(2)}`] } }];
  ws.slice(1, 5).forEach((w, k) => L.push({ baris: [4, 5, 6], kata: k === 0 ? 'Hitung **gradien** (kemiringan lembah di posisi bola), lalu melangkah berlawanan arah: `w -= lr * grad`. Garis merah ikut menegak.' : `Langkah ${k + 1}: makin dekat dasar, kemiringan mengecil, langkah ikut mengecil.`, efek: k === 0 ? 'percik' : undefined, s: { gd: { w, jejak: ws.slice(0, k + 1), lr }, out: ws.slice(0, k + 2).map((x) => `w=${x.toFixed(2)} loss=${loss(x).toFixed(2)}`).slice(-4) } }));
  L.push({ baris: [3], kata: '`lr` (learning rate) menentukan besar langkah. Terlalu besar: bola melompati lembah dan meledak; terlalu kecil: lambat sekali.', mood: 'mikir', s: { gd: { w: ws[6]!, jejak: ws.slice(0, 6), lr }, out: [`w=${ws[6]!.toFixed(2)} loss=${loss(ws[6]!).toFixed(2)}`, 'lr=0.2 → meledak', 'lr=0.0001 → lambat'] } });
  return { id: 'gd', nama: 'gradient descent', kode: `def mse(w, x, y):
    return np.mean((w * x - y) ** 2)
lr, w = 0.02, 0.2
for _ in range(100):
    grad = np.mean(2 * (w * x - y) * x)
    w -= lr * grad`, langkah: L };
}

function skSigmoid(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '**Sigmoid** memeras angka berapa pun ke rentang 0–1: dipakai regression logistik untuk mengubah skor menjadi peluang.', s: { sig: {}, out: [] } },
    { baris: [1, 2], kata: 'z = 0 → 0.5 (ragu-ragu).', s: { sig: { z: 0 }, out: ['0.5'] } },
    { baris: [1, 2], kata: 'z = 3 → 0.953: cukup yakin kelas 1.', efek: 'percik', s: { sig: { z: 3 }, out: ['0.5', '0.953'] } },
    { baris: [2], kata: 'Masalah: untuk z = −1000, `np.exp(-z)` = exp(1000) **overflow** jadi inf dan muncul peringatan.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { sig: { z: -7, meledak: true }, out: ['0.5', '0.953', 'RuntimeWarning: overflow'] } },
    { baris: [4, 5, 6, 7], kata: 'Versi **stabil**: untuk z negatif pakai bentuk `exp(z) / (1 + exp(z))`, yang tidak pernah menghitung exp dari angka besar positif. Hasilnya sama, tanpa overflow.', mood: 'bangga', efek: 'sukses', siapa: 'cek', vonis: 'ok', s: { sig: { z: -7, stabil: true }, out: ['0.5', '0.953', 'stabil: 0.0 ✓'] } },
  ];
  return { id: 'sigmoid', nama: 'sigmoid stabil', kode: `def sigmoid_naif(z):
    return 1 / (1 + np.exp(-z))

def sigmoid(z):
    out = np.empty_like(z, dtype=float)
    pos = z >= 0
    out[pos] = 1 / (1 + np.exp(-z[pos]))
    out[~pos] = np.exp(z[~pos]) / (1 + np.exp(z[~pos]))
    return out`, langkah: L.map((l, k) => ({ ...l, baris: [[1, 2], [1, 2], [1, 2], [2], [4, 5, 6, 7, 8, 9]][k] })) };
}

function skMlp(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '**MLP**: lapisan neuron yang saling terhubung. Setiap garis adalah satu bobot.', s: { mlp: { arah: 'diam' }, out: [] } },
    { baris: [4, 5, 6], kata: '**Forward pass**: input mengalir maju lapis demi lapis: `h = relu(X @ W1 + b1)` …sampai output peluang.', efek: 'percik', s: { mlp: { arah: 'maju' }, out: ['forward ok'] } },
    { baris: [7], kata: 'Bandingkan dengan label → **loss** (binary cross-entropy).', mood: 'mikir', s: { mlp: { arah: 'diam', loss: '0.693' }, out: ['forward ok', 'loss 0.693'] } },
    { baris: [9, 10, 11], kata: '**Backpropagation**: gradien loss mengalir **mundur** (merah) dengan chain rule, memberi tahu setiap bobot ke arah mana harus bergeser.', mood: 'kaget', efek: 'percik', s: { mlp: { arah: 'mundur', loss: '0.693' }, out: ['forward ok', 'loss 0.693', 'dW1, dW2, dW3'] } },
    { baris: [12], kata: 'Bobot diperbarui, lalu diulang ribuan kali: loss turun. Cek gradien dengan selisih numerik kecil untuk memastikan backprop benar.', mood: 'bangga', efek: 'sukses', s: { mlp: { arah: 'maju', loss: '0.081' }, out: ['forward ok', 'loss 0.693', 'dW1, dW2, dW3', 'epoch 500 loss 0.081'] } },
  ];
  return { id: 'mlp', nama: 'MLP & backprop', kode: `W1, W2, W3 = init(3, 4), init(4, 4), init(4, 1)

def maju(X):
    h1 = relu(X @ W1 + b1)
    h2 = relu(h1 @ W2 + b2)
    return sigmoid(h2 @ W3 + b3)
loss = bce(y, p)

d3 = (p - y) / len(y)
d2 = (d3 @ W3.T) * (h2 > 0)
d1 = (d2 @ W2.T) * (h1 > 0)
W3 -= lr * h2.T @ d3`, langkah: L };
}

function skKonv(): Skenario<S> {
  const semua = Array.from({ length: 9 }, (_, j) => hasilKonv(Math.floor(j / 3), j % 3));
  const L: Langkah<S>[] = [{ baris: [1], kata: '**Konvolusi**: kernel 3×3 kecil bergeser di atas citra. Di setiap posisi: kalikan per elemen, jumlahkan → satu angka.', s: { konv: { pos: -1, peta: Array(9).fill(null) }, out: [] } }];
  [0, 1, 2, 4, 8].forEach((p, k) => L.push({ baris: [3, 4, 5], kata: k === 0 ? `Posisi kiri atas: hasilnya ${semua[0]}. Kernel ini mendeteksi **tepi vertikal** (kiri terang, kanan gelap = positif).` : k === 4 ? 'Semua posisi selesai: feature map 3×3. Satu kernel = satu pola yang dicari; CNN mempelajari isi kernel sendiri.' : `Geser → posisi ${p + 1}: ${semua[p]}.`, efek: k === 4 ? 'percik' : undefined, s: { konv: { pos: p, peta: semua.map((v, j) => (j <= p ? v : null)) }, out: [] } }));
  L.push({ baris: [7], kata: '**Max pooling** mengambil nilai terbesar di jendela: ukuran mengecil, respons terkuat dipertahankan.', mood: 'bangga', efek: 'sukses', s: { konv: { pos: -1, peta: semua, pool: true }, out: [`max = ${Math.max(...semua)}`] } });
  return { id: 'konv', nama: 'konvolusi & pooling', kode: `out = np.zeros((3, 3))
for i in range(3):
    for j in range(3):
        jendela = citra[i:i + 3, j:j + 3]
        out[i, j] = np.sum(jendela * kernel)

pooled = out.max()`, langkah: L };
}

function skAdam(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Lembah loss yang **memanjang**: curam ke atas-bawah, landai ke kanan-kiri. Dasar di titik kuning.', s: { opt: { langkah: 0 }, out: [] } },
    { baris: [2], kata: 'SGD (merah muda) memantul zig-zag di sisi curam dan maju pelan di arah landai.', mood: 'mikir', s: { opt: { langkah: 6 }, out: [] } },
    { baris: [4, 5, 6, 7], kata: '**Adam** menyimpan rata-rata gradien (*momentum* `m`) dan rata-rata kuadratnya (`v`), sehingga setiap arah mendapat ukuran langkah sendiri: jalurnya mulus menuju dasar.', efek: 'percik', s: { opt: { langkah: 14 }, out: ['sgd   loss 0.42', 'adam  loss 0.003'] } },
    { baris: [9], kata: '**Jadwal laju belajar**: lr dikecilkan bertahap (step decay / cosine) agar langkah besar di awal dan halus di akhir.', mood: 'bangga', efek: 'sukses', s: { opt: { langkah: 14, jadwal: true }, out: ['sgd   loss 0.42', 'adam  loss 0.003', 'lr: 0.01 → 0.0025'] } },
  ];
  return { id: 'adam', nama: 'Adam & jadwal lr', kode: `w -= lr * g                                   # SGD

m = b1 * m + (1 - b1) * g
v = b2 * v + (1 - b2) * g ** 2
m_hat, v_hat = m / (1 - b1 ** t), v / (1 - b2 ** t)
w -= lr * m_hat / (np.sqrt(v_hat) + eps)       # Adam

lr = lr0 * 0.5 ** (epoch // 10)               # step decay`, langkah: L };
}

function skKmeans(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'K-Means dari nol. Titik belum punya kelompok.', s: { km: { tahap: 0, pusat: [] }, out: [] } },
    { baris: [2, 3, 4], kata: '**k-means++**: pusat pertama acak, pusat berikutnya dipilih dengan peluang sebanding jarak² ke pusat terdekat: cenderung **berjauhan**.', efek: 'percik', s: { km: { tahap: 1, pusat: [[120, 120], [420, 180], [250, 330]] }, out: ['init k-means++'] } },
    { baris: [6, 7], kata: '**Lloyd** langkah 1: setiap titik ikut pusat terdekat (garis tipis).', s: { km: { tahap: 2, pusat: [[120, 120], [420, 180], [250, 330]] }, out: ['init k-means++', 'iter 1'] } },
    { baris: [8], kata: 'Langkah 2: pusat pindah ke rata-rata anggotanya. Ulangi sampai tidak berubah.', mood: 'bangga', efek: 'sukses', s: { km: { tahap: 2, pusat: [[150, 140], [380, 150], [260, 300]] }, out: ['init k-means++', 'iter 1', 'iter 3: konvergen'] } },
  ];
  return { id: 'kmeans', nama: 'K-Means dari nol', kode: `pusat = [X[rng.integers(len(X))]]
while len(pusat) < k:
    d2 = np.min(((X[:, None] - np.array(pusat)) ** 2).sum(-1), axis=1)
    pusat.append(X[rng.choice(len(X), p=d2 / d2.sum())])
for _ in range(100):
    jarak = ((X[:, None] - pusat) ** 2).sum(-1)
    label = jarak.argmin(axis=1)
    baru = np.array([X[label == j].mean(axis=0) for j in range(k)])`, langkah: L };
}

const DAFTAR = [skGd(), skSigmoid(), skMlp(), skKonv(), skAdam(), skKmeans()];

export default function DariNol({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py judul="Membangun model dari nol" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
