/** Modul Belajar Rust — Level 2 (Dasar), modul 5: iterator & closure. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, h, kodeMentah, p, ringkasan, tujuan } from './penjelasan/bantu.ts';
import { ambil, isi } from './rust-sumber.ts';
import { taskFn } from './rust-l1-fungsi.ts';
import { modulTask, type Task } from './tipe.ts';

const M1: BlokMateri[] = [
  ...tujuan('Menulis closure: `|x| x * 2`, `|a, b| a + b`, closure dengan block.', 'Memahami bahwa closure bisa menangkap variable di sekitarnya.', 'Menyimpan closure di variable dan memanggilnya.'),
  ...ambil('rs-211-vec', 'Closure: function kecil tanpa nama'),
  ...ambil('rs-215-closure', 'Closure menangkap variable'),
  kodeMentah('Closure di variable', R`fn main() {
    let pajak = 0.11;
    let dengan_pajak = |harga: f64| harga * (1.0 + pajak);
    let dua_kali = |x: i32| -> i32 { x * 2 };
    println!("{:.0}", dengan_pajak(100_000.0));
    println!("{}", dua_kali(21));
}`),
  p('Closure `dengan_pajak` memakai `pajak` dari luar tanpa menerimanya sebagai parameter. Inilah beda utama closure dengan function biasa: function `fn` tidak bisa melihat variable local di sekitarnya.'),
  ...ringkasan('`|param| expression` atau `|param| { ... }`.', 'Type parameter closure biasanya ditebak compiler.', 'Closure bisa menangkap variable di sekitarnya.', 'Closure disimpan di variable dan dipanggil seperti function.'),
];

const T1: Task[] = [
  taskFn({
    id: 'rs-l2i-1-1', title: 'Closure pertama', minutes: 6,
    brief: ['Lengkapi `terapkan_diskon(harga: &[f64], persen: f64) -> Vec<f64>`: buat closure `potong` yang menangkap `persen`, lalu pakai di dalam loop.'],
    hints: ['`let potong = |h: f64| h * (1.0 - persen / 100.0);`'],
    starter: R`fn terapkan_diskon(harga: &[f64], persen: f64) -> Vec<f64> {
    Vec::new()
}`,
    ref: R`fn terapkan_diskon(harga: &[f64], persen: f64) -> Vec<f64> {
    let potong = |h: f64| h * (1.0 - persen / 100.0);
    let mut hasil = Vec::new();
    for h in harga {
        hasil.push(potong(*h));
    }
    hasil
}`,
    tests: R`tes! {
    "Diskon 10%" => { assert_eq!(terapkan_diskon(&[100.0, 50.0], 10.0), vec![90.0, 45.0]); }
}`,
    panduan: ['Closure menangkap `persen`.', 'Panggil seperti function.'],
  }),
  taskFn({
    id: 'rs-l2i-1-2', title: 'Closure dengan block',
    brief: ['Lengkapi `label_nilai(nilai: &[u32]) -> Vec<String>` dengan closure ber-block yang mengembalikan `"lulus"` (≥ 75) atau `"remedial"`.'],
    hints: ['`let label = |n: u32| { if n >= 75 { ... } else { ... } };`'],
    starter: R`fn label_nilai(nilai: &[u32]) -> Vec<String> {
    Vec::new()
}`,
    ref: R`fn label_nilai(nilai: &[u32]) -> Vec<String> {
    let label = |n: u32| {
        if n >= 75 {
            String::from("lulus")
        } else {
            String::from("remedial")
        }
    };
    let mut hasil = Vec::new();
    for n in nilai {
        hasil.push(label(*n));
    }
    hasil
}`,
    tests: R`tes! {
    "Label" => { assert_eq!(label_nilai(&[80, 74]), vec!["lulus", "remedial"]); }
}`,
    panduan: ['Body closure boleh block dengan beberapa baris.'],
  }),
  taskFn({
    id: 'rs-l2i-1-3', title: 'retain dengan closure',
    brief: ['Lengkapi `di_atas(v: &mut Vec<i32>, batas: i32)`: simpan element yang lebih besar dari `batas`.'],
    hints: ['`v.retain(|x| *x > batas);`'],
    starter: R`fn di_atas(v: &mut Vec<i32>, batas: i32) {}`,
    ref: R`fn di_atas(v: &mut Vec<i32>, batas: i32) {
    v.retain(|x| *x > batas);
}`,
    tests: R`tes! {
    "Batas 3" => { let mut v = vec![1, 5, 3, 8]; di_atas(&mut v, 3); assert_eq!(v, vec![5, 8]); }
}`,
    panduan: ['Closure menerima `&i32`.'],
  }),
  taskFn({
    id: 'rs-l2i-1-4', title: 'sort_by_key',
    brief: ['Lengkapi `urut_panjang(v: &mut [String])`: urutkan dari teks terpendek (per karakter).'],
    hints: ['`v.sort_by_key(|s| s.chars().count());`'],
    starter: R`fn urut_panjang(v: &mut [String]) {}`,
    ref: R`fn urut_panjang(v: &mut [String]) {
    v.sort_by_key(|s| s.chars().count());
}`,
    tests: R`tes! {
    "Panjang" => { let mut v = [String::from("ekonomi"), String::from("BPS"), String::from("sensus")]; urut_panjang(&mut v); assert_eq!(v, [String::from("BPS"), String::from("sensus"), String::from("ekonomi")]); }
}`,
    panduan: ['Closure menghasilkan kunci pengurutan.'],
  }),
  taskFn({
    id: 'rs-l2i-1-5', title: 'Closure yang mengubah',
    brief: ['Lengkapi `hitung_genap(data: &[i32]) -> u32` memakai closure `catat` yang **mengubah** penghitung di luar (closure `mut`).'],
    hints: ['`let mut n = 0; let mut catat = |x: i32| if x % 2 == 0 { n += 1; };`', 'Setelah loop, closure tidak dipakai lagi sehingga `n` bisa dibaca.'],
    starter: R`fn hitung_genap(data: &[i32]) -> u32 {
    0
}`,
    ref: R`fn hitung_genap(data: &[i32]) -> u32 {
    let mut n = 0;
    let mut catat = |x: i32| {
        if x % 2 == 0 {
            n += 1;
        }
    };
    for x in data {
        catat(*x);
    }
    n
}`,
    tests: R`tes! {
    "Genap" => { assert_eq!(hitung_genap(&[1, 2, 4, 7, 10]), 3); }
}`,
    panduan: ['Closure yang mengubah tangkapannya harus disimpan di `let mut`.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Memahami iterator: sumber nilai yang malas (lazy).', 'Memakai adapter `map`, `filter` dan consumer `collect`, `sum`, `count`, `max`, `min`.', 'Memahami `|x|`, `|&x|`, `|&&x|` pada closure iterator.'),
  ...isi('rs-213-iterator', 'Mengubah teks dengan iterator'),
  ...ambil('rs-211-vec', 'Minimum, maksimum, dan fold'),
  ...ringkasan('`v.iter()` meminjam element; `into_iter()` mengambil ownership.', 'Adapter (`map`, `filter`) malas; consumer (`collect`, `sum`, `count`) menjalankan.', '`collect::<Vec<_>>()` atau anotasi type pada variable.', '`max`/`min` mengembalikan Option.'),
];

const T2: Task[] = [
  taskFn({
    id: 'rs-l2i-2-1', title: 'map & collect', minutes: 6,
    brief: ['Lengkapi `kuadrat_semua(data: &[i32]) -> Vec<i32>` dalam satu rantai iterator.'],
    hints: ['`data.iter().map(|x| x * x).collect()`'],
    starter: R`fn kuadrat_semua(data: &[i32]) -> Vec<i32> {
    Vec::new()
}`,
    ref: R`fn kuadrat_semua(data: &[i32]) -> Vec<i32> {
    data.iter().map(|x| x * x).collect()
}`,
    tests: R`tes! {
    "Kuadrat" => { assert_eq!(kuadrat_semua(&[1, -2, 3]), vec![1, 4, 9]); }
}`,
    panduan: ['Tiga langkah: iter, map, collect.'],
  }),
  taskFn({
    id: 'rs-l2i-2-2', title: 'filter & sum',
    brief: ['Lengkapi `total_besar(data: &[u32], batas: u32) -> u32`: jumlah element yang lebih besar dari batas.'],
    hints: ['`data.iter().filter(|x| **x > batas).sum()`'],
    starter: R`fn total_besar(data: &[u32], batas: u32) -> u32 {
    0
}`,
    ref: R`fn total_besar(data: &[u32], batas: u32) -> u32 {
    data.iter().filter(|x| **x > batas).sum()
}`,
    tests: R`tes! {
    "Batas 10" => { assert_eq!(total_besar(&[5, 15, 30, 10], 10), 45); }
}`,
    panduan: ['Di `filter`, element berupa `&&u32`.'],
  }),
  taskFn({
    id: 'rs-l2i-2-3', title: 'count',
    brief: ['Lengkapi `banyak_kata_panjang(teks: &str, minimal: usize) -> usize`: kata dengan minimal `minimal` karakter.'],
    hints: ['`teks.split_whitespace().filter(|k| k.chars().count() >= minimal).count()`'],
    starter: R`fn banyak_kata_panjang(teks: &str, minimal: usize) -> usize {
    0
}`,
    ref: R`fn banyak_kata_panjang(teks: &str, minimal: usize) -> usize {
    teks.split_whitespace()
        .filter(|k| k.chars().count() >= minimal)
        .count()
}`,
    tests: R`tes! {
    "Kalimat" => { assert_eq!(banyak_kata_panjang("data sensus ekonomi di kota", 5), 2); }
}`,
    panduan: ['`split_whitespace` juga iterator.'],
  }),
  taskFn({
    id: 'rs-l2i-2-4', title: 'max & min',
    brief: ['Lengkapi `rentang(data: &[i32]) -> Option<i32>`: max − min, None bila kosong.'],
    hints: ['`let max = data.iter().max()?;`'],
    starter: R`fn rentang(data: &[i32]) -> Option<i32> {
    None
}`,
    ref: R`fn rentang(data: &[i32]) -> Option<i32> {
    let max = data.iter().max()?;
    let min = data.iter().min()?;
    Some(max - min)
}`,
    tests: R`tes! {
    "Ada" => { assert_eq!(rentang(&[4, -2, 9]), Some(11)); }
    "Kosong" => { assert_eq!(rentang(&[]), None); }
}`,
    panduan: ['`max` dan `min` mengembalikan Option.'],
  }),
  taskFn({
    id: 'rs-l2i-2-5', title: 'Rantai lengkap',
    brief: ['Lengkapi `nama_lulus(data: &[(&str, u32)]) -> Vec<String>`: nama (huruf besar) dengan nilai ≥ 75, urutan asli.'],
    hints: ['`.filter(|(_, n)| *n >= 75).map(|(nama, _)| nama.to_uppercase()).collect()`'],
    starter: R`fn nama_lulus(data: &[(&str, u32)]) -> Vec<String> {
    Vec::new()
}`,
    ref: R`fn nama_lulus(data: &[(&str, u32)]) -> Vec<String> {
    data.iter()
        .filter(|(_, n)| *n >= 75)
        .map(|(nama, _)| nama.to_uppercase())
        .collect()
}`,
    tests: R`tes! {
    "Lulus" => { assert_eq!(nama_lulus(&[("ani", 80), ("budi", 60), ("cici", 75)]), vec!["ANI", "CICI"]); }
}`,
    panduan: ['Pattern tuple di parameter closure.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Memasangkan dua deret dengan `zip`.', 'Melihat jendela berurutan dengan `windows` dan potongan dengan `chunks`.', 'Merangkum dengan `fold`; adapter `enumerate`, `skip`, `take`, `rev`, `any`, `all`, `position`.'),
  ...isi('rs-214-iterator-lanjut'),
  ...ringkasan('`a.iter().zip(b.iter())` memberi pasangan.', '`windows(n)` jendela tumpang-tindih; `chunks(n)` potongan.', '`fold(awal, |acc, x| ...)` merangkum.', '`any`/`all` → bool; `position` → Option<usize>.'),
];

const T3: Task[] = [
  taskFn({
    id: 'rs-l2i-3-1', title: 'zip', minutes: 6,
    brief: ['Lengkapi `total_belanja(harga: &[u32], jumlah: &[u32]) -> u32`: Σ harga × jumlah.'],
    hints: ['`harga.iter().zip(jumlah).map(|(h, j)| h * j).sum()`'],
    starter: R`fn total_belanja(harga: &[u32], jumlah: &[u32]) -> u32 {
    0
}`,
    ref: R`fn total_belanja(harga: &[u32], jumlah: &[u32]) -> u32 {
    harga.iter().zip(jumlah).map(|(h, j)| h * j).sum()
}`,
    tests: R`tes! {
    "Tiga barang" => { assert_eq!(total_belanja(&[1000, 2500, 500], &[2, 1, 4]), 6500); }
}`,
    panduan: ['`zip` berhenti di deret terpendek.'],
  }),
  taskFn({
    id: 'rs-l2i-3-2', title: 'windows: kenaikan',
    brief: ['Lengkapi `naik(data: &[i32]) -> usize`: berapa kali nilai naik dari sebelumnya.'],
    hints: ['`data.windows(2).filter(|w| w[1] > w[0]).count()`'],
    starter: R`fn naik(data: &[i32]) -> usize {
    0
}`,
    ref: R`fn naik(data: &[i32]) -> usize {
    data.windows(2).filter(|w| w[1] > w[0]).count()
}`,
    tests: R`tes! {
    "Naik turun" => { assert_eq!(naik(&[1, 3, 2, 5, 5, 6]), 3); }
    "Satu" => { assert_eq!(naik(&[1]), 0); }
}`,
    panduan: ['Setiap jendela adalah slice 2 element.'],
  }),
  taskFn({
    id: 'rs-l2i-3-3', title: 'chunks: rata per minggu',
    brief: ['Lengkapi `rata_mingguan(harian: &[f64]) -> Vec<f64>`: rata-rata setiap 7 hari (potongan terakhir boleh kurang).'],
    hints: ['`harian.chunks(7).map(|c| c.iter().sum::<f64>() / c.len() as f64).collect()`'],
    starter: R`fn rata_mingguan(harian: &[f64]) -> Vec<f64> {
    Vec::new()
}`,
    ref: R`fn rata_mingguan(harian: &[f64]) -> Vec<f64> {
    harian
        .chunks(7)
        .map(|c| c.iter().sum::<f64>() / c.len() as f64)
        .collect()
}`,
    tests: R`tes! {
    "Sembilan hari" => { assert_eq!(rata_mingguan(&[1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 4.0, 6.0]), vec![1.0, 5.0]); }
}`,
    panduan: ['`sum::<f64>()` menyebut type hasil.'],
  }),
  taskFn({
    id: 'rs-l2i-3-4', title: 'fold',
    brief: ['Lengkapi `ke_angka(digit: &[u32]) -> u64`: `[1, 2, 7, 3]` → `1273`.'],
    hints: ['`digit.iter().fold(0, |acc, d| acc * 10 + *d as u64)`'],
    starter: R`fn ke_angka(digit: &[u32]) -> u64 {
    0
}`,
    ref: R`fn ke_angka(digit: &[u32]) -> u64 {
    digit.iter().fold(0, |acc, d| acc * 10 + *d as u64)
}`,
    tests: R`tes! {
    "1273" => { assert_eq!(ke_angka(&[1, 2, 7, 3]), 1273); }
    "Kosong" => { assert_eq!(ke_angka(&[]), 0); }
}`,
    panduan: ['Accumulator mulai 0.'],
  }),
  taskFn({
    id: 'rs-l2i-3-5', title: 'any, all, position',
    brief: ['Lengkapi `periksa(data: &[i32]) -> (bool, bool, Option<usize>)`: (ada yang negatif, semua genap, posisi nol pertama).'],
    hints: ['`data.iter().any(|x| *x < 0)`', '`data.iter().position(|x| *x == 0)`'],
    starter: R`fn periksa(data: &[i32]) -> (bool, bool, Option<usize>) {
    (false, false, None)
}`,
    ref: R`fn periksa(data: &[i32]) -> (bool, bool, Option<usize>) {
    (
        data.iter().any(|x| *x < 0),
        data.iter().all(|x| x % 2 == 0),
        data.iter().position(|x| *x == 0),
    )
}`,
    tests: R`tes! {
    "Campur" => { assert_eq!(periksa(&[2, -4, 0, 6]), (true, true, Some(2))); }
    "Ganjil" => { assert_eq!(periksa(&[1, 2]), (false, false, None)); }
}`,
    panduan: ['Tiga iterator terpisah.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Menulis function yang menerima closure dengan generic `F: Fn(...)`.', 'Membedakan `Fn`, `FnMut`, dan `FnOnce`.', 'Mengembalikan closure dengan `impl Fn`.'),
  ...isi('rs-215-closure', 'Closure menangkap variable'),
  ...ringkasan('`fn f<F: Fn(i32) -> i32>(g: F)` menerima closure apa pun yang cocok.', '`Fn` hanya membaca tangkapan, `FnMut` mengubah, `FnOnce` mengambil ownership.', '`fn buat() -> impl Fn(i32) -> i32 { move |x| ... }`.'),
];

const T4: Task[] = [
  taskFn({
    id: 'rs-l2i-4-1', title: 'Function menerima closure', minutes: 8,
    brief: ['Lengkapi `terapkan<F: Fn(i32) -> i32>(data: &[i32], f: F) -> Vec<i32>`.'],
    hints: ['`data.iter().map(|x| f(*x)).collect()`'],
    starter: R`fn terapkan<F: Fn(i32) -> i32>(data: &[i32], f: F) -> Vec<i32> {
    Vec::new()
}`,
    ref: R`fn terapkan<F: Fn(i32) -> i32>(data: &[i32], f: F) -> Vec<i32> {
    data.iter().map(|x| f(*x)).collect()
}`,
    tests: R`tes! {
    "Tambah satu" => { assert_eq!(terapkan(&[1, 2], |x| x + 1), vec![2, 3]); }
    "Menangkap" => { let k = 3; assert_eq!(terapkan(&[1, 2], |x| x * k), vec![3, 6]); }
}`,
    panduan: ['`F` adalah type closure yang dipilih pemanggil.'],
  }),
  taskFn({
    id: 'rs-l2i-4-2', title: 'Hitung dengan syarat',
    brief: ['Lengkapi `hitung_jika<F: Fn(&str) -> bool>(kata: &[&str], syarat: F) -> usize`.'],
    hints: ['`kata.iter().filter(|k| syarat(k)).count()`'],
    starter: R`fn hitung_jika<F: Fn(&str) -> bool>(kata: &[&str], syarat: F) -> usize {
    0
}`,
    ref: R`fn hitung_jika<F: Fn(&str) -> bool>(kata: &[&str], syarat: F) -> usize {
    kata.iter().filter(|k| syarat(k)).count()
}`,
    tests: R`tes! {
    "Awalan" => { assert_eq!(hitung_jika(&["sensus", "survei", "data"], |k| k.starts_with('s')), 2); }
}`,
    panduan: ['`&&str` otomatis menjadi `&str` saat dipanggil.'],
  }),
  taskFn({
    id: 'rs-l2i-4-3', title: 'FnMut',
    brief: ['Lengkapi `ulangi<F: FnMut()>(n: u32, mut f: F)`: panggil `f` sebanyak n kali.'],
    hints: ['`for _ in 0..n { f(); }`'],
    starter: R`fn ulangi<F: FnMut()>(n: u32, f: F) {}`,
    ref: R`fn ulangi<F: FnMut()>(n: u32, mut f: F) {
    for _ in 0..n {
        f();
    }
}`,
    tests: R`tes! {
    "Tiga kali" => { let mut c = 0; ulangi(3, || c += 2); assert_eq!(c, 6); }
}`,
    panduan: ['Closure yang mengubah tangkapan butuh `FnMut` dan parameter `mut`.'],
  }),
  taskFn({
    id: 'rs-l2i-4-4', title: 'Mengembalikan closure',
    brief: ['Lengkapi `pengali(k: i32) -> impl Fn(i32) -> i32`.'],
    hints: ['`move |x| x * k`'],
    starter: R`fn pengali(k: i32) -> impl Fn(i32) -> i32 {
    |x| x
}`,
    ref: R`fn pengali(k: i32) -> impl Fn(i32) -> i32 {
    move |x| x * k
}`,
    tests: R`tes! {
    "Kali tiga" => { let f = pengali(3); assert_eq!(f(5), 15); assert_eq!(f(-1), -3); }
}`,
    panduan: ['`move` memindahkan `k` ke dalam closure.'],
  }),
  taskFn({
    id: 'rs-l2i-4-5', title: 'Pemformat harga',
    brief: ['Lengkapi `pemformat(awalan: &str, desimal: usize) -> impl Fn(f64) -> String`: `pemformat("Rp ", 0)(12500.4)` → `"Rp 12500"`.'],
    hints: ['Salin awalan menjadi String dulu: `let a = awalan.to_string();`', '`move |x| format!("{a}{x:.desimal$}")`'],
    starter: R`fn pemformat(awalan: &str, desimal: usize) -> impl Fn(f64) -> String {
    |_| String::new()
}`,
    ref: R`fn pemformat(awalan: &str, desimal: usize) -> impl Fn(f64) -> String {
    let a = awalan.to_string();
    move |x| format!("{a}{x:.desimal$}")
}`,
    tests: R`tes! {
    "Rupiah" => { assert_eq!(pemformat("Rp ", 0)(12_500.4), "Rp 12500"); }
    "USD" => { assert_eq!(pemformat("$", 2)(3.5), "$3.50"); }
}`,
    panduan: ['Closure tidak boleh menyimpan `&str` milik pemanggil; salin dulu.', '`{x:.desimal$}` mengambil presisi dari variable.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Mengolah teks dengan iterator.', 'Menulis pipeline data yang ringkas dan terbaca.'),
  ...ambil('rs-213-iterator', 'Mengubah teks dengan iterator'),
  h('Loop atau iterator?'),
  p('Keduanya sah. Iterator unggul untuk transformasi yang jelas (`map`, `filter`, `sum`) dan sering sama cepatnya dengan loop karena compiler meng-optimasi rantai iterator. Loop `for` lebih jelas bila ada banyak kondisi, `break` di tengah, atau beberapa penampung sekaligus. Pilih yang paling mudah dibaca.'),
  ...ringkasan('`chars().rev().collect::<String>()` membalik teks.', '`split(...).map(str::trim)` merapikan potongan.', '`collect::<Result<Vec<_>, _>>()` berhenti di error pertama.'),
];

const T5: Task[] = [
  taskFn({
    id: 'rs-l2i-5-1', title: 'Balik kata', minutes: 6,
    brief: ['Lengkapi `balik_kata(teks: &str) -> String`: urutan kata dibalik, dipisah satu spasi.'],
    hints: ['`teks.split_whitespace().rev().collect::<Vec<_>>().join(" ")`'],
    starter: R`fn balik_kata(teks: &str) -> String {
    String::new()
}`,
    ref: R`fn balik_kata(teks: &str) -> String {
    teks.split_whitespace().rev().collect::<Vec<_>>().join(" ")
}`,
    tests: R`tes! {
    "Tiga" => { assert_eq!(balik_kata("satu  dua tiga"), "tiga dua satu"); }
}`,
    panduan: ['`join` menyambung Vec teks dengan pemisah.'],
  }),
  taskFn({
    id: 'rs-l2i-5-2', title: 'Palindrom',
    brief: ['Lengkapi `palindrom(teks: &str) -> bool`: abaikan selain huruf/digit dan huruf besar-kecil.'],
    hints: ['Kumpulkan dulu: `let c: Vec<char> = teks.chars().filter(|c| c.is_alphanumeric()).map(|c| c.to_ascii_lowercase()).collect();`', 'Bandingkan dengan `c.iter().eq(c.iter().rev())`.'],
    starter: R`fn palindrom(teks: &str) -> bool {
    false
}`,
    ref: R`fn palindrom(teks: &str) -> bool {
    let c: Vec<char> = teks
        .chars()
        .filter(|c| c.is_alphanumeric())
        .map(|c| c.to_ascii_lowercase())
        .collect();
    c.iter().eq(c.iter().rev())
}`,
    tests: R`tes! {
    "Ya" => { assert!(palindrom("Kasur ini rusak")); }
    "Tidak" => { assert!(!palindrom("Sibolga")); }
}`,
    panduan: ['Saring, normalkan, bandingkan dengan kebalikannya.'],
  }),
  taskFn({
    id: 'rs-l2i-5-3', title: 'Parse semua atau gagal',
    brief: ['Lengkapi `parse_semua(teks: &str) -> Result<Vec<i32>, std::num::ParseIntError>`: angka dipisah koma.'],
    hints: ['`teks.split(\',\').map(|b| b.trim().parse::<i32>()).collect()`'],
    starter: R`fn parse_semua(teks: &str) -> Result<Vec<i32>, std::num::ParseIntError> {
    Ok(Vec::new())
}`,
    ref: R`fn parse_semua(teks: &str) -> Result<Vec<i32>, std::num::ParseIntError> {
    teks.split(',').map(|b| b.trim().parse::<i32>()).collect()
}`,
    tests: R`tes! {
    "Valid" => { assert_eq!(parse_semua("1, 2,3"), Ok(vec![1, 2, 3])); }
    "Gagal" => { assert!(parse_semua("1, x").is_err()); }
}`,
    panduan: ['`collect` ke Result mengumpulkan semua Ok, atau berhenti di Err pertama.'],
  }),
  taskFn({
    id: 'rs-l2i-5-4', title: 'Inisial semua kata',
    brief: ['Lengkapi `inisial(teks: &str) -> String`: huruf pertama setiap kata, huruf besar.'],
    hints: ['`.filter_map(|k| k.chars().next())`'],
    starter: R`fn inisial(teks: &str) -> String {
    String::new()
}`,
    ref: R`fn inisial(teks: &str) -> String {
    teks.split_whitespace()
        .filter_map(|k| k.chars().next())
        .map(|c| c.to_ascii_uppercase())
        .collect()
}`,
    tests: R`tes! {
    "BPS" => { assert_eq!(inisial("badan pusat statistik"), "BPS"); }
    "Kosong" => { assert_eq!(inisial("  "), ""); }
}`,
    panduan: ['`filter_map` = map + buang None.', '`collect` ke String dari iterator char.'],
  }),
  taskFn({
    id: 'rs-l2i-5-5', title: 'Tugas modul: statistik penjualan harian', minutes: 30, tugas: true,
    kasus: 'Data penjualan 14 hari berupa teks `"hari:jumlah"` dipisah koma. Kamu menyusun ringkasan memakai iterator.',
    brief: [
      '`baca(teks: &str) -> Vec<(u32, u32)>`: pasangan (hari, jumlah); potongan yang tidak valid dilewati.',
      '`hari_terbaik(data: &[(u32, u32)]) -> Option<u32>`: hari dengan jumlah terbesar (hari terkecil bila seri).',
      '`rata_bergerak(data: &[(u32, u32)], n: usize) -> Vec<f64>`: rata-rata jumlah setiap jendela n hari berurutan.',
      '`tren(data: &[(u32, u32)]) -> String`: `"naik"` bila jumlah naik lebih sering daripada turun, `"turun"` sebaliknya, `"datar"` bila sama.',
    ],
    hints: ['`filter_map` dengan closure yang memakai `split_once(\':\')` dan `?` di dalam `|b| { ... }`. Closure boleh mengembalikan Option dengan `?`.', '`max_by(|a, b| a.1.cmp(&b.1).then(b.0.cmp(&a.0)))`', '`windows(n).map(...)`'],
    starter: R`fn main() {}`,
    ref: R`fn baca(teks: &str) -> Vec<(u32, u32)> {
    teks.split(',')
        .filter_map(|b| {
            let (h, j) = b.trim().split_once(':')?;
            Some((h.parse().ok()?, j.parse().ok()?))
        })
        .collect()
}

fn hari_terbaik(data: &[(u32, u32)]) -> Option<u32> {
    data.iter()
        .max_by(|a, b| a.1.cmp(&b.1).then(b.0.cmp(&a.0)))
        .map(|(h, _)| *h)
}

fn rata_bergerak(data: &[(u32, u32)], n: usize) -> Vec<f64> {
    data.windows(n)
        .map(|w| w.iter().map(|(_, j)| *j as f64).sum::<f64>() / n as f64)
        .collect()
}

fn tren(data: &[(u32, u32)]) -> String {
    let naik = data.windows(2).filter(|w| w[1].1 > w[0].1).count();
    let turun = data.windows(2).filter(|w| w[1].1 < w[0].1).count();
    let hasil = if naik > turun {
        "naik"
    } else if turun > naik {
        "turun"
    } else {
        "datar"
    };
    hasil.to_string()
}`,
    tests: R`tes! {
    "Baca" => { assert_eq!(baca("1:10, 2:15,x, 3:abc, 4:5"), vec![(1, 10), (2, 15), (4, 5)]); }
    "Terbaik" => { assert_eq!(hari_terbaik(&[(1, 10), (2, 30), (3, 30)]), Some(2)); assert_eq!(hari_terbaik(&[]), None); }
    "Rata bergerak" => { assert_eq!(rata_bergerak(&[(1, 2), (2, 4), (3, 6)], 2), vec![3.0, 5.0]); }
    "Tren" => { assert_eq!(tren(&[(1, 1), (2, 2), (3, 3), (4, 1)]), "naik"); assert_eq!(tren(&[(1, 1), (2, 1)]), "datar"); }
}`,
    panduan: ['`split_once` memecah di pemisah pertama dan mengembalikan Option.', 'Pakai `max_by` dengan aturan seri.', '`windows` untuk rata bergerak dan tren.'],
  }),
];

export const RS_L2_ITER = modulTask({
  id: 'rs-iter', bahasa: 'rust', level: 2, track: 'fondasi',
  judul: 'Iterator & closure',
  ringkas: 'Closure, iterator dan adapter (map, filter, zip, windows, fold), closure sebagai parameter dan return value, dan pipeline data teks. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Mana closure yang benar?', opsi: ['`fn |x| x + 1`', '`|x| x + 1`', '`(x) => x + 1`', '`lambda x: x + 1`'], jawab: 1, alasan: 'Closure Rust ditulis dengan pipa: `|param| expression`.' },
    { tanya: 'Apa kelebihan closure dibanding fn?', opsi: ['Selalu lebih cepat dijalankan daripada fn', 'Bisa menangkap variable di sekitarnya', 'Tidak perlu type', 'Bisa dipanggil sebelum didefinisikan'], jawab: 1, alasan: 'Closure bisa memakai variable local tempat ia dibuat.' },
    { tanya: 'Mengapa `v.iter().map(|x| x * 2);` tanpa consumer tidak melakukan apa-apa?', opsi: ['map rusak dan perlu diganti dengan loop for', 'Iterator bersifat lazy', 'Harus memakai for', 'Karena tidak ada titik koma'], jawab: 1, alasan: 'Adapter hanya dijalankan saat consumer meminta nilai.' },
    { tanya: '`[3, 1, 2].iter().max()` menghasilkan…', opsi: ['3', '`Some(&3)`', '`Some(3)`', '`Ok(3)`'], jawab: 1, alasan: '`iter()` memberi reference; `max` mengembalikan Option.' },
    { tanya: '`data.windows(2)` untuk `[1, 2, 3]` menghasilkan…', opsi: ['[1,2], [3]', '[1,2], [2,3]', '[1], [2], [3]', '[1,2,3]'], jawab: 1, alasan: 'Jendela tumpang-tindih bergeser satu.' },
    { tanya: '`fold(0, |acc, x| acc + x)` setara dengan…', opsi: ['count', 'sum', 'max', 'product'], jawab: 1, alasan: 'Accumulator ditambah setiap element.' },
    { tanya: 'Closure yang mengubah variable tangkapannya bertype…', opsi: ['`Fn`', '`FnMut`', '`FnOnce` saja', '`fn`'], jawab: 1, alasan: '`FnMut` boleh mengubah tangkapan.' },
    { tanya: 'Mengapa `move` diperlukan saat mengembalikan closure?', opsi: ['Agar program lebih cepat', 'Agar closure memiliki tangkapannya, bukan meminjam variable local', 'Agar closure bisa dipanggil dua kali', 'Tidak pernah diperlukan'], jawab: 1, alasan: 'Variable local hilang saat function selesai; closure harus memilikinya.' },
    { tanya: '`collect::<Result<Vec<_>, _>>()` pada iterator Result…', opsi: ['Membuang semua error dan menyimpan yang berhasil saja', 'Berhenti dan mengembalikan error pertama', 'Selalu Ok', 'Mengumpulkan error saja'], jawab: 1, alasan: 'Semua Ok → Ok(Vec); ada Err → Err pertama.' },
    { tanya: '`filter_map` setara dengan…', opsi: ['filter lalu count untuk menghitung yang lolos', 'map lalu membuang None', 'map lalu sort', 'filter lalu sum'], jawab: 1, alasan: 'Closure mengembalikan Option; None dibuang.' },
  ],
}, [
  { id: 'rs-l2i-m1', judul: 'Closure dasar', ringkas: 'Function kecil tanpa nama yang menangkap sekitarnya.', ajarkan: ['.sort_by_key'], materi: M1, task: T1 },
  { id: 'rs-l2i-m2', judul: 'Iterator: map, filter, collect', ringkas: 'Adapter dan consumer.', ajarkan: ['.collect', '.sum', '.max', '.min', '.filter', '.into_iter', '.iter_mut'], materi: M2, task: T2 },
  { id: 'rs-l2i-m3', judul: 'zip, windows, chunks & fold', ringkas: 'Iterator lanjutan.', ajarkan: ['.zip', '.windows', '.chunks', '.fold', '.any', '.all', '.position', '.rev', '.take', '.max_by', '.min_by'], materi: M3, task: T3 },
  { id: 'rs-l2i-m4', judul: 'Closure sebagai parameter & return value', ringkas: 'Fn, FnMut, FnOnce, impl Fn.', ajarkan: ['Fn', 'FnMut', 'FnOnce', 'move'], materi: M4, task: T4 },
  { id: 'rs-l2i-m5', judul: 'Pipeline teks dengan iterator', ringkas: 'Mengolah teks secara ringkas.', ajarkan: ['.join', '.eq', '.is_alphanumeric', '.filter_map', '.split_once'], materi: M5, task: T5 },
]);
