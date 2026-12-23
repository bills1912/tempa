import type { Langkah, Skenario } from '../../Panggung';

export type Masalah = { t: string; beres?: boolean };
export type S = {
  tahap: number;
  tanya?: { pertanyaan: string; sumber?: string[]; gabung?: boolean };
  masalah?: Masalah[];
  hist?: { layak: number[]; tidak: number[]; fitur: string; insight?: string };
  potong?: { bagian: { nama: string; p: number; w: string }[]; fit?: string };
  lomba?: { model: string[]; skor: number[]; tampil: number; terbaik?: number };
  akhir?: { tp: number; fn: number; fp: number; tn: number; kesimpulan?: string };
  out: string[];
};

export const Q = 'Sumur mana yang airnya layak diminum?';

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

export const DAFTAR = [skTanya(), skBersih(), skEda(), skSplit(), skLatih(), skEvaluasi()];
