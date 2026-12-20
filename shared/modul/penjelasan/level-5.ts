/** Penjelasan pemula Level 5 (Industri). */
import { R, awas, contoh, h, info, kode, langkah, p, ringkasan, tabel, tujuan, type Penjelasan } from './bantu.ts';

export const PENJELASAN_5: Record<string, Penjelasan> = {
  'mp-501-gd': {
    awal: [
      ...tujuan('Memahami apa arti "model belajar" secara matematis.', 'Menghitung function loss MSE dan gradiennya.', 'Menulis gradient descent dari nol dalam sebuah kelas bergaya scikit-learn.'),
      h('Belajar = menuruni bukit dalam kabut'),
      p('Bayangkan kamu berdiri di lereng bukit berkabut dan ingin turun ke lembah. Kamu tidak bisa melihat lembahnya, tetapi bisa merasakan kemiringan tanah di bawah kaki. Strategi paling sederhana: melangkah sedikit ke arah yang paling menurun, lalu ulangi. Itulah **gradient descent**. "Ketinggian" adalah **loss** (seberapa salah model), "posisi" adalah nilai bobot, dan "kemiringan" adalah **gradien**.'),
      h('Model linear dan loss MSE'),
      p('Model menebak ŷ = X·w + b. Error setiap sampel = ŷ − y. **MSE** (mean squared error) = rata-rata error kuadrat. Dikuadratkan agar error positif dan negatif tidak saling meniadakan, dan agar error besar dihukum lebih berat.'),
      tabel(['Besaran', 'Rumus', 'Bentuk array'], ['galat', 'X @ w + b − y', '(n,)'], ['gradien w', '(2/n) · Xᵀ @ error', '(d,)'], ['gradien b', '(2/n) · jumlah error', 'skalar'], ['pembaruan', 'w ← w − laju · gradien', '(d,)']),
      kode('Satu langkah dengan angka', R`X = np.array([[1.0], [2.0]])
y = np.array([2.0, 4.0])
w, b = np.zeros(1), 0.0
galat = X @ w + b - y
dw = 2 / 2 * X.T @ galat
print(galat, dw)`, 'Error `[-2, -4]`, gradien w = `[-10]`. Gradien negatif berarti menaikkan w akan menurunkan loss, jadi `w - laju * dw` memang menaikkan w.'),
    ],
    akhir: [
      ...ringkasan('Gradien menunjuk arah naiknya loss; kita melangkah berlawanan arah.', 'Laju terlalu besar → loss meledak; terlalu kecil → lambat.', 'Simpan loss per epoch untuk memantau proses belajar.', 'Ikuti API scikit-learn: `fit` mengembalikan `self`, atribut hasil belajar berakhiran `_`.'),
    ],
    panduan: [
      h('Kelas: RegresiLinearGD(laju=0.05, epoch=2000)'),
      contoh(['200 sampel, y = 2x₁ − x₂ + 0,5x₃ + 4 + noise', '`w_` ≈ `[2, -1, 0.5]`, `b_` ≈ 4 (sama dengan solusi kuadrat terkecil)'], ['`epoch=300`', '`riwayat_` berisi 300 angka, yang terakhir < 1/50 yang pertama']),
      langkah('`__init__` sudah menyimpan `laju` dan `epoch`.', 'Di `fit`: ubah X dan y ke float, ambil `n = X.shape[0]`.', 'Inisialisasi `self.w_ = np.zeros(X.shape[1])`, `self.b_ = 0.0`, `self.riwayat_ = []`.', 'Ulangi sebanyak `epoch`: hitung error, simpan `np.mean(galat ** 2)` ke riwayat, lalu perbarui w_ dan b_ dengan gradien.', 'Akhiri `fit` dengan `return self`.', '`predict(X)` mengembalikan `X @ self.w_ + self.b_`.'),
      awas('Simpan loss **sebelum** memperbarui bobot pada setiap epoch, supaya riwayat dimulai dari loss awal.'),
      awas('Import scikit-learn ditolak di pelajaran ini. Semua harus dengan NumPy.'),
    ],
  },
  'mp-502-logistik': {
    awal: [
      ...tujuan('Memahami function sigmoid sebagai pengubah skor menjadi peluang.', 'Menulis sigmoid yang stabil secara numerik.', 'Menghitung binary cross-entropy dengan aman.', 'Melatih regression logistik dengan gradient descent.'),
      h('Dari skor ke peluang'),
      p('Linear regression menghasilkan angka berapa saja, dari minus tak hingga sampai plus tak hingga. Untuk klasifikasi kita butuh peluang 0–1. **Sigmoid** σ(z) = 1 / (1 + e^(−z)) "menekan" angka apa pun ke range itu: σ(0) = 0,5, z besar → mendekati 1, z sangat negatif → mendekati 0.'),
      h('Masalah komputer: overflow'),
      p('Komputer menyimpan angka desimal dengan batas. `np.exp(1000)` terlalu besar sehingga menjadi `inf` disertai warning overflow. Pada sigmoid, z = −1000 membuat `np.exp(-z) = np.exp(1000)`. Trik stabil: untuk z ≥ 0 pakai rumus biasa, untuk z < 0 pakai rumus setara e^z / (1 + e^z). Dengan `np.exp(-np.abs(z))`, eksponen tidak pernah menerima angka positif.'),
      h('Binary cross-entropy'),
      p('Loss untuk klasifikasi biner: −rata-rata[y·log(p) + (1 − y)·log(1 − p)]. Bila label 1 dan model yakin p = 0,99, loss kecil. Bila model yakin salah (p = 0,01), loss sangat besar. log(0) = minus tak hingga, sehingga p di-*clip* sedikit di atas 0 dan di bawah 1.'),
    ],
    akhir: [
      ...ringkasan('Sigmoid stabil: `e = np.exp(-np.abs(z))` lalu `np.where(z >= 0, 1/(1+e), e/(1+e))`.', 'Clip peluang sebelum log.', 'Gradien BCE + sigmoid terhadap skor = p − y.', '`predict` = `predict_proba >= ambang`.'),
    ],
    panduan: [
      h('Function 1: sigmoid(z)'),
      contoh(['`[-1000, 0, 1000]`', '`[0.0, 0.5, 1.0]` tanpa warning']),
      langkah('Ubah z ke array float.', 'Hitung `e = np.exp(-np.abs(z))`.', 'Gunakan `np.where(z >= 0, 1 / (1 + e), e / (1 + e))`.'),
      h('Function 2: bce(y, p)'),
      contoh(['y `[1, 0]`, p `[0.0, 1.0]`', 'angka terbatas dan besar (> 20)'], ['y `[1, 0]`, p `[0.8, 0.2]`', '−log(0,8) ≈ 0.223']),
      langkah('Clip p ke `[1e-12, 1 - 1e-12]` dengan `np.clip`.', 'Hitung rumus BCE dan kembalikan sebagai float.'),
      h('Kelas: LogistikGD(laju=0.1, epoch=1000)'),
      contoh(['300 titik yang terpisah garis x₁ + 2x₂ = 0', 'akurasi > 0.93 dan `w_[1] > w_[0] > 0`']),
      langkah('Di `fit`: inisialisasi `w_` nol dan `b_ = 0.0`.', 'Setiap epoch: `galat = sigmoid(X @ w_ + b_) - y`.', 'Perbarui: `w_ -= laju * X.T @ galat / n` dan `b_ -= laju * galat.mean()`.', '`predict_proba(X)` = sigmoid skor; `predict(X, ambang=0.5)` = `(proba >= ambang).astype(int)`.'),
    ],
  },
  'mp-503-mlp': {
    awal: [
      ...tujuan('Memahami mengapa jaringan saraf butuh lapisan tersembunyi dan function aktivasi.', 'Menulis forward pass: linear → ReLU → linear → softmax.', 'Menurunkan backpropagation dengan aturan rantai.', 'Memverifikasi gradien dengan gradient checking.'),
      h('Kenapa satu garis tidak cukup'),
      p('Pada data XOR, titik kelas 1 berada di kuadran kanan-atas dan kiri-bawah, kelas 0 di dua kuadran lainnya. Tidak ada satu garis lurus yang bisa memisahkannya. Jaringan saraf menambahkan **lapisan tersembunyi**: banyak "garis" sekaligus, lalu menggabungkannya. Function aktivasi **ReLU** (max(0, x)) memberi sifat non-linear; tanpa itu, dua lapisan linear tetap setara dengan satu lapisan linear.'),
      tabel(['Tahap', 'Rumus', 'Bentuk (n sampel)'], ['masukan', 'X', '(n, 2)'], ['lapisan 1', 'h = ReLU(X @ W1 + b1)', '(n, 16)'], ['lapisan 2', 'z = h @ W2 + b2', '(n, 2)'], ['softmax', 'p = e^z / Σe^z per baris', '(n, 2), setiap baris berjumlah 1'], ['loss', '−rata-rata log p[kelas benar]', 'skalar']),
      h('Backpropagation = aturan rantai'),
      p('Untuk tahu bagaimana W1 memengaruhi loss, kita melacak efeknya mundur: loss bergantung pada z, z bergantung pada h, h bergantung pada W1. Turunan dikalikan sepanjang rantai ini. Kita mulai dari belakang (dz), lalu mundur ke dW2, dh, dan akhirnya dW1. Setiap gradien punya **bentuk yang sama** dengan parameternya, pemeriksaan cepat yang sangat membantu.'),
    ],
    akhir: [
      kode('Bentuk setiap gradien', R`dz: (n, 2)     = (p - onehot(y)) / n
dW2: (16, 2)   = h.T @ dz
db2: (2,)      = dz.sum(axis=0)
dh: (n, 16)    = dz @ W2.T, lalu nol di posisi h <= 0
dW1: (2, 16)   = X.T @ dh
db1: (16,)     = dh.sum(axis=0)`),
      info('Inisialisasi He (`normal × √(2/n_masuk)`) menjaga besar sinyal tetap wajar saat melewati ReLU. Bobot terlalu besar membuat pelatihan meledak; terlalu kecil membuat sinyal lenyap.'),
      ...ringkasan('Forward menyimpan nilai antara (h, p) untuk dipakai backward.', 'Softmax stabil: kurangi nilai maksimum per baris sebelum `exp`.', 'Gradient checking membandingkan gradien analitik dengan selisih numerik.', 'Ubah parameter di tempat (`[...] -=`) agar reference tetap sama.'),
    ],
    panduan: [
      h('Bagian 1: __init__'),
      langkah('Pakai `rng = np.random.default_rng(seed)`.', 'W1 = `rng.normal(size=(n_masuk, n_sembunyi)) * np.sqrt(2 / n_masuk)`; W2 serupa dengan `n_sembunyi`.', 'b1 dan b2 diisi nol.'),
      contoh(['`MLP(2, 64, 2, seed=1)`', 'W1 berbentuk (2, 64), standard deviation antara 0.7–1.3; b1 semua nol']),
      h('Bagian 2: loss_dan_gradien(X, y)'),
      langkah('Forward: h = ReLU, z = h @ W2 + b2, kurangi maksimum per baris, p = softmax.', 'Loss = `-np.mean(np.log(p[np.arange(n), y] + 1e-12))`. Index ganda ini mengambil peluang kelas benar setiap sampel.', 'dz = copy p; kurangi 1 di posisi kelas benar; bagi n.', 'Hitung dW2, db2, dh (nolkan di posisi h ≤ 0), dW1, db1 sesuai tabel bentuk.', 'Kembalikan `(loss, {"W1": ..., "b1": ..., "W2": ..., "b2": ...})`.'),
      awas('Test melakukan gradient checking: setiap parameter digeser ±1e-5 dan selisih loss-nya dibandingkan dengan gradienmu. Satu tanda atau transpose yang salah pasti tertangkap.'),
      h('Bagian 3: fit dan predict'),
      langkah('`fit`: ulangi `epoch` kali, hitung gradien, lalu untuk setiap nama parameter kurangi `laju * g` di tempat: `getattr(self, nama)[...] -= laju * g`.', '`predict`: forward pass, lalu `argmax(axis=1)`.'),
      contoh(['400 titik XOR, 16 neuron, 800 epoch, laju 0.5', 'akurasi > 0.93']),
    ],
  },
  'mp-504-konvolusi': {
    awal: [
      ...tujuan('Memahami operasi konvolusi 2D dan max pooling.', 'Menghitung ukuran output konvolusi.', 'Memakai `sliding_window_view` dan `reshape` untuk menghindari loop.'),
      h('Konvolusi = kaca pembesar yang digeser'),
      p('Ambil kernel kecil, misalnya 3×3. Letakkan di pojok kiri atas citra, kalikan setiap angka kernel dengan piksel di bawahnya, jumlahkan semuanya: itu satu piksel output. Geser kernel satu piksel ke kanan, ulangi. Setelah sampai ujung, turun satu baris. Kernel yang berbeda mendeteksi pattern berbeda: tepi vertikal, tepi horizontal, sudut.'),
      kode('Contoh 4×4 dengan kernel 2×2', R`citra:          kernel:
 0  1  2  3      1  0
 4  5  6  7      0 -1
 8  9 10 11
12 13 14 15
keluaran[0,0] = 0·1 + 1·0 + 4·0 + 5·(−1) = −5`, 'Karena pattern citra teratur, semua output juga −5. Ukuran output = (4 − 2 + 1) × (4 − 2 + 1) = 3 × 3.'),
      info('Konvolusi di matematika membalik kernel lebih dulu. Lapisan `Conv2d` di PyTorch/Keras sebenarnya cross-correlation (tanpa membalik). Karena kernelnya dipelajari, perbedaan itu tidak berpengaruh; test mengikuti perilaku deep learning.'),
      h('Max pooling'),
      p('Pooling 2×2 membagi citra menjadi kotak-kotak 2×2 yang tidak bertumpuk, lalu mengambil nilai terbesar dari setiap kotak. Ukuran citra menjadi setengah, dan model menjadi sedikit kebal terhadap pergeseran kecil.'),
    ],
    akhir: [
      kode('Trik reshape untuk pooling', R`x = x[:h * k, :w * k]
blok = x.reshape(h, k, w, k)
hasil = blok.max(axis=(1, 3))`, 'Setelah reshape, sumbu 1 dan 3 berisi isi setiap kotak k×k. Mengambil maksimum pada kedua sumbu itu memberi hasil pooling.'),
      ...ringkasan('Output konvolusi valid: (H − kh + 1, W − kw + 1).', '`sliding_window_view(citra, kernel.shape)` menyiapkan semua jendela tanpa meng-copy data.', 'Pooling: potong sisa, reshape, ambil maksimum.'),
    ],
    panduan: [
      h('Function 1: konv2d(citra, kernel)'),
      contoh(['citra 4×4 berisi 0–15, kernel `[[1, 0], [0, -1]]`', 'matrix 3×3 berisi −5'], ['kernel `[[0, 1], [0, 0]]`', 'sama dengan `citra[:3, 1:]` (kernel tidak dibalik)'], ['tepi vertikal dengan kernel Sobel', 'kolom di tengah bernilai 4, kolom pinggir 0']),
      langkah('Ubah citra dan kernel ke float.', 'Buat `jendela = sliding_window_view(citra, kernel.shape)` berbentuk (H′, W′, kh, kw).', 'Kalikan dengan kernel (broadcasting) lalu jumlahkan pada `axis=(2, 3)`.'),
      awas('Kode awal membalik kernel (`[::-1, ::-1]`). Hapus pembalikan itu.'),
      h('Function 2: maxpool(x, k=2)'),
      contoh(['matrix 5×7', 'hasil 2×3; baris/kolom terakhir dibuang']),
      langkah('Hitung `h = x.shape[0] // k` dan `w = x.shape[1] // k`.', 'Potong `x[: h * k, : w * k]`.', 'Reshape ke `(h, k, w, k)` lalu `max(axis=(1, 3))`.'),
    ],
  },
  'mp-509-adam': {
    awal: [
      ...tujuan('Memahami kelemahan gradient descent biasa.', 'Memahami momentum, RMSProp, dan gabungannya (Adam).', 'Menulis optimizer yang mengubah parameter di tempat.', 'Membuat jadwal laju belajar cosine.'),
      h('Ketika lembahnya sempit dan panjang'),
      p('Bayangkan lembah berbentuk parit: sangat curam ke kiri-kanan, sangat landai ke depan. Gradient descent biasa memantul kiri-kanan dan maju sangat pelan. **Momentum** seperti bola yang menggelinding: arahnya dirata-ratakan sehingga pantulan saling meniadakan dan gerak maju menguat. **RMSProp** menyesuaikan besar langkah per parameter: arah yang gradiennya selalu besar diberi langkah kecil, arah landai diberi langkah besar. Adam memakai keduanya.'),
      tabel(['Variabel', 'Arti', 'Pembaruan'], ['m', 'rata-rata bergerak gradien (arah)', 'β₁·m + (1 − β₁)·g'], ['v', 'rata-rata bergerak gradien kuadrat (besar)', 'β₂·v + (1 − β₂)·g²'], ['m̂, v̂', 'koreksi bias karena m dan v mulai dari 0', 'm / (1 − β₁ᵗ), v / (1 − β₂ᵗ)'], ['θ', 'parameter', 'θ − η·m̂ / (√v̂ + ε)']),
      p('Konsekuensi menarik: pada langkah pertama m̂ = g dan v̂ = g², sehingga langkahnya = η · g / |g| = η · tanda(g). Setiap parameter bergerak sejauh η, berapa pun besar gradiennya.'),
    ],
    akhir: [
      ...ringkasan('Simpan m, v per nama parameter dan penghitung langkah t.', 'Ubah array di tempat (`m *= ...`, `param[nama] -= ...`).', 'Jadwal cosine menurunkan laju dengan halus dari maksimum ke minimum.'),
    ],
    panduan: [
      h('Kelas: Adam'),
      contoh(['param `[1, -2]`, gradien `[4, -0.001]`, laju 0.1, satu langkah', 'param menjadi `[0.9, -1.9]` (sama besar walau gradien sangat berbeda)'], ['function kuadrat berskala 100 dan 0,01, 3000 langkah', 'param mendekati `[3, -1]`']),
      langkah('`__init__`: simpan keempat hiperparameter, `self.t = 0`, dan dua dict kosong `self.m`, `self.v`.', '`langkah`: naikkan `self.t` sekali di awal.', 'Untuk setiap `nama, g` di grad: ambil atau buat m dan v dengan `setdefault(nama, np.zeros_like(g, dtype=float))`.', 'Perbarui m dan v di tempat (`m *= beta1`, `m += (1 - beta1) * g`, serupa untuk v dengan `g ** 2`).', 'Hitung m̂ dan v̂, lalu `param[nama] -= laju * m_hat / (np.sqrt(v_hat) + eps)`.'),
      awas('Test memeriksa `p["w"] is asli`: array lama harus diubah di tempat, bukan diganti array baru. `param[nama] = param[nama] - ...` gagal di test ini.'),
      h('Function: jadwal_cosine(i, total, laju_maks, laju_min=0.0)'),
      contoh(['i = 0', '`laju_maks`'], ['i = total / 2', 'tengah-tengah'], ['i = total', '`laju_min`']),
      langkah('Pakai `math.cos` dan `math.pi`, terapkan rumus di brief.'),
    ],
  },
  'mp-510-kmeans': {
    awal: [
      ...tujuan('Memahami algoritma Lloyd: assignment dan pembaruan bergantian.', 'Menulis inisialisasi k-means++.', 'Menghitung inersia dan menghentikan iteration saat konvergen.'),
      h('Dua langkah yang diulang'),
      langkah('**Assignment**: setiap titik bergabung ke pusat klaster terdekat.', '**Pembaruan**: setiap pusat pindah ke rata-rata semua anggotanya.', 'Ulangi sampai tidak ada titik yang berpindah klaster.'),
      p('Setiap langkah tidak pernah menaikkan inersia (jumlah jarak kuadrat titik ke pusatnya), sehingga algoritma pasti berhenti. Namun hasilnya bergantung pada posisi awal pusat.'),
      h('k-means++: awal yang cerdas'),
      p('Pusat pertama dipilih acak. Untuk pusat berikutnya, hitung jarak kuadrat setiap titik ke pusat terdekat yang sudah ada. Titik yang jauh punya peluang lebih besar terpilih: peluangnya sebanding dengan jarak kuadrat itu. Hasilnya pusat-pusat awal cenderung tersebar di klaster yang berbeda.'),
      kode('Memilih dengan peluang', R`d2 = np.array([0.0, 1.0, 9.0])
rng.choice(3, p=d2 / d2.sum())`, 'Titik ke-2 punya peluang 90% terpilih, titik ke-0 (yang sudah menjadi pusat) 0%.'),
    ],
    akhir: [
      ...ringkasan('Jarak semua titik ke semua pusat dengan broadcasting.', '`argmin(axis=1)` memberi label.', 'Klaster kosong mempertahankan pusat lama.', 'Berhenti bila label tidak berubah (`np.array_equal`).'),
    ],
    panduan: [
      h('Function: kmeans(X, k, seed=0, iteration=100)'),
      contoh(['240 titik di 4 klaster terpisah jauh', 'setiap klaster asli mendapat satu label yang sama; pusat < 0,5 dari pusat asli'], ['k = 2 vs k = 4', 'inersia k = 2 lebih besar']),
      langkah('Tulis function bantu `_jarak2(X, pusat)` yang mengembalikan matrix jarak kuadrat (n, k).', 'Tulis function bantu `_kmeanspp(X, k, rng)`: pusat pertama `X[rng.integers(len(X))]`, lalu ulangi k − 1 kali memilih titik dengan peluang `d2 / d2.sum()`.', 'Di `kmeans`: buat rng, inisialisasi pusat dengan k-means++, `label_lama = None`.', 'Loop iteration: hitung label; bila sama dengan label lama, `break`; perbarui pusat untuk setiap klaster yang tidak kosong; simpan label lama.', 'Hitung inersia: jarak kuadrat setiap titik ke pusat labelnya, dijumlah, dijadikan float.', 'Kembalikan `(label, pusat, inersia)`.'),
      awas('Buat pusat sebagai array float sendiri (bukan view dari X), karena pusat akan diubah di tempat.'),
    ],
  },
  'mp-505-bentuk': {
    awal: [
      ...tujuan('Mengenali bug broadcasting yang diam-diam salah.', 'Menulis validasi bentuk dengan pesan error yang jelas.', 'Membuat generator mini-batch dengan `yield`.'),
      h('Bug yang tidak membuat error'),
      p('Pada notebook prediksi tekanan ventilator, model mengeluarkan prediksi berbentuk (n, 1), sedangkan target (n,). `pred - target` tidak error; broadcasting menghasilkan matrix (n, n) yang membandingkan **setiap** prediksi dengan **setiap** target. Loss tetap berupa angka, pelatihan berjalan, tetapi model tidak belajar hal yang benar. Bug jenis ini lebih berbahaya daripada error, karena tidak ada yang memberi tahu.'),
      kode('Membuktikan bug', R`pred = np.zeros((3, 1))
target = np.array([1.0, 2.0, 3.0])
print((pred - target).shape)`, 'Hasil `(3, 3)`, bukan `(3,)`.'),
      h('Generator dan yield'),
      p('Function biasa mengembalikan semua hasil sekaligus. **Generator** memakai `yield` untuk mengeluarkan hasil satu per satu, dan berhenti sementara di antara keduanya. Untuk data jutaan baris, kita tidak perlu menyimpan semua batch di memori; setiap batch dibuat saat diminta oleh loop pelatihan.'),
    ],
    akhir: [
      ...ringkasan('Selalu cek `pred.shape == target.shape` sebelum menghitung loss.', 'Pesan error yang baik memuat nilai sebenarnya.', 'Generator: `yield` di dalam loop, dipanggil dengan `for xb, yb in mini_batch(...)`.', 'Acak index, bukan data, agar X dan y tetap berpasangan.'),
    ],
    panduan: [
      h('Function 1: mse_aman(pred, target)'),
      contoh(['pred (5, 1), target (5,)', '`ValueError` dengan pesan memuat `(5, 1)` dan `(5,)`'], ['`[1, 3]` vs `[0, 1]`', '`2.5`']),
      langkah('Ubah keduanya ke array float.', 'Bila bentuknya berbeda, `raise ValueError(f"bentuk tidak cocok: {pred.shape} vs {target.shape}")`.', 'Kembalikan `float(np.mean((pred - target) ** 2))`.'),
      h('Function 2: mini_batch(X, y, ukuran, acak=True, seed=0)'),
      contoh(['23 baris, ukuran 5', 'batch berukuran 5, 5, 5, 5, 3; semua baris muncul tepat sekali, dalam urutan acak'], ['`acak=False`', 'urutan 0, 1, 2, …, 22']),
      langkah('Ubah X dan y ke array; `n = len(X)`.', 'Siapkan urutan index: permutasi acak dari `np.random.default_rng(seed)` bila `acak`, selain itu `np.arange(n)`.', 'Loop `for awal in range(0, n, ukuran):` ambil potongan index `idx[awal : awal + ukuran]`.', '`yield X[pilih], y[pilih]`.'),
      awas('Jangan memakai `return` list. Test memeriksa bahwa hasilnya generator.'),
    ],
  },
  'mp-506-nms': {
    awal: [
      ...tujuan('Memahami format kotak pembatas (bounding box).', 'Menghitung Intersection over Union (IoU) secara tervektorisasi.', 'Menulis Non-Maximum Suppression (NMS).'),
      h('Kotak pembatas'),
      p('Model deteksi object seperti YOLO menandai setiap object dengan kotak `[x1, y1, x2, y2]`: pojok kiri-atas dan kanan-bawah, dalam piksel. Sumbu y pada citra mengarah ke bawah. Luas kotak = (x2 − x1) × (y2 − y1).'),
      h('IoU'),
      p('IoU = luas intersection / luas gabungan. Intersection dua kotak juga sebuah kotak: kiri = maksimum dari dua kiri, atas = maksimum dari dua atas, kanan = minimum dari dua kanan, bawah = minimum dari dua bawah. Bila kanan < kiri (tidak bersentuhan), lebarnya dipaksa 0. Luas gabungan = luas A + luas B − intersection (agar intersection tidak dihitung dua kali).'),
      kode('Contoh angka', R`A = [0, 0, 10, 10]
B = [5, 5, 15, 15]
irisan = (10 - 5) * (10 - 5)
gabungan = 100 + 100 - 25
iou = 25 / 175`),
      h('NMS'),
      p('Model sering menghasilkan beberapa kotak untuk satu kapal. NMS: urutkan kotak dari skor tertinggi; ambil yang teratas; buang semua kotak lain yang IoU-nya dengan kotak itu melebihi ambang (dianggap duplikat); ulangi dengan sisa kotak.'),
    ],
    akhir: [
      ...ringkasan('Format xyxy; conversion dari format YOLO (cx, cy, w, h) dulu bila perlu.', 'Gunakan `np.maximum` / `np.minimum` dan `np.clip(..., 0, None)` untuk intersection.', 'NMS dengan while loop atas index yang tersisa.'),
    ],
    panduan: [
      h('Function 1: iou(kotak, kotak_lain)'),
      contoh(['`[0,0,10,10]` dengan `[[0,0,10,10], [5,5,15,15], [20,20,30,30], [0,0,5,10]]`', '`[1.0, 25/175, 0.0, 0.5]`']),
      langkah('Ubah `kotak` ke array (4,) dan `kotak_lain` ke array (m, 4) dengan `reshape(-1, 4)`.', 'Hitung x1, y1 (maksimum) dan x2, y2 (minimum) antara kotak dan setiap baris B.', 'Intersection = lebar yang di-clip ≥ 0 × tinggi yang di-clip ≥ 0.', 'Bagi dengan luas A + luas B − intersection.'),
      awas('Tanpa loop. Function bantu `luas` boleh ditulis terpisah.'),
      h('Function 2: nms(kotak, skor, ambang=0.5)'),
      contoh(['6 kotak: 3 di kapal pertama, 2 di kapal kedua, 1 sendiri', '`[1, 4, 5]` (kotak skor tertinggi di setiap kapal)']),
      langkah('`urutan = np.argsort(skor, kind="stable")[::-1]` memberi index dari skor tertinggi.', 'Selama `urutan.size` > 0: ambil `i = urutan[0]`, simpan ke hasil.', 'Hitung IoU kotak i terhadap kotak `urutan[1:]`, lalu pertahankan yang IoU-nya `<= ambang`.', 'Kembalikan list index yang disimpan (int Python).'),
    ],
  },
  'mp-507-produksi': {
    awal: [
      ...tujuan('Memahami perbedaan kode notebook dan kode produksi.', 'Memusatkan konfigurasi dalam dataclass yang divalidasi dan tidak bisa diubah.', 'Mengganti `print` dengan `logging`.', 'Menjamin hasil bisa direproduksi lewat seed.'),
      h('Dari notebook ke server'),
      p('Notebook cocok untuk eksplorasi. Saat model dijalankan setiap hari di server, kebutuhannya berbeda: tidak ada orang yang membaca `print`, pengaturan harus bisa diubah tanpa menyunting kode di banyak tempat, dan hasil hari ini harus bisa diulang besok untuk audit.'),
      tabel(['Kebiasaan notebook', 'Versi produksi'], ['angka ajaib `0.2`, `42` tersebar', 'satu dataclass `Konfigurasi`'], ['`print("selesai")`', '`logger.info(...)` dengan level dan waktu'], ['seed lupa diset', 'seed dari konfigurasi diteruskan ke semua sumber acak'], ['tidak ada validasi', '`__post_init__` menolak nilai tidak masuk akal']),
      h('Logging dalam 3 baris'),
      kode('Pattern standar', R`import logging

logger = logging.getLogger("tempa.latih")
logger.info("f1=%.3f n_latih=%d", 0.83, 200)`, 'Logger diberi nama (biasanya `__name__`). Format `%`-style ditunda sampai pesan benar-benar dicetak, sehingga lebih hemat bila level INFO dimatikan.'),
    ],
    akhir: [
      ...ringkasan('`@dataclass(frozen=True)` + `__post_init__` = konfigurasi aman.', 'Satu logger per modul; konfigurasi handler di titik masuk aplikasi.', 'Seed yang sama → split dan model yang sama → metrik yang sama.'),
    ],
    panduan: [
      h('Bagian 1: Konfigurasi'),
      contoh(['`Konfigurasi()`', '`uji=0.2, seed=42, C=1.0`'], ['`cfg.seed = 1`', '`FrozenInstanceError`'], ['`Konfigurasi(uji=0)`, `Konfigurasi(uji=1.2)`, `Konfigurasi(C=0)`', '`ValueError`']),
      langkah('`@dataclass(frozen=True)` di atas `class Konfigurasi`.', 'Tiga field dengan default value.', '`__post_init__(self)`: periksa `0 < self.uji < 1` dan `self.C > 0`; bila tidak, `raise ValueError(...)`.'),
      h('Bagian 2: logger dan function latih'),
      contoh(['250 baris, konfigurasi bawaan', '`n_latih` 200, F1 > 0.8; dua kali panggil memberi F1 yang sama; tercatat 2 pesan log berisi F1']),
      langkah('Di tingkat modul: `logger = logging.getLogger("tempa.latih")`.', 'Di `latih`: split bertingkat dengan `test_size=cfg.uji` dan `random_state=cfg.seed`.', 'Model: `make_pipeline(StandardScaler(), LogisticRegression(C=cfg.C, max_iter=1000))`, lalu fit.', 'Hitung F1 di test data, panggil `logger.info` **sekali** dengan F1 di dalam pesan (format 3 desimal).', 'Kembalikan dict `model`, `f1`, `n_latih`.'),
      awas('Tidak boleh ada `print` di kode. Test membaca kode dan menolak setiap pemanggilan `print`.'),
    ],
  },
  'mp-508-proyek': {
    awal: [
      ...tujuan('Merangkai semua yang sudah dipelajari menjadi satu alur kerja proyek.', 'Memecah pekerjaan besar menjadi function kecil yang bisa diuji.', 'Membaca hasil model: skor CV vs skor uji, dan feature terpenting.'),
      h('Peta proyek'),
      langkah('**Bersihkan**: nol palsu di Glukosa, TekananDarah, IMT menjadi NaN (Level 2).', '**Profil**: hitung missing value per kolom (Level 3).', '**Pisahkan**: feature X dan target y, lalu split latih/uji bertingkat (Level 4).', '**Bangun pipeline**: imputation + scaling untuk numerik, imputation + one-hot untuk kategorik, regression logistik.', '**Tuning**: GridSearchCV atas `C` dengan StratifiedKFold dan F1.', '**Evaluasi**: F1 cross-validation vs F1 test data.', '**Interpretasi**: koefisien terbesar dari model terbaik, dengan nama feature setelah transformasi.'),
      info('Pecah menjadi function kecil: `bersihkan`, `buat_pipeline`, lalu `proyek` yang memanggil keduanya. Function kecil lebih mudah diuji dan dipakai ulang di proyek lain.'),
    ],
    akhir: [
      h('Membaca nama feature setelah ColumnTransformer'),
      p('`get_feature_names_out()` memberi nama seperti `num__Glukosa` dan `kat__Kota_Medan`. Awalan adalah nama branch di ColumnTransformer. Karena feature numerik sudah distandarkan, besar koefisien antarfitur bisa dibandingkan.'),
      ...ringkasan('Bersihkan → profil → split → pipeline → tuning → evaluasi → interpretasi.', 'Test data hanya dipakai sekali di akhir.', 'Jangan ubah DataFrame input; bekerja pada copy.'),
    ],
    panduan: [
      h('Function: proyek(df, target="Target", seed=42)'),
      contoh(['500 baris, 25 Glukosa = 0, 15 IMT = 0, 10 Kota kosong', '`profil` Glukosa 25, IMT 15, Kota 10'], ['hasil model', 'GridSearchCV dengan grid C `[0.1, 1, 10]`; F1 CV dan uji > 0.75; feature terpenting pertama `num__Glukosa`']),
      langkah('Tulis `bersihkan(df)` yang meng-copy df dan mengganti 0 dengan NaN di tiga kolom (simpan nama kolom sebagai constant).', 'Di `proyek`: panggil `bersihkan`, lalu `profil = df.isna().sum().astype(int).to_dict()`.', 'Pisahkan `X = df.drop(columns=target)` dan `y = df[target]`.', 'Tentukan kolom kategorik dengan `X.select_dtypes(exclude="number")`, sisanya numerik.', 'Split 80/20 bertingkat dengan `random_state=seed`.', 'Bangun pipeline (boleh salin pattern dari mp-402) dan GridSearchCV dengan `StratifiedKFold(5, shuffle=True, random_state=seed)`, `scoring="f1"`, lalu fit di training data.', 'Ambil `best_estimator_`; nama feature dari langkah `"prep"`, koefisien dari langkah `"model"` (`coef_[0]`).', 'Tiga feature dengan |koefisien| terbesar: `np.argsort(-np.abs(koef))[:3]`.', 'Kembalikan dict `profil`, `model`, `f1_cv`, `f1_uji`, `fitur_penting`.'),
      awas('Test memastikan `df` asli tidak berubah. Function `bersihkan` wajib bekerja pada copy.'),
    ],
  },
  'mp-511-evaluasi-deteksi': {
    awal: [
      ...tujuan('Memahami arti TP, FP, FN pada deteksi object.', 'Menerapkan pencocokan serakah (greedy) berdasarkan skor.', 'Menghitung precision, recall, dan F1 pada ambang IoU tertentu.'),
      h('Benar itu relatif terhadap IoU'),
      p('Pada klasifikasi, tebakan benar atau salah jelas. Pada deteksi, kotak prediksi hampir tidak pernah sama persis dengan kotak label. Karena itu kita menetapkan ambang IoU, biasanya 0,5: prediksi dianggap menemukan kapal bila IoU dengan kotak label ≥ 0,5.'),
      tabel(['Kejadian', 'Dihitung sebagai'], ['prediksi cocok dengan kapal yang belum diklaim', 'TP'], ['prediksi tidak cocok dengan kapal mana pun', 'FP'], ['prediksi kedua untuk kapal yang sudah diklaim', 'FP (duplikat)'], ['kapal yang tidak diklaim prediksi mana pun', 'FN']),
      p('Prediksi diproses dari skor tertinggi, karena prediksi yang paling yakin layak mendapat kesempatan pertama. Setiap kapal (kotak label) hanya bisa diklaim sekali.'),
    ],
    akhir: [
      ...ringkasan('Urutkan prediksi berdasarkan skor turun.', 'Tandai kotak label yang sudah terpakai; IoU-nya dianggap −1.', 'Tangani kasus tanpa prediksi atau tanpa label.', 'Pembagian aman: kembalikan 0 bila penyebut 0.'),
    ],
    panduan: [
      h('Function: evaluasi_deteksi(pred, skor, gt, ambang_iou=0.5)'),
      contoh(['3 kapal; 5 prediksi (2 di kapal 1, 1 di kapal 2, 1 nyasar, 1 meleset sedikit di kapal 3)', 'TP 2, FP 3, FN 1; precision 0.4, recall 2/3, F1 0.5'], ['ambang IoU 0,1', 'TP 3, FN 0'], ['tanpa kotak label', 'semua prediksi FP; precision dan F1 0']),
      langkah('Ubah pred dan gt ke array `(-1, 4)`; buat `terpakai` berisi False sepanjang gt.', 'Siapkan penghitung `tp = fp = 0`.', 'Ulangi index prediksi dari skor tertinggi.', 'Bila tidak ada gt, tambah fp dan lanjut.', 'Hitung IoU prediksi ke semua gt, ganti yang terpakai dengan −1 (`np.where`), ambil yang terbesar.', 'Bila ≥ ambang: tandai gt terpakai dan tambah tp; selain itu tambah fp.', 'FN = jumlah gt yang belum terpakai.', 'Hitung precision, recall, F1 dengan function bantu pembagian aman.'),
    ],
  },
  'mp-512-efisien': {
    awal: [
      ...tujuan('Mengukur pemakaian memori DataFrame.', 'Memilih data type yang lebih kecil tanpa mengubah nilai.', 'Memakai type `category` untuk teks berulang.', 'Menghitung jarak geografis Haversine secara tervektorisasi.'),
      h('Setiap angka punya ukuran'),
      p('Secara bawaan pandas menyimpan integer sebagai `int64` (8 byte). Bila nilainya hanya 0–119 (misalnya kode kapal), `int8` (1 byte) sudah cukup: memori turun 8 kali. Teks yang berulang (nama pelabuhan) disimpan berkali-kali; type `category` menyimpan setiap teks sekali saja dan baris hanya menyimpan nomor kategorinya.'),
      h('Jarak di permukaan bumi'),
      p('Koordinat lintang-bujur ada di permukaan bola, sehingga jarak Euclidean (Pythagoras) atas derajat tidak tepat, terutama untuk jarak jauh. Rumus **Haversine** menghitung jarak lingkaran besar (garis terpendek di permukaan bola). Semua sudut harus diubah ke radian lebih dulu.'),
      kode('Rumus Haversine', R`φ = lintang (radian), λ = bujur (radian), R = 6371 km
a = sin²(Δφ / 2) + cos φ₁ · cos φ₂ · sin²(Δλ / 2)
d = 2R · arcsin(√a)`),
    ],
    akhir: [
      ...ringkasan('`memory_usage(deep=True)` untuk ukuran sebenarnya.', '`pd.to_numeric(..., downcast=...)` memilih type terkecil yang muat.', 'Kategori bila nilai unik jauh lebih sedikit daripada jumlah baris.', 'Function NumPy (`np.sin`, `np.radians`) otomatis bekerja untuk skalar maupun array.'),
    ],
    panduan: [
      h('Function 1: hemat_memori(df)'),
      contoh(['20.000 baris AIS', 'memori < 50% semula; `mmsi` int8, `kecepatan` float32, `pelabuhan` category, `kode_unik` tetap teks']),
      langkah('Salin df.', 'Untuk setiap kolom integer (`select_dtypes(include="integer")`): `pd.to_numeric(df[k], downcast="integer")`.', 'Untuk setiap kolom float: `downcast="float"`.', 'Untuk setiap kolom non-numerik: jadikan `category` bila `nunique() < 0.5 * len(df)`.', 'Kembalikan copy-nya.'),
      awas('`kode_unik` punya nilai unik sebanyak barisnya. Menjadikannya kategori justru memboroskan memori, karena itu ada syarat 50%.'),
      h('Function 2: haversine(lat1, lon1, lat2, lon2)'),
      contoh(['Sibolga (1,7427; 98,7792) ke Medan (3,5952; 98,6722)', 'sekitar 207 km'], ['(0, 0) ke (0, 1)', '2π·6371/360 ≈ 111,19 km'], ['array 3 kapal ke satu pelabuhan', 'array 3 jarak']),
      langkah('Ubah lintang ke radian dengan `np.radians`; hitung Δφ dan Δλ (bujur juga dalam radian).', 'Hitung a sesuai rumus memakai `np.sin`, `np.cos`.', 'Kembalikan `2 * JARI_JARI_BUMI_KM * np.arcsin(np.sqrt(a))`.'),
      awas('Tanpa loop. Kode awal memakai `zip` dan rumus perkiraan 111 km per derajat yang salah untuk bujur.'),
    ],
  },
};
