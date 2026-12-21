/** Visual machine learning (scikit-learn): split bertingkat, confusion matrix & metrik, Pipeline/ColumnTransformer
 * sebagai jalur stasiun, K-fold yang berputar, k-means, regularisasi (penggeser alpha interaktif), random forest
 * yang memberi suara, permutation importance, ambang keputusan + ROC (penggeser interaktif), dan kebocoran data. */
import { useState } from 'react';
import { motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { Gir, MONO, T, TerminalPy } from './bersama';

type S = {
  bola?: { kelas: number[]; bagi?: boolean; tingkat?: boolean };
  cm?: { tp: number; fp: number; fn: number; tn: number; tampil: number };
  pipa?: { stasiun: { nama: string; sub?: string }[]; di: number; bocor?: boolean; judul?: string };
  fold?: { k: number; aktif: number; skor: (number | null)[] };
  klaster?: { titik: [number, number, number][]; pusat?: [number, number][]; tahap: number };
  koef?: boolean;
  hutan?: { suara: number[]; tampil: number };
  penting?: { nama: string[]; turun: number[]; acak?: number };
  ambang?: boolean;
  out: string[];
};

const W = ['#38bdf8', '#f472b6', '#a3e635'];
function Bola({ b }: { b: NonNullable<S['bola']> }) {
  const uji = (k: number) => (b.tingkat ? [5, 1, 8, 13, 22, 28] : [1, 2, 3, 4, 6, 7]).includes(k);
  let iA = 0, iB = 0;
  return (
    <g>
      {b.bagi && <>
        <rect x={40} y={80} width={330} height={260} rx={20} fill="#0f172a" stroke="#38bdf8" strokeOpacity={0.4} />
        <rect x={390} y={80} width={150} height={260} rx={20} fill="#0f172a" stroke="#f472b6" strokeOpacity={0.4} />
        <T x={56} y={104} ukuran={12} warna="#7dd3fc">train (80%)</T>
        <T x={406} y={104} ukuran={12} warna="#f9a8d4">test (20%)</T>
      </>}
      {b.kelas.map((c, k) => {
        let x: number, y: number;
        if (!b.bagi) { x = 80 + (k % 10) * 44; y = 140 + Math.floor(k / 10) * 44; }
        else if (uji(k)) { x = 420 + (iB % 3) * 40; y = 140 + Math.floor(iB / 3) * 40; iB++; }
        else { x = 70 + (iA % 7) * 42; y = 140 + Math.floor(iA / 7) * 40; iA++; }
        return <motion.circle key={k} r={14} initial={false} animate={{ cx: x, cy: y }} fill={c ? '#f43f5e' : '#64748b'} stroke="#0b0e1c" strokeWidth={2} transition={{ type: 'spring', stiffness: 60, damping: 12, delay: (k % 10) * 0.03 }} />;
      })}
    </g>
  );
}

function CM({ c }: { c: NonNullable<S['cm']> }) {
  const sel = [['TP', c.tp, '#22c55e', 'diprediksi sakit, memang sakit'], ['FN', c.fn, '#f59e0b', 'sakit tapi lolos'], ['FP', c.fp, '#f43f5e', 'alarm palsu'], ['TN', c.tn, '#64748b', 'sehat, diprediksi sehat']] as const;
  return (
    <g transform="translate(80 70)">
      <T x={150} y={-12} tengah ukuran={11} warna="#94a3b8">prediksi: positif | negatif</T>
      {sel.map(([n, v, w, arti], k) => (
        <motion.g key={n} initial={{ scale: 0, opacity: 0 }} animate={{ scale: c.tampil > k ? 1 : 0.9, opacity: c.tampil > k ? 1 : 0.25 }} transition={{ type: 'spring', stiffness: 160, damping: 13 }}>
          <g transform={`translate(${(k % 2) * 160} ${Math.floor(k / 2) * 140})`}>
            <rect width={150} height={130} rx={18} fill={w} fillOpacity={0.2} stroke={w} strokeWidth={2} />
            <text x={14} y={28} fontSize={15} fontWeight={900} fill={w} fontFamily={MONO}>{n}</text>
            <text x={75} y={80} textAnchor="middle" fontSize={34} fontWeight={900} fill="#fff" fontFamily={MONO}>{v}</text>
            <text x={75} y={112} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#cbd5e1">{arti}</text>
          </g>
        </motion.g>
      ))}
      <text x={-14} y={70} textAnchor="end" fontSize={10.5} fontWeight={800} fill="#94a3b8" transform="rotate(-90 -14 70)">asli +</text>
      <text x={-14} y={210} textAnchor="end" fontSize={10.5} fontWeight={800} fill="#94a3b8" transform="rotate(-90 -14 210)">asli −</text>
    </g>
  );
}

function Pipa({ p }: { p: NonNullable<S['pipa']> }) {
  const n = p.stasiun.length;
  const X = (k: number) => 70 + k * (440 / Math.max(n - 1, 1));
  return (
    <g>
      {p.judul && <T x={40} y={60} ukuran={12} warna="#fde68a">{p.judul}</T>}
      <path d={`M ${X(0)} 220 H ${X(n - 1)}`} stroke="#334155" strokeWidth={16} strokeLinecap="round" />
      <motion.path d={`M ${X(0)} 220 H ${X(n - 1)}`} stroke="#a78bfa" strokeWidth={4} strokeDasharray="3 12" strokeLinecap="round" animate={{ strokeDashoffset: [0, -30] }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
      {p.stasiun.map((st, k) => (
        <g key={k} transform={`translate(${X(k)} 220)`}>
          <motion.circle r={40} initial={false} animate={{ fill: k === p.di ? '#6d28d9' : k < p.di ? '#3b0764' : '#1e1b4b' }} stroke={k === p.di ? '#c4b5fd' : '#4c1d95'} strokeWidth={3} />
          {k === p.di && <Gir x={0} y={0} r={14} warna="#ddd6fe" laju={1.2} />}
          <text y={64} textAnchor="middle" fontSize={11.5} fontWeight={900} fill="#ede9fe" fontFamily={MONO}>{st.nama}</text>
          {st.sub && <text y={80} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#a78bfa">{st.sub}</text>}
        </g>
      ))}
      <motion.g initial={false} animate={{ x: X(Math.max(0, Math.min(n - 1, p.di))), y: 160 }} transition={{ type: 'spring', stiffness: 60, damping: 12 }}>
        <rect x={-26} y={-16} width={52} height={32} rx={8} fill={p.bocor ? '#f43f5e' : '#facc15'} />
        <path d="M-26 -4 H26 M-10 -16 V16 M10 -16 V16" stroke="#0b0e1c" strokeOpacity={0.3} />
        <text y={-24} textAnchor="middle" fontSize={10} fontWeight={900} fill={p.bocor ? '#fda4af' : '#fde68a'}>{p.bocor ? 'data uji ikut!' : 'X'}</text>
      </motion.g>
    </g>
  );
}

function Fold({ f }: { f: NonNullable<S['fold']> }) {
  return (
    <g transform="translate(50 90)">
      {Array.from({ length: f.k }, (_, putaran) => (
        <g key={putaran} transform={`translate(0 ${putaran * 46})`} opacity={putaran <= f.aktif ? 1 : 0.3}>
          <text x={-8} y={24} textAnchor="end" fontSize={10.5} fontWeight={800} fill="#94a3b8" fontFamily={MONO}>{putaran + 1}</text>
          {Array.from({ length: f.k }, (_, j) => (
            <motion.rect key={j} x={j * 84} y={4} width={78} height={30} rx={8} initial={false} animate={{ fill: j === putaran ? '#f472b6' : '#1d4ed8', scale: putaran === f.aktif ? 1.03 : 1 }} />
          ))}
          {f.skor[putaran] !== null && f.skor[putaran] !== undefined && <motion.text x={f.k * 84 + 14} y={25} fontSize={13} fontWeight={900} fill="#fde68a" fontFamily={MONO} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{f.skor[putaran]!.toFixed(2)}</motion.text>}
        </g>
      ))}
      <g transform={`translate(0 ${f.k * 46 + 14})`}>
        <rect width={14} height={14} rx={3} fill="#1d4ed8" /><T x={20} y={12} ukuran={10.5} warna="#93c5fd">latih</T>
        <rect x={80} width={14} height={14} rx={3} fill="#f472b6" /><T x={100} y={12} ukuran={10.5} warna="#f9a8d4">validasi</T>
      </g>
    </g>
  );
}

function Klaster({ k }: { k: NonNullable<S['klaster']> }) {
  return (
    <g transform="translate(60 60)">
      <rect width={440} height={320} rx={18} fill="#0f172a" stroke="#ffffff14" />
      {k.titik.map(([x, y, c], j) => <motion.circle key={j} cx={x} cy={y} r={7} initial={false} animate={{ fill: k.tahap >= 2 ? W[c] : '#94a3b8' }} transition={{ delay: (j % 15) * 0.02 }} />)}
      {k.pusat?.map(([x, y], j) => (
        <motion.g key={j} initial={false} animate={{ x, y }} transition={{ type: 'spring', stiffness: 50, damping: 11 }}>
          <circle r={16} fill="none" stroke={W[j]} strokeWidth={3} />
          <path d="M-9 0 H9 M0 -9 V9" stroke={W[j]} strokeWidth={4} strokeLinecap="round" />
        </motion.g>
      ))}
    </g>
  );
}

function Koef() {
  const [alpha, setAlpha] = useState(1);
  const asli = [3.2, -2.4, 1.8, 0.9, -0.6, 0.3];
  const ridge = asli.map((c) => c / (1 + alpha * 0.4));
  const lasso = asli.map((c) => Math.sign(c) * Math.max(0, Math.abs(c) - alpha * 0.35));
  const Y0 = 210;
  return (
    <g>
      <line x1={40} y1={Y0} x2={530} y2={Y0} stroke="#475569" />
      {[['Ridge (L2)', ridge, 40], ['Lasso (L1)', lasso, 300]].map(([nama, k, x0]) => (
        <g key={nama as string} transform={`translate(${x0 as number} 0)`}>
          <text x={0} y={70} fontSize={12} fontWeight={900} fill="#fde68a" fontFamily={MONO}>{nama as string}</text>
          {(k as number[]).map((c, j) => (
            <g key={j} transform={`translate(${j * 38} 0)`}>
              <motion.rect width={28} rx={6} initial={false} animate={{ y: c >= 0 ? Y0 - c * 34 : Y0, height: Math.max(1, Math.abs(c) * 34), fill: c === 0 ? '#334155' : c > 0 ? '#22d3ee' : '#f472b6' }} transition={{ type: 'spring', stiffness: 90, damping: 14 }} />
              <text x={14} y={Y0 + 132} textAnchor="middle" fontSize={10} fontWeight={800} fill="#94a3b8" fontFamily={MONO}>x{j + 1}</text>
              {c === 0 && <text x={14} y={Y0 - 8} textAnchor="middle" fontSize={9} fontWeight={900} fill="#fbbf24">0</text>}
            </g>
          ))}
        </g>
      ))}
      <foreignObject x={40} y={378} width={490} height={50}>
        <label className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2 text-xs font-bold text-stone-200 ring-1 ring-white/10">
          <span translate="no" className="font-mono text-[var(--a-300)]">alpha</span>
          <input type="range" min={0} max={10} step={0.5} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} className="h-1.5 flex-1 accent-[var(--a-400)]" />
          <span className="angka w-8 font-mono text-white">{alpha}</span>
        </label>
      </foreignObject>
    </g>
  );
}

function Hutan({ h }: { h: NonNullable<S['hutan']> }) {
  return (
    <g>
      {h.suara.map((v, k) => {
        const x = 70 + k * 92;
        return (
          <motion.g key={k} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * 0.08 }}>
            <rect x={x - 6} y={250} width={12} height={60} rx={4} fill="#78350f" />
            <motion.circle cx={x} cy={200} r={44} fill="#15803d" animate={{ r: [44, 46, 44] }} transition={{ duration: 3 + k * 0.3, repeat: Infinity }} />
            <circle cx={x - 22} cy={226} r={30} fill="#166534" /><circle cx={x + 22} cy={226} r={30} fill="#166534" />
            <circle cx={x - 12} cy={186} r={12} fill="#4ade80" opacity={0.4} />
            {h.tampil > k && (
              <motion.g initial={{ y: 40, opacity: 0, scale: 0.4 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>
                <circle cx={x} cy={130} r={20} fill={v ? '#f43f5e' : '#38bdf8'} />
                <text x={x} y={135} textAnchor="middle" fontSize={13} fontWeight={900} fill="#fff" fontFamily={MONO}>{v}</text>
              </motion.g>
            )}
            <text x={x} y={334} textAnchor="middle" fontSize={10} fontWeight={800} fill="#86efac">pohon {k + 1}</text>
          </motion.g>
        );
      })}
      {h.tampil > h.suara.length && (
        <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>
          <rect x={180} y={50} width={200} height={44} rx={16} fill="#7f1d1d" stroke="#f87171" strokeWidth={2} />
          <text x={280} y={78} textAnchor="middle" fontSize={14} fontWeight={900} fill="#fecaca" fontFamily={MONO}>suara: 1 ({h.suara.filter(Boolean).length}/{h.suara.length})</text>
        </motion.g>
      )}
    </g>
  );
}

function Penting({ p }: { p: NonNullable<S['penting']> }) {
  const maks = Math.max(...p.turun);
  return (
    <g transform="translate(50 70)">
      {p.nama.map((n, k) => (
        <g key={n} transform={`translate(0 ${k * 56})`}>
          <text x={100} y={24} textAnchor="end" fontSize={12} fontWeight={900} fill="#e2e8f0" fontFamily={MONO}>{n}</text>
          {p.acak === k && Array.from({ length: 6 }, (_, j) => <motion.rect key={j} x={112 + j * 16} y={8} width={12} height={22} rx={3} fill="#fbbf24" animate={{ y: [8, -6, 22, 8], x: [112 + j * 16, 112 + ((j * 3) % 6) * 16, 112 + j * 16] }} transition={{ duration: 0.6, repeat: 2, delay: j * 0.04 }} />)}
          <motion.rect x={112} y={6} height={26} rx={8} fill="#a78bfa" initial={{ width: 0 }} animate={{ width: p.acak === undefined || p.acak >= k ? (p.turun[k]! / maks) * 300 : 0 }} transition={{ delay: 0.5, type: 'spring', stiffness: 80, damping: 14 }} />
          {(p.acak === undefined || p.acak >= k) && <motion.text x={112 + (p.turun[k]! / maks) * 300 + 8} y={24} fontSize={12} fontWeight={900} fill="#ddd6fe" fontFamily={MONO} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>−{p.turun[k]!.toFixed(3)}</motion.text>}
        </g>
      ))}
    </g>
  );
}

function Ambang() {
  const [t, setT] = useState(0.5);
  const neg = [0.05, 0.1, 0.15, 0.2, 0.22, 0.28, 0.3, 0.35, 0.4, 0.45, 0.52, 0.58, 0.62];
  const pos = [0.32, 0.48, 0.55, 0.6, 0.66, 0.7, 0.75, 0.8, 0.86, 0.92];
  const tp = pos.filter((v) => v >= t).length, fp = neg.filter((v) => v >= t).length;
  const rec = tp / pos.length, pre = tp + fp ? tp / (tp + fp) : 1, fpr = fp / neg.length;
  const X = (v: number) => 40 + v * 300;
  const roc = Array.from({ length: 21 }, (_, k) => k / 20).map((a) => [neg.filter((v) => v >= a).length / neg.length, pos.filter((v) => v >= a).length / pos.length] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return (
    <g>
      <line x1={40} y1={250} x2={340} y2={250} stroke="#475569" />
      {neg.map((v, k) => <circle key={`n${k}`} cx={X(v)} cy={232 - (k % 4) * 16} r={7} fill={v >= t ? '#f43f5e' : '#64748b'} />)}
      {pos.map((v, k) => <circle key={`p${k}`} cx={X(v)} cy={150 - (k % 4) * 16} r={7} fill={v >= t ? '#22c55e' : '#fbbf24'} />)}
      <T x={40} y={86} ukuran={10.5} warna="#86efac">positif asli (skor model)</T>
      <T x={40} y={276} ukuran={10.5} warna="#94a3b8">negatif asli</T>
      <motion.line initial={false} animate={{ x1: X(t), x2: X(t) }} y1={70} y2={262} stroke="#fde68a" strokeWidth={3} strokeDasharray="6 5" />
      <motion.text initial={false} animate={{ x: X(t) }} y={64} textAnchor="middle" fontSize={11} fontWeight={900} fill="#fde68a" fontFamily={MONO}>ambang {t.toFixed(2)}</motion.text>
      <g transform="translate(40 300)">
        <text fontSize={13} fontWeight={900} fill="#e2e8f0" fontFamily={MONO}>precision {pre.toFixed(2)}   recall {rec.toFixed(2)}</text>
      </g>
      <g transform="translate(380 70)">
        <rect width={170} height={170} rx={12} fill="#0f172a" stroke="#ffffff1a" />
        <line x1={0} y1={170} x2={170} y2={0} stroke="#475569" strokeDasharray="4 4" />
        <path d={roc.map(([x, y], k) => `${k ? 'L' : 'M'} ${x * 170} ${170 - y * 170}`).join(' ')} stroke="#a78bfa" strokeWidth={3} fill="none" />
        <motion.circle r={7} fill="#fde68a" initial={false} animate={{ cx: fpr * 170, cy: 170 - rec * 170 }} />
        <text x={85} y={190} textAnchor="middle" fontSize={10} fontWeight={800} fill="#94a3b8">FPR</text>
        <text x={-8} y={85} textAnchor="end" fontSize={10} fontWeight={800} fill="#94a3b8">TPR</text>
        <text x={85} y={-8} textAnchor="middle" fontSize={11} fontWeight={900} fill="#c4b5fd" fontFamily={MONO}>ROC · AUC 0.91</text>
      </g>
      <foreignObject x={40} y={330} width={500} height={50}>
        <label className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2 text-xs font-bold text-stone-200 ring-1 ring-white/10">
          <span translate="no" className="font-mono text-[var(--a-300)]">threshold</span>
          <input type="range" min={0} max={1} step={0.01} value={t} onChange={(e) => setT(Number(e.target.value))} className="h-1.5 flex-1 accent-[var(--a-400)]" />
        </label>
      </foreignObject>
    </g>
  );
}

function Gambar({ s }: { s: S }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      {s.bola && <Bola b={s.bola} />}
      {s.cm && <CM c={s.cm} />}
      {s.pipa && <Pipa p={s.pipa} />}
      {s.fold && <Fold f={s.fold} />}
      {s.klaster && <Klaster k={s.klaster} />}
      {s.koef && <Koef />}
      {s.hutan && <Hutan h={s.hutan} />}
      {s.penting && <Penting p={s.penting} />}
      {s.ambang && <Ambang />}
      <foreignObject x={560} y={290} width={225} height={150}>
        <TerminalPy baris={s.out} />
      </foreignObject>
    </svg>
  );
}

const KELAS = Array.from({ length: 30 }, (_, k) => (k % 5 === 0 ? 1 : 0));
function skSplit(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: '30 pasien, hanya 6 yang positif (merah). Model harus diuji pada data yang **tidak pernah dilihat** saat latihan.', s: { bola: { kelas: KELAS }, out: ['positif: 20%'] } },
    { baris: [2], kata: 'Split acak biasa bisa sial: data uji kebetulan hampir tanpa pasien positif, sehingga skor menipu.', mood: 'kaget', siapa: 'cek', s: { bola: { kelas: KELAS, bagi: true }, out: ['positif: 20%', 'test positif: 0%'] } },
    { baris: [3], kata: '`stratify=y` menjaga **proporsi kelas** di train dan test hampir sama (di sini 1 dari 6 data uji positif, sedekat mungkin dengan 20%).', mood: 'bangga', efek: 'sukses', s: { bola: { kelas: KELAS, bagi: true, tingkat: true }, out: ['positif: 20%', 'test positif: 0%', 'test positif: 17%'] } },
  ];
  return { id: 'split', nama: 'split bertingkat', kode: `print(y.mean())
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)`, langkah: L };
}

function skMetrik(): Skenario<S> {
  const c = (t: number) => ({ tp: 40, fn: 10, fp: 15, tn: 135, tampil: t });
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Confusion matrix memecah 200 prediksi menjadi empat kotak.', s: { cm: c(0), out: [] } },
    { baris: [1], kata: '**TP** 40 benar terdeteksi, **FN** 10 terlewat.', efek: 'percik', s: { cm: c(2), out: [] } },
    { baris: [1], kata: '**FP** 15 alarm palsu, **TN** 135 benar ditolak.', s: { cm: c(4), out: ['[[135  15]', ' [ 10  40]]'] } },
    { baris: [2, 3], kata: 'Accuracy 87.5% terdengar bagus, tetapi **recall** = TP/(TP+FN) = 0.80 dan **precision** = TP/(TP+FP) = 0.73. Untuk penyakit, FN biasanya paling mahal: lihat recall.', mood: 'mikir', s: { cm: c(4), out: ['[[135  15]', ' [ 10  40]]', 'acc 0.875 rec 0.80', 'prec 0.73 f1 0.76'] } },
  ];
  return { id: 'metrik', nama: 'metrik klasifikasi', kode: `print(confusion_matrix(y_te, pred))
print(classification_report(y_te, pred))
print(f1_score(y_te, pred))`, langkah: L };
}

function skPipeline(): Skenario<S> {
  const st = [{ nama: 'Imputer', sub: 'isi NaN' }, { nama: 'Scaler', sub: 'numerik' }, { nama: 'OneHot', sub: 'kategori' }, { nama: 'Model', sub: 'Logistic' }];
  const L: Langkah<S>[] = st.map((x, k): Langkah<S> => ({ baris: [k < 3 ? 2 + k : 6], kata: k === 0 ? '`Pipeline` merangkai langkah praproses dan model menjadi **satu objek**. Data mengalir dari stasiun ke stasiun.' : k === 1 ? '`ColumnTransformer` mengirim kolom numerik ke scaler...' : k === 2 ? '...dan kolom kategori ke one-hot, lalu hasilnya digabung.' : 'Terakhir model. Satu `fit` melatih semuanya; satu `predict` menerapkan langkah yang **sama persis** ke data baru.', efek: k === 3 ? 'sukses' : undefined, mood: k === 3 ? 'bangga' : undefined, s: { pipa: { stasiun: st, di: k }, out: k === 3 ? ['Pipeline(steps=[...])'] : [] } }));
  L.push({ baris: [8], kata: 'Keuntungan terbesar: saat cross-validation, praproses di-`fit` ulang **di dalam** setiap fold. Tidak ada kebocoran.', mood: 'jelas', s: { pipa: { stasiun: st, di: 3 }, out: ['Pipeline(steps=[...])', 'cv f1: 0.78 ± 0.03'] } });
  return { id: 'pipeline', nama: 'Pipeline', kode: `pra = ColumnTransformer([
    ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), kol_num),
    ("kat", OneHotEncoder(handle_unknown="ignore"), kol_kat),
])
model = Pipeline([("pra", pra),
                  ("clf", LogisticRegression(max_iter=1000))])
model.fit(X_tr, y_tr)
print(cross_val_score(model, X_tr, y_tr, cv=5, scoring="f1").mean())`, langkah: L };
}

function skCv(): Skenario<S> {
  const sk = [0.81, 0.77, 0.84, 0.79, 0.8];
  const L: Langkah<S>[] = [{ baris: [1], kata: '`StratifiedKFold(5)` membagi data latih menjadi 5 lipatan dengan proporsi kelas terjaga.', s: { fold: { k: 5, aktif: -1, skor: [null, null, null, null, null] }, out: [] } }];
  sk.forEach((v, k) => L.push({ baris: [2, 3], kata: k === 0 ? 'Putaran 1: lipatan merah muda jadi validasi, empat lainnya untuk latih.' : `Putaran ${k + 1}: lipatan validasi bergeser. Setiap baris data mendapat giliran tepat sekali.`, efek: k === 4 ? 'percik' : undefined, s: { fold: { k: 5, aktif: k, skor: sk.map((x, j) => (j <= k ? x : null)) }, out: sk.slice(0, k + 1).map((x, j) => `fold ${j + 1}: ${x}`) } }));
  L.push({ baris: [4, 5], kata: '`GridSearchCV` mengulang semua ini untuk **setiap kombinasi** hyperparameter, lalu memilih rata-rata terbaik. 4 nilai C × 5 fold = 20 kali latih.', mood: 'bangga', efek: 'sukses', s: { fold: { k: 5, aktif: 4, skor: sk }, out: ['mean 0.802 ± 0.023', "best: {'clf__C': 1.0}"] } });
  return { id: 'cv', nama: 'K-fold & GridSearch', kode: `cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
skor = cross_val_score(model, X_tr, y_tr, cv=cv, scoring="f1")
print(skor.mean(), skor.std())
grid = GridSearchCV(model, {"clf__C": [0.01, 0.1, 1, 10]}, cv=cv, scoring="f1")
grid.fit(X_tr, y_tr)`, langkah: L };
}

function skKmeans(): Skenario<S> {
  const pusatAsli: [number, number][] = [[110, 100], [320, 120], [210, 250]];
  const titik: [number, number, number][] = Array.from({ length: 45 }, (_, k) => { const c = k % 3; const [x, y] = pusatAsli[c]!; return [x + ((k * 37) % 60) - 30, y + ((k * 53) % 56) - 28, c]; });
  const L: Langkah<S>[] = [
    { baris: [1], kata: '**Unsupervised**: tidak ada label. K-Means mencari k kelompok dari kedekatan titik saja.', s: { klaster: { titik, tahap: 0 }, out: [] } },
    { baris: [1], kata: 'Tiga pusat ditaruh (k-means++ menyebarnya berjauhan).', s: { klaster: { titik, tahap: 1, pusat: [[60, 60], [380, 60], [220, 300]] }, out: [] } },
    { baris: [1], kata: 'Setiap titik ikut pusat terdekat, lalu setiap pusat pindah ke rata-rata anggotanya. Diulang sampai tidak bergeser.', efek: 'percik', s: { klaster: { titik, tahap: 2, pusat: pusatAsli }, out: ['inertia: 8120'] } },
    { baris: [2, 3], kata: 'Skala feature penting (jarak!), jadi standarisasi dulu. Memilih k: bandingkan *silhouette score* untuk beberapa k.', mood: 'mikir', s: { klaster: { titik, tahap: 2, pusat: pusatAsli }, out: ['inertia: 8120', 'k=2 sil 0.48', 'k=3 sil 0.71 ✓', 'k=4 sil 0.52'] } },
  ];
  return { id: 'kmeans', nama: 'unsupervised (k-means)', kode: `km = make_pipeline(StandardScaler(), KMeans(n_clusters=3, n_init=10, random_state=0))
label = km.fit_predict(X)
print(silhouette_score(StandardScaler().fit_transform(X), label))`, langkah: L };
}

function skRegularisasi(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: 'Regularisasi menghukum koefisien besar agar model tidak *overfit*. **Geser alpha** di bawah grafik dan lihat batangnya menyusut.', s: { koef: true, out: [] } },
    { baris: [1], kata: '**Ridge** (L2) mengecilkan semua koefisien **mendekati** nol, tetapi jarang tepat nol.', mood: 'mikir', s: { koef: true, out: ['ridge: 6 feature aktif'] } },
    { baris: [2], kata: '**Lasso** (L1) memotong koefisien kecil **tepat nol**: sekaligus menyeleksi feature. Coba alpha besar.', mood: 'kaget', efek: 'percik', s: { koef: true, out: ['ridge: 6 feature aktif', 'lasso: 3 feature aktif'] } },
    { baris: [3], kata: 'Untuk regression, laporkan **MAE** (rata-rata selisih, satuan asli) dan **R²**. Standarisasi feature sebelum regularisasi, karena hukuman bergantung skala.', mood: 'bangga', efek: 'sukses', s: { koef: true, out: ['ridge: 6 feature aktif', 'lasso: 3 feature aktif', 'MAE 2.31  R² 0.84'] } },
  ];
  return { id: 'regularisasi', nama: 'regularisasi', kode: `ridge = make_pipeline(StandardScaler(), Ridge(alpha=1.0)).fit(X_tr, y_tr)
lasso = make_pipeline(StandardScaler(), Lasso(alpha=0.1)).fit(X_tr, y_tr)
print(mean_absolute_error(y_te, lasso.predict(X_te)), r2_score(y_te, lasso.predict(X_te)))`, langkah: L };
}

function skForest(): Skenario<S> {
  const suara = [1, 0, 1, 1, 0];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Data tidak seimbang: penipuan cuma 2%. Model malas bisa menebak "aman" terus dan tetap akurat 98%.', mood: 'mikir', siapa: 'cek', s: { bola: { kelas: Array.from({ length: 30 }, (_, k) => (k === 7 ? 1 : 0)) }, out: ['positif: 2%'] } },
    { baris: [2], kata: '**Random forest**: banyak pohon keputusan, masing-masing dilatih pada sampel acak data & feature yang berbeda.', s: { hutan: { suara, tampil: 0 }, out: ['positif: 2%'] } },
    { baris: [2], kata: 'Setiap pohon memberi suara untuk satu transaksi…', efek: 'percik', s: { hutan: { suara, tampil: 5 }, out: ['positif: 2%'] } },
    { baris: [2], kata: '…dan mayoritas menang: 3 dari 5 bilang penipuan. Kesalahan tiap pohon saling menutupi. `class_weight="balanced"` membuat kelas langka lebih "berat".', mood: 'bangga', efek: 'sukses', s: { hutan: { suara, tampil: 6 }, out: ['positif: 2%', 'proba: 0.60 → 1'] } },
  ];
  return { id: 'forest', nama: 'random forest', kode: `print(y.mean())
rf = RandomForestClassifier(n_estimators=300, class_weight="balanced", random_state=0)
rf.fit(X_tr, y_tr)`, langkah: L };
}

function skPenting(): Skenario<S> {
  const nama = ['pendapatan', 'umur', 'kota', 'id_baris'], turun = [0.142, 0.061, 0.018, 0.001];
  const L: Langkah<S>[] = [{ baris: [1], kata: '**Permutation importance**: acak satu kolom di data uji, lalu ukur seberapa jauh skor model turun.', s: { penting: { nama, turun, acak: -1 }, out: ['skor asli 0.84'] } }];
  nama.forEach((n, k) => L.push({ baris: [1, 2], kata: k === 0 ? `Kolom \`${n}\` dikocok: skor anjlok ${turun[k]}. Model sangat bergantung padanya.` : k === 3 ? '`id_baris` dikocok: skor hampir tidak berubah. Feature ini tidak berguna (bagus, karena seharusnya memang tidak).' : `\`${n}\` dikocok: turun ${turun[k]}.`, efek: k === 0 ? 'percik' : undefined, s: { penting: { nama, turun, acak: k }, out: ['skor asli 0.84', ...nama.slice(0, k + 1).map((x, j) => `${x}: -${turun[j]}`)] } }));
  return { id: 'importance', nama: 'permutation importance', kode: `hasil = permutation_importance(rf, X_te, y_te, n_repeats=10, random_state=0)
urut = pd.Series(hasil.importances_mean, index=X_te.columns).sort_values()`, langkah: L };
}

function skAmbang(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Model memberi **skor probabilitas**, bukan langsung 0/1. Ambang 0.5 hanyalah bawaan. **Geser threshold** di bawah grafik.', s: { ambang: true, out: [] } },
    { baris: [2], kata: 'Ambang rendah → recall naik (lebih sedikit yang terlewat), tetapi precision turun (alarm palsu bertambah). Titik kuning di kurva ROC ikut bergerak.', mood: 'mikir', s: { ambang: true, out: ['t=0.30 rec 1.00 prec 0.59'] } },
    { baris: [3], kata: '**ROC-AUC** merangkum semua ambang sekaligus: peluang model memberi skor lebih tinggi ke positif acak daripada ke negatif acak. 0.5 = menebak, 1.0 = sempurna.', s: { ambang: true, out: ['t=0.30 rec 1.00 prec 0.59', 'AUC 0.91'] } },
    { baris: [4, 5], kata: 'Pilih ambang dari **biaya kesalahan** nyata, dan pilihlah di data validasi, bukan di data uji.', mood: 'bangga', efek: 'sukses', siapa: 'cek', vonis: 'ok', s: { ambang: true, out: ['t=0.30 rec 1.00 prec 0.59', 'AUC 0.91', 'ambang dipilih: 0.42'] } },
  ];
  return { id: 'ambang', nama: 'ambang & ROC-AUC', kode: `proba = model.predict_proba(X_val)[:, 1]
pred = (proba >= 0.3).astype(int)
print(roc_auc_score(y_val, proba))
p, r, t = precision_recall_curve(y_val, proba)
ambang = t[np.argmax(r[:-1] >= 0.9 * r.max())]`, langkah: L };
}

function skBocor(): Skenario<S> {
  const st = [{ nama: 'SEMUA data', sub: 'fit scaler' }, { nama: 'split', sub: 'train/test' }, { nama: 'Model', sub: 'fit' }, { nama: 'skor', sub: 'terlalu bagus' }];
  const st2 = [{ nama: 'split', sub: 'dulu!' }, { nama: 'Transformer', sub: 'fit di train' }, { nama: 'Model', sub: 'fit' }, { nama: 'skor', sub: 'jujur' }];
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '**Kebocoran data**: scaler di-`fit` pada seluruh data **sebelum** split. Rata-rata & simpangan data uji sudah "diintip".', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { pipa: { stasiun: st, di: 0, bocor: true, judul: 'salah: praproses sebelum split' }, out: [] } },
    { baris: [3], kata: 'Akibatnya skor validasi terlalu optimistis dan anjlok di produksi.', mood: 'sedih', s: { pipa: { stasiun: st, di: 3, bocor: true, judul: 'salah: praproses sebelum split' }, out: ['val 0.93 → prod 0.71'] } },
    { baris: [5, 6, 7, 8], kata: 'Transformer kustom (`fit` + `transform`, mewarisi `BaseEstimator, TransformerMixin`) bisa masuk Pipeline. Pipeline memastikan `fit` hanya melihat data latih fold itu.', s: { pipa: { stasiun: st2, di: 1, judul: 'benar: split dulu, fit di train saja' }, out: ['val 0.93 → prod 0.71'] } },
    { baris: [10], kata: 'Skor validasi kini jujur dan dekat dengan performa di dunia nyata.', mood: 'bangga', efek: 'sukses', siapa: 'cek', vonis: 'ok', s: { pipa: { stasiun: st2, di: 3, judul: 'benar: split dulu, fit di train saja' }, out: ['val 0.93 → prod 0.71', 'val 0.80 → prod 0.79'] } },
  ];
  return { id: 'bocor', nama: 'transformer & tanpa bocor', kode: `X_s = StandardScaler().fit_transform(X)       # BOCOR
X_tr, X_te, y_tr, y_te = train_test_split(X_s, y)

class Rasio(BaseEstimator, TransformerMixin):
    def fit(self, X, y=None):
        return self
    def transform(self, X):
        return X.assign(rasio=X["utang"] / X["gaji"])

model = make_pipeline(Rasio(), StandardScaler(), LogisticRegression())`, langkah: L };
}

const DAFTAR = [skSplit(), skMetrik(), skPipeline(), skCv(), skKmeans(), skRegularisasi(), skForest(), skPenting(), skAmbang(), skBocor()];

export default function Ml({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py judul="Laboratorium machine learning" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
