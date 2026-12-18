/** Pendalaman Modul Rust 8 (data science): penjelasan panjang dan konseptual. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, h, info, kode, langkah, p, poin, tabel, teks } from './penjelasan/bantu.ts';

export const DALAM_8: Record<string, BlokMateri[]> = {
  'rs-501-statistik': [
    h("Pendalaman: posisi Rust di dunia data"),
    p("Python menguasai data science karena ekosistemnya (NumPy, pandas, scikit-learn, Jupyter) dan karena enak dipakai untuk eksplorasi. Tetapi bagian yang berat dari library itu tidak ditulis dengan Python: NumPy ditulis dengan C, scikit-learn sebagian dengan C/Cython. Python adalah \"setir\", sementara mesinnya bahasa lain. Rust semakin sering menjadi mesin itu: **Polars** (DataFrame yang sering beberapa kali lebih cepat dari pandas), **Ruff** dan **uv** (alat Python), **tokenizers** Hugging Face, **pydantic-core**. Alasannya: Rust secepat C tetapi jauh lebih aman, dan **PyO3** memudahkan membungkus kode Rust menjadi modul Python."),
    tabel(["Tahap pekerjaan data", "Paling cocok"], ["eksplorasi, visualisasi, prototipe model", "Python (notebook)"], ["pipeline produksi yang memproses data besar setiap hari", "Rust (atau Python + Polars)"], ["function berat yang dipanggil jutaan kali dari Python", "Rust lewat PyO3"], ["layanan prediksi berlatensi rendah", "Rust"], ["alat baris perintah untuk mengolah file besar", "Rust"]),
    h("Pendalaman: variance sampel dan derajat kebebasan"),
    p("Mengapa variance sampel dibagi n − 1? Rata-rata sampel x̄ dihitung dari data yang sama, sehingga data \"terlalu dekat\" dengan x̄ dibanding dengan rata-rata populasi yang sebenarnya. Akibatnya Σ(x − x̄)² cenderung **lebih kecil** daripada seharusnya. Membagi dengan n − 1 (bukan n) mengoreksi bias itu; ini disebut **koreksi Bessel**. Penjelasan intuitifnya lewat derajat kebebasan: setelah x̄ diketahui, hanya n − 1 data yang bebas, karena data terakhir sudah ditentukan oleh x̄ dan data lainnya. NumPy memakai pembagi n secara bawaan (`ddof=0`), pandas memakai n − 1. Perbedaan kecil seperti ini sering menjadi sumber hasil yang \"tidak sama\" antar-alat."),
    kode("Bias pembagi n", R`fn varians(x: &[f64], ddof: usize) -> f64 {
    let n = x.len() as f64;
    let m = x.iter().sum::<f64>() / n;
    x.iter().map(|v| (v - m).powi(2)).sum::<f64>() / (n - ddof as f64)
}

fn main() {
    let sampel = [2.0, 4.0, 4.0, 4.0, 5.0, 5.0, 7.0, 9.0];
    println!("ddof=0 (NumPy bawaan): {:.4}", varians(&sampel, 0));
    println!("ddof=1 (pandas, sampel): {:.4}", varians(&sampel, 1));
}`),
    h("Pendalaman: stabilitas numerik"),
    p("Rumus variance \"cepat\" E[x²] − (E[x])² secara matematis sama dengan rumus dua langkah, tetapi secara **numerik** bisa sangat buruk: untuk data bernilai besar dengan variasi kecil (misalnya timestamp atau koordinat UTM), dua angka raksasa yang hampir sama dikurangkan, dan precision f64 habis. Hasilnya bisa negatif! Algoritma **Welford** menghitung rata-rata dan variance dalam satu kali lewat data dengan cara yang stabil. Pelajaran pentingnya: di komputasi numerik, rumus yang benar secara matematis belum tentu benar di komputer."),
    kode("Rumus naif gagal, Welford bertahan", R`fn naif(x: &[f64]) -> f64 {
    let n = x.len() as f64;
    let m = x.iter().sum::<f64>() / n;
    let m2 = x.iter().map(|v| v * v).sum::<f64>() / n;
    m2 - m * m
}

fn welford(x: &[f64]) -> f64 {
    let (mut n, mut rata, mut m2) = (0.0, 0.0, 0.0);
    for &v in x {
        n += 1.0;
        let d = v - rata;
        rata += d / n;
        m2 += d * (v - rata);
    }
    m2 / n
}

fn main() {
    let x = [1e9 + 4.0, 1e9 + 7.0, 1e9 + 13.0, 1e9 + 16.0];
    println!("naif   : {}", naif(&x));
    println!("welford: {}", welford(&x));
}`, "Variance sebenarnya 22.5. Rumus naif menghasilkan nilai yang jauh meleset karena pembatalan angka besar."),
    h("Pendalaman: quantile punya banyak definisi"),
    p("Untuk data kecil, \"persentil ke-25\" tidak tunggal: ada setidaknya sembilan method baku (Hyndman & Fan, 1996), dan NumPy, R, Excel, serta SPSS memakai bawaan yang berbeda-beda. Method linear (dipakai di latihan) adalah bawaan NumPy dan R type 7. Saat membandingkan hasil dengan alat lain atau publikasi resmi, selalu periksa method quantile yang dipakai. Untuk data besar, perbedaannya menjadi sangat kecil."),
  ],
  'rs-502-csv': [
    h("Pendalaman: data mentah selalu kotor"),
    p("Prinsip paling penting pengolahan data nyata: **jangan percaya data input**. File CSV dari lapangan hampir pasti berisi baris kosong, kolom kurang, angka dengan koma desimal (`1,5`), titik ribuan (`1.250`), tanda strip untuk \"tidak ada\", `NA`, `N/A`, `-`, spasi berlebih, bahkan karakter BOM di awal file. Program yang hanya bekerja pada data rapi akan gagal di hari pertama dipakai. Karena itu bagian terbesar kode data sering justru validasi dan pembersihan, bukan analisisnya."),
    tabel(["Masalah", "Contoh", "Penanganan"], ["sel kosong / penanda hilang", "``, `NA`, `-`", "`Option<f64>` = None"], ["spasi berlebih", "` 1250 `", "`trim()`"], ["koma desimal", "`1,5`", "`replace(',', \".\")` (hati-hati dengan CSV berpemisah koma)"], ["titik ribuan", "`1.250`", "buang titik sebelum parse (bila format diketahui)"], ["kolom kurang/lebih", "`A,1`", "error dengan nomor baris"], ["header berbeda", "`Luas (ha)` vs `luas`", "petakan nama kolom, jangan andalkan posisi"]),
    h("Pendalaman: hilang tidak sama dengan nol"),
    p("Mengisi missing value dengan 0 adalah kesalahan analisis paling umum dan paling berbahaya, karena hasilnya terlihat wajar. Bila produksi suatu desa tidak dilaporkan lalu diisi 0, total produksi turun dan rata-rata turun, padahal desa itu mungkin justru penghasil terbesar. Itulah alasan type `Option<f64>` begitu berharga: ia memaksa setiap tahap analisis memutuskan secara sadar bagaimana memperlakukan data hilang. Statistik resmi biasanya membedakan **nol sungguhan**, **tidak ada data**, dan **tidak berlaku** dengan simbol berbeda karena alasan yang sama."),
    kode("Pengaruh mengisi nol vs mengabaikan", R`fn main() {
    let produksi: [Option<f64>; 5] = [Some(120.0), None, Some(95.0), Some(110.0), None];
    let isi_nol: Vec<f64> = produksi.iter().map(|p| p.unwrap_or(0.0)).collect();
    let ada: Vec<f64> = produksi.iter().filter_map(|&p| p).collect();
    let rata = |v: &[f64]| v.iter().sum::<f64>() / v.len() as f64;
    println!("rata-rata bila hilang diisi 0 : {:.1}", rata(&isi_nol));
    println!("rata-rata dari yang tersedia : {:.1}", rata(&ada));
    println!("data tersedia: {} dari {}", ada.len(), produksi.len());
}`),
    h("Pendalaman: strategi imputation dan risikonya"),
    poin("**Buang baris** (*listwise deletion*): aman bila data hilang secara acak dan sedikit; berbahaya bila yang hilang punya pattern (misalnya desa terpencil lebih sering tidak melapor).", "**Median/rata-rata**: menjaga ukuran sampel, tetapi menyempitkan variasi dan melemahkan correlation.", "**Imputation per kelompok**: median per kecamatan lebih masuk akal daripada median seluruh provinsi.", "**Model** (regression, KNN): lebih akurat, lebih rumit, dan harus dilaporkan.", "**Biarkan hilang**: sering pilihan paling jujur; laporkan scope data bersama hasilnya."),
    info("Di proyek sungguhan, gunakan crate **csv** (menangani tanda kutip, koma di dalam sel, berbagai pemisah) atau **polars** (`CsvReader` dengan type inference dan penanda missing value). Menulis parser sendiri seperti di latihan ini bertujuan memahami prosesnya."),
  ],
  'rs-503-agregasi': [
    h("Pendalaman: split-apply-combine"),
    p("Hampir semua ringkasan data mengikuti pattern tiga langkah yang dirumuskan Hadley Wickham sebagai **split-apply-combine**: pisahkan data menjadi kelompok menurut kunci (*split*), terapkan perhitungan pada setiap kelompok (*apply*), lalu gabungkan hasilnya menjadi satu tabel (*combine*). `groupby` di pandas, `GROUP BY` di SQL, `group_by().agg()` di Polars, dan HashMap + entry di latihan ini adalah perwujudan pattern yang sama. Bila kamu bisa merumuskan pertanyaan data sebagai \"untuk setiap X, hitung Y\", kamu sudah tahu bentuk kodenya."),
    teks("Pertanyaan yang sama dalam tiga bahasa", R`SQL    : SELECT kecamatan, SUM(produksi) FROM panen GROUP BY kecamatan;
pandas : df.groupby("kecamatan")["produksi"].sum()
Rust   : *peta.entry(kecamatan).or_insert(0.0) += produksi;`),
    h("Pendalaman: z-score dan standardization"),
    p("Z-score menjawab pertanyaan \"seberapa luar biasa nilai ini dibanding kelompoknya?\" dalam satuan standard deviation. Nilai z = 2 berarti dua standard deviation di atas rata-rata. Standardization membuat variable dengan satuan berbeda (ton, hektare, rupiah) bisa dibandingkan dan digabungkan, misalnya saat membangun index komposit. Ia juga penting sebelum algoritma berbasis jarak (KNN, k-means): tanpa standardization, variable bersatuan besar (rupiah) akan mendominasi jarak dan variable bersatuan kecil (persen) hampir tidak berpengaruh."),
    h("Pendalaman: correlation bukan sebab-akibat, dan bukan segalanya"),
    p("Correlation Pearson hanya mengukur kekuatan hubungan **linear**. Dua variable bisa sangat berhubungan tetapi berkorelasi nol (misalnya hubungan berbentuk U), dan correlation tinggi bisa muncul karena variable ketiga (curah hujan dan penjualan payung sama-sama dipengaruhi musim). Kuartet Anscombe adalah contoh terkenal: empat set data dengan rata-rata, variance, dan correlation yang hampir identik, tetapi bentuk sebarannya sangat berbeda. Pelajarannya: selalu lihat data (plot) sebelum mempercayai satu angka ringkasan."),
    kode("Hubungan kuat dengan correlation nol", R`fn korelasi(x: &[f64], y: &[f64]) -> f64 {
    let n = x.len() as f64;
    let (mx, my) = (x.iter().sum::<f64>() / n, y.iter().sum::<f64>() / n);
    let sxy: f64 = x.iter().zip(y).map(|(a, b)| (a - mx) * (b - my)).sum();
    let sxx: f64 = x.iter().map(|a| (a - mx).powi(2)).sum();
    let syy: f64 = y.iter().map(|b| (b - my).powi(2)).sum();
    sxy / (sxx * syy).sqrt()
}

fn main() {
    let x: Vec<f64> = (-5..=5).map(|v| v as f64).collect();
    let linear: Vec<f64> = x.iter().map(|v| 2.0 * v + 1.0).collect();
    let parabola: Vec<f64> = x.iter().map(|v| v * v).collect();
    println!("y = 2x + 1 : r = {:.3}", korelasi(&x, &linear));
    println!("y = x²     : r = {:.3}", korelasi(&x, &parabola));
}`, "y = x² sepenuhnya ditentukan oleh x, tetapi correlation Pearson-nya 0 karena hubungannya tidak linear."),
  ],
  'rs-504-regresi': [
    h("Pendalaman: dari mana rumus OLS berasal"),
    p("Linear regression mencari garis y = a + bx yang \"paling dekat\" dengan titik-titik data. \"Paling dekat\" didefinisikan sebagai meminimalkan **jumlah kuadrat residual** Σ(yᵢ − a − bxᵢ)². Mengapa kuadrat, bukan nilai mutlak? Kuadrat membuat function yang diminimalkan mulus (bisa diturunkan), sehingga solusinya bisa dicari dengan kalkulus: turunkan terhadap a dan b, samakan dengan nol, lalu selesaikan dua persamaan itu. Hasilnya rumus tertutup yang kamu pakai di latihan. Konsekuensi pilihan kuadrat: outlier berpengaruh sangat besar, karena error 10 bernilai 100 setelah dikuadratkan."),
    h("Pendalaman: membaca R², MAE, dan RMSE dengan benar"),
    tabel(["Metrik", "Satuan", "Dipengaruhi outlier", "Membaca"], ["MAE", "sama dengan y", "sedikit", "rata-rata meleset sekian unit"], ["RMSE", "sama dengan y", "kuat (karena kuadrat)", "meleset \"tipikal\", menghukum kesalahan besar"], ["R²", "tanpa satuan (0–1 di training data)", "ya", "proporsi variasi y yang dijelaskan model"]),
    p("R² tinggi tidak berarti model bagus untuk prediksi, dan R² rendah tidak berarti model tidak berguna. R² tinggi bisa muncul dari hubungan semu atau overfitting; R² rendah wajar pada fenomena sosial yang memang banyak dipengaruhi faktor lain. Untuk menilai kemampuan prediksi, ukur error (MAE/RMSE) di **test data** yang tidak dipakai melatih model, dan bandingkan dengan **baseline** sederhana (misalnya selalu menebak rata-rata). Model yang tidak mengalahkan baseline tidak berguna, serumit apa pun."),
    kode("Outlier menggeser garis regression", R`fn ols(x: &[f64], y: &[f64]) -> (f64, f64) {
    let n = x.len() as f64;
    let (mx, my) = (x.iter().sum::<f64>() / n, y.iter().sum::<f64>() / n);
    let sxy: f64 = x.iter().zip(y).map(|(a, b)| (a - mx) * (b - my)).sum();
    let sxx: f64 = x.iter().map(|a| (a - mx).powi(2)).sum();
    let b = sxy / sxx;
    (my - b * mx, b)
}

fn main() {
    let x = [1.0, 2.0, 3.0, 4.0, 5.0];
    let y_bersih = [2.1, 3.9, 6.2, 7.8, 10.1];
    let y_pencilan = [2.1, 3.9, 6.2, 7.8, 30.0];
    let (a1, b1) = ols(&x, &y_bersih);
    let (a2, b2) = ols(&x, &y_pencilan);
    println!("tanpa pencilan: y = {a1:.2} + {b1:.2}x");
    println!("satu pencilan : y = {a2:.2} + {b2:.2}x");
}`, "Satu titik salah input mengubah kemiringan hampir dua kali lipat. Selalu periksa outlier sebelum melatih model."),
    h("Pendalaman: asumsi linear regression"),
    poin("**Linearitas**: hubungan x dan y memang kurang lebih lurus.", "**Residual independen**: error satu pengamatan tidak memengaruhi yang lain (sering dilanggar pada data deret waktu dan data spasial bertetangga).", "**Homoskedastisitas**: sebaran error kira-kira sama di semua nilai x.", "**Residual mendekati normal**: penting untuk uji signifikansi dan selang kepercayaan, kurang penting untuk prediksi saja."),
    info("Untuk regression banyak variable, rumusnya menjadi aljabar matrix β = (XᵀX)⁻¹Xᵀy. Pelajaran matrix berikutnya membangun fondasinya, dan crate **linfa-linear** atau **nalgebra** menyediakannya secara lengkap."),
  ],
  'rs-505-matriks': [
    h("Pendalaman: mengapa tata letak memori menentukan kecepatan"),
    p("Prosesor modern tidak membaca memori satu angka demi satu angka; ia membaca **block** (*cache line*, biasanya 64 byte = 8 angka f64) dan menyimpannya di cache yang ratusan kali lebih cepat daripada memori utama. Bila data yang dibutuhkan berikutnya berada di sebelah data sebelumnya, ia sudah ada di cache (*cache hit*). Bila melompat jauh, prosesor harus menunggu memori utama (*cache miss*). Matrix row-major di satu Vec membuat penelusuran per baris sangat ramah cache. `Vec<Vec<f64>>` menyebar setiap baris di lokasi heap berbeda, sehingga lebih lambat dan memakai lebih banyak memori."),
    kode("Urutan penelusuran memengaruhi kecepatan", R`use std::time::Instant;

fn main() {
    let n = 1500;
    let data = vec![1.0_f64; n * n];

    let t = Instant::now();
    let mut per_baris = 0.0;
    for i in 0..n {
        for j in 0..n {
            per_baris += data[i * n + j];
        }
    }
    let waktu_baris = t.elapsed();

    let t = Instant::now();
    let mut per_kolom = 0.0;
    for j in 0..n {
        for i in 0..n {
            per_kolom += data[i * n + j];
        }
    }
    let waktu_kolom = t.elapsed();
    println!("per baris: {per_baris} dalam {:?}", waktu_baris);
    println!("per kolom: {per_kolom} dalam {:?}", waktu_kolom);
}`, "Hasil penjumlahannya sama, tetapi menelusuri per kolom pada data row-major biasanya lebih lambat karena setiap langkah melompat n angka. Perbedaannya paling terasa pada matrix besar dan mode release."),
    h("Pendalaman: type yang menjaga dimensi"),
    p("Banyak bug komputasi numerik berupa dimensi yang tidak cocok, dan di NumPy bug itu kadang tidak terlihat karena *broadcasting* diam-diam menyesuaikan bentuk array. Type `Matriks` dengan konstruktor yang memeriksa ukuran dan perkalian yang mengembalikan `Result` membuat kesalahan dimensi menjadi error yang jelas. Crate seperti **nalgebra** bahkan bisa menyimpan dimensi di dalam **type** (`Matrix3x2<f64>`), sehingga perkalian matrix 3×2 dengan 3×2 ditolak saat compile time, sebelum program berjalan."),
    h("Pendalaman: complexity perkalian matrix"),
    p("Perkalian dua matrix n×n dengan tiga loop membutuhkan n³ operasi: matrix 1000×1000 berarti satu miliar perkalian. Library BLAS (OpenBLAS, Intel MKL, yang dipakai NumPy dan ndarray) melakukannya puluhan kali lebih cepat dari versi naif dengan teknik pemblokiran agar data tetap di cache, instruction SIMD yang mengalikan beberapa angka sekaligus, dan multithreading. Pelajaran ini menulis versi naif untuk memahami konsepnya; di pekerjaan nyata, selalu pakai library."),
    tabel(["Kebutuhan", "Crate Rust"], ["array n-dimensi ala NumPy", "**ndarray**"], ["aljabar linear, geometri, dimensi di type", "**nalgebra**"], ["aljabar linear berkinerja tinggi", "**faer**"], ["DataFrame", "**polars**"], ["model ML klasik", "**linfa**, **smartcore**"]),
  ],
  'rs-506-knn': [
    h("Pendalaman: KNN, belajar dengan mengingat"),
    p("KNN termasuk kelompok algoritma **instance-based** atau *lazy learning*: ia tidak membangun model ringkas saat pelatihan, tetapi menyimpan seluruh training data dan menunda semua kerja sampai ada pertanyaan. Ini kebalikan dari linear regression, yang meringkas seluruh data menjadi dua angka (a dan b). Akibatnya KNN sangat fleksibel (bisa menangkap batas kelas berbentuk apa pun) tetapi prediksinya lambat pada data besar, karena setiap prediksi menghitung jarak ke semua sampel latih."),
    h("Pendalaman: pentingnya skala feature"),
    p("KNN bergantung sepenuhnya pada **jarak**, dan jarak bergantung pada satuan. Bayangkan feature NDVI (range −1 sampai 1) digabung dengan elevasi (0 sampai 2000 meter). Selisih elevasi 100 meter akan jauh mendominasi selisih NDVI 0,5, sehingga KNN pada dasarnya hanya melihat elevasi. Karena itu feature hampir selalu distandardisasi (z-score) atau dinormalisasi (min-max ke 0–1) sebelum dipakai KNN atau k-means."),
    kode("Skala yang tidak setara mengubah tetangga terdekat", R`fn jarak(a: [f64; 2], b: [f64; 2]) -> f64 {
    ((a[0] - b[0]).powi(2) + (a[1] - b[1]).powi(2)).sqrt()
}

fn main() {
    let titik = [0.70, 300.0];
    let hutan_dataran_rendah = [0.75, 50.0];
    let ladang_dataran_tinggi = [0.20, 320.0];
    println!("ke hutan : {:.2}", jarak(titik, hutan_dataran_rendah));
    println!("ke ladang: {:.2}", jarak(titik, ladang_dataran_tinggi));
    let skala = |p: [f64; 2]| [p[0], p[1] / 1000.0];
    println!("setelah elevasi diskalakan:");
    println!("ke hutan : {:.3}", jarak(skala(titik), skala(hutan_dataran_rendah)));
    println!("ke ladang: {:.3}", jarak(skala(titik), skala(ladang_dataran_tinggi)));
}`, "Sebelum penskalaan, titik bervegetasi lebat (NDVI 0,70) dianggap lebih dekat ke ladang hanya karena elevasinya mirip. Setelah elevasi diskalakan, NDVI ikut berpengaruh."),
    h("Pendalaman: memilih k dan mengevaluasi"),
    p("k kecil membuat model sangat sensitif terhadap derau (satu sampel salah label bisa mengubah prediksi di sekitarnya): **variance tinggi**. k besar membuat batas kelas halus tetapi bisa mengabaikan pattern lokal: **bias tinggi**. Pertukaran ini disebut *bias-variance tradeoff* dan muncul di hampir semua model ML. k terbaik dipilih dengan **cross-validation**: membagi training data menjadi beberapa bagian, mencoba berbagai k, dan memilih yang akurasinya terbaik di bagian yang tidak dipakai melatih."),
    p("Akurasi juga bisa menyesatkan pada kelas yang tidak seimbang. Bila 95% piksel adalah vegetasi, model yang selalu menebak \"vegetasi\" sudah berakurasi 95% tanpa belajar apa pun. Untuk klasifikasi tutupan lahan, biasanya dilaporkan **confusion matrix**, precision dan recall per kelas, serta koefisien Kappa."),
    awas("Jangan pernah memilih k (atau parameter apa pun) dengan melihat akurasi di test data. Test data hanya dipakai sekali di akhir; bila dipakai untuk memilih, ia berubah menjadi training data terselubung dan akurasinya terlalu optimis."),
  ],
  'rs-507-tugas-pipeline': [
    h("Pendalaman: pipeline yang bisa dipercaya"),
    p("Pipeline data yang baik punya tiga sifat: **deterministik** (input sama menghasilkan output sama, termasuk urutan dan pembagian data), **teruji per tahap** (setiap function bisa diuji sendiri), dan **gagal dengan keras** (data rusak menghasilkan error yang jelas, bukan hasil yang diam-diam salah). Rust membantu ketiganya: type dan Result memaksa error handling, pure function mudah diuji, dan tidak ada state global tersembunyi yang membuat hasil berubah-ubah."),
    h("Pendalaman: data leakage (data leakage)"),
    p("Kesalahan paling berbahaya dalam pipeline ML adalah **data leakage**: informasi dari test data ikut masuk ke proses pelatihan, sehingga evaluasi terlihat jauh lebih baik daripada kenyataan. Contoh yang sering terjadi tanpa disadari:"),
    poin("Menghitung median untuk imputation (atau rata-rata dan standard deviation untuk standardization) dari **seluruh** data sebelum dibagi latih/uji. Statistik itu harus dihitung dari training data saja, lalu diterapkan ke test data.", "Membagi data deret waktu secara acak, sehingga model \"melihat masa depan\". Untuk data waktu, latih dengan masa lalu dan uji dengan masa depan.", "Data spasial bertetangga masuk ke latih dan uji sekaligus; karena wilayah bertetangga mirip, akurasi tampak tinggi tetapi model gagal di wilayah baru. Gunakan pembagian per block wilayah.", "Memilih feature atau parameter dengan melihat hasil di test data."),
    langkah("Bagi data menjadi latih dan uji **paling awal**.", "Hitung semua parameter pembersihan dan pra-pemrosesan dari training data.", "Terapkan parameter yang sama ke test data tanpa menghitung ulang.", "Latih model di training data, evaluasi sekali di test data."),
    h("Pendalaman: dari prototipe ke produksi"),
    teks("Kerangka proyek Rust untuk pipeline data (gambaran)", R`statistik-panen/
├── Cargo.toml          // polars, linfa, serde, anyhow, clap
├── src/
│   ├── main.rs         // baca argumen, panggil pipeline, cetak laporan
│   ├── muat.rs         // baca & validasi CSV/Parquet
│   ├── bersih.rs       // imputasi, standardisasi (parameter dari data latih)
│   ├── model.rs        // latih & prediksi
│   └── laporan.rs      // metrik dan keluaran JSON
└── tests/
    └── pipeline.rs     // tes ujung ke ujung dengan data kecil`, "Setiap tahap dalam modul sendiri, dengan test ujung ke ujung yang memakai file data kecil buatan. Program seperti ini bisa dijadwalkan harian di server tanpa perlu instalasi Python."),
    info("Bila tim kamu tetap bekerja di Python, jalan tengah yang populer: tulis bagian berat dengan Rust, bungkus dengan **PyO3** + **maturin** menjadi modul Python, lalu panggil dari notebook seperti library biasa."),
  ],
};

