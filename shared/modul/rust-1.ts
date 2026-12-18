/** Modul Belajar Rust — Level 1 (Pemula), modul 1: langkah pertama. */
import { R, awas, contoh, gaya, h, info, kode, kodeMentah, langkah, p, poin, ringkasan, tabel, teks, tujuan } from './penjelasan/bantu.ts';
import { modul } from './tipe.ts';

const CARA_LATIHAN = 'Boleh menambahkan `fn main() { ... }` untuk mencoba-coba: Tempa menjalankannya lebih dulu dan menampilkan hasil `println!` di panel Output, lalu menjalankan test.';

export const RS_FONDASI = modul({
  id: 'rs-fondasi', bahasa: 'rust', level: 1, track: 'fondasi',
  judul: 'Langkah pertama di Rust',
  ringkas: 'Mengenal Rust dari nol: struktur program dan cara mencoba kode, variable secara lengkap, operator, data type, function dan expression, control flow, tuple dan array, latihan campuran, ditutup tugas kalkulator BMI.',
  ujian: [
    { tanya: 'Apa yang terjadi bila kamu menulis `let x = 5;` lalu `x = 6;`?', opsi: ['Program berjalan dan mencetak 6', 'Gagal compile: x tidak mut', 'x diam-diam tetap bernilai 5 tanpa warning', 'Program terkompilasi tetapi panic saat dijalankan'], jawab: 1, alasan: 'Variable Rust tidak bisa diubah (immutable) secara bawaan. Untuk mengubahnya, deklarasikan `let mut x = 5;`.' },
    { tanya: 'Di mana statement `let x = 5;` boleh ditulis?', opsi: ['Di mana saja dalam file, termasuk di luar function', 'Hanya di dalam function', 'Hanya di dalam fn main', 'Hanya setelah baris use'], jawab: 1, alasan: 'Di tingkat atas file hanya boleh ada item (fn, struct, const, use, ...). `let`, `println!`, `if`, `for` harus berada di dalam function mana pun.' },
    { tanya: 'Macro mana yang menghasilkan String tanpa mencetak apa pun?', opsi: ['`println!`', '`print!`', '`format!`', '`eprintln!`'], jawab: 2, alasan: '`format!` bekerja seperti `println!` tetapi mengembalikan `String`, bukan mencetak ke layar.' },
    { tanya: 'Apa nilai yang dikembalikan function ini?', kode: 'fn f() -> i32 {\n    let a = 3;\n    a * 2\n}', opsi: ['Tidak ada, karena tidak ada `return`', '6', '3', 'Error: kurang titik koma'], jawab: 1, alasan: 'Baris terakhir tanpa titik koma adalah expression yang menjadi return value function.' },
    { tanya: 'Mengapa `a * 2;` (dengan titik koma) di akhir function yang mengembalikan `i32` menyebabkan error?', opsi: ['Titik koma membuang nilainya menjadi `()`', 'Perkalian tidak boleh berada di baris terakhir sebuah function', 'Karena variable `a` belum dideklarasikan dengan `mut`', 'Rust melarang perkalian integer dengan literal'], jawab: 0, alasan: 'Titik koma membuang nilai expression. Function lalu "mengembalikan" unit `()`, yang tidak cocok dengan `i32`.' },
    { tanya: 'Type apa yang dipakai Rust untuk integer bila tidak ditulis?', opsi: ['`i64`', '`u32`', '`i32`', '`isize`'], jawab: 2, alasan: 'Literal integer tanpa anotasi ber-type `i32`; literal desimal ber-type `f64`.' },
    { tanya: 'Apa hasil `7 / 2` bila keduanya ber-type `i32`?', opsi: ['3.5', '4', '3', 'Error compile'], jawab: 2, alasan: 'Pembagian integer membuang bagian pecahan (dibulatkan ke arah nol). Untuk 3.5, ubah ke `f64` lebih dulu.' },
    { tanya: 'Apa hasil `17 % 5`?', opsi: ['3', '2', '3.4', '12'], jawab: 1, alasan: '`%` menghasilkan remainder: 17 = 3 × 5 + 2.' },
    { tanya: '`200u8.saturating_add(100)` menghasilkan…', opsi: ['300', '44', '255', 'panic'], jawab: 2, alasan: '`saturating_add` berhenti di batas maksimum type. `u8` maksimal 255.' },
    { tanya: 'Shadowing adalah…', opsi: ['`let` lagi dengan nama yang sama', 'Mengubah nilai variable `mut` tanpa menulis `let`', 'Menyembunyikan function agar tidak bisa dipanggil modul lain', 'Meng-copy variable dari stack ke heap secara otomatis'], jawab: 0, alasan: '`let x = x.trim();` membuat variable baru bernama x; type-nya pun boleh berbeda dari yang lama.' },
    { tanya: 'Variable yang dibuat di dalam block `{ ... }` …', opsi: ['Hilang setelah block selesai', 'Tetap bisa dipakai di seluruh function', 'Otomatis menjadi constant', 'Dipindah ke fn main'], jawab: 0, alasan: 'Scope variable berakhir di kurung kurawal penutup block-nya.' },
    { tanya: 'Mengapa compiler memberi warning untuk `let hasil = 10;` yang tidak pernah dipakai, dan bagaimana membungkamnya bila memang disengaja?', opsi: ['Unused variable; beri awalan garis bawah: `_hasil`', 'Variable harus mut; tambahkan mut', 'Type harus ditulis; tulis `: i32`', 'Tidak ada warning'], jawab: 0, alasan: 'Awalan `_` menandai variable yang sengaja tidak dipakai.' },
    { tanya: 'Loop mana yang bisa mengembalikan nilai lewat `break nilai`?', opsi: ['`for`', '`while`', '`loop`', 'Ketiganya'], jawab: 2, alasan: 'Hanya `loop` yang bisa menghasilkan nilai dengan `break nilai;`.' },
    { tanya: 'Range `1..=5` berisi…', opsi: ['1, 2, 3, 4', '1, 2, 3, 4, 5', '0 sampai 5', '2, 3, 4, 5'], jawab: 1, alasan: '`..=` inklusif di kedua ujung; `1..5` berhenti sebelum 5.' },
    { tanya: 'Bagaimana mengakses element kedua tuple `t = (10, "dua", 3.0)`?', opsi: ['`t[1]`', '`t.1`', '`t.get(1)`', '`t(1)`'], jawab: 1, alasan: 'Element tuple diakses dengan titik dan index: `t.0`, `t.1`, `t.2`.' },
    { tanya: 'Menurut Rust Style Guide, nama function ditulis…', opsi: ['`HitungTotal`', '`hitungTotal`', '`hitung_total`', '`HITUNG_TOTAL`'], jawab: 2, alasan: 'Function, method, dan variable memakai snake_case. UpperCamelCase untuk type, SCREAMING_SNAKE_CASE untuk constant.' },
  ],
}, [
  {
    id: 'rs-101-halo', minutes: 30,
    title: 'Halo, Rust! Struktur program, println! & format!',
    kasus: 'Kamu baru mulai belajar Rust dan ingin menyapa dunia. Karena Tempa menilai kode lewat test, kamu akan menulis function yang mengembalikan teks sapaan, bukan sekadar mencetaknya.',
    brief: ['`sapa(nama: &str) -> String` mengembalikan `"Halo, Ani! Selamat belajar Rust."` untuk nama `"Ani"`.', '`kartu(nama: &str, umur: u32) -> String` mengembalikan `"Nama: Ani | Umur: 20 tahun"`.', 'Gunakan macro `format!`.', CARA_LATIHAN],
    hints: ['[[format!("Halo, {}! ...", nama)]] atau [[format!("Halo, {nama}! ...")]]', 'Baris terakhir function tanpa titik koma = return value.'],
    materi: [
      ...tujuan('Mengenal apa itu Rust dan mengapa banyak dipakai.', 'Memahami cara mencoba kode dan cara kerja latihan di Tempa.', 'Membaca struktur program Rust: item, function `main`, kurung kurawal, titik koma.', 'Mencetak teks dengan `println!` / `print!` dan menyusun teks dengan `format!`, termasuk format angka.', 'Menulis comment dan membaca pesan error compiler.', 'Menulis function pertama dengan parameter dan return value.'),
      h('Apa itu Rust?'),
      p('Rust adalah bahasa pemrograman yang **cepat seperti C/C++** tetapi **aman dari banyak bug memori** yang sering membuat program C crash. Rahasianya: compiler Rust sangat teliti. Ia memeriksa kodemu sebelum dijalankan dan menolak kode yang berpotensi berbahaya. Karena itu belajar Rust terasa "banyak dimarahi compiler" di awal, tetapi program yang lolos compile biasanya jauh lebih andal.'),
      tabel(['', 'Python', 'Rust'], ['Cara dijalankan', 'ditafsirkan baris demi baris', 'di-compile dulu menjadi program mesin'], ['Data type', 'dicek saat runtime', 'dicek saat compile time'], ['Kecepatan', 'sedang', 'sangat cepat'], ['Manajemen memori', 'otomatis (garbage collector)', 'otomatis lewat aturan ownership, tanpa garbage collector'], ['Dipakai untuk', 'data science, skrip, web', 'sistem, web backend berperforma tinggi, CLI, WebAssembly, alat data (Polars)']),
      h('Cara mencoba kode di Tempa'),
      p('Setiap contoh kode di halaman materi ini punya tombol **Jalankan**. Tekan tombol itu: contoh dibuka di editor kecil sebagai program utuh (lengkap dengan `fn main`), di-compile di Rust Playground resmi, lalu hasil `println!` tampil di bawahnya. Kamu bebas mengubah kodenya dan menjalankannya lagi. Cara belajar terbaik: **ubah sedikit, jalankan, amati, ulangi**.'),
      p('Di tab **Latihan**, kamu menulis function yang diminta, lalu Tempa memanggil function-mu lewat test. Kamu juga boleh menulis `fn main() { ... }` sendiri di editor latihan untuk mencoba-coba; Tempa menjalankannya lebih dulu dan menampilkan output-nya di panel Output, baru kemudian menjalankan test.'),
      h('Program Rust paling sederhana'),
      kode('main.rs', R`fn main() {
    println!("Halo, dunia!");
}`),
      langkah('`fn` artinya "function" (function). `main` adalah function khusus: titik awal program. Saat program dijalankan, Rust memanggil `main`.', '`()` setelah nama function adalah daftar parameter (di sini kosong).', 'Kurung kurawal `{ }` membungkus function body.', '`println!` mencetak teks lalu pindah baris. Tanda seru `!` berarti ini **macro**, bukan function biasa. Macro adalah kode yang "menulis kode" saat compile time; untuk sekarang anggap saja perintah khusus.', 'Setiap statement diakhiri titik koma `;`.'),
      h('Aturan penting: kode harus berada di dalam function'),
      p('Di Python, kamu bisa menulis `print("halo")` langsung di file. Di Rust **tidak bisa**. Di tingkat atas file (di luar semua kurung kurawal) hanya boleh ada **item**: definisi function (`fn`), constant (`const`), struct, enum, `use`, dan sejenisnya. Statement seperti `let`, `println!`, `if`, `for` harus berada **di dalam sebuah function**.'),
      kodeMentah('Ditolak: statement di luar function', R`let nama = "Ani";
println!("{}", nama);

fn main() {}`, 'Contoh ini sengaja salah agar kamu mengenali pesannya: compiler menulis *expected item, found keyword `let`*. Tempa juga menambahkan petunjuk berbahasa Indonesia. Perbaikannya: pindahkan kedua baris itu ke dalam `fn main() { ... }`.'),
      kode('Benar: di dalam fn main', R`fn main() {
    let nama = "Ani";
    println!("{}", nama);
}`),
      h('Komentar'),
      kode('Tiga jenis comment', R`// Komentar satu baris: diabaikan compiler.

/* Komentar blok:
   bisa beberapa baris. */

/// Komentar dokumentasi: menjelaskan item di bawahnya.
fn luas(p: u32, l: u32) -> u32 {
    p * l // komentar juga boleh di akhir baris
}

fn main() {
    println!("{}", luas(4, 3));
}`, 'Comment `///` dipakai alat `cargo doc` untuk membuat dokumentasi HTML. Tulis comment untuk menjelaskan **mengapa**, bukan mengulang apa yang sudah jelas dari kodenya.'),
      h('Mencetak: println!, print!, eprintln!'),
      kode('Perbedaan tiga macro cetak', R`fn main() {
    print!("Satu ");
    print!("baris ");
    println!("selesai.");
    println!("Baris baru.");
    println!();
    eprintln!("Pesan error ke stderr");
}`, '`print!` tidak pindah baris, `println!` pindah baris, `println!()` kosong mencetak baris kosong. `eprintln!` menulis ke *standard error* (dipakai untuk pesan kesalahan).'),
      h('Placeholder {} dan format!'),
      kode('Menyisipkan nilai', R`fn main() {
    let nama = "Ani";
    let umur = 20;
    println!("{} berumur {} tahun", nama, umur);
    println!("{nama} berumur {umur} tahun");
    println!("{0} suka {1}, {1} disukai {0}", "Ani", "kopi");
    let teks = format!("{nama}-{umur}");
    println!("{teks}");
}`, 'Setiap `{}` diganti nilai berikutnya secara berurutan. Sejak Rust 2021 kamu juga bisa menulis nama variable langsung di dalam kurung kurawal. `{0}` dan `{1}` memilih argument berdasarkan nomor. `format!` sama persis dengan `println!`, tetapi hasilnya disimpan sebagai `String`, tidak dicetak.'),
      tabel(['Penulisan', 'Arti', 'Contoh hasil'], ['`{}`', 'tampilan biasa', '`3.14159`'], ['`{:.2}`', '2 angka di belakang koma', '`3.14`'], ['`{:5}`', 'lebar minimal 5, rata kanan untuk angka', '`   42`'], ['`{:<5}` / `{:>5}` / `{:^5}`', 'rata kiri / kanan / tengah', '`ab   `'], ['`{:05}`', 'isi nol di depan', '`00042`'], ['`{:?}`', 'tampilan debug (untuk programmer)', '`"Ani"` (dengan tanda kutip)'], ['`{{` dan `}}`', 'mencetak kurung kurawal itu sendiri', '`{`']),
      kode('Mencoba format angka', R`fn main() {
    let pi = 3.14159;
    let nilai = 42;
    println!("[{pi:.2}]");
    println!("[{nilai:5}]");
    println!("[{nilai:<5}]");
    println!("[{nilai:05}]");
    println!("[{:?}]", "Ani");
    println!("{{ ini kurung kurawal }}");
}`),
      h('Function dengan parameter dan return value'),
      kode('Anatomi function', R`fn luas(panjang: u32, lebar: u32) -> u32 {
    panjang * lebar
}

fn main() {
    let hasil = luas(4, 3);
    println!("Luas: {hasil}");
}`),
      poin('`panjang: u32` artinya parameter bernama `panjang` ber-type `u32` (integer tanpa tanda). Di Rust, **type parameter wajib ditulis**.', '`-> u32` menyatakan type nilai yang dikembalikan. Function tanpa `->` tidak mengembalikan nilai apa pun.', 'Baris terakhir `panjang * lebar` **tanpa titik koma** adalah nilai yang dikembalikan. Ini salah satu ciri khas Rust.', 'Function dipanggil dengan namanya dan argument di dalam kurung: `luas(4, 3)`. Urutan definisi function di file tidak penting.'),
      h('&str dan String (perkenalan singkat)'),
      p('Rust punya dua jenis teks utama. `&str` ("string slice") adalah teks yang di-borrow, misalnya literal `"Ani"`. `String` adalah teks milik sendiri yang bisa bertambah panjang. Function yang **menerima** teks biasanya memakai `&str`, sedangkan function yang **membuat** teks baru mengembalikan `String`. `format!` selalu menghasilkan `String`. Detailnya dibahas di modul Ownership.'),
      kode('Menerima &str, mengembalikan String', R`fn salam(nama: &str) -> String {
    format!("Selamat pagi, {nama}")
}

fn main() {
    let s = salam("Budi");
    println!("{s}");
}`),
      h('todo!(): penanda belum selesai'),
      p('Di kode awal latihan kamu akan melihat `todo!()`. Macro ini artinya "belum dikerjakan": kode tetap bisa di-compile, tetapi bila function itu dipanggil, program **panic** dengan pesan *not yet implemented*. Ganti `todo!()` dengan jawabanmu.'),
      h('Membaca pesan error compiler'),
      teks('Contoh pesan compiler', R`error[E0308]: mismatched types
 --> baris 2:5
  |
1 | fn dua() -> i32 {
  |             --- expected 'i32' because of return type
2 |     2;
  |     ^^ help: remove this semicolon`, 'Baca dari baris pertama: jenis error dan kodenya (E0308), lalu lokasinya (baris 2 kolom 5), lalu tanda `^` yang menunjuk bagian bermasalah, dan sering ada `help:` berisi saran perbaikan. Compiler Rust terkenal dengan pesan error yang membantu, jadi biasakan membacanya dengan teliti.'),
      h('Menjalankan di komputer sendiri'),
      p('Pasang Rust dari rustup.rs. Lalu buat proyek dengan **Cargo**, alat bawaan Rust untuk membuat proyek, mengunduh library (crate), meng-compile, dan menjalankan test.'),
      teks('Terminal', R`cargo new halo_rust
cd halo_rust
cargo run`, '`cargo new` membuat folder berisi `Cargo.toml` (daftar informasi proyek) dan `src/main.rs`. `cargo run` meng-compile lalu menjalankan. `cargo check` hanya memeriksa tanpa membuat program (lebih cepat), `cargo fmt` merapikan kode, `cargo clippy` memberi saran perbaikan.'),
      gaya(['rs_nama_fungsi', 'rs_rustfmt'], 'Nama function dan variable memakai snake_case. Format kode dirapikan otomatis oleh rustfmt; di Tempa, catatan rustfmt muncul di panel hasil dan bisa diperbaiki dengan satu tombol.', R`fn SapaPengguna(Nama:&str)->String{
format!("Halo {}",Nama)
}`, R`fn sapa_pengguna(nama: &str) -> String {
    format!("Halo {nama}")
}`),
      ...ringkasan('Di luar function hanya boleh ada item; `let`, `println!`, `if` ditulis di dalam function.', '`fn main()` = titik awal program. Di Tempa, contoh materi bisa dijalankan dan `fn main` di editor latihan ikut dijalankan.', '`println!` mencetak, `format!` menghasilkan `String`; `{:.2}`, `{:5}`, `{:?}` mengatur tampilan.', 'Type parameter wajib ditulis; `-> Tipe` untuk return value; expression terakhir tanpa titik koma = return value.', '`todo!()` = belum dikerjakan; baca pesan error dari atas.'),
    ],
    panduan: [
      h('Function 1: sapa(nama: &str) -> String'),
      contoh(['`sapa("Ani")`', '`"Halo, Ani! Selamat belajar Rust."`'], ['`sapa("Budi")`', '`"Halo, Budi! Selamat belajar Rust."`']),
      langkah('Hapus `todo!()` di function body.', 'Tulis `format!(...)` dengan teks persis seperti contoh, dan `{}` (atau `{nama}`) di posisi nama.', 'Jangan beri titik koma setelah `format!(...)` karena itulah return value-nya.'),
      awas('Perhatikan tanda baca: koma setelah "Halo", tanda seru setelah nama, dan titik di akhir kalimat.'),
      h('Function 2: kartu(nama: &str, umur: u32) -> String'),
      contoh(['`kartu("Ani", 20)`', '`"Nama: Ani | Umur: 20 tahun"`']),
      langkah('Satu `format!` dengan dua placeholder.', 'Spasi di sekitar `|` harus ada.'),
      h('Mau melihat hasilnya dulu?'),
      kode('Tambahkan di editor latihan (opsional)', R`fn main() {
    println!("{}", sapa("Ani"));
    println!("{}", kartu("Ani", 20));
}

fn sapa(nama: &str) -> String {
    format!("Halo, {nama}!")
}

fn kartu(nama: &str, umur: u32) -> String {
    format!("{nama} {umur}")
}`, 'Di latihan, `fn main` ini dijalankan lebih dulu, dan output-nya muncul di panel Output. Contoh di sini sengaja belum lengkap: sesuaikan teksnya sampai sama persis dengan yang diminta.'),
      info('Tekan "Jalankan test". Bila compile gagal, pesan compiler muncul dengan nomor baris kodemu dan petunjuk singkat. Baca dari baris yang diawali `error`.'),
    ],
    starter: R`fn sapa(nama: &str) -> String {
    todo!()
}

fn kartu(nama: &str, umur: u32) -> String {
    todo!()
}
`,
    ref: R`fn sapa(nama: &str) -> String {
    format!("Halo, {nama}! Selamat belajar Rust.")
}

fn kartu(nama: &str, umur: u32) -> String {
    format!("Nama: {nama} | Umur: {umur} tahun")
}
`,
    tests: R`tes! {
    "Sapaan untuk Ani" => { assert_eq!(sapa("Ani"), "Halo, Ani! Selamat belajar Rust."); }
    "Sapaan untuk nama lain" => { assert_eq!(sapa("Budi Santoso"), "Halo, Budi Santoso! Selamat belajar Rust."); }
    "Kartu identitas" => { assert_eq!(kartu("Ani", 20), "Nama: Ani | Umur: 20 tahun"); }
    "Kartu dengan umur 0" => { assert_eq!(kartu("Bayi", 0), "Nama: Bayi | Umur: 0 tahun"); }
}`,
  },
  {
    id: 'rs-102-variabel', minutes: 40,
    title: 'Variable secara lengkap: let, type, mut, shadowing, scope & const',
    kasus: 'Kamu menghitung gaji petugas dengan bonus, panjang isian setelah spasi dibuang, harga setelah pajak, dan menukar dua nilai. Di Rust, cara kamu mendeklarasikan variable menentukan apakah nilainya boleh berubah, apa type-nya, dan sampai kapan ia hidup.',
    brief: ['`tambah_bonus(gaji: u32, persen: u32) -> u32`: gaji ditambah `gaji * persen / 100`. Gunakan variable `mut`.', '`panjang_bersih(teks: &str) -> usize`: panjang teks setelah spasi di awal/akhir dibuang. Gunakan shadowing (`let teks = teks.trim();`).', 'Buat constant `TARIF_PAJAK: f64 = 0.11` dan function `harga_dengan_pajak(harga: f64) -> f64`.', '`hitung_mundur(mulai: u32) -> String`: mulai dari `mulai`, kurangi 1 terus sampai 0 dengan variable `mut` dan `while`, susun teks seperti `"3 2 1 0"`.', CARA_LATIHAN],
    hints: ['[[let mut total = gaji; total += gaji * persen / 100;]]', '[[const TARIF_PAJAK: f64 = 0.11;]] di luar function', '[[harga * (1.0 + TARIF_PAJAK)]]', 'Untuk menyambung teks: [[let mut hasil = String::new(); hasil += &format!("{n} ");]] lalu [[hasil.trim_end().to_string()]]'],
    materi: [
      ...tujuan('Membuat variable dengan `let` dan memahami cara Rust menebak type-nya.', 'Menulis type secara eksplisit (type annotation) dan tahu kapan wajib.', 'Memahami mengapa variable Rust tidak bisa diubah secara bawaan, dan kapan memakai `mut`.', 'Membedakan declaration dan assignment, termasuk declaration tertunda.', 'Memakai shadowing untuk mengubah bentuk data.', 'Memahami scope: sampai kapan variable hidup.', 'Membuat constant dengan `const` dan mengenal `static`.', 'Mengenali dan memperbaiki error variable yang paling sering muncul.'),
      h('Apa itu variable?'),
      p('Variable adalah **nama** yang menempel pada sebuah **nilai**, supaya nilai itu bisa dipakai lagi. Di Rust, variable dibuat dengan keyword `let`, lalu nama, tanda `=`, nilainya, dan titik koma.'),
      kode('Membuat dan memakai variable', R`fn main() {
    let nama = "Ani";
    let umur = 20;
    let tinggi = 1.62;
    let aktif = true;
    println!("{nama}, {umur} tahun, tinggi {tinggi} m, aktif: {aktif}");
}`, 'Ingat: semua baris ini berada di **dalam** `fn main`. Tekan Jalankan, lalu coba ganti nilainya.'),
      h('Type inference dan type annotation'),
      p('Setiap variable Rust punya type yang tetap. Biasanya kamu tidak perlu menuliskannya karena compiler **menebak** (inferensi) dari nilainya: `20` menjadi `i32`, `1.62` menjadi `f64`, `true` menjadi `bool`, `"Ani"` menjadi `&str`. Bila ingin type lain, tulis **type annotation** setelah nama dengan titik dua.'),
      kode('Type annotation', R`fn main() {
    let umur: u8 = 20;
    let gaji: u64 = 4_500_000;
    let suhu: f32 = 28.5;
    let inisial: char = 'A';
    let jumlah = 10u32;
    println!("{umur} {gaji} {suhu} {inisial} {jumlah}");
}`, '`let umur: u8 = 20;` dibaca "umur ber-type u8 bernilai 20". Garis bawah `4_500_000` hanya pemisah ribuan agar mudah dibaca. Akhiran `10u32` adalah cara lain menulis type langsung pada angka.'),
      p('Ada situasi di mana anotasi **wajib**, yaitu ketika compiler tidak bisa menebak. Contoh paling umum: mengubah teks menjadi angka dengan `parse`, karena teks bisa diubah ke banyak type angka.'),
      kode('Anotasi wajib untuk parse', R`fn main() {
    let umur: u32 = "34".parse().unwrap();
    println!("tahun depan umurnya {}", umur + 1);
}`, '`parse()` mencoba mengubah teks menjadi angka; `unwrap()` mengambil hasilnya (dan panic bila teksnya bukan angka). Detail penanganan error dibahas di modul berikutnya. Coba hapus `: u32` lalu jalankan: compiler meminta kamu menyebut type-nya (*type annotations needed*).'),
      h('Aturan nama variable'),
      tabel(['Aturan', 'Boleh', 'Tidak boleh'], ['Huruf, angka, garis bawah; tidak diawali angka', '`nilai_1`, `_sementara`', '`1nilai`, `nilai-1`'], ['Huruf besar/kecil dibedakan', '`total` dan `Total` adalah dua nama berbeda', ''], ['Bukan keyword Rust', '`tipe`, `jenis`', '`type`, `fn`, `let`, `match`'], ['Gaya resmi: snake_case', '`total_gaji`', '`totalGaji`, `TotalGaji` (diberi warning)']),
      h('let: variable yang tidak bisa diubah'),
      p('Di Python, variable bisa diubah kapan saja. Di Rust, `let x = 5;` membuat variable yang **immutable** (tidak bisa diubah). Ini bukan untuk menyusahkan: bila sebuah nilai tidak boleh berubah, kamu dan compiler sama-sama yakin nilainya tetap sama di seluruh function, sehingga bug karena "nilai berubah diam-diam" berkurang.'),
      kode('Ditolak: mengubah variable tanpa mut', R`fn main() {
    let gaji = 4_000_000;
    gaji = 4_500_000;
    println!("{gaji}");
}`, 'Error: *cannot assign twice to immutable variable `gaji`*. Compiler bahkan menyarankan perbaikannya: tambahkan `mut`.'),
      h('let mut: variable yang boleh berubah'),
      kode('Penjumlah', R`fn main() {
    let mut total = 0;
    println!("awal: {total}");
    total += 10;
    total += 5;
    total = total * 2;
    println!("akhir: {total}");
}`, 'Hasil akhir 30. `total += 10` adalah singkatan `total = total + 10`. Perhatikan: setelah dibuat, variable diubah **tanpa** `let` lagi (ini disebut **assignment**, *assignment*).'),
      awas('`mut` hanya mengizinkan nilai berubah, **bukan type**. `let mut x = 5; x = "lima";` tetap ditolak karena `x` ber-type angka.'),
      h('Declaration vs assignment, dan declaration tertunda'),
      p('`let x = 5;` adalah **declaration** (membuat variable baru). `x = 6;` adalah **assignment** (mengubah variable yang sudah ada, butuh `mut`). Rust juga mengizinkan membuat variable dulu dan mengisinya belakangan, asalkan setiap path program mengisinya tepat sekali sebelum dipakai.'),
      kode('Declaration tertunda', R`fn main() {
    let nilai = 82;
    let predikat: &str;
    if nilai >= 75 {
        predikat = "lulus";
    } else {
        predikat = "remedial";
    }
    println!("{predikat}");
}`, 'Variable `predikat` tidak perlu `mut` karena diisi sekali saja. Bila salah satu branch lupa mengisinya, compiler menolak dengan error *used binding `predikat` isn\'t initialized*. Rust tidak pernah membiarkan kamu membaca variable yang belum berisi.'),
      h('Shadowing: nama sama, variable baru'),
      p('Shadowing berarti menulis `let` lagi dengan nama yang sama. Variable lama "tertutup bayangan" oleh variable baru. Berbeda dengan `mut`, shadowing boleh mengganti **type**. Sangat berguna saat membersihkan data bertahap.'),
      kode('Shadowing bertahap', R`fn main() {
    let umur = "  34  ";
    let umur = umur.trim();
    let umur: u32 = umur.parse().unwrap();
    println!("umur + 1 = {}", umur + 1);
}`, 'Tiga variable bernama `umur`: teks mentah (`&str`), teks bersih (`&str`), lalu angka (`u32`). Tanpa shadowing kamu harus membuat nama `umur_mentah`, `umur_bersih`, `umur_angka`. `trim()` membuang spasi di awal dan akhir teks.'),
      tabel(['', '`let mut`', 'Shadowing `let` lagi'], ['Mengubah nilai', 'ya', 'ya (membuat variable baru)'], ['Mengubah type', 'tidak', 'ya'], ['Variable lama', 'yang sama, diubah', 'tertutup, tidak bisa dipakai lagi (dalam scope itu)'], ['Cocok untuk', 'penjumlah, penghitung dalam loop', 'membersihkan / mengonversi data bertahap']),
      h('Scope: sampai kapan variable hidup?'),
      p('Variable hidup sejak baris `let` sampai kurung kurawal `}` yang menutup **block** tempat ia dibuat. Block bisa berupa function body, badan `if`/`for`, atau block `{ }` biasa. Di luar block-nya, nama itu tidak dikenal.'),
      kode('Scope dan shadowing di dalam block', R`fn main() {
    let x = 1;
    {
        let y = 10;
        let x = x + y;
        println!("di dalam blok: x = {x}, y = {y}");
    }
    println!("di luar blok: x = {x}");
}`, 'Di dalam block, `x` baru (11) menutupi `x` lama. Setelah block selesai, `x` baru dan `y` hilang, dan `x` lama (1) terlihat lagi. Coba tambahkan `println!("{y}");` di luar block: compiler menolak dengan *cannot find value `y` in this scope*.'),
      h('Variable yang tidak dipakai'),
      kode('Warning unused variable', R`fn main() {
    let hasil = 10;
    let _cadangan = 20;
    println!("selesai");
}`, 'Compiler memberi **warning** (bukan error) *unused variable: `hasil`*. Program tetap jalan. Bila memang sengaja tidak dipakai, beri awalan garis bawah seperti `_cadangan`, maka warning-nya hilang.'),
      h('const: constant'),
      p('Constant adalah nilai tetap yang diketahui saat compile time, misalnya tarif pajak atau batas umur. Constant **wajib** diberi type, ditulis HURUF_BESAR, tidak bisa `mut`, dan biasanya diletakkan **di luar function** (di tingkat atas file) agar bisa dipakai semua function. Inilah satu-satunya "nilai" yang boleh ditulis di luar function.'),
      kode('Konstanta', R`const BATAS_LANSIA: u32 = 65;
const TARIF_PAJAK: f64 = 0.11;
const DETIK_PER_JAM: u32 = 60 * 60;

fn main() {
    let harga = 200_000.0;
    println!("pajak: {}", harga * TARIF_PAJAK);
    println!("batas lansia: {BATAS_LANSIA}, detik per jam: {DETIK_PER_JAM}");
}`, 'Nilai constant boleh berupa perhitungan sederhana yang bisa dihitung saat compile time, seperti `60 * 60`.'),
      tabel(['', '`let`', '`let mut`', '`const`'], ['Bisa diubah', 'tidak', 'ya', 'tidak'], ['Type wajib ditulis', 'tidak (ditebak)', 'tidak (ditebak)', 'ya'], ['Boleh di luar function', 'tidak', 'tidak', 'ya'], ['Nilai dari perhitungan saat runtime', 'ya', 'ya', 'tidak, harus diketahui saat compile time'], ['Gaya nama', 'snake_case', 'snake_case', 'SCREAMING_SNAKE_CASE']),
      info('Ada juga `static`, mirip `const` tetapi punya satu lokasi memori tetap selama program berjalan. Untuk pemula, pakai `const`; `static` dibahas di modul concurrency.'),
      h('Error variable yang paling sering'),
      tabel(['Pesan compiler', 'Artinya', 'Perbaikan'], ['*expected item, found keyword `let`*', '`let` ditulis di luar function', 'pindahkan ke dalam `fn main() { }` atau function lain'], ['*cannot assign twice to immutable variable*', 'mengubah variable tanpa `mut`', '`let mut x = ...`'], ['*cannot find value `x` in this scope*', 'salah ketik, belum dibuat, atau di luar scope', 'cek ejaan dan posisi `let`'], ['*mismatched types*', 'nilai baru beda type', 'pakai shadowing atau conversion'], ['*type annotations needed*', 'compiler tidak bisa menebak type', 'tulis `let x: Tipe = ...`'], ['*used binding `x` isn\'t initialized*', 'variable dipakai sebelum diisi', 'isi di semua branch sebelum dipakai']),
      gaya(['rs_konstanta', 'rs_nama_fungsi'], 'Constant SCREAMING_SNAKE_CASE; variable dan function snake_case. Bila dilanggar, compiler Rust sendiri memberi warning `non_upper_case_globals` atau `non_snake_case`.', R`const tarifPajak: f64 = 0.11;

fn main() {
    let TotalGaji = 0;
}`, R`const TARIF_PAJAK: f64 = 0.11;

fn main() {
    let total_gaji = 0;
}`),
      ...ringkasan('`let nama = nilai;` di dalam function; type ditebak, atau tulis `let nama: Tipe = nilai;`.', '`let` = tidak bisa diubah; `let mut` = boleh diubah (type tetap).', 'Assignment `x = ...` hanya untuk variable `mut`; declaration tertunda boleh asal diisi sekali.', 'Shadowing (`let` dengan nama sama) membuat variable baru, boleh berbeda type.', 'Variable hidup sampai `}` penutup block-nya.', '`const NAMA: Tipe = nilai;` di luar function, type wajib.'),
    ],
    panduan: [
      h('Function 1: tambah_bonus(gaji, persen)'),
      contoh(['`tambah_bonus(4_000_000, 10)`', '`4_400_000`'], ['`tambah_bonus(1000, 0)`', '`1000`']),
      langkah('Buat `let mut total = gaji;`.', 'Tambahkan bonus: `total += gaji * persen / 100;`.', 'Kembalikan `total` di baris terakhir tanpa titik koma.'),
      awas('Urutan operasi penting untuk integer: `gaji * persen / 100` mengalikan dulu baru membagi. `gaji * (persen / 100)` akan menghasilkan 0 karena `10 / 100` = 0 pada integer.'),
      h('Function 2: panjang_bersih(teks)'),
      contoh(['`"  Sibolga  "`', '`7`'], ['`"   "`', '`0`']),
      langkah('`let teks = teks.trim();` (shadowing).', 'Kembalikan `teks.len()`. Type `usize` adalah integer untuk ukuran/index.'),
      h('Constant dan function 3: harga_dengan_pajak(harga)'),
      contoh(['`harga_dengan_pajak(100.0)`', '`111.0` (kurang lebih)']),
      langkah('Di luar semua function, tulis `const TARIF_PAJAK: f64 = 0.11;`.', 'Kembalikan `harga * (1.0 + TARIF_PAJAK)`.'),
      awas('Rust tidak otomatis mengubah `1` menjadi `1.0`. Pada perhitungan `f64`, tulis literal desimal `1.0`.'),
      h('Function 4: hitung_mundur(mulai)'),
      contoh(['`hitung_mundur(3)`', '`"3 2 1 0"`'], ['`hitung_mundur(0)`', '`"0"`']),
      langkah('Buat `let mut n = mulai;` dan teks kosong `let mut hasil = String::new();`.', 'Ulangi selama `n > 0`: tambahkan angka dan spasi ke teks dengan `hasil += &format!("{n} ");`, lalu `n -= 1;`.', 'Setelah loop, tambahkan angka 0: `hasil += "0";`.', 'Kembalikan `hasil`.'),
      info('`String::new()` membuat teks kosong yang bisa ditambah. `+=` pada `String` menempelkan teks lain di belakangnya; teks yang ditempelkan harus berupa `&str`, karena itu `format!(...)` (yang menghasilkan `String`) diberi `&` di depannya. Alasannya dibahas di modul Ownership.'),
    ],
    starter: R`fn tambah_bonus(gaji: u32, persen: u32) -> u32 {
    let total = gaji;
    total += gaji * persen / 100;
    total
}

fn panjang_bersih(teks: &str) -> usize {
    teks.len()
}

fn harga_dengan_pajak(harga: f64) -> f64 {
    todo!()
}

fn hitung_mundur(mulai: u32) -> String {
    todo!()
}
`,
    ref: R`const TARIF_PAJAK: f64 = 0.11;

fn tambah_bonus(gaji: u32, persen: u32) -> u32 {
    let mut total = gaji;
    total += gaji * persen / 100;
    total
}

fn panjang_bersih(teks: &str) -> usize {
    let teks = teks.trim();
    teks.len()
}

fn harga_dengan_pajak(harga: f64) -> f64 {
    harga * (1.0 + TARIF_PAJAK)
}

fn hitung_mundur(mulai: u32) -> String {
    let mut n = mulai;
    let mut hasil = String::new();
    while n > 0 {
        hasil += &format!("{n} ");
        n -= 1;
    }
    hasil += "0";
    hasil
}
`,
    tests: R`tes! {
    "Bonus 10%" => { assert_eq!(tambah_bonus(4_000_000, 10), 4_400_000); }
    "Tanpa bonus" => { assert_eq!(tambah_bonus(1000, 0), 1000); }
    "Panjang setelah trim" => { assert_eq!(panjang_bersih("  Sibolga  "), 7); assert_eq!(panjang_bersih("   "), 0); }
    "Konstanta tarif pajak" => { assert!(tempa::dekat(TARIF_PAJAK, 0.11)); }
    "Harga dengan pajak" => { assert!(tempa::dekat(harga_dengan_pajak(100.0), 111.0)); }
    "Hitung mundur" => { assert_eq!(hitung_mundur(3), "3 2 1 0"); assert_eq!(hitung_mundur(0), "0"); assert_eq!(hitung_mundur(1), "1 0"); }
}`,
  },
  {
    id: 'rs-108-operator', minutes: 35,
    title: 'Operator: aritmetika, perbandingan & logika',
    kasus: 'Sistem kasir menghitung total belanja dan membagi tagihan rata, panitia mengecek syarat peserta, dan aplikasi kalender perlu tahu tahun kabisat. Semuanya dibangun dari operator dasar.',
    brief: ['`total_belanja(harga: u32, jumlah: u32, ongkir: u32) -> u32` = harga × jumlah + ongkir.', '`bagi_rata(total: u32, orang: u32) -> (u32, u32)`: (bagian tiap orang, sisa) memakai `/` dan `%`.', '`boleh_ikut(umur: u32, punya_ktp: bool, sudah_terdaftar: bool) -> bool`: true bila umur ≥ 17 **dan** punya KTP **dan** belum terdaftar.', '`tahun_kabisat(t: u32) -> bool`: habis dibagi 4 dan tidak habis dibagi 100, **atau** habis dibagi 400. Gunakan `is_multiple_of`.', '`hipotenusa(a: f64, b: f64) -> f64` = √(a² + b²).', '`pembulatan(x: f64) -> (f64, f64, f64)`: (dibulatkan ke bawah, ke atas, ke terdekat).', CARA_LATIHAN],
    hints: ['[[(total / orang, total % orang)]]', '[[umur >= 17 && punya_ktp && !sudah_terdaftar]]', '[[(t.is_multiple_of(4) && !t.is_multiple_of(100)) || t.is_multiple_of(400)]]', '[[(a * a + b * b).sqrt()]] atau [[a.powi(2)]]', '[[(x.floor(), x.ceil(), x.round())]]'],
    materi: [
      ...tujuan('Memakai operator aritmetika `+ - * / %` dan operator assignment gabungan `+=`, `-=`, dst.', 'Memahami pembagian integer dan remainder.', 'Membandingkan nilai dengan `== != < > <= >=`.', 'Menggabungkan kondisi dengan `&&`, `||`, `!`.', 'Memahami urutan pengerjaan operator dan memakai kurung.', 'Memanggil method matematika: `pow`, `powi`, `sqrt`, `abs`, `floor`, `ceil`, `round`, `min`, `max`.'),
      h('Operator aritmetika'),
      kode('Lima operator dasar', R`fn main() {
    let a = 17;
    let b = 5;
    println!("{} + {} = {}", a, b, a + b);
    println!("{} - {} = {}", a, b, a - b);
    println!("{} * {} = {}", a, b, a * b);
    println!("{} / {} = {}", a, b, a / b);
    println!("{} % {} = {}", a, b, a % b);
    println!("17.0 / 5.0 = {}", 17.0 / 5.0);
}`, '`17 / 5` pada integer = 3 (pecahan dibuang). `17 % 5` = 2, yaitu **remainder**. Pada angka desimal, `17.0 / 5.0` = 3.4.'),
      tabel(['Operator', 'Arti', 'Contoh', 'Hasil'], ['`+`', 'tambah', '`7 + 2`', '`9`'], ['`-`', 'kurang', '`7 - 2`', '`5`'], ['`*`', 'kali', '`7 * 2`', '`14`'], ['`/`', 'bagi (bulat: buang pecahan)', '`7 / 2`', '`3`'], ['`%`', 'remainder', '`7 % 2`', '`1`'], ['`-x`', 'negatif', '`-(3)`', '`-3`']),
      p('Remainder sangat sering dipakai: mengecek genap/ganjil (`n % 2 == 0`), mengambil digit terakhir (`n % 10`), membagi barang ke beberapa orang, atau berputar dalam lingkaran (jam: `(jam + 5) % 24`).'),
      kode('Kegunaan / dan %', R`fn main() {
    let detik_total = 3725;
    let jam = detik_total / 3600;
    let menit = detik_total % 3600 / 60;
    let detik = detik_total % 60;
    println!("{jam} jam {menit} menit {detik} detik");

    let angka = 1234;
    println!("digit terakhir: {}", angka % 10);
    println!("tanpa digit terakhir: {}", angka / 10);
}`),
      h('Assignment gabungan'),
      tabel(['Tulisan singkat', 'Sama dengan'], ['`x += 3`', '`x = x + 3`'], ['`x -= 3`', '`x = x - 3`'], ['`x *= 3`', '`x = x * 3`'], ['`x /= 3`', '`x = x / 3`'], ['`x %= 3`', '`x = x % 3`']),
      info('Rust **tidak punya** `x++` atau `x--` seperti C/Java. Tulis `x += 1`.'),
      h('Kedua sisi harus ber-type sama'),
      kode('Ditolak: mencampur type', R`fn main() {
    let jumlah: i32 = 3;
    let harga: f64 = 2.5;
    let total = jumlah * harga;
    println!("{total}");
}`, 'Rust tidak mengubah type otomatis, bahkan `i32 * f64` ditolak (*cannot multiply `i32` by `f64`*). Perbaikannya: `jumlah as f64 * harga`. Conversion type dibahas lebih dalam di pelajaran data type.'),
      h('Operator perbandingan'),
      kode('Hasilnya selalu bool', R`fn main() {
    let nilai = 75;
    println!("{}", nilai == 75);
    println!("{}", nilai != 75);
    println!("{}", nilai > 80);
    println!("{}", nilai >= 75);
    println!("{}", nilai < 60);
    println!("{}", nilai <= 100);
    println!("{}", "apel" < "jeruk");
}`, 'Perbandingan menghasilkan `true` atau `false`. Teks dibandingkan menurut urutan kamus (huruf per huruf). Ingat: `=` untuk mengisi variable, `==` untuk membandingkan.'),
      h('Operator logika'),
      tabel(['Operator', 'Nama', 'Bernilai true bila'], ['`a && b`', 'DAN (and)', 'keduanya true'], ['`a || b`', 'ATAU (or)', 'salah satu atau keduanya true'], ['`!a`', 'TIDAK (not)', 'a false']),
      kode('Syarat gabungan', R`fn main() {
    let umur = 19;
    let punya_ktp = true;
    let pelajar = false;
    let boleh_memilih = umur >= 17 && punya_ktp;
    let dapat_diskon = pelajar || umur >= 60;
    let bukan_pelajar = !pelajar;
    println!("{boleh_memilih} {dapat_diskon} {bukan_pelajar}");
}`, '`&&` dan `||` bersifat *short-circuit*: bila hasil sudah pasti dari sisi kiri, sisi kanan tidak dihitung. Misalnya `false && ...` langsung false.'),
      h('Urutan pengerjaan'),
      p('Seperti matematika: `* / %` dikerjakan sebelum `+ -`, lalu perbandingan, lalu `&&`, lalu `||`. Bila ragu, **pakai kurung**: kode jadi lebih jelas dan hasilnya pasti.'),
      kode('Kurung mengubah hasil', R`fn main() {
    println!("{}", 2 + 3 * 4);
    println!("{}", (2 + 3) * 4);
    let t = 2000;
    let kabisat = (t % 4 == 0 && t % 100 != 0) || t % 400 == 0;
    println!("{t} kabisat? {kabisat}");
}`, 'Hasil 14 dan 20. Pada contoh kabisat, kurung membuat maksud aturan terbaca jelas.'),
      h('Method matematika'),
      p('Angka di Rust punya **method**: function yang dipanggil dengan titik setelah nilainya, `nilai.metode(argumen)`. Ini cara Rust menyediakan operasi matematika.'),
      kode('Method angka', R`fn main() {
    let x: f64 = 7.6;
    println!("floor {} ceil {} round {}", x.floor(), x.ceil(), x.round());
    println!("akar 16 = {}", 16.0_f64.sqrt());
    println!("2 pangkat 10 = {}", 2_i32.pow(10));
    println!("1.5 pangkat 2 = {}", 1.5_f64.powi(2));
    println!("mutlak -9 = {}", (-9_i32).abs());
    println!("min {} max {}", 4.min(9), 4.max(9));
    println!("{:.3}", std::f64::consts::PI);
}`, '`pow` untuk integer, `powi` (pangkat bulat) dan `powf` (pangkat desimal) untuk `f64`. Pada literal angka, type kadang perlu ditulis (`16.0_f64`) agar compiler tahu method milik type mana.'),
      tabel(['Metode', 'Contoh', 'Hasil'], ['`floor()`', '`7.6.floor()`', '`7.0` (ke bawah)'], ['`ceil()`', '`7.2.ceil()`', '`8.0` (ke atas)'], ['`round()`', '`7.5.round()`', '`8.0` (terdekat)'], ['`sqrt()`', '`9.0.sqrt()`', '`3.0`'], ['`abs()`', '`(-4).abs()`', '`4`'], ['`pow(n)`', '`3.pow(2)`', '`9`']),
      h('Habis dibagi: % atau is_multiple_of'),
      p('`n % k == 0` artinya "n habis dibagi k". Untuk bilangan tanpa tanda (`u8`, `u32`, `u64`, `usize`), Rust menyediakan method yang lebih mudah dibaca: `n.is_multiple_of(k)`. Clippy (pemeriksa gaya) menyarankannya, jadi di Tempa pakailah `is_multiple_of` untuk type `u…`.'),
      kode('Dua cara', R`fn main() {
    let n: u32 = 12;
    println!("{}", n % 3 == 0);
    println!("{}", n.is_multiple_of(3));
    println!("genap? {}", n.is_multiple_of(2));
}`),
      gaya(['rs_multiple_of', 'rs_bool_comparison'], 'Gunakan `is_multiple_of` untuk type tanpa tanda, dan jangan membandingkan bool dengan `== true`.', R`if n % 4 == 0 && aktif == true {}`, R`if n.is_multiple_of(4) && aktif {}`),
      ...ringkasan('`/` pada integer membuang pecahan; `%` = remainder.', '`+=`, `-=`, … untuk mengubah variable `mut`; tidak ada `++`.', 'Perbandingan menghasilkan bool; `&&`, `||`, `!` menggabungkannya.', 'Kurung memperjelas urutan.', 'Method angka: `floor`, `ceil`, `round`, `sqrt`, `pow`, `powi`, `abs`, `min`, `max`, `is_multiple_of`.'),
    ],
    panduan: [
      h('Function 1: total_belanja'),
      contoh(['`(15_000, 3, 10_000)`', '`55_000`']),
      h('Function 2: bagi_rata'),
      contoh(['`(100_000, 3)`', '`(33_333, 1)`'], ['`(90, 3)`', '`(30, 0)`']),
      langkah('Kembalikan tuple dua nilai: `(hasil_bagi, sisa)`. Tuple ditulis dengan kurung dan koma.'),
      h('Function 3: boleh_ikut'),
      contoh(['`(18, true, false)`', '`true`'], ['`(16, true, false)`', '`false`'], ['`(30, true, true)`', '`false` (sudah terdaftar)']),
      langkah('Gabungkan tiga syarat dengan `&&`; "belum terdaftar" = `!sudah_terdaftar`.'),
      h('Function 4: tahun_kabisat'),
      contoh(['`2024`', '`true`'], ['`1900`', '`false`'], ['`2000`', '`true`'], ['`2026`', '`false`']),
      langkah('Tulis persis aturannya dengan kurung: `(habis 4 && tidak habis 100) || habis 400`.'),
      h('Function 5: hipotenusa'),
      contoh(['`(3.0, 4.0)`', '`5.0`']),
      h('Function 6: pembulatan'),
      contoh(['`7.5`', '`(7.0, 8.0, 8.0)`'], ['`-2.3`', '`(-3.0, -2.0, -2.0)`']),
    ],
    starter: R`fn total_belanja(harga: u32, jumlah: u32, ongkir: u32) -> u32 {
    harga + jumlah + ongkir
}

fn bagi_rata(total: u32, orang: u32) -> (u32, u32) {
    todo!()
}

fn boleh_ikut(umur: u32, punya_ktp: bool, sudah_terdaftar: bool) -> bool {
    todo!()
}

fn tahun_kabisat(t: u32) -> bool {
    todo!()
}

fn hipotenusa(a: f64, b: f64) -> f64 {
    todo!()
}

fn pembulatan(x: f64) -> (f64, f64, f64) {
    todo!()
}
`,
    ref: R`fn total_belanja(harga: u32, jumlah: u32, ongkir: u32) -> u32 {
    harga * jumlah + ongkir
}

fn bagi_rata(total: u32, orang: u32) -> (u32, u32) {
    (total / orang, total % orang)
}

fn boleh_ikut(umur: u32, punya_ktp: bool, sudah_terdaftar: bool) -> bool {
    umur >= 17 && punya_ktp && !sudah_terdaftar
}

fn tahun_kabisat(t: u32) -> bool {
    (t.is_multiple_of(4) && !t.is_multiple_of(100)) || t.is_multiple_of(400)
}

fn hipotenusa(a: f64, b: f64) -> f64 {
    (a * a + b * b).sqrt()
}

fn pembulatan(x: f64) -> (f64, f64, f64) {
    (x.floor(), x.ceil(), x.round())
}
`,
    tests: R`tes! {
    "Total belanja" => { assert_eq!(total_belanja(15_000, 3, 10_000), 55_000); assert_eq!(total_belanja(5, 0, 7), 7); }
    "Bagi rata dan sisa" => { assert_eq!(bagi_rata(100_000, 3), (33_333, 1)); assert_eq!(bagi_rata(90, 3), (30, 0)); }
    "Syarat ikut" => {
        assert!(boleh_ikut(18, true, false)); assert!(boleh_ikut(17, true, false));
        assert!(!boleh_ikut(16, true, false)); assert!(!boleh_ikut(30, false, false)); assert!(!boleh_ikut(30, true, true));
    }
    "Tahun kabisat" => { assert!(tahun_kabisat(2024)); assert!(!tahun_kabisat(1900)); assert!(tahun_kabisat(2000)); assert!(!tahun_kabisat(2026)); }
    "Hipotenusa" => { assert!(tempa::dekat(hipotenusa(3.0, 4.0), 5.0)); assert!(tempa::dekat(hipotenusa(1.0, 1.0), 2f64.sqrt())); }
    "Pembulatan" => { assert_eq!(pembulatan(7.5), (7.0, 8.0, 8.0)); assert_eq!(pembulatan(-2.3), (-3.0, -2.0, -2.0)); }
}`,
  },
  {
    id: 'rs-103-tipe', minutes: 35,
    title: 'Scalar data type & conversion',
    kasus: 'Data sensor suhu, rata-rata nilai ujian, stok gudang yang tidak boleh melewati batas type, dan pengecekan huruf vokal: semuanya menuntut data type yang tepat.',
    brief: ['`celsius_ke_fahrenheit(c: f64) -> f64` = c × 9/5 + 32.', '`rata_rata_bulat(a: i32, b: i32) -> i32`: rata-rata dua integer, dibulatkan ke bawah menuju nol (pembagian integer).', '`tambah_jenuh(a: u8, b: u8) -> u8`: penjumlahan yang berhenti di 255 tanpa panic.', '`adalah_vokal(c: char) -> bool`: true untuk a, i, u, e, o (huruf besar maupun kecil).', '`ke_persen(bagian: u32, total: u32) -> f64`: persentase sebagai desimal, misalnya 1 dari 4 = 25.0. Gunakan `as f64`.', CARA_LATIHAN],
    hints: ['[[c * 9.0 / 5.0 + 32.0]]', '[[a.saturating_add(b)]]', "[[matches!(c.to_ascii_lowercase(), 'a' | 'i' | 'u' | 'e' | 'o')]]", '[[bagian as f64 / total as f64 * 100.0]]'],
    materi: [
      ...tujuan('Mengenal type integer bertanda (`i`) dan unsigned (`u`) beserta ukurannya.', 'Membedakan `f64`, `bool`, dan `char`.', 'Mengubah type secara eksplisit dengan `as` dan memahami risikonya.', 'Memahami overflow dan cara menanganinya.', 'Memakai method `char` dan macro `matches!`.'),
      h('Kenapa Rust peduli ukuran angka?'),
      p('Di Python, angka bisa sebesar apa pun. Di Rust, kamu memilih type dengan ukuran tertentu. Ini membuat program hemat memori dan cepat, sekaligus memaksa kamu berpikir: "nilai ini bisa negatif atau tidak? Seberapa besar?"'),
      tabel(['Tipe', 'Rentang', 'Contoh pemakaian'], ['`u8`', '0 sampai 255', 'warna piksel, umur'], ['`i8`', '-128 sampai 127', 'nilai kecil bertanda'], ['`i32`', '±2,1 miliar', 'bawaan untuk integer'], ['`u32`', '0 sampai 4,2 miliar', 'jumlah, ID'], ['`i64` / `u64`', 'sangat besar (±9,2 × 10¹⁸)', 'uang dalam rupiah, timestamp'], ['`usize`', 'tergantung komputer (64-bit)', 'panjang dan index koleksi'], ['`f64`', 'desimal precision ganda (±15 digit)', 'bawaan untuk angka desimal'], ['`f32`', 'desimal precision tunggal (±7 digit)', 'grafis, data sensor besar'], ['`bool`', '`true` / `false`', 'status'], ['`char`', 'satu karakter Unicode', "`'a'`, `'é'`, emoji"]),
      p('Awalan `i` = *integer* bertanda (bisa negatif), `u` = *unsigned* (tidak bisa negatif). Angka di belakangnya = jumlah bit.'),
      kode('Melihat batas type', R`fn main() {
    println!("u8: {} sampai {}", u8::MIN, u8::MAX);
    println!("i32: {} sampai {}", i32::MIN, i32::MAX);
    println!("u64 maks: {}", u64::MAX);
    println!("f64 epsilon: {}", f64::EPSILON);
}`, '`u8::MAX` adalah constant milik type `u8`. Tanda `::` dipakai untuk mengambil sesuatu yang "milik" sebuah type atau modul.'),
      h('Cara menulis angka'),
      kode('Literal angka', R`fn main() {
    let juta = 1_000_000;
    let heksa = 0xff;
    let biner = 0b1010;
    let ilmiah = 1.5e3;
    let byte = b'A';
    println!("{juta} {heksa} {biner} {ilmiah} {byte}");
}`, 'Hasil: `1000000 255 10 1500 65`. `b\'A\'` adalah kode byte dari huruf A.'),
      h('Tidak ada conversion otomatis'),
      p('Rust **tidak** mengubah type diam-diam. `u32` tidak bisa langsung dibagi `f64`, bahkan `i32 + i64` pun ditolak. Kamu harus mengonversi sendiri dengan `as`. Kesannya repot, tetapi bug seperti "pembagian bulat tidak sengaja" jadi terlihat.'),
      kode('Conversion dengan as', R`fn main() {
    let lulus: u32 = 3;
    let total: u32 = 4;
    let salah = lulus / total;
    let benar = lulus as f64 / total as f64;
    println!("salah = {salah}, benar = {benar}");
}`, '`salah` bernilai 0 (pembagian bulat). `benar` bernilai 0.75.'),
      kode('Hati-hati: as bisa memotong', R`fn main() {
    let besar: i32 = 300;
    println!("{}", besar as u8);
    println!("{}", 7.9_f64 as i32);
    println!("{}", -1_i32 as u32);
    println!("{}", 'A' as u32);
    println!("{}", 66_u8 as char);
}`, '`300 as u8` = 44 (berputar), `7.9 as i32` = 7 (pecahan dibuang, bukan dibulatkan), `-1 as u32` = 4294967295. `as` tidak pernah error, jadi pakai hanya bila yakin nilainya muat. Conversion `char` ⇄ angka juga lewat `as`.'),
      h('Overflow'),
      p('`255u8 + 1` tidak muat di `u8`. Dalam mode debug (seperti di Tempa), program **panic** dengan pesan *attempt to add with overflow*. Rust menyediakan method eksplisit agar kamu memilih perilakunya:'),
      tabel(['Metode', '`250u8` + 10 menghasilkan'], ['`checked_add`', '`None` (tidak ada hasil)'], ['`saturating_add`', '`255` (berhenti di batas)'], ['`wrapping_add`', '`4` (berputar dari 0)'], ['`+` biasa (debug)', 'panic']),
      kode('Mencoba overflow dengan aman', R`fn main() {
    let x: u8 = 250;
    println!("{:?}", x.checked_add(10));
    println!("{:?}", x.checked_add(3));
    println!("{}", x.saturating_add(10));
    println!("{}", x.wrapping_add(10));
    println!("{}", 5_u8.saturating_sub(9));
}`, '`checked_add` menghasilkan `None` (tidak ada hasil) atau `Some(253)`. Type `Option` ini dibahas di modul 3. Ada juga versi `_sub` dan `_mul`.'),
      h('bool'),
      p('`bool` hanya punya dua nilai: `true` dan `false`. Biasanya hasil perbandingan. Kondisi `if` **harus** `bool`; Rust tidak menganggap `0` sebagai false atau `1` sebagai true.'),
      h('char dan string berbeda'),
      p("Tanda kutip tunggal `'a'` = satu `char`. Tanda kutip ganda `\"a\"` = string. `char` di Rust berukuran 4 byte sehingga bisa menyimpan huruf apa pun termasuk aksara non-Latin dan emoji."),
      kode('Method char', R`fn main() {
    let c = 'e';
    println!("{}", c.is_alphabetic());
    println!("{}", '7'.is_ascii_digit());
    println!("{}", ' '.is_whitespace());
    println!("{}", c.to_ascii_uppercase());
    println!("{}", 'Q'.to_ascii_lowercase());
    println!("{:?}", '7'.to_digit(10));
}`, '`to_digit(10)` mengubah karakter angka menjadi nilai angkanya (`Some(7)`).'),
      kode('Mencocokkan beberapa nilai sekaligus', R`fn main() {
    let c = 'E';
    let vokal = matches!(c.to_ascii_lowercase(), 'a' | 'i' | 'u' | 'e' | 'o');
    println!("{c} vokal? {vokal}");
    let digit_kecil = matches!(c, '0'..='4');
    println!("{digit_kecil}");
}`, '`matches!(nilai, pola)` bernilai `true` bila nilai cocok dengan pattern. Beberapa pattern dipisah `|`, dan range karakter ditulis `\'0\'..=\'4\'`.'),
      gaya(['rs_manual_range'], 'Untuk mengecek apakah angka berada dalam range, Clippy menganjurkan `contains`, yang lebih jelas dibaca.', R`fn main() {
    let suhu = 25.0;
    if suhu >= 20.0 && suhu < 30.0 {}
}`, R`fn main() {
    let suhu = 25.0;
    if (20.0..30.0).contains(&suhu) {}
}`),
      ...ringkasan('`i` bertanda, `u` unsigned; angka = jumlah bit; `Tipe::MIN`/`MAX` batasnya.', '`i32` dan `f64` adalah type bawaan literal.', 'Conversion eksplisit dengan `as`; awas pemotongan.', 'Tangani overflow dengan `checked_*`, `saturating_*`, atau `wrapping_*`.', '`char` punya banyak method; `matches!` untuk mencocokkan pattern.'),
    ],
    panduan: [
      h('Function 1: celsius_ke_fahrenheit'),
      contoh(['`0.0`', '`32.0`'], ['`100.0`', '`212.0`'], ['`-40.0`', '`-40.0`']),
      langkah('Semua literal harus desimal: `9.0`, `5.0`, `32.0`.'),
      h('Function 2: rata_rata_bulat'),
      contoh(['`(7, 8)`', '`7`'], ['`(-3, -4)`', '`-3`']),
      langkah('`(a + b) / 2` pada `i32` otomatis membuang pecahan ke arah nol.'),
      h('Function 3: tambah_jenuh'),
      contoh(['`(250, 10)`', '`255`'], ['`(1, 2)`', '`3`']),
      langkah('Pakai method `saturating_add` pada `a`.'),
      awas('`a + b` biasa membuat test panic karena overflow.'),
      h('Function 4: adalah_vokal'),
      contoh(["`'a'`, `'E'`", '`true`'], ["`'b'`, `'Z'`", '`false`']),
      langkah('Kecilkan huruf dengan `to_ascii_lowercase()`, lalu cocokkan dengan `matches!`.'),
      h('Function 5: ke_persen'),
      contoh(['`(1, 4)`', '`25.0`'], ['`(3, 3)`', '`100.0`']),
      langkah('Ubah kedua angka ke `f64` dengan `as` sebelum membagi, lalu kali `100.0`.'),
    ],
    starter: R`fn celsius_ke_fahrenheit(c: f64) -> f64 {
    c * 9 / 5 + 32
}

fn rata_rata_bulat(a: i32, b: i32) -> i32 {
    todo!()
}

fn tambah_jenuh(a: u8, b: u8) -> u8 {
    a + b
}

fn adalah_vokal(c: char) -> bool {
    todo!()
}

fn ke_persen(bagian: u32, total: u32) -> f64 {
    todo!()
}
`,
    ref: R`fn celsius_ke_fahrenheit(c: f64) -> f64 {
    c * 9.0 / 5.0 + 32.0
}

fn rata_rata_bulat(a: i32, b: i32) -> i32 {
    (a + b) / 2
}

fn tambah_jenuh(a: u8, b: u8) -> u8 {
    a.saturating_add(b)
}

fn adalah_vokal(c: char) -> bool {
    matches!(c.to_ascii_lowercase(), 'a' | 'i' | 'u' | 'e' | 'o')
}

fn ke_persen(bagian: u32, total: u32) -> f64 {
    bagian as f64 / total as f64 * 100.0
}
`,
    tests: R`tes! {
    "Celsius ke Fahrenheit" => {
        assert!(tempa::dekat(celsius_ke_fahrenheit(0.0), 32.0));
        assert!(tempa::dekat(celsius_ke_fahrenheit(100.0), 212.0));
        assert!(tempa::dekat(celsius_ke_fahrenheit(-40.0), -40.0));
    }
    "Rata-rata bulat" => { assert_eq!(rata_rata_bulat(7, 8), 7); assert_eq!(rata_rata_bulat(-3, -4), -3); }
    "Penjumlahan jenuh" => { assert_eq!(tambah_jenuh(250, 10), 255); assert_eq!(tambah_jenuh(1, 2), 3); }
    "Vokal" => {
        assert!(adalah_vokal('a') && adalah_vokal('E') && adalah_vokal('o'));
        assert!(!adalah_vokal('b') && !adalah_vokal('Z') && !adalah_vokal('y'));
    }
    "Persen" => { assert!(tempa::dekat(ke_persen(1, 4), 25.0)); assert!(tempa::dekat(ke_persen(3, 3), 100.0)); }
}`,
  },
  {
    id: 'rs-104-ekspresi', minutes: 32,
    title: 'Function, statement & expression',
    kasus: 'Di Rust, hampir semua hal adalah expression yang menghasilkan nilai, termasuk `if` dan block `{ }`. Memahami ini, ditambah cara menulis dan memanggil function dengan benar, membuat kodemu ringkas tanpa variable sementara.',
    brief: ['`maksimum(a: i32, b: i32) -> i32` memakai `if` sebagai expression (tanpa `return`).', '`nilai_mutlak(x: i64) -> i64` tanpa memakai method `abs`.', '`luas_lingkaran(r: f64) -> f64` memakai constant `std::f64::consts::PI`.', '`diskon(harga: u32, member: bool) -> u32`: member mendapat potongan 10% (pembagian bulat), selain itu harga tetap. Gunakan block `if` sebagai nilai.', CARA_LATIHAN],
    hints: ['[[if a > b { a } else { b }]]', '[[if x < 0 { -x } else { x }]]', '[[PI * r * r]] setelah [[use std::f64::consts::PI;]]'],
    forbid: ['.abs(', '.max('],
    materi: [
      ...tujuan('Menulis function dengan beberapa parameter, tanpa return value, dan yang memanggil function lain.', 'Membedakan statement (*statement*) dan expression (*expression*).', 'Memakai `if` dan block sebagai nilai.', 'Mengetahui kapan `return` dipakai.', 'Mengimpor item dari standard library dengan `use`.'),
      h('Ragam bentuk function'),
      kode('Empat bentuk function', R`fn garis() {
    println!("----------");
}

fn kuadrat(x: i32) -> i32 {
    x * x
}

fn luas_persegi_panjang(panjang: f64, lebar: f64) -> f64 {
    panjang * lebar
}

fn cetak_laporan(nama: &str, nilai: i32) {
    garis();
    println!("{nama}: {}", kuadrat(nilai));
    garis();
}

fn main() {
    cetak_laporan("Ani", 9);
    println!("{}", luas_persegi_panjang(2.5, 4.0));
}`, '`garis` tanpa parameter dan tanpa return value. `kuadrat` satu parameter. `luas_persegi_panjang` dua parameter dipisah koma. `cetak_laporan` memanggil function lain. Function tanpa `->` sebenarnya mengembalikan `()` (unit, "tidak ada nilai").'),
      p('Argument di-copy (untuk angka, bool, char) ke parameter. Mengubah parameter di dalam function tidak mengubah variable caller. Bila ingin mengubah parameter di dalam function, tulis `mut` di depan namanya: `fn f(mut x: i32)`.'),
      h('Statement vs expression'),
      p('**Statement** melakukan sesuatu tetapi tidak menghasilkan nilai, contohnya `let x = 5;`. **Expression** menghasilkan nilai, contohnya `5`, `x + 1`, function call, bahkan block `{ }` dan `if`. Titik koma mengubah expression menjadi statement: nilainya dibuang dan diganti `()` ("unit", artinya "tidak ada nilai").'),
      kode('Block sebagai expression', R`fn main() {
    let luas = {
        let p = 4;
        let l = 3;
        p * l
    };
    println!("{luas}");
}`, 'Block menghasilkan nilai expression terakhirnya (12) yang disimpan ke `luas`. Variable `p` dan `l` hanya hidup di dalam block.'),
      h('if adalah expression'),
      kode('Tidak perlu operator ternary', R`fn main() {
    let nilai = 80;
    let status = if nilai >= 75 { "lulus" } else { "remedial" };
    println!("{status}");
}`, 'Kedua branch wajib menghasilkan type yang sama. Rust tidak punya `? :` karena `if` sudah bisa melakukannya.'),
      kode('Ditolak: branch beda type', R`fn main() {
    let nilai = 80;
    let status = if nilai >= 75 { "lulus" } else { 0 };
    println!("{status}");
}`, 'Error *`if` and `else` have incompatible types*: satu branch `&str`, satu angka.'),
      h('Kapan memakai return?'),
      p('Di akhir function, cukup tulis expression-nya. `return` dipakai untuk **keluar lebih awal**, misalnya saat validasi gagal di tengah function.'),
      kode('return untuk keluar lebih awal', R`fn bagi(a: f64, b: f64) -> f64 {
    if b == 0.0 {
        return 0.0;
    }
    a / b
}

fn main() {
    println!("{} {}", bagi(10.0, 4.0), bagi(1.0, 0.0));
}`),
      awas('Kesalahan pemula paling sering: memberi titik koma pada baris terakhir. Compiler menulis *mismatched types: expected i32, found ()* dan menyarankan *remove this semicolon*.'),
      kode('Ditolak: titik koma di baris terakhir', R`fn dua_kali(x: i32) -> i32 {
    x * 2;
}

fn main() {
    println!("{}", dua_kali(4));
}`),
      info('rustfmt menulis `if` pendek dalam satu baris bila hasilnya disimpan ke variable (`let x = if a { 1 } else { 2 };`), tetapi memecahnya menjadi beberapa baris bila `if` itu sendiri adalah expression terakhir function. Tidak perlu dihafal: tekan tombol "Rapikan dengan rustfmt".'),
      h('use: mengimpor dari standard library'),
      kode('Constant matematika', R`use std::f64::consts::PI;

fn keliling(r: f64) -> f64 {
    2.0 * PI * r
}

fn main() {
    println!("{:.2}", keliling(1.0));
}`, '`std` adalah standard library Rust. `::` memisahkan path modul, seperti folder. `use` ditulis di luar function (biasanya paling atas), setelah itu cukup tulis `PI`. Tanpa `use`, tulis path lengkapnya: `std::f64::consts::PI`.'),
      gaya(['rs_needless_return'], 'Clippy memberi warning bila `return` ditulis di baris terakhir function karena tidak diperlukan.', R`fn kuadrat(x: i32) -> i32 {
    return x * x;
}`, R`fn kuadrat(x: i32) -> i32 {
    x * x
}`),
      ...ringkasan('Function: `fn nama(p: Tipe, q: Tipe) -> Kembali { ... }`; tanpa `->` berarti mengembalikan `()`.', 'Expression menghasilkan nilai; titik koma membuangnya.', '`if` dan block `{ }` adalah expression; branch harus ber-type sama.', '`return` hanya untuk keluar lebih awal.', '`use jalur::ke::Nama;` mengimpor item.'),
    ],
    panduan: [
      h('Function 1: maksimum'),
      contoh(['`(3, 9)`', '`9`'], ['`(-2, -5)`', '`-2`']),
      langkah('Satu expression: `if a > b { a } else { b }` tanpa titik koma.'),
      awas('Latihan ini melarang `.max(` dan `.abs(` agar kamu berlatih `if` sebagai expression.'),
      h('Function 2: nilai_mutlak'),
      contoh(['`-7`', '`7`'], ['`12`', '`12`']),
      langkah('Bila negatif, kembalikan `-x`; selain itu `x`.'),
      h('Function 3: luas_lingkaran'),
      contoh(['`1.0`', '`3.14159…`'], ['`2.0`', '`12.566…`']),
      langkah('Tambahkan `use std::f64::consts::PI;` di bagian atas kode.', 'Kembalikan `PI * r * r`.'),
      h('Function 4: diskon'),
      contoh(['`(50_000, true)`', '`45_000`'], ['`(50_000, false)`', '`50_000`']),
      langkah('`if member { harga - harga / 10 } else { harga }`.'),
    ],
    starter: R`fn maksimum(a: i32, b: i32) -> i32 {
    if a > b {
        return a;
    }
    b;
}

fn nilai_mutlak(x: i64) -> i64 {
    todo!()
}

fn luas_lingkaran(r: f64) -> f64 {
    todo!()
}

fn diskon(harga: u32, member: bool) -> u32 {
    todo!()
}
`,
    ref: R`use std::f64::consts::PI;

fn maksimum(a: i32, b: i32) -> i32 {
    if a > b {
        a
    } else {
        b
    }
}

fn nilai_mutlak(x: i64) -> i64 {
    if x < 0 {
        -x
    } else {
        x
    }
}

fn luas_lingkaran(r: f64) -> f64 {
    PI * r * r
}

fn diskon(harga: u32, member: bool) -> u32 {
    if member {
        harga - harga / 10
    } else {
        harga
    }
}
`,
    tests: R`tes! {
    "Maksimum" => { assert_eq!(maksimum(3, 9), 9); assert_eq!(maksimum(-2, -5), -2); assert_eq!(maksimum(4, 4), 4); }
    "Nilai mutlak" => { assert_eq!(nilai_mutlak(-7), 7); assert_eq!(nilai_mutlak(12), 12); assert_eq!(nilai_mutlak(0), 0); }
    "Luas lingkaran" => { assert!(tempa::dekat(luas_lingkaran(1.0), std::f64::consts::PI)); assert!(tempa::dekat(luas_lingkaran(2.0), 4.0 * std::f64::consts::PI)); }
    "Diskon member" => { assert_eq!(diskon(50_000, true), 45_000); assert_eq!(diskon(50_000, false), 50_000); }
}`,
  },
  {
    id: 'rs-105-kontrol', minutes: 40,
    title: 'Control flow: if, loop, while, for',
    kasus: 'Mengelompokkan umur responden, menghitung faktorial untuk peluang, menjumlahkan bilangan genap, dan permainan FizzBuzz klasik yang sering muncul di wawancara kerja.',
    brief: ["`kategori_umur(umur: u32) -> &'static str`: `\"anak\"` (< 15), `\"produktif\"` (15–64), `\"lansia\"` (≥ 65).", '`faktorial(n: u64) -> u64` dengan loop `for` (0! = 1).', '`jumlah_genap(n: u32) -> u32`: jumlah semua bilangan genap dari 1 sampai n (inklusif).', '`fizzbuzz(n: u32) -> String`: `"FizzBuzz"` bila habis dibagi 15, `"Fizz"` bila habis dibagi 3, `"Buzz"` bila habis dibagi 5, selain itu angkanya sebagai teks.', '`langkah_collatz(n: u64) -> u32`: jumlah langkah sampai n menjadi 1 (genap: n/2, ganjil: 3n+1). Gunakan `loop` atau `while`.', CARA_LATIHAN],
    hints: ['[[for i in 1..=n { hasil *= i; }]]', '[[n.to_string()]] mengubah angka ke String'],
    materi: [
      ...tujuan('Menulis branching `if` / `else if` / `else`.', 'Memakai tiga jenis loop: `loop`, `while`, `for`.', 'Memahami range `a..b`, `a..=b`, `rev()`, dan `step_by()`.', 'Keluar dan melewati putaran dengan `break` dan `continue`, termasuk pada loop bersarang.', 'Mengenal `match` sederhana untuk banyak pilihan.'),
      h('if bertingkat'),
      kode('Rantai kondisi', R`fn main() {
    let umur = 70;
    let kategori = if umur < 15 {
        "anak"
    } else if umur < 65 {
        "produktif"
    } else {
        "lansia"
    };
    println!("{umur} tahun: {kategori}");
}`, 'Kondisi diperiksa dari atas; branch pertama yang benar dipakai, sisanya dilewati. Kondisi `if` di Rust **wajib** ber-type `bool`. Menulis `if umur { }` (seperti di Python atau C) ditolak compiler.'),
      kode('if sebagai perintah (tanpa nilai)', R`fn main() {
    let stok = 3;
    if stok == 0 {
        println!("Habis");
    } else if stok < 5 {
        println!("Hampir habis, sisa {stok}");
    }
    println!("selesai");
}`, 'Bila `if` hanya menjalankan perintah, `else` boleh tidak ditulis.'),
      h('match: banyak pilihan'),
      kode('match pada angka', R`fn main() {
    let hari = 3;
    let nama = match hari {
        1 => "Senin",
        2 => "Selasa",
        3 => "Rabu",
        4 | 5 => "Kamis atau Jumat",
        6..=7 => "akhir pekan",
        _ => "tidak valid",
    };
    println!("{nama}");
}`, '`match` membandingkan nilai dengan setiap pattern dari atas. `|` = beberapa pilihan, `6..=7` = range, `_` = "selain itu" (wajib bila pilihan belum mencakup semua kemungkinan). `match` dibahas sangat dalam di modul 3.'),
      h('Tiga jenis loop'),
      tabel(['Perulangan', 'Kapan dipakai', 'Contoh'], ['`loop`', 'berulang sampai kamu `break`; bisa menghasilkan nilai', '`loop { ... break hasil; }`'], ['`while`', 'berulang selama kondisi benar', '`while n != 1 { ... }`'], ['`for`', 'menelusuri range atau koleksi; paling sering dipakai', '`for i in 1..=10 { ... }`']),
      kode('for dengan range', R`fn main() {
    let mut total = 0;
    for i in 1..=5 {
        total += i;
        println!("i = {i}, total = {total}");
    }
    for i in 0..3 {
        println!("putaran ke-{i}");
    }
}`, '`1..=5` berisi 1, 2, 3, 4, 5. `0..3` berisi 0, 1, 2 (ujung kanan tidak termasuk). Variable `i` hanya hidup di dalam badan `for`.'),
      kode('rev dan step_by', R`fn main() {
    for i in (1..=5).rev() {
        print!("{i} ");
    }
    println!();
    for i in (0..=20).step_by(5) {
        print!("{i} ");
    }
    println!();
}`, '`rev()` membalik urutan (5 4 3 2 1). `step_by(5)` melompat 5 (0 5 10 15 20). Kurung di sekitar range wajib karena method dipanggil pada range tersebut.'),
      kode('while', R`fn main() {
    let mut saldo = 100;
    let mut bulan = 0;
    while saldo < 200 {
        saldo += saldo / 10;
        bulan += 1;
    }
    println!("saldo {saldo} setelah {bulan} bulan");
}`, 'Variable yang diubah di dalam loop harus `mut`. Pastikan kondisinya suatu saat menjadi false, jika tidak program berputar selamanya (di Tempa akan dihentikan karena waktu habis).'),
      kode('loop yang menghasilkan nilai', R`fn main() {
    let mut tebakan = 1;
    let hasil = loop {
        if tebakan * tebakan > 50 {
            break tebakan;
        }
        tebakan += 1;
    };
    println!("{hasil}");
}`, '`break tebakan;` menghentikan loop dan menjadikan `tebakan` (8) sebagai nilai `hasil`.'),
      kode('continue', R`fn main() {
    for i in 1..=10 {
        if i % 3 == 0 {
            continue;
        }
        print!("{i} ");
    }
    println!();
}`, 'Mencetak semua angka kecuali kelipatan 3. `continue` langsung lanjut ke putaran berikutnya.'),
      kode('Loop bersarang dan label', R`fn main() {
    for baris in 1..=3 {
        for kolom in 1..=3 {
            print!("{:4}", baris * kolom);
        }
        println!();
    }
    'luar: for a in 1..10 {
        for b in 1..10 {
            if a * b == 12 {
                println!("ketemu {a} x {b}");
                break 'luar;
            }
        }
    }
}`, 'Loop di dalam loop: tabel perkalian 3×3. `\'luar:` memberi label pada loop luar, sehingga `break \'luar;` keluar dari kedua loop sekaligus.'),
      h("&'static str"),
      p("Function `kategori_umur` mengembalikan teks literal seperti `\"anak\"`. Teks literal tersimpan di dalam program selama program berjalan, sehingga type-nya `&'static str`: reference teks yang hidup selamanya. Kamu cukup menuliskan type-nya; makna `'static` dibahas di modul lifetime."),
      h('Angka menjadi teks'),
      kode('to_string dan String::from', R`fn main() {
    let n = 42;
    let a: String = n.to_string();
    let b = String::from("Fizz");
    let c = "Buzz".to_string();
    println!("{a} {b} {c}");
}`, 'Function yang mengembalikan `String` tidak bisa langsung mengembalikan literal `"Fizz"` (ber-type `&str`). Ubah dulu dengan `String::from(...)` atau `.to_string()`.'),
      gaya(['rs_multiple_of'], 'Untuk bilangan tanpa tanda, Clippy menganjurkan `is_multiple_of` alih-alih `% ... == 0`.', R`fn main() {
    let n: u32 = 9;
    if n % 3 == 0 {}
}`, R`fn main() {
    let n: u32 = 9;
    if n.is_multiple_of(3) {}
}`),
      gaya(['rs_needless_range_loop', 'rs_collapsible_else_if'], 'Clippy menyarankan iteration langsung atas koleksi daripada lewat index, dan `else if` daripada `else { if }` bersarang.', R`fn main() {
    let data = [3, 1, 4];
    let mut total = 0;
    for i in 0..data.len() {
        total += data[i];
    }
}`, R`fn main() {
    let data = [3, 1, 4];
    let mut total = 0;
    for x in data {
        total += x;
    }
}`),
      ...ringkasan('Kondisi `if` harus `bool`; `else if` untuk rantai; `match` untuk banyak pilihan.', '`loop` + `break nilai`, `while` dengan kondisi, `for` atas range/koleksi.', '`a..b` tidak termasuk b; `a..=b` termasuk b; `rev()`, `step_by(k)`.', '`continue` melewati putaran; label `\'nama:` untuk keluar dari loop bersarang.', '`n.to_string()` / `String::from("...")` menghasilkan `String`.'),
    ],
    panduan: [
      h('Function 1: kategori_umur'),
      contoh(['`0`, `14`', '`"anak"`'], ['`15`, `64`', '`"produktif"`'], ['`65`, `90`', '`"lansia"`']),
      langkah('Rantai `if` / `else if` / `else` yang mengembalikan literal teks.'),
      h('Function 2: faktorial'),
      contoh(['`0`', '`1`'], ['`5`', '`120`'], ['`20`', '`2432902008176640000`']),
      langkah('`let mut hasil = 1;`', '`for i in 1..=n { hasil *= i; }` (untuk n = 0, range kosong sehingga hasil tetap 1).', 'Kembalikan `hasil`.'),
      h('Function 3: jumlah_genap'),
      contoh(['`10`', '`30` (2+4+6+8+10)'], ['`1`', '`0`']),
      langkah('Loop dari 1 sampai n; tambahkan bila `i.is_multiple_of(2)` (artinya sama dengan `i % 2 == 0`).', 'Alternatif: mulai dari 2 dan lompat 2 dengan `(2..=n).step_by(2)`.'),
      h('Function 4: fizzbuzz'),
      contoh(['`15`', '`"FizzBuzz"`'], ['`9`', '`"Fizz"`'], ['`10`', '`"Buzz"`'], ['`7`', '`"7"`']),
      langkah('Periksa 15 lebih dulu dengan `n.is_multiple_of(15)`! Bila 3 diperiksa duluan, 15 akan menjadi "Fizz".', 'Untuk teks literal, ubah ke `String` dengan `.to_string()` atau `String::from(...)`.', 'Untuk angka: `n.to_string()`.'),
      awas("Kembalian ber-type `String`, jadi `\"Fizz\"` (yang ber-type `&'static str`) harus diubah ke `String`."),
      h('Function 5: langkah_collatz'),
      contoh(['`1`', '`0`'], ['`6`', '`8` (6→3→10→5→16→8→4→2→1)']),
      langkah('`let mut n = n;` (shadowing agar bisa diubah) dan `let mut langkah = 0;`.', '`while n != 1 { ... langkah += 1; }`, di dalamnya ubah n sesuai genap/ganjil.', 'Kembalikan jumlah langkah.'),
    ],
    starter: R`fn kategori_umur(umur: u32) -> &'static str {
    if umur < 15 {
        "anak"
    }
    "lansia"
}

fn faktorial(n: u64) -> u64 {
    todo!()
}

fn jumlah_genap(n: u32) -> u32 {
    todo!()
}

fn fizzbuzz(n: u32) -> String {
    todo!()
}

fn langkah_collatz(n: u64) -> u32 {
    todo!()
}
`,
    ref: R`fn kategori_umur(umur: u32) -> &'static str {
    if umur < 15 {
        "anak"
    } else if umur < 65 {
        "produktif"
    } else {
        "lansia"
    }
}

fn faktorial(n: u64) -> u64 {
    let mut hasil = 1;
    for i in 1..=n {
        hasil *= i;
    }
    hasil
}

fn jumlah_genap(n: u32) -> u32 {
    let mut total = 0;
    for i in 1..=n {
        if i.is_multiple_of(2) {
            total += i;
        }
    }
    total
}

fn fizzbuzz(n: u32) -> String {
    if n.is_multiple_of(15) {
        String::from("FizzBuzz")
    } else if n.is_multiple_of(3) {
        String::from("Fizz")
    } else if n.is_multiple_of(5) {
        String::from("Buzz")
    } else {
        n.to_string()
    }
}

fn langkah_collatz(n: u64) -> u32 {
    let mut n = n;
    let mut langkah = 0;
    while n != 1 {
        n = if n.is_multiple_of(2) {
            n / 2
        } else {
            3 * n + 1
        };
        langkah += 1;
    }
    langkah
}
`,
    tests: R`tes! {
    "Kategori umur di setiap batas" => {
        assert_eq!(kategori_umur(0), "anak"); assert_eq!(kategori_umur(14), "anak");
        assert_eq!(kategori_umur(15), "produktif"); assert_eq!(kategori_umur(64), "produktif");
        assert_eq!(kategori_umur(65), "lansia"); assert_eq!(kategori_umur(90), "lansia");
    }
    "Faktorial" => { assert_eq!(faktorial(0), 1); assert_eq!(faktorial(5), 120); assert_eq!(faktorial(20), 2_432_902_008_176_640_000); }
    "Jumlah genap" => { assert_eq!(jumlah_genap(10), 30); assert_eq!(jumlah_genap(1), 0); assert_eq!(jumlah_genap(7), 12); }
    "FizzBuzz" => {
        assert_eq!(fizzbuzz(15), "FizzBuzz"); assert_eq!(fizzbuzz(9), "Fizz");
        assert_eq!(fizzbuzz(10), "Buzz"); assert_eq!(fizzbuzz(7), "7");
    }
    "Collatz" => { assert_eq!(langkah_collatz(1), 0); assert_eq!(langkah_collatz(6), 8); assert_eq!(langkah_collatz(27), 111); }
}`,
  },
  {
    id: 'rs-106-tuple-array', minutes: 32,
    title: 'Tuple & array',
    kasus: 'Data pengukuran harian (5 hari) disimpan dalam array, dan function perlu mengembalikan dua nilai sekaligus (minimum dan maksimum). Tuple dan array adalah wadah paling sederhana di Rust.',
    brief: ['`min_maks(data: [i32; 5]) -> (i32, i32)` mengembalikan (minimum, maksimum).', '`tukar(p: (i32, i32)) -> (i32, i32)` menukar posisi dua nilai.', '`rata_rata(data: [f64; 4]) -> f64`.', '`hitung_di_atas(data: [i32; 5], batas: i32) -> usize`: banyaknya nilai yang lebih besar dari batas.', CARA_LATIHAN],
    hints: ['Mulai dengan [[let mut kecil = data[0];]]', 'Bongkar tuple: [[let (a, b) = p;]]', '[[data.iter().sum::<f64>() / data.len() as f64]]'],
    materi: [
      ...tujuan('Mengelompokkan beberapa nilai berbeda type dengan tuple.', 'Mengembalikan beberapa nilai dari function.', 'Membuat array berukuran tetap, membaca dan mengubah element-nya.', 'Menelusuri array dengan `for`, index, `iter()`, `enumerate()`.', 'Mengenal panic karena index di luar batas, dan array dua dimensi.'),
      h('Tuple: paket beberapa nilai'),
      kode('Membuat dan membongkar tuple', R`fn main() {
    let responden = ("Ani", 34, 1.62);
    println!("nama: {}", responden.0);
    println!("umur: {}", responden.1);
    let (nama, umur, tinggi) = responden;
    println!("{nama} {umur} {tinggi}");
    println!("{:?}", responden);
}`, 'Tuple bisa berisi type berbeda. Element diakses dengan `.0`, `.1`, … atau dibongkar sekaligus (*destructuring*) dengan `let (a, b, c) = ...`. `{:?}` mencetak seluruh tuple.'),
      kode('Tuple sebagai return value', R`fn bagi_dan_sisa(a: u32, b: u32) -> (u32, u32) {
    (a / b, a % b)
}

fn main() {
    let (hasil, sisa) = bagi_dan_sisa(17, 5);
    println!("17 / 5 = {hasil} sisa {sisa}");
    let mut titik = (0, 0);
    titik.0 = 5;
    println!("{:?}", titik);
}`, 'Tuple praktis untuk mengembalikan lebih dari satu nilai dari function. Tuple `mut` bisa diubah per element. Tuple kosong `()` disebut **unit**, nilai "tidak ada apa-apa" yang dikembalikan function tanpa `->`.'),
      h('Array: deretan ber-type sama, panjang tetap'),
      kode('Array', R`fn main() {
    let suhu: [f64; 5] = [28.5, 29.0, 31.2, 30.1, 27.8];
    let pertama = suhu[0];
    let terakhir = suhu[suhu.len() - 1];
    let nol = [0; 10];
    println!("{pertama} {terakhir} panjang {}", suhu.len());
    println!("{:?}", nol);
}`, 'Type `[f64; 5]` artinya array berisi 5 nilai `f64`. Panjangnya bagian dari type dan tidak bisa berubah. Index dimulai dari **0**, jadi element terakhir ada di index `len() - 1`. `[0; 10]` membuat 10 angka nol.'),
      kode('Mengubah element', R`fn main() {
    let mut nilai = [70, 85, 90];
    nilai[0] = 75;
    nilai[2] += 5;
    println!("{:?}", nilai);
    println!("ada 85? {}", nilai.contains(&85));
}`, 'Untuk mengubah isi array, array harus `mut`. `contains(&nilai)` memeriksa apakah sebuah nilai ada (tanda `&` artinya mem-borrow nilainya; dibahas di modul 2).'),
      kode('Ditolak saat runtime: index di luar batas', R`fn main() {
    let suhu = [28.5, 29.0, 31.2];
    let i = 10;
    println!("{}", suhu[i]);
}`, 'Program terkompilasi tetapi **panic** saat runtime: *index out of bounds: the len is 3 but the index is 10*. Rust selalu memeriksa batas index, sehingga tidak pernah membaca memori sembarangan seperti di C.'),
      h('Menelusuri array'),
      kode('Empat cara', R`fn main() {
    let suhu = [28.5, 29.0, 31.2, 30.1, 27.8];
    for s in suhu {
        print!("{s} ");
    }
    println!();
    for i in 0..suhu.len() {
        print!("[{i}]={} ", suhu[i]);
    }
    println!();
    for (i, s) in suhu.iter().enumerate() {
        println!("hari {}: {s}", i + 1);
    }
    let total: f64 = suhu.iter().sum();
    println!("total {total:.1}");
}`, '`for s in suhu` mengambil setiap element. Lewat index juga bisa, tetapi Clippy menyarankan cara pertama bila index tidak benar-benar dibutuhkan. `iter()` membuat *iterator*, alat untuk menelusuri element satu per satu; `enumerate()` menambahkan nomor urut; `sum()` menjumlahkan (type hasil perlu disebut karena `sum` bisa menghasilkan beberapa type).'),
      p('Syntax `sum::<f64>()` (tanda `::<Tipe>` disebut *turbofish*) adalah cara lain menyebut type hasil langsung di method call, berguna bila hasilnya tidak disimpan ke variable ber-type.'),
      kode('Array dua dimensi', R`fn main() {
    let peta = [[1, 2, 3], [4, 5, 6]];
    println!("baris 1 kolom 2: {}", peta[1][2]);
    for baris in peta {
        for x in baris {
            print!("{x} ");
        }
        println!();
    }
}`, 'Array berisi array, misalnya grid piksel kecil atau tabel tetap. Type `peta` adalah `[[i32; 3]; 2]`.'),
      info('Untuk daftar yang panjangnya bisa bertambah, Rust memakai `Vec<T>` (vektor), dibahas di modul Koleksi. Array cocok untuk data berukuran pasti, misalnya 12 bulan atau 7 hari.'),
      gaya(['rs_useless_vec', 'rs_koma'], 'Bila panjang data tetap, array lebih ringan daripada `vec!`. Bila daftar ditulis di beberapa baris, beri koma setelah element terakhir.', R`fn main() {
    let bulan = vec!["Jan", "Feb", "Mar"];
}`, R`fn main() {
    let bulan = ["Jan", "Feb", "Mar"];
}`),
      ...ringkasan('Tuple `(a, b)`: beda type boleh; akses `.0`, bongkar dengan `let (x, y)`.', 'Array `[T; N]`: type sama, panjang tetap, index dari 0, akses `a[i]` dengan bounds checking.', 'Ubah element pada array `mut`: `a[i] = ...`.', '`for x in a`, `iter()`, `enumerate()`, `sum()` untuk menelusuri.'),
    ],
    panduan: [
      h('Function 1: min_maks'),
      contoh(['`[4, -2, 9, 0, 7]`', '`(-2, 9)`']),
      langkah('Simpan `let mut kecil = data[0];` dan `let mut besar = data[0];`.', 'Telusuri `for x in data`; perbarui `kecil` bila `x < kecil`, dan `besar` bila `x > besar`.', 'Kembalikan tuple `(kecil, besar)`.'),
      h('Function 2: tukar'),
      contoh(['`(1, 2)`', '`(2, 1)`']),
      langkah('Bongkar `let (a, b) = p;` lalu kembalikan `(b, a)`.'),
      h('Function 3: rata_rata'),
      contoh(['`[1.0, 2.0, 3.0, 6.0]`', '`3.0`']),
      langkah('Jumlahkan dengan `data.iter().sum::<f64>()`.', 'Bagi dengan `data.len() as f64`.'),
      h('Function 4: hitung_di_atas'),
      contoh(['`([5, 10, 15, 20, 25], 12)`', '`3`']),
      langkah('Penghitung `let mut n = 0;`, telusuri data, tambah 1 bila `x > batas`.'),
    ],
    starter: R`fn min_maks(data: [i32; 5]) -> (i32, i32) {
    (data[0], data[5])
}

fn tukar(p: (i32, i32)) -> (i32, i32) {
    p
}

fn rata_rata(data: [f64; 4]) -> f64 {
    todo!()
}

fn hitung_di_atas(data: [i32; 5], batas: i32) -> usize {
    todo!()
}
`,
    ref: R`fn min_maks(data: [i32; 5]) -> (i32, i32) {
    let mut kecil = data[0];
    let mut besar = data[0];
    for x in data {
        if x < kecil {
            kecil = x;
        }
        if x > besar {
            besar = x;
        }
    }
    (kecil, besar)
}

fn tukar(p: (i32, i32)) -> (i32, i32) {
    let (a, b) = p;
    (b, a)
}

fn rata_rata(data: [f64; 4]) -> f64 {
    data.iter().sum::<f64>() / data.len() as f64
}

fn hitung_di_atas(data: [i32; 5], batas: i32) -> usize {
    let mut n = 0;
    for x in data {
        if x > batas {
            n += 1;
        }
    }
    n
}
`,
    tests: R`tes! {
    "Minimum & maksimum" => { assert_eq!(min_maks([4, -2, 9, 0, 7]), (-2, 9)); assert_eq!(min_maks([3, 3, 3, 3, 3]), (3, 3)); }
    "Tukar tuple" => { assert_eq!(tukar((1, 2)), (2, 1)); }
    "Rata-rata array" => { assert!(tempa::dekat(rata_rata([1.0, 2.0, 3.0, 6.0]), 3.0)); }
    "Hitung di atas batas" => { assert_eq!(hitung_di_atas([5, 10, 15, 20, 25], 12), 3); assert_eq!(hitung_di_atas([1, 2, 3, 4, 5], 9), 0); }
}`,
  },
  {
    id: 'rs-109-latihan-dasar', minutes: 40,
    title: 'Latihan campuran: variable, operator & loop',
    kasus: 'Sebelum tugas modul, asah semua dasar sekaligus lewat enam soal kecil yang sering muncul di pekerjaan sehari-hari: mengubah detik menjadi jam, memberi nilai huruf, mengolah digit angka, menyusun deret, dan meringkas data harian.',
    brief: ['`format_durasi(detik: u32) -> String` → `"1 jam 2 menit 5 detik"` untuk 3725.', '`nilai_huruf(nilai: u32) -> char`: A (≥ 85), B (≥ 70), C (≥ 55), D (≥ 40), selain itu E.', '`jumlah_digit(n: u64) -> u64`: 2026 → 2+0+2+6 = 10.', '`balik_angka(n: u64) -> u64`: 1234 → 4321.', '`deret_kuadrat(n: u32) -> String`: `"1, 4, 9, 16"` untuk n = 4 (kosong untuk n = 0).', '`ringkas_minggu(data: [u32; 7]) -> (u32, usize)`: (total, index hari dengan nilai terbesar; bila seri, yang paling awal).', CARA_LATIHAN],
    hints: ['[[let jam = detik / 3600;]] [[let menit = detik % 3600 / 60;]]', 'Ambil digit terakhir [[n % 10]], buang digit terakhir [[n /= 10]]', 'Membalik: [[hasil = hasil * 10 + n % 10;]]', 'Sambung dengan pemisah: tambahkan [[", "]] hanya bila teks sudah tidak kosong ([[!hasil.is_empty()]])'],
    materi: [
      ...tujuan('Menggabungkan variable `mut`, operator `/` dan `%`, loop, dan branching untuk memecahkan soal nyata.', 'Berlatih pattern klasik: memecah digit, menyusun teks, mencari nilai terbesar.'),
      h('Pattern 1: memecah angka menjadi digit'),
      kode('Mengambil digit satu per satu', R`fn main() {
    let mut n = 4096;
    while n > 0 {
        let digit = n % 10;
        println!("digit {digit}");
        n /= 10;
    }
}`, '`n % 10` mengambil digit paling kanan, `n /= 10` membuangnya. Diulang sampai n habis. Hasil dicetak dari kanan: 6, 9, 0, 4.'),
      h('Pattern 2: menyusun teks di dalam loop'),
      kode('String yang tumbuh', R`fn main() {
    let mut hasil = String::new();
    for i in 1..=3 {
        if !hasil.is_empty() {
            hasil += " - ";
        }
        hasil += &i.to_string();
    }
    println!("{hasil}");
}`, 'Hasil `1 - 2 - 3`. Pemisah ditambahkan **sebelum** element, kecuali element pertama. `String::new()` membuat teks kosong, `is_empty()` memeriksa apakah masih kosong. `push_str("...")` adalah cara lain menempelkan teks: `hasil.push_str(" - ");`.'),
      h('Pattern 3: mencari nilai terbesar beserta posisinya'),
      kode('Index maksimum', R`fn main() {
    let data = [5, 9, 2, 9, 1];
    let mut posisi = 0;
    for i in 1..data.len() {
        if data[i] > data[posisi] {
            posisi = i;
        }
    }
    println!("terbesar {} di indeks {posisi}", data[posisi]);
}`, 'Karena memakai `>` (bukan `>=`), bila ada nilai sama, posisi yang lebih awal dipertahankan. Di sini index memang dibutuhkan, jadi loop lewat index wajar.'),
      h('Pattern 4: membangun angka'),
      kode('Menyusun angka dari digit', R`fn main() {
    let digit = [3, 0, 7];
    let mut angka = 0;
    for d in digit {
        angka = angka * 10 + d;
    }
    println!("{angka}");
}`, 'Setiap langkah menggeser angka satu tempat ke kiri (kali 10) lalu menambah digit baru: 3 → 30 → 307.'),
      info('Kerjakan satu function, jalankan test, baru lanjut ke function berikutnya. Test lain yang masih `todo!()` akan gagal; itu wajar.'),
      ...ringkasan('`% 10` dan `/ 10` untuk bekerja dengan digit.', 'Susun teks dengan `String::new()`, `+=`, dan pemisah bersyarat.', 'Simpan index terbaik dan bandingkan dengan `>` agar yang pertama menang saat seri.'),
    ],
    panduan: [
      h('Function 1: format_durasi'),
      contoh(['`3725`', '`"1 jam 2 menit 5 detik"`'], ['`59`', '`"0 jam 0 menit 59 detik"`']),
      h('Function 2: nilai_huruf'),
      contoh(['`85`', "`'A'`"], ['`84`', "`'B'`"], ['`39`', "`'E'`"]),
      langkah("Rantai `if` dari batas tertinggi; kembalikan `char` dengan kutip tunggal, misalnya `'A'`."),
      h('Function 3: jumlah_digit'),
      contoh(['`2026`', '`10`'], ['`0`', '`0`']),
      h('Function 4: balik_angka'),
      contoh(['`1234`', '`4321`'], ['`1200`', '`21`']),
      h('Function 5: deret_kuadrat'),
      contoh(['`4`', '`"1, 4, 9, 16"`'], ['`1`', '`"1"`'], ['`0`', '`""`']),
      h('Function 6: ringkas_minggu'),
      contoh(['`[3, 8, 2, 8, 5, 1, 0]`', '`(27, 1)`']),
    ],
    starter: R`fn format_durasi(detik: u32) -> String {
    todo!()
}

fn nilai_huruf(nilai: u32) -> char {
    todo!()
}

fn jumlah_digit(n: u64) -> u64 {
    todo!()
}

fn balik_angka(n: u64) -> u64 {
    todo!()
}

fn deret_kuadrat(n: u32) -> String {
    todo!()
}

fn ringkas_minggu(data: [u32; 7]) -> (u32, usize) {
    todo!()
}
`,
    ref: R`fn format_durasi(detik: u32) -> String {
    let jam = detik / 3600;
    let menit = detik % 3600 / 60;
    let sisa = detik % 60;
    format!("{jam} jam {menit} menit {sisa} detik")
}

fn nilai_huruf(nilai: u32) -> char {
    if nilai >= 85 {
        'A'
    } else if nilai >= 70 {
        'B'
    } else if nilai >= 55 {
        'C'
    } else if nilai >= 40 {
        'D'
    } else {
        'E'
    }
}

fn jumlah_digit(n: u64) -> u64 {
    let mut n = n;
    let mut total = 0;
    while n > 0 {
        total += n % 10;
        n /= 10;
    }
    total
}

fn balik_angka(n: u64) -> u64 {
    let mut n = n;
    let mut hasil = 0;
    while n > 0 {
        hasil = hasil * 10 + n % 10;
        n /= 10;
    }
    hasil
}

fn deret_kuadrat(n: u32) -> String {
    let mut hasil = String::new();
    for i in 1..=n {
        if !hasil.is_empty() {
            hasil += ", ";
        }
        hasil += &(i * i).to_string();
    }
    hasil
}

fn ringkas_minggu(data: [u32; 7]) -> (u32, usize) {
    let mut total = 0;
    let mut posisi = 0;
    for (i, x) in data.iter().enumerate() {
        total += x;
        if *x > data[posisi] {
            posisi = i;
        }
    }
    (total, posisi)
}
`,
    tests: R`tes! {
    "Durasi" => { assert_eq!(format_durasi(3725), "1 jam 2 menit 5 detik"); assert_eq!(format_durasi(59), "0 jam 0 menit 59 detik"); assert_eq!(format_durasi(7200), "2 jam 0 menit 0 detik"); }
    "Nilai huruf" => {
        assert_eq!(nilai_huruf(100), 'A'); assert_eq!(nilai_huruf(85), 'A'); assert_eq!(nilai_huruf(84), 'B');
        assert_eq!(nilai_huruf(55), 'C'); assert_eq!(nilai_huruf(40), 'D'); assert_eq!(nilai_huruf(39), 'E');
    }
    "Jumlah digit" => { assert_eq!(jumlah_digit(2026), 10); assert_eq!(jumlah_digit(0), 0); assert_eq!(jumlah_digit(99999), 45); }
    "Balik angka" => { assert_eq!(balik_angka(1234), 4321); assert_eq!(balik_angka(1200), 21); assert_eq!(balik_angka(7), 7); }
    "Deret kuadrat" => { assert_eq!(deret_kuadrat(4), "1, 4, 9, 16"); assert_eq!(deret_kuadrat(1), "1"); assert_eq!(deret_kuadrat(0), ""); }
    "Ringkas minggu" => { assert_eq!(ringkas_minggu([3, 8, 2, 8, 5, 1, 0]), (27, 1)); assert_eq!(ringkas_minggu([0; 7]), (0, 0)); }
}`,
  },
  {
    id: 'rs-107-tugas-bmi', minutes: 35, tugas: true,
    title: 'Tugas modul: kalkulator BMI',
    kasus: 'Puskesmas meminta alat kecil untuk menghitung Index Massa Tubuh (BMI) peserta posyandu lansia, menentukan kategorinya, dan menyusun satu baris laporan. Gabungkan semua yang sudah kamu pelajari di modul ini.',
    brief: ['`bmi(berat_kg: f64, tinggi_cm: f64) -> f64` = berat / (tinggi dalam meter)².', "`kategori_bmi(bmi: f64) -> &'static str`: `\"Kurus\"` (< 18,5), `\"Normal\"` (< 25), `\"Gemuk\"` (< 30), selain itu `\"Obesitas\"`.", '`laporan_bmi(nama: &str, berat_kg: f64, tinggi_cm: f64) -> String` → `"Ani: BMI 22.0 (Normal)"` (BMI satu desimal).', '`rata_bmi(data: [(f64, f64); 3]) -> f64`: rata-rata BMI dari tiga pasang (berat, tinggi).', CARA_LATIHAN],
    hints: ['[[let tinggi_m = tinggi_cm / 100.0;]]', 'Satu desimal: [[format!("{:.1}", nilai)]]', 'Bongkar tuple dalam loop: [[for (berat, tinggi) in data]]'],
    materi: [
      ...tujuan('Menggabungkan function, constant, `if` bertingkat, format angka, tuple, dan array dalam satu tugas kecil.', 'Memecah masalah menjadi function kecil yang saling memanggil.'),
      h('Rumus BMI'),
      p('BMI = berat (kg) ÷ (tinggi (m))². Contoh: berat 55 kg, tinggi 158 cm = 1,58 m. BMI = 55 ÷ (1,58 × 1,58) = 55 ÷ 2,4964 ≈ 22,03.'),
      tabel(['BMI', 'Kategori (dipakai di tugas ini)'], ['< 18,5', 'Kurus'], ['18,5 – < 25', 'Normal'], ['25 – < 30', 'Gemuk'], ['≥ 30', 'Obesitas']),
      h('Format angka desimal'),
      kode('Mengatur jumlah desimal', R`fn main() {
    let x = 22.0347;
    let a = format!("{x:.1}");
    let b = format!("{:.2}", x);
    println!("{a} {b}");
}`, 'Hasil `"22.0"` dan `"22.03"`. `:.1` artinya satu angka di belakang koma (dibulatkan).'),
      h('Menelusuri array berisi tuple'),
      kode('Bongkar langsung di for', R`fn main() {
    let data = [(55.0, 158.0), (80.0, 160.0)];
    for (berat, tinggi) in data {
        println!("berat {berat} kg, tinggi {tinggi} cm");
    }
}`),
      h('Function memanggil function'),
      p('Tugas yang baik dipecah. `laporan_bmi` tidak perlu menghitung ulang; ia cukup memanggil `bmi(...)` lalu `kategori_bmi(...)`. Begitu juga `rata_bmi` memanggil `bmi` untuk setiap pasangan data. Bila rumus BMI berubah, cukup ubah di satu tempat.'),
      gaya(['rs_konstanta', 'rs_rustfmt'], 'Ambang kategori lebih jelas sebagai constant bernama. Rapikan kode dengan rustfmt sebelum mengumpulkan tugas.', R`fn kategori(b: f64) -> &'static str {
    if b < 18.5 { "Kurus" } else { "Lainnya" }
}`, R`const BATAS_KURUS: f64 = 18.5;

fn kategori(b: f64) -> &'static str {
    if b < BATAS_KURUS {
        "Kurus"
    } else {
        "Lainnya"
    }
}`),
      ...ringkasan('Pecah masalah menjadi function kecil.', '`{:.1}` untuk satu desimal.', 'Telusuri array tuple dengan `for (a, b) in data`.'),
    ],
    panduan: [
      h('Function 1: bmi'),
      contoh(['`bmi(55.0, 158.0)`', '≈ `22.03`'], ['`bmi(80.0, 160.0)`', '`31.25`']),
      langkah('Ubah tinggi ke meter, kuadratkan (`t * t` atau `t.powi(2)`), lalu bagi berat.'),
      h('Function 2: kategori_bmi'),
      contoh(['`18.4`', '`"Kurus"`'], ['`18.5`, `24.9`', '`"Normal"`'], ['`25.0`', '`"Gemuk"`'], ['`30.0`', '`"Obesitas"`']),
      langkah('Rantai `if` dengan batas `<`, persis seperti tabel.'),
      h('Function 3: laporan_bmi'),
      contoh(['`("Ani", 55.0, 158.0)`', '`"Ani: BMI 22.0 (Normal)"`']),
      langkah('`let b = bmi(berat_kg, tinggi_cm);`', '`format!("{nama}: BMI {b:.1} ({})", kategori_bmi(b))`.'),
      h('Function 4: rata_bmi'),
      contoh(['`[(55.0, 158.0), (80.0, 160.0), (45.0, 150.0)]`', '≈ `24.43`']),
      langkah('Penjumlah `let mut total = 0.0;`.', 'Telusuri `for (berat, tinggi) in data` dan tambahkan `bmi(berat, tinggi)`.', 'Bagi dengan `data.len() as f64`.'),
    ],
    starter: R`fn bmi(berat_kg: f64, tinggi_cm: f64) -> f64 {
    berat_kg / (tinggi_cm * tinggi_cm)
}

fn kategori_bmi(bmi: f64) -> &'static str {
    todo!()
}

fn laporan_bmi(nama: &str, berat_kg: f64, tinggi_cm: f64) -> String {
    todo!()
}

fn rata_bmi(data: [(f64, f64); 3]) -> f64 {
    todo!()
}
`,
    ref: R`const BATAS_KURUS: f64 = 18.5;
const BATAS_NORMAL: f64 = 25.0;
const BATAS_GEMUK: f64 = 30.0;

fn bmi(berat_kg: f64, tinggi_cm: f64) -> f64 {
    let tinggi_m = tinggi_cm / 100.0;
    berat_kg / (tinggi_m * tinggi_m)
}

fn kategori_bmi(bmi: f64) -> &'static str {
    if bmi < BATAS_KURUS {
        "Kurus"
    } else if bmi < BATAS_NORMAL {
        "Normal"
    } else if bmi < BATAS_GEMUK {
        "Gemuk"
    } else {
        "Obesitas"
    }
}

fn laporan_bmi(nama: &str, berat_kg: f64, tinggi_cm: f64) -> String {
    let b = bmi(berat_kg, tinggi_cm);
    format!("{nama}: BMI {b:.1} ({})", kategori_bmi(b))
}

fn rata_bmi(data: [(f64, f64); 3]) -> f64 {
    let mut total = 0.0;
    for (berat, tinggi) in data {
        total += bmi(berat, tinggi);
    }
    total / data.len() as f64
}
`,
    tests: R`tes! {
    "Rumus BMI" => { assert!((bmi(55.0, 158.0) - 22.0317).abs() < 1e-3); assert!(tempa::dekat(bmi(80.0, 160.0), 31.25)); }
    "Kategori di setiap batas" => {
        assert_eq!(kategori_bmi(18.4), "Kurus"); assert_eq!(kategori_bmi(18.5), "Normal");
        assert_eq!(kategori_bmi(24.9), "Normal"); assert_eq!(kategori_bmi(25.0), "Gemuk");
        assert_eq!(kategori_bmi(30.0), "Obesitas");
    }
    "Laporan satu baris" => {
        assert_eq!(laporan_bmi("Ani", 55.0, 158.0), "Ani: BMI 22.0 (Normal)");
        assert_eq!(laporan_bmi("Budi", 80.0, 160.0), "Budi: BMI 31.2 (Obesitas)");
    }
    "Rata-rata BMI" => {
        let r = rata_bmi([(55.0, 158.0), (80.0, 160.0), (45.0, 150.0)]);
        assert!((r - (bmi(55.0, 158.0) + 31.25 + 20.0) / 3.0).abs() < 1e-9, "dapat {r}");
    }
}`,
  },
]);
