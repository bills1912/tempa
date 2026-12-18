/** Modul Belajar Rust — Level 2 (Dasar), modul 1: ownership & borrowing. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, h, p, ringkasan, tujuan } from './penjelasan/bantu.ts';
import { isi } from './rust-sumber.ts';
import { taskFn } from './rust-l1-fungsi.ts';
import { modulTask, type Task } from './tipe.ts';

const M1: BlokMateri[] = [
  ...tujuan('Memahami beda `String` (memiliki) dan `&str` (meminjam) secara mendalam.', 'Membuat dan mengubah String: `push_str`, `push`, `+`, `to_string`.', 'Memahami UTF-8: panjang byte vs banyak karakter (`chars().count()`).'),
  h('Dari Level 1 ke Level 2'),
  p('Di Level 1 kamu sudah memakai `String` dan `&str` dengan aturan praktis: parameter teks `&str`, return value teks `String`. Level 2 menjelaskan **mengapa** aturan itu ada. Semuanya bermuara pada satu ide yang membuat Rust berbeda dari bahasa lain: **ownership**. Materi ini mengulang dan memperdalam teks, karena teks adalah contoh paling nyata dari data yang dimiliki.'),
  ...isi('rs-111-string', 'Sekilas Option: mengambil karakter pertama'),
  ...ringkasan('`String` memiliki datanya di heap dan bisa bertambah; `&str` meminjam teks.', '`&String` otomatis menjadi `&str` saat dikirim ke parameter `&str`.', '`len()` = byte; `chars().count()` = karakter.', '`a + &b` menggabungkan String (sisi kiri di-move).'),
];

const T1: Task[] = [
  taskFn({
    id: 'rs-l2m-1-1', title: 'Gabung nama lengkap', minutes: 6,
    brief: ['Lengkapi `gabung(depan: &str, belakang: &str) -> String` → `"Budi Santoso"`.', 'Pakai `String::from(depan)`, lalu `push(\' \')` dan `push_str(belakang)`.'],
    hints: ['`let mut s = String::from(depan);`'],
    starter: R`fn gabung(depan: &str, belakang: &str) -> String {
    String::new()
}`,
    ref: R`fn gabung(depan: &str, belakang: &str) -> String {
    let mut s = String::from(depan);
    s.push(' ');
    s.push_str(belakang);
    s
}`,
    tests: R`tes! {
    "Budi Santoso" => { assert_eq!(gabung("Budi", "Santoso"), "Budi Santoso"); }
    "Satu huruf" => { assert_eq!(gabung("A", "B"), "A B"); }
}`,
    panduan: ['Buat String mutable dari nama depan.', 'Tambah spasi dengan `push`, lalu nama belakang dengan `push_str`.'],
  }),
  taskFn({
    id: 'rs-l2m-1-2', title: 'Banyak karakter, bukan byte',
    brief: ['Lengkapi `info(teks: &str) -> (usize, usize)`: (banyak byte, banyak karakter).'],
    hints: ['`teks.len()` dan `teks.chars().count()`.'],
    starter: R`fn info(teks: &str) -> (usize, usize) {
    (0, 0)
}`,
    ref: R`fn info(teks: &str) -> (usize, usize) {
    (teks.len(), teks.chars().count())
}`,
    tests: R`tes! {
    "ASCII" => { assert_eq!(info("Sibolga"), (7, 7)); }
    "Beraksen" => { assert_eq!(info("José"), (5, 4)); }
    "Emoji" => { assert_eq!(info("ok👍"), (6, 3)); }
}`,
    panduan: ['Kembalikan tuple dua method.'],
  }),
  taskFn({
    id: 'rs-l2m-1-3', title: 'Menyambung dengan +',
    brief: ['Lengkapi `alamat(jalan: String, kota: &str) -> String` → `"<jalan>, <kota>"` memakai operator `+`.'],
    hints: ['`jalan + ", " + kota`: sisi kiri harus String (di-move), sisi kanan `&str`.'],
    starter: R`fn alamat(jalan: String, kota: &str) -> String {
    String::new()
}`,
    ref: R`fn alamat(jalan: String, kota: &str) -> String {
    jalan + ", " + kota
}`,
    tests: R`tes! {
    "Alamat" => { assert_eq!(alamat(String::from("Jl. Diponegoro 3"), "Sibolga"), "Jl. Diponegoro 3, Sibolga"); }
}`,
    panduan: ['Satu expression dengan dua `+`.'],
  }),
  taskFn({
    id: 'rs-l2m-1-4', title: 'Huruf pertama kapital',
    brief: ['Lengkapi `kapital(teks: &str) -> String`: huruf pertama dijadikan huruf besar, sisanya apa adanya.'],
    hints: ['Telusuri `chars()` dengan penanda `pertama` bertype bool.', '`c.to_ascii_uppercase()` untuk huruf pertama.'],
    starter: R`fn kapital(teks: &str) -> String {
    String::new()
}`,
    ref: R`fn kapital(teks: &str) -> String {
    let mut hasil = String::new();
    let mut pertama = true;
    for c in teks.chars() {
        if pertama {
            hasil.push(c.to_ascii_uppercase());
            pertama = false;
        } else {
            hasil.push(c);
        }
    }
    hasil
}`,
    tests: R`tes! {
    "Biasa" => { assert_eq!(kapital("sibolga"), "Sibolga"); }
    "Sudah besar" => { assert_eq!(kapital("BPS"), "BPS"); }
    "Kosong" => { assert_eq!(kapital(""), ""); }
}`,
    panduan: ['Pakai variable bool untuk menandai karakter pertama.'],
  }),
  taskFn({
    id: 'rs-l2m-1-5', title: 'Sensor kata',
    brief: ['Lengkapi `sensor(teks: &str, kata: &str) -> String`: setiap kemunculan `kata` diganti `"***"`.'],
    hints: ['`teks.replace(kata, "***")` mengembalikan String baru.'],
    starter: R`fn sensor(teks: &str, kata: &str) -> String {
    String::new()
}`,
    ref: R`fn sensor(teks: &str, kata: &str) -> String {
    teks.replace(kata, "***")
}`,
    tests: R`tes! {
    "Dua kali" => { assert_eq!(sensor("data rahasia dan rahasia lagi", "rahasia"), "data *** dan *** lagi"); }
    "Tidak ada" => { assert_eq!(sensor("terbuka", "rahasia"), "terbuka"); }
}`,
    panduan: ['`replace` tidak mengubah teks asal; ia membuat String baru.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Memahami tiga aturan ownership.', 'Mengenali move, clone, dan Copy.', 'Mengembalikan ownership lewat return value.'),
  ...isi('rs-112-ownership'),
  ...ringkasan('Setiap nilai punya satu owner; saat owner keluar scope, nilai dibersihkan.', 'Assignment dan pemanggilan function me-move String; variable lama tidak bisa dipakai lagi.', '`.clone()` membuat salinan eksplisit; type Copy (angka, bool, char) tersalin otomatis.'),
];

const T2: Task[] = [
  taskFn({
    id: 'rs-l2m-2-1', title: 'Perbaiki: dipakai setelah di-move', minutes: 6,
    brief: ['Function `laporan` ditolak compiler dengan error E0382. Perbaiki dengan `.clone()` sehingga kedua String bisa dipakai.'],
    hints: ['`let salinan = judul.clone();`'],
    starter: R`fn laporan(judul: String) -> (String, String) {
    let salinan = judul;
    (judul, salinan)
}`,
    ref: R`fn laporan(judul: String) -> (String, String) {
    let salinan = judul.clone();
    (judul, salinan)
}`,
    tests: R`tes! {
    "Dua salinan" => { assert_eq!(laporan(String::from("SE2026")), (String::from("SE2026"), String::from("SE2026"))); }
}`,
    panduan: ['Baca error: value used after move.', 'Salin secara eksplisit.'],
  }),
  taskFn({
    id: 'rs-l2m-2-2', title: 'Ambil, ubah, kembalikan',
    brief: ['Lengkapi `beri_salam(nama: String) -> String`: menerima ownership `nama`, menambahkan `"Halo, "` di depan, dan mengembalikan String-nya.'],
    hints: ['`format!("Halo, {nama}")` juga boleh.'],
    starter: R`fn beri_salam(nama: String) -> String {
    nama
}`,
    ref: R`fn beri_salam(nama: String) -> String {
    format!("Halo, {nama}")
}`,
    tests: R`tes! {
    "Ani" => { assert_eq!(beri_salam(String::from("Ani")), "Halo, Ani"); }
}`,
    panduan: ['Bangun String baru dan kembalikan.'],
  }),
  taskFn({
    id: 'rs-l2m-2-3', title: 'Perbaiki: parameter yang me-move',
    brief: ['`panjang` mengambil ownership sehingga `ringkasan` gagal compile. Ubah **parameter** `panjang` menjadi `&str` (dan pemanggilannya) agar `teks` tidak di-move.'],
    hints: ['`fn panjang(t: &str) -> usize`', 'Panggil `panjang(&teks)`.'],
    starter: R`fn panjang(t: String) -> usize {
    t.len()
}

fn ringkasan(teks: String) -> String {
    let n = panjang(teks);
    format!("{teks} ({n})")
}`,
    ref: R`fn panjang(t: &str) -> usize {
    t.len()
}

fn ringkasan(teks: String) -> String {
    let n = panjang(&teks);
    format!("{teks} ({n})")
}`,
    tests: R`tes! {
    "Ringkasan" => { assert_eq!(ringkasan(String::from("data")), "data (4)"); }
    "Panjang" => { assert_eq!(panjang("abc"), 3); }
}`,
    panduan: ['Ubah type parameter.', 'Kirim reference dengan `&`.'],
  }),
  taskFn({
    id: 'rs-l2m-2-4', title: 'Copy vs move',
    brief: ['Lengkapi `dobel(n: u32, s: String) -> (u32, u32, String, String)`: kembalikan `n` dua kali dan `s` dua kali. `n` bertype Copy, `s` harus di-clone.'],
    hints: ['`(n, n, s.clone(), s)`: clone dulu sebelum s di-move.'],
    starter: R`fn dobel(n: u32, s: String) -> (u32, u32, String, String) {
    (0, 0, String::new(), String::new())
}`,
    ref: R`fn dobel(n: u32, s: String) -> (u32, u32, String, String) {
    (n, n, s.clone(), s)
}`,
    tests: R`tes! {
    "Dobel" => { assert_eq!(dobel(7, String::from("x")), (7, 7, String::from("x"), String::from("x"))); }
}`,
    panduan: ['Urutan penting: `s.clone()` harus dievaluasi sebelum `s` di-move.'],
  }),
  taskFn({
    id: 'rs-l2m-2-5', title: 'Mengumpulkan kepemilikan',
    brief: ['Lengkapi `gabung_semua(a: String, b: String, c: String) -> String` → `"a-b-c"` dengan operator `+` (ownership `a` dipakai ulang, tanpa clone).'],
    hints: ['`a + "-" + &b + "-" + &c`'],
    starter: R`fn gabung_semua(a: String, b: String, c: String) -> String {
    String::new()
}`,
    ref: R`fn gabung_semua(a: String, b: String, c: String) -> String {
    a + "-" + &b + "-" + &c
}`,
    tests: R`tes! {
    "Tiga" => { assert_eq!(gabung_semua(String::from("12"), String::from("73"), String::from("010")), "12-73-010"); }
}`,
    panduan: ['Sisi kanan `+` harus `&str`, jadi beri `&` pada String.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Meminjam tanpa memiliki dengan `&`.', 'Mengubah lewat pinjaman `&mut` dan dereference `*`.', 'Memahami borrowing rules: banyak `&` atau satu `&mut`.'),
  ...isi('rs-113-borrow', 'Sekilas closure untuk menghitung'),
  ...ringkasan('`&T` meminjam untuk membaca; `&mut T` meminjam untuk mengubah.', '`*r` mengakses nilai yang dipinjam.', 'Pada satu waktu: banyak `&` ATAU satu `&mut`.', 'Pemanggil menulis `&mut x` dan variable-nya harus `mut`.'),
];

const T3: Task[] = [
  taskFn({
    id: 'rs-l2m-3-1', title: 'Naikkan gaji lewat &mut', minutes: 6,
    brief: ['Lengkapi `naikkan(gaji: &mut u32, persen: u32)`: gaji bertambah `gaji * persen / 100`. Function tidak mengembalikan apa-apa.'],
    hints: ['`*gaji += *gaji * persen / 100;`'],
    starter: R`fn naikkan(gaji: &mut u32, persen: u32) {}`,
    ref: R`fn naikkan(gaji: &mut u32, persen: u32) {
    *gaji += *gaji * persen / 100;
}`,
    tests: R`tes! {
    "Naik 10%" => { let mut g = 4_000_000; naikkan(&mut g, 10); assert_eq!(g, 4_400_000); }
    "Naik 0%" => { let mut g = 100; naikkan(&mut g, 0); assert_eq!(g, 100); }
}`,
    panduan: ['Dereference dengan `*` untuk membaca dan mengubah.'],
  }),
  taskFn({
    id: 'rs-l2m-3-2', title: 'Tambah tanda seru',
    brief: ['Lengkapi `tegaskan(s: &mut String)`: tambahkan `"!"` di akhir String.'],
    hints: ['Method bisa langsung dipanggil pada `&mut String`: `s.push(\'!\')`.'],
    starter: R`fn tegaskan(s: &mut String) {}`,
    ref: R`fn tegaskan(s: &mut String) {
    s.push('!');
}`,
    tests: R`tes! {
    "Sekali" => { let mut s = String::from("Ayo"); tegaskan(&mut s); assert_eq!(s, "Ayo!"); }
    "Dua kali" => { let mut s = String::new(); tegaskan(&mut s); tegaskan(&mut s); assert_eq!(s, "!!"); }
}`,
    panduan: ['Panggil method pada reference; Rust melakukan dereference otomatis.'],
  }),
  taskFn({
    id: 'rs-l2m-3-3', title: 'Naikkan semua element',
    brief: ['Lengkapi `tambah_semua(data: &mut [i32], n: i32)`: setiap element bertambah `n`.'],
    hints: ['`for x in data { *x += n; }`: menelusuri `&mut [i32]` memberikan `&mut i32`.'],
    starter: R`fn tambah_semua(data: &mut [i32], n: i32) {}`,
    ref: R`fn tambah_semua(data: &mut [i32], n: i32) {
    for x in data {
        *x += n;
    }
}`,
    tests: R`tes! {
    "Tambah 5" => { let mut a = [1, 2, 3]; tambah_semua(&mut a, 5); assert_eq!(a, [6, 7, 8]); }
    "Kosong" => { let mut a: [i32; 0] = []; tambah_semua(&mut a, 1); assert_eq!(a.len(), 0); }
}`,
    panduan: ['Setiap `x` adalah pinjaman `&mut` atas element; ubah dengan `*x`.'],
  }),
  taskFn({
    id: 'rs-l2m-3-4', title: 'Tukar dua nilai',
    brief: ['Lengkapi `tukar(a: &mut i32, b: &mut i32)` memakai `std::mem::swap(a, b)`.', 'Lalu `urutkan_dua(a: &mut i32, b: &mut i32)`: setelah dipanggil, `*a <= *b`.'],
    hints: ['`std::mem::swap` menukar isi dua `&mut` dengan aman.', 'Di `urutkan_dua`: `if *a > *b { tukar(a, b); }`'],
    starter: R`fn tukar(a: &mut i32, b: &mut i32) {}

fn urutkan_dua(a: &mut i32, b: &mut i32) {}`,
    ref: R`fn tukar(a: &mut i32, b: &mut i32) {
    std::mem::swap(a, b);
}

fn urutkan_dua(a: &mut i32, b: &mut i32) {
    if *a > *b {
        tukar(a, b);
    }
}`,
    tests: R`tes! {
    "Tukar" => { let (mut x, mut y) = (1, 2); tukar(&mut x, &mut y); assert_eq!((x, y), (2, 1)); }
    "Urutkan" => { let (mut x, mut y) = (9, 3); urutkan_dua(&mut x, &mut y); assert_eq!((x, y), (3, 9)); }
    "Sudah urut" => { let (mut x, mut y) = (3, 9); urutkan_dua(&mut x, &mut y); assert_eq!((x, y), (3, 9)); }
}`,
    panduan: ['`std::mem::swap` menerima dua `&mut`.', 'Bandingkan nilai dengan `*`.'],
  }),
  taskFn({
    id: 'rs-l2m-3-5', title: 'Perbaiki: dua pinjaman bertabrakan',
    brief: ['Function `catat` ditolak dengan error E0502: `s` dipinjam untuk dibaca (`awal`) lalu diubah, padahal `awal` masih dipakai.', 'Perbaiki dengan menghitung panjang (angka, type Copy) sebelum mengubah, bukan menyimpan pinjaman.'],
    hints: ['Simpan `let n = s.len();` alih-alih reference ke `s`.'],
    starter: R`fn catat(s: &mut String) -> usize {
    let awal = &s;
    s.push_str(" (dicatat)");
    awal.len()
}`,
    ref: R`fn catat(s: &mut String) -> usize {
    let n = s.len();
    s.push_str(" (dicatat)");
    n
}`,
    tests: R`tes! {
    "Panjang awal" => { let mut s = String::from("data"); assert_eq!(catat(&mut s), 4); assert_eq!(s, "data (dicatat)"); }
}`,
    panduan: ['Baca error E0502.', 'Simpan nilai Copy, bukan pinjaman.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Meminjam sebagian data dengan slice `&data[a..b]` dan `&teks[a..b]`.', 'Mengembalikan slice dari function.', 'Menelusuri teks beserta posisinya dengan `char_indices`.'),
  ...isi('rs-114-slice'),
  ...ringkasan('`&data[a..b]` meminjam element a sampai sebelum b; `..b`, `a..`, `..` juga boleh.', 'Slice teks harus dipotong di batas karakter.', 'Function boleh mengembalikan slice dari parameternya.', '`for (i, c) in teks.char_indices()` memberi posisi byte dan karakter.'),
];

const T4: Task[] = [
  taskFn({
    id: 'rs-l2m-4-1', title: 'Tiga data pertama', minutes: 6,
    brief: ['Lengkapi `tiga_pertama(data: &[i32]) -> &[i32]`. Data dijamin minimal 3 element.'],
    hints: ['`&data[..3]`'],
    starter: R`fn tiga_pertama(data: &[i32]) -> &[i32] {
    data
}`,
    ref: R`fn tiga_pertama(data: &[i32]) -> &[i32] {
    &data[..3]
}`,
    tests: R`tes! {
    "Lima data" => { assert_eq!(tiga_pertama(&[5, 4, 3, 2, 1]), &[5, 4, 3]); }
    "Tepat tiga" => { assert_eq!(tiga_pertama(&[1, 2, 3]), &[1, 2, 3]); }
}`,
    panduan: ['Range tanpa awal berarti dari 0.'],
  }),
  taskFn({
    id: 'rs-l2m-4-2', title: 'Buang ujung',
    brief: ['Lengkapi `tengah(data: &[i32]) -> &[i32]`: tanpa element pertama dan terakhir. Bila kurang dari 3 element, kembalikan slice kosong `&[]`.'],
    hints: ['`&data[1..data.len() - 1]`'],
    starter: R`fn tengah(data: &[i32]) -> &[i32] {
    data
}`,
    ref: R`fn tengah(data: &[i32]) -> &[i32] {
    let n = data.len();
    if n < 3 {
        return &[];
    }
    &data[1..n - 1]
}`,
    tests: R`tes! {
    "Lima" => { assert_eq!(tengah(&[1, 2, 3, 4, 5]), &[2, 3, 4]); }
    "Dua" => { assert_eq!(tengah(&[1, 2]), &[] as &[i32]); }
}`,
    panduan: ['Guard clause untuk data pendek.', 'Potong dari index 1 sampai sebelum terakhir.'],
  }),
  taskFn({
    id: 'rs-l2m-4-3', title: 'Jumlah jendela',
    brief: ['Lengkapi `jumlah_bagian(data: &[u32], mulai: usize, panjang: usize) -> u32`: jumlah element `data[mulai..mulai+panjang]`.'],
    hints: ['Buat slice dulu, lalu jumlahkan dengan `for`.'],
    starter: R`fn jumlah_bagian(data: &[u32], mulai: usize, panjang: usize) -> u32 {
    0
}`,
    ref: R`fn jumlah_bagian(data: &[u32], mulai: usize, panjang: usize) -> u32 {
    let bagian = &data[mulai..mulai + panjang];
    let mut total = 0;
    for x in bagian {
        total += x;
    }
    total
}`,
    tests: R`tes! {
    "Tengah" => { assert_eq!(jumlah_bagian(&[1, 2, 3, 4, 5], 1, 3), 9); }
    "Panjang 0" => { assert_eq!(jumlah_bagian(&[1, 2], 1, 0), 0); }
}`,
    panduan: ['Slice dengan range.', 'Akumulasi.'],
  }),
  taskFn({
    id: 'rs-l2m-4-4', title: 'Kata pertama',
    brief: ['Lengkapi `kata_pertama(teks: &str) -> &str`: bagian sebelum spasi pertama, atau seluruh teks bila tidak ada spasi.'],
    hints: ['`for (i, c) in teks.char_indices() { if c == \' \' { return &teks[..i]; } }`'],
    starter: R`fn kata_pertama(teks: &str) -> &str {
    ""
}`,
    ref: R`fn kata_pertama(teks: &str) -> &str {
    for (i, c) in teks.char_indices() {
        if c == ' ' {
            return &teks[..i];
        }
    }
    teks
}`,
    tests: R`tes! {
    "Dua kata" => { assert_eq!(kata_pertama("Sensus Ekonomi"), "Sensus"); }
    "Satu kata" => { assert_eq!(kata_pertama("Sibolga"), "Sibolga"); }
    "Beraksen" => { assert_eq!(kata_pertama("José Rizal"), "José"); }
}`,
    panduan: ['`char_indices` memberi posisi byte yang aman untuk memotong.'],
  }),
  taskFn({
    id: 'rs-l2m-4-5', title: 'Ekstensi file',
    brief: ['Lengkapi `ekstensi(nama: &str) -> &str`: bagian setelah titik **terakhir**, atau `""` bila tidak ada titik.'],
    hints: ['Simpan posisi titik terakhir di variable `mut` saat menelusuri `char_indices`, mulai dengan nilai yang menandai "belum ketemu" (misalnya `nama.len()`).'],
    starter: R`fn ekstensi(nama: &str) -> &str {
    nama
}`,
    ref: R`fn ekstensi(nama: &str) -> &str {
    let mut titik = nama.len();
    for (i, c) in nama.char_indices() {
        if c == '.' {
            titik = i;
        }
    }
    if titik == nama.len() {
        return "";
    }
    &nama[titik + 1..]
}`,
    tests: R`tes! {
    "csv" => { assert_eq!(ekstensi("rekap.csv"), "csv"); }
    "Titik banyak" => { assert_eq!(ekstensi("data.2026.xlsx"), "xlsx"); }
    "Tanpa titik" => { assert_eq!(ekstensi("README"), ""); }
}`,
    panduan: ['Cari posisi titik terakhir.', 'Potong setelahnya dengan `&nama[titik + 1..]`.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Membaca error borrow checker yang paling sering: E0382, E0502, E0106/E0515, E0596, E0499.', 'Memperbaiki setiap error dengan cara yang tepat, bukan sekadar menambah clone.'),
  ...isi('rs-115-borrow-checker'),
  ...ringkasan('E0382: dipakai setelah move → pinjam atau clone.', 'E0502/E0499: pinjaman bertabrakan → perpendek umur pinjaman atau simpan nilai Copy.', 'E0106/E0515: mengembalikan reference ke local → kembalikan nilai yang dimiliki.', 'E0596: mengubah lewat `&` → gunakan `&mut`.'),
];

const T5: Task[] = [
  taskFn({
    id: 'rs-l2m-5-1', title: 'E0596: ubah lewat pinjaman baca', minutes: 6,
    brief: ['Perbaiki `bersihkan` agar bisa mengubah String-nya: menghapus seluruh isi dengan `clear()`.'],
    hints: ['Parameter harus `&mut String`.'],
    starter: R`fn bersihkan(s: &String) {
    s.clear();
}`,
    ref: R`fn bersihkan(s: &mut String) {
    s.clear();
}`,
    tests: R`tes! {
    "Dikosongkan" => { let mut s = String::from("abc"); bersihkan(&mut s); assert!(s.is_empty()); }
}`,
    panduan: ['Baca error E0596.', 'Ubah type parameter.'],
  }),
  taskFn({
    id: 'rs-l2m-5-2', title: 'E0106: mengembalikan reference ke local',
    brief: ['Perbaiki `buat_kode` agar mengembalikan String yang dimiliki, bukan reference ke variable local.'],
    hints: ['Ganti return type menjadi `String` dan kembalikan `kode` langsung.'],
    starter: R`fn buat_kode(prov: u32, kab: u32) -> &str {
    let kode = format!("{prov}{kab:02}");
    &kode
}`,
    ref: R`fn buat_kode(prov: u32, kab: u32) -> String {
    format!("{prov}{kab:02}")
}`,
    tests: R`tes! {
    "Sibolga" => { assert_eq!(buat_kode(12, 73), "1273"); }
    "Dua digit" => { assert_eq!(buat_kode(12, 5), "1205"); }
}`,
    panduan: ['Variable local hilang saat function selesai, jadi reference ke sana tidak sah.', 'Kembalikan ownership.'],
  }),
  taskFn({
    id: 'rs-l2m-5-3', title: 'E0499: dua pinjaman mut',
    brief: ['Perbaiki `tambah_dua` yang meminjam `s` sebagai `&mut` dua kali sekaligus. Hasil akhir harus `"<s>AB"`.'],
    hints: ['Tidak perlu dua variable pinjaman; panggil method langsung pada `s`.'],
    starter: R`fn tambah_dua(s: &mut String) {
    let a = &mut *s;
    let b = &mut *s;
    a.push('A');
    b.push('B');
}`,
    ref: R`fn tambah_dua(s: &mut String) {
    s.push('A');
    s.push('B');
}`,
    tests: R`tes! {
    "AB" => { let mut s = String::from("x"); tambah_dua(&mut s); assert_eq!(s, "xAB"); }
}`,
    panduan: ['Baca error E0499.', 'Pakai satu pinjaman saja.'],
  }),
  taskFn({
    id: 'rs-l2m-5-4', title: 'E0382 di dalam loop',
    brief: ['Perbaiki `ulang` yang me-move `kata` di setiap iterasi. Hasilnya `kata` diulang `n` kali dipisah spasi.'],
    hints: ['`push_str` cukup meminjam: `hasil.push_str(&kata);`'],
    starter: R`fn ulang(kata: String, n: u32) -> String {
    let mut hasil = String::new();
    for i in 0..n {
        if i > 0 {
            hasil.push(' ');
        }
        hasil = hasil + kata;
    }
    hasil
}`,
    ref: R`fn ulang(kata: String, n: u32) -> String {
    let mut hasil = String::new();
    for i in 0..n {
        if i > 0 {
            hasil.push(' ');
        }
        hasil.push_str(&kata);
    }
    hasil
}`,
    tests: R`tes! {
    "Tiga kali" => { assert_eq!(ulang(String::from("ya"), 3), "ya ya ya"); }
    "Nol" => { assert_eq!(ulang(String::from("ya"), 0), ""); }
}`,
    panduan: ['`hasil + kata` me-move `kata`.', 'Pinjam saja.'],
  }),
  taskFn({
    id: 'rs-l2m-5-5', title: 'Tugas modul: pengolah isian kuesioner', minutes: 25, tugas: true,
    kasus: 'Isian nama dari kuesioner sering berantakan: spasi berlebih dan huruf besar-kecil acak. Rapikan tanpa menyalin data yang tidak perlu.',
    brief: [
      '`rapikan_nama(nama: &str) -> String`: setiap kata diawali huruf besar dan sisanya kecil, spasi berlebih dibuang. `"  bUDI   santoso "` → `"Budi Santoso"`.',
      '`kata_terpanjang(teks: &str) -> String`: kata terpanjang dihitung per karakter (yang pertama bila seri), sebagai String.',
      '`rapikan_semua(daftar: &mut [String])`: ganti setiap element dengan versi rapinya.',
    ],
    hints: ['Telusuri karakter dengan penanda `awal_kata`; spasi hanya ditambahkan bila sebelumnya sudah ada kata.', 'Untuk `rapikan_semua`: `for s in daftar { *s = rapikan_nama(s); }`'],
    starter: R`fn rapikan_nama(nama: &str) -> String {
    String::new()
}

fn kata_terpanjang(teks: &str) -> String {
    String::new()
}

fn rapikan_semua(daftar: &mut [String]) {}`,
    ref: R`fn rapikan_nama(nama: &str) -> String {
    let mut hasil = String::new();
    let mut awal_kata = true;
    for c in nama.chars() {
        if c == ' ' {
            awal_kata = true;
            continue;
        }
        if awal_kata {
            if !hasil.is_empty() {
                hasil.push(' ');
            }
            hasil.push(c.to_ascii_uppercase());
            awal_kata = false;
        } else {
            hasil.push(c.to_ascii_lowercase());
        }
    }
    hasil
}

fn kata_terpanjang(teks: &str) -> String {
    let mut terbaik = String::new();
    let mut sekarang = String::new();
    for c in teks.chars() {
        if c == ' ' {
            if sekarang.chars().count() > terbaik.chars().count() {
                terbaik = sekarang.clone();
            }
            sekarang.clear();
        } else {
            sekarang.push(c);
        }
    }
    if sekarang.chars().count() > terbaik.chars().count() {
        terbaik = sekarang;
    }
    terbaik
}

fn rapikan_semua(daftar: &mut [String]) {
    for s in daftar {
        *s = rapikan_nama(s);
    }
}`,
    tests: R`tes! {
    "Rapikan" => { assert_eq!(rapikan_nama("  bUDI   santoso "), "Budi Santoso"); }
    "Kosong" => { assert_eq!(rapikan_nama("   "), ""); }
    "Kata terpanjang" => { assert_eq!(kata_terpanjang("data sensus ekonomi"), "ekonomi"); assert_eq!(kata_terpanjang("ab cd"), "ab"); }
    "Rapikan semua" => { let mut d = [String::from("ani"), String::from(" BUDI ")]; rapikan_semua(&mut d); assert_eq!(d, [String::from("Ani"), String::from("Budi")]); }
}`,
    panduan: ['Kerjakan `rapikan_nama` dulu, uji di `fn main`.', '`kata_terpanjang`: kumpulkan kata sekarang, bandingkan saat bertemu spasi dan di akhir.', '`rapikan_semua`: ubah lewat `&mut` dengan `*s = ...`.'],
  }),
];

export const RS_L2_MILIK = modulTask({
  id: 'rs-milik', bahasa: 'rust', level: 2, track: 'fondasi',
  judul: 'Ownership & borrowing',
  ringkas: 'Ide inti Rust: String dan &str, ownership (move, clone, Copy), borrowing dengan & dan &mut, slice, dan cara membaca error borrow checker. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Apa yang terjadi pada `a` setelah `let b = a;` bila `a` adalah String?', opsi: ['a dan b berbagi data yang sama di memori', 'a di-move, tidak bisa dipakai lagi', 'a di-clone otomatis', 'a menjadi kosong tetapi masih bisa dipakai'], jawab: 1, alasan: 'String bukan Copy; assignment me-move ownership.' },
    { tanya: 'Type mana yang Copy?', opsi: ['`String`', '`u32`', '`Vec<i32>`', '`&mut i32`'], jawab: 1, alasan: 'Angka, bool, char, dan `&T` adalah Copy; String dan Vec tidak.' },
    { tanya: 'Berapa `"José".len()`?', opsi: ['4', '5', '3', '8'], jawab: 1, alasan: '`é` memakai 2 byte di UTF-8.' },
    { tanya: 'Aturan borrowing yang benar adalah…', opsi: ['Boleh banyak &mut sekaligus asalkan di function berbeda', 'Banyak & atau satu &mut pada satu waktu', 'Hanya satu & pada satu waktu', '& dan &mut boleh bercampur bebas'], jawab: 1, alasan: 'Pembaca boleh banyak; penulis harus sendirian.' },
    { tanya: 'Bagaimana memanggil `fn f(x: &mut i32)` untuk variable `n`?', opsi: ['`f(n)` dan Rust otomatis membuat pinjamannya', '`f(&mut n)` dan `n` dibuat dengan `let mut`', '`f(&n)`', '`f(*n)`'], jawab: 1, alasan: 'Pemanggil menulis `&mut n`, dan variable-nya harus mutable.' },
    { tanya: 'Mengapa `fn f() -> &str { let s = String::from("a"); &s }` ditolak?', opsi: ['Teks literal tidak boleh diubah menjadi String di dalam function', 'Reference ke variable local yang dibuang saat function selesai', 'Harus memakai `mut`', 'Karena `String::from` dilarang'], jawab: 1, alasan: '`s` dibuang di akhir function; reference-nya akan menunjuk data yang sudah tidak ada.' },
    { tanya: '`&data[1..3]` berisi…', opsi: ['element index 1, 2, 3', 'element index 1 dan 2', 'element index 0, 1, 2', 'tiga element pertama'], jawab: 1, alasan: 'Range eksklusif: berhenti sebelum 3.' },
    { tanya: 'Pada `a + &b` dengan a, b String, apa yang terjadi?', opsi: ['Keduanya di-move ke String hasil penggabungan', '`a` di-move, `b` dipinjam', 'Keduanya dipinjam', 'Keduanya di-clone'], jawab: 1, alasan: 'Operator `+` mengambil ownership sisi kiri dan meminjam sisi kanan.' },
    { tanya: 'Kapan `.clone()` tepat dipakai?', opsi: ['Setiap kali compiler menampilkan error borrow apa pun', 'Bila memang butuh dua salinan independen', 'Untuk mempercepat program', 'Untuk type Copy'], jawab: 1, alasan: 'Clone menyalin data; pakai bila memang perlu salinan, bukan untuk membungkam compiler.' },
    { tanya: 'Error E0502 artinya…', opsi: ['Type tidak cocok', 'Pinjaman mutable saat masih ada pinjaman baca', 'Variable belum dideklarasikan', 'Function tidak ditemukan'], jawab: 1, alasan: 'E0502: cannot borrow as mutable because it is also borrowed as immutable.' },
  ],
}, [
  { id: 'rs-l2m-m1', judul: 'String & &str secara mendalam', ringkas: 'Teks yang dimiliki dan teks yang dipinjam, UTF-8.', ajarkan: ['.count', '.to_string', '.as_str', '.clear', '.replace'], materi: M1, task: T1 },
  { id: 'rs-l2m-m2', judul: 'Ownership: move, clone & Copy', ringkas: 'Tiga aturan ownership dan cara data berpindah.', ajarkan: ['.clone'], materi: M2, task: T2 },
  { id: 'rs-l2m-m3', judul: 'Borrowing: & dan &mut', ringkas: 'Meminjam untuk membaca dan mengubah.', ajarkan: ['&mut', '*', 'std::mem', 'mem::swap'], materi: M3, task: T3 },
  { id: 'rs-l2m-m4', judul: 'Slice', ringkas: 'Meminjam sebagian data.', ajarkan: ['.char_indices'], materi: M4, task: T4 },
  { id: 'rs-l2m-m5', judul: 'Membaca error borrow checker', ringkas: 'Lima error paling sering dan cara memperbaikinya.', ajarkan: [], materi: M5, task: T5 },
]);
