/** Materi lengkap Modul Rust 2 (Ownership & borrowing): menggantikan materi ringkas di rust-2.ts. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, gaya, h, info, kode, langkah, p, ringkasan, tabel, teks, tujuan } from './penjelasan/bantu.ts';

export const MATERI_2: Record<string, BlokMateri[]> = {
  'rs-111-string': [
    ...tujuan('Memahami dua jenis teks: `String` (milik sendiri) dan `&str` (pinjaman).', 'Membuat, menambah, dan menggabungkan `String`.', 'Memahami UTF-8: mengapa `len()` menghitung byte, dan cara menghitung karakter.', 'Menelusuri teks per karakter (`chars`) dan per kata (`split_whitespace`, `split`).', 'Memakai metode teks yang paling sering: `trim`, `to_uppercase`, `contains`, `replace`, `starts_with`, dan lainnya.', 'Mengenal `Option` sekilas lewat `.next()` dan `if let Some(...)`.'),
    h('Dua jenis teks'),
    p('Rust punya dua tipe teks utama. **`String`** adalah teks yang **dimiliki** sebuah variabel: disimpan di memori *heap*, bisa bertambah panjang dan diubah. **`&str`** (dibaca "string slice") adalah **pinjaman** untuk melihat teks yang dimiliki pihak lain, tanpa menyalinnya. Literal seperti `"Sibolga"` bertipe `&str` (tepatnya `&\'static str`, karena tertanam di program).'),
    tabel(['', '`String`', '`&str`'], ['Kepemilikan', 'memiliki teksnya', 'meminjam teks milik orang lain'], ['Bisa diubah / ditambah', 'ya (bila `mut`)', 'tidak'], ['Contoh asal', '`String::from("a")`, `format!`, `.to_string()`', 'literal `"a"`, potongan `&s[0..3]`, `s.as_str()`'], ['Dipakai untuk', 'nilai kembalian yang membuat teks baru, menyimpan teks di struct', 'parameter fungsi yang hanya membaca teks']),
    h('Membuat dan mengubah String'),
    kode('Membuat dan menambah String', R`let mut s = String::new();
s.push_str("Sibolga");
s.push('!');
let t = String::from("Kota");
let u = "Tapanuli".to_string();
let gabung = format!("{t} {s}");
println!("{s} | {t} | {u} | {gabung}");
println!("panjang s = {}", s.len());`, '`String::new()` = teks kosong. `push_str` menambah teks (`&str`), `push` menambah satu `char` (kutip tunggal). Tiga cara membuat `String` dari literal: `String::from`, `.to_string()`, dan `format!`.'),
    kode('Menggabungkan teks', R`let depan = String::from("Budi");
let belakang = "Santoso";
let a = format!("{depan} {belakang}");
let b = depan.clone() + " " + belakang;
let mut c = depan.clone();
c += " ";
c += belakang;
println!("{a} | {b} | {c} | {depan}");`, '`format!` paling mudah dan tidak "memakan" variabel apa pun. Operator `+` mengambil `String` di sebelah kiri (memindahkannya, dibahas di pelajaran ownership) dan `&str` di sebelah kanan. `+=` menambah di tempat.'),
    h('&String otomatis menjadi &str'),
    kode('Fungsi yang menerima &str', R`fn sapa(nama: &str) -> String {
    format!("Halo, {nama}")
}

let milik = String::from("Ani");
println!("{}", sapa("Budi"));
println!("{}", sapa(&milik));
println!("{}", sapa(milik.as_str()));`, 'Fungsi dengan parameter `&str` bisa menerima literal maupun `String` (dengan `&`). Rust otomatis mengubah `&String` menjadi `&str` (*deref coercion*). Karena itu parameter teks hampir selalu ditulis `&str`.'),
    h('UTF-8: byte bukan huruf'),
    p('Teks Rust selalu disimpan dalam UTF-8. Huruf Latin biasa butuh 1 byte, tetapi huruf beraksen seperti "é" butuh 2 byte, dan emoji 4 byte. `len()` menghitung **byte**, bukan huruf. Untuk menghitung huruf, telusuri per karakter dengan `chars()`.'),
    kode('len vs chars().count()', R`let kota = "Sibolga";
let nama = "José";
println!("{} byte, {} huruf", kota.len(), kota.chars().count());
println!("{} byte, {} huruf", nama.len(), nama.chars().count());`, 'Hasil: 7 byte/7 huruf dan 5 byte/4 huruf.'),
    awas('Karena alasan yang sama, teks **tidak bisa** diindeks seperti array: `kota[0]` ditolak compiler. Ambil karakter dengan `kota.chars().next()` atau `kota.chars().nth(i)`.'),
    h('Menelusuri teks'),
    kode('Per karakter dan per kata', R`let kalimat = "Ikan  bakar   Sibolga";
for c in "Rust".chars() {
    print!("[{c}]");
}
println!();
for kata in kalimat.split_whitespace() {
    println!("kata: {kata}");
}
for bagian in "a,b,,c".split(',') {
    println!("bagian: {:?}", bagian);
}
println!("jumlah kata: {}", kalimat.split_whitespace().count());`, '`chars()` menghasilkan setiap `char`. `split_whitespace()` memecah di spasi (berapa pun banyaknya). `split(\',\')` memecah tepat di pemisah, sehingga bagian kosong ikut muncul. `count()` menghitung banyaknya.'),
    h('Sekilas Option: mengambil karakter pertama'),
    p('`chars().next()` mengambil karakter pertama. Tetapi teks bisa kosong, jadi hasilnya bukan `char` melainkan **`Option<char>`**: `Some(c)` bila ada, atau `None` bila tidak ada. Rust memaksa kamu menangani kemungkinan "tidak ada" ini. Cara paling ringkas adalah `if let`.'),
    kode('if let Some(...)', R`for teks in ["budi", ""] {
    let pertama = teks.chars().next();
    println!("{:?}", pertama);
    if let Some(c) = pertama {
        println!("huruf pertama: {}", c.to_ascii_uppercase());
    } else {
        println!("teks kosong");
    }
}`, '`if let Some(c) = nilai` artinya: "bila nilainya `Some`, ambil isinya ke `c` lalu jalankan blok ini". Option dibahas tuntas di modul 3; untuk sekarang cukup kenali polanya.'),
    h('Metode teks yang sering dipakai'),
    tabel(['Metode', 'Contoh', 'Hasil'], ['`trim()`', '`"  a b  ".trim()`', '`"a b"`'], ['`to_uppercase()` / `to_lowercase()`', '`"Kopi".to_uppercase()`', '`"KOPI"` (String baru)'], ['`contains(x)`', '`"Sibolga".contains("bol")`', '`true`'], ['`starts_with` / `ends_with`', '`"file.csv".ends_with(".csv")`', '`true`'], ['`replace(a, b)`', '`"a-b-c".replace("-", "/")`', '`"a/b/c"`'], ['`find(x)`', '`"Sibolga".find("bol")`', '`Some(2)` (posisi byte)'], ['`is_empty()`', '`"".is_empty()`', '`true`'], ['`repeat(n)`', '`"ab".repeat(3)`', '`"ababab"`'], ['`chars().rev().collect::<String>()`', 'membalik teks', '`"ateK"` untuk `"Keta"`']),
    kode('Mencoba metode teks', R`let t = "  Pasar Ikan Sibolga  ";
let bersih = t.trim();
println!("[{bersih}]");
println!("{}", bersih.to_uppercase());
println!("{}", bersih.contains("Ikan"));
println!("{}", bersih.replace("Ikan", "Buah"));
println!("{:?}", bersih.find("Sibolga"));
let terbalik: String = bersih.chars().rev().collect();
println!("{terbalik}");`, '`collect()` mengumpulkan karakter hasil iterasi menjadi `String` baru; tipe tujuannya ditulis di variabel (`: String`).'),
    gaya(['rs_single_char'], 'Untuk mencari atau memisah dengan satu karakter, pakai literal `char` (`\',\'`) daripada string (`","`).', R`fn main() {
    let n = "a,b".split(",").count();
}`, R`fn main() {
    let n = "a,b".split(',').count();
}`),
    ...ringkasan('`String` = milik sendiri, bisa ditambah; `&str` = pinjaman, untuk parameter yang hanya membaca.', '`push_str`, `push`, `+`, `+=`, `format!` untuk menyusun teks.', '`len()` = byte; `chars().count()` = huruf.', '`chars()`, `split_whitespace()`, `split(c)` untuk menelusuri.', '`chars().next()` menghasilkan `Option<char>`; tangani dengan `if let Some(c)`.'),
  ],
  'rs-112-ownership': [
    ...tujuan('Memahami tiga aturan ownership.', 'Mengerti apa yang terjadi saat nilai dipindahkan (*move*) ke variabel lain atau ke fungsi.', 'Membedakan tipe `Copy` (angka, bool, char) dan tipe yang dipindahkan (`String`, `Vec`).', 'Membuat salinan eksplisit dengan `clone()`.', 'Mengembalikan kepemilikan dari fungsi.'),
    h('Masalah yang dipecahkan ownership'),
    p('Setiap program harus membersihkan memori yang tidak dipakai lagi. Python dan Java memakai *garbage collector* yang sesekali memeriksa memori (memperlambat program). C menyuruh programmer membebaskan memori sendiri (sering lupa atau dobel, menyebabkan crash). Rust memakai cara ketiga: **aturan kepemilikan** yang diperiksa compiler, sehingga memori dibebaskan tepat waktu tanpa biaya saat program berjalan.'),
    h('Tiga aturan ownership'),
    langkah('Setiap nilai punya **satu pemilik** (sebuah variabel).', 'Pada satu waktu hanya ada **satu** pemilik.', 'Saat pemilik keluar dari cakupan (`}`), nilainya **dibuang** (memorinya dibebaskan) otomatis.'),
    kode('Nilai dibuang di akhir cakupan', R`{
    let s = String::from("sementara");
    println!("di dalam blok: {s}");
}
println!("blok selesai, memori s sudah dibebaskan");`),
    h('Move: memindahkan kepemilikan'),
    p('Bayangkan `String` sebagai rumah dan variabel sebagai pemegang kunci. `let b = a;` tidak membangun rumah baru; kuncinya **diserahkan** dari `a` ke `b`. Setelah itu `a` tidak memegang kunci lagi dan tidak boleh dipakai.'),
    kode('Ditolak: kunci rumah sudah dipindahkan', R`let a = String::from("Sibolga");
let b = a;
println!("{b}");
println!("{a}");`, 'Error *borrow of moved value: `a`*. Kenapa tidak disalin saja? Karena menyalin isi teks yang besar itu mahal, dan bila keduanya memiliki memori yang sama, memori itu akan dibebaskan dua kali. Rust memilih memindahkan dan melarang pemakaian `a`.'),
    kode('Move juga terjadi saat memanggil fungsi', R`fn cetak(s: String) {
    println!("cetak: {s}");
}

let kota = String::from("Medan");
cetak(kota);
println!("kota sudah dipindahkan ke fungsi cetak");`, 'Setelah `cetak(kota)`, `kota` sudah milik parameter `s` dan dibuang saat `cetak` selesai. Menulis `println!("{kota}")` setelahnya akan ditolak. Solusinya: kirim pinjaman (`&kota`), dibahas di pelajaran berikutnya.'),
    h('clone: salinan eksplisit'),
    kode('Menyalin isi', R`let a = String::from("Sibolga");
let b = a.clone();
println!("a = {a}, b = {b}");`, '`clone()` membuat salinan lengkap; sekarang ada dua rumah dan dua pemilik. Karena menyalin butuh waktu dan memori, Rust membuatnya terlihat jelas di kode, tidak pernah diam-diam.'),
    h('Tipe Copy: disalin otomatis'),
    p('Tipe kecil yang ukurannya tetap dan tersimpan seluruhnya di *stack* bersifat **Copy**: menyalinnya sangat murah, jadi Rust menyalin otomatis dan variabel lama tetap bisa dipakai.'),
    kode('Angka disalin, bukan dipindahkan', R`let x = 5;
let y = x;
println!("x = {x}, y = {y}");
let harga = [100, 200, 300];
let salinan = harga;
println!("{:?} {:?}", harga, salinan);`, 'Array berisi tipe Copy juga Copy.'),
    tabel(['Copy (disalin otomatis)', 'Move (dipindahkan)'], ['`i32`, `u8`, `f64`, … semua angka', '`String`'], ['`bool`, `char`', '`Vec<T>`, `HashMap`'], ['tuple / array yang isinya Copy', 'tuple / array yang berisi String atau Vec'], ['`&T` (referensi baca)', 'struct buatanmu (kecuali diberi `#[derive(Clone, Copy)]`)']),
    h('Mengembalikan kepemilikan'),
    kode('Fungsi mengembalikan nilai yang diterimanya', R`fn tambah_seru(mut s: String) -> String {
    s.push('!');
    s
}

let sapaan = String::from("Halo");
let sapaan = tambah_seru(sapaan);
println!("{sapaan}");`, 'Fungsi menerima kepemilikan, mengubahnya, lalu mengembalikannya. Pemanggil menyimpan hasilnya (di sini dengan shadowing). Pola ini benar, tetapi merepotkan; biasanya lebih baik meminjam dengan `&mut` (pelajaran berikutnya).'),
    kode('Mengembalikan beberapa nilai', R`fn panjang(s: String) -> (String, usize) {
    let n = s.len();
    (s, n)
}

let (teks, n) = panjang(String::from("Rust"));
println!("{teks} panjangnya {n}");`, 'Tuple memungkinkan fungsi mengembalikan kepemilikan sekaligus hasil perhitungan.'),
    h('Operator + memindahkan sisi kiri'),
    kode('a + &b', R`let a = String::from("Kopi ");
let b = String::from("Gayo");
let c = a + &b;
println!("{c}, b masih ada: {b}");`, '`+` mengambil `a` (dipindahkan, lalu dipakai ulang memorinya untuk hasil) dan meminjam `b` (`&b`). Setelah baris ini `a` tidak bisa dipakai, tetapi `b` masih.'),
    teks('Pesan compiler (disederhanakan)', R`error[E0382]: use of moved value: s
  |
2 |     (s, s)
  |      -  ^ value used here after move
  |      |
  |      value moved here
  = note: move occurs because s has type String, which does not implement the Copy trait`, 'Pesan ini muncul bila kamu mencoba memakai `s` dua kali. Bagian `note` menjelaskan penyebabnya: String bukan tipe Copy. Perbaikannya biasanya `s.clone()` di salah satu tempat, atau meminjam.'),
    info('Jangan menaburkan `clone()` di mana-mana hanya untuk membungkam compiler. Tanyakan dulu: apakah fungsi ini perlu memiliki nilainya, atau cukup meminjam?'),
    gaya(['rs_redundant_clone', 'rs_clone_on_copy'], 'Clippy menandai `clone()` yang tidak perlu, termasuk pada tipe Copy.', R`fn main() {
    let x = 5;
    let y = x.clone();
}`, R`fn main() {
    let x = 5;
    let y = x;
}`),
    ...ringkasan('Satu nilai, satu pemilik; dibuang saat pemilik keluar cakupan.', '`let b = a;` dan memanggil `f(a)` memindahkan `String`/`Vec`; `a` tidak bisa dipakai lagi.', 'Tipe Copy (angka, bool, char) disalin otomatis.', '`clone()` untuk salinan eksplisit; kembalikan kepemilikan lewat nilai kembalian.'),
  ],
  'rs-113-borrow': [
    ...tujuan('Meminjam nilai tanpa memindahkannya dengan `&`.', 'Mengubah nilai milik pemanggil lewat `&mut`.', 'Memahami aturan peminjaman: banyak `&` ATAU satu `&mut`.', 'Memakai operator dereferensi `*`.', 'Mengubah setiap elemen koleksi dengan `iter_mut()`, serta mengenal `Vec` dan closure sekilas.'),
    h('Referensi: meminjam tanpa memiliki'),
    p('Kembali ke analogi rumah: daripada menyerahkan kunci, kamu bisa **meminjamkan** rumah sebentar. Peminjam boleh melihat isinya, lalu mengembalikannya; pemilik tetap pemilik. Di Rust, pinjaman disebut **referensi** dan ditulis dengan `&`.'),
    kode('Meminjam dengan &', R`fn panjang(s: &String) -> usize {
    s.len()
}

let kota = String::from("Sibolga");
let n = panjang(&kota);
println!("{kota} punya {n} byte");`, '`&kota` membuat referensi ke `kota`. Fungsi `panjang` hanya meminjam, sehingga setelah dipanggil `kota` masih bisa dipakai. Dalam praktik parameter ditulis `&str` (lihat gaya di bawah).'),
    h('&mut: pinjaman yang boleh mengubah'),
    kode('Mengubah milik pemanggil', R`fn tambah_titik(s: &mut String) {
    s.push('.');
}

let mut kalimat = String::from("Selesai");
tambah_titik(&mut kalimat);
println!("{kalimat}");`, 'Tiga syarat: variabelnya `mut`, saat memanggil ditulis `&mut kalimat`, dan parameternya bertipe `&mut String`. Bila salah satu kurang, compiler menolak.'),
    h('Dereferensi: *'),
    p('Referensi adalah "penunjuk" ke nilai. Untuk membaca atau menulis **nilai yang ditunjuk**, tulis `*` di depan referensi. Untuk metode (seperti `push`), Rust melakukannya otomatis, tetapi untuk operator seperti `+=` pada angka kamu harus menulisnya.'),
    kode('Mengubah angka lewat referensi', R`fn naik(angka: &mut i32) {
    *angka += 1;
}

let mut n = 5;
naik(&mut n);
naik(&mut n);
println!("{n}");`, 'Tanpa `*`, compiler menolak: *cannot use `+=` on type `&mut i32`*.'),
    h('Aturan peminjaman'),
    p('Pada satu waktu, sebuah nilai boleh punya **banyak peminjam baca (`&`)** ATAU **tepat satu peminjam ubah (`&mut`)**, tidak keduanya. Analoginya dokumen: banyak orang boleh membaca bersamaan, tetapi saat satu orang sedang menyunting, orang lain tidak boleh membaca atau menyunting.'),
    kode('Banyak pembaca: boleh', R`let s = String::from("data");
let r1 = &s;
let r2 = &s;
println!("{r1} {r2}");`),
    kode('Ditolak: membaca dan mengubah bersamaan', R`let mut s = String::from("data");
let r1 = &s;
let r2 = &mut s;
r2.push('!');
println!("{r1}");`, 'Error E0502 *cannot borrow `s` as mutable because it is also borrowed as immutable*. Aturan ini mencegah bug "data berubah di tengah dibaca", dan di program multi-thread mencegah *data race*.'),
    kode('Pinjaman berakhir setelah pemakaian terakhir', R`let mut s = String::from("data");
let r1 = &s;
println!("{r1}");
let r2 = &mut s;
r2.push('!');
println!("{s}");`, 'Ini diterima. Pinjaman `r1` dianggap selesai setelah baris terakhir yang memakainya, sehingga `&mut` setelahnya aman. Compiler cukup pintar menghitung umur pinjaman.'),
    h('Sekilas Vec dan mengubah setiap elemen'),
    p('`Vec<T>` adalah daftar yang panjangnya bisa berubah (dibahas lengkap di modul 4). `vec![1, 2, 3]` membuatnya, `push(x)` menambah, `len()` panjangnya. Slice `&mut [i32]` adalah pinjaman ubah ke deretan angka, bisa dari array maupun Vec.'),
    kode('iter_mut dan *x', R`fn gandakan(nilai: &mut [i32]) {
    for x in nilai.iter_mut() {
        *x *= 2;
    }
}

let mut data = vec![1, 2, 3];
data.push(4);
gandakan(&mut data);
println!("{:?}", data);
let mut tetap = [10, 20];
gandakan(&mut tetap);
println!("{:?}", tetap);`, '`iter_mut()` memberikan `&mut` ke setiap elemen secara bergiliran; `*x` mengakses nilainya. Fungsi yang sama bisa dipakai untuk Vec dan array.'),
    h('Sekilas closure untuk menghitung'),
    kode('filter dan count', R`let teks = "banana";
let jumlah_a = teks.chars().filter(|&c| c == 'a').count();
println!("{jumlah_a}");
let mut n = 0;
for c in teks.chars() {
    if c == 'a' {
        n += 1;
    }
}
println!("{n}");`, '`|&c| c == \'a\'` adalah **closure**: fungsi kecil tanpa nama, ditulis di antara garis tegak. `filter` menyimpan elemen yang membuat closure bernilai `true`, lalu `count` menghitungnya. Kedua cara di contoh menghasilkan 3; versi loop juga benar. Closure dibahas lengkap di modul 4.'),
    h('Mengganti seluruh isi lewat &mut'),
    kode('*s = nilai_baru', R`fn rapikan(s: &mut String) {
    *s = s.trim().to_lowercase();
}

let mut nama = String::from("  BUDI  ");
rapikan(&mut nama);
println!("[{nama}]");`, '`*s = ...` mengganti seluruh nilai yang dipinjam dengan nilai baru.'),
    gaya(['rs_ptr_arg', 'rs_needless_borrow'], 'Parameter yang hanya membaca teks sebaiknya `&str` (bukan `&String`) dan deretan sebaiknya `&[T]` (bukan `&Vec<T>`), karena lebih umum. Clippy juga menandai `&` yang tidak perlu.', R`fn panjang(s: &String) -> usize {
    s.len()
}`, R`fn panjang(s: &str) -> usize {
    s.len()
}`),
    ...ringkasan('`&x` meminjam baca; `&mut x` meminjam ubah (variabel harus `mut`).', 'Banyak `&` ATAU satu `&mut` pada satu waktu.', '`*r` mengakses nilai di balik referensi.', '`iter_mut()` untuk mengubah setiap elemen; `filter(|..| ...).count()` untuk menghitung.'),
  ],
  'rs-114-slice': [
    ...tujuan('Meminjam sebagian array, Vec, atau teks dengan slice.', 'Menulis rentang slice: `[a..b]`, `[..b]`, `[a..]`, `[..]`.', 'Menulis fungsi yang menerima `&[T]` dan `&str` agar bisa dipakai banyak sumber data.', 'Memakai metode slice: `first`, `last`, `get`, `contains`, `iter`, `split_at`.', 'Menghindari panic saat memotong teks UTF-8.'),
    h('Apa itu slice?'),
    p('Slice adalah **pinjaman ke sebagian** data yang berurutan, tanpa menyalinnya. Bayangkan menandai halaman 10–20 dari sebuah buku dengan stabilo: bukunya tetap satu, kamu hanya menunjuk bagian tertentu. Tipe slice ditulis `&[T]` untuk deretan dan `&str` untuk teks.'),
    kode('Membuat slice', R`let data = [10, 20, 30, 40, 50];
let tengah = &data[1..4];
let awal = &data[..2];
let akhir = &data[3..];
let semua = &data[..];
println!("{:?} {:?} {:?} {:?}", tengah, awal, akhir, semua);`, '`[1..4]` = indeks 1, 2, 3 (ujung kanan tidak termasuk). Bagian yang dihilangkan berarti "dari awal" atau "sampai akhir".'),
    tabel(['Rentang', 'Isi dari `[10, 20, 30, 40, 50]`'], ['`[1..4]`', '`[20, 30, 40]`'], ['`[..2]`', '`[10, 20]`'], ['`[3..]`', '`[40, 50]`'], ['`[..]`', 'semua'], ['`[2..2]`', '`[]` (kosong, sah)']),
    kode('Ditolak saat berjalan: rentang melewati batas', R`let data = [1, 2, 3];
let n = 5;
println!("{:?}", &data[1..n]);`, 'Panic *range end index 5 out of range for slice of length 3*. Bila batas bisa melebihi panjang, hitung dulu dengan `min` atau `saturating_sub`.'),
    h('Metode slice yang aman'),
    kode('first, last, get', R`let v = [3, 8, 1];
println!("{:?} {:?}", v.first(), v.last());
println!("{:?} {:?}", v.get(1), v.get(10));
let kosong: [i32; 0] = [];
println!("{:?}", kosong.first());
println!("{}", v.contains(&8));
let (kiri, kanan) = v.split_at(1);
println!("{:?} {:?}", kiri, kanan);`, '`first`, `last`, dan `get(i)` mengembalikan `Option`: `Some(&nilai)` atau `None`, tidak pernah panic. `split_at(i)` membelah slice menjadi dua.'),
    h('Satu fungsi untuk banyak sumber'),
    kode('Satu fungsi, banyak sumber', R`fn rata(v: &[f64]) -> f64 {
    v.iter().sum::<f64>() / v.len() as f64
}

let array = [1.0, 2.0, 3.0];
let vektor = vec![4.0, 5.0];
println!("{}", rata(&array));
println!("{}", rata(&vektor));
println!("{}", rata(&array[1..]));`, 'Karena parameternya `&[f64]`, fungsi bisa menerima array, Vec, maupun potongannya.'),
    h('Slice teks: &str'),
    kode('Memotong teks', R`let s = String::from("Sibolga Kota");
let depan = &s[..7];
let belakang = &s[8..];
println!("[{depan}] [{belakang}]");
let pertama = s.split_whitespace().next().unwrap_or("");
println!("kata pertama: {pertama}");
println!("{:?}", "".split_whitespace().next());`, 'Indeks pada teks adalah posisi **byte**. `unwrap_or("")` mengambil isi `Some`, atau memakai nilai cadangan `""` bila `None` (misalnya teks kosong).'),
    awas('Memotong teks di tengah huruf multi-byte (é, ñ, emoji) menyebabkan panic *byte index is not a char boundary*. Untuk teks non-ASCII, potong berdasarkan kata atau karakter (`chars().take(n)`), bukan indeks byte.'),
    h('Mengembalikan slice dari fungsi'),
    kode('Hasil meminjam dari masukan', R`fn tanpa_pertama(v: &[i32]) -> &[i32] {
    if v.is_empty() {
        return &[];
    }
    &v[1..]
}

let data = vec![5, 6, 7];
let sisa = tanpa_pertama(&data);
println!("{:?} {:?}", sisa, tanpa_pertama(&[]));`, 'Hasilnya pinjaman ke data milik pemanggil, jadi tidak ada salinan. `&[]` adalah slice kosong. Compiler memastikan `sisa` tidak dipakai setelah `data` dibuang (lifetime, dibahas di modul 6).'),
    h('saturating_sub untuk "n terakhir"'),
    kode('Ambil paling banyak n elemen terakhir', R`let v = [1, 2, 3, 4, 5];
for n in [2, 10] {
    let mulai = v.len().saturating_sub(n);
    println!("{n} terakhir: {:?}", &v[mulai..]);
}`, '`5 - 10` pada `usize` akan overflow (panic). `saturating_sub` berhenti di 0, sehingga rentang tetap sah.'),
    gaya(['rs_ptr_arg'], 'Terima `&[T]` alih-alih `&Vec<T>` dan `&str` alih-alih `&String`.', R`fn jumlah(v: &Vec<i32>) -> i32 {
    v.iter().sum()
}`, R`fn jumlah(v: &[i32]) -> i32 {
    v.iter().sum()
}`),
    ...ringkasan('Slice = pinjaman ke sebagian data: `&v[a..b]`, `&s[a..b]`.', 'Parameter `&[T]` / `&str` menerima array, Vec, String, dan potongannya.', '`first`, `last`, `get` aman (Option); indeks biasa bisa panic.', 'Indeks teks = byte; hati-hati dengan UTF-8.'),
  ],
  'rs-115-borrow-checker': [
    ...tujuan('Membaca pesan error borrow checker dengan tenang dan sistematis.', 'Mengenali lima error ownership/borrowing paling umum beserta perbaikannya.', 'Memahami mengapa fungsi tidak boleh mengembalikan referensi ke variabel lokal.', 'Memakai metode Vec dasar: `push`, `clear`, `len`, indeks.'),
    h('Borrow checker adalah teman'),
    p('Bagian compiler yang memeriksa aturan ownership dan peminjaman disebut **borrow checker**. Pesannya panjang, tetapi strukturnya selalu sama: kode error, lokasi, lalu penjelasan "di sini dipinjam ... di sini dipakai ... di sini dibuang". Bacalah sebagai cerita urutan kejadian.'),
    langkah('Baca baris `error[E....]` untuk jenis masalahnya.', 'Cari tanda `-` dan `^` yang menunjuk tempat pinjaman dibuat dan tempat konflik terjadi.', 'Baca `help:` dan `note:`: sering berisi perbaikan yang tepat.', 'Tanyakan: siapa pemilik nilai ini, siapa yang meminjam, dan kapan pinjaman berakhir?'),
    h('Error 1: memakai nilai setelah dipindahkan (E0382)'),
    kode('Ditolak: nilai sudah dipindahkan', R`let nama = String::from("Ani");
let simpan = nama;
println!("{nama}");`, 'Perbaikan: pinjam (`let simpan = &nama;`) atau salin (`nama.clone()`).'),
    h('Error 2: pinjam ubah saat masih dipinjam baca (E0502)'),
    kode('Ditolak: push saat masih memegang referensi', R`let mut v = vec![1, 2, 3];
let pertama = &v[0];
v.push(4);
println!("{pertama}");`, '`push` bisa memindahkan seluruh isi Vec ke memori baru bila kapasitasnya penuh, sehingga `pertama` akan menunjuk memori lama. Perbaikan: salin nilainya (`let pertama = v[0];`, karena i32 Copy) atau pakai `pertama` sebelum `push`.'),
    kode('Diperbaiki', R`let mut v = vec![1, 2, 3];
let pertama = v[0];
v.push(4);
println!("{pertama} {:?}", v);`),
    h('Error 3: mengembalikan referensi ke variabel lokal (E0106 / E0515)'),
    kode('Ditolak: referensi menggantung', R`fn buat() -> &String {
    let s = String::from("halo");
    &s
}

fn main() {
    println!("{}", buat());
}`, '`s` dibuang saat fungsi selesai, jadi referensinya akan menunjuk ke memori yang sudah dibebaskan. Perbaikan: kembalikan nilainya sendiri (`-> String`, `s`), sehingga kepemilikan pindah ke pemanggil.'),
    h('Error 4: mengubah lewat pinjaman baca (E0596)'),
    kode('Ditolak: lupa &mut', R`fn tambah(v: &Vec<i32>) {
    v.push(1);
}

fn main() {
    let mut data = vec![];
    tambah(&data);
    println!("{:?}", data);
}`, 'Perbaikan: parameter `&mut Vec<i32>` dan panggil dengan `&mut data`.'),
    h('Error 5: dua pinjaman ubah sekaligus (E0499)'),
    kode('Ditolak: dua &mut', R`let mut s = String::from("a");
let x = &mut s;
let y = &mut s;
x.push('b');
y.push('c');`, 'Hanya boleh satu `&mut` pada satu waktu. Perbaikan: selesaikan pemakaian `x` sebelum membuat `y`.'),
    h('Menggandakan isi sendiri'),
    p('Kadang kamu perlu membaca sebuah nilai sambil mengubahnya, misalnya menambahkan teks ke dirinya sendiri. `s.push_str(&s)` ditolak karena `s` dipinjam ubah dan baca bersamaan. Solusinya: buat salinan dulu.'),
    kode('Salin, lalu ubah', R`let mut s = String::from("ab");
let salinan = s.clone();
s.push_str(&salinan);
println!("{s}");`),
    h('Metode Vec yang dipakai di latihan'),
    kode('push, clear, len, indeks', R`let mut v: Vec<i32> = Vec::new();
v.push(10);
v.push(20);
println!("{:?} panjang {} pertama {}", v, v.len(), v[0]);
v.clear();
println!("{:?} kosong? {}", v, v.is_empty());`),
    tabel(['Kode error', 'Arti singkat', 'Perbaikan umum'], ['E0382', 'nilai dipakai setelah dipindahkan', '`&` atau `.clone()`'], ['E0502', 'pinjam ubah saat dipinjam baca', 'urutkan ulang, salin nilai'], ['E0499', 'dua `&mut`', 'selesaikan satu dulu'], ['E0596', 'mengubah lewat `&`', 'ganti `&mut`, variabel `mut`'], ['E0106 / E0515', 'mengembalikan referensi ke lokal', 'kembalikan nilai milik (`String`)']),
    info('Penjelasan lengkap setiap kode error bisa dilihat dengan `rustc --explain E0502` di terminal, atau di doc.rust-lang.org/error_codes.'),
    ...ringkasan('Baca pesan borrow checker sebagai urutan kejadian.', 'Lima error utama: E0382, E0502, E0499, E0596, E0106/E0515.', 'Jangan kembalikan referensi ke variabel lokal; kembalikan nilainya.', 'Untuk membaca sambil mengubah, salin dulu.'),
  ],
  'rs-116-tugas-teks': [
    ...tujuan('Menggabungkan String, &str, peminjaman, dan slice dalam satu tugas.', 'Mengolah teks isian kuesioner: membersihkan, menghitung, mencari kata, mengubah di tempat.'),
    h('Mengumpulkan kata lalu menyambungnya'),
    kode('Merapikan spasi', R`let kata: Vec<&str> = "  Ikan   BAKAR ".split_whitespace().collect();
let rapi = kata.join(" ");
println!("{:?}", kata);
println!("[{rapi}]");
println!("[{}]", rapi.to_lowercase());`, '`collect()` mengumpulkan hasil `split_whitespace` ke `Vec<&str>`. `join(" ")` menyambung semua elemen dengan pemisah satu spasi. Rangkaian ini membuang spasi tepi sekaligus spasi ganda.'),
    h('Mencari kata terpanjang'),
    kode('Simpan kandidat terbaik', R`let teks = "kopi sidikalang dan kopi gayo";
let mut terbaik = "";
for kata in teks.split_whitespace() {
    if kata.chars().count() > terbaik.chars().count() {
        terbaik = kata;
    }
}
println!("{terbaik}");`, 'Hasilnya pinjaman ke bagian teks asli, jadi fungsi bisa mengembalikan `&str`. Pakai `>` agar kata pertama menang bila seri, dan hitung panjang dengan `chars().count()` agar huruf beraksen dihitung benar.'),
    h('Mengubah huruf pertama di tempat'),
    kode('chars, as_str, dan to_uppercase', R`let mut s = String::from("sibolga");
let mut c = s.chars();
if let Some(awal) = c.next() {
    let besar: String = awal.to_uppercase().collect();
    s = besar + c.as_str();
}
println!("{s}");`, 'Setelah `c.next()` mengambil huruf pertama, `c.as_str()` adalah sisa teksnya. `to_uppercase()` pada `char` menghasilkan beberapa karakter (huruf tertentu menjadi dua huruf saat dikapitalkan), sehingga perlu `collect()` menjadi `String`. Di dalam fungsi dengan parameter `&mut String`, tulis `*s = ...`.'),
    awas('Hati-hati dengan teks kosong: `next()` menghasilkan `None`, jadi blok `if let` tidak dijalankan dan teks tetap kosong.'),
    gaya(['rs_rustfmt', 'rs_ptr_arg'], 'Parameter baca memakai `&str`, parameter ubah memakai `&mut String`. Rapikan dengan rustfmt sebelum mengumpulkan.'),
    ...ringkasan('`split_whitespace().collect::<Vec<_>>().join(" ")` merapikan spasi.', 'Kembalikan `&str` bila hasilnya bagian dari masukan.', 'Ubah di tempat dengan `*s = ...` lewat `&mut String`.'),
  ],
};

