/** Penjelasan pemula Level 4 (Mahir): machine learning dengan scikit-learn. */
import { R, awas, contoh, h, info, kode, langkah, p, ringkasan, tabel, tujuan, type Penjelasan } from './bantu.ts';

export const PENJELASAN_4: Record<string, Penjelasan> = {
  'mp-401-split-metrik': {
    awal: [
      ...tujuan('Memahami alur dasar machine learning: latih di satu bagian data, uji di bagian lain.', 'Membagi data secara bertingkat (stratified) agar proporsi kelas terjaga.', 'Membaca confusion matrix dan menghitung presisi, recall, F1.', 'Memahami mengapa akurasi saja menyesatkan untuk kelas yang timpang.'),
      h('Kenapa data harus dibagi?'),
      p('Model yang dinilai pada data yang sama dengan data latihnya seperti murid yang diberi soal ujian yang sama persis dengan latihan: nilainya bagus karena hafal, bukan karena paham. Karena itu data dibagi menjadi **data latih** (untuk belajar) dan **data uji** (untuk ujian akhir yang belum pernah dilihat).'),
      h('Confusion matrix'),
      tabel(['', 'Ditebak negatif (0)', 'Ditebak positif (1)'], ['Sebenarnya negatif (0)', 'TN: benar ditolak', 'FP: alarm palsu'], ['Sebenarnya positif (1)', 'FN: kasus terlewat', 'TP: benar terdeteksi']),
      p('Semua metrik klasifikasi dihitung dari empat angka ini. **Presisi** = TP / (TP + FP): dari yang dituduh positif, berapa yang benar. **Recall** = TP / (TP + FN): dari yang benar-benar positif, berapa yang tertangkap. **F1** adalah rata-rata harmonik keduanya, tinggi hanya bila keduanya tinggi.'),
      kode('Kenapa akurasi menipu', R`y = [0] * 70 + [1] * 30
tebakan = [0] * 100
akurasi = 70 / 100`, 'Model yang selalu menebak "sehat" sudah 70% akurat, padahal tidak menemukan satu pun pasien diabetes (recall 0).'),
    ],
    akhir: [
      ...ringkasan('Pisahkan data uji sejak awal; jangan dipakai untuk memilih apa pun.', '`stratify=y` menjaga proporsi kelas, `random_state` membuat hasil bisa diulang.', 'Laporkan presisi, recall, F1, bukan hanya akurasi.', 'Ubah hasil numpy ke tipe Python (`float`, `.tolist()`) agar mudah disimpan sebagai JSON.'),
    ],
    panduan: [
      h('Fungsi 1: bagi_data(X, y, uji=0.2, seed=42)'),
      contoh(['400 baris, 30% positif', 'data uji 80 baris dengan proporsi positif ≈ 30%; dua pemanggilan menghasilkan pembagian yang sama']),
      langkah('Impor `train_test_split` dari `sklearn.model_selection`.', 'Kembalikan langsung `train_test_split(X, y, test_size=uji, stratify=y, random_state=seed)`. Fungsi ini mengembalikan empat nilai dalam urutan `X_latih, X_uji, y_latih, y_uji`.'),
      h('Fungsi 2: laporan_metrik(y_benar, y_pred)'),
      contoh(['y `[1,1,1,0,0,0,0,1]`, tebakan `[1,0,1,0,0,1,0,1]`', 'matriks `[[3, 1], [1, 3]]`, presisi 0.75, F1 0.75'], ['tebakan semua 0', 'recall 0.0 dan presisi 0.0 (tanpa peringatan)']),
      langkah('Impor lima fungsi metrik dari `sklearn.metrics`.', 'Susun dict dengan kunci `akurasi`, `presisi`, `recall`, `f1`, `matriks`.', 'Bungkus setiap metrik dengan `float(...)`.', 'Untuk presisi tambahkan `zero_division=0` agar tidak ada peringatan saat tidak ada tebakan positif.', 'Untuk matriks: `confusion_matrix(y_benar, y_pred, labels=[0, 1]).tolist()`.'),
    ],
  },
  'mp-402-pipeline': {
    awal: [
      ...tujuan('Memahami mengapa pra-pemrosesan harus menjadi bagian dari model.', 'Merangkai langkah dengan `Pipeline`.', 'Menerapkan pra-pemrosesan berbeda untuk kolom numerik dan kategorik dengan `ColumnTransformer`.', 'Menangani missing value dan kategori baru secara otomatis.'),
      h('Pipeline = jalur produksi'),
      p('Bayangkan jalur produksi pabrik: bahan masuk, melewati mesin 1 (isi yang kosong), mesin 2 (samakan skala), lalu mesin terakhir (model). `Pipeline` merangkai mesin-mesin itu menjadi satu objek. Saat `fit`, setiap mesin belajar dari data latih saja; saat `predict`, data baru melewati mesin yang sama dengan pengaturan yang sama.'),
      tabel(['Tanpa Pipeline', 'Dengan Pipeline'], ['imputasi, scaling, encoding ditulis manual di banyak sel', 'semua dalam satu objek'], ['mudah lupa menerapkan langkah yang sama ke data baru', '`pipa.predict(data_baru)` otomatis'], ['rawan data leakage saat cross-validation', 'setiap lipatan di-fit ulang dengan benar'], ['sulit disimpan untuk produksi', '`joblib.dump(pipa, "model.joblib")`']),
      h('ColumnTransformer: jalur bercabang'),
      p('Kolom numerik dan kategorik butuh perlakuan berbeda. `ColumnTransformer` membagi kolom ke beberapa cabang, menjalankan pipeline kecil di tiap cabang, lalu menyatukan hasilnya kembali menjadi satu matriks fitur.'),
    ],
    akhir: [
      kode('Struktur akhir yang kamu bangun', R`Pipeline
├── "prep": ColumnTransformer
│   ├── "num": Pipeline[imputer(median) → scaler]
│   └── "kat": Pipeline[imputer(most_frequent) → onehot(ignore)]
└── "model": LogisticRegression`),
      info('`handle_unknown="ignore"` membuat kategori yang belum pernah dilihat (misalnya kota Nias) diubah menjadi baris nol di semua kolom one-hot, bukan error.'),
      ...ringkasan('Pipeline merangkai transformer + model menjadi satu estimator.', 'ColumnTransformer = perlakuan berbeda per kelompok kolom.', 'Nama langkah dipakai untuk mengakses parameter: `prep__num__imputer__strategy`.'),
    ],
    panduan: [
      h('Fungsi: buat_pipeline(kolom_num, kolom_kat)'),
      contoh(['kolom numerik 4, kolom kategorik `["Kota"]`, data uji berisi NaN dan kota baru', 'pipeline bisa fit dan predict, akurasi > 0.75']),
      langkah('Buat pipeline numerik: `Pipeline([("imputer", SimpleImputer(strategy="median")), ("scaler", StandardScaler())])`.', 'Buat pipeline kategorik: imputer `most_frequent` lalu `OneHotEncoder(handle_unknown="ignore")`.', 'Satukan dengan `ColumnTransformer([("num", pipa_num, kolom_num), ("kat", pipa_kat, kolom_kat)])`.', 'Bungkus akhir: `Pipeline([("prep", prep), ("model", LogisticRegression(max_iter=1000))])`.'),
      awas('Nama langkah harus persis `"prep"`, `"model"`, `"num"`, `"imputer"` karena tes membaca parameter `prep__num__imputer__strategy`.'),
      awas('Baris kode yang panjang harus dipecah agar ≤ 88 karakter. Tuliskan daftar langkah di dalam kurung siku yang dipecah per baris.'),
    ],
  },
  'mp-403-tuning': {
    awal: [
      ...tujuan('Membedakan parameter (dipelajari model) dan hiperparameter (kita tentukan).', 'Memahami k-fold cross-validation.', 'Mencari hiperparameter terbaik dengan `GridSearchCV`.', 'Membaca hasil tuning dari `cv_results_`.'),
      h('Hiperparameter'),
      p('Koefisien regresi logistik **dipelajari** dari data. Tetapi kekuatan regularisasi `C` harus kita tentukan sebelum melatih. Nilai seperti ini disebut **hiperparameter**. `C` kecil membuat model sederhana (mungkin terlalu sederhana), `C` besar membuat model mengikuti data latih (mungkin overfit).'),
      h('Cross-validation 5-fold'),
      langkah('Bagi data latih menjadi 5 bagian (lipatan).', 'Latih model di 4 lipatan, uji di 1 lipatan sisanya.', 'Ulangi 5 kali sehingga setiap lipatan pernah menjadi penguji.', 'Rata-rata 5 skor = estimasi kinerja yang lebih stabil daripada satu kali split.'),
      p('`GridSearchCV` menjalankan proses itu untuk **setiap** kombinasi hiperparameter di grid, lalu memilih kombinasi dengan skor rata-rata terbaik dan melatih ulang model terbaik di seluruh data latih.'),
    ],
    akhir: [
      ...ringkasan('Grid = dict `{"langkah__parameter": [nilai, ...]}`.', '`StratifiedKFold(5, shuffle=True, random_state=0)` untuk klasifikasi.', 'Atribut penting: `best_params_`, `best_score_`, `best_estimator_`, `cv_results_`.', 'Data uji tetap disimpan untuk evaluasi akhir setelah tuning.'),
    ],
    panduan: [
      h('Fungsi 1: cari_terbaik(pipa, X, y, grid)'),
      contoh(['grid `{"logisticregression__C": [0.001, 0.1, 10]}`', 'objek GridSearchCV yang sudah di-fit; `best_params_` bukan 0.001']),
      langkah('Buat `cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)`.', 'Buat `GridSearchCV(pipa, grid, cv=cv, scoring="f1")`.', 'Panggil `.fit(X, y)` dan kembalikan objeknya (fit mengembalikan objek itu sendiri).'),
      awas('Kode awal tidak memanggil `fit`, sehingga `best_params_` belum ada. Tes juga memeriksa jenis `cv` dan `scoring`.'),
      h('Fungsi 2: ringkas_cv(gs)'),
      contoh(['GridSearchCV dengan 3 kandidat', 'DataFrame 3 baris, kolom `params, mean_test_score, std_test_score`, skor menurun']),
      langkah('`pd.DataFrame(gs.cv_results_)` lalu pilih tiga kolom tersebut.', 'Urutkan `mean_test_score` turun, reset index dengan `drop=True`.'),
    ],
  },
  'mp-404-cluster': {
    awal: [
      ...tujuan('Membedakan supervised (ada label) dan unsupervised learning (tanpa label).', 'Mereduksi dimensi dengan PCA.', 'Mengelompokkan data dengan KMeans.', 'Memilih jumlah klaster dengan skor silhouette.'),
      h('Tanpa label'),
      p('Pada data kualitas air, tidak ada kolom "kelas". Tugasnya menemukan kelompok titik sampling yang mirip. Inilah **clustering**: algoritma mencari struktur sendiri. Tidak ada jawaban benar mutlak, sehingga kita butuh ukuran seperti silhouette dan penilaian ahli.'),
      h('PCA: meringkas banyak kolom'),
      p('Bila ada 6 fitur yang saling berkorelasi, sebagian informasinya berulang. **PCA** membuat sumbu baru (komponen utama) yang merupakan kombinasi fitur asli, diurutkan dari yang menjelaskan variasi paling besar. Dengan menyimpan beberapa komponen pertama saja (misalnya yang menjelaskan 90% variasi), data menjadi lebih ringkas dan noise berkurang.'),
      awas('PCA sangat sensitif terhadap skala. Kolom bersatuan ribuan akan mendominasi komponen pertama. Selalu standarkan dulu.'),
      h('Silhouette'),
      p('Untuk setiap titik: a = jarak rata-rata ke titik lain di klasternya, b = jarak rata-rata ke klaster terdekat lain. Silhouette = (b − a) / maks(a, b). Mendekati 1 berarti titik jelas berada di klaster yang tepat. Rata-rata silhouette semua titik dipakai untuk membandingkan pilihan k.'),
    ],
    akhir: [
      ...ringkasan('Standarkan → PCA → KMeans adalah alur umum.', '`PCA(n_components=0.9)` memilih jumlah komponen otomatis.', 'Coba beberapa k, pilih silhouette tertinggi, lalu cek apakah klasternya masuk akal.', '`n_init=10, random_state=0` agar hasil stabil dan bisa diulang.'),
    ],
    panduan: [
      h('Fungsi 1: reduksi(X, varians=0.9)'),
      contoh(['300 titik, 6 fitur, satu fitur dikali 1000', 'Z dengan < 6 kolom; total varians dijelaskan ≥ 0.9; lebih dari 1 komponen']),
      langkah('Standarkan X dengan `StandardScaler().fit_transform(X)`.', 'Buat `PCA(n_components=varians)` lalu `fit_transform` data terstandar.', 'Kembalikan tuple `(Z, pca)`.'),
      h('Fungsi 2: pilih_k(Z, rentang)'),
      contoh(['Z dari data 4 klaster, rentang 2–6', '`k_terbaik = 4`, skor berisi kunci 2, 3, 4, 5, 6']),
      langkah('Siapkan dict `skor`.', 'Untuk setiap k: `KMeans(n_clusters=k, n_init=10, random_state=0).fit_predict(Z)` menghasilkan label.', 'Hitung `silhouette_score(Z, label)` dan simpan sebagai float.', 'Kunci dengan skor terbesar: `max(skor, key=skor.get)`.'),
    ],
  },
  'mp-405-regresi': {
    awal: [
      ...tujuan('Memahami regresi linear dan masalah overfitting.', 'Memakai regularisasi Ridge dan memilih alpha otomatis.', 'Mengevaluasi regresi dengan RMSE, MAE, dan R².'),
      h('Overfitting dengan banyak fitur'),
      p('Dengan 40 fitur dan hanya 60 sampel, regresi linear biasa bisa "menghafal" data latih: koefisiennya sangat besar dan saling meniadakan, lalu prediksi di data baru kacau. **Ridge** menambahkan hukuman untuk koefisien besar (alpha × jumlah kuadrat koefisien), sehingga model lebih sederhana dan stabil.'),
      tabel(['Alpha', 'Efek'], ['sangat kecil', 'hampir sama dengan regresi biasa (risiko overfit)'], ['sedang', 'koefisien menyusut, generalisasi membaik'], ['sangat besar', 'semua koefisien mendekati 0 (underfit)']),
      p('`RidgeCV` mencoba beberapa alpha dan memilih yang terbaik dengan validasi silang secara efisien. Karena hukuman berlaku sama untuk semua koefisien, fitur harus distandarkan dulu.'),
    ],
    akhir: [
      kode('Menghitung metrik secara manual', R`galat = y_benar - y_pred
rmse = np.sqrt(np.mean(galat ** 2))
mae = np.mean(np.abs(galat))
r2 = 1 - np.sum(galat ** 2) / np.sum((y_benar - np.mean(y_benar)) ** 2)`),
      ...ringkasan('Ridge = regresi + hukuman koefisien besar.', 'Selalu standarkan sebelum regresi teregularisasi; gabungkan dalam pipeline.', 'RMSE dan MAE bersatuan sama dengan y; R² tanpa satuan.', '`np.sqrt(mean_squared_error(...))` aman di semua versi scikit-learn.'),
    ],
    panduan: [
      h('Fungsi 1: latih_ridge(X_latih, y_latih, alphas)'),
      contoh(['60 sampel, 40 fitur, hanya 5 yang berpengaruh', 'langkah terakhir pipeline adalah RidgeCV; R² di data uji > 0.6']),
      langkah('`make_pipeline(StandardScaler(), RidgeCV(alphas=alphas))`.', 'Panggil `fit(X_latih, y_latih)` dan kembalikan pipeline-nya.'),
      h('Fungsi 2: metrik_regresi(y_benar, y_pred)'),
      contoh(['benar `[3, 5, 2]`, prediksi `[2, 5, 4]`', 'rmse √(5/3), mae 1.0, r2 = 1 − 5/(14/3)']),
      langkah('Hitung dengan `mean_squared_error` (lalu akar), `mean_absolute_error`, dan `r2_score`.', 'Kembalikan dict tiga kunci dengan nilai `float`.'),
    ],
  },
  'mp-406-imbalance': {
    awal: [
      ...tujuan('Mengenali masalah kelas tidak seimbang.', 'Menyeimbangkan data latih dengan oversampling acak.', 'Memakai bobot kelas sebagai alternatif.', 'Memahami bahaya oversampling sebelum split.'),
      h('Ketika kelas minoritas tenggelam'),
      p('Bila hanya 5% transaksi yang curang, model bisa mencapai akurasi 95% dengan selalu menjawab "tidak curang". Saat belajar, kesalahan pada kelas minoritas hanya menyumbang sedikit ke total loss, sehingga model "mengabaikannya".'),
      tabel(['Strategi', 'Cara kerja'], ['Oversampling acak', 'duplikasi baris minoritas sampai seimbang'], ['SMOTE', 'membuat titik sintetis di antara tetangga minoritas'], ['Undersampling', 'membuang sebagian baris mayoritas'], ['`class_weight="balanced"`', 'kesalahan pada kelas minoritas diberi bobot lebih besar di loss'], ['Geser ambang', 'turunkan ambang peluang untuk menebak positif']),
    ],
    akhir: [
      ...ringkasan('Seimbangkan **hanya** data latih.', '`rng.choice(indeks, jumlah, replace=True)` = pengambilan acak dengan pengembalian.', 'Gabungkan indeks asli + indeks tambahan, lalu ambil baris X dan y sekaligus agar tetap berpasangan.', '`class_weight="balanced"` sering cukup dan tidak menambah data.'),
    ],
    panduan: [
      h('Fungsi 1: oversample(X, y, seed=0)'),
      contoh(['200 baris: 10 positif, 190 negatif', '380 baris: 190 dan 190; 200 baris pertama = data asli']),
      langkah('Ubah X dan y ke array; buat `rng = np.random.default_rng(seed)`.', 'Hitung kelas dan jumlahnya dengan `np.unique(y, return_counts=True)`; jumlah terbesar = target.', 'Mulai list indeks dengan semua indeks asli `np.arange(len(y))`.', 'Untuk setiap kelas yang kurang: ambil indeks barisnya (`np.flatnonzero(y == k)`), lalu pilih acak dengan pengembalian sebanyak selisihnya.', 'Gabungkan semua indeks dengan `np.concatenate`, lalu kembalikan `X[gabung], y[gabung]`.'),
      awas('Indeks asli harus berada di depan agar `Xb[:200]` sama dengan X, sesuai yang diperiksa tes.'),
      h('Fungsi 2: model_seimbang()'),
      langkah('Kembalikan `LogisticRegression(class_weight="balanced", max_iter=1000)` tanpa fit.'),
    ],
  },
  'mp-407-hutan': {
    awal: [
      ...tujuan('Memahami decision tree dan random forest secara intuitif.', 'Melatih RandomForestClassifier dengan hiperparameter dasar.', 'Mengukur kepentingan fitur dengan permutation importance.'),
      h('Decision tree = permainan 20 pertanyaan'),
      p('Pohon keputusan bertanya ya/tidak secara berurutan: "Glukosa > 140?" Bila ya, "IMT > 32?", dan seterusnya, sampai tiba di daun yang memberi tebakan. Mudah dipahami, tetapi satu pohon yang dalam cenderung menghafal data latih.'),
      h('Random forest = musyawarah banyak pohon'),
      p('Random forest menanam ratusan pohon. Setiap pohon dilatih pada sampel acak data (bootstrap) dan hanya melihat sebagian fitur acak di setiap pertanyaan. Karena tiap pohon membuat kesalahan berbeda, rata-rata suara mereka lebih akurat dan stabil daripada satu pohon.'),
      h('Permutation importance'),
      langkah('Hitung skor model di data validasi.', 'Acak urutan satu kolom (misalnya Glukosa) sehingga hubungannya dengan target rusak.', 'Hitung skor lagi. Penurunan skor = seberapa penting kolom itu.', 'Ulangi beberapa kali dan rata-ratakan, lalu lakukan untuk setiap kolom.'),
    ],
    akhir: [
      ...ringkasan('Random forest tidak butuh scaling dan menangkap hubungan non-linear.', '`random_state` membuat hasil bisa diulang.', 'Permutation importance lebih jujur daripada `feature_importances_` bawaan.', 'Hitung kepentingan di data yang tidak dipakai melatih.'),
    ],
    panduan: [
      h('Fungsi 1: latih_hutan(X, y, seed=0)'),
      contoh(['300 baris data diabetes', 'RandomForest 150 pohon, `min_samples_leaf` 3; akurasi di 100 baris sisanya > 0.8']),
      langkah('Buat `RandomForestClassifier(n_estimators=150, min_samples_leaf=3, random_state=seed)`.', 'Fit lalu kembalikan modelnya.'),
      h('Fungsi 2: kepentingan(model, X, y, seed=0)'),
      contoh(['model + data validasi', 'Series menurun, `Glukosa` teratas, kolom `Acak` jauh lebih kecil']),
      langkah('`hasil = permutation_importance(model, X, y, n_repeats=5, random_state=seed)`.', 'Bungkus `hasil.importances_mean` menjadi Series dengan index `X.columns`.', 'Urutkan turun.'),
    ],
  },
  'mp-408-ambang': {
    awal: [
      ...tujuan('Membedakan peluang (`predict_proba`) dan keputusan (`predict`).', 'Memilih ambang keputusan yang memaksimalkan F1.', 'Memahami ROC-AUC dan PR-AUC.'),
      h('Peluang dulu, keputusan kemudian'),
      p('Model klasifikasi sebenarnya menghasilkan peluang, misalnya 0,37. `predict()` mengubahnya menjadi keputusan dengan ambang 0,5. Pada kelas timpang, peluang kelas positif jarang menembus 0,5 sehingga banyak kasus terlewat. Menurunkan ambang meningkatkan recall dengan konsekuensi presisi turun.'),
      tabel(['Ambang', 'Recall', 'Presisi'], ['0,8', 'rendah', 'tinggi'], ['0,5', 'sedang', 'sedang'], ['0,2', 'tinggi', 'rendah']),
      p('`precision_recall_curve` menghitung presisi dan recall untuk **semua** ambang yang mungkin sekaligus. Kita tinggal menghitung F1 di setiap titik dan mengambil yang terbesar.'),
      h('ROC-AUC'),
      p('ROC-AUC tidak bergantung ambang. Artinya: bila kita mengambil satu pasien positif dan satu negatif secara acak, berapa peluang model memberi skor lebih tinggi ke pasien positif. 0,5 = menebak acak, 1,0 = sempurna.'),
    ],
    akhir: [
      ...ringkasan('Ambang terbaik dipilih di data validasi, lalu dipakai di data uji.', 'Array ambang dari `precision_recall_curve` lebih pendek satu dari presisi/recall.', 'ROC-AUC dan PR-AUC menilai kualitas peringkat peluang.'),
    ],
    panduan: [
      h('Fungsi 1: ambang_terbaik(y, peluang)'),
      contoh(['15% positif, peluang positif sedikit lebih tinggi', 'ambang antara 0.2–0.6 dengan F1 lebih tinggi daripada ambang 0.5']),
      langkah('`presisi, recall, ambang = precision_recall_curve(y, peluang)`.', 'Potong elemen terakhir presisi dan recall (`[:-1]`) agar panjangnya sama dengan ambang.', 'Hitung F1 = 2·P·R / (P + R) dengan `np.divide(..., out=np.zeros_like(p), where=(p + r) > 0)`.', 'Ambil indeks F1 terbesar dengan `np.argmax`, lalu kembalikan `(float(ambang[i]), float(f1[i]))`.'),
      h('Fungsi 2: ringkas_peluang(y, peluang)'),
      contoh(['y `[0, 0, 1, 1]`, peluang `[0.1, 0.4, 0.35, 0.8]`', '`roc_auc` = 0.75']),
      langkah('Dict dua kunci: `roc_auc_score` dan `average_precision_score`, masing-masing di-`float`.'),
    ],
  },
  'mp-409-transformer': {
    awal: [
      ...tujuan('Memahami "kontrak" estimator scikit-learn: `fit` dan `transform`.', 'Menulis kelas transformer sendiri dengan pewarisan (`BaseEstimator`, `TransformerMixin`).', 'Membuat transformer yang bekerja di dalam Pipeline, `clone`, dan GridSearchCV.'),
      h('Pewarisan kelas'),
      p('`class TambahRasio(BaseEstimator, TransformerMixin):` berarti kelas kita **mewarisi** kemampuan dua kelas induk. Dari `BaseEstimator` kita mendapat `get_params()` dan `set_params()` gratis, asalkan `__init__` hanya menyimpan argumennya dengan nama yang sama. Dari `TransformerMixin` kita mendapat `fit_transform()` yang memanggil `fit` lalu `transform`.'),
      tabel(['Metode', 'Tugas', 'Mengembalikan'], ['`__init__`', 'menyimpan hiperparameter apa adanya', '(tidak ada)'], ['`fit(X, y=None)`', 'mempelajari sesuatu dari data latih', '`self`'], ['`transform(X)`', 'mengubah data memakai yang sudah dipelajari', 'data baru'], ['`get_feature_names_out`', 'nama kolom keluaran', 'array nama']),
    ],
    akhir: [
      ...ringkasan('Logika di `fit`, bukan di `__init__`.', 'Atribut hasil fit diberi akhiran `_`.', 'Selalu `X.copy()` di `transform` agar data pemanggil tidak berubah.', 'Penyebut 0 → `replace(0, np.nan)` agar hasilnya NaN, lalu biarkan imputer di langkah berikutnya menanganinya.'),
    ],
    panduan: [
      h('Kelas: TambahRasio(pembilang, penyebut, nama="rasio")'),
      contoh(['pendapatan `[4, 9, 3, 8]`, anggota `[2, 3, 0, 4]`', 'kolom rasio `[2.0, 3.0, NaN, 2.0]`'], ['`get_params()`', '`{"pembilang": ..., "penyebut": ..., "nama": "rasio"}`']),
      langkah('Impor `BaseEstimator` dan `TransformerMixin` dari `sklearn.base`, lalu warisi keduanya.', '`__init__`: simpan tiga argumen ke atribut dengan nama yang sama persis. Jangan menambah logika lain.', '`fit`: simpan `self.kolom_ = list(X.columns)` dan `self.n_fitur_`, lalu `return self`.', '`transform`: salin X, buat kolom baru `self.nama` = pembilang / penyebut yang nolnya diganti NaN, kembalikan salinan.', '`get_feature_names_out`: kembalikan array berisi `kolom_` ditambah `nama`.'),
      awas('Kode awal lupa menyimpan `self.nama` dan mengubah X langsung. Kedua hal itu membuat tes gagal.'),
    ],
  },
  'mp-410-kebocoran-spasial': {
    awal: [
      ...tujuan('Memahami asumsi independensi pada cross-validation.', 'Mengenali kebocoran spasial dan kebocoran kelompok.', 'Memakai `GroupKFold` dan memverifikasi bahwa lipatannya bersih.'),
      h('Ketika sampel tidak independen'),
      p('Citra dari kecamatan yang sama berbagi ciri: jenis atap, pola jalan, warna tanah. Bila sebagian citra kecamatan A masuk data latih dan sebagian lagi masuk data validasi, model cukup mengenali "ini kecamatan A" untuk menebak dengan baik. Skor validasi tinggi, tetapi untuk kecamatan yang benar-benar baru, model gagal.'),
      p('`GroupKFold` memastikan semua sampel dari satu grup (kecamatan) selalu berada di sisi yang sama: semuanya di latih, atau semuanya di validasi. Skor yang dihasilkan mencerminkan kemampuan menebak wilayah baru, yaitu pertanyaan yang sebenarnya ingin kita jawab.'),
      kode('Melihat isi lipatan', R`for latih, val in GroupKFold(n_splits=3).split(X, groups=grup):
    print(sorted(set(grup[val])))`, 'Setiap baris mencetak grup yang menjadi validasi di lipatan itu; tidak ada grup yang muncul di dua lipatan validasi.'),
    ],
    akhir: [
      ...ringkasan('Data berkelompok (wilayah, pasien, sesi) butuh validasi per kelompok.', '`cross_val_score(..., cv=GroupKFold(5), groups=grup)`.', 'Selisih besar antara KFold acak dan GroupKFold = tanda kebocoran.', 'Untuk deret waktu, gunakan `TimeSeriesSplit`.'),
    ],
    panduan: [
      h('Fungsi 1: skor_cv(model, X, y, grup=None, seed=0)'),
      contoh(['20 kecamatan × 15 citra dengan efek kecamatan kuat', 'rata-rata R² KFold acak jauh (> 0.3) di atas GroupKFold']),
      langkah('Pilih splitter: bila `grup is None`, `KFold(n_splits=5, shuffle=True, random_state=seed)`; selain itu `GroupKFold(n_splits=5)`.', 'Panggil `cross_val_score(model, X, y, cv=cv, groups=grup, scoring="r2")` dan kembalikan hasilnya. `groups=None` aman untuk KFold.'),
      h('Fungsi 2: lipatan_aman(grup, n=5)'),
      contoh(['grup per kecamatan', '`True`']),
      langkah('Ubah grup ke array.', 'Ulangi `GroupKFold(n_splits=n).split(grup, groups=grup)` yang menghasilkan indeks latih dan validasi.', 'Bila irisan `set(grup[latih]) & set(grup[val])` tidak kosong, kembalikan `False`.', 'Setelah semua lipatan aman, kembalikan `True`.'),
      info('`split` membutuhkan argumen X; karena kita hanya butuh panjang dan grupnya, array grup itu sendiri bisa dipakai sebagai X.'),
    ],
  },
};
