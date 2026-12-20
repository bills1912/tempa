/** Modul Belajar Python — Level 2 (Dasar): NumPy dan pandas. */
import { modul } from './tipe.ts';
import { TAMBAH_NUMPY, TAMBAH_PANDAS } from './latihan-2.ts';

const R = String.raw;
const LINT = R`
@test("Kode bersih dari catatan PEP 8 (lint)")
def _():
    catatan = lint()
    assert not catatan, "; ".join(f"baris {c['line']} {c['code']}: {c['msg']}" for c in catatan[:3])
`;
const TANPA_LOOP = (fn: string) => R`
@test("${fn} tanpa loop Python (vektorisasi)")
def _():
    import ast
    f = [n for n in ast.walk(ast.parse(SRC)) if isinstance(n, ast.FunctionDef) and n.name == "${fn}"][0]
    assert not any(isinstance(n, (ast.For, ast.While, ast.ListComp)) for n in ast.walk(f)), "gunakan operasi array"
`;

export const PY_NUMPY = modul({ id: 'py-numpy', bahasa: 'python', level: 2, track: 'data', judul: 'NumPy: berpikir dalam array', ringkas: 'Vektorisasi, descriptive statistics, boolean mask, dan broadcasting, fondasi semua library data science.' }, [
  {
    id: 'mp-201-vektorisasi', minutes: 18, pkgs: ['numpy'],
    title: 'Array & vektorisasi',
    kasus: 'Sebelum dilatih, feature numerik harus diskalakan. Kamu menulis dua scaler paling umum tanpa satu pun loop.',
    brief: ['`minmax(x)` → array dengan range 0–1: `(x - min) / (max - min)`.', '`zscore(x)` → `(x - mean) / std` dengan **std sampel** (`ddof=1`).', 'Keduanya menerima list atau array dan **tanpa loop Python**.'],
    hints: ['[[x = np.asarray(x, dtype=float)]]', '[[x.std(ddof=1)]] untuk standard deviation sampel.'],
    materi: [
      { t: 'p', teks: 'Array NumPy (`ndarray`) menyimpan angka ber-type sama secara berdampingan di memori. Operasi aritmetika diterapkan ke **seluruh element sekaligus** (vektorisasi) dan dijalankan di C, jadi jauh lebih cepat daripada loop Python.' },
      { t: 'kode', judul: 'Membuat & mengoperasikan array', kode: R`import numpy as np

x = np.array([3.0, 7.5, 1.2, 9.9])
print(x.shape, x.dtype, x.ndim)
print(x * 2 + 1)
print(x.mean(), x.std(ddof=1), np.median(x))
print(np.arange(0, 1, 0.25), np.linspace(0, 1, 5))
grid = np.zeros((3, 4))
acak = np.random.default_rng(42).normal(size=(2, 3))`, catatan: 'Gunakan `np.random.default_rng(seed)` (API generator baru), bukan `np.random.seed`.' },
      { t: 'tabel', kolom: ['Fungsi', 'Kegunaan'], baris: [['`np.asarray`', 'ubah list → array tanpa meng-copy bila sudah array'], ['`.reshape(-1, 1)`', 'ubah vektor jadi kolom (sering untuk scikit-learn)'], ['`np.where(c, a, b)`', 'pilih nilai bersyarat secara vektor'], ['`np.clip(x, lo, hi)`', 'potong nilai ke range'], ['`np.nanmean`', 'rata-rata mengabaikan NaN']] },
      { t: 'pep8', aturan: ['alias_impor', 'impor_terpisah', 'impor_tak_terpakai'], teks: 'Konvensi import: `import numpy as np`, `import pandas as pd`. Satu import per baris (E401), dan hapus import yang tidak dipakai (F401).', buruk: 'import numpy, pandas', baik: R`import numpy as np
import pandas as pd` },
    ],
    starter: R`import numpy as np


def minmax(x):
    hasil = []
    for v in x:
        hasil.append((v - min(x)) / (max(x) - min(x)))
    return hasil


def zscore(x):
    pass
`,
    ref: R`import numpy as np


def minmax(x) -> np.ndarray:
    x = np.asarray(x, dtype=float)
    return (x - x.min()) / (x.max() - x.min())


def zscore(x) -> np.ndarray:
    x = np.asarray(x, dtype=float)
    return (x - x.mean()) / x.std(ddof=1)
`,
    tests: R`
import numpy as np

@test("minmax ke rentang 0-1")
def _():
    got = minmax([10, 20, 15, 30])
    assert isinstance(got, np.ndarray), "kembalikan ndarray"
    assert close(got, np.array([0, 0.5, 0.25, 1.0]))

@test("zscore memakai std sampel")
def _():
    x = np.array([2.0, 4, 4, 4, 5, 5, 7, 9])
    assert close(zscore(x), (x - x.mean()) / x.std(ddof=1))
` + TANPA_LOOP('minmax') + TANPA_LOOP('zscore') + LINT,
  },
  {
    id: 'mp-202-mask', minutes: 20, pkgs: ['numpy'],
    title: 'Boolean mask & deteksi outlier IQR',
    kasus: 'Data insulin dari sebuah survei kesehatan berisi nilai ekstrem. Ringkas distribusinya dan tandai outlier dengan aturan IQR (Tukey).',
    brief: ['`ringkasan(x)` → dict `{"n", "mean", "median", "q1", "q3", "iqr"}` (q1/q3 = persentil 25/75).', '`mask_outlier(x, k=1.5)` → array boolean: True bila `x < q1 - k·iqr` atau `x > q3 + k·iqr`.'],
    hints: ['[[q1, q3 = np.percentile(x, [25, 75])]]', 'Gabungkan dua mask dengan [[|]] (bukan [[or]]), dan beri kurung di tiap sisi.'],
    materi: [
      { t: 'p', teks: 'Perbandingan pada array menghasilkan **array boolean** (mask). Mask bisa dipakai untuk menyaring (`x[mask]`), menghitung (`mask.sum()`), atau mengganti nilai (`x[mask] = 0`).' },
      { t: 'kode', judul: 'Mask dan operator logika element-per-elemen', kode: R`x = np.array([80, 95, 410, 120, 15, 600])
tinggi = x > 300
print(tinggi, tinggi.sum(), x[tinggi])
normal = (x >= 50) & (x <= 300)
print(x[~normal])`, catatan: '`&`, `|`, `~` untuk array. `and`/`or` akan error karena kebenaran array ambigu.' },
      { t: 'kode', judul: 'Aturan IQR (Tukey) dalam 3 baris', kode: R`q1, q3 = np.percentile(x, [25, 75])
iqr = q3 - q1
batas_bawah, batas_atas = q1 - 1.5 * iqr, q3 + 1.5 * iqr` },
      { t: 'info', teks: 'Outlier tidak otomatis "salah". Di data medis, insulin 600 bisa nyata. Tandai dulu, pahami konteksnya, baru putuskan dibuang, di-*cap*, atau dibiarkan.' },
    ],
    starter: R`import numpy as np


def ringkasan(x):
    pass


def mask_outlier(x, k=1.5):
    pass
`,
    ref: R`import numpy as np


def ringkasan(x) -> dict[str, float]:
    x = np.asarray(x, dtype=float)
    q1, q3 = np.percentile(x, [25, 75])
    return {
        "n": int(x.size),
        "mean": float(x.mean()),
        "median": float(np.median(x)),
        "q1": float(q1),
        "q3": float(q3),
        "iqr": float(q3 - q1),
    }


def mask_outlier(x, k: float = 1.5) -> np.ndarray:
    x = np.asarray(x, dtype=float)
    q1, q3 = np.percentile(x, [25, 75])
    iqr = q3 - q1
    return (x < q1 - k * iqr) | (x > q3 + k * iqr)
`,
    tests: R`
import numpy as np
x = np.array([80, 95, 410, 120, 15, 600, 100, 90, 85, 110], dtype=float)

@test("Ringkasan statistik")
def _():
    r = ringkasan(x)
    q1, q3 = np.percentile(x, [25, 75])
    assert r["n"] == 10 and close(r["median"], 97.5) and close(r["iqr"], q3 - q1), r

@test("Outlier Tukey k=1.5")
def _():
    m = mask_outlier(x)
    assert m.dtype == bool and x[m].tolist() == [410.0, 15.0, 600.0], x[m]

@test("Parameter k mengubah batas")
def _():
    assert mask_outlier(x, k=3).sum() == 2
` + LINT,
  },
  {
    id: 'mp-203-broadcasting', minutes: 22, pkgs: ['numpy'],
    title: 'Broadcasting: matrix jarak untuk KNN',
    kasus: 'K-Nearest Neighbors membutuhkan jarak setiap titik uji ke setiap titik latih. Dengan broadcasting, satu baris kode menggantikan dua loop bersarang.',
    brief: ['`jarak_euclid(A, B)` → matrix `(len(A), len(B))` jarak Euclidean, **tanpa loop**.', '`knn_prediksi(X_latih, y_latih, X_uji, k)` → label mayoritas dari k tetangga terdekat (seri: ambil label terkecil).'],
    hints: ['[[diff = A[:, None, :] - B[None, :, :]]] berbentuk (n, m, d).', '[[np.sqrt((diff ** 2).sum(axis=2))]]', '[[idx = np.argsort(D, axis=1)[:, :k]]], lalu [[np.bincount(...).argmax()]] per baris.'],
    materi: [
      { t: 'p', teks: '**Broadcasting**: saat dua array berbeda bentuk dioperasikan, NumPy "merentangkan" dimensi berukuran 1 agar cocok, tanpa meng-copy data. Aturannya: bandingkan bentuk dari kanan; dimensi harus sama atau salah satunya 1.' },
      { t: 'kode', judul: 'Bentuk berubah, data tidak di-copy', kode: R`A = np.zeros((4, 3))
b = np.array([1.0, 2.0, 3.0])
print((A + b).shape)
print(A[:, None, :].shape)
print(np.ones((4, 1, 3)) - np.ones((1, 5, 3)))`, catatan: '`None` (atau `np.newaxis`) menambah dimensi berukuran 1.' },
      { t: 'tabel', kolom: ['Bentuk a', 'Bentuk b', 'Hasil'], baris: [['(4, 3)', '(3,)', '(4, 3)'], ['(4, 1, 3)', '(1, 5, 3)', '(4, 5, 3)'], ['(4, 3)', '(4,)', 'error — tambah sumbu: (4, 1)']] },
      { t: 'info', teks: 'Untuk data besar (jutaan titik), matrix jarak penuh memakan memori O(n·m). Di produksi gunakan `sklearn.neighbors.KNeighborsClassifier` (KD-tree/Ball-tree) atau library ANN seperti FAISS.' },
    ],
    starter: R`import numpy as np


def jarak_euclid(A, B):
    pass


def knn_prediksi(X_latih, y_latih, X_uji, k=3):
    pass
`,
    ref: R`import numpy as np


def jarak_euclid(A, B) -> np.ndarray:
    A = np.asarray(A, dtype=float)
    B = np.asarray(B, dtype=float)
    diff = A[:, None, :] - B[None, :, :]
    return np.sqrt((diff**2).sum(axis=2))


def knn_prediksi(X_latih, y_latih, X_uji, k: int = 3) -> np.ndarray:
    D = jarak_euclid(X_uji, X_latih)
    idx = np.argsort(D, axis=1, kind="stable")[:, :k]
    label = np.asarray(y_latih)[idx]
    return np.array([np.bincount(baris).argmax() for baris in label])
`,
    tests: R`
import numpy as np
rng = np.random.default_rng(0)

@test("Matriks jarak benar")
def _():
    A, B = rng.normal(size=(5, 3)), rng.normal(size=(7, 3))
    D = jarak_euclid(A, B)
    assert D.shape == (5, 7)
    assert close(D[2, 4], float(np.linalg.norm(A[2] - B[4])))

@test("KNN memisahkan dua klaster")
def _():
    X = np.vstack([rng.normal(0, 0.5, (30, 2)), rng.normal(4, 0.5, (30, 2))])
    y = np.array([0] * 30 + [1] * 30)
    uji = np.array([[0.1, -0.2], [3.9, 4.2], [4.5, 3.6]])
    assert knn_prediksi(X, y, uji, k=5).tolist() == [0, 1, 1]
` + TANPA_LOOP('jarak_euclid') + LINT,
  },
  ...TAMBAH_NUMPY,
]);

export const PY_PANDAS = modul({ id: 'py-pandas', bahasa: 'python', level: 2, track: 'data', judul: 'pandas: mengolah tabel', ringkas: 'Seleksi & filter, groupby dengan named aggregation, merge, dan penanganan missing value tanpa data leakage.' }, [
  {
    id: 'mp-204-seleksi', minutes: 18, pkgs: ['pandas'],
    title: 'Seleksi, filter & sort',
    kasus: 'Dari tabel produksi kebun per desa, kepala seksi meminta 2 kebun dengan produksi tertinggi di setiap desa, hanya untuk komoditas tertentu.',
    brief: ['`top_n_per_grup(df, grup, nilai, n)` → DataFrame berisi n baris dengan `nilai` terbesar di setiap `grup`, diurutkan menurut grup (naik) lalu nilai (turun), dengan index di-reset.', '`saring_komoditas(df, daftar)` → baris yang kolom `komoditas`-nya ada di `daftar` (pakai `.isin`).'],
    hints: ['[[df.sort_values([grup, nilai], ascending=[True, False])]]', '[[.groupby(grup).head(n).reset_index(drop=True)]]', '[[df[df["komoditas"].isin(daftar)]]]'],
    materi: [
      { t: 'p', teks: '`DataFrame` adalah tabel berlabel: kolom = `Series`. Pilih kolom dengan `df["a"]` atau `df[["a", "b"]]`, baris dengan label `df.loc[...]` atau posisi `df.iloc[...]`.' },
      { t: 'kode', judul: 'Pattern seleksi yang paling sering dipakai', kode: R`import pandas as pd

df = pd.DataFrame({"desa": ["A", "A", "B"], "kg": [120, 80, 95]})
df.loc[df["kg"] > 90, ["desa", "kg"]]
df.query("kg > 90 and desa == 'A'")
df.sort_values("kg", ascending=False).head(2)
df.assign(ton=df["kg"] / 1000)`, catatan: '`assign` dan method chaining menghindari perubahan DataFrame asli tanpa sengaja.' },
      { t: 'pep8', aturan: ['panjang', 'lanjutan'], teks: 'Method chaining panjang dibungkus kurung dan dipecah per baris, sehingga tidak perlu backslash dan tetap ≤ 88 kolom.', buruk: 'hasil = df[df.kg > 0].sort_values("kg", ascending=False).groupby("desa").head(2).reset_index(drop=True)', baik: R`hasil = (
    df[df["kg"] > 0]
    .sort_values("kg", ascending=False)
    .groupby("desa")
    .head(2)
    .reset_index(drop=True)
)` },
      { t: 'info', teks: 'Hindari `SettingWithCopyWarning`: kalau ingin mengubah hasil filter, buat copy eksplisit dengan `.copy()` atau gunakan `.loc[mask, kolom] = nilai` pada DataFrame asli.' },
    ],
    starter: R`import pandas as pd


def top_n_per_grup(df, grup, nilai, n=2):
    pass


def saring_komoditas(df, daftar):
    pass
`,
    ref: R`import pandas as pd


def top_n_per_grup(df: pd.DataFrame, grup: str, nilai: str, n: int = 2) -> pd.DataFrame:
    return (
        df.sort_values([grup, nilai], ascending=[True, False])
        .groupby(grup)
        .head(n)
        .reset_index(drop=True)
    )


def saring_komoditas(df: pd.DataFrame, daftar: list[str]) -> pd.DataFrame:
    return df[df["komoditas"].isin(daftar)]
`,
    tests: R`
import pandas as pd
df = pd.DataFrame({
    "desa": ["Sigama", "Lontar", "Sigama", "Lontar", "Sigama", "Batang"],
    "komoditas": ["kopi", "kopi", "sawit", "karet", "kopi", "kopi"],
    "kg": [420, 610, 180, 350, 240, 90],
})

@test("Top-2 per desa")
def _():
    got = top_n_per_grup(df, "desa", "kg", 2)
    assert got["kg"].tolist() == [90, 610, 350, 420, 240], got
    assert got.index.tolist() == list(range(5)), "reset index"

@test("Filter isin")
def _():
    assert saring_komoditas(df, ["sawit", "karet"])["kg"].tolist() == [180, 350]
` + LINT,
  },
  {
    id: 'mp-205-groupby', minutes: 22, pkgs: ['pandas'],
    title: 'groupby, named aggregation & merge',
    kasus: 'Data rumah tangga hanya berisi kode desa. Gabungkan dengan tabel wilayah, lalu buat rekap per kecamatan untuk laporan.',
    brief: ['`rekap_kecamatan(rt, wilayah)` → DataFrame dengan index `kecamatan` dan kolom: `jumlah_rt` (banyak baris), `rata_pendapatan` (mean), `total_anggota` (sum), diurutkan `jumlah_rt` turun.', 'Gabung memakai kolom `kode_desa` (left join, validasi relasi **many-to-one**).'],
    hints: ['[[rt.merge(wilayah, on="kode_desa", how="left", validate="m:1")]]', 'Named aggregation: [[.agg(jumlah_rt=("kode_desa", "size"), rata_pendapatan=("pendapatan", "mean"), ...)]]'],
    materi: [
      { t: 'p', teks: '`groupby` memecah tabel per kelompok, menerapkan function, lalu menggabungkan hasilnya (*split–apply–combine*). **Named aggregation** memberi nama kolom hasil langsung, sehingga tidak perlu kolom MultiIndex yang membingungkan.' },
      { t: 'kode', judul: 'Named aggregation', kode: R`rekap = df.groupby("desa").agg(
    n=("id", "size"),
    rata=("pendapatan", "mean"),
    maks=("pendapatan", "max"),
)`, catatan: '`size` menghitung baris termasuk NaN; `count` hanya nilai non-NaN.' },
      { t: 'kode', judul: 'merge yang aman', kode: R`gabung = rt.merge(wilayah, on="kode_desa", how="left", validate="m:1", indicator=True)
gabung["_merge"].value_counts()`, catatan: '`validate` melempar error bila relasi tidak sesuai (misal kode desa ganda di tabel wilayah), sehingga baris tidak berlipat diam-diam. `indicator=True` memperlihatkan baris yang tidak menemukan pasangan.' },
      { t: 'tabel', kolom: ['how', 'Arti'], baris: [['inner', 'hanya kunci yang ada di kedua tabel'], ['left', 'semua baris kiri, pasangan kanan bila ada'], ['outer', 'gabungan semua kunci'], ['cross', 'semua kombinasi (hati-hati ukuran)']] },
    ],
    starter: R`import pandas as pd


def rekap_kecamatan(rt, wilayah):
    gabung = pd.merge(rt, wilayah)
    return gabung.groupby("kecamatan").mean()
`,
    ref: R`import pandas as pd


def rekap_kecamatan(rt: pd.DataFrame, wilayah: pd.DataFrame) -> pd.DataFrame:
    gabung = rt.merge(wilayah, on="kode_desa", how="left", validate="m:1")
    return (
        gabung.groupby("kecamatan")
        .agg(
            jumlah_rt=("kode_desa", "size"),
            rata_pendapatan=("pendapatan", "mean"),
            total_anggota=("anggota", "sum"),
        )
        .sort_values("jumlah_rt", ascending=False)
    )
`,
    tests: R`
import pandas as pd
rt = pd.DataFrame({
    "kode_desa": [1, 1, 2, 3, 3, 3],
    "pendapatan": [2.0, 3.0, 4.5, 1.5, 2.5, 3.5],
    "anggota": [4, 3, 5, 2, 6, 4],
})
wilayah = pd.DataFrame({"kode_desa": [1, 2, 3], "kecamatan": ["Sibolga Utara", "Sibolga Utara", "Sibolga Kota"]})

@test("Rekap per kecamatan")
def _():
    r = rekap_kecamatan(rt, wilayah)
    assert list(r.columns) == ["jumlah_rt", "rata_pendapatan", "total_anggota"], list(r.columns)
    assert r.index.tolist() == ["Sibolga Kota", "Sibolga Utara"]
    assert close(r.loc["Sibolga Utara", "rata_pendapatan"], 9.5 / 3) and r.loc["Sibolga Kota", "total_anggota"] == 12

@test("Menolak tabel wilayah dengan kode ganda")
def _():
    rusak = pd.concat([wilayah, wilayah.iloc[[0]]])
    try:
        rekap_kecamatan(rt, rusak)
    except pd.errors.MergeError:
        return
    raise AssertionError("pakai validate='m:1'")
` + LINT,
  },
  {
    id: 'mp-206-missing', minutes: 22, pkgs: ['pandas'],
    title: 'Missing value: nol palsu & imputation tanpa bocor',
    kasus: 'Pada data diabetes, nilai 0 untuk Glukosa, TekananDarah, atau IMT sebenarnya "tidak terukur". Imputation median harus dihitung dari training data saja agar tidak terjadi kebocoran (data leakage).',
    brief: ['`nol_jadi_nan(df, kolom)` → copy df dengan nilai 0 di kolom-kolom tsb diganti `NaN` (df asli tidak berubah).', '`imputasi_median(latih, uji, kolom)` → tuple `(latih_baru, uji_baru, median)`: median dihitung **dari latih saja**, lalu dipakai untuk mengisi kedua tabel. `median` berupa Series.'],
    hints: ['[[df = df.copy(); df[kolom] = df[kolom].replace(0, np.nan)]]', '[[median = latih[kolom].median()]] lalu [[uji[kolom].fillna(median)]]'],
    materi: [
      { t: 'p', teks: 'Missing value tidak selalu berbentuk `NaN`. Di data lapangan sering muncul nol, `-1`, `999`, atau teks "-". Ubah dulu ke `NaN` supaya function statistik pandas (yang otomatis mengabaikan NaN) memberi hasil benar.' },
      { t: 'kode', judul: 'Diagnosis', kode: R`df.isna().sum()
df.isna().mean().mul(100).round(1)
(df[["Glukosa", "IMT"]] == 0).sum()` },
      { t: 'info', teks: '**Data leakage**: menghitung median/mean dari seluruh data (atau dari test data) sebelum split membuat model "mengintip" test data, sehingga skor evaluasi terlalu optimis. Aturannya: *fit* di latih, *transform* di latih & uji. Di level Mahir ini otomatis lewat `SimpleImputer` di dalam `Pipeline`.' },
      { t: 'tabel', kolom: ['Strategi', 'Kapan'], baris: [['Median', 'numerik miring / ada outlier'], ['Mean', 'numerik simetris'], ['Modus / "Tidak diketahui"', 'kategorik'], ['KNNImputer / IterativeImputer', 'feature saling berkorelasi'], ['Tambah kolom penanda `is_missing`', 'bila "hilang" itu sendiri informatif']] },
    ],
    starter: R`import numpy as np
import pandas as pd


def nol_jadi_nan(df, kolom):
    df[kolom] = df[kolom].replace(0, np.nan)
    return df


def imputasi_median(latih, uji, kolom):
    gabung = pd.concat([latih, uji])
    median = gabung[kolom].median()
    return latih.fillna(median), uji.fillna(median), median
`,
    ref: R`import numpy as np
import pandas as pd


def nol_jadi_nan(df: pd.DataFrame, kolom: list[str]) -> pd.DataFrame:
    df = df.copy()
    df[kolom] = df[kolom].replace(0, np.nan)
    return df


def imputasi_median(
    latih: pd.DataFrame, uji: pd.DataFrame, kolom: list[str]
) -> tuple[pd.DataFrame, pd.DataFrame, pd.Series]:
    median = latih[kolom].median()
    latih, uji = latih.copy(), uji.copy()
    latih[kolom] = latih[kolom].fillna(median)
    uji[kolom] = uji[kolom].fillna(median)
    return latih, uji, median
`,
    tests: R`
import numpy as np
import pandas as pd
kol = ["Glukosa", "IMT"]
latih = pd.DataFrame({"Glukosa": [100, 0, 140, 120], "IMT": [30.0, 25.0, 0.0, 35.0], "Hamil": [0, 2, 0, 1]})
uji = pd.DataFrame({"Glukosa": [0, 200], "IMT": [0.0, 40.0], "Hamil": [0, 3]})

@test("Nol menjadi NaN, df asli utuh, kolom lain tak tersentuh")
def _():
    hasil = nol_jadi_nan(latih, kol)
    assert hasil["Glukosa"].isna().sum() == 1 and hasil["IMT"].isna().sum() == 1
    assert (latih["Glukosa"] == 0).sum() == 1, "jangan ubah df asli"
    assert (hasil["Hamil"] == 0).sum() == 2, "kolom Hamil tidak boleh diubah"

@test("Median dari data latih saja")
def _():
    a, b, med = imputasi_median(nol_jadi_nan(latih, kol), nol_jadi_nan(uji, kol), kol)
    assert close(med["Glukosa"], 120.0) and close(med["IMT"], 30.0), med
    assert b["Glukosa"].tolist() == [120.0, 200.0] and not a[kol].isna().any().any()
` + LINT,
  },
  ...TAMBAH_PANDAS,
]);
