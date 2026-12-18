/** Modul Belajar Rust — Level 1 (Pemula), modul 4: perulangan. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, h, kodeMentah, langkah, p, ringkasan, tabel, tujuan } from './penjelasan/bantu.ts';
import { ambil } from './rust-sumber.ts';
import { task } from './rust-l1-langkah.ts';
import { taskFn } from './rust-l1-fungsi.ts';
import { modulTask, type Task } from './tipe.ts';

/* Materi 1: loop & break */
const M1: BlokMateri[] = [
  ...tujuan('Mengulang kode dengan `loop`.', 'Menghentikan perulangan dengan `break`.', 'Mengembalikan nilai dari `loop` dengan `break nilai`.', 'Melacak jalannya loop dengan variable `mut`.'),
  h('Mengapa perlu perulangan'),
  p('Di modul sebelumnya, untuk menghitung bunga tiga tahun kamu menulis `modal *= 1.05;` tiga kali. Bagaimana kalau 30 tahun? Atau "sampai modal dua kali lipat", yang jumlah tahunnya belum diketahui? Di sinilah **perulangan** (*loop*) dipakai: menjalankan block kode berulang-ulang sampai suatu kondisi terpenuhi.'),
  h('loop: ulangi terus sampai break'),
  kodeMentah('Hitung mundur', R`fn main() {
    let mut n = 3;
    loop {
        println!("{n}");
        n -= 1;
        if n == 0 {
            break;
        }
    }
    println!("Mulai!");
}`),
  langkah('`loop { ... }` menjalankan isi block, lalu kembali ke awal block, terus-menerus.', 'Variable `n` dibuat **di luar** loop dengan `mut`, karena nilainya harus bertahan dan berubah di setiap putaran. Variable yang dibuat di dalam block loop dibuat ulang setiap putaran.', '`break;` menghentikan loop; program lanjut ke baris sesudah kurung kurawal penutup loop.', 'Tanpa `break`, loop berjalan selamanya. Di Tempa, program akan dihentikan karena melewati batas waktu.'),
  p('Satu putaran loop disebut **iterasi**. Cara terbaik memahami loop adalah menelusurinya di kertas: tulis nilai setiap variable di awal tiap iterasi.'),
  tabel(['Iterasi', '`n` di awal', 'Dicetak', '`n` setelah `-= 1`', 'break?'], ['1', '3', '3', '2', 'tidak'], ['2', '2', '2', '1', 'tidak'], ['3', '1', '1', '0', 'ya']),
  h('break dengan nilai'),
  p('`loop` adalah expression. `break nilai;` menghentikan loop **dan** menjadikan `nilai` sebagai hasil loop. Ini berguna untuk "cari sampai ketemu".'),
  kodeMentah('Pangkat dua pertama yang melewati batas', R`fn main() {
    let batas = 100;
    let mut x = 1;
    let hasil = loop {
        if x >= batas {
            break x;
        }
        x *= 2;
    };
    println!("{hasil}");
}`),
  p('Perhatikan titik koma setelah kurung kurawal penutup: `let hasil = loop { ... };` adalah satu statement `let`. Di dalam function, loop seperti ini juga boleh menjadi baris terakhir sehingga nilainya langsung menjadi return value.'),
  ...ambil('rs-105-kontrol', 'Pendalaman: loop yang tidak berhenti'),
  ...ringkasan('`loop { ... }` mengulang tanpa henti sampai `break`.', 'Variable yang berubah antar-iterasi dibuat di luar loop dengan `mut`.', '`break nilai;` menghentikan loop dan menghasilkan nilai.'),
];

const T1: Task[] = [
  task({
    id: 'rs-l1u-1-1', title: 'Hitung mundur dengan loop',
    brief: ['Dengan `loop` dan `break`, cetak angka 5 sampai 1, lalu `Selesai!`.'],
    hints: ['`let mut n = 5;` di luar loop.', 'Di dalam loop: cetak, kurangi, lalu `if n == 0 { break; }`.'],
    ref: R`fn main() {
    let mut n = 5;
    loop {
        println!("{n}");
        n -= 1;
        if n == 0 {
            break;
        }
    }
    println!("Selesai!");
}`,
    keluaran: '5\n4\n3\n2\n1\nSelesai!',
    wajib: [[R`\bloop\s*\{`, 'Memakai `loop`'], [R`\bbreak\b`, 'Memakai `break`']],
    panduan: ['Buat `n` dengan `let mut`.', 'Tulis `loop { }` berisi cetak, kurangi, dan pemeriksaan `break`.', 'Cetak `Selesai!` setelah loop.'],
  }),
  taskFn({
    id: 'rs-l1u-1-2', title: 'Pangkat dua pertama',
    brief: ['Lengkapi `pangkat_dua(batas: u32) -> u32`: bilangan pangkat dua terkecil (1, 2, 4, 8, ...) yang **lebih besar atau sama dengan** `batas`.', 'Gunakan `loop` dengan `break x`.'],
    hints: ['Mulai dari `let mut x = 1;`', 'Di dalam loop: bila `x >= batas` maka `break x;`, selain itu `x *= 2;`.'],
    starter: R`fn pangkat_dua(batas: u32) -> u32 {
    0
}`,
    ref: R`fn pangkat_dua(batas: u32) -> u32 {
    let mut x = 1;
    loop {
        if x >= batas {
            break x;
        }
        x *= 2;
    }
}`,
    tests: R`tes! {
    "Batas 100" => { assert_eq!(pangkat_dua(100), 128); }
    "Tepat 64" => { assert_eq!(pangkat_dua(64), 64); }
    "Batas 1" => { assert_eq!(pangkat_dua(1), 1); }
    "Batas 0" => { assert_eq!(pangkat_dua(0), 1); }
}`,
    panduan: ['Siapkan `x` mutable.', 'Loop menjadi baris terakhir function sehingga nilainya dikembalikan.'],
  }),
  taskFn({
    id: 'rs-l1u-1-3', title: 'Berapa bulan menabung?',
    brief: ['Lengkapi `bulan_menabung(target: u32, per_bulan: u32) -> u32`: setiap bulan tabungan bertambah `per_bulan`. Berapa bulan sampai tabungan mencapai target?', 'Target 0 berarti 0 bulan. `per_bulan` selalu lebih dari 0.'],
    hints: ['Dua variable mut: `tabungan` dan `bulan`.', 'Periksa dulu `if tabungan >= target { break bulan; }`, baru tambah.'],
    starter: R`fn bulan_menabung(target: u32, per_bulan: u32) -> u32 {
    0
}`,
    ref: R`fn bulan_menabung(target: u32, per_bulan: u32) -> u32 {
    let mut tabungan = 0;
    let mut bulan = 0;
    loop {
        if tabungan >= target {
            break bulan;
        }
        tabungan += per_bulan;
        bulan += 1;
    }
}`,
    tests: R`tes! {
    "Pas" => { assert_eq!(bulan_menabung(1_000_000, 250_000), 4); }
    "Tidak pas" => { assert_eq!(bulan_menabung(1_000_000, 300_000), 4); }
    "Target 0" => { assert_eq!(bulan_menabung(0, 50_000), 0); }
}`,
    panduan: ['Telusuri dengan target 1000000 dan 300000 per bulan di kertas.', 'Pastikan target 0 langsung menghasilkan 0.'],
  }),
  taskFn({
    id: 'rs-l1u-1-4', title: 'Langkah Collatz',
    brief: ['Lengkapi `langkah_collatz(n: i64) -> u32`: selama `n` belum 1, bila genap bagi 2, bila ganjil ubah menjadi `3n + 1`. Kembalikan banyaknya langkah.'],
    hints: ['`let mut n = n;` (shadowing) agar parameter bisa diubah.', 'Genap: `n % 2 == 0`.'],
    starter: R`fn langkah_collatz(n: i64) -> u32 {
    0
}`,
    ref: R`fn langkah_collatz(n: i64) -> u32 {
    let mut n = n;
    let mut langkah = 0;
    loop {
        if n == 1 {
            break langkah;
        }
        n = if n % 2 == 0 { n / 2 } else { 3 * n + 1 };
        langkah += 1;
    }
}`,
    tests: R`tes! {
    "n = 1" => { assert_eq!(langkah_collatz(1), 0); }
    "n = 6" => { assert_eq!(langkah_collatz(6), 8); }
    "n = 27" => { assert_eq!(langkah_collatz(27), 111); }
}`,
    panduan: ['Shadow parameter menjadi mutable.', 'Hentikan loop saat `n == 1`.', 'Ubah `n` dengan `if` expression, lalu tambah langkah.'],
  }),
  taskFn({
    id: 'rs-l1u-1-5', title: 'Faktor terkecil',
    brief: ['Lengkapi `faktor_terkecil(n: i32) -> i32`: pembagi terkecil `n` yang lebih besar dari 1. Contoh: 15 → 3, 49 → 7, 13 → 13. `n` selalu minimal 2.'],
    hints: ['Mulai `let mut d = 2;`, naikkan sampai `n % d == 0`.'],
    starter: R`fn faktor_terkecil(n: i32) -> i32 {
    0
}`,
    ref: R`fn faktor_terkecil(n: i32) -> i32 {
    let mut d = 2;
    loop {
        if n % d == 0 {
            break d;
        }
        d += 1;
    }
}`,
    tests: R`tes! {
    "15" => { assert_eq!(faktor_terkecil(15), 3); }
    "49" => { assert_eq!(faktor_terkecil(49), 7); }
    "Bilangan prima 13" => { assert_eq!(faktor_terkecil(13), 13); }
    "Genap" => { assert_eq!(faktor_terkecil(100), 2); }
}`,
    panduan: ['Mulai dari 2.', 'Bila habis membagi, `break d`; bila tidak, naikkan `d`.'],
  }),
];

/* Materi 2: while */
const M2: BlokMateri[] = [
  ...tujuan('Mengulang selama kondisi benar dengan `while`.', 'Memilih antara `loop` dan `while`.', 'Memecah angka menjadi digit dengan `%` dan `/`.'),
  h('while: ulangi selama kondisi benar'),
  p('Pola "periksa kondisi, lalu `break`" sangat sering, sehingga ada bentuk ringkasnya: `while kondisi { ... }`. Sebelum setiap iterasi, kondisi diperiksa; bila `true`, block dijalankan; bila `false`, loop selesai. Bila kondisinya sudah `false` sejak awal, block tidak dijalankan sama sekali.'),
  kodeMentah('while', R`fn main() {
    let mut n = 3;
    while n > 0 {
        println!("{n}");
        n -= 1;
    }
    println!("Mulai!");
}`),
  p('Bandingkan dengan contoh `loop` di materi sebelumnya: hasilnya sama, tetapi `while` lebih ringkas dan maksudnya langsung terbaca dari baris pertamanya. Bedanya, `while` tidak bisa menghasilkan nilai lewat `break nilai`.'),
  ...ambil('rs-109-latihan-dasar', 'Pattern 1: memecah angka menjadi digit'),
  kodeMentah('Menjumlahkan digit', R`fn main() {
    let mut n = 2026;
    let mut jumlah = 0;
    while n > 0 {
        jumlah += n % 10;
        n /= 10;
    }
    println!("{jumlah}");
}`),
  tabel(['Iterasi', '`n`', '`n % 10`', '`jumlah`', '`n` setelah `/= 10`'], ['1', '2026', '6', '6', '202'], ['2', '202', '2', '8', '20'], ['3', '20', '0', '8', '2'], ['4', '2', '2', '10', '0']),
  ...ambil('rs-105-kontrol', 'Pendalaman: memilih jenis loop'),
  ...ringkasan('`while kondisi { ... }` diperiksa sebelum setiap iterasi.', 'Bila kondisi salah sejak awal, block tidak dijalankan.', '`n % 10` mengambil digit terakhir, `n /= 10` membuangnya.'),
];

const T2: Task[] = [
  task({
    id: 'rs-l1u-2-1', title: 'Kelipatan tiga',
    brief: ['Dengan `while`, cetak kelipatan 3 dari 3 sampai 15, satu per baris.'],
    hints: ['`let mut n = 3; while n <= 15 { ...; n += 3; }`'],
    ref: R`fn main() {
    let mut n = 3;
    while n <= 15 {
        println!("{n}");
        n += 3;
    }
}`,
    keluaran: '3\n6\n9\n12\n15',
    wajib: [[R`\bwhile\b`, 'Memakai `while`']],
    panduan: ['Mulai dari 3.', 'Kondisi `n <= 15`.', 'Tambah 3 di setiap iterasi.'],
  }),
  taskFn({
    id: 'rs-l1u-2-2', title: 'Jumlah digit',
    brief: ['Lengkapi `jumlah_digit(n: u32) -> u32`. Contoh: 2026 → 10.'],
    hints: ['Lihat contoh "Menjumlahkan digit" di materi.', 'Shadow parameter: `let mut n = n;`'],
    starter: R`fn jumlah_digit(n: u32) -> u32 {
    0
}`,
    ref: R`fn jumlah_digit(n: u32) -> u32 {
    let mut n = n;
    let mut jumlah = 0;
    while n > 0 {
        jumlah += n % 10;
        n /= 10;
    }
    jumlah
}`,
    tests: R`tes! {
    "2026" => { assert_eq!(jumlah_digit(2026), 10); }
    "Satu digit" => { assert_eq!(jumlah_digit(7), 7); }
    "Nol" => { assert_eq!(jumlah_digit(0), 0); }
    "99999" => { assert_eq!(jumlah_digit(99_999), 45); }
}`,
    panduan: ['Siapkan `n` mutable dan `jumlah`.', 'Loop selama `n > 0`.', 'Kembalikan `jumlah` setelah loop.'],
  }),
  taskFn({
    id: 'rs-l1u-2-3', title: 'Banyak digit',
    brief: ['Lengkapi `banyak_digit(n: u32) -> u32`. Angka 0 punya 1 digit.'],
    hints: ['Tangani 0 lebih dulu dengan guard clause.', 'Setiap `n /= 10` berarti satu digit terhitung.'],
    starter: R`fn banyak_digit(n: u32) -> u32 {
    0
}`,
    ref: R`fn banyak_digit(n: u32) -> u32 {
    if n == 0 {
        return 1;
    }
    let mut n = n;
    let mut hitung = 0;
    while n > 0 {
        hitung += 1;
        n /= 10;
    }
    hitung
}`,
    tests: R`tes! {
    "0" => { assert_eq!(banyak_digit(0), 1); }
    "7" => { assert_eq!(banyak_digit(7), 1); }
    "1273" => { assert_eq!(banyak_digit(1273), 4); }
    "1000000" => { assert_eq!(banyak_digit(1_000_000), 7); }
}`,
    panduan: ['Guard clause untuk 0.', 'Hitung berapa kali `n` bisa dibagi 10 sampai 0.'],
  }),
  taskFn({
    id: 'rs-l1u-2-4', title: 'Kapan modal berlipat dua?',
    brief: ['Lengkapi `tahun_lipat_dua(bunga_persen: f64) -> u32`: modal awal 1.0 bertambah `bunga_persen` persen per tahun. Berapa tahun sampai modal **minimal 2.0**?'],
    hints: ['`let mut modal = 1.0;` lalu `while modal < 2.0 { modal *= 1.0 + bunga_persen / 100.0; tahun += 1; }`'],
    starter: R`fn tahun_lipat_dua(bunga_persen: f64) -> u32 {
    0
}`,
    ref: R`fn tahun_lipat_dua(bunga_persen: f64) -> u32 {
    let mut modal = 1.0;
    let mut tahun = 0;
    while modal < 2.0 {
        modal *= 1.0 + bunga_persen / 100.0;
        tahun += 1;
    }
    tahun
}`,
    tests: R`tes! {
    "Bunga 10%" => { assert_eq!(tahun_lipat_dua(10.0), 8); }
    "Bunga 100%" => { assert_eq!(tahun_lipat_dua(100.0), 1); }
    "Bunga 6%" => { assert_eq!(tahun_lipat_dua(6.0), 12); }
}`,
    panduan: ['Dua variable mut: `modal` dan `tahun`.', 'Kondisi while: modal masih kurang dari 2.0.'],
  }),
  taskFn({
    id: 'rs-l1u-2-5', title: 'Membalik angka',
    brief: ['Lengkapi `balik(n: u32) -> u32`. Contoh: 1273 → 3721, 120 → 21.'],
    hints: ['Ambil digit terakhir dengan `% 10`, tempel ke belakang hasil: `hasil = hasil * 10 + digit;`'],
    starter: R`fn balik(n: u32) -> u32 {
    0
}`,
    ref: R`fn balik(n: u32) -> u32 {
    let mut n = n;
    let mut hasil = 0;
    while n > 0 {
        hasil = hasil * 10 + n % 10;
        n /= 10;
    }
    hasil
}`,
    tests: R`tes! {
    "1273" => { assert_eq!(balik(1273), 3721); }
    "120" => { assert_eq!(balik(120), 21); }
    "Satu digit" => { assert_eq!(balik(5), 5); }
}`,
    panduan: ['Telusuri 123 di kertas: hasil 3, lalu 32, lalu 321.', 'Kembalikan `hasil`.'],
  }),
];

/* Materi 3: for & range */
const M3: BlokMateri[] = [
  ...tujuan('Mengulang untuk setiap angka dalam range dengan `for`.', 'Membedakan `a..b` dan `a..=b`.', 'Menjumlahkan dan menghitung dengan `for`.'),
  h('for: untuk setiap nilai'),
  p('Bila jumlah iterasi sudah jelas, misalnya "untuk angka 1 sampai 10", `for` adalah pilihan paling rapi. Kamu tidak perlu membuat dan menaikkan variable penghitung sendiri, sehingga tidak ada risiko lupa `n += 1` dan loop tidak berhenti.'),
  kodeMentah('for dengan range', R`fn main() {
    for i in 1..=5 {
        println!("Iterasi ke-{i}");
    }
}`),
  langkah('`1..=5` adalah **range** dari 1 sampai 5 (termasuk 5). Kamu sudah bertemu `..=` di `match`.', '`for i in ...` mengisi variable `i` dengan setiap nilai range secara berurutan, lalu menjalankan block.', '`i` hanya hidup di dalam block loop dan tidak perlu `mut`: setiap iterasi mendapat `i` yang baru.'),
  tabel(['Range', 'Isi', 'Keterangan'], ['`1..5`', '1, 2, 3, 4', 'eksklusif: berhenti **sebelum** 5'], ['`1..=5`', '1, 2, 3, 4, 5', 'inklusif'], ['`0..3`', '0, 1, 2', 'tiga iterasi, mulai 0'], ['`5..1`', '(kosong)', 'range tidak berjalan mundur']),
  h('Akumulasi: menjumlahkan di dalam for'),
  kodeMentah('Jumlah 1 sampai n', R`fn jumlah_sampai(n: u32) -> u32 {
    let mut total = 0;
    for i in 1..=n {
        total += i;
    }
    total
}

fn main() {
    println!("{}", jumlah_sampai(100));
}`),
  p('Pola ini disebut **akumulasi**: variable penampung dibuat di luar loop dengan nilai awal yang netral (0 untuk penjumlahan, 1 untuk perkalian), lalu diperbarui di setiap iterasi.'),
  awas('Nilai awal perkalian harus 1, bukan 0. Kalau mulai dari 0, hasil perkalian apa pun tetap 0.'),
  ...ambil('rs-105-kontrol', 'Pendalaman: for sebenarnya bekerja dengan iterator'),
  ...ringkasan('`for i in a..b` (tanpa b) atau `a..=b` (dengan b).', 'Variable loop tidak perlu `mut`.', 'Akumulasi: penampung di luar loop, nilai awal netral.'),
];

const T3: Task[] = [
  task({
    id: 'rs-l1u-3-1', title: 'Tabel perkalian 7',
    brief: ['Dengan `for`, cetak tabel perkalian 7 dari 1 sampai 10.'],
    hints: ['`for i in 1..=10 { ... }`', 'Hitung `7 * i` di dalam placeholder atau simpan dulu ke variable.'],
    ref: R`fn main() {
    for i in 1..=10 {
        let hasil = 7 * i;
        println!("7 x {i} = {hasil}");
    }
}`,
    keluaran: '7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63\n7 x 10 = 70',
    wajib: [[R`\bfor\s+\w+\s+in\b`, 'Memakai `for ... in`']],
    panduan: ['Tulis `for` dengan range inklusif sampai 10.', 'Cetak satu baris per iterasi.'],
  }),
  taskFn({
    id: 'rs-l1u-3-2', title: 'Jumlah 1 sampai n',
    brief: ['Lengkapi `jumlah_sampai(n: u32) -> u32` dengan `for`.'],
    hints: ['Contoh di materi hampir sama.'],
    starter: R`fn jumlah_sampai(n: u32) -> u32 {
    0
}`,
    ref: R`fn jumlah_sampai(n: u32) -> u32 {
    let mut total = 0;
    for i in 1..=n {
        total += i;
    }
    total
}`,
    tests: R`tes! {
    "100" => { assert_eq!(jumlah_sampai(100), 5050); }
    "1" => { assert_eq!(jumlah_sampai(1), 1); }
    "0" => { assert_eq!(jumlah_sampai(0), 0); }
}`,
    panduan: ['Penampung `total` mulai 0.', 'Tambahkan `i` di setiap iterasi.'],
  }),
  taskFn({
    id: 'rs-l1u-3-3', title: 'Faktorial',
    brief: ['Lengkapi `faktorial(n: u64) -> u64`: 1 × 2 × ... × n. Faktorial 0 adalah 1.'],
    hints: ['Penampung mulai 1.', '`for i in 1..=n { hasil *= i; }`'],
    starter: R`fn faktorial(n: u64) -> u64 {
    0
}`,
    ref: R`fn faktorial(n: u64) -> u64 {
    let mut hasil = 1;
    for i in 1..=n {
        hasil *= i;
    }
    hasil
}`,
    tests: R`tes! {
    "5!" => { assert_eq!(faktorial(5), 120); }
    "0!" => { assert_eq!(faktorial(0), 1); }
    "20!" => { assert_eq!(faktorial(20), 2_432_902_008_176_640_000); }
}`,
    panduan: ['Mulai dari 1, bukan 0.', 'Untuk n = 0, range `1..=0` kosong sehingga hasilnya tetap 1.'],
  }),
  taskFn({
    id: 'rs-l1u-3-4', title: 'Menghitung kelipatan',
    brief: ['Lengkapi `banyak_kelipatan(batas: i32, k: i32) -> i32`: ada berapa bilangan 1 sampai `batas` yang habis dibagi `k`?'],
    hints: ['`for i in 1..=batas { if i % k == 0 { hitung += 1; } }`'],
    starter: R`fn banyak_kelipatan(batas: i32, k: i32) -> i32 {
    0
}`,
    ref: R`fn banyak_kelipatan(batas: i32, k: i32) -> i32 {
    let mut hitung = 0;
    for i in 1..=batas {
        if i % k == 0 {
            hitung += 1;
        }
    }
    hitung
}`,
    tests: R`tes! {
    "Kelipatan 3 sampai 20" => { assert_eq!(banyak_kelipatan(20, 3), 6); }
    "Kelipatan 1" => { assert_eq!(banyak_kelipatan(7, 1), 7); }
    "k lebih besar" => { assert_eq!(banyak_kelipatan(4, 5), 0); }
}`,
    panduan: ['Penghitung mulai 0.', 'Di dalam for, tambah 1 bila habis dibagi.'],
  }),
  taskFn({
    id: 'rs-l1u-3-5', title: 'Deret dalam teks',
    brief: ['Lengkapi `deret(n: u32) -> String` yang mengembalikan `"1, 2, 3"` untuk n = 3. Untuk n = 0, string kosong.'],
    hints: ['`let mut hasil = String::new();`', 'Sebelum angka kedua dan seterusnya, tambahkan `", "`: `if i > 1 { hasil.push_str(", "); }`', 'Angka ditambahkan dengan `hasil.push_str(&format!("{i}"));`'],
    starter: R`fn deret(n: u32) -> String {
    String::from("?")
}`,
    ref: R`fn deret(n: u32) -> String {
    let mut hasil = String::new();
    for i in 1..=n {
        if i > 1 {
            hasil.push_str(", ");
        }
        hasil.push_str(&format!("{i}"));
    }
    hasil
}`,
    tests: R`tes! {
    "n = 3" => { assert_eq!(deret(3), "1, 2, 3"); }
    "n = 1" => { assert_eq!(deret(1), "1"); }
    "n = 0" => { assert_eq!(deret(0), ""); }
}`,
    panduan: ['Siapkan String kosong yang mutable.', 'Tambahkan pemisah hanya sebelum angka kedua dan seterusnya.', '`push_str` menerima `&str`, jadi beri `&` di depan `format!(...)`.'],
  }),
];

/* Materi 4: continue & label */
const M4: BlokMateri[] = [
  ...tujuan('Melewati sisa iterasi dengan `continue`.', 'Membuat loop bersarang (loop di dalam loop).', 'Memberi label pada loop dan memakai `break \'label`.'),
  h('continue: lewati ke iterasi berikutnya'),
  p('`break` menghentikan seluruh loop. `continue` hanya menghentikan **iterasi saat ini**, lalu langsung lompat ke iterasi berikutnya. Pakai `continue` untuk menyaring kasus yang tidak ingin diproses, agar bagian utama loop tidak masuk ke dalam `if` yang bertingkat.'),
  kodeMentah('Lewati kelipatan 3', R`fn main() {
    for i in 1..=10 {
        if i % 3 == 0 {
            continue;
        }
        println!("{i}");
    }
}`),
  h('Loop bersarang'),
  kodeMentah('Segitiga angka', R`fn main() {
    for baris in 1..=4 {
        for kolom in 1..=baris {
            print!("{kolom} ");
        }
        println!();
    }
}`),
  p('Loop dalam berjalan **penuh** untuk setiap iterasi loop luar. Di contoh ini, baris 1 mencetak 1 angka, baris 2 mencetak 2 angka, dan seterusnya.'),
  h('Label loop'),
  p('Di loop bersarang, `break` dan `continue` hanya berlaku untuk loop **terdalam**. Untuk menghentikan loop luar dari dalam loop dalam, beri label pada loop luar. Label ditulis dengan tanda kutip tunggal di depan nama, lalu titik dua: `\'luar: for ...`. Kemudian `break \'luar;` atau `continue \'luar;`.'),
  kodeMentah('Mencari pasangan dengan label', R`fn main() {
    let target = 24;
    let mut ketemu = 0;
    'luar: for a in 2..10 {
        for b in a..10 {
            if a * b == target {
                ketemu = a * 100 + b;
                break 'luar;
            }
        }
    }
    println!("{ketemu}");
}`),
  ...ambil('rs-109-latihan-dasar', 'Pendalaman: cara memecahkan soal pemrograman'),
  ...ringkasan('`continue` melompat ke iterasi berikutnya; `break` menghentikan loop.', 'Loop dalam berjalan penuh untuk setiap iterasi loop luar.', '`\'nama: for ...` memberi label; `break \'nama` / `continue \'nama` berlaku untuk loop berlabel itu.'),
];

const T4: Task[] = [
  task({
    id: 'rs-l1u-4-1', title: 'Lewati hari libur',
    brief: ['Hari 1 sampai 14 dalam dua minggu. Hari ke-6, 7, 13, dan 14 adalah akhir pekan.', 'Dengan `for` dan `continue`, cetak hanya hari kerja dalam satu baris, dipisah spasi, lalu pindah baris.'],
    hints: ['Akhir pekan: `hari % 7 == 6 || hari % 7 == 0`.', 'Cetak dengan `print!("{hari} ");` lalu `println!();` setelah loop. Spasi di ujung baris diabaikan.'],
    ref: R`fn main() {
    for hari in 1..=14 {
        if hari % 7 == 6 || hari % 7 == 0 {
            continue;
        }
        print!("{hari} ");
    }
    println!();
}`,
    keluaran: '1 2 3 4 5 8 9 10 11 12',
    wajib: [[R`\bcontinue\b`, 'Memakai `continue`']],
    panduan: ['Loop hari 1 sampai 14.', 'Bila akhir pekan, `continue`.', 'Cetak hari kerja dengan `print!`, lalu `println!()` sesudah loop.'],
  }),
  taskFn({
    id: 'rs-l1u-4-2', title: 'Jumlah bilangan ganjil',
    brief: ['Lengkapi `jumlah_ganjil(n: i32) -> i32`: jumlah semua bilangan ganjil 1 sampai `n`. Gunakan `continue` untuk melewati bilangan genap.'],
    hints: ['`if i % 2 == 0 { continue; }`'],
    starter: R`fn jumlah_ganjil(n: i32) -> i32 {
    0
}`,
    ref: R`fn jumlah_ganjil(n: i32) -> i32 {
    let mut total = 0;
    for i in 1..=n {
        if i % 2 == 0 {
            continue;
        }
        total += i;
    }
    total
}`,
    tests: R`tes! {
    "n = 10" => { assert_eq!(jumlah_ganjil(10), 25); }
    "n = 1" => { assert_eq!(jumlah_ganjil(1), 1); }
    "n = 0" => { assert_eq!(jumlah_ganjil(0), 0); }
}`,
    panduan: ['Akumulasi di `total`.', 'Lewati yang genap dengan `continue`.'],
  }),
  task({
    id: 'rs-l1u-4-3', title: 'Segitiga bintang',
    brief: ['Dengan loop bersarang, cetak segitiga bintang 4 baris.'],
    hints: ['Loop luar `baris` 1 sampai 4, loop dalam `1..=baris` mencetak `*` dengan `print!`.', '`println!()` setelah loop dalam.'],
    ref: R`fn main() {
    for baris in 1..=4 {
        for _ in 1..=baris {
            print!("*");
        }
        println!();
    }
}`,
    keluaran: '*\n**\n***\n****',
    wajib: [[R`for[\s\S]*\{[\s\S]*for[\s\S]*\}[\s\S]*\}`, 'Memakai loop bersarang']],
    panduan: ['Loop luar untuk baris.', 'Loop dalam mencetak bintang sebanyak nomor baris.', 'Variable loop dalam yang tidak dipakai boleh diberi nama `_`.'],
  }),
  taskFn({
    id: 'rs-l1u-4-4', title: 'Pasangan pertama',
    brief: ['Lengkapi `pasangan(target: u32) -> u32`: cari `a` dan `b` (2 ≤ a ≤ b < 20, `a` sekecil mungkin) dengan `a * b == target`. Kembalikan `a * 100 + b`, atau `0` bila tidak ada.', 'Gunakan label dan `break \'luar`.'],
    hints: ['Contoh "Mencari pasangan dengan label" di materi.', 'Loop luar `a` dari 2, loop dalam `b` dari `a`.'],
    starter: R`fn pasangan(target: u32) -> u32 {
    1
}`,
    ref: R`fn pasangan(target: u32) -> u32 {
    let mut hasil = 0;
    'luar: for a in 2..20 {
        for b in a..20 {
            if a * b == target {
                hasil = a * 100 + b;
                break 'luar;
            }
        }
    }
    hasil
}`,
    tests: R`tes! {
    "24" => { assert_eq!(pasangan(24), 212); }
    "49" => { assert_eq!(pasangan(49), 707); }
    "Prima 13" => { assert_eq!(pasangan(13), 0); }
}`,
    panduan: ['Siapkan `hasil` mutable bernilai 0.', 'Beri label loop luar.', 'Saat ketemu, isi `hasil` lalu `break \'luar;`.'],
  }),
  taskFn({
    id: 'rs-l1u-4-5', title: 'Banyak bilangan prima',
    brief: ['Lengkapi `banyak_prima(n: u32) -> u32`: ada berapa bilangan prima dari 2 sampai `n`?', 'Gunakan label: untuk setiap kandidat, bila ditemukan pembagi, `continue \'luar`.'],
    hints: ['Pembagi cukup dicoba dari 2 selama `d * d <= kandidat`.', 'Bila loop dalam selesai tanpa `continue \'luar`, kandidat itu prima.'],
    starter: R`fn banyak_prima(n: u32) -> u32 {
    0
}`,
    ref: R`fn banyak_prima(n: u32) -> u32 {
    let mut hitung = 0;
    'luar: for kandidat in 2..=n {
        let mut d = 2;
        while d * d <= kandidat {
            if kandidat % d == 0 {
                continue 'luar;
            }
            d += 1;
        }
        hitung += 1;
    }
    hitung
}`,
    tests: R`tes! {
    "Sampai 10" => { assert_eq!(banyak_prima(10), 4); }
    "Sampai 100" => { assert_eq!(banyak_prima(100), 25); }
    "Sampai 1" => { assert_eq!(banyak_prima(1), 0); }
}`,
    panduan: ['Loop luar berlabel untuk kandidat.', 'Loop dalam `while` untuk pembagi.', 'Setelah loop dalam selesai, tambah penghitung.'],
  }),
];

/* Materi 5: pola perulangan */
const M5: BlokMateri[] = [
  ...tujuan('Mengenali pola perulangan yang sering dipakai: akumulasi, penghitung, pencarian, membangun teks.', 'Menguji edge case seperti 0 dan 1.'),
  h('Empat pola yang akan terus kamu pakai'),
  tabel(['Pola', 'Variable di luar loop', 'Di dalam loop'], ['Akumulasi', '`let mut total = 0;`', '`total += x;`'], ['Penghitung', '`let mut hitung = 0;`', '`if syarat { hitung += 1; }`'], ['Terbesar/terkecil', '`let mut terbesar = nilai_pertama;`', '`if x > terbesar { terbesar = x; }`'], ['Membangun teks', '`let mut s = String::new();`', '`s.push_str("...");` atau `s.push(\'x\');`']),
  p('`push_str` menambahkan teks (`&str`), sedangkan `push` menambahkan **satu karakter** (`char`, dengan kutip tunggal). Untuk satu karakter, Clippy menganjurkan `push`: `s.push(\'*\')`, bukan `s.push_str("*")`.'),
  ...ambil('rs-109-latihan-dasar', 'Pattern 2: menyusun teks di dalam loop', 'Pattern 4: membangun angka'),
  kodeMentah('Digit terbesar', R`fn main() {
    let mut n = 50_381;
    let mut terbesar = 0;
    while n > 0 {
        let digit = n % 10;
        if digit > terbesar {
            terbesar = digit;
        }
        n /= 10;
    }
    println!("{terbesar}");
}`),
  ...ambil('rs-109-latihan-dasar', 'Pendalaman: menguji edge case'),
  ...ringkasan('Akumulasi, penghitung, terbesar/terkecil, membangun teks.', 'Penampung dibuat di luar loop.', 'Selalu uji 0, 1, dan nilai batas.'),
];

const T5: Task[] = [
  taskFn({
    id: 'rs-l1u-5-1', title: 'Barisan bintang',
    brief: ['Lengkapi `bintang(n: u32) -> String` yang mengembalikan `n` karakter `*`.'],
    hints: ['`for _ in 0..n { s.push(\'*\'); }`', 'Satu karakter ditambahkan dengan method `push` yang menerima `char` (kutip tunggal).'],
    starter: R`fn bintang(n: u32) -> String {
    String::from("?")
}`,
    ref: R`fn bintang(n: u32) -> String {
    let mut s = String::new();
    for _ in 0..n {
        s.push('*');
    }
    s
}`,
    tests: R`tes! {
    "5" => { assert_eq!(bintang(5), "*****"); }
    "0" => { assert_eq!(bintang(0), ""); }
}`,
    panduan: ['String kosong yang mutable.', 'Tambahkan satu bintang per iterasi.'],
  }),
  taskFn({
    id: 'rs-l1u-5-2', title: 'Digit terbesar',
    brief: ['Lengkapi `digit_terbesar(n: u32) -> u32`. Contoh 50381 → 8, 0 → 0.'],
    hints: ['Contoh "Digit terbesar" di materi.'],
    starter: R`fn digit_terbesar(n: u32) -> u32 {
    10
}`,
    ref: R`fn digit_terbesar(n: u32) -> u32 {
    let mut n = n;
    let mut terbesar = 0;
    while n > 0 {
        let digit = n % 10;
        if digit > terbesar {
            terbesar = digit;
        }
        n /= 10;
    }
    terbesar
}`,
    tests: R`tes! {
    "50381" => { assert_eq!(digit_terbesar(50_381), 8); }
    "0" => { assert_eq!(digit_terbesar(0), 0); }
    "999" => { assert_eq!(digit_terbesar(999), 9); }
}`,
    panduan: ['Pola terbesar: bandingkan setiap digit dengan penampung.'],
  }),
  taskFn({
    id: 'rs-l1u-5-3', title: 'FPB dengan algoritma Euclid',
    brief: ['Lengkapi `fpb(a: u32, b: u32) -> u32` (faktor persekutuan terbesar).', 'Algoritma Euclid: selama `b` bukan 0, ganti `(a, b)` menjadi `(b, a % b)`. Hasilnya `a`.'],
    hints: ['Butuh variable bantu: `let sisa = a % b; a = b; b = sisa;`', 'Shadow kedua parameter menjadi mutable.'],
    starter: R`fn fpb(a: u32, b: u32) -> u32 {
    0
}`,
    ref: R`fn fpb(a: u32, b: u32) -> u32 {
    let mut a = a;
    let mut b = b;
    while b != 0 {
        let sisa = a % b;
        a = b;
        b = sisa;
    }
    a
}`,
    tests: R`tes! {
    "48 dan 18" => { assert_eq!(fpb(48, 18), 6); }
    "Prima relatif" => { assert_eq!(fpb(13, 8), 1); }
    "Salah satu nol" => { assert_eq!(fpb(7, 0), 7); }
}`,
    panduan: ['Shadow `a` dan `b`.', 'Loop selama `b != 0`.', 'Geser nilai dengan variable bantu `sisa`.'],
  }),
  taskFn({
    id: 'rs-l1u-5-4', title: 'Segitiga dalam teks',
    brief: ['Lengkapi `segitiga(n: u32) -> String`: baris ke-i berisi i bintang, antar-baris dipisah `"\\n"` (tanpa `\\n` di akhir).', 'Contoh n = 3: `"*\\n**\\n***"`.'],
    hints: ['Loop bersarang, atau panggil `bintang(i)` dari task sebelumnya (tulis ulang function-nya di sini).', 'Tambahkan `"\\n"` sebelum baris kedua dan seterusnya.'],
    starter: R`fn segitiga(n: u32) -> String {
    String::from("?")
}`,
    ref: R`fn segitiga(n: u32) -> String {
    let mut s = String::new();
    for baris in 1..=n {
        if baris > 1 {
            s.push('\n');
        }
        for _ in 0..baris {
            s.push('*');
        }
    }
    s
}`,
    tests: R`tes! {
    "n = 3" => { assert_eq!(segitiga(3), "*\n**\n***"); }
    "n = 1" => { assert_eq!(segitiga(1), "*"); }
    "n = 0" => { assert_eq!(segitiga(0), ""); }
}`,
    panduan: ['Loop luar untuk baris, tambahkan pemisah sebelum baris kedua dan seterusnya.', 'Loop dalam menambahkan bintang.'],
  }),
  taskFn({
    id: 'rs-l1u-5-5', title: 'Tugas modul: simulasi cicilan', minutes: 25, tugas: true,
    kasus: 'Kamu ingin tahu berapa lama sebuah pinjaman lunas bila dicicil tetap setiap bulan, dengan bunga bulanan dari sisa pinjaman.',
    brief: [
      '`bulan_lunas(pinjaman: f64, bunga_persen: f64, cicilan: f64) -> u32`: setiap bulan sisa pinjaman ditambah bunga (`sisa * bunga_persen / 100`), lalu dikurangi cicilan. Hitung bulan sampai sisa ≤ 0. Bila cicilan tidak lebih besar dari bunga bulan pertama, pinjaman tidak akan pernah lunas: kembalikan `0`.',
      '`rekap(pinjaman: f64, bunga_persen: f64, cicilan: f64) -> String`: misalnya `"Lunas dalam 11 bulan"`, atau `"Tidak akan lunas"` bila `bulan_lunas` mengembalikan 0.',
    ],
    hints: ['Guard clause: `if cicilan <= pinjaman * bunga_persen / 100.0 { return 0; }`', 'Loop: `while sisa > 0.0 { sisa += sisa * bunga_persen / 100.0; sisa -= cicilan; bulan += 1; }`'],
    starter: R`fn bulan_lunas(pinjaman: f64, bunga_persen: f64, cicilan: f64) -> u32 {
    99
}

fn rekap(pinjaman: f64, bunga_persen: f64, cicilan: f64) -> String {
    String::new()
}`,
    ref: R`fn bulan_lunas(pinjaman: f64, bunga_persen: f64, cicilan: f64) -> u32 {
    if cicilan <= pinjaman * bunga_persen / 100.0 {
        return 0;
    }
    let mut sisa = pinjaman;
    let mut bulan = 0;
    while sisa > 0.0 {
        sisa += sisa * bunga_persen / 100.0;
        sisa -= cicilan;
        bulan += 1;
    }
    bulan
}

fn rekap(pinjaman: f64, bunga_persen: f64, cicilan: f64) -> String {
    let bulan = bulan_lunas(pinjaman, bunga_persen, cicilan);
    if bulan == 0 {
        String::from("Tidak akan lunas")
    } else {
        format!("Lunas dalam {bulan} bulan")
    }
}`,
    tests: R`tes! {
    "Tanpa bunga" => { assert_eq!(bulan_lunas(1_000_000.0, 0.0, 250_000.0), 4); }
    "Dengan bunga" => { assert_eq!(bulan_lunas(10_000_000.0, 1.0, 1_000_000.0), 11); }
    "Tidak lunas" => { assert_eq!(bulan_lunas(10_000_000.0, 2.0, 200_000.0), 0); }
    "Rekap lunas" => { assert_eq!(rekap(10_000_000.0, 1.0, 1_000_000.0), "Lunas dalam 11 bulan"); }
    "Rekap tidak lunas" => { assert_eq!(rekap(5_000_000.0, 2.0, 50_000.0), "Tidak akan lunas"); }
}`,
    panduan: ['Tulis guard clause untuk kasus tidak pernah lunas.', 'Simulasikan bulan demi bulan dengan `while`.', 'Di `rekap`, panggil `bulan_lunas` dan pilih kalimat dengan `if` expression.'],
  }),
];

export const RS_L1_ULANG = modulTask({
  id: 'rs-ulang', bahasa: 'rust', level: 1, track: 'fondasi',
  judul: 'Perulangan: loop, while & for',
  ringkas: 'Mengulang kode dengan loop, while, dan for; break, continue, label; dan pola perulangan yang paling sering dipakai. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Kapan `loop { ... }` berhenti?', opsi: ['Setelah 100 iterasi', 'Saat bertemu `break`', 'Saat variable menjadi 0', 'Tidak pernah bisa berhenti'], jawab: 1, alasan: '`loop` berjalan terus sampai `break` (atau `return`).' },
    { tanya: 'Apa nilai `x`?', kode: 'let mut i = 0;\nlet x = loop {\n    i += 3;\n    if i > 10 { break i; }\n};', opsi: ['10', '12', '9', '3'], jawab: 1, alasan: 'i: 3, 6, 9, 12. Saat 12 > 10, `break 12`.' },
    { tanya: 'Mengapa variable penghitung dibuat di luar loop?', opsi: ['Supaya lebih cepat', 'Supaya nilainya bertahan antar-iterasi', 'Karena `mut` dilarang di dalam loop', 'Karena aturan rustfmt'], jawab: 1, alasan: 'Variable di dalam block loop dibuat ulang di setiap iterasi.' },
    { tanya: 'Berapa kali isi `while n < 0 { ... }` dijalankan bila `n = 5`?', opsi: ['Sekali', 'Tidak sama sekali', 'Lima kali', 'Selamanya'], jawab: 1, alasan: 'Kondisi diperiksa sebelum iterasi pertama dan sudah salah.' },
    { tanya: '`for i in 0..4` menghasilkan…', opsi: ['0, 1, 2, 3, 4', '0, 1, 2, 3', '1, 2, 3, 4', '1, 2, 3'], jawab: 1, alasan: '`..` tidak menyertakan batas atas.' },
    { tanya: 'Untuk menghitung hasil kali, penampung dimulai dari…', opsi: ['0', '1', '-1', 'Nilai pertama dikali 0'], jawab: 1, alasan: 'Nilai netral perkalian adalah 1; mulai dari 0 membuat hasil selalu 0.' },
    { tanya: 'Apa yang dilakukan `continue`?', opsi: ['Menghentikan seluruh loop', 'Melompat ke iterasi berikutnya', 'Mengulang iterasi yang sama', 'Keluar dari function'], jawab: 1, alasan: '`continue` melewati sisa iterasi saat ini.' },
    { tanya: 'Di loop bersarang, `break;` tanpa label menghentikan…', opsi: ['Semua loop', 'Loop terdalam saja', 'Loop terluar saja', 'Function'], jawab: 1, alasan: 'Tanpa label, `break` berlaku untuk loop terdalam.' },
    { tanya: 'Bagaimana menghentikan loop luar berlabel `\'luar` dari loop dalam?', opsi: ['`break luar;`', "`break 'luar;`", '`exit luar;`', '`return luar;`'], jawab: 1, alasan: 'Label ditulis dengan kutip tunggal di depan namanya.' },
    { tanya: 'Berapa hasil `2026 % 10` dan `2026 / 10` untuk integer?', opsi: ['6 dan 202.6', '6 dan 202', '0 dan 202', '2 dan 26'], jawab: 1, alasan: '`% 10` digit terakhir, `/ 10` membuang digit terakhir.' },
    { tanya: 'Loop mana yang tidak bisa menghasilkan nilai lewat `break nilai`?', opsi: ['`loop`', '`while` dan `for`', 'Semua bisa', 'Tidak ada yang bisa'], jawab: 1, alasan: 'Hanya `loop` yang bisa; `while` dan `for` mungkin tidak pernah mencapai `break`.' },
  ],
}, [
  { id: 'rs-l1u-m1', judul: 'loop & break', ringkas: 'Mengulang tanpa henti sampai break, dan break dengan nilai.', ajarkan: ['loop', 'break'], materi: M1, task: T1 },
  { id: 'rs-l1u-m2', judul: 'while', ringkas: 'Mengulang selama kondisi benar; memecah angka menjadi digit.', ajarkan: ['while'], materi: M2, task: T2 },
  { id: 'rs-l1u-m3', judul: 'for & range', ringkas: 'Mengulang untuk setiap angka dalam range; akumulasi.', ajarkan: ['for', 'in', '..'], materi: M3, task: T3 },
  { id: 'rs-l1u-m4', judul: 'continue, loop bersarang & label', ringkas: 'Melewati iterasi, loop di dalam loop, dan label.', ajarkan: ['continue', "'lifetime"], materi: M4, task: T4 },
  { id: 'rs-l1u-m5', judul: 'Pola perulangan', ringkas: 'Akumulasi, penghitung, terbesar, membangun teks.', ajarkan: ['.push'], materi: M5, task: T5 },
]);
