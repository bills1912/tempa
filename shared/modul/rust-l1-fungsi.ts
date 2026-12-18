/** Modul Belajar Rust — Level 1 (Pemula), modul 2: function. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, gaya, h, info, kodeMentah, langkah, p, ringkasan, tabel, teks, tujuan } from './penjelasan/bantu.ts';
import { ambil } from './rust-sumber.ts';
import { task } from './rust-l1-langkah.ts';
import { modulTask, type Task } from './tipe.ts';

type IsianFn = { id: string; title: string; minutes?: number; kasus?: string; brief: string[]; hints: string[]; starter: string; ref: string; tests: string; panduan: string[]; tugas?: boolean };

const CARA_FN = 'Tempa memanggil function-mu lewat test. Boleh menambahkan `fn main() { ... }` untuk mencoba-coba: isinya dijalankan lebih dulu dan output-nya tampil di panel Output.';

export function taskFn(t: IsianFn): Task {
  return {
    id: t.id, title: t.title, minutes: t.minutes ?? 10, kasus: t.kasus, tugas: t.tugas,
    brief: [...t.brief, CARA_FN], hints: t.hints, starter: t.starter.trimEnd() + '\n', ref: t.ref.trimEnd() + '\n', tests: t.tests,
    panduan: [h('Langkah demi langkah'), langkah(...t.panduan)],
  };
}

/* Materi 1: membuat & memanggil function */
const M1: BlokMateri[] = [
  ...tujuan('Membuat function sendiri dengan `fn`.', 'Memanggil function dari `main` dan dari function lain.', 'Menamai function dengan snake_case.', 'Memahami alur eksekusi: masuk ke function, lalu kembali.'),
  h('Mengapa butuh function?'),
  p('Sejauh ini semua kode ditulis di dalam `main`. Untuk program kecil itu cukup, tetapi bayangkan kamu harus mencetak garis pemisah yang sama di sepuluh tempat. Kalau suatu hari bentuk garisnya diganti, kamu harus mengubah sepuluh baris. **Function** menyelesaikan masalah ini: sekumpulan perintah diberi nama, lalu cukup dipanggil dengan namanya. Ubah sekali di definisinya, semua tempat ikut berubah.'),
  p('Function juga membuat program lebih mudah dibaca. `cetak_kop_surat();` langsung menjelaskan maksudnya, sedangkan lima baris `println!` harus dibaca satu per satu untuk dipahami.'),
  h('Mendefinisikan dan memanggil function'),
  kodeMentah('Function pertama', R`fn garis() {
    println!("--------------------");
}

fn main() {
    garis();
    println!("LAPORAN BULANAN");
    garis();
}`),
  langkah(
    '`fn garis() { ... }` adalah **definisi** function: keyword `fn`, nama, tanda kurung untuk parameter (kosong), lalu body di dalam kurung kurawal.',
    'Definisi ditulis di **luar** `main`, sejajar dengannya. Function adalah item, jadi boleh berada di top level file.',
    '`garis();` di dalam `main` adalah **pemanggilan** (*function call*): nama function, tanda kurung, titik koma.',
    'Saat `garis();` dijalankan, program melompat ke body `garis`, menjalankan isinya, lalu **kembali** ke baris sesudah pemanggilan.',
  ),
  p('Urutan definisi di file tidak penting. `main` boleh ditulis di atas atau di bawah function yang dipanggilnya; compiler membaca seluruh file dulu. Yang menentukan urutan jalannya program adalah urutan **pemanggilan** di dalam `main`.'),
  h('Function memanggil function'),
  kodeMentah('Bertingkat', R`fn garis() {
    println!("====================");
}

fn kop() {
    garis();
    println!("BPS KOTA SIBOLGA");
    garis();
}

fn main() {
    kop();
    println!("Isi surat...");
}`),
  p('`main` memanggil `kop`, dan `kop` memanggil `garis` dua kali. Setiap kali sebuah function selesai, program kembali ke tempat ia dipanggil. Bayangkan tumpukan piring: function yang terakhir dipanggil selesai lebih dulu. Tumpukan ini disebut **call stack**.'),
  gaya(['rs_nama_fungsi'], 'Nama function memakai snake_case, sama seperti variable. Compiler memberi warning untuk nama seperti `cetakJudul`.', R`fn CetakJudul() {}`, R`fn cetak_judul() {}`),
  ...ambil('rs-104-ekspresi', 'Pendalaman: function kecil, nama yang jelas'),
  ...ringkasan('Definisi: `fn nama() { ... }` di luar `main`.', 'Pemanggilan: `nama();`.', 'Setelah function selesai, program kembali ke baris sesudah pemanggilan.', 'Nama function snake_case.'),
];

const T1: Task[] = [
  task({
    id: 'rs-l1f-1-1', title: 'Garis pemisah', minutes: 6,
    brief: ['Buat function `garis` yang mencetak 20 tanda `-`.', 'Di `main`: panggil `garis()`, cetak `RINGKASAN`, panggil `garis()` lagi.'],
    hints: ['Definisi `fn garis() { ... }` ditulis di luar `main`.', 'Pemanggilan: `garis();`'],
    ref: R`fn garis() {
    println!("--------------------");
}

fn main() {
    garis();
    println!("RINGKASAN");
    garis();
}`,
    keluaran: '--------------------\nRINGKASAN\n--------------------',
    wajib: [[R`fn\s+garis\s*\(\s*\)`, 'Ada function `garis`'], [R`garis\(\);[\s\S]*garis\(\);`, 'Function `garis` dipanggil dua kali']],
    panduan: ['Di atas `fn main`, tulis `fn garis() { }` berisi satu `println!`.', 'Di `main`, panggil `garis();`, lalu cetak judul, lalu panggil lagi.'],
  }),
  task({
    id: 'rs-l1f-1-2', title: 'Dua sapaan',
    brief: ['Buat function `salam_pagi` dan `salam_malam`, masing-masing mencetak satu baris.', 'Di `main`, panggil `salam_malam` dulu, lalu `salam_pagi`.'],
    hints: ['Urutan output mengikuti urutan pemanggilan, bukan urutan definisi.'],
    ref: R`fn salam_pagi() {
    println!("Selamat pagi, semangat bekerja!");
}

fn salam_malam() {
    println!("Selamat malam, waktunya istirahat.");
}

fn main() {
    salam_malam();
    salam_pagi();
}`,
    keluaran: 'Selamat malam, waktunya istirahat.\nSelamat pagi, semangat bekerja!',
    wajib: [[R`fn\s+salam_pagi`, 'Ada function `salam_pagi`'], [R`fn\s+salam_malam`, 'Ada function `salam_malam`']],
    panduan: ['Tulis dua definisi function.', 'Di `main`, panggil keduanya dengan urutan yang diminta.'],
  }),
  task({
    id: 'rs-l1f-1-3', title: 'Reff lagu',
    brief: ['Buat function `reff` yang mencetak dua baris reff.', 'Di `main`: cetak `Bait 1`, panggil `reff`, cetak `Bait 2`, panggil `reff`.'],
    hints: ['Satu function boleh berisi beberapa `println!`.'],
    ref: R`fn reff() {
    println!("Ayo belajar, jangan menyerah,");
    println!("sedikit demi sedikit pasti bisa!");
}

fn main() {
    println!("Bait 1");
    reff();
    println!("Bait 2");
    reff();
}`,
    keluaran: 'Bait 1\nAyo belajar, jangan menyerah,\nsedikit demi sedikit pasti bisa!\nBait 2\nAyo belajar, jangan menyerah,\nsedikit demi sedikit pasti bisa!',
    wajib: [[R`fn\s+reff`, 'Ada function `reff`']],
    panduan: ['Definisikan `reff` dengan dua `println!`.', 'Di `main`, selang-seling cetak bait dan panggil `reff`.'],
  }),
  task({
    id: 'rs-l1f-1-4', title: 'Kop surat bertingkat',
    brief: ['Buat function `garis` (20 tanda `=`) dan function `kop` yang memanggil `garis`, mencetak dua baris nama instansi, lalu memanggil `garis` lagi.', 'Di `main`, panggil `kop` lalu cetak `Nomor: 001/2026`.'],
    hints: ['`kop` memanggil `garis();` di dalam body-nya.'],
    ref: R`fn garis() {
    println!("====================");
}

fn kop() {
    garis();
    println!("BADAN PUSAT STATISTIK");
    println!("KOTA SIBOLGA");
    garis();
}

fn main() {
    kop();
    println!("Nomor: 001/2026");
}`,
    keluaran: '====================\nBADAN PUSAT STATISTIK\nKOTA SIBOLGA\n====================\nNomor: 001/2026',
    wajib: [[R`fn\s+kop\s*\(\s*\)\s*\{[^}]*garis\(\)`, 'Function `kop` memanggil `garis()`']],
    panduan: ['Tulis `garis`.', 'Tulis `kop` yang memanggil `garis` di awal dan akhir.', '`main` cukup memanggil `kop` lalu mencetak nomor.'],
  }),
  task({
    id: 'rs-l1f-1-5', title: 'Perbaiki nama function',
    brief: ['Program awal ditolak compiler: nama function yang dipanggil tidak sama dengan yang didefinisikan, dan nama itu juga tidak mengikuti snake_case.', 'Ganti nama definisinya menjadi `cetak_judul` agar sesuai pemanggilan.'],
    hints: ['Pesan error E0425: cannot find function.', 'Nama function memakai snake_case.'],
    starter: R`fn cetakJudul() {
    println!("DAFTAR HADIR");
}

fn main() {
    cetak_judul();
    println!("1. Ani");
    println!("2. Budi");
}
`,
    ref: R`fn cetak_judul() {
    println!("DAFTAR HADIR");
}

fn main() {
    cetak_judul();
    println!("1. Ani");
    println!("2. Budi");
}`,
    keluaran: 'DAFTAR HADIR\n1. Ani\n2. Budi',
    panduan: ['Jalankan dan baca pesan error.', 'Ubah nama di definisi function menjadi snake_case.'],
  }),
];

/* Materi 2: parameter */
const M2: BlokMateri[] = [
  ...tujuan('Mengirim nilai ke function lewat parameter.', 'Menulis type parameter: angka dan teks (`&str`).', 'Membedakan parameter dan argument.', 'Membaca error type mismatch saat memanggil function.'),
  h('Parameter: function yang menerima data'),
  p('Function `garis` selalu mencetak hal yang sama. Seringkali kita ingin function yang sama bekerja dengan data berbeda, misalnya menyapa nama yang berbeda-beda. Untuk itu function diberi **parameter**: variable khusus yang nilainya diisi oleh pemanggil.'),
  kodeMentah('Parameter teks', R`fn sapa(nama: &str) {
    println!("Halo, {nama}!");
}

fn main() {
    sapa("Ani");
    sapa("Budi");
}`),
  langkah(
    '`nama: &str` artinya parameter bernama `nama` dengan type `&str` (teks). Di definisi function, **type parameter wajib ditulis**. Rust tidak menebak type parameter, karena function adalah kontrak: siapa pun yang memanggil harus tahu data apa yang diminta.',
    'Saat `sapa("Ani")` dipanggil, parameter `nama` berisi `"Ani"` selama body function berjalan.',
    'Nilai yang dikirim saat pemanggilan (`"Ani"`) disebut **argument**. Yang menerima di definisi (`nama`) disebut **parameter**.',
  ),
  h('Lebih dari satu parameter'),
  kodeMentah('Beberapa parameter', R`fn cetak_luas(panjang: i32, lebar: i32) {
    let luas = panjang * lebar;
    println!("{panjang} x {lebar} = {luas}");
}

fn main() {
    cetak_luas(4, 5);
    cetak_luas(10, 3);
}`),
  p('Parameter dipisah koma, masing-masing dengan type-nya. Argument dicocokkan **berdasarkan urutan**: argument pertama masuk ke parameter pertama, dan seterusnya. Jumlah argument harus sama persis dengan jumlah parameter.'),
  h('Tentang &str'),
  p('Teks seperti `"Ani"` di kode punya type `&str`. Tanda `&` berarti "pinjaman" (*reference*): function hanya meminjam teks itu untuk dibaca, tidak memilikinya. Penjelasan lengkap tentang `&` ada di materi ownership dan borrowing di Level 2. Untuk sekarang, cukup ingat: **parameter teks ditulis `&str`**.'),
  tabel(['Data', 'Type parameter'], ['bilangan bulat', '`i32` (atau `u32`, `i64`, `u64`)'], ['bilangan desimal', '`f64`'], ['teks', '`&str`'], ['benar/salah', '`bool`'], ['satu karakter', '`char`']),
  h('Error yang sering muncul'),
  kodeMentah('Ditolak: type argument tidak cocok', R`fn cetak_umur(umur: u32) {
    println!("Umur: {umur}");
}

fn main() {
    cetak_umur("20");
}`, 'Compiler menulis *mismatched types: expected `u32`, found `&str`*. `"20"` dengan tanda kutip adalah teks, bukan angka. Hapus tanda kutipnya.'),
  kodeMentah('Ditolak: jumlah argument salah', R`fn cetak_luas(panjang: i32, lebar: i32) {
    println!("{}", panjang * lebar);
}

fn main() {
    cetak_luas(4);
}`, 'Error E0061: function ini butuh 2 argument, tetapi hanya diberi 1.'),
  ...ambil('rs-104-ekspresi', 'Pendalaman: parameter di-copy atau di-move, tidak pernah "dirujuk diam-diam"'),
  ...ringkasan('Parameter ditulis `nama: Type` dan type-nya wajib.', 'Argument dicocokkan berdasarkan urutan dan jumlahnya harus sama.', 'Parameter teks ditulis `&str`.'),
];

const T2: Task[] = [
  task({
    id: 'rs-l1f-2-1', title: 'Menyapa banyak orang',
    brief: ['Buat function `sapa(nama: &str)` yang mencetak `Selamat datang, <nama>!`.', 'Panggil untuk `Ani`, `Budi`, dan `Cici`.'],
    hints: ['`fn sapa(nama: &str) { println!("Selamat datang, {nama}!"); }`'],
    ref: R`fn sapa(nama: &str) {
    println!("Selamat datang, {nama}!");
}

fn main() {
    sapa("Ani");
    sapa("Budi");
    sapa("Cici");
}`,
    keluaran: 'Selamat datang, Ani!\nSelamat datang, Budi!\nSelamat datang, Cici!',
    wajib: [[R`fn\s+sapa\s*\(\s*nama\s*:\s*&str\s*\)`, 'Ada `fn sapa(nama: &str)`']],
    panduan: ['Tulis definisi dengan satu parameter `&str`.', 'Panggil tiga kali dari `main` dengan argument berbeda.'],
  }),
  task({
    id: 'rs-l1f-2-2', title: 'Luas beberapa ruangan',
    brief: ['Buat function `cetak_luas(nama: &str, panjang: u32, lebar: u32)` yang mencetak luas ruangan.', 'Panggil untuk tiga ruangan seperti output.'],
    hints: ['Hitung `let luas = panjang * lebar;` di dalam function.'],
    ref: R`fn cetak_luas(nama: &str, panjang: u32, lebar: u32) {
    let luas = panjang * lebar;
    println!("{nama}: {luas} m2");
}

fn main() {
    cetak_luas("Ruang rapat", 8, 6);
    cetak_luas("Ruang kerja", 12, 10);
    cetak_luas("Gudang", 5, 4);
}`,
    keluaran: 'Ruang rapat: 48 m2\nRuang kerja: 120 m2\nGudang: 20 m2',
    wajib: [[R`fn\s+cetak_luas\s*\(`, 'Ada function `cetak_luas`']],
    panduan: ['Tulis definisi dengan tiga parameter.', 'Hitung luas di dalam body, lalu cetak.', 'Panggil tiga kali.'],
  }),
  task({
    id: 'rs-l1f-2-3', title: 'Nilai dengan satu desimal',
    brief: ['Buat function `cetak_nilai(nama: &str, nilai: f64)` yang mencetak nama dan nilai dengan satu angka di belakang koma.'],
    hints: ['Format: `{nilai:.1}`'],
    ref: R`fn cetak_nilai(nama: &str, nilai: f64) {
    println!("{nama} mendapat {nilai:.1}");
}

fn main() {
    cetak_nilai("Ani", 88.25);
    cetak_nilai("Budi", 79.0);
}`,
    keluaran: 'Ani mendapat 88.2\nBudi mendapat 79.0',
    wajib: [[R`nilai\s*:\s*f64`, 'Parameter `nilai: f64`']],
    panduan: ['Tulis definisi dengan parameter `&str` dan `f64`.', 'Panggil dua kali.'],
  }),
  task({
    id: 'rs-l1f-2-4', title: 'Perbaiki argument',
    brief: ['Program awal ditolak compiler karena dua kesalahan pada argument. Perbaiki pemanggilannya saja, jangan mengubah definisi function.'],
    hints: ['Angka tidak memakai tanda kutip.', 'Jumlah argument harus sama dengan jumlah parameter.'],
    starter: R`fn cetak_stok(barang: &str, jumlah: u32) {
    println!("Stok {barang}: {jumlah}");
}

fn main() {
    cetak_stok("Kertas", "25");
    cetak_stok("Tinta");
}
`,
    ref: R`fn cetak_stok(barang: &str, jumlah: u32) {
    println!("Stok {barang}: {jumlah}");
}

fn main() {
    cetak_stok("Kertas", 25);
    cetak_stok("Tinta", 4);
}`,
    keluaran: 'Stok Kertas: 25\nStok Tinta: 4',
    panduan: ['Baca error pertama: mismatched types.', 'Baca error kedua: jumlah argument.', 'Perbaiki kedua pemanggilan.'],
  }),
  task({
    id: 'rs-l1f-2-5', title: 'Baris tabel',
    brief: ['Buat function `baris(no: u32, wilayah: &str, usaha: u32)` yang mencetak satu baris tabel seperti output.', 'Di `main`, cetak judul tabel lalu panggil `baris` tiga kali.'],
    hints: ['Format baris: `{no}. {wilayah} - {usaha} usaha`.'],
    ref: R`fn baris(no: u32, wilayah: &str, usaha: u32) {
    println!("{no}. {wilayah} - {usaha} usaha");
}

fn main() {
    println!("Rekap SE2026");
    baris(1, "Sibolga Utara", 1250);
    baris(2, "Sibolga Kota", 980);
    baris(3, "Sibolga Selatan", 1430);
}`,
    keluaran: 'Rekap SE2026\n1. Sibolga Utara - 1250 usaha\n2. Sibolga Kota - 980 usaha\n3. Sibolga Selatan - 1430 usaha',
    wajib: [[R`fn\s+baris\s*\(`, 'Ada function `baris`']],
    panduan: ['Tulis definisi dengan tiga parameter.', 'Cetak judul di `main`, lalu tiga pemanggilan.'],
  }),
];

/* Materi 3: return value */
const M3: BlokMateri[] = [
  ...tujuan('Membuat function yang mengembalikan nilai dengan `->`.', 'Memakai baris terakhir tanpa titik koma sebagai return value.', 'Menyimpan hasil function ke variable atau langsung memakainya.', 'Memahami cara Tempa menguji function lewat test.'),
  h('Function yang menghasilkan nilai'),
  p('Function di materi sebelumnya hanya mencetak. Function yang lebih berguna **menghasilkan nilai** yang bisa dipakai lagi: disimpan, dihitung lebih lanjut, atau dikirim ke function lain. Nilai ini disebut **return value**.'),
  kodeMentah('Return value', R`fn kuadrat(x: i32) -> i32 {
    x * x
}

fn main() {
    let a = kuadrat(4);
    let b = kuadrat(a);
    println!("{a} {b}");
    println!("{}", kuadrat(3) + kuadrat(4));
}`),
  langkah(
    '`-> i32` setelah daftar parameter menyatakan type return value. Panah ini dibaca "menghasilkan".',
    'Baris terakhir `x * x` **tanpa titik koma** adalah nilai yang dikembalikan. Inilah block expression yang kamu pelajari di modul sebelumnya: nilai sebuah block adalah baris terakhirnya tanpa titik koma, dan body function juga sebuah block.',
    'Pemanggilan `kuadrat(4)` sekarang adalah **expression** yang bernilai 16, sehingga bisa disimpan ke variable atau dipakai langsung dalam perhitungan.',
  ),
  awas('Jangan beri titik koma di baris terakhir. `x * x;` membuat body bernilai `()` (unit), dan compiler menolak dengan error *mismatched types: expected `i32`, found `()`* disertai saran `help: remove this semicolon`.'),
  h('Mencetak di dalam function vs mengembalikan nilai'),
  p('Pemula sering bingung antara function yang **mencetak** hasil dan function yang **mengembalikan** hasil. Function yang mencetak hanya bisa dilihat; nilainya hilang. Function yang mengembalikan nilai bisa diolah lebih lanjut. Kebanyakan function yang baik **mengembalikan** nilai, dan pencetakan dilakukan di satu tempat (biasanya `main`).'),
  h('Bagaimana Tempa menguji function-mu'),
  p('Mulai materi ini, task tidak lagi membandingkan output. Tempa memanggil function-mu dengan berbagai argument dan memeriksa return value-nya. Misalnya untuk `kuadrat`, test memeriksa bahwa `kuadrat(4)` menghasilkan `16` dan `kuadrat(-3)` menghasilkan `9`. Di panel hasil, setiap test punya nama yang menjelaskan apa yang diperiksa. Kalau sebuah test gagal, kamu akan melihat nilai yang diharapkan (*right*) dan nilai yang dihasilkan function-mu (*left*).'),
  teks('Contoh pesan test gagal', R`assertion left == right failed
  left: 15
 right: 16`),
  p('Kamu tetap boleh menulis `fn main` di editor untuk mencoba function-mu dengan `println!`. Tempa menjalankan `main` lebih dulu, lalu test.'),
  info('Starter task berisi function dengan return value sementara seperti `0` atau `0.0`, agar kode bisa di-compile. Ganti nilai sementara itu dengan perhitungan yang benar.'),
  ...ambil('rs-104-ekspresi', 'Pendalaman: unit () dan function yang tidak mengembalikan apa-apa'),
  ...ringkasan('`-> Type` menyatakan type return value.', 'Baris terakhir tanpa titik koma = return value.', 'Pemanggilan function adalah expression yang bisa disimpan atau dihitung.', 'Function yang mengembalikan nilai lebih berguna daripada yang hanya mencetak.'),
];

const T3: Task[] = [
  taskFn({
    id: 'rs-l1f-3-1', title: 'Kuadrat', minutes: 6,
    brief: ['Lengkapi `kuadrat(x: i32) -> i32` agar mengembalikan `x * x`.'],
    hints: ['Baris terakhir tanpa titik koma.'],
    starter: R`fn kuadrat(x: i32) -> i32 {
    0
}`,
    ref: R`fn kuadrat(x: i32) -> i32 {
    x * x
}`,
    tests: R`tes! {
    "kuadrat(4) = 16" => { assert_eq!(kuadrat(4), 16); }
    "kuadrat(-3) = 9" => { assert_eq!(kuadrat(-3), 9); }
    "kuadrat(0) = 0" => { assert_eq!(kuadrat(0), 0); }
}`,
    panduan: ['Ganti `0` dengan `x * x`.', 'Pastikan tidak ada titik koma di baris itu.'],
  }),
  taskFn({
    id: 'rs-l1f-3-2', title: 'Luas persegi panjang',
    brief: ['Lengkapi `luas(panjang: f64, lebar: f64) -> f64`.'],
    hints: ['`panjang * lebar`'],
    starter: R`fn luas(panjang: f64, lebar: f64) -> f64 {
    0.0
}`,
    ref: R`fn luas(panjang: f64, lebar: f64) -> f64 {
    panjang * lebar
}`,
    tests: R`tes! {
    "4 x 2.5 = 10" => { assert!(tempa::dekat(luas(4.0, 2.5), 10.0)); }
    "Lebar 0" => { assert!(tempa::dekat(luas(7.0, 0.0), 0.0)); }
    "Desimal" => { assert!(tempa::dekat(luas(1.5, 1.5), 2.25)); }
}`,
    panduan: ['Ganti `0.0` dengan perkalian kedua parameter.'],
  }),
  taskFn({
    id: 'rs-l1f-3-3', title: 'Total harga',
    brief: ['Lengkapi `total_harga(harga: u32, jumlah: u32, ongkir: u32) -> u32`: harga kali jumlah, ditambah ongkos kirim.'],
    hints: ['`harga * jumlah + ongkir`'],
    starter: R`fn total_harga(harga: u32, jumlah: u32, ongkir: u32) -> u32 {
    0
}`,
    ref: R`fn total_harga(harga: u32, jumlah: u32, ongkir: u32) -> u32 {
    harga * jumlah + ongkir
}`,
    tests: R`tes! {
    "3 buku + ongkir" => { assert_eq!(total_harga(45_000, 3, 10_000), 145_000); }
    "Tanpa ongkir" => { assert_eq!(total_harga(5_000, 4, 0), 20_000); }
    "Tidak membeli" => { assert_eq!(total_harga(5_000, 0, 9_000), 9_000); }
}`,
    panduan: ['Tulis rumus di baris terakhir tanpa titik koma.'],
  }),
  taskFn({
    id: 'rs-l1f-3-4', title: 'Rata-rata tiga nilai',
    brief: ['Lengkapi `rata_rata(a: f64, b: f64, c: f64) -> f64`.'],
    hints: ['Jangan lupa tanda kurung: `(a + b + c) / 3.0`.'],
    starter: R`fn rata_rata(a: f64, b: f64, c: f64) -> f64 {
    0.0
}`,
    ref: R`fn rata_rata(a: f64, b: f64, c: f64) -> f64 {
    (a + b + c) / 3.0
}`,
    tests: R`tes! {
    "80, 90, 100" => { assert!(tempa::dekat(rata_rata(80.0, 90.0, 100.0), 90.0)); }
    "Hasil desimal" => { assert!(tempa::dekat(rata_rata(1.0, 2.0, 2.0), 5.0 / 3.0)); }
    "Semua nol" => { assert!(tempa::dekat(rata_rata(0.0, 0.0, 0.0), 0.0)); }
}`,
    panduan: ['Jumlahkan dalam kurung, lalu bagi `3.0`.'],
  }),
  taskFn({
    id: 'rs-l1f-3-5', title: 'Durasi dalam detik',
    brief: ['Lengkapi `ke_detik(jam: u32, menit: u32, detik: u32) -> u32` yang mengubah durasi menjadi total detik.'],
    hints: ['1 jam = 3600 detik, 1 menit = 60 detik.'],
    starter: R`fn ke_detik(jam: u32, menit: u32, detik: u32) -> u32 {
    0
}`,
    ref: R`fn ke_detik(jam: u32, menit: u32, detik: u32) -> u32 {
    jam * 3600 + menit * 60 + detik
}`,
    tests: R`tes! {
    "1 jam 2 menit 5 detik" => { assert_eq!(ke_detik(1, 2, 5), 3725); }
    "Hanya detik" => { assert_eq!(ke_detik(0, 0, 59), 59); }
    "Satu hari" => { assert_eq!(ke_detik(24, 0, 0), 86_400); }
}`,
    panduan: ['Kalikan jam dan menit dengan faktornya, lalu jumlahkan semuanya.'],
  }),
];

/* Materi 4: statement, expression & return */
const M4: BlokMateri[] = [
  ...tujuan('Membedakan statement dan expression.', 'Menulis function dengan beberapa langkah perhitungan (`let` bantu) lalu return value di akhir.', 'Mengenal keyword `return` dan kapan memakainya.', 'Memanggil function dari function lain.'),
  ...ambil('rs-104-ekspresi', 'Statement vs expression'),
  h('Function dengan beberapa langkah'),
  p('Body function boleh berisi banyak statement. Gunakan variable bantu agar setiap langkah jelas, lalu tulis hasil akhirnya sebagai expression di baris terakhir.'),
  kodeMentah('Langkah demi langkah', R`fn harga_akhir(harga: f64, diskon_persen: f64) -> f64 {
    let potongan = harga * diskon_persen / 100.0;
    let setelah_diskon = harga - potongan;
    let pajak = setelah_diskon * 0.11;
    setelah_diskon + pajak
}

fn main() {
    println!("{:.0}", harga_akhir(100_000.0, 10.0));
}`),
  h('Function memanggil function'),
  kodeMentah('Menyusun function kecil', R`fn luas_persegi(sisi: f64) -> f64 {
    sisi * sisi
}

fn luas_dua_persegi(a: f64, b: f64) -> f64 {
    luas_persegi(a) + luas_persegi(b)
}

fn main() {
    println!("{}", luas_dua_persegi(3.0, 4.0));
}`),
  p('Memecah perhitungan menjadi function kecil membuat setiap bagian mudah diuji dan dipakai ulang.'),
  ...ambil('rs-104-ekspresi', 'Kapan memakai return?'),
  gaya(['rs_needless_return'], 'Di baris terakhir function, tulis expression-nya saja. `return x;` di akhir function memicu warning Clippy.', R`fn dua_kali(x: i32) -> i32 {
    return x * 2;
}`, R`fn dua_kali(x: i32) -> i32 {
    x * 2
}`),
  ...ambil('rs-104-ekspresi', 'Pendalaman: bahasa berorientasi expression'),
  ...ringkasan('Statement melakukan sesuatu dan diakhiri `;`; expression menghasilkan nilai.', 'Variable bantu membuat langkah perhitungan jelas.', '`return` dipakai untuk keluar lebih awal; di akhir function cukup expression.', 'Function boleh memanggil function lain.'),
];

const T4: Task[] = [
  taskFn({
    id: 'rs-l1f-4-1', title: 'Perbaiki titik koma',
    brief: ['Function `selisih` ditolak compiler. Perbaiki agar mengembalikan `a - b`.'],
    hints: ['Baca `help:` di pesan error.'],
    starter: R`fn selisih(a: i32, b: i32) -> i32 {
    a - b;
}`,
    ref: R`fn selisih(a: i32, b: i32) -> i32 {
    a - b
}`,
    tests: R`tes! {
    "10 - 4" => { assert_eq!(selisih(10, 4), 6); }
    "Hasil negatif" => { assert_eq!(selisih(3, 8), -5); }
}`,
    panduan: ['Jalankan, baca error mismatched types.', 'Hapus satu karakter.'],
  }),
  taskFn({
    id: 'rs-l1f-4-2', title: 'Harga setelah diskon',
    brief: ['Lengkapi `harga_diskon(harga: f64, persen: f64) -> f64`.', 'Hitung `potongan` dengan variable bantu, lalu kembalikan harga dikurangi potongan.'],
    hints: ['`let potongan = harga * persen / 100.0;`'],
    starter: R`fn harga_diskon(harga: f64, persen: f64) -> f64 {
    0.0
}`,
    ref: R`fn harga_diskon(harga: f64, persen: f64) -> f64 {
    let potongan = harga * persen / 100.0;
    harga - potongan
}`,
    tests: R`tes! {
    "Diskon 20%" => { assert!(tempa::dekat(harga_diskon(50_000.0, 20.0), 40_000.0)); }
    "Tanpa diskon" => { assert!(tempa::dekat(harga_diskon(12_500.0, 0.0), 12_500.0)); }
    "Gratis" => { assert!(tempa::dekat(harga_diskon(9_000.0, 100.0), 0.0)); }
}`,
    panduan: ['Tulis `let potongan = ...;`.', 'Baris terakhir: `harga - potongan` tanpa titik koma.'],
  }),
  taskFn({
    id: 'rs-l1f-4-3', title: 'Indeks massa tubuh',
    brief: ['Lengkapi `bmi(berat_kg: f64, tinggi_cm: f64) -> f64`.', 'Ubah tinggi ke meter dulu (bagi 100), lalu BMI = berat / (tinggi_m × tinggi_m).'],
    hints: ['`let tinggi_m = tinggi_cm / 100.0;`'],
    starter: R`fn bmi(berat_kg: f64, tinggi_cm: f64) -> f64 {
    0.0
}`,
    ref: R`fn bmi(berat_kg: f64, tinggi_cm: f64) -> f64 {
    let tinggi_m = tinggi_cm / 100.0;
    berat_kg / (tinggi_m * tinggi_m)
}`,
    tests: R`tes! {
    "70 kg, 175 cm" => { assert!(tempa::dekat(bmi(70.0, 175.0), 22.857142857142858)); }
    "50 kg, 160 cm" => { assert!(tempa::dekat(bmi(50.0, 160.0), 19.53125)); }
}`,
    panduan: ['Buat variable bantu `tinggi_m`.', 'Kembalikan berat dibagi kuadrat tinggi.'],
  }),
  taskFn({
    id: 'rs-l1f-4-4', title: 'Function memakai function',
    brief: ['Lengkapi `keliling_persegi(sisi: u32) -> u32` (4 × sisi).', 'Lengkapi `total_pagar(a: u32, b: u32) -> u32` yang mengembalikan jumlah keliling dua persegi dengan **memanggil** `keliling_persegi`.'],
    hints: ['`keliling_persegi(a) + keliling_persegi(b)`'],
    starter: R`fn keliling_persegi(sisi: u32) -> u32 {
    0
}

fn total_pagar(a: u32, b: u32) -> u32 {
    0
}`,
    ref: R`fn keliling_persegi(sisi: u32) -> u32 {
    4 * sisi
}

fn total_pagar(a: u32, b: u32) -> u32 {
    keliling_persegi(a) + keliling_persegi(b)
}`,
    tests: R`tes! {
    "Keliling sisi 5" => { assert_eq!(keliling_persegi(5), 20); }
    "Dua kebun" => { assert_eq!(total_pagar(5, 10), 60); }
    "Satu kebun kosong" => { assert_eq!(total_pagar(0, 3), 12); }
}`,
    panduan: ['Isi `keliling_persegi` dulu.', 'Di `total_pagar`, panggil `keliling_persegi` dua kali dan jumlahkan.'],
  }),
  taskFn({
    id: 'rs-l1f-4-5', title: 'Persentase capaian',
    brief: ['Lengkapi `persen(bagian: u32, total: u32) -> f64` yang mengembalikan bagian/total × 100.', 'Ubah keduanya ke `f64` dengan `as` (dipelajari di modul sebelumnya).'],
    hints: ['`bagian as f64 / total as f64 * 100.0`'],
    starter: R`fn persen(bagian: u32, total: u32) -> f64 {
    0.0
}`,
    ref: R`fn persen(bagian: u32, total: u32) -> f64 {
    bagian as f64 / total as f64 * 100.0
}`,
    tests: R`tes! {
    "347 dari 500" => { assert!(tempa::dekat(persen(347, 500), 69.4)); }
    "Penuh" => { assert!(tempa::dekat(persen(20, 20), 100.0)); }
    "Belum ada" => { assert!(tempa::dekat(persen(0, 80), 0.0)); }
}`,
    panduan: ['Ubah kedua parameter ke `f64`.', 'Bagi, lalu kali `100.0`.'],
  }),
];

/* Materi 5: String & format! */
const M5: BlokMateri[] = [
  ...tujuan('Membedakan `&str` (teks pinjaman) dan `String` (teks milik sendiri).', 'Membuat `String` dengan `format!` dan `String::from`.', 'Menambah teks ke `String` dengan `push_str`.', 'Membuat function yang mengembalikan teks.'),
  h('Mengapa function teks mengembalikan String'),
  p('Function yang menyusun teks baru, misalnya `"Halo, " + nama`, harus menyimpan teks hasilnya di suatu tempat dan menyerahkannya ke pemanggil. `&str` hanya **pinjaman** atas teks yang sudah ada, jadi tidak cocok untuk teks yang baru dibuat. Untuk itu ada type **`String`**: teks yang dimiliki sendiri, bisa bertambah panjang, dan bisa diserahkan sebagai return value.'),
  tabel(['', '`&str`', '`String`'], ['Arti', 'meminjam teks yang sudah ada', 'memiliki teks sendiri'], ['Contoh', '`"Ani"` (literal)', '`String::from("Ani")`, `format!(...)`'], ['Bisa ditambah?', 'tidak', 'ya, bila `mut`'], ['Dipakai untuk', 'parameter teks', 'return value teks, teks yang dibangun']),
  h('format!: seperti println!, tetapi hasilnya dikembalikan'),
  p('`format!` bekerja persis seperti `println!` (placeholder, `{:.2}`, `{:?}` semuanya sama), tetapi alih-alih mencetak, ia **menghasilkan `String`**.'),
  kodeMentah('format!', R`fn sapa(nama: &str) -> String {
    format!("Halo, {nama}!")
}

fn main() {
    let teks = sapa("Ani");
    println!("{teks}");
    let ringkas = format!("{:.1}%", 69.44);
    println!("{ringkas}");
}`),
  h('String::from dan push_str'),
  p('`String::from("teks")` mengubah teks literal menjadi `String`. String yang dibuat dengan `let mut` bisa ditambah di ujungnya dengan **method** `push_str`. Method adalah function yang dipanggil dengan titik setelah nilainya: `s.push_str("...")`.'),
  kodeMentah('Membangun String', R`fn main() {
    let mut s = String::from("Data");
    s.push_str(" sensus");
    s.push_str(" 2026");
    println!("{s}");
}`),
  awas('`push_str` mengubah isi String, jadi variable-nya harus `mut`. Tanpa `mut`, compiler menolak dengan error *cannot borrow as mutable*.'),
  ...ambil('rs-101-halo', '&str dan String (perkenalan singkat) => Pendalaman: &str dan String'),
  ...ringkasan('Parameter teks: `&str`. Return value teks: `String`.', '`format!` = `println!` yang mengembalikan `String`.', '`String::from("...")` membuat String dari literal.', '`s.push_str("...")` menambah teks; `s` harus `mut`.'),
];

const T5: Task[] = [
  taskFn({
    id: 'rs-l1f-5-1', title: 'Kalimat sapaan',
    brief: ['Lengkapi `sapa(nama: &str) -> String` yang mengembalikan `"Halo, <nama>! Selamat belajar."`.'],
    hints: ['`format!("Halo, {nama}! Selamat belajar.")`'],
    starter: R`fn sapa(nama: &str) -> String {
    String::new()
}`,
    ref: R`fn sapa(nama: &str) -> String {
    format!("Halo, {nama}! Selamat belajar.")
}`,
    tests: R`tes! {
    "Ani" => { assert_eq!(sapa("Ani"), "Halo, Ani! Selamat belajar."); }
    "Nama panjang" => { assert_eq!(sapa("Budi Santoso"), "Halo, Budi Santoso! Selamat belajar."); }
}`,
    panduan: ['Ganti isi body dengan `format!` berisi placeholder `{nama}`.'],
  }),
  taskFn({
    id: 'rs-l1f-5-2', title: 'Kartu identitas',
    brief: ['Lengkapi `kartu(nama: &str, umur: u32) -> String` yang mengembalikan `"Nama: <nama> | Umur: <umur> tahun"`.'],
    hints: ['Dua placeholder di satu `format!`.'],
    starter: R`fn kartu(nama: &str, umur: u32) -> String {
    String::new()
}`,
    ref: R`fn kartu(nama: &str, umur: u32) -> String {
    format!("Nama: {nama} | Umur: {umur} tahun")
}`,
    tests: R`tes! {
    "Ani 20" => { assert_eq!(kartu("Ani", 20), "Nama: Ani | Umur: 20 tahun"); }
    "Umur 0" => { assert_eq!(kartu("Bayi", 0), "Nama: Bayi | Umur: 0 tahun"); }
}`,
    panduan: ['Tulis `format!` dengan `{nama}` dan `{umur}`.'],
  }),
  taskFn({
    id: 'rs-l1f-5-3', title: 'Harga dalam rupiah',
    brief: ['Lengkapi `rupiah(nilai: f64) -> String` yang mengembalikan `"Rp <nilai tanpa desimal>"`, misalnya `"Rp 12500"`.', 'Lengkapi `label(barang: &str, harga: f64) -> String` yang mengembalikan `"<barang>: Rp ..."` dengan **memanggil** `rupiah`.'],
    hints: ['`format!("Rp {nilai:.0}")`', '`format!("{barang}: {}", rupiah(harga))`'],
    starter: R`fn rupiah(nilai: f64) -> String {
    String::new()
}

fn label(barang: &str, harga: f64) -> String {
    String::new()
}`,
    ref: R`fn rupiah(nilai: f64) -> String {
    format!("Rp {nilai:.0}")
}

fn label(barang: &str, harga: f64) -> String {
    format!("{barang}: {}", rupiah(harga))
}`,
    tests: R`tes! {
    "Rupiah bulat" => { assert_eq!(rupiah(12_500.0), "Rp 12500"); }
    "Rupiah dibulatkan" => { assert_eq!(rupiah(9_999.6), "Rp 10000"); }
    "Label barang" => { assert_eq!(label("Kopi", 18_000.0), "Kopi: Rp 18000"); }
}`,
    panduan: ['Isi `rupiah` dengan `format!` dan `:.0`.', 'Di `label`, pakai `{}` untuk hasil `rupiah(harga)`.'],
  }),
  taskFn({
    id: 'rs-l1f-5-4', title: 'Judul berbingkai',
    brief: ['Lengkapi `judul(teks: &str) -> String` yang mengembalikan `"== <teks> =="`.', 'Wajib memakai `String::from` dan `push_str` (bukan `format!`), untuk berlatih membangun String.'],
    hints: ['`let mut hasil = String::from("== ");`', '`hasil.push_str(teks);` lalu `hasil.push_str(" ==");`, lalu kembalikan `hasil`.'],
    starter: R`fn judul(teks: &str) -> String {
    String::new()
}`,
    ref: R`fn judul(teks: &str) -> String {
    let mut hasil = String::from("== ");
    hasil.push_str(teks);
    hasil.push_str(" ==");
    hasil
}`,
    tests: R`tes! {
    "Judul biasa" => { assert_eq!(judul("Laporan"), "== Laporan =="); }
    "Teks kosong" => { assert_eq!(judul(""), "==  =="); }
}`,
    panduan: ['Buat `String` mutable dari `"== "`.', 'Tambah `teks`, lalu tambah `" =="`.', 'Baris terakhir: `hasil` tanpa titik koma.'],
  }),
  taskFn({
    id: 'rs-l1f-5-5', title: 'Tugas modul: ringkasan progres survei', minutes: 20, tugas: true,
    kasus: 'Setiap sore kamu mengirim ringkasan progres pendataan per wilayah ke grup. Buat function yang menyusun kalimatnya otomatis.',
    brief: [
      '`persen(terisi: u32, target: u32) -> f64` mengembalikan persentase.',
      '`sisa(terisi: u32, target: u32) -> u32` mengembalikan target dikurangi terisi.',
      '`ringkasan(wilayah: &str, terisi: u32, target: u32) -> String` mengembalikan misalnya `"Sibolga Utara: 347/500 (69.4%), sisa 153"`, memanggil kedua function di atas. Persen ditampilkan satu desimal.',
    ],
    hints: ['`terisi as f64 / target as f64 * 100.0`', 'Di `ringkasan`, simpan hasil `persen(...)` dan `sisa(...)` ke variable bantu dulu, lalu `format!`.'],
    starter: R`fn persen(terisi: u32, target: u32) -> f64 {
    0.0
}

fn sisa(terisi: u32, target: u32) -> u32 {
    0
}

fn ringkasan(wilayah: &str, terisi: u32, target: u32) -> String {
    String::new()
}`,
    ref: R`fn persen(terisi: u32, target: u32) -> f64 {
    terisi as f64 / target as f64 * 100.0
}

fn sisa(terisi: u32, target: u32) -> u32 {
    target - terisi
}

fn ringkasan(wilayah: &str, terisi: u32, target: u32) -> String {
    let p = persen(terisi, target);
    let s = sisa(terisi, target);
    format!("{wilayah}: {terisi}/{target} ({p:.1}%), sisa {s}")
}`,
    tests: R`tes! {
    "Persen" => { assert!(tempa::dekat(persen(347, 500), 69.4)); }
    "Sisa" => { assert_eq!(sisa(347, 500), 153); assert_eq!(sisa(10, 10), 0); }
    "Ringkasan" => { assert_eq!(ringkasan("Sibolga Utara", 347, 500), "Sibolga Utara: 347/500 (69.4%), sisa 153"); }
    "Ringkasan selesai" => { assert_eq!(ringkasan("Sibolga Kota", 80, 80), "Sibolga Kota: 80/80 (100.0%), sisa 0"); }
}`,
    panduan: ['Isi `persen` dengan conversion `as f64`.', 'Isi `sisa` dengan pengurangan.', 'Di `ringkasan`, panggil keduanya dan susun teks dengan `format!`.'],
  }),
];

export const RS_L1_FUNGSI = modulTask({
  id: 'rs-fungsi', bahasa: 'rust', level: 1, track: 'fondasi',
  judul: 'Function: memecah program menjadi bagian kecil',
  ringkas: 'Membuat dan memanggil function, parameter, return value, statement dan expression, lalu function yang menghasilkan teks dengan String dan format!. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Di mana definisi function ditulis?', opsi: ['Di dalam `main`', 'Di luar `main`, di top level file', 'Hanya di file terpisah', 'Harus di atas `main`'], jawab: 1, alasan: 'Function adalah item, ditulis di top level. Urutannya terhadap `main` bebas.' },
    { tanya: 'Apa yang terjadi setelah function yang dipanggil selesai?', opsi: ['Program berhenti', 'Program kembali ke baris sesudah pemanggilan', 'Program mengulang `main` dari awal', 'Program lanjut ke function berikutnya yang ditulis di file'], jawab: 1, alasan: 'Setelah function selesai, eksekusi kembali ke tempat pemanggilannya.' },
    { tanya: 'Mana definisi parameter yang benar?', opsi: ['`fn sapa(nama) {}`', '`fn sapa(nama: &str) {}`', '`fn sapa(&str nama) {}`', '`fn sapa(let nama: &str) {}`'], jawab: 1, alasan: 'Parameter ditulis `nama: Type`; type wajib.' },
    { tanya: 'Pada `sapa("Ani")`, `"Ani"` disebut…', opsi: ['parameter', 'argument', 'return value', 'macro'], jawab: 1, alasan: 'Nilai yang dikirim saat memanggil adalah argument; yang menerima di definisi adalah parameter.' },
    { tanya: 'Apa arti `-> f64` pada definisi function?', opsi: ['Parameter pertama ber-type f64', 'Function mengembalikan nilai ber-type f64', 'Function hanya boleh dipanggil dengan f64', 'Function mencetak f64'], jawab: 1, alasan: 'Panah menyatakan type return value.' },
    { tanya: 'Mengapa function ini ditolak?', kode: 'fn tiga() -> i32 {\n    3;\n}', opsi: ['Angka 3 terlalu kecil', 'Titik koma membuat body bernilai `()`', 'Function harus punya parameter', 'Harus memakai `return`'], jawab: 1, alasan: 'Baris terakhir dengan titik koma menjadi statement, sehingga nilainya `()`.' },
    { tanya: 'Mana yang merupakan expression?', opsi: ['`let x = 5;`', '`x + 1`', '`fn f() {}`', '`use std::fmt;`'], jawab: 1, alasan: '`x + 1` menghasilkan nilai. `let` adalah statement; `fn` dan `use` adalah item.' },
    { tanya: 'Apa bedanya `format!` dengan `println!`?', opsi: ['`format!` lebih cepat mencetak', '`format!` mengembalikan String, tidak mencetak', '`format!` tidak mendukung placeholder', '`format!` hanya bisa dipakai untuk angka desimal'], jawab: 1, alasan: '`format!` menghasilkan String dengan aturan format yang sama.' },
    { tanya: 'Type apa yang tepat untuk return value function yang menyusun teks baru?', opsi: ['`&str`', '`String`', '`char`', '`str`'], jawab: 1, alasan: 'Teks baru harus dimiliki dan diserahkan ke pemanggil, jadi `String`.' },
    { tanya: 'Mengapa kode ini ditolak?', kode: 'let s = String::from("A");\ns.push_str("B");', opsi: ['`push_str` tidak ada', '`s` tidak `mut`', 'String tidak bisa ditambah', 'Harus memakai format!'], jawab: 1, alasan: '`push_str` mengubah String, jadi variable-nya harus `let mut`.' },
    { tanya: 'Kapan `return` sebaiknya ditulis?', opsi: ['Di setiap function', 'Untuk keluar lebih awal dari function', 'Hanya di dalam function `main` saja', 'Sebelum setiap `let`'], jawab: 1, alasan: 'Di akhir function cukup expression; `return` untuk keluar lebih awal.' },
  ],
}, [
  { id: 'rs-l1f-m1', judul: 'Membuat & memanggil function', ringkas: 'Memberi nama pada sekumpulan perintah dan memanggilnya.', ajarkan: [], materi: M1, task: T1 },
  { id: 'rs-l1f-m2', judul: 'Parameter', ringkas: 'Mengirim data ke function.', ajarkan: ['&', 'str'], materi: M2, task: T2 },
  { id: 'rs-l1f-m3', judul: 'Return value', ringkas: 'Function yang menghasilkan nilai.', ajarkan: ['->'], materi: M3, task: T3 },
  { id: 'rs-l1f-m4', judul: 'Statement, expression & return', ringkas: 'Beberapa langkah perhitungan, function memanggil function.', ajarkan: ['return'], materi: M4, task: T4 },
  { id: 'rs-l1f-m5', judul: 'String & format!', ringkas: 'Function yang menghasilkan teks.', ajarkan: ['String', 'format!', 'String::from', 'String::new', '.push_str'], materi: M5, task: T5 },
]);
