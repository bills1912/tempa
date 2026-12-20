/** Penjelasan pemula Level 3 (Menengah): EDA. */
import { R, awas, contoh, h, kode, langkah, p, ringkasan, tabel, tujuan, type Penjelasan } from './bantu.ts';

export const PENJELASAN_3: Record<string, Penjelasan> = {
  'mp-301-profil': {
    awal: [
      ...tujuan('Memahami tujuan Exploratory Data Analysis (EDA).', 'Mengenali type kolom, jumlah dan persentase missing value, jumlah nilai unik, dan kemiringan distribusi.', 'Menyusun semua itu menjadi satu function profil yang bisa dipakai ulang di setiap proyek.'),
      h('EDA = berkenalan dengan data'),
      p('Sebelum membuat model atau menarik kesimpulan, kita perlu "berkenalan" dengan data: berapa baris, kolom apa saja, type-nya apa, berapa yang kosong, bagaimana sebarannya. Melewatkan EDA ibarat memasak tanpa mencicipi bahan: hasil akhirnya bisa kacau karena masalah yang sebenarnya mudah terlihat sejak awal.'),
      tabel(['Pertanyaan EDA', 'Alat pandas'], ['Berapa ukuran datanya?', '`df.shape`'], ['Apa type tiap kolom?', '`df.dtypes`, `df.info()`'], ['Berapa yang kosong?', '`df.isna().sum()`, `df.isna().mean()`'], ['Berapa nilai berbeda?', '`df.nunique()`'], ['Seperti apa sebarannya?', '`df.describe()`, `df.skew()`, histogram']),
      h('Skewness (kemiringan)'),
      p('Skewness mengukur seberapa tidak simetris distribusi. Nilai sekitar 0 berarti simetris (seperti lonceng). Positif besar berarti ekor panjang ke kanan: kebanyakan nilai kecil, sedikit nilai sangat besar, misalnya pendapatan atau kadar insulin. Kemiringan memengaruhi pilihan statistik: median lebih jujur daripada rata-rata untuk data yang miring.'),
    ],
    akhir: [
      h('Mengapa reindex?'),
      p('`df.select_dtypes("number").skew()` hanya berisi kolom numerik. Saat digabung ke tabel profil yang berisi semua kolom, `reindex(df.columns)` menambahkan kolom non-numerik dengan nilai NaN, sehingga semua Series punya index yang sama.'),
      ...ringkasan('EDA dimulai dari profil: type, missing, unik, distribusi.', 'Satu DataFrame dari beberapa Series: `pd.DataFrame({"nama": series, ...})`.', 'Urut dua kunci dengan arah berbeda: `sort_values([a, b], ascending=[False, True])`.'),
    ],
    panduan: [
      h('Function: profil_data(df)'),
      p('Data contoh berbentuk dataset diabetes: 300 baris, Glukosa punya 12 nilai kosong, Insulin sangat miring, ada kolom teks `Kota`.'),
      contoh(['data contoh', 'baris pertama profil = `Glukosa` dengan `n_hilang` 12 dan `pct_hilang` 4.0'], ['kolom `Kota`', '`skew` bernilai NaN']),
      langkah('Hitung lima Series, masing-masing ber-index nama kolom: `df.dtypes.astype(str)`, `df.isna().sum()`, `(df.isna().mean() * 100).round(1)`, `df.nunique()`, dan skew numerik yang di-`reindex(df.columns)`.', 'Gabungkan menjadi DataFrame dengan nama kolom `tipe`, `n_hilang`, `pct_hilang`, `n_unik`, `skew` (urutan ini).', 'Beri nama index `"kolom"` dengan `rename_axis("kolom")` agar bisa dipakai sebagai kunci urut.', 'Urutkan: `pct_hilang` turun, lalu nama kolom naik.'),
      awas('Kolom yang tidak punya missing value sama-sama bernilai 0, sehingga urutannya ditentukan nama kolom (alfabet). Test memeriksa urutan ini.'),
    ],
  },
  'mp-302-cap': {
    awal: [
      ...tujuan('Membedakan tiga pilihan menangani outlier: buang, cap, atau biarkan.', 'Menghitung batas IQR per kolom.', 'Memotong nilai ke dalam batas dengan `clip` (winsorizing).', 'Menerapkan batas dari training data ke test data.'),
      h('Buang, potong, atau biarkan?'),
      tabel(['Pilihan', 'Kelebihan', 'Kekurangan'], ['Buang baris', 'sederhana', 'kehilangan data; bisa membuang kasus penting'], ['Cap / winsorize', 'jumlah baris tetap, pengaruh ekstrem berkurang', 'mengubah nilai asli'], ['Biarkan', 'data apa adanya', 'model sensitif (regression, KNN) bisa terganggu'], ['Transformasi (log)', 'memampatkan ekor', 'interpretasi berubah']),
      p('**Capping** berarti setiap nilai di atas batas atas diganti dengan batas atas, dan di bawah batas bawah diganti batas bawah. `Series.clip(lower, upper)` melakukannya dalam satu langkah.'),
      kode('clip sederhana', R`s = pd.Series([5, 50, 500])
print(s.clip(lower=10, upper=100))`, 'Hasil `[10, 50, 100]`.'),
    ],
    akhir: [
      ...ringkasan('Batas IQR dihitung per kolom dari training data.', '`clip` memotong ke [bawah, atas].', 'Kerjakan per kolom secara eksplisit agar kolom lain tidak ikut berubah.', 'Hitung dulu berapa nilai yang terkena cap sebelum memutuskan.'),
    ],
    panduan: [
      h('Function 1: batas_iqr(df, kolom, k=1.5)'),
      contoh(['kolom `["Insulin", "TekananDarah"]`', 'DataFrame 2 baris (index = nama kolom) dengan kolom `bawah` dan `atas`']),
      langkah('`q1 = df[kolom].quantile(0.25)` dan `q3 = df[kolom].quantile(0.75)` memberi Series per kolom.', 'Hitung `iqr = q3 - q1`.', 'Bentuk DataFrame: `pd.DataFrame({"bawah": q1 - k * iqr, "atas": q3 + k * iqr})`.'),
      h('Function 2: cap(df, batas)'),
      langkah('Buat copy df.', 'Ulangi setiap baris tabel batas dengan `for kolom, baris in batas.iterrows():`.', 'Ganti kolom tersebut dengan hasil `clip(lower=baris["bawah"], upper=baris["atas"])`.', 'Kembalikan copy-nya.'),
      awas('Kolom yang tidak ada di tabel batas (misalnya Glukosa) harus tetap sama persis.'),
      h('Function 3: hitung_tercap(df, batas)'),
      langkah('Ambil kolom yang ada di batas: `kolom = list(batas.index)`.', 'Buat mask `(df[kolom] < batas["bawah"]) | (df[kolom] > batas["atas"])`. pandas mencocokkan Series batas ke kolom berdasarkan nama.', 'Jumlahkan per kolom dengan `.sum()`.'),
    ],
  },
  'mp-303-korelasi': {
    awal: [
      ...tujuan('Memahami correlation Pearson dan Spearman serta kapan memakai masing-masing.', 'Mengurutkan correlation berdasarkan kekuatannya (nilai absolut).', 'Menemukan pasangan feature yang terlalu mirip (multikolinearitas).'),
      h('Correlation: seberapa searah dua variable bergerak'),
      p('Correlation bernilai −1 sampai 1. Mendekati 1: bila satu naik, yang lain cenderung naik. Mendekati −1: bila satu naik, yang lain turun. Sekitar 0: tidak ada hubungan **linear/monoton** yang jelas. Tanda menunjukkan arah, besarnya (nilai absolut) menunjukkan kekuatan. Karena itu, untuk memilih feature terkuat kita mengurutkan berdasarkan nilai absolut.'),
      tabel(['Metode', 'Mengukur', 'Tahan outlier?'], ['Pearson', 'hubungan garis lurus', 'tidak'], ['Spearman', 'hubungan monoton (berdasarkan peringkat)', 'ya'], ['Kendall', 'kecocokan urutan pasangan', 'ya, cocok untuk sampel kecil']),
      kode('Spearman = Pearson atas peringkat', R`x = pd.Series([1, 2, 3, 4, 100])
y = pd.Series([2, 4, 6, 8, 10])
print(x.corr(y))
print(x.corr(y, method="spearman"))`, 'Pearson ≈ 0,72 karena tertarik outlier 100; Spearman = 1,0 karena urutannya sempurna.'),
    ],
    akhir: [
      h('Kenapa feature redundan bermasalah?'),
      p('Glukosa dalam mg/dL dan dalam mmol/L berisi informasi yang sama. Model linear bisa memberi koefisien +50 pada yang satu dan −49 pada yang lain, hasil yang stabil secara prediksi tetapi tidak masuk akal untuk dijelaskan. Menemukan pasangan seperti ini membantu menyederhanakan model.'),
      ...ringkasan('Pilih Spearman untuk data miring atau beroutlier.', 'Urutkan berdasarkan `abs()` agar correlation negatif kuat tidak terlewat.', '`itertools.combinations(kolom, 2)` memberi setiap pasangan tepat sekali.'),
    ],
    panduan: [
      h('Function 1: korelasi_target(df, target, method="spearman")'),
      contoh(['data diabetes, target `"Target"`', 'Series tanpa `Target` dan tanpa `Kota`, dengan `Glukosa` di urutan pertama']),
      langkah('Ambil kolom numerik saja: `df.select_dtypes("number")`.', 'Hitung matrix correlation dengan `corr(method=metode)`, ambil kolom target, dan buang baris target itu sendiri (`drop(target)`).', 'Urutkan berdasarkan nilai absolut: hitung `r.abs().sort_values(ascending=False).index` lalu `r.reindex(...)` agar tanda aslinya tetap.'),
      awas('Jangan mengembalikan nilai absolutnya. Tanda negatif tetap harus terlihat di hasil.'),
      h('Function 2: pasangan_redundan(df, ambang=0.8, method="spearman")'),
      contoh(['df dengan kolom tambahan `Glukosa_mmol` = Glukosa / 18', '`("Glukosa", "Glukosa_mmol", 1.0)` ada di hasil']),
      langkah('Hitung matrix correlation kolom numerik.', 'Ulangi setiap pasangan `a, b` dari `combinations(sorted(kolom), 2)`; karena diurutkan dulu, `a < b` secara alfabet.', 'Simpan `(a, b, round(r, 3))` bila `abs(r) >= ambang`.', 'Urutkan list hasil berdasarkan `abs(r)` turun dengan `sorted(..., key=..., reverse=True)`.'),
    ],
  },
  'mp-304-transformasi': {
    awal: [
      ...tujuan('Memampatkan distribusi miring dengan transformasi log.', 'Mengubah kolom kategorik menjadi angka dengan one-hot encoding.', 'Menjaga kolom training data dan uji tetap identik.'),
      h('Kenapa log?'),
      p('Pada data miring, segelintir nilai raksasa mendominasi. Logaritma mengubah perkalian menjadi penjumlahan: 10 → 1, 100 → 2, 1000 → 3. Jarak antara nilai besar menyusut, sehingga distribusi lebih simetris dan model lebih mudah belajar. `log1p(x) = log(1 + x)` dipakai agar nilai 0 tidak menjadi minus tak hingga.'),
      h('One-hot encoding'),
      p('Model hanya memahami angka. Kolom `Kota` berisi teks Sibolga/Medan/Tarutung diubah menjadi tiga kolom 0/1: `Kota_Medan`, `Kota_Sibolga`, `Kota_Tarutung`. Setiap baris bernilai 1 tepat di satu kolom. Kita **tidak** memberi kode 1, 2, 3 karena itu menyiratkan urutan (Tarutung "lebih besar" dari Medan) yang tidak ada.'),
      kode('get_dummies', R`df = pd.DataFrame({"Kota": ["Sibolga", "Medan", "Sibolga"]})
print(pd.get_dummies(df, columns=["Kota"], dtype=int))`),
    ],
    akhir: [
      h('Masalah kolom tidak sama'),
      p('Bila test data punya kota baru (Nias) yang tidak ada di training data, `get_dummies` pada test data membuat kolom `Kota_Nias` yang tidak dikenal model. Sebaliknya, bila kota tertentu tidak muncul di test data, kolomnya hilang. Model akan error atau salah membaca kolom. `reindex(columns=latih.columns, fill_value=0)` memaksa test data punya kolom yang persis sama.'),
      ...ringkasan('`np.log1p` untuk kolom dengan skew tinggi; beri nama baru agar jelas.', '`df.pop(kolom)` mengambil sekaligus menghapus kolom.', 'One-hot untuk kategori tanpa urutan.', 'Samakan kolom uji dengan latih memakai `reindex`.'),
    ],
    panduan: [
      h('Function 1: log_miring(df, ambang=1.0)'),
      contoh(['data diabetes (tanpa Kota)', '`Insulin` diganti `Insulin_log`; `Glukosa` tetap']),
      langkah('Buat copy df.', 'Hitung skew kolom numerik, lalu pilih yang `> ambang`.', 'Untuk setiap kolom terpilih: `df[f"{kolom}_log"] = np.log1p(df.pop(kolom))`.'),
      h('Function 2: one_hot(latih, uji, kolom)'),
      contoh(['latih kota Sibolga/Medan/Tarutung, uji kota Medan/Nias', 'kolom uji sama dengan latih; baris Nias bernilai 0 di semua kolom kota']),
      langkah('`pd.get_dummies(latih, columns=kolom, dtype=int)` untuk latih.', 'Lakukan hal sama untuk uji.', 'Paksa kolom uji mengikuti latih: `uji_baru.reindex(columns=latih_baru.columns, fill_value=0)`.', 'Kembalikan tuple `(latih_baru, uji_baru)`.'),
    ],
  },
  'mp-305-spasial': {
    awal: [
      ...tujuan('Memahami masalah beda unit: citra vs wilayah.', 'Menggabungkan tiga tabel (citra, feature, label) dengan benar.', 'Merata-ratakan feature per wilayah.', 'Menghindari statement pandas yang hasilnya terbuang.'),
      h('Satu wilayah, banyak citra'),
      p('Dalam riset pemetaan kemiskinan dengan citra satelit, setiap wilayah (geocode) dipotret dalam beberapa potongan citra. Model CNN mengubah setiap potongan menjadi vektor feature. Namun label kemiskinan hanya ada per wilayah. Solusinya: rata-ratakan vektor feature semua citra dalam satu wilayah, sehingga setiap wilayah punya satu baris feature dan satu label.'),
      tabel(['Tabel', 'Kolom', 'Satu baris =' ], ['citra', 'filename, geocode', 'satu potongan citra'], ['fitur', 'filename, f0, f1, …', 'vektor feature satu citra'], ['label', 'geocode, POV, data_split', 'satu wilayah']),
    ],
    akhir: [
      ...ringkasan('Cocokkan dulu unit analisis sebelum memodelkan.', 'Inner join membuang citra yang tidak punya feature (dan sebaliknya).', '`groupby(kunci, as_index=False).mean()` mempertahankan kunci sebagai kolom.', 'Simpan hasil setiap operasi pandas; method pandas tidak mengubah object asli.'),
    ],
    panduan: [
      h('Function: fitur_per_wilayah(citra, feature, label, kunci="geocode")'),
      contoh(['12 citra di geocode 101–103, feature hanya untuk 11 citra, label untuk 101–104', '3 baris (101, 102, 103) berkolom `geocode, POV, data_split, f0, f1, f2`']),
      langkah('Gabungkan `citra` dengan `fitur` lewat `filename` (inner join bawaan `merge`).', 'Buang kolom `filename` karena tidak bisa dirata-ratakan.', 'Kelompokkan per `kunci` dengan `as_index=False`, lalu `mean()`.', 'Gabungkan `label` dengan hasil rata-rata lewat `kunci`. Mulai dari `label` agar kolom label berada di depan.', 'Urutkan berdasarkan kunci dan reset index.'),
      awas('Kode awal menulis `gabung.drop(columns=["filename"])` tanpa menyimpan hasilnya, sehingga kolom filename sebenarnya tidak terbuang.'),
    ],
  },
  'mp-306-kualitas': {
    awal: [
      ...tujuan('Menemukan baris duplikat dan kunci ganda.', 'Mengenali kolom konstan dan kolom yang hampir kosong.', 'Menghapus duplikat dengan aturan yang jelas (menyimpan data terbaru).'),
      h('Empat masalah kualitas yang sering muncul'),
      tabel(['Masalah', 'Penyebab umum', 'Dampak'], ['Baris identik ganda', 'petugas mengirim dua kali', 'jumlah dan total berlipat'], ['ID sama, isian berbeda', 'revisi data tanpa menghapus versi lama', 'tidak jelas mana yang benar'], ['Kolom konstan', 'semua responden dari provinsi sama', 'tidak berguna untuk model'], ['Kolom hampir kosong', 'pertanyaan opsional', 'imputation tidak bisa dipercaya']),
      p('`duplicated()` menandai baris yang sudah pernah muncul sebelumnya. Argument `keep` menentukan kemunculan mana yang dianggap "asli". `keep=False` menandai **semua** kemunculan, berguna untuk melihat semua baris yang bermasalah.'),
    ],
    akhir: [
      ...ringkasan('`df.duplicated().sum()` = baris identik ganda.', '`df[kunci].duplicated(keep=False).sum()` = semua baris dengan kunci berulang.', '`df.nunique() <= 1` = kolom konstan (NaN tidak dihitung).', '`drop_duplicates(subset=kunci, keep="last")` menyimpan versi terakhir.'),
    ],
    panduan: [
      h('Function 1: laporan_kualitas(df, kunci, ambang_kosong=0.5)'),
      contoh(['7 baris, id `[1, 2, 2, 3, 4, 4, 1]`; baris id 2 dan id 1 identik penuh', '`n_duplikat` 2, `n_kunci_ganda` 6'], ['kolom provinsi semua "Sumut", telp hanya 1 terisi, catatan kosong semua', '`kolom_konstan` = `["catatan", "provinsi", "telp"]`, `kolom_hampir_kosong` = `["catatan", "telp"]`']),
      langkah('Hitung `nunik = df.nunique()` dan `kosong = df.isna().mean()` sekali di awal.', 'Isi dict dengan lima kunci. Ubah angka ke `int(...)`.', 'Untuk dua kunci list, saring index Series lalu `sorted(...)`.', 'Tulis docstring yang menjelaskan isi laporan.'),
      awas('Kolom `telp` termasuk konstan karena hanya punya satu nilai unik (NaN tidak dihitung oleh `nunique`).'),
      h('Function 2: hapus_duplikat(df, kunci)'),
      contoh(['data contoh, kunci `"id"`', 'id berurutan `[2, 3, 4, 1]`; untuk id 4, umur 51 (baris terakhir) yang disimpan']),
      langkah('`drop_duplicates(subset=kunci, keep="last")`.', 'Reset index dengan `drop=True`.'),
    ],
  },
  'mp-307-binning': {
    awal: [
      ...tujuan('Mengubah angka kontinu menjadi kelompok (binning).', 'Membedakan `pd.cut` (batas tetap) dan `pd.qcut` (quantile).', 'Membuat profil ringkas setiap kelompok.'),
      h('Kenapa dikelompokkan?'),
      p('Publikasi statistik jarang menampilkan umur satu per satu; yang dipakai kelompok umur baku. Kesejahteraan sering dilaporkan per kuintil atau desil pengeluaran. Binning juga membantu melihat pattern non-linear: tingkat ownership listrik mungkin melonjak tajam di kuintil tertentu.'),
      tabel(['', '`pd.cut`', '`pd.qcut`'], ['Dasar pembagian', 'batas nilai yang kita tentukan', 'quantile data'], ['Isi tiap kelompok', 'bisa sangat berbeda', 'kira-kira sama banyak'], ['Contoh', 'kelompok umur 0–14, 15–24, …', 'kuintil pengeluaran Q1–Q5']),
      kode('Interval kiri tertutup', R`pd.cut([14, 15], bins=[0, 15, 25], right=False)`, 'Hasil `[0, 15)` dan `[15, 25)`. Kurung siku artinya "termasuk", kurung biasa artinya "tidak termasuk".'),
    ],
    akhir: [
      ...ringkasan('`right=False` membuat batas kiri termasuk: umur 15 masuk kelompok 15–24.', 'Batas terakhir `np.inf` agar semua nilai besar tertampung.', '`qcut(s, 5)` = kuintil.', '`groupby(..., observed=True)` untuk kolom kategori hasil binning.'),
    ],
    panduan: [
      h('Function 1: kelompok_umur(s)'),
      contoh(['`[0, 14, 15, 44, 45, 64, 65, 90]`', '`["0-14", "0-14", "15-24", "25-44", "45-64", "45-64", "65+", "65+"]`']),
      langkah('Simpan batas `[0, 15, 25, 45, 65, np.inf]` dan label sebagai constant.', '`pd.cut(s, bins=..., right=False, labels=...)`.'),
      h('Function 2: kuintil(s)'),
      contoh(['100 angka 0–99', 'setiap kelompok berisi 20; nilai terakhir masuk `"Q5"`']),
      langkah('`pd.qcut(s, 5, labels=[...])` dengan label `Q1` sampai `Q5`; bisa dibuat dengan comprehension f-string.'),
      h('Function 3: profil_kuintil(df)'),
      contoh(['50 rumah tangga; listrik hanya untuk pengeluaran ≥ 20.000', '`n` = 10 per kuintil; `pct_listrik` `[0, 0, 100, 100, 100]`']),
      langkah('Tambahkan kolom kuintil memakai function `kuintil` atas kolom `pengeluaran` (pakai `assign`).', 'Kelompokkan per kuintil dengan `observed=True`.', 'Agregasi: `n=("umur", "size")`, `rata_umur=("umur", "mean")`, `pct_listrik=("listrik", "mean")`. Rata-rata kolom boolean = proporsi True.', 'Bulatkan `rata_umur` 1 desimal dan ubah `pct_listrik` ke persen 1 desimal.'),
    ],
  },
  'mp-308-uji': {
    awal: [
      ...tujuan('Memahami arti p-value secara sederhana.', 'Memakai uji Mann-Whitney U untuk membandingkan dua kelompok.', 'Mengukur kekuatan asosiasi dua variable kategorik dengan Cramér\'s V.'),
      h('p-value dalam satu kalimat'),
      p('p-value menjawab: "Seandainya sebenarnya **tidak ada** perbedaan, seberapa besar peluang kita melihat perbedaan sebesar ini (atau lebih) hanya karena kebetulan?" Bila p-value kecil (lazimnya < 0,05), perbedaan itu sulit dijelaskan oleh kebetulan, sehingga kita menyebutnya **signifikan**.'),
      h('Mann-Whitney U'),
      p('Uji ini menggabungkan kedua kelompok, mengurutkan semua nilai, lalu memeriksa apakah peringkat satu kelompok cenderung lebih tinggi. Karena memakai peringkat, ia tidak mengasumsikan data berdistribusi normal, cocok untuk data kesehatan dan ekonomi yang miring.'),
      h('Chi-kuadrat dan Cramér\'s V'),
      p('Untuk dua variable kategorik (misalnya jenis kelamin dan status merokok), uji chi-kuadrat membandingkan tabel silang yang teramati dengan tabel yang diharapkan bila keduanya tidak berhubungan. Statistik χ² bergantung pada jumlah sampel, sehingga diubah menjadi **Cramér\'s V** (0 = tidak berhubungan, 1 = berhubungan sempurna) agar bisa dibandingkan.'),
    ],
    akhir: [
      kode('Rumus Cramér\'s V', R`tabel = pd.crosstab(x, y)
chi2 = chi2_contingency(tabel, correction=False)[0]
n = tabel.to_numpy().sum()
v = np.sqrt(chi2 / (n * (min(tabel.shape) - 1)))`),
      ...ringkasan('p-value kecil = perbedaan sulit dijelaskan oleh kebetulan, bukan "efeknya besar".', 'Mann-Whitney untuk numerik vs dua kelompok, tanpa asumsi normal.', 'Cramér\'s V untuk kekuatan hubungan kategorik.', 'Buang NaN sebelum menguji.'),
    ],
    panduan: [
      h('Function 1: uji_numerik(df, feature, target)'),
      contoh(['Glukosa sangat berbeda antar target, TekananDarah acak', 'baris pertama `Glukosa` (signifikan); `TekananDarah` tidak signifikan']),
      langkah('Siapkan dict kosong untuk menampung p-value.', 'Untuk setiap kolom feature: ambil nilai kelompok target 0 dan target 1 dengan `df.loc[df[target] == 0, kolom].dropna()`.', 'Hitung `mannwhitneyu(a, b, alternative="two-sided").pvalue` dan simpan.', 'Ubah dict menjadi Series bernama `"p"`, urutkan naik, ubah ke DataFrame dengan `to_frame()`, lalu tambahkan kolom `signifikan` = `p < 0.05`.'),
      h('Function 2: cramers_v(x, y)'),
      contoh(['`x` dibandingkan dengan dirinya sendiri', '`1.0`'], ['dua variable tanpa hubungan', 'mendekati 0'], ['80% baris "a" bernilai "p", 80% baris "b" bernilai "q"', '`0.6`']),
      langkah('Buat tabel silang `pd.crosstab(x, y)`.', 'Ambil statistik χ² dari `chi2_contingency(tabel, correction=False)[0]`.', 'Hitung n (jumlah semua sel) dan `min(tabel.shape) - 1`.', 'Kembalikan `float(np.sqrt(chi2 / (n * ...)))`.'),
      awas('Tanpa `correction=False`, scipy menerapkan koreksi Yates pada tabel 2×2 dan hasilnya tidak sama dengan rumus standar.'),
    ],
  },
};

