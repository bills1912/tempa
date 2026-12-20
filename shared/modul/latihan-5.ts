/** Latihan tambahan Level 5 (Industri). */
import { LINT, NP, PD, R, TANPA_SKLEARN } from './bantu.ts';
import type { Pelajaran } from './tipe.ts';

export const TAMBAH_DARI_NOL: Pelajaran[] = [
  {
    id: 'mp-509-adam', minutes: 28, pkgs: NP, forbid: TANPA_SKLEARN,
    title: 'Optimizer Adam & jadwal laju belajar',
    kasus: 'Gradient descent biasa lambat di permukaan loss yang curam di satu arah dan landai di arah lain. Hampir semua model deep learning modern dilatih dengan Adam. Tulis sendiri agar paham isi `torch.optim.Adam`.',
    brief: ['Kelas `Adam(laju=0.01, beta1=0.9, beta2=0.999, eps=1e-8)`.', '`langkah(param, grad)`: keduanya dict nama → array; perbarui `param` **di tempat** memakai momen pertama `m`, momen kedua `v`, dan koreksi bias dengan penghitung langkah `t` (mulai 1).', '`jadwal_cosine(i, total, laju_maks, laju_min=0.0)` → laju pada langkah `i` (0 … total): `laju_min + 0.5·(laju_maks − laju_min)·(1 + cos(π·i/total))`.'],
    hints: ['m ← β₁m + (1−β₁)g; v ← β₂v + (1−β₂)g²', 'm̂ = m / (1 − β₁ᵗ); v̂ = v / (1 − β₂ᵗ); θ ← θ − η·m̂ / (√v̂ + ε)', 'Simpan state per nama: [[self.m.setdefault(nama, np.zeros_like(g))]]; ubah di tempat dengan [[param[nama] -= ...]].'],
    materi: [
      { t: 'p', teks: '**Momentum** (m) merata-ratakan arah gradien sehingga langkah tidak berzig-zag. **RMSProp** (v) membagi langkah dengan besar gradien rata-rata, sehingga parameter dengan gradien besar melangkah lebih kecil. **Adam** menggabungkan keduanya, ditambah koreksi bias karena m dan v dimulai dari nol.' },
      { t: 'tabel', kolom: ['Simbol', 'Arti', 'Nilai umum'], baris: [['η (laju)', 'laju belajar', '1e-3'], ['β₁', 'peluruhan momen pertama', '0,9'], ['β₂', 'peluruhan momen kedua', '0,999'], ['ε', 'pencegah pembagian nol', '1e-8']] },
      { t: 'kode', judul: 'Padanan di PyTorch', kode: R`opt = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=0.01)
jadwal = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=jumlah_epoch)
for epoch in range(jumlah_epoch):
    latih_satu_epoch(model, opt)
    jadwal.step()`, catatan: 'Pada notebook ventilator, optimizer + scheduler seperti ini adalah bagian standar loop pelatihan.' },
      { t: 'info', teks: 'Mengubah array "di tempat" (`a -= b`) berbeda dengan membuat array baru (`a = a - b`). Optimizer harus mengubah di tempat agar model yang memegang reference ke array yang sama ikut berubah.' },
    ],
    starter: R`import numpy as np


class Adam:
    def __init__(self, laju=0.01, beta1=0.9, beta2=0.999, eps=1e-8):
        self.laju = laju

    def langkah(self, param, grad):
        for nama in param:
            param[nama] = param[nama] - self.laju * grad[nama]


def jadwal_cosine(i, total, laju_maks, laju_min=0.0):
    return laju_maks
`,
    ref: R`import math

import numpy as np


class Adam:
    def __init__(
        self,
        laju: float = 0.01,
        beta1: float = 0.9,
        beta2: float = 0.999,
        eps: float = 1e-8,
    ):
        self.laju = laju
        self.beta1 = beta1
        self.beta2 = beta2
        self.eps = eps
        self.t = 0
        self.m: dict[str, np.ndarray] = {}
        self.v: dict[str, np.ndarray] = {}

    def langkah(self, param: dict, grad: dict) -> None:
        self.t += 1
        for nama, g in grad.items():
            m = self.m.setdefault(nama, np.zeros_like(g, dtype=float))
            v = self.v.setdefault(nama, np.zeros_like(g, dtype=float))
            m *= self.beta1
            m += (1 - self.beta1) * g
            v *= self.beta2
            v += (1 - self.beta2) * g**2
            m_hat = m / (1 - self.beta1**self.t)
            v_hat = v / (1 - self.beta2**self.t)
            param[nama] -= self.laju * m_hat / (np.sqrt(v_hat) + self.eps)


def jadwal_cosine(
    i: int, total: int, laju_maks: float, laju_min: float = 0.0
) -> float:
    return laju_min + 0.5 * (laju_maks - laju_min) * (1 + math.cos(math.pi * i / total))
`,
    tests: R`
import numpy as np

@test("Langkah pertama Adam = laju x tanda gradien")
def _():
    p = {"w": np.array([1.0, -2.0])}
    asli = p["w"]
    opt = Adam(laju=0.1)
    opt.langkah(p, {"w": np.array([4.0, -0.001])})
    assert p["w"] is asli, "ubah array di tempat"
    assert close(p["w"], np.array([0.9, -1.9]), 1e-4), p["w"]

@test("Adam meminimumkan fungsi kuadrat berskala sangat berbeda")
def _():
    c = np.array([3.0, -1.0])
    skala = np.array([100.0, 0.01])
    p = {"w": np.zeros(2)}
    opt = Adam(laju=0.05)
    for _ in range(3000):
        opt.langkah(p, {"w": 2 * skala * (p["w"] - c)})
    assert close(p["w"], c, 1e-2), p["w"]

@test("Jadwal cosine")
def _():
    assert close(jadwal_cosine(0, 100, 0.1), 0.1) and close(jadwal_cosine(100, 100, 0.1, 0.001), 0.001)
    assert close(jadwal_cosine(50, 100, 0.1), 0.05)
` + LINT,
  },
  {
    id: 'mp-510-kmeans', minutes: 30, pkgs: NP, forbid: TANPA_SKLEARN,
    title: 'K-Means dari nol (k-means++ & Lloyd)',
    kasus: 'Kamu sudah memakai `KMeans` di level Mahir. Sekarang tulis algoritmanya sendiri: inisialisasi k-means++, lalu ulangi assignment dan pembaruan pusat sampai stabil.',
    brief: ['`kmeans(X, k, seed=0, iterasi=100)` → tuple `(label, pusat, inersia)`.', 'Inisialisasi **k-means++** dengan `rng = np.random.default_rng(seed)`: pusat pertama acak; pusat berikutnya dipilih dengan peluang sebanding jarak kuadrat ke pusat terdekat.', 'Iteration Lloyd: tugaskan tiap titik ke pusat terdekat (broadcasting), perbarui pusat = rata-rata anggota (klaster kosong mempertahankan pusat lama), berhenti bila label tidak berubah.', '`inersia` = jumlah jarak kuadrat titik ke pusatnya (float). Tanpa scikit-learn.'],
    hints: ['Jarak kuadrat ke semua pusat: [[((X[:, None, :] - pusat[None]) ** 2).sum(axis=2)]]', 'k-means++: [[d2 = jarak.min(axis=1)]]; [[rng.choice(n, p=d2 / d2.sum())]]', 'Pusat baru: [[X[label == j].mean(axis=0)]] bila klaster tidak kosong.'],
    materi: [
      { t: 'p', teks: 'K-Means meminimalkan **inersia** (jumlah jarak kuadrat ke pusat klaster) dengan dua langkah bergantian: *assignment* (titik pindah ke pusat terdekat) dan *update* (pusat pindah ke rata-rata anggotanya). Setiap langkah tidak pernah menaikkan inersia, sehingga algoritma pasti berhenti, meskipun bisa di minimum lokal.' },
      { t: 'poin', item: ['Inisialisasi acak murni sering menaruh dua pusat di klaster yang sama. **k-means++** memilih pusat yang saling berjauhan sehingga hasil jauh lebih stabil; ini bawaan scikit-learn.', 'Karena tetap bisa jatuh ke minimum lokal, scikit-learn mengulang beberapa inisialisasi (`n_init`) dan memilih inersia terkecil.', 'K-Means mengasumsikan klaster bulat berukuran mirip; standarkan feature terlebih dahulu.'] },
      { t: 'kode', judul: 'Pattern loop sampai konvergen', kode: R`label_lama = None
for _ in range(iterasi):
    label = hitung_label(X, pusat)
    if label_lama is not None and np.array_equal(label, label_lama):
        break
    pusat = perbarui_pusat(X, label, pusat)
    label_lama = label` },
      { t: 'pep8', aturan: ['pembanding_none', 'return_konsisten'], teks: 'Bandingkan dengan `None` memakai `is` / `is not`. Function yang mengembalikan tuple sebaiknya mengembalikan tuple dengan bentuk yang sama di semua path.' },
    ],
    starter: R`import numpy as np


def kmeans(X, k, seed=0, iterasi=100):
    rng = np.random.default_rng(seed)
    pusat = X[rng.choice(len(X), k, replace=False)]
    label = np.zeros(len(X), dtype=int)
    return label, pusat, 0.0
`,
    ref: R`import numpy as np


def _jarak2(X: np.ndarray, pusat: np.ndarray) -> np.ndarray:
    return ((X[:, None, :] - pusat[None, :, :]) ** 2).sum(axis=2)


def _kmeanspp(X: np.ndarray, k: int, rng: np.random.Generator) -> np.ndarray:
    pusat = [X[rng.integers(len(X))]]
    for _ in range(1, k):
        d2 = _jarak2(X, np.array(pusat)).min(axis=1)
        pusat.append(X[rng.choice(len(X), p=d2 / d2.sum())])
    return np.array(pusat, dtype=float)


def kmeans(X, k: int, seed: int = 0, iterasi: int = 100):
    X = np.asarray(X, dtype=float)
    rng = np.random.default_rng(seed)
    pusat = _kmeanspp(X, k, rng)
    label_lama = None
    for _ in range(iterasi):
        label = _jarak2(X, pusat).argmin(axis=1)
        if label_lama is not None and np.array_equal(label, label_lama):
            break
        for j in range(k):
            anggota = X[label == j]
            if len(anggota):
                pusat[j] = anggota.mean(axis=0)
        label_lama = label
    inersia = float(_jarak2(X, pusat)[np.arange(len(X)), label].sum())
    return label, pusat, inersia
`,
    tests: R`
import numpy as np
rng = np.random.default_rng(42)
pusat_asli = np.array([[0, 0], [8, 0], [0, 8], [8, 8]], dtype=float)
X = np.vstack([c + rng.normal(0, 0.7, (60, 2)) for c in pusat_asli])
asli = np.repeat(np.arange(4), 60)

@test("Menemukan 4 klaster dengan tepat")
def _():
    label, pusat, _ = kmeans(X, 4, seed=1)
    for j in range(4):
        assert len(set(label[asli == j])) == 1, "setiap klaster asli harus satu label"
    assert len(set(label)) == 4 and pusat.shape == (4, 2)
    jarak = np.sqrt(((pusat[:, None] - pusat_asli[None]) ** 2).sum(-1)).min(axis=1)
    assert jarak.max() < 0.5

@test("Inersia konsisten & reprodusibel")
def _():
    label, pusat, inersia = kmeans(X, 4, seed=3)
    assert close(inersia, float(((X - pusat[label]) ** 2).sum()))
    assert np.array_equal(kmeans(X, 4, seed=3)[0], label)
    assert kmeans(X, 2, seed=0)[2] > inersia
` + LINT,
  },
];

export const TAMBAH_INDUSTRI: Pelajaran[] = [
  {
    id: 'mp-511-evaluasi-deteksi', minutes: 30, pkgs: NP,
    title: 'Mengevaluasi model deteksi object (TP/FP/FN)',
    kasus: 'Model YOLO pendeteksi kapal sudah dipasang NMS. Untuk paper, kamu harus melaporkan precision, recall, dan F1 pada IoU 0,5, dengan aturan pencocokan yang sama seperti evaluasi COCO/VOC.',
    brief: ['Function `iou(kotak, kotak_lain)` sudah tersedia di kode awal.', '`evaluasi_deteksi(pred, skor, gt, ambang_iou=0.5)` → dict `tp`, `fp`, `fn` (int) dan `presisi`, `recall`, `f1` (float; 0 bila penyebut 0).', 'Aturan: proses prediksi dari skor tertinggi. Setiap prediksi dicocokkan dengan kotak gt **yang belum terpakai** dengan IoU terbesar; bila IoU ≥ ambang → TP dan gt itu terpakai, selain itu FP. Gt yang tidak terpakai = FN.'],
    hints: ['[[urutan = np.argsort(skor, kind="stable")[::-1]]]', '[[terpakai = np.zeros(len(gt), dtype=bool)]]; IoU kotak yang sudah terpakai bisa di-set [[-1]].', 'Tangani [[len(gt) == 0]] dan [[len(pred) == 0]].'],
    materi: [
      { t: 'p', teks: 'Pada deteksi object, "benar" berarti kotak prediksi cukup bertumpuk dengan kotak label. Satu object hanya boleh dihitung benar sekali: prediksi kedua untuk kapal yang sama adalah **false positive**, itulah sebabnya NMS penting.' },
      { t: 'tabel', kolom: ['Metrik', 'Rumus', 'Bertanya'], baris: [['Presisi', 'TP / (TP + FP)', 'dari kotak yang ditebak, berapa yang kapal sungguhan?'], ['Recall', 'TP / (TP + FN)', 'dari semua kapal, berapa yang terdeteksi?'], ['AP@0,5', 'luas di bawah kurva precision–recall', 'kualitas di semua ambang skor'], ['mAP@0,5:0,95', 'rata-rata AP pada IoU 0,5 sampai 0,95', 'metrik utama COCO']] },
      { t: 'info', teks: 'Karena prediksi diproses dari skor tertinggi, kurva precision–recall bisa dibangun dengan menyimpan status TP/FP berurutan lalu menghitung kumulatifnya; itulah dasar AP. Library seperti `torchmetrics` atau `pycocotools` melakukannya per kelas.' },
    ],
    starter: R`import numpy as np


def iou(kotak, kotak_lain):
    a = np.asarray(kotak, dtype=float)
    B = np.asarray(kotak_lain, dtype=float).reshape(-1, 4)
    x1 = np.maximum(a[0], B[:, 0])
    y1 = np.maximum(a[1], B[:, 1])
    x2 = np.minimum(a[2], B[:, 2])
    y2 = np.minimum(a[3], B[:, 3])
    irisan = np.clip(x2 - x1, 0, None) * np.clip(y2 - y1, 0, None)
    luas_a = (a[2] - a[0]) * (a[3] - a[1])
    luas_b = (B[:, 2] - B[:, 0]) * (B[:, 3] - B[:, 1])
    return irisan / (luas_a + luas_b - irisan)


def evaluasi_deteksi(pred, skor, gt, ambang_iou=0.5):
    return {"tp": len(pred), "fp": 0, "fn": 0}
`,
    ref: R`import numpy as np


def iou(kotak, kotak_lain):
    a = np.asarray(kotak, dtype=float)
    B = np.asarray(kotak_lain, dtype=float).reshape(-1, 4)
    x1 = np.maximum(a[0], B[:, 0])
    y1 = np.maximum(a[1], B[:, 1])
    x2 = np.minimum(a[2], B[:, 2])
    y2 = np.minimum(a[3], B[:, 3])
    irisan = np.clip(x2 - x1, 0, None) * np.clip(y2 - y1, 0, None)
    luas_a = (a[2] - a[0]) * (a[3] - a[1])
    luas_b = (B[:, 2] - B[:, 0]) * (B[:, 3] - B[:, 1])
    return irisan / (luas_a + luas_b - irisan)


def _bagi(a: float, b: float) -> float:
    return a / b if b else 0.0


def evaluasi_deteksi(pred, skor, gt, ambang_iou: float = 0.5) -> dict:
    pred = np.asarray(pred, dtype=float).reshape(-1, 4)
    gt = np.asarray(gt, dtype=float).reshape(-1, 4)
    terpakai = np.zeros(len(gt), dtype=bool)
    tp = fp = 0
    for i in np.argsort(skor, kind="stable")[::-1]:
        if not len(gt):
            fp += 1
            continue
        nilai = np.where(terpakai, -1.0, iou(pred[i], gt))
        j = int(nilai.argmax())
        if nilai[j] >= ambang_iou:
            terpakai[j] = True
            tp += 1
        else:
            fp += 1
    fn = int((~terpakai).sum())
    presisi = _bagi(tp, tp + fp)
    recall = _bagi(tp, tp + fn)
    return {
        "tp": tp,
        "fp": fp,
        "fn": fn,
        "presisi": presisi,
        "recall": recall,
        "f1": _bagi(2 * presisi * recall, presisi + recall),
    }
`,
    tests: R`
import numpy as np
gt = np.array([[10, 10, 50, 30], [100, 100, 140, 120], [200, 50, 230, 80]])
pred = np.array([
    [11, 10, 51, 31], [12, 11, 50, 30], [101, 99, 139, 121], [300, 300, 320, 320], [180, 50, 205, 80],
])
skor = np.array([0.9, 0.8, 0.95, 0.4, 0.7])

@test("TP / FP / FN dengan duplikat sebagai FP")
def _():
    r = evaluasi_deteksi(pred, skor, gt)
    assert (r["tp"], r["fp"], r["fn"]) == (2, 3, 1), r
    assert close(r["presisi"], 0.4) and close(r["recall"], 2 / 3) and close(r["f1"], 0.5)

@test("Ambang IoU lebih longgar")
def _():
    r = evaluasi_deteksi(pred, skor, gt, ambang_iou=0.1)
    assert (r["tp"], r["fn"]) == (3, 0), r

@test("Kasus kosong aman")
def _():
    assert evaluasi_deteksi(np.zeros((0, 4)), [], gt)["fn"] == 3
    r = evaluasi_deteksi(pred, skor, np.zeros((0, 4)))
    assert r["fp"] == 5 and r["presisi"] == 0.0 and r["f1"] == 0.0
` + LINT,
  },
  {
    id: 'mp-512-efisien', minutes: 25, pkgs: PD,
    title: 'Efisiensi: hemat memori & jarak geografis tervektorisasi',
    kasus: 'Data titik AIS kapal berisi jutaan baris. Sebelum dianalisis, kurangi memori DataFrame dan hitung jarak tiap kapal ke pelabuhan tanpa loop.',
    brief: ['`hemat_memori(df)` → copy dengan kolom integer di-*downcast* ke type terkecil, float ke `float32`, dan kolom non-numerik yang jumlah nilai uniknya < 50% baris menjadi `category`. Nilai tidak boleh berubah.', '`haversine(lat1, lon1, lat2, lon2)` → jarak lingkaran besar dalam km (jari-jari 6371,0) yang bekerja untuk skalar maupun array (broadcasting), tanpa loop.'],
    hints: ['[[pd.to_numeric(s, downcast="integer")]] dan [[downcast="float"]]', '[[df.select_dtypes(exclude="number")]]; [[s.nunique() < 0.5 * len(s)]]', 'Ubah ke radian: [[np.radians]]; a = sin²(Δφ/2) + cos φ₁ cos φ₂ sin²(Δλ/2); d = 2R·arcsin(√a).'],
    materi: [
      { t: 'p', teks: 'pandas memakai `int64`, `float64`, dan object string secara bawaan. Untuk data besar ini boros: kolom umur cukup `int8`, koordinat cukup `float32` (precision sekitar 1 meter), dan kolom teks berulang seperti nama pelabuhan jauh lebih hemat sebagai `category`.' },
      { t: 'kode', judul: 'Mengukur memori', kode: R`df.memory_usage(deep=True).sum() / 1e6
df.info(memory_usage="deep")` , catatan: '`deep=True` menghitung isi string sesungguhnya, bukan hanya pointernya.' },
      { t: 'tabel', kolom: ['Tipe', 'Rentang', 'Byte'], baris: [['int8', '−128 … 127', '1'], ['int16', '−32 768 … 32 767', '2'], ['int32', '±2,1 miliar', '4'], ['float32', '~7 digit signifikan', '4'], ['float64', '~15 digit signifikan', '8']] },
      { t: 'info', teks: 'Untuk data yang tidak muat di memori sama sekali, pertimbangkan membaca per potongan (`chunksize`), format kolumnar Parquet, atau library seperti Polars/DuckDB.' },
    ],
    starter: R`import numpy as np
import pandas as pd


def hemat_memori(df):
    return df


def haversine(lat1, lon1, lat2, lon2):
    hasil = []
    for a, b, c, d in zip(lat1, lon1, lat2, lon2):
        hasil.append(np.hypot(c - a, d - b) * 111)
    return np.array(hasil)
`,
    ref: R`import numpy as np
import pandas as pd

JARI_JARI_BUMI_KM = 6371.0


def hemat_memori(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    for kolom in df.select_dtypes(include="integer"):
        df[kolom] = pd.to_numeric(df[kolom], downcast="integer")
    for kolom in df.select_dtypes(include="float"):
        df[kolom] = pd.to_numeric(df[kolom], downcast="float")
    for kolom in df.select_dtypes(exclude="number"):
        if df[kolom].nunique() < 0.5 * len(df):
            df[kolom] = df[kolom].astype("category")
    return df


def haversine(lat1, lon1, lat2, lon2):
    phi1, phi2 = np.radians(lat1), np.radians(lat2)
    dphi = phi2 - phi1
    dlam = np.radians(np.asarray(lon2) - np.asarray(lon1))
    a = np.sin(dphi / 2) ** 2 + np.cos(phi1) * np.cos(phi2) * np.sin(dlam / 2) ** 2
    return 2 * JARI_JARI_BUMI_KM * np.arcsin(np.sqrt(a))
`,
    tests: R`
import ast
import numpy as np
import pandas as pd
rng = np.random.default_rng(0)
n = 20000
df = pd.DataFrame({
    "mmsi": rng.integers(0, 120, n),
    "kecepatan": rng.uniform(0, 20, n),
    "pelabuhan": rng.choice(["Sibolga", "Belawan", "Gunungsitoli"], n),
    "kode_unik": [f"T{i}" for i in range(n)],
})

@test("Memori turun > 50%, nilai tetap")
def _():
    h = hemat_memori(df)
    awal, akhir = df.memory_usage(deep=True).sum(), h.memory_usage(deep=True).sum()
    assert akhir < 0.5 * awal, (awal, akhir)
    assert str(h["mmsi"].dtype) == "int8" and str(h["kecepatan"].dtype) == "float32"
    assert str(h["pelabuhan"].dtype) == "category" and str(h["kode_unik"].dtype) != "category"
    assert (h["mmsi"] == df["mmsi"]).all() and np.allclose(h["kecepatan"], df["kecepatan"], atol=1e-5)
    assert str(df["mmsi"].dtype) == "int64", "jangan ubah df asli"

@test("Haversine: Sibolga ke Medan sekitar 207 km")
def _():
    d = haversine(1.7427, 98.7792, 3.5952, 98.6722)
    assert 200 < float(d) < 212, d
    assert close(haversine(0, 0, 0, 1), 2 * np.pi * 6371.0 / 360, 1e-6)

@test("Haversine tervektorisasi dengan broadcasting")
def _():
    lat = np.array([1.7, 2.0, 3.0])
    lon = np.array([98.7, 98.0, 97.5])
    d = haversine(lat, lon, 1.7427, 98.7792)
    assert d.shape == (3,) and d[0] < d[1] < d[2]
    f = [n for n in ast.walk(ast.parse(SRC)) if isinstance(n, ast.FunctionDef) and n.name == "haversine"][0]
    assert not any(isinstance(n, (ast.For, ast.While, ast.ListComp)) for n in ast.walk(f)), "tanpa loop"
` + LINT,
  },
];
