/** Penjelasan pemula Level 1 (Pemula). */
import { R, awas, contoh, h, info, kode, langkah, p, ringkasan, tabel, tujuan, type Penjelasan } from './bantu.ts';

export const PENJELASAN_1: Record<string, Penjelasan> = {
  'mp-101-variabel': {
    awal: [
      ...tujuan('Memahami apa itu variable dan bagaimana Python menyimpan nilai.', 'Mengenal data type dasar: integer, bilangan desimal, teks, benar/salah, dan "kosong".', 'Menyusun teks dari beberapa nilai dengan f-string.', 'Membuat keputusan bercabang dengan `if`, `elif`, dan `else`.', 'Menulis function pertamamu yang dinilai otomatis.'),
      h('Variable itu seperti label pada kotak'),
      p('Bayangkan kamu punya kotak berisi angka 34. Supaya mudah dicari, kotak itu kamu tempeli label `umur`. Di Python, menulis `umur = 34` artinya: buat nilai 34, lalu tempelkan nama `umur` padanya. Tanda `=` di sini **bukan** "sama dengan" seperti di matematika, melainkan "simpan ke". Itulah sebabnya `x = x + 1` sah di Python: ambil nilai `x` sekarang, tambah 1, lalu simpan lagi ke label `x`.'),
      kode('Membuat dan mengubah variable', R`umur = 34
nama = "Budi"
umur = umur + 1
print(nama, umur)`, 'Baris 3 mengambil nilai umur (34), menambah 1, lalu menyimpan 35 kembali ke `umur`. Hasil `print` adalah `Budi 35`.'),
      h('Data type: jenis isi kotak'),
      p('Setiap nilai punya **type**. Type menentukan operasi apa yang boleh dilakukan. Angka bisa dijumlahkan, teks bisa disambung, tetapi angka tidak bisa langsung disambung dengan teks. Kamu bisa mengecek type suatu nilai dengan function `type()`.'),
      tabel(['Tipe', 'Nama lengkap', 'Contoh', 'Dipakai untuk'], ['`int`', 'integer', '`34`, `-2`, `0`', 'umur, jumlah anggota rumah tangga'], ['`float`', 'bilangan desimal', '`3.5`, `-0.25`', 'berat, pendapatan, persentase'], ['`str`', 'string (teks)', '`"Sibolga"`', 'nama, alamat, kode wilayah'], ['`bool`', 'boolean', '`True`, `False`', 'status ya/tidak'], ['`None`', 'nilai kosong', '`None`', 'data belum ada / tidak diketahui']),
      awas('Desimal di Python memakai **titik**, bukan koma: `3.5`, bukan `3,5`. Menulis `3,5` justru membuat dua nilai terpisah (sebuah tuple).'),
    ],
    akhir: [
      h('Bedah kode solusi baris demi baris'),
      kode('Pattern yang dipakai', R`BATAS_PRODUKTIF = 15
BATAS_LANSIA = 65


def kategori_umur(umur):
    if umur < BATAS_PRODUKTIF:
        return "anak"
    if umur < BATAS_LANSIA:
        return "produktif"
    return "lansia"`),
      langkah('Baris 1–2: angka batas disimpan sebagai **constant** bernama jelas. Bila suatu hari batas berubah, cukup ubah satu tempat.', 'Baris 5: `def` membuat function bernama `kategori_umur` yang menerima satu input bernama `umur`.', 'Baris 6–7: bila umur di bawah 15, function langsung **berhenti** dan mengembalikan `"anak"`. Kata `return` mengakhiri function saat itu juga.', 'Baris 8–9: baris ini hanya tercapai bila umur ≥ 15. Bila juga di bawah 65, hasilnya `"produktif"`.', 'Baris 10: tidak ada syarat lagi, artinya semua umur ≥ 65 menjadi `"lansia"`.'),
      info('Karena setiap branch memakai `return`, kita tidak memerlukan `elif` / `else`. Kedua gaya benar; pilih yang paling mudah dibaca.'),
      ...ringkasan('`=` menyimpan nilai ke nama variable.', 'Type dasar: `int`, `float`, `str`, `bool`, `None`.', 'f-string: tulis `f` sebelum tanda kutip, lalu masukkan nilai di dalam `{ }`.', 'Periksa kondisi dari batas terkecil agar setiap nilai jatuh tepat di satu kategori.'),
    ],
    panduan: [
      h('Function 1: ringkas_responden(nama, umur, kota)'),
      p('Tugasnya menyusun satu kalimat ringkas dari tiga nilai. Function ini tidak mencetak apa pun; ia **mengembalikan** teks dengan `return`.'),
      contoh(['`ringkas_responden("Budi", 34, "Sibolga")`', '`"Budi (34 th) - Sibolga"`'], ['`ringkas_responden("Ani", 7, "Medan")`', '`"Ani (7 th) - Medan"`']),
      langkah('Ganti kata `pass` di kode awal dengan statement `return`.', 'Tulis f-string yang pattern-nya sama persis dengan contoh: nama, spasi, kurung buka, umur, spasi, `th`, kurung tutup, spasi, tanda hubung, spasi, kota.', 'Masukkan setiap variable di dalam kurung kurawal, misalnya `{nama}`.', 'Jalankan test. Bila gagal, bandingkan hasilmu dan harapan karakter demi karakter, terutama spasi.'),
      awas('Test membandingkan teks **persis**. Satu spasi kurang, atau `thn` alih-alih `th`, sudah membuat test gagal.'),
      h('Function 2: kategori_umur(umur)'),
      contoh(['`0`, `14`', '`"anak"`'], ['`15`, `64`', '`"produktif"`'], ['`65`, `90`', '`"lansia"`']),
      langkah('Perhatikan batasnya: 14 masih anak, 15 sudah produktif. Jadi syaratnya `umur < 15`, bukan `umur <= 15`.', 'Tulis `if` untuk kategori pertama, lalu `elif` (atau `if` lagi setelah `return`) untuk kategori kedua.', 'Kategori terakhir tidak perlu syarat karena semua yang tersisa pasti ≥ 65.', 'Agar rapi sesuai PEP 8, simpan angka 15 dan 65 sebagai constant HURUF_BESAR di luar function.'),
      awas('Pastikan setiap path mengembalikan nilai. Function tanpa `return` diam-diam mengembalikan `None`.'),
    ],
  },
  'mp-102-koleksi': {
    awal: [
      ...tujuan('Menyimpan banyak nilai sekaligus dengan **list** (daftar berurutan).', 'Menyimpan pasangan kunci–nilai dengan **dict** (kamus).', 'Mengulang setiap isi koleksi dengan `for`.', 'Menulis list comprehension: cara ringkas membuat list baru dari list lain.', 'Mencari kunci dengan nilai terbesar memakai `max(..., key=...)`.'),
      h('List: daftar belanja'),
      p('List seperti daftar belanja bernomor. Urutannya terjaga, isinya boleh berulang, dan setiap isi punya nomor posisi (**index**) yang dimulai dari **0**, bukan 1.'),
      kode('Dasar list', R`komoditas = ["kopi", "sawit", "karet"]
print(komoditas[0])
print(komoditas[-1])
komoditas.append("kakao")
print(len(komoditas))`, 'Index 0 = isi pertama (`kopi`), index -1 = isi terakhir (`karet`). `append` menambah di ujung, sehingga panjangnya menjadi 4.'),
      h('Dict: kamus kata dan artinya'),
      p('Dict menyimpan pasangan **kunci → nilai**. Kita mencari nilai lewat kuncinya, bukan lewat nomor posisi. Cocok untuk menghitung frekuensi: kuncinya nama komoditas, nilainya jumlah kemunculan.'),
      kode('Dasar dict', R`produksi = {"kopi": 420, "sawit": 180}
print(produksi["kopi"])
produksi["karet"] = 350
print(produksi.get("kakao", 0))
for nama, jumlah in produksi.items():
    print(nama, jumlah)`, '`get(kunci, bawaan)` mengembalikan default value bila kunci tidak ada, sehingga tidak terjadi error `KeyError`.'),
      h('Loop for'),
      p('`for item in daftar:` artinya "untuk setiap isi di dalam daftar, jalankan baris-baris berindentasi di bawahnya, dengan nama `item` merujuk ke isi yang sedang diproses". Indentasi (4 spasi) menandai baris mana yang termasuk loop.'),
    ],
    akhir: [
      h('Bedah pattern menghitung frekuensi'),
      kode('Pattern penghitung', R`hasil = {}
for item in daftar:
    kunci = item.strip().lower()
    hasil[kunci] = hasil.get(kunci, 0) + 1`),
      langkah('Mulai dengan dict kosong `{}`.', 'Untuk setiap item, rapikan dulu: `strip()` membuang spasi di tepi, `lower()` mengecilkan huruf. Jadi `" Kopi"` dan `"kopi "` menjadi kunci yang sama.', '`hasil.get(kunci, 0)` mengambil hitungan saat ini (0 bila belum pernah muncul), lalu ditambah 1 dan disimpan kembali.'),
      h('Cara membaca list comprehension'),
      p('`[v for v in nilai if v > 0]` dibaca dari tengah: "untuk setiap `v` di `nilai`, **jika** `v > 0`, ambil `v`". Hasilnya list baru; list lama tidak berubah.'),
      info('`max(d, key=d.get)`: `max` mengulang semua **kunci** dict, tetapi membandingkannya berdasarkan `d.get(kunci)`, yaitu nilainya. Yang dikembalikan tetap kuncinya.'),
      ...ringkasan('List = urutan berindeks mulai 0; dict = pasangan kunci → nilai.', 'Gunakan `get(kunci, bawaan)` untuk menghindari `KeyError`.', 'Comprehension menggantikan pattern "list kosong + loop + append".', 'Parameter `key=` mengubah apa yang dibandingkan oleh `max`, `min`, dan `sorted`.'),
    ],
    panduan: [
      h('Function 1: hitung_frekuensi(daftar)'),
      contoh(['`[" Kopi", "kopi ", "SAWIT", "Karet", "sawit", "kopi"]`', '`{"kopi": 3, "sawit": 2, "karet": 1}`']),
      langkah('Buat dict kosong untuk menampung hasil.', 'Ulangi setiap item dengan `for`.', 'Rapikan item: buang spasi tepi dan kecilkan hurufnya. Simpan ke variable baru, misalnya `kunci`.', 'Tambahkan 1 ke hitungan kunci itu dengan pattern `get(kunci, 0) + 1`.', 'Setelah loop selesai (di luar indentasi loop), kembalikan dict-nya.'),
      awas('Letak `return` menentukan segalanya. Bila `return` ikut berindentasi di dalam loop, function berhenti setelah item pertama.'),
      h('Function 2: produksi_valid(nilai)'),
      contoh(['`[5, -2, 0, 3.5, 10]`', '`[5, 3.5, 10]`']),
      langkah('Tulis dalam satu baris: `return [ ... for ... in ... if ... ]`.', 'Syaratnya **lebih besar dari 0**. Nol tidak termasuk produksi valid.', 'Test juga memeriksa bahwa kamu benar-benar memakai list comprehension, bukan loop biasa.'),
      h('Function 3: indeks_tertinggi(d)'),
      contoh(['`{"a": 3, "b": 9, "c": 1}`', '`"b"`']),
      langkah('Ingat: yang diminta adalah **kuncinya**, bukan nilai terbesarnya.', 'Pakai `max` atas dict dengan `key` berupa function yang mengambil nilai dari kunci.'),
      awas('`max(d.values())` mengembalikan 9, bukan `"b"`. Itu jawaban untuk pertanyaan yang berbeda.'),
    ],
  },
  'mp-103-fungsi': {
    awal: [
      ...tujuan('Memahami mengapa kode dibungkus menjadi function.', 'Menulis docstring: penjelasan singkat yang melekat pada function.', 'Memberi type hints agar input dan output jelas.', 'Melempar error dengan `raise` ketika input tidak masuk akal.', 'Menghindari jebakan klasik: nilai default berupa list.'),
      h('Function itu resep'),
      p('Function seperti resep masakan: punya nama, bahan (parameter), langkah (function body), dan hasil (`return`). Sekali ditulis, resep bisa dipakai berkali-kali dengan bahan berbeda. Tanpa function, kode yang sama akan tersalin di banyak tempat, dan bila ada bug, kamu harus memperbaikinya di semua copy.'),
      kode('Anatomi function', R`def luas_persegi_panjang(panjang: float, lebar: float) -> float:
    """Hitung luas persegi panjang dalam satuan persegi."""
    return panjang * lebar


print(luas_persegi_panjang(3, 4))
help(luas_persegi_panjang)`, '`panjang: float` adalah **type hint**: petunjuk type yang diharapkan (Python tidak memaksanya, tetapi editor dan pembaca terbantu). `-> float` menjelaskan type hasil. Teks di antara tiga tanda kutip adalah **docstring**, yang ditampilkan oleh `help()`.'),
      h('Melempar error dengan sengaja'),
      p('Rata-rata dari daftar kosong tidak terdefinisi (pembagian dengan nol). Daripada mengembalikan angka yang menyesatkan, function yang baik **melempar error** dengan pesan jelas: `raise ValueError("nilai kosong")`. Caller function lalu bisa memutuskan cara menanganinya.'),
    ],
    akhir: [
      h('Mengapa default list berbahaya?'),
      kode('Demonstrasi bug', R`def tambah(teks, catatan=[]):
    catatan.append(teks)
    return catatan


print(tambah("a"))
print(tambah("b"))`, 'Hasilnya `["a"]` lalu `["a", "b"]`! List `[]` dibuat **sekali** ketika `def` dijalankan, lalu dipakai bersama oleh semua pemanggilan.'),
      langkah('Ganti default menjadi `None`.', 'Di awal function tulis: bila `catatan is None`, buat list baru `[]`.', 'Dengan begitu setiap pemanggilan tanpa argument kedua mendapat list segar.'),
      ...ringkasan('Function = nama + parameter + badan + `return`.', 'Docstring menjelaskan apa yang dilakukan function; tampil di `help()`.', 'Gunakan `raise` untuk menolak input yang tidak valid.', 'Default yang bisa berubah (list, dict) ditulis sebagai `None`.'),
    ],
    panduan: [
      h('Function 1: rata_rata(nilai)'),
      contoh(['`[2, 4, 9]`', '`5.0`'], ['`[]`', 'melempar `ValueError`']),
      langkah('Tulis docstring satu baris tepat di bawah `def`, misalnya `"""Hitung rata-rata ..."""`.', 'Periksa dulu apakah list kosong. Cara paling Pythonic: `if not nilai:`.', 'Bila kosong, `raise ValueError("...")` dengan pesan yang menjelaskan masalahnya.', 'Bila tidak kosong, kembalikan `sum(nilai) / len(nilai)`.'),
      awas('Urutan penting: pemeriksaan kosong harus **sebelum** pembagian, karena `len([])` = 0 dan pembagian dengan nol menghasilkan `ZeroDivisionError`, bukan `ValueError`.'),
      h('Function 2: tambah_catatan(teks, catatan=None)'),
      contoh(['`tambah_catatan("a")`', '`["a"]`'], ['`tambah_catatan("b")` (dipanggil sesudahnya)', '`["b"]`, bukan `["a", "b"]`'], ['`tambah_catatan("c", ["x"])`', '`["x", "c"]`']),
      langkah('Ubah default parameter dari `[]` menjadi `None`.', 'Di dalam function: `if catatan is None:` lalu `catatan = []`.', 'Tambahkan teks dengan `append`, lalu kembalikan `catatan`.', 'Beri docstring juga; test memeriksa kedua function punya docstring.'),
    ],
  },
  'mp-104-error': {
    awal: [
      ...tujuan('Memahami apa yang terjadi ketika Python menemui error (exception).', 'Menangkap error tertentu dengan `try` / `except`.', 'Mengubah teks isian lapangan menjadi angka dengan aman.', 'Memakai `is not None` untuk menyaring hasil yang gagal.'),
      h('Error itu alarm, bukan akhir dunia'),
      p('Saat Python tidak bisa melakukan sesuatu, misalnya mengubah teks `"abc"` menjadi angka, ia "melempar" sebuah **exception**. Bila tidak ada yang menangkapnya, program berhenti dan menampilkan pesan merah (traceback). Block `try` / `except` memungkinkan kita berkata: "coba lakukan ini; bila gagal dengan alasan tertentu, lakukan rencana B".'),
      kode('Melihat exception', R`print(float("3.5"))
print(float("3,5"))`, 'Baris pertama berhasil (3.5). Baris kedua melempar `ValueError: could not convert string to float: \'3,5\'` karena Python memakai titik sebagai pemisah desimal.'),
      tabel(['Exception', 'Muncul ketika'], ['`ValueError`', 'type benar tetapi nilainya tidak bisa dipakai, misalnya `float("abc")`'], ['`TypeError`', 'type salah, misalnya `float(None)` atau `"a" + 1`'], ['`KeyError`', 'kunci dict tidak ada'], ['`IndexError`', 'index list di luar jangkauan'], ['`ZeroDivisionError`', 'membagi dengan nol']),
    ],
    akhir: [
      h('Mengapa jangan except kosong?'),
      p('`except:` tanpa nama exception menangkap **semua** error, termasuk salah ketik nama variable (`NameError`) dan bahkan penekanan Ctrl+C. Bug sungguhan jadi tersembunyi dan program "berjalan" dengan hasil salah. Sebutkan exception yang memang kamu perkirakan.'),
      info('`is not None` dipakai saat menyaring karena angka 0 bernilai "salah" (falsy). Menulis `if v:` akan ikut membuang 0, padahal 0 adalah angka yang sah.'),
      ...ringkasan('Exception adalah sinyal bahwa sesuatu gagal; tangkap dengan `try` / `except NamaError:`.', 'Bersihkan teks sebelum diubah: `strip()` dan ganti koma dengan titik.', 'Gunakan `is not None`, bukan sekadar `if v:`, agar 0 tidak ikut terbuang.'),
    ],
    panduan: [
      h('Function 1: ke_angka(teks)'),
      contoh(['`"12"`', '`12.0`'], ['`" 3,5 "`', '`3.5`'], ['`"-2.25"`', '`-2.25`'], ['`"-"`, `""`, `"abc"`', '`None`']),
      langkah('Rapikan teks: buang spasi tepi dengan `strip()`, lalu ganti `","` dengan `"."` memakai `replace`.', 'Bungkus conversion `float(...)` di dalam block `try:` dan langsung `return` hasilnya.', 'Tambahkan `except ValueError:` yang mengembalikan `None`.'),
      awas('Jangan memakai `except:` kosong. Test membaca hasil lint dan akan gagal bila ada catatan E722.'),
      h('Function 2: bersihkan(daftar)'),
      contoh(['`["0", "x", "4,5"]`', '`[0.0, 4.5]`']),
      langkah('Panggil `ke_angka` untuk setiap teks; kamu boleh memakai comprehension.', 'Saring hasil yang bukan `None` dengan syarat `is not None`.', 'Kembalikan list hasil saringan.'),
      awas('Perhatikan contoh: `"0"` harus tetap ada sebagai `0.0`. Syarat `if v` akan membuangnya.'),
    ],
  },
  'mp-105-string': {
    awal: [
      ...tujuan('Memakai method string untuk merapikan isian lapangan.', 'Memformat angka (ribuan, desimal, nol di depan) dengan f-string.', 'Mengecek awalan teks dengan `startswith`.'),
      h('String adalah deretan karakter'),
      p('Teks di Python diapit tanda kutip, misalnya `"Sibolga"`. Setiap karakter punya posisi seperti list, jadi `"Sibolga"[0]` adalah `"S"`. Bedanya, string **tidak bisa diubah**. Setiap method mengembalikan string baru, sehingga hasilnya harus disimpan: `nama = nama.strip()`.'),
      kode('Method yang paling sering dipakai', R`teks = "  budi   SANTOSO "
print(teks.strip())
print(teks.lower())
print(teks.split())
print(" ".join(["a", "b", "c"]))`, '`split()` tanpa argument memecah di setiap kelompok spasi dan membuang spasi berlebih. `" ".join(daftar)` kebalikannya: menyambung isi list dengan spasi.'),
      h('Format angka dengan f-string'),
      p('Di dalam `{ }` pada f-string, kamu bisa menambah **format spec** setelah titik dua. `{angka:,}` memberi pemisah ribuan gaya Inggris (koma). Untuk gaya Indonesia (titik), ganti komanya dengan titik setelahnya.'),
    ],
    akhir: [
      h('Bedah: menyusun format rupiah'),
      langkah('Bulatkan dulu dengan `round(n)` karena rupiah tidak memakai desimal.', 'Simpan tandanya: bila negatif, awali dengan `"-"`.', 'Format nilai mutlak (`abs`) dengan pemisah ribuan `{...:,}`.', 'Ganti semua `,` dengan `.`.'),
      awas('Bila langsung memformat angka negatif, hasilnya `Rp-2.500`. Karena itu tanda minus dipisah dan diletakkan sebelum `Rp`.'),
      ...ringkasan('Method string mengembalikan string baru; simpan hasilnya.', '`" ".join(teks.split())` merapikan spasi ganda.', 'Format spec: `,` ribuan, `.2f` dua desimal, `02d` lebar 2 dengan nol.', 'Gunakan `startswith` / `endswith` untuk mengecek awalan/akhiran.'),
    ],
    panduan: [
      h('Function 1: rapikan_nama(teks)'),
      contoh(['`"  budi   SANTOSO "`', '`"Budi Santoso"`'], ['`"siti"`', '`"Siti"`']),
      langkah('Pecah teks menjadi kata dengan `split()`; spasi ganda otomatis hilang.', 'Sambung lagi dengan satu spasi memakai `" ".join(...)`.', 'Jadikan huruf awal setiap kata kapital dengan `title()`.'),
      h('Function 2: format_rupiah(n)'),
      contoh(['`1234567`', '`"Rp1.234.567"`'], ['`-2500`', '`"-Rp2.500"`'], ['`1999.6`', '`"Rp2.000"`'], ['`0`', '`"Rp0"`']),
      langkah('Bulatkan `n` dan simpan ke variable.', 'Tentukan tanda: `"-"` bila negatif, string kosong `""` bila tidak.', 'Susun f-string: tanda + `Rp` + nilai mutlak dengan pemisah ribuan.', 'Ganti koma menjadi titik dengan `replace`.'),
      h('Function 3: kode_wilayah(prov, kab, kec)'),
      contoh(['`(12, 73, 10)`', '`"1273010"`'], ['`(3, 1, 5)`', '`"0301005"`']),
      langkah('Provinsi dan kabupaten 2 digit, kecamatan 3 digit, semuanya diisi nol di depan.', 'Satu f-string cukup: `{prov:02d}` berarti integer lebar 2 dengan nol.'),
      h('Function 4: hanya_kecamatan(daftar)'),
      contoh(['`["KEC-01", "DESA-02", "KEC-77", "KE"]`', '`["KEC-01", "KEC-77"]`']),
      langkah('Pakai list comprehension dengan syarat `startswith("KEC-")`.'),
      awas('Test mengecek bahwa kata `startswith` ada di kodemu. Potongan `d[:4] == "KEC-"` memang bekerja, tetapi PEP 8 menganjurkan `startswith`.'),
    ],
  },
  'mp-106-iterasi': {
    awal: [
      ...tujuan('Memakai `enumerate` untuk mendapat nomor urut sekaligus isi.', 'Memakai `zip` untuk berjalan di dua list secara berpasangan.', 'Mengurutkan dengan `sorted` dan kunci urut kustom.', 'Mengelompokkan data ke dalam dict berisi list.'),
      h('Berhenti memakai range(len(...))'),
      p('Pemula dari bahasa lain sering menulis `for i in range(len(daftar)):` lalu `daftar[i]`. Di Python, cara itu bertele-tele dan rawan salah index. Python menyediakan alat yang langsung memberikan apa yang kita perlukan.'),
      tabel(['Kebutuhan', 'Gaya kaku', 'Gaya Python'], ['isi saja', '`for i in range(len(x)): x[i]`', '`for v in x:`'], ['nomor + isi', '`for i in range(len(x)): i, x[i]`', '`for i, v in enumerate(x):`'], ['dua list berpasangan', '`for i in range(len(a)): a[i], b[i]`', '`for p, q in zip(a, b):`'], ['urut berdasarkan sesuatu', 'tulis algoritma urut sendiri', '`sorted(x, key=...)`']),
      h('Kunci urut: mengurutkan berdasarkan apa?'),
      p('`sorted` menerima argument `key`, yaitu function yang dipanggil untuk setiap item dan hasilnya dipakai untuk membandingkan. Bila `key` mengembalikan tuple, perbandingan dilakukan per element: element pertama dulu, dan bila sama barulah element kedua. Trik `-skor` membuat urutan menurun untuk skor tetapi tetap naik untuk nama.'),
      kode('Urut skor turun, nama naik', R`data = {"Rina": 88, "Ani": 92, "Budi": 88}
urut = sorted(data.items(), key=lambda kv: (-kv[1], kv[0]))
print(urut)`, 'Hasil: `[("Ani", 92), ("Budi", 88), ("Rina", 88)]`. `data.items()` menghasilkan pasangan (nama, skor); `kv[1]` = skor, `kv[0]` = nama.'),
    ],
    akhir: [
      h('Peringkat "kompetisi" (1, 2, 2, 4)'),
      p('Dalam peringkat kompetisi, peserta dengan skor sama mendapat peringkat sama, dan peringkat berikutnya melompat. Bila posisi ke-3 punya skor sama dengan posisi ke-2, ia memakai peringkat 2; posisi ke-4 tetap mendapat peringkat 4 karena sudah ada tiga orang di atasnya.'),
      info('`zip(a, b, strict=True)` (Python 3.10+) melempar `ValueError` bila panjang `a` dan `b` berbeda. Tanpa `strict`, `zip` diam-diam berhenti di list terpendek, sumber bug yang sulit dilacak.'),
      ...ringkasan('`enumerate(x, start=1)` memberi nomor mulai dari 1.', '`zip(..., strict=True)` memasangkan list dan menolak panjang yang berbeda.', '`sorted(x, key=lambda ...)`: kunci tuple untuk urutan bertingkat.', '`defaultdict(list)` memudahkan pengelompokan.'),
    ],
    panduan: [
      h('Function 1: peringkat(nilai)'),
      contoh(['`{"Rina": 88, "Ani": 92, "Budi": 88, "Dedi": 70}`', '`[(1, "Ani", 92), (2, "Budi", 88), (2, "Rina", 88), (4, "Dedi", 70)]`'], ['`{}`', '`[]`']),
      langkah('Urutkan pasangan `(nama, skor)` dengan `sorted` dan kunci `(-skor, nama)`.', 'Siapkan list hasil kosong.', 'Ulangi hasil urutan dengan `enumerate(..., start=1)` sehingga kamu mendapat `posisi`, `nama`, dan `skor`.', 'Bila hasil sudah berisi dan skor item terakhir di hasil sama dengan skor sekarang, pakai peringkat item terakhir itu. Selain itu pakai `posisi`.', 'Tambahkan tuple `(peringkat, nama, skor)` ke hasil.'),
      awas('Urutan isi tuple harus `(peringkat, nama, skor)` sesuai contoh.'),
      h('Function 2: kelompokkan(pasangan)'),
      contoh(['`[("Sibolga Kota", "D1"), ("Sibolga Utara", "D2"), ("Sibolga Kota", "D3")]`', '`{"Sibolga Kota": ["D1", "D3"], "Sibolga Utara": ["D2"]}`']),
      langkah('Buat `defaultdict(list)` (impor dari `collections`) atau dict biasa dengan `setdefault`.', 'Untuk setiap `(kategori, item)`, tambahkan item ke list milik kategorinya.', 'Kembalikan sebagai dict biasa dengan `dict(...)`; test memeriksa type-nya.'),
      h('Function 3: pasangkan(kunci, nilai)'),
      contoh(['`(["a", "b"], [1, 2])`', '`{"a": 1, "b": 2}`'], ['`(["a", "b"], [1])`', 'melempar `ValueError`']),
      langkah('`dict(zip(...))` membuat dict dari dua list.', 'Tambahkan `strict=True` pada `zip` agar panjang berbeda otomatis menjadi `ValueError`.'),
    ],
  },
  'mp-107-rapikan': {
    awal: [
      ...tujuan('Membaca catatan linter dan menemukan aturan PEP 8 yang dilanggar.', 'Memperbaiki gaya kode tanpa mengubah perilakunya (refactoring).', 'Menyadari bahwa gaya yang buruk sering menyembunyikan bug.'),
      h('Apa itu PEP 8?'),
      p('PEP adalah singkatan dari *Python Enhancement Proposal*, dokumen resmi komunitas Python. **PEP 8** berisi panduan gaya penulisan kode Python: indentasi, panjang baris, penamaan, susunan import, dan banyak lagi. Tujuannya satu: kode lebih mudah dibaca, karena kode jauh lebih sering dibaca daripada ditulis.'),
      p('Membaca PEP 8 dari awal sampai akhir tidak praktis untuk pemula. Karena itu digunakan **linter**, program yang membaca kodemu dan memberi catatan bila ada aturan yang dilanggar. Tempa menjalankan linter setiap kali kamu menekan "Jalankan test", dan setiap catatan kini menunjuk nomor bagian PEP 8-nya.'),
      kode('Contoh catatan linter', R`L1 E401 Beberapa import di satu baris · PEP 8 §3.7 Imports
L2 E302 Butuh 2 baris kosong sebelum definisi · PEP 8 §3.5 Blank Lines
L4 E711 Bandingkan dengan None memakai is · PEP 8 §9`, 'Bacanya: L1 = baris ke-1, E401 = kode aturan, lalu penjelasan dan rujukan PEP 8.'),
    ],
    akhir: [
      h('Urutan kerja merapikan kode'),
      langkah('Jalankan test dulu dengan kode apa adanya, catat perilaku mana yang sudah benar.', 'Perbaiki satu catatan lint dalam sekali ubah, lalu jalankan test lagi. Perubahan kecil lebih mudah dilacak bila ada yang rusak.', 'Mulai dari catatan paling atas; memperbaiki import dan baris kosong biasanya menggeser nomor baris catatan lain.', 'Setelah lint bersih, baca ulang kodenya: apakah ada bagian yang bisa lebih sederhana?'),
      ...ringkasan('PEP 8 = panduan gaya resmi Python; linter memeriksanya otomatis.', 'Kode lint: E/W pycodestyle, F pyflakes, N pep8-naming, B flake8-bugbear.', 'Refactoring = mengubah bentuk kode tanpa mengubah perilakunya, dibuktikan oleh test yang tetap lulus.'),
    ],
    panduan: [
      h('Peta pelanggaran di kode awal'),
      tabel(['Baris di kode awal', 'Masalah', 'Perbaikan'], ['`import math, statistics`', 'dua import satu baris, dan keduanya tidak dipakai', 'hapus baris itu'], ['`def HitungRataRata`', 'nama function CapWords', 'ganti menjadi `hitung_rata_rata`'], ['`Total = sum(data)`', 'local variable berhuruf kapital', '`total`'], ['`data == None or len(data) == 0`', 'comparator None dengan `==`, cek kosong dengan len', '`if not data:`'], ['`except:`', 'bare except', '`except (TypeError, ValueError):`'], ['`== True`', 'membandingkan boolean dengan `==`', 'cukup `if status_lulus(n):`'], ['spasi setelah `hasil += 1`', 'spasi di akhir baris', 'hapus'], ['antar `def`', 'tidak ada 2 baris kosong', 'sisipkan dua baris kosong']),
      langkah('Hapus baris import yang tidak dipakai.', 'Ganti nama function pertama dan variable `Total`.', 'Sederhanakan pengecekan kosong menjadi `if not data:` (ini menangani `None` dan list kosong sekaligus).', 'Ganti bare except menjadi dua exception yang memang mungkin muncul.', 'Rapikan `jumlah_lulus`: buang `== True`. Bonus: tulis ulang sebagai `sum(1 for n in daftar if status_lulus(n))`.', 'Beri dua baris kosong di antara setiap function, dan hapus spasi di akhir baris.'),
      contoh(['`status_lulus("abc")`', '`False` (ValueError ditangkap)'], ['`status_lulus(None)`', '`False` (TypeError ditangkap)'], ['`jumlah_lulus([90, "70", "x", None, 40, 60])`', '`3`']),
      awas('Bila hanya menangkap `ValueError`, `status_lulus(None)` akan error karena `float(None)` melempar `TypeError`.'),
    ],
  },
  'mp-108-kelas': {
    awal: [
      ...tujuan('Memahami kelas sebagai cetakan object, dan object sebagai hasil cetakannya.', 'Menulis `__init__`, method, dan `self`.', 'Memakai `@dataclass` untuk kelas yang terutama berisi data.', 'Membuat atribut hitungan dengan `@property`.', 'Menulis `__repr__` agar object mudah dibaca saat debugging.'),
      h('Kelas = cetakan kue'),
      p('Kelas adalah **cetakan**, object adalah **kue** yang dihasilkan. Satu kelas `Petugas` bisa menghasilkan banyak object petugas: Ani, Budi, dan seterusnya. Setiap object punya data sendiri (atribut, misalnya nama dan target) dan bisa melakukan sesuatu (method, misalnya menambah dokumen).'),
      kode('Kelas paling sederhana', R`class Petugas:
    def __init__(self, nama, target):
        self.nama = nama
        self.target = target

    def sapa(self):
        return f"Halo, saya {self.nama}"


ani = Petugas("Ani", 10)
print(ani.nama, ani.target)
print(ani.sapa())`, '`__init__` dijalankan otomatis saat object dibuat dengan `Petugas("Ani", 10)`. `self` adalah object itu sendiri; `self.nama = nama` menyimpan nama ke dalam object.'),
      info('Setiap method menerima `self` sebagai parameter pertama, tetapi saat memanggil kita tidak menuliskannya: `ani.sapa()`, bukan `ani.sapa(ani)`. Python mengisinya otomatis.'),
    ],
    akhir: [
      h('Kapan memakai dataclass, kapan kelas biasa?'),
      tabel(['Situasi', 'Pilihan'], ['object terutama membawa data (dokumen, koordinat, konfigurasi)', '`@dataclass`'], ['object punya aturan dan perilaku (validasi, hitungan, status)', 'kelas biasa, boleh berisi dataclass']),
      ...ringkasan('`class` membuat cetakan; memanggil kelas membuat object.', '`self` merujuk ke object yang sedang dipakai.', '`@dataclass` membuat `__init__`, `__repr__`, `__eq__` otomatis.', '`@property` = method yang diakses seperti atribut, read-only bila tanpa setter.', '`!r` di f-string memakai `repr()` sehingga teks ikut berkutip.'),
    ],
    panduan: [
      h('Bagian 1: dataclass Dokumen'),
      langkah('Impor `dataclass` dari modul `dataclasses`.', 'Tulis `@dataclass` tepat di atas `class Dokumen:`.', 'Isi kelasnya hanya dua baris anotasi: `kode: str` dan `status: str = "belum"`.'),
      contoh(['`Dokumen("A01")`', 'object dengan `kode="A01"`, `status="belum"`'], ['`Dokumen("A01") == Dokumen("A01")`', '`True` (berkat dataclass)']),
      h('Bagian 2: kelas Petugas'),
      langkah('Di `__init__`, periksa target dulu: bila `target <= 0`, `raise ValueError(...)`.', 'Simpan `nama` dan `target` ke `self`, lalu buat `self.dokumen = []`. List dibuat di dalam `__init__` sehingga setiap petugas punya list sendiri.', 'Method `tambah(self, dok)`: tambahkan `dok` ke `self.dokumen`.', 'Method `jumlah_selesai(self)`: hitung dokumen yang `status`-nya `"selesai"`.', 'Tulis `@property` di atas `def progres(self):` yang mengembalikan `jumlah_selesai() / target`.', 'Method `__repr__(self)` mengembalikan f-string `Petugas({self.nama!r}, {selesai}/{target})`.'),
      contoh(['petugas Ani target 10 dengan 1 dokumen selesai dan 1 belum', '`jumlah_selesai()` = 1, `progres` = 0.1, `repr` = `"Petugas(\'Ani\', 1/10)"`'], ['`Petugas("X", 0)`', 'melempar `ValueError`'], ['`p.progres = 1`', 'melempar `AttributeError` (read-only)']),
      awas('`self.dokumen = []` harus di dalam `__init__`. Bila ditulis sebagai atribut kelas (di luar `__init__`), semua petugas akan berbagi list yang sama, jebakan yang sama dengan default mutable.'),
    ],
  },
};

