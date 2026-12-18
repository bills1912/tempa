/** Modul Belajar Rust — Level 5 (Industri), modul 8: Rust untuk data science. */
import { R, awas, contoh, gaya, h, info, kode, langkah, p, poin, ringkasan, tabel, teks, tujuan } from './penjelasan/bantu.ts';
import { modul } from './tipe.ts';

export const RS_DATA = modul({
  id: 'rs-data', bahasa: 'rust', level: 5, track: 'data',
  judul: 'Rust untuk data science',
  ringkas: 'Menerapkan semua dasar Rust ke pekerjaan data: descriptive statistics, membaca CSV dengan missing value, agregasi per kelompok, correlation, linear regression, operasi matrix, dan klasifikasi KNN, ditutup dengan pipeline lengkap sampai RMSE. Dilengkapi peta ekosistem: Polars, ndarray, linfa.',
  ujian: [
    { tanya: 'Mengapa variance sampel dibagi n − 1, bukan n?', opsi: ['Koreksi Bessel', 'Agar hasilnya selalu integer', 'Karena index Rust dimulai dari nol', 'Agar tidak terjadi pembagian dengan nol'], jawab: 0, alasan: 'Rata-rata sampel sudah "memakai" satu derajat kebebasan, sehingga pembagi n − 1 memberi penduga variance populasi yang tidak bias.' },
    { tanya: 'Cara yang tepat mengurutkan `Vec<f64>` di Rust adalah…', opsi: ['`v.sort_by(|a, b| a.total_cmp(b))`', '`v.sort()` seperti Vec<i32>', '`v.sort_unstable()` tanpa comparator', '`v.sort_by_key(|x| x)` agar langsung urut'], jawab: 0, alasan: 'f64 tidak mengimplementasikan Ord karena NaN. `total_cmp` memberi urutan total yang terdefinisi, termasuk untuk NaN.' },
    { tanya: 'Type yang paling jujur untuk sel numerik CSV yang bisa kosong adalah…', opsi: ['`Option<f64>`', '`f64` dengan nilai 0.0 untuk sel kosong', '`String` agar semua sel tetap bisa disimpan', '`f64::NAN` yang disebarkan ke semua perhitungan'], jawab: 0, alasan: 'Option memaksa setiap pemakai memutuskan apa yang dilakukan pada data hilang. Mengisi 0 diam-diam merusak rata-rata.' },
    { tanya: 'Mengapa BTreeMap sering dipilih untuk hasil agregasi per kelompok?', opsi: ['Kuncinya otomatis terurut', 'Lebih cepat dari HashMap untuk semua operasi', 'HashMap tidak bisa menyimpan String sebagai kunci', 'BTreeMap otomatis menghitung rata-rata'], jawab: 0, alasan: 'Urutan deterministik memudahkan laporan dan testing; HashMap urutannya acak.' },
    { tanya: 'Koefisien correlation Pearson bernilai −1 berarti…', opsi: ['Hubungan linear negatif sempurna', 'Tidak ada hubungan sama sekali antara dua variable', 'Data mengandung missing value yang belum diisi', 'Salah satu variable memiliki variance nol'], jawab: 0, alasan: 'Semua titik berada tepat pada garis dengan kemiringan negatif.' },
    { tanya: 'Pada linear regression sederhana, kemiringan b dihitung sebagai…', opsi: ['Kovarians(x, y) / variance(x)', 'Rata-rata y dibagi rata-rata x untuk semua data', 'Selisih y terbesar dan terkecil dibagi jumlah data', 'Correlation dikali jumlah data dikurangi satu'], jawab: 0, alasan: 'b = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)², lalu a = ȳ − b·x̄.' },
    { tanya: 'Apa arti R² = 0,9?', opsi: ['90% variasi y dijelaskan model', 'Prediksi model benar tepat 90% dari waktu', 'Kemiringan garis regression adalah 0,9', 'Error rata-rata model adalah 10% dari nilai y'], jawab: 0, alasan: 'R² = 1 − SS_res/SS_tot: proporsi variasi yang dijelaskan.' },
    { tanya: 'Mengapa perkalian matrix sebaiknya mengembalikan `Result`?', opsi: ['Dimensi bisa tidak cocok', 'Karena perkalian floating point selalu bisa overflow', 'Agar compiler bisa memparalelkan perkalian otomatis', 'Karena Vec<f64> tidak bisa dikembalikan langsung'], jawab: 0, alasan: 'A (m×k) hanya bisa dikali B (k×n). Kesalahan dimensi adalah kondisi yang wajar dilaporkan, bukan alasan panic.' },
    { tanya: 'Menyimpan matrix sebagai satu `Vec<f64>` row-major (bukan `Vec<Vec<f64>>`) menguntungkan karena…', opsi: ['Memori bersebelahan, ramah cache', 'Vec<Vec<f64>> dilarang oleh borrow checker', 'Hanya cara ini yang bisa di-print dengan {:?}', 'Agar bisa diurutkan dengan sort_by'], jawab: 0, alasan: 'Satu allocation kontigu; element (i, j) ada di index i·kolom + j. Begitulah ndarray dan NumPy menyimpan data.' },
    { tanya: 'Pada KNN, apa peran k?', opsi: ['Jumlah tetangga terdekat yang memberi suara', 'Jumlah kelas yang harus diprediksi model', 'Jumlah iteration pelatihan sampai konvergen', 'Jumlah feature yang dipakai menghitung jarak'], jawab: 0, alasan: 'KNN tidak "dilatih"; prediksi = mayoritas label dari k titik latih terdekat.' },
    { tanya: 'RMSE dihitung dengan…', opsi: ['Akar rata-rata kuadrat error', 'Rata-rata nilai mutlak error tanpa akar', 'Jumlah error dibagi jumlah prediksi benar', 'Kuadrat dari rata-rata error'], jawab: 0, alasan: 'RMSE = √(Σ(y − ŷ)² / n), satuannya sama dengan y.' },
    { tanya: 'Crate Rust yang setara dengan pandas untuk DataFrame adalah…', opsi: ['polars', 'serde untuk DataFrame ber-type', 'tokio dengan modul dataframe', 'rayon dengan type DataFrame'], jawab: 0, alasan: 'Polars ditulis dengan Rust (juga tersedia untuk Python). ndarray ≈ NumPy, linfa ≈ scikit-learn.' },
  ],
}, [
  {
    id: 'rs-501-statistik', minutes: 32,
    title: 'Descriptive statistics dari nol',
    kasus: 'Dinas pertanian mengirim data produksi kopi per kecamatan (ton). Sebelum analisis lanjut, kamu perlu ringkasan dasar: rata-rata, median, variance, standard deviation, dan quantile, sama persis dengan hasil NumPy agar bisa dibandingkan.',
    brief: ['`rata(x: &[f64]) -> Option<f64>`.', '`median(x: &[f64]) -> Option<f64>`.', '`varians(x: &[f64]) -> Option<f64>`: variance sampel (pembagi n − 1); None bila n < 2.', '`simpangan_baku(x: &[f64]) -> Option<f64>`.', '`kuantil(x: &[f64], q: f64) -> Option<f64>`: interpolasi linear seperti `numpy.quantile` bawaan; None bila kosong atau q di luar 0..=1.'],
    hints: ['[[Some(x.iter().sum::<f64>() / x.len() as f64)]]', '[[let m = rata(x)?;]] lalu [[x.iter().map(|v| (v - m).powi(2)).sum::<f64>() / (x.len() - 1) as f64]]', 'Quantile: [[let pos = q * (n - 1) as f64; let lo = pos.floor() as usize; let hi = pos.ceil() as usize;]]'],
    materi: [
      ...tujuan('Menulis function statistik dengan slice `&[f64]` dan `Option`.', 'Mengurutkan f64 dengan `total_cmp`.', 'Memahami variance sampel vs populasi dan interpolasi quantile.', 'Memakai `?` pada Option untuk merangkai function.'),
      h('Kenapa Rust untuk data?'),
      p('Python unggul untuk eksplorasi, tetapi saat data membesar (jutaan baris citra satelit, log sensor) atau perlu dijalankan sebagai layanan, Rust memberi kecepatan setara C, tanpa garbage collector, dan aman dari crash karena data rusak. Banyak library data populer sebenarnya ditulis dengan Rust: **Polars**, **Ruff**, **pydantic-core**, **tokenizers** Hugging Face.'),
      h('Pattern function statistik'),
      kode('Rata-rata', R`fn rata(x: &[f64]) -> Option<f64> {
    if x.is_empty() {
        return None;
    }
    Some(x.iter().sum::<f64>() / x.len() as f64)
}`, 'Terima `&[f64]` (bisa dari Vec, array, atau potongan), kembalikan Option karena data kosong tidak punya rata-rata. `x.len() as f64` mengubah usize menjadi f64.'),
      kode('? pada Option', R`fn rata(x: &[f64]) -> Option<f64> {
    if x.is_empty() {
        return None;
    }
    Some(x.iter().sum::<f64>() / x.len() as f64)
}

fn varians_populasi(x: &[f64]) -> Option<f64> {
    let m = rata(x)?;
    Some(x.iter().map(|v| (v - m).powi(2)).sum::<f64>() / x.len() as f64)
}

fn main() {
    println!("{:?}", varians_populasi(&[2.0, 4.0, 6.0]));
    println!("{:?}", varians_populasi(&[]));
}`, '`rata(x)?` langsung mengembalikan None dari function bila rata-rata None. Sama seperti `?` pada Result.'),
      h('Mengurutkan f64'),
      awas('`vec_f64.sort()` tidak bisa di-compile: f64 tidak mengimplementasikan `Ord` karena NaN tidak bisa dibandingkan. Gunakan `sort_by(|a, b| a.total_cmp(b))`. Selalu urutkan **copy** agar data caller tidak berubah.'),
      h('Quantile ala NumPy'),
      p('`numpy.quantile(x, q)` (method linear) menghitung posisi `q × (n − 1)` pada data terurut. Bila posisinya pecahan, nilainya diinterpolasi antara dua tetangga. Contoh: data `[1, 2, 3, 4]`, q = 0,25 → posisi 0,75 → 1 + 0,75 × (2 − 1) = 1,75.'),
      tabel(['Ukuran', 'Rumus'], ['rata-rata', 'Σx / n'], ['variance sampel', 'Σ(x − x̄)² / (n − 1)'], ['standard deviation', '√varians'], ['median', 'quantile 0,5']),
      gaya(['rs_ptr_arg'], 'Parameter data selalu `&[f64]`, bukan `&Vec<f64>`.'),
      ...ringkasan('Slice + Option adalah pattern function statistik di Rust.', 'Urutkan copy dengan `total_cmp`.', 'Variance sampel memakai n − 1.', 'Quantile linear = interpolasi pada posisi q(n − 1).'),
    ],
    panduan: [
      contoh(['`rata([2, 4, 9])`', '`Some(5.0)`'], ['`median([4, 1, 3, 2])`', '`Some(2.5)`'], ['`varians([2, 4, 4, 4, 5, 5, 7, 9])`', '`Some(4.571…)`'], ['`kuantil([1, 2, 3, 4], 0.25)`', '`Some(1.75)`'], ['`kuantil([1], 1.5)`', '`None`']),
      langkah('Mulai dari `rata`, lalu `varians` memakai `rata(x)?`.', '`simpangan_baku`: `varians(x).map(f64::sqrt)`.', 'Buat function bantu `terurut(x) -> Vec<f64>` yang meng-copy lalu mengurutkan.', '`kuantil`: validasi, urutkan, hitung pos, lo, hi, interpolasi.', '`median` cukup memanggil `kuantil(x, 0.5)`.'),
    ],
    starter: R`fn rata(x: &[f64]) -> Option<f64> {
    Some(x.iter().sum::<f64>() / x.len() as f64)
}

fn varians(x: &[f64]) -> Option<f64> {
    let m = rata(x)?;
    Some(x.iter().map(|v| (v - m).powi(2)).sum::<f64>() / x.len() as f64)
}
`,
    ref: R`fn rata(x: &[f64]) -> Option<f64> {
    if x.is_empty() {
        return None;
    }
    Some(x.iter().sum::<f64>() / x.len() as f64)
}

fn terurut(x: &[f64]) -> Vec<f64> {
    let mut s = x.to_vec();
    s.sort_by(|a, b| a.total_cmp(b));
    s
}

fn kuantil(x: &[f64], q: f64) -> Option<f64> {
    if x.is_empty() || !(0.0..=1.0).contains(&q) {
        return None;
    }
    let s = terurut(x);
    let pos = q * (s.len() - 1) as f64;
    let lo = pos.floor() as usize;
    let hi = pos.ceil() as usize;
    Some(s[lo] + (s[hi] - s[lo]) * (pos - lo as f64))
}

fn median(x: &[f64]) -> Option<f64> {
    kuantil(x, 0.5)
}

fn varians(x: &[f64]) -> Option<f64> {
    if x.len() < 2 {
        return None;
    }
    let m = rata(x)?;
    Some(x.iter().map(|v| (v - m).powi(2)).sum::<f64>() / (x.len() - 1) as f64)
}

fn simpangan_baku(x: &[f64]) -> Option<f64> {
    varians(x).map(f64::sqrt)
}
`,
    tests: R`const DATA: [f64; 8] = [2.0, 4.0, 4.0, 4.0, 5.0, 5.0, 7.0, 9.0];

tes! {
    "Rata-rata" => { assert!(tempa::dekat(rata(&[2.0, 4.0, 9.0]).unwrap(), 5.0)); assert_eq!(rata(&[]), None); }
    "Median" => { assert_eq!(median(&[4.0, 1.0, 3.0, 2.0]), Some(2.5)); assert_eq!(median(&[3.0, 1.0, 2.0]), Some(2.0)); assert_eq!(median(&[]), None); }
    "Varians & simpangan baku sampel" => {
        assert!(tempa::dekat(varians(&DATA).unwrap(), 32.0 / 7.0));
        assert!(tempa::dekat(simpangan_baku(&DATA).unwrap(), (32.0f64 / 7.0).sqrt()));
        assert_eq!(varians(&[1.0]), None);
    }
    "Kuantil ala NumPy" => {
        assert!(tempa::dekat(kuantil(&[1.0, 2.0, 3.0, 4.0], 0.25).unwrap(), 1.75));
        assert!(tempa::dekat(kuantil(&DATA, 0.9).unwrap(), 7.6));
        assert_eq!(kuantil(&[4.0, 1.0], 1.0), Some(4.0));
        assert_eq!(kuantil(&[1.0], 1.5), None); assert_eq!(kuantil(&[], 0.5), None);
    }
    "Data asli tidak berubah" => { let v = vec![3.0, 1.0, 2.0]; let _ = median(&v); assert_eq!(v, vec![3.0, 1.0, 2.0]); }
}`,
  },
  {
    id: 'rs-502-csv', minutes: 35,
    title: 'Membaca CSV & menangani missing value',
    kasus: 'Rekap produksi dikirim sebagai CSV. Sebagian sel kosong atau berisi `NA`, dan ada baris rusak dengan jumlah kolom salah. Baca datanya ke struct ber-type, laporkan baris rusak dengan nomor barisnya, lalu isi missing value dengan median.',
    brief: ['Struct `Baris { wilayah: String, produksi: Option<f64>, luas: Option<f64> }` derive Debug, Clone, PartialEq.', '`sel_angka(s: &str) -> Result<Option<f64>, String>`: `""` atau `"NA"` (setelah trim) → `Ok(None)`; angka → `Ok(Some)`; lainnya → `Err("bukan angka: <s>")`.', '`baca_csv(teks: &str) -> Result<Vec<Baris>, String>`: baris pertama header (`wilayah,produksi,luas`), lewati baris kosong; jumlah kolom ≠ 3 → `Err("baris N: jumlah kolom salah")` (N = nomor baris di file, mulai 1); sel salah → `Err("baris N: bukan angka: x")`.', '`isi_median(data: &mut [Baris])`: isi produksi dan luas yang None dengan median kolomnya (dari nilai yang ada).', '`produktivitas(b: &Baris) -> Option<f64>`: produksi / luas, None bila salah satu hilang atau luas 0.'],
    hints: ['[[for (i, baris) in teks.lines().enumerate().skip(1)]] → nomor baris = i + 1.', '[[sel_angka(k[1]).map_err(|e| format!("baris {}: {e}", i + 1))?]]', 'Median kolom: [[let ada: Vec<f64> = data.iter().filter_map(|b| b.produksi).collect();]]', '[[b.produksi.get_or_insert(m);]]'],
    materi: [
      ...tujuan('Mem-parse teks CSV baris demi baris menjadi struct ber-type.', 'Memakai `Option<f64>` untuk data hilang.', 'Memberi pesan error dengan konteks nomor baris.', 'Melakukan imputation median dengan `filter_map`, `get_or_insert`.'),
      h('Parsing manual vs crate csv'),
      p('Di proyek nyata gunakan crate **csv** + **serde** yang menangani tanda kutip, koma di dalam sel, dan pengodean. Menulis parser sederhana sendiri sekali tetap penting agar kamu paham alur: baca baris → pecah kolom → ubah type → validasi.'),
      kode('Versi produksi dengan crate csv (gambaran)', R`#[derive(serde::Deserialize)]
struct Baris {
    wilayah: String,
    produksi: Option<f64>,
    luas: Option<f64>,
}

let mut rdr = csv::Reader::from_path("produksi.csv")?;
for hasil in rdr.deserialize() {
    let b: Baris = hasil?;
}`, 'serde mengisi struct otomatis, dan sel kosong menjadi None untuk field Option. (Contoh ini tidak dijalankan di Tempa.)'),
      h('Error dengan konteks'),
      kode('map_err menambah konteks', R`fn angka(s: &str) -> Result<f64, String> {
    s.trim().parse().map_err(|_| format!("bukan angka: {}", s.trim()))
}

fn baca(teks: &str) -> Result<Vec<f64>, String> {
    let mut hasil = Vec::new();
    for (i, baris) in teks.lines().enumerate() {
        let no = i + 1;
        let x = angka(baris).map_err(|e| format!("baris {no}: {e}"))?;
        hasil.push(x);
    }
    Ok(hasil)
}

fn main() {
    println!("{:?}", baca("1.5\n2\n3"));
    println!("{:?}", baca("1.5\n1,2\n3"));
}`, 'Error "bukan angka: 1,2" sulit dilacak; "baris 57: bukan angka: 1,2" langsung menunjuk sumber masalah. Pattern ini sama dengan `.context()` di crate anyhow.'),
      h('filter_map dan get_or_insert'),
      kode('Imputasi', R`fn main() {
    let mut produksi: Vec<Option<f64>> = vec![Some(120.0), None, Some(90.0), None];
    let ada: Vec<f64> = produksi.iter().filter_map(|&p| p).collect();
    let m = ada.iter().sum::<f64>() / ada.len() as f64;
    for p in produksi.iter_mut() {
        p.get_or_insert(m);
    }
    println!("{:?} -> {:?}", ada, produksi);
}`, '`filter_map` membuang None dan membuka Some sekaligus. `get_or_insert(m)` mengisi Option bila None dan membiarkannya bila sudah Some. Contoh ini memakai rata-rata agar singkat; di latihan kamu memakai median.'),
      awas('Hitung median **sebelum** mulai mengisi, dari nilai yang benar-benar teramati. Bila tidak ada nilai sama sekali di satu kolom, biarkan None.'),
      tabel(['Strategi data hilang', 'Kapan'], ['buang baris', 'sedikit yang hilang dan acak'], ['isi median', 'data numerik miring/ada outlier'], ['isi rata-rata', 'data simetris'], ['biarkan None', 'model/analisis bisa menanganinya']),
      gaya(['rs_needless_borrow'], 'Clippy menandai `&` yang tidak perlu, misalnya `sel_angka(&k[1])` saat `k[1]` sudah `&str`.'),
      ...ringkasan('CSV → struct ber-type dengan validasi.', 'Option<f64> untuk sel kosong/NA.', 'Error selalu membawa nomor baris.', 'Imputation median dengan filter_map + get_or_insert.'),
    ],
    panduan: [
      h('Function 1: sel_angka'),
      contoh(['`" 12.5 "`', '`Ok(Some(12.5))`'], ['`"NA"`', '`Ok(None)`'], ['`"dua"`', '`Err("bukan angka: dua")`']),
      h('Function 2: baca_csv'),
      contoh(['`"wilayah,produksi,luas\\nSibolga,120,40\\nTapteng,,30"`', '2 baris; Tapteng produksi None'], ['baris ke-3 file punya 2 kolom', '`Err("baris 3: jumlah kolom salah")`']),
      langkah('`teks.lines().enumerate().skip(1)`; lewati baris yang `trim().is_empty()`.', 'Pecah dengan `split(\',\')` lalu `collect::<Vec<&str>>()`.', 'Periksa jumlah kolom, lalu parse dua sel angka dengan konteks nomor baris.', 'Wilayah: `k[0].trim().to_string()`.'),
      h('Function 3: isi_median'),
      langkah('Hitung median produksi dan median luas lebih dulu (boleh memakai function median kecil buatanmu).', 'Bila median ada, isi setiap None dengan `get_or_insert`.'),
      h('Function 4: produktivitas'),
      contoh(['produksi 120, luas 40', '`Some(3.0)`'], ['luas 0', '`None`']),
    ],
    starter: R`#[derive(Debug, Clone, PartialEq)]
struct Baris {
    wilayah: String,
    produksi: Option<f64>,
    luas: Option<f64>,
}

fn sel_angka(s: &str) -> Result<Option<f64>, String> {
    Ok(Some(s.parse().unwrap()))
}

fn baca_csv(teks: &str) -> Result<Vec<Baris>, String> {
    todo!()
}
`,
    ref: R`#[derive(Debug, Clone, PartialEq)]
struct Baris {
    wilayah: String,
    produksi: Option<f64>,
    luas: Option<f64>,
}

fn sel_angka(s: &str) -> Result<Option<f64>, String> {
    let t = s.trim();
    if t.is_empty() || t == "NA" {
        return Ok(None);
    }
    t.parse::<f64>()
        .map(Some)
        .map_err(|_| format!("bukan angka: {t}"))
}

fn baca_csv(teks: &str) -> Result<Vec<Baris>, String> {
    let mut hasil = Vec::new();
    for (i, baris) in teks.lines().enumerate().skip(1) {
        if baris.trim().is_empty() {
            continue;
        }
        let no = i + 1;
        let k: Vec<&str> = baris.split(',').collect();
        if k.len() != 3 {
            return Err(format!("baris {no}: jumlah kolom salah"));
        }
        let produksi = sel_angka(k[1]).map_err(|e| format!("baris {no}: {e}"))?;
        let luas = sel_angka(k[2]).map_err(|e| format!("baris {no}: {e}"))?;
        hasil.push(Baris {
            wilayah: k[0].trim().to_string(),
            produksi,
            luas,
        });
    }
    Ok(hasil)
}

fn median(x: &[f64]) -> Option<f64> {
    if x.is_empty() {
        return None;
    }
    let mut s = x.to_vec();
    s.sort_by(|a, b| a.total_cmp(b));
    let n = s.len();
    if n.is_multiple_of(2) {
        Some((s[n / 2 - 1] + s[n / 2]) / 2.0)
    } else {
        Some(s[n / 2])
    }
}

fn isi_median(data: &mut [Baris]) {
    let mp = median(&data.iter().filter_map(|b| b.produksi).collect::<Vec<_>>());
    let ml = median(&data.iter().filter_map(|b| b.luas).collect::<Vec<_>>());
    for b in data.iter_mut() {
        if let Some(m) = mp {
            b.produksi.get_or_insert(m);
        }
        if let Some(m) = ml {
            b.luas.get_or_insert(m);
        }
    }
}

fn produktivitas(b: &Baris) -> Option<f64> {
    let p = b.produksi?;
    let l = b.luas?;
    if l == 0.0 {
        None
    } else {
        Some(p / l)
    }
}
`,
    tests: R`const CSV: &str = "wilayah,produksi,luas\nSibolga,120,40\nTapteng,,30\n\nNias, 90 ,NA\nTaput,60,20\n";

tes! {
    "Sel angka" => {
        assert_eq!(sel_angka(" 12.5 "), Ok(Some(12.5))); assert_eq!(sel_angka("NA"), Ok(None)); assert_eq!(sel_angka(""), Ok(None));
        assert_eq!(sel_angka("dua"), Err(String::from("bukan angka: dua")));
    }
    "Baca CSV" => {
        let d = baca_csv(CSV).unwrap();
        assert_eq!(d.len(), 4);
        assert_eq!(d[1], Baris { wilayah: String::from("Tapteng"), produksi: None, luas: Some(30.0) });
        assert_eq!(d[2].wilayah, "Nias"); assert_eq!(d[2].produksi, Some(90.0)); assert_eq!(d[2].luas, None);
    }
    "Error bernomor baris" => {
        assert_eq!(baca_csv("w,p,l\nA,1,2\nB,3").err(), Some(String::from("baris 3: jumlah kolom salah")));
        assert_eq!(baca_csv("w,p,l\nA,1,x").err(), Some(String::from("baris 2: bukan angka: x")));
    }
    "Imputasi median" => {
        let mut d = baca_csv(CSV).unwrap();
        isi_median(&mut d);
        assert_eq!(d[1].produksi, Some(90.0));
        assert_eq!(d[2].luas, Some(30.0));
        assert_eq!(d[0].produksi, Some(120.0));
    }
    "Produktivitas" => {
        let d = baca_csv(CSV).unwrap();
        assert_eq!(produktivitas(&d[0]), Some(3.0)); assert_eq!(produktivitas(&d[1]), None);
        assert_eq!(produktivitas(&Baris { wilayah: String::new(), produksi: Some(1.0), luas: Some(0.0) }), None);
    }
}`,
  },
  {
    id: 'rs-503-agregasi', minutes: 32,
    title: 'Group by, z-score & correlation',
    kasus: 'Data panen per desa perlu diringkas per kecamatan (jumlah dan rata-rata), dinormalisasi agar bisa dibandingkan antarkomoditas, dan diperiksa hubungannya dengan curah hujan.',
    brief: ['`total_per_kelompok(data: &[(&str, f64)]) -> BTreeMap<String, f64>`.', '`rata_per_kelompok(data: &[(&str, f64)]) -> BTreeMap<String, f64>`.', '`z_skor(x: &[f64]) -> Option<Vec<f64>>`: (x − rata) / standard deviation sampel; None bila n < 2 atau standard deviation 0.', '`korelasi(x: &[f64], y: &[f64]) -> Option<f64>`: Pearson; None bila panjang beda, n < 2, atau salah satu variasi nol.'],
    hints: ['[[*hasil.entry(k.to_string()).or_insert(0.0) += v;]]', 'Untuk rata-rata simpan pasangan [[(jumlah, banyak)]] lalu ubah dengan [[into_iter().map(...)]]', '[[let sxy: f64 = x.iter().zip(y).map(|(a, b)| (a - mx) * (b - my)).sum();]]'],
    materi: [
      ...tujuan('Mengelompokkan data dengan BTreeMap dan Entry API.', 'Menyimpan accumulator (jumlah, banyak) untuk rata-rata kelompok.', 'Menghitung z-score dan correlation Pearson dengan iterator `zip`.'),
      h('Group by di Rust'),
      kode('Jumlah per kelompok', R`use std::collections::BTreeMap;

fn main() {
    let data = [("Sibolga", 2.0), ("Barus", 5.0), ("Sibolga", 4.0)];
    let mut total: BTreeMap<String, f64> = BTreeMap::new();
    for &(k, v) in &data {
        *total.entry(k.to_string()).or_insert(0.0) += v;
    }
    println!("{:?}", total);
}`, 'Ini setara `df.groupby("k")["v"].sum()` di pandas. BTreeMap menjaga kunci terurut, sehingga laporan selalu dalam urutan yang sama.'),
      kode('Rata-rata per kelompok', R`use std::collections::BTreeMap;

fn main() {
    let data = [("Sibolga", 2.0), ("Barus", 5.0), ("Sibolga", 4.0)];
    let mut akum: BTreeMap<&str, (f64, usize)> = BTreeMap::new();
    for &(k, v) in &data {
        let e = akum.entry(k).or_insert((0.0, 0));
        e.0 += v;
        e.1 += 1;
    }
    for (k, (s, n)) in &akum {
        println!("{k}: jumlah {s}, banyak {n}, rata {}", s / *n as f64);
    }
}`, 'Simpan jumlah dan banyak sekaligus dalam tuple, lalu bagi di akhir. Pattern accumulator ini juga yang dipakai mesin kueri seperti Polars.'),
      h('z-score dan correlation'),
      tabel(['Ukuran', 'Rumus'], ['z-score', '(x − x̄) / s'], ['correlation r', 'Σ(x−x̄)(y−ȳ) / √(Σ(x−x̄)² · Σ(y−ȳ)²)']),
      p('`x.iter().zip(y)` memasangkan element dua slice. Bila panjangnya berbeda, zip berhenti di yang terpendek tanpa error, sehingga panjang harus dicek lebih dulu.'),
      awas('Correlation bukan sebab-akibat, dan Pearson hanya mengukur hubungan **linear**. Hubungan melengkung bisa punya r mendekati 0.'),
      gaya(['rs_needless_range_loop'], 'Pakai `zip` daripada `for i in 0..n { x[i] ... y[i] }`.'),
      ...ringkasan('Entry API + BTreeMap = group by terurut.', 'Accumulator (jumlah, banyak) untuk rata-rata.', 'zip untuk operasi berpasangan; cek panjang dulu.'),
    ],
    panduan: [
      contoh(['`[("Sibolga", 2), ("Barus", 5), ("Sibolga", 4)]` total', '`{"Barus": 5, "Sibolga": 6}`'], ['rata-rata', '`{"Barus": 5, "Sibolga": 3}`'], ['`z_skor([2, 4, 6])`', '`[-1, 0, 1]`'], ['`korelasi([1,2,3], [6,4,2])`', '`Some(-1.0)`']),
      langkah('Group by: Entry API seperti contoh materi.', 'z_skor: hitung rata dan standard deviation sampel (salin function kecil dari pelajaran sebelumnya), tolak s = 0.', 'correlation: cek panjang & n, hitung rata-rata, sxy, sxx, syy dengan zip/map/sum; tolak penyebut 0.'),
    ],
    starter: R`use std::collections::BTreeMap;

fn total_per_kelompok(data: &[(&str, f64)]) -> BTreeMap<String, f64> {
    BTreeMap::new()
}

fn korelasi(x: &[f64], y: &[f64]) -> Option<f64> {
    todo!()
}
`,
    ref: R`use std::collections::BTreeMap;

fn total_per_kelompok(data: &[(&str, f64)]) -> BTreeMap<String, f64> {
    let mut hasil = BTreeMap::new();
    for &(k, v) in data {
        *hasil.entry(k.to_string()).or_insert(0.0) += v;
    }
    hasil
}

fn rata_per_kelompok(data: &[(&str, f64)]) -> BTreeMap<String, f64> {
    let mut akum: BTreeMap<&str, (f64, usize)> = BTreeMap::new();
    for &(k, v) in data {
        let e = akum.entry(k).or_insert((0.0, 0));
        e.0 += v;
        e.1 += 1;
    }
    akum.into_iter()
        .map(|(k, (s, n))| (k.to_string(), s / n as f64))
        .collect()
}

fn rata(x: &[f64]) -> f64 {
    x.iter().sum::<f64>() / x.len() as f64
}

fn z_skor(x: &[f64]) -> Option<Vec<f64>> {
    if x.len() < 2 {
        return None;
    }
    let m = rata(x);
    let s = (x.iter().map(|v| (v - m).powi(2)).sum::<f64>() / (x.len() - 1) as f64).sqrt();
    if s == 0.0 {
        return None;
    }
    Some(x.iter().map(|v| (v - m) / s).collect())
}

fn korelasi(x: &[f64], y: &[f64]) -> Option<f64> {
    if x.len() != y.len() || x.len() < 2 {
        return None;
    }
    let (mx, my) = (rata(x), rata(y));
    let sxy: f64 = x.iter().zip(y).map(|(a, b)| (a - mx) * (b - my)).sum();
    let sxx: f64 = x.iter().map(|a| (a - mx).powi(2)).sum();
    let syy: f64 = y.iter().map(|b| (b - my).powi(2)).sum();
    if sxx == 0.0 || syy == 0.0 {
        return None;
    }
    Some(sxy / (sxx * syy).sqrt())
}
`,
    tests: R`const DATA: [(&str, f64); 4] = [("Sibolga", 2.0), ("Barus", 5.0), ("Sibolga", 4.0), ("Sorkam", 1.0)];

tes! {
    "Total per kelompok" => {
        let t = total_per_kelompok(&DATA);
        assert_eq!(t.keys().cloned().collect::<Vec<_>>(), vec!["Barus", "Sibolga", "Sorkam"]);
        assert_eq!(t["Sibolga"], 6.0);
    }
    "Rata per kelompok" => { let r = rata_per_kelompok(&DATA); assert_eq!(r["Sibolga"], 3.0); assert_eq!(r["Barus"], 5.0); assert_eq!(r.len(), 3); }
    "Z-score" => {
        let z = z_skor(&[2.0, 4.0, 6.0]).unwrap();
        assert!(tempa::dekat(z[0], -1.0) && tempa::dekat(z[1], 0.0) && tempa::dekat(z[2], 1.0));
        assert_eq!(z_skor(&[3.0, 3.0]), None); assert_eq!(z_skor(&[1.0]), None);
    }
    "Korelasi" => {
        assert!(tempa::dekat(korelasi(&[1.0, 2.0, 3.0], &[6.0, 4.0, 2.0]).unwrap(), -1.0));
        assert!(tempa::dekat(korelasi(&[1.0, 2.0, 3.0, 4.0], &[1.0, 3.0, 2.0, 4.0]).unwrap(), 0.8));
        assert_eq!(korelasi(&[1.0, 2.0], &[1.0]), None); assert_eq!(korelasi(&[1.0, 2.0], &[5.0, 5.0]), None);
    }
}`,
  },
  {
    id: 'rs-504-regresi', minutes: 32,
    title: 'Linear regression & evaluasi model',
    kasus: 'Apakah luas tanam bisa memprediksi produksi? Bangun model linear regression sederhana dari nol, gunakan untuk prediksi, lalu ukur kualitasnya dengan R², MAE, dan RMSE.',
    brief: ['Struct `Linear { a: f64, b: f64 }` (y = a + b·x) derive Debug, Clone, Copy.', '`Linear::latih(x: &[f64], y: &[f64]) -> Result<Linear, String>`: error `"panjang data berbeda"`, `"data terlalu sedikit"` (n < 2), `"x tidak bervariasi"`.', '`fn prediksi(&self, x: f64) -> f64` dan `fn prediksi_banyak(&self, x: &[f64]) -> Vec<f64>`.', 'Function bebas `r2(y, yhat)`, `mae(y, yhat)`, `rmse(y, yhat)` → f64 (anggap panjang sama dan tidak kosong).'],
    hints: ['[[let b = sxy / sxx; let a = my - b * mx;]]', 'R²: [[1.0 - ss_res / ss_tot]]', '[[(y.iter().zip(yhat).map(|(a, b)| (a - b).powi(2)).sum::<f64>() / y.len() as f64).sqrt()]]'],
    materi: [
      ...tujuan('Mengimplementasikan Ordinary Least Squares untuk satu variable.', 'Mendesain API model: latih → prediksi.', 'Mengukur model dengan R², MAE, RMSE.'),
      h('Kuadrat terkecil'),
      p('Linear regression mencari garis y = a + b·x yang meminimalkan jumlah kuadrat selisih antara y asli dan prediksi. Untuk satu variable, solusinya tertutup (tanpa iteration):'),
      tabel(['Parameter', 'Rumus'], ['b (kemiringan)', 'Σ(x−x̄)(y−ȳ) / Σ(x−x̄)²'], ['a (intersep)', 'ȳ − b·x̄']),
      kode('Pattern API model', R`struct RataRata {
    m: f64,
}

impl RataRata {
    fn latih(y: &[f64]) -> Result<RataRata, String> {
        if y.is_empty() {
            return Err(String::from("data kosong"));
        }
        Ok(RataRata { m: y.iter().sum::<f64>() / y.len() as f64 })
    }

    fn prediksi_banyak(&self, n: usize) -> Vec<f64> {
        vec![self.m; n]
    }
}

fn rmse(y: &[f64], yhat: &[f64]) -> f64 {
    (y.iter().zip(yhat).map(|(a, b)| (a - b).powi(2)).sum::<f64>() / y.len() as f64).sqrt()
}

fn main() -> Result<(), String> {
    let model = RataRata::latih(&[3.0, 5.0, 7.0])?;
    let y_uji = [4.0, 8.0];
    let yhat = model.prediksi_banyak(y_uji.len());
    println!("prediksi {:?}, RMSE {:.3}", yhat, rmse(&y_uji, &yhat));
    Ok(())
}`, 'Contoh ini memakai model paling sederhana (selalu menebak rata-rata, disebut *baseline*) agar pattern-nya terlihat tanpa membocorkan latihan. Pattern-nya sama dengan `fit`/`predict` di scikit-learn. Perhatikan `fn main() -> Result<(), String>`: main pun boleh memakai `?`. Konstruktor yang bisa gagal mengembalikan Result: model tidak pernah berada dalam keadaan setengah jadi.'),
      tabel(['Metrik', 'Arti', 'Rumus'], ['MAE', 'rata-rata error mutlak', 'Σ|y − ŷ| / n'], ['RMSE', 'error, menghukum kesalahan besar', '√(Σ(y − ŷ)² / n)'], ['R²', 'proporsi variasi terjelaskan', '1 − Σ(y−ŷ)² / Σ(y−ȳ)²']),
      info('Di ekosistem Rust, **linfa** menyediakan linear regression, logistic regression, k-means, SVM, dan lainnya dengan API mirip scikit-learn di atas **ndarray**.'),
      awas('Evaluasi model di data yang **tidak** dipakai untuk melatih (test data). Mengukur di training data memberi angka yang terlalu optimis.'),
      gaya(['rs_nama_tipe', 'rs_nama_fungsi'], 'Type model UpperCamelCase, method snake_case.'),
      ...ringkasan('OLS satu variable punya rumus tertutup.', 'Konstruktor yang bisa gagal → Result.', 'R², MAE, RMSE melengkapi satu sama lain.'),
    ],
    panduan: [
      contoh(['x `[1,2,3,4]`, y `[3,5,7,9]`', 'a = 1, b = 2, R² = 1'], ['x `[2,2]`', '`Err("x tidak bervariasi")`'], ['`mae([1,2], [2,4])`', '`1.5`'], ['`rmse([0,0], [3,4])`', '`3.5355…`']),
      langkah('Validasi di awal `latih` (urutan: panjang, banyak data, variasi).', 'Hitung rata-rata, sxy, sxx; b = sxy/sxx; a = my − b·mx.', '`prediksi_banyak`: map ke prediksi.', 'Metrik dengan zip, map, sum.'),
    ],
    starter: R`#[derive(Debug, Clone, Copy)]
struct Linear {
    a: f64,
    b: f64,
}

impl Linear {
    fn latih(x: &[f64], y: &[f64]) -> Result<Linear, String> {
        Ok(Linear { a: 0.0, b: 0.0 })
    }

    fn prediksi(&self, x: f64) -> f64 {
        self.a + self.b * x
    }
}
`,
    ref: R`#[derive(Debug, Clone, Copy)]
struct Linear {
    a: f64,
    b: f64,
}

fn rata(x: &[f64]) -> f64 {
    x.iter().sum::<f64>() / x.len() as f64
}

impl Linear {
    fn latih(x: &[f64], y: &[f64]) -> Result<Linear, String> {
        if x.len() != y.len() {
            return Err(String::from("panjang data berbeda"));
        }
        if x.len() < 2 {
            return Err(String::from("data terlalu sedikit"));
        }
        let (mx, my) = (rata(x), rata(y));
        let sxy: f64 = x.iter().zip(y).map(|(a, b)| (a - mx) * (b - my)).sum();
        let sxx: f64 = x.iter().map(|a| (a - mx).powi(2)).sum();
        if sxx == 0.0 {
            return Err(String::from("x tidak bervariasi"));
        }
        let b = sxy / sxx;
        Ok(Linear { a: my - b * mx, b })
    }

    fn prediksi(&self, x: f64) -> f64 {
        self.a + self.b * x
    }

    fn prediksi_banyak(&self, x: &[f64]) -> Vec<f64> {
        x.iter().map(|&v| self.prediksi(v)).collect()
    }
}

fn r2(y: &[f64], yhat: &[f64]) -> f64 {
    let m = rata(y);
    let ss_res: f64 = y.iter().zip(yhat).map(|(a, b)| (a - b).powi(2)).sum();
    let ss_tot: f64 = y.iter().map(|a| (a - m).powi(2)).sum();
    1.0 - ss_res / ss_tot
}

fn mae(y: &[f64], yhat: &[f64]) -> f64 {
    y.iter().zip(yhat).map(|(a, b)| (a - b).abs()).sum::<f64>() / y.len() as f64
}

fn rmse(y: &[f64], yhat: &[f64]) -> f64 {
    (y.iter()
        .zip(yhat)
        .map(|(a, b)| (a - b).powi(2))
        .sum::<f64>()
        / y.len() as f64)
        .sqrt()
}
`,
    tests: R`tes! {
    "Latih garis sempurna" => {
        let m = Linear::latih(&[1.0, 2.0, 3.0, 4.0], &[3.0, 5.0, 7.0, 9.0]).unwrap();
        assert!(tempa::dekat(m.a, 1.0) && tempa::dekat(m.b, 2.0));
        assert!(tempa::dekat(m.prediksi(10.0), 21.0));
        assert_eq!(m.prediksi_banyak(&[0.0, 1.0]).len(), 2);
    }
    "Latih data berderau" => {
        let m = Linear::latih(&[1.0, 2.0, 3.0, 4.0, 5.0], &[2.0, 4.0, 5.0, 4.0, 5.0]).unwrap();
        assert!(tempa::dekat(m.b, 0.6) && tempa::dekat(m.a, 2.2));
        let yhat = m.prediksi_banyak(&[1.0, 2.0, 3.0, 4.0, 5.0]);
        assert!(tempa::dekat(r2(&[2.0, 4.0, 5.0, 4.0, 5.0], &yhat), 0.6));
    }
    "Validasi" => {
        assert_eq!(Linear::latih(&[1.0], &[1.0, 2.0]).err(), Some(String::from("panjang data berbeda")));
        assert_eq!(Linear::latih(&[1.0], &[1.0]).err(), Some(String::from("data terlalu sedikit")));
        assert_eq!(Linear::latih(&[2.0, 2.0], &[1.0, 3.0]).err(), Some(String::from("x tidak bervariasi")));
    }
    "MAE & RMSE" => { assert!(tempa::dekat(mae(&[1.0, 2.0], &[2.0, 4.0]), 1.5)); assert!(tempa::dekat(rmse(&[0.0, 0.0], &[3.0, 4.0]), 12.5f64.sqrt())); }
}`,
  },
  {
    id: 'rs-505-matriks', minutes: 35,
    title: 'Matrix: operator & dimensi aman',
    kasus: 'Model statistik multivariat, transformasi koordinat citra, dan jaringan saraf semuanya bertumpu pada operasi matrix. Bangun type Matrix sendiri yang menolak dimensi yang tidak cocok dan bisa ditampilkan dengan rapi.',
    brief: ['Struct `Matriks { baris: usize, kolom: usize, data: Vec<f64> }` (row-major) derive Debug, Clone, PartialEq.', '`Matriks::baru(baris, kolom, data) -> Result<Matriks, String>`: error `"ukuran data tidak cocok"` bila data.len() ≠ baris·kolom.', '`identitas(n)`, `fn get(&self, i, j) -> f64`, `fn transpos(&self) -> Matriks`.', '`fn kali(&self, lain: &Matriks) -> Result<Matriks, String>`: error `"dimensi tidak cocok: AxB kali CxD"`.', '`impl Display`: setiap baris berisi angka dipisah spasi dengan 1 desimal, baris dipisah `\\n` (tanpa newline di akhir).'],
    hints: ['Index: [[self.data[i * self.kolom + j]]]', 'Kali: untuk setiap i, j: [[(0..self.kolom).map(|k| self.get(i, k) * lain.get(k, j)).sum()]]', "Display: [[let teks: Vec<String> = (0..self.baris).map(|i| ...).collect(); write!(f, \"{}\", teks.join(\"\\n\"))]]"],
    materi: [
      ...tujuan('Merancang type numerik dengan penyimpanan row-major.', 'Menjaga invarian (ukuran data) lewat konstruktor yang mengembalikan Result.', 'Mengimplementasikan Display untuk output rapi.'),
      h('Row-major'),
      p('Matrix 2×3 `[[1, 2, 3], [4, 5, 6]]` disimpan sebagai satu Vec `[1, 2, 3, 4, 5, 6]`. Element baris i kolom j ada di index `i × kolom + j`. Satu block memori bersebelahan jauh lebih ramah cache daripada `Vec<Vec<f64>>`, dan memang begitulah NumPy dan ndarray menyimpan array.'),
      kode('Invarian lewat konstruktor', R`#[derive(Debug)]
struct Matriks {
    baris: usize,
    kolom: usize,
    data: Vec<f64>,
}

impl Matriks {
    fn baru(baris: usize, kolom: usize, data: Vec<f64>) -> Result<Matriks, String> {
        if data.len() != baris * kolom {
            return Err(String::from("ukuran data tidak cocok"));
        }
        Ok(Matriks { baris, kolom, data })
    }

    fn get(&self, i: usize, j: usize) -> f64 {
        self.data[i * self.kolom + j]
    }
}

fn main() {
    let m = Matriks::baru(2, 2, vec![1.0, 2.0, 3.0, 4.0]).unwrap();
    println!("{:?}, elemen (1,0) = {}", m, m.get(1, 0));
    println!("{:?}", Matriks::baru(2, 3, vec![1.0]));
}`, 'Bila semua Matrix dibuat lewat `baru`, setiap method lain boleh berasumsi ukurannya benar. Di crate sungguhan, field dibuat privat agar invarian ini tidak bisa dilanggar dari luar modul.'),
      h('Perkalian'),
      p('A (m×k) kali B (k×n) menghasilkan C (m×n), dengan C[i][j] = Σₖ A[i][k]·B[k][j]. Jumlah kolom A harus sama dengan jumlah baris B.'),
      kode('ndarray (gambaran)', R`use ndarray::array;

let a = array![[1.0, 2.0], [3.0, 4.0]];
let b = a.t().dot(&a);`, 'Di proyek nyata gunakan **ndarray** (+ BLAS untuk kecepatan) atau **nalgebra** untuk aljabar linear dan geometri. (Tidak dijalankan di Tempa.)'),
      awas('Implementasi tiga loop sederhana berkompleksitas O(n³) dan tidak dioptimasi cache. Bagus untuk belajar, tetapi untuk matrix besar selalu pakai library.'),
      gaya(['rs_needless_range_loop'], 'Untuk loop index 2D yang memang memakai i dan j bersamaan, range index wajar; untuk satu Vec saja, gunakan iterator.'),
      ...ringkasan('Row-major: index i·kolom + j.', 'Konstruktor Result menjaga invarian.', 'Dimensi tidak cocok = Err, bukan panic.', 'Display untuk tampilan manusia.'),
    ],
    panduan: [
      contoh(['A 2×3 `[1..6]` kali transpos A', '`[[14, 32], [32, 77]]`'], ['2×3 kali 2×3', '`Err("dimensi tidak cocok: 2x3 kali 2x3")`'], ['tampilan identitas(2)', '`"1.0 0.0\\n0.0 1.0"`']),
      langkah('`baru` dengan validasi.', '`identitas(n)`: data nol n×n lalu isi diagonal `data[i * n + i] = 1.0`.', '`get` dengan rumus index.', '`transpos`: data baru berukuran kolom×baris, isi `t[j][i] = a[i][j]`.', '`kali`: cek `self.kolom == lain.baris`, lalu dua loop + sum.', '`Display`: map setiap baris ke String angka `{:.1}` dijoin spasi.'),
    ],
    starter: R`#[derive(Debug, Clone, PartialEq)]
struct Matriks {
    baris: usize,
    kolom: usize,
    data: Vec<f64>,
}

impl Matriks {
    fn baru(baris: usize, kolom: usize, data: Vec<f64>) -> Result<Matriks, String> {
        Ok(Matriks { baris, kolom, data })
    }
}
`,
    ref: R`use std::fmt;

#[derive(Debug, Clone, PartialEq)]
struct Matriks {
    baris: usize,
    kolom: usize,
    data: Vec<f64>,
}

impl Matriks {
    fn baru(baris: usize, kolom: usize, data: Vec<f64>) -> Result<Matriks, String> {
        if data.len() != baris * kolom {
            return Err(String::from("ukuran data tidak cocok"));
        }
        Ok(Matriks { baris, kolom, data })
    }

    fn identitas(n: usize) -> Matriks {
        let mut data = vec![0.0; n * n];
        for i in 0..n {
            data[i * n + i] = 1.0;
        }
        Matriks {
            baris: n,
            kolom: n,
            data,
        }
    }

    fn get(&self, i: usize, j: usize) -> f64 {
        self.data[i * self.kolom + j]
    }

    fn transpos(&self) -> Matriks {
        let mut data = Vec::with_capacity(self.data.len());
        for j in 0..self.kolom {
            for i in 0..self.baris {
                data.push(self.get(i, j));
            }
        }
        Matriks {
            baris: self.kolom,
            kolom: self.baris,
            data,
        }
    }

    fn kali(&self, lain: &Matriks) -> Result<Matriks, String> {
        if self.kolom != lain.baris {
            return Err(format!(
                "dimensi tidak cocok: {}x{} kali {}x{}",
                self.baris, self.kolom, lain.baris, lain.kolom
            ));
        }
        let mut data = Vec::with_capacity(self.baris * lain.kolom);
        for i in 0..self.baris {
            for j in 0..lain.kolom {
                data.push(
                    (0..self.kolom)
                        .map(|k| self.get(i, k) * lain.get(k, j))
                        .sum(),
                );
            }
        }
        Matriks::baru(self.baris, lain.kolom, data)
    }
}

impl fmt::Display for Matriks {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        let teks: Vec<String> = (0..self.baris)
            .map(|i| {
                (0..self.kolom)
                    .map(|j| format!("{:.1}", self.get(i, j)))
                    .collect::<Vec<_>>()
                    .join(" ")
            })
            .collect();
        write!(f, "{}", teks.join("\n"))
    }
}
`,
    tests: R`fn a() -> Matriks {
    Matriks::baru(2, 3, vec![1.0, 2.0, 3.0, 4.0, 5.0, 6.0]).unwrap()
}

tes! {
    "Konstruktor" => { assert!(a().get(1, 2) == 6.0); assert_eq!(Matriks::baru(2, 2, vec![1.0]).err(), Some(String::from("ukuran data tidak cocok"))); }
    "Transpos" => { let t = a().transpos(); assert_eq!((t.baris, t.kolom), (3, 2)); assert_eq!(t.data, vec![1.0, 4.0, 2.0, 5.0, 3.0, 6.0]); }
    "Kali" => {
        assert_eq!(a().kali(&a().transpos()).unwrap().data, vec![14.0, 32.0, 32.0, 77.0]);
        assert_eq!(a().kali(&Matriks::identitas(3)).unwrap(), a());
        assert_eq!(a().kali(&a()).err(), Some(String::from("dimensi tidak cocok: 2x3 kali 2x3")));
    }
    "Tampilan" => { assert_eq!(Matriks::identitas(2).to_string(), "1.0 0.0\n0.0 1.0"); assert_eq!(a().to_string(), "1.0 2.0 3.0\n4.0 5.0 6.0"); }
}`,
  },
  {
    id: 'rs-506-knn', minutes: 32,
    title: 'Klasifikasi KNN',
    kasus: 'Piksel citra satelit punya nilai NDVI dan NDWI. Dari sampel berlabel (vegetasi, air, lahan terbuka), tentukan label piksel baru berdasarkan tetangga terdekatnya, lalu ukur akurasinya.',
    brief: ['Struct `Sampel { fitur: [f64; 2], label: String }`.', '`jarak(a: &[f64; 2], b: &[f64; 2]) -> f64` (Euclid).', '`knn(latih: &[Sampel], titik: [f64; 2], k: usize) -> Option<String>`: suara mayoritas dari k terdekat; bila seri, pilih label yang tetangga terdekatnya paling dekat. None bila latih kosong atau k = 0.', '`akurasi(latih, uji: &[Sampel], k) -> f64`: proporsi prediksi benar (0 bila uji kosong).'],
    hints: ['[[let mut urut: Vec<(f64, &str)> = latih.iter().map(|s| (jarak(&s.fitur, &titik), s.label.as_str())).collect();]]', 'Suara: [[HashMap<&str, (usize, f64)>]] berisi (jumlah suara, jarak terdekat).', '[[.max_by(|a, b| a.1.0.cmp(&b.1.0).then(b.1.1.total_cmp(&a.1.1)))]]'],
    materi: [
      ...tujuan('Mengimplementasikan algoritma KNN dari nol.', 'Mengurutkan berdasarkan jarak dan mengambil k teratas.', 'Menangani seri dengan comparator berlapis (`then`).', 'Menghitung akurasi.'),
      h('Ide KNN'),
      p('K-Nearest Neighbors tidak melatih parameter apa pun: ia menyimpan semua sampel berlabel. Untuk titik baru, hitung jarak ke setiap sampel, ambil k yang terdekat, lalu label terbanyak menjadi prediksi. Sederhana, mudah dijelaskan, dan sering menjadi baseline klasifikasi tutupan lahan.'),
      kode('Comparator berlapis', R`struct Calon {
    label: &'static str,
    suara: usize,
    jarak: f64,
}

fn main() {
    let kandidat = [
        Calon { label: "air", suara: 2, jarak: 0.4 },
        Calon { label: "lahan", suara: 2, jarak: 0.1 },
        Calon { label: "vegetasi", suara: 1, jarak: 0.05 },
    ];
    let menang = kandidat
        .iter()
        .max_by(|a, b| a.suara.cmp(&b.suara).then(b.jarak.total_cmp(&a.jarak)));
    println!("{}", menang.map(|c| c.label).unwrap_or("-"));
}`, '`Ordering::then` dipakai bila comparator pertama seri. Di sini: suara lebih banyak menang; bila sama, jarak lebih kecil menang (perhatikan a dan b ditukar untuk membalik urutan).'),
      tabel(['Pilihan', 'Dampak'], ['k kecil (1)', 'sensitif derau'], ['k besar', 'batas kelas lebih halus, bisa terlalu umum'], ['k ganjil', 'mengurangi seri untuk 2 kelas'], ['skala feature', 'feature berskala besar mendominasi jarak; normalization dulu']),
      info('Untuk data besar, KNN naif lambat (menghitung jarak ke semua sampel). Library seperti **linfa-nn** memakai KD-tree atau ball-tree.'),
      gaya(['rs_ptr_arg', 'rs_redundant_clone'], 'Pinjam `&str` dari sampel selama menghitung suara; buat String hanya sekali untuk hasil.'),
      ...ringkasan('KNN = jarak → urutkan → k terdekat → voting.', '`then` untuk tie-break.', 'Normalization feature sebelum menghitung jarak.'),
    ],
    panduan: [
      contoh(['titik `[0.8, -0.2]`, k = 3, dekat 2 vegetasi + 1 lahan', '`Some("vegetasi")`'], ['k = 2, 1 air & 1 lahan', 'label yang lebih dekat'], ['latih kosong', '`None`']),
      langkah('Hitung (jarak, label) untuk semua sampel, urutkan dengan `total_cmp`.', 'Ambil k pertama (`.iter().take(k)`), kumpulkan suara ke HashMap: jumlah +1 dan jarak minimum.', 'Pilih pemenang dengan `max_by` berlapis, ubah label ke String.', 'akurasi: hitung yang `knn(...) == Some(label)`, bagi jumlah uji.'),
    ],
    starter: R`struct Sampel {
    fitur: [f64; 2],
    label: String,
}

fn jarak(a: &[f64; 2], b: &[f64; 2]) -> f64 {
    (a[0] - b[0]).abs() + (a[1] - b[1]).abs()
}

fn knn(latih: &[Sampel], titik: [f64; 2], k: usize) -> Option<String> {
    latih.first().map(|s| s.label.clone())
}
`,
    ref: R`use std::collections::HashMap;

struct Sampel {
    fitur: [f64; 2],
    label: String,
}

fn jarak(a: &[f64; 2], b: &[f64; 2]) -> f64 {
    ((a[0] - b[0]).powi(2) + (a[1] - b[1]).powi(2)).sqrt()
}

fn knn(latih: &[Sampel], titik: [f64; 2], k: usize) -> Option<String> {
    if latih.is_empty() || k == 0 {
        return None;
    }
    let mut urut: Vec<(f64, &str)> = latih
        .iter()
        .map(|s| (jarak(&s.fitur, &titik), s.label.as_str()))
        .collect();
    urut.sort_by(|a, b| a.0.total_cmp(&b.0));
    let mut suara: HashMap<&str, (usize, f64)> = HashMap::new();
    for &(d, label) in urut.iter().take(k) {
        let e = suara.entry(label).or_insert((0, f64::INFINITY));
        e.0 += 1;
        e.1 = e.1.min(d);
    }
    suara
        .into_iter()
        .max_by(|a, b| a.1 .0.cmp(&b.1 .0).then(b.1 .1.total_cmp(&a.1 .1)))
        .map(|(label, _)| label.to_string())
}

fn akurasi(latih: &[Sampel], uji: &[Sampel], k: usize) -> f64 {
    if uji.is_empty() {
        return 0.0;
    }
    let benar = uji
        .iter()
        .filter(|s| knn(latih, s.fitur, k).as_deref() == Some(s.label.as_str()))
        .count();
    benar as f64 / uji.len() as f64
}
`,
    tests: R`fn s(x: f64, y: f64, l: &str) -> Sampel {
    Sampel { fitur: [x, y], label: l.to_string() }
}

fn latih() -> Vec<Sampel> {
    vec![
        s(0.8, -0.3, "vegetasi"), s(0.7, -0.2, "vegetasi"), s(0.75, -0.4, "vegetasi"),
        s(-0.1, 0.6, "air"), s(0.0, 0.5, "air"),
        s(0.2, -0.1, "lahan"), s(0.15, 0.0, "lahan"),
    ]
}

tes! {
    "Jarak Euclid" => { assert!(tempa::dekat(jarak(&[0.0, 0.0], &[3.0, 4.0]), 5.0)); }
    "Voting" => {
        assert_eq!(knn(&latih(), [0.8, -0.2], 3).as_deref(), Some("vegetasi"));
        assert_eq!(knn(&latih(), [0.0, 0.55], 1).as_deref(), Some("air"));
        assert_eq!(knn(&latih(), [0.6, -0.2], 7).as_deref(), Some("vegetasi"));
    }
    "Seri dipecah oleh jarak terdekat" => {
        let l = vec![s(0.0, 0.0, "air"), s(1.0, 0.0, "lahan")];
        assert_eq!(knn(&l, [0.9, 0.0], 2).as_deref(), Some("lahan"));
        assert_eq!(knn(&l, [0.2, 0.0], 2).as_deref(), Some("air"));
    }
    "Kasus kosong" => { assert_eq!(knn(&[], [0.0, 0.0], 3), None); assert_eq!(knn(&latih(), [0.0, 0.0], 0), None); }
    "Akurasi" => {
        let uji = vec![s(0.78, -0.3, "vegetasi"), s(-0.05, 0.55, "air"), s(0.18, -0.05, "lahan"), s(0.7, -0.3, "air")];
        assert!(tempa::dekat(akurasi(&latih(), &uji, 1), 0.75));
        assert_eq!(akurasi(&latih(), &[], 1), 0.0);
    }
}`,
  },
  {
    id: 'rs-507-tugas-pipeline', minutes: 50, tugas: true,
    title: 'Tugas modul: pipeline prediksi produksi',
    kasus: 'Gabungkan semuanya: dari teks CSV mentah luas tanam dan produksi per desa, bangun pipeline yang membersihkan data, membagi latih/uji, melatih linear regression, dan melaporkan kinerja. Inilah alur kerja data science yang sesungguhnya, ditulis dengan Rust.',
    brief: ['`muat(teks: &str) -> Result<Vec<(f64, f64)>, String>`: CSV header `desa,luas,produksi`; buang baris yang luas atau produksinya kosong/NA (bukan error); angka rusak → `Err("baris N: bukan angka")`; hasil kosong → `Err("tidak ada data lengkap")`.', '`type Titik = (f64, f64);` lalu `bagi(data: &[Titik], rasio: f64) -> (Vec<Titik>, Vec<Titik>)`: ambil `round(n × rasio)` baris pertama sebagai latih, sisanya uji.', '`latih(data: &[(f64, f64)]) -> Result<(f64, f64), String>`: (a, b) linear regression produksi ~ luas; error `"x tidak bervariasi"` atau `"data terlalu sedikit"`.', 'Struct `Laporan { n_latih: usize, n_uji: usize, a: f64, b: f64, rmse: f64 }` derive Debug.', '`jalankan(teks: &str, rasio: f64) -> Result<Laporan, String>`: muat → bagi → latih → RMSE di test data; error `"data uji kosong"`.'],
    hints: ['Sel kosong: [[let ambil = |s: &str| -> Result<Option<f64>, String> { ... }]]', '[[let n_latih = (data.len() as f64 * rasio).round() as usize;]] lalu [[data.split_at(n_latih.min(data.len()))]]', 'Rangkai dengan [[?]]: [[let data = muat(teks)?;]]'],
    materi: [
      ...tujuan('Menyusun pipeline data end-to-end dari function kecil yang teruji.', 'Merangkai Result dengan `?` agar error mengalir ke caller.', 'Melaporkan hasil sebagai struct, bukan teks yang dicetak.'),
      h('Pipeline = function kecil yang disambung'),
      tabel(['Tahap', 'Fungsi', 'Bisa gagal karena'], ['muat & bersihkan', '`muat`', 'angka rusak, tidak ada data'], ['bagi latih/uji', '`bagi`', 'tidak pernah gagal'], ['latih', '`latih`', 'data sedikit, x konstan'], ['evaluasi', 'RMSE', 'test data kosong']),
      teks('Merangkai dengan ? (kerangka)', R`fn jalankan(teks: &str, rasio: f64) -> Result<Laporan, String> {
    let data = muat(teks)?;
    let (tr, te) = bagi(&data, rasio);
    let (a, b) = latih(&tr)?;
    ...
}`, 'Setiap tahap bisa diuji sendiri, dan `jalankan` hanya menyusun. Ini memudahkan mengganti satu tahap (misalnya model lain) tanpa menyentuh yang lain.'),
      h('Seperti apa di proyek nyata?'),
      poin('**polars**: `LazyFrame` untuk membaca CSV/Parquet, filter, group by, join; jutaan baris dalam hitungan detik.', '**linfa**: model (linear, logistic, k-means, decision tree) dengan API fit/predict.', '**rayon**: paralelkan loop berat dengan `par_iter()`.', '**pyo3 + maturin**: tulis function Rust lalu panggil dari Python, sehingga notebook tetap di Python tetapi bagian lambat dipercepat Rust.'),
      kode('Polars (gambaran)', R`use polars::prelude::*;

let df = CsvReadOptions::default()
    .try_into_reader_with_file_path(Some("panen.csv".into()))?
    .finish()?
    .lazy()
    .drop_nulls(None)
    .group_by([col("kecamatan")])
    .agg([col("produksi").sum()])
    .collect()?;`, 'Tidak dijalankan di Tempa. Syntax mengikuti Polars versi terbaru; cek dokumentasi versi yang kamu pakai.'),
      kode('Alias type', R`type Titik = (f64, f64);

fn bagi(data: &[Titik], rasio: f64) -> (Vec<Titik>, Vec<Titik>) {
    todo!()
}`, 'Clippy (`type_complexity`) memperingatkan signature yang terlalu rumit seperti `(Vec<(f64, f64)>, Vec<(f64, f64)>)`. Alias `type` memberi nama yang bermakna tanpa membuat type baru.'),
      awas('Membagi data dengan "n pertama" hanya tepat bila urutan data acak atau memang deret waktu (latih masa lalu, uji masa depan). Untuk data biasa, acak dulu dengan seed tetap.'),
      ...ringkasan('Pipeline = function kecil + `?`.', 'Hasil dikembalikan sebagai struct Laporan.', 'Ekosistem: polars, linfa, ndarray, rayon, pyo3.'),
    ],
    panduan: [
      contoh(['5 baris lengkap, 1 baris NA, rasio 0.8', 'n_latih 4, n_uji 1'], ['baris dengan `"abc"`', '`Err("baris N: bukan angka")`'], ['semua baris NA', '`Err("tidak ada data lengkap")`'], ['rasio 1.0', '`Err("data uji kosong")`']),
      langkah('`muat`: sama seperti baca CSV sebelumnya, tetapi baris tidak lengkap dilewati.', '`bagi`: hitung n_latih, `split_at`, ubah ke Vec dengan `to_vec()`.', '`latih`: rumus OLS dari pelajaran regression.', '`jalankan`: rangkai; hitung RMSE di uji dengan prediksi `a + b·x`.'),
    ],
    starter: R`#[derive(Debug)]
struct Laporan {
    n_latih: usize,
    n_uji: usize,
    a: f64,
    b: f64,
    rmse: f64,
}

fn muat(teks: &str) -> Result<Vec<(f64, f64)>, String> {
    todo!()
}

fn jalankan(teks: &str, rasio: f64) -> Result<Laporan, String> {
    todo!()
}
`,
    ref: R`#[derive(Debug)]
struct Laporan {
    n_latih: usize,
    n_uji: usize,
    a: f64,
    b: f64,
    rmse: f64,
}

fn sel(s: &str) -> Result<Option<f64>, ()> {
    let t = s.trim();
    if t.is_empty() || t == "NA" {
        return Ok(None);
    }
    t.parse().map(Some).map_err(|_| ())
}

fn muat(teks: &str) -> Result<Vec<(f64, f64)>, String> {
    let mut data = Vec::new();
    for (i, baris) in teks.lines().enumerate().skip(1) {
        if baris.trim().is_empty() {
            continue;
        }
        let rusak = || format!("baris {}: bukan angka", i + 1);
        let k: Vec<&str> = baris.split(',').collect();
        if k.len() != 3 {
            return Err(rusak());
        }
        let luas = sel(k[1]).map_err(|_| rusak())?;
        let produksi = sel(k[2]).map_err(|_| rusak())?;
        if let (Some(x), Some(y)) = (luas, produksi) {
            data.push((x, y));
        }
    }
    if data.is_empty() {
        return Err(String::from("tidak ada data lengkap"));
    }
    Ok(data)
}

type Titik = (f64, f64);

fn bagi(data: &[Titik], rasio: f64) -> (Vec<Titik>, Vec<Titik>) {
    let n = ((data.len() as f64 * rasio).round() as usize).min(data.len());
    let (a, b) = data.split_at(n);
    (a.to_vec(), b.to_vec())
}

fn latih(data: &[(f64, f64)]) -> Result<(f64, f64), String> {
    if data.len() < 2 {
        return Err(String::from("data terlalu sedikit"));
    }
    let n = data.len() as f64;
    let mx = data.iter().map(|p| p.0).sum::<f64>() / n;
    let my = data.iter().map(|p| p.1).sum::<f64>() / n;
    let sxy: f64 = data.iter().map(|p| (p.0 - mx) * (p.1 - my)).sum();
    let sxx: f64 = data.iter().map(|p| (p.0 - mx).powi(2)).sum();
    if sxx == 0.0 {
        return Err(String::from("x tidak bervariasi"));
    }
    let b = sxy / sxx;
    Ok((my - b * mx, b))
}

fn jalankan(teks: &str, rasio: f64) -> Result<Laporan, String> {
    let data = muat(teks)?;
    let (tr, te) = bagi(&data, rasio);
    if te.is_empty() {
        return Err(String::from("data uji kosong"));
    }
    let (a, b) = latih(&tr)?;
    let mse = te
        .iter()
        .map(|&(x, y)| (y - (a + b * x)).powi(2))
        .sum::<f64>()
        / te.len() as f64;
    Ok(Laporan {
        n_latih: tr.len(),
        n_uji: te.len(),
        a,
        b,
        rmse: mse.sqrt(),
    })
}
`,
    tests: R`const CSV: &str = "desa,luas,produksi\nA,1,3\nB,2,5\nC,NA,9\nD,3,7\nE,4,9\nF,5,12\n";

tes! {
    "Muat & bersihkan" => {
        assert_eq!(muat(CSV).unwrap().len(), 5);
        assert_eq!(muat("d,l,p\nA,1,x").err(), Some(String::from("baris 2: bukan angka")));
        assert_eq!(muat("d,l,p\nA,,3\nB,NA,").err(), Some(String::from("tidak ada data lengkap")));
    }
    "Bagi latih/uji" => { let d = muat(CSV).unwrap(); let (a, b) = bagi(&d, 0.8); assert_eq!((a.len(), b.len()), (4, 1)); assert_eq!(b[0], (5.0, 12.0)); }
    "Latih" => {
        let (a, b) = latih(&[(1.0, 3.0), (2.0, 5.0), (3.0, 7.0)]).unwrap();
        assert!(tempa::dekat(a, 1.0) && tempa::dekat(b, 2.0));
        assert_eq!(latih(&[(1.0, 1.0)]).err(), Some(String::from("data terlalu sedikit")));
        assert_eq!(latih(&[(2.0, 1.0), (2.0, 3.0)]).err(), Some(String::from("x tidak bervariasi")));
    }
    "Pipeline" => {
        let l = jalankan(CSV, 0.8).unwrap();
        assert_eq!((l.n_latih, l.n_uji), (4, 1));
        assert!(tempa::dekat(l.b, 2.0) && tempa::dekat(l.a, 1.0) && tempa::dekat(l.rmse, 1.0));
        assert_eq!(jalankan(CSV, 1.0).err(), Some(String::from("data uji kosong")));
    }
}`,
  },
]);
