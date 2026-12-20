/** Latihan tambahan Level 4 (Mahir): scikit-learn. */
import { LINT, R, SK } from './bantu.ts';
import type { Pelajaran } from './tipe.ts';

const DATA = R`
import numpy as np
import pandas as pd
_rng = np.random.default_rng(11)
_n = 400
_y = (_rng.random(_n) < 0.3).astype(int)
X_data = pd.DataFrame({
    "Glukosa": _rng.normal(110, 18, _n) + 35 * _y,
    "IMT": _rng.normal(30, 5, _n) + 4 * _y,
    "Umur": _rng.integers(21, 70, _n) + 6 * _y,
    "TekananDarah": _rng.normal(72, 10, _n),
    "Acak": _rng.normal(0, 1, _n),
})
y_data = _y
`;

export const TAMBAH_SKLEARN: Pelajaran[] = [
  {
    id: 'mp-407-hutan', minutes: 25, pkgs: SK,
    title: 'Random Forest & permutation importance',
    kasus: 'Model linear sudah ada, sekarang coba model pohon yang menangkap hubungan non-linear. Lalu jelaskan feature mana yang benar-benar dipakai model dengan cara yang jujur.',
    brief: ['`latih_hutan(X, y, seed=0)` → `RandomForestClassifier(n_estimators=150, min_samples_leaf=3, random_state=seed)` yang sudah di-fit.', '`kepentingan(model, X, y, seed=0)` → Series *permutation importance* (rata-rata penurunan skor, `n_repeats=5`, `random_state=seed`) ber-index nama kolom `X`, diurutkan turun.'],
    hints: ['[[from sklearn.ensemble import RandomForestClassifier]]', '[[from sklearn.inspection import permutation_importance]]', '[[pd.Series(hasil.importances_mean, index=X.columns).sort_values(ascending=False)]]'],
    materi: [
      { t: 'p', teks: '**Decision tree** memecah data dengan pertanyaan ya/tidak (`Glukosa < 140?`). Satu pohon mudah overfit. **Random Forest** melatih banyak pohon pada sampel bootstrap dan subset feature acak, lalu merata-ratakan suaranya, sehingga jauh lebih stabil.' },
      { t: 'tabel', kolom: ['Hiperparameter', 'Efek'], baris: [['`n_estimators`', 'jumlah pohon; lebih banyak = lebih stabil, lebih lambat'], ['`max_depth`', 'kedalaman maksimum; membatasi overfit'], ['`min_samples_leaf`', 'minimal sampel di daun; menghaluskan prediksi'], ['`max_features`', 'jumlah feature acak tiap pemecahan'], ['`class_weight`', 'menangani kelas timpang']] },
      { t: 'info', teks: '`feature_importances_` bawaan Random Forest (berbasis impurity) cenderung melebih-lebihkan feature numerik dengan banyak nilai unik, bahkan feature acak. **Permutation importance** lebih jujur: acak nilai satu kolom, lalu lihat seberapa turun skornya. Idealnya dihitung di data validasi.' },
      { t: 'kode', judul: 'Model pohon tidak perlu scaling', kode: R`model = RandomForestClassifier(n_estimators=300, random_state=0, n_jobs=-1)
model.fit(X_latih, y_latih)
hasil = permutation_importance(model, X_uji, y_uji, n_repeats=10, random_state=0)`, catatan: 'Pohon membandingkan nilai dengan ambang, jadi skala feature tidak berpengaruh. Imputation tetap perlu untuk versi scikit-learn lama.' },
    ],
    starter: R`from sklearn.tree import DecisionTreeClassifier


def latih_hutan(X, y, seed=0):
    return DecisionTreeClassifier().fit(X, y)


def kepentingan(model, X, y, seed=0):
    return model.feature_importances_
`,
    ref: R`import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance


def latih_hutan(X, y, seed: int = 0) -> RandomForestClassifier:
    model = RandomForestClassifier(
        n_estimators=150, min_samples_leaf=3, random_state=seed
    )
    return model.fit(X, y)


def kepentingan(model, X: pd.DataFrame, y, seed: int = 0) -> pd.Series:
    hasil = permutation_importance(model, X, y, n_repeats=5, random_state=seed)
    return pd.Series(hasil.importances_mean, index=X.columns).sort_values(
        ascending=False
    )
`,
    tests: DATA + R`
from sklearn.ensemble import RandomForestClassifier

@test("Random Forest terlatih")
def _():
    m = latih_hutan(X_data.iloc[:300], y_data[:300])
    assert isinstance(m, RandomForestClassifier) and m.n_estimators == 150 and m.min_samples_leaf == 3
    assert (m.predict(X_data.iloc[300:]) == y_data[300:]).mean() > 0.8

@test("Permutation importance: Glukosa teratas, fitur acak terbawah")
def _():
    m = latih_hutan(X_data.iloc[:300], y_data[:300])
    imp = kepentingan(m, X_data.iloc[300:], y_data[300:])
    assert list(imp.index)[0] == "Glukosa" and imp["Acak"] < imp["Glukosa"] / 5, imp
    assert imp.is_monotonic_decreasing
` + LINT,
  },
  {
    id: 'mp-408-ambang', minutes: 22, pkgs: SK,
    title: 'Memilih ambang keputusan & ROC-AUC',
    kasus: 'Model memberi peluang, bukan keputusan. Ambang 0,5 jarang optimal untuk kelas timpang. Cari ambang yang memaksimalkan F1, dan laporkan ROC-AUC sebagai ukuran kualitas peringkat.',
    brief: ['`ambang_terbaik(y, peluang)` → tuple `(ambang, f1)` yang memaksimalkan F1, dihitung dari `precision_recall_curve`. Kedua nilai float.', '`ringkas_peluang(y, peluang)` → dict `roc_auc` dan `pr_auc` (average precision), float.'],
    hints: ['[[presisi, recall, ambang = precision_recall_curve(y, peluang)]]; panjang ambang = panjang precision − 1.', 'F1 = 2PR / (P + R); jaga pembagian nol: [[np.divide(..., where=(p + r) > 0)]]', '[[roc_auc_score]], [[average_precision_score]]'],
    materi: [
      { t: 'p', teks: '`predict()` memakai ambang 0,5 pada `predict_proba`. Menggeser ambang menukar precision dengan recall: ambang rendah menangkap lebih banyak kasus positif (recall naik) tetapi lebih banyak alarm palsu (precision turun).' },
      { t: 'tabel', kolom: ['Metrik', 'Bergantung ambang?', 'Arti'], baris: [['Akurasi, precision, recall, F1', 'ya', 'kualitas keputusan pada satu ambang'], ['ROC-AUC', 'tidak', 'peluang model memberi skor lebih tinggi ke kasus positif acak daripada negatif acak'], ['PR-AUC (average precision)', 'tidak', 'lebih informatif dari ROC-AUC saat kelas positif sangat sedikit']] },
      { t: 'info', teks: 'Pilih ambang di data **validasi** (atau lewat cross-validation), lalu terapkan ke test data. Memilih ambang di test data sama saja dengan mengintip jawaban. scikit-learn ≥ 1.5 punya `TunedThresholdClassifierCV` yang melakukan ini otomatis.' },
    ],
    starter: R`def ambang_terbaik(y, peluang):
    return 0.5, 0.0


def ringkas_peluang(y, peluang):
    return {}
`,
    ref: R`import numpy as np
from sklearn.metrics import (
    average_precision_score,
    precision_recall_curve,
    roc_auc_score,
)


def ambang_terbaik(y, peluang) -> tuple[float, float]:
    presisi, recall, ambang = precision_recall_curve(y, peluang)
    p, r = presisi[:-1], recall[:-1]
    f1 = np.divide(2 * p * r, p + r, out=np.zeros_like(p), where=(p + r) > 0)
    i = int(np.argmax(f1))
    return float(ambang[i]), float(f1[i])


def ringkas_peluang(y, peluang) -> dict[str, float]:
    return {
        "roc_auc": float(roc_auc_score(y, peluang)),
        "pr_auc": float(average_precision_score(y, peluang)),
    }
`,
    tests: R`
import numpy as np
from sklearn.metrics import f1_score
rng = np.random.default_rng(4)
y = (rng.random(500) < 0.15).astype(int)
p = np.clip(0.25 * y + rng.normal(0.25, 0.12, 500), 0, 1)

@test("Ambang terbaik mengalahkan 0.5")
def _():
    a, f = ambang_terbaik(y, p)
    assert close(f, f1_score(y, (p >= a).astype(int)), 1e-9)
    assert f > f1_score(y, (p >= 0.5).astype(int)) and 0.2 < a < 0.6

@test("ROC-AUC & PR-AUC")
def _():
    r = ringkas_peluang(y, p)
    assert 0.85 < r["roc_auc"] <= 1 and 0.15 < r["pr_auc"] <= 1
    assert close(ringkas_peluang([0, 0, 1, 1], [0.1, 0.4, 0.35, 0.8])["roc_auc"], 0.75)
` + LINT,
  },
  {
    id: 'mp-409-transformer', minutes: 25, pkgs: SK,
    title: 'Transformer kustom yang bisa masuk Pipeline',
    kasus: 'Feature turunan (rasio, log) sering ditulis di luar pipeline sehingga lupa diterapkan saat prediksi di produksi. Bungkus rekayasa feature sebagai transformer scikit-learn sendiri.',
    brief: ['Kelas `TambahRasio(BaseEstimator, TransformerMixin)` dengan parameter `pembilang`, `penyebut`, `nama="rasio"`.', '`fit(X, y=None)` menyimpan `n_fitur_` (= jumlah kolom) dan mengembalikan `self`.', '`transform(X)` mengembalikan **copy** DataFrame dengan kolom baru `nama` = pembilang / penyebut; penyebut 0 menghasilkan NaN.', '`get_feature_names_out(input_features=None)` → array nama kolom asli + kolom baru.'],
    hints: ['Simpan parameter di [[__init__]] apa adanya (tanpa logika) agar [[get_params]] / [[clone]] bekerja.', '[[X[self.penyebut].replace(0, np.nan)]]', '[[np.array([*X.columns, self.nama])]] — simpan [[self.kolom_ = list(X.columns)]] saat fit.'],
    materi: [
      { t: 'p', teks: 'Semua yang bisa masuk `Pipeline` cukup punya `fit` dan `transform`. Mewarisi `BaseEstimator` memberi `get_params`/`set_params` (dipakai GridSearchCV dan `clone`), dan `TransformerMixin` memberi `fit_transform` gratis.' },
      { t: 'kode', judul: 'Kerangka transformer', kode: R`class LogKolom(BaseEstimator, TransformerMixin):
    def __init__(self, kolom):
        self.kolom = kolom

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        X = X.copy()
        X[self.kolom] = np.log1p(X[self.kolom])
        return X`, catatan: 'Aturan scikit-learn: `__init__` hanya menyimpan argument dengan nama yang sama; validasi dan perhitungan dilakukan di `fit`.' },
      { t: 'info', teks: 'Untuk transformasi sederhana tanpa state, `FunctionTransformer(np.log1p)` sudah cukup. Kelas kustom diperlukan bila transformasi butuh parameter yang dipelajari dari training data (misalnya batas capping).' },
      { t: 'pep8', aturan: ['nama_kelas', 'atribut_fit'], teks: 'Kelas transformer memakai CapWords; atribut yang dipelajari saat `fit` diberi akhiran `_` sesuai konvensi scikit-learn.' },
    ],
    starter: R`class TambahRasio:
    def __init__(self, pembilang, penyebut, nama="rasio"):
        self.pembilang = pembilang
        self.penyebut = penyebut

    def transform(self, X):
        X[self.nama] = X[self.pembilang] / X[self.penyebut]
        return X
`,
    ref: R`import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin


class TambahRasio(BaseEstimator, TransformerMixin):
    def __init__(self, pembilang: str, penyebut: str, nama: str = "rasio"):
        self.pembilang = pembilang
        self.penyebut = penyebut
        self.nama = nama

    def fit(self, X: pd.DataFrame, y=None) -> "TambahRasio":
        self.kolom_ = list(X.columns)
        self.n_fitur_ = len(self.kolom_)
        return self

    def transform(self, X: pd.DataFrame) -> pd.DataFrame:
        X = X.copy()
        X[self.nama] = X[self.pembilang] / X[self.penyebut].replace(0, np.nan)
        return X

    def get_feature_names_out(self, input_features=None) -> np.ndarray:
        return np.array([*self.kolom_, self.nama], dtype=object)
`,
    tests: R`
import numpy as np
import pandas as pd
from sklearn.base import clone
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
X = pd.DataFrame({"pendapatan": [4.0, 9.0, 3.0, 8.0], "anggota": [2, 3, 0, 4]})

@test("Transform menambah kolom, df asli utuh, penyebut 0 jadi NaN")
def _():
    t = TambahRasio("pendapatan", "anggota", "per_kapita").fit(X)
    h = t.transform(X)
    assert "per_kapita" not in X and close(h["per_kapita"].iloc[1], 3.0) and np.isnan(h["per_kapita"].iloc[2])
    assert t.n_fitur_ == 2 and list(t.get_feature_names_out()) == ["pendapatan", "anggota", "per_kapita"]

@test("Kompatibel dengan clone, get_params & Pipeline")
def _():
    t = TambahRasio("pendapatan", "anggota")
    assert t.get_params() == {"pembilang": "pendapatan", "penyebut": "anggota", "nama": "rasio"}
    assert clone(t).penyebut == "anggota"
    pipa = make_pipeline(TambahRasio("pendapatan", "anggota"), SimpleImputer(), LogisticRegression())
    pipa.fit(X, [0, 1, 0, 1])
    assert pipa.predict(X).shape == (4,)
` + LINT,
  },
  {
    id: 'mp-410-kebocoran-spasial', minutes: 25, pkgs: SK,
    title: 'Validasi tanpa bocor: GroupKFold untuk data spasial',
    kasus: 'Beberapa citra satelit berasal dari kecamatan yang sama. Bila citra satu kecamatan ada di training data dan uji sekaligus, skor CV terlalu optimis. Bandingkan KFold biasa dengan GroupKFold berbasis kecamatan.',
    brief: ['`skor_cv(model, X, y, grup=None, seed=0)` → array skor R² 5-fold: bila `grup` diberikan pakai `GroupKFold(5)` (dengan `groups=grup`), bila tidak pakai `KFold(5, shuffle=True, random_state=seed)`.', '`lipatan_aman(grup, n=5)` → True bila di setiap lipatan `GroupKFold` tidak ada grup yang muncul di latih dan validasi sekaligus.'],
    hints: ['[[cross_val_score(model, X, y, cv=cv, groups=grup, scoring="r2")]]', '[[for latih, val in GroupKFold(n).split(grup, groups=grup):]]', 'Bandingkan set: [[set(grup[latih]) & set(grup[val])]]'],
    materi: [
      { t: 'p', teks: 'Cross-validation mengasumsikan sampel **independen**. Pada data spasial atau berulang (citra dari wilayah sama, beberapa kunjungan pasien yang sama, deret waktu) asumsi itu dilanggar: model bisa "menghafal" ciri wilayah lalu terlihat hebat di validasi padahal gagal di wilayah baru.' },
      { t: 'tabel', kolom: ['Splitter', 'Kapan dipakai'], baris: [['`KFold` / `StratifiedKFold`', 'sampel independen'], ['`GroupKFold`', 'sampel berkelompok (wilayah, pasien, sesi)'], ['`StratifiedGroupKFold`', 'berkelompok + kelas timpang'], ['`TimeSeriesSplit`', 'deret waktu: latih di masa lalu, validasi di masa depan'], ['`LeaveOneGroupOut`', 'sedikit grup, ingin uji tiap grup']] },
      { t: 'info', teks: 'Pada riset pemetaan kemiskinan dari citra, pembagian latih/uji per wilayah (bukan per citra) adalah syarat agar angka R² bisa dipercaya untuk wilayah yang belum disurvei.' },
    ],
    starter: R`from sklearn.model_selection import cross_val_score


def skor_cv(model, X, y, grup=None, seed=0):
    return cross_val_score(model, X, y, cv=5)


def lipatan_aman(grup, n=5):
    return True
`,
    ref: R`import numpy as np
from sklearn.model_selection import GroupKFold, KFold, cross_val_score


def skor_cv(model, X, y, grup=None, seed: int = 0) -> np.ndarray:
    if grup is None:
        cv = KFold(n_splits=5, shuffle=True, random_state=seed)
    else:
        cv = GroupKFold(n_splits=5)
    return cross_val_score(model, X, y, cv=cv, groups=grup, scoring="r2")


def lipatan_aman(grup, n: int = 5) -> bool:
    grup = np.asarray(grup)
    for latih, val in GroupKFold(n_splits=n).split(grup, groups=grup):
        if set(grup[latih]) & set(grup[val]):
            return False
    return True
`,
    tests: R`
import numpy as np
from sklearn.ensemble import RandomForestRegressor
rng = np.random.default_rng(0)
n_kec, per = 20, 15
grup = np.repeat(np.arange(n_kec), per)
efek = rng.normal(0, 3, n_kec)[grup]
ciri = rng.normal(0, 1, n_kec)[grup][:, None] + rng.normal(0, 0.05, (n_kec * per, 1))
X = np.hstack([ciri, rng.normal(size=(n_kec * per, 2))])
y = efek + X[:, 1] + rng.normal(0, 0.3, n_kec * per)
model = RandomForestRegressor(n_estimators=60, random_state=0)

@test("KFold acak terlalu optimis dibanding GroupKFold")
def _():
    biasa = skor_cv(model, X, y)
    grp = skor_cv(model, X, y, grup)
    assert len(biasa) == 5 and len(grp) == 5
    assert biasa.mean() > grp.mean() + 0.3, (biasa.mean(), grp.mean())

@test("Lipatan GroupKFold tidak berbagi grup")
def _():
    assert lipatan_aman(grup) and lipatan_aman(np.array(list("aabbccddeeff")), 3)
` + LINT,
  },
];
