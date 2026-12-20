/** Modul Belajar Python — Level 1 (Pemula), modul 3: kondisi. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { awas, gaya, h, kode, langkah, p, ringkasan, tabel, tujuan } from './penjelasan/bantu.ts';
import { taskPy } from './py-bantu.ts';
import { modulTask, type Task } from './tipe.ts';

const R = String.raw;

const M1: BlokMateri[] = [
  ...tujuan('Membandingkan nilai dan mendapatkan `bool`.', 'Membuat function yang mengembalikan True/False.'),
  h('Operator perbandingan'),
  tabel(['Operator', 'Arti', 'Contoh', 'Hasil'], ['`==`', 'sama dengan', '`5 == 5`', '`True`'], ['`!=`', 'tidak sama', '`5 != 3`', '`True`'], ['`<`', 'kurang dari', '`2 < 1`', '`False`'], ['`>`', 'lebih dari', '`2 > 1`', '`True`'], ['`<=`', 'kurang atau sama', '`3 <= 3`', '`True`'], ['`>=`', 'lebih atau sama', '`4 >= 5`', '`False`']),
  kode('Perbandingan', R`nilai = 78
lulus = nilai >= 75
print(lulus)
print(nilai == 100)
print("Ani" == "ani")`),
  awas('`=` mengisi variable; `==` membandingkan. Teks dibandingkan persis, termasuk huruf besar-kecil.'),
  p('Python juga bisa merangkai perbandingan: `15 <= umur < 65` berarti umur minimal 15 dan kurang dari 65.'),
  h('Function pertanyaan'),
  kode('Kembalikan hasil perbandingan', R`def stok_habis(stok):
    return stok == 0`),
  ...ringkasan('Perbandingan menghasilkan `True` atau `False`.', 'Rantai: `a <= x < b`.', 'Function pertanyaan cukup `return` perbandingan.'),
];

const T1: Task[] = [
  taskPy({
    id: 'py-l1k-1-1', title: 'Boleh punya KTP?', minutes: 5,
    brief: ['Lengkapi `boleh_ktp(umur)`: True bila umur ≥ 17.'],
    hints: ['`return umur >= 17`'],
    starter: R`def boleh_ktp(umur):
    return None`,
    ref: R`def boleh_ktp(umur):
    return umur >= 17`,
    tests: R`
@test("17 dan 30")
def _():
    assert boleh_ktp(17) is True and boleh_ktp(30) is True


@test("16")
def _():
    assert boleh_ktp(16) is False
`,
    panduan: ['Satu perbandingan.'],
  }),
  taskPy({
    id: 'py-l1k-1-2', title: 'Stok menipis',
    brief: ['`perlu_pesan(stok, batas)`: True bila stok kurang dari batas.'],
    hints: ['`<`'],
    starter: R`def perlu_pesan(stok, batas):
    return None`,
    ref: R`def perlu_pesan(stok, batas):
    return stok < batas`,
    tests: R`
@test("Kurang")
def _():
    assert perlu_pesan(3, 10) is True


@test("Sama")
def _():
    assert perlu_pesan(10, 10) is False
`,
    panduan: ['Sama dengan batas belum perlu.'],
  }),
  taskPy({
    id: 'py-l1k-1-3', title: 'Kode cocok',
    brief: ['`kode_sibolga(kode)`: True bila kode persis `"1273"`.'],
    hints: ['`==` untuk teks.'],
    starter: R`def kode_sibolga(kode):
    return None`,
    ref: R`def kode_sibolga(kode):
    return kode == "1273"`,
    tests: R`
@test("Benar")
def _():
    assert kode_sibolga("1273") is True


@test("Lain")
def _():
    assert kode_sibolga(" 1273") is False
`,
    panduan: ['Teks dibandingkan persis.'],
  }),
  taskPy({
    id: 'py-l1k-1-4', title: 'Genap',
    brief: ['`genap(n)`: True bila habis dibagi 2.'],
    hints: ['`n % 2 == 0`'],
    starter: R`def genap(n):
    return None`,
    ref: R`def genap(n):
    return n % 2 == 0`,
    tests: R`
@test("Genap")
def _():
    assert genap(4) and genap(0) and genap(-6)


@test("Ganjil")
def _():
    assert genap(7) is False
`,
    panduan: ['Sisa bagi 0.'],
  }),
  taskPy({
    id: 'py-l1k-1-5', title: 'Usia kerja',
    brief: ['`usia_kerja(umur)`: True bila 15 ≤ umur < 65 (pakai perbandingan berantai).'],
    hints: ['`15 <= umur < 65`'],
    starter: R`def usia_kerja(umur):
    return None`,
    ref: R`def usia_kerja(umur):
    return 15 <= umur < 65`,
    wajib: [[R`<=\s*umur\s*<`, 'Memakai perbandingan berantai']],
    tests: R`
@test("Batas")
def _():
    assert usia_kerja(15) and usia_kerja(64)
    assert not usia_kerja(14) and not usia_kerja(65)
`,
    panduan: ['Satu expression.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Menggabungkan kondisi dengan `and`, `or`, `not`.', 'Memeriksa keanggotaan dengan `in`.'),
  tabel(['Operator', 'Benar bila'], ['`a and b`', 'keduanya benar'], ['`a or b`', 'salah satu benar'], ['`not a`', 'a salah']),
  kode('Logika', R`def boleh_daftar(umur, punya_ktp):
    return umur >= 17 and punya_ktp


def libur(hari):
    return hari == "Sabtu" or hari == "Minggu"


print(boleh_daftar(20, True))
print(not libur("Senin"))`),
  h('in'),
  kode('in', R`print("a" in "data")
print(3 in (1, 2, 3))
print("Minggu" not in ("Senin", "Selasa"))`),
  p('`in` memeriksa apakah sesuatu ada di dalam teks atau kumpulan. `x in ("Sabtu", "Minggu")` lebih ringkas daripada dua perbandingan dengan `or`.'),
  gaya(['pembanding_bool'], 'Jangan membandingkan bool dengan `== True`.', R`if aktif == True:`, R`if aktif:`),
  ...ringkasan('`and`, `or`, `not`.', '`in` / `not in` untuk keanggotaan.', 'Variable bool dipakai langsung.'),
];

const T2: Task[] = [
  taskPy({
    id: 'py-l1k-2-1', title: 'Syarat mendaftar', minutes: 5,
    brief: ['`boleh_daftar(umur, punya_ktp)`: umur ≥ 17 **dan** punya KTP.'],
    hints: ['`and`'],
    starter: R`def boleh_daftar(umur, punya_ktp):
    return None`,
    ref: R`def boleh_daftar(umur, punya_ktp):
    return umur >= 17 and punya_ktp`,
    tests: R`
@test("Kasus")
def _():
    assert boleh_daftar(25, True) is True
    assert boleh_daftar(25, False) is False
    assert boleh_daftar(15, True) is False
`,
    panduan: ['Bool dipakai langsung.'],
  }),
  taskPy({
    id: 'py-l1k-2-2', title: 'Akhir pekan dengan in',
    brief: ['`libur(hari)`: True untuk Sabtu atau Minggu, memakai `in`.'],
    hints: ['`hari in ("Sabtu", "Minggu")`'],
    starter: R`def libur(hari):
    return None`,
    ref: R`def libur(hari):
    return hari in ("Sabtu", "Minggu")`,
    wajib: [[R`\bin\b`, 'Memakai `in`']],
    tests: R`
@test("Kasus")
def _():
    assert libur("Minggu") and not libur("Rabu")
`,
    panduan: ['Kumpulan hari dalam tanda kurung.'],
  }),
  taskPy({
    id: 'py-l1k-2-3', title: 'Hari kerja',
    brief: ['`hari_kerja(hari)` membalik hasil `libur(hari)` dengan `not`.'],
    hints: ['`return not libur(hari)`'],
    starter: R`def libur(hari):
    return hari in ("Sabtu", "Minggu")


def hari_kerja(hari):
    return None`,
    ref: R`def libur(hari):
    return hari in ("Sabtu", "Minggu")


def hari_kerja(hari):
    return not libur(hari)`,
    tests: R`
@test("Kasus")
def _():
    assert hari_kerja("Senin") is True and hari_kerja("Sabtu") is False
`,
    panduan: ['`not` di depan pemanggilan.'],
  }),
  taskPy({
    id: 'py-l1k-2-4', title: 'Diskon',
    brief: ['`dapat_diskon(member, belanja)`: member **atau** belanja ≥ 500000.'],
    hints: ['`or`'],
    starter: R`def dapat_diskon(member, belanja):
    return None`,
    ref: R`def dapat_diskon(member, belanja):
    return member or belanja >= 500_000`,
    tests: R`
@test("Kasus")
def _():
    assert dapat_diskon(True, 1) and dapat_diskon(False, 500000)
    assert not dapat_diskon(False, 499999)
`,
    panduan: ['Tanpa `== True`.'],
  }),
  taskPy({
    id: 'py-l1k-2-5', title: 'Tahun kabisat',
    brief: ['`kabisat(tahun)`: habis dibagi 4 dan tidak habis dibagi 100, atau habis dibagi 400.'],
    hints: ['Tanda kurung memperjelas.'],
    starter: R`def kabisat(tahun):
    return None`,
    ref: R`def kabisat(tahun):
    return (tahun % 4 == 0 and tahun % 100 != 0) or tahun % 400 == 0`,
    tests: R`
@test("Kasus")
def _():
    assert kabisat(2024) and kabisat(2000)
    assert not kabisat(2026) and not kabisat(1900)
`,
    panduan: ['Tiga perbandingan.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Menjalankan kode sesuai kondisi dengan `if`, `elif`, `else`.', 'Memahami bahwa urutan kondisi menentukan hasil.'),
  kode('if/elif/else', R`def predikat(nilai):
    if nilai >= 85:
        return "A"
    elif nilai >= 70:
        return "B"
    elif nilai >= 55:
        return "C"
    else:
        return "D"`),
  langkah('Kondisi diikuti titik dua; isi blok menjorok 4 spasi.', 'Kondisi diperiksa dari atas; blok pertama yang benar dijalankan, sisanya dilewati.', '`elif` = "else if". `else` menangkap sisanya dan boleh tidak ada.'),
  p('Python menganggap beberapa nilai sebagai "salah" bila dipakai sebagai kondisi: `0`, `""` (teks kosong), `None`, dan kumpulan kosong. Ini disebut **truthiness**. `if nama:` berarti "bila nama tidak kosong".'),
  awas('Lupa titik dua atau indentasi tidak konsisten menyebabkan `SyntaxError` atau `IndentationError`.'),
  ...ringkasan('`if` / `elif` / `else` dengan titik dua dan indentasi.', 'Cabang pertama yang benar yang dijalankan.', 'Truthiness: 0, "", None, kosong dianggap salah.'),
];

const T3: Task[] = [
  taskPy({
    id: 'py-l1k-3-1', title: 'Lulus atau remedial', minutes: 5,
    brief: ['`status(nilai)`: `"Lulus"` bila ≥ 75, selain itu `"Remedial"`.'],
    hints: ['if/else'],
    starter: R`def status(nilai):
    return ""`,
    ref: R`def status(nilai):
    if nilai >= 75:
        return "Lulus"
    else:
        return "Remedial"`,
    tests: R`
@test("Kasus")
def _():
    assert status(75) == "Lulus" and status(74) == "Remedial"
`,
    panduan: ['Dua cabang.'],
  }),
  taskPy({
    id: 'py-l1k-3-2', title: 'Predikat',
    brief: ['`predikat(nilai)`: ≥85 A, ≥70 B, ≥55 C, lainnya D.'],
    hints: ['Dari tertinggi.'],
    starter: R`def predikat(nilai):
    return ""`,
    ref: R`def predikat(nilai):
    if nilai >= 85:
        return "A"
    elif nilai >= 70:
        return "B"
    elif nilai >= 55:
        return "C"
    else:
        return "D"`,
    wajib: [[R`\belif\b`, 'Memakai `elif`']],
    tests: R`
@test("Batas")
def _():
    assert [predikat(x) for x in (85, 84, 70, 69, 55, 54)] == ["A", "B", "B", "C", "C", "D"]
`,
    panduan: ['Uji nilai batas.'],
  }),
  taskPy({
    id: 'py-l1k-3-3', title: 'Kategori BMI',
    brief: ['`kategori_bmi(bmi)`: <18.5 Kurus, <25 Normal, <30 Gemuk, lainnya Obesitas.'],
    hints: ['Dari terkecil dengan `<`.'],
    starter: R`def kategori_bmi(bmi):
    return ""`,
    ref: R`def kategori_bmi(bmi):
    if bmi < 18.5:
        return "Kurus"
    elif bmi < 25:
        return "Normal"
    elif bmi < 30:
        return "Gemuk"
    else:
        return "Obesitas"`,
    tests: R`
@test("Kasus")
def _():
    assert kategori_bmi(17) == "Kurus" and kategori_bmi(18.5) == "Normal"
    assert kategori_bmi(27.3) == "Gemuk" and kategori_bmi(30) == "Obesitas"
`,
    panduan: ['Urutan dari kecil.'],
  }),
  taskPy({
    id: 'py-l1k-3-4', title: 'Tarif parkir',
    brief: ['`tarif(jam)`: 0 jam gratis; jam pertama 3000, berikutnya 2000 per jam.'],
    hints: ['Tangani 0 dulu.'],
    starter: R`def tarif(jam):
    return None`,
    ref: R`def tarif(jam):
    if jam == 0:
        return 0
    return 3000 + (jam - 1) * 2000`,
    tests: R`
@test("Kasus")
def _():
    assert tarif(0) == 0 and tarif(1) == 3000 and tarif(4) == 9000
`,
    panduan: ['Early return untuk kasus khusus.'],
  }),
  taskPy({
    id: 'py-l1k-3-5', title: 'Truthiness',
    brief: ['`sapaan(nama)`: `"Halo, <nama>!"`, atau `"Halo, tamu!"` bila nama kosong atau None.'],
    hints: ['`if nama:`'],
    starter: R`def sapaan(nama):
    return ""`,
    ref: R`def sapaan(nama):
    if nama:
        return f"Halo, {nama}!"
    return "Halo, tamu!"`,
    tests: R`
@test("Kasus")
def _():
    assert sapaan("Ani") == "Halo, Ani!"
    assert sapaan("") == "Halo, tamu!" and sapaan(None) == "Halo, tamu!"
`,
    panduan: ['Teks kosong dan None dianggap salah.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Memakai conditional expression `a if kondisi else b`.', 'Menulis guard clause dengan early return.'),
  kode('Conditional expression', R`belanja = 120_000
ongkir = 0 if belanja >= 100_000 else 15_000
print(ongkir)`),
  p('Bentuk satu baris ini cocok untuk memilih satu dari dua nilai. Untuk logika yang lebih panjang, tetap gunakan if/else biasa agar mudah dibaca.'),
  h('Guard clause'),
  kode('Keluar lebih awal', R`def rata(total, jumlah):
    if jumlah == 0:
        return 0
    return total / jumlah`),
  p('Menangani kasus khusus di awal lalu `return` membuat sisa function tidak perlu menjorok lebih dalam.'),
  ...ringkasan('`x if kondisi else y`.', 'Guard clause: tangani kasus khusus di awal.'),
];

const T4: Task[] = [
  taskPy({
    id: 'py-l1k-4-1', title: 'Ongkir satu baris', minutes: 5,
    brief: ['`ongkir(belanja)` memakai conditional expression: 0 bila ≥ 100000, selain itu 15000.'],
    hints: ['`return 0 if ... else 15_000`'],
    starter: R`def ongkir(belanja):
    return None`,
    ref: R`def ongkir(belanja):
    return 0 if belanja >= 100_000 else 15_000`,
    wajib: [[R`\bif\b[^\n]*\belse\b`, 'Conditional expression satu baris']],
    tests: R`
@test("Kasus")
def _():
    assert ongkir(100000) == 0 and ongkir(99999) == 15000
`,
    panduan: ['Satu baris.'],
  }),
  taskPy({
    id: 'py-l1k-4-2', title: 'Nilai mutlak',
    brief: ['`mutlak(n)` tanpa `abs()`.'],
    hints: ['`-n if n < 0 else n`'],
    starter: R`def mutlak(n):
    return None`,
    ref: R`def mutlak(n):
    return -n if n < 0 else n`,
    tests: R`
@test("Kasus")
def _():
    assert mutlak(-7) == 7 and mutlak(4) == 4 and mutlak(0) == 0
`,
    panduan: ['Conditional expression.'],
  }),
  taskPy({
    id: 'py-l1k-4-3', title: 'Terbesar dari tiga',
    brief: ['`maks2(a, b)` lalu `maks3(a, b, c)` yang memanggil `maks2` (tanpa `max()`).'],
    hints: ['`maks2(maks2(a, b), c)`'],
    starter: R`def maks2(a, b):
    return None


def maks3(a, b, c):
    return None`,
    ref: R`def maks2(a, b):
    return a if a > b else b


def maks3(a, b, c):
    return maks2(maks2(a, b), c)`,
    tests: R`
@test("Kasus")
def _():
    assert maks2(3, 9) == 9 and maks3(1, 8, 3) == 8 and maks3(4, 4, 4) == 4
`,
    panduan: ['Komposisi function.'],
  }),
  taskPy({
    id: 'py-l1k-4-4', title: 'Rata-rata aman',
    brief: ['`rata(total, jumlah)`: 0 bila jumlah 0 (guard clause), selain itu total/jumlah.'],
    hints: ['`if jumlah == 0: return 0`'],
    starter: R`def rata(total, jumlah):
    return total / jumlah`,
    ref: R`def rata(total, jumlah):
    if jumlah == 0:
        return 0
    return total / jumlah`,
    tests: R`
@test("Kasus")
def _():
    assert close(rata(250, 4), 62.5) and rata(10, 0) == 0
`,
    panduan: ['Starter error ZeroDivisionError untuk jumlah 0.'],
  }),
  taskPy({
    id: 'py-l1k-4-5', title: 'Biaya admin',
    brief: ['`total_bayar(nominal)`: admin 5000 bila nominal ≥ 1000000, selain itu 2500. Simpan admin dengan conditional expression.'],
    hints: ['`admin = 5000 if ... else 2500`'],
    starter: R`def total_bayar(nominal):
    return None`,
    ref: R`def total_bayar(nominal):
    admin = 5000 if nominal >= 1_000_000 else 2500
    return nominal + admin`,
    tests: R`
@test("Kasus")
def _():
    assert total_bayar(200000) == 202500 and total_bayar(1000000) == 1005000
`,
    panduan: ['Variable dari conditional expression.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Memilih berdasarkan pola dengan `match` / `case` (Python 3.10+).', 'Memakai `|` dan `_`.'),
  kode('match', R`def nama_hari(n):
    match n:
        case 1:
            return "Senin"
        case 2:
            return "Selasa"
        case 6 | 7:
            return "Akhir pekan"
        case _:
            return "Tidak dikenal"`),
  langkah('`match nilai:` lalu beberapa `case pola:`.', 'Case pertama yang cocok dijalankan.', '`a | b` cocok dengan salah satu; `_` cocok dengan apa saja (selain itu).'),
  p('Untuk rentang angka, if/elif tetap lebih tepat. `match` unggul ketika memilih dari nilai-nilai pasti, misalnya kode status atau perintah teks.'),
  ...ringkasan('`match`/`case` untuk nilai pasti.', '`|` beberapa pola; `_` sisanya.'),
];

const T5: Task[] = [
  taskPy({
    id: 'py-l1k-5-1', title: 'Nama bulan', minutes: 6,
    brief: ['`nama_bulan(n)` dengan match untuk 1–4, selain itu `"Lainnya"`.'],
    hints: ['`case _:`'],
    starter: R`def nama_bulan(n):
    return ""`,
    ref: R`def nama_bulan(n):
    match n:
        case 1:
            return "Januari"
        case 2:
            return "Februari"
        case 3:
            return "Maret"
        case 4:
            return "April"
        case _:
            return "Lainnya"`,
    wajib: [[R`^\s*match\b`, 'Memakai `match`']],
    tests: R`
@test("Kasus")
def _():
    assert nama_bulan(1) == "Januari" and nama_bulan(4) == "April" and nama_bulan(9) == "Lainnya"
`,
    panduan: ['Lima case.'],
  }),
  taskPy({
    id: 'py-l1k-5-2', title: 'Jumlah hari',
    brief: ['`jumlah_hari(bulan, kabisat)`: Feb 29/28, (4, 6, 9, 11) 30, lainnya 31.'],
    hints: ['`case 4 | 6 | 9 | 11:`'],
    starter: R`def jumlah_hari(bulan, kabisat):
    return None`,
    ref: R`def jumlah_hari(bulan, kabisat):
    match bulan:
        case 2:
            return 29 if kabisat else 28
        case 4 | 6 | 9 | 11:
            return 30
        case _:
            return 31`,
    tests: R`
@test("Kasus")
def _():
    assert jumlah_hari(2, True) == 29 and jumlah_hari(2, False) == 28
    assert jumlah_hari(6, False) == 30 and jumlah_hari(12, True) == 31
`,
    panduan: ['Conditional expression di dalam case.'],
  }),
  taskPy({
    id: 'py-l1k-5-3', title: 'Kode status',
    brief: ['`keterangan(kode)`: "S" Selesai, "P" Proses, "T" atau "X" Ditolak, lainnya "Kode salah".'],
    hints: ['`case "T" | "X":`'],
    starter: R`def keterangan(kode):
    return ""`,
    ref: R`def keterangan(kode):
    match kode:
        case "S":
            return "Selesai"
        case "P":
            return "Proses"
        case "T" | "X":
            return "Ditolak"
        case _:
            return "Kode salah"`,
    tests: R`
@test("Kasus")
def _():
    assert keterangan("S") == "Selesai" and keterangan("X") == "Ditolak" and keterangan("s") == "Kode salah"
`,
    panduan: ['Pola teks.'],
  }),
  taskPy({
    id: 'py-l1k-5-4', title: 'Golongan umur',
    brief: ['`golongan(umur)` dengan if/elif: 0–4 Balita, 5–14 Anak, 15–64 Produktif, ≥65 Lansia.'],
    hints: ['Rentang lebih cocok dengan if/elif.'],
    starter: R`def golongan(umur):
    return ""`,
    ref: R`def golongan(umur):
    if umur <= 4:
        return "Balita"
    elif umur <= 14:
        return "Anak"
    elif umur <= 64:
        return "Produktif"
    return "Lansia"`,
    tests: R`
@test("Batas")
def _():
    assert [golongan(x) for x in (0, 4, 5, 14, 15, 64, 65)] == ["Balita", "Balita", "Anak", "Anak", "Produktif", "Produktif", "Lansia"]
`,
    panduan: ['Uji setiap batas.'],
  }),
  taskPy({
    id: 'py-l1k-5-5', title: 'Tugas modul: kalkulator sederhana', minutes: 20, tugas: true,
    kasus: 'Kalkulator kecil: dua angka dan satu simbol operasi.',
    brief: ['`hitung(a, operasi, b)` untuk `+ - * /`; bagi nol atau simbol lain → None.', '`laporan(a, operasi, b)` → `"7 * 6 = 42"` atau `"Operasi tidak dikenal"`; pembagian nol → `"Tidak bisa dibagi nol"`.'],
    hints: ['match atas operasi.', 'Guard clause di laporan.'],
    starter: R`def hitung(a, operasi, b):
    return 0


def laporan(a, operasi, b):
    return ""`,
    ref: R`def hitung(a, operasi, b):
    match operasi:
        case "+":
            return a + b
        case "-":
            return a - b
        case "*":
            return a * b
        case "/":
            return None if b == 0 else a / b
        case _:
            return None


def laporan(a, operasi, b):
    if operasi not in ("+", "-", "*", "/"):
        return "Operasi tidak dikenal"
    hasil = hitung(a, operasi, b)
    if hasil is None:
        return "Tidak bisa dibagi nol"
    return f"{a} {operasi} {b} = {hasil}"`,
    tests: R`
@test("Hitung")
def _():
    assert hitung(2, "+", 3.5) == 5.5 and hitung(7, "*", 6) == 42 and hitung(9, "/", 2) == 4.5
    assert hitung(1, "/", 0) is None and hitung(1, "%", 2) is None


@test("Laporan")
def _():
    assert laporan(7, "*", 6) == "7 * 6 = 42"
    assert laporan(1, "%", 2) == "Operasi tidak dikenal"
    assert laporan(1, "/", 0) == "Tidak bisa dibagi nol"
`,
    panduan: ['`hitung` dengan match.', '`is None` untuk memeriksa None (PEP 8).'],
  }),
];

export const PY_L1_KONDISI = modulTask({
  id: 'py-kondisi', bahasa: 'python', level: 1, track: 'fondasi',
  judul: 'Kondisi: perbandingan, logika, if & match',
  ringkas: 'Perbandingan dan bool, and/or/not dan in, if/elif/else, conditional expression dan guard clause, serta match/case. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Apa hasil `"Ani" == "ani"`?', opsi: ['True', 'False', 'Error', 'None'], jawab: 1, alasan: 'Perbandingan teks peka huruf besar-kecil.' },
    { tanya: '`15 <= umur < 65` artinya…', opsi: ['Error sintaks', 'umur minimal 15 dan kurang dari 65', 'umur 15 atau 65', 'umur di luar 15–65'], jawab: 1, alasan: 'Perbandingan berantai.' },
    { tanya: 'Apa hasil `True and False or True`?', opsi: ['False', 'True', 'Error', 'None'], jawab: 1, alasan: '`and` dulu: False or True = True.' },
    { tanya: 'Cara yang dianjurkan PEP 8 untuk memeriksa bool `aktif`?', opsi: ['`if aktif == True:`', '`if aktif:`', '`if aktif is 1:`', '`if (aktif) == 1:`'], jawab: 1, alasan: 'E712.' },
    { tanya: 'Nilai mana yang dianggap salah (falsy)?', opsi: ['`"0"`', '`""`', '`[0]`', '`"False"`'], jawab: 1, alasan: 'Teks kosong falsy; teks berisi apa pun truthy.' },
    { tanya: 'Nilai 90 diperiksa `if n >= 55: "C" elif n >= 85: "A"`. Hasilnya?', opsi: ['A', 'C', 'Keduanya', 'Error'], jawab: 1, alasan: 'Cabang pertama yang benar dijalankan.' },
    { tanya: 'Apa nilai `x = 10 if 3 > 5 else 20`?', opsi: ['10', '20', 'None', 'Error'], jawab: 1, alasan: 'Kondisi salah → nilai setelah else.' },
    { tanya: '`case _:` pada match berarti…', opsi: ['Variable bernama _', 'Cocok dengan apa saja yang belum tertangani', 'Error', 'Mengabaikan match'], jawab: 1, alasan: 'Wildcard.' },
    { tanya: 'Cara memeriksa None menurut PEP 8?', opsi: ['`x == None`', '`x is None`', '`x = None`', '`None(x)`'], jawab: 1, alasan: 'E711.' },
    { tanya: '`"a" in "data"` bernilai…', opsi: ['False', 'True', 'Error', '1'], jawab: 1, alasan: '`in` memeriksa substring.' },
  ],
}, [
  { id: 'py-l1k-m1', judul: 'Perbandingan & bool', ringkas: 'Jawaban ya/tidak.', ajarkan: [], materi: M1, task: T1 },
  { id: 'py-l1k-m2', judul: 'and, or, not & in', ringkas: 'Menggabungkan kondisi.', ajarkan: ['and', 'or', 'not', 'in'], materi: M2, task: T2 },
  { id: 'py-l1k-m3', judul: 'if, elif, else', ringkas: 'Cabang kode.', ajarkan: ['if', 'elif', 'else'], materi: M3, task: T3 },
  { id: 'py-l1k-m4', judul: 'Conditional expression & guard clause', ringkas: 'Kondisi ringkas.', ajarkan: ['ifexp'], materi: M4, task: T4 },
  { id: 'py-l1k-m5', judul: 'match / case', ringkas: 'Memilih berdasarkan pola.', ajarkan: ['match', 'is'], materi: M5, task: T5 },
]);
