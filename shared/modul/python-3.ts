/** Modul Belajar Python — Level 3 (Menengah): Exploratory Data Analysis menyeluruh. */
import { modul } from './tipe.ts';
import { TAMBAH_EDA } from './latihan-3.ts';

const R = String.raw;
const LINT = R`
@test("Kode bersih dari catatan PEP 8 (lint)")
def _():
    catatan = lint()
    assert not catatan, "; ".join(f"baris {c['line']} {c['code']}: {c['msg']}" for c in catatan[:3])
`;

/** Data sintetis bergaya dataset diabetes (Pima) yang dipakai beberapa tes. */
const DATA_DIABETES = R`
import numpy as np
import pandas as pd
_rng = np.random.default_rng(7)
_n = 300
_target = _rng.integers(0, 2, _n)
df_diabetes = pd.DataFrame({
    "Hamil": _rng.poisson(3, _n),
    "Glukosa": np.round(_rng.normal(110, 20, _n) + 30 * _target),
    "TekananDarah": np.round(_rng.normal(72, 10, _n)),
    "Insulin": np.round(_rng.lognormal(4.3, 0.7, _n)),
    "IMT": np.round(_rng.normal(31, 6, _n) + 3 * _target, 1),
    "Umur": _rng.integers(21, 70, _n),
    "Target": _target,
})
df_diabetes.loc[_rng.choice(_n, 12, replace=False), "Glukosa"] = np.nan
df_diabetes["Kota"] = _rng.choice(["Sibolga", "Medan", "Tarutung"], _n)
`;

export const PY_EDA = modul({ id: 'py-eda', bahasa: 'python', level: 3, track: 'data', judul: 'EDA dari data mentah', ringkas: 'Profil data, outlier capping, correlation & redundansi feature, transformasi skala, dan agregasi spasial, seperti alur kerja proyek nyata.' }, [
  {
    id: 'mp-301-profil', minutes: 22, pkgs: ['pandas'],
    title: 'Profil dataset dalam satu tabel',
    kasus: 'Langkah pertama setiap proyek: memahami data. Buat function profil yang bisa dipakai ulang di semua notebook, bukan `describe()` yang tersebar di banyak sel.',
    brief: ['`profil_data(df)` → DataFrame ber-index nama kolom, dengan kolom: `tipe` (string dtype), `n_hilang`, `pct_hilang` (persen, 1 desimal), `n_unik`, `skew` (kemiringan untuk kolom numerik, NaN untuk non-numerik).', 'Urutkan menurut `pct_hilang` turun, lalu nama kolom naik.'],
    hints: ['[[df.isna().sum()]] dan [[df.isna().mean() * 100]]', '[[df.select_dtypes("number").skew()]] lalu [[.reindex(df.columns)]]', 'Urut dua kunci: [[.rename_axis("kolom").sort_values(["pct_hilang", "kolom"], ascending=[False, True])]]'],
    materi: [
      { t: 'p', teks: 'EDA (*Exploratory Data Analysis*) menjawab: berapa banyak data, type-nya apa, mana yang hilang, bagaimana distribusinya, dan adakah keanehan. Jawaban ini menentukan semua keputusan pembersihan & pemodelan berikutnya.' },
      { t: 'kode', judul: 'Checklist EDA awal', kode: R`df.shape
df.info()
df.describe(include="all").T
df.isna().mean().sort_values(ascending=False)
df.nunique()
df.duplicated().sum()
df.select_dtypes("number").skew().sort_values()` },
      { t: 'tabel', kolom: ['Skewness', 'Bentuk', 'Tindak lanjut'], baris: [['≈ 0', 'simetris', 'mean/std aman'], ['> 1', 'ekor kanan panjang (pendapatan, insulin)', 'log1p / Box-Cox / median'], ['< −1', 'ekor kiri panjang', 'refleksi lalu log, atau quantile transform']] },
      { t: 'info', teks: 'Visual pendamping (di notebook): `sns.histplot(df, x=kol, kde=True)`, `sns.boxplot(x=df[kol])`, dan `sns.heatmap(df.corr(), annot=True)`. Tempa fokus pada angka di balik grafik tersebut agar bisa dites otomatis.' },
    ],
    starter: R`import pandas as pd


def profil_data(df):
    return df.describe()
`,
    ref: R`import pandas as pd


def profil_data(df: pd.DataFrame) -> pd.DataFrame:
    profil = pd.DataFrame(
        {
            "tipe": df.dtypes.astype(str),
            "n_hilang": df.isna().sum(),
            "pct_hilang": (df.isna().mean() * 100).round(1),
            "n_unik": df.nunique(),
            "skew": df.select_dtypes("number").skew().reindex(df.columns),
        }
    )
    return profil.rename_axis("kolom").sort_values(
        ["pct_hilang", "kolom"], ascending=[False, True]
    )
` ,
    tests: DATA_DIABETES + R`
@test("Kolom & urutan profil")
def _():
    p = profil_data(df_diabetes)
    assert list(p.columns) == ["tipe", "n_hilang", "pct_hilang", "n_unik", "skew"], list(p.columns)
    assert p.index[0] == "Glukosa" and p.loc["Glukosa", "n_hilang"] == 12
    assert close(p.loc["Glukosa", "pct_hilang"], 4.0)
    assert p.index[1:3].tolist() == ["Hamil", "IMT"], p.index.tolist()

@test("Skew numerik saja")
def _():
    p = profil_data(df_diabetes)
    assert p.loc["Insulin", "skew"] > 1 and np.isnan(p.loc["Kota", "skew"])
` + LINT,
  },
  {
    id: 'mp-302-cap', minutes: 25, pkgs: ['pandas'],
    title: 'Outlier capping (winsorizing) per kolom',
    kasus: 'Di notebook lama, capping dilakukan dengan `mask` atas seluruh DataFrame sekaligus, sehingga kolom yang tidak dimaksud ikut terkena. Tulis ulang dengan aman: batas dihitung dari training data, lalu diterapkan ke latih & uji.',
    brief: ['`batas_iqr(df, kolom, k=1.5)` → DataFrame ber-index nama kolom dengan kolom `bawah` dan `atas`.', '`cap(df, batas)` → copy df di mana setiap kolom di `batas.index` di-*clip* ke [bawah, atas]. Kolom lain tidak berubah.', '`hitung_tercap(df, batas)` → Series jumlah nilai yang berada di luar batas, per kolom.'],
    hints: ['[[q1, q3 = df[kolom].quantile(0.25), df[kolom].quantile(0.75)]]', '[[df[k].clip(lower=b, upper=a)]] untuk tiap baris di batas.', '[[((df[kol] < batas["bawah"]) | (df[kol] > batas["atas"])).sum()]]'],
    materi: [
      { t: 'p', teks: '**Capping/winsorizing** mengganti nilai ekstrem dengan batas tertentu, bukan membuang barisnya, sehingga jumlah sampel tetap. Cocok untuk model sensitif outlier (linear regression, KNN), kurang perlu untuk model berbasis pohon.' },
      { t: 'kode', judul: 'Batas dari training data, terapkan ke semua', kode: R`batas = batas_iqr(latih, ["Insulin", "Glukosa"])
latih_bersih = cap(latih, batas)
uji_bersih = cap(uji, batas)`, catatan: 'Sama seperti imputation: statistik (kuartil) diambil dari latih saja.' },
      { t: 'kode', judul: 'Kenapa mask seluruh DataFrame berbahaya', kode: R`atas = q3 + 1.5 * iqr
df.mask(df > atas, atas, axis=1)`, catatan: 'Bila `atas` hanya berisi sebagian kolom, perbandingan `df > atas` menyelaraskan label dan kolom lain bisa berubah menjadi NaN atau ikut terkena. Bekerjalah eksplisit per kolom.' },
      { t: 'pep8', aturan: ['nama_bawaan', 'nama_fungsi'], teks: 'Nama yang menjelaskan isi lebih baik daripada singkatan samar. `batas_atas` lebih jelas daripada `max_val`, terutama bila `max` juga nama function bawaan.', buruk: 'max_val = Q3 + (1.5 * IQR)', baik: 'batas_atas = q3 + 1.5 * iqr' },
    ],
    starter: R`import pandas as pd


def batas_iqr(df, kolom, k=1.5):
    pass


def cap(df, batas):
    pass


def hitung_tercap(df, batas):
    pass
`,
    ref: R`import pandas as pd


def batas_iqr(df: pd.DataFrame, kolom: list[str], k: float = 1.5) -> pd.DataFrame:
    q1 = df[kolom].quantile(0.25)
    q3 = df[kolom].quantile(0.75)
    iqr = q3 - q1
    return pd.DataFrame({"bawah": q1 - k * iqr, "atas": q3 + k * iqr})


def cap(df: pd.DataFrame, batas: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    for kolom, baris in batas.iterrows():
        df[kolom] = df[kolom].clip(lower=baris["bawah"], upper=baris["atas"])
    return df


def hitung_tercap(df: pd.DataFrame, batas: pd.DataFrame) -> pd.Series:
    kolom = list(batas.index)
    di_luar = (df[kolom] < batas["bawah"]) | (df[kolom] > batas["atas"])
    return di_luar.sum()
`,
    tests: DATA_DIABETES + R`
kol = ["Insulin", "TekananDarah"]
latih, uji = df_diabetes.iloc[:240], df_diabetes.iloc[240:]

@test("Batas IQR per kolom")
def _():
    b = batas_iqr(latih, kol)
    q1, q3 = latih["Insulin"].quantile([0.25, 0.75])
    assert list(b.columns) == ["bawah", "atas"] and b.index.tolist() == kol
    assert close(b.loc["Insulin", "atas"], q3 + 1.5 * (q3 - q1))

@test("Capping hanya kolom terpilih, df asli utuh")
def _():
    b = batas_iqr(latih, kol)
    hasil = cap(uji, b)
    assert hasil["Insulin"].max() <= b.loc["Insulin", "atas"] + 1e-9
    assert hasil["Glukosa"].equals(uji["Glukosa"]), "kolom lain jangan berubah"
    assert uji["Insulin"].max() > b.loc["Insulin", "atas"], "df asli jangan diubah"

@test("Hitung nilai di luar batas")
def _():
    b = batas_iqr(latih, kol)
    n = hitung_tercap(latih, b)
    assert n["Insulin"] > 0 and int(n.sum()) == int(((latih[kol] < b["bawah"]) | (latih[kol] > b["atas"])).sum().sum())
` + LINT,
  },
  {
    id: 'mp-303-korelasi', minutes: 25, pkgs: ['pandas'],
    title: 'Correlation, target & feature redundan',
    kasus: 'Sebelum memilih feature, kamu ingin tahu feature mana yang paling terkait dengan target dan pasangan feature mana yang terlalu mirip (multikolinearitas).',
    brief: ['`korelasi_target(df, target, metode="spearman")` → Series correlation setiap feature numerik (selain target) dengan target, diurutkan menurut **nilai absolut** turun.', '`pasangan_redundan(df, ambang=0.8, metode="spearman")` → list tuple `(a, b, r)` untuk pasangan feature numerik dengan |r| ≥ ambang, `a < b` secara alfabet, r dibulatkan 3 desimal, diurutkan |r| turun.'],
    hints: ['[[df.select_dtypes("number").corr(method=metode)]]', 'Urut berdasarkan absolut: [[s.reindex(s.abs().sort_values(ascending=False).index)]]', 'Telusuri segitiga atas matrix dengan [[itertools.combinations(sorted(kolom), 2)]]'],
    materi: [
      { t: 'p', teks: '**Pearson** mengukur hubungan linear dan sensitif outlier. **Spearman** memakai peringkat, sehingga menangkap hubungan monoton apa pun dan lebih tahan outlier. Untuk data survei yang miring, Spearman sering lebih jujur.' },
      { t: 'kode', judul: 'Matrix correlation', kode: R`corr = df.select_dtypes("number").corr(method="spearman")
corr["Target"].drop("Target").sort_values(key=abs, ascending=False)`, catatan: '`sort_values(key=abs)` tersedia di pandas modern; cara yang kompatibel dengan versi lama: urutkan index dari `s.abs()`.' },
      { t: 'poin', item: ['Correlation ≠ kausalitas, dan correlation rendah ≠ tidak berguna (hubungan non-monoton bisa terlewat).', 'Untuk feature kategorik vs target kategorik gunakan chi-square / Cramér\'s V; untuk numerik vs target biner bisa point-biserial atau mutual information.', 'Feature sangat berkorelasi (|r| > 0,8) membuat koefisien model linear tidak stabil. Pertimbangkan membuang salah satu, PCA, atau regularisasi.'] },
    ],
    starter: R`import pandas as pd


def korelasi_target(df, target, metode="spearman"):
    return df.corr()[target]


def pasangan_redundan(df, ambang=0.8, metode="spearman"):
    return []
`,
    ref: R`from itertools import combinations

import pandas as pd


def korelasi_target(
    df: pd.DataFrame, target: str, metode: str = "spearman"
) -> pd.Series:
    r = df.select_dtypes("number").corr(method=metode)[target].drop(target)
    return r.reindex(r.abs().sort_values(ascending=False).index)


def pasangan_redundan(
    df: pd.DataFrame, ambang: float = 0.8, metode: str = "spearman"
) -> list[tuple[str, str, float]]:
    corr = df.select_dtypes("number").corr(method=metode)
    hasil = [
        (a, b, round(float(corr.loc[a, b]), 3))
        for a, b in combinations(sorted(corr.columns), 2)
        if abs(corr.loc[a, b]) >= ambang
    ]
    return sorted(hasil, key=lambda t: abs(t[2]), reverse=True)
`,
    tests: DATA_DIABETES + R`
df = df_diabetes.copy()
df["Glukosa_mmol"] = df["Glukosa"] / 18.0
df["IMT_kasar"] = df["IMT"].round()

@test("Korelasi dengan target, urut absolut")
def _():
    r = korelasi_target(df_diabetes, "Target")
    assert "Target" not in r.index and "Kota" not in r.index
    assert r.index[0] == "Glukosa", r.index.tolist()
    assert list(r.abs()) == sorted(r.abs(), reverse=True)

@test("Metode bisa diganti")
def _():
    a = korelasi_target(df_diabetes, "Target", "pearson")
    assert close(a["IMT"], df_diabetes[["IMT", "Target"]].corr().iloc[0, 1])

@test("Pasangan redundan terdeteksi")
def _():
    p = pasangan_redundan(df, 0.95)
    assert ("Glukosa", "Glukosa_mmol", 1.0) in p, p
    assert any(a == "IMT" and b == "IMT_kasar" for a, b, _ in p), p
    assert all(a < b for a, b, _ in p)
` + LINT,
  },
  {
    id: 'mp-304-transformasi', minutes: 22, pkgs: ['pandas'],
    title: 'Transformasi & encoding feature',
    kasus: 'Insulin sangat miring dan kolom Kota berupa teks. Siapkan feature agar siap dimakan model, tanpa membocorkan informasi test data.',
    brief: ['`log_miring(df, ambang=1.0)` → copy df: kolom numerik dengan skew > ambang ditransformasi `np.log1p` dan diberi akhiran `_log` (kolom asli diganti).', '`one_hot(latih, uji, kolom)` → `(latih_baru, uji_baru)` dengan dummy kolom kategorik (`drop_first=False`, dtype int). Kolom uji harus **identik** dengan latih: kategori baru di uji diabaikan, kategori yang tak muncul di uji diisi 0.'],
    hints: ['[[skew = df.select_dtypes("number").skew()]] lalu kolom [[skew[skew > ambang].index]]', '[[df[f"{k}_log"] = np.log1p(df.pop(k))]]', '[[pd.get_dummies(..., dtype=int)]] lalu [[uji.reindex(columns=latih.columns, fill_value=0)]]'],
    materi: [
      { t: 'p', teks: 'Transformasi log memampatkan ekor panjang sehingga distribusi mendekati simetris. `log1p(x) = log(1 + x)` aman untuk nilai 0. Untuk nilai negatif gunakan Yeo-Johnson (`PowerTransformer`).' },
      { t: 'kode', judul: 'Encoding kategorik', kode: R`pd.get_dummies(df, columns=["Kota"], dtype=int)
df["Kota"].astype("category").cat.codes`, catatan: 'One-hot untuk kategori tak berurutan (kota); ordinal/label encoding hanya bila ada urutan (pendidikan SD < SMP < SMA).' },
      { t: 'info', teks: '`get_dummies` terpisah untuk latih dan uji bisa menghasilkan kolom berbeda bila ada kategori yang hanya muncul di salah satunya. Di produksi gunakan `OneHotEncoder(handle_unknown="ignore")` di dalam `Pipeline`, yang akan kamu pakai di level Mahir.' },
    ],
    starter: R`import numpy as np
import pandas as pd


def log_miring(df, ambang=1.0):
    return np.log(df)


def one_hot(latih, uji, kolom):
    return pd.get_dummies(latih), pd.get_dummies(uji)
`,
    ref: R`import numpy as np
import pandas as pd


def log_miring(df: pd.DataFrame, ambang: float = 1.0) -> pd.DataFrame:
    df = df.copy()
    skew = df.select_dtypes("number").skew()
    for kolom in skew[skew > ambang].index:
        df[f"{kolom}_log"] = np.log1p(df.pop(kolom))
    return df


def one_hot(
    latih: pd.DataFrame, uji: pd.DataFrame, kolom: list[str]
) -> tuple[pd.DataFrame, pd.DataFrame]:
    latih_baru = pd.get_dummies(latih, columns=kolom, dtype=int)
    uji_baru = pd.get_dummies(uji, columns=kolom, dtype=int)
    uji_baru = uji_baru.reindex(columns=latih_baru.columns, fill_value=0)
    return latih_baru, uji_baru
`,
    tests: DATA_DIABETES + R`
@test("Log hanya kolom miring")
def _():
    hasil = log_miring(df_diabetes.drop(columns="Kota"))
    assert "Insulin_log" in hasil and "Insulin" not in hasil
    assert "Glukosa" in hasil and "Glukosa_log" not in hasil
    assert close(hasil["Insulin_log"].iloc[0], np.log1p(df_diabetes["Insulin"].iloc[0]))

@test("One-hot konsisten antara latih & uji")
def _():
    latih = pd.DataFrame({"Kota": ["Sibolga", "Medan", "Tarutung"], "x": [1, 2, 3]})
    uji = pd.DataFrame({"Kota": ["Medan", "Nias"], "x": [4, 5]})
    a, b = one_hot(latih, uji, ["Kota"])
    assert list(a.columns) == list(b.columns)
    assert b.loc[0, "Kota_Medan"] == 1 and b.loc[1, ["Kota_Medan", "Kota_Sibolga", "Kota_Tarutung"]].sum() == 0
    assert "Kota_Nias" not in b
` + LINT,
  },
  {
    id: 'mp-305-spasial', minutes: 25, pkgs: ['pandas'],
    title: 'Agregasi feature per wilayah (poverty mapping)',
    kasus: 'Pada pemetaan kemiskinan dari citra satelit, setiap citra menghasilkan vektor feature CNN. Label kemiskinan tersedia per wilayah (geocode), jadi feature citra harus dirata-ratakan per wilayah lalu digabung dengan labelnya.',
    brief: ['`fitur_per_wilayah(citra, fitur, label, kunci="geocode")`:', '`citra` = (filename, geocode), `fitur` = (filename, f0, f1, ...), `label` = (geocode, POV, data_split, ...).', 'Gabungkan citra–feature lewat `filename` (inner), rata-ratakan feature per `geocode`, lalu gabungkan dengan `label` (inner). Hasil: satu baris per geocode, kolom `geocode` + kolom label + kolom feature, urut geocode.', 'Citra yang tidak punya feature (atau sebaliknya) diabaikan.'],
    hints: ['[[citra.merge(fitur, on="filename")]]', '[[.drop(columns="filename").groupby(kunci, as_index=False).mean()]]', '[[label.merge(rata, on=kunci).sort_values(kunci).reset_index(drop=True)]]'],
    materi: [
      { t: 'p', teks: 'Pattern ini umum di **Earth Observation**: unit analisis (piksel/citra) lebih kecil dari unit label (desa/kecamatan). Feature diagregasi ke unit label (rata-rata, median, persentil) sebelum model dilatih, misalnya Ridge regression di atas feature ResNet.' },
      { t: 'kode', judul: 'Cek kecocokan dua sumber sebelum merge', kode: R`ada_fitur = citra["filename"].isin(fitur["filename"])
print("citra tanpa fitur:", (~ada_fitur).sum())
print("fitur tanpa citra:", (~fitur["filename"].isin(citra["filename"])).sum())` },
      { t: 'kode', judul: 'Banyak statistik sekaligus', kode: R`agg = gabung.groupby("geocode")[kolom_fitur].agg(["mean", "std"])
agg.columns = [f"{a}_{b}" for a, b in agg.columns]`, catatan: 'Ratakan MultiIndex kolom hasil `agg` dengan list comprehension.' },
      { t: 'pep8', aturan: ['hasil_dibuang'], teks: 'Jangan menulis statement tanpa efek seperti `avg_features.drop(columns=["filename"])` tanpa menyimpan hasilnya. pandas mengembalikan object baru, jadi baris itu tidak melakukan apa-apa. Simpan hasilnya atau rangkai (chain).', buruk: R`df.drop(columns=["filename"])
df = df.groupby("geocode").mean()`, baik: 'df = df.drop(columns="filename").groupby("geocode").mean()' },
    ],
    starter: R`import pandas as pd


def fitur_per_wilayah(citra, fitur, label, kunci="geocode"):
    gabung = citra.merge(fitur, on="filename")
    gabung.drop(columns=["filename"])
    return gabung.groupby(kunci).mean()
`,
    ref: R`import pandas as pd


def fitur_per_wilayah(
    citra: pd.DataFrame,
    fitur: pd.DataFrame,
    label: pd.DataFrame,
    kunci: str = "geocode",
) -> pd.DataFrame:
    rata = (
        citra.merge(fitur, on="filename")
        .drop(columns="filename")
        .groupby(kunci, as_index=False)
        .mean()
    )
    return label.merge(rata, on=kunci).sort_values(kunci).reset_index(drop=True)
`,
    tests: R`
import numpy as np
import pandas as pd
rng = np.random.default_rng(3)
citra = pd.DataFrame({"filename": [f"img_{i}.jpg" for i in range(12)], "geocode": [101] * 4 + [102] * 5 + [103] * 3})
fitur = pd.DataFrame(rng.random((11, 3)), columns=["f0", "f1", "f2"])
fitur.insert(0, "filename", [f"img_{i}.jpg" for i in range(11)])
label = pd.DataFrame({"geocode": [103, 101, 102, 104], "POV": [28.8, 26.4, 14.4, 19.0], "data_split": [0.9, 0.9, 0.1, 0.9]})

@test("Satu baris per geocode yang punya fitur & label")
def _():
    h = fitur_per_wilayah(citra, fitur, label)
    assert h["geocode"].tolist() == [101, 102, 103], h["geocode"].tolist()
    assert list(h.columns) == ["geocode", "POV", "data_split", "f0", "f1", "f2"], list(h.columns)

@test("Rata-rata fitur benar (citra tanpa fitur diabaikan)")
def _():
    h = fitur_per_wilayah(citra, fitur, label)
    assert close(h.loc[2, "f1"], fitur.loc[9:10, "f1"].mean())
    assert close(h.loc[0, "f0"], fitur.loc[0:3, "f0"].mean())
` + LINT,
  },
  ...TAMBAH_EDA,
]);
