/** Modul Belajar Rust — Level 1 (Pemula), modul 3: kondisi. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, gaya, h, kodeMentah, langkah, p, ringkasan, tabel, tujuan } from './penjelasan/bantu.ts';
import { ambil } from './rust-sumber.ts';
import { taskFn } from './rust-l1-fungsi.ts';
import { modulTask, type Task } from './tipe.ts';

/* Materi 1: bool & perbandingan */
const M1: BlokMateri[] = [
  ...tujuan('Membandingkan dua nilai dan mendapatkan `bool`.', 'Mengenal enam operator perbandingan.', 'Membuat function yang mengembalikan `bool`.'),
  h('Pertanyaan ya atau tidak'),
  p('Program sering harus menjawab pertanyaan ya/tidak: apakah nilai ini lulus? apakah stok habis? apakah umur sudah cukup? Jawabannya bertype **`bool`**: `true` atau `false`. Cara paling umum mendapatkan `bool` adalah **membandingkan** dua nilai.'),
  ...ambil('rs-108-operator', 'Operator perbandingan'),
  kodeMentah('Hasil perbandingan adalah bool', R`fn main() {
    let nilai = 78;
    let lulus = nilai >= 75;
    println!("Lulus: {lulus}");
    println!("Sama dengan 100? {}", nilai == 100);
    println!("Bukan 0? {}", nilai != 0);
}`),
  awas('`=` dan `==` berbeda. `=` adalah assignment (mengisi variable), `==` adalah perbandingan (bertanya "apakah sama?"). Menulis `if x = 5` adalah error yang sering terjadi.'),
  h('Function yang mengembalikan bool'),
  p('Function yang menjawab pertanyaan ya/tidak biasanya dinamai seperti pertanyaan: `sudah_dewasa`, `stok_habis`, `is_valid`. Body-nya cukup satu expression perbandingan, tanpa `if`.'),
  kodeMentah('Langsung kembalikan hasil perbandingan', R`fn stok_habis(stok: u32) -> bool {
    stok == 0
}

fn main() {
    println!("{}", stok_habis(0));
    println!("{}", stok_habis(12));
}`),
  p('Perbandingan teks juga bisa: `nama == "Ani"` bernilai `true` bila isinya persis sama, termasuk huruf besar-kecil. Untuk teks, `<` dan `>` membandingkan urutan kamus (huruf demi huruf).'),
  ...ambil('rs-108-operator', 'Pendalaman: membandingkan desimal dengan hati-hati'),
  ...ringkasan('Operator perbandingan: `==`, `!=`, `<`, `>`, `<=`, `>=`.', 'Hasilnya selalu `bool`.', 'Kedua sisi harus ber-type sama.', 'Function pertanyaan cukup mengembalikan expression perbandingan.'),
];

const T1: Task[] = [
  taskFn({
    id: 'rs-l1k-1-1', title: 'Sudah boleh punya KTP?', minutes: 6,
    brief: ['Lengkapi `boleh_ktp(umur: u32) -> bool`: `true` bila umur 17 tahun atau lebih.'],
    hints: ['`umur >= 17`'],
    starter: R`fn boleh_ktp(umur: u32) -> bool {
    false
}`,
    ref: R`fn boleh_ktp(umur: u32) -> bool {
    umur >= 17
}`,
    tests: R`tes! {
    "Umur 17" => { assert!(boleh_ktp(17)); }
    "Umur 30" => { assert!(boleh_ktp(30)); }
    "Umur 16" => { assert!(!boleh_ktp(16)); }
}`,
    panduan: ['Ganti `false` dengan perbandingan `>=`.'],
  }),
  taskFn({
    id: 'rs-l1k-1-2', title: 'Stok menipis',
    brief: ['Lengkapi `perlu_pesan(stok: u32, batas: u32) -> bool`: `true` bila stok **kurang dari** batas.'],
    hints: ['`stok < batas`'],
    starter: R`fn perlu_pesan(stok: u32, batas: u32) -> bool {
    false
}`,
    ref: R`fn perlu_pesan(stok: u32, batas: u32) -> bool {
    stok < batas
}`,
    tests: R`tes! {
    "Stok 3, batas 10" => { assert!(perlu_pesan(3, 10)); }
    "Stok sama dengan batas" => { assert!(!perlu_pesan(10, 10)); }
    "Stok banyak" => { assert!(!perlu_pesan(50, 10)); }
}`,
    panduan: ['Pakai operator `<`.', 'Perhatikan: stok sama dengan batas belum perlu pesan.'],
  }),
  taskFn({
    id: 'rs-l1k-1-3', title: 'Kode wilayah cocok',
    brief: ['Lengkapi `kode_sibolga(kode: &str) -> bool`: `true` bila kode persis `"1273"`.'],
    hints: ['Teks dibandingkan dengan `==`.'],
    starter: R`fn kode_sibolga(kode: &str) -> bool {
    false
}`,
    ref: R`fn kode_sibolga(kode: &str) -> bool {
    kode == "1273"
}`,
    tests: R`tes! {
    "Kode benar" => { assert!(kode_sibolga("1273")); }
    "Kode lain" => { assert!(!kode_sibolga("1220")); }
    "Ada spasi" => { assert!(!kode_sibolga(" 1273")); }
}`,
    panduan: ['Bandingkan parameter dengan literal `"1273"`.'],
  }),
  taskFn({
    id: 'rs-l1k-1-4', title: 'Bilangan genap',
    brief: ['Lengkapi `genap(n: i32) -> bool`.', 'Bilangan genap habis dibagi 2, artinya remainder-nya 0.'],
    hints: ['`n % 2 == 0`'],
    starter: R`fn genap(n: i32) -> bool {
    false
}`,
    ref: R`fn genap(n: i32) -> bool {
    n % 2 == 0
}`,
    tests: R`tes! {
    "4 genap" => { assert!(genap(4)); }
    "0 genap" => { assert!(genap(0)); }
    "7 ganjil" => { assert!(!genap(7)); }
    "-6 genap" => { assert!(genap(-6)); }
}`,
    panduan: ['Hitung remainder dengan `%`.', 'Bandingkan hasilnya dengan `0`.'],
  }),
  taskFn({
    id: 'rs-l1k-1-5', title: 'Target tercapai',
    brief: ['Lengkapi `tercapai(terisi: u32, target: u32, persen_minimal: f64) -> bool`: `true` bila persentase terisi **minimal** sama dengan `persen_minimal`.'],
    hints: ['Hitung persen dulu dengan `as f64`.', 'Lalu `persen >= persen_minimal`.'],
    starter: R`fn tercapai(terisi: u32, target: u32, persen_minimal: f64) -> bool {
    false
}`,
    ref: R`fn tercapai(terisi: u32, target: u32, persen_minimal: f64) -> bool {
    let persen = terisi as f64 / target as f64 * 100.0;
    persen >= persen_minimal
}`,
    tests: R`tes! {
    "80 dari 100, minimal 75" => { assert!(tercapai(80, 100, 75.0)); }
    "Tepat di batas" => { assert!(tercapai(3, 4, 75.0)); }
    "Belum" => { assert!(!tercapai(347, 500, 70.0)); }
}`,
    panduan: ['Buat variable bantu `persen`.', 'Kembalikan perbandingan `>=`.'],
  }),
];

/* Materi 2: logika */
const M2: BlokMateri[] = [
  ...tujuan('Menggabungkan beberapa kondisi dengan `&&` (dan) dan `||` (atau).', 'Membalik kondisi dengan `!` (bukan).', 'Memahami short-circuit.'),
  ...ambil('rs-108-operator', 'Operator logika'),
  tabel(['a', 'b', 'a && b', 'a || b', '!a'], ['true', 'true', 'true', 'true', 'false'], ['true', 'false', 'false', 'true', 'false'], ['false', 'true', 'false', 'true', 'true'], ['false', 'false', 'false', 'false', 'true']),
  kodeMentah('Menggabungkan kondisi', R`fn boleh_daftar(umur: u32, punya_ktp: bool) -> bool {
    umur >= 17 && punya_ktp
}

fn akhir_pekan(hari: &str) -> bool {
    hari == "Sabtu" || hari == "Minggu"
}

fn main() {
    println!("{}", boleh_daftar(20, true));
    println!("{}", boleh_daftar(20, false));
    println!("{}", akhir_pekan("Minggu"));
    println!("{}", !akhir_pekan("Senin"));
}`),
  p('Variable `bool` tidak perlu dibandingkan dengan `true`. Tulis `punya_ktp`, bukan `punya_ktp == true`; tulis `!punya_ktp`, bukan `punya_ktp == false`.'),
  gaya(['rs_bool_comparison'], 'Jangan membandingkan bool dengan `true`/`false`.', R`umur >= 17 && punya_ktp == true`, R`umur >= 17 && punya_ktp`),
  ...ambil('rs-108-operator', 'Urutan pengerjaan => Urutan pengerjaan operator'),
  ...ambil('rs-108-operator', 'Pendalaman: short-circuit dan efek samping'),
  ...ringkasan('`a && b`: benar bila keduanya benar.', '`a || b`: benar bila salah satu benar.', '`!a`: membalik.', 'Variable bool dipakai langsung, tanpa `== true`.'),
];

const T2: Task[] = [
  taskFn({
    id: 'rs-l1k-2-1', title: 'Syarat mendaftar', minutes: 6,
    brief: ['Lengkapi `boleh_daftar(umur: u32, punya_ktp: bool) -> bool`: umur minimal 17 **dan** punya KTP.'],
    hints: ['`umur >= 17 && punya_ktp`'],
    starter: R`fn boleh_daftar(umur: u32, punya_ktp: bool) -> bool {
    false
}`,
    ref: R`fn boleh_daftar(umur: u32, punya_ktp: bool) -> bool {
    umur >= 17 && punya_ktp
}`,
    tests: R`tes! {
    "Dewasa ber-KTP" => { assert!(boleh_daftar(25, true)); }
    "Dewasa tanpa KTP" => { assert!(!boleh_daftar(25, false)); }
    "Belum cukup umur" => { assert!(!boleh_daftar(15, true)); }
}`,
    panduan: ['Gabungkan dua kondisi dengan `&&`.'],
  }),
  taskFn({
    id: 'rs-l1k-2-2', title: 'Akhir pekan',
    brief: ['Lengkapi `libur(hari: &str) -> bool`: `true` bila hari `"Sabtu"` **atau** `"Minggu"`.'],
    hints: ['`hari == "Sabtu" || hari == "Minggu"`'],
    starter: R`fn libur(hari: &str) -> bool {
    false
}`,
    ref: R`fn libur(hari: &str) -> bool {
    hari == "Sabtu" || hari == "Minggu"
}`,
    tests: R`tes! {
    "Sabtu" => { assert!(libur("Sabtu")); }
    "Minggu" => { assert!(libur("Minggu")); }
    "Rabu" => { assert!(!libur("Rabu")); }
}`,
    panduan: ['Tulis dua perbandingan, gabungkan dengan `||`.'],
  }),
  taskFn({
    id: 'rs-l1k-2-3', title: 'Hari kerja',
    brief: ['Lengkapi `hari_kerja(hari: &str) -> bool` dengan **membalik** hasil function `libur` yang sudah tersedia.'],
    hints: ['`!libur(hari)`'],
    starter: R`fn libur(hari: &str) -> bool {
    hari == "Sabtu" || hari == "Minggu"
}

fn hari_kerja(hari: &str) -> bool {
    false
}`,
    ref: R`fn libur(hari: &str) -> bool {
    hari == "Sabtu" || hari == "Minggu"
}

fn hari_kerja(hari: &str) -> bool {
    !libur(hari)
}`,
    tests: R`tes! {
    "Senin" => { assert!(hari_kerja("Senin")); }
    "Minggu" => { assert!(!hari_kerja("Minggu")); }
}`,
    panduan: ['Panggil `libur(hari)` dan beri `!` di depannya.'],
  }),
  taskFn({
    id: 'rs-l1k-2-4', title: 'Diskon member',
    brief: ['Lengkapi `dapat_diskon(member: bool, belanja: u32) -> bool`: diskon diberikan bila pelanggan member, **atau** belanjanya minimal 500000.'],
    hints: ['`member || belanja >= 500_000`'],
    starter: R`fn dapat_diskon(member: bool, belanja: u32) -> bool {
    false
}`,
    ref: R`fn dapat_diskon(member: bool, belanja: u32) -> bool {
    member || belanja >= 500_000
}`,
    tests: R`tes! {
    "Member belanja kecil" => { assert!(dapat_diskon(true, 10_000)); }
    "Bukan member belanja besar" => { assert!(dapat_diskon(false, 500_000)); }
    "Bukan member belanja kecil" => { assert!(!dapat_diskon(false, 499_999)); }
}`,
    panduan: ['Variable bool dipakai langsung, tanpa `== true`.', 'Gabungkan dengan `||`.'],
  }),
  taskFn({
    id: 'rs-l1k-2-5', title: 'Tahun kabisat',
    brief: ['Lengkapi `kabisat(tahun: i32) -> bool`.', 'Aturannya: habis dibagi 4 **dan** tidak habis dibagi 100, **atau** habis dibagi 400.'],
    hints: ['`(tahun % 4 == 0 && tahun % 100 != 0) || tahun % 400 == 0`', 'Tanda kurung memperjelas urutan.'],
    starter: R`fn kabisat(tahun: i32) -> bool {
    false
}`,
    ref: R`fn kabisat(tahun: i32) -> bool {
    (tahun % 4 == 0 && tahun % 100 != 0) || tahun % 400 == 0
}`,
    tests: R`tes! {
    "2024" => { assert!(kabisat(2024)); }
    "2026" => { assert!(!kabisat(2026)); }
    "1900" => { assert!(!kabisat(1900)); }
    "2000" => { assert!(kabisat(2000)); }
}`,
    panduan: ['Tulis tiga perbandingan remainder.', 'Gabungkan dua yang pertama dengan `&&` di dalam kurung, lalu `||` dengan yang ketiga.'],
  }),
];

/* Materi 3: if, else, else if */
const M3: BlokMateri[] = [
  ...tujuan('Menjalankan kode hanya bila kondisi benar dengan `if`.', 'Memilih salah satu dari dua jalan dengan `else`.', 'Memeriksa banyak kemungkinan berurutan dengan `else if`.'),
  h('if: jalankan bila benar'),
  kodeMentah('if dan else', R`fn main() {
    let nilai = 68;
    if nilai >= 75 {
        println!("Lulus");
    } else {
        println!("Remedial");
    }
}`),
  langkah('Setelah `if` ditulis kondisi bertype `bool`, **tanpa tanda kurung** (berbeda dengan C atau Java).', 'Block `{ ... }` sesudahnya dijalankan bila kondisi `true`.', 'Block `else { ... }` dijalankan bila kondisi `false`. `else` boleh tidak ada.', 'Kurung kurawal **wajib** ada, walaupun isinya hanya satu baris.'),
  h('else if: banyak kemungkinan'),
  kodeMentah('Predikat nilai', R`fn predikat(nilai: u32) -> String {
    if nilai >= 85 {
        String::from("A")
    } else if nilai >= 70 {
        String::from("B")
    } else if nilai >= 55 {
        String::from("C")
    } else {
        String::from("D")
    }
}

fn main() {
    println!("{}", predikat(90));
    println!("{}", predikat(70));
    println!("{}", predikat(10));
}`),
  p('Kondisi diperiksa **dari atas ke bawah**, dan hanya block pertama yang kondisinya benar yang dijalankan. Karena itu urutan penting: untuk nilai 90, kondisi `nilai >= 85` sudah benar, jadi `nilai >= 70` tidak pernah diperiksa. Bila kamu membalik urutannya (memeriksa `>= 55` lebih dulu), nilai 90 akan mendapat C.'),
  p('Perhatikan juga bahwa function di atas tidak memakai `return`: seluruh `if ... else` adalah baris terakhir function, dan setiap cabangnya diakhiri expression tanpa titik koma. Inilah yang dibahas lebih dalam di materi berikutnya.'),
  awas('Kondisi `if` harus `bool`. Rust tidak menganggap angka 0 sebagai `false` seperti di C atau Python: `if jumlah { ... }` ditolak. Tulis `if jumlah > 0 { ... }`.'),
  ...ambil('rs-105-kontrol', 'Pendalaman: if hanya menerima bool, dan mengapa itu baik'),
  gaya(['rs_collapsible_else_if'], '`else { if ... }` bersarang sebaiknya ditulis `else if`.', R`} else {
    if nilai >= 70 {
        ...
    }
}`, R`} else if nilai >= 70 {
    ...
}`),
  ...ringkasan('`if kondisi { ... } else { ... }`; kondisi harus `bool`, tanpa tanda kurung.', '`else if` diperiksa berurutan; hanya cabang pertama yang benar yang jalan.', 'Urutan kondisi menentukan hasil.'),
];

const T3: Task[] = [
  taskFn({
    id: 'rs-l1k-3-1', title: 'Lulus atau remedial', minutes: 6,
    brief: ['Lengkapi `status(nilai: u32) -> String`: `"Lulus"` bila nilai minimal 75, selain itu `"Remedial"`.'],
    hints: ['`if nilai >= 75 { String::from("Lulus") } else { String::from("Remedial") }`'],
    starter: R`fn status(nilai: u32) -> String {
    String::new()
}`,
    ref: R`fn status(nilai: u32) -> String {
    if nilai >= 75 {
        String::from("Lulus")
    } else {
        String::from("Remedial")
    }
}`,
    tests: R`tes! {
    "Nilai 75" => { assert_eq!(status(75), "Lulus"); }
    "Nilai 74" => { assert_eq!(status(74), "Remedial"); }
    "Nilai 100" => { assert_eq!(status(100), "Lulus"); }
}`,
    panduan: ['Tulis `if` dengan kondisi `>=`.', 'Setiap cabang berisi `String::from(...)` tanpa titik koma.'],
  }),
  taskFn({
    id: 'rs-l1k-3-2', title: 'Predikat nilai',
    brief: ['Lengkapi `predikat(nilai: u32) -> String`: 85 ke atas `"A"`, 70–84 `"B"`, 55–69 `"C"`, di bawahnya `"D"`.'],
    hints: ['Periksa dari yang tertinggi: `>= 85`, lalu `>= 70`, lalu `>= 55`.'],
    starter: R`fn predikat(nilai: u32) -> String {
    String::new()
}`,
    ref: R`fn predikat(nilai: u32) -> String {
    if nilai >= 85 {
        String::from("A")
    } else if nilai >= 70 {
        String::from("B")
    } else if nilai >= 55 {
        String::from("C")
    } else {
        String::from("D")
    }
}`,
    tests: R`tes! {
    "Batas A" => { assert_eq!(predikat(85), "A"); }
    "Batas B" => { assert_eq!(predikat(70), "B"); assert_eq!(predikat(84), "B"); }
    "Batas C" => { assert_eq!(predikat(55), "C"); }
    "D" => { assert_eq!(predikat(54), "D"); assert_eq!(predikat(0), "D"); }
}`,
    panduan: ['Tulis rantai `if ... else if ... else`.', 'Uji nilai batas: 85, 84, 70, 69, 55, 54.'],
  }),
  taskFn({
    id: 'rs-l1k-3-3', title: 'Tarif parkir',
    brief: ['Lengkapi `tarif_parkir(jam: u32) -> u32`: jam pertama 3000, setiap jam berikutnya 2000. Parkir 0 jam gratis.'],
    hints: ['Bila `jam == 0` hasilnya 0.', 'Selain itu `3000 + (jam - 1) * 2000`.'],
    starter: R`fn tarif_parkir(jam: u32) -> u32 {
    0
}`,
    ref: R`fn tarif_parkir(jam: u32) -> u32 {
    if jam == 0 {
        0
    } else {
        3000 + (jam - 1) * 2000
    }
}`,
    tests: R`tes! {
    "0 jam" => { assert_eq!(tarif_parkir(0), 0); }
    "1 jam" => { assert_eq!(tarif_parkir(1), 3000); }
    "4 jam" => { assert_eq!(tarif_parkir(4), 9000); }
}`,
    panduan: ['Tangani kasus 0 jam di cabang pertama.', 'Di cabang `else`, hitung tarifnya.', 'Kenapa kasus 0 dipisah? `jam - 1` untuk `u32` bernilai 0 akan overflow.'],
  }),
  taskFn({
    id: 'rs-l1k-3-4', title: 'Kategori BMI',
    brief: ['Lengkapi `kategori_bmi(bmi: f64) -> String`: kurang dari 18.5 `"Kurus"`, kurang dari 25.0 `"Normal"`, kurang dari 30.0 `"Gemuk"`, selebihnya `"Obesitas"`.'],
    hints: ['Periksa dari yang terkecil dengan `<`.'],
    starter: R`fn kategori_bmi(bmi: f64) -> String {
    String::new()
}`,
    ref: R`fn kategori_bmi(bmi: f64) -> String {
    if bmi < 18.5 {
        String::from("Kurus")
    } else if bmi < 25.0 {
        String::from("Normal")
    } else if bmi < 30.0 {
        String::from("Gemuk")
    } else {
        String::from("Obesitas")
    }
}`,
    tests: R`tes! {
    "Kurus" => { assert_eq!(kategori_bmi(17.0), "Kurus"); }
    "Batas normal" => { assert_eq!(kategori_bmi(18.5), "Normal"); }
    "Gemuk" => { assert_eq!(kategori_bmi(27.3), "Gemuk"); }
    "Obesitas" => { assert_eq!(kategori_bmi(30.0), "Obesitas"); }
}`,
    panduan: ['Kali ini urutkan dari batas terkecil, karena memakai `<`.'],
  }),
  taskFn({
    id: 'rs-l1k-3-5', title: 'Tanda bilangan',
    brief: ['Lengkapi `tanda(n: i32) -> String`: `"positif"`, `"negatif"`, atau `"nol"`.'],
    hints: ['Tiga cabang: `n > 0`, `n < 0`, lainnya.'],
    starter: R`fn tanda(n: i32) -> String {
    String::new()
}`,
    ref: R`fn tanda(n: i32) -> String {
    if n > 0 {
        String::from("positif")
    } else if n < 0 {
        String::from("negatif")
    } else {
        String::from("nol")
    }
}`,
    tests: R`tes! {
    "Positif" => { assert_eq!(tanda(5), "positif"); }
    "Negatif" => { assert_eq!(tanda(-2), "negatif"); }
    "Nol" => { assert_eq!(tanda(0), "nol"); }
}`,
    panduan: ['Dua kondisi, satu `else`.'],
  }),
];

/* Materi 4: if sebagai expression */
const M4: BlokMateri[] = [
  ...tujuan('Memakai `if` sebagai expression yang menghasilkan nilai.', 'Mengisi variable dari `if`.', 'Memahami aturan: semua cabang harus menghasilkan type yang sama.', 'Memakai `return` untuk keluar lebih awal.'),
  ...ambil('rs-104-ekspresi', 'if adalah expression'),
  kodeMentah('Mengisi variable dari if', R`fn main() {
    let belanja = 120_000;
    let ongkir = if belanja >= 100_000 { 0 } else { 15_000 };
    println!("Ongkir: {ongkir}");
}`),
  p('Bentuk ini menggantikan "operator ternary" `kondisi ? a : b` di bahasa lain. Karena `if` adalah expression, kamu tidak perlu membuat variable `mut` lalu mengisinya di setiap cabang.'),
  kodeMentah('Ditolak: cabang ber-type berbeda', R`fn main() {
    let n = 3;
    let teks = if n > 0 { "positif" } else { 0 };
    println!("{teks}");
}`, 'Compiler menulis *if and else have incompatible types*. Variable hanya boleh punya satu type, jadi semua cabang harus menghasilkan type yang sama.'),
  h('Keluar lebih awal dengan return'),
  p('Kadang lebih jelas menangani kasus khusus di awal function lalu langsung keluar. Untuk itu dipakai `return`. Pola ini disebut *early return* atau *guard clause*.'),
  kodeMentah('Guard clause', R`fn rata_rata(total: f64, jumlah: u32) -> f64 {
    if jumlah == 0 {
        return 0.0;
    }
    total / jumlah as f64
}

fn main() {
    println!("{}", rata_rata(250.0, 4));
    println!("{}", rata_rata(250.0, 0));
}`),
  ...ringkasan('`let x = if kondisi { a } else { b };`', 'Semua cabang harus menghasilkan type yang sama; `else` wajib bila nilainya dipakai.', '`return nilai;` keluar lebih awal dari function.'),
];

const T4: Task[] = [
  taskFn({
    id: 'rs-l1k-4-1', title: 'Ongkos kirim', minutes: 6,
    brief: ['Lengkapi `ongkir(belanja: u32) -> u32`: gratis bila belanja minimal 100000, selain itu 15000.', 'Gunakan `if` sebagai expression di satu baris.'],
    hints: ['`if belanja >= 100_000 { 0 } else { 15_000 }`'],
    starter: R`fn ongkir(belanja: u32) -> u32 {
    0
}`,
    ref: R`fn ongkir(belanja: u32) -> u32 {
    if belanja >= 100_000 {
        0
    } else {
        15_000
    }
}`,
    tests: R`tes! {
    "Gratis" => { assert_eq!(ongkir(100_000), 0); }
    "Bayar" => { assert_eq!(ongkir(99_999), 15_000); }
}`,
    panduan: ['Tulis `if ... { 0 } else { 15_000 }` sebagai baris terakhir.'],
  }),
  taskFn({
    id: 'rs-l1k-4-2', title: 'Nilai mutlak',
    brief: ['Lengkapi `mutlak(n: i32) -> i32` tanpa memakai method bawaan: bila negatif, kembalikan `-n`.'],
    hints: ['`if n < 0 { -n } else { n }`'],
    starter: R`fn mutlak(n: i32) -> i32 {
    0
}`,
    ref: R`fn mutlak(n: i32) -> i32 {
    if n < 0 {
        -n
    } else {
        n
    }
}`,
    tests: R`tes! {
    "Negatif" => { assert_eq!(mutlak(-7), 7); }
    "Positif" => { assert_eq!(mutlak(4), 4); }
    "Nol" => { assert_eq!(mutlak(0), 0); }
}`,
    panduan: ['Satu `if` sebagai expression.'],
  }),
  taskFn({
    id: 'rs-l1k-4-3', title: 'Terbesar dari tiga',
    brief: ['Lengkapi `maks2(a: i32, b: i32) -> i32` lalu `maks3(a: i32, b: i32, c: i32) -> i32` yang **memanggil** `maks2`.'],
    hints: ['`maks2(maks2(a, b), c)`'],
    starter: R`fn maks2(a: i32, b: i32) -> i32 {
    0
}

fn maks3(a: i32, b: i32, c: i32) -> i32 {
    0
}`,
    ref: R`fn maks2(a: i32, b: i32) -> i32 {
    if a > b {
        a
    } else {
        b
    }
}

fn maks3(a: i32, b: i32, c: i32) -> i32 {
    maks2(maks2(a, b), c)
}`,
    tests: R`tes! {
    "maks2" => { assert_eq!(maks2(3, 9), 9); assert_eq!(maks2(-1, -5), -1); }
    "Terbesar di tengah" => { assert_eq!(maks3(1, 8, 3), 8); }
    "Terbesar di akhir" => { assert_eq!(maks3(1, 2, 3), 3); }
    "Semua sama" => { assert_eq!(maks3(4, 4, 4), 4); }
}`,
    panduan: ['Isi `maks2` dengan `if` expression.', 'Di `maks3`, panggil `maks2` dua kali bersarang.'],
  }),
  taskFn({
    id: 'rs-l1k-4-4', title: 'Rata-rata aman',
    brief: ['Lengkapi `rata(total: u32, jumlah: u32) -> f64`.', 'Bila `jumlah` 0, keluar lebih awal dengan `return 0.0;`. Selain itu kembalikan total dibagi jumlah sebagai `f64`.'],
    hints: ['Guard clause: `if jumlah == 0 { return 0.0; }`'],
    starter: R`fn rata(total: u32, jumlah: u32) -> f64 {
    0.5
}`,
    ref: R`fn rata(total: u32, jumlah: u32) -> f64 {
    if jumlah == 0 {
        return 0.0;
    }
    total as f64 / jumlah as f64
}`,
    tests: R`tes! {
    "Biasa" => { assert!(tempa::dekat(rata(250, 4), 62.5)); }
    "Pembagi nol" => { assert!(tempa::dekat(rata(10, 0), 0.0)); }
}`,
    panduan: ['Tulis guard clause di baris pertama body.', 'Baris terakhir: pembagian dengan `as f64`.'],
  }),
  taskFn({
    id: 'rs-l1k-4-5', title: 'Biaya admin bertingkat',
    brief: ['Lengkapi `total_bayar(nominal: u32) -> u32`: biaya admin 2500 untuk nominal di bawah 1000000, 5000 untuk nominal 1000000 ke atas.', 'Simpan biaya admin di variable dengan `let admin = if ...;`, lalu kembalikan nominal + admin.'],
    hints: ['`let admin = if nominal >= 1_000_000 { 5_000 } else { 2_500 };`'],
    starter: R`fn total_bayar(nominal: u32) -> u32 {
    0
}`,
    ref: R`fn total_bayar(nominal: u32) -> u32 {
    let admin = if nominal >= 1_000_000 { 5_000 } else { 2_500 };
    nominal + admin
}`,
    tests: R`tes! {
    "Kecil" => { assert_eq!(total_bayar(200_000), 202_500); }
    "Batas" => { assert_eq!(total_bayar(1_000_000), 1_005_000); }
}`,
    panduan: ['Isi variable `admin` dari `if`.', 'Kembalikan jumlahnya.'],
  }),
];

/* Materi 5: match dasar */
const M5: BlokMateri[] = [
  ...tujuan('Memilih berdasarkan nilai dengan `match`.', 'Memakai `_` untuk "selain itu".', 'Menggabungkan beberapa pola dengan `|` dan rentang dengan `..=`.'),
  h('match: satu nilai, banyak kemungkinan'),
  p('Bila kamu memeriksa **satu nilai** terhadap banyak kemungkinan yang pasti, `match` lebih rapi daripada rantai `else if`. Setiap baris disebut **arm**: sebuah *pattern*, tanda `=>`, lalu expression hasilnya.'),
  kodeMentah('Nama hari', R`fn nama_hari(n: u32) -> String {
    match n {
        1 => String::from("Senin"),
        2 => String::from("Selasa"),
        3 => String::from("Rabu"),
        _ => String::from("Tidak dikenal"),
    }
}

fn main() {
    println!("{}", nama_hari(2));
    println!("{}", nama_hari(9));
}`),
  langkah('`match n { ... }` memeriksa nilai `n`.', 'Arm diperiksa dari atas; arm pertama yang cocok dijalankan, sisanya dilewati.', '`_` adalah pattern "apa saja". Ditaruh paling akhir sebagai "selain itu".', 'Setiap arm diakhiri koma.'),
  h('match harus lengkap'),
  p('Compiler memeriksa bahwa **semua kemungkinan nilai tertangani**. Untuk angka `u32` yang mungkin bernilai 0 sampai 4 miliar lebih, kamu hampir selalu butuh `_`. Bila lupa, compiler menolak dengan error *non-exhaustive patterns*. Aturan ini mencegah bug "lupa menangani satu kasus".'),
  h('Beberapa pola sekaligus dan rentang'),
  kodeMentah('| dan ..=', R`fn jumlah_hari(bulan: u32) -> u32 {
    match bulan {
        2 => 28,
        4 | 6 | 9 | 11 => 30,
        _ => 31,
    }
}

fn golongan_umur(umur: u32) -> String {
    match umur {
        0..=12 => String::from("Anak"),
        13..=17 => String::from("Remaja"),
        _ => String::from("Dewasa"),
    }
}

fn main() {
    println!("{}", jumlah_hari(6));
    println!("{}", golongan_umur(15));
}`),
  p('`4 | 6 | 9 | 11` cocok bila nilainya salah satu dari angka itu. `0..=12` cocok untuk 0 sampai 12, **termasuk** 12. `match` juga bisa dipakai untuk `char` dan `&str`, misalnya `match hari { "Sabtu" | "Minggu" => ... }`.'),
  ...ambil('rs-105-kontrol', 'Pendalaman: match lebih kuat daripada switch'),
  ...ringkasan('`match nilai { pola => hasil, ... }`', '`_` menangkap sisanya; `match` harus menangani semua kemungkinan.', '`a | b` beberapa pola; `a..=b` rentang inklusif.', '`match` adalah expression: hasilnya bisa dikembalikan atau disimpan.'),
];

const T5: Task[] = [
  taskFn({
    id: 'rs-l1k-5-1', title: 'Nama bulan', minutes: 8,
    brief: ['Lengkapi `nama_bulan(n: u32) -> String` untuk 1 sampai 4 (`"Januari"`, `"Februari"`, `"Maret"`, `"April"`). Selain itu `"Lainnya"`.'],
    hints: ['Satu arm per bulan, `_` untuk sisanya.'],
    starter: R`fn nama_bulan(n: u32) -> String {
    String::new()
}`,
    ref: R`fn nama_bulan(n: u32) -> String {
    match n {
        1 => String::from("Januari"),
        2 => String::from("Februari"),
        3 => String::from("Maret"),
        4 => String::from("April"),
        _ => String::from("Lainnya"),
    }
}`,
    tests: R`tes! {
    "Januari" => { assert_eq!(nama_bulan(1), "Januari"); }
    "April" => { assert_eq!(nama_bulan(4), "April"); }
    "Lainnya" => { assert_eq!(nama_bulan(12), "Lainnya"); assert_eq!(nama_bulan(0), "Lainnya"); }
}`,
    panduan: ['Tulis `match n { ... }`.', 'Empat arm angka, lalu `_`.'],
  }),
  taskFn({
    id: 'rs-l1k-5-2', title: 'Jumlah hari dalam bulan',
    brief: ['Lengkapi `jumlah_hari(bulan: u32, kabisat: bool) -> u32`.', 'Februari 29 bila kabisat, 28 bila bukan. April, Juni, September, November 30. Lainnya 31.'],
    hints: ['Arm Februari: `2 => if kabisat { 29 } else { 28 },`', '`4 | 6 | 9 | 11 => 30,`'],
    starter: R`fn jumlah_hari(bulan: u32, kabisat: bool) -> u32 {
    0
}`,
    ref: R`fn jumlah_hari(bulan: u32, kabisat: bool) -> u32 {
    match bulan {
        2 => {
            if kabisat {
                29
            } else {
                28
            }
        }
        4 | 6 | 9 | 11 => 30,
        _ => 31,
    }
}`,
    tests: R`tes! {
    "Februari kabisat" => { assert_eq!(jumlah_hari(2, true), 29); }
    "Februari biasa" => { assert_eq!(jumlah_hari(2, false), 28); }
    "Juni" => { assert_eq!(jumlah_hari(6, false), 30); }
    "Desember" => { assert_eq!(jumlah_hari(12, true), 31); }
}`,
    panduan: ['Arm `2` berisi `if` expression.', 'Gabungkan bulan 30 hari dengan `|`.', '`_` untuk 31.'],
  }),
  taskFn({
    id: 'rs-l1k-5-3', title: 'Golongan umur',
    brief: ['Lengkapi `golongan(umur: u32) -> String`: 0–4 `"Balita"`, 5–14 `"Anak"`, 15–64 `"Produktif"`, selebihnya `"Lansia"`.'],
    hints: ['`0..=4 => ...`'],
    starter: R`fn golongan(umur: u32) -> String {
    String::new()
}`,
    ref: R`fn golongan(umur: u32) -> String {
    match umur {
        0..=4 => String::from("Balita"),
        5..=14 => String::from("Anak"),
        15..=64 => String::from("Produktif"),
        _ => String::from("Lansia"),
    }
}`,
    tests: R`tes! {
    "Balita" => { assert_eq!(golongan(0), "Balita"); assert_eq!(golongan(4), "Balita"); }
    "Anak" => { assert_eq!(golongan(5), "Anak"); }
    "Produktif" => { assert_eq!(golongan(15), "Produktif"); assert_eq!(golongan(64), "Produktif"); }
    "Lansia" => { assert_eq!(golongan(65), "Lansia"); }
}`,
    panduan: ['Tiga arm rentang `..=`, lalu `_`.'],
  }),
  taskFn({
    id: 'rs-l1k-5-4', title: 'Kode status survei',
    brief: ['Lengkapi `keterangan(kode: &str) -> String`: `"S"` → `"Selesai"`, `"P"` → `"Proses"`, `"T"` atau `"X"` → `"Ditolak"`, selain itu `"Kode salah"`.'],
    hints: ['`match` bisa dipakai untuk `&str`.', '`"T" | "X" => ...`'],
    starter: R`fn keterangan(kode: &str) -> String {
    String::new()
}`,
    ref: R`fn keterangan(kode: &str) -> String {
    match kode {
        "S" => String::from("Selesai"),
        "P" => String::from("Proses"),
        "T" | "X" => String::from("Ditolak"),
        _ => String::from("Kode salah"),
    }
}`,
    tests: R`tes! {
    "Selesai" => { assert_eq!(keterangan("S"), "Selesai"); }
    "Proses" => { assert_eq!(keterangan("P"), "Proses"); }
    "Ditolak" => { assert_eq!(keterangan("T"), "Ditolak"); assert_eq!(keterangan("X"), "Ditolak"); }
    "Lainnya" => { assert_eq!(keterangan("s"), "Kode salah"); }
}`,
    panduan: ['Pola teks ditulis dengan tanda kutip ganda.', 'Gabungkan `"T"` dan `"X"` dengan `|`.'],
  }),
  taskFn({
    id: 'rs-l1k-5-5', title: 'Tugas modul: kalkulator sederhana', minutes: 20, tugas: true,
    kasus: 'Buat kalkulator kecil yang menerima dua angka dan satu simbol operasi.',
    brief: [
      '`hitung(a: f64, operasi: char, b: f64) -> f64`: `\'+\'`, `\'-\'`, `\'*\'`, `\'/\'`. Untuk pembagian dengan `b` sama dengan `0.0`, kembalikan `0.0`. Simbol lain juga `0.0`.',
      '`laporan(a: f64, operasi: char, b: f64) -> String` mengembalikan misalnya `"7 * 6 = 42"`, atau `"Operasi tidak dikenal"` bila simbolnya bukan salah satu dari empat di atas.',
    ],
    hints: ['`match operasi { \'+\' => a + b, ... }`', 'Pembagian: `\'/\' => if b == 0.0 { 0.0 } else { a / b },`', 'Di `laporan`, cek dulu simbolnya dengan `match` yang menghasilkan `bool`, atau pakai `||`.'],
    starter: R`fn hitung(a: f64, operasi: char, b: f64) -> f64 {
    0.5
}

fn laporan(a: f64, operasi: char, b: f64) -> String {
    String::new()
}`,
    ref: R`fn hitung(a: f64, operasi: char, b: f64) -> f64 {
    match operasi {
        '+' => a + b,
        '-' => a - b,
        '*' => a * b,
        '/' => {
            if b == 0.0 {
                0.0
            } else {
                a / b
            }
        }
        _ => 0.0,
    }
}

fn laporan(a: f64, operasi: char, b: f64) -> String {
    let dikenal = operasi == '+' || operasi == '-' || operasi == '*' || operasi == '/';
    if !dikenal {
        return String::from("Operasi tidak dikenal");
    }
    let hasil = hitung(a, operasi, b);
    format!("{a} {operasi} {b} = {hasil}")
}`,
    tests: R`tes! {
    "Tambah" => { assert!(tempa::dekat(hitung(2.0, '+', 3.5), 5.5)); }
    "Kurang" => { assert!(tempa::dekat(hitung(2.0, '-', 3.0), -1.0)); }
    "Kali" => { assert!(tempa::dekat(hitung(7.0, '*', 6.0), 42.0)); }
    "Bagi" => { assert!(tempa::dekat(hitung(9.0, '/', 2.0), 4.5)); }
    "Bagi nol" => { assert!(tempa::dekat(hitung(9.0, '/', 0.0), 0.0)); }
    "Laporan" => { assert_eq!(laporan(7.0, '*', 6.0), "7 * 6 = 42"); }
    "Laporan desimal" => { assert_eq!(laporan(9.0, '/', 2.0), "9 / 2 = 4.5"); }
    "Laporan simbol salah" => { assert_eq!(laporan(1.0, '%', 2.0), "Operasi tidak dikenal"); }
}`,
    panduan: ['Isi `hitung` dengan `match` atas `char`.', 'Tangani pembagian nol di arm `/`.', 'Di `laporan`, tolak simbol yang tidak dikenal lebih dulu (guard clause), lalu susun teks dengan `format!`.'],
  }),
];

export const RS_L1_KONDISI = modulTask({
  id: 'rs-kondisi', bahasa: 'rust', level: 1, track: 'fondasi',
  judul: 'Kondisi: perbandingan, logika, if & match',
  ringkas: 'Program yang bisa memilih: perbandingan dan bool, operator logika, if/else if/else, if sebagai expression, dan match. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Apa hasil `5 >= 5`?', opsi: ['`false`', '`true`', '`5`', 'Error compile'], jawab: 1, alasan: '`>=` berarti lebih besar atau sama dengan.' },
    { tanya: 'Apa beda `=` dan `==`?', opsi: ['Tidak ada bedanya', '`=` mengisi variable, `==` membandingkan', '`==` hanya boleh dipakai untuk membandingkan teks', '`=` lebih cepat'], jawab: 1, alasan: '`=` adalah assignment, `==` perbandingan yang menghasilkan bool.' },
    { tanya: 'Apa hasil `true && false || true`?', opsi: ['`false`', '`true`', 'Error compile', 'Tergantung urutan baca'], jawab: 1, alasan: '`&&` dikerjakan dulu: `false || true` = `true`.' },
    { tanya: 'Bagaimana menulis "bukan aktif" untuk variable bool `aktif`?', opsi: ['`aktif == false`', '`!aktif`', '`not aktif`', '`aktif != 1`'], jawab: 1, alasan: '`!` membalik bool. Membandingkan dengan `false` memicu warning Clippy.' },
    { tanya: 'Mengapa `if jumlah { ... }` dengan `jumlah: u32` ditolak?', opsi: ['Kurung kurawal salah', 'Kondisi `if` harus `bool`', '`jumlah` harus `mut`', '`if` butuh `else`'], jawab: 1, alasan: 'Rust tidak mengubah angka menjadi bool secara otomatis.' },
    { tanya: 'Nilai 90 diperiksa dengan urutan `if n >= 55 {"C"} else if n >= 85 {"A"} ...`. Hasilnya?', opsi: ['A', 'C', 'Keduanya', 'Error'], jawab: 1, alasan: 'Cabang pertama yang benar yang dijalankan. Urutkan dari kondisi paling ketat.' },
    { tanya: 'Apa nilai `x`?', kode: 'let x = if 3 > 5 { 10 } else { 20 };', opsi: ['10', '20', '`()`', 'Error'], jawab: 1, alasan: '`if` adalah expression; kondisinya salah sehingga nilainya dari `else`.' },
    { tanya: 'Mengapa kode ini ditolak?', kode: 'let t = if ok { "ya" } else { 0 };', opsi: ['`ok` belum ada', 'Kedua cabang ber-type berbeda', 'Harus ada `return`', 'Teks tidak boleh di if'], jawab: 1, alasan: 'Semua cabang `if` expression harus ber-type sama.' },
    { tanya: 'Fungsi `_` di arm terakhir `match` adalah…', opsi: ['Mengabaikan seluruh isi match lalu melanjutkan program ke baris berikutnya', 'Menangkap semua nilai yang belum tertangani', 'Menandai error', 'Variable bernama underscore'], jawab: 1, alasan: '`_` cocok dengan apa saja; dipakai sebagai "selain itu".' },
    { tanya: 'Pattern `13..=17` cocok untuk…', opsi: ['13 sampai 16', '13 sampai 17', '14 sampai 17', 'Hanya 13 dan 17'], jawab: 1, alasan: '`..=` inklusif di kedua ujung.' },
    { tanya: 'Mengapa compiler menolak `match n { 1 => "a", 2 => "b" }` untuk `n: u32`?', opsi: ['Arm harus diakhiri titik koma', 'Tidak semua kemungkinan nilai tertangani', '`match` tidak boleh dipakai untuk nilai angka bertype u32', 'Teks harus `String`'], jawab: 1, alasan: '`match` harus exhaustive; tambahkan `_ => ...`.' },
  ],
}, [
  { id: 'rs-l1k-m1', judul: 'bool & operator perbandingan', ringkas: 'Membandingkan nilai dan mendapatkan jawaban ya/tidak.', ajarkan: ['==', '!=', '<=', '>='], materi: M1, task: T1 },
  { id: 'rs-l1k-m2', judul: 'Operator logika: &&, ||, !', ringkas: 'Menggabungkan dan membalik kondisi.', ajarkan: ['&&', '||', '!'], materi: M2, task: T2 },
  { id: 'rs-l1k-m3', judul: 'if, else if, else', ringkas: 'Menjalankan cabang kode sesuai kondisi.', ajarkan: ['if', 'else'], materi: M3, task: T3 },
  { id: 'rs-l1k-m4', judul: 'if sebagai expression & early return', ringkas: 'Mengisi variable dari if dan keluar lebih awal.', ajarkan: [], materi: M4, task: T4 },
  { id: 'rs-l1k-m5', judul: 'match dasar', ringkas: 'Memilih berdasarkan nilai dengan pattern.', ajarkan: ['match', '=>', '..='], materi: M5, task: T5 },
]);
