/** Latihan tambahan Level 2 (Dasar): NumPy & pandas. */
import { LINT, NP, PD, R, TANPA_LOOP } from './bantu.ts';
import type { Pelajaran } from './tipe.ts';

export const TAMBAH_NUMPY: Pelajaran[] = [
  {
    id: 'mp-210-sumbu', minutes: 18, pkgs: NP,
    title: 'Agregasi per sumbu & pembagian aman',
    kasus: 'Matriks produksi ikan: baris = desa, kolom = bulan. Kepala seksi minta rata-rata per bulan, desa terbaik, porsi tiap bulan dalam total desa, dan perubahan bulanan.',
    brief: ['`rata_bulan(M)` → rata-rata tiap kolom.', '`desa_terbaik(M)` → indeks baris dengan total terbesar (int).', '`proporsi_baris(M)` → tiap baris dibagi totalnya; baris yang totalnya 0 menjadi nol semua (tanpa peringatan pembagian nol).', '`perubahan(M)` → selisih bulan ke bulan per desa (bentuk `(n, m - 1)`).', 'Semua tanpa loop Python.'],
    hints: ['[[M.mean(axis=0)]] = per kolom, [[axis=1]] = per baris.', '[[np.divide(M, total, out=np.zeros_like(M, dtype=float), where=total != 0)]] dengan [[total = M.sum(axis=1, keepdims=True)]]', '[[np.diff(M, axis=1)]]'],
    materi: [
      { t: 'p', teks: '`axis` menunjuk dimensi yang **dilipat**. Pada matriks `(desa, bulan)`, `axis=0` melipat baris sehingga hasilnya per bulan; `axis=1` melipat kolom sehingga hasilnya per desa.' },
      { t: 'kode', judul: 'keepdims menjaga bentuk untuk broadcasting', kode: R`M = np.array([[2.0, 3, 5], [0, 0, 0]])
total = M.sum(axis=1, keepdims=True)
print(total.shape)
porsi = np.divide(M, total, out=np.zeros_like(M), where=total != 0)`, catatan: 'Tanpa `keepdims`, `total` berbentuk `(2,)` dan pembagian `M / total` akan salah arah atau error.' },
      { t: 'tabel', kolom: ['Fungsi', 'Arti'], baris: [['`argmax` / `argmin`', 'posisi nilai terbesar / terkecil'], ['`cumsum`', 'jumlah kumulatif'], ['`diff`', 'selisih berurutan'], ['`np.nanmean`, `np.nansum`', 'abaikan NaN'], ['`np.errstate(divide="ignore")`', 'bungkam peringatan sementara (pakai seperlunya)']] },
      { t: 'pep8', aturan: ['spasi_kurung', 'operator'], teks: 'Rumus panjang lebih mudah dibaca bila dipecah di dalam kurung dengan operator di awal baris lanjutan (gaya Knuth).', buruk: R`skor = (bobot_a * fitur_a +
        bobot_b * fitur_b)`, baik: R`skor = (
    bobot_a * fitur_a
    + bobot_b * fitur_b
)` },
    ],
    starter: R`import numpy as np


def rata_bulan(M):
    return M.mean()


def desa_terbaik(M):
    return 0


def proporsi_baris(M):
    return M / M.sum()


def perubahan(M):
    return M
`,
    ref: R`import numpy as np


def rata_bulan(M) -> np.ndarray:
    return np.asarray(M, dtype=float).mean(axis=0)


def desa_terbaik(M) -> int:
    return int(np.asarray(M).sum(axis=1).argmax())


def proporsi_baris(M) -> np.ndarray:
    M = np.asarray(M, dtype=float)
    total = M.sum(axis=1, keepdims=True)
    return np.divide(M, total, out=np.zeros_like(M), where=total != 0)


def perubahan(M) -> np.ndarray:
    return np.diff(np.asarray(M, dtype=float), axis=1)
`,
    tests: R`
import warnings
import numpy as np
M = np.array([[10, 20, 30, 40], [0, 0, 0, 0], [50, 40, 30, 80]], dtype=float)

@test("Rata per bulan & desa terbaik")
def _():
    assert close(rata_bulan(M), np.array([20, 20, 20, 40]))
    assert desa_terbaik(M) == 2 and isinstance(desa_terbaik(M), int)

@test("Proporsi baris aman untuk total nol")
def _():
    with warnings.catch_warnings():
        warnings.simplefilter("error")
        P = proporsi_baris(M)
    assert close(P.sum(axis=1), np.array([1.0, 0.0, 1.0])) and close(P[0, 0], 0.1)

@test("Perubahan bulanan")
def _():
    D = perubahan(M)
    assert D.shape == (3, 3) and D[2].tolist() == [-10.0, -10.0, 50.0]
` + TANPA_LOOP('proporsi_baris') + TANPA_LOOP('desa_terbaik') + LINT,
  },
  {
    id: 'mp-211-ndvi', minutes: 22, pkgs: NP,
    title: 'Citra satelit sebagai array: NDVI & klasifikasi',
    kasus: 'Band merah dan inframerah dekat (NIR) dari Sentinel-2 sudah dibaca menjadi array 2D. Hitung NDVI, klasifikasikan tutupan lahan, dan laporkan persentase tiap kelas, persis langkah awal analisis vegetasi.',
    brief: ['`ndvi(nir, red)` → `(nir - red) / (nir + red)` bertipe float; piksel dengan penyebut 0 menjadi `NaN`.', '`kelas_ndvi(v)` → array int: `-1` untuk NaN, `0` air (< 0), `1` lahan terbuka (< 0,2), `2` vegetasi jarang (< 0,5), `3` vegetasi rapat (≥ 0,5).', '`persen_kelas(k)` → array panjang 4 berisi persentase kelas 0–3, piksel `-1` tidak dihitung.', 'Tanpa loop Python.'],
    hints: ['[[np.divide(a, b, out=np.full(a.shape, np.nan), where=b != 0)]]', '[[np.select([np.isnan(v), v < 0, v < 0.2, v < 0.5], [-1, 0, 1, 2], default=3)]]', '[[np.bincount(k[k >= 0], minlength=4)]]'],
    materi: [
      { t: 'p', teks: 'Citra satelit = array berdimensi `(baris, kolom)` per band, atau `(band, baris, kolom)` untuk satu tumpukan. Indeks spektral seperti **NDVI** dihitung per piksel dengan aritmetika array biasa, sehingga satu baris NumPy bisa memproses jutaan piksel.' },
      { t: 'kode', judul: 'Dari rasterio ke NumPy (di notebook)', kode: R`import rasterio

with rasterio.open("S2_B04.tif") as src:
    red = src.read(1).astype("float32")
with rasterio.open("S2_B08.tif") as src:
    nir = src.read(1).astype("float32")
indeks = ndvi(nir, red)`, catatan: 'Ubah ke float sebelum membagi: band Sentinel-2 bertipe `uint16`, dan `nir - red` pada unsigned integer akan *overflow* menjadi angka raksasa.' },
      { t: 'tabel', kolom: ['NDVI', 'Interpretasi umum'], baris: [['< 0', 'air, awan'], ['0 – 0,2', 'lahan terbuka, bangunan, pasir'], ['0,2 – 0,5', 'semak, vegetasi jarang, sawah muda'], ['> 0,5', 'vegetasi rapat, hutan']] },
      { t: 'info', teks: '`np.select` mengevaluasi kondisi berurutan dan mengambil yang pertama benar, mirip `if / elif`. Taruh kondisi NaN paling depan karena semua perbandingan dengan NaN bernilai False.' },
    ],
    starter: R`import numpy as np


def ndvi(nir, red):
    return (nir - red) / (nir + red)


def kelas_ndvi(v):
    pass


def persen_kelas(k):
    pass
`,
    ref: R`import numpy as np


def ndvi(nir, red) -> np.ndarray:
    nir = np.asarray(nir, dtype=float)
    red = np.asarray(red, dtype=float)
    penyebut = nir + red
    return np.divide(
        nir - red, penyebut, out=np.full(nir.shape, np.nan), where=penyebut != 0
    )


def kelas_ndvi(v) -> np.ndarray:
    v = np.asarray(v, dtype=float)
    kondisi = [np.isnan(v), v < 0, v < 0.2, v < 0.5]
    return np.select(kondisi, [-1, 0, 1, 2], default=3).astype(int)


def persen_kelas(k) -> np.ndarray:
    k = np.asarray(k)
    valid = k[k >= 0]
    return np.bincount(valid, minlength=4)[:4] / valid.size * 100
`,
    tests: R`
import warnings
import numpy as np
nir = np.array([[3000, 2000, 0], [500, 4000, 1200]], dtype=np.uint16)
red = np.array([[1000, 2000, 0], [900, 500, 1000]], dtype=np.uint16)

@test("NDVI benar, uint16 aman, penyebut nol jadi NaN")
def _():
    with warnings.catch_warnings():
        warnings.simplefilter("error")
        v = ndvi(nir, red)
    assert np.isnan(v[0, 2]) and close(v[0, 0], 0.5) and close(v[1, 0], -400 / 1400)

@test("Klasifikasi 5 kategori")
def _():
    v = np.array([np.nan, -0.3, 0.0, 0.19, 0.2, 0.49, 0.5, 0.9])
    assert kelas_ndvi(v).tolist() == [-1, 0, 1, 1, 2, 2, 3, 3]

@test("Persentase kelas tanpa piksel NaN")
def _():
    p = persen_kelas(np.array([-1, 0, 1, 1, 3, 3, 3, -1, 2, 3]))
    assert close(p, np.array([12.5, 25.0, 12.5, 50.0]))
` + TANPA_LOOP('kelas_ndvi') + TANPA_LOOP('ndvi') + LINT,
  },
];

export const TAMBAH_PANDAS: Pelajaran[] = [
  {
    id: 'mp-207-waktu', minutes: 22, pkgs: PD,
    title: 'Deret waktu: tanggal, resample & rolling',
    kasus: 'Transaksi harian penjualan garam dicatat dengan tanggal berupa teks. Pemilik usaha ingin total per bulan, pertumbuhan bulanan, dan rata-rata bergerak 3 bulan.',
    brief: ['`bulanan(df)`: kolom `tanggal` (teks `YYYY-MM-DD`) dan `nilai` → Series total `nilai` per bulan, ber-index awal bulan (`MS`). Bulan tanpa transaksi bernilai 0.', '`pertumbuhan(s)` → persen perubahan dari periode sebelumnya, dibulatkan 2 desimal (periode pertama NaN).', '`rata_bergerak(s, jendela=3)` → rata-rata bergerak; periode awal memakai data yang tersedia (`min_periods=1`).'],
    hints: ['[[pd.to_datetime(df["tanggal"])]] lalu [[.set_index("tanggal")["nilai"].resample("MS").sum()]]', '[[s.pct_change().mul(100).round(2)]]', '[[s.rolling(jendela, min_periods=1).mean()]]'],
    materi: [
      { t: 'p', teks: 'Tanggal harus bertipe `datetime64`, bukan teks, agar bisa diurutkan dengan benar, difilter per periode, dan diagregasi. Setelah tanggal menjadi index, `resample` bekerja seperti `groupby` tetapi berdasarkan waktu.' },
      { t: 'tabel', kolom: ['Alias', 'Periode'], baris: [['`D`', 'harian'], ['`W`', 'mingguan (Minggu)'], ['`MS` / `ME`', 'awal / akhir bulan'], ['`QS`', 'awal kuartal'], ['`YS`', 'awal tahun']] },
      { t: 'kode', judul: 'Fitur waktu untuk model', kode: R`df["tanggal"] = pd.to_datetime(df["tanggal"])
df["bulan"] = df["tanggal"].dt.month
df["hari"] = df["tanggal"].dt.day_name()
df["lag_1"] = df["nilai"].shift(1)
df["rata_7"] = df["nilai"].rolling(7).mean()`, catatan: '`shift` dan `rolling` adalah bahan utama fitur model deret waktu; pastikan data sudah diurutkan berdasarkan tanggal.' },
      { t: 'info', teks: 'Pada versi pandas lama alias bulan adalah `M`; versi baru memakai `ME` (akhir bulan) dan `MS` (awal bulan). `MS` aman di keduanya.' },
    ],
    starter: R`import pandas as pd


def bulanan(df):
    return df.groupby("tanggal")["nilai"].sum()


def pertumbuhan(s):
    return s.diff()


def rata_bergerak(s, jendela=3):
    return s
`,
    ref: R`import pandas as pd


def bulanan(df: pd.DataFrame) -> pd.Series:
    return (
        df.assign(tanggal=pd.to_datetime(df["tanggal"]))
        .set_index("tanggal")["nilai"]
        .resample("MS")
        .sum()
    )


def pertumbuhan(s: pd.Series) -> pd.Series:
    return s.pct_change().mul(100).round(2)


def rata_bergerak(s: pd.Series, jendela: int = 3) -> pd.Series:
    return s.rolling(jendela, min_periods=1).mean()
`,
    tests: R`
import numpy as np
import pandas as pd
df = pd.DataFrame({
    "tanggal": ["2026-01-05", "2026-01-20", "2026-02-11", "2026-04-02", "2026-04-30"],
    "nilai": [100, 50, 300, 120, 30],
})

@test("Total per bulan, bulan kosong = 0")
def _():
    b = bulanan(df)
    assert b.tolist() == [150, 300, 0, 150], b.tolist()
    assert str(b.index[0].date()) == "2026-01-01" and str(b.index[2].date()) == "2026-03-01"

@test("Pertumbuhan persen")
def _():
    p = pertumbuhan(pd.Series([100.0, 150.0, 120.0]))
    assert np.isnan(p.iloc[0]) and p.iloc[1:].tolist() == [50.0, -20.0]

@test("Rata-rata bergerak")
def _():
    r = rata_bergerak(pd.Series([3.0, 6.0, 9.0, 12.0]))
    assert r.tolist() == [3.0, 4.5, 6.0, 9.0]
` + LINT,
  },
  {
    id: 'mp-208-pivot', minutes: 20, pkgs: PD,
    title: 'Bentuk lebar & panjang: pivot, melt, crosstab',
    kasus: 'Data produksi kebun berbentuk panjang (satu baris per desa per tahun). Laporan butuh bentuk lebar (tahun sebagai kolom), lalu dikembalikan ke bentuk panjang untuk dibuat grafik.',
    brief: ['`ke_lebar(df)` → `pivot_table` dengan index `desa`, kolom `tahun`, nilai total `produksi`, sel kosong diisi 0.', '`ke_panjang(lebar)` → kembali ke kolom `desa`, `tahun`, `produksi`, diurutkan desa lalu tahun, index di-reset.', '`persen_silang(df, a, b)` → tabel silang `a` × `b` dalam persen per baris (1 desimal).'],
    hints: ['[[df.pivot_table(index="desa", columns="tahun", values="produksi", aggfunc="sum", fill_value=0)]]', '[[lebar.reset_index().melt(id_vars="desa", var_name="tahun", value_name="produksi")]]', '[[pd.crosstab(df[a], df[b], normalize="index").mul(100).round(1)]]'],
    materi: [
      { t: 'p', teks: '**Bentuk panjang** (*tidy*): satu baris = satu pengamatan, cocok untuk groupby, model, dan seaborn. **Bentuk lebar**: satu baris = satu entitas, kolom = periode/kategori, cocok untuk tabel laporan dan beberapa model.' },
      { t: 'kode', judul: 'pivot vs pivot_table', kode: R`df.pivot(index="desa", columns="tahun", values="produksi")
df.pivot_table(index="desa", columns="tahun", values="produksi", aggfunc="sum")`, catatan: '`pivot` gagal bila ada pasangan (desa, tahun) ganda; `pivot_table` menggabungkannya dengan `aggfunc`.' },
      { t: 'tabel', kolom: ['normalize', 'Persen terhadap'], baris: [['`"index"`', 'total baris'], ['`"columns"`', 'total kolom'], ['`"all"` / `True`', 'total keseluruhan']] },
    ],
    starter: R`import pandas as pd


def ke_lebar(df):
    return df.pivot(index="desa", columns="tahun", values="produksi")


def ke_panjang(lebar):
    return lebar


def persen_silang(df, a, b):
    return pd.crosstab(df[a], df[b])
`,
    ref: R`import pandas as pd


def ke_lebar(df: pd.DataFrame) -> pd.DataFrame:
    return df.pivot_table(
        index="desa", columns="tahun", values="produksi", aggfunc="sum", fill_value=0
    )


def ke_panjang(lebar: pd.DataFrame) -> pd.DataFrame:
    return (
        lebar.reset_index()
        .melt(id_vars="desa", var_name="tahun", value_name="produksi")
        .sort_values(["desa", "tahun"])
        .reset_index(drop=True)
    )


def persen_silang(df: pd.DataFrame, a: str, b: str) -> pd.DataFrame:
    return pd.crosstab(df[a], df[b], normalize="index").mul(100).round(1)
`,
    tests: R`
import pandas as pd
df = pd.DataFrame({
    "desa": ["Aek", "Aek", "Aek", "Sigama", "Sigama"],
    "tahun": [2024, 2024, 2025, 2024, 2025],
    "produksi": [10, 5, 20, 7, 9],
})

@test("Pivot dengan agregasi & isi 0")
def _():
    w = ke_lebar(df)
    assert w.loc["Aek", 2024] == 15 and w.loc["Sigama", 2025] == 9
    w2 = ke_lebar(df[df["tahun"] == 2024].assign(desa=["Aek", "Aek", "Baru"]))
    assert w2.loc["Baru", 2024] == 7

@test("Melt kembali ke bentuk panjang")
def _():
    p = ke_panjang(ke_lebar(df))
    assert list(p.columns) == ["desa", "tahun", "produksi"]
    assert p["produksi"].tolist() == [15, 20, 7, 9] and p.index.tolist() == [0, 1, 2, 3]

@test("Crosstab persen per baris")
def _():
    s = pd.DataFrame({"kec": ["A", "A", "A", "B"], "jk": ["L", "P", "P", "L"]})
    t = persen_silang(s, "kec", "jk")
    assert t.loc["A", "P"] == 66.7 and t.loc["B", "L"] == 100.0
` + LINT,
  },
  {
    id: 'mp-209-teks', minutes: 20, pkgs: PD,
    title: 'Membersihkan teks dengan .str & regex',
    kasus: 'Ekspor dari aplikasi lapangan punya nama kolom berantakan, kode wilayah bercampur nama, dan isian kategori yang ditulis bebas oleh petugas.',
    brief: ['`bersihkan_kolom(df)` → salinan df dengan nama kolom snake_case: huruf kecil, karakter selain huruf/angka menjadi `_`, tanpa `_` di awal/akhir. `" Nama Responden "` → `"nama_responden"`, `"Umur (th)"` → `"umur_th"`.', '`pisah_kode(s)` → DataFrame kolom `kode` (int) dan `nama` dari teks seperti `"KEC-001 Sibolga Kota"`.', '`normalisasi_kategori(s, peta)` → rapikan spasi & huruf kecil, petakan dengan dict `peta`, isian tak dikenal menjadi `"lainnya"`.'],
    hints: ['[[re.sub(r"[^0-9a-z]+", "_", nama.strip().lower()).strip("_")]]', '[[s.str.extract(r"KEC-(\\d+)\\s+(.+)")]]', '[[s.str.strip().str.lower().map(peta).fillna("lainnya")]]'],
    materi: [
      { t: 'p', teks: 'Accessor `.str` menerapkan metode string ke seluruh kolom sekaligus dan aman terhadap NaN. Untuk pola rumit, `str.extract` dan `str.contains` menerima **regular expression**.' },
      { t: 'tabel', kolom: ['Pola regex', 'Arti'], baris: [['`\\d+`', 'satu atau lebih digit'], ['`\\s+`', 'satu atau lebih spasi'], ['`[^0-9a-z]+`', 'satu atau lebih karakter selain angka & huruf kecil'], ['`( ... )`', 'grup tangkap, menjadi kolom di `extract`'], ['`(?P<kode>...)`', 'grup bernama, langsung jadi nama kolom']] },
      { t: 'kode', judul: 'Contoh', kode: R`s = pd.Series(["KEC-001 Sibolga Kota", "KEC-020 Sibolga Utara"])
s.str.extract(r"KEC-(?P<kode>\d+)\s+(?P<nama>.+)")
s.str.contains("Utara")
s.str.replace(r"\s+", " ", regex=True)` },
      { t: 'pep8', aturan: ['konstanta'], teks: 'Pola regex dan kamus pemetaan yang dipakai berulang sebaiknya menjadi konstanta tingkat modul ber-HURUF_BESAR, dan regex ditulis sebagai *raw string* `r"..."` agar backslash tidak perlu digandakan.', buruk: R`def pisah(s):
    pola = "KEC-(\\d+)\\s+(.+)"
    return s.str.extract(pola)`, baik: R`POLA_KECAMATAN = r"KEC-(\d+)\s+(.+)"


def pisah(s):
    return s.str.extract(POLA_KECAMATAN)` },
    ],
    starter: R`import pandas as pd


def bersihkan_kolom(df):
    df.columns = [c.lower() for c in df.columns]
    return df


def pisah_kode(s):
    return s.str.split(" ")


def normalisasi_kategori(s, peta):
    return s.map(peta)
`,
    ref: R`import re

import pandas as pd

POLA_KECAMATAN = r"KEC-(\d+)\s+(.+)"


def _snake(nama: str) -> str:
    return re.sub(r"[^0-9a-z]+", "_", nama.strip().lower()).strip("_")


def bersihkan_kolom(df: pd.DataFrame) -> pd.DataFrame:
    return df.rename(columns=_snake)


def pisah_kode(s: pd.Series) -> pd.DataFrame:
    hasil = s.str.extract(POLA_KECAMATAN)
    hasil.columns = ["kode", "nama"]
    return hasil.astype({"kode": int})


def normalisasi_kategori(s: pd.Series, peta: dict[str, str]) -> pd.Series:
    return s.str.strip().str.lower().map(peta).fillna("lainnya")
`,
    tests: R`
import pandas as pd

@test("Nama kolom snake_case, df asli utuh")
def _():
    df = pd.DataFrame(columns=[" Nama Responden ", "Umur (th)", "Status-Kawin", "NIK"])
    got = bersihkan_kolom(df)
    assert list(got.columns) == ["nama_responden", "umur_th", "status_kawin", "nik"], list(got.columns)
    assert list(df.columns)[0] == " Nama Responden "

@test("Pisah kode & nama")
def _():
    h = pisah_kode(pd.Series(["KEC-001 Sibolga Kota", "KEC-020 Sibolga  Utara"]))
    assert h["kode"].tolist() == [1, 20] and h["nama"].tolist()[0] == "Sibolga Kota"

@test("Normalisasi kategori")
def _():
    peta = {"nelayan": "perikanan", "petani": "pertanian"}
    s = pd.Series([" Nelayan", "PETANI ", "guru", "nelayan"])
    assert normalisasi_kategori(s, peta).tolist() == ["perikanan", "pertanian", "lainnya", "perikanan"]
` + LINT,
  },
];
