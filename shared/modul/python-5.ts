/** Modul Belajar Python — Level 5 (Industri): model dari nol, deep learning, deteksi objek, kode produksi. */
import { modul } from './tipe.ts';
import { TAMBAH_DARI_NOL, TAMBAH_INDUSTRI } from './latihan-5.ts';

const R = String.raw;
const NP = ['numpy'];
const SK = ['numpy', 'pandas', 'scikit-learn'];
const LINT = R`
@test("Kode bersih dari catatan PEP 8 (lint)")
def _():
    catatan = lint()
    assert not catatan, "; ".join(f"baris {c['line']} {c['code']}: {c['msg']}" for c in catatan[:3])
`;
const TANPA_SKLEARN = ['sklearn', 'torch', 'tensorflow', 'keras'];

export const PY_DARI_NOL = modul({ id: 'py-dari-nol', bahasa: 'python', level: 5, track: 'ml', judul: 'Model dari nol: ML & deep learning dengan NumPy', ringkas: 'Gradient descent, regression logistik, jaringan saraf dengan backpropagation, dan operasi konvolusi, ditulis sendiri tanpa scikit-learn atau PyTorch.' }, [
  {
    id: 'mp-501-gd', minutes: 30, pkgs: NP, forbid: TANPA_SKLEARN,
    title: 'Linear regression dengan gradient descent',
    kasus: 'Untuk benar-benar paham cara model "belajar", tulis linear regression sendiri: hitung gradien MSE dan perbarui bobot berulang kali. Gaya API mengikuti scikit-learn (`fit` / `predict`).',
    brief: ['Kelas `RegresiLinearGD(laju=0.05, epoch=2000)` dengan atribut `w_` (vektor bobot) dan `b_` (bias) setelah `fit`.', '`fit(X, y)` memakai batch gradient descent pada MSE dan mengembalikan `self`; simpan riwayat loss per epoch di `riwayat_` (list float, turun).', '`predict(X)` → `X @ w_ + b_`.', 'Tanpa scikit-learn.'],
    hints: ['Error [[e = X @ w + b - y]]; gradien [[dw = 2 / n * X.T @ e]], [[db = 2 / n * e.sum()]]', 'Inisialisasi [[self.w_ = np.zeros(X.shape[1])]]', 'Kembalikan [[self]] di akhir fit agar bisa dirangkai.'],
    materi: [
      { t: 'p', teks: 'Model linear: ŷ = Xw + b. Loss MSE = rata-rata (ŷ − y)². Gradient descent menggeser parameter ke arah yang menurunkan loss: w ← w − η·∂L/∂w, dengan η = laju belajar (*learning rate*).' },
      { t: 'tabel', kolom: ['Parameter', 'Gradien MSE'], baris: [['w', '(2/n) · Xᵀ (ŷ − y)'], ['b', '(2/n) · Σ (ŷ − y)']] },
      { t: 'poin', item: ['Laju terlalu besar → loss meledak (divergen); terlalu kecil → lambat.', 'Feature wajib berskala mirip (standardization), kalau tidak permukaan loss memanjang dan GD berzig-zag.', 'Varian: stochastic GD (satu sampel), mini-batch GD (sekelompok sampel, standar di deep learning), momentum, Adam.'] },
      { t: 'pep8', aturan: ['nama_kelas', 'nama_fungsi', 'atribut_fit'], teks: 'Atribut hasil belajar diberi akhiran garis bawah (`coef_`, `w_`) mengikuti konvensi scikit-learn. Nama kelas memakai CapWords (N801), method memakai snake_case.', buruk: R`class regresi_gd:
    def Fit(self, X, y):
        self.W = ...`, baik: R`class RegresiLinearGD:
    def fit(self, X, y):
        self.w_ = ...` },
    ],
    starter: R`import numpy as np


class RegresiLinearGD:
    def __init__(self, laju=0.05, epoch=2000):
        self.laju = laju
        self.epoch = epoch

    def fit(self, X, y):
        pass

    def predict(self, X):
        pass
`,
    ref: R`import numpy as np


class RegresiLinearGD:
    def __init__(self, laju: float = 0.05, epoch: int = 2000):
        self.laju = laju
        self.epoch = epoch

    def fit(self, X, y) -> "RegresiLinearGD":
        X = np.asarray(X, dtype=float)
        y = np.asarray(y, dtype=float)
        n = X.shape[0]
        self.w_ = np.zeros(X.shape[1])
        self.b_ = 0.0
        self.riwayat_ = []
        for _ in range(self.epoch):
            galat = X @ self.w_ + self.b_ - y
            self.riwayat_.append(float(np.mean(galat**2)))
            self.w_ -= self.laju * 2 / n * X.T @ galat
            self.b_ -= self.laju * 2 / n * galat.sum()
        return self

    def predict(self, X) -> np.ndarray:
        return np.asarray(X, dtype=float) @ self.w_ + self.b_
`,
    tests: R`
import numpy as np
rng = np.random.default_rng(1)
X = rng.normal(size=(200, 3))
y = X @ np.array([2.0, -1.0, 0.5]) + 4.0 + rng.normal(0, 0.1, 200)

@test("Konvergen ke solusi kuadrat terkecil")
def _():
    m = RegresiLinearGD().fit(X, y)
    A = np.column_stack([X, np.ones(200)])
    solusi = np.linalg.lstsq(A, y, rcond=None)[0]
    assert close(m.w_, solusi[:3], 1e-3) and close(m.b_, solusi[3], 1e-3), (m.w_, m.b_)

@test("Loss turun & predict benar")
def _():
    m = RegresiLinearGD(epoch=300).fit(X, y)
    assert len(m.riwayat_) == 300 and m.riwayat_[-1] < m.riwayat_[0] / 50
    assert close(m.predict(X[:2]), X[:2] @ m.w_ + m.b_)
` + LINT,
  },
  {
    id: 'mp-502-logistik', minutes: 30, pkgs: NP, forbid: TANPA_SKLEARN,
    title: 'Regression logistik & sigmoid yang stabil',
    kasus: 'Klasifikasi biner dari nol. Jebakan klasik: `1 / (1 + np.exp(-z))` menghasilkan overflow untuk z sangat negatif, dan `log(0)` di loss. Tulis versi yang stabil secara numerik.',
    brief: ['`sigmoid(z)` stabil: tanpa warning overflow untuk |z| sampai 1000.', '`bce(y, p)` → binary cross-entropy rata-rata, dengan `p` di-*clip* ke [1e-12, 1 − 1e-12].', 'Kelas `LogistikGD(laju=0.1, epoch=1000)` dengan `fit`, `predict_proba(X)` (vektor peluang kelas 1), dan `predict(X, ambang=0.5)`.'],
    hints: ['Stabil: untuk z ≥ 0 pakai [[1 / (1 + exp(-z))]], untuk z < 0 pakai [[exp(z) / (1 + exp(z))]]. Gunakan [[np.where]] dengan [[np.exp(-np.abs(z))]].', 'Gradien BCE terhadap z sederhana: [[p - y]]. Jadi [[dw = X.T @ (p - y) / n]].'],
    materi: [
      { t: 'p', teks: 'Regression logistik memodelkan P(y=1|x) = σ(xᵀw + b), dengan σ(z) = 1 / (1 + e^(−z)). Loss-nya **binary cross-entropy**: −mean(y·log p + (1−y)·log(1−p)). Kombinasi sigmoid + BCE menghasilkan gradien yang elegan: ∂L/∂z = p − y.' },
      { t: 'kode', judul: 'Trik stabilitas numerik', kode: R`e = np.exp(-np.abs(z))
p = np.where(z >= 0, 1 / (1 + e), e / (1 + e))`, catatan: '`exp` hanya pernah menerima bilangan ≤ 0, jadi tidak pernah overflow. Library besar memakai `scipy.special.expit` atau `torch.nn.BCEWithLogitsLoss` dengan ide yang sama.' },
      { t: 'info', teks: 'Mengapa tidak MSE untuk klasifikasi? Dengan sigmoid, MSE memberi permukaan loss non-konveks dan gradien yang lenyap saat prediksi sangat salah. BCE konveks untuk model logistik.' },
    ],
    starter: R`import numpy as np


def sigmoid(z):
    return 1 / (1 + np.exp(-z))


def bce(y, p):
    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))


class LogistikGD:
    def __init__(self, laju=0.1, epoch=1000):
        self.laju = laju
        self.epoch = epoch
`,
    ref: R`import numpy as np


def sigmoid(z) -> np.ndarray:
    z = np.asarray(z, dtype=float)
    e = np.exp(-np.abs(z))
    return np.where(z >= 0, 1 / (1 + e), e / (1 + e))


def bce(y, p) -> float:
    p = np.clip(np.asarray(p, dtype=float), 1e-12, 1 - 1e-12)
    y = np.asarray(y, dtype=float)
    return float(-np.mean(y * np.log(p) + (1 - y) * np.log(1 - p)))


class LogistikGD:
    def __init__(self, laju: float = 0.1, epoch: int = 1000):
        self.laju = laju
        self.epoch = epoch

    def fit(self, X, y) -> "LogistikGD":
        X = np.asarray(X, dtype=float)
        y = np.asarray(y, dtype=float)
        n = X.shape[0]
        self.w_ = np.zeros(X.shape[1])
        self.b_ = 0.0
        for _ in range(self.epoch):
            galat = sigmoid(X @ self.w_ + self.b_) - y
            self.w_ -= self.laju * X.T @ galat / n
            self.b_ -= self.laju * galat.mean()
        return self

    def predict_proba(self, X) -> np.ndarray:
        return sigmoid(np.asarray(X, dtype=float) @ self.w_ + self.b_)

    def predict(self, X, ambang: float = 0.5) -> np.ndarray:
        return (self.predict_proba(X) >= ambang).astype(int)
`,
    tests: R`
import warnings
import numpy as np
rng = np.random.default_rng(4)
X = rng.normal(size=(300, 2))
y = (X[:, 0] + 2 * X[:, 1] + rng.normal(0, 0.3, 300) > 0).astype(int)

@test("Sigmoid stabil di nilai ekstrem")
def _():
    with warnings.catch_warnings():
        warnings.simplefilter("error")
        s = sigmoid(np.array([-1000.0, 0.0, 1000.0]))
    assert close(s, np.array([0.0, 0.5, 1.0]))

@test("BCE aman untuk p = 0 atau 1")
def _():
    nilai = bce(np.array([1, 0]), np.array([0.0, 1.0]))
    assert np.isfinite(nilai) and nilai > 20
    assert close(bce([1, 0], [0.8, 0.2]), -np.log(0.8))

@test("Model memisahkan kelas")
def _():
    m = LogistikGD().fit(X, y)
    assert (m.predict(X) == y).mean() > 0.93
    assert m.w_[1] > m.w_[0] > 0
    assert m.predict(X, ambang=0.99).sum() < m.predict(X).sum()
` + LINT,
  },
  {
    id: 'mp-503-mlp', minutes: 40, pkgs: NP, forbid: TANPA_SKLEARN,
    title: 'Jaringan saraf (MLP) dengan backpropagation',
    kasus: 'Data berbentuk XOR tidak bisa dipisahkan garis lurus. Bangun jaringan saraf dua lapis dari nol: ReLU di lapisan tersembunyi, softmax di output, dan backpropagation yang diverifikasi dengan gradient checking.',
    brief: ['Kelas `MLP(n_masuk, n_sembunyi, n_kelas, seed=0)` dengan parameter `W1 (n_masuk×n_sembunyi)`, `b1`, `W2 (n_sembunyi×n_kelas)`, `b2`; inisialisasi He: `normal * sqrt(2 / n_masuk)`, bias nol.', '`loss_dan_gradien(X, y)` → `(loss, grad)`: loss = cross-entropy rata-rata (y = label integer), `grad` = dict dengan kunci `"W1", "b1", "W2", "b2"`.', '`fit(X, y, laju=0.5, epoch=500)` → `self`; `predict(X)` → label.'],
    hints: ['Maju: [[h = np.maximum(0, X @ W1 + b1)]], [[z = h @ W2 + b2]], softmax stabil: kurangi [[z.max(axis=1, keepdims=True)]].', 'Mundur: [[dz = p.copy(); dz[np.arange(n), y] -= 1; dz /= n]]', '[[dW2 = h.T @ dz]], [[dh = dz @ W2.T]], [[dh[h <= 0] = 0]], [[dW1 = X.T @ dh]]'],
    materi: [
      { t: 'p', teks: 'Backpropagation = aturan rantai yang diterapkan dari output ke input. Setiap lapisan menyimpan nilai maju (aktivasi), lalu saat mundur mengalikan gradien yang datang dengan turunan lokalnya. PyTorch melakukan ini otomatis (*autograd*); menulisnya sekali secara manual membuatmu paham apa yang terjadi di `loss.backward()`.' },
      { t: 'tabel', kolom: ['Lapisan', 'Maju', 'Mundur (gradien masuk = g)'], baris: [['Linear', 'z = xW + b', 'dW = xᵀg, db = Σg, dx = gWᵀ'], ['ReLU', 'max(0, z)', 'g · [z > 0]'], ['Softmax + CE', 'p = softmax(z)', '(p − onehot(y)) / n']] },
      { t: 'kode', judul: 'Gradient checking', kode: R`eps = 1e-5
W[0, 0] += eps
l_plus, _ = model.loss_dan_gradien(X, y)
W[0, 0] -= 2 * eps
l_minus, _ = model.loss_dan_gradien(X, y)
W[0, 0] += eps
numerik = (l_plus - l_minus) / (2 * eps)`, catatan: 'Bandingkan dengan gradien analitik; selisih relatif < 1e-6 berarti backprop benar. Selalu lakukan ini saat menulis lapisan baru.' },
      { t: 'kode', judul: 'Padanan di PyTorch', kode: R`model = nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 2))
opt = torch.optim.SGD(model.parameters(), lr=0.5)
for _ in range(500):
    opt.zero_grad()
    loss = nn.functional.cross_entropy(model(X), y)
    loss.backward()
    opt.step()` },
    ],
    starter: R`import numpy as np


class MLP:
    def __init__(self, n_masuk, n_sembunyi, n_kelas, seed=0):
        rng = np.random.default_rng(seed)
        self.W1 = rng.normal(size=(n_masuk, n_sembunyi))
        self.b1 = np.zeros(n_sembunyi)
        self.W2 = rng.normal(size=(n_sembunyi, n_kelas))
        self.b2 = np.zeros(n_kelas)

    def loss_dan_gradien(self, X, y):
        pass

    def fit(self, X, y, laju=0.5, epoch=500):
        return self

    def predict(self, X):
        pass
`,
    ref: R`import numpy as np


class MLP:
    def __init__(self, n_masuk: int, n_sembunyi: int, n_kelas: int, seed: int = 0):
        rng = np.random.default_rng(seed)
        self.W1 = rng.normal(size=(n_masuk, n_sembunyi)) * np.sqrt(2 / n_masuk)
        self.b1 = np.zeros(n_sembunyi)
        self.W2 = rng.normal(size=(n_sembunyi, n_kelas)) * np.sqrt(2 / n_sembunyi)
        self.b2 = np.zeros(n_kelas)

    def _maju(self, X):
        h = np.maximum(0, X @ self.W1 + self.b1)
        z = h @ self.W2 + self.b2
        z = z - z.max(axis=1, keepdims=True)
        p = np.exp(z)
        return h, p / p.sum(axis=1, keepdims=True)

    def loss_dan_gradien(self, X, y):
        X = np.asarray(X, dtype=float)
        y = np.asarray(y)
        n = X.shape[0]
        h, p = self._maju(X)
        loss = float(-np.mean(np.log(p[np.arange(n), y] + 1e-12)))
        dz = p.copy()
        dz[np.arange(n), y] -= 1
        dz /= n
        dh = dz @ self.W2.T
        dh[h <= 0] = 0
        grad = {
            "W1": X.T @ dh,
            "b1": dh.sum(axis=0),
            "W2": h.T @ dz,
            "b2": dz.sum(axis=0),
        }
        return loss, grad

    def fit(self, X, y, laju: float = 0.5, epoch: int = 500) -> "MLP":
        for _ in range(epoch):
            _, grad = self.loss_dan_gradien(X, y)
            for nama, g in grad.items():
                getattr(self, nama)[...] -= laju * g
        return self

    def predict(self, X) -> np.ndarray:
        return self._maju(np.asarray(X, dtype=float))[1].argmax(axis=1)
`,
    tests: R`
import numpy as np
rng = np.random.default_rng(0)
X = rng.uniform(-1, 1, size=(400, 2))
y = ((X[:, 0] > 0) ^ (X[:, 1] > 0)).astype(int)

@test("Inisialisasi He & bias nol")
def _():
    m = MLP(2, 64, 2, seed=1)
    assert m.W1.shape == (2, 64) and m.b2.shape == (2,) and not m.b1.any()
    assert 0.7 < m.W1.std() < 1.3

@test("Gradient checking lulus")
def _():
    m = MLP(2, 8, 2, seed=3)
    Xs, ys = X[:20], y[:20]
    _, g = m.loss_dan_gradien(Xs, ys)
    for nama, idx in [("W1", (0, 1)), ("b1", (2,)), ("W2", (3, 1)), ("b2", (0,))]:
        P = getattr(m, nama)
        asli = P[idx]
        P[idx] = asli + 1e-5
        lp = m.loss_dan_gradien(Xs, ys)[0]
        P[idx] = asli - 1e-5
        lm = m.loss_dan_gradien(Xs, ys)[0]
        P[idx] = asli
        numerik = (lp - lm) / 2e-5
        assert abs(numerik - g[nama][idx]) < 1e-5 * max(1, abs(numerik)), (nama, numerik, g[nama][idx])

@test("Menyelesaikan XOR")
def _():
    m = MLP(2, 16, 2, seed=0).fit(X, y, laju=0.5, epoch=800)
    assert (m.predict(X) == y).mean() > 0.93
` + LINT,
  },
  {
    id: 'mp-504-konvolusi', minutes: 30, pkgs: NP, forbid: TANPA_SKLEARN,
    title: 'Konvolusi & pooling: isi perut CNN',
    kasus: 'Model CNN (ResNet, YOLO) yang dipakai untuk citra satelit pada dasarnya menumpuk konvolusi dan pooling. Tulis keduanya dengan NumPy untuk melihat bagaimana tepi dan pattern terdeteksi.',
    brief: ['`konv2d(citra, kernel)` → konvolusi *valid* (tanpa padding, stride 1) seperti `nn.Conv2d` (yang sebenarnya cross-correlation: kernel **tidak** dibalik). Output berukuran (H − kh + 1, W − kw + 1).', '`maxpool(x, k=2)` → max pooling k×k dengan stride k; baris/kolom sisa yang tidak muat dibuang.', '`maxpool` tanpa loop Python.'],
    hints: ['[[np.lib.stride_tricks.sliding_window_view(citra, kernel.shape)]] berbentuk (H′, W′, kh, kw); lalu [[(jendela * kernel).sum(axis=(2, 3))]]', 'Pooling: potong [[x[:h // k * k, :w // k * k]]], [[reshape(h // k, k, w // k, k)]], lalu [[.max(axis=(1, 3))]]'],
    materi: [
      { t: 'p', teks: 'Konvolusi menggeser kernel kecil ke seluruh citra dan menghitung jumlah perkalian element di tiap posisi. Kernel yang dipelajari CNN berperan sebagai detektor feature: tepi, tekstur, lalu bentuk (atap rumah, lambung kapal) di lapisan yang lebih dalam.' },
      { t: 'tabel', kolom: ['Konsep', 'Rumus ukuran output'], baris: [['valid, stride 1', 'H − k + 1'], ['padding p, stride s', '⌊(H + 2p − k) / s⌋ + 1'], ['max pool k, stride k', '⌊H / k⌋']] },
      { t: 'kode', judul: 'Kernel deteksi tepi (Sobel)', kode: R`sobel_x = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])
tepi = konv2d(citra_abu, sobel_x)` },
      { t: 'info', teks: 'Pada *transfer learning* (misalnya ResNet-18 pralatih untuk feature kemiskinan dari citra), bobot konvolusi lapisan awal sudah mengenal tepi dan tekstur umum, sehingga cukup lapisan akhir yang dilatih ulang atau output `avgpool` diambil sebagai vektor feature.' },
    ],
    starter: R`import numpy as np


def konv2d(citra, kernel):
    kh, kw = kernel.shape
    k = kernel[::-1, ::-1]
    h, w = citra.shape
    out = np.zeros((h - kh + 1, w - kw + 1))
    for i in range(out.shape[0]):
        for j in range(out.shape[1]):
            out[i, j] = (citra[i:i + kh, j:j + kw] * k).sum()
    return out


def maxpool(x, k=2):
    pass
`,
    ref: R`import numpy as np
from numpy.lib.stride_tricks import sliding_window_view


def konv2d(citra, kernel) -> np.ndarray:
    citra = np.asarray(citra, dtype=float)
    kernel = np.asarray(kernel, dtype=float)
    jendela = sliding_window_view(citra, kernel.shape)
    return (jendela * kernel).sum(axis=(2, 3))


def maxpool(x, k: int = 2) -> np.ndarray:
    x = np.asarray(x)
    h, w = x.shape[0] // k, x.shape[1] // k
    return x[: h * k, : w * k].reshape(h, k, w, k).max(axis=(1, 3))
`,
    tests: R`
import ast
import numpy as np
rng = np.random.default_rng(8)

@test("Konvolusi valid tanpa membalik kernel")
def _():
    img = np.arange(16, dtype=float).reshape(4, 4)
    ker = np.array([[1.0, 0.0], [0.0, -1.0]])
    out = konv2d(img, ker)
    assert out.shape == (3, 3) and close(out, np.full((3, 3), -5.0)), out
    ker2 = np.array([[0.0, 1.0], [0.0, 0.0]])
    assert close(konv2d(img, ker2), img[:3, 1:])

@test("Sobel mendeteksi tepi vertikal")
def _():
    img = np.zeros((6, 6))
    img[:, 3:] = 1
    tepi = konv2d(img, np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]))
    assert tepi.shape == (4, 4) and tepi[:, 1:3].min() == 4 and tepi[:, 0].max() == 0

@test("Max pooling 2x2 & sisa dibuang")
def _():
    x = rng.integers(0, 100, size=(5, 7))
    p = maxpool(x)
    assert p.shape == (2, 3) and p[1, 2] == x[2:4, 4:6].max()
    f = [n for n in ast.walk(ast.parse(SRC)) if isinstance(n, ast.FunctionDef) and n.name == "maxpool"][0]
    assert not any(isinstance(n, (ast.For, ast.While)) for n in ast.walk(f)), "tanpa loop"
` + LINT,
  },
  ...TAMBAH_DARI_NOL,
]);

export const PY_INDUSTRI = modul({ id: 'py-industri', bahasa: 'python', level: 5, track: 'ml', judul: 'Praktik industri: dari debugging hingga proyek utuh', ringkas: 'Bug bentuk tensor, mini-batch, IoU & NMS untuk deteksi object, kode siap produksi, dan proyek end-to-end dari EDA sampai model.' }, [
  {
    id: 'mp-505-bentuk', minutes: 25, pkgs: NP,
    title: 'Bug bentuk array & mini-batch',
    kasus: 'Di notebook prediksi tekanan ventilator, loss tidak turun: prediksi berbentuk (n, 1) dikurangi target (n,) dan broadcasting diam-diam menghasilkan matrix (n, n). Buat function loss yang menolak bentuk tak cocok, dan generator mini-batch yang benar.',
    brief: ['`mse_aman(pred, target)` → float MSE; lempar `ValueError` bila `pred.shape != target.shape` (pesan memuat kedua bentuk).', '`mini_batch(X, y, ukuran, acak=True, seed=0)` → **generator** yang menghasilkan pasangan `(Xb, yb)`; setiap baris muncul tepat sekali per epoch; batch terakhir boleh lebih kecil; `acak=False` mempertahankan urutan.'],
    hints: ['[[raise ValueError(f"bentuk tidak cocok: {pred.shape} vs {target.shape}")]]', '[[idx = np.random.default_rng(seed).permutation(n) if acak else np.arange(n)]]', 'Gunakan [[yield]] di dalam [[for awal in range(0, n, ukuran)]].'],
    materi: [
      { t: 'p', teks: 'Bug bentuk adalah penyebab nomor satu model yang "jalan tapi tidak belajar". NumPy dan PyTorch sama-sama melakukan broadcasting otomatis, jadi `(n, 1) - (n,)` tidak error melainkan menghasilkan `(n, n)`. Loss tetap angka, tapi maknanya salah.' },
      { t: 'kode', judul: 'Gejala', kode: R`pred = model(X)
target = y
print(pred.shape, target.shape)
loss = ((pred - target) ** 2).mean()`, catatan: 'Biasakan `assert pred.shape == target.shape` atau `pred.squeeze(-1)` sebelum menghitung loss. PyTorch `F.mse_loss` memberi warning untuk kasus ini; jangan diabaikan.' },
      { t: 'poin', item: ['Generator (`yield`) menghasilkan batch satu per satu tanpa meng-copy seluruh data, sehingga hemat memori untuk dataset besar.', 'Acak urutan setiap epoch agar gradien tidak bias urutan data; untuk deret waktu, acak per **urutan**, bukan per baris.', 'Di PyTorch: `DataLoader(dataset, batch_size=..., shuffle=True)`.'] },
      { t: 'pep8', aturan: ['bare_except', 'assert_validasi'], teks: 'Pesan error yang baik menjelaskan nilai sebenarnya. Gunakan exception spesifik (`ValueError`, `TypeError`), bukan `Exception` umum atau `assert` untuk validasi input di kode produksi (assert bisa dimatikan dengan `python -O`).' },
    ],
    starter: R`import numpy as np


def mse_aman(pred, target):
    return float(((pred - target) ** 2).mean())


def mini_batch(X, y, ukuran, acak=True, seed=0):
    batches = []
    for i in range(len(X) // ukuran):
        batches.append((X[i * ukuran:(i + 1) * ukuran], y[i * ukuran:(i + 1) * ukuran]))
    return batches
`,
    ref: R`from collections.abc import Iterator

import numpy as np


def mse_aman(pred, target) -> float:
    pred = np.asarray(pred, dtype=float)
    target = np.asarray(target, dtype=float)
    if pred.shape != target.shape:
        raise ValueError(f"bentuk tidak cocok: {pred.shape} vs {target.shape}")
    return float(np.mean((pred - target) ** 2))


def mini_batch(
    X, y, ukuran: int, acak: bool = True, seed: int = 0
) -> Iterator[tuple[np.ndarray, np.ndarray]]:
    X, y = np.asarray(X), np.asarray(y)
    n = len(X)
    idx = np.random.default_rng(seed).permutation(n) if acak else np.arange(n)
    for awal in range(0, n, ukuran):
        pilih = idx[awal : awal + ukuran]
        yield X[pilih], y[pilih]
`,
    tests: R`
import inspect
import numpy as np
X = np.arange(23 * 2).reshape(23, 2)
y = np.arange(23)

@test("MSE menolak (n,1) vs (n,)")
def _():
    try:
        mse_aman(np.zeros((5, 1)), np.zeros(5))
    except ValueError as e:
        assert "(5, 1)" in str(e) and "(5,)" in str(e)
    else:
        raise AssertionError("harus ValueError")
    assert close(mse_aman([1.0, 3.0], [0.0, 1.0]), 2.5)

@test("Mini-batch adalah generator, mencakup semua baris sekali")
def _():
    g = mini_batch(X, y, 5)
    assert inspect.isgenerator(g), "gunakan yield"
    batch = list(g)
    assert [len(b[1]) for b in batch] == [5, 5, 5, 5, 3]
    semua = np.concatenate([b[1] for b in batch])
    assert sorted(semua.tolist()) == list(range(23)) and semua.tolist() != list(range(23))
    assert all(np.array_equal(xb[:, 0] // 2, yb) for xb, yb in batch), "X dan y tetap berpasangan"

@test("Tanpa acak urutan terjaga")
def _():
    assert np.concatenate([b for _, b in mini_batch(X, y, 4, acak=False)]).tolist() == list(range(23))
` + LINT,
  },
  {
    id: 'mp-506-nms', minutes: 30, pkgs: NP,
    title: 'IoU & Non-Maximum Suppression (deteksi object)',
    kasus: 'Model YOLO pendeteksi kapal mengeluarkan banyak kotak yang saling tumpang tindih untuk satu kapal. Pasca-proses wajibnya: hitung IoU dan buang kotak duplikat dengan NMS.',
    brief: ['Kotak berformat `[x1, y1, x2, y2]`.', '`iou(kotak, kotak_lain)` → array IoU antara satu kotak (4,) dan banyak kotak (m, 4), **tervektorisasi**.', '`nms(kotak, skor, ambang=0.5)` → list index kotak yang dipertahankan, diurutkan skor turun: ambil skor tertinggi, buang semua kotak tersisa dengan IoU > ambang terhadapnya, ulangi.'],
    hints: ['Intersection: [[np.maximum(a[0], B[:, 0])]] dst., lebar/tinggi di-*clip* minimal 0.', 'IoU = intersection / (luas_a + luas_B − intersection).', 'NMS: [[urutan = np.argsort(skor)[::-1]]]; selama urutan tidak kosong, ambil [[i = urutan[0]]], lalu [[urutan = urutan[1:][iou(...) <= ambang]]].'],
    materi: [
      { t: 'p', teks: '**IoU** (*Intersection over Union*) mengukur seberapa besar dua kotak bertumpuk: 0 = terpisah, 1 = identik. IoU dipakai di tiga tempat: NMS, pencocokan prediksi dengan label saat evaluasi (mAP@0.5), dan loss regression kotak (GIoU/CIoU).' },
      { t: 'tabel', kolom: ['Format', 'Isi', 'Dipakai di'], baris: [['xyxy', 'x1, y1, x2, y2', 'torchvision, NMS'], ['xywh (tengah)', 'cx, cy, w, h', 'label YOLO (dinormalkan 0–1)'], ['xywh (pojok)', 'x, y, w, h', 'COCO']] },
      { t: 'kode', judul: 'Conversion format YOLO → xyxy piksel', kode: R`cx, cy, w, h = label[:, 1:].T
x1 = (cx - w / 2) * lebar_citra
y1 = (cy - h / 2) * tinggi_citra
x2 = (cx + w / 2) * lebar_citra
y2 = (cy + h / 2) * tinggi_citra` },
      { t: 'info', teks: 'Di produksi gunakan `torchvision.ops.nms` atau `batched_nms` (per kelas). Untuk object kecil berdempetan seperti kapal di pelabuhan, ambang NMS terlalu rendah bisa menghapus kapal yang benar-benar bersebelahan; uji beberapa nilai.' },
    ],
    starter: R`import numpy as np


def iou(kotak, kotak_lain):
    hasil = []
    for k in kotak_lain:
        hasil.append(0.0)
    return np.array(hasil)


def nms(kotak, skor, ambang=0.5):
    return list(range(len(kotak)))
`,
    ref: R`import numpy as np


def luas(kotak) -> np.ndarray:
    kotak = np.asarray(kotak, dtype=float)
    return (kotak[..., 2] - kotak[..., 0]) * (kotak[..., 3] - kotak[..., 1])


def iou(kotak, kotak_lain) -> np.ndarray:
    a = np.asarray(kotak, dtype=float)
    B = np.asarray(kotak_lain, dtype=float).reshape(-1, 4)
    x1 = np.maximum(a[0], B[:, 0])
    y1 = np.maximum(a[1], B[:, 1])
    x2 = np.minimum(a[2], B[:, 2])
    y2 = np.minimum(a[3], B[:, 3])
    irisan = np.clip(x2 - x1, 0, None) * np.clip(y2 - y1, 0, None)
    return irisan / (luas(a) + luas(B) - irisan)


def nms(kotak, skor, ambang: float = 0.5) -> list[int]:
    kotak = np.asarray(kotak, dtype=float)
    urutan = np.argsort(skor, kind="stable")[::-1]
    simpan = []
    while urutan.size:
        i = int(urutan[0])
        simpan.append(i)
        sisa = urutan[1:]
        urutan = sisa[iou(kotak[i], kotak[sisa]) <= ambang]
    return simpan
`,
    tests: R`
import ast
import numpy as np

@test("IoU tervektorisasi")
def _():
    a = [0, 0, 10, 10]
    B = np.array([[0, 0, 10, 10], [5, 5, 15, 15], [20, 20, 30, 30], [0, 0, 5, 10]])
    assert close(iou(a, B), np.array([1.0, 25 / 175, 0.0, 0.5]))
    f = [n for n in ast.walk(ast.parse(SRC)) if isinstance(n, ast.FunctionDef) and n.name == "iou"][0]
    assert not any(isinstance(n, (ast.For, ast.While, ast.ListComp)) for n in ast.walk(f)), "tanpa loop"

@test("NMS membuang duplikat kapal")
def _():
    kotak = np.array([
        [100, 100, 140, 120], [102, 101, 141, 122], [98, 99, 138, 119],
        [200, 50, 230, 70], [201, 52, 229, 71], [300, 300, 310, 305],
    ])
    skor = np.array([0.9, 0.95, 0.6, 0.8, 0.85, 0.3])
    assert nms(kotak, skor) == [1, 4, 5]

@test("Ambang tinggi mempertahankan lebih banyak kotak")
def _():
    kotak = np.array([[0, 0, 10, 10], [5, 0, 15, 10]])
    assert nms(kotak, [0.9, 0.8], ambang=0.5) == [0, 1]
    assert nms(kotak, [0.9, 0.8], ambang=0.2) == [0]
` + LINT,
  },
  {
    id: 'mp-507-produksi', minutes: 30, pkgs: SK,
    title: 'Kode siap produksi: konfigurasi, logging, reprodusibilitas',
    kasus: 'Notebook penuh `print`, angka ajaib, dan seed yang lupa diset sulit di-move ke server. Rapikan menjadi modul: konfigurasi terpusat yang divalidasi, logging terstruktur, dan hasil yang bisa diulang.',
    brief: ['`@dataclass(frozen=True) class Konfigurasi` dengan field `uji: float = 0.2`, `seed: int = 42`, `C: float = 1.0`; `__post_init__` melempar `ValueError` bila `uji` tidak di (0, 1) atau `C <= 0`.', 'Logger modul: `logger = logging.getLogger("tempa.latih")`.', '`latih(cfg, X, y)` → dict `{"model": <pipeline fit>, "f1": float, "n_latih": int}`: split bertingkat dengan `cfg.seed`, pipeline `StandardScaler` + `LogisticRegression(C=cfg.C, max_iter=1000)`, F1 di test data; catat ringkasan dengan `logger.info` (satu kali, memuat nilai F1).', 'Tanpa `print`.'],
    hints: ['[[from dataclasses import dataclass]]', '[[logger.info("f1=%.3f n_latih=%d", f1, n)]] (format lazy %-style, bukan f-string, adalah konvensi logging).'],
    materi: [
      { t: 'poin', item: ['**Konfigurasi** di satu tempat (dataclass / pydantic / YAML), bukan angka ajaib tersebar. `frozen=True` mencegah perubahan tak sengaja di tengah eksekusi.', '**Logging** alih-alih print: punya level (DEBUG/INFO/WARNING), bisa diarahkan ke file atau sistem monitoring, dan bisa dimatikan tanpa mengubah kode.', '**Reprodusibilitas**: setiap sumber acak menerima seed dari konfigurasi; catat versi library dan konfigurasi bersama hasil.', '**Type hints & docstring** membuat kode bisa diperiksa `mypy` dan dipahami rekan.'] },
      { t: 'kode', judul: 'Pattern dataclass tervalidasi', kode: R`@dataclass(frozen=True)
class Konfigurasi:
    uji: float = 0.2
    seed: int = 42

    def __post_init__(self):
        if not 0 < self.uji < 1:
            raise ValueError(f"uji harus di (0, 1), didapat {self.uji}")` },
      { t: 'kode', judul: 'Logging dasar', kode: R`import logging

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger.info("memuat %d baris dari %s", len(df), jalur)`, catatan: '`basicConfig` dipanggil sekali di titik masuk aplikasi (main/CLI), bukan di modul library.' },
      { t: 'pep8', aturan: ['konstanta', 'nama_kelas', 'nama_fungsi'], teks: 'Constant tingkat modul ditulis HURUF_BESAR, kelas CapWords, function & variable snake_case. Hindari singkatan satu huruf kecuali konvensi matematika (`X`, `y`, `i`).', buruk: R`def Train(c, d, t):
    TestSize = 0.2`, baik: R`UKURAN_UJI = 0.2


def latih(cfg, X, y):
    ...` },
    ],
    starter: R`from sklearn.linear_model import LogisticRegression


def latih(cfg, X, y):
    model = LogisticRegression().fit(X, y)
    print("selesai")
    return {"model": model}
`,
    ref: R`import logging
from dataclasses import dataclass

from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

logger = logging.getLogger("tempa.latih")


@dataclass(frozen=True)
class Konfigurasi:
    uji: float = 0.2
    seed: int = 42
    C: float = 1.0

    def __post_init__(self):
        if not 0 < self.uji < 1:
            raise ValueError(f"uji harus di (0, 1), didapat {self.uji}")
        if self.C <= 0:
            raise ValueError(f"C harus positif, didapat {self.C}")


def latih(cfg: Konfigurasi, X, y) -> dict:
    X_latih, X_uji, y_latih, y_uji = train_test_split(
        X, y, test_size=cfg.uji, stratify=y, random_state=cfg.seed
    )
    model = make_pipeline(
        StandardScaler(), LogisticRegression(C=cfg.C, max_iter=1000)
    ).fit(X_latih, y_latih)
    f1 = float(f1_score(y_uji, model.predict(X_uji)))
    logger.info("f1=%.3f n_latih=%d", f1, len(y_latih))
    return {"model": model, "f1": f1, "n_latih": len(y_latih)}
`,
    tests: R`
import ast
import dataclasses
import logging
import numpy as np
rng = np.random.default_rng(6)
X = rng.normal(size=(250, 4))
y = (X[:, 0] - X[:, 2] + rng.normal(0, 0.5, 250) > 0).astype(int)

class _Tangkap(logging.Handler):
    def __init__(self):
        super().__init__()
        self.pesan = []

    def emit(self, record):
        self.pesan.append(record.getMessage())

@test("Konfigurasi beku & tervalidasi")
def _():
    cfg = Konfigurasi()
    assert dataclasses.is_dataclass(cfg) and (cfg.uji, cfg.seed, cfg.C) == (0.2, 42, 1.0)
    try:
        cfg.seed = 1
    except dataclasses.FrozenInstanceError:
        pass
    else:
        raise AssertionError("frozen=True")
    for salah in [dict(uji=0), dict(uji=1.2), dict(C=0)]:
        try:
            Konfigurasi(**salah)
        except ValueError:
            continue
        raise AssertionError(f"harus ValueError untuk {salah}")

@test("Latih: reprodusibel & tercatat lewat logger")
def _():
    t = _Tangkap()
    lg = logging.getLogger("tempa.latih")
    lg.addHandler(t)
    lg.setLevel(logging.INFO)
    a = latih(Konfigurasi(), X, y)
    b = latih(Konfigurasi(), X, y)
    lg.removeHandler(t)
    assert a["n_latih"] == 200 and a["f1"] > 0.8 and a["f1"] == b["f1"]
    assert len(t.pesan) == 2 and f"{a['f1']:.3f}" in t.pesan[0], t.pesan

@test("Tanpa print")
def _():
    panggil = [n.func.id for n in ast.walk(ast.parse(SRC)) if isinstance(n, ast.Call) and isinstance(n.func, ast.Name)]
    assert "print" not in panggil
` + LINT,
  },
  {
    id: 'mp-508-proyek', minutes: 45, pkgs: SK,
    title: 'Proyek akhir: dari data mentah sampai model',
    kasus: 'Satu function yang merangkum semua modul: data skrining diabetes mentah (nol palsu, missing, kolom kategorik) → EDA ringkas → pipeline → tuning CV → evaluasi di test data → feature terpenting. Ini kerangka yang bisa kamu bawa ke proyek nyata.',
    brief: ['`proyek(df, target="Target", seed=42)` → dict berisi:', '`profil`: dict `{kolom: jumlah_hilang}` **setelah** nol palsu di `Glukosa`, `TekananDarah`, `IMT` diubah ke NaN.', '`model`: `GridSearchCV` yang sudah di-fit (pipeline numerik median+scaler, kategorik most_frequent+onehot `handle_unknown="ignore"`, `LogisticRegression(max_iter=1000)`; grid `model__C` = [0.1, 1, 10]; `StratifiedKFold(5, shuffle=True, random_state=seed)`; `scoring="f1"`).', '`f1_cv` (best_score_) dan `f1_uji` (pada 20% test data bertingkat).', '`fitur_penting`: list 3 nama feature hasil transformasi dengan |koefisien| terbesar, urut turun (`get_feature_names_out`).'],
    hints: ['Gunakan kembali pattern dari mp-206, mp-402, dan mp-403.', 'Nama feature: [[gs.best_estimator_.named_steps["prep"].get_feature_names_out()]]; koefisien: [[.named_steps["model"].coef_[0]]].', '[[np.argsort(-np.abs(koef))[:3]]]'],
    materi: [
      { t: 'p', teks: 'Alur kerja standar proyek ML (mengikuti CRISP-DM yang disederhanakan):' },
      { t: 'poin', item: ['**Pahami data**: profil, missing value tersembunyi, distribusi, correlation (Level 3).', '**Split dulu**, sebelum transformasi apa pun yang belajar dari data.', '**Pipeline** untuk semua pra-pemrosesan + model, agar bebas kebocoran dan siap disimpan (Level 4).', '**Tuning** dengan CV pada training data; test data disentuh sekali di akhir.', '**Interpretasi**: koefisien / permutation importance / SHAP, lalu sampaikan ke pengguna dengan bahasa mereka.', '**Simpan** model (`joblib.dump(gs.best_estimator_, "model.joblib")`) bersama konfigurasi dan metriknya.'] },
      { t: 'kode', judul: 'Kerangka', kode: R`df = bersihkan(df)
X_latih, X_uji, y_latih, y_uji = train_test_split(...)
gs = GridSearchCV(pipa, grid, cv=cv, scoring="f1").fit(X_latih, y_latih)
f1_uji = f1_score(y_uji, gs.predict(X_uji))` },
      { t: 'info', teks: 'Bila F1 CV jauh di atas F1 uji, curigai kebocoran atau overfitting pada tuning. Bila keduanya rendah, kembali ke feature dan data, bukan langsung ke model yang lebih rumit.' },
    ],
    starter: R`import pandas as pd
from sklearn.linear_model import LogisticRegression


def proyek(df, target="Target", seed=42):
    X = df.drop(columns=target).fillna(0)
    model = LogisticRegression().fit(pd.get_dummies(X), df[target])
    return {"model": model}
`,
    ref: R`import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.model_selection import GridSearchCV, StratifiedKFold, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

NOL_PALSU = ["Glukosa", "TekananDarah", "IMT"]


def bersihkan(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df[NOL_PALSU] = df[NOL_PALSU].replace(0, np.nan)
    return df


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


def proyek(df: pd.DataFrame, target: str = "Target", seed: int = 42) -> dict:
    df = bersihkan(df)
    profil = df.isna().sum().astype(int).to_dict()
    X, y = df.drop(columns=target), df[target]
    kolom_kat = X.select_dtypes(exclude="number").columns.tolist()
    kolom_num = X.columns.difference(kolom_kat).tolist()
    X_latih, X_uji, y_latih, y_uji = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=seed
    )
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=seed)
    gs = GridSearchCV(
        buat_pipeline(kolom_num, kolom_kat),
        {"model__C": [0.1, 1, 10]},
        cv=cv,
        scoring="f1",
    ).fit(X_latih, y_latih)
    terbaik = gs.best_estimator_
    nama = terbaik.named_steps["prep"].get_feature_names_out()
    koef = terbaik.named_steps["model"].coef_[0]
    return {
        "profil": profil,
        "model": gs,
        "f1_cv": float(gs.best_score_),
        "f1_uji": float(f1_score(y_uji, gs.predict(X_uji))),
        "fitur_penting": [str(nama[i]) for i in np.argsort(-np.abs(koef))[:3]],
    }
`,
    tests: R`
import numpy as np
import pandas as pd
from sklearn.model_selection import GridSearchCV
rng = np.random.default_rng(21)
n = 500
t = (rng.random(n) < 0.35).astype(int)
df = pd.DataFrame({
    "Hamil": rng.poisson(3, n),
    "Glukosa": np.round(rng.normal(105, 15, n) + 40 * t),
    "TekananDarah": np.round(rng.normal(72, 9, n)),
    "IMT": np.round(rng.normal(29, 5, n) + 5 * t, 1),
    "Umur": rng.integers(21, 70, n),
    "Kota": rng.choice(["Sibolga", "Medan"], n),
    "Target": t,
})
df.loc[rng.choice(n, 25, replace=False), "Glukosa"] = 0
df.loc[rng.choice(n, 15, replace=False), "IMT"] = 0
df.loc[rng.choice(n, 10, replace=False), "Kota"] = np.nan
asli = df.copy()

@test("Profil missing setelah nol palsu diubah")
def _():
    h = proyek(df)
    assert h["profil"]["Glukosa"] == 25 and h["profil"]["IMT"] == 15 and h["profil"]["Kota"] == 10
    assert df.equals(asli), "jangan ubah df masukan"

@test("GridSearchCV bertingkat dengan F1")
def _():
    h = proyek(df)
    gs = h["model"]
    assert isinstance(gs, GridSearchCV) and gs.scoring == "f1" and gs.cv.shuffle
    assert sorted(gs.param_grid["model__C"]) == [0.1, 1, 10]

@test("Kinerja & fitur penting masuk akal")
def _():
    h = proyek(df)
    assert h["f1_cv"] > 0.75 and h["f1_uji"] > 0.75, (h["f1_cv"], h["f1_uji"])
    assert h["fitur_penting"][0] == "num__Glukosa" and len(h["fitur_penting"]) == 3, h["fitur_penting"]
` + LINT,
  },
  ...TAMBAH_INDUSTRI,
]);
