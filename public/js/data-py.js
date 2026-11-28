/* Kurikulum Python — Tempa. Teks [[...]] dirender sebagai kode inline. */
(function (root) {
  'use strict';
  const R = String.raw;
  const C = [];

  C.push({
    id: 'py-oop-sensor', lang: 'python', track: 'fondasi', tier: 1, minutes: 25,
    title: 'Hierarki sensor IoT dengan OOP modern',
    kasus: 'Stasiun cuaca otomatis (AWS) di kebun sawit mengirim nilai mentah dari banyak jenis sensor. Backend harus bisa menambah jenis sensor baru tanpa mengubah kode lama (Open/Closed Principle).',
    brief: [
      'Buat [[Reading]] sebagai dataclass frozen (field: [[sensor_id]], [[value]], [[unit]]). Tolak nilai non-finite (NaN/inf) dengan [[ValueError]] di [[__post_init__]].',
      'Buat kelas abstrak [[Sensor(ABC)]] dengan konstruktor [[Sensor(sensor_id)]], property read-only [[sensor_id]], dan metode abstrak [[read(raw) -> Reading]].',
      'Subkelas otomatis terdaftar ke [[Sensor.registry]] lewat [[__init_subclass__]] memakai atribut kelas [[kind]]. Sediakan factory [[Sensor.create(kind, sensor_id)]] yang melempar [[KeyError]] untuk jenis tak dikenal.',
      'Implementasikan [[Thermometer]] (kind "thermo"): Celsius = (raw − 500) / 10, unit "C"; dan [[Anemometer]] (kind "anemo"): m/s = raw × 0.765 + 0.35, unit "m/s".'
    ],
    konsep: [
      'Dataclass [[frozen=True, slots=True]] membuat objek nilai yang aman dibagikan antar thread dan hemat memori.',
      '[[__init_subclass__]] adalah cara Pythonic membuat plugin registry tanpa metaclass.',
      '[[@property]] tanpa setter = atribut read-only; mengubahnya memicu [[AttributeError]].',
      'Kode juga diperiksa linter mini (subset Ruff): penamaan, import, default mutable, panjang baris 88.'
    ],
    standar: ['Tidak ada if/elif per jenis sensor di factory', 'Objek nilai immutable', 'Lolos lint tanpa catatan', 'Validasi input di batas sistem'],
    hints: ['ClassVar[dict[str, type["Sensor"]]] untuk anotasi registry.', 'Di __init_subclass__, panggil super().__init_subclass__(**kwargs) lalu daftarkan cls jika cls.kind tidak kosong.', 'Untuk read-only: simpan di self._sensor_id dan expose lewat @property.'],
    forbid: [], pkgs: [],
    starter: R`"""Stasiun cuaca IoT: hierarki sensor."""
from __future__ import annotations

import math
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import ClassVar


@dataclass(frozen=True, slots=True)
class Reading:
    sensor_id: str
    value: float
    unit: str

    def __post_init__(self) -> None:
        # TODO: tolak nilai non-finite
        pass


class Sensor(ABC):
    registry: ClassVar[dict[str, type[Sensor]]] = {}
    kind: ClassVar[str] = ""

    # TODO: __init_subclass__, __init__, property sensor_id,
    #       read() abstrak, classmethod create()


class Thermometer(Sensor):
    kind = "thermo"


class Anemometer(Sensor):
    kind = "anemo"
`,
    ref: R`"""Stasiun cuaca IoT: hierarki sensor."""
from __future__ import annotations

import math
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import ClassVar


@dataclass(frozen=True, slots=True)
class Reading:
    sensor_id: str
    value: float
    unit: str

    def __post_init__(self) -> None:
        if not math.isfinite(self.value):
            raise ValueError(f"nilai tidak valid: {self.value!r}")


class Sensor(ABC):
    registry: ClassVar[dict[str, type[Sensor]]] = {}
    kind: ClassVar[str] = ""

    def __init_subclass__(cls, **kwargs) -> None:
        super().__init_subclass__(**kwargs)
        if cls.kind:
            Sensor.registry[cls.kind] = cls

    def __init__(self, sensor_id: str) -> None:
        self._sensor_id = sensor_id

    @property
    def sensor_id(self) -> str:
        return self._sensor_id

    @abstractmethod
    def read(self, raw: float) -> Reading: ...

    @classmethod
    def create(cls, kind: str, sensor_id: str) -> Sensor:
        return cls.registry[kind](sensor_id)


class Thermometer(Sensor):
    kind = "thermo"

    def read(self, raw: float) -> Reading:
        return Reading(self.sensor_id, (raw - 500) / 10, "C")


class Anemometer(Sensor):
    kind = "anemo"

    def read(self, raw: float) -> Reading:
        return Reading(self.sensor_id, raw * 0.765 + 0.35, "m/s")
`,
    tests: R`
@test("Sensor abstrak tidak bisa diinstansiasi")
def _():
    try:
        Sensor("x")
    except TypeError:
        return
    raise AssertionError("Sensor('x') seharusnya TypeError")

@test("Thermometer: 750 mV -> 25.0 C")
def _():
    r = Thermometer("t1").read(750)
    assert close(r.value, 25.0) and r.unit == "C" and r.sensor_id == "t1", r

@test("Anemometer: 10 pulsa/s -> 8.0 m/s")
def _():
    r = Anemometer("a1").read(10)
    assert close(r.value, 8.0) and r.unit == "m/s", r

@test("Reading immutable (frozen)")
def _():
    r = Reading("s", 1.0, "C")
    try:
        r.value = 2.0
    except AttributeError:
        return
    raise AssertionError("Reading masih bisa diubah")

@test("Nilai NaN/inf ditolak")
def _():
    for bad in (float("nan"), float("inf")):
        try:
            Reading("s", bad, "C")
        except ValueError:
            continue
        raise AssertionError(f"{bad} seharusnya ValueError")

@test("Registry & factory otomatis")
def _():
    assert Sensor.registry.get("thermo") is Thermometer
    assert Sensor.registry.get("anemo") is Anemometer
    s = Sensor.create("anemo", "a9")
    assert isinstance(s, Anemometer) and s.sensor_id == "a9"
    try:
        Sensor.create("lidar", "z")
    except KeyError:
        pass
    else:
        raise AssertionError("jenis tak dikenal harus KeyError")

@test("Plugin baru terdaftar tanpa mengubah Sensor")
def _():
    class Hygro(Sensor):
        kind = "hygro"
        def read(self, raw):
            return Reading(self.sensor_id, raw / 10, "%")
    assert Sensor.create("hygro", "h1").read(555).value == 55.5

@test("sensor_id read-only")
def _():
    s = Thermometer("t1")
    try:
        s.sensor_id = "lain"
    except AttributeError:
        return
    raise AssertionError("sensor_id bisa diubah")

@test("Lolos lint (PEP 8 subset)")
def _():
    issues = lint()
    assert not issues, "; ".join(f"L{i['line']} {i['code']} {i['msg']}" for i in issues[:5])
`
  });

  C.push({
    id: 'py-pep8-refactor', lang: 'python', track: 'fondasi', tier: 1, minutes: 20,
    title: 'Refactor kode legacy agar lolos PEP 8',
    kasus: 'Skrip pembersih data warisan tim lama dipakai di pipeline produksi. Sebelum masuk CI (ruff check), kode harus rapi tanpa mengubah perilaku.',
    brief: [
      'Starter berisi kode yang jalan tapi melanggar banyak aturan. Refactor menjadi: kelas [[DataCleaner(rows=None)]] dengan metode [[clean_row(row)]] dan [[run()]], serta fungsi [[mean_of(xs)]].',
      '[[clean_row]]: buang pasangan bernilai None, kunci di-strip & huruf kecil, nilai string di-strip. Jika input bukan dict kembalikan [[{}]] (tanpa bare except).',
      '[[mean_of]]: rata-rata presisi tinggi dengan [[math.fsum]]; list kosong → None.',
      'Target: nol catatan dari linter (E501, E401, F403, N801, N802, N803, N806, B006, E711, E721, E722, E704, E302, F401).'
    ],
    konsep: [
      'Di 2026, standar de facto lint+format Python adalah Ruff (menggantikan flake8+black+isort dalam satu tool) dan proyek dikelola dengan uv.',
      'Default argumen mutable dievaluasi sekali saat def dibuat — semua instance berbagi list yang sama.',
      'Bandingkan dengan None memakai [[is]]; cek tipe memakai [[isinstance]].',
      'Konvensi ML: nama matriks seperti [[X]], [[X_train]], [[W1]] dikecualikan dari aturan N806 di linter ini.'
    ],
    standar: ['Perilaku identik (tes regresi)', 'Tidak ada state bersama antar instance', 'Lolos lint 100%'],
    hints: ['rows=None lalu self.rows = list(rows) if rows is not None else [].', 'Pecah dict comprehension panjang menjadi loop biasa agar < 88 kolom.', 'math.fsum([0.1]*10) == 1.0 tepat, sum() tidak.'],
    forbid: [], pkgs: [],
    starter: R`from math import *
import os,sys
class data_cleaner:
    def __init__(self,Rows=[]):
        self.Rows=Rows
    def CleanRow(self,r):
        try:
            return {k.strip().lower():v.strip() if type(v)==str else v for k,v in r.items() if v!=None}
        except:
            return {}
    def Run(self):
        Out=[]
        for r in self.Rows:
            Out.append(self.CleanRow(r))
        return Out
def mean_of(xs): return fsum(xs)/len(xs) if len(xs)>0 else None
`,
    ref: R`"""Pembersih baris data mentah (refactor PEP 8)."""
import math


class DataCleaner:
    def __init__(self, rows=None):
        self.rows = list(rows) if rows is not None else []

    def clean_row(self, row):
        if not isinstance(row, dict):
            return {}
        cleaned = {}
        for key, value in row.items():
            if value is None:
                continue
            if isinstance(value, str):
                value = value.strip()
            cleaned[str(key).strip().lower()] = value
        return cleaned

    def run(self):
        return [self.clean_row(row) for row in self.rows]


def mean_of(xs):
    return math.fsum(xs) / len(xs) if xs else None
`,
    tests: R`
@test("Instance tidak berbagi list default")
def _():
    a, b = DataCleaner(), DataCleaner()
    a.rows.append(1)
    assert b.rows == [], "rows dibagi antar instance (B006)"

@test("clean_row membersihkan kunci & nilai")
def _():
    got = DataCleaner().clean_row({" Nama ": " Budi ", "umur": None, "X": 3})
    assert got == {"nama": "Budi", "x": 3}, got

@test("clean_row input bukan dict -> {}")
def _():
    assert DataCleaner().clean_row(None) == {}
    assert DataCleaner().clean_row(["a"]) == {}

@test("run memproses semua baris")
def _():
    rows = [{"A": " 1 "}, {"b": None}]
    assert DataCleaner(rows).run() == [{"a": "1"}, {}]

@test("mean_of presisi fsum & kasus kosong")
def _():
    assert mean_of([]) is None
    assert mean_of([0.1] * 10) == 0.1 and mean_of([1, 2, 3]) == 2

@test("Lolos lint tanpa catatan")
def _():
    issues = lint()
    assert not issues, "; ".join(f"L{i['line']} {i['code']}" for i in issues[:8])
`
  });

  C.push({
    id: 'py-welford', lang: 'python', track: 'data', tier: 2, minutes: 30,
    title: 'Statistik streaming: Welford + merge paralel',
    kasus: 'Log sensor 50 GB tidak muat di RAM. Kita hitung mean/varian satu kali lewat (single pass), lalu gabungkan hasil dari beberapa worker (map-reduce).',
    brief: [
      '[[stream_numbers(lines)]]: generator yang membaca baris CSV "id,value", melewati header/baris rusak/nilai non-finite, dan [[yield]] float.',
      '[[RunningStats]] dengan [[update(x)]], atribut [[n]], [[mean]], property [[variance]] (populasi), [[sample_variance]], [[std]]. Kosong → NaN.',
      '[[merge(other)]] mengembalikan RunningStats baru hasil penggabungan (formula Chan et al.) tanpa melihat data mentah.',
      'Harus stabil numerik: data di sekitar 1e9 dengan selisih kecil tidak boleh menghasilkan varian negatif/ngawur seperti rumus E[x²] − E[x]².'
    ],
    konsep: ['Algoritma Welford memperbarui mean dan M2 secara inkremental — O(1) memori.', 'Merge paralel: δ = mean_b − mean_a; M2 = M2_a + M2_b + δ²·n_a·n_b/n.', 'Generator menjaga memori konstan untuk file raksasa.'],
    standar: ['Memori O(1)', 'Stabil numerik', 'Hasil merge == hasil sekuensial'],
    hints: ['delta = x - mean; mean += delta / n; m2 += delta * (x - mean)', 'Gunakan try/except ValueError saat float(...)'],
    forbid: ['numpy', 'statistics', 'pandas'], pkgs: [],
    starter: R`import math


def stream_numbers(lines):
    """Yield nilai float dari baris 'id,value'."""
    raise NotImplementedError


class RunningStats:
    def __init__(self):
        self.n = 0
        self.mean = 0.0
        self._m2 = 0.0

    def update(self, x):
        raise NotImplementedError

    @property
    def variance(self):
        raise NotImplementedError

    @property
    def sample_variance(self):
        raise NotImplementedError

    @property
    def std(self):
        return math.sqrt(self.variance)

    def merge(self, other):
        raise NotImplementedError
`,
    ref: R`import math


def stream_numbers(lines):
    """Yield nilai float dari baris 'id,value'."""
    for line in lines:
        parts = line.strip().split(",")
        if len(parts) != 2:
            continue
        try:
            value = float(parts[1])
        except ValueError:
            continue
        if math.isfinite(value):
            yield value


class RunningStats:
    def __init__(self):
        self.n = 0
        self.mean = 0.0
        self._m2 = 0.0

    def update(self, x):
        self.n += 1
        delta = x - self.mean
        self.mean += delta / self.n
        self._m2 += delta * (x - self.mean)

    @property
    def variance(self):
        return self._m2 / self.n if self.n else float("nan")

    @property
    def sample_variance(self):
        return self._m2 / (self.n - 1) if self.n > 1 else float("nan")

    @property
    def std(self):
        return math.sqrt(self.variance)

    def merge(self, other):
        out = RunningStats()
        n = self.n + other.n
        if n == 0:
            return out
        delta = other.mean - self.mean
        out.n = n
        out.mean = self.mean + delta * other.n / n
        out._m2 = self._m2 + other._m2 + delta * delta * self.n * other.n / n
        return out
`,
    tests: R`
import inspect, random, statistics

@test("stream_numbers adalah generator & melewati baris rusak")
def _():
    g = stream_numbers(["id,value", "1,2.5", "2,abc", "3,nan", "rusak", "4,-1"])
    assert inspect.isgenerator(g), "harus generator (yield)"
    assert list(g) == [2.5, -1.0]

@test("mean & varian sesuai statistics")
def _():
    rnd = random.Random(1)
    xs = [rnd.gauss(10, 3) for _ in range(5000)]
    s = RunningStats()
    for x in xs:
        s.update(x)
    assert s.n == 5000
    assert close(s.mean, statistics.fmean(xs), 1e-9)
    assert close(s.variance, statistics.pvariance(xs), 1e-9)
    assert close(s.sample_variance, statistics.variance(xs), 1e-9)

@test("Kosong -> NaN")
def _():
    import math
    assert math.isnan(RunningStats().variance)

@test("Stabil numerik di sekitar 1e9")
def _():
    xs = [1e9 + v for v in (4, 7, 13, 16)]
    s = RunningStats()
    for x in xs:
        s.update(x)
    assert close(s.variance, 22.5, 1e-9), s.variance

@test("merge == sekuensial")
def _():
    rnd = random.Random(7)
    xs = [rnd.random() * 100 for _ in range(3001)]
    a, b, full = RunningStats(), RunningStats(), RunningStats()
    for x in xs[:1200]:
        a.update(x)
    for x in xs[1200:]:
        b.update(x)
    for x in xs:
        full.update(x)
    m = a.merge(b)
    assert m.n == full.n and close(m.mean, full.mean, 1e-9) and close(m.variance, full.variance, 1e-9)
    assert a.n == 1200, "merge tidak boleh mengubah objek asal"
`
  });

  C.push({
    id: 'py-groupby', lang: 'python', track: 'data', tier: 2, minutes: 30,
    title: 'GroupBy-aggregate dari nol (rekap per kecamatan)',
    kasus: 'Rekap hasil pendataan lapangan per kecamatan dan sektor harus jalan di perangkat petugas yang tidak bisa memasang pandas.',
    brief: [
      '[[group_agg(rows, by, aggs)]]: [[rows]] list of dict, [[by]] string atau tuple nama kolom, [[aggs]] dict [[nama_output -> (kolom, fungsi)]].',
      'Fungsi agregasi: "sum", "mean", "count", "min", "max", "nunique". Nilai None dilewati (count menghitung yang bukan None). Grup tanpa nilai valid → None (kecuali count/nunique → 0).',
      'Urutan grup = urutan kemunculan pertama. Output list of dict berisi kolom kunci + kolom agregasi.',
      'Fungsi agregasi tak dikenal → [[ValueError]].'
    ],
    konsep: ['Inilah semantik [[df.groupby(by, sort=False).agg(**named)]]; di pandas 3.0 kolom teks otomatis ber-dtype [[str]] dan Copy-on-Write selalu aktif.', 'Dict mempertahankan urutan sisip sejak Python 3.7 — kunci stabil tanpa sort.', 'Hash grup memakai tuple kunci.'],
    standar: ['O(n) satu lintasan', 'Menangani missing value eksplisit', 'Urutan deterministik'],
    hints: ['Simpan untuk setiap grup: dict nama_output -> list nilai valid.', 'Normalisasi by: if isinstance(by, str): by = (by,)'],
    forbid: ['pandas', 'polars', 'numpy', 'itertools', 'statistics'], pkgs: [],
    starter: R`def group_agg(rows, by, aggs):
    raise NotImplementedError
`,
    ref: R`def _apply(func, values):
    if func == "count":
        return len(values)
    if func == "nunique":
        return len(set(values))
    if not values:
        return None
    if func == "sum":
        return sum(values)
    if func == "mean":
        return sum(values) / len(values)
    if func == "min":
        return min(values)
    if func == "max":
        return max(values)
    raise ValueError(f"fungsi agregasi tidak dikenal: {func}")


def group_agg(rows, by, aggs):
    if isinstance(by, str):
        by = (by,)
    allowed = {"sum", "mean", "count", "min", "max", "nunique"}
    for _, (_, func) in aggs.items():
        if func not in allowed:
            raise ValueError(f"fungsi agregasi tidak dikenal: {func}")
    groups = {}
    for row in rows:
        key = tuple(row.get(k) for k in by)
        bucket = groups.setdefault(key, {name: [] for name in aggs})
        for name, (col, _) in aggs.items():
            value = row.get(col)
            if value is not None:
                bucket[name].append(value)
    result = []
    for key, bucket in groups.items():
        record = dict(zip(by, key))
        for name, (_, func) in aggs.items():
            record[name] = _apply(func, bucket[name])
        result.append(record)
    return result
`,
    tests: R`
ROWS = [
    {"kec": "Dolok", "sektor": "G", "omzet": 120, "pemilik": "a"},
    {"kec": "Hulu", "sektor": "C", "omzet": None, "pemilik": "b"},
    {"kec": "Dolok", "sektor": "C", "omzet": 80, "pemilik": "a"},
    {"kec": "Hulu", "sektor": "C", "omzet": 40, "pemilik": "c"},
    {"kec": "Dolok", "sektor": "G", "omzet": None, "pemilik": "d"},
]
AGGS = {"n": ("omzet", "count"), "total": ("omzet", "sum"), "rata": ("omzet", "mean"),
        "maks": ("omzet", "max"), "pemilik_unik": ("pemilik", "nunique")}

@test("Satu kunci, urutan kemunculan")
def _():
    got = group_agg(ROWS, "kec", AGGS)
    exp = [{"kec": "Dolok", "n": 2, "total": 200, "rata": 100.0, "maks": 120, "pemilik_unik": 2},
           {"kec": "Hulu", "n": 1, "total": 40, "rata": 40.0, "maks": 40, "pemilik_unik": 2}]
    assert got == exp, got

@test("Kunci ganda (tuple)")
def _():
    got = group_agg(ROWS, ("kec", "sektor"), {"total": ("omzet", "sum")})
    assert [(r["kec"], r["sektor"], r["total"]) for r in got] == [("Dolok", "G", 120), ("Hulu", "C", 40), ("Dolok", "C", 80)], got

@test("Grup tanpa nilai valid -> None, count -> 0")
def _():
    got = group_agg([{"k": 1, "v": None}], "k", {"s": ("v", "sum"), "c": ("v", "count")})
    assert got == [{"k": 1, "s": None, "c": 0}], got

@test("Fungsi tak dikenal -> ValueError")
def _():
    try:
        group_agg(ROWS, "kec", {"x": ("omzet", "median_kuadrat")})
    except ValueError:
        return
    raise AssertionError("harus ValueError")

@test("Skala 200 ribu baris < 2 detik")
def _():
    import time
    big = [{"k": i % 97, "v": i} for i in range(200_000)]
    t = time.perf_counter()
    out = group_agg(big, "k", {"s": ("v", "sum")})
    assert len(out) == 97 and time.perf_counter() - t < 2.0
`
  });

  C.push({
    id: 'py-linreg', lang: 'python', track: 'ml', tier: 2, minutes: 40,
    title: 'Regresi linear: eliminasi Gauss vs gradient descent',
    kasus: 'Model estimasi produksi (ton) dari luas lahan dan curah hujan harus bisa diaudit sampai ke aljabar — tanpa scikit-learn.',
    brief: [
      '[[solve(A, b)]]: eliminasi Gauss dengan partial pivoting. Matriks singular (pivot < 1e-12) → [[ValueError]]. Jangan ubah input.',
      '[[fit_ols(X, y)]]: bobot [[[b0, b1, ...]]] lewat persamaan normal (XᵀX)w = Xᵀy dengan kolom intercept.',
      '[[predict(w, X)]] dan [[r2(y, yhat)]].',
      '[[fit_gd(X, y, lr=0.1, epochs=3000)]]: batch gradient descent pada fitur yang distandardisasi, lalu kembalikan bobot dalam skala ASLI (harus dekat dengan OLS).'
    ],
    konsep: ['Partial pivoting mencegah pembagian dengan angka kecil yang memperbesar galat pembulatan.', 'Standardisasi membuat permukaan loss lebih bulat sehingga GD konvergen dengan satu learning rate.', 'Transformasi balik: w_j = w_j\' / σ_j, b0 = b0\' − Σ w_j μ_j.'],
    standar: ['Stabil numerik', 'Bobot GD ≈ OLS (galat < 1e-3)', 'Input tidak dimutasi'],
    hints: ['Augment matriks [A|b] lalu salin baris agar input aman.', 'Gradien MSE: (2/n)·Xᵀ(Xw − y).'],
    forbid: ['numpy', 'sklearn', 'scipy', 'statistics'], pkgs: [],
    starter: R`def solve(A, b):
    raise NotImplementedError


def fit_ols(X, y):
    raise NotImplementedError


def predict(w, X):
    raise NotImplementedError


def r2(y, yhat):
    raise NotImplementedError


def fit_gd(X, y, lr=0.1, epochs=3000):
    raise NotImplementedError
`,
    ref: R`def solve(A, b):
    n = len(A)
    m = [list(map(float, row)) + [float(v)] for row, v in zip(A, b)]
    for col in range(n):
        pivot = max(range(col, n), key=lambda r: abs(m[r][col]))
        if abs(m[pivot][col]) < 1e-12:
            raise ValueError("matriks singular")
        m[col], m[pivot] = m[pivot], m[col]
        for r in range(col + 1, n):
            factor = m[r][col] / m[col][col]
            for c in range(col, n + 1):
                m[r][c] -= factor * m[col][c]
    x = [0.0] * n
    for r in range(n - 1, -1, -1):
        acc = m[r][n] - sum(m[r][c] * x[c] for c in range(r + 1, n))
        x[r] = acc / m[r][r]
    return x


def _design(X):
    return [[1.0] + list(map(float, row)) for row in X]


def fit_ols(X, y):
    D = _design(X)
    k = len(D[0])
    xtx = [[sum(row[i] * row[j] for row in D) for j in range(k)] for i in range(k)]
    xty = [sum(row[i] * t for row, t in zip(D, y)) for i in range(k)]
    return solve(xtx, xty)


def predict(w, X):
    return [w[0] + sum(wj * xj for wj, xj in zip(w[1:], row)) for row in X]


def r2(y, yhat):
    mean = sum(y) / len(y)
    ss_res = sum((a - b) ** 2 for a, b in zip(y, yhat))
    ss_tot = sum((a - mean) ** 2 for a in y)
    return 1 - ss_res / ss_tot


def fit_gd(X, y, lr=0.1, epochs=3000):
    n, p = len(X), len(X[0])
    mu = [sum(row[j] for row in X) / n for j in range(p)]
    sd = [(sum((row[j] - mu[j]) ** 2 for row in X) / n) ** 0.5 or 1.0 for j in range(p)]
    Z = [[(row[j] - mu[j]) / sd[j] for j in range(p)] for row in X]
    w = [0.0] * (p + 1)
    for _ in range(epochs):
        err = [w[0] + sum(w[j + 1] * z[j] for j in range(p)) - t for z, t in zip(Z, y)]
        w[0] -= lr * 2 * sum(err) / n
        for j in range(p):
            w[j + 1] -= lr * 2 * sum(e * z[j] for e, z in zip(err, Z)) / n
    coef = [w[j + 1] / sd[j] for j in range(p)]
    b0 = w[0] - sum(c * m for c, m in zip(coef, mu))
    return [b0] + coef
`,
    tests: R`
import random

@test("solve 3x3 dengan pivoting")
def _():
    A = [[0, 2, 1], [1, 1, 1], [2, 1, 0]]
    b = [5, 4, 4]
    A0 = [row[:] for row in A]
    assert close(solve(A, b), [1, 2, 1], 1e-9), solve(A, b)
    assert A == A0, "input termutasi"

@test("Singular -> ValueError")
def _():
    try:
        solve([[1, 2], [2, 4]], [3, 6])
    except ValueError:
        return
    raise AssertionError("harus ValueError")

@test("OLS tepat: y = 3 + 2x1 - x2")
def _():
    X = [[1, 2], [2, 1], [3, 5], [4, 3], [5, 8]]
    y = [3 + 2 * a - b for a, b in X]
    assert close(fit_ols(X, y), [3, 2, -1], 1e-9)
    assert close(r2(y, predict([3, 2, -1], X)), 1.0)

@test("GD standardisasi ≈ OLS (skala fitur jauh berbeda)")
def _():
    rnd = random.Random(3)
    X = [[rnd.uniform(0, 1000), rnd.uniform(0, 1)] for _ in range(120)]
    y = [5 + 0.02 * a + 7 * b + rnd.gauss(0, 0.5) for a, b in X]
    w_ols, w_gd = fit_ols(X, y), fit_gd(X, y)
    assert close(w_gd, w_ols, 1e-3), (w_gd, w_ols)
`
  });

  C.push({
    id: 'py-metrics-auc', lang: 'python', track: 'ml', tier: 2, minutes: 30,
    title: 'Metrik klasifikasi & ROC-AUC berbasis ranking',
    kasus: 'Model deteksi fraud transaksi (positif 1%). Akurasi menipu — tim risk butuh precision, recall, F1 dan AUC yang benar saat ada skor kembar.',
    brief: [
      '[[confusion(y_true, y_pred)]] → dict [[tp, fp, tn, fn]].',
      '[[precision_recall_f1(y_true, y_pred)]] → tuple tiga float; pembagian nol → 0.0.',
      '[[roc_auc(y_true, scores)]] memakai statistik Mann–Whitney: ranking dengan rata-rata rank untuk nilai kembar. O(n log n). Hanya satu kelas → [[ValueError]].'
    ],
    konsep: ['AUC = P(skor positif acak > skor negatif acak), ties dihitung ½.', 'AUC = (R₊ − n₊(n₊+1)/2) / (n₊·n₋) dengan R₊ jumlah rank positif.', 'Untuk data sangat timpang, laporkan juga PR-AUC / average precision.'],
    standar: ['O(n log n)', 'Ties ditangani benar', 'Edge case eksplisit'],
    hints: ['Urutkan indeks berdasarkan skor, lalu kelompokkan nilai yang sama dan beri rank rata-rata (1-based).'],
    forbid: ['sklearn', 'numpy', 'scipy'], pkgs: [],
    starter: R`def confusion(y_true, y_pred):
    raise NotImplementedError


def precision_recall_f1(y_true, y_pred):
    raise NotImplementedError


def roc_auc(y_true, scores):
    raise NotImplementedError
`,
    ref: R`def confusion(y_true, y_pred):
    c = {"tp": 0, "fp": 0, "tn": 0, "fn": 0}
    for t, p in zip(y_true, y_pred):
        key = ("t" if t == p else "f") + ("p" if p == 1 else "n")
        c[key] += 1
    return c


def precision_recall_f1(y_true, y_pred):
    c = confusion(y_true, y_pred)
    precision = c["tp"] / (c["tp"] + c["fp"]) if c["tp"] + c["fp"] else 0.0
    recall = c["tp"] / (c["tp"] + c["fn"]) if c["tp"] + c["fn"] else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return precision, recall, f1


def roc_auc(y_true, scores):
    n_pos = sum(1 for t in y_true if t == 1)
    n_neg = len(y_true) - n_pos
    if n_pos == 0 or n_neg == 0:
        raise ValueError("butuh dua kelas")
    order = sorted(range(len(scores)), key=lambda i: scores[i])
    ranks = [0.0] * len(scores)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and scores[order[j + 1]] == scores[order[i]]:
            j += 1
        avg = (i + j) / 2 + 1
        for k in range(i, j + 1):
            ranks[order[k]] = avg
        i = j + 1
    rank_pos = sum(r for r, t in zip(ranks, y_true) if t == 1)
    return (rank_pos - n_pos * (n_pos + 1) / 2) / (n_pos * n_neg)
`,
    tests: R`
import random

def brute_auc(y, s):
    pos = [a for a, t in zip(s, y) if t == 1]
    neg = [a for a, t in zip(s, y) if t == 0]
    tot = sum(1.0 if p > n else 0.5 if p == n else 0.0 for p in pos for n in neg)
    return tot / (len(pos) * len(neg))

@test("Confusion matrix")
def _():
    assert confusion([1, 0, 1, 1, 0], [1, 1, 0, 1, 0]) == {"tp": 2, "fp": 1, "tn": 1, "fn": 1}

@test("Precision/recall/F1 + zero division")
def _():
    assert close(precision_recall_f1([1, 0, 1, 1, 0], [1, 1, 0, 1, 0]), (2/3, 2/3, 2/3))
    assert precision_recall_f1([0, 0], [0, 0]) == (0.0, 0.0, 0.0)

@test("AUC dengan skor kembar = brute force")
def _():
    rnd = random.Random(5)
    y = [rnd.random() < 0.3 for _ in range(400)]
    y = [1 if v else 0 for v in y]
    s = [round(rnd.random() + 0.3 * t, 1) for t in y]
    assert close(roc_auc(y, s), brute_auc(y, s), 1e-12)

@test("Satu kelas -> ValueError")
def _():
    try:
        roc_auc([1, 1], [0.2, 0.4])
    except ValueError:
        return
    raise AssertionError("harus ValueError")

@test("Skala 200 ribu < 2 detik (O(n log n))")
def _():
    import time
    rnd = random.Random(1)
    y = [1 if rnd.random() < 0.01 else 0 for _ in range(200_000)]
    s = [rnd.random() for _ in y]
    t = time.perf_counter()
    roc_auc(y, s)
    assert time.perf_counter() - t < 2.0
`
  });

  C.push({
    id: 'py-kmeans', lang: 'python', track: 'pr', tier: 3, minutes: 45,
    title: 'K-means++ deterministik dengan penanganan klaster kosong',
    kasus: 'Segmentasi spasial titik usaha hasil geotagging untuk menentukan lokasi pos pelayanan.',
    brief: [
      '[[kmeans(points, k, seed=0, max_iter=100, tol=1e-9)]] → [[(labels, centroids, inertia)]]. Titik berupa tuple 2D atau lebih.',
      'Inisialisasi k-means++ memakai [[random.Random(seed)]]: centroid pertama acak, berikutnya dipilih dengan peluang ∝ D(x)².',
      'Jika ada klaster kosong, pindahkan centroid itu ke titik dengan jarak terjauh dari centroid-nya.',
      '[[k > len(points)]] atau [[k < 1]] → [[ValueError]]. Seed sama → hasil identik.'
    ],
    konsep: ['k-means++ memberi jaminan O(log k)-aproksimasi terhadap inertia optimal.', 'Inertia = Σ jarak kuadrat ke centroid klaster.', 'Determinisme lewat RNG lokal (bukan random global) penting untuk reproduksibilitas riset.'],
    standar: ['Reproducible', 'Konvergen (cek tol)', 'Edge case klaster kosong'],
    hints: ['Pilih indeks dengan rng.random() * total lalu akumulasi bobot D².', 'Berhenti saat pergeseran centroid maksimum < tol.'],
    forbid: ['numpy', 'sklearn', 'scipy'], pkgs: [], viz: 'points',
    starter: R`import random


def kmeans(points, k, seed=0, max_iter=100, tol=1e-9):
    raise NotImplementedError
`,
    ref: R`import random


def _d2(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))


def _init(points, k, rng):
    centroids = [points[rng.randrange(len(points))]]
    while len(centroids) < k:
        weights = [min(_d2(p, c) for c in centroids) for p in points]
        total = sum(weights)
        if total == 0:
            centroids.append(points[rng.randrange(len(points))])
            continue
        r, acc = rng.random() * total, 0.0
        for p, w in zip(points, weights):
            acc += w
            if acc >= r:
                centroids.append(p)
                break
    return [tuple(c) for c in centroids]


def kmeans(points, k, seed=0, max_iter=100, tol=1e-9):
    if k < 1 or k > len(points):
        raise ValueError("k tidak valid")
    rng = random.Random(seed)
    centroids = _init(points, k, rng)
    labels = [0] * len(points)
    for _ in range(max_iter):
        labels = [min(range(k), key=lambda j: _d2(p, centroids[j])) for p in points]
        new = []
        for j in range(k):
            members = [p for p, lab in zip(points, labels) if lab == j]
            if members:
                new.append(tuple(sum(c) / len(members) for c in zip(*members)))
            else:
                far = max(
                    range(len(points)),
                    key=lambda i: _d2(points[i], centroids[labels[i]]),
                )
                new.append(tuple(points[far]))
        shift = max(_d2(a, b) for a, b in zip(centroids, new))
        centroids = new
        if shift < tol:
            break
    labels = [min(range(k), key=lambda j: _d2(p, centroids[j])) for p in points]
    inertia = sum(_d2(p, centroids[lab]) for p, lab in zip(points, labels))
    return labels, centroids, inertia
`,
    tests: R`
import random

def blobs(seed=0):
    rnd = random.Random(seed)
    centers = [(10, 10), (60, 15), (35, 55)]
    pts, truth = [], []
    for ci, (cx, cy) in enumerate(centers):
        for _ in range(80):
            pts.append((cx + rnd.gauss(0, 3), cy + rnd.gauss(0, 3)))
            truth.append(ci)
    return pts, truth

@test("Kemurnian klaster = 1.0 pada 3 blob")
def _():
    pts, truth = blobs()
    labels, cents, inertia = kmeans(pts, 3, seed=1)
    viz({"type": "points", "points": [[x, y, l] for (x, y), l in zip(pts, labels)], "centers": [list(c) for c in cents]})
    for ci in range(3):
        group = {l for l, t in zip(labels, truth) if t == ci}
        assert len(group) == 1, f"blob {ci} terpecah ke {group}"

@test("Inertia mendekati optimal")
def _():
    pts, _ = blobs()
    _, _, inertia = kmeans(pts, 3, seed=1)
    assert inertia < 240 * 2 * 9 * 1.35, inertia

@test("Deterministik untuk seed sama")
def _():
    pts, _ = blobs(2)
    assert kmeans(pts, 4, seed=9) == kmeans(pts, 4, seed=9)

@test("k tidak valid -> ValueError")
def _():
    for k in (0, 5):
        try:
            kmeans([(0, 0), (1, 1)], k)
        except ValueError:
            continue
        raise AssertionError(f"k={k} harus ValueError")

@test("Titik duplikat tidak membuat crash")
def _():
    labels, cents, inertia = kmeans([(1, 1)] * 5 + [(9, 9)] * 5, 3, seed=0)
    assert len(cents) == 3 and inertia == 0
`
  });

  C.push({
    id: 'py-tree', lang: 'python', track: 'ml', tier: 3, minutes: 50,
    title: 'Decision tree (Gini) dari nol',
    kasus: 'Model klasifikasi kelayakan kredit UMKM yang harus bisa dijelaskan aturan per aturan ke auditor.',
    brief: [
      '[[gini(labels)]] → impuritas Gini.',
      '[[DecisionTree(max_depth=3, min_samples_split=2)]] dengan [[fit(X, y)]] dan [[predict(X)]]. Split biner [[x[f] <= threshold]] dengan threshold = titik tengah nilai unik berurutan.',
      'Pilih split dengan impuritas tertimbang terkecil (seri: fitur & threshold yang ditemukan lebih dulu), meski penurunannya nol — seperti min_impurity_decrease=0 di scikit-learn. Berhenti jika murni, kedalaman maksimum, sampel < min_samples_split, atau tidak ada threshold yang mungkin.',
      'Daun memprediksi kelas mayoritas; jika seri, pilih label terkecil.'
    ],
    konsep: ['Gini = 1 − Σ p_k².', 'XOR adalah contoh klasik: split pertama tidak menurunkan impuritas, tapi split kedua memisahkan sempurna — itulah alasan pohon tidak boleh berhenti hanya karena gain nol.', 'Tree tunggal = dasar dari Random Forest dan gradient boosting (XGBoost, LightGBM) yang masih dominan untuk data tabular.', 'Representasi node sebagai dataclass rekursif.'],
    standar: ['Deterministik', 'Kriteria stop lengkap', 'Kode bisa dijelaskan'],
    hints: ['Untuk tiap fitur: urutkan nilai unik, threshold = (a+b)/2 antar nilai bertetangga.', 'Gunakan Counter untuk mayoritas: min(label dengan count maksimum).'],
    forbid: ['sklearn', 'numpy'], pkgs: [],
    starter: R`from dataclasses import dataclass


def gini(labels):
    raise NotImplementedError


class DecisionTree:
    def __init__(self, max_depth=3, min_samples_split=2):
        self.max_depth = max_depth
        self.min_samples_split = min_samples_split
        self.root = None

    def fit(self, X, y):
        raise NotImplementedError

    def predict(self, X):
        raise NotImplementedError
`,
    ref: R`from collections import Counter
from dataclasses import dataclass


def gini(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    return 1.0 - sum((c / n) ** 2 for c in Counter(labels).values())


def _majority(labels):
    counts = Counter(labels)
    best = max(counts.values())
    return min(label for label, c in counts.items() if c == best)


@dataclass
class Node:
    prediction: object
    feature: int = -1
    threshold: float = 0.0
    left: "Node | None" = None
    right: "Node | None" = None


class DecisionTree:
    def __init__(self, max_depth=3, min_samples_split=2):
        self.max_depth = max_depth
        self.min_samples_split = min_samples_split
        self.root = None

    def fit(self, X, y):
        self.root = self._grow(list(X), list(y), 0)
        return self

    def _grow(self, X, y, depth):
        node = Node(_majority(y))
        if depth >= self.max_depth or len(y) < self.min_samples_split or gini(y) == 0:
            return node
        best = None
        for f in range(len(X[0])):
            values = sorted({row[f] for row in X})
            for a, b in zip(values, values[1:]):
                thr = (a + b) / 2
                left = [t for row, t in zip(X, y) if row[f] <= thr]
                right = [t for row, t in zip(X, y) if row[f] > thr]
                score = (len(left) * gini(left) + len(right) * gini(right)) / len(y)
                if best is None or score < best[0]:
                    best = (score, f, thr)
        if best is None:
            return node
        _, f, thr = best
        lx = [(row, t) for row, t in zip(X, y) if row[f] <= thr]
        rx = [(row, t) for row, t in zip(X, y) if row[f] > thr]
        node.feature, node.threshold = f, thr
        node.left = self._grow([r for r, _ in lx], [t for _, t in lx], depth + 1)
        node.right = self._grow([r for r, _ in rx], [t for _, t in rx], depth + 1)
        return node

    def _one(self, row):
        node = self.root
        while node.left is not None:
            node = node.left if row[node.feature] <= node.threshold else node.right
        return node.prediction

    def predict(self, X):
        return [self._one(row) for row in X]
`,
    tests: R`
@test("gini")
def _():
    assert close(gini([0, 0, 1, 1]), 0.5) and gini([1, 1, 1]) == 0.0 and close(gini(["a", "b", "c"]), 2/3)

XOR_X = [[0, 0], [0, 1], [1, 0], [1, 1]] * 5
XOR_Y = [0, 1, 1, 0] * 5

@test("XOR terpecahkan dengan depth 2")
def _():
    t = DecisionTree(max_depth=2).fit(XOR_X, XOR_Y)
    assert t.predict([[0, 0], [0, 1], [1, 0], [1, 1]]) == [0, 1, 1, 0]

@test("Depth 0 = kelas mayoritas (seri -> label terkecil)")
def _():
    t = DecisionTree(max_depth=0).fit(XOR_X, XOR_Y)
    assert t.predict([[1, 1]]) == [0]

@test("Data kredit sederhana")
def _():
    X = [[25, 2], [40, 9], [35, 7], [22, 1], [50, 12], [30, 3], [45, 10], [28, 2]]
    y = ["tolak", "terima", "terima", "tolak", "terima", "tolak", "terima", "tolak"]
    t = DecisionTree(max_depth=3).fit(X, y)
    assert t.predict(X) == y
    assert t.predict([[33, 8], [24, 1]]) == ["terima", "tolak"]
`
  });

  C.push({
    id: 'py-iou-nms', lang: 'python', track: 'cv', tier: 3, minutes: 40,
    title: 'IoU & NMS class-aware untuk deteksi kapal',
    kasus: 'Deteksi kapal di citra satelit resolusi sangat tinggi dijalankan per-tile (sliced inference). Deteksi ganda di area overlap antar tile harus digabung.',
    brief: [
      '[[iou(a, b)]] untuk box [[[x1, y1, x2, y2]]]. Box berluas nol → IoU 0 (tanpa ZeroDivisionError).',
      '[[nms(boxes, scores, iou_thr=0.5, classes=None)]] → list indeks yang dipertahankan, terurut skor menurun. Jika [[classes]] diberikan, supresi hanya antar box berkelas sama.',
      'List kosong → [[[]]].'
    ],
    konsep: ['Detektor end-to-end terbaru seperti Ultralytics YOLO26 (rilis Jan 2026) sudah NMS-free: head one-to-one menghasilkan prediksi unik tanpa post-processing.', 'Tetapi NMS/merging tetap dibutuhkan saat menggabungkan hasil tiling citra besar (pola SAHI) dan untuk model lama di produksi.', 'IoU = luas irisan / luas gabungan.'],
    standar: ['Class-aware', 'Robust terhadap box degenerate', 'Deterministik saat skor seri (indeks lebih kecil menang)'],
    hints: ['Urutkan indeks dengan key=lambda i: (-scores[i], i).', 'Irisan: max(0, min(x2) - max(x1)) × max(0, min(y2) - max(y1)).'],
    forbid: ['numpy', 'torch', 'torchvision'], pkgs: [], viz: 'boxes',
    starter: R`def iou(a, b):
    raise NotImplementedError


def nms(boxes, scores, iou_thr=0.5, classes=None):
    raise NotImplementedError
`,
    ref: R`def _area(b):
    return max(0.0, b[2] - b[0]) * max(0.0, b[3] - b[1])


def iou(a, b):
    iw = max(0.0, min(a[2], b[2]) - max(a[0], b[0]))
    ih = max(0.0, min(a[3], b[3]) - max(a[1], b[1]))
    inter = iw * ih
    union = _area(a) + _area(b) - inter
    return inter / union if union > 0 else 0.0


def nms(boxes, scores, iou_thr=0.5, classes=None):
    order = sorted(range(len(boxes)), key=lambda i: (-scores[i], i))
    keep = []
    for i in order:
        ok = True
        for j in keep:
            same = classes is None or classes[i] == classes[j]
            if same and iou(boxes[i], boxes[j]) > iou_thr:
                ok = False
                break
        if ok:
            keep.append(i)
    return keep
`,
    tests: R`
import random

@test("IoU dasar")
def _():
    assert close(iou([0, 0, 2, 2], [1, 1, 3, 3]), 1/7)
    assert iou([0, 0, 1, 1], [2, 2, 3, 3]) == 0
    assert close(iou([0, 0, 4, 4], [0, 0, 4, 4]), 1.0)

@test("Box degenerate -> 0")
def _():
    assert iou([1, 1, 1, 1], [1, 1, 1, 1]) == 0

B = [[10, 10, 60, 60], [12, 12, 62, 62], [100, 100, 150, 150], [14, 8, 58, 64], [104, 98, 152, 149], [200, 20, 240, 60]]
S = [0.9, 0.75, 0.8, 0.85, 0.7, 0.3]

@test("NMS standar")
def _():
    keep = nms(B, S, 0.5)
    viz({"type": "boxes", "w": 260, "h": 170, "boxes": [b + [s, i in keep] for i, (b, s) in enumerate(zip(B, S))]})
    assert keep == [0, 2, 5], keep

@test("NMS class-aware")
def _():
    assert nms(B, S, 0.5, classes=[0, 1, 0, 0, 0, 1]) == [0, 2, 1, 5]

@test("Kosong & skor seri")
def _():
    assert nms([], [], 0.5) == []
    assert nms([[0, 0, 10, 10], [0, 0, 10, 10]], [0.5, 0.5]) == [0]

@test("600 deteksi < 3 detik")
def _():
    import time
    rnd = random.Random(0)
    bx = []
    for _ in range(600):
        x, y = rnd.uniform(0, 2000), rnd.uniform(0, 2000)
        bx.append([x, y, x + 30, y + 30])
    t = time.perf_counter()
    nms(bx, [rnd.random() for _ in bx], 0.5)
    assert time.perf_counter() - t < 3
`
  });

  C.push({
    id: 'py-ap50', lang: 'python', track: 'cv', tier: 4, minutes: 50,
    title: 'Evaluasi detektor: AP@0.5 (interpolasi all-point)',
    kasus: 'Klien meminta laporan akurasi model penghitung pohon sawit dengan metrik standar industri sebelum kontrak diperpanjang.',
    brief: [
      '[[average_precision(preds, gts, iou_thr=0.5)]] — [[preds]]: list [[(image_id, score, box)]]; [[gts]]: dict [[image_id -> list box]].',
      'Urutkan prediksi menurut skor (seri: urutan input). Tiap prediksi dicocokkan ke GT berkelas sama di gambar yang sama dengan IoU tertinggi ≥ threshold yang BELUM terpakai → TP; selain itu FP.',
      'Hitung kurva precision–recall, buat envelope precision monoton (maksimum ke kanan), lalu AP = Σ (Δrecall × precision envelope).',
      'Tanpa GT sama sekali → [[0.0]]. Fungsi [[iou]] perlu kamu tulis sendiri.'
    ],
    konsep: ['Ini AP gaya PASCAL VOC 2010+ (all-point). COCO mAP@[.5:.95] merata-ratakan AP di 10 threshold IoU dengan 101 titik recall.', 'Satu GT hanya boleh dipakai sekali — deteksi duplikat dihitung FP (inilah mengapa NMS/NMS-free penting).'],
    standar: ['Sesuai definisi metrik publik', 'Duplikat = FP', 'Deterministik'],
    hints: ['Simpan set GT terpakai per gambar: used[(img, j)].', 'Envelope: iterasi dari belakang, prec[i] = max(prec[i], prec[i+1]).'],
    forbid: ['numpy', 'torch', 'torchmetrics', 'pycocotools'], pkgs: [],
    starter: R`def iou(a, b):
    raise NotImplementedError


def average_precision(preds, gts, iou_thr=0.5):
    raise NotImplementedError
`,
    ref: R`def iou(a, b):
    iw = max(0.0, min(a[2], b[2]) - max(a[0], b[0]))
    ih = max(0.0, min(a[3], b[3]) - max(a[1], b[1]))
    inter = iw * ih
    area = lambda r: max(0.0, r[2] - r[0]) * max(0.0, r[3] - r[1])
    union = area(a) + area(b) - inter
    return inter / union if union > 0 else 0.0


def average_precision(preds, gts, iou_thr=0.5):
    n_gt = sum(len(v) for v in gts.values())
    if n_gt == 0:
        return 0.0
    order = sorted(range(len(preds)), key=lambda i: -preds[i][1])
    used = set()
    tp = fp = 0
    precisions, recalls = [], []
    for i in order:
        img, _, box = preds[i]
        best, best_j = 0.0, -1
        for j, g in enumerate(gts.get(img, [])):
            if (img, j) in used:
                continue
            v = iou(box, g)
            if v >= iou_thr and v > best:
                best, best_j = v, j
        if best_j >= 0:
            used.add((img, best_j))
            tp += 1
        else:
            fp += 1
        precisions.append(tp / (tp + fp))
        recalls.append(tp / n_gt)
    for k in range(len(precisions) - 2, -1, -1):
        precisions[k] = max(precisions[k], precisions[k + 1])
    ap, prev = 0.0, 0.0
    for p, r in zip(precisions, recalls):
        ap += (r - prev) * p
        prev = r
    return ap
`,
    tests: R`
GTS = {"A": [[0, 0, 10, 10], [20, 20, 30, 30]], "B": [[5, 5, 15, 15]]}
PREDS = [
    ("A", 0.95, [0, 0, 10, 10]),
    ("B", 0.90, [40, 40, 50, 50]),
    ("A", 0.80, [21, 21, 30, 30]),
    ("B", 0.70, [5, 5, 15, 16]),
    ("A", 0.60, [0, 0, 10, 11]),
]

@test("AP contoh hitungan tangan = 0.8333")
def _():
    got = average_precision(PREDS, GTS)
    assert close(got, 5 / 6, 1e-9), got

@test("Deteksi sempurna -> 1.0")
def _():
    p = [(img, 0.9, b) for img, bs in GTS.items() for b in bs]
    assert close(average_precision(p, GTS), 1.0)

@test("Duplikat dihitung FP")
def _():
    p = [("B", 0.9, [5, 5, 15, 15]), ("B", 0.8, [5, 5, 15, 15])]
    assert close(average_precision(p, {"B": [[5, 5, 15, 15]]}), 1.0)
    p2 = [("B", 0.9, [5, 5, 15, 15]), ("B", 0.95, [50, 50, 60, 60])]
    assert close(average_precision(p2, {"B": [[5, 5, 15, 15]]}), 0.5)

@test("Threshold IoU dihormati")
def _():
    p = [("B", 0.9, [8, 8, 18, 18])]
    assert average_precision(p, {"B": [[5, 5, 15, 15]]}, 0.5) == 0.0
    assert close(average_precision(p, {"B": [[5, 5, 15, 15]]}, 0.3), 1.0)

@test("Tanpa GT -> 0.0")
def _():
    assert average_precision([("A", 0.5, [0, 0, 1, 1])], {}) == 0.0
`
  });

  C.push({
    id: 'py-ndvi', lang: 'python', track: 'cv', tier: 3, minutes: 35,
    title: 'NDVI Sentinel-2 L2A + cloud mask + zonal mean (NumPy vectorized)',
    kasus: 'Pemantauan kondisi vegetasi per blok kebun/desa dari Sentinel-2 Level-2A untuk peringatan dini gagal panen.',
    brief: [
      '[[to_reflectance(dn)]]: konversi digital number L2A ke reflektansi permukaan: (DN − 1000) / 10000 (offset BOA_ADD_OFFSET berlaku sejak processing baseline 04.00, Jan 2022). DN 0 = no-data → NaN. Hasil float32.',
      '[[ndvi(nir, red)]] = (NIR − Red) / (NIR + Red); penyebut 0 atau input NaN → NaN, tanpa warning.',
      '[[valid_mask(scl)]]: True kecuali kelas SCL {0 no-data, 1 saturated, 3 bayangan awan, 8, 9 awan, 10 cirrus, 11 salju}.',
      '[[zonal_mean(values, zones, mask)]] → dict [[zona -> rata-rata nilai finite yang valid]] (zona tanpa piksel valid → NaN). Wajib vectorized: tidak boleh loop per piksel.'
    ],
    konsep: ['NIR = band B8, Red = band B4 pada Sentinel-2.', 'np.errstate(divide="ignore", invalid="ignore") untuk menekan warning saat menghasilkan NaN.', 'np.bincount dengan weights adalah trik cepat untuk zonal statistics.'],
    standar: ['Vectorized (1 juta piksel < 1 detik)', 'Memakai offset L2A terbaru', 'NaN-safe'],
    hints: ['Gunakan np.isin(scl, [...]) untuk mask.', 'zonal: ambil m = mask & np.isfinite(values), lalu np.bincount(zones[m], weights=values[m]).'],
    forbid: [], pkgs: ['numpy'],
    starter: R`import numpy as np

INVALID_SCL = (0, 1, 3, 8, 9, 10, 11)


def to_reflectance(dn):
    raise NotImplementedError


def ndvi(nir, red):
    raise NotImplementedError


def valid_mask(scl):
    raise NotImplementedError


def zonal_mean(values, zones, mask):
    raise NotImplementedError
`,
    ref: R`import numpy as np

INVALID_SCL = (0, 1, 3, 8, 9, 10, 11)


def to_reflectance(dn):
    dn = np.asarray(dn)
    out = (dn.astype(np.float32) - 1000.0) / 10000.0
    out[dn == 0] = np.nan
    return out


def ndvi(nir, red):
    nir = np.asarray(nir, dtype=np.float64)
    red = np.asarray(red, dtype=np.float64)
    with np.errstate(divide="ignore", invalid="ignore"):
        den = nir + red
        out = np.where(den == 0, np.nan, (nir - red) / den)
    return out


def valid_mask(scl):
    return ~np.isin(np.asarray(scl), INVALID_SCL)


def zonal_mean(values, zones, mask):
    values = np.asarray(values, dtype=np.float64).ravel()
    zones = np.asarray(zones).ravel()
    m = np.asarray(mask).ravel() & np.isfinite(values)
    ids = np.unique(zones)
    size = int(ids.max()) + 1
    sums = np.bincount(zones[m], weights=values[m], minlength=size)
    counts = np.bincount(zones[m], minlength=size)
    out = {}
    for z in ids:
        out[int(z)] = float(sums[z] / counts[z]) if counts[z] else float("nan")
    return out
`,
    tests: R`
import numpy as np, time, warnings

@test("to_reflectance dengan offset L2A")
def _():
    r = to_reflectance(np.array([0, 1000, 3500], dtype=np.uint16))
    assert r.dtype == np.float32, r.dtype
    assert np.isnan(r[0]) and close(float(r[1]), 0.0) and close(float(r[2]), 0.25, 1e-6)

@test("NDVI & pembagian nol tanpa warning")
def _():
    with warnings.catch_warnings():
        warnings.simplefilter("error")
        v = ndvi(np.array([0.5, 0.0, 0.3]), np.array([0.1, 0.0, 0.3]))
    assert close(float(v[0]), 0.4 / 0.6) and np.isnan(v[1]) and v[2] == 0

@test("Mask SCL")
def _():
    m = valid_mask(np.array([[4, 8, 5], [3, 6, 10]]))
    assert m.tolist() == [[True, False, True], [False, True, False]]

@test("Zonal mean")
def _():
    vals = np.array([[0.2, 0.4, np.nan], [0.6, 0.8, 1.0]])
    zones = np.array([[1, 1, 2], [2, 3, 3]])
    mask = np.array([[True, True, True], [True, False, False]])
    got = zonal_mean(vals, zones, mask)
    assert close(got[1], 0.3) and close(got[2], 0.6) and np.isnan(got[3]), got

@test("1 juta piksel < 1 detik (vectorized)")
def _():
    rng = np.random.default_rng(0)
    nir, red = rng.random((1000, 1000)), rng.random((1000, 1000))
    scl = rng.integers(0, 12, (1000, 1000))
    zones = rng.integers(0, 50, (1000, 1000))
    t = time.perf_counter()
    zonal_mean(ndvi(nir, red), zones, valid_mask(scl))
    assert time.perf_counter() - t < 1.0
`
  });

  C.push({
    id: 'py-conv2d', lang: 'python', track: 'dl', tier: 3, minutes: 45,
    title: 'Conv2D multi-channel vectorized (seperti PyTorch)',
    kasus: 'Memahami apa yang terjadi di dalam backbone CNN deteksi objek — dan menulis ulang layer konvolusi untuk perangkat edge tanpa framework.',
    brief: [
      '[[conv2d(x, w, b=None, stride=1, padding=0)]]: [[x]] berbentuk [[(C, H, W)]], [[w]] berbentuk [[(O, C, kh, kw)]], [[b]] berbentuk [[(O,)]]. Kembalikan [[(O, H_out, W_out)]].',
      'Operasi adalah cross-correlation (tanpa flip kernel), sama seperti [[torch.nn.functional.conv2d]]. H_out = ⌊(H + 2p − kh)/s⌋ + 1.',
      'Wajib vectorized: [[np.lib.stride_tricks.sliding_window_view]] + [[np.einsum]] atau [[tensordot]].'
    ],
    konsep: ['Konvolusi = sliding dot-product; implementasi cepat memakai im2col / view tanpa copy.', 'Padding "zeros" seperti default PyTorch.', 'Kernel Sobel adalah filter tepi klasik — CNN mempelajari filter serupa di layer awal.'],
    standar: ['Hasil identik referensi loop', 'Bentuk output benar untuk stride/padding', 'Cepat (> 20× loop naif)'],
    hints: ['xp = np.pad(x, ((0,0),(p,p),(p,p)))', 'win = sliding_window_view(xp, (kh, kw), axis=(1, 2))[:, ::s, ::s] → (C, Ho, Wo, kh, kw)', "np.einsum('chwij,ocij->ohw', win, w)"],
    forbid: ['torch', 'scipy', 'tensorflow', 'jax'], pkgs: ['numpy'],
    starter: R`import numpy as np


def conv2d(x, w, b=None, stride=1, padding=0):
    raise NotImplementedError
`,
    ref: R`import numpy as np
from numpy.lib.stride_tricks import sliding_window_view


def conv2d(x, w, b=None, stride=1, padding=0):
    x = np.asarray(x, dtype=np.float64)
    w = np.asarray(w, dtype=np.float64)
    kh, kw = w.shape[2], w.shape[3]
    p = padding
    xp = np.pad(x, ((0, 0), (p, p), (p, p)))
    win = sliding_window_view(xp, (kh, kw), axis=(1, 2))[:, ::stride, ::stride]
    out = np.einsum("chwij,ocij->ohw", win, w)
    if b is not None:
        out = out + np.asarray(b, dtype=np.float64)[:, None, None]
    return out
`,
    tests: R`
import numpy as np, time

def naive(x, w, b, s, p):
    C, H, W = x.shape
    O, _, kh, kw = w.shape
    xp = np.pad(x, ((0, 0), (p, p), (p, p)))
    Ho, Wo = (H + 2 * p - kh) // s + 1, (W + 2 * p - kw) // s + 1
    out = np.zeros((O, Ho, Wo))
    for o in range(O):
        for i in range(Ho):
            for j in range(Wo):
                out[o, i, j] = np.sum(xp[:, i*s:i*s+kh, j*s:j*s+kw] * w[o]) + (b[o] if b is not None else 0)
    return out

@test("Sobel horizontal mendeteksi tepi vertikal")
def _():
    img = np.zeros((1, 6, 6)); img[:, :, 3:] = 1.0
    sob = np.array([[[[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]]], dtype=float)
    out = conv2d(img, sob)
    assert out.shape == (1, 4, 4)
    assert out[0, :, 1].tolist() == [4.0] * 4 and out[0, :, 0].tolist() == [0.0] * 4

@test("Multi-channel + bias + stride + padding = referensi")
def _():
    rng = np.random.default_rng(1)
    for s, p in [(1, 0), (2, 1), (3, 2)]:
        x = rng.normal(size=(3, 11, 9)); w = rng.normal(size=(4, 3, 3, 2)); b = rng.normal(size=4)
        got = conv2d(x, w, b, s, p)
        assert close(got, naive(x, w, b, s, p), 1e-9), (s, p)

@test("Kecepatan: 16x64x64, 32 filter 3x3 < 1.5 detik")
def _():
    rng = np.random.default_rng(2)
    x = rng.normal(size=(16, 64, 64)); w = rng.normal(size=(32, 16, 3, 3))
    t = time.perf_counter()
    out = conv2d(x, w, None, 1, 1)
    assert out.shape == (32, 64, 64) and time.perf_counter() - t < 1.5
`
  });

  C.push({
    id: 'py-autograd', lang: 'python', track: 'dl', tier: 4, minutes: 60,
    title: 'Mesin autograd skalar (reverse-mode) dari nol',
    kasus: 'Sebelum debugging NaN pada training model di PyTorch, engineer harus paham bagaimana gradien mengalir di computational graph.',
    brief: [
      'Kelas [[Value(data)]] dengan atribut [[data]] dan [[grad]]. Operator: [[+ - * /]] (termasuk versi terbalik dengan angka biasa), [[**]] pangkat konstanta, negasi, serta metode [[tanh()]], [[relu()]], [[exp()]], [[log()]].',
      '[[backward()]]: urutkan graph secara topologis lalu terapkan chain rule dari node output (grad output = 1).',
      'Gradien harus TERAKUMULASI ([[+=]]) karena satu node bisa dipakai di banyak jalur, misalnya [[x * x]].'
    ],
    konsep: ['Reverse-mode AD menghitung gradien semua input dengan biaya ≈ satu forward pass — inilah inti loss.backward().', 'Setiap operasi menyimpan closure _backward lokal.', 'Verifikasi gradien dengan finite difference: (f(x+h) − f(x−h)) / 2h.'],
    standar: ['Gradien cocok numerik (galat < 1e-5)', 'Node dipakai ulang benar', 'Desain OOP rapi (dunder methods)'],
    hints: ['__radd__ = __add__; __rsub__: other - self → Value(other) + (-self).', 'Topological sort: DFS dengan set visited, append node setelah semua anaknya.'],
    forbid: ['numpy', 'torch', 'jax', 'autograd'], pkgs: [],
    starter: R`import math


class Value:
    def __init__(self, data, _children=(), _op=""):
        self.data = float(data)
        self.grad = 0.0
        self._prev = set(_children)
        self._op = _op
        self._backward = lambda: None

    def __repr__(self):
        return f"Value(data={self.data:.4g}, grad={self.grad:.4g})"

    # TODO: __add__, __mul__, __pow__, __neg__, __sub__, __truediv__,
    #       versi r*, tanh, relu, exp, log, backward
`,
    ref: R`import math


class Value:
    def __init__(self, data, _children=(), _op=""):
        self.data = float(data)
        self.grad = 0.0
        self._prev = set(_children)
        self._op = _op
        self._backward = lambda: None

    def __repr__(self):
        return f"Value(data={self.data:.4g}, grad={self.grad:.4g})"

    @staticmethod
    def _wrap(other):
        return other if isinstance(other, Value) else Value(other)

    def __add__(self, other):
        other = self._wrap(other)
        out = Value(self.data + other.data, (self, other), "+")

        def _backward():
            self.grad += out.grad
            other.grad += out.grad
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = self._wrap(other)
        out = Value(self.data * other.data, (self, other), "*")

        def _backward():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = _backward
        return out

    def __pow__(self, k):
        out = Value(self.data ** k, (self,), f"**{k}")

        def _backward():
            self.grad += k * self.data ** (k - 1) * out.grad
        out._backward = _backward
        return out

    def __neg__(self):
        return self * -1

    def __sub__(self, other):
        return self + (-self._wrap(other))

    def __truediv__(self, other):
        return self * self._wrap(other) ** -1

    def __radd__(self, other):
        return self + other

    def __rmul__(self, other):
        return self * other

    def __rsub__(self, other):
        return self._wrap(other) - self

    def __rtruediv__(self, other):
        return self._wrap(other) / self

    def tanh(self):
        t = math.tanh(self.data)
        out = Value(t, (self,), "tanh")

        def _backward():
            self.grad += (1 - t * t) * out.grad
        out._backward = _backward
        return out

    def relu(self):
        out = Value(max(0.0, self.data), (self,), "relu")

        def _backward():
            self.grad += (1.0 if self.data > 0 else 0.0) * out.grad
        out._backward = _backward
        return out

    def exp(self):
        e = math.exp(self.data)
        out = Value(e, (self,), "exp")

        def _backward():
            self.grad += e * out.grad
        out._backward = _backward
        return out

    def log(self):
        out = Value(math.log(self.data), (self,), "log")

        def _backward():
            self.grad += out.grad / self.data
        out._backward = _backward
        return out

    def backward(self):
        topo, seen = [], set()

        def build(v):
            if v not in seen:
                seen.add(v)
                for child in v._prev:
                    build(child)
                topo.append(v)
        build(self)
        self.grad = 1.0
        for v in reversed(topo):
            v._backward()
`,
    tests: R`
import math

def numgrad(f, xs, i, h=1e-6):
    a = list(xs); b = list(xs)
    a[i] += h; b[i] -= h
    return (f(*a) - f(*b)) / (2 * h)

def expr(x, y, z):
    return ((x * y + z) ** 2 / (1 + x * x) - (y - 3).exp() * 0.1 + (z * 2).tanh() + (x + y).relu() + (y * y + 1).log())

def expr_f(x, y, z):
    return ((x * y + z) ** 2 / (1 + x * x) - math.exp(y - 3) * 0.1 + math.tanh(z * 2) + max(0.0, x + y) + math.log(y * y + 1))

@test("Forward benar")
def _():
    v = expr(Value(0.7), Value(-1.3), Value(0.4))
    assert close(v.data, expr_f(0.7, -1.3, 0.4), 1e-9)

@test("Gradien = finite difference")
def _():
    xs = [0.7, -1.3, 0.4]
    vs = [Value(v) for v in xs]
    out = expr(*vs)
    out.backward()
    for i in range(3):
        g = numgrad(expr_f, xs, i)
        assert abs(vs[i].grad - g) < 1e-5, (i, vs[i].grad, g)

@test("Akumulasi: d(x*x)/dx = 2x")
def _():
    x = Value(3.0)
    (x * x).backward()
    assert close(x.grad, 6.0)

@test("Operator terbalik dengan angka biasa")
def _():
    x = Value(2.0)
    y = 10 - x * 3 + 1 / x + 2 * x
    y.backward()
    assert close(y.data, 10 - 6 + 0.5 + 4) and close(x.grad, -3 - 0.25 + 2)

@test("Neuron tanh 2 input")
def _():
    x1, x2, w1, w2, b = Value(2.0), Value(0.0), Value(-3.0), Value(1.0), Value(6.881373587)
    o = (x1 * w1 + x2 * w2 + b).tanh()
    o.backward()
    assert close(o.data, 0.7071, 1e-3) and close(w1.grad, 1.0, 1e-3) and close(x1.grad, -1.5, 1e-3)
`
  });

  C.push({
    id: 'py-attention', lang: 'python', track: 'dl', tier: 5, minutes: 60,
    title: 'Scaled dot-product & multi-head attention (causal)',
    kasus: 'Komponen inti semua LLM dan Vision Transformer. Engineer AI wajib bisa menulis ulang dan memeriksa bentuk tensor-nya.',
    brief: [
      '[[softmax(x, axis=-1)]] stabil numerik (tidak overflow untuk nilai 1000).',
      '[[causal_mask(n)]] → boolean (n, n), True = boleh diperhatikan (segitiga bawah).',
      '[[attention(q, k, v, mask=None)]] untuk tensor [[(..., L, d)]]: softmax(QKᵀ/√d) V. Mask boolean mengikuti semantik [[torch.nn.functional.scaled_dot_product_attention]]: True = ikut, False = dibuang.',
      '[[multi_head_attention(x, wq, wk, wv, wo, n_heads, causal=True)]]: x [[(L, D)]], semua bobot [[(D, D)]]. Pecah ke head, hitung attention per head secara batch (tanpa loop Python per head), gabungkan, proyeksikan dengan wo.'
    ],
    konsep: ['Kurangi max per baris sebelum exp: hasil softmax identik, overflow hilang.', 'Kompleksitas naif O(L²) waktu & memori; FlashAttention memakai tiling agar memori O(L) — komputasi tetap O(L²).', 'Reshape (L, D) → (h, L, D/h) memakai reshape + transpose.'],
    standar: ['Stabil numerik', 'Tanpa loop per head', 'Cocok dengan referensi loop'],
    hints: ['scores = q @ np.swapaxes(k, -1, -2) / np.sqrt(d)', 'np.where(mask, scores, -np.inf) lalu softmax', 'x @ wq → reshape(L, h, dh).transpose(1, 0, 2)'],
    forbid: ['torch', 'jax', 'tensorflow', 'scipy'], pkgs: ['numpy'],
    starter: R`import numpy as np


def softmax(x, axis=-1):
    raise NotImplementedError


def causal_mask(n):
    raise NotImplementedError


def attention(q, k, v, mask=None):
    raise NotImplementedError


def multi_head_attention(x, wq, wk, wv, wo, n_heads, causal=True):
    raise NotImplementedError
`,
    ref: R`import numpy as np


def softmax(x, axis=-1):
    x = np.asarray(x, dtype=np.float64)
    z = x - np.max(x, axis=axis, keepdims=True)
    e = np.exp(z)
    return e / np.sum(e, axis=axis, keepdims=True)


def causal_mask(n):
    return np.tril(np.ones((n, n), dtype=bool))


def attention(q, k, v, mask=None):
    d = q.shape[-1]
    scores = q @ np.swapaxes(k, -1, -2) / np.sqrt(d)
    if mask is not None:
        scores = np.where(mask, scores, -np.inf)
    return softmax(scores, axis=-1) @ v


def multi_head_attention(x, wq, wk, wv, wo, n_heads, causal=True):
    seq, dim = x.shape
    dh = dim // n_heads

    def split(t):
        return t.reshape(seq, n_heads, dh).transpose(1, 0, 2)

    q, k, v = split(x @ wq), split(x @ wk), split(x @ wv)
    mask = causal_mask(seq) if causal else None
    heads = attention(q, k, v, mask)
    merged = heads.transpose(1, 0, 2).reshape(seq, dim)
    return merged @ wo
`,
    tests: R`
import numpy as np

@test("softmax stabil & jumlah baris = 1")
def _():
    s = softmax(np.array([[1000.0, 1001.0, 1002.0], [-5.0, 0.0, 5.0]]))
    assert np.all(np.isfinite(s)) and close(s.sum(axis=-1), np.ones(2))
    assert close(s[0], softmax(np.array([0.0, 1.0, 2.0])))

@test("causal_mask")
def _():
    assert causal_mask(3).tolist() == [[True, False, False], [True, True, False], [True, True, True]]

@test("Causal: token pertama hanya melihat dirinya")
def _():
    rng = np.random.default_rng(0)
    q, k, v = rng.normal(size=(3, 5, 4))
    out = attention(q, k, v, causal_mask(5))
    assert close(out[0], v[0]) and out.shape == (5, 4)

@test("Batch dimensi depan didukung")
def _():
    rng = np.random.default_rng(1)
    q = rng.normal(size=(2, 3, 6, 8))
    assert attention(q, q, q).shape == (2, 3, 6, 8)

def ref_mha(x, wq, wk, wv, wo, h):
    L, D = x.shape; dh = D // h; outs = []
    for i in range(h):
        sl = slice(i * dh, (i + 1) * dh)
        q, k, v = (x @ wq)[:, sl], (x @ wk)[:, sl], (x @ wv)[:, sl]
        s = q @ k.T / np.sqrt(dh)
        s = np.where(np.tril(np.ones((L, L), bool)), s, -np.inf)
        a = np.exp(s - s.max(1, keepdims=True)); a /= a.sum(1, keepdims=True)
        outs.append(a @ v)
    return np.concatenate(outs, 1) @ wo

@test("MHA = referensi loop per head")
def _():
    rng = np.random.default_rng(2)
    x = rng.normal(size=(7, 16)); ws = [rng.normal(size=(16, 16)) * 0.3 for _ in range(4)]
    assert close(multi_head_attention(x, *ws, n_heads=4), ref_mha(x, *ws, 4), 1e-9)

@test("Tidak ada loop per head di kode")
def _():
    import ast
    import numpy as np
    body = [n for n in ast.walk(ast.parse(SRC)) if isinstance(n, ast.FunctionDef) and n.name == "multi_head_attention"][0]
    assert not any(isinstance(n, (ast.For, ast.While, ast.ListComp)) for n in ast.walk(body)), "gunakan reshape/transpose, bukan loop"
    x = np.ones((4, 8))
    assert multi_head_attention(x, *[np.eye(8)] * 4, n_heads=2).shape == (4, 8), "fungsi belum bekerja"
`
  });

  C.push({
    id: 'py-dtw', lang: 'python', track: 'pr', tier: 3, minutes: 40,
    title: 'Dynamic Time Warping untuk pola getaran mesin',
    kasus: 'Predictive maintenance: mencocokkan sinyal getaran pompa dengan template pola kerusakan, padahal kecepatan putaran berbeda-beda.',
    brief: [
      '[[dtw(a, b, window=None)]] → jarak DTW dengan biaya [[abs(a_i − b_j)]] dan langkah (i−1,j), (i,j−1), (i−1,j−1).',
      'Jika [[window]] diberikan, terapkan pita Sakoe–Chiba: hanya sel dengan |i − j| ≤ max(window, |n − m|).',
      'Memori O(m) (dua baris DP), bukan matriks penuh.',
      '[[nearest_template(query, templates, window=None)]] → label template dengan jarak DTW terkecil ([[templates]]: dict label → sekuens).'
    ],
    konsep: ['DTW menyelaraskan dua deret waktu yang "melar" satu sama lain.', 'Pita Sakoe–Chiba memotong kompleksitas dari O(nm) menjadi O(n·w) dan mencegah warping patologis.'],
    standar: ['Memori O(m)', 'Pita benar', 'Edge case sekuens kosong → ValueError'],
    hints: ['prev = [inf]*(m+1); prev[0] = 0', 'Untuk setiap i, isi cur[j] hanya untuk j dalam rentang pita.'],
    forbid: ['numpy', 'scipy', 'dtaidistance', 'fastdtw', 'tslearn'], pkgs: [],
    starter: R`import math


def dtw(a, b, window=None):
    raise NotImplementedError


def nearest_template(query, templates, window=None):
    raise NotImplementedError
`,
    ref: R`import math


def dtw(a, b, window=None):
    n, m = len(a), len(b)
    if n == 0 or m == 0:
        raise ValueError("sekuens kosong")
    w = m + n if window is None else max(window, abs(n - m))
    prev = [math.inf] * (m + 1)
    prev[0] = 0.0
    for i in range(1, n + 1):
        cur = [math.inf] * (m + 1)
        lo, hi = max(1, i - w), min(m, i + w)
        for j in range(lo, hi + 1):
            cost = abs(a[i - 1] - b[j - 1])
            cur[j] = cost + min(prev[j], cur[j - 1], prev[j - 1])
        prev = cur
    return prev[m]


def nearest_template(query, templates, window=None):
    return min(templates, key=lambda lab: dtw(query, templates[lab], window))
`,
    tests: R`
import math, ast

@test("Identik -> 0, warping -> 0")
def _():
    assert dtw([1, 2, 3], [1, 2, 3]) == 0
    assert dtw([1, 2, 3], [1, 2, 2, 3]) == 0

@test("Nilai contoh")
def _():
    assert dtw([0, 1, 2], [0, 2]) == 1
    assert dtw([1, 3, 4, 9, 8], [1, 2, 4, 7, 8, 9]) == 4

@test("Pita Sakoe-Chiba membatasi warping")
def _():
    a = [0] * 10 + [5] + [0] * 10
    b = [0] * 3 + [5] + [0] * 17
    assert dtw(a, b) == 0
    assert dtw(a, b, window=2) > 0

@test("Klasifikasi template")
def _():
    sine = [math.sin(t / 3) for t in range(60)]
    square = [1 if (t // 8) % 2 else -1 for t in range(60)]
    q = [math.sin(t / 3.4) for t in range(70)]
    assert nearest_template(q, {"normal": sine, "bearing_aus": square}, window=10) == "normal"

@test("Kosong -> ValueError")
def _():
    try:
        dtw([], [1])
    except ValueError:
        return
    raise AssertionError("harus ValueError")
`
  });

  C.push({
    id: 'py-token-bucket', lang: 'python', track: 'fondasi', tier: 3, minutes: 35,
    title: 'Rate limiter token bucket untuk API gateway',
    kasus: 'API publik data statistik harus membalas HTTP 429 + header Retry-After saat klien (termasuk agen AI) memanggil terlalu sering.',
    brief: [
      '[[TokenBucket(rate, capacity, clock=time.monotonic)]]: token terisi [[rate]] per detik hingga [[capacity]]; bucket mulai penuh.',
      '[[allow(cost=1)]] → bool (konsumsi token bila cukup). [[retry_after(cost=1)]] → detik menunggu (0 bila sudah cukup). Cost > capacity → [[ValueError]].',
      '[[RateLimiter(rate, capacity, max_keys=10000, clock=...)]] menyimpan bucket per kunci (mis. API key / IP) dengan batas LRU [[max_keys]]: kunci terlama dibuang. Metode [[allow(key, cost=1)]].',
      'Clock harus bisa disuntik (dependency injection) agar bisa diuji deterministik.'
    ],
    konsep: ['Refill malas (lazy): hitung token saat dipanggil dari selisih waktu — tanpa thread latar.', 'time.monotonic, bukan time.time (tahan terhadap perubahan jam sistem).', 'OrderedDict.move_to_end + popitem(last=False) untuk LRU O(1).'],
    standar: ['Deterministik dengan clock palsu', 'Memori terbatas (LRU)', 'Retry-After akurat'],
    hints: ['tokens = min(capacity, tokens + (now - last) * rate)'],
    forbid: [], pkgs: [],
    starter: R`import time
from collections import OrderedDict


class TokenBucket:
    def __init__(self, rate, capacity, clock=time.monotonic):
        raise NotImplementedError

    def allow(self, cost=1):
        raise NotImplementedError

    def retry_after(self, cost=1):
        raise NotImplementedError


class RateLimiter:
    def __init__(self, rate, capacity, max_keys=10000, clock=time.monotonic):
        raise NotImplementedError

    def allow(self, key, cost=1):
        raise NotImplementedError
`,
    ref: R`import time
from collections import OrderedDict


class TokenBucket:
    def __init__(self, rate, capacity, clock=time.monotonic):
        self.rate = float(rate)
        self.capacity = float(capacity)
        self.clock = clock
        self.tokens = float(capacity)
        self.last = clock()

    def _refill(self):
        now = self.clock()
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now

    def _check(self, cost):
        if cost > self.capacity:
            raise ValueError("cost melebihi kapasitas")

    def allow(self, cost=1):
        self._check(cost)
        self._refill()
        if self.tokens >= cost:
            self.tokens -= cost
            return True
        return False

    def retry_after(self, cost=1):
        self._check(cost)
        self._refill()
        return max(0.0, (cost - self.tokens) / self.rate)


class RateLimiter:
    def __init__(self, rate, capacity, max_keys=10000, clock=time.monotonic):
        self.rate, self.capacity = rate, capacity
        self.max_keys, self.clock = max_keys, clock
        self.buckets = OrderedDict()

    def allow(self, key, cost=1):
        bucket = self.buckets.get(key)
        if bucket is None:
            bucket = TokenBucket(self.rate, self.capacity, self.clock)
            self.buckets[key] = bucket
            if len(self.buckets) > self.max_keys:
                self.buckets.popitem(last=False)
        else:
            self.buckets.move_to_end(key)
        return bucket.allow(cost)
`,
    tests: R`
class FakeClock:
    def __init__(self):
        self.t = 100.0
    def __call__(self):
        return self.t

@test("Burst sampai kapasitas lalu ditolak")
def _():
    c = FakeClock(); b = TokenBucket(2, 5, c)
    assert [b.allow() for _ in range(6)] == [True] * 5 + [False]

@test("Refill sesuai waktu & retry_after")
def _():
    c = FakeClock(); b = TokenBucket(2, 5, c)
    for _ in range(5):
        b.allow()
    assert close(b.retry_after(), 0.5)
    c.t += 0.5
    assert b.allow() and not b.allow()
    c.t += 100
    assert sum(b.allow() for _ in range(10)) == 5, "tidak boleh melebihi kapasitas"

@test("Cost > capacity -> ValueError")
def _():
    try:
        TokenBucket(1, 3, FakeClock()).allow(4)
    except ValueError:
        return
    raise AssertionError("harus ValueError")

@test("Per-key & LRU")
def _():
    c = FakeClock(); rl = RateLimiter(1, 1, max_keys=2, clock=c)
    assert rl.allow("a") and not rl.allow("a") and rl.allow("b")
    rl.allow("a")
    rl.allow("c")
    assert len(rl.buckets) == 2 and "b" not in rl.buckets, list(rl.buckets)
`
  });

  C.push({
    id: 'py-mcp-server', lang: 'python', track: 'ai', tier: 4, minutes: 60,
    title: 'Server MCP stateless (JSON-RPC 2.0) — spesifikasi 2026-07-28',
    kasus: 'Membuka tool analitik internal ke agen AI (Claude, IDE, dsb.) lewat Model Context Protocol, berjalan di serverless di belakang load balancer.',
    brief: [
      'Tulis [[handle(message: str) -> str | None]] yang menerima satu pesan JSON-RPC dan mengembalikan string JSON respons ([[None]] untuk notification tanpa [[id]]).',
      'Error protokol: JSON rusak → [[-32700]] (id null); bukan objek / [[jsonrpc]] ≠ "2.0" / [[method]] bukan string → [[-32600]]; metode tak dikenal → [[-32601]]; parameter salah atau tool tak dikenal → [[-32602]].',
      '[[server/discover]] tidak butuh versi. Semua request lain WAJIB membawa [[params._meta["io.modelcontextprotocol/protocolVersion"] == "2026-07-28"]]; bila tidak, error [[-32602]] dengan [[data: {"supported": ["2026-07-28"]}]] (kode disederhanakan untuk latihan).',
      'Semua result punya [[resultType: "complete"]]. [[tools/list]] mengembalikan tool [[describe]] dengan [[inputSchema]] JSON Schema. [[tools/call]] → [[content: [{"type": "text", "text": ...}]]] berisi JSON [[{n, mean, min, max}]]. Argumen tool tidak valid adalah error EKSEKUSI tool: kembalikan result dengan [[isError: true]], bukan error JSON-RPC.'
    ],
    konsep: ['MCP 2026-07-28 menjadikan protokol stateless: tiap request membawa versi protokol & kapabilitas klien di _meta, sehingga instance mana pun bisa melayaninya tanpa sesi.', 'Server wajib menyediakan RPC server/discover untuk mengiklankan versi, kapabilitas, dan identitasnya; semua result membawa field resultType.', 'Bedakan error protokol (JSON-RPC error) dari error tool (isError di result) — model bisa membaca dan memperbaiki error tool.'],
    standar: ['Stateless (tanpa variabel global yang berubah)', 'Kode error konsisten', 'Validasi input ketat', 'Tidak pernah melempar exception ke luar handle()'],
    hints: ['Buat helper ok(id, result) dan err(id, code, msg, data=None).', 'bool adalah subclass int — tolak True/False sebagai angka.'],
    forbid: [], pkgs: [],
    starter: R`import json

PROTOCOL = "2026-07-28"
SERVER_INFO = {"name": "tempa-stats", "version": "1.0.0"}
DESCRIBE_TOOL = {
    "name": "describe",
    "description": "Statistik deskriptif untuk daftar angka",
    "inputSchema": {
        "type": "object",
        "properties": {"values": {"type": "array", "items": {"type": "number"}}},
        "required": ["values"],
    },
}


def handle(message):
    raise NotImplementedError
`,
    ref: R`import json

PROTOCOL = "2026-07-28"
SERVER_INFO = {"name": "tempa-stats", "version": "1.0.0"}
DESCRIBE_TOOL = {
    "name": "describe",
    "description": "Statistik deskriptif untuk daftar angka",
    "inputSchema": {
        "type": "object",
        "properties": {"values": {"type": "array", "items": {"type": "number"}}},
        "required": ["values"],
    },
}


def _ok(rid, result):
    body = {"resultType": "complete", **result}
    return json.dumps({"jsonrpc": "2.0", "id": rid, "result": body})


def _err(rid, code, message, data=None):
    error = {"code": code, "message": message}
    if data is not None:
        error["data"] = data
    return json.dumps({"jsonrpc": "2.0", "id": rid, "error": error})


def _is_number(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool)


def _describe(arguments):
    values = arguments.get("values") if isinstance(arguments, dict) else None
    valid = isinstance(values, list) and values and all(map(_is_number, values))
    if not valid:
        text = "values harus list angka yang tidak kosong"
        return {"content": [{"type": "text", "text": text}], "isError": True}
    stats = {
        "n": len(values),
        "mean": sum(values) / len(values),
        "min": min(values),
        "max": max(values),
    }
    return {"content": [{"type": "text", "text": json.dumps(stats)}], "isError": False}


def handle(message):
    try:
        req = json.loads(message)
    except (json.JSONDecodeError, TypeError):
        return _err(None, -32700, "Parse error")
    valid = isinstance(req, dict) and req.get("jsonrpc") == "2.0"
    if not valid or not isinstance(req.get("method"), str):
        rid = req.get("id") if isinstance(req, dict) else None
        return _err(rid, -32600, "Invalid Request")
    if "id" not in req:
        return None
    rid, method = req["id"], req["method"]
    params = req.get("params") or {}
    if not isinstance(params, dict):
        return _err(rid, -32602, "params harus objek")
    if method == "server/discover":
        return _ok(rid, {
            "supportedVersions": [PROTOCOL],
            "capabilities": {"tools": {}},
            "serverInfo": SERVER_INFO,
        })
    meta = params.get("_meta") if isinstance(params.get("_meta"), dict) else {}
    if meta.get("io.modelcontextprotocol/protocolVersion") != PROTOCOL:
        data = {"supported": [PROTOCOL]}
        return _err(rid, -32602, "Unsupported protocol version", data)
    if method == "tools/list":
        return _ok(rid, {"tools": [DESCRIBE_TOOL]})
    if method == "tools/call":
        if params.get("name") != "describe":
            return _err(rid, -32602, "Unknown tool")
        return _ok(rid, _describe(params.get("arguments", {})))
    return _err(rid, -32601, "Method not found")
`,
    tests: R`
import json

META = {"_meta": {"io.modelcontextprotocol/protocolVersion": "2026-07-28"}}

def call(obj):
    raw = handle(json.dumps(obj) if not isinstance(obj, str) else obj)
    return None if raw is None else json.loads(raw)

@test("server/discover tanpa _meta")
def _():
    r = call({"jsonrpc": "2.0", "id": 1, "method": "server/discover"})
    res = r["result"]
    assert r["id"] == 1 and res["resultType"] == "complete" and "2026-07-28" in res["supportedVersions"]
    assert res["serverInfo"]["name"] == "tempa-stats" and "tools" in res["capabilities"]

@test("Versi protokol wajib di _meta")
def _():
    r = call({"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}})
    assert r["error"]["code"] == -32602 and r["error"]["data"]["supported"] == ["2026-07-28"]

@test("tools/list")
def _():
    r = call({"jsonrpc": "2.0", "id": "a", "method": "tools/list", "params": META})
    tools = r["result"]["tools"]
    assert r["id"] == "a" and tools[0]["name"] == "describe" and tools[0]["inputSchema"]["required"] == ["values"]

@test("tools/call sukses")
def _():
    r = call({"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {**META, "name": "describe", "arguments": {"values": [2, 4, 9]}}})
    res = r["result"]
    assert res["isError"] is False and res["resultType"] == "complete"
    assert json.loads(res["content"][0]["text"]) == {"n": 3, "mean": 5.0, "min": 2, "max": 9}

@test("Argumen salah = isError (bukan error protokol)")
def _():
    for bad in ([], ["x"], [True], None):
        r = call({"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {**META, "name": "describe", "arguments": {"values": bad}}})
        assert "result" in r and r["result"]["isError"] is True, (bad, r)

@test("Tool & metode tak dikenal")
def _():
    assert call({"jsonrpc": "2.0", "id": 5, "method": "tools/call", "params": {**META, "name": "rm_rf"}})["error"]["code"] == -32602
    assert call({"jsonrpc": "2.0", "id": 6, "method": "sampling/xyz", "params": META})["error"]["code"] == -32601

@test("Parse error, invalid request, notification")
def _():
    r = call("{bukan json")
    assert r["error"]["code"] == -32700 and r["id"] is None
    assert call([1, 2])["error"]["code"] == -32600
    assert call({"jsonrpc": "1.0", "id": 7, "method": "tools/list"})["error"]["code"] == -32600
    assert call({"jsonrpc": "2.0", "method": "notifications/progress", "params": {}}) is None
`
  });

  C.push({
    id: 'py-bm25-rag', lang: 'python', track: 'ai', tier: 4, minutes: 50,
    title: 'Retriever BM25 + chunking untuk RAG',
    kasus: 'Chatbot internal menjawab pertanyaan dari dokumen pedoman/SOP. Retrieval leksikal BM25 masih menjadi baseline kuat dan komponen hybrid search bersama embedding.',
    brief: [
      '[[tokenize(text)]]: huruf kecil, ambil token [[\\w+]] (Unicode), buang stopword di [[STOPWORDS]].',
      '[[chunk(text, size, overlap)]]: potong berbasis kata menjadi jendela [[size]] kata dengan tumpang tindih [[overlap]] kata; overlap ≥ size → [[ValueError]]. Jendela terakhir tidak boleh duplikat.',
      '[[BM25(docs, k1=1.5, b=0.75)]] dengan [[score(query, i)]] dan [[search(query, top_k=3)]] → list [[(indeks, skor)]] terurut skor menurun (seri → indeks kecil dulu), hanya skor > 0.',
      'IDF: ln(1 + (N − df + 0.5) / (df + 0.5)). Skor = Σ IDF · tf·(k1+1) / (tf + k1·(1 − b + b·|d|/avgdl)).'
    ],
    konsep: ['Varian IDF ini (Lucene/Elasticsearch) selalu positif.', 'Hybrid search modern: gabungkan peringkat BM25 dan vektor dengan Reciprocal Rank Fusion.', 'Chunk dengan overlap menjaga konteks yang terpotong di batas chunk.'],
    standar: ['Skor sesuai rumus', 'Chunk tanpa duplikasi', 'Tokenisasi Unicode'],
    hints: ['Precompute df dan panjang dokumen di __init__.', 'chunk: step = size − overlap; berhenti saat jendela sudah mencapai akhir.'],
    forbid: ['rank_bm25', 'sklearn', 'numpy'], pkgs: [],
    starter: R`import math
import re
from collections import Counter

STOPWORDS = {
    "dan", "yang", "di", "ke", "dari", "untuk",
    "pada", "adalah", "ini", "itu", "dengan",
}


def tokenize(text):
    raise NotImplementedError


def chunk(text, size, overlap):
    raise NotImplementedError


class BM25:
    def __init__(self, docs, k1=1.5, b=0.75):
        raise NotImplementedError

    def score(self, query, i):
        raise NotImplementedError

    def search(self, query, top_k=3):
        raise NotImplementedError
`,
    ref: R`import math
import re
from collections import Counter

STOPWORDS = {
    "dan", "yang", "di", "ke", "dari", "untuk",
    "pada", "adalah", "ini", "itu", "dengan",
}


def tokenize(text):
    return [t for t in re.findall(r"\w+", text.lower()) if t not in STOPWORDS]


def chunk(text, size, overlap):
    if overlap >= size or size <= 0 or overlap < 0:
        raise ValueError("overlap harus < size")
    words = text.split()
    if not words:
        return []
    step, out, start = size - overlap, [], 0
    while True:
        out.append(" ".join(words[start:start + size]))
        if start + size >= len(words):
            break
        start += step
    return out


class BM25:
    def __init__(self, docs, k1=1.5, b=0.75):
        self.k1, self.b = k1, b
        self.tf = [Counter(tokenize(d)) for d in docs]
        self.len = [sum(c.values()) for c in self.tf]
        self.n = len(docs)
        self.avgdl = sum(self.len) / self.n if self.n else 0.0
        self.df = Counter(term for c in self.tf for term in c)

    def idf(self, term):
        df = self.df.get(term, 0)
        return math.log(1 + (self.n - df + 0.5) / (df + 0.5))

    def score(self, query, i):
        total = 0.0
        tf, dl = self.tf[i], self.len[i]
        for term in tokenize(query):
            f = tf.get(term, 0)
            if f:
                norm = f + self.k1 * (1 - self.b + self.b * dl / self.avgdl)
                total += self.idf(term) * f * (self.k1 + 1) / norm
        return total

    def search(self, query, top_k=3):
        scored = [(i, self.score(query, i)) for i in range(self.n)]
        scored = [s for s in scored if s[1] > 0]
        scored.sort(key=lambda s: (-s[1], s[0]))
        return scored[:top_k]
`,
    tests: R`
import math

DOCS = [
    "Petugas wajib mengunggah foto kuesioner sebelum pukul 17.00",
    "Batas pengunggahan data sensus adalah akhir bulan",
    "Foto bangunan usaha diambil dari depan dengan jelas",
    "Kuesioner yang ditolak pengawas harus diperbaiki petugas dalam dua hari",
]

@test("Tokenisasi Unicode & stopword")
def _():
    assert tokenize("Data Sensus dan Survei: Pengolahan di Kantor") == ["data", "sensus", "survei", "pengolahan", "kantor"]
    assert tokenize("Café naïve") == ["café", "naïve"]

@test("Chunk dengan overlap")
def _():
    t = " ".join(f"w{i}" for i in range(10))
    assert chunk(t, 4, 1) == ["w0 w1 w2 w3", "w3 w4 w5 w6", "w6 w7 w8 w9"]
    assert chunk(t, 5, 2) == ["w0 w1 w2 w3 w4", "w3 w4 w5 w6 w7", "w6 w7 w8 w9"]
    try:
        chunk(t, 3, 3)
    except ValueError:
        pass
    else:
        raise AssertionError("overlap >= size harus ValueError")

@test("Skor sesuai rumus BM25")
def _():
    bm = BM25(DOCS)
    toks = [tokenize(d) for d in DOCS]
    avg = sum(map(len, toks)) / 4
    df = sum("foto" in t for t in toks)
    idf = math.log(1 + (4 - df + 0.5) / (df + 0.5))
    tf, dl = toks[2].count("foto"), len(toks[2])
    exp = idf * tf * 2.5 / (tf + 1.5 * (1 - 0.75 + 0.75 * dl / avg))
    assert close(bm.score("foto", 2), exp, 1e-12)

@test("Peringkat pencarian")
def _():
    bm = BM25(DOCS)
    res = bm.search("kuesioner ditolak petugas", 2)
    assert [i for i, _ in res] == [3, 0], res
    assert bm.search("xyz tidak ada") == []
`
  });

  root.TEMPA_PY = C;
})(typeof self !== 'undefined' ? self : globalThis);
