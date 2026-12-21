/** Visual alur analisis data end-to-end (proyek kualitas air): peta perjalanan di atas (pertanyaan → gathering →
 * assessing → cleaning → EDA → split → training → evaluasi) dan adegan untuk tahap yang sedang dibahas. */
import { motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { Gir, MONO, T, TerminalPy } from './bersama';

const TAHAP = ['Tanya', 'Gather', 'Assess', 'Clean', 'EDA', 'Split', 'Train', 'Evaluasi'];
type Masalah = { t: string; beres?: boolean };
type S = {
  tahap: number;
  tanya?: { pertanyaan: string; sumber?: string[]; gabung?: boolean };
  masalah?: Masalah[];
  hist?: { layak: number[]; tidak: number[]; fitur: string; insight?: string };
  potong?: { bagian: { nama: string; p: number; w: string }[]; fit?: string };
  lomba?: { model: string[]; skor: number[]; tampil: number; terbaik?: number };
  akhir?: { tp: number; fn: number; fp: number; tn: number; kesimpulan?: string };
  out: string[];
};

function Peta({ aktif }: { aktif: number }) {
  const X = (k: number) => 60 + k * 66;
  return (
    <g>
      <path d={`M ${X(0)} 52 ${TAHAP.map((_, k) => `L ${X(k)} ${52 + (k % 2 ? 8 : -8)}`).join(' ')}`} stroke="#334155" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <motion.path d={`M ${X(0)} 52 ${TAHAP.map((_, k) => `L ${X(k)} ${52 + (k % 2 ? 8 : -8)}`).join(' ')}`} stroke="var(--a-300)" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: aktif / (TAHAP.length - 1) }} transition={{ duration: 1 }} />
      {TAHAP.map((t, k) => (
        <g key={t} transform={`translate(${X(k)} ${52 + (k % 2 ? 8 : -8)})`}>
          <motion.circle r={k === aktif ? 13 : 9} initial={false} animate={{ fill: k < aktif ? 'var(--a-400)' : k === aktif ? '#fde68a' : '#1e293b' }} stroke="#0b0e1c" strokeWidth={2} />
          {k === aktif && <motion.circle r={13} fill="none" stroke="#fde68a" strokeWidth={2} animate={{ r: [13, 24], opacity: [0.8, 0] }} transition={{ duration: 1.4, repeat: Infinity }} />}
          <text y={k % 2 ? 30 : -18} textAnchor="middle" fontSize={10.5} fontWeight={k === aktif ? 900 : 700} fill={k === aktif ? '#fde68a' : '#94a3b8'}>{t}</text>
        </g>
      ))}
    </g>
  );
}

function Tanya({ t }: { t: NonNullable<S['tanya']> }) {
  return (
    <g>
      <motion.g initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <rect x={40} y={110} width={480} height={56} rx={18} fill="#1e1b4b" stroke="#a5b4fc" strokeWidth={2} />
        <text x={62} y={144} fontSize={15} fontWeight={900} fill="#e0e7ff">❓ {t.pertanyaan}</text>
      </motion.g>
      {t.sumber?.map((s, k) => (
        <motion.g key={s} initial={{ x: 60 + k * 160, y: 210, opacity: 0 }} animate={t.gabung ? { x: 210, y: 300, opacity: 0.0, scale: 0.6 } : { x: 60 + k * 160, y: 210, opacity: 1 }} transition={{ duration: 0.9, delay: k * 0.1 }}>
          <path d="M0 0 H70 L90 20 V90 H0 Z" fill="#0f172a" stroke="#38bdf8" strokeWidth={2} />
          <path d="M70 0 V20 H90" fill="none" stroke="#38bdf8" strokeWidth={2} />
          <text x={45} y={58} textAnchor="middle" fontSize={11} fontWeight={900} fill="#7dd3fc" fontFamily={MONO}>{s}</text>
        </motion.g>
      ))}
      {t.gabung && (
        <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.7, type: 'spring', stiffness: 160, damping: 13 }}>
          <rect x={170} y={250} width={220} height={120} rx={14} fill="#1a2e05" stroke="#a3e635" strokeWidth={2} />
          {Array.from({ length: 4 }, (_, r) => <rect key={r} x={182} y={270 + r * 24} width={196} height={18} rx={5} fill="#365314" opacity={0.7 - r * 0.1} />)}
          <text x={280} y={390} textAnchor="middle" fontSize={11} fontWeight={900} fill="#bef264" fontFamily={MONO}>df (3 sumber digabung)</text>
        </motion.g>
      )}
    </g>
  );
}

function Masalah({ m }: { m: Masalah[] }) {
  return (
    <g transform="translate(40 110)">
      {m.map((x, k) => (
        <motion.g key={x.t} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.08 }}>
          <g transform={`translate(0 ${k * 58})`}>
            <motion.rect width={480} height={46} rx={14} initial={false} animate={{ fill: x.beres ? '#052e16' : '#2a0d16' }} stroke={x.beres ? '#22c55e' : '#f43f5e'} strokeWidth={2} />
            <motion.g initial={false} animate={{ scale: x.beres ? [1.6, 1] : 1 }}>
              <circle cx={26} cy={23} r={13} fill={x.beres ? '#22c55e' : '#f43f5e'} />
              <text x={26} y={28} textAnchor="middle" fontSize={14} fontWeight={900} fill="#fff">{x.beres ? '✓' : '!'}</text>
            </motion.g>
            <text x={50} y={29} fontSize={13.5} fontWeight={800} fill={x.beres ? '#bbf7d0' : '#fecdd3'} fontFamily={MONO}>{x.t}</text>
          </g>
        </motion.g>
      ))}
    </g>
  );
}

function Hist({ h }: { h: NonNullable<S['hist']> }) {
  const maks = Math.max(...h.layak, ...h.tidak);
  return (
    <g transform="translate(50 110)">
      <text y={0} fontSize={12} fontWeight={900} fill="#fde68a" fontFamily={MONO}>distribusi {h.fitur} per kelas</text>
      {h.layak.map((v, k) => (
        <g key={k} transform={`translate(${k * 46} 0)`}>
          <motion.rect x={4} width={18} rx={4} fill="#38bdf8" initial={{ y: 250, height: 0 }} animate={{ y: 250 - (v / maks) * 200, height: (v / maks) * 200 }} transition={{ delay: k * 0.05 }} />
          <motion.rect x={22} width={18} rx={4} fill="#f472b6" initial={{ y: 250, height: 0 }} animate={{ y: 250 - (h.tidak[k]! / maks) * 200, height: (h.tidak[k]! / maks) * 200 }} transition={{ delay: k * 0.05 + 0.1 }} />
        </g>
      ))}
      <line x1={0} y1={252} x2={h.layak.length * 46} y2={252} stroke="#475569" />
      <rect x={0} y={266} width={12} height={12} rx={3} fill="#38bdf8" /><T x={18} y={277} ukuran={10.5} warna="#7dd3fc">layak</T>
      <rect x={80} y={266} width={12} height={12} rx={3} fill="#f472b6" /><T x={98} y={277} ukuran={10.5} warna="#f9a8d4">tidak layak</T>
      {h.insight && (
        <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 180, damping: 13 }}>
          <rect x={345} y={30} width={215} height={56} rx={14} fill="#422006" stroke="#fbbf24" />
          <text x={359} y={54} fontSize={11.5} fontWeight={900} fill="#fde68a">💡 insight</text>
          <text x={359} y={74} fontSize={11} fontWeight={700} fill="#fef3c7">{h.insight}</text>
        </motion.g>
      )}
    </g>
  );
}

function Potong({ p }: { p: NonNullable<S['potong']> }) {
  let x = 40;
  return (
    <g>
      {p.bagian.map((b, k) => {
        const w = b.p * 4.8;
        const el = (
          <motion.g key={b.nama} initial={{ y: 0 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 80, damping: 12, delay: k * 0.1 }}>
            <motion.rect x={x} y={150} height={70} rx={14} fill={b.w} initial={{ width: 0 }} animate={{ width: w - 6 }} transition={{ duration: 0.8 }} />
            <text x={x + w / 2} y={191} textAnchor="middle" fontSize={13} fontWeight={900} fill="#0b0e1c">{b.nama} {b.p}%</text>
          </motion.g>
        );
        x += w;
        return el;
      })}
      {p.fit && (
        <motion.g initial={{ scale: 2.4, opacity: 0, rotate: -20 }} animate={{ scale: 1, opacity: 1, rotate: -8 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
          <rect x={60} y={268} width={250} height={44} rx={10} fill="none" stroke="#22c55e" strokeWidth={3} />
          <text x={185} y={296} textAnchor="middle" fontSize={13} fontWeight={900} fill="#4ade80" fontFamily={MONO}>{p.fit}</text>
        </motion.g>
      )}
    </g>
  );
}

function Lomba({ l }: { l: NonNullable<S['lomba']> }) {
  return (
    <g transform="translate(40 120)">
      {l.model.map((m, k) => (
        <g key={m} transform={`translate(0 ${k * 66})`}>
          <text x={0} y={22} fontSize={12.5} fontWeight={900} fill="#e2e8f0" fontFamily={MONO}>{m}</text>
          <rect x={170} y={4} width={300} height={28} rx={14} fill="#1e293b" />
          <motion.rect x={170} y={4} height={28} rx={14} fill={l.terbaik === k ? '#facc15' : '#818cf8'} initial={{ width: 0 }} animate={{ width: l.tampil > k ? l.skor[k]! * 300 : 0 }} transition={{ type: 'spring', stiffness: 40, damping: 12 }} />
          {l.tampil > k && <motion.text x={170 + l.skor[k]! * 300 - 10} y={23} textAnchor="end" fontSize={12} fontWeight={900} fill="#0b0e1c" fontFamily={MONO} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>{l.skor[k]!.toFixed(2)}</motion.text>}
          {l.terbaik === k && <text x={480} y={24} fontSize={16}>🏆</text>}
        </g>
      ))}
      <T x={170} y={-12} ukuran={10.5} warna="#94a3b8">recall (CV 5-fold, data latih)</T>
    </g>
  );
}

function Akhir({ a }: { a: NonNullable<S['akhir']> }) {
  const sel = [['TP', a.tp, '#22c55e'], ['FN', a.fn, '#f59e0b'], ['FP', a.fp, '#f43f5e'], ['TN', a.tn, '#64748b']] as const;
  return (
    <g>
      {sel.map(([n, v, w], k) => (
        <motion.g key={n} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: k * 0.1, type: 'spring', stiffness: 160, damping: 13 }}>
          <g transform={`translate(${60 + (k % 2) * 110} ${110 + Math.floor(k / 2) * 100})`}>
            <rect width={100} height={90} rx={16} fill={w} fillOpacity={0.2} stroke={w} strokeWidth={2} />
            <text x={12} y={22} fontSize={12} fontWeight={900} fill={w} fontFamily={MONO}>{n}</text>
            <text x={50} y={64} textAnchor="middle" fontSize={26} fontWeight={900} fill="#fff" fontFamily={MONO}>{v}</text>
          </g>
        </motion.g>
      ))}
      {a.kesimpulan && (
        <motion.g initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
          <rect x={300} y={110} width={240} height={190} rx={18} fill="#1e1b4b" stroke="#a5b4fc" strokeWidth={2} />
          <text x={318} y={138} fontSize={12} fontWeight={900} fill="#c7d2fe">✅ jawaban untuk pertanyaan</text>
          {a.kesimpulan.split('|').map((b, k) => <text key={k} x={318} y={166 + k * 22} fontSize={11.5} fontWeight={700} fill="#e0e7ff">{b}</text>)}
        </motion.g>
      )}
    </g>
  );
}

function Gambar({ s }: { s: S }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <Peta aktif={s.tahap} />
      {s.tanya && <Tanya t={s.tanya} />}
      {s.masalah && <Masalah m={s.masalah} />}
      {s.hist && <Hist h={s.hist} />}
      {s.potong && <Potong p={s.potong} />}
      {s.lomba && <Lomba l={s.lomba} />}
      {s.akhir && <Akhir a={s.akhir} />}
      <g transform="translate(680 150)" opacity={0.5}><Gir x={0} y={0} r={20} warna="#334155" laju={14} /><Gir x={34} y={22} r={13} gigi={7} warna="#475569" laju={10} balik /></g>
      <foreignObject x={560} y={290} width={225} height={150}>
        <TerminalPy baris={s.out} />
      </foreignObject>
    </svg>
  );
}

const Q = 'Sumur mana yang airnya layak diminum?';
function skTanya(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Analisis selalu dimulai dari **pertanyaan bisnis** yang spesifik dan bisa dijawab data, bukan dari "coba olah datanya".', s: { tahap: 0, tanya: { pertanyaan: Q }, out: [] } },
    { baris: [3, 4, 5], kata: '**Gathering**: kumpulkan data dari beberapa sumber: hasil lab, lokasi sumur, catatan petugas.', efek: 'percik', s: { tahap: 1, tanya: { pertanyaan: Q, sumber: ['lab.csv', 'sumur.csv', 'petugas.xlsx'] }, out: [] } },
    { baris: [6], kata: 'Sumber-sumber digabung dengan `merge` pada `id_sumur`.', s: { tahap: 1, tanya: { pertanyaan: Q, sumber: ['lab.csv', 'sumur.csv', 'petugas.xlsx'], gabung: true }, out: ['(3276, 11)'] } },
    { baris: [7, 8, 9], kata: '**Assessing**: periksa kualitasnya sebelum menyentuh apa pun: `info()`, `isna().sum()`, `duplicated().sum()`, `describe()`. Catat semua masalah.', mood: 'mikir', s: { tahap: 2, masalah: [{ t: 'ph: 491 nilai hilang' }, { t: '48 baris duplikat' }, { t: 'sulfat max 9999 (tidak mungkin)' }, { t: 'tanggal masih bertipe object' }], out: ['(3276, 11)', 'ph 491', 'dup 48'] } },
  ];
  return { id: 'tanya', nama: 'tanya, gather, assess', kode: `# Pertanyaan: sumur mana yang airnya layak diminum?

lab = pd.read_csv("lab.csv")
sumur = pd.read_csv("sumur.csv")
petugas = pd.read_excel("petugas.xlsx")
df = lab.merge(sumur, on="id_sumur").merge(petugas, on="id_sumur")
df.info()
print(df.isna().sum())
print(df.duplicated().sum())`, langkah: L };
}

function skBersih(): Skenario<S> {
  const m = (n: number): Masalah[] => [{ t: '48 baris duplikat → drop_duplicates()' }, { t: 'ph hilang → median per sumber' }, { t: 'sulfat 9999 → NaN lalu isi median' }, { t: 'tanggal → pd.to_datetime' }].map((x, k) => ({ ...x, beres: k < n }));
  const L: Langkah<S>[] = [{ baris: [1], kata: '**Cleaning** mengerjakan daftar masalah dari tahap assessing satu per satu, dan setiap langkah dicek ulang.', s: { tahap: 3, masalah: m(0), out: [] } }];
  ['Duplikat dibuang: 3276 → 3228 baris.', 'Nilai ph kosong diisi **median**. Median dihitung dari data latih nanti (lihat tahap split) agar tidak bocor; di sini untuk ilustrasi.', 'Nilai mustahil diubah jadi NaN dulu, baru diisi. Jangan biarkan 9999 merusak rata-rata.', 'Kolom tanggal dikonversi agar bisa diolah sebagai waktu. Semua masalah beres!'].forEach((t, k) => L.push({ baris: [k + 2], kata: t, efek: k === 3 ? 'sukses' : 'percik', mood: k === 3 ? 'bangga' : undefined, s: { tahap: 3, masalah: m(k + 1), out: [['3228'], ['3228', 'ph NaN: 0'], ['3228', 'ph NaN: 0', 'sulfat max 481'], ['3228', 'ph NaN: 0', 'sulfat max 481', 'tanggal: datetime64']][k]! } }));
  return { id: 'bersih', nama: 'cleaning', kode: `# cleaning
df = df.drop_duplicates()
df["ph"] = df["ph"].fillna(df["ph"].median())
df.loc[df["sulfat"] > 1000, "sulfat"] = np.nan
df["tanggal"] = pd.to_datetime(df["tanggal"])`, langkah: L };
}

function skEda(): Skenario<S> {
  const layak = [2, 6, 14, 22, 18, 9, 3], tidak = [8, 12, 13, 10, 11, 12, 9];
  const L: Langkah<S>[] = [
    { baris: [1], kata: '**EDA** menjawab: apa beda air layak dan tidak layak? Mulai dari distribusi satu feature per kelas.', s: { tahap: 4, hist: { layak, tidak, fitur: 'ph' }, out: [] } },
    { baris: [1], kata: 'Air layak mengumpul di ph tengah (6.5–8.5); yang tidak layak tersebar ke ujung. Ini menjadi petunjuk feature.', efek: 'percik', mood: 'kaget', s: { tahap: 4, hist: { layak, tidak, fitur: 'ph', insight: 'ph ekstrem → sering tidak layak' }, out: [] } },
    { baris: [2, 3], kata: 'Cek juga **keseimbangan kelas** (39% layak) dan korelasi antar-feature. Setiap temuan ditulis sebagai kalimat insight, bukan hanya grafik.', mood: 'mikir', s: { tahap: 4, hist: { layak, tidak, fitur: 'ph', insight: 'ph ekstrem → sering tidak layak' }, out: ['layak 0.39', 'korelasi max |r| 0.08'] } },
  ];
  return { id: 'eda', nama: 'EDA', kode: `sns.histplot(df, x="ph", hue="layak", element="step")
print(df["layak"].mean())
print(df.drop(columns="layak").corr().abs().unstack().sort_values().iloc[-15])`, langkah: L };
}

function skSplit(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Sebelum training, data dibagi. Seluruh data satu balok.', s: { tahap: 5, potong: { bagian: [{ nama: 'semua', p: 100, w: '#a78bfa' }] }, out: ['3228 baris'] } },
    { baris: [1, 2], kata: 'Dibagi **sekali di awal**: 60% latih, 20% validasi (memilih model & ambang), 20% uji (dibuka sekali di akhir). Pakai `stratify`.', efek: 'percik', s: { tahap: 5, potong: { bagian: [{ nama: 'latih', p: 60, w: '#38bdf8' }, { nama: 'val', p: 20, w: '#fbbf24' }, { nama: 'uji', p: 20, w: '#f472b6' }] }, out: ['3228 baris', '1936 / 646 / 646'] } },
    { baris: [3, 4], kata: 'Imputer & scaler di-`fit` **hanya pada data latih**, lalu dipakai untuk `transform` val dan uji. Itulah praproses tanpa *data leakage*.', mood: 'bangga', efek: 'sukses', siapa: 'cek', vonis: 'ok', s: { tahap: 5, potong: { bagian: [{ nama: 'latih', p: 60, w: '#38bdf8' }, { nama: 'val', p: 20, w: '#fbbf24' }, { nama: 'uji', p: 20, w: '#f472b6' }], fit: 'fit() hanya di latih ✓' }, out: ['3228 baris', '1936 / 646 / 646'] } },
  ];
  return { id: 'split', nama: 'split tanpa leakage', kode: `X_tmp, X_uji, y_tmp, y_uji = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
X_lat, X_val, y_lat, y_val = train_test_split(X_tmp, y_tmp, test_size=0.25, stratify=y_tmp, random_state=42)
pra = make_pipeline(SimpleImputer(strategy="median"), StandardScaler())
X_lat = pra.fit_transform(X_lat); X_val = pra.transform(X_val)`, langkah: L };
}

function skLatih(): Skenario<S> {
  const model = ['Dummy (baseline)', 'LogisticRegression', 'RandomForest', 'RF + tuning'];
  const skor = [0.0, 0.42, 0.61, 0.68];
  const L: Langkah<S>[] = [{ baris: [1], kata: 'Selalu mulai dari **baseline** bodoh: menebak kelas mayoritas. Recall-nya 0 untuk kelas layak. Model apa pun harus mengalahkannya.', s: { tahap: 6, lomba: { model, skor, tampil: 1 }, out: ['dummy 0.00'] } }];
  L.push({ baris: [2], kata: 'Logistic regression: 0.42. Lumayan, tetapi hubungan feature-nya ternyata tidak linear.', s: { tahap: 6, lomba: { model, skor, tampil: 2 }, out: ['dummy 0.00', 'logreg 0.42'] } });
  L.push({ baris: [3], kata: 'Random forest menangkap pola non-linear (ingat ph "tengah vs ujung"): 0.61.', efek: 'percik', s: { tahap: 6, lomba: { model, skor, tampil: 3 }, out: ['dummy 0.00', 'logreg 0.42', 'rf 0.61'] } });
  L.push({ baris: [4, 5], kata: '**Tuning** `max_depth`, `min_samples_leaf`, `class_weight` dengan GridSearchCV menaikkan jadi 0.68. Semua dinilai dengan CV di data latih.', mood: 'bangga', efek: 'sukses', s: { tahap: 6, lomba: { model, skor, tampil: 4, terbaik: 3 }, out: ['dummy 0.00', 'logreg 0.42', 'rf 0.61', 'best 0.68'] } });
  return { id: 'latih', nama: 'training & tuning', kode: `dummy = cross_val_score(DummyClassifier(), X_lat, y_lat, scoring="recall").mean()
logreg = cross_val_score(LogisticRegression(), X_lat, y_lat, scoring="recall").mean()
rf = cross_val_score(RandomForestClassifier(random_state=0), X_lat, y_lat, scoring="recall").mean()
grid = GridSearchCV(RandomForestClassifier(random_state=0), {"max_depth": [6, 10, None], "min_samples_leaf": [1, 5],
                    "class_weight": [None, "balanced"]}, scoring="recall", cv=5).fit(X_lat, y_lat)`, langkah: L };
}

function skEvaluasi(): Skenario<S> {
  const a = { tp: 171, fn: 81, fp: 96, tn: 298 };
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: 'Model terbaik **dilatih ulang** pada latih + val, lalu data uji dibuka **sekali**.', s: { tahap: 7, akhir: a, out: [] } },
    { baris: [3], kata: 'Recall 0.68: dari 252 sumur layak, 171 dikenali. FP 96 = sumur tidak layak yang dibilang layak. Untuk air minum, **FP berbahaya**!', mood: 'kaget', siapa: 'cek', s: { tahap: 7, akhir: a, out: ['recall 0.68', 'precision 0.64'] } },
    { baris: [4], kata: 'Kesimpulan harus menjawab pertanyaan awal, jujur soal batasannya, dan memberi tindakan.', mood: 'bangga', efek: 'sukses', s: { tahap: 7, akhir: { ...a, kesimpulan: 'Model membantu menyaring,|tetapi belum cukup aman|untuk keputusan akhir.|Tindakan: uji lab ulang untuk|sumur yang diprediksi layak.' }, out: ['recall 0.68', 'precision 0.64', 'feature terpenting: ph, sulfat'] } },
  ];
  return { id: 'evaluasi', nama: 'evaluasi & kesimpulan', kode: `final = grid.best_estimator_.fit(np.vstack([X_lat, X_val]), np.concatenate([y_lat, y_val]))
pred = final.predict(pra.transform(X_uji))
print(classification_report(y_uji, pred))
# Kesimpulan menjawab pertanyaan bisnis + batasan + tindakan`, langkah: L };
}

const DAFTAR = [skTanya(), skBersih(), skEda(), skSplit(), skLatih(), skEvaluasi()];

export default function Alur({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py judul="Peta perjalanan analisis data" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
