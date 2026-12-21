/** Modul Belajar Python — Level 5: deep learning dengan PyTorch (tensor, autograd, nn.Module, training loop, DataLoader, klasifikasi).
 * Alur training mengikuti notebook regresi tekanan ventilator (Google Brain Ventilator, Kaggle). Di browser, `torch` adalah
 * mini PyTorch berbasis NumPy (`shared/modul/torch-mini.py`, disematkan di runner); API yang dipakai task identik dengan PyTorch asli
 * dan setiap ref juga diverifikasi dengan PyTorch asli (`python3 test/uji_modul.py ... --torch-asli`). Starter hanya berisi comment. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { awas, h, info, kode, p, ringkasan, tabel, teks, tujuan } from './penjelasan/bantu.ts';
import { taskPy } from './py-bantu.ts';
import { modulTask, type Soal, type Task } from './tipe.ts';

const R = String.raw;
const TORCH = ['torch', 'numpy', 'pandas'];

function komentar(...baris: string[]): string {
  return [...baris.map((b) => (b ? '# ' + b : '#')), '', ''].join('\n');
}

const CATATAN_RUNNER = info('Di Tempa, `import torch` memuat **mini PyTorch** yang berjalan di browser (dibangun di atas NumPy) karena PyTorch asli terlalu besar untuk diunduh ke browser. Semua function dan class yang dipakai di modul ini memiliki nama, argumen, dan perilaku yang sama dengan PyTorch asli, dan setiap jawaban referensi diuji juga dengan PyTorch asli. Kodemu bisa langsung dipindah ke Jupyter/Colab. Yang tidak tersedia di sini: GPU (`cuda`), convolution, `torch.save`.');

/** Data sintetis: regresi tekanan ventilator (R, C, u_in, time_step → pressure) dan klasifikasi tutupan lahan dari indeks spektral. */
const DATA = R`
import numpy as np
import pandas as pd
import torch

_rng = np.random.default_rng(11)
_n = 400
_vent = pd.DataFrame({
    "R": _rng.choice([5, 20, 50], _n).astype(float),
    "C": _rng.choice([10, 20, 50], _n).astype(float),
    "u_in": _rng.uniform(0, 30, _n).round(2),
    "time_step": _rng.uniform(0, 2.5, _n).round(3),
})
_vent["pressure"] = (5 + 0.35 * _vent["u_in"] + 0.06 * _vent["R"] - 0.04 * _vent["C"]
                     + 2.0 * _vent["time_step"] + _rng.normal(0, 0.5, _n)).round(3)
DF_VENT = _vent
FITUR_VENT = ["R", "C", "u_in", "time_step"]
_pusat = np.array([[0.7, -0.5, -0.2], [-0.3, 0.6, -0.4], [0.1, -0.2, 0.4]])
_kelas = _rng.integers(0, 3, 600)
_spek = _pusat[_kelas] + _rng.normal(0, 0.12, (600, 3))
DF_LAHAN = pd.DataFrame(_spek.round(4), columns=["NDVI", "NDWI", "NDBI"])
DF_LAHAN["kelas"] = _kelas
X_LAHAN = torch.tensor(DF_LAHAN[["NDVI", "NDWI", "NDBI"]].to_numpy(), dtype=torch.float32)
Y_LAHAN = torch.tensor(DF_LAHAN["kelas"].to_numpy(), dtype=torch.int64)
`;

const KASUS_VENT = 'Rumah sakit ingin mensimulasikan ventilator mekanik: memprediksi tekanan saluran napas (pressure) dari resistansi (R), komplians paru (C), bukaan katup inspirasi (u_in), dan waktu (time_step). Ini versi kecil dari kompetisi Google Brain Ventilator Pressure Prediction di Kaggle.';
const KASUS_LAHAN = 'Dari citra Sentinel-2, setiap piksel punya tiga indeks spektral: NDVI (vegetasi), NDWI (air), NDBI (bangunan). Kamu membangun classifier tutupan lahan: 0 = vegetasi, 1 = air, 2 = lahan terbangun.';

// ───────────────────────── Materi 1: tensor ─────────────────────────

const MAT1: BlokMateri[] = [
  ...tujuan('Memahami apa itu tensor dan hubungannya dengan NumPy array.', 'Membuat tensor dengan dtype yang tepat.', 'Membaca `shape`, `dtype`, dan dimensi.', 'Mengubah DataFrame menjadi tensor fitur dan target.', 'Melakukan operasi matriks dan normalisasi per kolom.'),
  CATATAN_RUNNER,
  h('Mengapa PyTorch'),
  p('scikit-learn hebat untuk model klasik, tetapi deep learning butuh tiga hal yang tidak dimilikinya: struktur model yang bisa disusun bebas (lapisan demi lapisan), **autograd** (turunan dihitung otomatis), dan eksekusi di GPU. PyTorch menyediakan ketiganya dengan gaya Python biasa: model adalah class, training adalah for loop yang kamu tulis sendiri. Karena itu PyTorch menjadi standar di riset dan banyak dipakai di industri (YOLO, RF-DETR, dan model besar lain ditulis dengan PyTorch).'),
  h('Tensor'),
  p('**Tensor** adalah array berdimensi banyak, sangat mirip NumPy `ndarray`, dengan dua kemampuan tambahan: bisa mencatat operasi untuk menghitung gradient, dan bisa dipindah ke GPU. Skalar adalah tensor dimensi 0, vektor dimensi 1, matriks dimensi 2, satu batch citra RGB dimensi 4 `(batch, kanal, tinggi, lebar)`.'),
  kode('Membuat tensor', R`import torch

a = torch.tensor([1.0, 2.0, 3.0])
b = torch.tensor([[1, 2], [3, 4]])
print(a, a.dtype, a.shape)
print(b, b.dtype, b.dim())
print(torch.zeros(2, 3))
print(torch.ones(2, 1))
print(torch.arange(5))`),
  tabel(['Function', 'Hasil'], ['`torch.tensor(data, dtype=...)`', 'tensor baru dari list atau NumPy array (data disalin)'], ['`torch.zeros(n, m)` / `torch.ones(n, m)`', 'tensor berisi 0 / 1'], ['`torch.randn(n, m)`', 'bilangan acak normal standar'], ['`torch.arange(n)`', '0, 1, ..., n-1'], ['`torch.from_numpy(arr)`', 'tensor yang berbagi memori dengan array NumPy']),
  h('dtype'),
  p('PyTorch sangat ketat soal dtype. Bobot model dibuat sebagai `torch.float32`, sehingga input fitur juga harus `float32`. Data dari pandas biasanya `float64`; jika tidak diubah, perkalian matriks dengan bobot gagal dengan error `expected m1 and m2 to have the same dtype`. Label klasifikasi untuk `CrossEntropyLoss` harus `torch.int64` (alias `torch.long`).'),
  tabel(['dtype', 'Dipakai untuk'], ['`torch.float32`', 'fitur, bobot, target regresi'], ['`torch.int64`', 'label kelas, index'], ['`torch.bool`', 'mask hasil perbandingan']),
  kode('dtype dan konversi', R`import torch

x = torch.tensor([1, 2, 3])
print(x.dtype)
print(x.float().dtype)
print(torch.tensor([0.5, 1.5], dtype=torch.float32).dtype)
print(str(torch.float32))`),
  h('Bentuk: shape, dim, reshape'),
  p('`t.shape` mengembalikan `torch.Size`, turunan tuple, jadi bisa diubah dengan `tuple(t.shape)`. `t.dim()` memberi jumlah dimensi. `t.reshape(...)` (atau `t.view(...)`) mengubah bentuk tanpa mengubah isi; `-1` berarti "hitung sendiri". Target regresi sering diubah dari bentuk `(n,)` menjadi `(n, 1)` agar cocok dengan keluaran model `(n, 1)`.'),
  kode('reshape dan unsqueeze', R`import torch

y = torch.tensor([3.0, 5.0, 7.0])
print(y.shape)
print(y.reshape(-1, 1).shape)
print(y.unsqueeze(1).shape)`),
  awas('Target `(n,)` dibandingkan dengan prediksi `(n, 1)` akan di-*broadcast* menjadi `(n, n)`. Loss tetap keluar angka, tetapi salah total. Selalu samakan bentuk target dan prediksi.'),
  h('Dari DataFrame ke tensor'),
  p('Di notebook ventilator, data dari `pd.read_csv` diambil sebagai NumPy dengan `df[kolom].to_numpy()` (atau `.values`) lalu dibungkus `torch.tensor(..., dtype=torch.float32)`.'),
  kode('Fitur dan target', R`import pandas as pd
import torch

df = pd.DataFrame({"a": [1.0, 2.0], "b": [3.0, 4.0], "y": [10.0, 20.0]})
X = torch.tensor(df[["a", "b"]].to_numpy(), dtype=torch.float32)
y = torch.tensor(df["y"].to_numpy(), dtype=torch.float32).reshape(-1, 1)
print(X.shape, y.shape)`),
  h('Operasi dan reduksi per dimensi'),
  p('Operator aritmetika bekerja elemen per elemen dan mengikuti aturan broadcasting yang sama dengan NumPy. `@` adalah perkalian matriks (`torch.matmul`). Reduksi seperti `mean`, `std`, `sum`, `max` menerima `dim`: `dim=0` mereduksi sepanjang baris (hasilnya satu nilai per kolom), `dim=1` sepanjang kolom (satu nilai per baris).'),
  kode('Normalisasi per kolom', R`import torch

X = torch.tensor([[1.0, 100.0], [2.0, 200.0], [3.0, 300.0]])
rata = X.mean(dim=0)
std = X.std(dim=0)
print(rata, std)
print((X - rata) / std)
w = torch.tensor([[0.5], [0.01]])
print(X @ w + 1.0)`),
  p('Notebook ventilator menormalisasi fitur dengan pola persis seperti ini: `(X - X.mean(dim=0)) / X.std(dim=0)`. Tanpa normalisasi, fitur bernilai besar mendominasi gradient dan training menjadi lambat atau tidak stabil. Statistik normalisasi (rata dan std) disimpan agar data baru dinormalisasi dengan angka yang sama.'),
  p('`t.numel()` menghitung banyaknya angka di dalam tensor (hasil kali semua ukuran dimensi): tensor `(600, 3)` berisi 1800 elemen.'),
  p('Untuk mengambil nilai Python dari tensor satu elemen dipakai `.item()`; untuk mengubah seluruh tensor menjadi list dipakai `.tolist()`.'),
  ...ringkasan('Tensor = array + autograd + GPU.', 'Fitur `float32`, label kelas `int64`.', '`shape`, `dim()`, `reshape(-1, 1)`.', '`mean(dim=0)` dan `std(dim=0)` = statistik per kolom.', '`@` = perkalian matriks.'),
];

const T1: Task[] = [
  taskPy({
    id: 'py-torch-1-1', title: 'Tensor pertama', minutes: 8, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['buat_tensor'],
    brief: ['Buat `buat_tensor(data)` yang mengubah list (atau list bersarang) angka menjadi tensor `torch.float32`.'],
    hints: ['`torch.tensor(data, dtype=torch.float32)`'],
    starter: komentar('Task: tensor pertama', '', 'Tulis function buat_tensor(data) yang mengembalikan tensor', 'dengan dtype torch.float32 dari list angka (boleh list bersarang).', 'Jangan lupa import torch.'),
    ref: R`import torch


def buat_tensor(data):
    return torch.tensor(data, dtype=torch.float32)`,
    prelude: DATA,
    tests: R`
@test("Bentuk dan dtype")
def _():
    t = buat_tensor([[1, 2, 3], [4, 5, 6]])
    assert tuple(t.shape) == (2, 3) and t.dtype == torch.float32

@test("Isi tidak berubah")
def _():
    assert buat_tensor([1, 2.5]).tolist() == [1.0, 2.5]
`,
    panduan: ['Import torch.', 'Panggil `torch.tensor` dengan argumen dtype.'],
  }),
  taskPy({
    id: 'py-torch-1-2', title: 'Membaca info tensor', minutes: 8, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['info_tensor'],
    brief: ['Buat `info_tensor(t)` yang mengembalikan dict `{"bentuk": tuple, "dtype": str, "dimensi": int, "elemen": int}`. `dtype` berupa string seperti `"torch.float32"`; `elemen` = banyaknya angka di dalam tensor.'],
    hints: ['`tuple(t.shape)`, `str(t.dtype)`, `t.dim()`, `t.numel()`'],
    starter: komentar('Task: info tensor', '', 'Tulis function info_tensor(t) yang mengembalikan dict:', '  "bentuk"  -> shape sebagai tuple', '  "dtype"   -> dtype sebagai string, misalnya "torch.float32"', '  "dimensi" -> jumlah dimensi', '  "elemen"  -> jumlah seluruh elemen (method numel)'),
    ref: R`def info_tensor(t):
    return {
        "bentuk": tuple(t.shape),
        "dtype": str(t.dtype),
        "dimensi": t.dim(),
        "elemen": t.numel(),
    }`,
    prelude: DATA,
    tests: R`
@test("Tensor fitur lahan")
def _():
    assert info_tensor(X_LAHAN) == {"bentuk": (600, 3), "dtype": "torch.float32", "dimensi": 2, "elemen": 1800}

@test("Tensor label")
def _():
    r = info_tensor(Y_LAHAN)
    assert r["dtype"] == "torch.int64" and r["bentuk"] == (600,) and r["dimensi"] == 1
`,
    panduan: ['Ubah `t.shape` menjadi tuple.', 'Ubah dtype menjadi string.', 'Pakai `dim()` dan `numel()`.'],
  }),
  taskPy({
    id: 'py-torch-1-3', title: 'DataFrame menjadi tensor', minutes: 12, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['dari_dataframe'],
    brief: ['Buat `dari_dataframe(df, fitur, target)` yang mengembalikan `(X, y)`: X tensor `float32` berbentuk `(n, len(fitur))`, y tensor `float32` berbentuk `(n, 1)`.'],
    hints: ['`torch.tensor(df[fitur].to_numpy(), dtype=torch.float32)`', '`.reshape(-1, 1)` untuk target.'],
    starter: komentar('Task: DataFrame menjadi tensor', '', 'Tulis function dari_dataframe(df, fitur, target) yang mengembalikan (X, y):', '- X: kolom-kolom fitur (list nama) sebagai tensor float32, bentuk (n, k)', '- y: kolom target sebagai tensor float32, bentuk (n, 1)'),
    ref: R`import torch


def dari_dataframe(df, fitur, target):
    X = torch.tensor(df[fitur].to_numpy(), dtype=torch.float32)
    y = torch.tensor(df[target].to_numpy(), dtype=torch.float32).reshape(-1, 1)
    return X, y`,
    prelude: DATA,
    tests: R`
@test("Bentuk X dan y")
def _():
    X, y = dari_dataframe(DF_VENT, FITUR_VENT, "pressure")
    assert tuple(X.shape) == (400, 4) and tuple(y.shape) == (400, 1)

@test("dtype float32 dan isi benar")
def _():
    X, y = dari_dataframe(DF_VENT, FITUR_VENT, "pressure")
    assert X.dtype == torch.float32 and y.dtype == torch.float32
    assert close(y[0, 0].item(), float(DF_VENT["pressure"].iloc[0]), 1e-4)
    assert close(X[3, 2].item(), float(DF_VENT["u_in"].iloc[3]), 1e-4)
`,
    panduan: ['Ambil kolom fitur sebagai NumPy, bungkus tensor float32.', 'Lakukan hal sama untuk target lalu reshape ke (n, 1).'],
  }),
  taskPy({
    id: 'py-torch-1-4', title: 'Normalisasi fitur', minutes: 12, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['normalisasi'],
    brief: ['Buat `normalisasi(X)` yang mengembalikan `(X_norm, rata, std)`: rata dan std per kolom (`dim=0`), `X_norm = (X - rata) / std`.'],
    hints: ['`rata = X.mean(dim=0)`', '`std = X.std(dim=0)`'],
    starter: komentar('Task: normalisasi fitur', '', 'Tulis function normalisasi(X) yang:', '1. menghitung rata-rata dan standar deviasi setiap kolom (dim=0),', '2. menghitung X_norm = (X - rata) / std,', '3. mengembalikan tuple (X_norm, rata, std).'),
    ref: R`def normalisasi(X):
    rata = X.mean(dim=0)
    std = X.std(dim=0)
    return (X - rata) / std, rata, std`,
    prelude: DATA,
    tests: R`
_X = torch.tensor(DF_VENT[FITUR_VENT].to_numpy(), dtype=torch.float32)

@test("Setiap kolom rata 0, std 1")
def _():
    Xn, rata, std = normalisasi(_X)
    assert torch.allclose(Xn.mean(dim=0), torch.zeros(4), atol=1e-4)
    assert torch.allclose(Xn.std(dim=0), torch.ones(4), atol=1e-4)

@test("Statistik dikembalikan per kolom")
def _():
    Xn, rata, std = normalisasi(_X)
    assert tuple(rata.shape) == (4,) and tuple(std.shape) == (4,)
    assert close(rata[2].item(), float(DF_VENT["u_in"].mean()), 1e-3)
`,
    panduan: ['Hitung rata & std dengan dim=0.', 'Kurangi lalu bagi; broadcasting menyamakan bentuk.', 'Kembalikan tiga nilai.'],
  }),
  taskPy({
    id: 'py-torch-1-5', title: 'Lapisan linear manual', minutes: 10, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['linear_manual'],
    brief: ['Buat `linear_manual(X, w, b)` yang menghitung keluaran lapisan linear `X @ w + b` (X `(n, k)`, w `(k, m)`, b `(m,)`), lalu mengembalikan hasilnya.'],
    hints: ['`X @ w + b`'],
    starter: komentar('Task: lapisan linear manual', '', 'Tulis function linear_manual(X, w, b) yang menghitung', 'perkalian matriks X dengan w lalu ditambah bias b,', 'dan mengembalikan tensor hasilnya (bentuk (n, m)).'),
    ref: R`def linear_manual(X, w, b):
    return X @ w + b`,
    prelude: DATA,
    tests: R`
@test("Bentuk keluaran")
def _():
    r = linear_manual(X_LAHAN, torch.ones(3, 2), torch.zeros(2))
    assert tuple(r.shape) == (600, 2)

@test("Nilai")
def _():
    X = torch.tensor([[1.0, 2.0], [3.0, 4.0]])
    w = torch.tensor([[1.0], [0.5]])
    b = torch.tensor([10.0])
    assert linear_manual(X, w, b).tolist() == [[12.0], [15.0]]
`,
    panduan: ['Pakai operator `@`.', 'Tambahkan bias; broadcasting menambahkannya ke setiap baris.'],
  }),
];

// ───────────────────────── Materi 2: autograd ─────────────────────────

const MAT2: BlokMateri[] = [
  ...tujuan('Memahami gradient dan peranannya dalam training.', 'Memakai `requires_grad`, `backward()`, dan `.grad`.', 'Memperbarui bobot di dalam `torch.no_grad()` dan mengosongkan gradient.', 'Menulis gradient descent dari nol dengan autograd.'),
  h('Gradient: arah menurunkan loss'),
  p('Training neural network = mencari bobot yang membuat **loss** (ukuran kesalahan) sekecil mungkin. **Gradient** adalah turunan loss terhadap setiap bobot: ia menunjukkan arah di mana loss naik paling cepat. Bergerak sedikit ke arah **berlawanan** gradient menurunkan loss. Langkah ini, diulang ribuan kali, adalah **gradient descent**:'),
  teks('Aturan update', 'w_baru = w - learning_rate × gradient'),
  p('Menghitung turunan model dengan jutaan bobot secara manual mustahil. **Autograd** PyTorch mencatat setiap operasi pada tensor yang `requires_grad=True` dalam sebuah *computational graph*, lalu `loss.backward()` menelusuri graph itu mundur (backpropagation, aturan rantai) dan menyimpan turunannya di atribut `.grad` setiap tensor daun.'),
  kode('Turunan otomatis', R`import torch

x = torch.tensor(3.0, requires_grad=True)
y = x ** 2 + 2 * x
y.backward()
print(x.grad)
print(x.grad.item())`),
  p('Secara manual: y = x² + 2x, turunannya 2x + 2 = 8 di x = 3. Autograd memberi angka yang sama. `.item()` mengambil nilai Python dari tensor satu elemen.'),
  kode('Beberapa variable', R`import torch

a = torch.tensor(2.0, requires_grad=True)
b = torch.tensor(5.0, requires_grad=True)
f = a * b + a ** 2
f.backward()
print(a.grad.item(), b.grad.item())`),
  h('Gradient dari loss'),
  p('Pada regresi linear, prediksi = `X @ w`, dan loss MSE = rata-rata kuadrat selisih. Setelah `loss.backward()`, `w.grad` berbentuk sama dengan `w` dan berisi turunan MSE terhadap setiap bobot.'),
  kode('Gradient MSE', R`import torch

X = torch.tensor([[1.0], [2.0], [3.0]])
y = torch.tensor([[2.0], [4.0], [6.0]])
w = torch.zeros(1, 1, requires_grad=True)
loss = ((X @ w - y) ** 2).mean()
loss.backward()
print(loss.item(), w.grad)`),
  h('Update bobot: no_grad dan zero_'),
  p('Update bobot sendiri **tidak boleh** dicatat ke graph (bukan bagian dari model). Karena itu dibungkus `with torch.no_grad():`. Di dalam blok itu operasi in-place seperti `w -= lr * w.grad` diizinkan pada tensor daun.'),
  p('PyTorch **menjumlahkan** (akumulasi) gradient setiap kali `backward()` dipanggil. Jika tidak dikosongkan, gradient epoch sebelumnya ikut terbawa dan update menjadi salah. Kosongkan dengan `w.grad.zero_()` (garis bawah di akhir nama method = in-place) setelah update. Nanti optimizer melakukannya dengan `optimizer.zero_grad()`.'),
  kode('Satu langkah gradient descent', R`import torch

w = torch.tensor([1.0], requires_grad=True)
loss = (w * 3 - 6) ** 2
loss.sum().backward()
with torch.no_grad():
    w -= 0.05 * w.grad
w.grad.zero_()
print(w, w.grad)`),
  awas('Lupa `zero_()` adalah bug training paling klasik di PyTorch: loss turun di awal lalu meledak karena gradient terus bertumpuk.'),
  h('Gradient descent penuh'),
  p('Gabungkan semuanya dalam for loop: hitung prediksi, hitung loss, `backward()`, update dalam `no_grad`, kosongkan gradient. Setelah selesai, `detach()` mengembalikan tensor yang sama tanpa ikatan ke graph, aman untuk disimpan atau dikonversi ke NumPy.'),
  tabel(['Istilah', 'Arti'], ['`requires_grad=True`', 'tensor ini dilacak autograd (biasanya bobot)'], ['`backward()`', 'hitung semua gradient dari sebuah loss skalar'], ['`.grad`', 'gradient yang tersimpan di tensor daun'], ['`torch.no_grad()`', 'blok tanpa pencatatan graph (update, evaluasi)'], ['`.zero_()`', 'isi tensor dengan 0 secara in-place'], ['`.detach()`', 'tensor tanpa riwayat graph']),
  ...ringkasan('Gradient menunjuk arah loss naik; turun dengan `w -= lr * grad`.', '`backward()` mengisi `.grad`.', 'Update di dalam `no_grad`, lalu `grad.zero_()`.', '`detach()` sebelum menyimpan hasil.'),
];

const T2: Task[] = [
  taskPy({
    id: 'py-torch-2-1', title: 'Turunan pertama', minutes: 8, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['turunan'],
    brief: ['Buat `turunan(x)` yang menghitung turunan f(x) = x³ − 4x di titik `x` (float) memakai autograd, dan mengembalikan float.'],
    hints: ['`t = torch.tensor(x, requires_grad=True)`', '`f = t ** 3 - 4 * t`, lalu `f.backward()` dan `t.grad.item()`'],
    starter: komentar('Task: turunan pertama', '', 'Tulis function turunan(x) yang:', '1. membuat tensor dari x yang dilacak autograd,', '2. menghitung f = x pangkat 3 dikurangi 4x,', '3. menjalankan backward,', '4. mengembalikan gradient-nya sebagai float.'),
    ref: R`import torch


def turunan(x):
    t = torch.tensor(float(x), requires_grad=True)
    f = t ** 3 - 4 * t
    f.backward()
    return t.grad.item()`,
    prelude: DATA,
    tests: R`
@test("Sesuai turunan 3x^2 - 4")
def _():
    for x in [0.0, 1.0, 2.0, -1.5]:
        assert close(turunan(x), 3 * x * x - 4, 1e-4), x

@test("Mengembalikan float")
def _():
    assert type(turunan(2.0)) is float
`,
    panduan: ['Buat tensor ber-`requires_grad`.', 'Tulis f dengan operator Python.', '`backward()` lalu ambil `.grad.item()`.'],
  }),
  taskPy({
    id: 'py-torch-2-2', title: 'Gradient dua variable', minutes: 10, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['gradien_dua'],
    brief: ['Buat `gradien_dua(a, b)` untuk f = a·b + a² + 3b. Kembalikan tuple `(df/da, df/db)` sebagai float, dihitung dengan autograd.'],
    hints: ['Buat dua tensor `requires_grad=True`, satu `backward()`.'],
    starter: komentar('Task: gradient dua variable', '', 'Tulis function gradien_dua(a, b) yang menghitung gradient dari', 'f = a*b + a**2 + 3*b terhadap a dan b dengan autograd,', 'lalu mengembalikan tuple (gradient_a, gradient_b) sebagai float.'),
    ref: R`import torch


def gradien_dua(a, b):
    ta = torch.tensor(float(a), requires_grad=True)
    tb = torch.tensor(float(b), requires_grad=True)
    f = ta * tb + ta ** 2 + 3 * tb
    f.backward()
    return ta.grad.item(), tb.grad.item()`,
    prelude: DATA,
    tests: R`
@test("df/da = b + 2a, df/db = a + 3")
def _():
    assert close(gradien_dua(2.0, 5.0), (9.0, 5.0)) and close(gradien_dua(-1.0, 0.5), (-1.5, 2.0))
`,
    panduan: ['Dua tensor daun.', 'Satu ekspresi f.', 'Satu backward, dua gradient.'],
  }),
  taskPy({
    id: 'py-torch-2-3', title: 'Gradient loss MSE', minutes: 12, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['gradien_mse'],
    brief: ['Buat `gradien_mse(X, y, w)` (w sudah `requires_grad=True`): hitung loss = rata-rata (X @ w − y)², jalankan backward, kembalikan tuple `(loss_float, w.grad)`.'],
    hints: ['`loss = ((X @ w - y) ** 2).mean()`', '`return loss.item(), w.grad`'],
    starter: komentar('Task: gradient loss MSE', '', 'Tulis function gradien_mse(X, y, w) yang:', '1. menghitung prediksi X @ w,', '2. menghitung loss MSE (rata-rata kuadrat selisih dengan y),', '3. menjalankan backward,', '4. mengembalikan tuple (loss sebagai float, gradient w).'),
    ref: R`def gradien_mse(X, y, w):
    loss = ((X @ w - y) ** 2).mean()
    loss.backward()
    return loss.item(), w.grad`,
    prelude: DATA,
    tests: R`
@test("Contoh kecil")
def _():
    X = torch.tensor([[1.0], [2.0], [3.0]])
    y = torch.tensor([[2.0], [4.0], [6.0]])
    w = torch.zeros(1, 1, requires_grad=True)
    loss, g = gradien_mse(X, y, w)
    assert close(loss, 56 / 3, 1e-4) and close(g.item(), -56 / 3, 1e-4)

@test("Gradient nol di titik optimum")
def _():
    X = torch.tensor([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])
    w = torch.tensor([[2.0], [-1.0]], requires_grad=True)
    loss, g = gradien_mse(X, X @ w.detach(), w)
    assert loss == 0.0 and tuple(g.shape) == (2, 1) and g.abs().max().item() == 0.0
`,
    panduan: ['Hitung loss MSE dengan operator tensor.', 'Panggil backward.', 'Ambil item loss dan gradient w.'],
  }),
  taskPy({
    id: 'py-torch-2-4', title: 'Satu langkah gradient descent', minutes: 12, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['langkah_gd'],
    brief: ['Buat `langkah_gd(w, lr)` untuk tensor w yang `.grad`-nya sudah terisi: kurangi w dengan `lr * w.grad` di dalam `torch.no_grad()`, lalu kosongkan gradient dengan `zero_()`. Kembalikan w.'],
    hints: ['`with torch.no_grad():` lalu `w -= lr * w.grad`', '`w.grad.zero_()`'],
    starter: komentar('Task: satu langkah gradient descent', '', 'Tulis function langkah_gd(w, lr) yang:', '1. di dalam blok torch.no_grad(), mengurangi w dengan lr kali gradient-nya', '   (in-place),', '2. mengosongkan gradient w dengan method zero_,', '3. mengembalikan w.'),
    ref: R`import torch


def langkah_gd(w, lr):
    with torch.no_grad():
        w -= lr * w.grad
    w.grad.zero_()
    return w`,
    prelude: DATA,
    tests: R`
@test("Bobot bergerak berlawanan gradient")
def _():
    w = torch.tensor([1.0, -2.0], requires_grad=True)
    (w ** 2).sum().backward()
    langkah_gd(w, 0.1)
    assert close(w.detach().tolist(), [0.8, -1.6], 1e-6)

@test("Gradient dikosongkan & tetap tensor yang sama")
def _():
    w = torch.tensor([3.0], requires_grad=True)
    (w * 2).sum().backward()
    r = langkah_gd(w, 0.5)
    assert r is w and w.grad.item() == 0.0 and w.requires_grad
`,
    panduan: ['Blok `with torch.no_grad():`.', 'Update in-place dengan `-=`.', 'Kosongkan gradient setelah blok.'],
  }),
  taskPy({
    id: 'py-torch-2-5', title: 'Regresi dengan autograd', minutes: 18, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['regresi_gd'],
    brief: ['Buat `regresi_gd(X, y, epoch=300, lr=0.1)`: bobot `w` = zeros `(k, 1)` dan bias `b` = zeros `(1,)`, keduanya `requires_grad=True`. Ulangi `epoch` kali: prediksi `X @ w + b`, loss MSE, backward, update keduanya dalam `no_grad`, kosongkan gradient. Kembalikan `(w.detach(), b.detach())`.'],
    hints: ['`w = torch.zeros(k, 1, requires_grad=True)`', 'Update `w` dan `b` di blok `no_grad` yang sama, lalu `w.grad.zero_()` dan `b.grad.zero_()`.'],
    starter: komentar('Task: regresi linear dengan autograd', '', 'Tulis function regresi_gd(X, y, epoch=300, lr=0.1) yang:', '1. membuat bobot w berisi nol bentuk (jumlah_fitur, 1) dan bias b nol bentuk (1,),', '   keduanya dilacak autograd,', '2. mengulang sebanyak epoch:', '   - prediksi = X @ w + b', '   - loss = MSE antara prediksi dan y', '   - backward', '   - update w dan b (no_grad), lalu kosongkan gradient keduanya', '3. mengembalikan (w, b) yang sudah di-detach.'),
    ref: R`import torch


def regresi_gd(X, y, epoch=300, lr=0.1):
    w = torch.zeros(X.shape[1], 1, requires_grad=True)
    b = torch.zeros(1, requires_grad=True)
    for _ in range(epoch):
        loss = ((X @ w + b - y) ** 2).mean()
        loss.backward()
        with torch.no_grad():
            w -= lr * w.grad
            b -= lr * b.grad
        w.grad.zero_()
        b.grad.zero_()
    return w.detach(), b.detach()`,
    prelude: DATA,
    tests: R`
@test("Menemukan bobot sebenarnya")
def _():
    torch.manual_seed(0)
    X = torch.randn(200, 2)
    y = X @ torch.tensor([[2.0], [-3.0]]) + 0.5
    w, b = regresi_gd(X, y)
    assert torch.allclose(w, torch.tensor([[2.0], [-3.0]]), atol=1e-2), w
    assert close(b.item(), 0.5, 1e-2) and not w.requires_grad

@test("Data ventilator ternormalisasi")
def _():
    X = torch.tensor(DF_VENT[FITUR_VENT].to_numpy(), dtype=torch.float32)
    X = (X - X.mean(dim=0)) / X.std(dim=0)
    y = torch.tensor(DF_VENT["pressure"].to_numpy(), dtype=torch.float32).reshape(-1, 1)
    w, b = regresi_gd(X, y, epoch=200)
    mse = ((X @ w + b - y) ** 2).mean().item()
    assert mse < 0.4, f"MSE {mse:.3f} terlalu besar"
`,
    panduan: ['Inisialisasi w dan b.', 'Loop: prediksi, loss, backward.', 'Update dalam no_grad, kosongkan gradient.', 'Kembalikan hasil detach.'],
  }),
];

// ───────────────────────── Materi 3: nn.Module ─────────────────────────

const MAT3: BlokMateri[] = [
  ...tujuan('Membangun model sebagai class turunan `nn.Module`.', 'Memakai `nn.Linear`, fungsi aktivasi, `nn.Sequential`, dan `nn.Dropout`.', 'Menghitung dan membekukan parameter.'),
  h('nn.Module'),
  p('Menulis `w` dan `b` sendiri cepat merepotkan saat model punya banyak lapisan. `torch.nn` menyediakan blok bangunan. Setiap model adalah class turunan `nn.Module` dengan dua bagian: `__init__` (membuat lapisan) dan `forward` (menghitung keluaran dari input). Di notebook ventilator, `class Model(nn.Module)` menyimpan `self.linear = nn.Linear(...)` dan `forward` mengembalikan `self.linear(x)`.'),
  kode('Model paling sederhana', R`import torch
from torch import nn


class Regresi(nn.Module):
    def __init__(self, masuk):
        super().__init__()
        self.linear = nn.Linear(masuk, 1)

    def forward(self, x):
        return self.linear(x)


model = Regresi(4)
print(model)
print(model(torch.randn(5, 4)).shape)`),
  p('`super().__init__()` **wajib** dipanggil pertama kali: ia menyiapkan tempat penyimpanan parameter dan sub-modul. Setiap lapisan yang disimpan sebagai atribut (`self.linear = ...`) otomatis terdaftar, sehingga `model.parameters()` bisa menemukan semua bobotnya. Model dipanggil seperti function: `model(x)`, bukan `model.forward(x)`, karena `__call__` milik `nn.Module` menjalankan `forward` sekaligus hook-hook internal.'),
  h('nn.Linear'),
  p('`nn.Linear(masuk, keluar)` menyimpan `weight` berbentuk `(keluar, masuk)` dan `bias` `(keluar,)`, lalu menghitung `x @ weight.T + bias`. Persis `linear_manual` yang kamu tulis di Materi 1, dengan bobot yang sudah diinisialisasi acak dan ber-`requires_grad=True`. Jumlah parameternya `masuk × keluar + keluar`.'),
  h('Aktivasi: sumber non-linearitas'),
  p('Menumpuk dua lapisan linear tanpa apa-apa di antaranya tetap linear (perkalian matriks dua kali = satu perkalian matriks). Fungsi **aktivasi** non-linear di antara lapisan memberi kemampuan memodelkan pola melengkung. Yang paling umum adalah **ReLU**: `max(0, x)`.'),
  tabel(['Modul', 'Rumus', 'Dipakai'], ['`nn.ReLU()`', 'max(0, x)', 'lapisan tersembunyi (default)'], ['`nn.Sigmoid()`', '1 / (1 + e^(−x))', 'peluang biner'], ['`nn.Tanh()`', '(e^x − e^(−x)) / (e^x + e^(−x))', 'keluaran −1 sampai 1'], ['`nn.Dropout(p)`', 'nolkan acak p bagian saat training', 'regularisasi, mencegah overfit']),
  kode('MLP: Multi-Layer Perceptron', R`import torch
from torch import nn


class Mlp(nn.Module):
    def __init__(self, masuk, tersembunyi, keluar):
        super().__init__()
        self.lapis1 = nn.Linear(masuk, tersembunyi)
        self.aktivasi = nn.ReLU()
        self.lapis2 = nn.Linear(tersembunyi, keluar)

    def forward(self, x):
        return self.lapis2(self.aktivasi(self.lapis1(x)))


print(Mlp(3, 8, 2)(torch.randn(4, 3)).shape)`),
  h('nn.Sequential'),
  p('Jika data hanya mengalir lurus dari lapisan ke lapisan, `nn.Sequential(...)` membuat model tanpa menulis class. Lapisan bisa diambil dengan index (`model[0]`) dan dihitung jumlahnya dengan `len(model)`.'),
  kode('Sequential dengan Dropout', R`from torch import nn

model = nn.Sequential(
    nn.Linear(3, 16),
    nn.ReLU(),
    nn.Dropout(0.2),
    nn.Linear(16, 2),
)
print(model[0])
print(len(model))`),
  p('`nn.Dropout` hanya aktif saat mode training. `model.train()` menyalakannya; `model.eval()` mematikannya agar prediksi deterministik. Atribut `model.training` menunjukkan mode saat ini.'),
  h('Parameter: menghitung dan membekukan'),
  p('`model.parameters()` adalah generator semua tensor bobot. `p.numel()` memberi jumlah angka di satu tensor; dijumlahkan memberi ukuran model. Mengatur `p.requires_grad = False` **membekukan** bobot itu: tidak lagi diperbarui saat training. Teknik ini dipakai pada **transfer learning**: backbone yang sudah dilatih (misalnya ResNet atau DINOv2 di RF-DETR) dibekukan, hanya kepala baru yang dilatih.'),
  kode('Hitung parameter yang bisa dilatih', R`from torch import nn

model = nn.Sequential(nn.Linear(3, 4), nn.ReLU(), nn.Linear(4, 1))
for nama, p in model.named_parameters():
    print(nama, tuple(p.shape), p.numel())
print(sum(p.numel() for p in model.parameters() if p.requires_grad))`),
  ...ringkasan('Model = class turunan `nn.Module` dengan `__init__` dan `forward`.', 'Panggil `super().__init__()` lebih dulu.', '`nn.Linear`, aktivasi (`ReLU`), `nn.Sequential`, `nn.Dropout`.', '`parameters()`, `numel()`, `requires_grad = False` untuk membekukan.'),
];

const T3: Task[] = [
  taskPy({
    id: 'py-torch-3-1', title: 'Class model regresi', minutes: 12, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['RegresiTekanan'],
    brief: ['Buat class `RegresiTekanan(nn.Module)` dengan `__init__(self, masuk)` yang menyimpan `self.linear = nn.Linear(masuk, 1)`, dan `forward(self, x)` yang mengembalikan `self.linear(x)`.'],
    hints: ['Jangan lupa `super().__init__()`.', '`from torch import nn`'],
    starter: komentar('Task: class model regresi', '', 'Tulis class RegresiTekanan turunan nn.Module:', '- __init__(self, masuk): panggil super().__init__(), lalu simpan', '  self.linear = lapisan linear dari masuk fitur ke 1 keluaran', '- forward(self, x): kembalikan hasil self.linear(x)'),
    ref: R`from torch import nn


class RegresiTekanan(nn.Module):
    def __init__(self, masuk):
        super().__init__()
        self.linear = nn.Linear(masuk, 1)

    def forward(self, x):
        return self.linear(x)`,
    prelude: DATA,
    tests: R`
@test("Turunan nn.Module dengan lapisan linear")
def _():
    m = RegresiTekanan(4)
    assert isinstance(m, torch.nn.Module) and isinstance(m.linear, torch.nn.Linear)
    assert tuple(m.linear.weight.shape) == (1, 4)

@test("forward menghasilkan (n, 1)")
def _():
    m = RegresiTekanan(4)
    assert tuple(m(torch.randn(7, 4)).shape) == (7, 1)
    assert len(list(m.parameters())) == 2
`,
    panduan: ['Definisikan class turunan nn.Module.', 'Di `__init__`, panggil super lalu buat lapisan.', 'Di `forward`, teruskan x ke lapisan.'],
  }),
  taskPy({
    id: 'py-torch-3-2', title: 'MLP dengan ReLU', minutes: 14, pkgs: TORCH, kasus: KASUS_LAHAN, fungsi: ['Mlp'],
    brief: ['Buat class `Mlp(nn.Module)` dengan `__init__(self, masuk, tersembunyi, keluar)`: `self.lapis1 = nn.Linear(masuk, tersembunyi)`, `self.aktivasi = nn.ReLU()`, `self.lapis2 = nn.Linear(tersembunyi, keluar)`. `forward` menjalankan lapis1 → aktivasi → lapis2.'],
    hints: ['`return self.lapis2(self.aktivasi(self.lapis1(x)))`'],
    starter: komentar('Task: MLP dengan ReLU', '', 'Tulis class Mlp turunan nn.Module:', '- __init__(self, masuk, tersembunyi, keluar):', '    self.lapis1   = linear masuk -> tersembunyi', '    self.aktivasi = ReLU', '    self.lapis2   = linear tersembunyi -> keluar', '- forward(self, x): lapis1, lalu aktivasi, lalu lapis2'),
    ref: R`from torch import nn


class Mlp(nn.Module):
    def __init__(self, masuk, tersembunyi, keluar):
        super().__init__()
        self.lapis1 = nn.Linear(masuk, tersembunyi)
        self.aktivasi = nn.ReLU()
        self.lapis2 = nn.Linear(tersembunyi, keluar)

    def forward(self, x):
        return self.lapis2(self.aktivasi(self.lapis1(x)))`,
    prelude: DATA,
    tests: R`
@test("Struktur lapisan")
def _():
    m = Mlp(3, 16, 3)
    assert tuple(m.lapis1.weight.shape) == (16, 3) and tuple(m.lapis2.weight.shape) == (3, 16)
    assert isinstance(m.aktivasi, torch.nn.ReLU)

@test("forward memakai ReLU")
def _():
    m = Mlp(3, 4, 1)
    x = torch.randn(5, 3)
    harap = m.lapis2(m.lapis1(x).relu())
    assert torch.allclose(m(x), harap) and tuple(m(X_LAHAN).shape) == (600, 1)
`,
    panduan: ['Tiga atribut di `__init__`.', 'forward: rangkai ketiganya.'],
  }),
  taskPy({
    id: 'py-torch-3-3', title: 'Sequential dengan Dropout', minutes: 12, pkgs: TORCH, kasus: KASUS_LAHAN, fungsi: ['buat_sequential'],
    brief: ['Buat `buat_sequential(masuk, tersembunyi, keluar, p=0.2)` yang mengembalikan `nn.Sequential(Linear(masuk, tersembunyi), ReLU(), Dropout(p), Linear(tersembunyi, keluar))`.'],
    hints: ['`nn.Sequential(nn.Linear(...), nn.ReLU(), nn.Dropout(p), nn.Linear(...))`'],
    starter: komentar('Task: Sequential dengan Dropout', '', 'Tulis function buat_sequential(masuk, tersembunyi, keluar, p=0.2) yang', 'mengembalikan nn.Sequential berisi (urutan ini):', '  1. linear masuk -> tersembunyi', '  2. ReLU', '  3. Dropout dengan peluang p', '  4. linear tersembunyi -> keluar'),
    ref: R`from torch import nn


def buat_sequential(masuk, tersembunyi, keluar, p=0.2):
    return nn.Sequential(
        nn.Linear(masuk, tersembunyi),
        nn.ReLU(),
        nn.Dropout(p),
        nn.Linear(tersembunyi, keluar),
    )`,
    prelude: DATA,
    tests: R`
@test("Empat lapisan berurutan")
def _():
    m = buat_sequential(3, 8, 3, p=0.3)
    assert len(m) == 4
    jenis = [type(x).__name__ for x in m]
    assert jenis == ["Linear", "ReLU", "Dropout", "Linear"], jenis
    assert m[2].p == 0.3 and m[3].out_features == 3

@test("Dropout mati saat eval")
def _():
    m = buat_sequential(3, 8, 2, p=0.5)
    m.eval()
    assert not m.training and torch.allclose(m(X_LAHAN[:10]), m(X_LAHAN[:10]))
`,
    panduan: ['Tulis keempat lapisan sebagai argumen `nn.Sequential`.'],
  }),
  taskPy({
    id: 'py-torch-3-4', title: 'Menghitung parameter', minutes: 10, pkgs: TORCH, kasus: KASUS_LAHAN, fungsi: ['hitung_parameter'],
    brief: ['Buat `hitung_parameter(model)` yang mengembalikan dict `{"total": int, "dilatih": int}`: total semua elemen parameter, dan yang `requires_grad` saja.'],
    hints: ['`sum(p.numel() for p in model.parameters())`', 'Tambahkan `if p.requires_grad` untuk yang dilatih.'],
    starter: komentar('Task: menghitung parameter', '', 'Tulis function hitung_parameter(model) yang mengembalikan dict:', '  "total"   -> jumlah elemen semua parameter model', '  "dilatih" -> jumlah elemen parameter yang requires_grad-nya True'),
    ref: R`def hitung_parameter(model):
    total = sum(p.numel() for p in model.parameters())
    dilatih = sum(p.numel() for p in model.parameters() if p.requires_grad)
    return {"total": total, "dilatih": dilatih}`,
    prelude: DATA,
    tests: R`
@test("MLP 3-16-3")
def _():
    m = torch.nn.Sequential(torch.nn.Linear(3, 16), torch.nn.ReLU(), torch.nn.Linear(16, 3))
    assert hitung_parameter(m) == {"total": 3 * 16 + 16 + 16 * 3 + 3, "dilatih": 115}

@test("Parameter beku tidak dihitung sebagai dilatih")
def _():
    m = torch.nn.Sequential(torch.nn.Linear(3, 16), torch.nn.ReLU(), torch.nn.Linear(16, 3))
    for p in m[0].parameters():
        p.requires_grad = False
    assert hitung_parameter(m) == {"total": 115, "dilatih": 51}
`,
    panduan: ['Iterasi `model.parameters()`.', 'Jumlahkan `numel()`; saring dengan `requires_grad`.'],
  }),
  taskPy({
    id: 'py-torch-3-5', title: 'Membekukan backbone', minutes: 12, pkgs: TORCH, kasus: KASUS_LAHAN, fungsi: ['bekukan_awal'],
    brief: ['Buat `bekukan_awal(model, n)` untuk `nn.Sequential`: bekukan (set `requires_grad = False`) semua parameter di `n` lapisan pertama, biarkan sisanya. Kembalikan model yang sama.'],
    hints: ['`for lapis in model[:n]:` lalu `for p in lapis.parameters():`'],
    starter: komentar('Task: membekukan backbone (transfer learning)', '', 'Tulis function bekukan_awal(model, n) untuk model nn.Sequential yang:', '- membuat semua parameter di n lapisan pertama tidak dilatih', '  (requires_grad = False),', '- membiarkan lapisan sisanya tetap dilatih,', '- mengembalikan model itu sendiri.'),
    ref: R`def bekukan_awal(model, n):
    for i in range(n):
        for p in model[i].parameters():
            p.requires_grad = False
    return model`,
    prelude: DATA,
    tests: R`
def _buat():
    return torch.nn.Sequential(torch.nn.Linear(3, 8), torch.nn.ReLU(), torch.nn.Linear(8, 8), torch.nn.ReLU(), torch.nn.Linear(8, 3))

@test("Lapisan awal beku")
def _():
    m = bekukan_awal(_buat(), 2)
    assert all(not p.requires_grad for p in m[0].parameters())
    assert all(p.requires_grad for p in m[2].parameters()) and all(p.requires_grad for p in m[4].parameters())

@test("Mengembalikan model yang sama, n = 3")
def _():
    m = _buat()
    assert bekukan_awal(m, 3) is m
    assert [p.requires_grad for p in m.parameters()] == [False, False, False, False, True, True]
`,
    panduan: ['Loop index lapisan 0..n-1.', 'Untuk setiap parameter lapisan itu, set requires_grad False.', 'Kembalikan model.'],
  }),
];

// ───────────────────────── Materi 4: loss, optimizer, training loop ─────────────────────────

const MAT4: BlokMateri[] = [
  ...tujuan('Memakai loss function bawaan (`nn.MSELoss`, `nn.L1Loss`).', 'Memakai optimizer (`torch.optim.SGD`, `torch.optim.Adam`).', 'Menulis `train_step`, `evaluasi`, dan `fit` dengan riwayat loss seperti di notebook ventilator.'),
  h('Lima baris inti training'),
  p('Seluruh training PyTorch, dari regresi kecil sampai model bahasa besar, berputar pada lima baris yang sama:'),
  kode('Training step', R`import torch
from torch import nn

model = nn.Linear(2, 1)
loss_fn = nn.MSELoss()
optimizer = torch.optim.SGD(model.parameters(), lr=0.1)
xb, yb = torch.randn(8, 2), torch.randn(8, 1)

optimizer.zero_grad()
pred = model(xb)
loss = loss_fn(pred, yb)
loss.backward()
optimizer.step()
print(loss.item())`),
  tabel(['Baris', 'Apa yang terjadi'], ['`optimizer.zero_grad()`', 'kosongkan gradient langkah sebelumnya'], ['`pred = model(xb)`', 'forward pass'], ['`loss = loss_fn(pred, yb)`', 'ukur kesalahan (tensor skalar)'], ['`loss.backward()`', 'backpropagation: isi `.grad` setiap parameter'], ['`optimizer.step()`', 'update semua parameter memakai `.grad`']),
  h('Loss function'),
  tabel(['Loss', 'Rumus', 'Untuk'], ['`nn.MSELoss()`', 'rata-rata (pred − y)²', 'regresi; menghukum keras kesalahan besar'], ['`nn.L1Loss()`', 'rata-rata |pred − y| (MAE)', 'regresi; lebih tahan outlier (metrik kompetisi ventilator)'], ['`nn.CrossEntropyLoss()`', 'softmax + negative log likelihood', 'klasifikasi multi-kelas'], ['`nn.BCEWithLogitsLoss()`', 'sigmoid + binary cross entropy', 'klasifikasi biner']),
  p('Notebook ventilator memakai `F.mse_loss(out, targets)` dari `torch.nn.functional`. Bentuk class (`nn.MSELoss()`) dan bentuk function (`F.mse_loss`) memberi hasil sama.'),
  h('Optimizer'),
  p('Optimizer menyimpan daftar parameter dan aturan update. **SGD** melakukan `w -= lr * grad` (dengan `momentum`, ia mengingat arah sebelumnya sehingga lebih mulus). **Adam** menyesuaikan learning rate per parameter berdasarkan rata-rata gradient dan kuadratnya; biasanya cepat konvergen tanpa banyak tuning, sehingga menjadi pilihan default.'),
  kode('Membuat optimizer', R`import torch
from torch import nn

model = nn.Linear(4, 1)
sgd = torch.optim.SGD(model.parameters(), lr=0.01, momentum=0.9)
adam = torch.optim.Adam(model.parameters(), lr=0.001)
print(sgd)
print(adam)`),
  awas('Learning rate terlalu besar membuat loss naik-turun atau meledak menjadi `nan`; terlalu kecil membuat training sangat lambat. Coba beberapa nilai (misalnya 0,1; 0,01; 0,001).'),
  h('Mode train dan eval'),
  p('`model.train()` mengaktifkan perilaku khusus training (Dropout aktif, BatchNorm memperbarui statistik). `model.eval()` mematikannya. Evaluasi juga dibungkus `torch.no_grad()` agar tidak membangun graph (hemat memori dan lebih cepat). Lupa `eval()` membuat skor validasi berubah-ubah karena Dropout masih aktif.'),
  h('fit dan riwayat'),
  p('Notebook ventilator membungkus semuanya dalam `fit_model(epochs, lr, model, train_loader, val_loader, opt_func=torch.optim.SGD)` yang mengembalikan `history`: list hasil validasi setiap epoch. Riwayat ini dipakai untuk menggambar kurva loss train vs validasi, alat utama mendeteksi overfitting (loss train terus turun sementara validasi berbalik naik).'),
  kode('Kerangka fit', R`riwayat = []
for epoch in range(3):
    train_loss = 0.5 / (epoch + 1)
    val_loss = 0.6 / (epoch + 1)
    riwayat.append({"epoch": epoch, "train_loss": train_loss, "val_loss": val_loss})
print(riwayat[-1])`),
  ...ringkasan('zero_grad → forward → loss → backward → step.', 'MSE/MAE untuk regresi, CrossEntropy untuk klasifikasi.', 'Adam sebagai default, SGD + momentum sebagai alternatif.', '`eval()` + `no_grad()` saat evaluasi.', 'Simpan riwayat loss per epoch.'),
];

const T4: Task[] = [
  taskPy({
    id: 'py-torch-4-1', title: 'MSE dan MAE', minutes: 8, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['hitung_loss'],
    brief: ['Buat `hitung_loss(pred, target)` yang mengembalikan dict `{"mse": float, "mae": float}` memakai `nn.MSELoss()` dan `nn.L1Loss()`, dibulatkan 4 desimal.'],
    hints: ['`nn.MSELoss()(pred, target).item()`'],
    starter: komentar('Task: MSE dan MAE', '', 'Tulis function hitung_loss(pred, target) yang mengembalikan dict:', '  "mse" -> nilai nn.MSELoss sebagai float (4 desimal)', '  "mae" -> nilai nn.L1Loss sebagai float (4 desimal)'),
    ref: R`from torch import nn


def hitung_loss(pred, target):
    mse = nn.MSELoss()(pred, target).item()
    mae = nn.L1Loss()(pred, target).item()
    return {"mse": round(mse, 4), "mae": round(mae, 4)}`,
    prelude: DATA,
    tests: R`
@test("Nilai")
def _():
    p = torch.tensor([[1.0], [2.0], [6.0]])
    t = torch.tensor([[1.0], [3.0], [3.0]])
    assert hitung_loss(p, t) == {"mse": round(10 / 3, 4), "mae": round(4 / 3, 4)}
`,
    panduan: ['Buat objek loss lalu panggil seperti function.', 'Ambil `.item()` dan bulatkan.'],
  }),
  taskPy({
    id: 'py-torch-4-2', title: 'Memilih optimizer', minutes: 10, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['buat_optimizer'],
    brief: ['Buat `buat_optimizer(model, nama="adam", lr=0.01)`: `"adam"` → `torch.optim.Adam`, `"sgd"` → `torch.optim.SGD` dengan `momentum=0.9`, nama lain → `raise ValueError`.'],
    hints: ['`torch.optim.Adam(model.parameters(), lr=lr)`'],
    starter: komentar('Task: memilih optimizer', '', 'Tulis function buat_optimizer(model, nama="adam", lr=0.01) yang:', '- "adam" -> optimizer Adam untuk parameter model dengan lr', '- "sgd"  -> optimizer SGD dengan lr dan momentum 0.9', '- nama lain -> raise ValueError'),
    ref: R`import torch


def buat_optimizer(model, nama="adam", lr=0.01):
    if nama == "adam":
        return torch.optim.Adam(model.parameters(), lr=lr)
    if nama == "sgd":
        return torch.optim.SGD(model.parameters(), lr=lr, momentum=0.9)
    raise ValueError(f"optimizer tidak dikenal: {nama}")`,
    prelude: DATA,
    tests: R`
@test("Jenis & hyperparameter")
def _():
    m = torch.nn.Linear(4, 1)
    a = buat_optimizer(m)
    s = buat_optimizer(m, "sgd", 0.1)
    assert isinstance(a, torch.optim.Adam) and a.param_groups[0]["lr"] == 0.01
    assert isinstance(s, torch.optim.SGD) and s.param_groups[0]["momentum"] == 0.9

@test("Nama tidak dikenal")
def _():
    try:
        buat_optimizer(torch.nn.Linear(2, 1), "rmsprop")
    except ValueError:
        return
    assert False, "harus raise ValueError"
`,
    panduan: ['Dua cabang if untuk adam dan sgd.', 'Selain itu raise ValueError.'],
  }),
  taskPy({
    id: 'py-torch-4-3', title: 'train_step', minutes: 12, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['train_step'],
    brief: ['Buat `train_step(model, xb, yb, loss_fn, optimizer)` yang menjalankan satu langkah training (mode train, zero_grad, forward, loss, backward, step) dan mengembalikan loss sebagai float.'],
    hints: ['`model.train()` lalu lima baris inti.', '`return loss.item()`'],
    starter: komentar('Task: train_step', '', 'Tulis function train_step(model, xb, yb, loss_fn, optimizer) yang:', '1. mengaktifkan mode training model,', '2. mengosongkan gradient lewat optimizer,', '3. forward, hitung loss, backward, step,', '4. mengembalikan loss sebagai float.'),
    ref: R`def train_step(model, xb, yb, loss_fn, optimizer):
    model.train()
    optimizer.zero_grad()
    loss = loss_fn(model(xb), yb)
    loss.backward()
    optimizer.step()
    return loss.item()`,
    prelude: DATA,
    tests: R`
@test("Loss turun setelah beberapa langkah")
def _():
    torch.manual_seed(0)
    m = torch.nn.Linear(2, 1)
    opt = torch.optim.SGD(m.parameters(), lr=0.1)
    X = torch.randn(64, 2)
    y = X @ torch.tensor([[1.5], [-2.0]])
    awal = train_step(m, X, y, torch.nn.MSELoss(), opt)
    for _ in range(30):
        akhir = train_step(m, X, y, torch.nn.MSELoss(), opt)
    assert type(awal) is float and akhir < awal * 0.1

@test("Gradient tidak menumpuk")
def _():
    torch.manual_seed(1)
    m = torch.nn.Linear(1, 1)
    opt = torch.optim.SGD(m.parameters(), lr=0.0)
    X, y = torch.ones(4, 1), torch.zeros(4, 1)
    train_step(m, X, y, torch.nn.MSELoss(), opt)
    g1 = m.weight.grad.item()
    train_step(m, X, y, torch.nn.MSELoss(), opt)
    assert close(m.weight.grad.item(), g1, 1e-6), "panggil optimizer.zero_grad()"
`,
    panduan: ['Mode train.', 'zero_grad, forward, loss, backward, step.', 'Kembalikan item loss.'],
  }),
  taskPy({
    id: 'py-torch-4-4', title: 'Evaluasi tanpa gradient', minutes: 10, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['evaluasi'],
    brief: ['Buat `evaluasi(model, X, y, loss_fn)` yang memasang mode eval, menghitung loss di dalam `torch.no_grad()`, dan mengembalikan float.'],
    hints: ['`model.eval()`', '`with torch.no_grad():`'],
    starter: komentar('Task: evaluasi', '', 'Tulis function evaluasi(model, X, y, loss_fn) yang:', '1. memasang mode evaluasi pada model,', '2. di dalam torch.no_grad(), menghitung loss prediksi model terhadap y,', '3. mengembalikan loss sebagai float.'),
    ref: R`import torch


def evaluasi(model, X, y, loss_fn):
    model.eval()
    with torch.no_grad():
        loss = loss_fn(model(X), y)
    return loss.item()`,
    prelude: DATA,
    tests: R`
@test("Mode eval & tanpa graph")
def _():
    m = torch.nn.Sequential(torch.nn.Linear(3, 4), torch.nn.Dropout(0.5), torch.nn.Linear(4, 1))
    y = torch.zeros(600, 1)
    a = evaluasi(m, X_LAHAN, y, torch.nn.MSELoss())
    b = evaluasi(m, X_LAHAN, y, torch.nn.MSELoss())
    assert not m.training and a == b and type(a) is float
    assert m[0].weight.grad is None, "evaluasi tidak boleh memanggil backward"
`,
    panduan: ['`model.eval()`.', 'Hitung loss di dalam `no_grad`.', 'Kembalikan item.'],
  }),
  taskPy({
    id: 'py-torch-4-5', title: 'fit dengan riwayat', minutes: 20, pkgs: TORCH, kasus: KASUS_VENT, fungsi: ['fit'],
    brief: ['Buat `fit(model, X_latih, y_latih, X_val, y_val, epoch=100, lr=0.05)`: optimizer Adam, loss `nn.MSELoss()`, full-batch. Setiap epoch jalankan satu langkah training lalu hitung loss validasi (mode eval, `no_grad`). Kembalikan list dict `{"epoch": i, "train_loss": float, "val_loss": float}`.'],
    hints: ['Tulis langkah training dan evaluasi di dalam loop (atau buat function pembantu).', 'Ingat kembalikan mode train sebelum langkah training berikutnya.'],
    starter: komentar('Task: fit dengan riwayat (gaya notebook ventilator)', '', 'Tulis function fit(model, X_latih, y_latih, X_val, y_val, epoch=100, lr=0.05) yang:', '1. membuat optimizer Adam (lr) dan loss MSELoss,', '2. untuk setiap epoch i:', '   - mode train, zero_grad, forward X_latih, loss, backward, step', '   - mode eval + no_grad: hitung loss di X_val', '   - simpan {"epoch": i, "train_loss": ..., "val_loss": ...} (float)', '3. mengembalikan list riwayat itu.', '', 'Boleh menulis function pembantu sendiri.'),
    ref: R`import torch
from torch import nn


def fit(model, X_latih, y_latih, X_val, y_val, epoch=100, lr=0.05):
    optimizer = torch.optim.Adam(model.parameters(), lr=lr)
    loss_fn = nn.MSELoss()
    riwayat = []
    for i in range(epoch):
        model.train()
        optimizer.zero_grad()
        loss = loss_fn(model(X_latih), y_latih)
        loss.backward()
        optimizer.step()
        model.eval()
        with torch.no_grad():
            val = loss_fn(model(X_val), y_val).item()
        riwayat.append({"epoch": i, "train_loss": loss.item(), "val_loss": val})
    return riwayat`,
    prelude: DATA,
    tests: R`
_X = torch.tensor(DF_VENT[FITUR_VENT].to_numpy(), dtype=torch.float32)
_X = (_X - _X.mean(dim=0)) / _X.std(dim=0)
_y = torch.tensor(DF_VENT["pressure"].to_numpy(), dtype=torch.float32).reshape(-1, 1)

@test("Riwayat lengkap")
def _():
    torch.manual_seed(0)
    r = fit(torch.nn.Linear(4, 1), _X[:300], _y[:300], _X[300:], _y[300:], epoch=5)
    assert [x["epoch"] for x in r] == [0, 1, 2, 3, 4] and set(r[0]) == {"epoch", "train_loss", "val_loss"}
    assert type(r[0]["val_loss"]) is float

@test("Loss validasi turun jauh")
def _():
    torch.manual_seed(0)
    m = torch.nn.Sequential(torch.nn.Linear(4, 16), torch.nn.ReLU(), torch.nn.Linear(16, 1))
    r = fit(m, _X[:300], _y[:300], _X[300:], _y[300:], epoch=300)
    assert r[-1]["val_loss"] < 1.0 and r[-1]["val_loss"] < r[0]["val_loss"] * 0.02, r[-1]
`,
    panduan: ['Siapkan optimizer & loss.', 'Loop epoch: langkah training.', 'Evaluasi validasi dengan eval + no_grad.', 'Simpan dict per epoch.'],
  }),
];

// ───────────────────────── Materi 5: DataLoader & klasifikasi ─────────────────────────

const MAT5: BlokMateri[] = [
  ...tujuan('Memakai `TensorDataset`, `DataLoader`, dan `random_split`.', 'Melatih per mini-batch dan menghitung rata-rata loss epoch.', 'Membangun classifier multi-kelas dengan `CrossEntropyLoss`.', 'Mengubah logit menjadi peluang dan kelas.'),
  h('Mini-batch'),
  p('Data sungguhan terlalu besar untuk diproses sekaligus (data ventilator Kaggle berisi jutaan baris). Training dilakukan per **mini-batch**: potongan kecil data, misalnya 32 atau 128 baris. Setiap batch menghasilkan satu langkah update. Satu **epoch** = semua batch sudah dilewati sekali. Mini-batch juga menambah sedikit "noise" yang membantu model keluar dari minimum lokal yang buruk.'),
  kode('TensorDataset dan DataLoader', R`import torch
from torch.utils.data import DataLoader, TensorDataset

X = torch.randn(10, 3)
y = torch.arange(10)
dataset = TensorDataset(X, y)
print(len(dataset), dataset[0])
loader = DataLoader(dataset, batch_size=4, shuffle=True)
for xb, yb in loader:
    print(xb.shape, yb.shape)
print(len(loader))`),
  tabel(['Kelas/function', 'Fungsi'], ['`TensorDataset(X, y)`', 'membungkus beberapa tensor dengan panjang sama; `dataset[i]` = tuple baris ke-i'], ['`DataLoader(ds, batch_size, shuffle)`', 'iterator yang menghasilkan batch; `shuffle=True` mengacak urutan setiap epoch'], ['`random_split(ds, [n1, n2], generator)`', 'membagi dataset secara acak menjadi beberapa subset'], ['`torch.Generator().manual_seed(s)`', 'sumber acak dengan seed tetap agar pembagian bisa diulang']),
  p('Notebook ventilator memakai pola yang sama: `TensorDataset(inputs, targets)`, `random_split(dataset, [train_size, val_size])`, lalu `DataLoader(train_ds, batch_size, shuffle=True)` dan `DataLoader(val_ds, batch_size)`. Data validasi tidak perlu diacak.'),
  h('Rata-rata loss satu epoch'),
  p('Batch terakhir bisa lebih kecil daripada `batch_size`. Agar rata-rata loss epoch akurat, kalikan loss setiap batch dengan jumlah barisnya (`xb.shape[0]`), jumlahkan, lalu bagi dengan jumlah total baris (`len(loader.dataset)`).'),
  h('Klasifikasi multi-kelas'),
  p('Untuk K kelas, lapisan terakhir model mengeluarkan K angka per sampel yang disebut **logit** (skor mentah, belum peluang). `nn.CrossEntropyLoss()` menerima logit `(n, K)` dan label `(n,)` bertype `int64` berisi 0..K−1; di dalamnya sudah ada softmax, jadi **jangan** pasang softmax di akhir model.'),
  kode('Logit, peluang, kelas', R`import torch
from torch import nn

logit = torch.tensor([[2.0, 0.5, -1.0], [0.1, 0.2, 3.0]])
label = torch.tensor([0, 2])
print(nn.CrossEntropyLoss()(logit, label))
prob = torch.softmax(logit, dim=1)
print(prob, prob.sum(dim=1))
print(logit.argmax(dim=1))`),
  p('`torch.softmax(logit, dim=1)` mengubah setiap baris menjadi peluang yang jumlahnya 1. `argmax(dim=1)` memberi index kelas dengan skor tertinggi; hasilnya sama baik dihitung dari logit maupun dari peluang. Akurasi = rata-rata `(pred == label)`, yang bertype bool sehingga diubah dulu dengan `.float()` sebelum `.mean()`.'),
  h('Alur lengkap'),
  teks('Training classifier', `torch.manual_seed(seed)
dataset → random_split → train_ds, val_ds
DataLoader(train_ds, shuffle=True), DataLoader(val_ds)
model = Klasifikasi(masuk, kelas); optimizer = Adam; loss = CrossEntropyLoss
untuk setiap epoch:
    model.train(); untuk setiap batch: zero_grad, forward, loss, backward, step
    model.eval(); no_grad: hitung akurasi validasi`),
  p('Model classifier bisa menyimpan seluruh lapisannya dalam satu atribut `nn.Sequential`, misalnya `self.jaringan`, lalu `forward` cukup memanggil `self.jaringan(x)`. Gaya ini menggabungkan kerapian `Sequential` dengan fleksibilitas class.'),
  awas('Label float atau berbentuk `(n, 1)` membuat `CrossEntropyLoss` error. Label harus `int64` berbentuk `(n,)`.'),
  ...ringkasan('`TensorDataset` + `DataLoader` = mini-batch.', '`random_split` + `Generator().manual_seed` = pembagian reprodusibel.', 'Rata-rata loss epoch diberi bobot ukuran batch.', 'Model klasifikasi mengeluarkan logit; `CrossEntropyLoss` + label int64.', '`softmax` untuk peluang, `argmax(dim=1)` untuk kelas.'),
];

const T5: Task[] = [
  taskPy({
    id: 'py-torch-5-1', title: 'DataLoader', minutes: 10, pkgs: TORCH, kasus: KASUS_LAHAN, fungsi: ['buat_loader'],
    brief: ['Buat `buat_loader(X, y, batch_size=32, acak=True)` yang mengembalikan `DataLoader` dari `TensorDataset(X, y)` dengan ukuran batch dan pengacakan sesuai parameter.'],
    hints: ['`DataLoader(TensorDataset(X, y), batch_size=batch_size, shuffle=acak)`'],
    starter: komentar('Task: DataLoader', '', 'Tulis function buat_loader(X, y, batch_size=32, acak=True) yang', 'mengembalikan DataLoader dari TensorDataset(X, y) dengan', 'batch_size dan shuffle sesuai parameter.', 'Import dari torch.utils.data.'),
    ref: R`from torch.utils.data import DataLoader, TensorDataset


def buat_loader(X, y, batch_size=32, acak=True):
    return DataLoader(TensorDataset(X, y), batch_size=batch_size, shuffle=acak)`,
    prelude: DATA,
    tests: R`
@test("Jumlah dan ukuran batch")
def _():
    loader = buat_loader(X_LAHAN, Y_LAHAN, batch_size=128)
    ukuran = [xb.shape[0] for xb, yb in loader]
    assert len(loader) == 5 and ukuran == [128, 128, 128, 128, 88]

@test("Tanpa acak urutan tetap")
def _():
    xb, yb = next(iter(buat_loader(X_LAHAN, Y_LAHAN, batch_size=4, acak=False)))
    assert torch.equal(yb, Y_LAHAN[:4]) and tuple(xb.shape) == (4, 3)
`,
    panduan: ['Bungkus X dan y dengan TensorDataset.', 'Buat DataLoader dengan parameter.'],
  }),
  taskPy({
    id: 'py-torch-5-2', title: 'random_split reprodusibel', minutes: 12, pkgs: TORCH, kasus: KASUS_LAHAN, fungsi: ['bagi_dataset'],
    brief: ['Buat `bagi_dataset(X, y, rasio_val=0.2, seed=0)`: buat `TensorDataset`, hitung `n_val = int(len * rasio_val)` dan `n_latih = len − n_val`, lalu `random_split` dengan `torch.Generator().manual_seed(seed)`. Kembalikan `(ds_latih, ds_val)`.'],
    hints: ['`random_split(ds, [n_latih, n_val], generator=torch.Generator().manual_seed(seed))`'],
    starter: komentar('Task: random_split reprodusibel', '', 'Tulis function bagi_dataset(X, y, rasio_val=0.2, seed=0) yang:', '1. membuat TensorDataset dari X dan y,', '2. menghitung n_val = int(panjang * rasio_val), n_latih = sisanya,', '3. membagi dengan random_split memakai generator ber-seed,', '4. mengembalikan (ds_latih, ds_val).'),
    ref: R`import torch
from torch.utils.data import TensorDataset, random_split


def bagi_dataset(X, y, rasio_val=0.2, seed=0):
    ds = TensorDataset(X, y)
    n_val = int(len(ds) * rasio_val)
    n_latih = len(ds) - n_val
    generator = torch.Generator().manual_seed(seed)
    return random_split(ds, [n_latih, n_val], generator=generator)`,
    prelude: DATA,
    tests: R`
@test("Ukuran")
def _():
    a, b = bagi_dataset(X_LAHAN, Y_LAHAN)
    assert len(a) == 480 and len(b) == 120

@test("Reprodusibel & tidak tumpang tindih")
def _():
    a, b = bagi_dataset(X_LAHAN, Y_LAHAN, seed=3)
    a2, b2 = bagi_dataset(X_LAHAN, Y_LAHAN, seed=3)
    assert list(b.indices) == list(b2.indices)
    assert not set(a.indices) & set(b.indices)
    c, d = bagi_dataset(X_LAHAN, Y_LAHAN, seed=4)
    assert list(d.indices) != list(b.indices)
`,
    panduan: ['Buat dataset.', 'Hitung dua ukuran.', 'Generator ber-seed, lalu random_split.'],
  }),
  taskPy({
    id: 'py-torch-5-3', title: 'Satu epoch mini-batch', minutes: 15, pkgs: TORCH, kasus: KASUS_LAHAN, fungsi: ['train_epoch'],
    brief: ['Buat `train_epoch(model, loader, loss_fn, optimizer)` yang melatih satu epoch per batch (mode train) dan mengembalikan rata-rata loss epoch yang diberi bobot ukuran batch (float).'],
    hints: ['`total += loss.item() * xb.shape[0]`', '`return total / len(loader.dataset)`'],
    starter: komentar('Task: satu epoch mini-batch', '', 'Tulis function train_epoch(model, loader, loss_fn, optimizer) yang:', '1. memasang mode train,', '2. untuk setiap batch (xb, yb) di loader: zero_grad, forward, loss,', '   backward, step, lalu tambahkan loss * ukuran batch ke total,', '3. mengembalikan total dibagi jumlah sampel di loader.dataset.'),
    ref: R`def train_epoch(model, loader, loss_fn, optimizer):
    model.train()
    total = 0.0
    for xb, yb in loader:
        optimizer.zero_grad()
        loss = loss_fn(model(xb), yb)
        loss.backward()
        optimizer.step()
        total += loss.item() * xb.shape[0]
    return total / len(loader.dataset)`,
    prelude: DATA,
    tests: R`
from torch.utils.data import DataLoader as _DL, TensorDataset as _TD

@test("Rata-rata berbobot (lr 0, loss konstan)")
def _():
    m = torch.nn.Linear(3, 3)
    opt = torch.optim.SGD(m.parameters(), lr=0.0)
    loader = _DL(_TD(X_LAHAN, Y_LAHAN), batch_size=256)
    r = train_epoch(m, loader, torch.nn.CrossEntropyLoss(), opt)
    with torch.no_grad():
        harap = torch.nn.CrossEntropyLoss()(m(X_LAHAN), Y_LAHAN).item()
    assert close(r, harap, 1e-4)

@test("Beberapa epoch menurunkan loss")
def _():
    torch.manual_seed(0)
    m = torch.nn.Sequential(torch.nn.Linear(3, 16), torch.nn.ReLU(), torch.nn.Linear(16, 3))
    opt = torch.optim.Adam(m.parameters(), lr=0.02)
    loader = _DL(_TD(X_LAHAN, Y_LAHAN), batch_size=64, shuffle=True)
    hasil = [train_epoch(m, loader, torch.nn.CrossEntropyLoss(), opt) for _ in range(8)]
    assert hasil[-1] < hasil[0] * 0.3 and m.training
`,
    panduan: ['Mode train, total = 0.', 'Loop batch: lima baris inti.', 'Akumulasi loss × ukuran batch.', 'Bagi dengan panjang dataset.'],
  }),
  taskPy({
    id: 'py-torch-5-4', title: 'Classifier & prediksi kelas', minutes: 15, pkgs: TORCH, kasus: KASUS_LAHAN, fungsi: ['KlasifikasiLahan', 'prediksi'],
    brief: ['Buat class `KlasifikasiLahan(nn.Module)` dengan `__init__(self, masuk, kelas, tersembunyi=16)` berisi `self.jaringan = nn.Sequential(Linear(masuk, tersembunyi), ReLU(), Linear(tersembunyi, kelas))`; `forward` mengembalikan logit.', 'Buat `prediksi(model, X)` yang (mode eval, `no_grad`) mengembalikan `(kelas, prob)`: `prob = softmax(logit, dim=1)`, `kelas = prob.argmax(dim=1)`.'],
    hints: ['`torch.softmax(logit, dim=1)`', '`prob.argmax(dim=1)`'],
    starter: komentar('Task: classifier & prediksi kelas', '', '1. Tulis class KlasifikasiLahan turunan nn.Module:', '   __init__(self, masuk, kelas, tersembunyi=16):', '     self.jaringan = Sequential(linear masuk->tersembunyi, ReLU,', '                                linear tersembunyi->kelas)', '   forward(self, x): kembalikan logit dari self.jaringan', '', '2. Tulis function prediksi(model, X) yang:', '   - memasang mode eval dan memakai torch.no_grad(),', '   - menghitung logit, lalu prob = softmax per baris (dim=1),', '   - kelas = index peluang terbesar per baris,', '   - mengembalikan (kelas, prob).'),
    ref: R`import torch
from torch import nn


class KlasifikasiLahan(nn.Module):
    def __init__(self, masuk, kelas, tersembunyi=16):
        super().__init__()
        self.jaringan = nn.Sequential(
            nn.Linear(masuk, tersembunyi),
            nn.ReLU(),
            nn.Linear(tersembunyi, kelas),
        )

    def forward(self, x):
        return self.jaringan(x)


def prediksi(model, X):
    model.eval()
    with torch.no_grad():
        prob = torch.softmax(model(X), dim=1)
    return prob.argmax(dim=1), prob`,
    prelude: DATA,
    tests: R`
@test("Model mengeluarkan logit (n, kelas)")
def _():
    m = KlasifikasiLahan(3, 3)
    assert tuple(m(X_LAHAN).shape) == (600, 3) and len(m.jaringan) == 3

@test("prediksi: peluang & kelas")
def _():
    torch.manual_seed(0)
    m = KlasifikasiLahan(3, 3, tersembunyi=8)
    k, p = prediksi(m, X_LAHAN[:20])
    assert tuple(p.shape) == (20, 3) and torch.allclose(p.sum(dim=1), torch.ones(20), atol=1e-5)
    assert torch.equal(k, m(X_LAHAN[:20]).argmax(dim=1)) and k.dtype == torch.int64
    assert not m.training and not p.requires_grad
`,
    panduan: ['Class dengan satu atribut Sequential.', 'prediksi: eval, no_grad, softmax, argmax.'],
  }),
  taskPy({
    id: 'py-torch-5-5', title: 'Tugas: classifier tutupan lahan', minutes: 30, pkgs: TORCH, kasus: KASUS_LAHAN, tugas: true, fungsi: ['latih_klasifikasi'],
    brief: ['Buat `latih_klasifikasi(X, y, kelas, epoch=25, seed=0)` yang menjalankan alur lengkap dan mengembalikan dict `{"model": model, "riwayat": [loss train per epoch], "akurasi_val": float}`.', 'Spesifikasi: `torch.manual_seed(seed)`; `random_split` 80/20 dengan generator ber-seed; DataLoader train batch 32 acak, validasi batch 128; model MLP (Linear 16 → ReLU → Linear kelas); Adam lr 0,01; `CrossEntropyLoss`; setelah training hitung akurasi validasi (eval + `no_grad`).'],
    hints: ['Pakai ulang function dari task-task sebelumnya (tulis lagi di editor).', 'Akurasi: `(pred == yb).float().sum().item()` dijumlahkan per batch, dibagi panjang dataset validasi.'],
    starter: komentar('Tugas modul: classifier tutupan lahan dari indeks spektral', '', 'Tulis function latih_klasifikasi(X, y, kelas, epoch=25, seed=0) yang:', '1. memanggil torch.manual_seed(seed),', '2. membagi TensorDataset(X, y) 80/20 dengan random_split', '   (generator ber-seed),', '3. membuat DataLoader train (batch 32, acak) dan validasi (batch 128),', '4. membuat model MLP: linear masuk->16, ReLU, linear 16->kelas,', '5. melatih dengan Adam (lr 0.01) dan CrossEntropyLoss selama epoch,', '   menyimpan rata-rata loss train setiap epoch ke list riwayat,', '6. menghitung akurasi pada data validasi (mode eval, no_grad),', '7. mengembalikan dict {"model", "riwayat", "akurasi_val"}.', '', 'Boleh menulis function/class pembantu sendiri.'),
    ref: R`import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset, random_split


def bagi(X, y, seed):
    ds = TensorDataset(X, y)
    n_val = int(len(ds) * 0.2)
    generator = torch.Generator().manual_seed(seed)
    return random_split(ds, [len(ds) - n_val, n_val], generator=generator)


def satu_epoch(model, loader, loss_fn, optimizer):
    model.train()
    total = 0.0
    for xb, yb in loader:
        optimizer.zero_grad()
        loss = loss_fn(model(xb), yb)
        loss.backward()
        optimizer.step()
        total += loss.item() * xb.shape[0]
    return total / len(loader.dataset)


def akurasi(model, loader):
    model.eval()
    benar = 0.0
    with torch.no_grad():
        for xb, yb in loader:
            benar += (model(xb).argmax(dim=1) == yb).float().sum().item()
    return benar / len(loader.dataset)


def latih_klasifikasi(X, y, kelas, epoch=25, seed=0):
    torch.manual_seed(seed)
    ds_latih, ds_val = bagi(X, y, seed)
    latih = DataLoader(ds_latih, batch_size=32, shuffle=True)
    val = DataLoader(ds_val, batch_size=128)
    model = nn.Sequential(nn.Linear(X.shape[1], 16), nn.ReLU(), nn.Linear(16, kelas))
    optimizer = torch.optim.Adam(model.parameters(), lr=0.01)
    loss_fn = nn.CrossEntropyLoss()
    riwayat = [satu_epoch(model, latih, loss_fn, optimizer) for _ in range(epoch)]
    return {"model": model, "riwayat": riwayat, "akurasi_val": akurasi(model, val)}`,
    prelude: DATA,
    tests: R`
_HASIL = {}


def _jalankan():
    if "r" not in _HASIL:
        _HASIL["r"] = latih_klasifikasi(X_LAHAN, Y_LAHAN, 3)
    return _HASIL["r"]


@test("Struktur hasil")
def _():
    r = _jalankan()
    assert set(r) == {"model", "riwayat", "akurasi_val"} and len(r["riwayat"]) == 25
    assert isinstance(r["model"], torch.nn.Module) and type(r["akurasi_val"]) is float

@test("Loss turun & akurasi validasi tinggi")
def _():
    r = _jalankan()
    assert r["riwayat"][-1] < r["riwayat"][0] * 0.2, r["riwayat"][:3]
    assert r["akurasi_val"] > 0.95, r["akurasi_val"]

@test("Model menghasilkan logit 3 kelas")
def _():
    assert tuple(_jalankan()["model"](X_LAHAN[:5]).shape) == (5, 3)
`,
    panduan: ['Seed, split, dua DataLoader.', 'Model, optimizer, loss.', 'Loop epoch dengan function satu epoch.', 'Hitung akurasi validasi, kembalikan dict.'],
  }),
];

const UJIAN: Soal[] = [
  { tanya: 'Fitur dari pandas ber-dtype float64 langsung dikalikan dengan bobot `nn.Linear`. Apa yang terjadi?', opsi: ['Error dtype: bobot float32 tidak cocok dengan input float64', 'Berjalan normal tetapi hasilnya dibulatkan ke bilangan bulat', 'PyTorch otomatis mengubah bobot menjadi float64 tanpa peringatan', 'Model otomatis pindah ke GPU agar presisinya cukup'], jawab: 0, alasan: 'Bobot dibuat float32; input harus diubah dengan dtype=torch.float32.' },
  { tanya: 'Mengapa target regresi diubah dari bentuk (n,) menjadi (n, 1)?', opsi: ['Agar DataLoader bisa mengacak urutan data dengan benar di setiap epoch dan setiap batch yang dibuat', 'Agar tidak terjadi broadcasting (n, n) saat dibandingkan dengan prediksi (n, 1)', 'Karena PyTorch tidak menerima tensor satu dimensi sama sekali', 'Agar jumlah parameter model menjadi lebih sedikit'], jawab: 1, alasan: 'Bentuk berbeda membuat loss dihitung atas matriks (n, n) yang salah.' },
  { tanya: 'Setelah `loss.backward()`, di mana gradient bobot w disimpan?', opsi: ['Di `loss.grad`', 'Di `optimizer.state`', 'Di `w.grad`', 'Di `w.data`'], jawab: 2, alasan: 'Autograd mengisi atribut .grad pada tensor daun.' },
  { tanya: 'Apa akibat lupa memanggil `optimizer.zero_grad()` di setiap langkah?', opsi: ['Model tidak bisa melakukan forward pass', 'Learning rate otomatis menjadi nol', 'Loss langsung bernilai nan pada langkah pertama', 'Gradient menumpuk dari langkah sebelumnya sehingga update salah'], jawab: 3, alasan: 'PyTorch mengakumulasi gradient setiap backward.' },
  { tanya: 'Mengapa update bobot manual dibungkus `with torch.no_grad():`?', opsi: ['Agar operasi update tidak dicatat ke computational graph', 'Agar gradient otomatis dikalikan learning rate lalu disimpan ke optimizer', 'Agar model berpindah ke mode evaluasi', 'Agar bobot dibekukan permanen'], jawab: 0, alasan: 'Update bukan bagian model; tidak boleh masuk graph.' },
  { tanya: 'Mengapa `super().__init__()` wajib dipanggil di awal `__init__` model?', opsi: ['Agar forward otomatis dipanggil dua kali', 'Agar nn.Module menyiapkan pendaftaran parameter dan sub-modul', 'Agar dtype seluruh bobot model berubah menjadi float64 sejak awal training', 'Agar model langsung dilatih saat dibuat'], jawab: 1, alasan: 'Tanpa itu, atribut lapisan tidak terdaftar sebagai sub-modul.' },
  { tanya: 'Dua `nn.Linear` ditumpuk tanpa aktivasi di antaranya. Model ini...', opsi: ['Lebih kuat daripada MLP dengan ReLU', 'Tidak bisa dilatih dengan Adam', 'Setara dengan satu lapisan linear', 'Otomatis menambahkan ReLU tersembunyi'], jawab: 2, alasan: 'Komposisi dua transformasi linear tetap linear.' },
  { tanya: 'Fungsi `model.eval()` yang paling penting saat validasi adalah...', opsi: ['Menghapus semua gradient yang tersimpan', 'Mengubah semua bobot menjadi float16', 'Menghentikan pencatatan graph seperti no_grad', 'Mematikan Dropout dan memakai statistik BatchNorm tersimpan'], jawab: 3, alasan: 'eval mengubah perilaku lapisan seperti Dropout/BatchNorm; no_grad tetap diperlukan untuk menghentikan graph.' },
  { tanya: 'Label untuk `nn.CrossEntropyLoss` pada 3 kelas sebaiknya berbentuk...', opsi: ['Tensor int64 bentuk (n,) berisi 0, 1, atau 2', 'Tensor float32 bentuk (n, 1) berisi 0,0 sampai 2,0', 'Tensor bool bentuk (n, 3) hasil perbandingan', 'List Python berisi nama kelas sebagai string'], jawab: 0, alasan: 'CrossEntropyLoss menerima index kelas int64 berbentuk (n,).' },
  { tanya: 'Mengapa model klasifikasi tidak diberi softmax di lapisan terakhir saat memakai CrossEntropyLoss?', opsi: ['Softmax membuat model tidak bisa memakai GPU', 'CrossEntropyLoss sudah menghitung softmax di dalamnya', 'Softmax hanya untuk regresi dan tidak untuk klasifikasi', 'Softmax mengubah dtype menjadi int64'], jawab: 1, alasan: 'CrossEntropyLoss = log_softmax + NLL atas logit.' },
  { tanya: 'Batch terakhir berisi 88 sampel sedangkan batch lain 128. Cara menghitung rata-rata loss epoch yang benar adalah...', opsi: ['Rata-rata biasa dari loss setiap batch', 'Mengambil loss batch terakhir saja', 'Jumlahkan loss × ukuran batch, bagi jumlah seluruh sampel', 'Membuang batch terakhir agar semua batch sama'], jawab: 2, alasan: 'Bobot ukuran batch membuat rata-rata setara dengan rata-rata per sampel.' },
  { tanya: 'Membekukan backbone (requires_grad = False) pada transfer learning berguna untuk...', opsi: ['Membuat model berjalan tanpa GPU', 'Menambah jumlah parameter yang dilatih', 'Mengubah fungsi aktivasi menjadi linear', 'Mempertahankan fitur hasil pra-latih dan hanya melatih kepala baru'], jawab: 3, alasan: 'Bobot beku tidak diperbarui; hanya lapisan baru yang belajar.' },
];

export const PY_L5_PYTORCH = modulTask({
  id: 'py-pytorch', bahasa: 'python', level: 5, track: 'ml',
  judul: 'Deep learning dengan PyTorch',
  ringkas: 'Tensor, autograd, nn.Module, loss & optimizer, training loop gaya notebook ventilator, DataLoader, dan classifier tutupan lahan dari indeks spektral. Starter hanya berisi comment: semua function dan class kamu tulis sendiri.',
  ujian: UJIAN,
}, [
  { id: 'py-torch-m1', judul: 'Tensor', ringkas: 'Membuat tensor, dtype, shape, DataFrame ke tensor, normalisasi, perkalian matriks.', ajarkan: ['*'], materi: MAT1, task: T1 },
  { id: 'py-torch-m2', judul: 'Autograd & gradient descent', ringkas: 'requires_grad, backward, .grad, no_grad, zero_, regresi dari nol.', ajarkan: ['*'], materi: MAT2, task: T2 },
  { id: 'py-torch-m3', judul: 'Membangun model dengan nn.Module', ringkas: 'Class model, nn.Linear, ReLU, Sequential, Dropout, menghitung & membekukan parameter.', ajarkan: ['*'], materi: MAT3, task: T3 },
  { id: 'py-torch-m4', judul: 'Loss, optimizer & training loop', ringkas: 'MSELoss, L1Loss, SGD, Adam, train_step, evaluasi, fit dengan riwayat.', ajarkan: ['*'], materi: MAT4, task: T4 },
  { id: 'py-torch-m5', judul: 'DataLoader & klasifikasi', ringkas: 'TensorDataset, DataLoader, random_split, epoch mini-batch, CrossEntropyLoss, softmax, tugas classifier.', ajarkan: ['*'], materi: MAT5, task: T5 },
]);

