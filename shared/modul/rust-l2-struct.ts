/** Modul Belajar Rust — Level 2 (Dasar), modul 2: struct & enum. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, h, kodeMentah, p, ringkasan, tujuan } from './penjelasan/bantu.ts';
import { ambil, isi } from './rust-sumber.ts';
import { taskFn } from './rust-l1-fungsi.ts';
import { modulTask, type Task } from './tipe.ts';

const M1: BlokMateri[] = [
  ...tujuan('Membuat data type sendiri dengan `struct`.', 'Membuat nilai struct dan membaca/mengubah field.', 'Memakai field init shorthand.', 'Mengirim struct ke function lewat `&`.'),
  ...ambil('rs-201-struct', 'Mengapa struct?', 'Singkatan field => Field init shorthand'),
  h('Struct sebagai parameter'),
  kodeMentah('Function menerima &Struct', R`struct Responden {
    nama: String,
    umur: u32,
}

fn deskripsi(r: &Responden) -> String {
    format!("{} ({} tahun)", r.nama, r.umur)
}

fn main() {
    let ani = Responden { nama: String::from("Ani"), umur: 34 };
    println!("{}", deskripsi(&ani));
}`),
  p('Struct yang berisi `String` bukan Copy, jadi saat dikirim ke function biasanya dipinjam dengan `&`, persis seperti String di modul ownership. Field dibaca dengan titik: `r.nama`. Untuk mengubah field, variable struct harus `mut` (atau dipinjam `&mut`).'),
  ...ringkasan('`struct Nama { field: Type, ... }` ditulis di top level; nama UpperCamelCase.', 'Buat nilai: `Nama { field: nilai, ... }`; semua field wajib diisi.', 'Field init shorthand: `Nama { nama, umur }` bila nama variable sama dengan field.', 'Akses `x.field`; ubah bila `mut`.'),
];

const T1: Task[] = [
  taskFn({
    id: 'rs-l2s-1-1', title: 'Struct pertama', minutes: 8,
    brief: ['Definisikan `struct Wilayah { kode: u32, nama: String, penduduk: u64 }`.', 'Lengkapi `buat_wilayah(kode: u32, nama: &str, penduduk: u64) -> Wilayah`.'],
    hints: ['`Wilayah { kode, nama: String::from(nama), penduduk }`'],
    starter: R`struct Wilayah {}

fn buat_wilayah(kode: u32, nama: &str, penduduk: u64) -> Wilayah {
    Wilayah {}
}`,
    ref: R`struct Wilayah {
    kode: u32,
    nama: String,
    penduduk: u64,
}

fn buat_wilayah(kode: u32, nama: &str, penduduk: u64) -> Wilayah {
    Wilayah {
        kode,
        nama: String::from(nama),
        penduduk,
    }
}`,
    tests: R`tes! {
    "Field terisi" => { let w = buat_wilayah(1273, "Sibolga", 91_000); assert_eq!(w.kode, 1273); assert_eq!(w.nama, "Sibolga"); assert_eq!(w.penduduk, 91_000); }
}`,
    panduan: ['Tulis tiga field beserta type.', 'Isi dengan field init shorthand untuk yang namanya sama.'],
  }),
  taskFn({
    id: 'rs-l2s-1-2', title: 'Membaca field',
    brief: ['Struct `Barang { nama: String, harga: u32, stok: u32 }` sudah ada.', 'Lengkapi `nilai_stok(b: &Barang) -> u32` (harga × stok).'],
    hints: ['`b.harga * b.stok`'],
    starter: R`struct Barang {
    nama: String,
    harga: u32,
    stok: u32,
}

fn nilai_stok(b: &Barang) -> u32 {
    0
}`,
    ref: R`struct Barang {
    nama: String,
    harga: u32,
    stok: u32,
}

fn nilai_stok(b: &Barang) -> u32 {
    b.harga * b.stok
}`,
    tests: R`tes! {
    "Kertas" => { let b = Barang { nama: String::from("Kertas"), harga: 50_000, stok: 12 }; assert_eq!(nilai_stok(&b), 600_000); assert_eq!(b.nama, "Kertas"); }
}`,
    panduan: ['Akses field lewat reference dengan titik.'],
  }),
  taskFn({
    id: 'rs-l2s-1-3', title: 'Mengubah field',
    brief: ['Lengkapi `jual(b: &mut Barang, jumlah: u32) -> bool`: bila stok cukup, kurangi stok dan kembalikan `true`; bila tidak, stok tetap dan kembalikan `false`.'],
    hints: ['`if b.stok < jumlah { return false; }`', '`b.stok -= jumlah;`'],
    starter: R`struct Barang {
    nama: String,
    stok: u32,
}

fn jual(b: &mut Barang, jumlah: u32) -> bool {
    true
}`,
    ref: R`struct Barang {
    nama: String,
    stok: u32,
}

fn jual(b: &mut Barang, jumlah: u32) -> bool {
    if b.stok < jumlah {
        return false;
    }
    b.stok -= jumlah;
    true
}`,
    tests: R`tes! {
    "Cukup" => { let mut b = Barang { nama: String::from("Tinta"), stok: 5 }; assert!(jual(&mut b, 3)); assert_eq!(b.stok, 2); }
    "Kurang" => { let mut b = Barang { nama: String::from("Tinta"), stok: 2 }; assert!(!jual(&mut b, 3)); assert_eq!(b.stok, 2); assert_eq!(b.nama, "Tinta"); }
}`,
    panduan: ['Guard clause untuk stok kurang.', 'Ubah field lewat `&mut`.'],
  }),
  taskFn({
    id: 'rs-l2s-1-4', title: 'Struct di dalam array',
    brief: ['Struct `Nilai { nama: String, skor: u32 }`.', 'Lengkapi `skor_tertinggi(data: &[Nilai]) -> u32`. Data dijamin tidak kosong.'],
    hints: ['`for n in data { if n.skor > maks { maks = n.skor; } }`'],
    starter: R`struct Nilai {
    nama: String,
    skor: u32,
}

fn skor_tertinggi(data: &[Nilai]) -> u32 {
    0
}`,
    ref: R`struct Nilai {
    nama: String,
    skor: u32,
}

fn skor_tertinggi(data: &[Nilai]) -> u32 {
    let mut maks = data[0].skor;
    for n in data {
        if n.skor > maks {
            maks = n.skor;
        }
    }
    maks
}`,
    tests: R`tes! {
    "Tiga" => {
        let d = [Nilai { nama: String::from("A"), skor: 70 }, Nilai { nama: String::from("B"), skor: 95 }, Nilai { nama: String::from("C"), skor: 80 }];
        assert_eq!(skor_tertinggi(&d), 95);
        assert_eq!(d[1].nama, "B");
    }
}`,
    panduan: ['Pola terbesar dari Level 1, kali ini membaca field.'],
  }),
  taskFn({
    id: 'rs-l2s-1-5', title: 'Struct bersarang',
    brief: ['Struct `Titik { x: f64, y: f64 }` dan `Persegi { kiri_atas: Titik, kanan_bawah: Titik }`.', 'Lengkapi `luas(p: &Persegi) -> f64` (lebar × tinggi, selalu positif).'],
    hints: ['Lebar = `p.kanan_bawah.x - p.kiri_atas.x`.', 'Tinggi = `p.kiri_atas.y - p.kanan_bawah.y` (y mengecil ke bawah). Gunakan `if` untuk membuat positif.'],
    starter: R`struct Titik {
    x: f64,
    y: f64,
}

struct Persegi {
    kiri_atas: Titik,
    kanan_bawah: Titik,
}

fn luas(p: &Persegi) -> f64 {
    0.0
}`,
    ref: R`struct Titik {
    x: f64,
    y: f64,
}

struct Persegi {
    kiri_atas: Titik,
    kanan_bawah: Titik,
}

fn luas(p: &Persegi) -> f64 {
    let lebar = p.kanan_bawah.x - p.kiri_atas.x;
    let tinggi = p.kiri_atas.y - p.kanan_bawah.y;
    let a = lebar * tinggi;
    if a < 0.0 {
        -a
    } else {
        a
    }
}`,
    tests: R`tes! {
    "Biasa" => { let p = Persegi { kiri_atas: Titik { x: 0.0, y: 4.0 }, kanan_bawah: Titik { x: 3.0, y: 0.0 } }; assert!(tempa::dekat(luas(&p), 12.0)); }
    "Terbalik" => { let p = Persegi { kiri_atas: Titik { x: 3.0, y: 0.0 }, kanan_bawah: Titik { x: 0.0, y: 4.0 } }; assert!(tempa::dekat(luas(&p), 12.0)); }
}`,
    panduan: ['Field bisa berupa struct lain; akses dengan titik berantai.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Menempelkan function ke struct dengan `impl`.', 'Membedakan `&self`, `&mut self`, dan `self`.', 'Membuat associated function `new` yang mengembalikan `Self`.'),
  ...ambil('rs-201-struct', 'impl: menempelkan function ke struct', '&self, &mut self, self'),
  kodeMentah('Constructor new', R`struct Rekening {
    pemilik: String,
    saldo: u64,
}

impl Rekening {
    fn new(pemilik: &str) -> Self {
        Self { pemilik: String::from(pemilik), saldo: 0 }
    }

    fn setor(&mut self, n: u64) {
        self.saldo += n;
    }
}

fn main() {
    let mut r = Rekening::new("Ani");
    r.setor(50_000);
    println!("{} {}", r.pemilik, r.saldo);
}`),
  p('`new` tidak menerima `self`, jadi ia dipanggil lewat nama type: `Rekening::new(...)`. Function seperti ini disebut **associated function**. `Self` adalah nama lain untuk type yang sedang di-`impl`.'),
  ...ringkasan('`impl Type { ... }` berisi method dan associated function.', '`&self` membaca, `&mut self` mengubah, `self` mengambil ownership.', '`Type::new(...)` adalah konvensi constructor; `Self` = type itu sendiri.'),
];

const KOTAK = R`struct Kotak {
    panjang: f64,
    lebar: f64,
}`;

const T2: Task[] = [
  taskFn({
    id: 'rs-l2s-2-1', title: 'Method luas', minutes: 6,
    brief: ['Tambahkan `impl Kotak` dengan method `luas(&self) -> f64` dan `keliling(&self) -> f64`.'],
    hints: ['`self.panjang * self.lebar`'],
    starter: KOTAK + R`

impl Kotak {}`,
    ref: KOTAK + R`

impl Kotak {
    fn luas(&self) -> f64 {
        self.panjang * self.lebar
    }

    fn keliling(&self) -> f64 {
        2.0 * (self.panjang + self.lebar)
    }
}`,
    tests: R`tes! {
    "Luas" => { let k = Kotak { panjang: 4.0, lebar: 2.5 }; assert!(tempa::dekat(k.luas(), 10.0)); }
    "Keliling" => { let k = Kotak { panjang: 4.0, lebar: 2.5 }; assert!(tempa::dekat(k.keliling(), 13.0)); }
}`,
    panduan: ['Parameter pertama method: `&self`.', 'Akses field dengan `self.`'],
  }),
  taskFn({
    id: 'rs-l2s-2-2', title: 'Constructor new',
    brief: ['Tambahkan `Kotak::new(panjang: f64, lebar: f64) -> Self` dan `Kotak::persegi(sisi: f64) -> Self`.'],
    hints: ['`Self { panjang, lebar }`', '`persegi` bisa memanggil `Self::new(sisi, sisi)`.'],
    starter: KOTAK + R`

impl Kotak {}`,
    ref: KOTAK + R`

impl Kotak {
    fn new(panjang: f64, lebar: f64) -> Self {
        Self { panjang, lebar }
    }

    fn persegi(sisi: f64) -> Self {
        Self::new(sisi, sisi)
    }
}`,
    tests: R`tes! {
    "new" => { let k = Kotak::new(3.0, 2.0); assert!(tempa::dekat(k.panjang, 3.0) && tempa::dekat(k.lebar, 2.0)); }
    "persegi" => { let k = Kotak::persegi(5.0); assert!(tempa::dekat(k.panjang, 5.0) && tempa::dekat(k.lebar, 5.0)); }
}`,
    panduan: ['Associated function tidak menerima `self`.', 'Kembalikan `Self { ... }`.'],
  }),
  taskFn({
    id: 'rs-l2s-2-3', title: 'Method yang mengubah',
    brief: ['Struct `Penghitung { nilai: u32 }`. Tambahkan `new() -> Self` (mulai 0), `tambah(&mut self)`, dan `reset(&mut self)`.'],
    hints: ['`self.nilai += 1;`'],
    starter: R`struct Penghitung {
    nilai: u32,
}

impl Penghitung {}`,
    ref: R`struct Penghitung {
    nilai: u32,
}

impl Penghitung {
    fn new() -> Self {
        Self { nilai: 0 }
    }

    fn tambah(&mut self) {
        self.nilai += 1;
    }

    fn reset(&mut self) {
        self.nilai = 0;
    }
}`,
    tests: R`tes! {
    "Tambah tiga kali" => { let mut p = Penghitung::new(); p.tambah(); p.tambah(); p.tambah(); assert_eq!(p.nilai, 3); }
    "Reset" => { let mut p = Penghitung::new(); p.tambah(); p.reset(); assert_eq!(p.nilai, 0); }
}`,
    panduan: ['Method pengubah memakai `&mut self`.'],
  }),
  taskFn({
    id: 'rs-l2s-2-4', title: 'Rekening dengan aturan',
    brief: ['Struct `Rekening { saldo: u64 }`. Method: `new() -> Self`, `setor(&mut self, n: u64)`, `tarik(&mut self, n: u64) -> bool` (gagal bila saldo kurang), `saldo(&self) -> u64`.'],
    hints: ['Method boleh bernama sama dengan field: `fn saldo(&self) -> u64 { self.saldo }`.'],
    starter: R`struct Rekening {
    saldo: u64,
}

impl Rekening {}`,
    ref: R`struct Rekening {
    saldo: u64,
}

impl Rekening {
    fn new() -> Self {
        Self { saldo: 0 }
    }

    fn setor(&mut self, n: u64) {
        self.saldo += n;
    }

    fn tarik(&mut self, n: u64) -> bool {
        if n > self.saldo {
            return false;
        }
        self.saldo -= n;
        true
    }

    fn saldo(&self) -> u64 {
        self.saldo
    }
}`,
    tests: R`tes! {
    "Setor tarik" => { let mut r = Rekening::new(); r.setor(100); assert!(r.tarik(30)); assert_eq!(r.saldo(), 70); }
    "Tarik gagal" => { let mut r = Rekening::new(); r.setor(10); assert!(!r.tarik(11)); assert_eq!(r.saldo(), 10); }
}`,
    panduan: ['Empat method; `tarik` memakai guard clause.'],
  }),
  taskFn({
    id: 'rs-l2s-2-5', title: 'Method yang mengambil self',
    brief: ['Struct `Draf { isi: String }`. Method `tambah(&mut self, t: &str)` menambah teks, dan `selesai(self) -> String` mengembalikan isi dan menghabiskan drafnya.'],
    hints: ['`fn selesai(self) -> String { self.isi }`: ownership `isi` diserahkan ke pemanggil.'],
    starter: R`struct Draf {
    isi: String,
}

impl Draf {}`,
    ref: R`struct Draf {
    isi: String,
}

impl Draf {
    fn tambah(&mut self, t: &str) {
        self.isi.push_str(t);
    }

    fn selesai(self) -> String {
        self.isi
    }
}`,
    tests: R`tes! {
    "Susun" => { let mut d = Draf { isi: String::new() }; d.tambah("Halo, "); d.tambah("dunia"); assert_eq!(d.selesai(), "Halo, dunia"); }
}`,
    panduan: ['`self` tanpa `&` me-move struct ke dalam method.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Membuat tuple struct dan unit-like struct.', 'Mendapatkan implementasi otomatis dengan `#[derive(...)]`: Debug, Clone, Copy, PartialEq, Default.', 'Memakai struct update syntax `..`.'),
  ...isi('rs-202-derive'),
  ...ambil('rs-201-struct', 'Mencetak struct dengan Debug'),
  ...ringkasan('`struct Meter(f64);` adalah tuple struct; akses `.0`.', '`#[derive(Debug, Clone, PartialEq)]` di atas struct.', '`Default::default()` dan `..Default::default()` mengisi field sisanya.'),
];

const T3: Task[] = [
  taskFn({
    id: 'rs-l2s-3-1', title: 'derive Debug & PartialEq', minutes: 6,
    brief: ['Tambahkan `#[derive(Debug, PartialEq)]` pada `Titik` agar test bisa membandingkannya dengan `assert_eq!`, lalu lengkapi `geser(t: &Titik, dx: i32, dy: i32) -> Titik`.'],
    hints: ['`Titik { x: t.x + dx, y: t.y + dy }`'],
    starter: R`struct Titik {
    x: i32,
    y: i32,
}

fn geser(t: &Titik, dx: i32, dy: i32) -> Titik {
    Titik { x: 0, y: 0 }
}`,
    ref: R`#[derive(Debug, PartialEq)]
struct Titik {
    x: i32,
    y: i32,
}

fn geser(t: &Titik, dx: i32, dy: i32) -> Titik {
    Titik {
        x: t.x + dx,
        y: t.y + dy,
    }
}`,
    tests: R`tes! {
    "Geser" => { assert_eq!(geser(&Titik { x: 1, y: 2 }, 3, -1), Titik { x: 4, y: 1 }); }
}`,
    panduan: ['Tulis atribut derive tepat di atas `struct`.'],
  }),
  taskFn({
    id: 'rs-l2s-3-2', title: 'Tuple struct satuan',
    brief: ['Definisikan `struct Meter(f64);` dan `struct Kaki(f64);` dengan derive Debug dan PartialEq.', 'Lengkapi `ke_kaki(m: Meter) -> Kaki` (1 meter = 3.28084 kaki).'],
    hints: ['`Kaki(m.0 * 3.28084)`'],
    starter: R`fn ke_kaki(m: f64) -> f64 {
    m
}`,
    ref: R`#[derive(Debug, PartialEq)]
struct Meter(f64);

#[derive(Debug, PartialEq)]
struct Kaki(f64);

fn ke_kaki(m: Meter) -> Kaki {
    Kaki(m.0 * 3.28084)
}`,
    tests: R`tes! {
    "10 meter" => { let k = ke_kaki(Meter(10.0)); assert!(tempa::dekat(k.0, 32.8084)); }
}`,
    panduan: ['Tuple struct membungkus satu nilai.', 'Type berbeda mencegah tertukar satuan.'],
  }),
  taskFn({
    id: 'rs-l2s-3-3', title: 'Clone struct',
    brief: ['Tambahkan derive `Debug, Clone, PartialEq` pada `Profil`, lalu lengkapi `dengan_kota(p: &Profil, kota: &str) -> Profil`: salinan `p` dengan kota baru.'],
    hints: ['`let mut baru = p.clone(); baru.kota = String::from(kota); baru`'],
    starter: R`struct Profil {
    nama: String,
    kota: String,
}

fn dengan_kota(p: &Profil, kota: &str) -> Profil {
    Profil { nama: String::new(), kota: String::new() }
}`,
    ref: R`#[derive(Debug, Clone, PartialEq)]
struct Profil {
    nama: String,
    kota: String,
}

fn dengan_kota(p: &Profil, kota: &str) -> Profil {
    let mut baru = p.clone();
    baru.kota = String::from(kota);
    baru
}`,
    tests: R`tes! {
    "Pindah" => {
        let a = Profil { nama: String::from("Ani"), kota: String::from("Medan") };
        let b = dengan_kota(&a, "Sibolga");
        assert_eq!(b, Profil { nama: String::from("Ani"), kota: String::from("Sibolga") });
        assert_eq!(a.kota, "Medan");
    }
}`,
    panduan: ['Clone dulu, ubah salinannya.'],
  }),
  taskFn({
    id: 'rs-l2s-3-4', title: 'Default & struct update',
    brief: ['`Pengaturan { bahasa: String, ukuran_font: u32, gelap: bool }` dengan derive `Debug, Default, PartialEq`.', 'Lengkapi `mode_gelap() -> Pengaturan`: `gelap: true`, field lain bawaan (Default).'],
    hints: ['`Pengaturan { gelap: true, ..Default::default() }`'],
    starter: R`struct Pengaturan {
    bahasa: String,
    ukuran_font: u32,
    gelap: bool,
}

fn mode_gelap() -> Pengaturan {
    Pengaturan { bahasa: String::new(), ukuran_font: 1, gelap: false }
}`,
    ref: R`#[derive(Debug, Default, PartialEq)]
struct Pengaturan {
    bahasa: String,
    ukuran_font: u32,
    gelap: bool,
}

fn mode_gelap() -> Pengaturan {
    Pengaturan {
        gelap: true,
        ..Default::default()
    }
}`,
    tests: R`tes! {
    "Gelap" => { assert_eq!(mode_gelap(), Pengaturan { bahasa: String::new(), ukuran_font: 0, gelap: true }); }
}`,
    panduan: ['Default untuk String = kosong, angka = 0, bool = false.'],
  }),
  taskFn({
    id: 'rs-l2s-3-5', title: 'Copy untuk struct kecil',
    brief: ['`Warna { r: u8, g: u8, b: u8 }` dengan derive `Debug, Clone, Copy, PartialEq`.', 'Lengkapi `abu(w: Warna) -> Warna`: ketiga kanal diisi rata-rata (pembagian integer) dari r, g, b. Setelah memanggil `abu(w)`, `w` masih bisa dipakai karena Copy.'],
    hints: ['Jumlahkan sebagai `u32` agar tidak overflow: `(w.r as u32 + w.g as u32 + w.b as u32) / 3`.', 'Kembalikan dengan `as u8`.'],
    starter: R`struct Warna {
    r: u8,
    g: u8,
    b: u8,
}

fn abu(w: Warna) -> Warna {
    w
}`,
    ref: R`#[derive(Debug, Clone, Copy, PartialEq)]
struct Warna {
    r: u8,
    g: u8,
    b: u8,
}

fn abu(w: Warna) -> Warna {
    let rata = ((w.r as u32 + w.g as u32 + w.b as u32) / 3) as u8;
    Warna {
        r: rata,
        g: rata,
        b: rata,
    }
}`,
    tests: R`tes! {
    "Abu-abu" => { let w = Warna { r: 200, g: 100, b: 30 }; assert_eq!(abu(w), Warna { r: 110, g: 110, b: 110 }); assert_eq!(w.r, 200); }
}`,
    panduan: ['Derive Copy butuh Clone juga.', 'Hindari overflow u8 saat menjumlahkan.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Membuat enum: salah satu dari beberapa kemungkinan.', 'Varian enum yang membawa data.', 'Mengambil data dari varian dengan `match`.', 'Memakai `matches!` untuk pertanyaan ya/tidak.'),
  ...isi('rs-203-enum'),
  ...ringkasan('`enum Nama { A, B(u32), C(String) }`', 'Nilai: `Nama::A`, `Nama::B(5)`.', '`match` atas enum harus menangani semua varian; pattern bisa mengambil data: `Nama::B(n) => ...`.', '`matches!(x, Nama::A | Nama::B(_))` menghasilkan bool.'),
];

const T4: Task[] = [
  taskFn({
    id: 'rs-l2s-4-1', title: 'Enum hari kerja', minutes: 6,
    brief: ['`enum Moda { Jalan, Motor, Mobil }`. Lengkapi `kecepatan(m: &Moda) -> u32`: 5, 40, 60 km/jam.'],
    hints: ['`match m { Moda::Jalan => 5, ... }`'],
    starter: R`enum Moda {
    Jalan,
    Motor,
    Mobil,
}

fn kecepatan(m: &Moda) -> u32 {
    0
}`,
    ref: R`enum Moda {
    Jalan,
    Motor,
    Mobil,
}

fn kecepatan(m: &Moda) -> u32 {
    match m {
        Moda::Jalan => 5,
        Moda::Motor => 40,
        Moda::Mobil => 60,
    }
}`,
    tests: R`tes! {
    "Semua moda" => { assert_eq!(kecepatan(&Moda::Jalan), 5); assert_eq!(kecepatan(&Moda::Motor), 40); assert_eq!(kecepatan(&Moda::Mobil), 60); }
}`,
    panduan: ['Tiga arm, tanpa `_` karena semua varian ditangani.'],
  }),
  taskFn({
    id: 'rs-l2s-4-2', title: 'Varian dengan data',
    brief: ['`enum Bentuk { Lingkaran(f64), Persegi(f64), PersegiPanjang(f64, f64) }`. Lengkapi `luas(b: &Bentuk) -> f64` (π memakai `std::f64::consts::PI`).'],
    hints: ['`Bentuk::Lingkaran(r) => std::f64::consts::PI * r * r,`'],
    starter: R`enum Bentuk {
    Lingkaran(f64),
    Persegi(f64),
    PersegiPanjang(f64, f64),
}

fn luas(b: &Bentuk) -> f64 {
    0.0
}`,
    ref: R`enum Bentuk {
    Lingkaran(f64),
    Persegi(f64),
    PersegiPanjang(f64, f64),
}

fn luas(b: &Bentuk) -> f64 {
    match b {
        Bentuk::Lingkaran(r) => std::f64::consts::PI * r * r,
        Bentuk::Persegi(s) => s * s,
        Bentuk::PersegiPanjang(p, l) => p * l,
    }
}`,
    tests: R`tes! {
    "Lingkaran" => { assert!(tempa::dekat(luas(&Bentuk::Lingkaran(1.0)), std::f64::consts::PI)); }
    "Persegi" => { assert!(tempa::dekat(luas(&Bentuk::Persegi(3.0)), 9.0)); }
    "Persegi panjang" => { assert!(tempa::dekat(luas(&Bentuk::PersegiPanjang(2.0, 5.0)), 10.0)); }
}`,
    panduan: ['Pattern mengambil data varian ke variable.'],
  }),
  taskFn({
    id: 'rs-l2s-4-3', title: 'Enum dengan impl',
    brief: ['`enum Status { Belum, Proses(u32), Selesai }` (Proses membawa persen). Tambahkan method `label(&self) -> String`: `"Belum"`, `"Proses 40%"`, `"Selesai"`.'],
    hints: ['`impl Status { fn label(&self) -> String { match self { ... } } }`'],
    starter: R`enum Status {
    Belum,
    Proses(u32),
    Selesai,
}`,
    ref: R`enum Status {
    Belum,
    Proses(u32),
    Selesai,
}

impl Status {
    fn label(&self) -> String {
        match self {
            Status::Belum => String::from("Belum"),
            Status::Proses(p) => format!("Proses {p}%"),
            Status::Selesai => String::from("Selesai"),
        }
    }
}`,
    tests: R`tes! {
    "Label" => { assert_eq!(Status::Belum.label(), "Belum"); assert_eq!(Status::Proses(40).label(), "Proses 40%"); assert_eq!(Status::Selesai.label(), "Selesai"); }
}`,
    panduan: ['Enum juga bisa punya `impl`.', 'Di dalam method, `match self`.'],
  }),
  taskFn({
    id: 'rs-l2s-4-4', title: 'matches!',
    brief: ['`enum Kendaraan { Sepeda, Motor, Mobil, Truk }`. Lengkapi `bermotor(k: &Kendaraan) -> bool` memakai `matches!`.'],
    hints: ['`!matches!(k, Kendaraan::Sepeda)` atau `matches!(k, Kendaraan::Motor | Kendaraan::Mobil | Kendaraan::Truk)`'],
    starter: R`enum Kendaraan {
    Sepeda,
    Motor,
    Mobil,
    Truk,
}

fn bermotor(k: &Kendaraan) -> bool {
    false
}`,
    ref: R`enum Kendaraan {
    Sepeda,
    Motor,
    Mobil,
    Truk,
}

fn bermotor(k: &Kendaraan) -> bool {
    matches!(k, Kendaraan::Motor | Kendaraan::Mobil | Kendaraan::Truk)
}`,
    tests: R`tes! {
    "Sepeda" => { assert!(!bermotor(&Kendaraan::Sepeda)); }
    "Bermotor" => { assert!(bermotor(&Kendaraan::Truk)); assert!(bermotor(&Kendaraan::Motor)); assert!(bermotor(&Kendaraan::Mobil)); }
}`,
    panduan: ['`matches!` adalah singkatan `match` yang menghasilkan bool.'],
  }),
  taskFn({
    id: 'rs-l2s-4-5', title: 'Struct berisi enum',
    brief: ['`enum Jenis { Pemasukan, Pengeluaran }` dan `struct Transaksi { jenis: Jenis, jumlah: i64 }`.', 'Lengkapi `saldo(daftar: &[Transaksi]) -> i64`.'],
    hints: ['`match t.jenis { Jenis::Pemasukan => total += t.jumlah, Jenis::Pengeluaran => total -= t.jumlah }`'],
    starter: R`enum Jenis {
    Pemasukan,
    Pengeluaran,
}

struct Transaksi {
    jenis: Jenis,
    jumlah: i64,
}

fn saldo(daftar: &[Transaksi]) -> i64 {
    0
}`,
    ref: R`enum Jenis {
    Pemasukan,
    Pengeluaran,
}

struct Transaksi {
    jenis: Jenis,
    jumlah: i64,
}

fn saldo(daftar: &[Transaksi]) -> i64 {
    let mut total = 0;
    for t in daftar {
        match t.jenis {
            Jenis::Pemasukan => total += t.jumlah,
            Jenis::Pengeluaran => total -= t.jumlah,
        }
    }
    total
}`,
    tests: R`tes! {
    "Campuran" => {
        let d = [Transaksi { jenis: Jenis::Pemasukan, jumlah: 100 }, Transaksi { jenis: Jenis::Pengeluaran, jumlah: 30 }, Transaksi { jenis: Jenis::Pemasukan, jumlah: 5 }];
        assert_eq!(saldo(&d), 75);
    }
    "Kosong" => { assert_eq!(saldo(&[]), 0); }
}`,
    panduan: ['Akumulasi dengan match di dalam loop.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Memodelkan alur status (state machine) dengan enum.', 'Mencocokkan pasangan nilai dengan `match (a, b)`.', 'Menggabungkan struct, enum, impl, dan derive dalam satu desain kecil.'),
  ...ambil('rs-206-pola', 'Match atas pasangan nilai', 'Range dan guard', 'Pattern struct'),
  ...isi('rs-207-tugas-status'),
  ...ringkasan('Enum cocok untuk status yang hanya boleh salah satu.', '`match (status, aksi)` menulis tabel transisi dengan jelas.', 'Guard `if` di arm menambah syarat: `x if x > 10 => ...`.', 'Pattern struct: `Titik { x, y: 0 } => ...`.'),
];

const STATUS = R`#[derive(Debug, Clone, PartialEq)]
enum Lampu {
    Merah,
    Hijau,
    Kuning,
}`;

const T5: Task[] = [
  taskFn({
    id: 'rs-l2s-5-1', title: 'Lampu lalu lintas', minutes: 8,
    brief: ['Lengkapi method `berikut(&self) -> Lampu` pada enum `Lampu`: Merah → Hijau → Kuning → Merah.'],
    hints: ['`match self { Lampu::Merah => Lampu::Hijau, ... }`'],
    starter: STATUS + R`

impl Lampu {}`,
    ref: STATUS + R`

impl Lampu {
    fn berikut(&self) -> Lampu {
        match self {
            Lampu::Merah => Lampu::Hijau,
            Lampu::Hijau => Lampu::Kuning,
            Lampu::Kuning => Lampu::Merah,
        }
    }
}`,
    tests: R`tes! {
    "Satu putaran" => { assert_eq!(Lampu::Merah.berikut(), Lampu::Hijau); assert_eq!(Lampu::Hijau.berikut(), Lampu::Kuning); assert_eq!(Lampu::Kuning.berikut(), Lampu::Merah); }
}`,
    panduan: ['Satu arm per varian.'],
  }),
  taskFn({
    id: 'rs-l2s-5-2', title: 'Durasi dengan guard',
    brief: ['Lengkapi `kategori(menit: u32) -> String` dengan `match` dan guard: kurang dari 15 `"singkat"`, 15–60 `"sedang"`, lebih dari 60 `"panjang"`. Gunakan `m if m < 15 => ...`.'],
    hints: ['`match menit { m if m < 15 => ..., 15..=60 => ..., _ => ... }`'],
    starter: R`fn kategori(menit: u32) -> String {
    String::new()
}`,
    ref: R`fn kategori(menit: u32) -> String {
    match menit {
        m if m < 15 => String::from("singkat"),
        15..=60 => String::from("sedang"),
        _ => String::from("panjang"),
    }
}`,
    tests: R`tes! {
    "Batas" => { assert_eq!(kategori(14), "singkat"); assert_eq!(kategori(15), "sedang"); assert_eq!(kategori(60), "sedang"); assert_eq!(kategori(61), "panjang"); }
}`,
    panduan: ['Guard ditulis setelah pattern dengan `if`.'],
  }),
  taskFn({
    id: 'rs-l2s-5-3', title: 'Pattern struct',
    brief: ['`struct Titik { x: i32, y: i32 }`. Lengkapi `posisi(t: &Titik) -> String`: `"pusat"` bila (0,0), `"sumbu x"` bila y = 0, `"sumbu y"` bila x = 0, selain itu `"bidang"`.'],
    hints: ['`match t { Titik { x: 0, y: 0 } => ..., Titik { y: 0, .. } => ..., ... }`'],
    starter: R`struct Titik {
    x: i32,
    y: i32,
}

fn posisi(t: &Titik) -> String {
    String::new()
}`,
    ref: R`struct Titik {
    x: i32,
    y: i32,
}

fn posisi(t: &Titik) -> String {
    match t {
        Titik { x: 0, y: 0 } => String::from("pusat"),
        Titik { y: 0, .. } => String::from("sumbu x"),
        Titik { x: 0, .. } => String::from("sumbu y"),
        _ => String::from("bidang"),
    }
}`,
    tests: R`tes! {
    "Empat kasus" => {
        assert_eq!(posisi(&Titik { x: 0, y: 0 }), "pusat");
        assert_eq!(posisi(&Titik { x: 5, y: 0 }), "sumbu x");
        assert_eq!(posisi(&Titik { x: 0, y: -2 }), "sumbu y");
        assert_eq!(posisi(&Titik { x: 1, y: 1 }), "bidang");
    }
}`,
    panduan: ['`..` berarti field lain diabaikan.', 'Urutan arm penting.'],
  }),
  taskFn({
    id: 'rs-l2s-5-4', title: 'Tabel transisi',
    brief: ['`enum Pintu { Terbuka, Tertutup, Terkunci }` dan `enum Aksi { Buka, Tutup, Kunci, BukaKunci }` (derive Debug, Clone, Copy, PartialEq).', 'Lengkapi `ubah(p: Pintu, a: Aksi) -> Pintu`: Tertutup+Buka→Terbuka, Terbuka+Tutup→Tertutup, Tertutup+Kunci→Terkunci, Terkunci+BukaKunci→Tertutup. Aksi tidak sah: status tetap.'],
    hints: ['`match (p, a) { (Pintu::Tertutup, Aksi::Buka) => Pintu::Terbuka, ..., _ => p }`'],
    starter: R`#[derive(Debug, Clone, Copy, PartialEq)]
enum Pintu {
    Terbuka,
    Tertutup,
    Terkunci,
}

#[derive(Debug, Clone, Copy, PartialEq)]
enum Aksi {
    Buka,
    Tutup,
    Kunci,
    BukaKunci,
}

fn ubah(p: Pintu, a: Aksi) -> Pintu {
    Pintu::Terkunci
}`,
    ref: R`#[derive(Debug, Clone, Copy, PartialEq)]
enum Pintu {
    Terbuka,
    Tertutup,
    Terkunci,
}

#[derive(Debug, Clone, Copy, PartialEq)]
enum Aksi {
    Buka,
    Tutup,
    Kunci,
    BukaKunci,
}

fn ubah(p: Pintu, a: Aksi) -> Pintu {
    match (p, a) {
        (Pintu::Tertutup, Aksi::Buka) => Pintu::Terbuka,
        (Pintu::Terbuka, Aksi::Tutup) => Pintu::Tertutup,
        (Pintu::Tertutup, Aksi::Kunci) => Pintu::Terkunci,
        (Pintu::Terkunci, Aksi::BukaKunci) => Pintu::Tertutup,
        _ => p,
    }
}`,
    tests: R`tes! {
    "Sah" => { assert_eq!(ubah(Pintu::Tertutup, Aksi::Buka), Pintu::Terbuka); assert_eq!(ubah(Pintu::Terkunci, Aksi::BukaKunci), Pintu::Tertutup); assert_eq!(ubah(Pintu::Tertutup, Aksi::Kunci), Pintu::Terkunci); }
    "Tidak sah" => { assert_eq!(ubah(Pintu::Terkunci, Aksi::Buka), Pintu::Terkunci); assert_eq!(ubah(Pintu::Terbuka, Aksi::Kunci), Pintu::Terbuka); assert_eq!(ubah(Pintu::Terbuka, Aksi::Tutup), Pintu::Tertutup); }
}`,
    panduan: ['`match` atas tuple dua nilai.', 'Karena Copy, `p` masih bisa dipakai di arm `_`.'],
  }),
  taskFn({
    id: 'rs-l2s-5-5', title: 'Tugas modul: alur persetujuan dokumen', minutes: 30, tugas: true,
    kasus: 'Dokumen melewati alur Draf → Diajukan → Diperiksa → Disetujui, dan bisa Ditolak (dengan alasan) saat diperiksa; dokumen ditolak bisa direvisi menjadi Draf.',
    brief: [
      '`enum Status { Draf, Diajukan, Diperiksa, Disetujui, Ditolak(String) }` dan `enum Aksi { Ajukan, Periksa, Setujui, Tolak(String), Revisi }`, keduanya derive Debug, Clone, PartialEq.',
      '`struct Dokumen { judul: String, status: Status, riwayat: u32 }` dengan `new(judul: &str) -> Self` (status Draf, riwayat 0).',
      'Method `terapkan(&mut self, a: Aksi) -> bool`: Draf+Ajukan→Diajukan; Diajukan+Periksa→Diperiksa; Diperiksa+Setujui→Disetujui; Diperiksa+Tolak(x)→Ditolak(x); Ditolak(_)+Revisi→Draf. Bila sah, ubah status, tambah `riwayat`, kembalikan true; bila tidak, false.',
      'Method `ringkas(&self) -> String`: misalnya `"Laporan: Ditolak (foto buram)"` atau `"Laporan: Disetujui"`.',
    ],
    hints: ['`let baru = match (&self.status, a) { (Status::Draf, Aksi::Ajukan) => Status::Diajukan, ..., _ => return false };`', 'Untuk `Tolak(x)`: `(Status::Diperiksa, Aksi::Tolak(x)) => Status::Ditolak(x),`', 'Di `ringkas`, `Status::Ditolak(a) => format!(...)`, lainnya `format!("{}: {:?}", ...)`.'],
    starter: R`fn main() {}`,
    ref: R`#[derive(Debug, Clone, PartialEq)]
enum Status {
    Draf,
    Diajukan,
    Diperiksa,
    Disetujui,
    Ditolak(String),
}

#[derive(Debug, Clone, PartialEq)]
enum Aksi {
    Ajukan,
    Periksa,
    Setujui,
    Tolak(String),
    Revisi,
}

struct Dokumen {
    judul: String,
    status: Status,
    riwayat: u32,
}

impl Dokumen {
    fn new(judul: &str) -> Self {
        Self {
            judul: String::from(judul),
            status: Status::Draf,
            riwayat: 0,
        }
    }

    fn terapkan(&mut self, a: Aksi) -> bool {
        let baru = match (&self.status, a) {
            (Status::Draf, Aksi::Ajukan) => Status::Diajukan,
            (Status::Diajukan, Aksi::Periksa) => Status::Diperiksa,
            (Status::Diperiksa, Aksi::Setujui) => Status::Disetujui,
            (Status::Diperiksa, Aksi::Tolak(x)) => Status::Ditolak(x),
            (Status::Ditolak(_), Aksi::Revisi) => Status::Draf,
            _ => return false,
        };
        self.status = baru;
        self.riwayat += 1;
        true
    }

    fn ringkas(&self) -> String {
        match &self.status {
            Status::Ditolak(alasan) => format!("{}: Ditolak ({alasan})", self.judul),
            s => format!("{}: {s:?}", self.judul),
        }
    }
}`,
    tests: R`tes! {
    "Baru" => { let d = Dokumen::new("Laporan"); assert_eq!(d.status, Status::Draf); assert_eq!(d.riwayat, 0); }
    "Alur lengkap" => {
        let mut d = Dokumen::new("Laporan");
        assert!(d.terapkan(Aksi::Ajukan)); assert!(d.terapkan(Aksi::Periksa)); assert!(d.terapkan(Aksi::Setujui));
        assert_eq!(d.status, Status::Disetujui); assert_eq!(d.riwayat, 3); assert_eq!(d.ringkas(), "Laporan: Disetujui");
    }
    "Ditolak lalu revisi" => {
        let mut d = Dokumen::new("Laporan");
        d.terapkan(Aksi::Ajukan); d.terapkan(Aksi::Periksa);
        assert!(d.terapkan(Aksi::Tolak(String::from("foto buram"))));
        assert_eq!(d.ringkas(), "Laporan: Ditolak (foto buram)");
        assert!(d.terapkan(Aksi::Revisi)); assert_eq!(d.status, Status::Draf);
    }
    "Aksi tidak sah" => { let mut d = Dokumen::new("X"); assert!(!d.terapkan(Aksi::Setujui)); assert_eq!(d.status, Status::Draf); assert_eq!(d.riwayat, 0); }
}`,
    panduan: ['Definisikan dua enum dan struct.', 'Tulis tabel transisi dengan `match (&self.status, a)`; arm `_` keluar dengan `return false`.', 'Tulis `ringkas` dengan match atas `&self.status`.'],
  }),
];

export const RS_L2_STRUCT = modulTask({
  id: 'rs-struct', bahasa: 'rust', level: 2, track: 'fondasi',
  judul: 'Struct & enum',
  ringkas: 'Membuat data type sendiri: struct, impl dan method, derive, enum dengan data, match atas enum, dan state machine. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Gaya penamaan struct menurut Rust Style Guide adalah…', opsi: ['snake_case', 'UpperCamelCase', 'SCREAMING_SNAKE_CASE', 'Bebas'], jawab: 1, alasan: 'Type (struct, enum, trait) memakai UpperCamelCase.' },
    { tanya: 'Apa arti `Wilayah { kode, nama }`?', opsi: ['Error karena nilai setiap field belum ditulis', 'Field diisi variable bernama sama', 'Field diisi nilai Default', 'Membuat struct kosong'], jawab: 1, alasan: 'Field init shorthand.' },
    { tanya: 'Method yang mengubah field memakai parameter…', opsi: ['`self` tanpa tanda apa pun', '`&mut self`', '`&self`', '`Self`'], jawab: 1, alasan: '`&mut self` meminjam untuk mengubah.' },
    { tanya: 'Bagaimana memanggil `fn new() -> Self` di `impl Akun`?', opsi: ['`akun.new()` dari variable mana saja', '`Akun::new()`', '`new Akun()`', '`Akun.new()`'], jawab: 1, alasan: 'Associated function dipanggil lewat nama type dengan `::`.' },
    { tanya: 'Agar struct bisa dibandingkan dengan `==`, derive…', opsi: ['`Debug`', '`PartialEq`', '`Clone`', '`Default`'], jawab: 1, alasan: '`PartialEq` memberi operator `==`.' },
    { tanya: 'Tuple struct `struct Meter(f64);` diakses dengan…', opsi: ['`m.meter`', '`m.0`', '`m[0]`', '`m.value`'], jawab: 1, alasan: 'Seperti tuple: `.0`.' },
    { tanya: 'Apa yang dilakukan `..Default::default()`?', opsi: ['Menghapus semua field yang sudah ditulis sebelumnya', 'Mengisi field yang belum ditulis dengan nilai bawaan', 'Menyalin struct lain', 'Membuat struct baru tanpa field'], jawab: 1, alasan: 'Struct update syntax mengambil sisa field dari nilai Default.' },
    { tanya: 'Mengapa `match` atas enum tanpa `_` bisa diterima compiler?', opsi: ['Karena enum selalu dianggap hanya punya satu varian', 'Karena semua varian sudah ditangani', 'Karena match atas enum tidak dicek', 'Tidak bisa, `_` selalu wajib'], jawab: 1, alasan: 'Compiler tahu daftar varian; bila semua tertangani, match sudah exhaustive.' },
    { tanya: '`matches!(x, A | B)` menghasilkan…', opsi: ['Varian yang cocok', '`bool`', 'Error bila tidak cocok', 'Angka index varian'], jawab: 1, alasan: '`matches!` adalah match yang menghasilkan true/false.' },
    { tanya: 'Pada `match t { Titik { y: 0, .. } => ... }`, `..` berarti…', opsi: ['Range nilai dari field pertama sampai terakhir', 'Field lain diabaikan', 'Semua titik', 'Error sintaks'], jawab: 1, alasan: '`..` di pattern struct mengabaikan field sisanya.' },
  ],
}, [
  { id: 'rs-l2s-m1', judul: 'struct & field', ringkas: 'Data type buatan sendiri.', ajarkan: ['struct'], materi: M1, task: T1 },
  { id: 'rs-l2s-m2', judul: 'impl, method & new', ringkas: 'Menempelkan perilaku ke data.', ajarkan: ['impl', 'self', 'Self'], materi: M2, task: T2 },
  { id: 'rs-l2s-m3', judul: 'Tuple struct, derive & Default', ringkas: 'Implementasi otomatis dan nilai bawaan.', ajarkan: ['Debug', 'Clone', 'Copy', 'PartialEq', 'Default', 'Default::default'], materi: M3, task: T3 },
  { id: 'rs-l2s-m4', judul: 'enum & match', ringkas: 'Salah satu dari beberapa kemungkinan, dengan data.', ajarkan: ['enum', 'matches!', 'std::f64', 'f64::consts', 'consts::PI', 'PI'], materi: M4, task: T4 },
  { id: 'rs-l2s-m5', judul: 'Pattern & state machine', ringkas: 'Match atas pasangan, guard, pattern struct.', ajarkan: [], materi: M5, task: T5 },
]);
