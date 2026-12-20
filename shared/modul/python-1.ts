/** Modul Belajar Python — Level 1 (Pemula): fondasi bahasa dan kebiasaan PEP 8. */
import { modul } from './tipe.ts';
import { TAMBAH_FONDASI } from './latihan-1.ts';

const R = String.raw;
const LINT = R`
@test("Kode bersih dari catatan PEP 8 (lint)")
def _():
    catatan = lint()
    assert not catatan, "; ".join(f"baris {c['line']} {c['code']}: {c['msg']}" for c in catatan[:3])
`;

export const PY_PEMULA = modul({ id: 'py-fondasi', bahasa: 'python', level: 1, track: 'fondasi', judul: 'Fondasi Python & PEP 8', ringkas: 'Variable, data type, koleksi, function, dan penanganan error, ditulis rapi sesuai PEP 8 sejak hari pertama.' }, [
  {
    id: 'mp-101-variabel', minutes: 12,
    title: 'Variable, data type & f-string',
    kasus: 'Petugas lapangan mengirim data responden. Kamu menyiapkan function kecil yang merangkum identitas responden dan mengelompokkan umur.',
    brief: ['Tulis `ringkas_responden(nama, umur, kota)` yang mengembalikan teks persis: `"Budi (34 th) - Sibolga"`.', 'Tulis `kategori_umur(umur)`: `"anak"` bila < 15, `"produktif"` bila 15–64, `"lansia"` bila ≥ 65.'],
    hints: ['f-string: [[f"{nama} ({umur} th) - {kota}"]]', 'Gunakan [[if / elif / else]] dari batas terkecil.'],
    materi: [
      { t: 'p', teks: 'Python ber-type **dinamis**: type melekat pada nilai, bukan pada nama variable. Type dasar yang paling sering dipakai di data science: `int`, `float`, `str`, `bool`, dan `None`.' },
      { t: 'kode', judul: 'Type dasar & f-string', kode: R`nama = "Rini"
umur = 28
tinggi_cm = 156.5
aktif = True
catatan = None

print(type(umur), type(tinggi_cm))
print(f"{nama} berumur {umur} tahun, tinggi {tinggi_cm:.1f} cm")
print(f"{0.4567:.1%}")`, catatan: 'Format spec setelah titik dua: `.1f` = 1 desimal, `.1%` = persen, `,` = pemisah ribuan.' },
      { t: 'pep8', aturan: ['nama_fungsi', 'konstanta', 'nama_dihindari'], teks: 'Nama variable & function memakai **snake_case** huruf kecil. Constant tingkat modul memakai HURUF_BESAR. Hindari nama satu huruf kecuali di rumus matematika (`x`, `y`, `X`).', buruk: R`NamaResponden = "Budi"
def HitungUmur(TahunLahir): ...`, baik: R`nama_responden = "Budi"
BATAS_LANSIA = 65


def hitung_umur(tahun_lahir): ...` },
      { t: 'tabel', kolom: ['Operasi', 'Contoh', 'Hasil'], baris: [['Pembagian', '`7 / 2`', '`3.5`'], ['Pembagian bulat', '`7 // 2`', '`3`'], ['Remainder', '`7 % 2`', '`1`'], ['Pangkat', '`2 ** 10`', '`1024`']] },
      { t: 'info', teks: 'Di setiap latihan, test otomatis juga menjalankan **linter** (subset Ruff/pycodestyle): panjang baris ≤ 88, 2 baris kosong antar-fungsi, penamaan, import tak terpakai, dan lain-lain.' },
    ],
    starter: R`def ringkas_responden(nama, umur, kota):
    pass


def kategori_umur(umur):
    pass
`,
    ref: R`BATAS_PRODUKTIF = 15
BATAS_LANSIA = 65


def ringkas_responden(nama: str, umur: int, kota: str) -> str:
    return f"{nama} ({umur} th) - {kota}"


def kategori_umur(umur: int) -> str:
    if umur < BATAS_PRODUKTIF:
        return "anak"
    if umur < BATAS_LANSIA:
        return "produktif"
    return "lansia"
`,
    tests: R`
@test("Format ringkasan persis")
def _():
    assert ringkas_responden("Budi", 34, "Sibolga") == "Budi (34 th) - Sibolga"

@test("Kategori di setiap batas")
def _():
    got = [kategori_umur(u) for u in (0, 14, 15, 64, 65, 90)]
    assert got == ["anak", "anak", "produktif", "produktif", "lansia", "lansia"], got
` + LINT,
  },
  {
    id: 'mp-102-koleksi', minutes: 15,
    title: 'List, dict & comprehension',
    kasus: 'Kamu menerima daftar komoditas hasil wawancara (teks bebas, huruf besar-kecil campur). Hitung frekuensinya dan saring nilai produksi yang valid.',
    brief: ['`hitung_frekuensi(daftar)` → dict jumlah kemunculan tiap item setelah dirapikan (`strip()` dan huruf kecil).', '`produksi_valid(nilai)` → list angka yang **> 0**, memakai list comprehension.', '`indeks_tertinggi(d)` → kunci dengan nilai terbesar dari sebuah dict (pakai `max` dengan `key`).'],
    hints: ['[[x.strip().lower()]] lalu [[hasil[k] = hasil.get(k, 0) + 1]]', '[[[v for v in nilai if v > 0]]]', '[[max(d, key=d.get)]]'],
    materi: [
      { t: 'p', teks: 'Empat koleksi bawaan: **list** (berurutan, bisa diubah), **tuple** (berurutan, tetap), **dict** (pasangan kunci→nilai), **set** (unik, tanpa urutan).' },
      { t: 'kode', judul: 'Comprehension menggantikan loop + append', kode: R`nilai = [12, -1, 0, 30, 7]
positif = [v for v in nilai if v > 0]
kuadrat = {v: v ** 2 for v in positif}
unik = {k.lower() for k in ["Kopi", "kopi", "Sawit"]}`, catatan: 'Comprehension lebih ringkas dan biasanya lebih cepat daripada loop dengan `append`.' },
      { t: 'kode', judul: 'Menghitung frekuensi', kode: R`from collections import Counter

Counter(["kopi", "sawit", "kopi"]).most_common(1)`, catatan: '`Counter` dari modul standar `collections` adalah cara idiomatis. Di latihan ini tulis versi manual agar paham `dict.get`.' },
      { t: 'pep8', aturan: ['spasi_kurung', 'panjang'], teks: 'Satu spasi setelah koma, tanpa spasi di dalam kurung. Comprehension yang terlalu panjang (> 88 kolom) sebaiknya dipecah atau diubah jadi loop biasa demi keterbacaan.', buruk: 'hasil=[ x*2 for x in data if x>0 ]', baik: 'hasil = [x * 2 for x in data if x > 0]' },
    ],
    starter: R`def hitung_frekuensi(daftar):
    pass


def produksi_valid(nilai):
    pass


def indeks_tertinggi(d):
    pass
`,
    ref: R`def hitung_frekuensi(daftar: list[str]) -> dict[str, int]:
    hasil: dict[str, int] = {}
    for item in daftar:
        kunci = item.strip().lower()
        hasil[kunci] = hasil.get(kunci, 0) + 1
    return hasil


def produksi_valid(nilai: list[float]) -> list[float]:
    return [v for v in nilai if v > 0]


def indeks_tertinggi(d: dict[str, float]) -> str:
    return max(d, key=d.get)
`,
    tests: R`
@test("Frekuensi setelah dirapikan")
def _():
    got = hitung_frekuensi([" Kopi", "kopi ", "SAWIT", "Karet", "sawit", "kopi"])
    assert got == {"kopi": 3, "sawit": 2, "karet": 1}, got

@test("Produksi valid hanya > 0, urutan tetap")
def _():
    assert produksi_valid([5, -2, 0, 3.5, 10]) == [5, 3.5, 10]

@test("produksi_valid memakai comprehension")
def _():
    import ast
    fn = [n for n in ast.walk(ast.parse(SRC)) if isinstance(n, ast.FunctionDef) and n.name == "produksi_valid"][0]
    assert any(isinstance(n, ast.ListComp) for n in ast.walk(fn)), "pakai list comprehension"

@test("Kunci dengan nilai tertinggi")
def _():
    assert indeks_tertinggi({"a": 3, "b": 9, "c": 1}) == "b"
` + LINT,
  },
  {
    id: 'mp-103-fungsi', minutes: 18,
    title: 'Function yang rapi: docstring, type hints, default aman',
    kasus: 'Tim membuat function utilitas yang akan dipakai banyak notebook. Function harus terdokumentasi, ber-type jelas, dan aman dipanggil berulang.',
    brief: ['`rata_rata(nilai)` mengembalikan rata-rata, dan melempar `ValueError` bila list kosong. Wajib ada **docstring**.', '`tambah_catatan(teks, catatan=None)` menambahkan teks ke list catatan lalu mengembalikannya. Pemanggilan tanpa argument kedua harus selalu memulai list **baru** (jebakan default mutable).'],
    hints: ['[[if not nilai: raise ValueError("nilai kosong")]]', 'Default [[None]], lalu [[if catatan is None: catatan = []]]'],
    materi: [
      { t: 'p', teks: 'Function yang baik melakukan **satu hal**, punya nama kata kerja, dokumentasi (docstring), dan type hints. Type hints tidak dipaksakan saat runtime, tetapi membantu editor, linter (mypy), dan pembaca.' },
      { t: 'kode', judul: 'Docstring gaya NumPy', kode: R`def normalisasi(nilai: list[float], minimum: float, maksimum: float) -> list[float]:
    """Skala nilai ke rentang 0-1.

    Parameters
    ----------
    nilai : list[float]
        Data mentah.
    minimum, maksimum : float
        Batas skala.

    Returns
    -------
    list[float]
    """
    rentang = maksimum - minimum
    return [(v - minimum) / rentang for v in nilai]`, catatan: 'Format docstring NumPy/Google lazim di library data science dan bisa dibaca Sphinx.' },
      { t: 'pep8', aturan: ['default_mutable'], teks: '**Jangan pakai list/dict sebagai nilai default** (aturan B006). Default dievaluasi sekali saat function didefinisikan, sehingga list yang sama dipakai bersama di setiap pemanggilan.', buruk: R`def tambah(x, data=[]):
    data.append(x)
    return data`, baik: R`def tambah(x, data=None):
    if data is None:
        data = []
    data.append(x)
    return data` },
      { t: 'poin', item: ['Bandingkan dengan `None` memakai `is` / `is not` (E711).', 'Lempar exception yang spesifik (`ValueError`, `TypeError`), jangan `return -1` sebagai kode error.', 'Function tingkat atas dipisah **2 baris kosong** (E302).'] },
    ],
    starter: R`def rata_rata(nilai):
    return sum(nilai) / len(nilai)


def tambah_catatan(teks, catatan=[]):
    catatan.append(teks)
    return catatan
`,
    ref: R`def rata_rata(nilai: list[float]) -> float:
    """Hitung rata-rata aritmetika; ValueError bila nilai kosong."""
    if not nilai:
        raise ValueError("nilai kosong")
    return sum(nilai) / len(nilai)


def tambah_catatan(teks: str, catatan: list[str] | None = None) -> list[str]:
    """Tambahkan teks ke daftar catatan (daftar baru bila tidak diberikan)."""
    if catatan is None:
        catatan = []
    catatan.append(teks)
    return catatan
`,
    tests: R`
@test("Rata-rata benar")
def _():
    assert close(rata_rata([2, 4, 9]), 5.0)

@test("List kosong -> ValueError")
def _():
    try:
        rata_rata([])
    except ValueError:
        return
    raise AssertionError("harus ValueError")

@test("Default tidak dibagi antar-pemanggilan")
def _():
    tambah_catatan("a")
    assert tambah_catatan("b") == ["b"]

@test("Ada docstring di kedua fungsi")
def _():
    assert rata_rata.__doc__ and tambah_catatan.__doc__
` + LINT,
  },
  {
    id: 'mp-104-error', minutes: 15,
    title: 'Control flow & penanganan error',
    kasus: 'File hasil pencacahan berisi angka yang ditulis tangan: "1.250", "3,5", "-", atau kosong. Kamu mengubahnya jadi angka tanpa membuat program berhenti.',
    brief: ['`ke_angka(teks)` → float, atau `None` bila tidak bisa diubah. Tangani koma desimal ("3,5" → 3.5) dan spasi. Tangkap **`ValueError` saja**, jangan bare `except`.', '`bersihkan(daftar)` → list angka valid saja (abaikan yang `None`).'],
    hints: ['[[teks.strip().replace(",", ".")]]', '[[try: return float(x) except ValueError: return None]]', 'Hati-hati: [[0.0]] juga angka valid, saring dengan [[is not None]].'],
    materi: [
      { t: 'p', teks: 'Prinsip Python: **EAFP** (*easier to ask forgiveness than permission*), yaitu coba dulu dengan `try`, lalu tangani exception yang memang diperkirakan.' },
      { t: 'kode', judul: 'try / except / else / finally', kode: R`def bagi(a, b):
    try:
        hasil = a / b
    except ZeroDivisionError:
        return None
    else:
        return round(hasil, 2)`, catatan: '`else` hanya berjalan bila tidak ada exception; `finally` selalu berjalan (cocok untuk menutup file/koneksi).' },
      { t: 'pep8', aturan: ['bare_except'], teks: 'Jangan memakai bare `except:` (E722) karena akan ikut menangkap `KeyboardInterrupt` dan menyembunyikan bug. Sebut jenis exception-nya.', buruk: R`try:
    x = float(s)
except:
    x = None`, baik: R`try:
    x = float(s)
except ValueError:
    x = None` },
      { t: 'info', teks: 'Di pandas, versi vektor dari function ini adalah `pd.to_numeric(seri, errors="coerce")`, yang mengubah nilai gagal menjadi `NaN`. Kamu akan memakainya di level Dasar.' },
    ],
    starter: R`def ke_angka(teks):
    try:
        return float(teks)
    except:
        return None


def bersihkan(daftar):
    return [ke_angka(t) for t in daftar if ke_angka(t)]
`,
    ref: R`def ke_angka(teks: str) -> float | None:
    """Ubah teks ke float; None bila tidak bisa."""
    try:
        return float(teks.strip().replace(",", "."))
    except ValueError:
        return None


def bersihkan(daftar: list[str]) -> list[float]:
    """Ambil hanya nilai yang berhasil diubah ke angka."""
    hasil = [ke_angka(t) for t in daftar]
    return [v for v in hasil if v is not None]
`,
    tests: R`
@test("Konversi beragam format")
def _():
    got = [ke_angka(t) for t in ["12", " 3,5 ", "-", "", "-2.25", "abc"]]
    assert got == [12.0, 3.5, None, None, -2.25, None], got

@test("Nol tetap dipertahankan")
def _():
    assert bersihkan(["0", "x", "4,5"]) == [0.0, 4.5]

@test("Tidak memakai bare except")
def _():
    assert not any(c["code"] == "E722" for c in lint())
` + LINT,
  },
  ...TAMBAH_FONDASI,
]);
