/** Modul Belajar Python — Level 4: alur analisis data end-to-end (pertanyaan bisnis, data wrangling, EDA, split, training, evaluasi).
 * Mengikuti pola notebook "Proyek Analisis Data" dan proyek klasifikasi kualitas air. Setiap task punya materi sendiri
 * (`materiTask`) dan starter hanya berisi comment: function ditulis pengguna dari nol. */
import { awas, h, info, kode, p, ringkasan, tabel, teks, tujuan } from './penjelasan/bantu.ts';
import { taskPy } from './py-bantu.ts';
import { modulTask, type Soal, type Task } from './tipe.ts';

const R = String.raw;
const SK = ['numpy', 'pandas', 'scikit-learn'];

/** Data sintetis kualitas air (pola dataset Water Potability): ada missing value, duplikat, outlier, nilai tidak valid. */
const DATA = R`
import io as _io

import numpy as np
import pandas as pd

_rng = np.random.default_rng(7)
_n = 420
_air = pd.DataFrame({
    "ph": _rng.normal(7.0, 1.4, _n).round(2),
    "Hardness": _rng.normal(196, 32, _n).round(1),
    "Solids": _rng.gamma(4.0, 5500, _n).round(0),
    "Chloramines": _rng.normal(7.1, 1.6, _n).round(2),
    "Sulfate": _rng.normal(333, 41, _n).round(1),
    "Conductivity": _rng.normal(426, 80, _n).round(1),
    "Organic_carbon": _rng.normal(14.3, 3.3, _n).round(2),
    "Trihalomethanes": _rng.normal(66, 16, _n).round(1),
    "Turbidity": _rng.normal(3.97, 0.78, _n).round(2),
})
_z = (-1.6 * np.abs(_air["ph"] - 7.2) + 0.035 * (_air["Sulfate"] - 333)
      - 0.6 * (_air["Chloramines"] - 7.1) - 0.7 * (_air["Turbidity"] - 3.97) + 1.1)
_air["Potability"] = (_rng.random(_n) < 1 / (1 + np.exp(-_z))).astype(int)
_air.loc[_rng.choice(_n, 6, replace=False), "Solids"] = [98000, 105000, 120000, 99000, 110000, 101000]
_air.loc[_rng.choice(_n, 3, replace=False), "ph"] = [15.2, -1.0, 14.9]
_air.loc[_rng.choice(_n, 40, replace=False), "ph"] = np.nan
_air.loc[_rng.choice(_n, 60, replace=False), "Sulfate"] = np.nan
_air.loc[_rng.choice(_n, 20, replace=False), "Trihalomethanes"] = np.nan
_air = pd.concat([_air, _air.iloc[[5, 17, 33, 48, 90, 120, 200, 310]]], ignore_index=True)
CSV_AIR = _air.to_csv(index=False)
DF_AIR = pd.read_csv(_io.StringIO(CSV_AIR))
FITUR = [k for k in DF_AIR.columns if k != "Potability"]
_bersih = DF_AIR.drop_duplicates().reset_index(drop=True)
_bersih.loc[(_bersih["ph"] < 0) | (_bersih["ph"] > 14), "ph"] = np.nan
DF_BERSIH = _bersih.fillna(_bersih.median(numeric_only=True))
X_AIR = DF_BERSIH[FITUR]
Y_AIR = DF_BERSIH["Potability"]
`;

const KASUS = 'Dinas kesehatan ingin tahu apakah air dari ratusan sumur warga layak minum (Potability = 1) berdasarkan hasil uji lab: pH, kesadahan (Hardness), zat terlarut (Solids), Chloramines, Sulfate, konduktivitas, karbon organik, Trihalomethanes, dan kekeruhan (Turbidity). Data lab apa adanya: ada yang kosong, dobel, dan salah catat.';

/** Starter = comment saja; pengguna menulis function sendiri. */
function komentar(...baris: string[]): string {
  return [...baris.map((b) => (b ? '# ' + b : '#')), '', ''].join('\n');
}

const FLOW = teks('Alur proyek analisis data', `1. Pertanyaan bisnis      → apa yang ingin dijawab, untuk siapa, keputusan apa?
2. Data Wrangling
   a. Gathering Data      → kumpulkan & muat data
   b. Assessing Data      → periksa type, missing value, duplikat, nilai tidak valid
   c. Cleaning Data       → perbaiki temuan assessing
3. Exploratory Data Analysis (EDA) → statistik, distribusi, korelasi, pola per kelas
4. Split data             → train / test (stratify, tanpa data leakage)
5. Training               → pipeline, beberapa model, cross-validation, tuning
6. Evaluasi               → confusion matrix, precision, recall, F1, classification report
7. Conclusion             → jawab pertanyaan bisnis dengan bukti`);

// ───────────────────────── Materi 1: pertanyaan bisnis, gathering, assessing ─────────────────────────

const M1: Task[] = [
  taskPy({
    id: 'py-alur-1-1', title: 'Gathering Data: memuat CSV', minutes: 12, pkgs: SK, kasus: KASUS,
    fungsi: ['muat_data'],
    materiTask: [
      ...tujuan('Memahami posisi Gathering Data dalam alur analisis.', 'Merumuskan pertanyaan bisnis sebelum menyentuh data.', 'Membaca CSV dari teks memakai `pd.read_csv` dan `io.StringIO`.'),
      h('Mulai dari pertanyaan, bukan dari data'),
      p('Proyek analisis data yang baik selalu dimulai dari **pertanyaan bisnis**. Tanpa pertanyaan, EDA berubah menjadi "membuat grafik sebanyak-banyaknya" dan model dibangun tanpa tahu metrik apa yang penting. Template proyek analisis data yang umum dipakai (Dicoding, Kaggle) selalu membuka notebook dengan bagian *Menentukan Pertanyaan Bisnis*, lalu *Import Semua Packages/Library*, baru kemudian *Data Wrangling*.'),
      FLOW,
      p('Pertanyaan yang baik itu spesifik dan bisa diukur. Untuk kasus air minum: "Faktor uji lab apa yang paling membedakan air layak dan tidak layak minum?" dan "Bisakah kita memprediksi kelayakan air sumur baru dengan F1 macro minimal 0,7, supaya petugas memprioritaskan sumur untuk uji lanjutan?". Pertanyaan kedua langsung menentukan **metrik** (F1 macro) dan **target** (Potability).'),
      h('Gathering Data'),
      p('Gathering Data = mengumpulkan semua data yang dibutuhkan pertanyaan bisnis ke dalam lingkungan kerja. Sumbernya bisa file CSV/Excel, database (SQL), API, atau hasil scraping. Di pandas, CSV dibaca dengan `pd.read_csv(sumber)`. `sumber` boleh berupa path file, URL, atau **objek mirip file**.'),
      p('Di Tempa tidak ada file sungguhan, jadi data CSV diberikan sebagai **string**. `io.StringIO(teks)` membungkus string menjadi objek mirip file yang bisa dibaca `read_csv`, persis seperti file yang dibuka dengan `open()`.'),
      kode('Membaca CSV dari string', R`import io

import pandas as pd

teks = "kota,curah_hujan\nSibolga,3400\nMedan,2100\n"
df = pd.read_csv(io.StringIO(teks))
print(df)
print(df.shape)`),
      tabel(['Bagian', 'Arti'], ['`io.StringIO(teks)`', 'string diperlakukan seperti file yang terbuka'], ['`pd.read_csv(...)`', 'membaca baris pertama sebagai header, baris lain sebagai data'], ['`df.shape`', 'tuple (jumlah baris, jumlah kolom)']),
      info('Di notebook sungguhan kamu biasanya menulis `pd.read_csv("water_potability.csv")`. Logikanya sama; hanya sumbernya yang berbeda.'),
      ...ringkasan('Mulai proyek dari pertanyaan bisnis yang spesifik dan terukur.', 'Gathering = memuat data ke lingkungan kerja.', '`pd.read_csv(io.StringIO(teks))` membaca CSV yang berupa string.'),
    ],
    brief: ['Buat function `muat_data(teks_csv)` yang mengembalikan DataFrame hasil membaca string CSV `teks_csv`.', 'Data uji: string `CSV_AIR` berisi hasil uji lab sumur.'],
    hints: ['`pd.read_csv(io.StringIO(teks_csv))`', 'Jangan lupa `import io` dan `import pandas as pd` di atas.'],
    starter: komentar('Task: Gathering Data', '', 'Tulis function muat_data(teks_csv) yang:', '1. membungkus teks_csv dengan io.StringIO agar bisa dibaca seperti file,', '2. membacanya dengan pd.read_csv,', '3. mengembalikan DataFrame hasilnya.', '', 'Ingat: import io dan pandas di bagian paling atas.'),
    ref: R`import io

import pandas as pd


def muat_data(teks_csv):
    return pd.read_csv(io.StringIO(teks_csv))`,
    prelude: DATA,
    tests: R`
@test("Mengembalikan DataFrame dengan bentuk yang benar")
def _():
    df = muat_data(CSV_AIR)
    assert isinstance(df, pd.DataFrame), "hasilnya harus DataFrame"
    assert df.shape == (428, 10), f"bentuk {df.shape}, seharusnya (428, 10)"

@test("Kolom terbaca dari header")
def _():
    assert list(muat_data(CSV_AIR).columns) == list(DF_AIR.columns)
    assert list(muat_data("a,b\n1,2\n").columns) == ["a", "b"]
`,
    panduan: ['Import `io` dan `pandas as pd`.', 'Definisikan function dengan satu parameter.', 'Bungkus string dengan `io.StringIO`, baca dengan `pd.read_csv`, lalu `return`.'],
  }),
  taskPy({
    id: 'py-alur-1-2', title: 'Assessing Data: struktur & type', minutes: 12, pkgs: SK, kasus: KASUS,
    fungsi: ['ringkas_struktur'],
    materiTask: [
      ...tujuan('Memahami tujuan Assessing Data.', 'Membaca `shape`, `columns`, dan `dtypes` sebuah DataFrame.', 'Mengubah dtype menjadi string yang mudah dibaca.'),
      h('Assessing Data: memeriksa sebelum memperbaiki'),
      p('Assessing Data adalah tahap **mendiagnosis** kualitas data. Belum ada yang diubah. Kita hanya mencatat masalah: type data yang salah (angka tersimpan sebagai teks), missing value, duplikat, nilai mustahil, dan inkonsistensi format. Hasil assessing menjadi daftar pekerjaan untuk tahap Cleaning.'),
      p('Pemeriksaan pertama selalu **struktur**: berapa baris dan kolom, apa saja nama kolomnya, dan apa type tiap kolom. Di notebook biasanya dipakai `df.info()` (dicetak ke layar). Untuk dipakai di kode, kita ambil informasinya secara terprogram.'),
      kode('Membaca struktur DataFrame', R`import pandas as pd

df = pd.DataFrame({"nama": ["A", "B"], "umur": [21, 34], "tinggi": [1.6, 1.7]})
print(df.shape)
print(list(df.columns))
print(df.dtypes)
print({k: str(v) for k, v in df.dtypes.items()})`),
      tabel(['Atribut', 'Isi'], ['`df.shape`', '`(baris, kolom)`'], ['`df.columns`', 'Index nama kolom'], ['`df.dtypes`', 'Series: nama kolom → dtype (`int64`, `float64`, `object`, ...)'], ['`.items()`', 'pasangan (label, nilai) dari Series, bisa dipakai di dict comprehension']),
      p('dtype adalah objek numpy, bukan string. `str(dtype)` mengubahnya menjadi teks seperti `"float64"` agar mudah dibandingkan dan dilaporkan.'),
      awas('Kolom angka yang ber-dtype `object` adalah tanda bahaya: biasanya ada teks nyasar ("-", "n/a", koma desimal). Hal seperti ini harus ditemukan di tahap assessing.'),
      ...ringkasan('Assessing = diagnosis, belum memperbaiki.', '`shape`, `columns`, `dtypes` memberi gambaran struktur.', '`str(dtype)` membuat dtype mudah dibaca.'),
    ],
    brief: ['Buat `ringkas_struktur(df)` yang mengembalikan dict: `"baris"` (int), `"kolom"` (int), dan `"tipe"` (dict nama kolom → dtype sebagai string, misalnya `"float64"`).'],
    hints: ['`baris, kolom = df.shape`', '`{k: str(v) for k, v in df.dtypes.items()}`'],
    starter: komentar('Task: Assessing Data (struktur)', '', 'Tulis function ringkas_struktur(df) yang mengembalikan dict:', '  "baris" -> jumlah baris', '  "kolom" -> jumlah kolom', '  "tipe"  -> dict {nama_kolom: dtype sebagai string}', '', 'Petunjuk: df.shape memberi (baris, kolom); df.dtypes berisi dtype tiap kolom.'),
    ref: R`def ringkas_struktur(df):
    baris, kolom = df.shape
    tipe = {k: str(v) for k, v in df.dtypes.items()}
    return {"baris": baris, "kolom": kolom, "tipe": tipe}`,
    prelude: DATA,
    tests: R`
@test("Ukuran benar")
def _():
    r = ringkas_struktur(DF_AIR)
    assert r["baris"] == 428 and r["kolom"] == 10

@test("Type per kolom berupa string")
def _():
    r = ringkas_struktur(DF_AIR)
    assert r["tipe"]["ph"] == "float64" and r["tipe"]["Potability"] == "int64"
    assert all(isinstance(v, str) for v in r["tipe"].values())
    assert ringkas_struktur(pd.DataFrame({"x": [1, 2]})) == {"baris": 2, "kolom": 1, "tipe": {"x": "int64"}}
`,
    panduan: ['Ambil `df.shape` dan pecah menjadi dua variable.', 'Bangun dict type dengan dict comprehension atas `df.dtypes.items()`.', 'Kembalikan dict dengan tiga key yang diminta.'],
  }),
  taskPy({
    id: 'py-alur-1-3', title: 'Assessing Data: missing value', minutes: 12, pkgs: SK, kasus: KASUS,
    fungsi: ['laporan_missing'],
    materiTask: [
      ...tujuan('Mendeteksi missing value per kolom.', 'Menyatakan missing value dalam persen.', 'Menyaring dan mengurutkan hasilnya.'),
      h('Mengapa missing value penting'),
      p('Hampir semua model scikit-learn **menolak** input yang berisi `NaN`. Lebih dari itu, pola missing value sering bercerita: Sulfate yang kosong bisa berarti alat ukur sulfat rusak di satu laboratorium. Karena itu assessing selalu melaporkan berapa banyak yang hilang dan di kolom mana.'),
      kode('isna, sum, mean', R`import numpy as np
import pandas as pd

df = pd.DataFrame({"a": [1, np.nan, 3, np.nan], "b": [1, 2, 3, 4]})
print(df.isna())
print(df.isna().sum())
print(df.isna().mean() * 100)`),
      p('`df.isna()` menghasilkan DataFrame boolean (True = kosong). Karena True dihitung 1, `.sum()` memberi jumlah kosong per kolom dan `.mean()` memberi **proporsi** kosong. Dikali 100 menjadi persen.'),
      tabel(['Proporsi missing', 'Tindakan yang umum'], ['< 5%', 'imputasi sederhana (median/modus) atau hapus baris'], ['5% sampai 40%', 'imputasi (median, KNN imputer) dan catat asumsinya'], ['> 40%', 'pertimbangkan membuang kolom, atau jadikan "kosong" sebagai informasi']),
      p('Untuk laporan, kolom yang tidak punya missing value cukup dibuang dari daftar (`series[series > 0]`), lalu diurutkan dari yang terbesar dengan `.sort_values(ascending=False)`.'),
      ...ringkasan('`isna().mean() * 100` = persen missing per kolom.', 'Saring dengan boolean mask, urutkan dengan `sort_values`.', 'Missing value harus ditangani sebelum training.'),
    ],
    brief: ['Buat `laporan_missing(df)` yang mengembalikan Series persentase missing value (0–100) per kolom, **hanya** kolom yang punya missing value, diurutkan dari yang terbesar.'],
    hints: ['`persen = df.isna().mean() * 100`', '`persen[persen > 0].sort_values(ascending=False)`'],
    starter: komentar('Task: Assessing Data (missing value)', '', 'Tulis function laporan_missing(df) yang:', '1. menghitung persen missing value per kolom (0 sampai 100),', '2. hanya menyisakan kolom yang persennya lebih dari 0,', '3. mengurutkan dari persen terbesar ke terkecil,', '4. mengembalikan Series hasilnya.'),
    ref: R`def laporan_missing(df):
    persen = df.isna().mean() * 100
    return persen[persen > 0].sort_values(ascending=False)`,
    prelude: DATA,
    tests: R`
@test("Kolom dan urutan benar")
def _():
    r = laporan_missing(DF_AIR)
    assert list(r.index) == ["Sulfate", "ph", "Trihalomethanes"], list(r.index)

@test("Nilai dalam persen")
def _():
    r = laporan_missing(DF_AIR)
    assert close(float(r["Sulfate"]), DF_AIR["Sulfate"].isna().mean() * 100)
    assert 10 < r["Sulfate"] < 20, "pakai persen (dikali 100)"
`,
    panduan: ['Hitung proporsi kosong per kolom lalu kalikan 100.', 'Pakai boolean mask untuk membuang kolom bernilai 0.', 'Urutkan menurun dan kembalikan.'],
  }),
  taskPy({
    id: 'py-alur-1-4', title: 'Assessing Data: duplikat', minutes: 10, pkgs: SK, kasus: KASUS,
    fungsi: ['hitung_duplikat'],
    materiTask: [
      ...tujuan('Mengenali baris duplikat.', 'Memakai `duplicated()` dan membedakan kemunculan pertama dengan salinannya.'),
      h('Duplikat diam-diam merusak evaluasi'),
      p('Baris duplikat biasanya muncul karena data digabung dari beberapa sumber atau formulir terkirim dua kali. Bahayanya halus: bila satu salinan masuk train dan salinan lain masuk test, model "melihat" jawaban test saat training. Skor test menjadi terlalu optimistis. Ini salah satu bentuk **data leakage**.'),
      kode('duplicated', R`import pandas as pd

df = pd.DataFrame({"a": [1, 2, 1, 3], "b": ["x", "y", "x", "z"]})
print(df.duplicated())
print(df.duplicated().sum())
print(df.duplicated(subset=["a"]).sum())`),
      p('`df.duplicated()` mengembalikan Series boolean: `True` untuk baris yang **sama persis** dengan baris yang muncul lebih dulu. Kemunculan pertama bernilai `False`, jadi `.sum()` menghitung banyaknya **salinan berlebih**, bukan banyaknya baris yang terlibat.'),
      tabel(['Parameter', 'Efek'], ['`subset=[...]`', 'hanya kolom tertentu yang dibandingkan (misalnya id sumur)'], ['`keep="first"` (default)', 'kemunculan pertama dianggap asli'], ['`keep=False`', 'semua baris yang kembar ditandai True']),
      p('Nilai yang dihasilkan `.sum()` bertype numpy integer. Bungkus dengan `int(...)` agar hasilnya integer Python biasa.'),
      ...ringkasan('`df.duplicated().sum()` = jumlah salinan berlebih.', 'Duplikat bisa menyebabkan data leakage.'),
    ],
    brief: ['Buat `hitung_duplikat(df)` yang mengembalikan jumlah baris duplikat (salinan berlebih) sebagai `int`.'],
    hints: ['`int(df.duplicated().sum())`'],
    starter: komentar('Task: Assessing Data (duplikat)', '', 'Tulis function hitung_duplikat(df) yang mengembalikan', 'jumlah baris duplikat (salinan berlebih, bukan kemunculan pertama)', 'sebagai int Python.'),
    ref: R`def hitung_duplikat(df):
    return int(df.duplicated().sum())`,
    prelude: DATA,
    tests: R`
@test("Data air punya 8 salinan")
def _():
    r = hitung_duplikat(DF_AIR)
    assert r == 8 and type(r) is int, r

@test("Kasus kecil")
def _():
    assert hitung_duplikat(pd.DataFrame({"a": [1, 1, 1, 2]})) == 2
    assert hitung_duplikat(pd.DataFrame({"a": [1, 2]})) == 0
`,
    panduan: ['Panggil `duplicated()` pada DataFrame.', 'Jumlahkan hasil boolean-nya.', 'Ubah ke `int`.'],
  }),
  taskPy({
    id: 'py-alur-1-5', title: 'Assessing Data: nilai tidak valid', minutes: 14, pkgs: SK, kasus: KASUS,
    fungsi: ['cek_tidak_valid'],
    materiTask: [
      ...tujuan('Memakai aturan domain untuk mendeteksi nilai mustahil.', 'Menggabungkan boolean mask dengan `|`.', 'Menyusun laporan per kolom.'),
      h('Aturan domain'),
      p('Statistik tidak bisa membedakan "nilai ekstrem tapi benar" dengan "salah catat". Pengetahuan domain bisa. pH air berada pada skala 0 sampai 14, jadi pH 15,2 atau -1 pasti salah catat. Konsentrasi zat (Solids, Sulfate, dst.) tidak mungkin negatif. Aturan seperti ini disebut **validity constraint**.'),
      kode('Boolean mask dengan beberapa syarat', R`import pandas as pd

suhu = pd.Series([25.1, -300.0, 31.4, 120.5])
salah = (suhu < -90) | (suhu > 60)
print(salah)
print(int(salah.sum()))`),
      p('Operator `|` (or) dan `&` (and) dipakai pada Series boolean, bukan `or`/`and`. Setiap syarat **wajib diberi kurung** karena `|` lebih kuat daripada `<`.'),
      awas('`NaN < 0` bernilai False, jadi missing value tidak ikut terhitung sebagai tidak valid. Itu yang kita mau: missing dan tidak valid adalah dua masalah berbeda.'),
      p('Untuk kolom selain pH dan target, aturannya cukup "tidak boleh negatif". Kita bisa melooping daftar kolom dan menyimpan hitungan ke dict.'),
      ...ringkasan('Gunakan aturan domain untuk nilai mustahil.', 'Gabungkan mask dengan `|` / `&` dan kurung.', 'Missing dan tidak valid dicatat terpisah.'),
    ],
    brief: ['Buat `cek_tidak_valid(df, target="Potability")` yang mengembalikan dict nama kolom → jumlah nilai tidak valid (int) untuk **setiap kolom selain target**.', 'Aturan: kolom `ph` tidak valid bila < 0 atau > 14; kolom lain tidak valid bila < 0.'],
    hints: ['Loop `for kolom in df.columns:` lalu lewati target.', '`((df["ph"] < 0) | (df["ph"] > 14)).sum()`'],
    starter: komentar('Task: Assessing Data (nilai tidak valid)', '', 'Tulis function cek_tidak_valid(df, target="Potability") yang', 'mengembalikan dict {nama_kolom: jumlah_nilai_tidak_valid} untuk semua', 'kolom kecuali target.', '', 'Aturan:', '- kolom "ph": tidak valid bila < 0 atau > 14', '- kolom lain: tidak valid bila < 0', 'Hasil hitungan harus int Python.'),
    ref: R`def cek_tidak_valid(df, target="Potability"):
    hasil = {}
    for kolom in df.columns:
        if kolom == target:
            continue
        if kolom == "ph":
            salah = (df[kolom] < 0) | (df[kolom] > 14)
        else:
            salah = df[kolom] < 0
        hasil[kolom] = int(salah.sum())
    return hasil`,
    prelude: DATA,
    tests: R`
@test("pH tidak valid terdeteksi")
def _():
    r = cek_tidak_valid(DF_AIR)
    assert r["ph"] == 3, r["ph"]

@test("Target dilewati, kolom lain 0")
def _():
    r = cek_tidak_valid(DF_AIR)
    assert "Potability" not in r and set(r) == set(FITUR)
    assert all(v == 0 for k, v in r.items() if k != "ph")

@test("Nilai negatif di kolom lain")
def _():
    df = pd.DataFrame({"ph": [7.0, 7.1], "Solids": [-1.0, 5.0], "y": [0, 1]})
    assert cek_tidak_valid(df, "y") == {"ph": 0, "Solids": 1}
`,
    panduan: ['Siapkan dict kosong.', 'Loop semua kolom; lewati target dengan `continue`.', 'Bedakan aturan untuk `ph` dan kolom lain.', 'Simpan `int(mask.sum())`.'],
  }),
];

// ───────────────────────── Materi 2: Cleaning Data ─────────────────────────

const M2: Task[] = [
  taskPy({
    id: 'py-alur-2-1', title: 'Cleaning: buang duplikat', minutes: 10, pkgs: SK, kasus: KASUS,
    fungsi: ['buang_duplikat'],
    materiTask: [
      ...tujuan('Membuang baris duplikat tanpa mengubah DataFrame asli.', 'Merapikan index setelah baris dibuang.'),
      h('Cleaning mengikuti hasil assessing'),
      p('Tahap Cleaning Data mengerjakan daftar masalah dari tahap Assessing satu per satu, dan setiap tindakan harus bisa dijelaskan: *apa* yang diubah, *mengapa*, dan *berapa* baris yang terdampak. Masalah pertama yang paling mudah: duplikat.'),
      kode('drop_duplicates', R`import pandas as pd

df = pd.DataFrame({"a": [1, 2, 1], "b": [3, 4, 3]})
bersih = df.drop_duplicates()
print(bersih)
print(bersih.reset_index(drop=True))`),
      p('`drop_duplicates()` mengembalikan DataFrame **baru** dan menyimpan kemunculan pertama. Index lamanya ikut terbawa sehingga ada "lubang" (0, 1, 3, ...). `reset_index(drop=True)` membuat index baru 0..n-1 dan membuang index lama (tanpa `drop=True`, index lama menjadi kolom baru).'),
      info('Hindari `inplace=True`. Function yang mengembalikan objek baru lebih mudah dirangkai dan diuji, dan data asli tetap bisa dibandingkan.'),
      ...ringkasan('`drop_duplicates()` membuang salinan, menyisakan yang pertama.', '`reset_index(drop=True)` merapikan index.'),
    ],
    brief: ['Buat `buang_duplikat(df)` yang mengembalikan DataFrame baru tanpa baris duplikat, dengan index 0..n-1. DataFrame asli tidak boleh berubah.'],
    hints: ['`df.drop_duplicates().reset_index(drop=True)`'],
    starter: komentar('Task: Cleaning (duplikat)', '', 'Tulis function buang_duplikat(df) yang mengembalikan DataFrame baru:', '- tanpa baris duplikat (kemunculan pertama disimpan),', '- dengan index dirapikan menjadi 0, 1, 2, ...', 'DataFrame asli tidak boleh diubah.'),
    ref: R`def buang_duplikat(df):
    return df.drop_duplicates().reset_index(drop=True)`,
    prelude: DATA,
    tests: R`
@test("Jumlah baris berkurang 8")
def _():
    r = buang_duplikat(DF_AIR)
    assert len(r) == 420 and not r.duplicated().any()

@test("Index rapi & data asli utuh")
def _():
    salin = DF_AIR.copy()
    r = buang_duplikat(salin)
    assert list(r.index) == list(range(len(r)))
    assert len(salin) == 428
`,
    panduan: ['Panggil `drop_duplicates()`.', 'Rangkai dengan `reset_index(drop=True)`.', 'Kembalikan hasilnya.'],
  }),
  taskPy({
    id: 'py-alur-2-2', title: 'Cleaning: nilai tidak valid jadi NaN', minutes: 12, pkgs: SK, kasus: KASUS,
    fungsi: ['tandai_tidak_valid'],
    materiTask: [
      ...tujuan('Mengganti nilai mustahil menjadi missing value.', 'Memakai `.copy()` dan `.loc[mask, kolom]`.'),
      h('Salah catat: hapus barisnya atau kosongkan nilainya?'),
      p('Satu nilai pH yang salah catat tidak berarti seluruh baris (8 hasil uji lain) ikut salah. Membuang baris berarti membuang informasi yang benar. Pendekatan yang lebih hemat: ubah nilai yang mustahil menjadi `NaN`, lalu tangani bersama missing value lain di langkah imputasi.'),
      kode('Mengubah nilai dengan loc', R`import numpy as np
import pandas as pd

df = pd.DataFrame({"suhu": [25.0, -300.0, 31.0]})
hasil = df.copy()
hasil.loc[hasil["suhu"] < -90, "suhu"] = np.nan
print(hasil)
print(df)`),
      p('`df.loc[mask, "kolom"] = nilai` mengubah sel di baris yang mask-nya True pada kolom itu. Selalu kerjakan pada **salinan** (`df.copy()`), supaya DataFrame milik pemanggil tidak ikut berubah dan pandas tidak memberi `SettingWithCopyWarning`.'),
      awas('Jangan menulis `df[mask]["kolom"] = nilai` (chained assignment). Yang berubah adalah salinan sementara, bukan df.'),
      ...ringkasan('Nilai mustahil → `NaN`, lalu imputasi.', 'Selalu `copy()` sebelum mengubah.', 'Gunakan `.loc[mask, kolom] = nilai`.'),
    ],
    brief: ['Buat `tandai_tidak_valid(df)` yang mengembalikan salinan df dengan nilai `ph` di luar rentang 0–14 diganti `np.nan`. Kolom lain tidak berubah.'],
    hints: ['`hasil = df.copy()`', '`hasil.loc[(hasil["ph"] < 0) | (hasil["ph"] > 14), "ph"] = np.nan`'],
    starter: komentar('Task: Cleaning (nilai tidak valid)', '', 'Tulis function tandai_tidak_valid(df) yang:', '1. membuat salinan df,', '2. mengganti nilai kolom "ph" yang < 0 atau > 14 menjadi np.nan,', '3. mengembalikan salinan itu.', 'Jangan ubah df aslinya.'),
    ref: R`import numpy as np


def tandai_tidak_valid(df):
    hasil = df.copy()
    salah = (hasil["ph"] < 0) | (hasil["ph"] > 14)
    hasil.loc[salah, "ph"] = np.nan
    return hasil`,
    prelude: DATA,
    tests: R`
@test("pH mustahil menjadi NaN")
def _():
    r = tandai_tidak_valid(DF_AIR)
    assert r["ph"].between(0, 14).sum() == r["ph"].notna().sum()
    assert r["ph"].isna().sum() == DF_AIR["ph"].isna().sum() + 3

@test("Data asli tidak berubah")
def _():
    salin = DF_AIR.copy()
    tandai_tidak_valid(salin)
    assert salin["ph"].max() > 14
`,
    panduan: ['Salin DataFrame.', 'Buat mask untuk pH di luar rentang.', 'Isi `NaN` lewat `.loc`.'],
  }),
  taskPy({
    id: 'py-alur-2-3', title: 'Cleaning: imputasi median', minutes: 14, pkgs: SK, kasus: KASUS,
    fungsi: ['isi_median'],
    materiTask: [
      ...tujuan('Memahami imputasi dan kapan memakai median dibanding mean.', 'Memakai `fillna` dengan Series median.'),
      h('Imputasi'),
      p('Imputasi = mengisi missing value dengan tebakan yang masuk akal. Yang paling sederhana: isi dengan statistik pusat kolom itu. **Median** lebih aman daripada mean bila kolom punya outlier atau distribusinya miring (skewed), karena median tidak tertarik oleh nilai ekstrem.'),
      kode('Median vs mean pada data miring', R`import pandas as pd

gaji = pd.Series([4.5, 5.0, 5.2, 5.5, 6.0, 95.0])
print(gaji.mean())
print(gaji.median())`),
      p('`df.median(numeric_only=True)` menghitung median setiap kolom angka dan mengembalikan Series. `df.fillna(series)` mengisi NaN **per kolom** dengan nilai dari Series yang label-nya cocok dengan nama kolom.'),
      kode('fillna per kolom', R`import numpy as np
import pandas as pd

df = pd.DataFrame({"a": [1.0, np.nan, 3.0], "b": [10.0, 20.0, np.nan]})
print(df.fillna(df.median(numeric_only=True)))`),
      tabel(['Strategi', 'Cocok untuk'], ['median', 'angka, ada outlier/skew'], ['mean', 'angka, simetris tanpa outlier'], ['modus (`mode()[0]`)', 'kategori'], ['KNN imputer', 'ada hubungan kuat antar-fitur (dipakai di notebook kualitas air)']),
      awas('Imputasi pada seluruh data **sebelum** split membocorkan statistik test ke train. Di sini kita masih di tahap cleaning untuk EDA; di Materi 4 kamu akan belajar imputasi yang hanya belajar dari train.'),
      ...ringkasan('Median tahan outlier.', '`df.fillna(df.median(numeric_only=True))` mengisi per kolom.'),
    ],
    brief: ['Buat `isi_median(df)` yang mengembalikan DataFrame baru dengan semua NaN di kolom numerik diisi median kolom masing-masing.'],
    hints: ['`df.fillna(df.median(numeric_only=True))`'],
    starter: komentar('Task: Cleaning (imputasi median)', '', 'Tulis function isi_median(df) yang mengembalikan DataFrame baru', 'di mana setiap NaN di kolom numerik diisi median kolom itu sendiri.'),
    ref: R`def isi_median(df):
    return df.fillna(df.median(numeric_only=True))`,
    prelude: DATA,
    tests: R`
@test("Tidak ada missing value tersisa")
def _():
    assert isi_median(DF_AIR).isna().sum().sum() == 0

@test("Diisi dengan median, bukan mean")
def _():
    r = isi_median(DF_AIR)
    baris = DF_AIR["Sulfate"].isna()
    assert close(float(r.loc[baris, "Sulfate"].iloc[0]), float(DF_AIR["Sulfate"].median()))
`,
    panduan: ['Hitung median tiap kolom angka.', 'Berikan Series median ke `fillna`.'],
  }),
  taskPy({
    id: 'py-alur-2-4', title: 'Cleaning: batas outlier IQR', minutes: 14, pkgs: SK, kasus: KASUS,
    fungsi: ['batas_iqr'],
    materiTask: [
      ...tujuan('Memahami kuartil dan IQR.', 'Menghitung batas bawah dan atas outlier ala boxplot.'),
      h('Kuartil dan IQR'),
      p('Q1 (kuartil pertama, persentil 25) adalah nilai yang 25% data berada di bawahnya; Q3 adalah persentil 75. **IQR** (Interquartile Range) = Q3 − Q1, yaitu lebar "kotak" pada boxplot yang memuat 50% data tengah. Aturan Tukey menyebut nilai di luar `[Q1 − 1,5·IQR, Q3 + 1,5·IQR]` sebagai outlier. Garis "kumis" boxplot berhenti tepat di batas ini.'),
      kode('quantile', R`import pandas as pd

s = pd.Series([1, 2, 3, 4, 5, 6, 7, 8, 100])
q1 = s.quantile(0.25)
q3 = s.quantile(0.75)
iqr = q3 - q1
print(q1, q3, iqr)
print(q1 - 1.5 * iqr, q3 + 1.5 * iqr)`),
      p('IQR dipakai karena **robust**: outlier tidak bisa menggeser Q1 dan Q3 terlalu jauh, berbeda dengan mean ± 3 standar deviasi yang ikut melebar saat ada outlier besar.'),
      info('Notebook kualitas air dan PESTA UNJ sama-sama memakai IQR untuk membersihkan outlier setelah melihat boxplot. Dalam praktik, outlier dicek dulu: salah ukur dibuang, kejadian langka yang nyata dipertahankan.'),
      ...ringkasan('IQR = Q3 − Q1.', 'Batas = Q1 − 1,5·IQR dan Q3 + 1,5·IQR.', '`Series.quantile(q)` menghitung persentil.'),
    ],
    brief: ['Buat `batas_iqr(s, k=1.5)` yang menerima Series dan mengembalikan tuple `(bawah, atas)` berupa float: `Q1 − k·IQR` dan `Q3 + k·IQR`.'],
    hints: ['`q1 = s.quantile(0.25)`, `q3 = s.quantile(0.75)`', 'Bungkus dengan `float(...)`.'],
    starter: komentar('Task: Cleaning (batas IQR)', '', 'Tulis function batas_iqr(s, k=1.5) yang:', '1. menghitung Q1 (persentil 25) dan Q3 (persentil 75) dari Series s,', '2. menghitung IQR = Q3 - Q1,', '3. mengembalikan tuple (Q1 - k * IQR, Q3 + k * IQR) sebagai float.'),
    ref: R`def batas_iqr(s, k=1.5):
    q1 = s.quantile(0.25)
    q3 = s.quantile(0.75)
    iqr = q3 - q1
    return float(q1 - k * iqr), float(q3 + k * iqr)`,
    prelude: DATA,
    tests: R`
@test("Contoh kecil")
def _():
    b, a = batas_iqr(pd.Series([1, 2, 3, 4, 5, 6, 7, 8, 100]))
    assert close(b, -3.0) and close(a, 13.0), (b, a)

@test("Parameter k dan type float")
def _():
    r = batas_iqr(DF_AIR["Solids"], k=3)
    q1, q3 = DF_AIR["Solids"].quantile([0.25, 0.75])
    assert close(r[1], q3 + 3 * (q3 - q1)) and type(r[0]) is float
`,
    panduan: ['Hitung dua kuartil.', 'Hitung IQR.', 'Kembalikan tuple dua float.'],
  }),
  taskPy({
    id: 'py-alur-2-5', title: 'Cleaning: buang outlier', minutes: 15, pkgs: SK, kasus: KASUS,
    fungsi: ['batas_iqr', 'buang_outlier'],
    materiTask: [
      ...tujuan('Menyaring baris dengan mask gabungan banyak kolom.', 'Memakai function yang sudah dibuat sebagai bagian function lain.'),
      h('Outlier di banyak kolom'),
      p('Untuk membuang outlier di beberapa kolom sekaligus, kita membangun satu mask "baris ini aman" yang dimulai dari semua True, lalu di-**and**-kan dengan syarat tiap kolom memakai augmented assignment `aman &= syarat` (singkatan `aman = aman & syarat`). Baris yang lolos semua syarat dipertahankan.'),
      kode('Mask gabungan', R`import pandas as pd

df = pd.DataFrame({"a": [1, 2, 50, 3], "b": [5, 500, 6, 7]})
aman = pd.Series(True, index=df.index)
aman &= df["a"].between(0, 10)
aman &= df["b"].between(0, 100)
print(df[aman].reset_index(drop=True))`),
      p('`s.between(bawah, atas)` bernilai True bila `bawah <= nilai <= atas` (inklusif). `NaN` menghasilkan False, jadi pastikan imputasi sudah dilakukan sebelum membuang outlier, atau baris kosong ikut terbuang.'),
      p('Di task ini kamu menulis ulang `batas_iqr` (dari task sebelumnya) lalu memakainya di dalam `buang_outlier`. Memecah pekerjaan menjadi function kecil yang bisa diuji sendiri adalah kebiasaan inti analis data.'),
      awas('Membuang outlier selalu mengurangi data. Laporkan berapa baris yang hilang, dan jangan pernah membuang outlier dari **test set**: di dunia nyata model tetap akan bertemu nilai ekstrem.'),
      ...ringkasan('Mask gabungan dimulai dari True lalu di-`&`.', '`between` inklusif dan menolak NaN.', 'Function kecil dirangkai menjadi langkah yang lebih besar.'),
    ],
    brief: ['Tulis lagi `batas_iqr(s, k=1.5)` seperti task sebelumnya.', 'Buat `buang_outlier(df, kolom, k=1.5)` yang mengembalikan baris yang **semua** nilainya pada kolom-kolom `kolom` (list) berada di dalam batas IQR masing-masing (inklusif), dengan index 0..n-1.'],
    hints: ['`aman = pd.Series(True, index=df.index)`', '`aman &= df[k].between(bawah, atas)`'],
    starter: komentar('Task: Cleaning (buang outlier)', '', '1. Tulis lagi function batas_iqr(s, k=1.5) dari task sebelumnya.', '', '2. Tulis function buang_outlier(df, kolom, k=1.5) yang:', '   - menerima list nama kolom,', '   - untuk setiap kolom menghitung batas IQR-nya,', '   - menyimpan hanya baris yang nilainya di dalam batas (inklusif) untuk', '     SEMUA kolom tersebut,', '   - mengembalikan hasilnya dengan index 0..n-1.'),
    ref: R`import pandas as pd


def batas_iqr(s, k=1.5):
    q1 = s.quantile(0.25)
    q3 = s.quantile(0.75)
    iqr = q3 - q1
    return float(q1 - k * iqr), float(q3 + k * iqr)


def buang_outlier(df, kolom, k=1.5):
    aman = pd.Series(True, index=df.index)
    for nama in kolom:
        bawah, atas = batas_iqr(df[nama], k)
        aman &= df[nama].between(bawah, atas)
    return df[aman].reset_index(drop=True)`,
    prelude: DATA,
    tests: R`
@test("Outlier Solids terbuang")
def _():
    r = buang_outlier(DF_BERSIH, ["Solids"])
    assert r["Solids"].max() < 90000 and len(r) < len(DF_BERSIH)

@test("Semua kolom dicek")
def _():
    df = pd.DataFrame({"a": [1, 2, 3, 4, 5, 6, 7, 8, 100], "b": [1] * 8 + [2]})
    assert len(buang_outlier(df, ["a"])) == 8
    assert len(buang_outlier(df, ["a", "b"])) == 8
    df2 = pd.DataFrame({"a": [1, 2, 3, 4, 5, 6, 7, 8, 9], "b": [1, 2, 3, 4, 5, 6, 7, 8, 90]})
    assert len(buang_outlier(df2, ["a", "b"])) == 8

@test("Index rapi")
def _():
    r = buang_outlier(DF_BERSIH, ["Solids", "Hardness"])
    assert list(r.index) == list(range(len(r)))
`,
    panduan: ['Salin `batas_iqr` dari task sebelumnya.', 'Mulai mask dari Series True.', 'Loop kolom: hitung batas, gabungkan dengan `between`.', 'Saring dan rapikan index.'],
  }),
];

// ───────────────────────── Materi 3: EDA ─────────────────────────

const M3: Task[] = [
  taskPy({
    id: 'py-alur-3-1', title: 'EDA: statistik deskriptif', minutes: 12, pkgs: SK, kasus: KASUS,
    fungsi: ['statistik'],
    materiTask: [
      ...tujuan('Memahami tujuan Exploratory Data Analysis.', 'Membaca hasil `describe()` dan mengambil bagian yang perlu.', 'Mengenali skewness dari selisih mean dan median.'),
      h('Apa itu EDA'),
      p('Exploratory Data Analysis (EDA) adalah tahap **mengenal data** setelah bersih: bagaimana distribusi tiap fitur, apakah kelas target seimbang, fitur mana yang berbeda antara kelas, dan fitur mana yang saling berkorelasi. EDA menjawab pertanyaan bisnis pertama ("faktor apa yang membedakan?") dan memandu keputusan modeling (perlu scaling? perlu menangani imbalance? ada fitur redundan?).'),
      p('Langkah pertama EDA hampir selalu `df.describe()`: count, mean, std, min, kuartil, dan max untuk setiap kolom angka. Transpose (`.T`) membuatnya lebih mudah dibaca: satu baris per kolom.'),
      kode('describe().T', R`import pandas as pd

df = pd.DataFrame({"a": [1, 2, 3, 4, 100], "b": [5, 6, 7, 8, 9]})
ringkas = df.describe().T
print(ringkas)
print(ringkas[["mean", "50%", "std"]])`),
      tabel(['Tanda di describe', 'Artinya'], ['mean jauh di atas 50% (median)', 'distribusi miring ke kanan, ada nilai besar'], ['std sangat besar dibanding mean', 'sebaran lebar atau ada outlier'], ['min/max di luar akal', 'masih ada nilai tidak valid'], ['count berbeda antar kolom', 'masih ada missing value']),
      p('Kolom persentil di hasil `describe` bernama string `"50%"`, bukan angka. Memilih beberapa kolom dilakukan dengan list nama: `ringkas[["mean", "50%"]]`.'),
      ...ringkasan('EDA = mengenal data untuk menjawab pertanyaan dan memandu modeling.', '`describe().T` = satu baris per fitur.', 'Bandingkan mean dan median untuk melihat skew.'),
    ],
    brief: ['Buat `statistik(df)` yang mengembalikan DataFrame hasil `describe()` yang di-transpose, hanya dengan kolom `mean`, `50%`, `std`, `min`, `max` (urutan ini), dibulatkan 2 desimal.'],
    hints: ['`df.describe().T[["mean", "50%", "std", "min", "max"]].round(2)`'],
    starter: komentar('Task: EDA (statistik deskriptif)', '', 'Tulis function statistik(df) yang:', '1. menghitung statistik deskriptif df dan men-transpose-nya', '   (satu baris per kolom),', '2. hanya mengambil kolom mean, 50%, std, min, max (urutan ini),', '3. membulatkan ke 2 desimal dan mengembalikannya.'),
    ref: R`def statistik(df):
    ringkas = df.describe().T
    return ringkas[["mean", "50%", "std", "min", "max"]].round(2)`,
    prelude: DATA,
    tests: R`
@test("Bentuk dan kolom")
def _():
    r = statistik(DF_BERSIH)
    assert list(r.columns) == ["mean", "50%", "std", "min", "max"]
    assert list(r.index) == list(DF_BERSIH.columns)

@test("Nilai dibulatkan")
def _():
    r = statistik(DF_BERSIH)
    assert r.loc["Solids", "mean"] == round(DF_BERSIH["Solids"].mean(), 2)
    assert r.loc["Solids", "mean"] > r.loc["Solids", "50%"], "Solids miring ke kanan"
`,
    panduan: ['Panggil `describe()` lalu `.T`.', 'Pilih lima kolom dengan list.', 'Bulatkan dengan `round(2)`.'],
  }),
  taskPy({
    id: 'py-alur-3-2', title: 'EDA: proporsi kelas target', minutes: 12, pkgs: SK, kasus: KASUS,
    fungsi: ['proporsi_kelas'],
    materiTask: [
      ...tujuan('Memeriksa keseimbangan kelas target.', 'Memakai `value_counts(normalize=True)`.', 'Memahami dampak imbalance pada metrik.'),
      h('Seimbangkah kelasnya?'),
      p('Sebelum modeling klasifikasi, selalu lihat proporsi kelas target. Jika 90% sumur tidak layak minum, model yang selalu menjawab "tidak layak" sudah 90% akurat padahal tidak berguna sama sekali. Inilah alasan kita memakai F1 **macro** dan melakukan split **bertingkat** (stratify).'),
      kode('value_counts', R`import pandas as pd

y = pd.Series([0, 0, 1, 0, 1, 0])
print(y.value_counts())
print(y.value_counts(normalize=True))
print(y.value_counts(normalize=True).sort_index())`),
      p('`normalize=True` mengubah hitungan menjadi proporsi (jumlahnya 1). Urutan default adalah dari yang terbanyak; `.sort_index()` mengurutkan berdasarkan label kelas (0, 1, ...) sehingga hasilnya stabil.'),
      tabel(['Rasio kelas minoritas', 'Status', 'Langkah'], ['≥ 40%', 'seimbang', 'cukup stratify'], ['10% sampai 40%', 'agak timpang', 'stratify + metrik macro / class_weight'], ['< 10%', 'sangat timpang', 'resampling (oversampling train), threshold tuning']),
      ...ringkasan('Selalu cek proporsi kelas sebelum modeling.', '`value_counts(normalize=True).sort_index()`.'),
    ],
    brief: ['Buat `proporsi_kelas(df, target="Potability")` yang mengembalikan Series proporsi (0–1) tiap kelas target, diurutkan berdasarkan label kelas, dibulatkan 3 desimal.'],
    hints: ['`df[target].value_counts(normalize=True).sort_index().round(3)`'],
    starter: komentar('Task: EDA (proporsi kelas)', '', 'Tulis function proporsi_kelas(df, target="Potability") yang', 'mengembalikan proporsi (0 sampai 1) tiap kelas pada kolom target,', 'diurutkan menurut label kelas, dibulatkan 3 desimal.'),
    ref: R`def proporsi_kelas(df, target="Potability"):
    proporsi = df[target].value_counts(normalize=True)
    return proporsi.sort_index().round(3)`,
    prelude: DATA,
    tests: R`
@test("Proporsi kelas air")
def _():
    r = proporsi_kelas(DF_BERSIH)
    assert list(r.index) == [0, 1] and close(float(r.sum()), 1.0, 1e-2)
    assert close(float(r[1]), round(DF_BERSIH["Potability"].mean(), 3))

@test("Target lain")
def _():
    df = pd.DataFrame({"k": ["b", "a", "a", "a"]})
    assert proporsi_kelas(df, "k").to_dict() == {"a": 0.75, "b": 0.25}
`,
    panduan: ['Ambil kolom target.', '`value_counts(normalize=True)`.', 'Urutkan index dan bulatkan.'],
  }),
  taskPy({
    id: 'py-alur-3-3', title: 'EDA: rata-rata per kelas', minutes: 12, pkgs: SK, kasus: KASUS,
    fungsi: ['beda_per_kelas'],
    materiTask: [
      ...tujuan('Membandingkan fitur antar-kelas dengan `groupby`.', 'Mengukur seberapa jauh dua kelas berbeda.'),
      h('Fitur mana yang membedakan kelas?'),
      p('Pertanyaan bisnis pertama kita ("faktor apa yang membedakan air layak dan tidak layak?") bisa dijawab awal dengan membandingkan rata-rata tiap fitur per kelas. `df.groupby(target).mean()` menghasilkan satu baris per kelas.'),
      kode('groupby per kelas', R`import pandas as pd

df = pd.DataFrame({"kelas": [0, 0, 1, 1], "x": [1.0, 3.0, 7.0, 9.0], "z": [5.0, 5.0, 5.2, 4.8]})
per_kelas = df.groupby("kelas").mean()
print(per_kelas)
selisih = per_kelas.loc[1] - per_kelas.loc[0]
print(selisih / df[["x", "z"]].std())`),
      p('Selisih mentah sulit dibandingkan antarfitur karena satuannya berbeda (Solids ribuan, pH belasan). Bagi dengan standar deviasi fitur agar selisih menjadi "berapa standar deviasi" (mirip effect size). Lalu urutkan berdasarkan nilai **absolut** supaya selisih negatif yang besar juga naik ke atas.'),
      kode('Urut berdasarkan nilai absolut', R`import pandas as pd

s = pd.Series({"a": 0.2, "b": -0.9, "c": 0.5})
print(s.reindex(s.abs().sort_values(ascending=False).index))`),
      info('Rata-rata hanya satu sisi cerita. Di notebook, lanjutkan dengan boxplot per kelas (`sns.boxplot(x=target, y=fitur, data=df)`) untuk melihat sebaran, bukan hanya pusatnya. pH di data ini contohnya: kelas layak berkumpul di dekat 7, kelas tidak layak tersebar ke dua sisi, sehingga rata-ratanya bisa mirip.'),
      ...ringkasan('`groupby(target).mean()` membandingkan kelas.', 'Standarkan selisih dengan std agar sebanding.', 'Urutkan berdasarkan `abs()`.'),
    ],
    brief: ['Buat `beda_per_kelas(df, target="Potability")` untuk target biner 0/1: hitung (rata-rata kelas 1 − rata-rata kelas 0) / std fitur, untuk setiap fitur selain target. Kembalikan Series yang diurutkan dari nilai **absolut** terbesar, dibulatkan 3 desimal.'],
    hints: ['`per = df.groupby(target).mean()`', '`fitur = df.drop(columns=target)`', '`s.reindex(s.abs().sort_values(ascending=False).index)`'],
    starter: komentar('Task: EDA (beda per kelas)', '', 'Tulis function beda_per_kelas(df, target="Potability") yang:', '1. menghitung rata-rata setiap fitur per kelas (groupby),', '2. menghitung (rata kelas 1 - rata kelas 0) / std fitur,', '3. mengurutkan dari nilai absolut terbesar,', '4. membulatkan 3 desimal dan mengembalikan Series.', 'Kolom target tidak ikut dihitung.'),
    ref: R`def beda_per_kelas(df, target="Potability"):
    fitur = df.drop(columns=target)
    per_kelas = df.groupby(target).mean()
    beda = (per_kelas.loc[1] - per_kelas.loc[0]) / fitur.std()
    urut = beda.abs().sort_values(ascending=False).index
    return beda.reindex(urut).round(3)`,
    prelude: DATA,
    tests: R`
@test("Semua fitur, tanpa target")
def _():
    r = beda_per_kelas(DF_BERSIH)
    assert set(r.index) == set(FITUR)

@test("Urut menurut nilai absolut")
def _():
    r = beda_per_kelas(DF_BERSIH)
    assert list(r.abs()) == sorted(r.abs(), reverse=True)
    assert r.index[0] == "Sulfate", r.index[0]

@test("Contoh kecil")
def _():
    df = pd.DataFrame({"y": [0, 0, 1, 1], "a": [1.0, 3.0, 7.0, 9.0], "b": [5.0, 5.0, 4.0, 4.0]})
    r = beda_per_kelas(df, "y")
    assert list(r.index) == ["b", "a"] and r["b"] < 0 < r["a"]
`,
    panduan: ['Pisahkan fitur dari target untuk menghitung std.', 'Groupby target dan ambil mean.', 'Hitung selisih terstandar.', 'Urutkan menurut nilai absolut, bulatkan.'],
  }),
  taskPy({
    id: 'py-alur-3-4', title: 'EDA: korelasi dengan target', minutes: 12, pkgs: SK, kasus: KASUS,
    fungsi: ['korelasi_target'],
    materiTask: [
      ...tujuan('Membedakan korelasi Pearson dan Spearman.', 'Mengambil kolom korelasi terhadap target.'),
      h('Korelasi'),
      p('Korelasi mengukur seberapa kuat dua variable bergerak bersama, dari −1 (berlawanan sempurna) sampai 1 (searah sempurna). **Pearson** mengukur hubungan *linear* dan sensitif terhadap outlier. **Spearman** menghitung korelasi atas *peringkat* data, jadi menangkap hubungan monoton (naik terus walau tidak lurus) dan lebih tahan outlier. Notebook PESTA UNJ memakai Spearman karena alasan ini.'),
      kode('corr dengan metode berbeda', R`import pandas as pd

df = pd.DataFrame({"x": [1, 2, 3, 4, 5], "y": [1, 4, 9, 16, 200]})
print(df.corr(method="pearson").loc["x", "y"])
print(df.corr(method="spearman").loc["x", "y"])`),
      p('`df.corr(method=...)` menghasilkan matriks korelasi. Kolom target dari matriks itu adalah korelasi setiap fitur dengan target. Buang baris target sendiri (korelasinya pasti 1) dengan `.drop(target)`.'),
      awas('Korelasi mendekati 0 **tidak** berarti fitur tidak berguna. pH di data air berhubungan dengan kelayakan secara non-monoton (terlalu asam dan terlalu basa sama-sama buruk), sehingga korelasinya kecil. Model pohon tetap bisa memanfaatkannya. Inilah alasan EDA memakai beberapa sudut pandang.'),
      ...ringkasan('Pearson = linear; Spearman = monoton, tahan outlier.', '`df.corr(method)[target].drop(target)`.', 'Korelasi kecil bukan bukti fitur tidak berguna.'),
    ],
    brief: ['Buat `korelasi_target(df, target="Potability", metode="spearman")` yang mengembalikan Series korelasi setiap fitur dengan target (tanpa target sendiri), diurutkan dari nilai absolut terbesar, dibulatkan 3 desimal.'],
    hints: ['`kor = df.corr(method=metode)[target].drop(target)`', 'Urutkan memakai `kor.abs()`.'],
    starter: komentar('Task: EDA (korelasi dengan target)', '', 'Tulis function korelasi_target(df, target="Potability", metode="spearman")', 'yang mengembalikan korelasi setiap fitur terhadap target:', '- pakai metode korelasi dari parameter metode,', '- buang baris target itu sendiri,', '- urutkan dari nilai absolut terbesar, bulatkan 3 desimal.'),
    ref: R`def korelasi_target(df, target="Potability", metode="spearman"):
    kor = df.corr(method=metode)[target].drop(target)
    urut = kor.abs().sort_values(ascending=False).index
    return kor.reindex(urut).round(3)`,
    prelude: DATA,
    tests: R`
@test("Fitur & urutan")
def _():
    r = korelasi_target(DF_BERSIH)
    assert "Potability" not in r.index and len(r) == 9
    assert list(r.abs()) == sorted(r.abs(), reverse=True)

@test("Metode dipakai")
def _():
    s = korelasi_target(DF_BERSIH)
    p = korelasi_target(DF_BERSIH, metode="pearson")
    assert close(float(s["Solids"]), round(DF_BERSIH.corr(method="spearman").loc["Solids", "Potability"], 3))
    assert not s.equals(p)
`,
    panduan: ['Hitung matriks korelasi dengan metode dari parameter.', 'Ambil kolom target, buang baris target.', 'Urutkan dengan nilai absolut, bulatkan.'],
  }),
  taskPy({
    id: 'py-alur-3-5', title: 'EDA: multikolinearitas', minutes: 15, pkgs: SK, kasus: KASUS,
    fungsi: ['pasangan_berkorelasi'],
    materiTask: [
      ...tujuan('Mendeteksi pasangan fitur yang saling berkorelasi tinggi.', 'Menelusuri segitiga atas matriks korelasi dengan dua loop.'),
      h('Fitur kembar'),
      p('Dua fitur yang berkorelasi sangat tinggi (misalnya |r| ≥ 0,8) membawa informasi yang hampir sama. Ini disebut **multikolinearitas**. Untuk model linear, koefisiennya jadi tidak stabil dan sulit ditafsirkan; untuk semua model, fitur kembar menambah kerumitan tanpa menambah informasi. Notebook data_exploration dan PESTA UNJ menampilkan heatmap korelasi untuk menemukan pasangan seperti ini.'),
      p('Matriks korelasi simetris (r(a,b) = r(b,a)) dan diagonalnya 1. Jadi cukup periksa **segitiga atas**: untuk kolom ke-i, bandingkan hanya dengan kolom ke-j di mana j > i.'),
      kode('Menelusuri segitiga atas', R`kolom = ["a", "b", "c", "d"]
for i in range(len(kolom)):
    for j in range(i + 1, len(kolom)):
        print(kolom[i], kolom[j])`),
      p('Nilai di matriks diambil dengan `kor.loc[baris, kolom]` atau `kor.iloc[i, j]`. Ubah ke `float` dan bulatkan sebelum disimpan ke list.'),
      tabel(['|r|', 'Interpretasi umum'], ['< 0,3', 'lemah'], ['0,3 sampai 0,7', 'sedang'], ['≥ 0,7', 'kuat; ≥ 0,8 sering dianggap redundan']),
      ...ringkasan('Multikolinearitas = fitur saling berkorelasi tinggi.', 'Periksa segitiga atas: `range(i + 1, n)`.'),
    ],
    brief: ['Buat `pasangan_berkorelasi(df, ambang=0.8)` yang mengembalikan list tuple `(fitur_a, fitur_b, r)` untuk setiap pasangan kolom (a sebelum b sesuai urutan kolom) dengan |korelasi Pearson| ≥ ambang. `r` dibulatkan 3 desimal (float). Urutan hasil mengikuti urutan penelusuran.'],
    hints: ['`kor = df.corr()`', 'Dua loop: `for j in range(i + 1, len(kolom))`'],
    starter: komentar('Task: EDA (multikolinearitas)', '', 'Tulis function pasangan_berkorelasi(df, ambang=0.8) yang:', '1. menghitung matriks korelasi Pearson,', '2. menelusuri setiap pasangan kolom (i, j) dengan j > i,', '3. menyimpan tuple (nama_i, nama_j, r) bila |r| >= ambang,', '   r dibulatkan 3 desimal sebagai float,', '4. mengembalikan list tuple itu.'),
    ref: R`def pasangan_berkorelasi(df, ambang=0.8):
    kor = df.corr()
    kolom = list(kor.columns)
    hasil = []
    for i in range(len(kolom)):
        for j in range(i + 1, len(kolom)):
            r = float(kor.iloc[i, j])
            if abs(r) >= ambang:
                hasil.append((kolom[i], kolom[j], round(r, 3)))
    return hasil`,
    prelude: DATA,
    tests: R`
@test("Data air tidak punya fitur kembar")
def _():
    assert pasangan_berkorelasi(DF_BERSIH) == []

@test("Mendeteksi pasangan")
def _():
    rng = np.random.default_rng(1)
    a = rng.normal(size=200)
    df = pd.DataFrame({"a": a, "b": 2 * a + rng.normal(0, 0.1, 200), "c": rng.normal(size=200), "d": -a})
    r = pasangan_berkorelasi(df)
    assert [(x, y) for x, y, _ in r] == [("a", "b"), ("a", "d"), ("b", "d")]
    assert r[1][2] == -1.0 and type(r[0][2]) is float
`,
    panduan: ['Hitung matriks korelasi.', 'Dua loop atas index kolom, j mulai dari i + 1.', 'Cek nilai absolut terhadap ambang, simpan tuple.'],
  }),
];

// ───────────────────────── Materi 4: split & preprocessing tanpa leakage ─────────────────────────

const M4: Task[] = [
  taskPy({
    id: 'py-alur-4-1', title: 'Split: fitur dan target', minutes: 10, pkgs: SK, kasus: KASUS,
    fungsi: ['pisah_fitur_target'],
    materiTask: [
      ...tujuan('Memahami konvensi `X` dan `y`.', 'Memisahkan fitur dan target dengan `drop` dan indexing kolom.'),
      h('X dan y'),
      p('Semua model scikit-learn mengikuti konvensi yang sama: `X` = tabel fitur (2 dimensi: baris = sampel, kolom = fitur), `y` = target (1 dimensi). Nama `X` huruf besar mengikuti notasi matematika untuk matriks; PEP 8 mengizinkannya untuk nama bergaya matematika seperti ini.'),
      kode('Memisahkan', R`import pandas as pd

df = pd.DataFrame({"luas": [36, 45, 60], "kamar": [2, 2, 3], "harga": [300, 410, 560]})
X = df.drop(columns="harga")
y = df["harga"]
print(X.shape, y.shape)`),
      p('`df.drop(columns=...)` mengembalikan DataFrame baru tanpa kolom itu, jadi df asli aman. `df[kolom]` dengan satu nama menghasilkan Series (1 dimensi), cocok untuk y.'),
      awas('Jangan ikutkan kolom yang tidak akan tersedia saat prediksi (misalnya "hasil uji lanjutan") ke dalam X. Kolom seperti itu adalah data leakage yang membuat skor terlihat hebat tetapi gagal di dunia nyata.'),
      ...ringkasan('X 2 dimensi, y 1 dimensi.', '`df.drop(columns=target)` dan `df[target]`.'),
    ],
    brief: ['Buat `pisah_fitur_target(df, target="Potability")` yang mengembalikan tuple `(X, y)`: X = DataFrame semua kolom kecuali target, y = Series target.'],
    hints: ['`return df.drop(columns=target), df[target]`'],
    starter: komentar('Task: Split (fitur & target)', '', 'Tulis function pisah_fitur_target(df, target="Potability") yang', 'mengembalikan tuple (X, y):', '- X: DataFrame semua kolom selain target', '- y: Series kolom target'),
    ref: R`def pisah_fitur_target(df, target="Potability"):
    X = df.drop(columns=target)
    y = df[target]
    return X, y`,
    prelude: DATA,
    tests: R`
@test("Bentuk X dan y")
def _():
    X, y = pisah_fitur_target(DF_BERSIH)
    assert X.shape == (420, 9) and y.shape == (420,)
    assert "Potability" not in X.columns and y.name == "Potability"

@test("df asli utuh")
def _():
    salin = DF_BERSIH.copy()
    pisah_fitur_target(salin)
    assert "Potability" in salin.columns
`,
    panduan: ['Buang kolom target untuk X.', 'Ambil kolom target untuk y.', 'Kembalikan keduanya.'],
  }),
  taskPy({
    id: 'py-alur-4-2', title: 'Split: train dan test bertingkat', minutes: 12, pkgs: SK, kasus: KASUS,
    fungsi: ['bagi_data'],
    materiTask: [
      ...tujuan('Memahami mengapa data dibagi train dan test.', 'Memakai `train_test_split` dengan `stratify` dan `random_state`.'),
      h('Mengapa perlu test set'),
      p('Model selalu terlihat bagus pada data yang dipakai untuk melatihnya. Yang ingin kita ketahui adalah performa pada data **baru**. Karena itu sebagian data disisihkan sebagai **test set** dan tidak disentuh sampai evaluasi akhir. Rasio umum: 80% train, 20% test (dipakai di notebook kualitas air: `test_size=0.2, random_state=0`).'),
      kode('train_test_split', R`from sklearn.model_selection import train_test_split
import numpy as np

X = np.arange(20).reshape(10, 2)
y = np.array([0, 0, 0, 0, 0, 0, 1, 1, 1, 1])
X_latih, X_uji, y_latih, y_uji = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=0
)
print(y_latih, y_uji)`),
      tabel(['Parameter', 'Fungsi'], ['`test_size=0.2`', '20% data untuk test'], ['`stratify=y`', 'proporsi kelas di train dan test sama dengan data asli'], ['`random_state=0`', 'pengacakan bisa diulang persis (reproducible)'], ['`shuffle=True` (default)', 'data diacak sebelum dibagi']),
      p('Urutan keluaran selalu `X_latih, X_uji, y_latih, y_uji`. Salah urutan adalah bug yang sering terjadi dan sulit dilacak.'),
      awas('Untuk data deret waktu (seperti ventilator atau penjualan bulanan), jangan acak: test harus berasal dari periode **setelah** train.'),
      ...ringkasan('Test set = data yang tidak dilihat selama training.', 'Gunakan `stratify=y` untuk klasifikasi.', 'Set `random_state` agar reproducible.'),
    ],
    brief: ['Buat `bagi_data(X, y, uji=0.2, seed=0)` yang mengembalikan `(X_latih, X_uji, y_latih, y_uji)` dari `train_test_split` dengan proporsi test `uji`, stratify berdasarkan y, dan `random_state=seed`.'],
    hints: ['`train_test_split(X, y, test_size=uji, stratify=y, random_state=seed)`'],
    starter: komentar('Task: Split (train/test)', '', 'Tulis function bagi_data(X, y, uji=0.2, seed=0) yang membagi data', 'menjadi (X_latih, X_uji, y_latih, y_uji) dengan train_test_split:', '- proporsi test = uji', '- bertingkat (stratify) menurut y', '- random_state = seed'),
    ref: R`from sklearn.model_selection import train_test_split


def bagi_data(X, y, uji=0.2, seed=0):
    return train_test_split(X, y, test_size=uji, stratify=y, random_state=seed)`,
    prelude: DATA,
    tests: R`
@test("Ukuran 80/20")
def _():
    a = bagi_data(X_AIR, Y_AIR)
    assert len(a[0]) == 336 and len(a[1]) == 84

@test("Bertingkat dan reproducible")
def _():
    a = bagi_data(X_AIR, Y_AIR)
    b = bagi_data(X_AIR, Y_AIR)
    assert abs(a[3].mean() - Y_AIR.mean()) < 0.01, "pakai stratify=y"
    assert list(a[1].index) == list(b[1].index), "pakai random_state=seed"
    c = bagi_data(X_AIR, Y_AIR, seed=1)
    assert list(a[1].index) != list(c[1].index)
`,
    panduan: ['Import `train_test_split`.', 'Teruskan parameter function ke argumen yang sesuai.'],
  }),
  taskPy({
    id: 'py-alur-4-3', title: 'Preprocessing tanpa data leakage', minutes: 15, pkgs: SK, kasus: KASUS,
    fungsi: ['siapkan_tanpa_bocor'],
    materiTask: [
      ...tujuan('Memahami data leakage pada preprocessing.', 'Memakai pola `fit` di train lalu `transform` di train dan test.', 'Memakai `SimpleImputer` dan `StandardScaler`.'),
      h('Data leakage pada preprocessing'),
      p('Imputer dan scaler **belajar** sesuatu dari data: imputer belajar median, scaler belajar mean dan standar deviasi. Jika mereka belajar dari seluruh data (termasuk test), informasi test bocor ke proses training. Efeknya kecil di data ini, tetapi pada data kecil atau data deret waktu skornya bisa sangat menyesatkan. Aturannya sederhana: **semua yang belajar dari data hanya boleh di-`fit` pada train**.'),
      kode('fit di train, transform di keduanya', R`import numpy as np
from sklearn.preprocessing import StandardScaler

latih = np.array([[1.0], [2.0], [3.0]])
uji = np.array([[10.0]])
skala = StandardScaler()
latih_s = skala.fit_transform(latih)
uji_s = skala.transform(uji)
print(skala.mean_, latih_s.ravel(), uji_s.ravel())`),
      tabel(['Method', 'Dipakai di', 'Arti'], ['`fit(X)`', 'train', 'pelajari statistik'], ['`transform(X)`', 'train & test', 'terapkan statistik yang sudah dipelajari'], ['`fit_transform(X)`', 'train', 'singkatan fit lalu transform']),
      p('`SimpleImputer(strategy="median")` dari `sklearn.impute` mengisi NaN dengan median **train**. `StandardScaler` mengubah setiap fitur menjadi z-score `(x − mean) / std` sehingga fitur bersatuan ribuan (Solids) tidak mendominasi fitur bersatuan kecil (pH) pada model berbasis jarak seperti KNN.'),
      awas('Jangan pernah memanggil `fit` atau `fit_transform` pada X_uji.'),
      ...ringkasan('Fit hanya di train.', 'Transform train dan test dengan objek yang sama.', 'Imputasi dulu, baru scaling.'),
    ],
    brief: ['Buat `siapkan_tanpa_bocor(X_latih, X_uji)` yang: (1) mengisi NaN dengan median **train** (`SimpleImputer`), (2) melakukan standardisasi dengan `StandardScaler` yang di-fit pada train. Kembalikan tuple dua numpy array `(latih_siap, uji_siap)`.'],
    hints: ['`imputer = SimpleImputer(strategy="median")`', '`a = imputer.fit_transform(X_latih)`, `b = imputer.transform(X_uji)`', 'Lakukan hal yang sama dengan `StandardScaler()` pada a dan b.'],
    starter: komentar('Task: Preprocessing tanpa data leakage', '', 'Tulis function siapkan_tanpa_bocor(X_latih, X_uji) yang:', '1. membuat SimpleImputer dengan strategi median,', '   fit di X_latih, lalu transform X_latih dan X_uji,', '2. membuat StandardScaler, fit di hasil train, transform keduanya,', '3. mengembalikan tuple (latih_siap, uji_siap).', 'Jangan pernah fit di data uji.'),
    ref: R`from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler


def siapkan_tanpa_bocor(X_latih, X_uji):
    imputer = SimpleImputer(strategy="median")
    latih = imputer.fit_transform(X_latih)
    uji = imputer.transform(X_uji)
    skala = StandardScaler()
    return skala.fit_transform(latih), skala.transform(uji)`,
    prelude: DATA,
    tests: R`
_X = DF_AIR.drop_duplicates()[FITUR]
_XL, _XU = _X.iloc[:300], _X.iloc[300:]

@test("Tanpa NaN, train ter-standardisasi")
def _():
    a, b = siapkan_tanpa_bocor(_XL, _XU)
    assert not np.isnan(a).any() and not np.isnan(b).any()
    assert np.allclose(a.mean(axis=0), 0, atol=1e-6) and np.allclose(a.std(axis=0), 1, atol=1e-6)

@test("Statistik hanya dari train")
def _():
    a, b = siapkan_tanpa_bocor(_XL, _XU)
    med = _XL["Sulfate"].median()
    isi = (med - _XL["Sulfate"].fillna(med).mean()) / _XL["Sulfate"].fillna(med).std(ddof=0)
    j = _XU.columns.get_loc("Sulfate")
    kosong = _XU["Sulfate"].isna().to_numpy()
    assert np.allclose(b[kosong, j], isi), "NaN uji harus diisi median TRAIN"
    assert abs(b.mean(axis=0)).max() > 1e-3, "jangan fit scaler di data uji"
`,
    panduan: ['Buat imputer, fit_transform train, transform test.', 'Buat scaler, fit_transform hasil train, transform hasil test.', 'Kembalikan tuple.'],
  }),
  taskPy({
    id: 'py-alur-4-4', title: 'Oversampling hanya di train', minutes: 15, pkgs: SK, kasus: KASUS,
    fungsi: ['oversample'],
    materiTask: [
      ...tujuan('Menyeimbangkan kelas dengan random oversampling.', 'Memahami mengapa resampling hanya untuk train.', 'Memakai `sklearn.utils.resample`, `idxmax()`, dan `idxmin()`.'),
      h('Random oversampling'),
      p('Notebook kualitas air memakai `RandomOverSampler` dari library imbalanced-learn: sampel kelas minoritas diambil ulang **dengan pengembalian** (with replacement) sampai jumlahnya sama dengan kelas mayoritas. Model jadi lebih "memperhatikan" kelas minoritas. Di Tempa, kita menulisnya sendiri dengan `sklearn.utils.resample`.'),
      kode('resample', R`import pandas as pd
from sklearn.utils import resample

minor = pd.DataFrame({"x": [1, 2]})
tambah = resample(minor, replace=True, n_samples=5, random_state=0)
print(tambah)`),
      p('Langkahnya: gabungkan X dan y sementara, pisahkan baris kelas mayoritas dan minoritas, resample minoritas sampai sebanyak mayoritas, lalu satukan lagi dengan `pd.concat` dan pecah kembali menjadi X dan y.'),
      kode('Menggabung X dan y sementara', R`import pandas as pd

X = pd.DataFrame({"a": [1, 2, 3]})
y = pd.Series([0, 0, 1], name="y")
gabung = X.assign(_target=y.to_numpy())
print(gabung)
print(gabung["_target"].value_counts().idxmax())`),
      awas('Oversampling **hanya** untuk train. Jika dilakukan sebelum split, salinan sampel yang sama bisa berada di train dan test sekaligus: data leakage yang membuat recall kelas minoritas terlihat jauh lebih bagus daripada kenyataannya.'),
      ...ringkasan('Oversampling = ambil ulang kelas minoritas dengan pengembalian.', 'Dilakukan setelah split, hanya pada train.', '`value_counts().idxmax()` memberi kelas mayoritas.'),
    ],
    brief: ['Buat `oversample(X_latih, y_latih, seed=0)` untuk target biner: resample (dengan pengembalian, `random_state=seed`) baris kelas minoritas sampai jumlahnya sama dengan kelas mayoritas. Kembalikan `(X_baru, y_baru)` (DataFrame dan Series) dengan index 0..n-1. Kolom X tidak boleh bertambah.'],
    hints: ['`gabung = X_latih.assign(_target=y_latih.to_numpy())`', '`mayor = hitung.idxmax()` dengan `hitung = gabung["_target"].value_counts()`', '`pd.concat([...], ignore_index=True)`'],
    starter: komentar('Task: Oversampling (train saja)', '', 'Tulis function oversample(X_latih, y_latih, seed=0) yang:', '1. menggabungkan X_latih dan y_latih sementara (kolom target sementara),', '2. menentukan kelas mayoritas dan minoritas,', '3. me-resample baris kelas minoritas dengan pengembalian', '   (sklearn.utils.resample, random_state=seed) sampai jumlahnya', '   sama dengan kelas mayoritas,', '4. menyatukan lagi lalu memisahkan menjadi X_baru dan y_baru,', '   index 0..n-1, kolom X sama seperti semula.'),
    ref: R`import pandas as pd
from sklearn.utils import resample


def oversample(X_latih, y_latih, seed=0):
    gabung = X_latih.assign(_target=y_latih.to_numpy())
    hitung = gabung["_target"].value_counts()
    mayor = gabung[gabung["_target"] == hitung.idxmax()]
    minor = gabung[gabung["_target"] == hitung.idxmin()]
    tambahan = resample(
        minor, replace=True, n_samples=len(mayor), random_state=seed
    )
    baru = pd.concat([mayor, tambahan], ignore_index=True)
    y_baru = baru["_target"].rename(y_latih.name)
    return baru.drop(columns="_target"), y_baru`,
    prelude: DATA,
    tests: R`
@test("Kelas menjadi seimbang")
def _():
    X, y = oversample(X_AIR, Y_AIR)
    hitung = y.value_counts()
    assert hitung[0] == hitung[1] == int((Y_AIR == 0).sum())

@test("Kolom & index rapi, reproducible")
def _():
    X, y = oversample(X_AIR, Y_AIR)
    X2, y2 = oversample(X_AIR, Y_AIR)
    assert list(X.columns) == list(X_AIR.columns) and list(X.index) == list(range(len(X)))
    assert X.equals(X2) and len(X) == len(y)

@test("Baris minoritas adalah salinan baris asli")
def _():
    X, y = oversample(X_AIR, Y_AIR)
    asli = set(map(tuple, X_AIR[Y_AIR == 1].round(4).to_numpy()))
    assert all(tuple(r) in asli for r in X[y.to_numpy() == 1].round(4).to_numpy())
`,
    panduan: ['Gabungkan X dan y.', 'Cari kelas mayoritas & minoritas dengan `value_counts`.', 'Resample minoritas sebanyak mayoritas.', 'Concat, lalu pisahkan kembali.'],
  }),
  taskPy({
    id: 'py-alur-4-5', title: 'Cross-validation bertingkat', minutes: 15, pkgs: SK, kasus: KASUS,
    fungsi: ['skor_cv'],
    materiTask: [
      ...tujuan('Memahami k-fold cross-validation.', 'Memakai `StratifiedKFold` dan `cross_val_score` dengan scoring `f1_macro`.'),
      h('Satu split bisa beruntung'),
      p('Skor dari satu train-test split bergantung pada keberuntungan pembagian. **K-fold cross-validation** membagi train menjadi k bagian (fold); model dilatih k kali, setiap kali satu fold menjadi data validasi dan sisanya train. Hasilnya k skor; rata-ratanya lebih stabil dan standar deviasinya menunjukkan seberapa goyah model.'),
      teks('5-fold', `fold:     1     2     3     4     5
iter 1: [val] [tr ] [tr ] [tr ] [tr ]
iter 2: [tr ] [val] [tr ] [tr ] [tr ]
iter 3: [tr ] [tr ] [val] [tr ] [tr ]
iter 4: [tr ] [tr ] [tr ] [val] [tr ]
iter 5: [tr ] [tr ] [tr ] [tr ] [val]`),
      kode('StratifiedKFold + cross_val_score', R`from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score

X, y = make_classification(n_samples=200, random_state=0)
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
skor = cross_val_score(LogisticRegression(), X, y, cv=cv, scoring="f1_macro")
print(skor.mean(), skor.std())`),
      p('`StratifiedKFold` menjaga proporsi kelas di setiap fold. `scoring="f1_macro"` menghitung F1 setiap kelas lalu merata-ratakannya tanpa bobot, sehingga kelas minoritas dihitung sama pentingnya. Notebook kualitas air memakai `cross_validate` dengan `precision_macro`, `recall_macro`, `f1_macro`.'),
      info('Cross-validation dilakukan pada **train** saja. Test set tetap disimpan untuk evaluasi akhir, satu kali.'),
      ...ringkasan('k-fold = k kali latih/validasi bergantian.', '`StratifiedKFold(shuffle=True, random_state=...)`.', 'Laporkan mean dan std.'),
    ],
    brief: ['Buat `skor_cv(model, X, y, k=5, seed=0)` yang menjalankan cross-validation `StratifiedKFold(n_splits=k, shuffle=True, random_state=seed)` dengan scoring `"f1_macro"`, lalu mengembalikan dict `{"rata": float, "std": float}` dibulatkan 4 desimal.'],
    hints: ['`skor = cross_val_score(model, X, y, cv=cv, scoring="f1_macro")`', '`round(float(skor.mean()), 4)`'],
    starter: komentar('Task: Cross-validation', '', 'Tulis function skor_cv(model, X, y, k=5, seed=0) yang:', '1. membuat StratifiedKFold dengan k fold, shuffle=True, random_state=seed,', '2. menjalankan cross_val_score dengan scoring "f1_macro",', '3. mengembalikan dict {"rata": ..., "std": ...} berupa float', '   yang dibulatkan 4 desimal.'),
    ref: R`from sklearn.model_selection import StratifiedKFold, cross_val_score


def skor_cv(model, X, y, k=5, seed=0):
    cv = StratifiedKFold(n_splits=k, shuffle=True, random_state=seed)
    skor = cross_val_score(model, X, y, cv=cv, scoring="f1_macro")
    return {"rata": round(float(skor.mean()), 4), "std": round(float(skor.std()), 4)}`,
    prelude: DATA,
    tests: R`
from sklearn.linear_model import LogisticRegression as _LR
from sklearn.model_selection import StratifiedKFold as _SKF, cross_val_score as _cvs
from sklearn.pipeline import make_pipeline as _mp
from sklearn.preprocessing import StandardScaler as _SS

@test("Sama dengan cross_val_score bertingkat")
def _():
    m = _mp(_SS(), _LR())
    r = skor_cv(m, X_AIR, Y_AIR)
    harap = _cvs(m, X_AIR, Y_AIR, cv=_SKF(5, shuffle=True, random_state=0), scoring="f1_macro")
    assert close(r["rata"], round(float(harap.mean()), 4)) and close(r["std"], round(float(harap.std()), 4))

@test("Parameter k & type")
def _():
    r = skor_cv(_mp(_SS(), _LR()), X_AIR, Y_AIR, k=3)
    assert set(r) == {"rata", "std"} and type(r["rata"]) is float and 0.5 < r["rata"] < 1
`,
    panduan: ['Buat objek StratifiedKFold.', 'Jalankan cross_val_score dengan scoring f1_macro.', 'Kembalikan mean & std dalam dict.'],
  }),
];

// ───────────────────────── Materi 5: training ─────────────────────────

const M5: Task[] = [
  taskPy({
    id: 'py-alur-5-1', title: 'Training: Pipeline', minutes: 14, pkgs: SK, kasus: KASUS,
    fungsi: ['buat_pipeline'],
    materiTask: [
      ...tujuan('Merangkai preprocessing dan model dalam satu `Pipeline`.', 'Memahami bagaimana Pipeline mencegah leakage di cross-validation.'),
      h('Pipeline'),
      p('Di Materi 4 kamu menulis fit-di-train secara manual. Masalahnya, cross-validation melatih model k kali dengan train yang berbeda-beda. Agar imputer dan scaler juga di-fit ulang di setiap fold, gabungkan semuanya dalam **Pipeline**. Pipeline berperilaku seperti satu model: `fit` menjalankan `fit_transform` setiap langkah lalu `fit` model terakhir; `predict` menjalankan `transform` lalu `predict`.'),
      kode('Pipeline bernama', R`from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

pipa = Pipeline([
    ("imputasi", SimpleImputer(strategy="median")),
    ("skala", StandardScaler()),
    ("model", LogisticRegression()),
])
print(pipa.named_steps["model"])
print(pipa.get_params()["model__C"])`),
      p('Setiap langkah diberi nama. Nama dipakai untuk mengakses langkah (`named_steps`) dan untuk menyetel hyperparameter dari luar dengan format `nama__parameter` (dua garis bawah), misalnya `model__max_depth`. Format ini yang nanti dipakai GridSearchCV. Notebook PESTA UNJ memakai pola yang sama: `Pipeline([("scaler", StandardScaler()), ("model", AdaBoostClassifier())])`.'),
      ...ringkasan('Pipeline = preprocessing + model sebagai satu estimator.', 'Nama langkah → `nama__param` untuk tuning.', 'Pipeline + cross-validation = tanpa leakage.'),
    ],
    brief: ['Buat `buat_pipeline(model)` yang mengembalikan `Pipeline` dengan tiga langkah bernama: `"imputasi"` (`SimpleImputer` median), `"skala"` (`StandardScaler`), dan `"model"` (model dari parameter).'],
    hints: ['`Pipeline([("imputasi", ...), ("skala", ...), ("model", model)])`'],
    starter: komentar('Task: Pipeline', '', 'Tulis function buat_pipeline(model) yang mengembalikan Pipeline', 'dengan tiga langkah bernama (urutan ini):', '  "imputasi" -> SimpleImputer strategi median', '  "skala"    -> StandardScaler', '  "model"    -> model dari parameter'),
    ref: R`from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler


def buat_pipeline(model):
    return Pipeline([
        ("imputasi", SimpleImputer(strategy="median")),
        ("skala", StandardScaler()),
        ("model", model),
    ])`,
    prelude: DATA,
    tests: R`
from sklearn.neighbors import KNeighborsClassifier as _KNN

@test("Tiga langkah bernama")
def _():
    p = buat_pipeline(_KNN())
    assert list(p.named_steps) == ["imputasi", "skala", "model"]
    assert p.named_steps["imputasi"].strategy == "median"

@test("Bisa fit pada data ber-NaN")
def _():
    X = DF_AIR.drop_duplicates()
    p = buat_pipeline(_KNN()).fit(X[FITUR], X["Potability"])
    assert p.score(X[FITUR], X["Potability"]) > 0.6
`,
    panduan: ['Import tiga kelas yang diperlukan.', 'Susun list tuple (nama, objek).', 'Kembalikan Pipeline.'],
  }),
  taskPy({
    id: 'py-alur-5-2', title: 'Training: beberapa model sekaligus', minutes: 15, pkgs: SK, kasus: KASUS,
    fungsi: ['buat_pipeline', 'kandidat_model'],
    materiTask: [
      ...tujuan('Menyiapkan beberapa kandidat model untuk dibandingkan.', 'Mengenal karakter Logistic Regression, KNN, Decision Tree, Random Forest.'),
      h('Jangan jatuh cinta pada satu model'),
      p('Tidak ada model yang selalu terbaik ("no free lunch"). Praktiknya, siapkan beberapa kandidat dari keluarga berbeda, latih dengan protokol yang sama, lalu bandingkan dengan cross-validation. Notebook kualitas air membandingkan Random Forest, KNN, dan XGBoost; notebook PESTA UNJ membandingkan Decision Tree, Random Forest, Gradient Boosting, AdaBoost, dan Extra Trees.'),
      tabel(['Model', 'Cara kerja singkat', 'Catatan'], ['`LogisticRegression`', 'garis/bidang pemisah linear + sigmoid', 'cepat, mudah ditafsirkan, butuh scaling'], ['`KNeighborsClassifier`', 'voting k tetangga terdekat', 'sangat bergantung pada scaling'], ['`DecisionTreeClassifier`', 'rangkaian pertanyaan if/else', 'mudah overfit'], ['`RandomForestClassifier`', 'rata-rata banyak pohon acak', 'kuat untuk data tabular, tahan outlier']),
      kode('Dict berisi model', R`from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier

kandidat = {
    "logistik": LogisticRegression(max_iter=1000),
    "pohon": DecisionTreeClassifier(random_state=0),
}
for nama, model in kandidat.items():
    print(nama, type(model).__name__)`),
      p('Menyimpan kandidat dalam dict `nama → pipeline` memudahkan langkah berikutnya: loop, latih, dan simpan skor dengan nama yang sama. Model yang punya unsur acak (pohon, forest) diberi `random_state` agar hasilnya bisa diulang.'),
      ...ringkasan('Bandingkan beberapa keluarga model.', 'Simpan kandidat dalam dict.', 'Beri `random_state` pada model acak.'),
    ],
    brief: ['Tulis lagi `buat_pipeline(model)` dari task sebelumnya.', 'Buat `kandidat_model(seed=0)` yang mengembalikan dict dengan key `"logistik"`, `"knn"`, `"pohon"`, `"forest"` → pipeline dari `LogisticRegression(max_iter=1000)`, `KNeighborsClassifier(n_neighbors=7)`, `DecisionTreeClassifier(max_depth=5, random_state=seed)`, `RandomForestClassifier(n_estimators=100, random_state=seed)`.'],
    hints: ['`{"logistik": buat_pipeline(LogisticRegression(max_iter=1000)), ...}`'],
    starter: komentar('Task: beberapa kandidat model', '', '1. Tulis lagi function buat_pipeline(model) dari task sebelumnya.', '', '2. Tulis function kandidat_model(seed=0) yang mengembalikan dict:', '   "logistik" -> pipeline LogisticRegression(max_iter=1000)', '   "knn"      -> pipeline KNeighborsClassifier(n_neighbors=7)', '   "pohon"    -> pipeline DecisionTreeClassifier(max_depth=5, random_state=seed)', '   "forest"   -> pipeline RandomForestClassifier(n_estimators=100,', '                 random_state=seed)'),
    ref: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier


def buat_pipeline(model):
    return Pipeline([
        ("imputasi", SimpleImputer(strategy="median")),
        ("skala", StandardScaler()),
        ("model", model),
    ])


def kandidat_model(seed=0):
    return {
        "logistik": buat_pipeline(LogisticRegression(max_iter=1000)),
        "knn": buat_pipeline(KNeighborsClassifier(n_neighbors=7)),
        "pohon": buat_pipeline(DecisionTreeClassifier(max_depth=5, random_state=seed)),
        "forest": buat_pipeline(
            RandomForestClassifier(n_estimators=100, random_state=seed)
        ),
    }`,
    prelude: DATA,
    tests: R`
@test("Empat kandidat")
def _():
    k = kandidat_model()
    assert list(k) == ["logistik", "knn", "pohon", "forest"]
    nama = [type(p.named_steps["model"]).__name__ for p in k.values()]
    assert nama == ["LogisticRegression", "KNeighborsClassifier", "DecisionTreeClassifier", "RandomForestClassifier"]

@test("Hyperparameter & seed")
def _():
    k = kandidat_model(seed=3)
    assert k["knn"].named_steps["model"].n_neighbors == 7
    assert k["pohon"].named_steps["model"].max_depth == 5
    assert k["forest"].named_steps["model"].random_state == 3
    assert list(k["forest"].named_steps) == ["imputasi", "skala", "model"]
`,
    panduan: ['Salin buat_pipeline.', 'Import empat model.', 'Bangun dict dengan key yang diminta.'],
  }),
  taskPy({
    id: 'py-alur-5-3', title: 'Training: bandingkan dengan CV', minutes: 15, pkgs: SK, kasus: KASUS,
    fungsi: ['bandingkan_model'],
    materiTask: [
      ...tujuan('Membandingkan kandidat model dengan cross-validation yang sama.', 'Menyusun tabel hasil dengan DataFrame.'),
      h('Protokol yang adil'),
      p('Perbandingan hanya adil jika semua model dievaluasi dengan **fold yang sama** dan **metrik yang sama**. Buat satu objek `StratifiedKFold` dengan `random_state` tetap dan pakai untuk semua model.'),
      kode('Tabel hasil', R`import pandas as pd

baris = [
    {"model": "a", "f1_rata": 0.71, "f1_std": 0.03},
    {"model": "b", "f1_rata": 0.75, "f1_std": 0.02},
]
tabel_hasil = pd.DataFrame(baris).set_index("model")
print(tabel_hasil.sort_values("f1_rata", ascending=False))`),
      p('Menyimpan setiap hasil sebagai dict lalu membuat DataFrame dari list dict adalah pola yang sangat umum. `set_index("model")` menjadikan nama model sebagai index, dan `sort_values(..., ascending=False)` menaruh model terbaik di baris pertama.'),
      info('Perhatikan juga kolom std. Model dengan rata-rata sedikit lebih tinggi tetapi std jauh lebih besar belum tentu lebih baik; selisih kecil di bawah std bisa saja hanya kebetulan.'),
      ...ringkasan('Fold dan metrik sama untuk semua model.', 'List dict → DataFrame → `sort_values`.'),
    ],
    brief: ['Buat `bandingkan_model(kandidat, X, y, seed=0)` yang, untuk setiap (nama, model) di dict `kandidat`, menghitung `cross_val_score` dengan `StratifiedKFold(5, shuffle=True, random_state=seed)` dan scoring `"f1_macro"`. Kembalikan DataFrame ber-index nama model dengan kolom `f1_rata` dan `f1_std` (dibulatkan 4 desimal), diurutkan dari `f1_rata` terbesar.'],
    hints: ['Satu objek `cv` untuk semua model.', '`pd.DataFrame(baris).set_index("model")`'],
    starter: komentar('Task: bandingkan model', '', 'Tulis function bandingkan_model(kandidat, X, y, seed=0) yang:', '1. membuat satu StratifiedKFold(5, shuffle=True, random_state=seed),', '2. untuk setiap nama & model di dict kandidat, menghitung', '   cross_val_score dengan scoring "f1_macro",', '3. menyimpan baris {"model": nama, "f1_rata": ..., "f1_std": ...}', '   (dibulatkan 4 desimal),', '4. mengembalikan DataFrame ber-index model, urut f1_rata menurun.'),
    ref: R`import pandas as pd
from sklearn.model_selection import StratifiedKFold, cross_val_score


def bandingkan_model(kandidat, X, y, seed=0):
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=seed)
    baris = []
    for nama, model in kandidat.items():
        skor = cross_val_score(model, X, y, cv=cv, scoring="f1_macro")
        baris.append({
            "model": nama,
            "f1_rata": round(float(skor.mean()), 4),
            "f1_std": round(float(skor.std()), 4),
        })
    hasil = pd.DataFrame(baris).set_index("model")
    return hasil.sort_values("f1_rata", ascending=False)`,
    prelude: DATA,
    tests: R`
from sklearn.ensemble import RandomForestClassifier as _RF
from sklearn.linear_model import LogisticRegression as _LR
from sklearn.pipeline import make_pipeline as _mp
from sklearn.preprocessing import StandardScaler as _SS

_K = {"logistik": _mp(_SS(), _LR()), "forest": _RF(n_estimators=60, random_state=0)}

@test("Bentuk tabel")
def _():
    r = bandingkan_model(_K, X_AIR, Y_AIR)
    assert list(r.columns) == ["f1_rata", "f1_std"] and set(r.index) == {"logistik", "forest"}

@test("Urutan dan nilai")
def _():
    r = bandingkan_model(_K, X_AIR, Y_AIR)
    assert r.index[0] == "forest", "forest seharusnya lebih baik di data ini"
    assert list(r["f1_rata"]) == sorted(r["f1_rata"], reverse=True)
    assert 0.6 < r.loc["forest", "f1_rata"] < 1
`,
    panduan: ['Buat cv sekali di luar loop.', 'Loop dict, hitung skor, simpan dict baris.', 'Bangun DataFrame, set index, urutkan.'],
  }),
  taskPy({
    id: 'py-alur-5-4', title: 'Training: tuning dengan GridSearchCV', minutes: 18, pkgs: SK, kasus: KASUS,
    fungsi: ['tuning_forest'],
    materiTask: [
      ...tujuan('Memahami hyperparameter dan tuning.', 'Memakai `GridSearchCV` pada Pipeline dengan format `model__param`.'),
      h('Parameter vs hyperparameter'),
      p('**Parameter** dipelajari model dari data (bobot regresi, aturan split pohon). **Hyperparameter** ditentukan sebelum training (jumlah pohon, kedalaman maksimum, k pada KNN). Tuning = mencari kombinasi hyperparameter terbaik menurut cross-validation.'),
      p('`GridSearchCV` mencoba **semua** kombinasi dari grid, menjalankan cross-validation untuk setiap kombinasi, lalu melatih ulang model terbaik pada seluruh train (`refit=True`). Kedua notebook referensi memakai GridSearchCV untuk Random Forest, KNN, dan model boosting.'),
      kode('GridSearchCV pada Pipeline', R`from sklearn.datasets import make_classification
from sklearn.model_selection import GridSearchCV
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

X, y = make_classification(n_samples=150, random_state=0)
pipa = Pipeline([("skala", StandardScaler()), ("model", KNeighborsClassifier())])
grid = {"model__n_neighbors": [3, 7, 11]}
cari = GridSearchCV(pipa, grid, cv=3, scoring="f1_macro")
cari.fit(X, y)
print(cari.best_params_, round(cari.best_score_, 3))`),
      tabel(['Atribut setelah fit', 'Isi'], ['`best_params_`', 'dict kombinasi terbaik'], ['`best_score_`', 'skor CV rata-rata kombinasi terbaik'], ['`best_estimator_`', 'pipeline terbaik yang sudah dilatih ulang'], ['`cv_results_`', 'detail semua kombinasi']),
      awas('Jumlah training = (banyak kombinasi) × (jumlah fold). Grid 3×3 dengan 5 fold = 45 kali training. Mulai dari grid kecil.'),
      ...ringkasan('Hyperparameter dipilih lewat CV, bukan lewat test set.', 'Pada Pipeline pakai `model__param`.', '`best_params_`, `best_score_`, `best_estimator_`.'),
    ],
    brief: ['Buat `tuning_forest(X, y, seed=0)` yang menjalankan `GridSearchCV` pada pipeline (`SimpleImputer` median → `StandardScaler` → `RandomForestClassifier(random_state=seed)`) dengan grid `n_estimators` [50, 100] dan `max_depth` [4, None], `cv=StratifiedKFold(3, shuffle=True, random_state=seed)`, scoring `"f1_macro"`. Kembalikan objek GridSearchCV yang sudah di-fit.'],
    hints: ['Nama langkah model `"model"` → key grid `"model__n_estimators"`, `"model__max_depth"`.', '`cari = GridSearchCV(pipa, grid, cv=cv, scoring="f1_macro")` lalu `cari.fit(X, y)`'],
    starter: komentar('Task: tuning dengan GridSearchCV', '', 'Tulis function tuning_forest(X, y, seed=0) yang:', '1. membuat pipeline: SimpleImputer(median) -> StandardScaler ->', '   RandomForestClassifier(random_state=seed), langkah terakhir bernama "model",', '2. membuat grid: n_estimators [50, 100], max_depth [4, None]', '   (ingat format nama_langkah__parameter),', '3. menjalankan GridSearchCV dengan', '   StratifiedKFold(3, shuffle=True, random_state=seed) dan "f1_macro",', '4. mengembalikan objek GridSearchCV yang sudah di-fit.'),
    ref: R`from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.model_selection import GridSearchCV, StratifiedKFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler


def tuning_forest(X, y, seed=0):
    pipa = Pipeline([
        ("imputasi", SimpleImputer(strategy="median")),
        ("skala", StandardScaler()),
        ("model", RandomForestClassifier(random_state=seed)),
    ])
    grid = {"model__n_estimators": [50, 100], "model__max_depth": [4, None]}
    cv = StratifiedKFold(n_splits=3, shuffle=True, random_state=seed)
    cari = GridSearchCV(pipa, grid, cv=cv, scoring="f1_macro")
    return cari.fit(X, y)`,
    prelude: DATA,
    tests: R`
@test("Grid lengkap dicoba")
def _():
    c = tuning_forest(X_AIR, Y_AIR)
    assert len(c.cv_results_["params"]) == 4
    assert set(c.best_params_) == {"model__n_estimators", "model__max_depth"}

@test("Hasil masuk akal")
def _():
    c = tuning_forest(X_AIR, Y_AIR)
    assert 0.65 < c.best_score_ < 1 and c.scoring == "f1_macro"
    assert hasattr(c, "best_estimator_") and c.best_estimator_.predict(X_AIR[:3]).shape == (3,)
`,
    panduan: ['Bangun pipeline tiga langkah.', 'Tulis grid dengan prefix `model__`.', 'Buat cv dan GridSearchCV, fit, kembalikan.'],
  }),
  taskPy({
    id: 'py-alur-5-5', title: 'Training: kurva overfitting', minutes: 15, pkgs: SK, kasus: KASUS,
    fungsi: ['kurva_kedalaman'],
    materiTask: [
      ...tujuan('Mengenali underfitting dan overfitting.', 'Membandingkan skor train dan validasi saat kompleksitas model naik.'),
      h('Bias dan variance dalam satu grafik'),
      p('Model yang terlalu sederhana **underfit**: skor train dan validasi sama-sama rendah. Model yang terlalu rumit **overfit**: skor train hampir sempurna tetapi skor validasi turun, karena model menghafal noise. Pohon keputusan adalah contoh paling jelas: makin dalam pohonnya, makin besar kemampuannya menghafal.'),
      teks('Pola khas', `skor
1.0 |              train ●──●──●
    |        ●──●
    |  ●──●              validasi
0.7 |  ○──○──○──○
    |              ○──○──○
    +---------------------------- max_depth
       1  2  3  4  6  8  12`),
      p('Untuk setiap kedalaman, latih pohon pada train dengan `fit`, buat tebakan dengan `predict`, lalu hitung F1 macro pada train dan pada data validasi. Selisih yang melebar adalah tanda overfitting. Kedalaman terbaik adalah yang skor validasinya tertinggi.'),
      kode('f1_score macro', R`from sklearn.metrics import f1_score

y_benar = [0, 0, 1, 1]
y_pred = [0, 1, 1, 1]
print(f1_score(y_benar, y_pred, average="macro"))`),
      ...ringkasan('Underfit: train & validasi rendah.', 'Overfit: train tinggi, validasi turun.', 'Pilih kompleksitas dari skor validasi.'),
    ],
    brief: ['Buat `kurva_kedalaman(X_latih, y_latih, X_val, y_val, kedalaman, seed=0)` yang, untuk setiap nilai `d` di list `kedalaman`, melatih `DecisionTreeClassifier(max_depth=d, random_state=seed)` lalu mencatat F1 macro di train dan validasi. Kembalikan DataFrame ber-index kedalaman dengan kolom `latih` dan `val` (4 desimal).'],
    hints: ['`f1_score(y, model.predict(X), average="macro")`', '`pd.DataFrame(baris, index=kedalaman)`'],
    starter: komentar('Task: kurva overfitting', '', 'Tulis function kurva_kedalaman(X_latih, y_latih, X_val, y_val, kedalaman, seed=0)', 'yang untuk setiap d di list kedalaman:', '1. melatih DecisionTreeClassifier(max_depth=d, random_state=seed),', '2. menghitung F1 macro pada data latih dan data val,', 'lalu mengembalikan DataFrame ber-index kedalaman dengan kolom', '"latih" dan "val" (dibulatkan 4 desimal).'),
    ref: R`import pandas as pd
from sklearn.metrics import f1_score
from sklearn.tree import DecisionTreeClassifier


def kurva_kedalaman(X_latih, y_latih, X_val, y_val, kedalaman, seed=0):
    baris = []
    for d in kedalaman:
        model = DecisionTreeClassifier(max_depth=d, random_state=seed)
        model.fit(X_latih, y_latih)
        latih = f1_score(y_latih, model.predict(X_latih), average="macro")
        val = f1_score(y_val, model.predict(X_val), average="macro")
        baris.append({"latih": round(latih, 4), "val": round(val, 4)})
    return pd.DataFrame(baris, index=kedalaman)`,
    prelude: DATA,
    tests: R`
from sklearn.model_selection import train_test_split as _tts
_XL, _XV, _YL, _YV = _tts(X_AIR, Y_AIR, test_size=0.25, stratify=Y_AIR, random_state=0)

@test("Bentuk tabel")
def _():
    r = kurva_kedalaman(_XL, _YL, _XV, _YV, [1, 3, 20])
    assert list(r.index) == [1, 3, 20] and list(r.columns) == ["latih", "val"]

@test("Pola overfitting terlihat")
def _():
    r = kurva_kedalaman(_XL, _YL, _XV, _YV, [1, 3, 20])
    assert r.loc[20, "latih"] == 1.0, "pohon sangat dalam menghafal train"
    assert r.loc[20, "latih"] - r.loc[20, "val"] > 0.15
    assert r.loc[1, "latih"] < r.loc[3, "latih"]
`,
    panduan: ['Loop daftar kedalaman.', 'Latih pohon, prediksi train & val.', 'Simpan F1 macro keduanya.', 'Buat DataFrame dengan index kedalaman.'],
  }),
];

// ───────────────────────── Materi 6: evaluasi ─────────────────────────

const M6: Task[] = [
  taskPy({
    id: 'py-alur-6-1', title: 'Evaluasi: confusion matrix', minutes: 12, pkgs: SK, kasus: KASUS,
    fungsi: ['rincian_kesalahan'],
    materiTask: [
      ...tujuan('Membaca confusion matrix biner.', 'Mengambil TN, FP, FN, TP dari `confusion_matrix`.'),
      h('Empat kemungkinan'),
      p('Evaluasi dilakukan **sekali** pada test set, setelah model final dipilih. Titik awalnya selalu **confusion matrix**: tabel yang menghitung pasangan (kelas sebenarnya, kelas tebakan). Untuk kasus air, kelas 1 = layak minum.'),
      tabel(['', 'Ditebak 0', 'Ditebak 1'], ['**Sebenarnya 0**', 'TN (benar menolak)', 'FP: air tidak layak dibilang layak ⚠️'], ['**Sebenarnya 1**', 'FN: air layak dibilang tidak layak', 'TP (benar menerima)']),
      p('Di kasus air minum, **FP lebih berbahaya**: warga meminum air yang sebenarnya tidak layak. FN "hanya" membuat petugas melakukan uji ulang yang tidak perlu. Pertimbangan biaya kesalahan seperti ini menentukan metrik mana yang diutamakan.'),
      kode('confusion_matrix', R`from sklearn.metrics import confusion_matrix

y_benar = [0, 0, 1, 1, 1]
y_pred = [0, 1, 1, 0, 1]
m = confusion_matrix(y_benar, y_pred, labels=[0, 1])
print(m)
tn, fp, fn, tp = m.ravel()
print(tn, fp, fn, tp)`),
      p('Baris = kelas sebenarnya, kolom = tebakan, keduanya urut sesuai `labels`. `.ravel()` meratakan matriks 2×2 menjadi `[TN, FP, FN, TP]`. Selalu beri `labels=[0, 1]` agar bentuknya tetap 2×2 walau suatu kelas tidak muncul.'),
      ...ringkasan('Baris = sebenarnya, kolom = tebakan.', '`tn, fp, fn, tp = m.ravel()`.', 'Pikirkan biaya tiap jenis kesalahan.'),
    ],
    brief: ['Buat `rincian_kesalahan(y_benar, y_pred)` yang mengembalikan dict `{"TN": ..., "FP": ..., "FN": ..., "TP": ...}` berisi int Python dari confusion matrix dengan `labels=[0, 1]`.'],
    hints: ['`tn, fp, fn, tp = confusion_matrix(y_benar, y_pred, labels=[0, 1]).ravel()`'],
    starter: komentar('Task: confusion matrix', '', 'Tulis function rincian_kesalahan(y_benar, y_pred) yang mengembalikan', 'dict {"TN": ..., "FP": ..., "FN": ..., "TP": ...} (int Python)', 'dari confusion_matrix dengan labels=[0, 1].'),
    ref: R`from sklearn.metrics import confusion_matrix


def rincian_kesalahan(y_benar, y_pred):
    m = confusion_matrix(y_benar, y_pred, labels=[0, 1])
    tn, fp, fn, tp = m.ravel()
    return {"TN": int(tn), "FP": int(fp), "FN": int(fn), "TP": int(tp)}`,
    prelude: DATA,
    tests: R`
@test("Contoh kecil")
def _():
    assert rincian_kesalahan([0, 0, 1, 1, 1], [0, 1, 1, 0, 1]) == {"TN": 1, "FP": 1, "FN": 1, "TP": 2}

@test("Kelas tidak muncul tetap 2x2, type int")
def _():
    r = rincian_kesalahan([0, 0], [0, 0])
    assert r == {"TN": 2, "FP": 0, "FN": 0, "TP": 0} and all(type(v) is int for v in r.values())
`,
    panduan: ['Hitung confusion_matrix dengan labels.', 'Ratakan dan pecah menjadi empat variable.', 'Kembalikan dict int.'],
  }),
  taskPy({
    id: 'py-alur-6-2', title: 'Evaluasi: precision, recall, F1 macro', minutes: 14, pkgs: SK, kasus: KASUS,
    fungsi: ['metrik_macro'],
    materiTask: [
      ...tujuan('Memahami precision, recall, F1.', 'Membedakan rata-rata macro dan weighted.'),
      h('Dari confusion matrix ke metrik'),
      tabel(['Metrik', 'Rumus (untuk satu kelas)', 'Pertanyaan'], ['Accuracy', '(TP + TN) / semua', 'berapa bagian tebakan yang benar?'], ['Precision', 'TP / (TP + FP)', 'dari yang ditebak kelas ini, berapa yang benar?'], ['Recall', 'TP / (TP + FN)', 'dari yang sebenarnya kelas ini, berapa yang tertangkap?'], ['F1', '2·P·R / (P + R)', 'keseimbangan precision & recall']),
      p('Precision dan recall dihitung **per kelas**. Untuk meringkasnya menjadi satu angka ada dua cara utama. **Macro**: rata-rata biasa dari semua kelas, setiap kelas sama penting. **Weighted**: rata-rata berbobot jumlah sampel per kelas, sehingga kelas mayoritas mendominasi. Pada data tidak seimbang, macro lebih jujur.'),
      kode('average="macro"', R`from sklearn.metrics import f1_score, precision_score, recall_score

y_benar = [0, 0, 0, 0, 1]
y_pred = [0, 0, 0, 0, 0]
print(precision_score(y_benar, y_pred, average="macro", zero_division=0))
print(recall_score(y_benar, y_pred, average="macro"))
print(f1_score(y_benar, y_pred, average="macro"))
print(f1_score(y_benar, y_pred, average="weighted"))`),
      p('`zero_division=0` mencegah peringatan saat suatu kelas tidak pernah ditebak (pembagi precision = 0). Contoh di atas menunjukkan model "selalu 0" yang accuracy-nya 80% tetapi F1 macro-nya hanya sekitar 0,44.'),
      ...ringkasan('Precision = ketepatan tebakan positif; recall = cakupan.', 'Macro = semua kelas sama penting.', 'Pakai `zero_division=0` pada precision.'),
    ],
    brief: ['Buat `metrik_macro(y_benar, y_pred)` yang mengembalikan dict `akurasi`, `presisi`, `recall`, `f1` (precision/recall/F1 dengan `average="macro"`, precision memakai `zero_division=0`), semua float dibulatkan 4 desimal.'],
    hints: ['`accuracy_score`, `precision_score`, `recall_score`, `f1_score` dari `sklearn.metrics`.'],
    starter: komentar('Task: metrik macro', '', 'Tulis function metrik_macro(y_benar, y_pred) yang mengembalikan dict:', '  "akurasi" -> accuracy', '  "presisi" -> precision macro (zero_division=0)', '  "recall"  -> recall macro', '  "f1"      -> F1 macro', 'Semua float, dibulatkan 4 desimal.'),
    ref: R`from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score


def metrik_macro(y_benar, y_pred):
    presisi = precision_score(y_benar, y_pred, average="macro", zero_division=0)
    return {
        "akurasi": round(float(accuracy_score(y_benar, y_pred)), 4),
        "presisi": round(float(presisi), 4),
        "recall": round(float(recall_score(y_benar, y_pred, average="macro")), 4),
        "f1": round(float(f1_score(y_benar, y_pred, average="macro")), 4),
    }`,
    prelude: DATA,
    tests: R`
@test("Model selalu 0 terlihat buruk")
def _():
    r = metrik_macro([0, 0, 0, 0, 1], [0, 0, 0, 0, 0])
    assert r["akurasi"] == 0.8 and r["recall"] == 0.5 and r["presisi"] == 0.4
    assert close(r["f1"], 0.4444)

@test("Contoh seimbang")
def _():
    r = metrik_macro([0, 0, 1, 1], [0, 1, 1, 1])
    assert r == {"akurasi": 0.75, "presisi": 0.8333, "recall": 0.75, "f1": 0.7333}
`,
    panduan: ['Import empat function metrik.', 'Hitung dengan average macro.', 'Bulatkan dan kembalikan dict.'],
  }),
  taskPy({
    id: 'py-alur-6-3', title: 'Evaluasi: classification report', minutes: 12, pkgs: SK, kasus: KASUS,
    fungsi: ['laporan_per_kelas'],
    materiTask: [
      ...tujuan('Membaca `classification_report`.', 'Mengambil hasilnya sebagai dict lalu DataFrame.'),
      h('Satu laporan, semua metrik'),
      p('`classification_report` menampilkan precision, recall, F1, dan support (jumlah sampel) untuk **setiap kelas**, ditambah baris accuracy, macro avg, dan weighted avg. Kedua notebook referensi mencetaknya di akhir evaluasi.'),
      kode('Dicetak dan sebagai dict', R`from sklearn.metrics import classification_report
import pandas as pd

y_benar = [0, 0, 1, 1, 1]
y_pred = [0, 1, 1, 0, 1]
print(classification_report(y_benar, y_pred))
laporan = classification_report(y_benar, y_pred, output_dict=True)
print(pd.DataFrame(laporan).T)`),
      p('`output_dict=True` mengembalikan dict bersarang: key kelas (sebagai **string**, misalnya `"0"`, `"1"`), `"accuracy"`, `"macro avg"`, `"weighted avg"`. Mengubahnya ke DataFrame dan men-transpose membuat satu baris per kelas, siap disimpan atau dibandingkan.'),
      p('`target_names=["tidak layak", "layak"]` mengganti label angka dengan nama yang mudah dibaca pengambil keputusan.'),
      ...ringkasan('`classification_report` = metrik per kelas + rata-rata.', '`output_dict=True` untuk diolah lebih lanjut.', '`target_names` untuk label yang ramah dibaca.'),
    ],
    brief: ['Buat `laporan_per_kelas(y_benar, y_pred, nama_kelas)` yang mengembalikan DataFrame dari `classification_report(..., target_names=nama_kelas, output_dict=True)`, hanya baris kelas (tanpa accuracy / macro avg / weighted avg), dengan kolom `precision`, `recall`, `f1-score`, dibulatkan 3 desimal.'],
    hints: ['`tabel = pd.DataFrame(laporan).T`', '`tabel.loc[nama_kelas, ["precision", "recall", "f1-score"]]`'],
    starter: komentar('Task: classification report', '', 'Tulis function laporan_per_kelas(y_benar, y_pred, nama_kelas) yang:', '1. membuat classification_report dengan target_names=nama_kelas', '   dan output_dict=True,', '2. mengubahnya menjadi DataFrame satu baris per label,', '3. mengambil hanya baris kelas (nama_kelas) dan kolom', '   precision, recall, f1-score,', '4. membulatkan 3 desimal.'),
    ref: R`import pandas as pd
from sklearn.metrics import classification_report


def laporan_per_kelas(y_benar, y_pred, nama_kelas):
    laporan = classification_report(
        y_benar, y_pred, target_names=nama_kelas, output_dict=True
    )
    tabel_kelas = pd.DataFrame(laporan).T
    return tabel_kelas.loc[nama_kelas, ["precision", "recall", "f1-score"]].round(3)`,
    prelude: DATA,
    tests: R`
@test("Bentuk")
def _():
    r = laporan_per_kelas([0, 0, 1, 1, 1], [0, 1, 1, 0, 1], ["tidak layak", "layak"])
    assert list(r.index) == ["tidak layak", "layak"]
    assert list(r.columns) == ["precision", "recall", "f1-score"]

@test("Nilai")
def _():
    r = laporan_per_kelas([0, 0, 1, 1, 1], [0, 1, 1, 0, 1], ["tidak layak", "layak"])
    assert r.loc["layak", "precision"] == 0.667 and r.loc["tidak layak", "recall"] == 0.5
`,
    panduan: ['Buat report dengan output_dict.', 'DataFrame lalu transpose.', 'Pilih baris & kolom dengan `.loc`, bulatkan.'],
  }),
  taskPy({
    id: 'py-alur-6-4', title: 'Evaluasi: train vs test', minutes: 14, pkgs: SK, kasus: KASUS,
    fungsi: ['cek_generalisasi'],
    materiTask: [
      ...tujuan('Membandingkan performa train dan test untuk menilai generalisasi.', 'Menentukan status overfit secara sederhana.'),
      h('Generalisasi'),
      p('Model yang baik **menggeneralisasi**: performa di test dekat dengan performa di train. Selisih besar menandakan overfitting; skor train yang rendah menandakan underfitting. Notebook kualitas air menampilkan training accuracy dan testing accuracy berdampingan untuk setiap model.'),
      kode('Memakai model terlatih', R`from sklearn.datasets import make_classification
from sklearn.metrics import f1_score
from sklearn.tree import DecisionTreeClassifier

X, y = make_classification(n_samples=200, random_state=1)
model = DecisionTreeClassifier(random_state=0).fit(X[:150], y[:150])
print(f1_score(y[:150], model.predict(X[:150]), average="macro"))
print(f1_score(y[150:], model.predict(X[150:]), average="macro"))`),
      tabel(['Pola', 'Diagnosis', 'Langkah selanjutnya'], ['train tinggi, test jauh lebih rendah', 'overfit', 'regularisasi (max_depth, min_samples_leaf), lebih banyak data'], ['train & test sama-sama rendah', 'underfit', 'model lebih kompleks, fitur lebih baik'], ['train & test tinggi dan dekat', 'baik', 'evaluasi biaya kesalahan, siap dipakai']),
      p('Ambang "jauh" bergantung konteks. Di sini kita pakai aturan sederhana: selisih F1 macro lebih dari 0,1 dianggap overfit.'),
      ...ringkasan('Bandingkan metrik yang sama pada train dan test.', 'Selisih besar = overfit.'),
    ],
    brief: ['Buat `cek_generalisasi(model, X_latih, y_latih, X_uji, y_uji, batas=0.1)` untuk model yang **sudah dilatih**: hitung F1 macro train dan test, lalu kembalikan dict `{"latih": ..., "uji": ..., "selisih": ..., "overfit": bool}` (angka dibulatkan 4 desimal; `overfit` True bila selisih > batas).'],
    hints: ['`f1_score(y, model.predict(X), average="macro")`', 'Hitung selisih dari nilai yang sudah dibulatkan.'],
    starter: komentar('Task: train vs test', '', 'Tulis function cek_generalisasi(model, X_latih, y_latih, X_uji, y_uji, batas=0.1)', 'untuk model yang SUDAH dilatih, yang mengembalikan dict:', '  "latih"   -> F1 macro di data latih (4 desimal)', '  "uji"     -> F1 macro di data uji (4 desimal)', '  "selisih" -> latih - uji (4 desimal)', '  "overfit" -> True bila selisih > batas'),
    ref: R`from sklearn.metrics import f1_score


def cek_generalisasi(model, X_latih, y_latih, X_uji, y_uji, batas=0.1):
    latih = round(f1_score(y_latih, model.predict(X_latih), average="macro"), 4)
    uji = round(f1_score(y_uji, model.predict(X_uji), average="macro"), 4)
    selisih = round(latih - uji, 4)
    return {"latih": latih, "uji": uji, "selisih": selisih, "overfit": selisih > batas}`,
    prelude: DATA,
    tests: R`
from sklearn.model_selection import train_test_split as _tts
from sklearn.tree import DecisionTreeClassifier as _DT
_XL, _XU, _YL, _YU = _tts(X_AIR, Y_AIR, test_size=0.2, stratify=Y_AIR, random_state=0)

@test("Pohon dalam terdeteksi overfit")
def _():
    m = _DT(random_state=0).fit(_XL, _YL)
    r = cek_generalisasi(m, _XL, _YL, _XU, _YU)
    assert r["latih"] == 1.0 and r["overfit"] is True and close(r["selisih"], round(r["latih"] - r["uji"], 4))

@test("Pohon dangkal tidak overfit")
def _():
    m = _DT(max_depth=1, random_state=0).fit(_XL, _YL)
    r = cek_generalisasi(m, _XL, _YL, _XU, _YU)
    assert r["overfit"] is False and set(r) == {"latih", "uji", "selisih", "overfit"}
`,
    panduan: ['Prediksi train dan test dengan model yang diberikan.', 'Hitung F1 macro keduanya, bulatkan.', 'Hitung selisih dan status overfit.'],
  }),
  taskPy({
    id: 'py-alur-6-5', title: 'Tugas: alur analisis lengkap', minutes: 30, pkgs: SK, kasus: KASUS, tugas: true,
    fungsi: ['analisis_lengkap'],
    materiTask: [
      ...tujuan('Merangkai seluruh alur: gathering, assessing, cleaning, split, training, tuning, evaluasi.', 'Menjawab pertanyaan bisnis dengan angka.'),
      h('Menyatukan semuanya'),
      p('Ini tugas modul. Kamu menulis satu function yang menjalankan seluruh alur dari teks CSV mentah sampai laporan evaluasi. Inilah bentuk akhir yang biasa ada di bagian bawah notebook proyek, sebelum *Conclusion*.'),
      teks('Urutan yang benar', `teks CSV
  → muat (read_csv)                       Gathering
  → buang duplikat, pH mustahil → NaN     Cleaning (yang aman sebelum split)
  → X, y → split bertingkat 80/20          Split
  → Pipeline(imputasi median, scaler, model)  di-fit HANYA di train
  → GridSearchCV (CV bertingkat, f1_macro)    Training & tuning
  → prediksi test sekali                   Evaluasi
  → metrik macro + confusion matrix        Conclusion`),
      p('Perhatikan pembagian tugas: membuang duplikat dan menandai nilai mustahil aman dilakukan **sebelum** split, karena tidak belajar statistik apa pun dari data. Imputasi dan scaling **belajar** (median, mean, std), jadi diletakkan di dalam Pipeline agar hanya belajar dari train di setiap fold.'),
      h('Menulis kesimpulan'),
      p('Angka saja belum menjawab pertanyaan bisnis. Contoh kesimpulan: "Model Random Forest mencapai F1 macro 0,7x pada data uji. Dari N sumur yang sebenarnya tidak layak, M ditebak layak (FP). Karena FP berarti risiko kesehatan, model dipakai untuk **memprioritaskan** uji lab ulang, bukan menggantikan uji lab." Kesimpulan yang baik menyebut metrik, kesalahan yang paling berisiko, dan batas pemakaian model.'),
      awas('Jangan memilih model berdasarkan skor test. Test hanya untuk laporan akhir; pemilihan hyperparameter sudah selesai di GridSearchCV.'),
      ...ringkasan('Operasi tanpa statistik boleh sebelum split; yang belajar dari data masuk Pipeline.', 'Tuning dengan CV di train, evaluasi sekali di test.', 'Kesimpulan menjawab pertanyaan bisnis dan menyebut risiko.'),
    ],
    brief: ['Buat `analisis_lengkap(teks_csv, target="Potability", seed=0)` yang menjalankan alur lengkap dan mengembalikan dict:', '`"baris_bersih"` (int, jumlah baris setelah duplikat dibuang), `"parameter_terbaik"` (dict `best_params_`), `"f1_cv"` (best_score_, 4 desimal), `"metrik_uji"` (dict akurasi/presisi/recall/f1 macro, 4 desimal), `"matriks"` (confusion matrix test sebagai list 2×2).', 'Spesifikasi: duplikat dibuang; pH di luar 0–14 jadi NaN; split 80/20 bertingkat `random_state=seed`; Pipeline SimpleImputer median → StandardScaler → RandomForestClassifier(random_state=seed); grid `n_estimators` [50, 100] × `max_depth` [4, None]; cv `StratifiedKFold(3, shuffle=True, random_state=seed)`; scoring `"f1_macro"`.'],
    hints: ['Pecah menjadi function kecil dari task-task sebelumnya, lalu panggil berurutan.', 'Prediksi test dengan `cari.predict(X_uji)` (GridSearchCV memakai best_estimator_).', '`confusion_matrix(y_uji, pred, labels=[0, 1]).tolist()`'],
    starter: komentar('Tugas modul: alur analisis data lengkap', '', 'Tulis function analisis_lengkap(teks_csv, target="Potability", seed=0)', 'yang menjalankan:', '1. Gathering: baca teks_csv menjadi DataFrame', '2. Cleaning: buang duplikat (index rapi), pH < 0 atau > 14 menjadi NaN', '3. Split: X/y, train_test_split 80/20, stratify, random_state=seed', '4. Training: Pipeline SimpleImputer(median) -> StandardScaler ->', '   RandomForestClassifier(random_state=seed), GridSearchCV dengan grid', '   n_estimators [50, 100] x max_depth [4, None],', '   StratifiedKFold(3, shuffle=True, random_state=seed), "f1_macro"', '5. Evaluasi: prediksi data uji, hitung metrik macro & confusion matrix', '', 'Kembalikan dict dengan key: baris_bersih, parameter_terbaik, f1_cv,', 'metrik_uji (akurasi, presisi, recall, f1), matriks (list 2x2).', '', 'Boleh (dan dianjurkan) membuat function pembantu sendiri.'),
    ref: R`import io

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import GridSearchCV, StratifiedKFold, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler


def bersihkan(teks_csv):
    df = pd.read_csv(io.StringIO(teks_csv)).drop_duplicates().reset_index(drop=True)
    salah = (df["ph"] < 0) | (df["ph"] > 14)
    df.loc[salah, "ph"] = np.nan
    return df


def latih(X_latih, y_latih, seed):
    pipa = Pipeline([
        ("imputasi", SimpleImputer(strategy="median")),
        ("skala", StandardScaler()),
        ("model", RandomForestClassifier(random_state=seed)),
    ])
    grid = {"model__n_estimators": [50, 100], "model__max_depth": [4, None]}
    cv = StratifiedKFold(n_splits=3, shuffle=True, random_state=seed)
    return GridSearchCV(pipa, grid, cv=cv, scoring="f1_macro").fit(X_latih, y_latih)


def metrik(y_benar, y_pred):
    presisi = precision_score(y_benar, y_pred, average="macro", zero_division=0)
    return {
        "akurasi": round(float(accuracy_score(y_benar, y_pred)), 4),
        "presisi": round(float(presisi), 4),
        "recall": round(float(recall_score(y_benar, y_pred, average="macro")), 4),
        "f1": round(float(f1_score(y_benar, y_pred, average="macro")), 4),
    }


def analisis_lengkap(teks_csv, target="Potability", seed=0):
    df = bersihkan(teks_csv)
    X = df.drop(columns=target)
    y = df[target]
    X_latih, X_uji, y_latih, y_uji = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=seed
    )
    cari = latih(X_latih, y_latih, seed)
    pred = cari.predict(X_uji)
    return {
        "baris_bersih": len(df),
        "parameter_terbaik": cari.best_params_,
        "f1_cv": round(float(cari.best_score_), 4),
        "metrik_uji": metrik(y_uji, pred),
        "matriks": confusion_matrix(y_uji, pred, labels=[0, 1]).tolist(),
    }`,
    prelude: DATA,
    tests: R`
from sklearn.ensemble import RandomForestClassifier as _RF
from sklearn.impute import SimpleImputer as _SI
from sklearn.metrics import f1_score as _f1
from sklearn.model_selection import GridSearchCV as _GS, StratifiedKFold as _SKF, train_test_split as _tts
from sklearn.pipeline import Pipeline as _P
from sklearn.preprocessing import StandardScaler as _SS

_HASIL = {}


def _jalankan():
    if "r" not in _HASIL:
        _HASIL["r"] = analisis_lengkap(CSV_AIR)
    return _HASIL["r"]


@test("Struktur hasil")
def _():
    r = _jalankan()
    assert set(r) == {"baris_bersih", "parameter_terbaik", "f1_cv", "metrik_uji", "matriks"}
    assert set(r["metrik_uji"]) == {"akurasi", "presisi", "recall", "f1"}
    assert r["baris_bersih"] == 420

@test("Alur sesuai spesifikasi")
def _():
    r = _jalankan()
    df = DF_AIR.drop_duplicates().reset_index(drop=True)
    df.loc[(df["ph"] < 0) | (df["ph"] > 14), "ph"] = np.nan
    X, y = df[FITUR], df["Potability"]
    a, b, c, d = _tts(X, y, test_size=0.2, stratify=y, random_state=0)
    p = _P([("imputasi", _SI(strategy="median")), ("skala", _SS()), ("model", _RF(random_state=0))])
    g = _GS(p, {"model__n_estimators": [50, 100], "model__max_depth": [4, None]},
            cv=_SKF(3, shuffle=True, random_state=0), scoring="f1_macro").fit(a, c)
    assert r["parameter_terbaik"] == g.best_params_
    assert close(r["f1_cv"], round(float(g.best_score_), 4))
    assert close(r["metrik_uji"]["f1"], round(float(_f1(d, g.predict(b), average="macro")), 4))

@test("Confusion matrix 84 sampel uji")
def _():
    m = _jalankan()["matriks"]
    assert len(m) == 2 and sum(sum(b) for b in m) == 84
`,
    panduan: ['Tulis function pembantu untuk cleaning, training, dan metrik.', 'Ikuti urutan alur di materi.', 'Prediksi test satu kali dan susun dict hasil.'],
  }),
];

const UJIAN: Soal[] = [
  { tanya: 'Mengapa proyek analisis data sebaiknya dimulai dari pertanyaan bisnis?', opsi: ['Pertanyaan menentukan data, target, dan metrik yang relevan', 'Supaya notebook terlihat lebih rapi dan profesional saat dibaca atasan', 'Karena pandas mewajibkan judul notebook sebelum read_csv', 'Agar EDA bisa dilewati seluruhnya bila waktu sempit'], jawab: 0, alasan: 'Pertanyaan bisnis menentukan apa yang dikumpulkan, apa targetnya, dan metrik apa yang penting.' },
  { tanya: 'Tahap Assessing Data bertujuan untuk...', opsi: ['Langsung mengisi semua missing value dengan nol agar model bisa dilatih', 'Mendiagnosis masalah kualitas data tanpa mengubahnya', 'Melatih model pertama sebagai baseline cepat', 'Membuat visualisasi akhir untuk presentasi'], jawab: 1, alasan: 'Assessing mencatat masalah (type, missing, duplikat, nilai tidak valid); perbaikannya di Cleaning.' },
  { tanya: '`df.duplicated().sum()` menghasilkan 8. Artinya...', opsi: ['Ada 8 baris yang punya pasangan kembar, termasuk aslinya', 'Ada 8 kolom yang isinya sama persis satu sama lain', 'Ada 8 salinan berlebih selain kemunculan pertamanya', 'Ada 8 nilai NaN yang tersebar di beberapa kolom'], jawab: 2, alasan: 'Kemunculan pertama bernilai False; yang dihitung hanya salinan berlebih.' },
  { tanya: 'Mengapa median sering lebih dipilih daripada mean untuk imputasi?', opsi: ['Median selalu lebih kecil daripada mean', 'Median bisa dihitung untuk kolom teks', 'Median membuat distribusi data menjadi normal sempurna', 'Median tidak tertarik oleh outlier dan skew'], jawab: 3, alasan: 'Median robust terhadap nilai ekstrem.' },
  { tanya: 'Batas atas outlier menurut aturan IQR adalah...', opsi: ['Q3 + 1,5 × IQR', 'mean + 1,5 × standar deviasi data', 'Q3 × 1,5 dikurangi nilai minimum', 'nilai maksimum dikurangi IQR'], jawab: 0, alasan: 'Aturan Tukey: [Q1 − 1,5·IQR, Q3 + 1,5·IQR].' },
  { tanya: 'Kapan Spearman lebih tepat dibanding Pearson?', opsi: ['Saat data hanya punya dua baris', 'Saat hubungan monoton tetapi tidak linear, atau ada outlier', 'Saat ingin hasil korelasi selalu bernilai positif dan mudah dibaca oleh atasan', 'Saat kolom bertype teks bebas'], jawab: 1, alasan: 'Spearman memakai peringkat sehingga menangkap hubungan monoton dan tahan outlier.' },
  { tanya: 'Mengapa `StandardScaler` harus di-fit hanya pada train?', opsi: ['Karena fit pada test jauh lebih lambat', 'Karena scaler tidak bisa menerima data test sama sekali', 'Agar statistik test tidak bocor ke proses training (data leakage)', 'Agar nilai test selalu tepat bernilai nol'], jawab: 2, alasan: 'Scaler belajar mean/std; belajar dari test berarti leakage.' },
  { tanya: 'Oversampling kelas minoritas sebaiknya dilakukan...', opsi: ['Sebelum split, agar test juga seimbang', 'Pada test set saja, agar evaluasi adil', 'Pada seluruh data lalu baru di-split ulang', 'Setelah split, hanya pada train'], jawab: 3, alasan: 'Salinan yang sama di train dan test adalah leakage.' },
  { tanya: 'Pada Pipeline dengan langkah bernama "model", key grid untuk `max_depth` adalah...', opsi: ['"model__max_depth"', '"max_depth"', '"model.max_depth"', '"model-max_depth"'], jawab: 0, alasan: 'Format nama_langkah__parameter dengan dua garis bawah.' },
  { tanya: 'Skor train 1,00 dan skor test 0,68. Diagnosis yang paling tepat?', opsi: ['Underfitting, model perlu lebih kompleks', 'Overfitting, model menghafal data train', 'Data leakage dari test ke train sudah pasti', 'Model sudah ideal dan siap dipakai'], jawab: 1, alasan: 'Selisih besar train-test adalah tanda overfit.' },
  { tanya: 'Pada data 90% kelas 0, mengapa F1 macro lebih jujur daripada accuracy?', opsi: ['F1 macro selalu lebih tinggi daripada accuracy', 'F1 macro mengabaikan kelas minoritas sepenuhnya', 'F1 macro memberi bobot sama ke setiap kelas', 'F1 macro tidak membutuhkan confusion matrix'], jawab: 2, alasan: 'Macro merata-ratakan F1 setiap kelas tanpa bobot jumlah sampel.' },
  { tanya: 'Dalam kasus air minum, kesalahan mana yang paling berisiko?', opsi: ['TN: air tidak layak ditebak tidak layak', 'TP: air layak ditebak layak', 'FN: air layak ditebak tidak layak', 'FP: air tidak layak ditebak layak'], jawab: 3, alasan: 'FP berarti warga meminum air yang sebenarnya tidak layak.' },
];

export const PY_L4_ALUR = modulTask({
  id: 'py-alur-analisis', bahasa: 'python', level: 4, track: 'fondasi',
  judul: 'Alur analisis data end-to-end',
  ringkas: 'Pertanyaan bisnis, Data Wrangling (gathering, assessing, cleaning), EDA, split tanpa data leakage, training & tuning, sampai evaluasi model. Setiap task punya materi sendiri dan kamu menulis function-nya dari nol.',
  ujian: UJIAN,
}, [
  { id: 'py-alur-m1', judul: 'Pertanyaan bisnis, Gathering & Assessing', ringkas: 'Memuat data dan mendiagnosis kualitasnya: struktur, missing value, duplikat, nilai tidak valid.', ajarkan: ['*'], materi: [FLOW], task: M1 },
  { id: 'py-alur-m2', judul: 'Cleaning Data', ringkas: 'Membuang duplikat, menandai nilai mustahil, imputasi median, dan outlier IQR.', ajarkan: ['*'], materi: [FLOW], task: M2 },
  { id: 'py-alur-m3', judul: 'Exploratory Data Analysis', ringkas: 'Statistik deskriptif, keseimbangan kelas, perbedaan per kelas, korelasi, multikolinearitas.', ajarkan: ['*'], materi: [FLOW], task: M3 },
  { id: 'py-alur-m4', judul: 'Split & preprocessing tanpa data leakage', ringkas: 'X/y, train-test bertingkat, fit di train saja, oversampling train, cross-validation.', ajarkan: ['*'], materi: [FLOW], task: M4 },
  { id: 'py-alur-m5', judul: 'Training & tuning', ringkas: 'Pipeline, beberapa kandidat model, perbandingan dengan CV, GridSearchCV, kurva overfitting.', ajarkan: ['*'], materi: [FLOW], task: M5 },
  { id: 'py-alur-m6', judul: 'Evaluasi & kesimpulan', ringkas: 'Confusion matrix, metrik macro, classification report, generalisasi, dan tugas alur lengkap.', ajarkan: ['*'], materi: [FLOW], task: M6 },
]);

