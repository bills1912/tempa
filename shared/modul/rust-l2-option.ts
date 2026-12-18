/** Modul Belajar Rust — Level 2 (Dasar), modul 3: Option, Result & pattern. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, h, kodeMentah, p, ringkasan, tujuan } from './penjelasan/bantu.ts';
import { ambil } from './rust-sumber.ts';
import { taskFn } from './rust-l1-fungsi.ts';
import { modulTask, type Task } from './tipe.ts';

const M1: BlokMateri[] = [
  ...tujuan('Memahami mengapa Rust tidak punya null.', 'Membuat function yang mengembalikan `Option<T>`: `Some(nilai)` atau `None`.', 'Membongkar Option dengan `match`.'),
  ...ambil('rs-204-option', 'Tidak ada null di Rust', 'Function yang mengembalikan Option'),
  kodeMentah('match atas Option', R`fn bagi(a: f64, b: f64) -> Option<f64> {
    if b == 0.0 {
        None
    } else {
        Some(a / b)
    }
}

fn main() {
    match bagi(10.0, 4.0) {
        Some(h) => println!("Hasil {h}"),
        None => println!("Tidak bisa dibagi nol"),
    }
}`),
  p('`Option<f64>` dibaca "mungkin ada sebuah f64". Pemanggil **dipaksa** menangani kemungkinan `None`, karena `Option<f64>` bukan `f64` dan tidak bisa langsung dihitung. Di bahasa lain, lupa memeriksa null adalah sumber crash paling umum; di Rust lupa memeriksa adalah error compile.'),
  ...ringkasan('`Option<T>` = `Some(T)` atau `None`.', 'Function yang mungkin tidak punya hasil mengembalikan Option.', '`match` dengan arm `Some(x)` dan `None` membongkar nilainya.'),
];

const T1: Task[] = [
  taskFn({
    id: 'rs-l2o-1-1', title: 'Bagi dengan aman', minutes: 6,
    brief: ['Lengkapi `bagi(a: i32, b: i32) -> Option<i32>`: `None` bila b = 0.'],
    hints: ['`if b == 0 { None } else { Some(a / b) }`'],
    starter: R`fn bagi(a: i32, b: i32) -> Option<i32> {
    Some(0)
}`,
    ref: R`fn bagi(a: i32, b: i32) -> Option<i32> {
    if b == 0 {
        None
    } else {
        Some(a / b)
    }
}`,
    tests: R`tes! {
    "Biasa" => { assert_eq!(bagi(10, 3), Some(3)); }
    "Nol" => { assert_eq!(bagi(10, 0), None); }
}`,
    panduan: ['Bungkus hasil dengan `Some`.'],
  }),
  taskFn({
    id: 'rs-l2o-1-2', title: 'Cari posisi',
    brief: ['Lengkapi `posisi(data: &[i32], x: i32) -> Option<usize>`: index pertama `x`, atau `None`.'],
    hints: ['`for (i, v) in data.iter().enumerate()` belum dipelajari; pakai penghitung `let mut i = 0;` dengan `while i < data.len()`.'],
    starter: R`fn posisi(data: &[i32], x: i32) -> Option<usize> {
    None
}`,
    ref: R`fn posisi(data: &[i32], x: i32) -> Option<usize> {
    let mut i = 0;
    while i < data.len() {
        if data[i] == x {
            return Some(i);
        }
        i += 1;
    }
    None
}`,
    tests: R`tes! {
    "Ada" => { assert_eq!(posisi(&[4, 8, 15, 8], 8), Some(1)); }
    "Tidak ada" => { assert_eq!(posisi(&[4, 8], 5), None); }
}`,
    panduan: ['Return `Some(i)` begitu ketemu.', '`None` setelah loop.'],
  }),
  taskFn({
    id: 'rs-l2o-1-3', title: 'Terbesar yang mungkin kosong',
    brief: ['Lengkapi `terbesar(data: &[i32]) -> Option<i32>`: `None` untuk slice kosong.'],
    hints: ['`if data.is_empty() { return None; }`'],
    starter: R`fn terbesar(data: &[i32]) -> Option<i32> {
    Some(0)
}`,
    ref: R`fn terbesar(data: &[i32]) -> Option<i32> {
    if data.is_empty() {
        return None;
    }
    let mut maks = data[0];
    for x in data {
        if *x > maks {
            maks = *x;
        }
    }
    Some(maks)
}`,
    tests: R`tes! {
    "Ada" => { assert_eq!(terbesar(&[3, 9, 2]), Some(9)); }
    "Kosong" => { assert_eq!(terbesar(&[]), None); }
}`,
    panduan: ['Guard untuk kosong, lalu pola terbesar.'],
  }),
  taskFn({
    id: 'rs-l2o-1-4', title: 'Membongkar dengan match',
    brief: ['Lengkapi `teks_hasil(h: Option<f64>) -> String`: `"Hasil: 2.50"` (dua desimal) atau `"Tidak ada hasil"`.'],
    hints: ['`match h { Some(x) => format!(...), None => ... }`'],
    starter: R`fn teks_hasil(h: Option<f64>) -> String {
    String::new()
}`,
    ref: R`fn teks_hasil(h: Option<f64>) -> String {
    match h {
        Some(x) => format!("Hasil: {x:.2}"),
        None => String::from("Tidak ada hasil"),
    }
}`,
    tests: R`tes! {
    "Ada" => { assert_eq!(teks_hasil(Some(2.5)), "Hasil: 2.50"); }
    "Tidak" => { assert_eq!(teks_hasil(None), "Tidak ada hasil"); }
}`,
    panduan: ['Dua arm.'],
  }),
  taskFn({
    id: 'rs-l2o-1-5', title: 'Field opsional',
    brief: ['`struct Responden { nama: String, telepon: Option<String> }`. Lengkapi `kontak(r: &Responden) -> String`: `"Ani (0812...)"` bila ada telepon, `"Ani (tanpa telepon)"` bila tidak.'],
    hints: ['`match &r.telepon { Some(t) => ..., None => ... }`'],
    starter: R`struct Responden {
    nama: String,
    telepon: Option<String>,
}

fn kontak(r: &Responden) -> String {
    String::new()
}`,
    ref: R`struct Responden {
    nama: String,
    telepon: Option<String>,
}

fn kontak(r: &Responden) -> String {
    match &r.telepon {
        Some(t) => format!("{} ({t})", r.nama),
        None => format!("{} (tanpa telepon)", r.nama),
    }
}`,
    tests: R`tes! {
    "Ada" => { let r = Responden { nama: String::from("Ani"), telepon: Some(String::from("0812")) }; assert_eq!(kontak(&r), "Ani (0812)"); }
    "Tidak" => { let r = Responden { nama: String::from("Budi"), telepon: None }; assert_eq!(kontak(&r), "Budi (tanpa telepon)"); }
}`,
    panduan: ['Match atas reference `&r.telepon` agar String tidak di-move.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Mengambil isi Option dengan `if let`, `unwrap_or`, dan `map`.', 'Memeriksa dengan `is_some` / `is_none`.', 'Memahami bahaya `unwrap` dan `expect`.'),
  ...ambil('rs-204-option', 'Mengambil isi Option', 'Mengubah Option tanpa membongkarnya', 'unwrap dan expect: hati-hati'),
  ...ringkasan('`if let Some(x) = opt { ... }` bila hanya peduli kasus Some.', '`opt.unwrap_or(bawaan)` memberi nilai cadangan.', '`opt.map(|x| ...)` mengubah isi tanpa membongkar.', '`unwrap()` panic bila None; hindari di kode produksi.'),
];

const T2: Task[] = [
  taskFn({
    id: 'rs-l2o-2-1', title: 'Nilai cadangan', minutes: 6,
    brief: ['Lengkapi `harga_atau_nol(h: Option<u32>) -> u32` dengan `unwrap_or`.'],
    hints: ['`h.unwrap_or(0)`'],
    starter: R`fn harga_atau_nol(h: Option<u32>) -> u32 {
    1
}`,
    ref: R`fn harga_atau_nol(h: Option<u32>) -> u32 {
    h.unwrap_or(0)
}`,
    tests: R`tes! {
    "Some" => { assert_eq!(harga_atau_nol(Some(500)), 500); }
    "None" => { assert_eq!(harga_atau_nol(None), 0); }
}`,
    panduan: ['Satu method.'],
  }),
  taskFn({
    id: 'rs-l2o-2-2', title: 'if let',
    brief: ['Lengkapi `tambah_bonus(gaji: &mut u32, bonus: Option<u32>)`: bila ada bonus, tambahkan ke gaji.'],
    hints: ['`if let Some(b) = bonus { *gaji += b; }`'],
    starter: R`fn tambah_bonus(gaji: &mut u32, bonus: Option<u32>) {}`,
    ref: R`fn tambah_bonus(gaji: &mut u32, bonus: Option<u32>) {
    if let Some(b) = bonus {
        *gaji += b;
    }
}`,
    tests: R`tes! {
    "Ada bonus" => { let mut g = 100; tambah_bonus(&mut g, Some(20)); assert_eq!(g, 120); }
    "Tanpa bonus" => { let mut g = 100; tambah_bonus(&mut g, None); assert_eq!(g, 100); }
}`,
    panduan: ['`if let` menjalankan block hanya bila pattern cocok.'],
  }),
  taskFn({
    id: 'rs-l2o-2-3', title: 'map pada Option',
    brief: ['Lengkapi `dalam_ribu(h: Option<u32>) -> Option<f64>`: bila ada, bagi 1000 sebagai f64.'],
    hints: ['`h.map(|x| x as f64 / 1000.0)`', '`|x| ...` adalah closure: function kecil tanpa nama. Detailnya ada di modul iterator; di sini cukup pola ini.'],
    starter: R`fn dalam_ribu(h: Option<u32>) -> Option<f64> {
    None
}`,
    ref: R`fn dalam_ribu(h: Option<u32>) -> Option<f64> {
    h.map(|x| x as f64 / 1000.0)
}`,
    tests: R`tes! {
    "Some" => { assert!(tempa::dekat(dalam_ribu(Some(2500)).unwrap(), 2.5)); }
    "None" => { assert!(dalam_ribu(None).is_none()); }
}`,
    panduan: ['`map` hanya mengubah isi bila Some.'],
  }),
  taskFn({
    id: 'rs-l2o-2-4', title: 'Hitung yang terisi',
    brief: ['Lengkapi `terisi(data: &[Option<u32>]) -> usize`: banyaknya element yang `Some`.'],
    hints: ['`if x.is_some() { n += 1; }`'],
    starter: R`fn terisi(data: &[Option<u32>]) -> usize {
    0
}`,
    ref: R`fn terisi(data: &[Option<u32>]) -> usize {
    let mut n = 0;
    for x in data {
        if x.is_some() {
            n += 1;
        }
    }
    n
}`,
    tests: R`tes! {
    "Campuran" => { assert_eq!(terisi(&[Some(1), None, Some(3), None]), 2); }
    "Kosong" => { assert_eq!(terisi(&[]), 0); }
}`,
    panduan: ['Pola penghitung dengan `is_some`.'],
  }),
  taskFn({
    id: 'rs-l2o-2-5', title: 'Jumlah yang terisi',
    brief: ['Lengkapi `jumlah_terisi(data: &[Option<u32>]) -> u32`: jumlahkan nilai yang ada, abaikan None.'],
    hints: ['`total += x.unwrap_or(0);`: None dihitung sebagai 0.'],
    starter: R`fn jumlah_terisi(data: &[Option<u32>]) -> u32 {
    0
}`,
    ref: R`fn jumlah_terisi(data: &[Option<u32>]) -> u32 {
    let mut total = 0;
    for x in data {
        total += x.unwrap_or(0);
    }
    total
}`,
    tests: R`tes! {
    "Campuran" => { assert_eq!(jumlah_terisi(&[Some(10), None, Some(5)]), 15); }
    "Semua None" => { assert_eq!(jumlah_terisi(&[None, None]), 0); }
}`,
    panduan: ['`unwrap_or` di dalam loop.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Memahami `Result<T, E>`: `Ok(nilai)` atau `Err(error)`.', 'Mengubah teks menjadi angka dengan `parse`.', 'Memecah teks dengan `split`.'),
  ...ambil('rs-205-result', 'Operasi yang bisa gagal', 'parse mengembalikan Result'),
  h('Memecah teks dengan split'),
  kodeMentah('split', R`fn main() {
    let baris = "1273;Sibolga;91000";
    for bagian in baris.split(';') {
        println!("[{bagian}]");
    }
}`),
  p('`split(pemisah)` memberikan potongan-potongan teks (`&str`) satu per satu, sehingga bisa ditelusuri dengan `for`. Gabungkan dengan `trim` dan `parse` untuk membaca data mentah.'),
  ...ringkasan('`Result<T, E>` = `Ok(T)` atau `Err(E)`.', '`"42".parse::<i32>()` menghasilkan `Result<i32, _>`.', '`match` dengan arm `Ok(x)` dan `Err(e)`.', '`teks.split(\';\')` memecah teks.'),
];

const T3: Task[] = [
  taskFn({
    id: 'rs-l2o-3-1', title: 'Parse umur', minutes: 6,
    brief: ['Lengkapi `umur(teks: &str) -> String`: `"Umur 34 tahun"` bila teks (setelah trim) angka `u32` valid, selain itu `"Umur tidak valid"`.'],
    hints: ['`match teks.trim().parse::<u32>() { Ok(n) => format!(...), Err(_) => ... }`'],
    starter: R`fn umur(teks: &str) -> String {
    String::new()
}`,
    ref: R`fn umur(teks: &str) -> String {
    match teks.trim().parse::<u32>() {
        Ok(n) => format!("Umur {n} tahun"),
        Err(_) => String::from("Umur tidak valid"),
    }
}`,
    tests: R`tes! {
    "Valid" => { assert_eq!(umur(" 34 "), "Umur 34 tahun"); }
    "Huruf" => { assert_eq!(umur("tiga"), "Umur tidak valid"); }
    "Negatif" => { assert_eq!(umur("-1"), "Umur tidak valid"); }
}`,
    panduan: ['Trim dulu, lalu parse.'],
  }),
  taskFn({
    id: 'rs-l2o-3-2', title: 'Result dengan pesan',
    brief: ['Lengkapi `cek_umur(umur: u32) -> Result<u32, String>`: `Err("umur tidak wajar")` bila lebih dari 120.'],
    hints: ['`if umur > 120 { Err(String::from("...")) } else { Ok(umur) }`'],
    starter: R`fn cek_umur(umur: u32) -> Result<u32, String> {
    Ok(0)
}`,
    ref: R`fn cek_umur(umur: u32) -> Result<u32, String> {
    if umur > 120 {
        Err(String::from("umur tidak wajar"))
    } else {
        Ok(umur)
    }
}`,
    tests: R`tes! {
    "Wajar" => { assert_eq!(cek_umur(40), Ok(40)); }
    "Tidak wajar" => { assert_eq!(cek_umur(200), Err(String::from("umur tidak wajar"))); }
}`,
    panduan: ['Bungkus hasil dengan `Ok` atau `Err`.'],
  }),
  taskFn({
    id: 'rs-l2o-3-3', title: 'Jumlah dari teks',
    brief: ['Lengkapi `jumlah_csv(teks: &str) -> Result<i32, String>`: `"3, 4,5"` → `Ok(12)`. Bila ada bagian yang bukan angka, `Err("bukan angka: <bagian>")` (bagian sudah di-trim).'],
    hints: ['`for b in teks.split(\',\') { let b = b.trim(); match b.parse::<i32>() { ... } }`'],
    starter: R`fn jumlah_csv(teks: &str) -> Result<i32, String> {
    Ok(0)
}`,
    ref: R`fn jumlah_csv(teks: &str) -> Result<i32, String> {
    let mut total = 0;
    for b in teks.split(',') {
        let b = b.trim();
        match b.parse::<i32>() {
            Ok(n) => total += n,
            Err(_) => return Err(format!("bukan angka: {b}")),
        }
    }
    Ok(total)
}`,
    tests: R`tes! {
    "Valid" => { assert_eq!(jumlah_csv("3, 4,5"), Ok(12)); }
    "Salah" => { assert_eq!(jumlah_csv("3, x, 5"), Err(String::from("bukan angka: x"))); }
}`,
    panduan: ['Akumulasi di dalam `Ok` arm.', 'Keluar lebih awal di `Err` arm.'],
  }),
  taskFn({
    id: 'rs-l2o-3-4', title: 'Membaca satu baris data',
    brief: ['`struct Baris { kode: u32, nama: String }`. Lengkapi `baca(baris: &str) -> Option<Baris>` untuk format `"1273;Sibolga"`. Kembalikan None bila kode bukan angka atau tidak ada `;`.'],
    hints: ['Simpan potongan ke dua variable `Option<&str>` lewat loop `split` dengan penghitung.', 'Atau cari posisi `;` dengan `char_indices` lalu potong.'],
    starter: R`struct Baris {
    kode: u32,
    nama: String,
}

fn baca(baris: &str) -> Option<Baris> {
    None
}`,
    ref: R`struct Baris {
    kode: u32,
    nama: String,
}

fn baca(baris: &str) -> Option<Baris> {
    for (i, c) in baris.char_indices() {
        if c == ';' {
            let kode = match baris[..i].trim().parse::<u32>() {
                Ok(k) => k,
                Err(_) => return None,
            };
            let nama = String::from(baris[i + 1..].trim());
            return Some(Baris { kode, nama });
        }
    }
    None
}`,
    tests: R`tes! {
    "Valid" => { let b = baca("1273;Sibolga").unwrap(); assert_eq!(b.kode, 1273); assert_eq!(b.nama, "Sibolga"); }
    "Kode salah" => { assert!(baca("ab;Sibolga").is_none()); }
    "Tanpa pemisah" => { assert!(baca("1273 Sibolga").is_none()); }
}`,
    panduan: ['Cari posisi `;`.', 'Parse bagian kiri; bagian kanan menjadi nama.'],
  }),
  taskFn({
    id: 'rs-l2o-3-5', title: 'Rata-rata dari teks',
    brief: ['Lengkapi `rata_teks(teks: &str) -> Result<f64, String>`: bilangan desimal dipisah spasi. `Err("data kosong")` bila tidak ada angka, `Err("bukan angka: <x>")` bila ada yang salah.'],
    hints: ['`split(\' \')` lalu lewati potongan kosong (spasi ganda) dengan `continue`.', 'Parse sebagai `f64`.'],
    starter: R`fn rata_teks(teks: &str) -> Result<f64, String> {
    Ok(0.0)
}`,
    ref: R`fn rata_teks(teks: &str) -> Result<f64, String> {
    let mut total = 0.0;
    let mut n = 0;
    for b in teks.split(' ') {
        if b.is_empty() {
            continue;
        }
        match b.parse::<f64>() {
            Ok(x) => {
                total += x;
                n += 1;
            }
            Err(_) => return Err(format!("bukan angka: {b}")),
        }
    }
    if n == 0 {
        return Err(String::from("data kosong"));
    }
    Ok(total / n as f64)
}`,
    tests: R`tes! {
    "Valid" => { assert!(tempa::dekat(rata_teks("80  92.5 77").unwrap(), 83.16666666666667)); }
    "Kosong" => { assert_eq!(rata_teks("   "), Err(String::from("data kosong"))); }
    "Salah" => { assert_eq!(rata_teks("1 dua 3"), Err(String::from("bukan angka: dua"))); }
}`,
    panduan: ['Dua penampung: total dan n.', 'Cek kosong setelah loop.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Meneruskan error dengan operator `?`.', 'Mengganti pesan error dengan `map_err`.', 'Mengubah Option menjadi Result dengan `ok_or`, dan sebaliknya dengan `ok()`.'),
  ...ambil('rs-205-result', 'map_err: mengganti error message', 'Operator ?', 'Option dan Result saling berubah'),
  ...ringkasan('`x?` mengambil isi Ok, atau langsung mengembalikan Err dari function.', '`?` juga bekerja pada Option di function yang mengembalikan Option.', '`.map_err(|e| ...)` mengubah type/pesan error.', '`opt.ok_or(err)` → Result; `res.ok()` → Option.'),
];

const T4: Task[] = [
  taskFn({
    id: 'rs-l2o-4-1', title: 'Operator ? pertama', minutes: 6,
    brief: ['Lengkapi `jumlah_dua(a: &str, b: &str) -> Result<i32, std::num::ParseIntError>` memakai `?`.'],
    hints: ['`let x = a.trim().parse::<i32>()?;`'],
    starter: R`fn jumlah_dua(a: &str, b: &str) -> Result<i32, std::num::ParseIntError> {
    Ok(0)
}`,
    ref: R`fn jumlah_dua(a: &str, b: &str) -> Result<i32, std::num::ParseIntError> {
    let x = a.trim().parse::<i32>()?;
    let y = b.trim().parse::<i32>()?;
    Ok(x + y)
}`,
    tests: R`tes! {
    "Valid" => { assert_eq!(jumlah_dua("2", " 40"), Ok(42)); }
    "Salah" => { assert!(jumlah_dua("2", "x").is_err()); }
}`,
    panduan: ['Dua `?`, lalu `Ok(...)`.'],
  }),
  taskFn({
    id: 'rs-l2o-4-2', title: 'map_err',
    brief: ['Lengkapi `baca_target(t: &str) -> Result<u32, String>`: parse; bila gagal `Err("target tidak valid: <t>")`.'],
    hints: ['`t.parse::<u32>().map_err(|_| format!("target tidak valid: {t}"))`'],
    starter: R`fn baca_target(t: &str) -> Result<u32, String> {
    Ok(0)
}`,
    ref: R`fn baca_target(t: &str) -> Result<u32, String> {
    t.parse::<u32>()
        .map_err(|_| format!("target tidak valid: {t}"))
}`,
    tests: R`tes! {
    "Valid" => { assert_eq!(baca_target("500"), Ok(500)); }
    "Salah" => { assert_eq!(baca_target("lima"), Err(String::from("target tidak valid: lima"))); }
}`,
    panduan: ['Rangkai `parse` dan `map_err`.'],
  }),
  taskFn({
    id: 'rs-l2o-4-3', title: '? dengan map_err',
    brief: ['Lengkapi `persen(terisi: &str, target: &str) -> Result<f64, String>`. Pesan error `"terisi tidak valid"` / `"target tidak valid"`; target 0 → `Err("target nol")`.'],
    hints: ['`let a = terisi.parse::<u32>().map_err(|_| String::from("terisi tidak valid"))?;`'],
    starter: R`fn persen(terisi: &str, target: &str) -> Result<f64, String> {
    Ok(0.0)
}`,
    ref: R`fn persen(terisi: &str, target: &str) -> Result<f64, String> {
    let a = terisi
        .parse::<u32>()
        .map_err(|_| String::from("terisi tidak valid"))?;
    let b = target
        .parse::<u32>()
        .map_err(|_| String::from("target tidak valid"))?;
    if b == 0 {
        return Err(String::from("target nol"));
    }
    Ok(a as f64 / b as f64 * 100.0)
}`,
    tests: R`tes! {
    "Valid" => { assert!(tempa::dekat(persen("347", "500").unwrap(), 69.4)); }
    "Terisi salah" => { assert_eq!(persen("x", "500"), Err(String::from("terisi tidak valid"))); }
    "Target nol" => { assert_eq!(persen("1", "0"), Err(String::from("target nol"))); }
}`,
    panduan: ['`map_err` lalu `?` untuk setiap input.'],
  }),
  taskFn({
    id: 'rs-l2o-4-4', title: 'Option menjadi Result',
    brief: ['Lengkapi `pertama_positif(data: &[i32]) -> Result<i32, String>`: element positif pertama, atau `Err("tidak ada angka positif")`.', 'Buat dulu function bantu `cari(data: &[i32]) -> Option<i32>`, lalu pakai `ok_or`.'],
    hints: ['`cari(data).ok_or(String::from("tidak ada angka positif"))`'],
    starter: R`fn cari(data: &[i32]) -> Option<i32> {
    None
}

fn pertama_positif(data: &[i32]) -> Result<i32, String> {
    Ok(0)
}`,
    ref: R`fn cari(data: &[i32]) -> Option<i32> {
    for x in data {
        if *x > 0 {
            return Some(*x);
        }
    }
    None
}

fn pertama_positif(data: &[i32]) -> Result<i32, String> {
    cari(data).ok_or(String::from("tidak ada angka positif"))
}`,
    tests: R`tes! {
    "Ada" => { assert_eq!(pertama_positif(&[-1, 0, 7, 9]), Ok(7)); }
    "Tidak" => { assert_eq!(pertama_positif(&[-1, 0]), Err(String::from("tidak ada angka positif"))); }
}`,
    panduan: ['`cari` mengembalikan Option.', '`ok_or` mengubahnya menjadi Result.'],
  }),
  taskFn({
    id: 'rs-l2o-4-5', title: '? pada Option',
    brief: ['Lengkapi `inisial(nama: &str) -> Option<String>`: huruf pertama kata pertama dan kata kedua, huruf besar. `"budi santoso"` → `Some("BS")`. None bila kurang dari dua kata.', 'Pakai `split_whitespace()` dan method `next()` dengan `?`.'],
    hints: ['`let mut kata = nama.split_whitespace();`', '`let a = kata.next()?.chars().next()?;`'],
    starter: R`fn inisial(nama: &str) -> Option<String> {
    None
}`,
    ref: R`fn inisial(nama: &str) -> Option<String> {
    let mut kata = nama.split_whitespace();
    let a = kata.next()?.chars().next()?;
    let b = kata.next()?.chars().next()?;
    Some(format!(
        "{}{}",
        a.to_ascii_uppercase(),
        b.to_ascii_uppercase()
    ))
}`,
    tests: R`tes! {
    "Dua kata" => { assert_eq!(inisial("budi santoso"), Some(String::from("BS"))); }
    "Spasi banyak" => { assert_eq!(inisial("  ani   rahma  lubis"), Some(String::from("AR"))); }
    "Satu kata" => { assert_eq!(inisial("budi"), None); }
}`,
    panduan: ['`next()` mengembalikan Option berikutnya.', '`?` keluar dengan None bila tidak ada.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Memakai pattern di banyak tempat: `let`, `if let`, `while let`, parameter.', 'Pattern slice: `[a, b]`, `[pertama, ..]`, `[]`.', 'Menggabungkan Option, Result, dan pattern dalam satu tugas.'),
  ...ambil('rs-206-pola', 'Pattern ada di mana-mana', 'Pattern slice', 'while let dan pattern di parameter'),
  ...ringkasan('Pattern slice: `[]`, `[x]`, `[a, b]`, `[a, ..]`, `[.., z]`.', '`while let Some(x) = it.next()` mengulang selama ada nilai.', 'Pattern bisa dipakai di parameter: `fn f(&(a, b): &(i32, i32))`.'),
];

const T5: Task[] = [
  taskFn({
    id: 'rs-l2o-5-1', title: 'Pattern slice', minutes: 8,
    brief: ['Lengkapi `deskripsi(data: &[i32]) -> String` dengan `match data`: `[]` → `"kosong"`, `[x]` → `"satu: x"`, `[a, b]` → `"dua: a dan b"`, lainnya `"banyak, mulai a"`.'],
    hints: ['`[a, ..] => format!("banyak, mulai {a}")`'],
    starter: R`fn deskripsi(data: &[i32]) -> String {
    String::new()
}`,
    ref: R`fn deskripsi(data: &[i32]) -> String {
    match data {
        [] => String::from("kosong"),
        [x] => format!("satu: {x}"),
        [a, b] => format!("dua: {a} dan {b}"),
        [a, ..] => format!("banyak, mulai {a}"),
    }
}`,
    tests: R`tes! {
    "Empat kasus" => {
        assert_eq!(deskripsi(&[]), "kosong"); assert_eq!(deskripsi(&[5]), "satu: 5");
        assert_eq!(deskripsi(&[1, 2]), "dua: 1 dan 2"); assert_eq!(deskripsi(&[9, 8, 7]), "banyak, mulai 9");
    }
}`,
    panduan: ['Empat arm pattern slice.'],
  }),
  taskFn({
    id: 'rs-l2o-5-2', title: 'while let',
    brief: ['Lengkapi `jumlah_sampai_kosong(teks: &str) -> u32`: jumlahkan angka di `teks.split(\',\')` sampai bertemu potongan yang bukan angka (berhenti di situ).', 'Pakai `while let Ok(n) = ...`.'],
    hints: ['`let mut it = teks.split(\',\');`', '`while let Some(b) = it.next() { ... }` lalu di dalamnya `match b.trim().parse::<u32>()`.'],
    starter: R`fn jumlah_sampai_kosong(teks: &str) -> u32 {
    0
}`,
    ref: R`fn jumlah_sampai_kosong(teks: &str) -> u32 {
    let mut it = teks.split(',');
    let mut total = 0;
    while let Some(Ok(n)) = it.next().map(|b| b.trim().parse::<u32>()) {
        total += n;
    }
    total
}`,
    tests: R`tes! {
    "Semua angka" => { assert_eq!(jumlah_sampai_kosong("1,2,3"), 6); }
    "Berhenti" => { assert_eq!(jumlah_sampai_kosong("1, 2, x, 10"), 3); }
}`,
    panduan: ['`while let` mengulang selama pattern cocok.', 'Pattern bersarang `Some(Ok(n))` mencocokkan dua lapis sekaligus.'],
  }),
  taskFn({
    id: 'rs-l2o-5-3', title: 'Pattern di parameter',
    brief: ['Lengkapi `jarak(&(x1, y1): &(f64, f64), &(x2, y2): &(f64, f64)) -> f64` (jarak Euclid).'],
    hints: ['`((x2 - x1).powi(2) + (y2 - y1).powi(2)).sqrt()`'],
    starter: R`fn jarak(a: &(f64, f64), b: &(f64, f64)) -> f64 {
    0.0
}`,
    ref: R`fn jarak(&(x1, y1): &(f64, f64), &(x2, y2): &(f64, f64)) -> f64 {
    ((x2 - x1).powi(2) + (y2 - y1).powi(2)).sqrt()
}`,
    tests: R`tes! {
    "3-4-5" => { assert!(tempa::dekat(jarak(&(0.0, 0.0), &(3.0, 4.0)), 5.0)); }
}`,
    panduan: ['Destructuring langsung di daftar parameter.', '`powi(2)` memangkatkan, `sqrt()` akar kuadrat.'],
  }),
  taskFn({
    id: 'rs-l2o-5-4', title: 'Perintah teks',
    brief: ['Lengkapi `jalankan(perintah: &str) -> Result<i32, String>` untuk perintah `"tambah 3 4"`, `"kali 2 5"`, `"negatif 7"`. Selain itu `Err("perintah tidak dikenal")`; angka salah `Err("angka tidak valid")`.'],
    hints: ['Pecah jadi kata: `let mut k = perintah.split_whitespace();`', 'Ambil nama: `match k.next()`; parse angka dengan `map_err` + `?` lewat function bantu `angka(x: Option<&str>) -> Result<i32, String>`.'],
    starter: R`fn jalankan(perintah: &str) -> Result<i32, String> {
    Ok(0)
}`,
    ref: R`fn angka(x: Option<&str>) -> Result<i32, String> {
    x.ok_or(String::from("angka tidak valid"))?
        .parse::<i32>()
        .map_err(|_| String::from("angka tidak valid"))
}

fn jalankan(perintah: &str) -> Result<i32, String> {
    let mut k = perintah.split_whitespace();
    match k.next() {
        Some("tambah") => Ok(angka(k.next())? + angka(k.next())?),
        Some("kali") => Ok(angka(k.next())? * angka(k.next())?),
        Some("negatif") => Ok(-angka(k.next())?),
        _ => Err(String::from("perintah tidak dikenal")),
    }
}`,
    tests: R`tes! {
    "Tambah" => { assert_eq!(jalankan("tambah 3 4"), Ok(7)); }
    "Kali" => { assert_eq!(jalankan("kali 2 5"), Ok(10)); }
    "Negatif" => { assert_eq!(jalankan("negatif 7"), Ok(-7)); }
    "Tidak dikenal" => { assert_eq!(jalankan("bagi 1 2"), Err(String::from("perintah tidak dikenal"))); }
    "Angka salah" => { assert_eq!(jalankan("tambah 1 x"), Err(String::from("angka tidak valid"))); assert_eq!(jalankan("kali 1"), Err(String::from("angka tidak valid"))); }
}`,
    panduan: ['Pattern `Some("tambah")` mencocokkan isi Option berupa teks.', 'Function bantu membuat setiap arm singkat.'],
  }),
  taskFn({
    id: 'rs-l2o-5-5', title: 'Tugas modul: validasi baris data survei', minutes: 30, tugas: true,
    kasus: 'Setiap baris hasil entri berbentuk `"kode;nama;umur;penghasilan"`. Penghasilan boleh kosong. Baris yang salah harus ditolak dengan pesan yang jelas.',
    brief: [
      '`struct Isian { kode: u32, nama: String, umur: u32, penghasilan: Option<u64> }` (derive Debug, PartialEq).',
      '`baca_isian(baris: &str) -> Result<Isian, String>`: tepat 4 kolom (`"jumlah kolom salah"`), kode angka (`"kode tidak valid"`), nama tidak kosong (`"nama kosong"`), umur angka ≤ 120 (`"umur tidak valid"`), penghasilan kosong → None, angka → Some, selain itu `"penghasilan tidak valid"`. Semua kolom di-trim.',
      '`ringkas(baris: &[&str]) -> (u32, u32)`: (jumlah baris valid, jumlah baris ditolak).',
    ],
    hints: ['Kumpulkan kolom dengan pattern slice: ubah `split` menjadi array sementara dengan menghitung, atau pakai `let mut k = baris.split(\';\');` lalu `k.next()` empat kali dan pastikan `k.next()` kelima `None`.', 'Penghasilan: `if p.is_empty() { None } else { Some(p.parse::<u64>().map_err(...)?) }`'],
    starter: R`fn main() {}`,
    ref: R`#[derive(Debug, PartialEq)]
struct Isian {
    kode: u32,
    nama: String,
    umur: u32,
    penghasilan: Option<u64>,
}

fn kolom(x: Option<&str>) -> Result<&str, String> {
    x.map(|s| s.trim())
        .ok_or(String::from("jumlah kolom salah"))
}

fn baca_isian(baris: &str) -> Result<Isian, String> {
    let mut k = baris.split(';');
    let kode = kolom(k.next())?;
    let nama = kolom(k.next())?;
    let umur = kolom(k.next())?;
    let hasil = kolom(k.next())?;
    if k.next().is_some() {
        return Err(String::from("jumlah kolom salah"));
    }
    let kode = kode
        .parse::<u32>()
        .map_err(|_| String::from("kode tidak valid"))?;
    if nama.is_empty() {
        return Err(String::from("nama kosong"));
    }
    let umur = match umur.parse::<u32>() {
        Ok(u) if u <= 120 => u,
        _ => return Err(String::from("umur tidak valid")),
    };
    let penghasilan = if hasil.is_empty() {
        None
    } else {
        Some(
            hasil
                .parse::<u64>()
                .map_err(|_| String::from("penghasilan tidak valid"))?,
        )
    };
    Ok(Isian {
        kode,
        nama: String::from(nama),
        umur,
        penghasilan,
    })
}

fn ringkas(baris: &[&str]) -> (u32, u32) {
    let mut valid = 0;
    let mut tolak = 0;
    for b in baris {
        if baca_isian(b).is_ok() {
            valid += 1;
        } else {
            tolak += 1;
        }
    }
    (valid, tolak)
}`,
    tests: R`tes! {
    "Valid lengkap" => { assert_eq!(baca_isian("12; Ani ;34;2500000"), Ok(Isian { kode: 12, nama: String::from("Ani"), umur: 34, penghasilan: Some(2_500_000) })); }
    "Penghasilan kosong" => { assert_eq!(baca_isian("13;Budi;40; ").unwrap().penghasilan, None); }
    "Kolom salah" => { assert_eq!(baca_isian("1;A;3"), Err(String::from("jumlah kolom salah"))); assert_eq!(baca_isian("1;A;3;4;5"), Err(String::from("jumlah kolom salah"))); }
    "Kode" => { assert_eq!(baca_isian("x;A;3;4"), Err(String::from("kode tidak valid"))); }
    "Nama" => { assert_eq!(baca_isian("1; ;3;4"), Err(String::from("nama kosong"))); }
    "Umur" => { assert_eq!(baca_isian("1;A;130;4"), Err(String::from("umur tidak valid"))); assert_eq!(baca_isian("1;A;tua;4"), Err(String::from("umur tidak valid"))); }
    "Penghasilan" => { assert_eq!(baca_isian("1;A;3;banyak"), Err(String::from("penghasilan tidak valid"))); }
    "Ringkas" => { assert_eq!(ringkas(&["1;A;3;4", "x;A;3;4", "2;B;5;"]), (2, 1)); }
}`,
    panduan: ['Ambil empat kolom dengan `next()`; pastikan tidak ada kolom kelima.', 'Validasi satu per satu dengan `map_err` dan `?`.', 'Guard di arm match: `Ok(u) if u <= 120 => u`.', '`ringkas` memakai `is_ok()`.'],
  }),
];

export const RS_L2_OPTION = modulTask({
  id: 'rs-option', bahasa: 'rust', level: 2, track: 'fondasi',
  judul: 'Option, Result & pattern',
  ringkas: 'Nilai yang mungkin tidak ada (Option), operasi yang bisa gagal (Result), operator ?, dan pattern matching di berbagai tempat. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Apa pengganti null di Rust?', opsi: ['`nil`', '`Option<T>`', '`0`', '`undefined`'], jawab: 1, alasan: '`Option<T>` memaksa kasus "tidak ada" ditangani.' },
    { tanya: 'Apa hasil `None.unwrap_or(5)` untuk `Option<i32>`?', opsi: ['None', '5', 'panic', '0'], jawab: 1, alasan: '`unwrap_or` memberi nilai cadangan.' },
    { tanya: 'Apa yang terjadi pada `None.unwrap()`?', opsi: ['Mengembalikan 0', 'Program panic', 'Mengembalikan None', 'Error compile'], jawab: 1, alasan: '`unwrap` panic bila None.' },
    { tanya: '`"42".parse::<u8>()` menghasilkan…', opsi: ['`42u8`', '`Ok(42)`', '`Some(42)`', '`"42"`'], jawab: 1, alasan: '`parse` mengembalikan Result.' },
    { tanya: 'Apa fungsi operator `?` pada Result?', opsi: ['Mencetak error', 'Mengambil isi Ok atau langsung mengembalikan Err', 'Mengubah Result menjadi bool', 'Mengabaikan error dan melanjutkan program'], jawab: 1, alasan: '`?` meneruskan error ke pemanggil.' },
    { tanya: 'Mengapa `?` tidak bisa dipakai di function yang mengembalikan `u32`?', opsi: ['`?` hanya untuk teks', 'Return type harus Result atau Option yang cocok', '`?` hanya untuk `main`', 'Bisa, tidak ada masalah'], jawab: 1, alasan: '`?` perlu tempat mengembalikan error.' },
    { tanya: '`opt.ok_or(e)` mengubah…', opsi: ['Result menjadi Option', 'Option menjadi Result', 'Option menjadi bool', 'Error menjadi String'], jawab: 1, alasan: 'None menjadi `Err(e)`, `Some(x)` menjadi `Ok(x)`.' },
    { tanya: 'Pattern `[a, ..]` cocok untuk slice…', opsi: ['tepat dua element', 'minimal satu element', 'kosong', 'tepat satu element'], jawab: 1, alasan: '`a` mengambil element pertama, `..` sisanya (boleh kosong).' },
    { tanya: '`if let Some(x) = opt { ... }` dipakai bila…', opsi: ['opt selalu Some', 'kita hanya peduli kasus Some', 'opt adalah Result', 'harus menangani semua kasus secara terpisah'], jawab: 1, alasan: '`if let` ringkas untuk satu pattern.' },
    { tanya: '`.map_err(|_| String::from("salah"))` berguna untuk…', opsi: ['Mengubah nilai Ok', 'Mengganti error dengan pesan sendiri', 'Membuang error', 'Mengubah Result menjadi Option'], jawab: 1, alasan: '`map_err` hanya mengubah sisi Err.' },
  ],
}, [
  { id: 'rs-l2o-m1', judul: 'Option: nilai yang mungkin tidak ada', ringkas: 'Some, None, dan match.', ajarkan: ['Option', 'Some', 'None'], materi: M1, task: T1 },
  { id: 'rs-l2o-m2', judul: 'Mengambil isi Option', ringkas: 'if let, unwrap_or, map, is_some.', ajarkan: ['.unwrap_or', '.map', '.is_some', '.is_none', '.unwrap', '.expect', 'closure'], materi: M2, task: T2 },
  { id: 'rs-l2o-m3', judul: 'Result, parse & split', ringkas: 'Operasi yang bisa gagal dan membaca teks.', ajarkan: ['Result', 'Ok', 'Err', '.parse', '.split', '.is_ok', '.is_err'], materi: M3, task: T3 },
  { id: 'rs-l2o-m4', judul: 'Operator ?, map_err & ok_or', ringkas: 'Meneruskan error dengan rapi.', ajarkan: ['?', '.map_err', '.ok_or', '.ok', 'std::num', 'num::ParseIntError', 'ParseIntError', '.split_whitespace', '.next'], materi: M4, task: T4 },
  { id: 'rs-l2o-m5', judul: 'Pattern di mana-mana', ringkas: 'Pattern slice, while let, parameter.', ajarkan: ['.powi', '.sqrt'], materi: M5, task: T5 },
]);
