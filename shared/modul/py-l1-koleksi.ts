/** Modul Belajar Python — Level 1 (Pemula), modul 5: koleksi & teks. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { awas, gaya, kode, p, ringkasan, tabel, tujuan } from './penjelasan/bantu.ts';
import { taskPy } from './py-bantu.ts';
import { modulTask, type Task } from './tipe.ts';

const R = String.raw;

const M1: BlokMateri[] = [
  ...tujuan('Menyimpan banyak nilai dalam `list`.', 'Mengakses element dengan index, termasuk index negatif.', 'Menambah dan menghapus element.', 'Menelusuri list dengan `for`.'),
  kode('List', R`nilai = [80, 92, 75, 68]
print(nilai[0])
print(nilai[-1])
print(len(nilai))
nilai.append(90)
nilai[1] = 95
print(nilai)
for n in nilai:
    print(n)`),
  tabel(['Operasi', 'Arti'], ['`daftar[0]`', 'element pertama (index mulai 0)'], ['`daftar[-1]`', 'element terakhir'], ['`len(daftar)`', 'banyaknya element'], ['`daftar.append(x)`', 'tambah di belakang'], ['`daftar.insert(i, x)`', 'sisipkan di posisi i'], ['`daftar.pop()`', 'ambil & hapus terakhir'], ['`daftar.remove(x)`', 'hapus kemunculan pertama x'], ['`x in daftar`', 'apakah x ada']),
  awas('Index di luar batas menghasilkan `IndexError`. List kosong `[]` tidak punya element pertama.'),
  p('`append` adalah **method**: function yang menempel pada sebuah nilai dan dipanggil dengan titik. Method seperti `append` **mengubah list itu sendiri** dan mengembalikan `None`.'),
  ...ringkasan('`[a, b, c]` membuat list; index mulai 0; `-1` = terakhir.', '`append`, `insert`, `pop`, `remove` mengubah list.', '`for x in daftar:` menelusuri.'),
];

const T1: Task[] = [
  taskPy({
    id: 'py-l1l-1-1', title: 'Pertama dan terakhir', minutes: 5,
    brief: ['`ujung(data)` → (element pertama, element terakhir). Data tidak kosong.'],
    hints: ['`data[0], data[-1]`'],
    starter: R`def ujung(data):
    return None`,
    ref: R`def ujung(data):
    return data[0], data[-1]`,
    tests: R`
@test("Kasus")
def _():
    assert ujung([3, 1, 4, 1, 5]) == (3, 5) and ujung([7]) == (7, 7)
`,
    panduan: ['Index negatif.'],
  }),
  taskPy({
    id: 'py-l1l-1-2', title: 'Total tanpa sum',
    brief: ['`total(data)` dengan for (tanpa `sum()`).'],
    hints: ['Akumulasi.'],
    starter: R`def total(data):
    return None`,
    ref: R`def total(data):
    jumlah = 0
    for x in data:
        jumlah += x
    return jumlah`,
    tests: R`
@test("Kasus")
def _():
    assert total([120, 80, 95]) == 295 and total([]) == 0
`,
    panduan: ['for atas list.'],
  }),
  taskPy({
    id: 'py-l1l-1-3', title: 'Kelipatan dalam list',
    brief: ['`kelipatan(k, n)` → list n kelipatan pertama k, memakai `append`.'],
    hints: ['`hasil = []` lalu `hasil.append(k * i)`'],
    starter: R`def kelipatan(k, n):
    return None`,
    ref: R`def kelipatan(k, n):
    hasil = []
    for i in range(1, n + 1):
        hasil.append(k * i)
    return hasil`,
    tests: R`
@test("Kasus")
def _():
    assert kelipatan(7, 3) == [7, 14, 21] and kelipatan(7, 0) == []
`,
    panduan: ['List kosong lalu append.'],
  }),
  taskPy({
    id: 'py-l1l-1-4', title: 'Antrean',
    brief: ['`layani(antrean)`: ambil & hapus orang pertama (`pop(0)`), atau None bila kosong.'],
    hints: ['`if not antrean: return None`'],
    starter: R`def layani(antrean):
    return antrean[0]`,
    ref: R`def layani(antrean):
    if not antrean:
        return None
    return antrean.pop(0)`,
    tests: R`
@test("Urutan")
def _():
    a = ["Ani", "Budi"]
    assert layani(a) == "Ani" and a == ["Budi"]
    assert layani(a) == "Budi" and layani(a) is None
`,
    panduan: ['List kosong falsy.'],
  }),
  taskPy({
    id: 'py-l1l-1-5', title: 'Terbesar dan posisinya',
    brief: ['`terbesar(data)` → (nilai terbesar, index-nya) tanpa `max()`. Data tidak kosong.'],
    hints: ['Telusuri index dengan `range(len(data))`.'],
    starter: R`def terbesar(data):
    return None`,
    ref: R`def terbesar(data):
    posisi = 0
    for i in range(1, len(data)):
        if data[i] > data[posisi]:
            posisi = i
    return data[posisi], posisi`,
    tests: R`
@test("Kasus")
def _():
    assert terbesar([3, 9, 2, 9]) == (9, 1) and terbesar([5]) == (5, 0)
`,
    panduan: ['Simpan posisi, bukan hanya nilai.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Memotong list dan teks dengan slicing.', 'Mengurutkan dengan `sorted()` dan `.sort()`.', 'Memakai `sum`, `max`, `min`.'),
  kode('Slicing', R`data = [10, 20, 30, 40, 50]
print(data[1:3])
print(data[:2])
print(data[-2:])
print(data[::-1])
print("Sibolga"[:3])`),
  p('`data[a:b]` mengambil index a sampai sebelum b. Bagian yang dikosongkan berarti "dari awal" atau "sampai akhir". `[::-1]` membalik. Slicing selalu membuat **salinan** baru.'),
  kode('Mengurutkan', R`nilai = [75, 92, 68]
print(sorted(nilai))
print(sorted(nilai, reverse=True))
nilai.sort()
print(nilai)
print(sum(nilai), max(nilai), min(nilai))`),
  p('`sorted(x)` mengembalikan list baru dan tidak mengubah aslinya; `x.sort()` mengubah list itu sendiri dan mengembalikan None.'),
  awas('`hasil = data.sort()` membuat `hasil` berisi `None`.'),
  ...ringkasan('`data[a:b]`, `[:n]`, `[-n:]`, `[::-1]`.', '`sorted()` list baru; `.sort()` mengubah di tempat.', '`sum`, `max`, `min`, `len`.'),
];

const T2: Task[] = [
  taskPy({
    id: 'py-l1l-2-1', title: 'Tiga teratas', minutes: 5,
    brief: ['`tiga_teratas(nilai)`: tiga nilai terbesar, urut menurun.'],
    hints: ['`sorted(nilai, reverse=True)[:3]`'],
    starter: R`def tiga_teratas(nilai):
    return None`,
    ref: R`def tiga_teratas(nilai):
    return sorted(nilai, reverse=True)[:3]`,
    tests: R`
@test("Kasus")
def _():
    data = [70, 95, 80, 88, 60]
    assert tiga_teratas(data) == [95, 88, 80] and data == [70, 95, 80, 88, 60]
`,
    panduan: ['sorted tidak mengubah asli.'],
  }),
  taskPy({
    id: 'py-l1l-2-2', title: 'Buang ujung',
    brief: ['`tengah(data)`: tanpa element pertama dan terakhir.'],
    hints: ['`data[1:-1]`'],
    starter: R`def tengah(data):
    return None`,
    ref: R`def tengah(data):
    return data[1:-1]`,
    tests: R`
@test("Kasus")
def _():
    assert tengah([1, 2, 3, 4]) == [2, 3] and tengah([1, 2]) == []
`,
    panduan: ['Slicing aman untuk list pendek.'],
  }),
  taskPy({
    id: 'py-l1l-2-3', title: 'Rata-rata tanpa ekstrem',
    brief: ['`rata_bersih(nilai)`: buang satu nilai terkecil dan satu terbesar, rata-rata sisanya. Minimal 3 data.'],
    hints: ['Urutkan, slicing `[1:-1]`, lalu `sum / len`.'],
    starter: R`def rata_bersih(nilai):
    return None`,
    ref: R`def rata_bersih(nilai):
    tengah = sorted(nilai)[1:-1]
    return sum(tengah) / len(tengah)`,
    tests: R`
@test("Kasus")
def _():
    assert close(rata_bersih([10, 80, 90, 100, 1000]), 90)
`,
    panduan: ['Gabungkan sorted dan slicing.'],
  }),
  taskPy({
    id: 'py-l1l-2-4', title: 'Palindrom',
    brief: ['`palindrom(teks)`: sama bila dibalik, tidak peka huruf besar-kecil (method `.lower()`).'],
    hints: ['`t = teks.lower()` lalu `t == t[::-1]`'],
    starter: R`def palindrom(teks):
    return None`,
    ref: R`def palindrom(teks):
    t = teks.lower()
    return t == t[::-1]`,
    tests: R`
@test("Kasus")
def _():
    assert palindrom("Katak") and not palindrom("Sibolga")
`,
    panduan: ['`.lower()` menjadikan huruf kecil.'],
  }),
  taskPy({
    id: 'py-l1l-2-5', title: 'Rentang nilai',
    brief: ['`rentang(data)`: max − min, atau 0 untuk list kosong.'],
    hints: ['Guard clause untuk kosong.'],
    starter: R`def rentang(data):
    return max(data) - min(data)`,
    ref: R`def rentang(data):
    if not data:
        return 0
    return max(data) - min(data)`,
    tests: R`
@test("Kasus")
def _():
    assert rentang([4, -2, 9]) == 11 and rentang([]) == 0
`,
    panduan: ['`max([])` error.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Memakai tuple untuk data tetap.', 'Unpacking.', 'Menelusuri dengan `enumerate` dan `zip`.'),
  kode('Tuple', R`titik = (3.5, 98.7)
lintang, bujur = titik
print(lintang)
for i, nama in enumerate(["Ani", "Budi"], start=1):
    print(i, nama)
for nama, nilai in zip(["Ani", "Budi"], [80, 90]):
    print(nama, nilai)`),
  p('**Tuple** seperti list tetapi tidak bisa diubah (*immutable*). Cocok untuk data yang memang satu paket tetap, misalnya koordinat. `enumerate` memberi pasangan (index, nilai); `zip` memasangkan dua deret.'),
  ...ringkasan('`(a, b)` tuple; tidak bisa diubah.', 'Unpacking: `a, b = pasangan`.', '`enumerate(x, start=1)`, `zip(a, b)`.'),
];

const T3: Task[] = [
  taskPy({
    id: 'py-l1l-3-1', title: 'Nomor urut', minutes: 5,
    brief: ['`daftar_bernomor(nama)` → list teks `"1. Ani"`, `"2. Budi"`, ... memakai `enumerate`.'],
    hints: ['`enumerate(nama, start=1)`'],
    starter: R`def daftar_bernomor(nama):
    return None`,
    ref: R`def daftar_bernomor(nama):
    hasil = []
    for i, n in enumerate(nama, start=1):
        hasil.append(f"{i}. {n}")
    return hasil`,
    tests: R`
@test("Kasus")
def _():
    assert daftar_bernomor(["Ani", "Budi"]) == ["1. Ani", "2. Budi"]
`,
    panduan: ['Unpacking di for.'],
  }),
  taskPy({
    id: 'py-l1l-3-2', title: 'Total belanja dengan zip',
    brief: ['`total_belanja(harga, jumlah)` → Σ harga × jumlah.'],
    hints: ['`for h, j in zip(harga, jumlah):`'],
    starter: R`def total_belanja(harga, jumlah):
    return None`,
    ref: R`def total_belanja(harga, jumlah):
    total = 0
    for h, j in zip(harga, jumlah):
        total += h * j
    return total`,
    tests: R`
@test("Kasus")
def _():
    assert total_belanja([1000, 2500, 500], [2, 1, 4]) == 6500
`,
    panduan: ['zip memasangkan.'],
  }),
  taskPy({
    id: 'py-l1l-3-3', title: 'Min dan maks sekaligus',
    brief: ['`min_maks(data)` → (min, max).'],
    hints: ['Kembalikan tuple.'],
    starter: R`def min_maks(data):
    return None`,
    ref: R`def min_maks(data):
    return min(data), max(data)`,
    tests: R`
@test("Kasus")
def _():
    kecil, besar = min_maks([4, -2, 9])
    assert (kecil, besar) == (-2, 9)
`,
    panduan: ['Pemanggil bisa unpacking.'],
  }),
  taskPy({
    id: 'py-l1l-3-4', title: 'Jarak dua titik',
    brief: ['`jarak(a, b)` untuk tuple (x, y).'],
    hints: ['Unpacking lalu `** 0.5`.'],
    starter: R`def jarak(a, b):
    return None`,
    ref: R`def jarak(a, b):
    x1, y1 = a
    x2, y2 = b
    return ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5`,
    tests: R`
@test("3-4-5")
def _():
    assert close(jarak((0, 0), (3, 4)), 5)
`,
    panduan: ['Pangkat 0.5 = akar.'],
  }),
  taskPy({
    id: 'py-l1l-3-5', title: 'Kenaikan harian',
    brief: ['`kenaikan(data)` → list selisih berurutan: [1, 3, 2] → [2, -1].'],
    hints: ['`zip(data, data[1:])`'],
    starter: R`def kenaikan(data):
    return None`,
    ref: R`def kenaikan(data):
    hasil = []
    for a, b in zip(data, data[1:]):
        hasil.append(b - a)
    return hasil`,
    tests: R`
@test("Kasus")
def _():
    assert kenaikan([1, 3, 2]) == [2, -1] and kenaikan([5]) == []
`,
    panduan: ['zip berhenti di deret terpendek.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Menyimpan pasangan key → value dengan `dict`.', 'Membaca aman dengan `.get()`.', 'Menghitung frekuensi.', 'Menelusuri `.items()`.'),
  kode('dict', R`kamus = {"1271": "Sibolga Lama", "1273": "Sibolga"}
print(kamus["1273"])
print(kamus.get("9999", "tidak dikenal"))
kamus["1275"] = "Medan"
for kode_w, nama in kamus.items():
    print(kode_w, nama)`),
  kode('Frekuensi', R`def frekuensi(teks):
    hitung = {}
    for kata in teks.split():
        hitung[kata] = hitung.get(kata, 0) + 1
    return hitung`),
  awas('`kamus[k]` untuk key yang tidak ada menghasilkan `KeyError`; `.get(k, bawaan)` lebih aman.'),
  ...ringkasan('`{key: value}`; akses `d[key]`; aman `d.get(key, bawaan)`.', 'Tambah/ubah: `d[key] = value`.', '`.items()`, `.keys()`, `.values()`.', 'Frekuensi: `d[k] = d.get(k, 0) + 1`.'),
];

const T4: Task[] = [
  taskPy({
    id: 'py-l1l-4-1', title: 'Nama wilayah', minutes: 5,
    brief: ['`nama_wilayah(kamus, kode)`: nama atau `"tidak dikenal"`.'],
    hints: ['`.get()`'],
    starter: R`def nama_wilayah(kamus, kode):
    return kamus[kode]`,
    ref: R`def nama_wilayah(kamus, kode):
    return kamus.get(kode, "tidak dikenal")`,
    tests: R`
@test("Kasus")
def _():
    k = {"1273": "Sibolga"}
    assert nama_wilayah(k, "1273") == "Sibolga" and nama_wilayah(k, "0") == "tidak dikenal"
`,
    panduan: ['Nilai bawaan di argument kedua.'],
  }),
  taskPy({
    id: 'py-l1l-4-2', title: 'Frekuensi kata',
    brief: ['`frekuensi(teks)`: kata (huruf kecil) → jumlah.'],
    hints: ['`teks.lower().split()`'],
    starter: R`def frekuensi(teks):
    return None`,
    ref: R`def frekuensi(teks):
    hitung = {}
    for kata in teks.lower().split():
        hitung[kata] = hitung.get(kata, 0) + 1
    return hitung`,
    tests: R`
@test("Kasus")
def _():
    assert frekuensi("Data data Sensus data") == {"data": 3, "sensus": 1}
`,
    panduan: ['`.split()` memecah per spasi.'],
  }),
  taskPy({
    id: 'py-l1l-4-3', title: 'Total per kategori',
    brief: ['`total_per(data)` untuk list tuple (kategori, nilai) → dict.'],
    hints: ['`for kat, n in data:`'],
    starter: R`def total_per(data):
    return None`,
    ref: R`def total_per(data):
    total = {}
    for kat, n in data:
        total[kat] = total.get(kat, 0) + n
    return total`,
    tests: R`
@test("Kasus")
def _():
    assert total_per([("kopi", 3), ("teh", 2), ("kopi", 5)]) == {"kopi": 8, "teh": 2}
`,
    panduan: ['Pola frekuensi dengan nilai.'],
  }),
  taskPy({
    id: 'py-l1l-4-4', title: 'Kategori terbanyak',
    brief: ['`terbanyak(hitung)`: key dengan value terbesar; seri → key terkecil alfabet; dict kosong → None.'],
    hints: ['Telusuri `sorted(hitung.items())` agar seri otomatis memilih yang lebih kecil.'],
    starter: R`def terbanyak(hitung):
    return None`,
    ref: R`def terbanyak(hitung):
    terbaik = None
    for k, v in sorted(hitung.items()):
        if terbaik is None or v > hitung[terbaik]:
            terbaik = k
    return terbaik`,
    tests: R`
@test("Kasus")
def _():
    assert terbanyak({"teh": 2, "kopi": 8}) == "kopi"
    assert terbanyak({"b": 3, "a": 3}) == "a" and terbanyak({}) is None
`,
    panduan: ['`>` (bukan `>=`) menjaga yang pertama saat seri.'],
  }),
  taskPy({
    id: 'py-l1l-4-5', title: 'Update stok',
    brief: ['`ambil_stok(stok, barang, n)` → sisa; `"barang tidak ada"` atau `"stok kurang"` sebagai teks error yang dikembalikan.'],
    hints: ['`if barang not in stok:`'],
    starter: R`def ambil_stok(stok, barang, n):
    return None`,
    ref: R`def ambil_stok(stok, barang, n):
    if barang not in stok:
        return "barang tidak ada"
    if stok[barang] < n:
        return "stok kurang"
    stok[barang] -= n
    return stok[barang]`,
    tests: R`
@test("Kasus")
def _():
    s = {"tinta": 5}
    assert ambil_stok(s, "tinta", 2) == 3 and s["tinta"] == 3
    assert ambil_stok(s, "tinta", 9) == "stok kurang" and ambil_stok(s, "kertas", 1) == "barang tidak ada"
`,
    panduan: ['dict diubah di tempat.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Menyimpan nilai unik dengan `set`.', 'Method teks paling sering: `strip`, `lower`, `upper`, `title`, `split`, `join`, `replace`, `startswith`.'),
  kode('set', R`kode = {1, 2, 3, 2}
print(kode)
a = {1, 2, 3}
b = {2, 3, 4}
print(a & b, a | b, a - b)`),
  tabel(['Method teks', 'Hasil'], ['`"  a ".strip()`', '`"a"`'], ['`"Bps".lower()` / `.upper()`', '`"bps"` / `"BPS"`'], ['`"budi santoso".title()`', '`"Budi Santoso"`'], ['`"a b  c".split()`', '`["a", "b", "c"]`'], ['`"a;b".split(";")`', '`["a", "b"]`'], ['`", ".join(["a", "b"])`', '`"a, b"`'], ['`"data".replace("a", "o")`', '`"doto"`'], ['`"1273".startswith("12")`', '`True`']),
  p('Teks di Python juga immutable: method teks selalu mengembalikan teks **baru**, aslinya tidak berubah.'),
  gaya(['startswith'], 'Gunakan `startswith`/`endswith` alih-alih slicing untuk memeriksa awalan.', R`if kode[:2] == "12":`, R`if kode.startswith("12"):`),
  ...ringkasan('`set` tanpa duplikat; `&`, `|`, `-`.', 'Method teks mengembalikan teks baru.', '`split` memecah, `join` menyambung.'),
];

const T5: Task[] = [
  taskPy({
    id: 'py-l1l-5-1', title: 'Ada duplikat?', minutes: 5,
    brief: ['`ada_duplikat(data)` memakai `set`.'],
    hints: ['`len(set(data)) < len(data)`'],
    starter: R`def ada_duplikat(data):
    return None`,
    ref: R`def ada_duplikat(data):
    return len(set(data)) < len(data)`,
    tests: R`
@test("Kasus")
def _():
    assert ada_duplikat([1, 2, 2]) and not ada_duplikat([1, 2, 3])
`,
    panduan: ['Set membuang duplikat.'],
  }),
  taskPy({
    id: 'py-l1l-5-2', title: 'Rapikan nama',
    brief: ['`rapikan(nama)`: buang spasi tepi dan spasi ganda, huruf awal kata besar.'],
    hints: ['`" ".join(nama.split()).title()`'],
    starter: R`def rapikan(nama):
    return nama`,
    ref: R`def rapikan(nama):
    return " ".join(nama.split()).title()`,
    tests: R`
@test("Kasus")
def _():
    assert rapikan("  bUDI   santoso ") == "Budi Santoso" and rapikan("   ") == ""
`,
    panduan: ['split tanpa argument membuang spasi berlebih.'],
  }),
  taskPy({
    id: 'py-l1l-5-3', title: 'Responden di dua survei',
    brief: ['`di_keduanya(a, b)`: id yang ada di kedua list, terurut.'],
    hints: ['`sorted(set(a) & set(b))`'],
    starter: R`def di_keduanya(a, b):
    return None`,
    ref: R`def di_keduanya(a, b):
    return sorted(set(a) & set(b))`,
    tests: R`
@test("Kasus")
def _():
    assert di_keduanya([5, 1, 3, 3], [3, 5, 7]) == [3, 5]
`,
    panduan: ['Irisan set.'],
  }),
  taskPy({
    id: 'py-l1l-5-4', title: 'Parse CSV satu baris',
    brief: ['`baca_baris(baris)`: `"1273; Sibolga ;91000"` → (1273, "Sibolga", 91000).'],
    hints: ['`split(";")` lalu `strip()` dan `int()`.'],
    starter: R`def baca_baris(baris):
    return None`,
    ref: R`def baca_baris(baris):
    kode, nama, penduduk = baris.split(";")
    return int(kode), nama.strip(), int(penduduk)`,
    tests: R`
@test("Kasus")
def _():
    assert baca_baris("1273; Sibolga ;91000") == (1273, "Sibolga", 91000)
`,
    panduan: ['Unpacking hasil split.'],
  }),
  taskPy({
    id: 'py-l1l-5-5', title: 'Tugas modul: rekap nilai kelas', minutes: 25, tugas: true,
    kasus: 'Data nilai satu kelas berupa teks `"nama:nilai"` dipisah koma.',
    brief: ['`baca(teks)` → dict nama (rapi, title case) → nilai (int).', '`statistik(nilai)` → (terendah, tertinggi, rata-rata).', '`rekap(teks)` → `"5 siswa, rata 79.6, terendah 60, tertinggi 95 (Budi)"`; seri tertinggi → nama terkecil alfabet.'],
    hints: ['`for bagian in teks.split(","):` lalu `nama, n = bagian.split(":")`', 'Gunakan `.values()` untuk statistik.'],
    starter: R`def baca(teks):
    return {}


def statistik(nilai):
    return 0, 0, 0


def rekap(teks):
    return ""`,
    ref: R`def baca(teks):
    data = {}
    for bagian in teks.split(","):
        nama, n = bagian.split(":")
        data[nama.strip().title()] = int(n)
    return data


def statistik(nilai):
    return min(nilai), max(nilai), sum(nilai) / len(nilai)


def rekap(teks):
    data = baca(teks)
    rendah, tinggi, rata = statistik(list(data.values()))
    terbaik = None
    for nama in sorted(data):
        if data[nama] == tinggi and terbaik is None:
            terbaik = nama
    jumlah = len(data)
    return (
        f"{jumlah} siswa, rata {rata:.1f}, "
        f"terendah {rendah}, tertinggi {tinggi} ({terbaik})"
    )`,
    tests: R`
@test("Baca")
def _():
    assert baca(" ani :80, BUDI:95") == {"Ani": 80, "Budi": 95}


@test("Statistik")
def _():
    r, t, m = statistik([80, 95, 60, 88, 75])
    assert (r, t) == (60, 95) and close(m, 79.6)


@test("Rekap")
def _():
    teks = "ani:80, budi:95, cici:60, dodi:88, eka:75"
    assert rekap(teks) == "5 siswa, rata 79.6, terendah 60, tertinggi 95 (Budi)"
    assert rekap("b:90,a:90").endswith("(A)")
`,
    panduan: ['`baca` dulu, uji dengan print.', '`list(d.values())` mengambil nilai.', 'Telusuri nama terurut untuk aturan seri.'],
  }),
];

export const PY_L1_KOLEKSI = modulTask({
  id: 'py-koleksi', bahasa: 'python', level: 1, track: 'fondasi',
  judul: 'Koleksi & teks: list, tuple, dict, set',
  ringkas: 'list dan method-nya, slicing dan sorting, tuple dengan enumerate dan zip, dict dan frekuensi, set, serta method teks. Setiap materi punya 5 task.',
  ujian: [
    { tanya: '`data[-1]` mengambil…', opsi: ['Element pertama', 'Element terakhir', 'Error', 'Panjang list'], jawab: 1, alasan: 'Index negatif dihitung dari belakang.' },
    { tanya: '`[10, 20, 30, 40][1:3]` adalah…', opsi: ['[10, 20, 30]', '[20, 30]', '[20, 30, 40]', '[10, 20]'], jawab: 1, alasan: 'Index 1 sampai sebelum 3.' },
    { tanya: 'Apa isi `h` setelah `h = data.sort()`?', opsi: ['List terurut', 'None', 'Error', 'Salinan list'], jawab: 1, alasan: '`.sort()` mengubah di tempat dan mengembalikan None.' },
    { tanya: 'Beda tuple dan list?', opsi: ['Tidak ada', 'Tuple tidak bisa diubah', 'Tuple hanya untuk angka', 'List lebih lambat selalu'], jawab: 1, alasan: 'Tuple immutable.' },
    { tanya: '`enumerate(["a", "b"], start=1)` menghasilkan…', opsi: ['(0, "a"), (1, "b")', '(1, "a"), (2, "b")', '"a", "b"', '1, 2'], jawab: 1, alasan: 'Pasangan (index, nilai) mulai 1.' },
    { tanya: '`d.get("x", 0)` bila "x" tidak ada mengembalikan…', opsi: ['KeyError', '0', 'None', '"x"'], jawab: 1, alasan: 'Nilai bawaan.' },
    { tanya: '`{1, 2, 2, 3}` berisi…', opsi: ['1, 2, 2, 3', '1, 2, 3', 'Error', '2'], jawab: 1, alasan: 'Set tanpa duplikat.' },
    { tanya: '`", ".join(["a", "b"])` menghasilkan…', opsi: ['["a, b"]', '"a, b"', '"ab"', 'Error'], jawab: 1, alasan: 'join menyambung dengan pemisah.' },
    { tanya: 'Setelah `t = "data"; t.upper()`, nilai t adalah…', opsi: ['"DATA"', '"data"', 'None', 'Error'], jawab: 1, alasan: 'Teks immutable; method mengembalikan teks baru.' },
    { tanya: '`"a b  c".split()` menghasilkan…', opsi: ['["a", "b", "", "c"]', '["a", "b", "c"]', '["a b  c"]', 'Error'], jawab: 1, alasan: 'Tanpa argument, spasi berlebih diabaikan.' },
  ],
}, [
  { id: 'py-l1l-m1', judul: 'list', ringkas: 'Daftar yang bisa diubah.', ajarkan: ['list[]', '[i]', '.append', '.insert', '.pop', '.remove'], materi: M1, task: T1 },
  { id: 'py-l1l-m2', judul: 'Slicing & sorting', ringkas: 'Memotong dan mengurutkan.', ajarkan: ['slice', 'sorted', '.sort', 'sum', 'max', 'min', '.lower'], materi: M2, task: T2 },
  { id: 'py-l1l-m3', judul: 'tuple, enumerate & zip', ringkas: 'Paket tetap dan penelusuran berpasangan.', ajarkan: ['enumerate', 'zip'], materi: M3, task: T3 },
  { id: 'py-l1l-m4', judul: 'dict', ringkas: 'key → value dan frekuensi.', ajarkan: ['dict{}', '.get', '.items', '.keys', '.values', '.split'], materi: M4, task: T4 },
  { id: 'py-l1l-m5', judul: 'set & method teks', ringkas: 'Nilai unik dan mengolah teks.', ajarkan: ['set', 'set{}', '.strip', '.upper', '.title', '.join', '.replace', '.startswith', '.endswith', 'list'], materi: M5, task: T5 },
]);
