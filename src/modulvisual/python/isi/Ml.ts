import type { Langkah, Skenario } from '../../Panggung';

export type S = {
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

export const KELAS = Array.from({ length: 30 }, (_, k) => (k % 5 === 0 ? 1 : 0));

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
  const titik: [number, number, number][] = Array.from({ length: 45 }, (_, k) => { const c = k % 3; const [x, y] = pusatAsli[c]!; const r = 7 * Math.sqrt(k + 1); return [x + Math.cos(k * 2.4) * r, y + Math.sin(k * 2.4) * r * 0.85, c]; });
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
    { baris: [1, 2], kata: 'Regularisasi menghukum koefisien besar agar model tidak *overfit*. **Geser alpha** di bawah grafik dan lihat menaranya menyusut.', s: { koef: true, out: [] } },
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

export const DAFTAR = [skSplit(), skMetrik(), skPipeline(), skCv(), skKmeans(), skRegularisasi(), skForest(), skPenting(), skAmbang(), skBocor()];
