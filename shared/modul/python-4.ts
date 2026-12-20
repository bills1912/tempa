/** Modul Belajar Python — Level 4 (Mahir): machine learning dengan scikit-learn. */
import { modul } from './tipe.ts';
import { TAMBAH_SKLEARN } from './latihan-4.ts';

const R = String.raw;
const SK = ['numpy', 'pandas', 'scikit-learn'];
const LINT = R`
@test("Kode bersih dari catatan PEP 8 (lint)")
def _():
    catatan = lint()
    assert not catatan, "; ".join(f"baris {c['line']} {c['code']}: {c['msg']}" for c in catatan[:3])
`;
const DATA = R`
import numpy as np
import pandas as pd
_rng = np.random.default_rng(11)
_n = 400
_y = (_rng.random(_n) < 0.3).astype(int)
data = pd.DataFrame({
    "Glukosa": _rng.normal(110, 18, _n) + 35 * _y,
    "IMT": _rng.normal(30, 5, _n) + 4 * _y,
    "Umur": _rng.integers(21, 70, _n) + 6 * _y,
    "TekananDarah": _rng.normal(72, 10, _n),
    "Kota": _rng.choice(["Sibolga", "Medan", "Tarutung"], _n),
})
data.loc[_rng.choice(_n, 20, replace=False), "IMT"] = np.nan
X_data, y_data = data, _y
`;

export const PY_SKLEARN = modul({ id: 'py-sklearn', bahasa: 'python', level: 4, track: 'ml', judul: 'Machine learning dengan scikit-learn', ringkas: 'Split & metrik, Pipeline + ColumnTransformer, tuning dengan cross-validation, clustering, regression, dan data tidak seimbang.' }, [
  {
    id: 'mp-401-split-metrik', minutes: 22, pkgs: SK,
    title: 'Split bertingkat & metrik klasifikasi',
    kasus: 'Hanya 30% pasien positif diabetes. Akurasi saja menyesatkan: model yang selalu menebak "negatif" sudah 70% akurat. Bagi data secara bertingkat dan laporkan metrik yang jujur.',
    brief: ['`bagi_data(X, y, uji=0.2, seed=42)` → `(X_latih, X_uji, y_latih, y_uji)` dengan proporsi kelas terjaga (stratify).', '`laporan_metrik(y_benar, y_pred)` → dict `akurasi`, `presisi`, `recall`, `f1` (kelas positif = 1), dan `matriks` berupa list 2×2 `[[TN, FP], [FN, TP]]`.'],
    hints: ['[[train_test_split(X, y, test_size=uji, stratify=y, random_state=seed)]]', '[[from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix]]', 'Ubah ke type Python: [[float(...)]] dan [[.tolist()]]. Beri [[zero_division=0]] pada precision.'],
    materi: [
      { t: 'p', teks: 'Setiap model scikit-learn punya API yang sama: `fit(X, y)` untuk belajar, `predict(X)` untuk menebak, dan `predict_proba(X)` untuk peluang (klasifikasi). Transformer memakai `fit` + `transform`.' },
      { t: 'tabel', kolom: ['Metrik', 'Rumus', 'Pertanyaan yang dijawab'], baris: [['Presisi', 'TP / (TP + FP)', 'dari yang ditebak positif, berapa yang benar?'], ['Recall', 'TP / (TP + FN)', 'dari yang benar-benar positif, berapa yang tertangkap?'], ['F1', 'rata-rata harmonik precision & recall', 'keseimbangan keduanya'], ['ROC-AUC', 'luas di bawah kurva ROC', 'seberapa baik peringkat peluangnya']] },
      { t: 'kode', judul: 'Split yang benar', kode: R`from sklearn.model_selection import train_test_split

X_latih, X_uji, y_latih, y_uji = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42
)`, catatan: 'Tanpa `stratify`, test data kecil bisa kebetulan hampir tanpa kelas positif. Selalu set `random_state` agar hasil bisa direproduksi.' },
      { t: 'info', teks: 'Di skrining kesehatan, recall biasanya lebih penting (jangan sampai pasien sakit lolos). Di deteksi spam, precision lebih penting (jangan buang email penting). Pilih metrik sesuai biaya kesalahan.' },
    ],
    starter: R`from sklearn.model_selection import train_test_split


def bagi_data(X, y, uji=0.2, seed=42):
    return train_test_split(X, y, test_size=uji)


def laporan_metrik(y_benar, y_pred):
    pass
`,
    ref: R`from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split


def bagi_data(X, y, uji: float = 0.2, seed: int = 42):
    return train_test_split(X, y, test_size=uji, stratify=y, random_state=seed)


def laporan_metrik(y_benar, y_pred) -> dict:
    return {
        "akurasi": float(accuracy_score(y_benar, y_pred)),
        "presisi": float(precision_score(y_benar, y_pred, zero_division=0)),
        "recall": float(recall_score(y_benar, y_pred)),
        "f1": float(f1_score(y_benar, y_pred)),
        "matriks": confusion_matrix(y_benar, y_pred, labels=[0, 1]).tolist(),
    }
`,
    tests: DATA + R`
@test("Split bertingkat & reprodusibel")
def _():
    a = bagi_data(X_data, y_data)
    b = bagi_data(X_data, y_data)
    assert len(a[1]) == 80 and abs(a[3].mean() - y_data.mean()) < 0.02
    assert a[1].index.tolist() == b[1].index.tolist(), "pakai random_state"

@test("Metrik benar")
def _():
    y = [1, 1, 1, 0, 0, 0, 0, 1]
    p = [1, 0, 1, 0, 0, 1, 0, 1]
    m = laporan_metrik(y, p)
    assert m["matriks"] == [[3, 1], [1, 3]] and close(m["presisi"], 0.75) and close(m["f1"], 0.75)

@test("Model 'selalu negatif' terlihat buruk di recall")
def _():
    m = laporan_metrik(y_data, np.zeros_like(y_data))
    assert m["akurasi"] > 0.6 and m["recall"] == 0.0 and m["presisi"] == 0.0
` + LINT,
  },
  {
    id: 'mp-402-pipeline', minutes: 28, pkgs: SK,
    title: 'Pipeline & ColumnTransformer',
    kasus: 'Notebook lama melakukan imputation, scaling, dan encoding secara manual di banyak sel, sehingga mudah bocor dan sulit dipakai ulang di produksi. Satukan semuanya dalam satu object Pipeline.',
    brief: ['`buat_pipeline(kolom_num, kolom_kat)` → `Pipeline` dengan langkah bernama `"prep"` (ColumnTransformer) dan `"model"` (`LogisticRegression(max_iter=1000)`).', 'Numerik: `SimpleImputer(strategy="median")` lalu `StandardScaler()`. Kategorik: `SimpleImputer(strategy="most_frequent")` lalu `OneHotEncoder(handle_unknown="ignore")`.', 'Pipeline harus bisa memprediksi test data yang punya NaN dan kategori baru.'],
    hints: ['[[make_pipeline]] tidak memberi nama yang kita mau; gunakan [[Pipeline([("imputer", ...), ("scaler", ...)])]].', '[[ColumnTransformer([("num", pipa_num, kolom_num), ("kat", pipa_kat, kolom_kat)])]]'],
    materi: [
      { t: 'p', teks: '`Pipeline` merangkai transformer dan model menjadi satu estimator. Saat `fit`, setiap langkah di-*fit* hanya pada training data; saat `predict`, langkah yang sama diterapkan ke data baru. Data leakage tercegah secara otomatis, dan seluruh proses bisa disimpan dengan `joblib.dump`.' },
      { t: 'kode', judul: 'Bentuk umum', kode: R`from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline

prep = ColumnTransformer([
    ("num", pipa_num, ["Glukosa", "IMT"]),
    ("kat", pipa_kat, ["Kota"]),
])
pipa = Pipeline([("prep", prep), ("model", LogisticRegression(max_iter=1000))])
pipa.fit(X_latih, y_latih)
pipa.predict(X_uji)` },
      { t: 'info', teks: 'Parameter langkah dalam pipeline diakses dengan `<nama_langkah>__<parameter>`, misalnya `model__C` atau `prep__num__imputer__strategy`. Pattern ini dipakai saat tuning di pelajaran berikutnya.' },
      { t: 'pep8', aturan: ['impor_urut'], teks: 'Import dikelompokkan: standard library, pihak ketiga, lalu modul lokal, dengan satu baris kosong di antara kelompok. Urutkan alfabetis dalam kelompok (alat seperti `isort` atau `ruff` bisa melakukannya otomatis).' },
    ],
    starter: R`from sklearn.linear_model import LogisticRegression


def buat_pipeline(kolom_num, kolom_kat):
    return LogisticRegression()
`,
    ref: R`from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


def buat_pipeline(kolom_num: list[str], kolom_kat: list[str]) -> Pipeline:
    pipa_num = Pipeline(
        [("imputer", SimpleImputer(strategy="median")), ("scaler", StandardScaler())]
    )
    pipa_kat = Pipeline(
        [
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("onehot", OneHotEncoder(handle_unknown="ignore")),
        ]
    )
    prep = ColumnTransformer(
        [("num", pipa_num, kolom_num), ("kat", pipa_kat, kolom_kat)]
    )
    return Pipeline([("prep", prep), ("model", LogisticRegression(max_iter=1000))])
`,
    tests: DATA + R`
from sklearn.pipeline import Pipeline
num, kat = ["Glukosa", "IMT", "Umur", "TekananDarah"], ["Kota"]

@test("Struktur pipeline")
def _():
    p = buat_pipeline(num, kat)
    assert isinstance(p, Pipeline) and list(p.named_steps) == ["prep", "model"]
    assert p.get_params()["prep__num__imputer__strategy"] == "median"

@test("Latih & prediksi dengan NaN dan kategori baru")
def _():
    p = buat_pipeline(num, kat).fit(X_data.iloc[:300], y_data[:300])
    uji = X_data.iloc[300:].copy()
    uji.iloc[0, uji.columns.get_loc("Kota")] = "Nias"
    uji.iloc[1, 0] = np.nan
    akurasi = (p.predict(uji) == y_data[300:]).mean()
    assert akurasi > 0.75, akurasi
` + LINT,
  },
  {
    id: 'mp-403-tuning', minutes: 25, pkgs: SK,
    title: 'Tuning dengan GridSearchCV + StratifiedKFold',
    kasus: 'Nilai `C` regression logistik dipilih asal-asalan. Pilih secara sistematis dengan cross-validation 5-fold bertingkat dan metrik F1.',
    brief: ['`cari_terbaik(pipa, X, y, grid)` → object `GridSearchCV` yang **sudah di-fit**, dengan `cv=StratifiedKFold(5, shuffle=True, random_state=0)` dan `scoring="f1"`.', '`ringkas_cv(gs)` → DataFrame dari `cv_results_` berisi kolom `params`, `mean_test_score`, `std_test_score`, diurutkan `mean_test_score` turun, index di-reset.'],
    hints: ['[[GridSearchCV(pipa, grid, cv=cv, scoring="f1").fit(X, y)]]', '[[pd.DataFrame(gs.cv_results_)[[...]]]]'],
    materi: [
      { t: 'p', teks: '**Cross-validation** membagi training data menjadi k lipatan; model dilatih k kali, setiap kali satu lipatan jadi validasi. Rata-rata skornya memberi estimasi kinerja yang lebih stabil daripada satu split. Test data tetap disimpan untuk evaluasi akhir.' },
      { t: 'kode', judul: 'Pattern tuning', kode: R`from sklearn.model_selection import GridSearchCV, StratifiedKFold

grid = {"model__C": [0.01, 0.1, 1, 10]}
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
gs = GridSearchCV(pipa, grid, cv=cv, scoring="f1", n_jobs=-1)
gs.fit(X_latih, y_latih)
gs.best_params_, gs.best_score_
gs.best_estimator_.predict(X_uji)` },
      { t: 'tabel', kolom: ['Alat', 'Kapan'], baris: [['GridSearchCV', 'ruang parameter kecil'], ['RandomizedSearchCV', 'ruang besar / kontinu'], ['HalvingGridSearchCV', 'banyak kandidat, data besar'], ['Optuna', 'optimization Bayesian, model berat (XGBoost, DL)']] },
      { t: 'info', teks: '`cross_val_score` di dalam loop manual (seperti di notebook lama) tetap boleh untuk perbandingan cepat beberapa model, tetapi untuk tuning gunakan object *search* agar `refit` dan hasilnya tersimpan rapi.' },
    ],
    starter: R`from sklearn.model_selection import GridSearchCV


def cari_terbaik(pipa, X, y, grid):
    return GridSearchCV(pipa, grid)


def ringkas_cv(gs):
    pass
`,
    ref: R`import pandas as pd
from sklearn.model_selection import GridSearchCV, StratifiedKFold


def cari_terbaik(pipa, X, y, grid: dict) -> GridSearchCV:
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
    return GridSearchCV(pipa, grid, cv=cv, scoring="f1").fit(X, y)


def ringkas_cv(gs: GridSearchCV) -> pd.DataFrame:
    hasil = pd.DataFrame(gs.cv_results_)[
        ["params", "mean_test_score", "std_test_score"]
    ]
    return hasil.sort_values("mean_test_score", ascending=False).reset_index(drop=True)
`,
    tests: DATA + R`
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
num = ["Glukosa", "Umur", "TekananDarah"]
pipa = make_pipeline(StandardScaler(), LogisticRegression(max_iter=500))
grid = {"logisticregression__C": [0.001, 0.1, 10]}

@test("GridSearchCV sudah di-fit dengan CV bertingkat & F1")
def _():
    gs = cari_terbaik(pipa, X_data[num], y_data, grid)
    assert hasattr(gs, "best_params_"), "panggil .fit"
    assert isinstance(gs.cv, StratifiedKFold) and gs.cv.shuffle and gs.cv.n_splits == 5
    assert gs.scoring == "f1" and gs.best_params_["logisticregression__C"] != 0.001

@test("Ringkasan terurut")
def _():
    r = ringkas_cv(cari_terbaik(pipa, X_data[num], y_data, grid))
    assert list(r.columns) == ["params", "mean_test_score", "std_test_score"] and len(r) == 3
    assert r["mean_test_score"].is_monotonic_decreasing and r.index.tolist() == [0, 1, 2]
` + LINT,
  },
  {
    id: 'mp-404-cluster', minutes: 25, pkgs: SK,
    title: 'Unsupervised: PCA + KMeans + silhouette',
    kasus: 'Data kualitas air dari banyak titik sampling tidak berlabel. Kelompokkan titik-titik yang mirip, dan pilih jumlah klaster secara objektif.',
    brief: ['`reduksi(X, varians=0.9)` → `(Z, pca)`: data distandarkan lalu PCA yang mempertahankan ≥ `varians` proporsi variance. `pca` adalah object PCA yang sudah di-fit.', '`pilih_k(Z, rentang)` → `(k_terbaik, skor)` dengan `skor` dict `{k: silhouette}`; KMeans memakai `n_init=10, random_state=0`.'],
    hints: ['[[PCA(n_components=varians)]] menerima pecahan 0–1.', '[[silhouette_score(Z, KMeans(k, n_init=10, random_state=0).fit_predict(Z))]]', '[[max(skor, key=skor.get)]]'],
    materi: [
      { t: 'p', teks: '**PCA** memproyeksikan data ke sumbu-sumbu baru (komponen utama) yang menangkap variance terbesar. Berguna untuk visualisasi, mengurangi noise, dan mempercepat clustering. Data wajib distandarkan dulu karena PCA sensitif terhadap skala.' },
      { t: 'kode', judul: 'Variance yang dijelaskan', kode: R`pca = PCA().fit(StandardScaler().fit_transform(X))
kumulatif = np.cumsum(pca.explained_variance_ratio_)
n = int(np.argmax(kumulatif >= 0.9)) + 1` },
      { t: 'tabel', kolom: ['Metode', 'Cocok untuk'], baris: [['KMeans', 'klaster bulat, ukuran mirip'], ['DBSCAN / OPTICS', 'bentuk bebas, ada noise, k tidak perlu ditentukan'], ['GaussianMixture / BayesianGMM', 'klaster elips, keanggotaan probabilistik'], ['Agglomerative', 'hierarki, dendrogram']] },
      { t: 'info', teks: '**Silhouette** (−1 sampai 1) membandingkan jarak ke klaster sendiri vs klaster terdekat lain. Makin tinggi makin terpisah. Gabungkan dengan *elbow* (inertia) dan pengetahuan domain; jangan bergantung pada satu angka.' },
    ],
    starter: R`from sklearn.cluster import KMeans
from sklearn.decomposition import PCA


def reduksi(X, varians=0.9):
    pca = PCA(2)
    return pca.fit_transform(X), pca


def pilih_k(Z, rentang):
    return 3, {}
`,
    ref: R`from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.metrics import silhouette_score
from sklearn.preprocessing import StandardScaler


def reduksi(X, varians: float = 0.9):
    pca = PCA(n_components=varians)
    Z = pca.fit_transform(StandardScaler().fit_transform(X))
    return Z, pca


def pilih_k(Z, rentang) -> tuple[int, dict[int, float]]:
    skor = {}
    for k in rentang:
        label = KMeans(n_clusters=k, n_init=10, random_state=0).fit_predict(Z)
        skor[k] = float(silhouette_score(Z, label))
    return max(skor, key=skor.get), skor
`,
    tests: R`
import numpy as np
from sklearn.datasets import make_blobs
X, _ = make_blobs(n_samples=300, centers=4, n_features=6, cluster_std=1.0, random_state=1)
X[:, 5] = X[:, 5] * 1000

@test("PCA menjaga >= 90% varians setelah standardisasi")
def _():
    Z, pca = reduksi(X)
    assert pca.explained_variance_ratio_.sum() >= 0.9 and Z.shape[1] < 6
    assert pca.n_components_ >= 2, "standarkan dulu; kolom berskala besar mendominasi"

@test("Silhouette memilih k=4")
def _():
    Z, _ = reduksi(X)
    k, skor = pilih_k(Z, range(2, 7))
    assert k == 4 and set(skor) == {2, 3, 4, 5, 6}, skor
` + LINT,
  },
  {
    id: 'mp-405-regresi', minutes: 22, pkgs: SK,
    title: 'Regression teregularisasi & metrik regression',
    kasus: 'Memprediksi tingkat kemiskinan wilayah dari feature citra (banyak feature, sampel sedikit). Linear regression biasa overfit; gunakan Ridge dengan alpha dipilih lewat CV, seperti pada riset poverty mapping.',
    brief: ['`latih_ridge(X_latih, y_latih, alphas)` → `RidgeCV` yang di-fit di dalam pipeline dengan `StandardScaler` (kembalikan pipeline).', '`metrik_regresi(y_benar, y_pred)` → dict `rmse`, `mae`, `r2` (float).'],
    hints: ['[[make_pipeline(StandardScaler(), RidgeCV(alphas=alphas))]]', 'RMSE yang tahan beda versi: [[np.sqrt(mean_squared_error(y, p))]]', 'Alpha terpilih: [[pipa[-1].alpha_]]'],
    materi: [
      { t: 'p', teks: '**Ridge** (L2) menyusutkan koefisien sehingga stabil saat feature banyak atau saling berkorelasi. **Lasso** (L1) bisa membuat koefisien nol (seleksi feature). **ElasticNet** menggabungkan keduanya. `RidgeCV` memilih alpha terbaik dengan leave-one-out yang efisien.' },
      { t: 'tabel', kolom: ['Metrik', 'Satuan', 'Catatan'], baris: [['RMSE', 'sama dengan y', 'menghukum error besar'], ['MAE', 'sama dengan y', 'tahan outlier'], ['R²', 'tanpa satuan', 'porsi variance yang dijelaskan; bisa negatif'], ['MAPE', '%', 'hindari bila y mendekati 0']] },
      { t: 'kode', judul: 'Koefisien & feature penting', kode: R`pipa = make_pipeline(StandardScaler(), RidgeCV(alphas=np.logspace(-3, 3, 13)))
pipa.fit(X_latih, y_latih)
koef = pd.Series(pipa[-1].coef_, index=X_latih.columns)
koef.abs().sort_values(ascending=False).head(10)`, catatan: 'Koefisien baru bisa dibandingkan antarfitur bila feature sudah distandarkan.' },
    ],
    starter: R`from sklearn.linear_model import LinearRegression


def latih_ridge(X_latih, y_latih, alphas):
    return LinearRegression().fit(X_latih, y_latih)


def metrik_regresi(y_benar, y_pred):
    pass
`,
    ref: R`import numpy as np
from sklearn.linear_model import RidgeCV
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler


def latih_ridge(X_latih, y_latih, alphas):
    pipa = make_pipeline(StandardScaler(), RidgeCV(alphas=alphas))
    return pipa.fit(X_latih, y_latih)


def metrik_regresi(y_benar, y_pred) -> dict[str, float]:
    return {
        "rmse": float(np.sqrt(mean_squared_error(y_benar, y_pred))),
        "mae": float(mean_absolute_error(y_benar, y_pred)),
        "r2": float(r2_score(y_benar, y_pred)),
    }
`,
    tests: R`
import numpy as np
from sklearn.linear_model import RidgeCV
rng = np.random.default_rng(5)
X = rng.normal(size=(60, 40))
w = np.zeros(40)
w[:5] = [3, -2, 1.5, 1, -1]
y = X @ w + rng.normal(0, 1.0, 60)
X_uji = rng.normal(size=(200, 40))
y_uji = X_uji @ w + rng.normal(0, 1.0, 200)

@test("Ridge di dalam pipeline dengan scaler")
def _():
    m = latih_ridge(X, y, np.logspace(-2, 3, 11))
    assert isinstance(m[-1], RidgeCV) and m[-1].alpha_ > 0.01
    assert metrik_regresi(y_uji, m.predict(X_uji))["r2"] > 0.6

@test("Metrik regresi")
def _():
    m = metrik_regresi([3.0, 5.0, 2.0], [2.0, 5.0, 4.0])
    assert close(m["rmse"], np.sqrt(5 / 3)) and close(m["mae"], 1.0)
    assert close(m["r2"], 1 - 5 / (14 / 3))
` + LINT,
  },
  {
    id: 'mp-406-imbalance', minutes: 20, pkgs: SK,
    title: 'Data tidak seimbang: oversampling & class_weight',
    kasus: 'Deteksi kecurangan: kelas positif hanya 5%. Bandingkan dua pendekatan: oversampling acak (hanya di training data) dan `class_weight="balanced"`.',
    brief: ['`oversample(X, y, seed=0)` → `(X_baru, y_baru)` (array NumPy): baris kelas minoritas diduplikasi secara acak (dengan pengembalian) sampai jumlahnya sama dengan mayoritas. Semua baris asli tetap ada.', '`model_seimbang()` → `LogisticRegression(class_weight="balanced", max_iter=1000)`.'],
    hints: ['[[kelas, n = np.unique(y, return_counts=True)]]', '[[rng.choice(idx_minor, n_maj - n_min, replace=True)]]', '[[np.concatenate([np.arange(len(y)), tambahan])]]'],
    materi: [
      { t: 'p', teks: 'Dengan kelas sangat timpang, model cenderung menebak mayoritas. Solusi umum: (1) **resampling** (oversampling minoritas / undersampling mayoritas / SMOTE), (2) **bobot kelas** di function loss, (3) **ubah ambang** keputusan dari 0,5, dan (4) pakai metrik seperti F1, PR-AUC.' },
      { t: 'info', teks: 'Resampling **hanya** pada training data, dan di dalam CV dilakukan per lipatan (gunakan `imblearn.pipeline.Pipeline`). Oversampling sebelum split membuat duplikat yang sama muncul di latih dan uji: skor jadi palsu tinggi.' },
      { t: 'kode', judul: 'Menggeser ambang', kode: R`peluang = model.predict_proba(X_uji)[:, 1]
y_pred = (peluang >= 0.3).astype(int)` },
    ],
    starter: R`import numpy as np


def oversample(X, y, seed=0):
    return X, y


def model_seimbang():
    pass
`,
    ref: R`import numpy as np
from sklearn.linear_model import LogisticRegression


def oversample(X, y, seed: int = 0) -> tuple[np.ndarray, np.ndarray]:
    X, y = np.asarray(X), np.asarray(y)
    rng = np.random.default_rng(seed)
    kelas, jumlah = np.unique(y, return_counts=True)
    n_maks = jumlah.max()
    indeks = [np.arange(len(y))]
    for k, n in zip(kelas, jumlah):
        if n < n_maks:
            sumber = np.flatnonzero(y == k)
            indeks.append(rng.choice(sumber, n_maks - n, replace=True))
    gabung = np.concatenate(indeks)
    return X[gabung], y[gabung]


def model_seimbang() -> LogisticRegression:
    return LogisticRegression(class_weight="balanced", max_iter=1000)
`,
    tests: R`
import numpy as np
rng = np.random.default_rng(2)
X = rng.normal(size=(200, 3))
y = np.array([1] * 10 + [0] * 190)
X[:10] += 1.5

@test("Kelas seimbang, baris asli utuh")
def _():
    Xb, yb = oversample(X, y)
    assert np.bincount(yb).tolist() == [190, 190]
    assert np.array_equal(Xb[:200], X), "baris asli di awal tetap"
    assert all(any(np.array_equal(r, x) for x in X[:10]) for r in Xb[200:]), "duplikat dari minoritas"

@test("Reprodusibel dengan seed")
def _():
    assert np.array_equal(oversample(X, y, 3)[0], oversample(X, y, 3)[0])

@test("class_weight menaikkan recall minoritas")
def _():
    m = model_seimbang().fit(X, y)
    assert m.class_weight == "balanced" and m.predict(X[:10]).mean() >= 0.6
` + LINT,
  },
  ...TAMBAH_SKLEARN,
]);
