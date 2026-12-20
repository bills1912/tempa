/** Penjelasan pemula Level 2 (Dasar): NumPy & pandas. */
import { R, awas, contoh, h, info, kode, langkah, p, ringkasan, tabel, tujuan, type Penjelasan } from './bantu.ts';

export const PENJELASAN_2: Record<string, Penjelasan> = {
  'mp-201-vektorisasi': {
    awal: [
      ...tujuan('Memahami mengapa data science memakai NumPy, bukan list biasa.', 'Membuat array dan membaca atribut `shape`, `dtype`, `ndim`.', 'Menghitung pada seluruh array tanpa loop (vektorisasi).', 'Menulis dua scaler feature yang dipakai di hampir semua model: min-max dan z-score.'),
      h('List vs array NumPy'),
      p('List Python bisa berisi apa saja (angka, teks, list lain) dan setiap isinya disimpan terpisah di memori. Fleksibel, tetapi lambat untuk hitungan. **Array NumPy** berisi angka ber-type sama yang disusun rapat, sehingga operasi dijalankan oleh kode C yang sangat cepat. Untuk sejuta angka, perbedaannya bisa ratusan kali lipat.'),
      kode('Perbedaan perilaku', R`import numpy as np

daftar = [1, 2, 3]
array = np.array([1, 2, 3])
print(daftar * 2)
print(array * 2)
print(array + array)`, 'List dikali 2 = list diulang `[1, 2, 3, 1, 2, 3]`. Array dikali 2 = setiap angka dikali 2: `[2 4 6]`. Inilah **vektorisasi**: operasi berlaku untuk setiap element sekaligus.'),
      h('Mengapa feature perlu diskalakan?'),
      p('Bayangkan dua feature: umur (20–70) dan pendapatan (1.000.000–50.000.000). Banyak model (KNN, regression teregularisasi, jaringan saraf) menganggap angka besar lebih penting, sehingga pendapatan mendominasi hanya karena satuannya. **Scaling** menyamakan range semua feature.'),
      tabel(['Scaler', 'Rumus', 'Hasil'], ['Min-max', '(x − min) / (max − min)', 'range 0 sampai 1'], ['Z-score (standardization)', '(x − rata-rata) / standard deviation', 'rata-rata 0, standard deviation 1']),
    ],
    akhir: [
      h('Standard deviation sampel vs populasi'),
      p('`x.std()` bawaan NumPy membagi dengan n (populasi). Statistik sampel membagi dengan n − 1, ditulis `x.std(ddof=1)`. pandas memakai `ddof=1` secara bawaan, NumPy `ddof=0`. Perbedaan kecil ini sering membuat hasil NumPy dan pandas tidak sama persis.'),
      ...ringkasan('Array NumPy = angka ber-type sama, cepat, operasinya per element.', 'Ubah input apa pun ke array dengan `np.asarray(x, dtype=float)`.', 'Min-max ke 0–1; z-score ke rata-rata 0, standard deviation 1.', '`ddof=1` untuk standard deviation sampel.'),
    ],
    panduan: [
      h('Function 1: minmax(x)'),
      contoh(['`[10, 20, 15, 30]`', '`array([0. , 0.5 , 0.25, 1. ])`']),
      langkah('Ubah input menjadi array float: `x = np.asarray(x, dtype=float)`. Dengan begitu function menerima list maupun array.', 'Hitung `x.min()` dan `x.max()`.', 'Kembalikan `(x - min) / (max - min)` dalam satu expression. Karena `x` array, pengurangan dan pembagian berlaku untuk semua element.'),
      awas('Test melarang loop (`for`, `while`, comprehension) di function ini. Kode awal yang memakai `for` + `append` harus diganti seluruhnya.'),
      h('Function 2: zscore(x)'),
      contoh(['`[2, 4, 4, 4, 5, 5, 7, 9]`', 'rata-rata 5, standard deviation sampel ≈ 2,138; hasil pertama ≈ −1,403']),
      langkah('Ubah ke array float.', 'Kurangi dengan `x.mean()`, lalu bagi dengan `x.std(ddof=1)`.', 'Kembalikan hasilnya (type `ndarray`).'),
    ],
  },
  'mp-202-mask': {
    awal: [
      ...tujuan('Membuat **boolean mask** dari perbandingan array.', 'Memakai mask untuk menyaring, menghitung, dan mengganti nilai.', 'Menggabungkan beberapa syarat dengan `&`, `|`, `~`.', 'Menghitung kuartil dan mendeteksi outlier dengan aturan IQR (Tukey).'),
      h('Mask = saringan berbentuk True/False'),
      p('Membandingkan array dengan angka menghasilkan array berisi `True`/`False` dengan panjang sama. Array ini disebut **mask**. Bila dipakai sebagai index (`x[mask]`), hanya element yang bernilai `True` yang diambil. Karena `True` dihitung 1 dan `False` 0, `mask.sum()` langsung memberi jumlah element yang memenuhi syarat.'),
      kode('Mask langkah demi langkah', R`x = np.array([80, 410, 120, 15])
tinggi = x > 300
print(tinggi)
print(x[tinggi])
print(tinggi.sum())`, 'Cetakan: `[False  True False False]`, lalu `[410]`, lalu `1`.'),
      h('Kuartil dan IQR'),
      p('Urutkan data dari kecil ke besar. **Q1** (persentil 25) adalah nilai yang 25% data berada di bawahnya; **Q3** (persentil 75) yang 75% data di bawahnya. Jarak keduanya, **IQR = Q3 − Q1**, mengukur sebaran bagian tengah data. Aturan Tukey: nilai di bawah Q1 − 1,5·IQR atau di atas Q3 + 1,5·IQR dianggap outlier. Inilah garis "kumis" pada boxplot.'),
    ],
    akhir: [
      h('Mengapa & dan |, bukan and dan or?'),
      p('`and`/`or` Python bekerja untuk satu nilai benar/salah. Array berisi banyak nilai, sehingga Python tidak tahu harus menilai "seluruh array" sebagai benar atau salah, lalu melempar `ValueError: The truth value of an array ... is ambiguous`. Operator `&`, `|`, `~` bekerja per element. Karena urutan prioritasnya lebih tinggi dari `<`, setiap perbandingan **wajib** diberi kurung: `(x > 1) & (x < 5)`.'),
      ...ringkasan('Perbandingan array → mask boolean.', '`x[mask]` menyaring, `mask.sum()` menghitung.', '`&` (dan), `|` (atau), `~` (bukan), dengan kurung di setiap syarat.', 'Outlier Tukey: di luar [Q1 − k·IQR, Q3 + k·IQR].'),
    ],
    panduan: [
      h('Function 1: ringkasan(x)'),
      p('Data contoh: `[80, 95, 410, 120, 15, 600, 100, 90, 85, 110]`.'),
      contoh(['data contoh', '`n` = 10, `median` = 97.5, `iqr` = Q3 − Q1']),
      langkah('Ubah ke array float.', 'Ambil Q1 dan Q3 sekaligus: `q1, q3 = np.percentile(x, [25, 75])`.', 'Susun dict dengan enam kunci persis: `"n"`, `"mean"`, `"median"`, `"q1"`, `"q3"`, `"iqr"`.', 'Ubah nilai ke type Python biasa: `int(x.size)` untuk n dan `float(...)` untuk sisanya.'),
      h('Function 2: mask_outlier(x, k=1.5)'),
      contoh(['data contoh, `k=1.5`', 'mask yang memilih `[410, 15, 600]`'], ['data contoh, `k=3`', 'hanya 2 nilai yang tertandai']),
      langkah('Hitung Q1, Q3, dan IQR seperti di atas.', 'Buat batas bawah `q1 - k * iqr` dan batas atas `q3 + k * iqr`.', 'Kembalikan `(x < batas_bawah) | (x > batas_atas)`.'),
      awas('Jangan lupa kurung di kedua sisi `|`. Tanpa kurung, Python membaca expression dengan urutan yang salah.'),
    ],
  },
  'mp-203-broadcasting': {
    awal: [
      ...tujuan('Memahami aturan broadcasting NumPy.', 'Menambah dimensi dengan `None` (atau `np.newaxis`).', 'Menghitung matrix jarak semua-ke-semua tanpa loop.', 'Membangun klasifier K-Nearest Neighbors (KNN) sederhana.'),
      h('Broadcasting: merentangkan bentuk'),
      p('Menambahkan angka 5 ke array berisi 3 element sebenarnya menjumlahkan dua bentuk berbeda. NumPy "merentangkan" 5 menjadi `[5, 5, 5]` tanpa benar-benar meng-copy-nya. Aturan umumnya: bandingkan bentuk dua array **dari kanan**. Setiap pasangan dimensi harus sama, atau salah satunya bernilai 1. Dimensi bernilai 1 direntangkan.'),
      kode('Melihat bentuk', R`A = np.zeros((4, 3))
print(A[:, None, :].shape)
B = np.zeros((5, 3))
print(B[None, :, :].shape)
print((A[:, None, :] - B[None, :, :]).shape)`, 'Bentuknya `(4, 1, 3)` dan `(1, 5, 3)`. Selisihnya berbentuk `(4, 5, 3)`: setiap titik A dikurangi setiap titik B, untuk ketiga koordinat.'),
      h('Ide KNN'),
      p('Untuk menebak kelas titik baru, cari **k** titik latih yang paling dekat, lalu pilih kelas yang paling banyak di antara mereka (voting). Tidak ada "pelatihan" sungguhan; semua kerja terjadi saat prediksi, terutama menghitung jarak.'),
    ],
    akhir: [
      h('Dari selisih ke jarak Euclidean'),
      langkah('Selisih `(n, m, d)` dikuadratkan per element.', 'Dijumlah pada sumbu koordinat (`axis=2`), menghasilkan `(n, m)`.', 'Diakarkan, sehingga `D[i, j]` = jarak titik uji ke-i ke titik latih ke-j.'),
      info('`np.argsort(D, axis=1)` mengurutkan **index** per baris dari jarak terkecil. Mengambil `[:, :k]` memberi index k tetangga terdekat setiap titik uji.'),
      ...ringkasan('Broadcasting menyamakan bentuk dari kanan; dimensi 1 direntangkan.', '`x[:, None]` menambah sumbu berukuran 1.', 'Jarak semua-ke-semua: `sqrt(((A[:, None] - B[None]) ** 2).sum(axis=2))`.', 'KNN = jarak, urutkan, ambil k terdekat, voting.'),
    ],
    panduan: [
      h('Function 1: jarak_euclid(A, B)'),
      contoh(['A berbentuk (5, 3), B berbentuk (7, 3)', 'matrix (5, 7); `D[2, 4]` = jarak A[2] ke B[4]']),
      langkah('Ubah A dan B ke array float.', 'Bentuk selisih `(n, m, d)` dengan menambah sumbu: A menjadi `A[:, None, :]` dan B menjadi `B[None, :, :]`.', 'Kuadratkan, jumlahkan pada `axis=2`, lalu `np.sqrt`.'),
      awas('Tanpa loop. Test memeriksa function ini tidak memakai `for`, `while`, atau comprehension.'),
      h('Function 2: knn_prediksi(X_latih, y_latih, X_uji, k=3)'),
      contoh(['titik uji `[0.1, -0.2]` dekat klaster kelas 0', '`0`'], ['titik uji `[3.9, 4.2]` dekat klaster kelas 1', '`1`']),
      langkah('Hitung `D = jarak_euclid(X_uji, X_latih)` sehingga barisnya titik uji.', 'Ambil index k terdekat per baris: `np.argsort(D, axis=1)[:, :k]`.', 'Ubah index menjadi label: `np.asarray(y_latih)[idx]`, berbentuk `(n_uji, k)`.', 'Untuk setiap baris label, cari label terbanyak dengan `np.bincount(baris).argmax()`. Bila seri, `argmax` otomatis memilih label terkecil.', 'Kembalikan hasilnya sebagai array.'),
    ],
  },
  'mp-210-sumbu': {
    awal: [
      ...tujuan('Memahami arti `axis` pada function agregasi.', 'Menjaga bentuk dengan `keepdims=True`.', 'Membagi dengan aman ketika penyebut bisa nol.', 'Menghitung selisih berurutan dengan `np.diff`.'),
      h('axis = sumbu yang dilipat'),
      p('Matrix 2D punya dua sumbu: **axis 0** berjalan ke bawah (antar-baris) dan **axis 1** berjalan ke kanan (antar-kolom). `M.sum(axis=0)` menjumlahkan ke bawah, sehingga hasilnya satu angka per **kolom**. `M.sum(axis=1)` menjumlahkan ke kanan, satu angka per **baris**. Cara mengingatnya: sumbu yang disebut adalah sumbu yang hilang.'),
      kode('Contoh matrix desa × bulan', R`M = np.array([[10, 20, 30],
              [5, 5, 5]])
print(M.sum(axis=0))
print(M.sum(axis=1))
print(M.sum(axis=1, keepdims=True))`, 'Hasil: `[15 25 35]` (per bulan), `[60 15]` (per desa), dan `[[60] [15]]` yang berbentuk kolom `(2, 1)`.'),
      h('Pembagian dengan nol'),
      p('Membagi dengan nol di NumPy tidak menghentikan program; hasilnya `inf` atau `nan` disertai warning. Untuk data nyata (desa tanpa produksi), kita ingin hasil 0. `np.divide(a, b, out=..., where=...)` hanya membagi di posisi yang memenuhi syarat dan membiarkan nilai `out` di posisi lain.'),
    ],
    akhir: [
      ...ringkasan('`axis=0` → per kolom, `axis=1` → per baris.', '`keepdims=True` mempertahankan dimensi agar bisa di-broadcast kembali.', '`np.divide(..., out=np.zeros_like(M), where=total != 0)` = pembagian aman.', '`argmax` memberi posisi nilai terbesar; `np.diff(M, axis=1)` memberi perubahan antarkolom.'),
    ],
    panduan: [
      p('Matrix contoh: baris 0 `[10, 20, 30, 40]`, baris 1 `[0, 0, 0, 0]`, baris 2 `[50, 40, 30, 80]`.'),
      h('Function 1: rata_bulan(M)'),
      contoh(['matrix contoh', '`[20, 20, 20, 40]`']),
      langkah('Rata-rata ke bawah: `mean(axis=0)`.'),
      h('Function 2: desa_terbaik(M)'),
      contoh(['matrix contoh', '`2` (total 200)']),
      langkah('Jumlah per baris dengan `sum(axis=1)`, lalu `argmax()`.', 'Bungkus dengan `int(...)` karena test meminta type int Python.'),
      h('Function 3: proporsi_baris(M)'),
      contoh(['matrix contoh', 'baris 0 = `[0.1, 0.2, 0.3, 0.4]`, baris 1 = nol semua']),
      langkah('Ubah ke float.', 'Hitung total per baris dengan `keepdims=True` (bentuk `(3, 1)`).', 'Bagi memakai `np.divide` dengan `out=np.zeros_like(M)` dan `where=total != 0`.'),
      awas('Test mengubah warning menjadi error. `M / total` biasa akan memicu warning pembagian nol dan membuat test gagal.'),
      h('Function 4: perubahan(M)'),
      contoh(['matrix contoh', 'baris 2 = `[-10, -10, 50]`, bentuk keseluruhan `(3, 3)`']),
      langkah('`np.diff(M, axis=1)` mengurangkan setiap kolom dengan kolom sebelumnya.'),
    ],
  },
  'mp-211-ndvi': {
    awal: [
      ...tujuan('Memperlakukan citra satelit sebagai array angka.', 'Menghitung index vegetasi NDVI per piksel.', 'Mengklasifikasikan nilai kontinu menjadi kelas dengan `np.select`.', 'Menghitung persentase kelas dengan `np.bincount`.'),
      h('Citra = tabel angka'),
      p('Sebuah band citra Sentinel-2 hanyalah tabel angka: setiap sel adalah piksel, dan angkanya adalah pantulan cahaya pada panjang gelombang tertentu. Vegetasi sehat memantulkan banyak **inframerah dekat (NIR)** dan menyerap banyak **merah**. NDVI memanfaatkan perbedaan itu:'),
      p('**NDVI = (NIR − Merah) / (NIR + Merah)**. Nilainya selalu antara −1 dan 1. Mendekati 1 berarti vegetasi rapat, sekitar 0 berarti tanah atau bangunan, negatif biasanya air.'),
      kode('Jebakan type uint16', R`nir = np.array([500], dtype=np.uint16)
red = np.array([900], dtype=np.uint16)
print(nir - red)
print(nir.astype(float) - red)`, '`uint16` tidak bisa negatif, jadi 500 − 900 "berputar" menjadi 65136. Ubah ke float sebelum menghitung.'),
    ],
    akhir: [
      h('np.select seperti if-elif berlapis'),
      kode('Pola', R`kondisi = [np.isnan(v), v < 0, v < 0.2, v < 0.5]
pilihan = [-1, 0, 1, 2]
kelas = np.select(kondisi, pilihan, default=3)`, 'Untuk setiap piksel, kondisi pertama yang benar menentukan hasil. Piksel yang tidak memenuhi satu pun mendapat `default`.'),
      ...ringkasan('Ubah band integer ke float sebelum aritmetika.', 'Pembagian aman: `np.divide(..., out=np.full(shape, np.nan), where=penyebut != 0)`.', 'NaN harus dicek pertama karena semua perbandingan dengan NaN bernilai False.', '`np.bincount(k, minlength=4)` menghitung kemunculan 0, 1, 2, 3.'),
    ],
    panduan: [
      h('Function 1: ndvi(nir, red)'),
      contoh(['NIR 3000, merah 1000', '`0.5`'], ['NIR 500, merah 900', '`-400/1400 ≈ -0.286`'], ['NIR 0, merah 0', '`NaN`']),
      langkah('Ubah keduanya ke float dengan `np.asarray(..., dtype=float)`.', 'Hitung penyebut `nir + red`.', 'Bagi dengan `np.divide`, `out` berisi NaN (`np.full(nir.shape, np.nan)`), dan `where=penyebut != 0`.'),
      h('Function 2: kelas_ndvi(v)'),
      contoh(['`[nan, -0.3, 0.0, 0.19, 0.2, 0.49, 0.5, 0.9]`', '`[-1, 0, 1, 1, 2, 2, 3, 3]`']),
      langkah('Susun list kondisi berurutan dari NaN, < 0, < 0,2, < 0,5.', 'Susun list nilai yang bersesuaian.', 'Panggil `np.select` dengan `default=3`, lalu `.astype(int)`.'),
      awas('Batas memakai `<`, sehingga 0,2 masuk kelas 2 dan 0,5 masuk kelas 3.'),
      h('Function 3: persen_kelas(k)'),
      contoh(['`[-1, 0, 1, 1, 3, 3, 3, -1, 2, 3]`', '`[12.5, 25.0, 12.5, 50.0]`']),
      langkah('Buang piksel tidak valid: `valid = k[k >= 0]`.', 'Hitung kemunculan tiap kelas: `np.bincount(valid, minlength=4)`.', 'Bagi dengan jumlah piksel valid, kali 100.'),
    ],
  },
  'mp-204-seleksi': {
    awal: [
      ...tujuan('Memahami DataFrame dan Series di pandas.', 'Memilih kolom dan baris dengan `[]`, `loc`, `iloc`, dan filter boolean.', 'Mengurutkan dengan `sort_values` dan mengambil N teratas per kelompok.', 'Menulis rangkaian method chaining yang rapi.'),
      h('DataFrame = tabel Excel yang bisa diprogram'),
      p('**DataFrame** adalah tabel dengan baris dan kolom berlabel. Setiap kolom adalah **Series**, yaitu array NumPy yang punya label baris (**index**). Hampir semua data survei dan administrasi yang kamu olah akan berbentuk DataFrame.'),
      kode('Membuat dan melihat DataFrame', R`import pandas as pd

df = pd.DataFrame({
    "desa": ["Sigama", "Lontar", "Sigama"],
    "komoditas": ["kopi", "kopi", "sawit"],
    "kg": [420, 610, 180],
})
print(df.shape)
print(df.head())
print(df["kg"].mean())`, '`shape` memberi (jumlah baris, jumlah kolom) = (3, 3). `df["kg"]` mengambil satu kolom sebagai Series.'),
      tabel(['Cara memilih', 'Contoh', 'Artinya'], ['satu kolom', '`df["kg"]`', 'Series'], ['beberapa kolom', '`df[["desa", "kg"]]`', 'DataFrame (perhatikan kurung ganda)'], ['filter baris', '`df[df["kg"] > 300]`', 'baris yang kg-nya > 300'], ['label', '`df.loc[0, "desa"]`', 'baris berlabel 0, kolom desa'], ['posisi', '`df.iloc[0, 0]`', 'baris pertama, kolom pertama']),
    ],
    akhir: [
      h('Membaca method chaining'),
      p('Setiap method pandas mengembalikan DataFrame baru, sehingga bisa disambung: urutkan, lalu kelompokkan, lalu ambil kepala, lalu reset index. Membungkus rangkaian dengan kurung memungkinkan satu method per baris, sehingga mudah dibaca dan dikomentari.'),
      info('`groupby(...).head(n)` mengambil n baris **pertama** setiap kelompok sesuai urutan saat ini. Karena itu urutkan dulu, baru ambil kepalanya.'),
      ...ringkasan('DataFrame = tabel, Series = satu kolom berlabel.', 'Filter baris dengan mask boolean; `isin` untuk "termasuk salah satu dari".', '`sort_values` bisa beberapa kolom dengan arah berbeda.', '`reset_index(drop=True)` memberi nomor baris baru 0, 1, 2, …'),
    ],
    panduan: [
      h('Function 1: top_n_per_grup(df, grup, nilai, n=2)'),
      contoh(['data contoh, grup `"desa"`, nilai `"kg"`, n 2', 'kg berurutan `[90, 610, 350, 420, 240]` dengan index 0–4']),
      langkah('Urutkan dengan dua kolom: `[grup, nilai]` dan arah `ascending=[True, False]` (desa A–Z, nilai terbesar dulu).', 'Kelompokkan berdasarkan `grup`, lalu ambil `head(n)`.', 'Reset index dengan `drop=True` agar index lama tidak menjadi kolom.', 'Tulis sebagai rangkaian di dalam kurung agar tiap baris ≤ 88 karakter.'),
      awas('Nama kolom datang dari parameter `grup` dan `nilai`, jangan ditulis langsung sebagai `"desa"` / `"kg"`.'),
      h('Function 2: saring_komoditas(df, daftar)'),
      contoh(['`daftar = ["sawit", "karet"]`', 'baris dengan kg `[180, 350]`']),
      langkah('Buat mask dengan `df["komoditas"].isin(daftar)`.', 'Pakai mask untuk menyaring `df`.'),
    ],
  },
  'mp-205-groupby': {
    awal: [
      ...tujuan('Menggabungkan dua tabel dengan `merge` (seperti VLOOKUP).', 'Memahami jenis join: inner, left, outer.', 'Meringkas per kelompok dengan `groupby` + named aggregation.', 'Mencegah baris berlipat dengan argument `validate`.'),
      h('merge = VLOOKUP yang lebih kuat'),
      p('Data rumah tangga sering hanya menyimpan **kode desa**, sedangkan nama kecamatan ada di tabel reference wilayah. `merge` mencocokkan baris kedua tabel berdasarkan kolom kunci yang sama, lalu menempelkan kolom dari tabel kanan ke tabel kiri.'),
      kode('Join kiri', R`rt = pd.DataFrame({"kode_desa": [1, 1, 2], "pendapatan": [2.0, 3.0, 4.5]})
wilayah = pd.DataFrame({"kode_desa": [1, 2], "kecamatan": ["Utara", "Kota"]})
print(rt.merge(wilayah, on="kode_desa", how="left"))`, 'Setiap baris rt mendapat kolom `kecamatan`. `how="left"` mempertahankan semua baris rt walaupun kodenya tidak ditemukan (kecamatannya NaN).'),
      h('groupby: pisah, hitung, gabung'),
      p('`groupby("kecamatan")` memisahkan tabel menjadi kelompok per kecamatan, lalu function agregasi (jumlah, rata-rata, banyak baris) dihitung untuk setiap kelompok, dan hasilnya digabung menjadi tabel ringkasan dengan satu baris per kecamatan.'),
    ],
    akhir: [
      h('Bahaya merge tanpa validasi'),
      p('Bila tabel wilayah tidak sengaja memuat kode desa 1 dua kali, setiap rumah tangga di desa 1 akan muncul **dua kali** setelah merge. Total pendapatan dan jumlah rumah tangga jadi salah tanpa ada pesan error. `validate="m:1"` (many-to-one) memastikan setiap kunci di tabel kanan unik; bila tidak, pandas melempar `MergeError`.'),
      ...ringkasan('`merge(..., on=kunci, how="left")` menempelkan kolom reference.', '`validate="m:1"` mencegah baris berlipat diam-diam.', 'Named aggregation: `agg(nama_hasil=("kolom", "fungsi"))`.', '`size` menghitung baris, `count` hanya nilai non-kosong.'),
    ],
    panduan: [
      h('Function: rekap_kecamatan(rt, wilayah)'),
      contoh(['6 rumah tangga di 3 desa; desa 1 & 2 di Sibolga Utara, desa 3 di Sibolga Kota', 'Sibolga Kota: 3 RT, total anggota 12. Sibolga Utara: 3 RT, rata pendapatan 9,5/3']),
      langkah('Gabungkan `rt` dengan `wilayah` memakai `on="kode_desa"`, `how="left"`, dan `validate="m:1"`.', 'Kelompokkan hasil gabungan berdasarkan `"kecamatan"`.', 'Pakai named aggregation untuk tiga kolom: `jumlah_rt=("kode_desa", "size")`, `rata_pendapatan=("pendapatan", "mean")`, `total_anggota=("anggota", "sum")`.', 'Urutkan dengan `sort_values("jumlah_rt", ascending=False)`.'),
      awas('Urutan nama kolom hasil harus persis `jumlah_rt`, `rata_pendapatan`, `total_anggota`.'),
      contoh(['tabel wilayah dengan kode desa ganda', 'melempar `pd.errors.MergeError`']),
    ],
  },
  'mp-206-missing': {
    awal: [
      ...tujuan('Mengenali missing value yang "menyamar" sebagai angka nol.', 'Mengganti nilai tertentu dengan `NaN`.', 'Mengisi missing value dengan median.', 'Memahami **data leakage** dan cara mencegahnya.'),
      h('NaN: tanda "tidak ada data"'),
      p('pandas memakai `NaN` (*Not a Number*) untuk menandai sel kosong. Function statistik pandas otomatis mengabaikan NaN, sehingga rata-rata dihitung dari data yang ada saja. Masalahnya, data lapangan sering menulis "tidak ada" sebagai 0. Tekanan darah 0 atau IMT 0 jelas tidak mungkin; bila dibiarkan, rata-rata akan tertarik ke bawah.'),
      kode('Efek nol palsu pada rata-rata', R`s = pd.Series([120, 0, 140, 130])
print(s.mean())
print(s.replace(0, np.nan).mean())`, 'Hasil 97,5 (salah) vs 130 (benar). Nol palsu sangat merusak statistik.'),
      h('Data leakage'),
      p('Model dievaluasi dengan test data yang "belum pernah dilihat". Bila median untuk imputation dihitung dari **seluruh** data, informasi dari test data ikut masuk ke proses pelatihan. Skor evaluasi jadi sedikit terlalu bagus dan tidak mencerminkan kinerja di dunia nyata. Aturannya: semua statistik dihitung dari training data, lalu diterapkan ke latih dan uji.'),
    ],
    akhir: [
      ...ringkasan('Ubah penanda kosong (0, −1, 999, "-") menjadi `NaN` dulu.', 'Selalu bekerja pada copy (`df.copy()`) bila tidak ingin mengubah data asli.', 'Statistik imputation dari training data saja.', 'Median lebih tahan outlier daripada rata-rata.'),
    ],
    panduan: [
      h('Function 1: nol_jadi_nan(df, kolom)'),
      contoh(['Glukosa `[100, 0, 140, 120]`', 'Glukosa `[100, NaN, 140, 120]`; kolom `Hamil` tetap berisi 0']),
      langkah('Buat copy: `df = df.copy()`.', 'Untuk kolom-kolom di parameter `kolom` saja, ganti 0 dengan `np.nan` memakai `replace`.', 'Kembalikan copy-nya.'),
      awas('Kolom `Hamil` boleh bernilai 0 dengan sah. Jangan ganti nol di seluruh DataFrame.'),
      h('Function 2: imputasi_median(latih, uji, kolom)'),
      contoh(['latih Glukosa `[100, NaN, 140, 120]`', 'median latih = 120; uji `[NaN, 200]` menjadi `[120, 200]`']),
      langkah('Hitung `median = latih[kolom].median()` (Series berisi median per kolom).', 'Buat copy latih dan uji.', 'Isi NaN pada kolom tersebut di kedua tabel dengan `fillna(median)`.', 'Kembalikan tuple `(latih_baru, uji_baru, median)`.'),
      awas('Kode awal menggabungkan latih dan uji sebelum menghitung median. Itulah data leakage yang harus kamu hilangkan.'),
    ],
  },
  'mp-207-waktu': {
    awal: [
      ...tujuan('Mengubah teks tanggal menjadi type `datetime`.', 'Meringkas data per bulan dengan `resample`.', 'Menghitung pertumbuhan dengan `pct_change`.', 'Menghaluskan deret dengan rata-rata bergerak (`rolling`).'),
      h('Teks tanggal vs tanggal sungguhan'),
      p('Teks `"2026-02-11"` hanya deretan karakter: Python tidak tahu itu bulan Februari. Setelah diubah dengan `pd.to_datetime`, kita bisa mengambil bulannya, menghitung selisih hari, mengurutkan dengan benar, dan mengelompokkan per periode.'),
      kode('Mengubah dan memakai tanggal', R`df["tanggal"] = pd.to_datetime(df["tanggal"])
print(df["tanggal"].dt.month)
print(df["tanggal"].max() - df["tanggal"].min())`, 'Accessor `.dt` membuka atribut tanggal: `year`, `month`, `day`, `day_name()`, dan lainnya.'),
      h('resample = groupby menurut waktu'),
      p('Setelah tanggal dijadikan index, `resample("MS")` mengelompokkan baris per bulan (MS = *month start*, label di tanggal 1). Bedanya dengan groupby: bulan yang tidak punya transaksi tetap muncul, dengan jumlah 0. Hal ini penting agar grafik deret waktu tidak "melompati" bulan.'),
    ],
    akhir: [
      tabel(['Metode', 'Contoh hasil dari [100, 150, 120]'], ['`diff()`', '`[NaN, 50, -30]`'], ['`pct_change()`', '`[NaN, 0.5, -0.2]`'], ['`rolling(2).mean()`', '`[NaN, 125, 135]`'], ['`rolling(2, min_periods=1).mean()`', '`[100, 125, 135]`'], ['`shift(1)`', '`[NaN, 100, 150]`']),
      ...ringkasan('`pd.to_datetime` dulu, baru analisis waktu.', '`set_index("tanggal").resample("MS").sum()` = total per bulan.', '`pct_change` × 100 = pertumbuhan persen.', '`min_periods=1` mengisi awal deret dengan data yang ada.'),
    ],
    panduan: [
      h('Function 1: bulanan(df)'),
      contoh(['transaksi 5 & 20 Januari (100 + 50), 11 Februari (300), 2 & 30 April (120 + 30)', '`[150, 300, 0, 150]` dengan index 1 Jan, 1 Feb, 1 Mar, 1 Apr']),
      langkah('Ubah kolom `tanggal` dengan `pd.to_datetime`. Pakai `assign` agar df asli tidak berubah.', 'Jadikan tanggal sebagai index: `set_index("tanggal")`, lalu ambil kolom `"nilai"`.', 'Panggil `resample("MS").sum()`.'),
      h('Function 2: pertumbuhan(s)'),
      contoh(['`[100, 150, 120]`', '`[NaN, 50.0, -20.0]`']),
      langkah('`s.pct_change()` memberi perubahan relatif (0,5 = 50%).', 'Kalikan 100 dengan `mul(100)` lalu `round(2)`.'),
      h('Function 3: rata_bergerak(s, jendela=3)'),
      contoh(['`[3, 6, 9, 12]`', '`[3.0, 4.5, 6.0, 9.0]`']),
      langkah('`s.rolling(jendela, min_periods=1).mean()`.'),
    ],
  },
  'mp-208-pivot': {
    awal: [
      ...tujuan('Membedakan bentuk data panjang (*long*) dan lebar (*wide*).', 'Mengubah panjang → lebar dengan `pivot_table`.', 'Mengubah lebar → panjang dengan `melt`.', 'Membuat tabel silang persen dengan `crosstab`.'),
      h('Dua bentuk tabel yang sama'),
      p('**Bentuk panjang**: satu baris untuk setiap pasangan desa dan tahun.'),
      tabel(['desa', 'tahun', 'produksi'], ['Aek', '2024', '15'], ['Aek', '2025', '20'], ['Sigama', '2024', '7']),
      p('**Bentuk lebar**: satu baris per desa, tahun menjadi kolom.'),
      tabel(['desa', '2024', '2025'], ['Aek', '15', '20'], ['Sigama', '7', '0']),
      p('Bentuk panjang memudahkan analisis dan grafik (satu baris = satu pengamatan). Bentuk lebar memudahkan dibaca manusia dan dicetak sebagai tabel publikasi. Analis data sering bolak-balik di antara keduanya.'),
    ],
    akhir: [
      ...ringkasan('`pivot_table(index, columns, values, aggfunc, fill_value)` → bentuk lebar.', '`melt(id_vars, var_name, value_name)` → bentuk panjang.', '`crosstab(a, b, normalize="index")` → proporsi per baris.'),
    ],
    panduan: [
      h('Function 1: ke_lebar(df)'),
      contoh(['Aek 2024 tercatat dua kali (10 dan 5)', 'sel Aek–2024 = 15 (dijumlah)'], ['desa tanpa data di suatu tahun', 'sel berisi 0']),
      langkah('Panggil `df.pivot_table` dengan `index="desa"`, `columns="tahun"`, `values="produksi"`.', 'Tambahkan `aggfunc="sum"` dan `fill_value=0`.'),
      h('Function 2: ke_panjang(lebar)'),
      contoh(['hasil `ke_lebar` dari data contoh', 'kolom `desa, tahun, produksi`; produksi `[15, 20, 7, 9]`']),
      langkah('`reset_index()` agar `desa` kembali menjadi kolom biasa.', '`melt(id_vars="desa", var_name="tahun", value_name="produksi")`.', 'Urutkan berdasarkan `["desa", "tahun"]` dan reset index dengan `drop=True`.'),
      h('Function 3: persen_silang(df, a, b)'),
      contoh(['kecamatan A: L, P, P; kecamatan B: L', 'A–P = 66.7, B–L = 100.0']),
      langkah('`pd.crosstab(df[a], df[b], normalize="index")`.', 'Kalikan 100 lalu bulatkan 1 desimal.'),
    ],
  },
  'mp-209-teks': {
    awal: [
      ...tujuan('Memakai accessor `.str` untuk mengolah seluruh kolom teks.', 'Membaca dan menulis pattern **regular expression** (regex) dasar.', 'Mengekstrak bagian teks menjadi kolom baru.', 'Menormalkan isian bebas menjadi kategori baku.'),
      h('Mengapa .str?'),
      p('Method string Python seperti `strip()` bekerja pada satu teks. Untuk satu kolom berisi ribuan teks, pandas menyediakan `.str` yang menerapkan method yang sama ke semua baris dan aman bila ada NaN.'),
      h('Regex dalam 5 menit'),
      p('Regex adalah bahasa mini untuk mendeskripsikan pattern teks. Pattern `KEC-(\\d+)\\s+(.+)` dibaca: tulisan `KEC-`, lalu **grup 1** berisi satu atau lebih digit, lalu satu atau lebih spasi, lalu **grup 2** berisi sisa karakter apa saja. Bagian dalam kurung adalah yang "ditangkap".'),
      tabel(['Simbol', 'Arti', 'Cocok dengan'], ['`\\d`', 'digit 0–9', '`7`'], ['`\\s`', 'spasi / tab', '` `'], ['`.`', 'karakter apa saja', '`a`, `#`'], ['`+`', 'satu kali atau lebih', '`\\d+` → `001`'], ['`[^a-z]`', 'bukan huruf a–z', '`(`, ` `, `-`'], ['`( )`', 'grup tangkap', 'bagian yang diambil']),
      info('Tulis pattern regex sebagai *raw string* `r"..."`. Tanpa `r`, Python menafsirkan backslash lebih dulu, sehingga `\\d` harus ditulis `\\\\d`.'),
    ],
    akhir: [
      ...ringkasan('`.str.strip()`, `.str.lower()`, `.str.replace()` bekerja per baris.', '`.str.extract(pola)` mengubah grup tangkap menjadi kolom.', '`map(dict)` memetakan nilai; yang tidak ada di dict menjadi NaN, isi dengan `fillna`.', '`df.rename(columns=fungsi)` mengganti semua nama kolom sekaligus.'),
    ],
    panduan: [
      h('Function 1: bersihkan_kolom(df)'),
      contoh(['`" Nama Responden "`', '`"nama_responden"`'], ['`"Umur (th)"`', '`"umur_th"`'], ['`"Status-Kawin"`', '`"status_kawin"`']),
      langkah('Tulis function bantu untuk satu nama: `strip()`, `lower()`, lalu `re.sub(r"[^0-9a-z]+", "_", ...)` untuk mengganti setiap kelompok karakter aneh dengan satu `_`.', 'Buang `_` di awal/akhir dengan `.strip("_")`.', 'Terapkan ke semua kolom dengan `df.rename(columns=fungsi_bantu)`; `rename` mengembalikan DataFrame baru sehingga df asli aman.'),
      h('Function 2: pisah_kode(s)'),
      contoh(['`"KEC-001 Sibolga Kota"`', '`kode = 1`, `nama = "Sibolga Kota"`']),
      langkah('`s.str.extract(r"KEC-(\\d+)\\s+(.+)")` menghasilkan DataFrame dua kolom.', 'Beri nama kolom `["kode", "nama"]`.', 'Ubah kolom kode menjadi int dengan `astype({"kode": int})`.'),
      h('Function 3: normalisasi_kategori(s, peta)'),
      contoh(['`[" Nelayan", "PETANI ", "guru"]` dengan peta nelayan→perikanan, petani→pertanian', '`["perikanan", "pertanian", "lainnya"]`']),
      langkah('Rapikan: `.str.strip().str.lower()`.', 'Petakan: `.map(peta)`.', 'Isi yang tidak dikenal: `.fillna("lainnya")`.'),
    ],
  },
};
