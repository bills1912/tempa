/** Modul Belajar Rust — Level 1 (Pemula), modul 1: langkah pertama. */
import { R, awas, contoh, gaya, h, info, kode, langkah, p, poin, ringkasan, tabel, tujuan } from './penjelasan/bantu.ts';
import { modul } from './tipe.ts';

export const RS_FONDASI = modul({
  id: 'rs-fondasi', bahasa: 'rust', level: 1, track: 'fondasi',
  judul: 'Langkah pertama di Rust',
  ringkas: 'Mengenal Rust dari nol: fungsi, variabel, tipe data, ekspresi, kontrol alur, tuple dan array, ditutup tugas kalkulator BMI.',
  ujian: [
    { tanya: 'Apa yang terjadi bila kamu menulis `let x = 5;` lalu `x = 6;`?', opsi: ['Program berjalan dan mencetak 6', 'Gagal kompilasi: x tidak mut', 'x diam-diam tetap bernilai 5 tanpa peringatan', 'Program terkompilasi tetapi panic saat dijalankan'], jawab: 1, alasan: 'Variabel Rust tidak bisa diubah (immutable) secara bawaan. Untuk mengubahnya, deklarasikan `let mut x = 5;`.' },
    { tanya: 'Makro mana yang menghasilkan String tanpa mencetak apa pun?', opsi: ['`println!`', '`print!`', '`format!`', '`eprintln!`'], jawab: 2, alasan: '`format!` bekerja seperti `println!` tetapi mengembalikan `String`, bukan mencetak ke layar.' },
    { tanya: 'Apa nilai yang dikembalikan fungsi ini?', kode: 'fn f() -> i32 {\n    let a = 3;\n    a * 2\n}', opsi: ['Tidak ada, karena tidak ada `return`', '6', '3', 'Error: kurang titik koma'], jawab: 1, alasan: 'Baris terakhir tanpa titik koma adalah ekspresi yang menjadi nilai kembalian fungsi.' },
    { tanya: 'Mengapa `a * 2;` (dengan titik koma) di akhir fungsi yang mengembalikan `i32` menyebabkan error?', opsi: ['Titik koma membuang nilainya menjadi `()`', 'Perkalian tidak boleh berada di baris terakhir sebuah fungsi', 'Karena variabel `a` belum dideklarasikan dengan `mut`', 'Rust melarang perkalian bilangan bulat dengan literal'], jawab: 0, alasan: 'Titik koma membuang nilai ekspresi. Fungsi lalu "mengembalikan" unit `()`, yang tidak cocok dengan `i32`.' },
    { tanya: 'Tipe apa yang dipakai Rust untuk bilangan bulat bila tidak ditulis?', opsi: ['`i64`', '`u32`', '`i32`', '`isize`'], jawab: 2, alasan: 'Literal bilangan bulat tanpa anotasi bertipe `i32`; literal desimal bertipe `f64`.' },
    { tanya: 'Apa hasil `7 / 2` bila keduanya bertipe `i32`?', opsi: ['3.5', '4', '3', 'Error kompilasi'], jawab: 2, alasan: 'Pembagian bilangan bulat membuang bagian pecahan (dibulatkan ke arah nol). Untuk 3.5, ubah ke `f64` lebih dulu.' },
    { tanya: '`200u8.saturating_add(100)` menghasilkan…', opsi: ['300', '44', '255', 'panic'], jawab: 2, alasan: '`saturating_add` berhenti di batas maksimum tipe. `u8` maksimal 255.' },
    { tanya: 'Shadowing adalah…', opsi: ['`let` lagi dengan nama yang sama', 'Mengubah nilai variabel `mut` tanpa menulis `let`', 'Menyembunyikan fungsi agar tidak bisa dipanggil modul lain', 'Menyalin variabel dari stack ke heap secara otomatis'], jawab: 0, alasan: '`let x = x.trim();` membuat variabel baru bernama x; tipenya pun boleh berbeda dari yang lama.' },
    { tanya: 'Perulangan mana yang bisa mengembalikan nilai lewat `break nilai`?', opsi: ['`for`', '`while`', '`loop`', 'Ketiganya'], jawab: 2, alasan: 'Hanya `loop` yang bisa menghasilkan nilai dengan `break nilai;`.' },
    { tanya: 'Rentang `1..=5` berisi…', opsi: ['1, 2, 3, 4', '1, 2, 3, 4, 5', '0 sampai 5', '2, 3, 4, 5'], jawab: 1, alasan: '`..=` inklusif di kedua ujung; `1..5` berhenti sebelum 5.' },
    { tanya: 'Bagaimana mengakses elemen kedua tuple `t = (10, "dua", 3.0)`?', opsi: ['`t[1]`', '`t.1`', '`t.get(1)`', '`t(1)`'], jawab: 1, alasan: 'Elemen tuple diakses dengan titik dan indeks: `t.0`, `t.1`, `t.2`.' },
    { tanya: 'Menurut Rust Style Guide, nama fungsi ditulis…', opsi: ['`HitungTotal`', '`hitungTotal`', '`hitung_total`', '`HITUNG_TOTAL`'], jawab: 2, alasan: 'Fungsi, metode, dan variabel memakai snake_case. UpperCamelCase untuk tipe, SCREAMING_SNAKE_CASE untuk konstanta.' },
  ],
}, [
  {
    id: 'rs-101-halo', minutes: 20,
    title: 'Halo, Rust! Fungsi pertama & format!',
    kasus: 'Kamu baru memasang Rust dan ingin menyapa dunia. Karena Tempa menilai kode lewat tes, kamu akan menulis fungsi yang mengembalikan teks sapaan, bukan sekadar mencetaknya.',
    brief: ['`sapa(nama: &str) -> String` mengembalikan `"Halo, Ani! Selamat belajar Rust."` untuk nama `"Ani"`.', '`kartu(nama: &str, umur: u32) -> String` mengembalikan `"Nama: Ani | Umur: 20 tahun"`.', 'Gunakan makro `format!`. Jangan menulis `fn main`: Tempa sudah menyediakannya.'],
    hints: ['[[format!("Halo, {}! ...", nama)]] atau [[format!("Halo, {nama}! ...")]]', 'Baris terakhir fungsi tanpa titik koma = nilai kembalian.'],
    materi: [
      ...tujuan('Mengenal apa itu Rust dan mengapa banyak dipakai.', 'Membaca struktur program Rust: `fn main`, kurung kurawal, titik koma.', 'Mencetak teks dengan `println!` dan menyusun teks dengan `format!`.', 'Menulis fungsi dengan parameter dan nilai kembalian.'),
      h('Apa itu Rust?'),
      p('Rust adalah bahasa pemrograman yang **cepat seperti C/C++** tetapi **aman dari banyak bug memori** yang sering membuat program C crash. Rahasianya: compiler Rust sangat teliti. Ia memeriksa kodemu sebelum dijalankan dan menolak kode yang berpotensi berbahaya. Karena itu belajar Rust terasa "banyak dimarahi compiler" di awal, tetapi program yang lolos kompilasi biasanya jauh lebih andal.'),
      tabel(['', 'Python', 'Rust'], ['Cara dijalankan', 'ditafsirkan baris demi baris', 'dikompilasi dulu menjadi program mesin'], ['Tipe data', 'dicek saat berjalan', 'dicek saat kompilasi'], ['Kecepatan', 'sedang', 'sangat cepat'], ['Manajemen memori', 'otomatis (garbage collector)', 'otomatis lewat aturan ownership, tanpa garbage collector'], ['Dipakai untuk', 'data science, skrip, web', 'sistem, web backend berperforma tinggi, CLI, WebAssembly, alat data (Polars)']),
      h('Program Rust paling sederhana'),
      kode('main.rs', R`fn main() {
    println!("Halo, dunia!");
}`),
      langkah('`fn` artinya "function" (fungsi). `main` adalah fungsi khusus: titik awal program. Saat program dijalankan, Rust memanggil `main`.', '`()` setelah nama fungsi adalah daftar parameter (di sini kosong).', 'Kurung kurawal `{ }` membungkus badan fungsi.', '`println!` mencetak teks lalu pindah baris. Tanda seru `!` berarti ini **makro**, bukan fungsi biasa. Makro adalah kode yang "menulis kode" saat kompilasi; untuk sekarang anggap saja perintah khusus.', 'Setiap pernyataan diakhiri titik koma `;`.'),
      h('Menjalankan di komputer sendiri'),
      p('Pasang Rust dari rustup.rs. Lalu buat proyek dengan **Cargo**, alat bawaan Rust untuk membuat proyek, mengunduh pustaka (crate), mengompilasi, dan menjalankan tes.'),
      kode('Terminal', R`cargo new halo_rust
cd halo_rust
cargo run`, '`cargo new` membuat folder berisi `Cargo.toml` (daftar informasi proyek) dan `src/main.rs`. `cargo run` mengompilasi lalu menjalankan.'),
      info('Di Tempa kamu tidak perlu memasang apa pun. Kode dikirim ke Rust Playground resmi, dikompilasi, lalu tes dijalankan.'),
      h('Placeholder {} di println! dan format!'),
      kode('Menyisipkan nilai', R`let nama = "Ani";
let umur = 20;
println!("{} berumur {} tahun", nama, umur);
println!("{nama} berumur {umur} tahun");
let teks = format!("{nama}-{umur}");`, 'Setiap `{}` diganti nilai berikutnya secara berurutan. Sejak Rust 2021 kamu juga bisa menulis nama variabel langsung di dalam kurung kurawal. `format!` sama persis, tetapi hasilnya disimpan sebagai `String`.'),
      h('Fungsi dengan parameter dan nilai kembalian'),
      kode('Anatomi fungsi', R`fn luas(panjang: u32, lebar: u32) -> u32 {
    panjang * lebar
}`),
      poin('`panjang: u32` artinya parameter bernama `panjang` bertipe `u32` (bilangan bulat tanpa tanda). Di Rust, **tipe parameter wajib ditulis**.', '`-> u32` menyatakan tipe nilai yang dikembalikan.', 'Baris terakhir `panjang * lebar` **tanpa titik koma** adalah nilai yang dikembalikan. Ini salah satu ciri khas Rust.'),
      h('&str dan String (perkenalan singkat)'),
      p('Rust punya dua jenis teks utama. `&str` ("string slice") adalah teks yang dipinjam, misalnya literal `"Ani"`. `String` adalah teks milik sendiri yang bisa bertambah panjang. Fungsi yang **menerima** teks biasanya memakai `&str`, sedangkan fungsi yang **membuat** teks baru mengembalikan `String`. Detailnya dibahas di modul Ownership.'),
      gaya(['rs_nama_fungsi', 'rs_rustfmt'], 'Nama fungsi dan variabel memakai snake_case. Format kode dirapikan otomatis oleh rustfmt; di Tempa, catatan rustfmt muncul di panel hasil dan bisa diperbaiki dengan satu tombol.', R`fn SapaPengguna(Nama:&str)->String{
format!("Halo {}",Nama)
}`, R`fn sapa_pengguna(nama: &str) -> String {
    format!("Halo {nama}")
}`),
      ...ringkasan('`fn main()` = titik awal program; di Tempa sudah disediakan.', '`println!` mencetak, `format!` menghasilkan `String`.', 'Tipe parameter wajib ditulis; `-> Tipe` untuk nilai kembalian.', 'Ekspresi terakhir tanpa titik koma = nilai kembalian.'),
    ],
    panduan: [
      h('Fungsi 1: sapa(nama: &str) -> String'),
      contoh(['`sapa("Ani")`', '`"Halo, Ani! Selamat belajar Rust."`'], ['`sapa("Budi")`', '`"Halo, Budi! Selamat belajar Rust."`']),
      langkah('Hapus `todo!()` di badan fungsi. `todo!()` adalah penanda "belum dikerjakan" yang membuat program panic bila dipanggil.', 'Tulis `format!(...)` dengan teks persis seperti contoh, dan `{}` (atau `{nama}`) di posisi nama.', 'Jangan beri titik koma setelah `format!(...)` karena itulah nilai kembaliannya.'),
      awas('Perhatikan tanda baca: koma setelah "Halo", tanda seru setelah nama, dan titik di akhir kalimat.'),
      h('Fungsi 2: kartu(nama: &str, umur: u32) -> String'),
      contoh(['`kartu("Ani", 20)`', '`"Nama: Ani | Umur: 20 tahun"`']),
      langkah('Satu `format!` dengan dua placeholder.', 'Spasi di sekitar `|` harus ada.'),
      info('Tekan "Jalankan tes". Bila kompilasi gagal, pesan compiler muncul dengan nomor baris kodemu. Baca dari baris yang diawali `error`.'),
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
    id: 'rs-102-variabel', minutes: 22,
    title: 'Variabel, mut, shadowing & const',
    kasus: 'Kamu menghitung gaji petugas dengan bonus, panjang isian setelah spasi dibuang, dan harga setelah pajak. Di Rust, cara kamu mendeklarasikan variabel menentukan apakah nilainya boleh berubah.',
    brief: ['`tambah_bonus(gaji: u32, persen: u32) -> u32`: gaji ditambah `gaji * persen / 100`. Gunakan variabel `mut`.', '`panjang_bersih(teks: &str) -> usize`: panjang teks setelah spasi di awal/akhir dibuang. Gunakan shadowing (`let teks = teks.trim();`).', 'Buat konstanta `TARIF_PAJAK: f64 = 0.11` dan fungsi `harga_dengan_pajak(harga: f64) -> f64`.'],
    hints: ['[[let mut total = gaji; total += gaji * persen / 100;]]', '[[const TARIF_PAJAK: f64 = 0.11;]] di luar fungsi', '[[harga * (1.0 + TARIF_PAJAK)]]'],
    materi: [
      ...tujuan('Mendeklarasikan variabel dengan `let`.', 'Memahami mengapa variabel Rust tidak bisa diubah secara bawaan, dan kapan memakai `mut`.', 'Memakai shadowing untuk mengubah bentuk data.', 'Membuat konstanta dengan `const`.'),
      h('let: variabel yang tidak bisa diubah'),
      p('Di Python, variabel bisa diubah kapan saja. Di Rust, `let x = 5;` membuat variabel yang **immutable** (tidak bisa diubah). Ini bukan untuk menyusahkan: bila sebuah nilai tidak boleh berubah, kamu dan compiler sama-sama yakin nilainya tetap sama di seluruh fungsi, sehingga bug karena "nilai berubah diam-diam" berkurang.'),
      kode('Compiler menolak perubahan', R`let gaji = 4_000_000;
gaji = 4_500_000;`, 'Error: `cannot assign twice to immutable variable gaji`. Compiler bahkan menyarankan perbaikannya: tambahkan `mut`. Garis bawah di angka hanya pemisah agar mudah dibaca.'),
      h('let mut: variabel yang boleh berubah'),
      kode('Penjumlah', R`let mut total = 0;
total += 10;
total += 5;
println!("{total}");`, 'Hasil 15. `+=` adalah singkatan `total = total + 10`.'),
      h('Shadowing: nama sama, variabel baru'),
      p('Shadowing berarti menulis `let` lagi dengan nama yang sama. Variabel lama "tertutup bayangan" oleh variabel baru. Berbeda dengan `mut`, shadowing boleh mengganti **tipe**. Sangat berguna saat membersihkan data bertahap.'),
      kode('Shadowing bertahap', R`let umur = "  34  ";
let umur = umur.trim();
let umur: u32 = umur.parse().unwrap();`, 'Tiga variabel bernama `umur`: teks mentah (`&str`), teks bersih (`&str`), lalu angka (`u32`). Tanpa shadowing kamu harus membuat nama `umur_mentah`, `umur_bersih`, `umur_angka`.'),
      tabel(['', '`let mut`', 'Shadowing `let` lagi'], ['Mengubah nilai', 'ya', 'ya (membuat variabel baru)'], ['Mengubah tipe', 'tidak', 'ya'], ['Cocok untuk', 'penjumlah, penghitung dalam loop', 'membersihkan / mengonversi data bertahap']),
      h('const: konstanta'),
      p('Konstanta adalah nilai tetap yang diketahui saat kompilasi, misalnya tarif pajak atau batas umur. Konstanta **wajib** diberi tipe dan ditulis HURUF_BESAR. Biasanya diletakkan di luar fungsi agar bisa dipakai di mana saja.'),
      kode('Konstanta', R`const BATAS_LANSIA: u32 = 65;
const TARIF_PAJAK: f64 = 0.11;`),
      gaya(['rs_konstanta', 'rs_nama_fungsi'], 'Konstanta SCREAMING_SNAKE_CASE; variabel dan fungsi snake_case. Bila dilanggar, compiler Rust sendiri memberi peringatan `non_upper_case_globals` atau `non_snake_case`.', R`const tarifPajak: f64 = 0.11;
let TotalGaji = 0;`, R`const TARIF_PAJAK: f64 = 0.11;
let total_gaji = 0;`),
      ...ringkasan('`let` = tidak bisa diubah; `let mut` = boleh diubah.', 'Shadowing (`let` dengan nama sama) membuat variabel baru, boleh berbeda tipe.', '`const NAMA: Tipe = nilai;` untuk nilai tetap, tipe wajib ditulis.'),
    ],
    panduan: [
      h('Fungsi 1: tambah_bonus(gaji, persen)'),
      contoh(['`tambah_bonus(4_000_000, 10)`', '`4_400_000`'], ['`tambah_bonus(1000, 0)`', '`1000`']),
      langkah('Buat `let mut total = gaji;`.', 'Tambahkan bonus: `total += gaji * persen / 100;`.', 'Kembalikan `total` di baris terakhir tanpa titik koma.'),
      awas('Urutan operasi penting untuk bilangan bulat: `gaji * persen / 100` mengalikan dulu baru membagi. `gaji * (persen / 100)` akan menghasilkan 0 karena `10 / 100` = 0 pada bilangan bulat.'),
      h('Fungsi 2: panjang_bersih(teks)'),
      contoh(['`"  Sibolga  "`', '`7`'], ['`"   "`', '`0`']),
      langkah('`let teks = teks.trim();` (shadowing).', 'Kembalikan `teks.len()`. Tipe `usize` adalah bilangan bulat untuk ukuran/indeks.'),
      h('Konstanta dan fungsi 3: harga_dengan_pajak(harga)'),
      contoh(['`harga_dengan_pajak(100.0)`', '`111.0` (kurang lebih)']),
      langkah('Di luar semua fungsi, tulis `const TARIF_PAJAK: f64 = 0.11;`.', 'Kembalikan `harga * (1.0 + TARIF_PAJAK)`.'),
      awas('Rust tidak otomatis mengubah `1` menjadi `1.0`. Pada perhitungan `f64`, tulis literal desimal `1.0`.'),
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
`,
    tests: R`tes! {
    "Bonus 10%" => { assert_eq!(tambah_bonus(4_000_000, 10), 4_400_000); }
    "Tanpa bonus" => { assert_eq!(tambah_bonus(1000, 0), 1000); }
    "Panjang setelah trim" => { assert_eq!(panjang_bersih("  Sibolga  "), 7); assert_eq!(panjang_bersih("   "), 0); }
    "Konstanta tarif pajak" => { assert!(tempa::dekat(TARIF_PAJAK, 0.11)); }
    "Harga dengan pajak" => { assert!(tempa::dekat(harga_dengan_pajak(100.0), 111.0)); }
}`,
  },
  {
    id: 'rs-103-tipe', minutes: 25,
    title: 'Tipe data skalar & konversi',
    kasus: 'Data sensor suhu, rata-rata nilai ujian, stok gudang yang tidak boleh melewati batas tipe, dan pengecekan huruf vokal: semuanya menuntut tipe data yang tepat.',
    brief: ['`celsius_ke_fahrenheit(c: f64) -> f64` = c × 9/5 + 32.', '`rata_rata_bulat(a: i32, b: i32) -> i32`: rata-rata dua bilangan bulat, dibulatkan ke bawah menuju nol (pembagian bilangan bulat).', '`tambah_jenuh(a: u8, b: u8) -> u8`: penjumlahan yang berhenti di 255 tanpa panic.', '`adalah_vokal(c: char) -> bool`: true untuk a, i, u, e, o (huruf besar maupun kecil).', '`ke_persen(bagian: u32, total: u32) -> f64`: persentase sebagai desimal, misalnya 1 dari 4 = 25.0. Gunakan `as f64`.'],
    hints: ['[[c * 9.0 / 5.0 + 32.0]]', '[[a.saturating_add(b)]]', "[[matches!(c.to_ascii_lowercase(), 'a' | 'i' | 'u' | 'e' | 'o')]]", '[[bagian as f64 / total as f64 * 100.0]]'],
    materi: [
      ...tujuan('Mengenal tipe bilangan bulat bertanda (`i`) dan tidak bertanda (`u`) beserta ukurannya.', 'Membedakan `f64`, `bool`, dan `char`.', 'Mengubah tipe secara eksplisit dengan `as`.', 'Memahami overflow dan cara menanganinya.'),
      h('Kenapa Rust peduli ukuran angka?'),
      p('Di Python, angka bisa sebesar apa pun. Di Rust, kamu memilih tipe dengan ukuran tertentu. Ini membuat program hemat memori dan cepat, sekaligus memaksa kamu berpikir: "nilai ini bisa negatif atau tidak? Seberapa besar?"'),
      tabel(['Tipe', 'Rentang', 'Contoh pemakaian'], ['`u8`', '0 sampai 255', 'warna piksel, umur'], ['`i32`', '±2,1 miliar', 'bawaan untuk bilangan bulat'], ['`u32`', '0 sampai 4,2 miliar', 'jumlah, ID'], ['`i64` / `u64`', 'sangat besar', 'uang dalam rupiah, timestamp'], ['`usize`', 'tergantung komputer (64-bit)', 'panjang dan indeks koleksi'], ['`f64`', 'desimal presisi ganda', 'bawaan untuk angka desimal'], ['`bool`', '`true` / `false`', 'status'], ['`char`', 'satu karakter Unicode', "`'a'`, `'é'`, emoji"]),
      p('Awalan `i` = *integer* bertanda (bisa negatif), `u` = *unsigned* (tidak bisa negatif). Angka di belakangnya = jumlah bit.'),
      h('Tidak ada konversi otomatis'),
      p('Rust **tidak** mengubah tipe diam-diam. `u32` tidak bisa langsung dibagi `f64`, bahkan `i32 + i64` pun ditolak. Kamu harus mengonversi sendiri dengan `as`. Kesannya repot, tetapi bug seperti "pembagian bulat tidak sengaja" jadi terlihat.'),
      kode('Konversi dengan as', R`let lulus: u32 = 3;
let total: u32 = 4;
let salah = lulus / total;
let benar = lulus as f64 / total as f64;`, '`salah` bernilai 0 (pembagian bulat). `benar` bernilai 0.75.'),
      h('Overflow'),
      p('`255u8 + 1` tidak muat di `u8`. Dalam mode debug (seperti di Tempa), program **panic** dengan pesan *attempt to add with overflow*. Rust menyediakan metode eksplisit agar kamu memilih perilakunya:'),
      tabel(['Metode', '`250u8` + 10 menghasilkan'], ['`checked_add`', '`None` (tidak ada hasil)'], ['`saturating_add`', '`255` (berhenti di batas)'], ['`wrapping_add`', '`4` (berputar dari 0)'], ['`+` biasa (debug)', 'panic']),
      h('char dan string berbeda'),
      p("Tanda kutip tunggal `'a'` = satu `char`. Tanda kutip ganda `\"a\"` = string. `char` di Rust berukuran 4 byte sehingga bisa menyimpan huruf apa pun termasuk aksara non-Latin."),
      kode('Mencocokkan beberapa nilai sekaligus', R`let c = 'E';
let vokal = matches!(c.to_ascii_lowercase(), 'a' | 'i' | 'u' | 'e' | 'o');`, '`matches!` bernilai `true` bila nilai cocok dengan salah satu pola yang dipisah `|`.'),
      gaya(['rs_manual_range'], 'Untuk mengecek apakah angka berada dalam rentang, Clippy menganjurkan `contains`, yang lebih jelas dibaca.', R`if suhu >= 20.0 && suhu < 30.0 {}`, R`if (20.0..30.0).contains(&suhu) {}`),
      ...ringkasan('`i` bertanda, `u` tidak bertanda; angka = jumlah bit.', '`i32` dan `f64` adalah tipe bawaan literal.', 'Konversi eksplisit dengan `as`.', 'Tangani overflow dengan `checked_*`, `saturating_*`, atau `wrapping_*`.'),
    ],
    panduan: [
      h('Fungsi 1: celsius_ke_fahrenheit'),
      contoh(['`0.0`', '`32.0`'], ['`100.0`', '`212.0`'], ['`-40.0`', '`-40.0`']),
      langkah('Semua literal harus desimal: `9.0`, `5.0`, `32.0`.'),
      h('Fungsi 2: rata_rata_bulat'),
      contoh(['`(7, 8)`', '`7`'], ['`(-3, -4)`', '`-3`']),
      langkah('`(a + b) / 2` pada `i32` otomatis membuang pecahan ke arah nol.'),
      h('Fungsi 3: tambah_jenuh'),
      contoh(['`(250, 10)`', '`255`'], ['`(1, 2)`', '`3`']),
      langkah('Pakai metode `saturating_add` pada `a`.'),
      awas('`a + b` biasa membuat tes panic karena overflow.'),
      h('Fungsi 4: adalah_vokal'),
      contoh(["`'a'`, `'E'`", '`true`'], ["`'b'`, `'Z'`", '`false`']),
      langkah('Kecilkan huruf dengan `to_ascii_lowercase()`, lalu cocokkan dengan `matches!`.'),
      h('Fungsi 5: ke_persen'),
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
    id: 'rs-104-ekspresi', minutes: 22,
    title: 'Fungsi, pernyataan & ekspresi',
    kasus: 'Di Rust, hampir semua hal adalah ekspresi yang menghasilkan nilai, termasuk `if` dan blok `{ }`. Memahami ini membuat kodemu ringkas tanpa variabel sementara.',
    brief: ['`maksimum(a: i32, b: i32) -> i32` memakai `if` sebagai ekspresi (tanpa `return`).', '`nilai_mutlak(x: i64) -> i64` tanpa memakai metode `abs`.', '`luas_lingkaran(r: f64) -> f64` memakai konstanta `std::f64::consts::PI`.', '`diskon(harga: u32, member: bool) -> u32`: member mendapat potongan 10% (pembagian bulat), selain itu harga tetap. Gunakan blok `if` sebagai nilai.'],
    hints: ['[[if a > b { a } else { b }]]', '[[if x < 0 { -x } else { x }]]', '[[PI * r * r]] setelah [[use std::f64::consts::PI;]]'],
    forbid: ['.abs(', '.max('],
    materi: [
      ...tujuan('Membedakan pernyataan (*statement*) dan ekspresi (*expression*).', 'Memakai `if` dan blok sebagai nilai.', 'Mengetahui kapan `return` dipakai.', 'Mengimpor konstanta dari pustaka standar dengan `use`.'),
      h('Pernyataan vs ekspresi'),
      p('**Pernyataan** melakukan sesuatu tetapi tidak menghasilkan nilai, contohnya `let x = 5;`. **Ekspresi** menghasilkan nilai, contohnya `5`, `x + 1`, pemanggilan fungsi, bahkan blok `{ }` dan `if`. Titik koma mengubah ekspresi menjadi pernyataan: nilainya dibuang dan diganti `()` ("unit", artinya "tidak ada nilai").'),
      kode('Blok sebagai ekspresi', R`let luas = {
    let p = 4;
    let l = 3;
    p * l
};`, 'Blok menghasilkan nilai ekspresi terakhirnya (12) yang disimpan ke `luas`. Variabel `p` dan `l` hanya hidup di dalam blok.'),
      h('if adalah ekspresi'),
      kode('Tidak perlu operator ternary', R`let status = if nilai >= 75 { "lulus" } else { "remedial" };`, 'Kedua cabang wajib menghasilkan tipe yang sama. Rust tidak punya `? :` karena `if` sudah bisa melakukannya.'),
      h('Kapan memakai return?'),
      p('Di akhir fungsi, cukup tulis ekspresinya. `return` dipakai untuk **keluar lebih awal**, misalnya saat validasi gagal di tengah fungsi.'),
      kode('return untuk keluar lebih awal', R`fn bagi(a: f64, b: f64) -> f64 {
    if b == 0.0 {
        return 0.0;
    }
    a / b
}`),
      info('rustfmt menulis `if` pendek dalam satu baris bila hasilnya disimpan ke variabel (`let x = if a { 1 } else { 2 };`), tetapi memecahnya menjadi beberapa baris bila `if` itu sendiri adalah ekspresi terakhir fungsi. Tidak perlu dihafal: tekan tombol "Rapikan dengan rustfmt".'),
      awas('Kesalahan pemula paling sering: memberi titik koma pada baris terakhir. Compiler menulis *mismatched types: expected i32, found ()* dan menyarankan *remove this semicolon*.'),
      h('use: mengimpor dari pustaka standar'),
      kode('Konstanta matematika', R`use std::f64::consts::PI;

fn keliling(r: f64) -> f64 {
    2.0 * PI * r
}`, '`std` adalah pustaka standar Rust. `::` memisahkan jalur modul, seperti folder.'),
      gaya(['rs_needless_return'], 'Clippy memberi peringatan bila `return` ditulis di baris terakhir fungsi karena tidak diperlukan.', R`fn kuadrat(x: i32) -> i32 {
    return x * x;
}`, R`fn kuadrat(x: i32) -> i32 {
    x * x
}`),
      ...ringkasan('Ekspresi menghasilkan nilai; titik koma membuangnya.', '`if` dan blok `{ }` adalah ekspresi; cabang harus bertipe sama.', '`return` hanya untuk keluar lebih awal.', '`use jalur::ke::Nama;` mengimpor item.'),
    ],
    panduan: [
      h('Fungsi 1: maksimum'),
      contoh(['`(3, 9)`', '`9`'], ['`(-2, -5)`', '`-2`']),
      langkah('Satu baris: `if a > b { a } else { b }` tanpa titik koma.'),
      awas('Latihan ini melarang `.max(` dan `.abs(` agar kamu berlatih `if` sebagai ekspresi.'),
      h('Fungsi 2: nilai_mutlak'),
      contoh(['`-7`', '`7`'], ['`12`', '`12`']),
      langkah('Bila negatif, kembalikan `-x`; selain itu `x`.'),
      h('Fungsi 3: luas_lingkaran'),
      contoh(['`1.0`', '`3.14159…`'], ['`2.0`', '`12.566…`']),
      langkah('Tambahkan `use std::f64::consts::PI;` di bagian atas kode.', 'Kembalikan `PI * r * r`.'),
      h('Fungsi 4: diskon'),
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
    id: 'rs-105-kontrol', minutes: 30,
    title: 'Kontrol alur: if, loop, while, for',
    kasus: 'Mengelompokkan umur responden, menghitung faktorial untuk peluang, menjumlahkan bilangan genap, dan permainan FizzBuzz klasik yang sering muncul di wawancara kerja.',
    brief: ["`kategori_umur(umur: u32) -> &'static str`: `\"anak\"` (< 15), `\"produktif\"` (15–64), `\"lansia\"` (≥ 65).", '`faktorial(n: u64) -> u64` dengan perulangan `for` (0! = 1).', '`jumlah_genap(n: u32) -> u32`: jumlah semua bilangan genap dari 1 sampai n (inklusif).', '`fizzbuzz(n: u32) -> String`: `"FizzBuzz"` bila habis dibagi 15, `"Fizz"` bila habis dibagi 3, `"Buzz"` bila habis dibagi 5, selain itu angkanya sebagai teks.', '`langkah_collatz(n: u64) -> u32`: jumlah langkah sampai n menjadi 1 (genap: n/2, ganjil: 3n+1). Gunakan `loop` atau `while`.'],
    hints: ['[[for i in 1..=n { hasil *= i; }]]', '[[(1..=n).filter(|x| x % 2 == 0).sum()]] juga boleh', '[[n.to_string()]] mengubah angka ke String'],
    materi: [
      ...tujuan('Menulis percabangan `if` / `else if` / `else`.', 'Memakai tiga jenis perulangan: `loop`, `while`, `for`.', 'Memahami rentang `a..b` dan `a..=b`.', 'Keluar dan melewati putaran dengan `break` dan `continue`.'),
      h('if bertingkat'),
      kode('Rantai kondisi', R`let kategori = if umur < 15 {
    "anak"
} else if umur < 65 {
    "produktif"
} else {
    "lansia"
};`, 'Kondisi `if` di Rust **wajib** bertipe `bool`. Menulis `if umur { }` (seperti di Python atau C) ditolak compiler.'),
      h('Tiga jenis perulangan'),
      tabel(['Perulangan', 'Kapan dipakai', 'Contoh'], ['`loop`', 'berulang sampai kamu `break`; bisa menghasilkan nilai', '`loop { ... break hasil; }`'], ['`while`', 'berulang selama kondisi benar', '`while n != 1 { ... }`'], ['`for`', 'menelusuri rentang atau koleksi; paling sering dipakai', '`for i in 1..=10 { ... }`']),
      kode('for dengan rentang', R`let mut total = 0;
for i in 1..=5 {
    total += i;
}`, '`1..=5` berisi 1, 2, 3, 4, 5. `1..5` berisi 1 sampai 4 (ujung kanan tidak termasuk). Hasil `total` = 15.'),
      kode('loop yang menghasilkan nilai', R`let mut tebakan = 1;
let hasil = loop {
    if tebakan * tebakan > 50 {
        break tebakan;
    }
    tebakan += 1;
};`, '`break tebakan;` menghentikan loop dan menjadikan `tebakan` (8) sebagai nilai `hasil`.'),
      kode('continue dan step_by', R`for i in (0..20).step_by(5) {
    if i == 10 {
        continue;
    }
    println!("{i}");
}`, 'Mencetak 0, 5, 15. `continue` langsung lanjut ke putaran berikutnya.'),
      h("&'static str"),
      p("Fungsi `kategori_umur` mengembalikan teks literal seperti `\"anak\"`. Teks literal tersimpan di dalam program selama program berjalan, sehingga tipenya `&'static str`: referensi teks yang hidup selamanya. Kamu cukup menuliskan tipenya; makna `'static` dibahas di modul lifetime."),
      h('Sisa bagi: % dan is_multiple_of'),
      p('Operator `%` menghasilkan sisa pembagian: `10 % 3` = 1, `10 % 2` = 0. Untuk bertanya "apakah n habis dibagi k?", bilangan tanpa tanda (`u8`, `u32`, `u64`, …) punya metode yang lebih jelas: `n.is_multiple_of(k)`. Clippy versi baru menyarankannya, jadi di Tempa pakailah `is_multiple_of` untuk tipe `u…`.'),
      gaya(['rs_multiple_of'], 'Untuk bilangan tanpa tanda, Clippy menganjurkan `is_multiple_of` alih-alih `% ... == 0`.', R`if n % 3 == 0 {}`, R`if n.is_multiple_of(3) {}`),
      gaya(['rs_needless_range_loop', 'rs_collapsible_else_if'], 'Clippy menyarankan iterasi langsung atas koleksi daripada lewat indeks, dan `else if` daripada `else { if }` bersarang.', R`for i in 0..data.len() {
    total += data[i];
}`, R`for x in &data {
    total += x;
}`),
      ...ringkasan('Kondisi `if` harus `bool`; `else if` untuk rantai.', '`loop` + `break nilai`, `while` dengan kondisi, `for` atas rentang/koleksi.', '`a..b` tidak termasuk b; `a..=b` termasuk b.', '`n.to_string()` mengubah angka menjadi `String`.'),
    ],
    panduan: [
      h('Fungsi 1: kategori_umur'),
      contoh(['`0`, `14`', '`"anak"`'], ['`15`, `64`', '`"produktif"`'], ['`65`, `90`', '`"lansia"`']),
      langkah('Rantai `if` / `else if` / `else` yang mengembalikan literal teks.'),
      h('Fungsi 2: faktorial'),
      contoh(['`0`', '`1`'], ['`5`', '`120`'], ['`20`', '`2432902008176640000`']),
      langkah('`let mut hasil = 1;`', '`for i in 1..=n { hasil *= i; }` (untuk n = 0, rentang kosong sehingga hasil tetap 1).', 'Kembalikan `hasil`.'),
      h('Fungsi 3: jumlah_genap'),
      contoh(['`10`', '`30` (2+4+6+8+10)'], ['`1`', '`0`']),
      langkah('Loop dari 1 sampai n; tambahkan bila `i.is_multiple_of(2)` (artinya sama dengan `i % 2 == 0`).'),
      h('Fungsi 4: fizzbuzz'),
      contoh(['`15`', '`"FizzBuzz"`'], ['`9`', '`"Fizz"`'], ['`10`', '`"Buzz"`'], ['`7`', '`"7"`']),
      langkah('Periksa 15 lebih dulu dengan `n.is_multiple_of(15)`! Bila 3 diperiksa duluan, 15 akan menjadi "Fizz".', 'Untuk teks literal, ubah ke `String` dengan `.to_string()` atau `String::from(...)`.', 'Untuk angka: `n.to_string()`.'),
      awas("Kembalian bertipe `String`, jadi `\"Fizz\"` (yang bertipe `&'static str`) harus diubah ke `String`."),
      h('Fungsi 5: langkah_collatz'),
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
        let hasil: Vec<&str> = [0, 14, 15, 64, 65, 90].iter().map(|&u| kategori_umur(u)).collect();
        assert_eq!(hasil, ["anak", "anak", "produktif", "produktif", "lansia", "lansia"]);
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
    id: 'rs-106-tuple-array', minutes: 25,
    title: 'Tuple & array',
    kasus: 'Data pengukuran harian (5 hari) disimpan dalam array, dan fungsi perlu mengembalikan dua nilai sekaligus (minimum dan maksimum). Tuple dan array adalah wadah paling sederhana di Rust.',
    brief: ['`min_maks(data: [i32; 5]) -> (i32, i32)` mengembalikan (minimum, maksimum).', '`tukar(p: (i32, i32)) -> (i32, i32)` menukar posisi dua nilai.', '`rata_rata(data: [f64; 4]) -> f64`.', '`hitung_di_atas(data: [i32; 5], batas: i32) -> usize`: banyaknya nilai yang lebih besar dari batas.'],
    hints: ['Mulai dengan [[let mut kecil = data[0];]]', 'Destrukturisasi: [[let (a, b) = p;]]', '[[data.iter().sum::<f64>() / data.len() as f64]]'],
    materi: [
      ...tujuan('Mengelompokkan beberapa nilai berbeda tipe dengan tuple.', 'Mengembalikan beberapa nilai dari fungsi.', 'Membuat array berukuran tetap dan menelusurinya.', 'Mengenal panic karena indeks di luar batas.'),
      h('Tuple: paket beberapa nilai'),
      kode('Membuat dan membongkar tuple', R`let responden = ("Ani", 34, 1.62);
println!("{}", responden.0);
let (nama, umur, tinggi) = responden;`, 'Tuple bisa berisi tipe berbeda. Elemen diakses dengan `.0`, `.1`, … atau dibongkar sekaligus (*destructuring*) dengan `let (a, b, c) = ...`.'),
      p('Tuple sangat praktis untuk mengembalikan lebih dari satu nilai dari fungsi: `fn min_maks(...) -> (i32, i32)`. Tuple kosong `()` disebut **unit**, nilai "tidak ada apa-apa" yang dikembalikan fungsi tanpa `->`.'),
      h('Array: deretan bertipe sama, panjang tetap'),
      kode('Array', R`let suhu: [f64; 5] = [28.5, 29.0, 31.2, 30.1, 27.8];
let pertama = suhu[0];
let jumlah = suhu.len();
let nol = [0; 10];`, 'Tipe `[f64; 5]` artinya array berisi 5 nilai `f64`. Panjangnya bagian dari tipe dan tidak bisa berubah. `[0; 10]` membuat 10 angka nol.'),
      awas('`suhu[10]` pada array berisi 5 elemen menyebabkan **panic**: *index out of bounds*. Rust selalu memeriksa batas indeks, sehingga tidak pernah membaca memori sembarangan seperti di C.'),
      h('Menelusuri array'),
      kode('Tiga cara', R`for s in suhu {
    println!("{s}");
}
for (i, s) in suhu.iter().enumerate() {
    println!("hari {i}: {s}");
}
let total: f64 = suhu.iter().sum();`, '`iter()` membuat *iterator*, alat untuk menelusuri elemen satu per satu. `enumerate()` menambahkan nomor urut. `sum()` menjumlahkan; tipe hasil perlu disebut karena `sum` bisa menghasilkan beberapa tipe.'),
      info('Untuk daftar yang panjangnya bisa bertambah, Rust memakai `Vec<T>` (vektor), dibahas di modul Koleksi. Array cocok untuk data berukuran pasti, misalnya 12 bulan atau 7 hari.'),
      gaya(['rs_useless_vec', 'rs_koma'], 'Bila panjang data tetap, array lebih ringan daripada `vec!`. Bila daftar ditulis di beberapa baris, beri koma setelah elemen terakhir.', R`let bulan = vec!["Jan", "Feb", "Mar"];`, R`let bulan = ["Jan", "Feb", "Mar"];`),
      ...ringkasan('Tuple `(a, b)`: beda tipe boleh; akses `.0`, bongkar dengan `let (x, y)`.', 'Array `[T; N]`: tipe sama, panjang tetap, akses `a[i]` dengan pemeriksaan batas.', '`iter()`, `enumerate()`, `sum()` untuk menelusuri.'),
    ],
    panduan: [
      h('Fungsi 1: min_maks'),
      contoh(['`[4, -2, 9, 0, 7]`', '`(-2, 9)`']),
      langkah('Simpan `let mut kecil = data[0];` dan `let mut besar = data[0];`.', 'Telusuri `for x in data`; perbarui `kecil` bila `x < kecil`, dan `besar` bila `x > besar`.', 'Kembalikan tuple `(kecil, besar)`.'),
      h('Fungsi 2: tukar'),
      contoh(['`(1, 2)`', '`(2, 1)`']),
      langkah('Bongkar `let (a, b) = p;` lalu kembalikan `(b, a)`.'),
      h('Fungsi 3: rata_rata'),
      contoh(['`[1.0, 2.0, 3.0, 6.0]`', '`3.0`']),
      langkah('Jumlahkan dengan `data.iter().sum::<f64>()` (sintaks `::<f64>` disebut *turbofish*, untuk menyebut tipe hasil).', 'Bagi dengan `data.len() as f64`.'),
      h('Fungsi 4: hitung_di_atas'),
      contoh(['`([5, 10, 15, 20, 25], 12)`', '`3`']),
      langkah('Penghitung `let mut n = 0;`, telusuri data, tambah bila `x > batas`.', 'Atau dengan iterator: `data.iter().filter(|&&x| x > batas).count()`.'),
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
    id: 'rs-107-tugas-bmi', minutes: 30, tugas: true,
    title: 'Tugas modul: kalkulator BMI',
    kasus: 'Puskesmas meminta alat kecil untuk menghitung Indeks Massa Tubuh (BMI) peserta posyandu lansia, menentukan kategorinya, dan menyusun satu baris laporan. Gabungkan semua yang sudah kamu pelajari di modul ini.',
    brief: ['`bmi(berat_kg: f64, tinggi_cm: f64) -> f64` = berat / (tinggi dalam meter)².', "`kategori_bmi(bmi: f64) -> &'static str`: `\"Kurus\"` (< 18,5), `\"Normal\"` (< 25), `\"Gemuk\"` (< 30), selain itu `\"Obesitas\"`.", '`laporan_bmi(nama: &str, berat_kg: f64, tinggi_cm: f64) -> String` → `"Ani: BMI 22.0 (Normal)"` (BMI satu desimal).', '`rata_bmi(data: [(f64, f64); 3]) -> f64`: rata-rata BMI dari tiga pasang (berat, tinggi).'],
    hints: ['[[let tinggi_m = tinggi_cm / 100.0;]]', 'Satu desimal: [[format!("{:.1}", nilai)]]', 'Bongkar tuple dalam loop: [[for (berat, tinggi) in data]]'],
    materi: [
      ...tujuan('Menggabungkan fungsi, konstanta, `if` bertingkat, format angka, tuple, dan array dalam satu tugas kecil.', 'Memecah masalah menjadi fungsi-fungsi kecil yang saling memanggil.'),
      h('Rumus BMI'),
      p('BMI = berat (kg) ÷ (tinggi (m))². Contoh: berat 55 kg, tinggi 158 cm = 1,58 m. BMI = 55 ÷ (1,58 × 1,58) = 55 ÷ 2,4964 ≈ 22,03.'),
      tabel(['BMI', 'Kategori (dipakai di tugas ini)'], ['< 18,5', 'Kurus'], ['18,5 – < 25', 'Normal'], ['25 – < 30', 'Gemuk'], ['≥ 30', 'Obesitas']),
      h('Format angka desimal'),
      kode('Mengatur jumlah desimal', R`let x = 22.0347;
let a = format!("{x:.1}");
let b = format!("{:.2}", x);`, 'Hasil `"22.0"` dan `"22.03"`. `:.1` artinya satu angka di belakang koma (dibulatkan).'),
      h('Fungsi memanggil fungsi'),
      p('Tugas yang baik dipecah. `laporan_bmi` tidak perlu menghitung ulang; ia cukup memanggil `bmi(...)` lalu `kategori_bmi(...)`. Begitu juga `rata_bmi` memanggil `bmi` untuk setiap pasangan data. Bila rumus BMI berubah, cukup ubah di satu tempat.'),
      gaya(['rs_konstanta', 'rs_rustfmt'], 'Ambang kategori lebih jelas sebagai konstanta bernama. Rapikan kode dengan rustfmt sebelum mengumpulkan tugas.', R`if b < 18.5 { "Kurus" }`, R`const BATAS_KURUS: f64 = 18.5;

if b < BATAS_KURUS {
    "Kurus"
}`),
      ...ringkasan('Pecah masalah menjadi fungsi kecil.', '`{:.1}` untuk satu desimal.', 'Telusuri array tuple dengan `for (a, b) in data`.'),
    ],
    panduan: [
      h('Fungsi 1: bmi'),
      contoh(['`bmi(55.0, 158.0)`', '≈ `22.03`'], ['`bmi(80.0, 160.0)`', '`31.25`']),
      langkah('Ubah tinggi ke meter, kuadratkan (`t * t` atau `t.powi(2)`), lalu bagi berat.'),
      h('Fungsi 2: kategori_bmi'),
      contoh(['`18.4`', '`"Kurus"`'], ['`18.5`, `24.9`', '`"Normal"`'], ['`25.0`', '`"Gemuk"`'], ['`30.0`', '`"Obesitas"`']),
      langkah('Rantai `if` dengan batas `<`, persis seperti tabel.'),
      h('Fungsi 3: laporan_bmi'),
      contoh(['`("Ani", 55.0, 158.0)`', '`"Ani: BMI 22.0 (Normal)"`']),
      langkah('`let b = bmi(berat_kg, tinggi_cm);`', '`format!("{nama}: BMI {b:.1} ({})", kategori_bmi(b))`.'),
      h('Fungsi 4: rata_bmi'),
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
