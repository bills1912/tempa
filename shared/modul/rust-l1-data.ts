/** Modul Belajar Rust — Level 1 (Pemula), modul 5: tuple, array & teks. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, h, kodeMentah, langkah, p, ringkasan, tabel, tujuan } from './penjelasan/bantu.ts';
import { ambil } from './rust-sumber.ts';
import { taskFn } from './rust-l1-fungsi.ts';
import { modulTask, type Task } from './tipe.ts';

/* Materi 1: tuple */
const M1: BlokMateri[] = [
  ...tujuan('Mengelompokkan beberapa nilai berbeda type dalam satu tuple.', 'Mengakses isi tuple dengan `.0`, `.1`, dan destructuring.', 'Mengembalikan lebih dari satu nilai dari function.'),
  ...ambil('rs-106-tuple-array', 'Tuple: paket beberapa nilai'),
  h('Function yang mengembalikan dua nilai'),
  p('Sejauh ini function hanya mengembalikan satu nilai. Dengan tuple, function bisa mengembalikan beberapa nilai sekaligus. Type return value ditulis sebagai tuple type, misalnya `-> (u32, u32)`.'),
  kodeMentah('Hasil bagi dan sisa', R`fn bagi_sisa(a: u32, b: u32) -> (u32, u32) {
    (a / b, a % b)
}

fn main() {
    let hasil = bagi_sisa(17, 5);
    println!("{} sisa {}", hasil.0, hasil.1);
    let (jam, menit) = bagi_sisa(135, 60);
    println!("{jam} jam {menit} menit");
}`),
  langkah('`(a / b, a % b)` membuat tuple berisi dua nilai.', '`hasil.0` mengambil element pertama, `hasil.1` element kedua. Index dimulai dari 0.', '`let (jam, menit) = ...;` adalah **destructuring**: tuple langsung dipecah ke dua variable. Cara ini biasanya lebih mudah dibaca daripada `.0` dan `.1`.'),
  p('Tuple bisa dicetak utuh dengan format Debug: `println!("{hasil:?}")` menampilkan `(3, 2)`. Untuk membandingkan di test, tuple bisa dibandingkan langsung dengan `==`.'),
  ...ambil('rs-106-tuple-array', 'Pendalaman: kapan tuple, kapan struct'),
  ...ringkasan('Tuple `(a, b, c)` mengelompokkan nilai berbeda type; panjangnya tetap.', 'Akses `t.0`, `t.1`, atau destructuring `let (x, y) = t;`.', 'Function bisa mengembalikan tuple: `-> (u32, u32)`.'),
];

const T1: Task[] = [
  taskFn({
    id: 'rs-l1d-1-1', title: 'Hasil bagi dan sisa', minutes: 6,
    brief: ['Lengkapi `bagi_sisa(a: u32, b: u32) -> (u32, u32)`.'],
    hints: ['`(a / b, a % b)`'],
    starter: R`fn bagi_sisa(a: u32, b: u32) -> (u32, u32) {
    (0, 0)
}`,
    ref: R`fn bagi_sisa(a: u32, b: u32) -> (u32, u32) {
    (a / b, a % b)
}`,
    tests: R`tes! {
    "17 dan 5" => { assert_eq!(bagi_sisa(17, 5), (3, 2)); }
    "Habis dibagi" => { assert_eq!(bagi_sisa(20, 4), (5, 0)); }
}`,
    panduan: ['Tulis tuple berisi dua expression.'],
  }),
  taskFn({
    id: 'rs-l1d-1-2', title: 'Tukar pasangan',
    brief: ['Lengkapi `tukar(pasangan: (i32, i32)) -> (i32, i32)` yang menukar urutan isinya.'],
    hints: ['Destructuring: `let (a, b) = pasangan;` lalu `(b, a)`.'],
    starter: R`fn tukar(pasangan: (i32, i32)) -> (i32, i32) {
    pasangan
}`,
    ref: R`fn tukar(pasangan: (i32, i32)) -> (i32, i32) {
    let (a, b) = pasangan;
    (b, a)
}`,
    tests: R`tes! {
    "Biasa" => { assert_eq!(tukar((1, 2)), (2, 1)); }
    "Negatif" => { assert_eq!(tukar((-5, 9)), (9, -5)); }
}`,
    panduan: ['Pecah tuple dengan destructuring.', 'Susun ulang dengan urutan terbalik.'],
  }),
  taskFn({
    id: 'rs-l1d-1-3', title: 'Terkecil dan terbesar',
    brief: ['Lengkapi `min_maks(a: i32, b: i32, c: i32) -> (i32, i32)` yang mengembalikan (terkecil, terbesar).'],
    hints: ['Pola terbesar dari modul perulangan, tanpa loop: mulai dari `a`, bandingkan dengan `b` lalu `c`.'],
    starter: R`fn min_maks(a: i32, b: i32, c: i32) -> (i32, i32) {
    (0, 0)
}`,
    ref: R`fn min_maks(a: i32, b: i32, c: i32) -> (i32, i32) {
    let mut kecil = a;
    let mut besar = a;
    if b < kecil {
        kecil = b;
    }
    if c < kecil {
        kecil = c;
    }
    if b > besar {
        besar = b;
    }
    if c > besar {
        besar = c;
    }
    (kecil, besar)
}`,
    tests: R`tes! {
    "Acak" => { assert_eq!(min_maks(4, -2, 9), (-2, 9)); }
    "Sama" => { assert_eq!(min_maks(3, 3, 3), (3, 3)); }
    "Urut" => { assert_eq!(min_maks(1, 2, 3), (1, 3)); }
}`,
    panduan: ['Dua penampung mut mulai dari `a`.', 'Perbarui dengan `if`.', 'Kembalikan tuple.'],
  }),
  taskFn({
    id: 'rs-l1d-1-4', title: 'Jam, menit, detik',
    brief: ['Lengkapi `pecah_detik(total: u32) -> (u32, u32, u32)` yang mengembalikan (jam, menit, detik).'],
    hints: ['Jam = total / 3600; menit = (total % 3600) / 60; detik = total % 60.'],
    starter: R`fn pecah_detik(total: u32) -> (u32, u32, u32) {
    (0, 0, 0)
}`,
    ref: R`fn pecah_detik(total: u32) -> (u32, u32, u32) {
    let jam = total / 3600;
    let menit = total % 3600 / 60;
    let detik = total % 60;
    (jam, menit, detik)
}`,
    tests: R`tes! {
    "3725" => { assert_eq!(pecah_detik(3725), (1, 2, 5)); }
    "59" => { assert_eq!(pecah_detik(59), (0, 0, 59)); }
    "Sehari" => { assert_eq!(pecah_detik(86_400), (24, 0, 0)); }
}`,
    panduan: ['Hitung tiga variable.', 'Kembalikan tuple tiga element.'],
  }),
  taskFn({
    id: 'rs-l1d-1-5', title: 'Ringkasan dua nilai',
    brief: ['Lengkapi `ringkas(a: f64, b: f64) -> (f64, f64, f64)`: (jumlah, rata-rata, selisih mutlak).', 'Lengkapi `teks_ringkas(a: f64, b: f64) -> String` yang memakai destructuring hasil `ringkas` dan mengembalikan misalnya `"jumlah 10.0, rata 5.0, selisih 2.0"` (satu desimal).'],
    hints: ['Selisih mutlak: `if a > b { a - b } else { b - a }`.', '`let (j, r, s) = ringkas(a, b);`'],
    starter: R`fn ringkas(a: f64, b: f64) -> (f64, f64, f64) {
    (0.0, 0.0, 0.0)
}

fn teks_ringkas(a: f64, b: f64) -> String {
    String::new()
}`,
    ref: R`fn ringkas(a: f64, b: f64) -> (f64, f64, f64) {
    let jumlah = a + b;
    let selisih = if a > b { a - b } else { b - a };
    (jumlah, jumlah / 2.0, selisih)
}

fn teks_ringkas(a: f64, b: f64) -> String {
    let (j, r, s) = ringkas(a, b);
    format!("jumlah {j:.1}, rata {r:.1}, selisih {s:.1}")
}`,
    tests: R`tes! {
    "Ringkas" => { let (j, r, s) = ringkas(4.0, 6.0); assert!(tempa::dekat(j, 10.0) && tempa::dekat(r, 5.0) && tempa::dekat(s, 2.0)); }
    "Selisih selalu positif" => { let (_, _, s) = ringkas(9.0, 1.5); assert!(tempa::dekat(s, 7.5)); }
    "Teks" => { assert_eq!(teks_ringkas(4.0, 6.0), "jumlah 10.0, rata 5.0, selisih 2.0"); }
}`,
    panduan: ['Hitung tiga nilai di `ringkas`.', 'Di `teks_ringkas`, destructuring lalu `format!` dengan `:.1`.'],
  }),
];

/* Materi 2: array */
const M2: BlokMateri[] = [
  ...tujuan('Menyimpan banyak nilai ber-type sama dalam array.', 'Mengakses element dengan index `[i]`.', 'Mengetahui panjang array dengan `.len()`.', 'Memahami panic karena index di luar batas.'),
  ...ambil('rs-106-tuple-array', 'Array: deretan ber-type sama, panjang tetap'),
  kodeMentah('Index dan len', R`fn main() {
    let nilai = [80, 92, 75, 68];
    println!("Pertama: {}", nilai[0]);
    println!("Terakhir: {}", nilai[nilai.len() - 1]);
    println!("Banyak: {}", nilai.len());
    println!("{nilai:?}");
}`),
  langkah('`[80, 92, 75, 68]` membuat array berisi 4 element. Type-nya ditulis `[i32; 4]`: type element, titik koma, panjang.', '`nilai[0]` mengambil element pertama. Index dimulai dari 0, jadi element terakhir ada di index `len() - 1`.', '`.len()` adalah **method** yang mengembalikan banyaknya element, ber-type `usize`.', 'Array dicetak utuh dengan format Debug `{:?}`.'),
  awas('Index di luar batas, misalnya `nilai[4]` untuk array 4 element, membuat program **panic** (berhenti dengan pesan *index out of bounds*). Rust selalu memeriksa batas index agar program tidak membaca memori sembarangan.'),
  h('Index bertype usize'),
  p('Index array harus ber-type `usize` (bilangan bulat tanpa tanda yang ukurannya mengikuti komputer). Bila nomor yang kamu punya ber-type lain, ubah dengan `as usize`.'),
  kodeMentah('Lookup tabel', R`fn nama_hari(n: u32) -> String {
    let hari = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
    if n == 0 || n > 7 {
        return String::from("?");
    }
    String::from(hari[(n - 1) as usize])
}

fn main() {
    println!("{}", nama_hari(3));
}`),
  ...ambil('rs-106-tuple-array', 'Pendalaman: bounds checking, harga kecil untuk keamanan besar', 'Pendalaman: type gabungan dan tata letak memori'),
  ...ringkasan('`[a, b, c]` array ber-type `[T; N]`; panjang tetap.', '`arr[i]` dengan `i: usize`; index mulai 0.', '`arr.len()` banyaknya element.', 'Index di luar batas membuat panic.'),
];

const T2: Task[] = [
  taskFn({
    id: 'rs-l1d-2-1', title: 'Pertama dan terakhir', minutes: 6,
    brief: ['Lengkapi `ujung(data: [i32; 5]) -> (i32, i32)` yang mengembalikan element pertama dan terakhir.'],
    hints: ['`data[0]` dan `data[4]` (atau `data[data.len() - 1]`).'],
    starter: R`fn ujung(data: [i32; 5]) -> (i32, i32) {
    (0, 0)
}`,
    ref: R`fn ujung(data: [i32; 5]) -> (i32, i32) {
    (data[0], data[data.len() - 1])
}`,
    tests: R`tes! {
    "Biasa" => { assert_eq!(ujung([3, 1, 4, 1, 5]), (3, 5)); }
    "Negatif" => { assert_eq!(ujung([-1, 0, 0, 0, -9]), (-1, -9)); }
}`,
    panduan: ['Akses index 0 dan index terakhir.'],
  }),
  taskFn({
    id: 'rs-l1d-2-2', title: 'Nama bulan dari array',
    brief: ['Lengkapi `nama_bulan(n: u32) -> String` memakai array 12 nama bulan (Januari sampai Desember). Bila `n` di luar 1–12, kembalikan `"?"`.'],
    hints: ['Guard clause dulu, lalu `String::from(bulan[(n - 1) as usize])`.'],
    starter: R`fn nama_bulan(n: u32) -> String {
    String::new()
}`,
    ref: R`fn nama_bulan(n: u32) -> String {
    let bulan = [
        "Januari",
        "Februari",
        "Maret",
        "April",
        "Mei",
        "Juni",
        "Juli",
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember",
    ];
    if n == 0 || n > 12 {
        return String::from("?");
    }
    String::from(bulan[(n - 1) as usize])
}`,
    tests: R`tes! {
    "Januari" => { assert_eq!(nama_bulan(1), "Januari"); }
    "Desember" => { assert_eq!(nama_bulan(12), "Desember"); }
    "Di luar batas" => { assert_eq!(nama_bulan(0), "?"); assert_eq!(nama_bulan(13), "?"); }
}`,
    panduan: ['Buat array nama bulan.', 'Tangani nomor tidak valid lebih dulu.', 'Ingat index = nomor bulan dikurangi 1.'],
  }),
  taskFn({
    id: 'rs-l1d-2-3', title: 'Banyak element',
    brief: ['Lengkapi `deskripsi(data: [f64; 3]) -> String` yang mengembalikan `"3 element, tengah 2.5"` (element tengah satu desimal, banyaknya dari `.len()`).'],
    hints: ['`data.len()` dan `data[1]`.'],
    starter: R`fn deskripsi(data: [f64; 3]) -> String {
    String::new()
}`,
    ref: R`fn deskripsi(data: [f64; 3]) -> String {
    let n = data.len();
    let tengah = data[1];
    format!("{n} element, tengah {tengah:.1}")
}`,
    tests: R`tes! {
    "Biasa" => { assert_eq!(deskripsi([1.0, 2.5, 9.0]), "3 element, tengah 2.5"); }
}`,
    panduan: ['Simpan panjang dan element tengah ke variable.', 'Susun dengan `format!`.'],
  }),
  taskFn({
    id: 'rs-l1d-2-4', title: 'Geser antrean',
    brief: ['Lengkapi `geser(data: [i32; 4]) -> [i32; 4]`: setiap element maju satu posisi, dan element pertama pindah ke paling belakang. `[1, 2, 3, 4]` menjadi `[2, 3, 4, 1]`.'],
    hints: ['Shadow menjadi mutable: `let mut data = data;`', 'Gunakan variable bantu, lalu kembalikan `data`.'],
    starter: R`fn geser(data: [i32; 4]) -> [i32; 4] {
    data
}`,
    ref: R`fn geser(data: [i32; 4]) -> [i32; 4] {
    let mut data = data;
    let awal = data[0];
    data[0] = data[1];
    data[1] = data[2];
    data[2] = data[3];
    data[3] = awal;
    data
}`,
    tests: R`tes! {
    "Biasa" => { assert_eq!(geser([1, 2, 3, 4]), [2, 3, 4, 1]); }
    "Dua kali" => { assert_eq!(geser(geser([1, 2, 3, 4])), [3, 4, 1, 2]); }
}`,
    panduan: ['Buat salinan mutable.', 'Simpan element pertama di variable bantu agar tidak tertimpa.', 'Isi `data[0]` sampai `data[3]` berurutan, lalu kembalikan array.'],
  }),
  taskFn({
    id: 'rs-l1d-2-5', title: 'Nilai di posisi aman',
    brief: ['Lengkapi `ambil_aman(data: [u32; 3], i: usize) -> u32`: kembalikan `data[i]`, atau `0` bila `i` di luar batas (tanpa panic).'],
    hints: ['Bandingkan `i` dengan `data.len()` lebih dulu.'],
    starter: R`fn ambil_aman(data: [u32; 3], i: usize) -> u32 {
    data[i]
}`,
    ref: R`fn ambil_aman(data: [u32; 3], i: usize) -> u32 {
    if i >= data.len() {
        return 0;
    }
    data[i]
}`,
    tests: R`tes! {
    "Index 1" => { assert_eq!(ambil_aman([10, 20, 30], 1), 20); }
    "Index terakhir" => { assert_eq!(ambil_aman([10, 20, 30], 2), 30); }
    "Di luar batas" => { assert_eq!(ambil_aman([10, 20, 30], 3), 0); assert_eq!(ambil_aman([10, 20, 30], 100), 0); }
}`,
    panduan: ['Starter panic untuk index 3; jalankan dan lihat pesannya.', 'Tambahkan guard clause.'],
  }),
];

/* Materi 3: menelusuri array */
const M3: BlokMateri[] = [
  ...tujuan('Menelusuri setiap element dengan `for x in data`.', 'Menerima "potongan" array lewat parameter slice `&[i32]`.', 'Menerapkan pola akumulasi, penghitung, dan terbesar pada array.'),
  ...ambil('rs-106-tuple-array', 'Menelusuri array'),
  h('Parameter slice: &[T]'),
  p('Parameter `[i32; 5]` hanya menerima array yang panjangnya tepat 5. Agar function bisa menerima array dengan panjang berapa pun, parameternya ditulis `&[i32]` dan disebut **slice**: pinjaman atas sederet element. Saat memanggil, tambahkan `&` di depan array: `jumlah(&[1, 2, 3])`. Cara menelusurinya sama: `for x in data`.'),
  kodeMentah('Jumlah dengan slice', R`fn jumlah(data: &[i32]) -> i32 {
    let mut total = 0;
    for x in data {
        total += x;
    }
    total
}

fn main() {
    let nilai = [4, 8, 15, 16, 23, 42];
    println!("{}", jumlah(&nilai));
    println!("{}", jumlah(&[1, 2]));
    println!("{}", jumlah(&[]));
}`),
  p('Di dalam `for x in data` dengan `data: &[i32]`, setiap `x` sebenarnya bertype `&i32` (pinjaman atas element). Untuk operasi hitung sederhana seperti `total += x` atau `x > batas`, Rust menanganinya otomatis. Bila kamu perlu menyimpan nilainya ke variable `i32`, tulis `*x` (artinya "ambil nilai yang dipinjam"); detailnya dibahas di Level 2.'),
  kodeMentah('Terbesar', R`fn terbesar(data: &[i32]) -> i32 {
    let mut maks = data[0];
    for x in data {
        if *x > maks {
            maks = *x;
        }
    }
    maks
}

fn main() {
    println!("{}", terbesar(&[3, 9, 2]));
}`),
  awas('`data[0]` membuat panic bila slice kosong. Di task, perhatikan apakah data dijamin tidak kosong; bila tidak, simpan `let n = data.len();` lalu tangani `n == 0` lebih dulu. (Cara yang lebih ringkas, `is_empty()`, dibahas di materi method teks.)'),
  ...ambil('rs-106-tuple-array', 'Pendalaman: array vs Vec vs slice'),
  ...ringkasan('`for x in data` menelusuri element satu per satu.', 'Parameter `&[T]` (slice) menerima array panjang berapa pun; panggil dengan `&arr`.', '`*x` mengambil nilai element yang dipinjam.'),
];

const T3: Task[] = [
  taskFn({
    id: 'rs-l1d-3-1', title: 'Total penjualan', minutes: 6,
    brief: ['Lengkapi `total(data: &[u32]) -> u32`.'],
    hints: ['Contoh "Jumlah dengan slice".'],
    starter: R`fn total(data: &[u32]) -> u32 {
    0
}`,
    ref: R`fn total(data: &[u32]) -> u32 {
    let mut jumlah = 0;
    for x in data {
        jumlah += x;
    }
    jumlah
}`,
    tests: R`tes! {
    "Lima hari" => { assert_eq!(total(&[120, 80, 95, 110, 60]), 465); }
    "Kosong" => { assert_eq!(total(&[]), 0); }
}`,
    panduan: ['Akumulasi dengan `for x in data`.'],
  }),
  taskFn({
    id: 'rs-l1d-3-2', title: 'Rata-rata nilai',
    brief: ['Lengkapi `rata(data: &[f64]) -> f64`. Slice kosong menghasilkan `0.0`.'],
    hints: ['Simpan panjangnya dulu: `let n = data.len();`, lalu guard clause `if n == 0 { return 0.0; }`.', 'Bagi dengan `n as f64`.'],
    starter: R`fn rata(data: &[f64]) -> f64 {
    0.5
}`,
    ref: R`fn rata(data: &[f64]) -> f64 {
    let n = data.len();
    if n == 0 {
        return 0.0;
    }
    let mut total = 0.0;
    for x in data {
        total += x;
    }
    total / n as f64
}`,
    tests: R`tes! {
    "Tiga nilai" => { assert!(tempa::dekat(rata(&[80.0, 92.5, 77.0]), 83.166666666666667)); }
    "Kosong" => { assert!(tempa::dekat(rata(&[]), 0.0)); }
}`,
    panduan: ['Tangani slice kosong.', 'Jumlahkan, lalu bagi dengan panjang sebagai `f64`.'],
  }),
  taskFn({
    id: 'rs-l1d-3-3', title: 'Suhu tertinggi',
    brief: ['Lengkapi `tertinggi(data: &[i32]) -> i32`. Data dijamin tidak kosong.'],
    hints: ['Contoh "Terbesar" di materi. Ingat `*x`.'],
    starter: R`fn tertinggi(data: &[i32]) -> i32 {
    0
}`,
    ref: R`fn tertinggi(data: &[i32]) -> i32 {
    let mut maks = data[0];
    for x in data {
        if *x > maks {
            maks = *x;
        }
    }
    maks
}`,
    tests: R`tes! {
    "Biasa" => { assert_eq!(tertinggi(&[28, 31, 30, 33, 29]), 33); }
    "Semua negatif" => { assert_eq!(tertinggi(&[-5, -2, -9]), -2); }
    "Satu data" => { assert_eq!(tertinggi(&[7]), 7); }
}`,
    panduan: ['Mulai dari element pertama, bukan 0 (kenapa? coba data negatif).'],
  }),
  taskFn({
    id: 'rs-l1d-3-4', title: 'Berapa yang lulus?',
    brief: ['Lengkapi `banyak_lulus(nilai: &[u32], batas: u32) -> u32`: banyaknya nilai yang **minimal** `batas`.'],
    hints: ['Pola penghitung: `if *x >= batas { hitung += 1; }`'],
    starter: R`fn banyak_lulus(nilai: &[u32], batas: u32) -> u32 {
    0
}`,
    ref: R`fn banyak_lulus(nilai: &[u32], batas: u32) -> u32 {
    let mut hitung = 0;
    for x in nilai {
        if *x >= batas {
            hitung += 1;
        }
    }
    hitung
}`,
    tests: R`tes! {
    "Batas 75" => { assert_eq!(banyak_lulus(&[80, 74, 75, 90, 60], 75), 3); }
    "Tidak ada" => { assert_eq!(banyak_lulus(&[10, 20], 75), 0); }
}`,
    panduan: ['Penghitung mulai 0.', 'Tambah bila memenuhi syarat.'],
  }),
  taskFn({
    id: 'rs-l1d-3-5', title: 'Ada di daftar?',
    brief: ['Lengkapi `ada(data: &[i32], dicari: i32) -> bool` tanpa method bawaan pencarian.'],
    hints: ['Begitu ketemu, `return true;`. Setelah loop selesai, `false`.'],
    starter: R`fn ada(data: &[i32], dicari: i32) -> bool {
    false
}`,
    ref: R`fn ada(data: &[i32], dicari: i32) -> bool {
    for x in data {
        if *x == dicari {
            return true;
        }
    }
    false
}`,
    tests: R`tes! {
    "Ada" => { assert!(ada(&[3, 8, 1], 8)); }
    "Tidak ada" => { assert!(!ada(&[3, 8, 1], 5)); }
    "Kosong" => { assert!(!ada(&[], 1)); }
}`,
    panduan: ['Early return di dalam loop.', 'Baris terakhir `false`.'],
  }),
];

/* Materi 4: char & menelusuri teks */
const M4: BlokMateri[] = [
  ...tujuan('Menelusuri huruf demi huruf sebuah teks dengan `.chars()`.', 'Memeriksa jenis karakter: huruf, digit, huruf besar.', 'Mengubah huruf besar-kecil pada `char`.'),
  h('Teks adalah deretan char'),
  p('Teks `&str` tersusun dari karakter. Method `.chars()` memberikan karakter-karakter itu satu per satu, sehingga bisa ditelusuri dengan `for`. Setiap `c` bertype `char`.'),
  kodeMentah('Menghitung huruf vokal', R`fn hitung_vokal(teks: &str) -> u32 {
    let mut hitung = 0;
    for c in teks.chars() {
        match c {
            'a' | 'i' | 'u' | 'e' | 'o' | 'A' | 'I' | 'U' | 'E' | 'O' => hitung += 1,
            _ => {}
        }
    }
    hitung
}

fn main() {
    println!("{}", hitung_vokal("Badan Pusat Statistik"));
}`),
  p('Arm `_ => {}` berarti "selain itu, tidak melakukan apa-apa". Block kosong `{}` bernilai `()`, sama seperti `hitung += 1`.'),
  h('Method pada char'),
  tabel(['Method', 'Arti', 'Contoh'], ['`c.is_ascii_digit()`', 'apakah digit 0–9', "`'7'` → true"], ['`c.is_alphabetic()`', 'apakah huruf (termasuk huruf non-Latin)', "`'é'` → true"], ['`c.is_uppercase()`', 'apakah huruf besar', "`'A'` → true"], ['`c.is_whitespace()`', 'apakah spasi, tab, atau baris baru', "`' '` → true"], ['`c.to_ascii_uppercase()`', 'huruf besar (huruf a–z saja)', "`'a'` → `'A'`"], ['`c.to_ascii_lowercase()`', 'huruf kecil (huruf A–Z saja)', "`'Q'` → `'q'`"]),
  kodeMentah('Membangun teks baru', R`fn main() {
    let asal = "sensus ekonomi";
    let mut hasil = String::new();
    for c in asal.chars() {
        if c.is_whitespace() {
            hasil.push('_');
        } else {
            hasil.push(c.to_ascii_uppercase());
        }
    }
    println!("{hasil}");
}`),
  ...ambil('rs-103-tipe', 'Pendalaman: char adalah Unicode, bukan byte'),
  ...ringkasan('`for c in teks.chars()` menelusuri karakter.', 'Method char: `is_ascii_digit`, `is_alphabetic`, `is_uppercase`, `is_whitespace`, `to_ascii_uppercase`, `to_ascii_lowercase`.', '`String::push(c)` menambahkan satu char.'),
];

const T4: Task[] = [
  taskFn({
    id: 'rs-l1d-4-1', title: 'Hitung vokal', minutes: 8,
    brief: ['Lengkapi `hitung_vokal(teks: &str) -> u32` (a, i, u, e, o; huruf besar maupun kecil).'],
    hints: ['Ubah dulu ke huruf kecil: `match c.to_ascii_lowercase() { ... }`'],
    starter: R`fn hitung_vokal(teks: &str) -> u32 {
    0
}`,
    ref: R`fn hitung_vokal(teks: &str) -> u32 {
    let mut hitung = 0;
    for c in teks.chars() {
        match c.to_ascii_lowercase() {
            'a' | 'i' | 'u' | 'e' | 'o' => hitung += 1,
            _ => {}
        }
    }
    hitung
}`,
    tests: R`tes! {
    "Kalimat" => { assert_eq!(hitung_vokal("Badan Pusat Statistik"), 7); }
    "Huruf besar" => { assert_eq!(hitung_vokal("AIUEO"), 5); }
    "Tanpa vokal" => { assert_eq!(hitung_vokal("xyz"), 0); }
}`,
    panduan: ['Telusuri dengan `.chars()`.', '`match` atas huruf kecilnya.'],
  }),
  taskFn({
    id: 'rs-l1d-4-2', title: 'Hitung digit di teks',
    brief: ['Lengkapi `banyak_digit(teks: &str) -> u32`: banyaknya karakter digit 0–9.'],
    hints: ['`if c.is_ascii_digit() { ... }`'],
    starter: R`fn banyak_digit(teks: &str) -> u32 {
    0
}`,
    ref: R`fn banyak_digit(teks: &str) -> u32 {
    let mut hitung = 0;
    for c in teks.chars() {
        if c.is_ascii_digit() {
            hitung += 1;
        }
    }
    hitung
}`,
    tests: R`tes! {
    "Alamat" => { assert_eq!(banyak_digit("Jl. Sudirman No. 12, 22513"), 7); }
    "Tanpa digit" => { assert_eq!(banyak_digit("Sibolga"), 0); }
}`,
    panduan: ['Pola penghitung dengan method char.'],
  }),
  taskFn({
    id: 'rs-l1d-4-3', title: 'Singkatan',
    brief: ['Lengkapi `singkatan(teks: &str) -> String`: ambil semua huruf besar. Contoh `"Badan Pusat Statistik"` → `"BPS"`.'],
    hints: ['`if c.is_uppercase() { hasil.push(c); }`'],
    starter: R`fn singkatan(teks: &str) -> String {
    String::new()
}`,
    ref: R`fn singkatan(teks: &str) -> String {
    let mut hasil = String::new();
    for c in teks.chars() {
        if c.is_uppercase() {
            hasil.push(c);
        }
    }
    hasil
}`,
    tests: R`tes! {
    "BPS" => { assert_eq!(singkatan("Badan Pusat Statistik"), "BPS"); }
    "Sensus Ekonomi" => { assert_eq!(singkatan("Sensus Ekonomi 2026"), "SE"); }
    "Kecil semua" => { assert_eq!(singkatan("halo"), ""); }
}`,
    panduan: ['String kosong yang mutable.', 'Tambahkan huruf besar dengan `push`.'],
  }),
  taskFn({
    id: 'rs-l1d-4-4', title: 'Slug judul',
    brief: ['Lengkapi `slug(teks: &str) -> String`: huruf menjadi kecil, spasi menjadi `-`, karakter lain (selain huruf dan digit) dibuang.', 'Contoh `"Rekap SE 2026!"` → `"rekap-se-2026"`.'],
    hints: ['Tiga cabang: whitespace → `\'-\'`; huruf atau digit → `to_ascii_lowercase`; selain itu lewati.'],
    starter: R`fn slug(teks: &str) -> String {
    String::new()
}`,
    ref: R`fn slug(teks: &str) -> String {
    let mut hasil = String::new();
    for c in teks.chars() {
        if c.is_whitespace() {
            hasil.push('-');
        } else if c.is_alphabetic() || c.is_ascii_digit() {
            hasil.push(c.to_ascii_lowercase());
        }
    }
    hasil
}`,
    tests: R`tes! {
    "Judul" => { assert_eq!(slug("Rekap SE 2026!"), "rekap-se-2026"); }
    "Tanda baca" => { assert_eq!(slug("Halo, Dunia."), "halo-dunia"); }
}`,
    panduan: ['Rantai `if ... else if` di dalam loop.', 'Karakter lain cukup tidak ditambahkan.'],
  }),
  taskFn({
    id: 'rs-l1d-4-5', title: 'Kode wilayah valid',
    brief: ['Lengkapi `kode_valid(kode: &str) -> bool`: tepat 4 karakter dan semuanya digit.'],
    hints: ['`kode.len()` memberi panjang dalam byte; untuk teks berisi digit ASCII sama dengan banyak karakter.', 'Begitu ada karakter bukan digit, `return false;`.'],
    starter: R`fn kode_valid(kode: &str) -> bool {
    true
}`,
    ref: R`fn kode_valid(kode: &str) -> bool {
    if kode.len() != 4 {
        return false;
    }
    for c in kode.chars() {
        if !c.is_ascii_digit() {
            return false;
        }
    }
    true
}`,
    tests: R`tes! {
    "Valid" => { assert!(kode_valid("1273")); }
    "Terlalu pendek" => { assert!(!kode_valid("127")); }
    "Ada huruf" => { assert!(!kode_valid("12A3")); }
    "Kosong" => { assert!(!kode_valid("")); }
}`,
    panduan: ['Periksa panjang dulu.', 'Telusuri karakter; keluar lebih awal bila ada yang bukan digit.'],
  }),
];

/* Materi 5: method &str */
const M5: BlokMateri[] = [
  ...tujuan('Memakai method teks yang paling sering: `len`, `is_empty`, `trim`, `to_uppercase`, `to_lowercase`, `contains`, `starts_with`, `ends_with`.', 'Memahami bahwa method yang mengubah teks menghasilkan `String` baru.'),
  h('Method teks yang paling sering dipakai'),
  tabel(['Method', 'Hasil', 'Contoh'], ['`t.len()`', '`usize`: panjang dalam byte', '`"abc".len()` → 3'], ['`t.is_empty()`', '`bool`', '`"".is_empty()` → true'], ['`t.trim()`', '`&str` tanpa spasi di awal/akhir', '`"  a "` → `"a"`'], ['`t.to_uppercase()`', '`String` huruf besar', '`"bps"` → `"BPS"`'], ['`t.to_lowercase()`', '`String` huruf kecil', '`"BPS"` → `"bps"`'], ['`t.contains("x")`', '`bool`', '`"sensus".contains("sus")` → true'], ['`t.starts_with("x")`', '`bool`', '`"1273".starts_with("12")` → true'], ['`t.ends_with("x")`', '`bool`', '`"data.csv".ends_with(".csv")` → true']),
  kodeMentah('Membersihkan input', R`fn main() {
    let masukan = "   sibolga utara  ";
    let rapi = masukan.trim();
    println!("[{rapi}]");
    println!("{}", rapi.to_uppercase());
    println!("{}", rapi.contains("utara"));
    println!("{}", rapi.len());
}`),
  p('Method bisa dirangkai: `masukan.trim().to_uppercase()` artinya "buang spasi, lalu jadikan huruf besar". Urutan dibaca dari kiri ke kanan.'),
  awas('`len()` menghitung **byte**, bukan karakter. Untuk huruf Latin biasa hasilnya sama, tetapi huruf seperti `é` atau emoji memakai lebih dari satu byte. Untuk menghitung karakter, telusuri `.chars()` dan hitung sendiri.'),
  p('Gunakan `is_empty()` untuk memeriksa teks kosong, bukan `len() == 0`; Clippy memberi warning untuk bentuk kedua.'),
  ...ringkasan('`trim` membuang spasi tepi; `to_uppercase`/`to_lowercase` menghasilkan String baru.', '`contains`, `starts_with`, `ends_with` menghasilkan bool.', '`len` dalam byte; `is_empty` untuk cek kosong.', 'Method bisa dirangkai dari kiri ke kanan.'),
];

const T5: Task[] = [
  taskFn({
    id: 'rs-l1d-5-1', title: 'Rapikan nama wilayah', minutes: 6,
    brief: ['Lengkapi `rapikan(nama: &str) -> String`: buang spasi tepi lalu jadikan huruf besar.'],
    hints: ['`nama.trim().to_uppercase()`'],
    starter: R`fn rapikan(nama: &str) -> String {
    String::new()
}`,
    ref: R`fn rapikan(nama: &str) -> String {
    nama.trim().to_uppercase()
}`,
    tests: R`tes! {
    "Berspasi" => { assert_eq!(rapikan("  sibolga utara "), "SIBOLGA UTARA"); }
    "Sudah rapi" => { assert_eq!(rapikan("TAPANULI"), "TAPANULI"); }
}`,
    panduan: ['Rangkai dua method.'],
  }),
  taskFn({
    id: 'rs-l1d-5-2', title: 'Isian kosong?',
    brief: ['Lengkapi `kosong(isian: &str) -> bool`: `true` bila isian kosong atau hanya berisi spasi.'],
    hints: ['`isian.trim().is_empty()`'],
    starter: R`fn kosong(isian: &str) -> bool {
    false
}`,
    ref: R`fn kosong(isian: &str) -> bool {
    isian.trim().is_empty()
}`,
    tests: R`tes! {
    "Kosong" => { assert!(kosong("")); }
    "Spasi saja" => { assert!(kosong("    ")); }
    "Berisi" => { assert!(!kosong(" a ")); }
}`,
    panduan: ['Buang spasi tepi, lalu periksa kosong.'],
  }),
  taskFn({
    id: 'rs-l1d-5-3', title: 'Jenis file',
    brief: ['Lengkapi `jenis_file(nama: &str) -> String`: `"CSV"` bila berakhir `.csv`, `"Excel"` bila `.xlsx`, selain itu `"Lainnya"`. Tidak peduli huruf besar-kecil.'],
    hints: ['Simpan dulu `let kecil = nama.to_lowercase();` lalu `kecil.ends_with(".csv")`.'],
    starter: R`fn jenis_file(nama: &str) -> String {
    String::new()
}`,
    ref: R`fn jenis_file(nama: &str) -> String {
    let kecil = nama.to_lowercase();
    if kecil.ends_with(".csv") {
        String::from("CSV")
    } else if kecil.ends_with(".xlsx") {
        String::from("Excel")
    } else {
        String::from("Lainnya")
    }
}`,
    tests: R`tes! {
    "CSV" => { assert_eq!(jenis_file("rekap.csv"), "CSV"); }
    "Huruf besar" => { assert_eq!(jenis_file("REKAP.XLSX"), "Excel"); }
    "Lain" => { assert_eq!(jenis_file("catatan.txt"), "Lainnya"); }
}`,
    panduan: ['Ubah ke huruf kecil sekali saja.', 'Rantai `if` dengan `ends_with`.'],
  }),
  taskFn({
    id: 'rs-l1d-5-4', title: 'Cari kata kunci',
    brief: ['Lengkapi `banyak_cocok(judul: &[&str], kata: &str) -> u32`: berapa judul yang mengandung `kata` (tidak peduli huruf besar-kecil).'],
    hints: ['Untuk setiap judul: `j.to_lowercase().contains(&kata.to_lowercase())`.', '`contains` menerima `&str`, jadi beri `&` di depan String.'],
    starter: R`fn banyak_cocok(judul: &[&str], kata: &str) -> u32 {
    0
}`,
    ref: R`fn banyak_cocok(judul: &[&str], kata: &str) -> u32 {
    let dicari = kata.to_lowercase();
    let mut hitung = 0;
    for j in judul {
        if j.to_lowercase().contains(&dicari) {
            hitung += 1;
        }
    }
    hitung
}`,
    tests: R`tes! {
    "Sensus" => { assert_eq!(banyak_cocok(&["Sensus Ekonomi", "Survei Harga", "Hasil SENSUS"], "sensus"), 2); }
    "Tidak ada" => { assert_eq!(banyak_cocok(&["A", "B"], "c"), 0); }
}`,
    panduan: ['Ubah kata kunci ke huruf kecil sekali di luar loop.', 'Pola penghitung di dalam loop.'],
  }),
  taskFn({
    id: 'rs-l1d-5-5', title: 'Tugas modul: rekap nilai kelas', minutes: 25, tugas: true,
    kasus: 'Kamu menyusun rekap nilai satu kelas: nama dan nilai disimpan di dua array sejajar.',
    brief: [
      '`statistik(nilai: &[u32]) -> (u32, u32, f64)`: (terendah, tertinggi, rata-rata). Data dijamin tidak kosong.',
      '`terbaik(nama: &[&str], nilai: &[u32]) -> String`: nama pemilik nilai tertinggi (yang pertama bila ada yang sama), dengan spasi tepi dibuang dan huruf besar.',
      '`rekap(nama: &[&str], nilai: &[u32]) -> String`: misalnya `"5 siswa, rata 79.6, terendah 60, tertinggi 95 (BUDI)"`.',
    ],
    hints: ['Di `terbaik`, telusuri index: `for i in 0..nilai.len()` lalu bandingkan `nilai[i]`; simpan index terbaik.', 'Pakai destructuring untuk hasil `statistik`.'],
    starter: R`fn statistik(nilai: &[u32]) -> (u32, u32, f64) {
    (0, 0, 0.0)
}

fn terbaik(nama: &[&str], nilai: &[u32]) -> String {
    String::new()
}

fn rekap(nama: &[&str], nilai: &[u32]) -> String {
    String::new()
}`,
    ref: R`fn statistik(nilai: &[u32]) -> (u32, u32, f64) {
    let mut rendah = nilai[0];
    let mut tinggi = nilai[0];
    let mut total = 0;
    for x in nilai {
        if *x < rendah {
            rendah = *x;
        }
        if *x > tinggi {
            tinggi = *x;
        }
        total += x;
    }
    (rendah, tinggi, total as f64 / nilai.len() as f64)
}

fn terbaik(nama: &[&str], nilai: &[u32]) -> String {
    let mut posisi = 0;
    let mut i = 1;
    while i < nilai.len() {
        if nilai[i] > nilai[posisi] {
            posisi = i;
        }
        i += 1;
    }
    nama[posisi].trim().to_uppercase()
}

fn rekap(nama: &[&str], nilai: &[u32]) -> String {
    let (rendah, tinggi, rata) = statistik(nilai);
    let siapa = terbaik(nama, nilai);
    let n = nilai.len();
    format!("{n} siswa, rata {rata:.1}, terendah {rendah}, tertinggi {tinggi} ({siapa})")
}`,
    tests: R`tes! {
    "Statistik" => { let (r, t, m) = statistik(&[80, 95, 60, 88, 75]); assert_eq!((r, t), (60, 95)); assert!(tempa::dekat(m, 79.6)); }
    "Terbaik" => { assert_eq!(terbaik(&["Ani", " budi ", "Cici", "Dodi", "Eka"], &[80, 95, 60, 88, 75]), "BUDI"); }
    "Terbaik seri" => { assert_eq!(terbaik(&["Ani", "Budi"], &[90, 90]), "ANI"); }
    "Rekap" => { assert_eq!(rekap(&["Ani", " budi ", "Cici", "Dodi", "Eka"], &[80, 95, 60, 88, 75]), "5 siswa, rata 79.6, terendah 60, tertinggi 95 (BUDI)"); }
}`,
    panduan: ['`statistik`: tiga penampung dalam satu loop.', '`terbaik`: cari index nilai tertinggi dengan `while` dan penghitung index, lalu rapikan namanya.', '`rekap`: gabungkan dengan destructuring dan `format!`.'],
  }),
];

export const RS_L1_DATA = modulTask({
  id: 'rs-data-dasar', bahasa: 'rust', level: 1, track: 'fondasi',
  judul: 'Tuple, array & teks',
  ringkas: 'Mengelompokkan data: tuple untuk beberapa nilai berbeda type, array dan slice untuk deretan, lalu menelusuri dan mengolah teks dengan char dan method &str. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Bagaimana mengakses element kedua tuple `t`?', opsi: ['`t[1]`', '`t.1`', '`t.get(2)`', '`t(1)`'], jawab: 1, alasan: 'Element tuple diakses dengan titik dan index mulai 0.' },
    { tanya: 'Apa isi `a` setelah `let (a, b) = (3, 7);`?', opsi: ['7', '3', '(3, 7)', 'Error'], jawab: 1, alasan: 'Destructuring memecah tuple berurutan.' },
    { tanya: 'Type array `[1.5, 2.0, 3.0]` adalah…', opsi: ['`[f64]`', '`[f64; 3]`', '`(f64, f64, f64)`', '`Vec<f64>`'], jawab: 1, alasan: 'Array ditulis `[type; panjang]`.' },
    { tanya: 'Apa yang terjadi pada `arr[5]` untuk array 5 element?', opsi: ['Mengembalikan 0', 'Program panic: index out of bounds', 'Mengembalikan element terakhir', 'Memory rusak diam-diam'], jawab: 1, alasan: 'Index terakhir 4; Rust memeriksa batas dan panic.' },
    { tanya: 'Mengapa parameter ditulis `&[i32]` alih-alih `[i32; 5]`?', opsi: ['Supaya lebih cepat ditulis', 'Supaya menerima array dengan panjang berapa pun', 'Supaya element bisa diubah', 'Karena array tidak boleh jadi parameter'], jawab: 1, alasan: 'Slice `&[T]` tidak terikat panjang tertentu.' },
    { tanya: 'Type index array adalah…', opsi: ['`i32`', '`usize`', '`u8`', 'Bebas'], jawab: 1, alasan: 'Index harus `usize`; ubah dengan `as usize` bila perlu.' },
    { tanya: 'Apa hasil `"  data ".trim()`?', opsi: ['`"data "`', '`"data"`', '`"  data"`', '`"DATA"`'], jawab: 1, alasan: '`trim` membuang spasi di awal dan akhir.' },
    { tanya: 'Method mana yang menghasilkan `String` baru?', opsi: ['`contains`', '`to_uppercase`', '`starts_with`', '`is_empty`'], jawab: 1, alasan: '`to_uppercase` membuat teks baru; yang lain menghasilkan bool.' },
    { tanya: 'Berapa `"é".len()`?', opsi: ['1', '2', '0', 'Error'], jawab: 1, alasan: '`len` menghitung byte; `é` memakai 2 byte di UTF-8.' },
    { tanya: 'Untuk menambah satu karakter ke String `s`, gunakan…', opsi: ['`s.push_str(\'x\')`', "`s.push('x')`", '`s + x`', '`s.add(x)`'], jawab: 1, alasan: '`push` menerima `char`; `push_str` menerima `&str`.' },
    { tanya: 'Cara yang dianjurkan untuk memeriksa teks kosong?', opsi: ['`t.len() == 0`', '`t.is_empty()`', '`t == 0`', '`t.trim() == false`'], jawab: 1, alasan: 'Clippy menganjurkan `is_empty()`.' },
  ],
}, [
  { id: 'rs-l1d-m1', judul: 'Tuple', ringkas: 'Beberapa nilai dalam satu paket, dan function yang mengembalikan beberapa nilai.', ajarkan: ['tuple.0'], materi: M1, task: T1 },
  { id: 'rs-l1d-m2', judul: 'Array & index', ringkas: 'Deretan nilai ber-type sama dengan panjang tetap.', ajarkan: ['[i]', '.len'], materi: M2, task: T2 },
  { id: 'rs-l1d-m3', judul: 'Menelusuri array & slice', ringkas: 'for atas element, parameter slice, dan pola pada array.', ajarkan: [], materi: M3, task: T3 },
  { id: 'rs-l1d-m4', judul: 'char & menelusuri teks', ringkas: 'Huruf demi huruf dengan chars() dan method char.', ajarkan: ['.chars', '.is_ascii_digit', '.is_alphabetic', '.is_uppercase', '.is_whitespace', '.to_ascii_uppercase', '.to_ascii_lowercase'], materi: M4, task: T4 },
  { id: 'rs-l1d-m5', judul: 'Method teks (&str)', ringkas: 'trim, huruf besar-kecil, contains, starts_with, ends_with.', ajarkan: ['.is_empty', '.trim', '.to_uppercase', '.to_lowercase', '.contains', '.starts_with', '.ends_with'], materi: M5, task: T5 },
]);
