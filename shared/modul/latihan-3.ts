/** Latihan tambahan Level 3 (Menengah): EDA. */
import { LINT, PD, R } from './bantu.ts';
import type { Pelajaran } from './tipe.ts';

export const TAMBAH_EDA: Pelajaran[] = [
  {
    id: 'mp-306-kualitas', minutes: 22, pkgs: PD,
    title: 'Laporan kualitas data sebelum analisis',
    kasus: 'Sebelum data survei diolah, pengawas meminta laporan kualitas: baris ganda, kunci ganda, kolom yang tidak informatif, dan kolom yang hampir kosong.',
    brief: ['`laporan_kualitas(df, kunci, ambang_kosong=0.5)` → dict:', '`n_baris`, `n_duplikat` (baris identik selain kemunculan pertama), `n_kunci_ganda` (baris yang nilai `kunci`-nya muncul lebih dari sekali, semua kemunculan dihitung),', '`kolom_konstan` (list kolom dengan ≤ 1 nilai unik, NaN diabaikan), `kolom_hampir_kosong` (list kolom dengan proporsi NaN > ambang). List diurutkan alfabet.', '`hapus_duplikat(df, kunci)` → simpan baris **terakhir** untuk setiap kunci (data terbaru), index di-reset.'],
    hints: ['[[df.duplicated().sum()]] dan [[df[kunci].duplicated(keep=False).sum()]]', '[[df.nunique() <= 1]] (nunique mengabaikan NaN)', '[[df.drop_duplicates(subset=kunci, keep="last")]]'],
    materi: [
      { t: 'p', teks: 'Masalah kualitas data yang paling sering ditemukan di data lapangan: entri ganda (petugas mengirim dua kali), ID ganda dengan isian berbeda, kolom yang semuanya sama (tidak informatif untuk model), dan kolom yang hampir selalu kosong.' },
      { t: 'tabel', kolom: ['Argument keep', 'Yang ditandai sebagai duplikat'], baris: [['`"first"` (bawaan)', 'semua kecuali kemunculan pertama'], ['`"last"`', 'semua kecuali kemunculan terakhir'], ['`False`', 'semua kemunculan']] },
      { t: 'kode', judul: 'Investigasi kunci ganda', kode: R`ganda = df[df["id_ruta"].duplicated(keep=False)]
ganda.sort_values("id_ruta").head(10)`, catatan: 'Selalu lihat contoh baris yang bermasalah sebelum memutuskan cara menghapusnya.' },
      { t: 'pep8', aturan: ['return_konsisten', 'docstring'], teks: 'Function yang mengembalikan dict laporan sebaiknya selalu mengembalikan bentuk yang sama (kunci lengkap), termasuk untuk DataFrame kosong, dan dijelaskan di docstring.', buruk: R`def laporan(df):
    if df.empty:
        return
    return {"n_baris": len(df)}`, baik: R`def laporan(df):
    """Ringkasan kualitas: jumlah baris dst."""
    return {"n_baris": len(df)}` },
    ],
    starter: R`import pandas as pd


def laporan_kualitas(df, kunci, ambang_kosong=0.5):
    return {"n_baris": len(df)}


def hapus_duplikat(df, kunci):
    return df.drop_duplicates()
`,
    ref: R`import pandas as pd


def laporan_kualitas(
    df: pd.DataFrame, kunci: str, ambang_kosong: float = 0.5
) -> dict:
    """Ringkasan kualitas data: duplikat, kunci ganda, kolom konstan & hampir kosong."""
    nunik = df.nunique()
    kosong = df.isna().mean()
    return {
        "n_baris": len(df),
        "n_duplikat": int(df.duplicated().sum()),
        "n_kunci_ganda": int(df[kunci].duplicated(keep=False).sum()),
        "kolom_konstan": sorted(nunik[nunik <= 1].index),
        "kolom_hampir_kosong": sorted(kosong[kosong > ambang_kosong].index),
    }


def hapus_duplikat(df: pd.DataFrame, kunci: str) -> pd.DataFrame:
    return df.drop_duplicates(subset=kunci, keep="last").reset_index(drop=True)
`,
    tests: R`
import numpy as np
import pandas as pd
df = pd.DataFrame({
    "id": [1, 2, 2, 3, 4, 4, 1],
    "umur": [30, 41, 41, 25, 50, 51, 30],
    "provinsi": ["Sumut"] * 7,
    "telp": [np.nan, np.nan, np.nan, "0812", np.nan, np.nan, np.nan],
    "catatan": [np.nan] * 7,
})

@test("Laporan kualitas lengkap")
def _():
    r = laporan_kualitas(df, "id")
    assert r["n_baris"] == 7 and r["n_duplikat"] == 2 and r["n_kunci_ganda"] == 6, r
    assert r["kolom_konstan"] == ["catatan", "provinsi", "telp"], r["kolom_konstan"]
    assert r["kolom_hampir_kosong"] == ["catatan", "telp"]

@test("Ambang bisa diubah")
def _():
    assert laporan_kualitas(df, "id", 0.9)["kolom_hampir_kosong"] == ["catatan"]

@test("Simpan baris terakhir per kunci")
def _():
    h = hapus_duplikat(df, "id")
    assert h["id"].tolist() == [2, 3, 4, 1] and h.loc[2, "umur"] == 51
` + LINT,
  },
  {
    id: 'mp-307-binning', minutes: 20, pkgs: PD,
    title: 'Binning: pd.cut, pd.qcut & profil segmen',
    kasus: 'Untuk publikasi, umur dikelompokkan ke kelompok baku, dan pengeluaran dibagi menjadi kuintil. Lalu kamu membuat profil tiap kuintil: rata-rata umur dan proporsi rumah tangga berlistrik.',
    brief: ['`kelompok_umur(s)` → kategori `pd.cut` dengan batas `[0, 15, 25, 45, 65, inf)` (kiri tertutup) dan label `["0-14", "15-24", "25-44", "45-64", "65+"]`.', '`kuintil(s)` → kategori `pd.qcut` 5 kelompok berlabel `"Q1"`…`"Q5"`.', '`profil_kuintil(df)` → DataFrame per kuintil dari kolom `pengeluaran`, berisi `n`, `rata_umur` (1 desimal), `pct_listrik` (persen kolom boolean `listrik`, 1 desimal).'],
    hints: ['[[pd.cut(s, bins=[0, 15, 25, 45, 65, np.inf], right=False, labels=[...])]]', '[[pd.qcut(s, 5, labels=[f"Q{i}" for i in range(1, 6)])]]', 'groupby kategori: beri [[observed=True]].'],
    materi: [
      { t: 'p', teks: '`pd.cut` membagi berdasarkan **batas nilai** yang kamu tentukan (kelompok umur baku, kelas NDVI). `pd.qcut` membagi berdasarkan **quantile**, sehingga setiap kelompok berisi jumlah data yang kira-kira sama (kuintil pengeluaran, desil kesejahteraan).' },
      { t: 'kode', judul: 'right=False → interval [a, b)', kode: R`pd.cut([14, 15, 64, 65], bins=[0, 15, 65, np.inf], right=False)` , catatan: 'Pada data umur, batas kiri tertutup lebih alami: umur 15 masuk kelompok 15–24, bukan 0–14.' },
      { t: 'info', teks: 'Hasil `cut`/`qcut` ber-type `category`. Saat `groupby` atas kolom kategori, pandas bisa menampilkan kategori yang kosong; berikan `observed=True` agar perilakunya eksplisit dan tanpa warning.' },
    ],
    starter: R`import pandas as pd


def kelompok_umur(s):
    return pd.cut(s, 5)


def kuintil(s):
    return pd.cut(s, 5)


def profil_kuintil(df):
    return df.describe()
`,
    ref: R`import numpy as np
import pandas as pd

BATAS_UMUR = [0, 15, 25, 45, 65, np.inf]
LABEL_UMUR = ["0-14", "15-24", "25-44", "45-64", "65+"]


def kelompok_umur(s: pd.Series) -> pd.Series:
    return pd.cut(s, bins=BATAS_UMUR, right=False, labels=LABEL_UMUR)


def kuintil(s: pd.Series) -> pd.Series:
    return pd.qcut(s, 5, labels=[f"Q{i}" for i in range(1, 6)])


def profil_kuintil(df: pd.DataFrame) -> pd.DataFrame:
    return (
        df.assign(kuintil=kuintil(df["pengeluaran"]))
        .groupby("kuintil", observed=True)
        .agg(
            n=("umur", "size"),
            rata_umur=("umur", "mean"),
            pct_listrik=("listrik", "mean"),
        )
        .assign(
            rata_umur=lambda d: d["rata_umur"].round(1),
            pct_listrik=lambda d: (d["pct_listrik"] * 100).round(1),
        )
    )
`,
    tests: R`
import numpy as np
import pandas as pd

@test("Kelompok umur baku")
def _():
    k = kelompok_umur(pd.Series([0, 14, 15, 44, 45, 64, 65, 90]))
    assert k.astype(str).tolist() == ["0-14", "0-14", "15-24", "25-44", "45-64", "45-64", "65+", "65+"]

@test("Kuintil seimbang")
def _():
    q = kuintil(pd.Series(np.arange(100)))
    assert q.value_counts().tolist() == [20] * 5 and q.iloc[99] == "Q5"

@test("Profil per kuintil")
def _():
    rng = np.random.default_rng(1)
    df = pd.DataFrame({"pengeluaran": np.arange(50) * 1000.0, "umur": rng.integers(20, 60, 50)})
    df["listrik"] = df["pengeluaran"] >= 20000
    p = profil_kuintil(df)
    assert p.index.astype(str).tolist() == ["Q1", "Q2", "Q3", "Q4", "Q5"]
    assert p["n"].tolist() == [10] * 5 and p["pct_listrik"].tolist() == [0.0, 0.0, 100.0, 100.0, 100.0]
    assert close(p.loc["Q1", "rata_umur"], round(df["umur"][:10].mean(), 1))
` + LINT,
  },
  {
    id: 'mp-308-uji', minutes: 25, pkgs: ['pandas', 'scipy'],
    title: 'Uji statistik dalam EDA: Mann-Whitney & chi-kuadrat',
    kasus: 'Correlation saja belum cukup. Untuk setiap feature numerik, uji apakah distribusinya berbeda antara pasien diabetes dan bukan; untuk feature kategorik, uji asosiasinya dengan target.',
    brief: ['`uji_numerik(df, fitur, target)` → DataFrame ber-index nama feature dengan kolom `p` (p-value Mann-Whitney U dua sisi antara kelompok target 0 dan 1, NaN dibuang) dan `signifikan` (p < 0,05), diurutkan `p` naik.', '`cramers_v(x, y)` → Cramér\'s V antara dua Series kategorik dari statistik chi-kuadrat (tanpa koreksi Yates).'],
    hints: ['[[from scipy.stats import chi2_contingency, mannwhitneyu]]', '[[mannwhitneyu(a, b, alternative="two-sided").pvalue]]', 'V = √(χ² / (n · (min(r, k) − 1))) dengan [[chi2_contingency(tabel, correction=False)]]'],
    materi: [
      { t: 'p', teks: 'Uji statistik memberi ukuran apakah perbedaan yang terlihat di grafik kemungkinan nyata atau kebetulan. Untuk data survei yang miring, uji **non-parametrik** seperti Mann-Whitney U lebih aman daripada uji-t karena tidak mengasumsikan normalitas.' },
      { t: 'tabel', kolom: ['Feature vs target', 'Uji', 'Ukuran efek'], baris: [['numerik vs biner', 'Mann-Whitney U / uji-t', 'rank-biserial, Cohen\'s d'], ['numerik vs >2 kelompok', 'Kruskal-Wallis / ANOVA', 'eta²'], ['kategorik vs kategorik', 'chi-kuadrat', 'Cramér\'s V (0–1)'], ['numerik vs numerik', 'Spearman / Pearson', 'koefisien correlation']] },
      { t: 'info', teks: 'p-value kecil tidak berarti efeknya besar: dengan jutaan baris, perbedaan sepele pun signifikan. Laporkan selalu ukuran efek. Bila menguji banyak feature sekaligus, pertimbangkan koreksi perbandingan berganda (Bonferroni / Benjamini-Hochberg).' },
    ],
    starter: R`import pandas as pd


def uji_numerik(df, fitur, target):
    return df[fitur].corrwith(df[target])


def cramers_v(x, y):
    return 0.0
`,
    ref: R`import numpy as np
import pandas as pd
from scipy.stats import chi2_contingency, mannwhitneyu


def uji_numerik(df: pd.DataFrame, fitur: list[str], target: str) -> pd.DataFrame:
    hasil = {}
    for kolom in fitur:
        a = df.loc[df[target] == 0, kolom].dropna()
        b = df.loc[df[target] == 1, kolom].dropna()
        hasil[kolom] = mannwhitneyu(a, b, alternative="two-sided").pvalue
    p = pd.Series(hasil, name="p").sort_values()
    return p.to_frame().assign(signifikan=p < 0.05)


def cramers_v(x: pd.Series, y: pd.Series) -> float:
    tabel = pd.crosstab(x, y)
    chi2 = chi2_contingency(tabel, correction=False)[0]
    n = tabel.to_numpy().sum()
    return float(np.sqrt(chi2 / (n * (min(tabel.shape) - 1))))
`,
    tests: R`
import numpy as np
import pandas as pd
from scipy.stats import mannwhitneyu
rng = np.random.default_rng(8)
n = 300
t = rng.integers(0, 2, n)
df = pd.DataFrame({
    "Glukosa": rng.normal(110, 15, n) + 30 * t,
    "TekananDarah": rng.normal(72, 10, n),
    "IMT": rng.normal(30, 5, n) + 2 * t,
    "Target": t,
})
df.loc[:9, "IMT"] = np.nan

@test("Uji Mann-Whitney per fitur, urut p")
def _():
    h = uji_numerik(df, ["TekananDarah", "IMT", "Glukosa"], "Target")
    assert h.index[0] == "Glukosa" and list(h.columns) == ["p", "signifikan"]
    assert h.loc["Glukosa", "signifikan"] and not h.loc["TekananDarah", "signifikan"]
    a, b = df.loc[df.Target == 0, "IMT"].dropna(), df.loc[df.Target == 1, "IMT"].dropna()
    assert close(h.loc["IMT", "p"], mannwhitneyu(a, b, alternative="two-sided").pvalue)

@test("Cramér's V")
def _():
    x = pd.Series(["a"] * 50 + ["b"] * 50)
    assert close(cramers_v(x, x), 1.0)
    y = pd.Series((["p", "q"] * 25) + (["p", "q"] * 25))
    assert cramers_v(x, y) < 0.01
    z = pd.Series(["p"] * 40 + ["q"] * 10 + ["p"] * 10 + ["q"] * 40)
    assert close(cramers_v(x, z), 0.6)
` + LINT,
  },
];
