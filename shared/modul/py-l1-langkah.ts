/** Modul Belajar Python — Level 1 (Pemula), modul 1: output, variable, angka. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { awas, gaya, h, info, kode, langkah, p, poin, ringkasan, tabel, tujuan } from './penjelasan/bantu.ts';
import { taskPy } from './py-bantu.ts';
import { modulTask, type Task } from './tipe.ts';

const R = String.raw;

const M1: BlokMateri[] = [
  ...tujuan('Tahu apa itu Python dan bagaimana program Python dijalankan.', 'Menulis program pertama dengan `print()`.', 'Mencetak beberapa baris dan baris kosong.', 'Membaca pesan error tanpa panik.'),
  h('Apa itu Python?'),
  p('Python adalah bahasa pemrograman yang dirancang agar mudah dibaca, hampir seperti bahasa Inggris sederhana. Karena itu Python menjadi bahasa paling populer untuk data science, machine learning, otomasi, dan pengolahan data statistik. Program Python dijalankan oleh **interpreter**: interpreter membaca kode baris demi baris dari atas ke bawah, lalu langsung menjalankannya.'),
  h('Cara belajar di modul ini'),
  p('Setiap **materi** adalah satu halaman bacaan, diikuti **5 task**. Task 1 paling mudah dan mirip contoh di materi; task berikutnya bertahap lebih menantang. Semua task **hanya memakai hal yang sudah dijelaskan** di materi ini atau materi sebelumnya. Kalau ada task yang memakai sesuatu yang belum pernah dibahas, itu bug di Tempa.'),
  p('Di awal Level 1, task dinilai dengan membandingkan **output** programmu baris demi baris dengan output yang diminta. Huruf besar-kecil, spasi, dan tanda baca ikut dibandingkan; spasi berlebih di ujung baris diabaikan. Setiap task juga memeriksa kerapian kode menurut **PEP 8**, panduan gaya resmi Python.'),
  h('Program pertama'),
  kode('Halo, dunia', R`print("Halo, dunia!")`),
  langkah(
    '`print` adalah **function** bawaan Python untuk mencetak ke layar. Function dipanggil dengan menulis namanya diikuti tanda kurung.',
    'Di dalam tanda kurung ada **argument**: nilai yang diberikan ke function. Di sini argument-nya adalah teks `"Halo, dunia!"`.',
    'Teks yang diapit tanda kutip disebut **string**. Tanda kutip tidak ikut tercetak. Python menerima kutip ganda `"..."` maupun kutip tunggal `\'...\'`; pilih satu dan konsisten.',
    'Setiap `print()` mencetak satu baris, lalu pindah ke baris baru.',
  ),
  p('Berbeda dengan Rust atau Java, Python tidak butuh function `main` atau titik koma. Satu baris `print(...)` saja sudah program yang lengkap.'),
  h('Beberapa baris dan baris kosong'),
  kode('Urutan baris', R`print("Baris pertama")
print("Baris kedua")
print()
print("Setelah baris kosong")`),
  p('Program berjalan dari atas ke bawah, jadi urutan `print()` menentukan urutan output. `print()` tanpa argument mencetak baris kosong.'),
  h('Indentasi itu bermakna'),
  p('Di Python, spasi di awal baris (**indentation**) punya arti: menandai blok kode, misalnya isi function atau isi `if`. Karena itu baris biasa harus dimulai di kolom paling kiri. Spasi tambahan di depan `print` tanpa alasan menyebabkan `IndentationError`.'),
  kode('Error indentasi', R`print("Benar")
    print("Salah: ada spasi di depan")`, 'Contoh ini sengaja salah. Hapus spasi di depan baris kedua.'),
  h('Membaca pesan error'),
  p('Pesan error Python disebut **traceback**. Baca dari **bawah**: baris terakhir berisi jenis error (`SyntaxError`, `NameError`, `IndentationError`) dan penjelasannya. Di atasnya ada nomor baris yang bermasalah. Contoh: lupa menutup tanda kutip menghasilkan `SyntaxError: unterminated string literal`; salah ketik `prin` menghasilkan `NameError: name \'prin\' is not defined`.'),
  ...ringkasan('`print("teks")` mencetak satu baris; `print()` mencetak baris kosong.', 'String diapit tanda kutip.', 'Kode berjalan dari atas ke bawah.', 'Jangan menambah spasi di awal baris tanpa alasan.', 'Baca traceback dari baris terakhir.'),
];

const T1: Task[] = [
  taskPy({
    id: 'py-l1-1-1', title: 'Halo, dunia!', minutes: 4,
    brief: ['Cetak tepat satu baris: `Halo, dunia!`'],
    hints: ['`print("Halo, dunia!")`'],
    ref: R`print("Halo, dunia!")`,
    keluaran: 'Halo, dunia!',
    wajib: [[R`print\(`, 'Memakai `print()`']],
    panduan: ['Tulis `print`, buka kurung, teks dalam tanda kutip, tutup kurung.'],
  }),
  taskPy({
    id: 'py-l1-1-2', title: 'Perkenalan tiga baris',
    brief: ['Cetak tiga baris perkenalan persis seperti output.'],
    hints: ['Satu `print()` untuk satu baris.'],
    ref: R`print("Nama saya Bill.")
print("Saya bekerja di BPS.")
print("Saya sedang belajar Python.")`,
    keluaran: 'Nama saya Bill.\nSaya bekerja di BPS.\nSaya sedang belajar Python.',
    panduan: ['Tiga `print()`, masing-masing di baris sendiri.'],
  }),
  taskPy({
    id: 'py-l1-1-3', title: 'Baris kosong',
    brief: ['Cetak judul, satu baris kosong, lalu dua baris isi.'],
    hints: ['Baris kosong: `print()`'],
    ref: R`print("CATATAN HARIAN")
print()
print("Hari ini saya menulis program Python pertama.")
print("Ternyata menyenangkan.")`,
    keluaran: 'CATATAN HARIAN\n\nHari ini saya menulis program Python pertama.\nTernyata menyenangkan.',
    wajib: [[R`print\(\s*\)`, 'Memakai `print()` untuk baris kosong']],
    panduan: ['Judul, `print()`, lalu dua baris.'],
  }),
  taskPy({
    id: 'py-l1-1-4', title: 'Kotak dari karakter',
    brief: ['Gambar kotak seperti output.'],
    hints: ['Salin setiap baris ke dalam tanda kutip.'],
    ref: R`print("+----------+")
print("|  PYTHON  |")
print("+----------+")`,
    keluaran: '+----------+\n|  PYTHON  |\n+----------+',
    panduan: ['Hitung tanda `-` (10) dan spasi di dalam kotak.'],
  }),
  taskPy({
    id: 'py-l1-1-5', title: 'Perbaiki program yang error',
    brief: ['Program awal punya tiga kesalahan: salah ketik nama function, kutip tidak ditutup, dan spasi berlebih di awal baris. Perbaiki sampai output sesuai.'],
    hints: ['Jalankan dan baca baris terakhir traceback.', 'Perbaiki satu per satu, jalankan lagi.'],
    starter: R`prin("Selamat pagi!")
print("Ayo belajar.)
  print("Semangat!")`,
    ref: R`print("Selamat pagi!")
print("Ayo belajar.")
print("Semangat!")`,
    keluaran: 'Selamat pagi!\nAyo belajar.\nSemangat!',
    panduan: ['Python berhenti di error pertama yang ditemukan; perbaiki lalu jalankan lagi.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Mengatur pemisah dan akhir baris `print` dengan `sep` dan `end`.', 'Menulis karakter khusus dengan escape sequence.', 'Menulis comment.'),
  h('Beberapa nilai dalam satu print'),
  p('`print` bisa menerima beberapa argument dipisah koma. Secara bawaan, nilai-nilai itu dicetak dengan **satu spasi** di antaranya.'),
  kode('Beberapa argument', R`print("Satu", "dua", "tiga")
print("Satu", "dua", "tiga", sep="-")
print("Tanpa", "pemisah", sep="")`),
  p('`sep="-"` disebut **keyword argument**: argument yang diberi nama. `sep` mengatur pemisah antar-nilai.'),
  h('end: tanpa pindah baris'),
  kode('end', R`print("Memuat", end="")
print("...", end="")
print(" selesai")`),
  p('Secara bawaan `print` diakhiri baris baru. `end=""` membuatnya tidak pindah baris, sehingga `print` berikutnya melanjutkan di baris yang sama.'),
  h('Escape sequence'),
  tabel(['Ditulis', 'Hasil'], ['`\\n`', 'pindah baris'], ['`\\t`', 'tab'], ['`\\"`', 'kutip ganda di dalam string berkutip ganda'], ['`\\\\`', 'satu backslash']),
  kode('Escape', R`print("Dia berkata: \"Python itu mudah.\"")
print('Bisa juga: "pakai kutip tunggal di luar"')
print("Baris 1\nBaris 2")
print("C:\\data\\sensus")`),
  info('Alternatif escape kutip: pakai jenis kutip yang berbeda di luar, misalnya `\'Dia berkata "halo"\'`.'),
  h('Comment'),
  kode('Comment', R`# Comment satu baris diawali tanda pagar.
print("Tercetak")  # comment boleh di akhir baris
# print("Tidak tercetak")`),
  gaya(['komentar_sebaris'], 'Comment di akhir baris dipisah minimal dua spasi dari kode, dan diawali `# ` (pagar lalu spasi).', R`print("x") #komentar`, R`print("x")  # komentar`),
  ...ringkasan('`print(a, b, sep="-")` mengatur pemisah; `end=""` mencegah pindah baris.', 'Escape: `\\n`, `\\t`, `\\"`, `\\\\`.', 'Comment diawali `#` dan diabaikan Python.'),
];

const T2: Task[] = [
  taskPy({
    id: 'py-l1-2-1', title: 'Pemisah sendiri', minutes: 5,
    brief: ['Dengan **satu** `print` dan `sep`, cetak `2026-12-21` dari tiga argument `"2026"`, `"12"`, `"21"`.'],
    hints: ['`print("2026", "12", "21", sep="-")`'],
    ref: R`print("2026", "12", "21", sep="-")`,
    keluaran: '2026-12-21',
    wajib: [[R`sep\s*=`, 'Memakai `sep`']],
    panduan: ['Tiga argument, satu keyword argument.'],
  }),
  taskPy({
    id: 'py-l1-2-2', title: 'Satu baris dari tiga print',
    brief: ['Cetak `Memuat data... selesai!` dalam satu baris memakai tiga `print` dan `end`.'],
    hints: ['Dua print pertama memakai `end=""`.'],
    ref: R`print("Memuat ", end="")
print("data... ", end="")
print("selesai!")`,
    keluaran: 'Memuat data... selesai!',
    wajib: [[R`end\s*=`, 'Memakai `end`']],
    panduan: ['Perhatikan spasi di ujung potongan teks.'],
  }),
  taskPy({
    id: 'py-l1-2-3', title: 'Mengutip ucapan',
    brief: ['Cetak kalimat yang memuat kutip ganda.'],
    hints: ['`\\"` atau kutip tunggal di luar.'],
    ref: R`print("Guru berkata: \"Belajar sedikit setiap hari.\"")`,
    keluaran: 'Guru berkata: "Belajar sedikit setiap hari."',
    panduan: ['Pilih escape atau kutip tunggal di luar.'],
  }),
  taskPy({
    id: 'py-l1-2-4', title: 'Tiga baris, satu print',
    brief: ['Cetak tiga baris dengan satu `print` dan `\\n`.'],
    hints: ['`print("Senin: kerja\\nSelasa: kerja\\nRabu: libur")`'],
    ref: R`print("Senin: kerja\nSelasa: kerja\nRabu: libur")`,
    keluaran: 'Senin: kerja\nSelasa: kerja\nRabu: libur',
    wajib: [[R`(?<![\s\S])\s*print\([^\n]*\\n[^\n]*\)\s*$(?![\s\S])`, 'Program hanya satu `print` yang memakai `\\n`']],
    panduan: ['Tidak ada `print` lain.'],
  }),
  taskPy({
    id: 'py-l1-2-5', title: 'Lokasi file dengan tab',
    brief: ['Cetak tabel kecil dua kolom dipisah tab, lalu lokasi folder dengan backslash.'],
    hints: ['`\\t` untuk tab, `\\\\` untuk backslash.'],
    ref: R`# Header tabel
print("Kode\tWilayah")
print("1273\tSibolga")
print("D:\\BPS\\SE2026")`,
    keluaran: 'Kode\tWilayah\n1273\tSibolga\nD:\\BPS\\SE2026',
    wajib: [[R`\\t`, 'Memakai `\\t`']],
    panduan: ['Tab dicetak sebagai karakter tab sungguhan.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Menyimpan nilai dengan variable.', 'Menamai variable sesuai PEP 8 (snake_case).', 'Menyisipkan nilai ke teks dengan f-string.'),
  h('Apa itu variable?'),
  p('**Variable** adalah nama yang menunjuk ke sebuah nilai. Bayangkan label yang ditempel pada sebuah kotak berisi data. Setelah dibuat, nama itu bisa dipakai berkali-kali tanpa menulis ulang nilainya. Di Python, variable dibuat dengan **assignment**: nama, tanda `=`, lalu nilai.'),
  kode('Variable pertama', R`nama = "Ani"
kota = "Medan"
umur = 20
print(nama)
print(nama, "tinggal di", kota)`),
  p('Tanda `=` di Python **bukan** "sama dengan" seperti di matematika, melainkan "isi dengan". Baca `umur = 20` sebagai "umur diisi 20".'),
  h('Aturan nama'),
  poin('Boleh huruf, angka, dan garis bawah; tidak boleh diawali angka.', 'Peka huruf besar-kecil: `nama` dan `Nama` berbeda.', 'Tidak boleh memakai keyword Python seperti `if`, `for`, `class`.', 'Menurut PEP 8, variable memakai **snake_case**: huruf kecil, kata dipisah garis bawah, misalnya `jumlah_penduduk`.'),
  gaya(['nama_fungsi'], 'Nama variable dan function: snake_case.', R`JumlahPenduduk = 100`, R`jumlah_penduduk = 100`),
  h('f-string: menyisipkan nilai ke teks'),
  p('Cara paling nyaman menyusun teks dari variable adalah **f-string**: string yang diawali huruf `f`, dengan nama variable di dalam kurung kurawal `{}`.'),
  kode('f-string', R`nama = "Budi"
hobi = "membaca"
print(f"{nama} suka {hobi}.")
print(f"Halo {nama}, {nama} hebat!")`),
  p('Di dalam `{}` juga boleh expression kecil, misalnya `{umur + 1}`. Tanpa huruf `f` di depan, kurung kurawal tercetak apa adanya.'),
  awas('Lupa huruf `f`: `print("{nama}")` mencetak `{nama}`, bukan isinya.'),
  ...ringkasan('`nama = nilai` membuat variable.', 'Nama snake_case.', '`f"... {variable} ..."` menyisipkan nilai.'),
];

const T3: Task[] = [
  taskPy({
    id: 'py-l1-3-1', title: 'Kartu nama', minutes: 5,
    brief: ['Buat variable `nama` = `"Sari"` dan `kota` = `"Sibolga"`. Cetak kalimat dengan f-string.'],
    hints: ['`print(f"{nama} tinggal di {kota}.")`'],
    ref: R`nama = "Sari"
kota = "Sibolga"
print(f"{nama} tinggal di {kota}.")`,
    keluaran: 'Sari tinggal di Sibolga.',
    wajib: [[R`^nama\s*=`, 'Ada variable `nama`'], [R`^kota\s*=`, 'Ada variable `kota`'], [R`f"[^"]*\{`, 'Memakai f-string']],
    panduan: ['Dua assignment, satu print dengan f-string.'],
  }),
  taskPy({
    id: 'py-l1-3-2', title: 'Satu variable, tiga kali',
    brief: ['Variable `kata` = `"maju"`. Cetak `maju, maju, terus maju!` tanpa menulis "maju" langsung di string print.'],
    hints: ['`print(f"{kata}, {kata}, terus {kata}!")`'],
    ref: R`kata = "maju"
print(f"{kata}, {kata}, terus {kata}!")`,
    keluaran: 'maju, maju, terus maju!',
    wajib: [[R`^kata\s*=`, 'Ada variable `kata`'], [R`print\(f"(?:(?!maju)[^"])*"\)`, 'Kata "maju" tidak ditulis langsung di print']],
    panduan: ['Satu variable dipakai tiga kali.'],
  }),
  taskPy({
    id: 'py-l1-3-3', title: 'Biodata',
    brief: ['Variable `nama` (`"Doni"`), `umur` (`27`), `jabatan` (`"Statistisi"`). Cetak tiga baris biodata.'],
    hints: ['Angka tanpa tanda kutip.'],
    ref: R`nama = "Doni"
umur = 27
jabatan = "Statistisi"
print(f"Nama    : {nama}")
print(f"Umur    : {umur} tahun")
print(f"Jabatan : {jabatan}")`,
    keluaran: 'Nama    : Doni\nUmur    : 27 tahun\nJabatan : Statistisi',
    wajib: [[R`^umur\s*=\s*27\s*$`, '`umur` berisi angka 27 tanpa kutip']],
    panduan: ['Perhatikan spasi sebelum titik dua.'],
  }),
  taskPy({
    id: 'py-l1-3-4', title: 'Expression di f-string',
    brief: ['Variable `tahun_lahir` = `1998` dan `tahun_ini` = `2026`. Cetak `Umur tahun ini: 28` dengan menghitung di dalam f-string.'],
    hints: ['`{tahun_ini - tahun_lahir}`'],
    ref: R`tahun_lahir = 1998
tahun_ini = 2026
print(f"Umur tahun ini: {tahun_ini - tahun_lahir}")`,
    keluaran: 'Umur tahun ini: 28',
    wajib: [[R`\{tahun_ini\s*-\s*tahun_lahir\}`, 'Menghitung di dalam f-string']],
    panduan: ['Expression boleh di dalam `{}`.'],
  }),
  taskPy({
    id: 'py-l1-3-5', title: 'Perbaiki nama variable',
    brief: ['Program awal error dan tidak rapi: nama variable tidak konsisten (NameError) dan tidak snake_case. Ganti menjadi `jumlah_usaha` di semua tempat.'],
    hints: ['Baca NameError: nama yang dipakai berbeda dengan yang dibuat.'],
    starter: R`JumlahUsaha = 1250
print(f"Jumlah usaha: {jumlahusaha}")`,
    ref: R`jumlah_usaha = 1250
print(f"Jumlah usaha: {jumlah_usaha}")`,
    keluaran: 'Jumlah usaha: 1250',
    wajib: [[R`^jumlah_usaha\s*=`, 'Nama variable `jumlah_usaha`']],
    panduan: ['Python peka huruf besar-kecil.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Mengenal type angka: `int` dan `float`.', 'Berhitung dengan `+ - * /`, pembagian bulat `//`, sisa `%`, pangkat `**`.', 'Membulatkan dengan `round()` dan format `:.2f`.'),
  h('int dan float'),
  p('Python punya dua type angka utama: **int** (bilangan bulat, misalnya `42`, `-7`) dan **float** (bilangan desimal, misalnya `3.14`). Desimal ditulis dengan titik. Angka besar boleh diberi garis bawah agar mudah dibaca: `1_000_000`.'),
  tabel(['Operator', 'Arti', 'Contoh', 'Hasil'], ['`+`', 'tambah', '`7 + 2`', '`9`'], ['`-`', 'kurang', '`7 - 2`', '`5`'], ['`*`', 'kali', '`7 * 2`', '`14`'], ['`/`', 'bagi (selalu float)', '`7 / 2`', '`3.5`'], ['`//`', 'bagi bulat (floor)', '`7 // 2`', '`3`'], ['`%`', 'sisa bagi', '`7 % 2`', '`1`'], ['`**`', 'pangkat', '`2 ** 10`', '`1024`']),
  p('Perhatikan: di Python `/` **selalu** menghasilkan float, bahkan `6 / 2` menghasilkan `3.0`. Untuk hasil bulat gunakan `//`. Urutan pengerjaan sama seperti matematika: `**` dulu, lalu `* / // %`, lalu `+ -`. Gunakan tanda kurung bila ragu.'),
  kode('Menit menjadi jam', R`total_menit = 135
jam = total_menit // 60
menit = total_menit % 60
print(f"{total_menit} menit = {jam} jam {menit} menit")`),
  h('Mengatur angka desimal'),
  kode('Format desimal', R`hasil = 10 / 3
print(hasil)
print(f"{hasil:.2f}")
print(round(hasil, 1))
print(f"{1234567:,}")`),
  p('`:.2f` di f-string menampilkan dua angka di belakang koma (nilai aslinya tidak berubah). `round(x, n)` benar-benar membulatkan nilainya. `:,` menambahkan pemisah ribuan.'),
  info('Float tidak selalu tepat: `0.1 + 0.2` menghasilkan `0.30000000000000004`. Ini sifat semua komputer, bukan bug Python. Untuk tampilan, gunakan format `:.2f`.'),
  ...ringkasan('`int` bulat, `float` desimal.', '`/` selalu float; `//` bagi bulat; `%` sisa; `**` pangkat.', '`f"{x:.2f}"` dua desimal; `round(x, n)` membulatkan.'),
];

const T4: Task[] = [
  taskPy({
    id: 'py-l1-4-1', title: 'Total belanja', minutes: 5,
    brief: ['`harga` = 45000, `jumlah` = 3. Hitung `total` dan cetak.'],
    hints: ['`total = harga * jumlah`'],
    ref: R`harga = 45_000
jumlah = 3
total = harga * jumlah
print(f"Total: {total}")`,
    keluaran: 'Total: 135000',
    wajib: [[R`^total\s*=[^\n]*\*`, '`total` dihitung dengan perkalian']],
    panduan: ['Tiga variable, satu print.'],
  }),
  taskPy({
    id: 'py-l1-4-2', title: 'Detik menjadi menit',
    brief: ['`durasi` = 1000 detik. Hitung menit penuh dan sisa detik.'],
    hints: ['`//` dan `%`.'],
    ref: R`durasi = 1000
menit = durasi // 60
detik = durasi % 60
print(f"{durasi} detik = {menit} menit {detik} detik")`,
    keluaran: '1000 detik = 16 menit 40 detik',
    wajib: [[R`//`, 'Memakai `//`'], [R`%\s*60`, 'Memakai `% 60`']],
    panduan: ['Pembagian bulat untuk menit, sisa untuk detik.'],
  }),
  taskPy({
    id: 'py-l1-4-3', title: 'Rata-rata nilai',
    brief: ['Nilai 80, 92.5, 77. Cetak rata-rata dua desimal.'],
    hints: ['`(a + b + c) / 3` lalu `:.2f`.'],
    ref: R`a = 80
b = 92.5
c = 77
rata = (a + b + c) / 3
print(f"Rata-rata: {rata:.2f}")`,
    keluaran: 'Rata-rata: 83.17',
    wajib: [[R`:\.2f\}`, 'Memakai format `:.2f`']],
    panduan: ['Tanda kurung agar penjumlahan dulu.'],
  }),
  taskPy({
    id: 'py-l1-4-4', title: 'Luas dan pangkat',
    brief: ['Sisi persegi `sisi` = 12.5. Cetak luas (sisi pangkat 2) satu desimal, dan volume kubus (pangkat 3) dengan pemisah ribuan tanpa desimal.'],
    hints: ['`sisi ** 2`', '`f"{volume:,.0f}"`'],
    ref: R`sisi = 12.5
luas = sisi ** 2
volume = sisi ** 3
print(f"Luas: {luas:.1f}")
print(f"Volume: {volume:,.0f}")`,
    keluaran: 'Luas: 156.2\nVolume: 1,953',
    wajib: [[R`\*\*`, 'Memakai `**`']],
    panduan: ['Format spec boleh digabung: `,.0f`.'],
  }),
  taskPy({
    id: 'py-l1-4-5', title: 'Penduduk dalam juta',
    brief: ['Penduduk 15386640 untuk 33 kabupaten/kota. Cetak penduduk dengan pemisah ribuan, dalam juta (dua desimal), dan rata-rata per wilayah sebagai bilangan bulat (`//`).'],
    hints: ['`penduduk / 1_000_000`'],
    ref: R`penduduk = 15_386_640
juta = penduduk / 1_000_000
per_wilayah = penduduk // 33
print(f"Penduduk: {penduduk:,}")
print(f"Dalam juta: {juta:.2f}")
print(f"Rata-rata per wilayah: {per_wilayah}")`,
    keluaran: 'Penduduk: 15,386,640\nDalam juta: 15.39\nRata-rata per wilayah: 466261',
    panduan: ['Tiga baris, tiga cara format.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Mengubah isi variable.', 'Memakai augmented assignment: `+=`, `-=`, `*=`, `/=`, `//=`, `%=`.', 'Menukar dua variable.'),
  h('Variable bisa diisi ulang'),
  p('Variable Python bisa diisi ulang kapan saja; nilai lama digantikan nilai baru. Sisi kanan `=` dihitung lebih dulu, baru hasilnya disimpan ke nama di kiri. Karena itu `saldo = saldo + 50000` artinya "ambil saldo sekarang, tambah 50000, simpan lagi ke saldo".'),
  kode('Saldo berubah', R`saldo = 100_000
print(f"Awal: {saldo}")
saldo = saldo + 50_000
print(f"Setelah setor: {saldo}")
saldo -= 30_000
print(f"Setelah tarik: {saldo}")`),
  h('Augmented assignment'),
  tabel(['Ditulis', 'Sama dengan'], ['`x += 5`', '`x = x + 5`'], ['`x -= 5`', '`x = x - 5`'], ['`x *= 2`', '`x = x * 2`'], ['`x /= 2`', '`x = x / 2`'], ['`x //= 2`', '`x = x // 2`'], ['`x %= 3`', '`x = x % 3`']),
  h('Menukar dua nilai'),
  kode('Swap', R`a = "kopi"
b = "teh"
a, b = b, a
print(a, b)`),
  p('Python bisa menukar dua variable dalam satu baris. Di balik layar, sisi kanan `b, a` dibentuk dulu menjadi pasangan nilai, lalu dibongkar ke `a` dan `b`.'),
  ...ringkasan('Variable bisa diisi ulang; sisi kanan dihitung dulu.', '`x += n` dan kawan-kawannya.', '`a, b = b, a` menukar nilai.'),
];

const T5: Task[] = [
  taskPy({
    id: 'py-l1-5-1', title: 'Saldo tabungan', minutes: 5,
    brief: ['Saldo awal 200000, setor 75000, tarik 50000. Cetak saldo setiap tahap memakai `+=` dan `-=`.'],
    hints: ['`saldo += 75_000`'],
    ref: R`saldo = 200_000
print(f"Saldo awal: {saldo}")
saldo += 75_000
print(f"Setelah setor: {saldo}")
saldo -= 50_000
print(f"Setelah tarik: {saldo}")`,
    keluaran: 'Saldo awal: 200000\nSetelah setor: 275000\nSetelah tarik: 225000',
    wajib: [[R`\+=`, 'Memakai `+=`'], [R`-=`, 'Memakai `-=`']],
    panduan: ['Cetak, ubah, cetak.'],
  }),
  taskPy({
    id: 'py-l1-5-2', title: 'Bunga tiga tahun',
    brief: ['Modal 1000000 berbunga 5% per tahun. Kalikan `1.05` tiga kali dengan `*=`, cetak tiap tahun dua desimal.'],
    hints: ['`modal *= 1.05`'],
    ref: R`modal = 1_000_000
modal *= 1.05
print(f"Tahun 1: {modal:.2f}")
modal *= 1.05
print(f"Tahun 2: {modal:.2f}")
modal *= 1.05
print(f"Tahun 3: {modal:.2f}")`,
    keluaran: 'Tahun 1: 1050000.00\nTahun 2: 1102500.00\nTahun 3: 1157625.00',
    wajib: [[R`\*=`, 'Memakai `*=`']],
    panduan: ['Belum ada perulangan, jadi tulis tiga kali.'],
  }),
  taskPy({
    id: 'py-l1-5-3', title: 'Menukar shift',
    brief: ['`pagi` = "Ani", `malam` = "Budi". Tukar dalam satu baris lalu cetak sebelum dan sesudah.'],
    hints: ['`pagi, malam = malam, pagi`'],
    ref: R`pagi = "Ani"
malam = "Budi"
print(f"Sebelum: {pagi} | {malam}")
pagi, malam = malam, pagi
print(f"Sesudah: {pagi} | {malam}")`,
    keluaran: 'Sebelum: Ani | Budi\nSesudah: Budi | Ani',
    wajib: [[R`pagi\s*,\s*malam\s*=\s*malam\s*,\s*pagi`, 'Menukar dalam satu baris']],
    panduan: ['Satu baris swap.'],
  }),
  taskPy({
    id: 'py-l1-5-4', title: 'Jam digital',
    brief: ['`sisa` = 3725 detik. Ambil jam dengan `//`, kurangi `sisa` dengan `%=`, ambil menit, kurangi lagi; sisanya detik.'],
    hints: ['`jam = sisa // 3600` lalu `sisa %= 3600`'],
    ref: R`sisa = 3725
jam = sisa // 3600
sisa %= 3600
menit = sisa // 60
sisa %= 60
print(f"{jam} jam {menit} menit {sisa} detik")`,
    keluaran: '1 jam 2 menit 5 detik',
    wajib: [[R`%=`, 'Memakai `%=`']],
    panduan: ['Ambil, lalu potong.'],
  }),
  taskPy({
    id: 'py-l1-5-5', title: 'Penghitung skor',
    brief: ['`skor` mulai 0. Tambah 10 (benar), tambah 10 (benar), kurangi 5 (salah), kalikan 2 (bonus). Cetak skor akhir.'],
    hints: ['Empat augmented assignment.'],
    ref: R`skor = 0
skor += 10
skor += 10
skor -= 5
skor *= 2
print(f"Skor akhir: {skor}")`,
    keluaran: 'Skor akhir: 30',
    wajib: [[R`\+=`, 'Memakai `+=`'], [R`\*=`, 'Memakai `*=`']],
    panduan: ['Ikuti urutan kejadian.'],
  }),
];

const M6: BlokMateri[] = [
  ...tujuan('Mengenal type `str`, `int`, `float`, `bool`, dan `None`.', 'Memeriksa type dengan `type()`.', 'Mengubah type dengan `int()`, `float()`, `str()`.', 'Membuat constant dengan HURUF_BESAR.'),
  h('Setiap nilai punya type'),
  tabel(['Type', 'Contoh', 'Keterangan'], ['`str`', '`"Sibolga"`', 'teks'], ['`int`', '`42`', 'bilangan bulat'], ['`float`', '`3.14`', 'bilangan desimal'], ['`bool`', '`True`, `False`', 'benar/salah (huruf awal besar)'], ['`NoneType`', '`None`', '"tidak ada nilai"']),
  kode('type()', R`print(type("10"))
print(type(10))
print(type(10.0))
print(type(True))`),
  p('Python bertype **dinamis**: type melekat pada nilai, bukan pada nama variable. Satu nama bisa menunjuk nilai type lain setelah diisi ulang. Tetapi Python **tidak** otomatis mencampur type yang tidak cocok: `"10" + 5` menghasilkan `TypeError`.'),
  h('Conversion'),
  kode('int, float, str', R`teks = "125"
angka = int(teks)
print(angka + 5)
print(float("2.5") * 2)
print("Nilai: " + str(90))
print(int(3.99))`),
  p('`int("abc")` menghasilkan `ValueError` karena teksnya bukan angka. `int(3.99)` membuang pecahan (hasil `3`), tidak membulatkan.'),
  h('bool'),
  p('Nilai `bool` hanya `True` atau `False`. Hasil perbandingan seperti `5 > 3` juga bool; perbandingan dibahas lengkap di modul kondisi.'),
  h('Constant'),
  p('Python tidak punya constant sungguhan, tetapi ada kesepakatan (PEP 8): nama dengan HURUF_BESAR berarti "jangan diubah". Tulis di bagian atas file.'),
  gaya(['konstanta'], 'Constant di tingkat module ditulis HURUF_BESAR dengan garis bawah.', R`ppn = 0.11`, R`PPN = 0.11`),
  ...ringkasan('Type dasar: str, int, float, bool, None.', '`type(x)` melihat type.', '`int()`, `float()`, `str()` mengubah type; teks bukan angka → ValueError.', 'Constant: HURUF_BESAR.'),
];

const T6: Task[] = [
  taskPy({
    id: 'py-l1-6-1', title: 'Teks menjadi angka', minutes: 5,
    brief: ['`masukan` = `"347"` (teks). Ubah menjadi int, tambah 3, cetak.'],
    hints: ['`int(masukan) + 3`'],
    ref: R`masukan = "347"
jumlah = int(masukan) + 3
print(f"Jumlah: {jumlah}")`,
    keluaran: 'Jumlah: 350',
    wajib: [[R`int\(`, 'Memakai `int()`']],
    panduan: ['Tanpa conversion, `"347" + 3` error.'],
  }),
  taskPy({
    id: 'py-l1-6-2', title: 'Memeriksa type',
    brief: ['Cetak type dari `"10"`, `10`, `10.5`, dan `False`, masing-masing satu baris.'],
    hints: ['`print(type("10"))`'],
    ref: R`print(type("10"))
print(type(10))
print(type(10.5))
print(type(False))`,
    keluaran: "<class 'str'>\n<class 'int'>\n<class 'float'>\n<class 'bool'>",
    wajib: [[R`type\(`, 'Memakai `type()`']],
    panduan: ['Empat print.'],
  }),
  taskPy({
    id: 'py-l1-6-3', title: 'Menyambung teks dan angka',
    brief: ['`umur` = 34. Cetak `Umur: 34` dengan operator `+` (bukan f-string), memakai `str()`.'],
    hints: ['`"Umur: " + str(umur)`'],
    ref: R`umur = 34
print("Umur: " + str(umur))`,
    keluaran: 'Umur: 34',
    wajib: [[R`str\(umur\)`, 'Memakai `str(umur)`']],
    panduan: ['String hanya bisa disambung dengan string.'],
  }),
  taskPy({
    id: 'py-l1-6-4', title: 'Constant pajak',
    brief: ['Constant `PPN` = 0.11. `harga` = 50000. Cetak pajak dan total tanpa desimal.'],
    hints: ['`f"{pajak:.0f}"`'],
    ref: R`PPN = 0.11

harga = 50_000
pajak = harga * PPN
total = harga + pajak
print(f"Pajak: {pajak:.0f}")
print(f"Total: {total:.0f}")`,
    keluaran: 'Pajak: 5500\nTotal: 55500',
    wajib: [[R`^PPN\s*=\s*0\.11`, 'Constant `PPN`']],
    panduan: ['Constant di atas.'],
  }),
  taskPy({
    id: 'py-l1-6-5', title: 'Tugas modul: struk belanja', minutes: 20, tugas: true,
    kasus: 'Struk sederhana untuk warung. Semua yang dipelajari di modul ini dipakai di sini.',
    brief: [
      'Constant `NAMA_WARUNG` = `"Warung Bu Tini"` dan `PPN` = 0.11.',
      'Nasi 3 porsi × 15000 dan teh 3 gelas × 5000. Jumlah porsi teh berasal dari teks `"3"` yang harus diubah dengan `int()`.',
      'Hitung `subtotal` dengan `+=`, pajak dan total tanpa desimal, garis 20 tanda `=`, baris kosong setelah nama warung.',
    ],
    hints: ['`subtotal = 0` lalu `subtotal += nasi`.', 'Garis: `print("=" * 20)` (string bisa dikali angka).'],
    ref: R`NAMA_WARUNG = "Warung Bu Tini"
PPN = 0.11

porsi_teh = int("3")
nasi = 3 * 15_000
teh = porsi_teh * 5_000
subtotal = 0
subtotal += nasi
subtotal += teh
pajak = subtotal * PPN
total = subtotal + pajak
print(NAMA_WARUNG)
print()
print(f"Nasi x3     : {nasi}")
print(f"Teh x3      : {teh}")
print("=" * 20)
print(f"Subtotal    : {subtotal}")
print(f"PPN 11%     : {pajak:.0f}")
print(f"Total       : {total:.0f}")`,
    keluaran: 'Warung Bu Tini\n\nNasi x3     : 45000\nTeh x3      : 15000\n====================\nSubtotal    : 60000\nPPN 11%     : 6600\nTotal       : 66600',
    wajib: [[R`^PPN\s*=`, 'Constant `PPN`'], [R`subtotal\s*\+=`, 'Memakai `subtotal +=`'], [R`int\(`, 'Memakai `int()`']],
    panduan: ['Constant di atas.', 'Hitung dulu, cetak kemudian.', '`"=" * 20` mengulang teks.'],
  }),
];

export const PY_L1_LANGKAH = modulTask({
  id: 'py-langkah', bahasa: 'python', level: 1, track: 'fondasi',
  judul: 'Langkah pertama: output, variable & angka',
  ringkas: 'Benar-benar dari nol: print, escape dan comment, variable dan f-string, angka dan operator, augmented assignment, type dan conversion. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Apa output `print("A", "B", sep="")`?', opsi: ['A B', 'AB', 'A-B', '"A" "B"'], jawab: 1, alasan: '`sep=""` menghilangkan pemisah.' },
    { tanya: 'Apa hasil `7 / 2` di Python 3?', opsi: ['3', '3.5', '4', 'Error'], jawab: 1, alasan: '`/` selalu menghasilkan float.' },
    { tanya: 'Apa hasil `17 // 5` dan `17 % 5`?', opsi: ['3.4 dan 0', '3 dan 2', '4 dan 3', '3 dan 3'], jawab: 1, alasan: '`//` bagi bulat, `%` sisa.' },
    { tanya: 'Apa output `print("{nama}")` bila `nama = "Ani"`?', opsi: ['Ani', '{nama}', 'Error', 'nama'], jawab: 1, alasan: 'Tanpa awalan `f`, kurung kurawal tidak diproses.' },
    { tanya: 'Penulisan variable yang sesuai PEP 8?', opsi: ['`JumlahPenduduk`', '`jumlah_penduduk`', '`jumlahPenduduk`', '`JUMLAH penduduk`'], jawab: 1, alasan: 'Variable memakai snake_case.' },
    { tanya: 'Apa yang terjadi pada `"10" + 5`?', opsi: ['15', 'TypeError', '"105"', '105'], jawab: 1, alasan: 'Python tidak mencampur str dan int secara otomatis.' },
    { tanya: 'Berapa `int(3.99)`?', opsi: ['4', '3', '3.99', 'Error'], jawab: 1, alasan: '`int()` membuang pecahan.' },
    { tanya: 'Setelah `x = 5` lalu `x *= 3`, nilai x adalah…', opsi: ['8', '15', '53', '5'], jawab: 1, alasan: '`x *= 3` sama dengan `x = x * 3`.' },
    { tanya: 'Bagaimana menukar nilai a dan b?', opsi: ['`a = b; b = a`', '`a, b = b, a`', '`swap(a, b)`', '`a <-> b`'], jawab: 1, alasan: 'Tuple unpacking menukar dalam satu langkah.' },
    { tanya: 'Traceback Python sebaiknya dibaca mulai dari…', opsi: ['Baris pertama', 'Baris terakhir', 'Tengah', 'Tidak perlu dibaca'], jawab: 1, alasan: 'Baris terakhir berisi jenis error dan pesannya.' },
    { tanya: 'Format untuk menampilkan dua angka di belakang koma?', opsi: ['`{x:2}`', '`{x:.2f}`', '`{x.2}`', '`{x,2}`'], jawab: 1, alasan: '`.2f` = float dengan dua desimal.' },
  ],
}, [
  { id: 'py-l1-m1', judul: 'Program pertama: print', ringkas: 'Mencetak baris dan membaca error.', ajarkan: ['print'], materi: M1, task: T1 },
  { id: 'py-l1-m2', judul: 'print lanjutan, escape & comment', ringkas: 'sep, end, karakter khusus, comment.', ajarkan: [], materi: M2, task: T2 },
  { id: 'py-l1-m3', judul: 'Variable & f-string', ringkas: 'Menyimpan nilai dan menyisipkannya ke teks.', ajarkan: ['fstring'], materi: M3, task: T3 },
  { id: 'py-l1-m4', judul: 'Angka & operator', ringkas: 'int, float, operator, format angka.', ajarkan: ['//', '%', '**', 'round'], materi: M4, task: T4 },
  { id: 'py-l1-m5', judul: 'Mengubah variable', ringkas: 'Augmented assignment dan swap.', ajarkan: ['+=', '-=', '*=', '/=', '//=', '%=', 'tuple'], materi: M5, task: T5 },
  { id: 'py-l1-m6', judul: 'Type, conversion & constant', ringkas: 'str, int, float, bool, None.', ajarkan: ['type', 'int', 'float', 'str', 'bool', 'True', 'False', 'None'], materi: M6, task: T6 },
]);
