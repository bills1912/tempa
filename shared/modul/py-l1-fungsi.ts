/** Modul Belajar Python — Level 1 (Pemula), modul 2: function. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { awas, gaya, h, info, kode, langkah, p, ringkasan, tujuan } from './penjelasan/bantu.ts';
import { taskPy } from './py-bantu.ts';
import { modulTask, type Task } from './tipe.ts';

const R = String.raw;

const M1: BlokMateri[] = [
  ...tujuan('Membuat function sendiri dengan `def`.', 'Memanggil function dan memahami alur eksekusi.', 'Menulis function sesuai PEP 8: snake_case dan dua baris kosong.'),
  h('Mengapa function?'),
  p('Function memberi nama pada sekumpulan perintah. Ditulis sekali, dipanggil berkali-kali. Bila suatu hari isinya perlu diubah, cukup ubah di satu tempat. Nama function yang baik juga menjelaskan maksud kode: `cetak_kop_surat()` langsung terbaca, sedangkan lima baris `print` harus dibaca satu per satu.'),
  kode('Function pertama', R`def garis():
    print("-" * 20)


garis()
print("LAPORAN BULANAN")
garis()`),
  langkah('`def` adalah keyword untuk mendefinisikan function, diikuti nama, tanda kurung, dan titik dua.', 'Isi function (**body**) ditulis menjorok 4 spasi. Indentasi inilah yang menandai mana yang termasuk function.', 'Definisi tidak menjalankan apa pun. Body baru dijalankan saat function **dipanggil**: `garis()`.', 'Setelah body selesai, program kembali ke baris sesudah pemanggilan.'),
  awas('Berbeda dengan Rust, di Python function harus **didefinisikan sebelum dipanggil** saat program berjalan. Memanggil `garis()` di atas `def garis():` menghasilkan `NameError`.'),
  gaya(['baris_kosong', 'nama_fungsi'], 'Definisi function di tingkat atas dipisah dua baris kosong dari kode lain. Nama function snake_case.', R`def CetakJudul():
    print("A")
CetakJudul()`, R`def cetak_judul():
    print("A")


cetak_judul()`),
  h('Function memanggil function'),
  kode('Bertingkat', R`def garis():
    print("=" * 20)


def kop():
    garis()
    print("BPS KOTA SIBOLGA")
    garis()


kop()`),
  ...ringkasan('`def nama():` lalu body menjorok 4 spasi.', 'Panggil dengan `nama()` setelah definisi.', 'Dua baris kosong sebelum dan sesudah definisi tingkat atas.'),
];

const T1: Task[] = [
  taskPy({
    id: 'py-l1f-1-1', title: 'Garis pemisah', minutes: 5,
    brief: ['Buat function `garis()` yang mencetak 20 tanda `-`. Panggil, cetak `RINGKASAN`, panggil lagi.'],
    hints: ['`print("-" * 20)` di dalam function.'],
    ref: R`def garis():
    print("-" * 20)


garis()
print("RINGKASAN")
garis()`,
    keluaran: '--------------------\nRINGKASAN\n--------------------',
    wajib: [[R`^def garis\(\):`, 'Ada `def garis():`'], [R`garis\(\)[\s\S]*garis\(\)[\s\S]*garis\(\)`, 'Function dipanggil dua kali']],
    panduan: ['Definisi di atas, pemanggilan di bawah.', 'Dua baris kosong setelah definisi.'],
  }),
  taskPy({
    id: 'py-l1f-1-2', title: 'Dua sapaan',
    brief: ['Buat `salam_pagi()` dan `salam_malam()`. Panggil `salam_malam` dulu, lalu `salam_pagi`.'],
    hints: ['Urutan output mengikuti urutan pemanggilan.'],
    ref: R`def salam_pagi():
    print("Selamat pagi, semangat bekerja!")


def salam_malam():
    print("Selamat malam, waktunya istirahat.")


salam_malam()
salam_pagi()`,
    keluaran: 'Selamat malam, waktunya istirahat.\nSelamat pagi, semangat bekerja!',
    wajib: [[R`^def salam_pagi\(`, 'Ada `salam_pagi`'], [R`^def salam_malam\(`, 'Ada `salam_malam`']],
    panduan: ['Dua definisi, dua pemanggilan.'],
  }),
  taskPy({
    id: 'py-l1f-1-3', title: 'Reff lagu',
    brief: ['Function `reff()` mencetak dua baris. Cetak `Bait 1`, panggil reff, `Bait 2`, panggil reff.'],
    hints: ['Body boleh beberapa baris.'],
    ref: R`def reff():
    print("Ayo belajar, jangan menyerah,")
    print("sedikit demi sedikit pasti bisa!")


print("Bait 1")
reff()
print("Bait 2")
reff()`,
    keluaran: 'Bait 1\nAyo belajar, jangan menyerah,\nsedikit demi sedikit pasti bisa!\nBait 2\nAyo belajar, jangan menyerah,\nsedikit demi sedikit pasti bisa!',
    wajib: [[R`^def reff\(`, 'Ada `reff`']],
    panduan: ['Selang-seling print dan pemanggilan.'],
  }),
  taskPy({
    id: 'py-l1f-1-4', title: 'Kop surat bertingkat',
    brief: ['`garis()` mencetak 20 `=`. `kop()` memanggil garis, mencetak dua baris instansi, memanggil garis. Program memanggil `kop()` lalu mencetak nomor surat.'],
    hints: ['`kop` memanggil `garis()` di dalam body.'],
    ref: R`def garis():
    print("=" * 20)


def kop():
    garis()
    print("BADAN PUSAT STATISTIK")
    print("KOTA SIBOLGA")
    garis()


kop()
print("Nomor: 001/2026")`,
    keluaran: '====================\nBADAN PUSAT STATISTIK\nKOTA SIBOLGA\n====================\nNomor: 001/2026',
    wajib: [[R`def kop\(\):\n\s+garis\(\)`, '`kop` memanggil `garis()`']],
    panduan: ['Definisikan `garis` dulu.'],
  }),
  taskPy({
    id: 'py-l1f-1-5', title: 'Perbaiki urutan & nama',
    brief: ['Program awal memanggil function sebelum didefinisikan dan memakai nama CamelCase. Perbaiki: definisi `cetak_judul()` di atas, panggil sesudahnya.'],
    hints: ['NameError: name is not defined.'],
    starter: R`CetakJudul()


def CetakJudul():
    print("DAFTAR HADIR")


print("1. Ani")`,
    ref: R`def cetak_judul():
    print("DAFTAR HADIR")


cetak_judul()
print("1. Ani")`,
    keluaran: 'DAFTAR HADIR\n1. Ani',
    wajib: [[R`^def cetak_judul\(`, 'Nama `cetak_judul`']],
    panduan: ['Definisi dulu, panggil kemudian.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Mengirim data ke function lewat parameter.', 'Membedakan parameter dan argument.', 'Memakai keyword argument dan default value.'),
  h('Parameter'),
  kode('Parameter', R`def sapa(nama):
    print(f"Halo, {nama}!")


sapa("Ani")
sapa("Budi")`),
  p('`nama` di definisi adalah **parameter**; `"Ani"` saat pemanggilan adalah **argument**. Parameter bertindak seperti variable yang isinya ditentukan pemanggil.'),
  kode('Beberapa parameter', R`def cetak_luas(panjang, lebar):
    luas = panjang * lebar
    print(f"{panjang} x {lebar} = {luas}")


cetak_luas(4, 5)
cetak_luas(lebar=3, panjang=10)`),
  p('Argument dicocokkan berdasarkan **urutan** (positional), atau berdasarkan **nama** (keyword argument) seperti `lebar=3`. Keyword argument membuat pemanggilan lebih jelas dan urutannya bebas.'),
  h('Default value'),
  kode('Default', R`def sapa(nama, salam="Halo"):
    print(f"{salam}, {nama}!")


sapa("Ani")
sapa("Budi", "Selamat pagi")`),
  p('Parameter dengan default value boleh tidak diisi. Parameter tanpa default harus ditulis lebih dulu.'),
  info('Type hint seperti `def sapa(nama: str):` boleh ditulis untuk dokumentasi; Python tidak memaksakannya saat runtime. Tempa memakainya di modul lanjutan.'),
  ...ringkasan('Parameter di definisi, argument saat memanggil.', 'Positional (urutan) atau keyword (nama).', 'Default value: `def f(x, y=1)`.'),
];

const T2: Task[] = [
  taskPy({
    id: 'py-l1f-2-1', title: 'Menyapa banyak orang', minutes: 5,
    brief: ['`sapa(nama)` mencetak `Selamat datang, <nama>!`. Panggil untuk Ani, Budi, Cici.'],
    hints: ['f-string di dalam function.'],
    ref: R`def sapa(nama):
    print(f"Selamat datang, {nama}!")


sapa("Ani")
sapa("Budi")
sapa("Cici")`,
    keluaran: 'Selamat datang, Ani!\nSelamat datang, Budi!\nSelamat datang, Cici!',
    wajib: [[R`^def sapa\(nama\):`, 'Ada `def sapa(nama):`']],
    panduan: ['Satu parameter.'],
  }),
  taskPy({
    id: 'py-l1f-2-2', title: 'Luas ruangan',
    brief: ['`cetak_luas(nama, panjang, lebar)` mencetak `<nama>: <luas> m2`. Panggil tiga kali.'],
    hints: ['Hitung di dalam function.'],
    ref: R`def cetak_luas(nama, panjang, lebar):
    luas = panjang * lebar
    print(f"{nama}: {luas} m2")


cetak_luas("Ruang rapat", 8, 6)
cetak_luas("Ruang kerja", 12, 10)
cetak_luas("Gudang", 5, 4)`,
    keluaran: 'Ruang rapat: 48 m2\nRuang kerja: 120 m2\nGudang: 20 m2',
    wajib: [[R`^def cetak_luas\(`, 'Ada `cetak_luas`']],
    panduan: ['Tiga parameter.'],
  }),
  taskPy({
    id: 'py-l1f-2-3', title: 'Keyword argument',
    brief: ['`cetak_stok(barang, jumlah)` mencetak `Stok <barang>: <jumlah>`. Panggil sekali secara positional (`"Kertas", 25`) dan sekali dengan keyword argument dalam urutan terbalik (`jumlah=4, barang="Tinta"`).'],
    hints: ['`cetak_stok(jumlah=4, barang="Tinta")`'],
    ref: R`def cetak_stok(barang, jumlah):
    print(f"Stok {barang}: {jumlah}")


cetak_stok("Kertas", 25)
cetak_stok(jumlah=4, barang="Tinta")`,
    keluaran: 'Stok Kertas: 25\nStok Tinta: 4',
    wajib: [[R`cetak_stok\(jumlah\s*=`, 'Memakai keyword argument']],
    panduan: ['Keyword argument tidak bergantung urutan.'],
  }),
  taskPy({
    id: 'py-l1f-2-4', title: 'Default value',
    brief: ['`sapa(nama, salam="Halo")`. Panggil `sapa("Ani")` dan `sapa("Budi", "Selamat malam")`.'],
    hints: ['`def sapa(nama, salam="Halo"):`'],
    ref: R`def sapa(nama, salam="Halo"):
    print(f"{salam}, {nama}!")


sapa("Ani")
sapa("Budi", "Selamat malam")`,
    keluaran: 'Halo, Ani!\nSelamat malam, Budi!',
    wajib: [[R`salam\s*=\s*"Halo"`, 'Default value `"Halo"`']],
    panduan: ['Parameter default di belakang.'],
  }),
  taskPy({
    id: 'py-l1f-2-5', title: 'Baris tabel',
    brief: ['`baris(no, wilayah, usaha)` mencetak `<no>. <wilayah> - <usaha> usaha`. Cetak judul lalu tiga baris.'],
    hints: ['Satu print per pemanggilan.'],
    ref: R`def baris(no, wilayah, usaha):
    print(f"{no}. {wilayah} - {usaha} usaha")


print("Rekap SE2026")
baris(1, "Sibolga Utara", 1250)
baris(2, "Sibolga Kota", 980)
baris(3, "Sibolga Selatan", 1430)`,
    keluaran: 'Rekap SE2026\n1. Sibolga Utara - 1250 usaha\n2. Sibolga Kota - 980 usaha\n3. Sibolga Selatan - 1430 usaha',
    wajib: [[R`^def baris\(`, 'Ada `baris`']],
    panduan: ['Tiga parameter.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Mengembalikan nilai dengan `return`.', 'Membedakan function yang mencetak dan yang mengembalikan.', 'Memahami cara Tempa menguji function.'),
  h('return'),
  kode('return', R`def kuadrat(x):
    return x * x


a = kuadrat(4)
print(a)
print(kuadrat(3) + kuadrat(4))`),
  langkah('`return nilai` menghentikan function dan menyerahkan nilai ke pemanggil.', 'Pemanggilan `kuadrat(4)` lalu bernilai 16 dan bisa disimpan atau dihitung lebih lanjut.', 'Function tanpa `return` mengembalikan `None`.'),
  awas('Mencetak bukan mengembalikan. `print(x * x)` di dalam function hanya menampilkan; pemanggil tidak bisa memakai nilainya, dan `a = kuadrat(4)` akan berisi `None`.'),
  h('Cara Tempa menguji function'),
  p('Mulai materi ini, task memanggil function-mu dengan berbagai argument dan memeriksa nilai yang dikembalikan. Pesan gagal menunjukkan nilai yang diharapkan dan nilai dari function-mu. Starter berisi `return None` atau `pass` agar kode bisa dijalankan; ganti dengan jawabanmu.'),
  ...ringkasan('`return nilai` mengembalikan hasil.', 'Tanpa return, hasilnya `None`.', 'Function yang baik mengembalikan nilai; pencetakan dilakukan di luar.'),
];

const tes = (s: string) => s;

const T3: Task[] = [
  taskPy({
    id: 'py-l1f-3-1', title: 'Kuadrat', minutes: 5,
    brief: ['Lengkapi `kuadrat(x)`.'],
    hints: ['`return x * x`'],
    starter: R`def kuadrat(x):
    return None`,
    ref: R`def kuadrat(x):
    return x * x`,
    tests: tes(R`
@test("kuadrat(4) = 16")
def _():
    assert kuadrat(4) == 16


@test("kuadrat(-3) = 9")
def _():
    assert kuadrat(-3) == 9
`),
    panduan: ['Ganti `None` dengan perhitungan.'],
  }),
  taskPy({
    id: 'py-l1f-3-2', title: 'Total harga',
    brief: ['Lengkapi `total_harga(harga, jumlah, ongkir)`.'],
    hints: ['`return harga * jumlah + ongkir`'],
    starter: R`def total_harga(harga, jumlah, ongkir):
    return None`,
    ref: R`def total_harga(harga, jumlah, ongkir):
    return harga * jumlah + ongkir`,
    tests: R`
@test("Tiga buku")
def _():
    assert total_harga(45000, 3, 10000) == 145000


@test("Tanpa membeli")
def _():
    assert total_harga(5000, 0, 9000) == 9000
`,
    panduan: ['Satu baris return.'],
  }),
  taskPy({
    id: 'py-l1f-3-3', title: 'Rata-rata',
    brief: ['Lengkapi `rata_rata(a, b, c)`.'],
    hints: ['Tanda kurung.'],
    starter: R`def rata_rata(a, b, c):
    return None`,
    ref: R`def rata_rata(a, b, c):
    return (a + b + c) / 3`,
    tests: R`
@test("80, 90, 100")
def _():
    assert close(rata_rata(80, 90, 100), 90)


@test("Desimal")
def _():
    assert close(rata_rata(1, 2, 2), 5 / 3)
`,
    panduan: ['`close` di test membandingkan float dengan toleransi.'],
  }),
  taskPy({
    id: 'py-l1f-3-4', title: 'Durasi dalam detik',
    brief: ['Lengkapi `ke_detik(jam, menit, detik)`.'],
    hints: ['`jam * 3600 + menit * 60 + detik`'],
    starter: R`def ke_detik(jam, menit, detik):
    return None`,
    ref: R`def ke_detik(jam, menit, detik):
    return jam * 3600 + menit * 60 + detik`,
    tests: R`
@test("1:02:05")
def _():
    assert ke_detik(1, 2, 5) == 3725


@test("Sehari")
def _():
    assert ke_detik(24, 0, 0) == 86400
`,
    panduan: ['Kalikan dengan faktornya.'],
  }),
  taskPy({
    id: 'py-l1f-3-5', title: 'Perbaiki: print bukan return',
    brief: ['`luas(p, l)` mencetak hasil, bukan mengembalikannya, sehingga test gagal. Perbaiki.'],
    hints: ['Ganti `print(...)` dengan `return ...`.'],
    starter: R`def luas(p, l):
    print(p * l)`,
    ref: R`def luas(p, l):
    return p * l`,
    tests: R`
@test("Luas dikembalikan")
def _():
    assert luas(4, 2.5) == 10
`,
    panduan: ['Nilai yang dicetak tidak bisa dipakai pemanggil.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Menulis function dengan beberapa langkah.', 'Function memanggil function.', 'Menulis docstring.'),
  h('Beberapa langkah'),
  kode('Langkah demi langkah', R`def harga_akhir(harga, diskon_persen):
    potongan = harga * diskon_persen / 100
    setelah_diskon = harga - potongan
    pajak = setelah_diskon * 0.11
    return setelah_diskon + pajak`),
  p('Variable di dalam function adalah **local variable**: hanya hidup selama function berjalan dan tidak terlihat dari luar. Ini menjaga function tetap mandiri.'),
  h('Function memanggil function'),
  kode('Menyusun function kecil', R`def luas_persegi(sisi):
    return sisi * sisi


def luas_dua_persegi(a, b):
    return luas_persegi(a) + luas_persegi(b)`),
  h('Docstring'),
  kode('Docstring', R`def bmi(berat_kg, tinggi_cm):
    """Hitung indeks massa tubuh dari berat (kg) dan tinggi (cm)."""
    tinggi_m = tinggi_cm / 100
    return berat_kg / tinggi_m ** 2`),
  gaya(['docstring'], 'Docstring ditulis dengan tiga kutip ganda tepat di bawah `def`, menjelaskan apa yang dilakukan function.', R`def f(x):
    # menghitung sesuatu
    return x`, R`def f(x):
    """Kembalikan x apa adanya."""
    return x`),
  ...ringkasan('Variable di dalam function bersifat local.', 'Function kecil yang saling memanggil lebih mudah diuji.', 'Docstring `"""..."""` di baris pertama body.'),
];

const T4: Task[] = [
  taskPy({
    id: 'py-l1f-4-1', title: 'Harga setelah diskon', minutes: 6,
    brief: ['Lengkapi `harga_diskon(harga, persen)` dengan variable bantu `potongan`.'],
    hints: ['`potongan = harga * persen / 100`'],
    starter: R`def harga_diskon(harga, persen):
    return None`,
    ref: R`def harga_diskon(harga, persen):
    potongan = harga * persen / 100
    return harga - potongan`,
    tests: R`
@test("Diskon 20%")
def _():
    assert close(harga_diskon(50000, 20), 40000)


@test("Tanpa diskon")
def _():
    assert close(harga_diskon(12500, 0), 12500)
`,
    panduan: ['Dua baris.'],
  }),
  taskPy({
    id: 'py-l1f-4-2', title: 'BMI dengan docstring',
    brief: ['Lengkapi `bmi(berat_kg, tinggi_cm)` beserta docstring.'],
    hints: ['Ubah cm ke meter dulu.'],
    starter: R`def bmi(berat_kg, tinggi_cm):
    return None`,
    ref: R`def bmi(berat_kg, tinggi_cm):
    """Hitung BMI dari berat (kg) dan tinggi (cm)."""
    tinggi_m = tinggi_cm / 100
    return berat_kg / tinggi_m ** 2`,
    wajib: [[R`def bmi\([^)]*\):\n\s+"""`, 'Ada docstring']],
    tests: R`
@test("70 kg, 175 cm")
def _():
    assert close(bmi(70, 175), 22.857142857142858)
`,
    panduan: ['Docstring di baris pertama body.'],
  }),
  taskPy({
    id: 'py-l1f-4-3', title: 'Function memakai function',
    brief: ['Lengkapi `keliling_persegi(sisi)` dan `total_pagar(a, b)` yang memanggil `keliling_persegi`.'],
    hints: ['`return keliling_persegi(a) + keliling_persegi(b)`'],
    starter: R`def keliling_persegi(sisi):
    return None


def total_pagar(a, b):
    return None`,
    ref: R`def keliling_persegi(sisi):
    return 4 * sisi


def total_pagar(a, b):
    return keliling_persegi(a) + keliling_persegi(b)`,
    wajib: [[R`def total_pagar[\s\S]*keliling_persegi\(`, '`total_pagar` memanggil `keliling_persegi`']],
    tests: R`
@test("Keliling")
def _():
    assert keliling_persegi(5) == 20


@test("Dua kebun")
def _():
    assert total_pagar(5, 10) == 60
`,
    panduan: ['Isi function kecil dulu.'],
  }),
  taskPy({
    id: 'py-l1f-4-4', title: 'Persentase',
    brief: ['Lengkapi `persen(bagian, total)` → bagian/total × 100.'],
    hints: ['Hasil `/` sudah float.'],
    starter: R`def persen(bagian, total):
    return None`,
    ref: R`def persen(bagian, total):
    return bagian / total * 100`,
    tests: R`
@test("347 dari 500")
def _():
    assert close(persen(347, 500), 69.4)
`,
    panduan: ['Satu expression.'],
  }),
  taskPy({
    id: 'py-l1f-4-5', title: 'Teks dari function',
    brief: ['Lengkapi `kartu(nama, umur)` yang **mengembalikan** `"Nama: <nama> | Umur: <umur> tahun"`.'],
    hints: ['`return f"..."`'],
    starter: R`def kartu(nama, umur):
    return ""`,
    ref: R`def kartu(nama, umur):
    return f"Nama: {nama} | Umur: {umur} tahun"`,
    tests: R`
@test("Ani")
def _():
    assert kartu("Ani", 20) == "Nama: Ani | Umur: 20 tahun"
`,
    panduan: ['f-string juga bisa dikembalikan.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Mengembalikan beberapa nilai sekaligus.', 'Memahami scope: local dan global.', 'Menyatukan function dalam tugas.'),
  h('Mengembalikan beberapa nilai'),
  kode('Tuple', R`def bagi_sisa(a, b):
    return a // b, a % b


hasil, sisa = bagi_sisa(17, 5)
print(hasil, sisa)`),
  p('`return a // b, a % b` sebenarnya mengembalikan satu **tuple** berisi dua nilai, yang bisa langsung dibongkar ke dua variable, sama seperti swap di modul sebelumnya.'),
  h('Scope'),
  p('Variable yang dibuat di dalam function adalah **local**; variable di luar semua function adalah **global**. Function boleh **membaca** variable global (misalnya constant), tetapi mengubahnya dari dalam function membuat kode sulit dilacak. Praktik yang baik: kirim data lewat parameter, terima hasil lewat return.'),
  kode('Local vs global', R`PPN = 0.11


def dengan_pajak(harga):
    pajak = harga * PPN
    return harga + pajak


print(dengan_pajak(100))`),
  ...ringkasan('`return a, b` mengembalikan tuple.', 'Local hidup di dalam function; global di tingkat module.', 'Baca constant global boleh; ubah global sebaiknya dihindari.'),
];

const T5: Task[] = [
  taskPy({
    id: 'py-l1f-5-1', title: 'Hasil bagi dan sisa', minutes: 5,
    brief: ['Lengkapi `bagi_sisa(a, b)` → (hasil bagi, sisa).'],
    hints: ['`return a // b, a % b`'],
    starter: R`def bagi_sisa(a, b):
    return None`,
    ref: R`def bagi_sisa(a, b):
    return a // b, a % b`,
    tests: R`
@test("17 dan 5")
def _():
    assert bagi_sisa(17, 5) == (3, 2)
`,
    panduan: ['Dua nilai dipisah koma.'],
  }),
  taskPy({
    id: 'py-l1f-5-2', title: 'Jam, menit, detik',
    brief: ['Lengkapi `pecah(total)` → (jam, menit, detik).'],
    hints: ['Tiga variable bantu.'],
    starter: R`def pecah(total):
    return None`,
    ref: R`def pecah(total):
    jam = total // 3600
    menit = total % 3600 // 60
    detik = total % 60
    return jam, menit, detik`,
    tests: R`
@test("3725")
def _():
    assert pecah(3725) == (1, 2, 5)
`,
    panduan: ['Kembalikan tiga nilai.'],
  }),
  taskPy({
    id: 'py-l1f-5-3', title: 'Constant global',
    brief: ['Constant `TARIF_PARKIR` = 2000 per jam. Lengkapi `biaya(jam)` memakai constant itu.'],
    hints: ['Constant ditulis di atas function.'],
    starter: R`def biaya(jam):
    return None`,
    ref: R`TARIF_PARKIR = 2000


def biaya(jam):
    return jam * TARIF_PARKIR`,
    wajib: [[R`^TARIF_PARKIR\s*=`, 'Constant `TARIF_PARKIR`']],
    tests: R`
@test("3 jam")
def _():
    assert biaya(3) == 6000
`,
    panduan: ['Function membaca constant global.'],
  }),
  taskPy({
    id: 'py-l1f-5-4', title: 'Rupiah dan label',
    brief: ['`rupiah(nilai)` → `"Rp 12,500"` (pemisah ribuan, tanpa desimal). `label(barang, harga)` → `"Kopi: Rp 18,000"` memanggil `rupiah`.'],
    hints: ['`f"Rp {nilai:,.0f}"`'],
    starter: R`def rupiah(nilai):
    return ""


def label(barang, harga):
    return ""`,
    ref: R`def rupiah(nilai):
    return f"Rp {nilai:,.0f}"


def label(barang, harga):
    return f"{barang}: {rupiah(harga)}"`,
    tests: R`
@test("Rupiah")
def _():
    assert rupiah(12500) == "Rp 12,500"


@test("Label")
def _():
    assert label("Kopi", 18000) == "Kopi: Rp 18,000"
`,
    panduan: ['Panggil function di dalam f-string.'],
  }),
  taskPy({
    id: 'py-l1f-5-5', title: 'Tugas modul: ringkasan progres survei', minutes: 20, tugas: true,
    kasus: 'Setiap sore kamu mengirim ringkasan progres pendataan per wilayah.',
    brief: ['`persen(terisi, target)`, `sisa(terisi, target)`, dan `ringkasan(wilayah, terisi, target)` → `"Sibolga Utara: 347/500 (69.4%), sisa 153"` yang memanggil keduanya. Sertakan docstring di `ringkasan`.'],
    hints: ['`f"{p:.1f}%"`'],
    starter: R`def persen(terisi, target):
    return None


def sisa(terisi, target):
    return None


def ringkasan(wilayah, terisi, target):
    return ""`,
    ref: R`def persen(terisi, target):
    return terisi / target * 100


def sisa(terisi, target):
    return target - terisi


def ringkasan(wilayah, terisi, target):
    """Susun kalimat progres pendataan satu wilayah."""
    p = persen(terisi, target)
    s = sisa(terisi, target)
    return f"{wilayah}: {terisi}/{target} ({p:.1f}%), sisa {s}"`,
    wajib: [[R`def ringkasan\([^)]*\):\n\s+"""`, 'Docstring di `ringkasan`']],
    tests: R`
@test("Persen")
def _():
    assert close(persen(347, 500), 69.4)


@test("Sisa")
def _():
    assert sisa(347, 500) == 153


@test("Ringkasan")
def _():
    assert ringkasan("Sibolga Utara", 347, 500) == "Sibolga Utara: 347/500 (69.4%), sisa 153"
    assert ringkasan("Kota", 80, 80) == "Kota: 80/80 (100.0%), sisa 0"
`,
    panduan: ['Tiga function kecil.', 'Uji dengan print sebelum menjalankan test.'],
  }),
];

export const PY_L1_FUNGSI = modulTask({
  id: 'py-fungsi', bahasa: 'python', level: 1, track: 'fondasi',
  judul: 'Function: memecah program menjadi bagian kecil',
  ringkas: 'def dan pemanggilan, parameter, keyword argument dan default value, return, docstring, scope, dan mengembalikan beberapa nilai. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Keyword untuk membuat function di Python?', opsi: ['`function`', '`def`', '`fn`', '`func`'], jawab: 1, alasan: '`def nama():`.' },
    { tanya: 'Apa yang terjadi bila function dipanggil sebelum `def`-nya dijalankan?', opsi: ['Berjalan normal', 'NameError', 'SyntaxError', 'Mengembalikan None'], jawab: 1, alasan: 'Nama function belum ada saat baris itu dijalankan.' },
    { tanya: 'Berapa baris kosong antar-definisi tingkat atas menurut PEP 8?', opsi: ['1', '2', '0', '3'], jawab: 1, alasan: 'E302: dua baris kosong.' },
    { tanya: 'Pada `sapa("Ani")`, `"Ani"` adalah…', opsi: ['parameter', 'argument', 'return value', 'docstring'], jawab: 1, alasan: 'Nilai saat memanggil = argument.' },
    { tanya: 'Apa nilai `hasil` bila function hanya `print(5)` tanpa return?', opsi: ['5', 'None', '0', 'Error'], jawab: 1, alasan: 'Function tanpa return mengembalikan None.' },
    { tanya: '`def f(a, b=2)` lalu `f(5)` — nilai b?', opsi: ['None', '2', '5', 'Error'], jawab: 1, alasan: 'Default value dipakai bila argument tidak diberikan.' },
    { tanya: 'Manakah pemanggilan dengan keyword argument?', opsi: ['`f(1, 2)`', '`f(lebar=3, panjang=4)`', '`f[3]`', '`f.lebar(3)`'], jawab: 1, alasan: 'Argument diberi nama.' },
    { tanya: 'Apa yang dikembalikan `return a, b`?', opsi: ['Hanya a', 'Sebuah tuple (a, b)', 'Error', 'Hanya b'], jawab: 1, alasan: 'Koma membentuk tuple.' },
    { tanya: 'Variable yang dibuat di dalam function disebut…', opsi: ['global', 'local', 'constant', 'parameter default'], jawab: 1, alasan: 'Hanya hidup selama function berjalan.' },
    { tanya: 'Docstring ditulis…', opsi: ['Di atas `def`', 'Baris pertama body dengan tiga kutip', 'Di akhir file', 'Sebagai comment #'], jawab: 1, alasan: 'PEP 257.' },
  ],
}, [
  { id: 'py-l1f-m1', judul: 'Membuat & memanggil function', ringkas: 'def dan alur eksekusi.', ajarkan: ['def'], materi: M1, task: T1 },
  { id: 'py-l1f-m2', judul: 'Parameter, keyword & default', ringkas: 'Mengirim data ke function.', ajarkan: ['default'], materi: M2, task: T2 },
  { id: 'py-l1f-m3', judul: 'return', ringkas: 'Function yang menghasilkan nilai.', ajarkan: ['return'], materi: M3, task: T3 },
  { id: 'py-l1f-m4', judul: 'Langkah, komposisi & docstring', ringkas: 'Function yang rapi.', ajarkan: [], materi: M4, task: T4 },
  { id: 'py-l1f-m5', judul: 'Beberapa nilai & scope', ringkas: 'Tuple dan local/global.', ajarkan: [], materi: M5, task: T5 },
]);
