/** Modul Belajar Python — Level 1 (Pemula), modul 4: perulangan. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { awas, h, kode, langkah, p, ringkasan, tabel, tujuan } from './penjelasan/bantu.ts';
import { taskPy } from './py-bantu.ts';
import { modulTask, type Task } from './tipe.ts';

const R = String.raw;

const M1: BlokMateri[] = [
  ...tujuan('Mengulang selama kondisi benar dengan `while`.', 'Menghindari loop yang tidak pernah berhenti.', 'Melacak variable antar-iterasi.'),
  h('while'),
  kode('Hitung mundur', R`n = 3
while n > 0:
    print(n)
    n -= 1
print("Mulai!")`),
  langkah('Kondisi diperiksa sebelum setiap **iterasi** (putaran).', 'Bila benar, body (menjorok) dijalankan, lalu kembali memeriksa kondisi.', 'Bila salah, loop selesai dan program lanjut ke baris sesudahnya.', 'Sesuatu di dalam body harus membuat kondisi suatu saat salah, misalnya `n -= 1`. Bila lupa, loop berjalan selamanya.'),
  tabel(['Iterasi', 'n di awal', 'Dicetak', 'n setelah -= 1'], ['1', '3', '3', '2'], ['2', '2', '2', '1'], ['3', '1', '1', '0']),
  awas('Loop tak berhenti membuat program tidak pernah selesai. Di Tempa, eksekusi dihentikan otomatis setelah batas waktu.'),
  h('Memecah angka menjadi digit'),
  kode('Jumlah digit', R`n = 2026
jumlah = 0
while n > 0:
    jumlah += n % 10
    n //= 10
print(jumlah)`),
  ...ringkasan('`while kondisi:` mengulang selama kondisi benar.', 'Variable yang berubah dibuat sebelum loop.', '`n % 10` digit terakhir, `n //= 10` membuangnya.'),
];

const T1: Task[] = [
  taskPy({
    id: 'py-l1u-1-1', title: 'Hitung mundur', minutes: 5,
    brief: ['Dengan `while`, cetak 5 sampai 1 lalu `Selesai!`.'],
    hints: ['`n = 5` lalu `while n > 0:`'],
    ref: R`n = 5
while n > 0:
    print(n)
    n -= 1
print("Selesai!")`,
    keluaran: '5\n4\n3\n2\n1\nSelesai!',
    wajib: [[R`^while\b`, 'Memakai `while`']],
    panduan: ['Jangan lupa mengurangi n.'],
  }),
  taskPy({
    id: 'py-l1u-1-2', title: 'Kelipatan tiga',
    brief: ['Cetak kelipatan 3 dari 3 sampai 15 dengan `while`.'],
    hints: ['Tambah 3 setiap iterasi.'],
    ref: R`n = 3
while n <= 15:
    print(n)
    n += 3`,
    keluaran: '3\n6\n9\n12\n15',
    wajib: [[R`^while\b`, 'Memakai `while`']],
    panduan: ['Kondisi `n <= 15`.'],
  }),
  taskPy({
    id: 'py-l1u-1-3', title: 'Jumlah digit',
    brief: ['Lengkapi `jumlah_digit(n)`.'],
    hints: ['Lihat contoh materi.'],
    starter: R`def jumlah_digit(n):
    return None`,
    ref: R`def jumlah_digit(n):
    jumlah = 0
    while n > 0:
        jumlah += n % 10
        n //= 10
    return jumlah`,
    tests: R`
@test("Kasus")
def _():
    assert jumlah_digit(2026) == 10 and jumlah_digit(7) == 7 and jumlah_digit(0) == 0
`,
    panduan: ['Parameter boleh diubah di dalam function.'],
  }),
  taskPy({
    id: 'py-l1u-1-4', title: 'Kapan berlipat dua?',
    brief: ['`tahun_lipat_dua(bunga_persen)`: modal 1.0 bertambah bunga per tahun; berapa tahun sampai ≥ 2.0?'],
    hints: ['`while modal < 2:`'],
    starter: R`def tahun_lipat_dua(bunga_persen):
    return None`,
    ref: R`def tahun_lipat_dua(bunga_persen):
    modal = 1.0
    tahun = 0
    while modal < 2:
        modal *= 1 + bunga_persen / 100
        tahun += 1
    return tahun`,
    tests: R`
@test("Kasus")
def _():
    assert tahun_lipat_dua(10) == 8 and tahun_lipat_dua(100) == 1 and tahun_lipat_dua(6) == 12
`,
    panduan: ['Dua penampung.'],
  }),
  taskPy({
    id: 'py-l1u-1-5', title: 'Membalik angka',
    brief: ['`balik(n)`: 1273 → 3721.'],
    hints: ['`hasil = hasil * 10 + n % 10`'],
    starter: R`def balik(n):
    return None`,
    ref: R`def balik(n):
    hasil = 0
    while n > 0:
        hasil = hasil * 10 + n % 10
        n //= 10
    return hasil`,
    tests: R`
@test("Kasus")
def _():
    assert balik(1273) == 3721 and balik(120) == 21 and balik(5) == 5
`,
    panduan: ['Telusuri di kertas.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Mengulang untuk setiap nilai dengan `for`.', 'Memakai `range()`.', 'Menelusuri huruf dalam teks.'),
  kode('for dan range', R`for i in range(1, 6):
    print(f"Iterasi ke-{i}")`),
  tabel(['Ditulis', 'Isi'], ['`range(5)`', '0, 1, 2, 3, 4'], ['`range(1, 6)`', '1, 2, 3, 4, 5'], ['`range(0, 10, 2)`', '0, 2, 4, 6, 8'], ['`range(5, 0, -1)`', '5, 4, 3, 2, 1']),
  p('`range(a, b)` berhenti **sebelum** b. Argument ketiga adalah langkah (step), boleh negatif untuk menghitung mundur.'),
  h('Akumulasi'),
  kode('Jumlah 1 sampai n', R`def jumlah_sampai(n):
    total = 0
    for i in range(1, n + 1):
        total += i
    return total`),
  h('Menelusuri teks'),
  kode('Huruf demi huruf', R`for huruf in "BPS":
    print(huruf)`),
  ...ringkasan('`for x in range(...)`.', '`range` berhenti sebelum batas atas.', 'Penampung dibuat sebelum loop; nilai awal netral (0 untuk jumlah, 1 untuk kali).', '`for c in teks:` menelusuri karakter.'),
];

const T2: Task[] = [
  taskPy({
    id: 'py-l1u-2-1', title: 'Tabel perkalian 7', minutes: 5,
    brief: ['Cetak `7 x i = hasil` untuk i = 1 sampai 10.'],
    hints: ['`range(1, 11)`'],
    ref: R`for i in range(1, 11):
    print(f"7 x {i} = {7 * i}")`,
    keluaran: Array.from({ length: 10 }, (_, i) => `7 x ${i + 1} = ${7 * (i + 1)}`).join('\n'),
    wajib: [[R`^for\b`, 'Memakai `for`'], [R`range\(`, 'Memakai `range()`']],
    panduan: ['range berhenti sebelum 11.'],
  }),
  taskPy({
    id: 'py-l1u-2-2', title: 'Jumlah 1 sampai n',
    brief: ['`jumlah_sampai(n)` dengan for (tanpa `sum()`).'],
    hints: ['`range(1, n + 1)`'],
    starter: R`def jumlah_sampai(n):
    return None`,
    ref: R`def jumlah_sampai(n):
    total = 0
    for i in range(1, n + 1):
        total += i
    return total`,
    tests: R`
@test("Kasus")
def _():
    assert jumlah_sampai(100) == 5050 and jumlah_sampai(0) == 0
`,
    panduan: ['Penampung 0.'],
  }),
  taskPy({
    id: 'py-l1u-2-3', title: 'Faktorial',
    brief: ['`faktorial(n)`; faktorial 0 = 1.'],
    hints: ['Penampung 1.'],
    starter: R`def faktorial(n):
    return None`,
    ref: R`def faktorial(n):
    hasil = 1
    for i in range(1, n + 1):
        hasil *= i
    return hasil`,
    tests: R`
@test("Kasus")
def _():
    assert faktorial(5) == 120 and faktorial(0) == 1 and faktorial(20) == 2432902008176640000
`,
    panduan: ['Mulai dari 1.'],
  }),
  taskPy({
    id: 'py-l1u-2-4', title: 'Hitung mundur dengan step',
    brief: ['Dengan satu `for` dan `range(..., ..., -2)`, cetak 10, 8, 6, 4, 2 dalam satu baris dipisah spasi.'],
    hints: ['`print(i, end=" ")` lalu `print()`.'],
    ref: R`for i in range(10, 0, -2):
    print(i, end=" ")
print()`,
    keluaran: '10 8 6 4 2',
    wajib: [[R`range\([^)]*-2\)`, 'Memakai step -2']],
    panduan: ['Spasi di ujung baris diabaikan.'],
  }),
  taskPy({
    id: 'py-l1u-2-5', title: 'Hitung vokal',
    brief: ['`hitung_vokal(teks)`: banyak huruf a/i/u/e/o (besar atau kecil).'],
    hints: ['`for c in teks:` lalu `if c in "aiueoAIUEO":`'],
    starter: R`def hitung_vokal(teks):
    return None`,
    ref: R`def hitung_vokal(teks):
    jumlah = 0
    for c in teks:
        if c in "aiueoAIUEO":
            jumlah += 1
    return jumlah`,
    tests: R`
@test("Kasus")
def _():
    assert hitung_vokal("Badan Pusat Statistik") == 7 and hitung_vokal("xyz") == 0
`,
    panduan: ['Pola penghitung.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Menghentikan loop dengan `break`.', 'Melewati iterasi dengan `continue`.', 'Mengenal `else` pada loop.'),
  kode('break dan continue', R`for i in range(1, 11):
    if i % 3 == 0:
        continue
    if i > 8:
        break
    print(i)`),
  p('`continue` melompat ke iterasi berikutnya; `break` menghentikan seluruh loop. Keduanya berlaku untuk loop terdalam.'),
  h('else pada loop'),
  kode('Mencari dengan for-else', R`def ada_kelipatan_7(awal, akhir):
    for i in range(awal, akhir):
        if i % 7 == 0:
            print(f"Ketemu: {i}")
            break
    else:
        print("Tidak ada")`),
  p('Block `else` setelah `for`/`while` dijalankan bila loop selesai **tanpa** `break`. Berguna untuk pola "cari, dan beri tahu bila tidak ketemu".'),
  ...ringkasan('`break` menghentikan loop; `continue` melewati sisa iterasi.', '`for ... else` dijalankan bila tidak ada break.'),
];

const T3: Task[] = [
  taskPy({
    id: 'py-l1u-3-1', title: 'Lewati akhir pekan', minutes: 5,
    brief: ['Hari 1–14; hari ke-6, 7, 13, 14 akhir pekan. Cetak hari kerja dalam satu baris memakai `continue`.'],
    hints: ['`hari % 7 in (6, 0)`'],
    ref: R`for hari in range(1, 15):
    if hari % 7 in (6, 0):
        continue
    print(hari, end=" ")
print()`,
    keluaran: '1 2 3 4 5 8 9 10 11 12',
    wajib: [[R`\bcontinue\b`, 'Memakai `continue`']],
    panduan: ['Lewati, lalu cetak.'],
  }),
  taskPy({
    id: 'py-l1u-3-2', title: 'Faktor terkecil',
    brief: ['`faktor_terkecil(n)`: pembagi terkecil > 1 (n ≥ 2), memakai `break`.'],
    hints: ['`for d in range(2, n + 1):`'],
    starter: R`def faktor_terkecil(n):
    return None`,
    ref: R`def faktor_terkecil(n):
    hasil = n
    for d in range(2, n + 1):
        if n % d == 0:
            hasil = d
            break
    return hasil`,
    wajib: [[R`\bbreak\b`, 'Memakai `break`']],
    tests: R`
@test("Kasus")
def _():
    assert faktor_terkecil(15) == 3 and faktor_terkecil(49) == 7 and faktor_terkecil(13) == 13
`,
    panduan: ['Simpan lalu berhenti.'],
  }),
  taskPy({
    id: 'py-l1u-3-3', title: 'Jumlah ganjil',
    brief: ['`jumlah_ganjil(n)`: jumlah bilangan ganjil 1..n memakai `continue`.'],
    hints: ['`if i % 2 == 0: continue`'],
    starter: R`def jumlah_ganjil(n):
    return None`,
    ref: R`def jumlah_ganjil(n):
    total = 0
    for i in range(1, n + 1):
        if i % 2 == 0:
            continue
        total += i
    return total`,
    tests: R`
@test("Kasus")
def _():
    assert jumlah_ganjil(10) == 25 and jumlah_ganjil(0) == 0
`,
    panduan: ['Lewati genap.'],
  }),
  taskPy({
    id: 'py-l1u-3-4', title: 'Prima dengan for-else',
    brief: ['`prima(n)`: True bila n prima (n ≥ 2), memakai for-else.'],
    hints: ['Bila ada pembagi, `return False`; else loop → True. Pembagi cukup sampai `int(n ** 0.5)`.'],
    starter: R`def prima(n):
    return None`,
    ref: R`def prima(n):
    if n < 2:
        return False
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            break
    else:
        return True
    return False`,
    wajib: [[R`for[^\n]*:\n(?:[^\n]*\n)*?\s*else:`, 'Memakai for-else']],
    tests: R`
@test("Kasus")
def _():
    assert prima(2) and prima(13) and prima(97)
    assert not prima(1) and not prima(15) and not prima(49)
`,
    panduan: ['else milik for, bukan if.'],
  }),
  taskPy({
    id: 'py-l1u-3-5', title: 'Bulan menabung',
    brief: ['`bulan_menabung(target, per_bulan)`: memakai `while True` dan `break`.'],
    hints: ['`while True:` lalu `if tabungan >= target: break`'],
    starter: R`def bulan_menabung(target, per_bulan):
    return None`,
    ref: R`def bulan_menabung(target, per_bulan):
    tabungan = 0
    bulan = 0
    while True:
        if tabungan >= target:
            break
        tabungan += per_bulan
        bulan += 1
    return bulan`,
    tests: R`
@test("Kasus")
def _():
    assert bulan_menabung(1000000, 250000) == 4 and bulan_menabung(1000000, 300000) == 4
    assert bulan_menabung(0, 5) == 0
`,
    panduan: ['`while True` berhenti hanya lewat break.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Menulis loop bersarang.', 'Membangun teks di dalam loop.'),
  kode('Segitiga', R`for baris in range(1, 5):
    print("*" * baris)`),
  kode('Loop bersarang', R`for i in range(1, 4):
    for j in range(1, 4):
        print(i * j, end="\t")
    print()`),
  p('Loop dalam berjalan penuh untuk setiap iterasi loop luar. Tabel perkalian 3×3 di atas menjalankan `print` sembilan kali.'),
  h('Membangun teks'),
  kode('Deret', R`def deret(n):
    hasil = ""
    for i in range(1, n + 1):
        if i > 1:
            hasil += ", "
        hasil += str(i)
    return hasil`),
  ...ringkasan('Loop dalam berjalan penuh untuk setiap iterasi luar.', 'Teks dibangun dengan `+=`; angka diubah dengan `str()`.', '`"*" * n` mengulang teks.'),
];

const T4: Task[] = [
  taskPy({
    id: 'py-l1u-4-1', title: 'Segitiga bintang', minutes: 5,
    brief: ['Cetak segitiga bintang 4 baris dengan loop bersarang (tanpa `"*" * n`).'],
    hints: ['Loop dalam mencetak satu bintang dengan `end=""`.'],
    ref: R`for baris in range(1, 5):
    for _ in range(baris):
        print("*", end="")
    print()`,
    keluaran: '*\n**\n***\n****',
    wajib: [[R`for[^\n]*:\n\s+for\b`, 'Loop bersarang']],
    panduan: ['Variable `_` untuk nilai yang tidak dipakai.'],
  }),
  taskPy({
    id: 'py-l1u-4-2', title: 'Tabel perkalian kecil',
    brief: ['Cetak tabel perkalian 1–3 × 1–4, angka dipisah spasi per baris.'],
    hints: ['`print(i * j, end=" ")`'],
    ref: R`for i in range(1, 4):
    for j in range(1, 5):
        print(i * j, end=" ")
    print()`,
    keluaran: '1 2 3 4\n2 4 6 8\n3 6 9 12',
    panduan: ['Spasi di ujung diabaikan.'],
  }),
  taskPy({
    id: 'py-l1u-4-3', title: 'Deret dalam teks',
    brief: ['`deret(n)` → `"1, 2, 3"`; n = 0 → `""`.'],
    hints: ['Pemisah sebelum angka kedua dan seterusnya.'],
    starter: R`def deret(n):
    return None`,
    ref: R`def deret(n):
    hasil = ""
    for i in range(1, n + 1):
        if i > 1:
            hasil += ", "
        hasil += str(i)
    return hasil`,
    tests: R`
@test("Kasus")
def _():
    assert deret(3) == "1, 2, 3" and deret(1) == "1" and deret(0) == ""
`,
    panduan: ['`str(i)` sebelum disambung.'],
  }),
  taskPy({
    id: 'py-l1u-4-4', title: 'Balik teks',
    brief: ['`balik_teks(teks)` tanpa slicing: susun dengan menambahkan setiap huruf di **depan** hasil.'],
    hints: ['`hasil = c + hasil`'],
    starter: R`def balik_teks(teks):
    return None`,
    ref: R`def balik_teks(teks):
    hasil = ""
    for c in teks:
        hasil = c + hasil
    return hasil`,
    tests: R`
@test("Kasus")
def _():
    assert balik_teks("Sibolga") == "aglobiS" and balik_teks("") == ""
`,
    panduan: ['Tambah di depan, bukan di belakang.'],
  }),
  taskPy({
    id: 'py-l1u-4-5', title: 'Banyak prima',
    brief: ['`banyak_prima(n)`: jumlah prima 2..n dengan loop bersarang dan for-else.'],
    hints: ['Loop luar kandidat, loop dalam pembagi.'],
    starter: R`def banyak_prima(n):
    return None`,
    ref: R`def banyak_prima(n):
    jumlah = 0
    for k in range(2, n + 1):
        for d in range(2, int(k ** 0.5) + 1):
            if k % d == 0:
                break
        else:
            jumlah += 1
    return jumlah`,
    tests: R`
@test("Kasus")
def _():
    assert banyak_prima(10) == 4 and banyak_prima(100) == 25 and banyak_prima(1) == 0
`,
    panduan: ['else milik for dalam.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Mengenali pola perulangan: akumulasi, penghitung, terbesar, dan simulasi.'),
  tabel(['Pola', 'Sebelum loop', 'Di dalam loop'], ['Akumulasi', '`total = 0`', '`total += x`'], ['Penghitung', '`jumlah = 0`', '`if syarat: jumlah += 1`'], ['Terbesar', '`terbesar = nilai_pertama`', '`if x > terbesar: terbesar = x`'], ['Teks', '`hasil = ""`', '`hasil += ...`']),
  kode('Digit terbesar', R`def digit_terbesar(n):
    terbesar = 0
    while n > 0:
        if n % 10 > terbesar:
            terbesar = n % 10
        n //= 10
    return terbesar`),
  p('Selalu uji **edge case**: 0, 1, nilai batas, dan input kosong. Bug paling sering tersembunyi di sana.'),
  ...ringkasan('Empat pola dasar perulangan.', 'Uji 0, 1, dan batas.'),
];

const T5: Task[] = [
  taskPy({
    id: 'py-l1u-5-1', title: 'Digit terbesar', minutes: 5,
    brief: ['`digit_terbesar(n)` tanpa `max()`.'],
    hints: ['Contoh materi.'],
    starter: R`def digit_terbesar(n):
    return None`,
    ref: R`def digit_terbesar(n):
    terbesar = 0
    while n > 0:
        if n % 10 > terbesar:
            terbesar = n % 10
        n //= 10
    return terbesar`,
    tests: R`
@test("Kasus")
def _():
    assert digit_terbesar(50381) == 8 and digit_terbesar(0) == 0 and digit_terbesar(999) == 9
`,
    panduan: ['Pola terbesar.'],
  }),
  taskPy({
    id: 'py-l1u-5-2', title: 'FPB Euclid',
    brief: ['`fpb(a, b)`: selama b bukan 0, (a, b) = (b, a % b).'],
    hints: ['`a, b = b, a % b`'],
    starter: R`def fpb(a, b):
    return None`,
    ref: R`def fpb(a, b):
    while b != 0:
        a, b = b, a % b
    return a`,
    tests: R`
@test("Kasus")
def _():
    assert fpb(48, 18) == 6 and fpb(13, 8) == 1 and fpb(7, 0) == 7
`,
    panduan: ['Swap satu baris.'],
  }),
  taskPy({
    id: 'py-l1u-5-3', title: 'Langkah Collatz',
    brief: ['`collatz(n)`: banyak langkah sampai 1 (genap bagi 2, ganjil 3n+1).'],
    hints: ['Conditional expression untuk n baru.'],
    starter: R`def collatz(n):
    return None`,
    ref: R`def collatz(n):
    langkah = 0
    while n != 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        langkah += 1
    return langkah`,
    tests: R`
@test("Kasus")
def _():
    assert collatz(1) == 0 and collatz(6) == 8 and collatz(27) == 111
`,
    panduan: ['Berhenti saat 1.'],
  }),
  taskPy({
    id: 'py-l1u-5-4', title: 'Pemisah ribuan manual',
    brief: ['`ribuan(n)` tanpa format `:,`: 1234567 → `"1.234.567"`.'],
    hints: ['`teks = str(n)` lalu telusuri dengan penghitung posisi.'],
    starter: R`def ribuan(n):
    return None`,
    ref: R`def ribuan(n):
    teks = str(n)
    hasil = ""
    sisa = len(teks)
    for c in teks:
        if hasil and sisa % 3 == 0:
            hasil += "."
        hasil += c
        sisa -= 1
    return hasil`,
    tests: R`
@test("Kasus")
def _():
    assert ribuan(1234567) == "1.234.567" and ribuan(999) == "999" and ribuan(100000) == "100.000"
`,
    panduan: ['`len()` memberi panjang teks.'],
  }),
  taskPy({
    id: 'py-l1u-5-5', title: 'Tugas modul: simulasi cicilan', minutes: 25, tugas: true,
    kasus: 'Berapa lama pinjaman lunas bila dicicil tetap dengan bunga bulanan?',
    brief: ['`bulan_lunas(pinjaman, bunga_persen, cicilan)`: tiap bulan sisa += bunga, lalu -= cicilan; hitung bulan sampai sisa ≤ 0. Bila cicilan ≤ bunga bulan pertama, kembalikan None.', '`rekap(...)` → `"Lunas dalam 11 bulan"` atau `"Tidak akan lunas"`.'],
    hints: ['Guard clause dulu.'],
    starter: R`def bulan_lunas(pinjaman, bunga_persen, cicilan):
    return 0


def rekap(pinjaman, bunga_persen, cicilan):
    return ""`,
    ref: R`def bulan_lunas(pinjaman, bunga_persen, cicilan):
    if cicilan <= pinjaman * bunga_persen / 100:
        return None
    sisa = pinjaman
    bulan = 0
    while sisa > 0:
        sisa += sisa * bunga_persen / 100
        sisa -= cicilan
        bulan += 1
    return bulan


def rekap(pinjaman, bunga_persen, cicilan):
    bulan = bulan_lunas(pinjaman, bunga_persen, cicilan)
    if bulan is None:
        return "Tidak akan lunas"
    return f"Lunas dalam {bulan} bulan"`,
    tests: R`
@test("Bulan")
def _():
    assert bulan_lunas(1000000, 0, 250000) == 4
    assert bulan_lunas(10000000, 1, 1000000) == 11
    assert bulan_lunas(10000000, 2, 200000) is None


@test("Rekap")
def _():
    assert rekap(10000000, 1, 1000000) == "Lunas dalam 11 bulan"
    assert rekap(5000000, 2, 50000) == "Tidak akan lunas"
`,
    panduan: ['Simulasikan bulan demi bulan.'],
  }),
];

export const PY_L1_ULANG = modulTask({
  id: 'py-ulang', bahasa: 'python', level: 1, track: 'fondasi',
  judul: 'Perulangan: while & for',
  ringkas: 'while, for dan range, break/continue dan for-else, loop bersarang, dan pola perulangan. Setiap materi punya 5 task.',
  ujian: [
    { tanya: '`range(1, 5)` berisi…', opsi: ['1, 2, 3, 4, 5', '1, 2, 3, 4', '0, 1, 2, 3, 4, 5', '2, 3, 4, 5'], jawab: 1, alasan: 'Berhenti sebelum batas atas.' },
    { tanya: '`range(10, 0, -3)` berisi…', opsi: ['10, 7, 4, 1', '10, 7, 4', '0, 3, 6, 9', 'kosong karena step negatif tidak boleh'], jawab: 0, alasan: 'Step -3 dari 10 selama > 0.' },
    { tanya: 'Kapan `while` berhenti?', opsi: ['Otomatis setelah 100 iterasi berjalan', 'Saat kondisinya salah atau ada break', 'Tidak pernah', 'Setelah satu iterasi'], jawab: 1, alasan: 'Kondisi diperiksa sebelum setiap iterasi.' },
    { tanya: 'Apa yang dilakukan `continue`?', opsi: ['Menghentikan seluruh loop saat itu juga', 'Melompat ke iterasi berikutnya', 'Mengulang iterasi', 'Keluar function'], jawab: 1, alasan: 'Sisa body dilewati.' },
    { tanya: 'Block `else` setelah `for` dijalankan bila…', opsi: ['Loop berhenti karena terjadi error', 'Loop selesai tanpa break', 'Selalu', 'Ada break'], jawab: 1, alasan: 'for-else.' },
    { tanya: 'Penampung untuk hasil kali dimulai dari…', opsi: ['0', '1', '-1', 'None'], jawab: 1, alasan: 'Nilai netral perkalian.' },
    { tanya: '`"ab" * 3` menghasilkan…', opsi: ['Error karena teks tidak bisa dikali', '"ababab"', '"ab3"', '6'], jawab: 1, alasan: 'Teks bisa dikali angka.' },
    { tanya: '`for c in "BPS":` menghasilkan c berturut-turut…', opsi: ['"BPS" sekali saja sebagai satu nilai', '"B", "P", "S"', '0, 1, 2', 'Error'], jawab: 1, alasan: 'Teks ditelusuri per karakter.' },
    { tanya: 'Loop bersarang 3 × 4 menjalankan body dalam sebanyak…', opsi: ['7', '12', '3', '4'], jawab: 1, alasan: '3 × 4.' },
    { tanya: '`2026 // 10` dan `2026 % 10` adalah…', opsi: ['202.6 dan 6 karena hasil bagi desimal', '202 dan 6', '6 dan 202', '20 dan 26'], jawab: 1, alasan: 'Bagi bulat dan sisa.' },
  ],
}, [
  { id: 'py-l1u-m1', judul: 'while', ringkas: 'Mengulang selama kondisi benar.', ajarkan: ['while'], materi: M1, task: T1 },
  { id: 'py-l1u-m2', judul: 'for & range', ringkas: 'Mengulang untuk setiap nilai.', ajarkan: ['for', 'range'], materi: M2, task: T2 },
  { id: 'py-l1u-m3', judul: 'break, continue & for-else', ringkas: 'Mengendalikan loop.', ajarkan: ['break', 'continue'], materi: M3, task: T3 },
  { id: 'py-l1u-m4', judul: 'Loop bersarang & membangun teks', ringkas: 'Loop di dalam loop.', ajarkan: [], materi: M4, task: T4 },
  { id: 'py-l1u-m5', judul: 'Pola perulangan', ringkas: 'Akumulasi, penghitung, terbesar, simulasi.', ajarkan: ['len'], materi: M5, task: T5 },
]);
