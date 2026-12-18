/** Modul Belajar Rust — Level 3 (Menengah), modul 1: trait, generic & error. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, h, kodeMentah, p, ringkasan, tujuan } from './penjelasan/bantu.ts';
import { isi } from './rust-sumber.ts';
import { taskFn } from './rust-l1-fungsi.ts';
import { modulTask, type Task } from './tipe.ts';

const M1: BlokMateri[] = [
  ...tujuan('Mendefinisikan trait: kontrak perilaku.', 'Mengimplementasikan trait untuk beberapa type.', 'Menulis default method.', 'Menerima "apa pun yang punya kemampuan X" dengan `impl Trait`.'),
  ...isi('rs-301-trait'),
  kodeMentah('Default method', R`trait Sapa {
    fn nama(&self) -> String;
    fn sapa(&self) -> String {
        format!("Halo, {}!", self.nama())
    }
}

struct Petugas;

impl Sapa for Petugas {
    fn nama(&self) -> String {
        String::from("petugas")
    }
}

fn main() {
    println!("{}", Petugas.sapa());
}`),
  ...ringkasan('`trait Nama { fn method(&self) -> T; }`', '`impl Nama for Type { ... }`', 'Default method punya body di trait; boleh di-override.', '`fn f(x: &impl Nama)` menerima type apa pun yang mengimplementasikan Nama.'),
];

const T1: Task[] = [
  taskFn({
    id: 'rs-l3t-1-1', title: 'Trait pertama', minutes: 8,
    brief: ['Definisikan `trait Luas { fn luas(&self) -> f64; }` lalu implementasikan untuk `Persegi { sisi: f64 }` dan `Lingkaran { r: f64 }`.'],
    hints: ['`impl Luas for Persegi { fn luas(&self) -> f64 { self.sisi * self.sisi } }`'],
    starter: R`struct Persegi {
    sisi: f64,
}

struct Lingkaran {
    r: f64,
}`,
    ref: R`trait Luas {
    fn luas(&self) -> f64;
}

struct Persegi {
    sisi: f64,
}

struct Lingkaran {
    r: f64,
}

impl Luas for Persegi {
    fn luas(&self) -> f64 {
        self.sisi * self.sisi
    }
}

impl Luas for Lingkaran {
    fn luas(&self) -> f64 {
        std::f64::consts::PI * self.r * self.r
    }
}`,
    tests: R`tes! {
    "Persegi" => { assert!(tempa::dekat(Persegi { sisi: 3.0 }.luas(), 9.0)); }
    "Lingkaran" => { assert!(tempa::dekat(Lingkaran { r: 1.0 }.luas(), std::f64::consts::PI)); }
}`,
    panduan: ['Trait hanya berisi signature.', 'Satu `impl ... for` per type.'],
  }),
  taskFn({
    id: 'rs-l3t-1-2', title: 'Default method',
    brief: ['`trait Laporan { fn judul(&self) -> String; fn kop(&self) -> String { ... } }`: `kop` default mengembalikan `"== <judul> =="`.', 'Implementasikan untuk `Bulanan { bulan: String }` (judul `"Laporan <bulan>"`).'],
    hints: ['`format!("== {} ==", self.judul())`'],
    starter: R`struct Bulanan {
    bulan: String,
}`,
    ref: R`trait Laporan {
    fn judul(&self) -> String;

    fn kop(&self) -> String {
        format!("== {} ==", self.judul())
    }
}

struct Bulanan {
    bulan: String,
}

impl Laporan for Bulanan {
    fn judul(&self) -> String {
        format!("Laporan {}", self.bulan)
    }
}`,
    tests: R`tes! {
    "Kop" => { let b = Bulanan { bulan: String::from("Mei") }; assert_eq!(b.kop(), "== Laporan Mei =="); }
}`,
    panduan: ['Default method boleh memanggil method lain di trait.'],
  }),
  taskFn({
    id: 'rs-l3t-1-3', title: 'impl Trait sebagai parameter',
    brief: ['`trait Harga { fn harga(&self) -> u32; }` untuk `Buku { harga: u32 }` dan `Pena { harga: u32, isi: u32 }` (harga pena = harga × isi).', 'Lengkapi `total(a: &impl Harga, b: &impl Harga) -> u32`.'],
    hints: ['`a.harga() + b.harga()`'],
    starter: R`struct Buku {
    harga: u32,
}

struct Pena {
    harga: u32,
    isi: u32,
}`,
    ref: R`trait Harga {
    fn harga(&self) -> u32;
}

struct Buku {
    harga: u32,
}

struct Pena {
    harga: u32,
    isi: u32,
}

impl Harga for Buku {
    fn harga(&self) -> u32 {
        self.harga
    }
}

impl Harga for Pena {
    fn harga(&self) -> u32 {
        self.harga * self.isi
    }
}

fn total(a: &impl Harga, b: &impl Harga) -> u32 {
    a.harga() + b.harga()
}`,
    tests: R`tes! {
    "Buku dan pena" => { assert_eq!(total(&Buku { harga: 50_000 }, &Pena { harga: 3_000, isi: 12 }), 86_000); }
}`,
    panduan: ['`&impl Harga` menerima type apa pun yang mengimplementasikan Harga.'],
  }),
  taskFn({
    id: 'rs-l3t-1-4', title: 'Trait untuk type bawaan',
    brief: ['`trait Rupiah { fn rupiah(&self) -> String; }` diimplementasikan untuk `u64`: `12500u64.rupiah()` → `"Rp12.500"`.'],
    hints: ['Pakai pola pemisah ribuan dengan `char_indices`.', 'Untuk bilangan tanpa tanda, Clippy menganjurkan `(n - i).is_multiple_of(3)` alih-alih `% 3 == 0`.', '`impl Rupiah for u64 { ... }`'],
    starter: R`fn main() {}`,
    ref: R`trait Rupiah {
    fn rupiah(&self) -> String;
}

impl Rupiah for u64 {
    fn rupiah(&self) -> String {
        let angka = self.to_string();
        let n = angka.len();
        let mut hasil = String::from("Rp");
        for (i, c) in angka.char_indices() {
            if i > 0 && (n - i).is_multiple_of(3) {
                hasil.push('.');
            }
            hasil.push(c);
        }
        hasil
    }
}`,
    tests: R`tes! {
    "Ribuan" => { assert_eq!(12_500u64.rupiah(), "Rp12.500"); }
    "Juta" => { assert_eq!(1_000_000u64.rupiah(), "Rp1.000.000"); }
    "Kecil" => { assert_eq!(7u64.rupiah(), "Rp7"); }
}`,
    panduan: ['Trait milikmu boleh diimplementasikan untuk type bawaan.'],
  }),
  taskFn({
    id: 'rs-l3t-1-5', title: 'Override default method',
    brief: ['`trait Hewan { fn suara(&self) -> String; fn kenalan(&self) -> String { format!("Aku bersuara {}", self.suara()) } }`.', '`Kucing` memakai default; `Burung` meng-override `kenalan` menjadi `"Aku berkicau: <suara>"`.'],
    hints: ['Override = tulis ulang method di `impl Hewan for Burung`.'],
    starter: R`struct Kucing;
struct Burung;`,
    ref: R`trait Hewan {
    fn suara(&self) -> String;

    fn kenalan(&self) -> String {
        format!("Aku bersuara {}", self.suara())
    }
}

struct Kucing;
struct Burung;

impl Hewan for Kucing {
    fn suara(&self) -> String {
        String::from("meong")
    }
}

impl Hewan for Burung {
    fn suara(&self) -> String {
        String::from("cuit")
    }

    fn kenalan(&self) -> String {
        format!("Aku berkicau: {}", self.suara())
    }
}`,
    tests: R`tes! {
    "Kucing" => { assert_eq!(Kucing.kenalan(), "Aku bersuara meong"); }
    "Burung" => { assert_eq!(Burung.kenalan(), "Aku berkicau: cuit"); }
}`,
    panduan: ['Unit struct `struct Kucing;` tidak punya field.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Menulis function dan struct generic `<T>`.', 'Membatasi generic dengan trait bound: `T: PartialOrd + Copy`.', 'Menulis bound panjang dengan `where`.', 'Memahami monomorfisasi.'),
  ...isi('rs-302-generik'),
  ...ringkasan('`fn f<T: Bound>(x: T)`; `struct S<T> { x: T }`; `impl<T> S<T>`.', 'Bound memberi izin memakai kemampuan: `PartialOrd` untuk `>`, `Copy` untuk menyalin.', '`where T: A + B` untuk bound panjang.', 'Generic di-compile menjadi versi khusus per type (monomorfisasi), tanpa biaya runtime.'),
];

const T2: Task[] = [
  taskFn({
    id: 'rs-l3t-2-1', title: 'Terbesar generic', minutes: 8,
    brief: ['Lengkapi `terbesar<T: PartialOrd + Copy>(data: &[T]) -> Option<T>`.'],
    hints: ['`let mut m = *data.first()?;` lalu loop.'],
    starter: R`fn terbesar<T: PartialOrd + Copy>(data: &[T]) -> Option<T> {
    None
}`,
    ref: R`fn terbesar<T: PartialOrd + Copy>(data: &[T]) -> Option<T> {
    let mut m = *data.first()?;
    for x in data {
        if *x > m {
            m = *x;
        }
    }
    Some(m)
}`,
    tests: R`tes! {
    "i32" => { assert_eq!(terbesar(&[3, 9, 2]), Some(9)); }
    "f64" => { assert_eq!(terbesar(&[1.5, -2.0]), Some(1.5)); }
    "char" => { assert_eq!(terbesar(&['a', 'z', 'm']), Some('z')); }
    "Kosong" => { assert_eq!(terbesar::<u8>(&[]), None); }
}`,
    panduan: ['Bound `PartialOrd` mengizinkan `>`.', '`Copy` mengizinkan `*x`.'],
  }),
  taskFn({
    id: 'rs-l3t-2-2', title: 'Pasangan generic',
    brief: ['`struct Pasangan<T> { a: T, b: T }` dengan method `tukar(self) -> Pasangan<T>` dan, khusus `T: PartialOrd`, `kecil(&self) -> &T`.'],
    hints: ['`impl<T> Pasangan<T> { fn tukar(self) -> Self { ... } }`', '`impl<T: PartialOrd> Pasangan<T> { fn kecil(&self) -> &T { ... } }`'],
    starter: R`struct Pasangan<T> {
    a: T,
    b: T,
}`,
    ref: R`struct Pasangan<T> {
    a: T,
    b: T,
}

impl<T> Pasangan<T> {
    fn tukar(self) -> Pasangan<T> {
        Pasangan {
            a: self.b,
            b: self.a,
        }
    }
}

impl<T: PartialOrd> Pasangan<T> {
    fn kecil(&self) -> &T {
        if self.a <= self.b {
            &self.a
        } else {
            &self.b
        }
    }
}`,
    tests: R`tes! {
    "Tukar" => { let p = Pasangan { a: 1, b: 2 }.tukar(); assert_eq!((p.a, p.b), (2, 1)); }
    "Kecil" => { let p = Pasangan { a: String::from("b"), b: String::from("a") }; assert_eq!(p.kecil(), "a"); }
}`,
    panduan: ['impl bersyarat hanya berlaku bila bound terpenuhi.'],
  }),
  taskFn({
    id: 'rs-l3t-2-3', title: 'where',
    brief: ['Lengkapi `ringkas<T>(data: &[T]) -> String where T: std::fmt::Display`: element dipisah `", "`, diapit kurung siku.'],
    hints: ['`let isi: Vec<String> = data.iter().map(|x| x.to_string()).collect();`', '`format!("[{}]", isi.join(", "))`'],
    starter: R`fn ringkas<T>(data: &[T]) -> String
where
    T: std::fmt::Display,
{
    String::new()
}`,
    ref: R`fn ringkas<T>(data: &[T]) -> String
where
    T: std::fmt::Display,
{
    let isi: Vec<String> = data.iter().map(|x| x.to_string()).collect();
    format!("[{}]", isi.join(", "))
}`,
    tests: R`tes! {
    "Angka" => { assert_eq!(ringkas(&[1, 2, 3]), "[1, 2, 3]"); }
    "Teks" => { assert_eq!(ringkas(&["a", "b"]), "[a, b]"); }
    "Kosong" => { assert_eq!(ringkas::<i32>(&[]), "[]"); }
}`,
    panduan: ['`Display` memberi `to_string()`.'],
  }),
  taskFn({
    id: 'rs-l3t-2-4', title: 'Jumlah generic',
    brief: ['Lengkapi `jumlah<T>(data: &[T]) -> T where T: Copy + std::ops::Add<Output = T> + Default`.'],
    hints: ['`data.iter().fold(T::default(), |acc, x| acc + *x)`'],
    starter: R`fn jumlah<T>(data: &[T]) -> T
where
    T: Copy + std::ops::Add<Output = T> + Default,
{
    T::default()
}`,
    ref: R`fn jumlah<T>(data: &[T]) -> T
where
    T: Copy + std::ops::Add<Output = T> + Default,
{
    data.iter().fold(T::default(), |acc, x| acc + *x)
}`,
    tests: R`tes! {
    "i32" => { assert_eq!(jumlah(&[1, 2, 3]), 6); }
    "f64" => { assert!(tempa::dekat(jumlah(&[0.5, 0.25]), 0.75)); }
}`,
    panduan: ['`Add<Output = T>` mengizinkan `+`; `Default` memberi nol awal.'],
  }),
  taskFn({
    id: 'rs-l3t-2-5', title: 'Cache generic',
    brief: ['`struct Tumpukan<T> { isi: Vec<T> }` dengan `new()`, `dorong(&mut self, x: T)`, `ambil(&mut self) -> Option<T>`, `intip(&self) -> Option<&T>`, `kosong(&self) -> bool`.'],
    hints: ['`self.isi.last()` untuk intip.'],
    starter: R`struct Tumpukan<T> {
    isi: Vec<T>,
}`,
    ref: R`struct Tumpukan<T> {
    isi: Vec<T>,
}

impl<T> Tumpukan<T> {
    fn new() -> Self {
        Self { isi: Vec::new() }
    }

    fn dorong(&mut self, x: T) {
        self.isi.push(x);
    }

    fn ambil(&mut self) -> Option<T> {
        self.isi.pop()
    }

    fn intip(&self) -> Option<&T> {
        self.isi.last()
    }

    fn kosong(&self) -> bool {
        self.isi.is_empty()
    }
}`,
    tests: R`tes! {
    "Tumpukan" => {
        let mut t = Tumpukan::new(); assert!(t.kosong()); t.dorong("a"); t.dorong("b");
        assert_eq!(t.intip(), Some(&"b")); assert_eq!(t.ambil(), Some("b")); assert_eq!(t.ambil(), Some("a")); assert_eq!(t.ambil(), None);
    }
}`,
    panduan: ['Semua method di `impl<T> Tumpukan<T>`.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Mengimplementasikan trait standar: `Display`, `From`/`Into`, operator (`Add`), dan urutan (`Ord`).'),
  ...isi('rs-303-trait-std'),
  ...ringkasan('`impl fmt::Display` → bisa dicetak dengan `{}` dan punya `to_string()`.', '`impl From<A> for B` memberi juga `a.into()`.', '`impl Add for T` memberi operator `+`.', '`#[derive(PartialOrd, Ord, PartialEq, Eq)]` membuat struct bisa diurutkan.'),
];

const T3: Task[] = [
  taskFn({
    id: 'rs-l3t-3-1', title: 'Display', minutes: 8,
    brief: ['`struct Suhu { celsius: f64 }`. Implementasikan `std::fmt::Display` sehingga `format!("{}", s)` → `"36.6°C"` (satu desimal).'],
    hints: ['`write!(f, "{:.1}°C", self.celsius)`'],
    starter: R`struct Suhu {
    celsius: f64,
}`,
    ref: R`use std::fmt;

struct Suhu {
    celsius: f64,
}

impl fmt::Display for Suhu {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{:.1}°C", self.celsius)
    }
}`,
    tests: R`tes! {
    "Format" => { assert_eq!(format!("{}", Suhu { celsius: 36.6 }), "36.6°C"); }
    "to_string" => { assert_eq!(Suhu { celsius: 30.0 }.to_string(), "30.0°C"); }
}`,
    panduan: ['`write!` seperti `format!` tetapi menulis ke formatter.'],
  }),
  taskFn({
    id: 'rs-l3t-3-2', title: 'From & Into',
    brief: ['`struct Celsius(f64);` dan `struct Fahrenheit(f64);`. Implementasikan `From<Celsius> for Fahrenheit`.'],
    hints: ['`Fahrenheit(c.0 * 9.0 / 5.0 + 32.0)`'],
    starter: R`struct Celsius(f64);
struct Fahrenheit(f64);`,
    ref: R`struct Celsius(f64);
struct Fahrenheit(f64);

impl From<Celsius> for Fahrenheit {
    fn from(c: Celsius) -> Self {
        Fahrenheit(c.0 * 9.0 / 5.0 + 32.0)
    }
}`,
    tests: R`tes! {
    "from" => { assert!(tempa::dekat(Fahrenheit::from(Celsius(100.0)).0, 212.0)); }
    "into" => { let f: Fahrenheit = Celsius(0.0).into(); assert!(tempa::dekat(f.0, 32.0)); }
}`,
    panduan: ['`into` gratis setelah `From` ada.'],
  }),
  taskFn({
    id: 'rs-l3t-3-3', title: 'Operator +',
    brief: ['`#[derive(Debug, Clone, Copy, PartialEq)] struct Uang { rupiah: i64 }`. Implementasikan `Add` dan `Sub`.'],
    hints: ['`impl std::ops::Add for Uang { type Output = Uang; fn add(self, o: Uang) -> Uang { ... } }`'],
    starter: R`#[derive(Debug, Clone, Copy, PartialEq)]
struct Uang {
    rupiah: i64,
}`,
    ref: R`use std::ops::{Add, Sub};

#[derive(Debug, Clone, Copy, PartialEq)]
struct Uang {
    rupiah: i64,
}

impl Add for Uang {
    type Output = Uang;

    fn add(self, o: Uang) -> Uang {
        Uang {
            rupiah: self.rupiah + o.rupiah,
        }
    }
}

impl Sub for Uang {
    type Output = Uang;

    fn sub(self, o: Uang) -> Uang {
        Uang {
            rupiah: self.rupiah - o.rupiah,
        }
    }
}`,
    tests: R`tes! {
    "Tambah kurang" => { let a = Uang { rupiah: 500 }; let b = Uang { rupiah: 200 }; assert_eq!(a + b, Uang { rupiah: 700 }); assert_eq!(a - b, Uang { rupiah: 300 }); }
}`,
    panduan: ['`type Output` menyatakan hasil operator.'],
  }),
  taskFn({
    id: 'rs-l3t-3-4', title: 'Urutan dengan derive Ord',
    brief: ['`struct Versi { mayor: u32, minor: u32, patch: u32 }` dengan derive yang membuatnya bisa diurutkan. Lengkapi `terbaru(v: &[Versi]) -> Option<&Versi>`.'],
    hints: ['`#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]`: urutan field = urutan perbandingan.', '`v.iter().max()`'],
    starter: R`struct Versi {
    mayor: u32,
    minor: u32,
    patch: u32,
}`,
    ref: R`#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]
struct Versi {
    mayor: u32,
    minor: u32,
    patch: u32,
}

fn terbaru(v: &[Versi]) -> Option<&Versi> {
    v.iter().max()
}`,
    tests: R`tes! {
    "Terbaru" => {
        let v = [Versi { mayor: 2, minor: 9, patch: 0 }, Versi { mayor: 2, minor: 14, patch: 1 }, Versi { mayor: 1, minor: 99, patch: 9 }];
        assert_eq!(terbaru(&v), Some(&Versi { mayor: 2, minor: 14, patch: 1 }));
    }
}`,
    panduan: ['Derive Ord membandingkan field dari atas ke bawah.'],
  }),
  taskFn({
    id: 'rs-l3t-3-5', title: 'Into sebagai parameter',
    brief: ['Lengkapi `struct Tag { nama: String }` dan `Tag::new(nama: impl Into<String>) -> Tag` sehingga bisa dipanggil dengan `&str` maupun `String`.'],
    hints: ['`Tag { nama: nama.into() }`'],
    starter: R`struct Tag {
    nama: String,
}`,
    ref: R`struct Tag {
    nama: String,
}

impl Tag {
    fn new(nama: impl Into<String>) -> Tag {
        Tag { nama: nama.into() }
    }
}`,
    tests: R`tes! {
    "str" => { assert_eq!(Tag::new("data").nama, "data"); }
    "String" => { assert_eq!(Tag::new(String::from("sensus")).nama, "sensus"); }
}`,
    panduan: ['`impl Into<String>` menerima apa pun yang bisa menjadi String.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Menyimpan type berbeda dalam satu koleksi dengan `Box<dyn Trait>`.', 'Membedakan static dispatch (generic) dan dynamic dispatch (`dyn`).'),
  ...isi('rs-304-dyn'),
  h('Generic atau dyn?'),
  p('Generic (`impl Trait`, `<T: Trait>`) dipilih saat compile, tercepat, tetapi satu koleksi hanya bisa berisi satu type. `dyn Trait` memilih method saat runtime lewat tabel (vtable), sedikit lebih lambat, tetapi satu `Vec<Box<dyn Trait>>` bisa berisi banyak type. Gunakan `dyn` bila memang butuh koleksi campuran atau plugin.'),
  ...ringkasan('`Box<dyn Trait>` = pointer ke nilai type apa pun yang mengimplementasikan Trait.', '`Vec<Box<dyn Trait>>` untuk koleksi campuran.', '`&dyn Trait` juga bisa sebagai parameter.'),
];

const BENTUK = R`trait Bentuk {
    fn luas(&self) -> f64;
    fn nama(&self) -> String;
}

struct Persegi(f64);
struct Lingkaran(f64);

impl Bentuk for Persegi {
    fn luas(&self) -> f64 {
        self.0 * self.0
    }

    fn nama(&self) -> String {
        String::from("persegi")
    }
}

impl Bentuk for Lingkaran {
    fn luas(&self) -> f64 {
        std::f64::consts::PI * self.0 * self.0
    }

    fn nama(&self) -> String {
        String::from("lingkaran")
    }
}`;

const T4: Task[] = [
  taskFn({
    id: 'rs-l3t-4-1', title: 'Vec<Box<dyn>>', minutes: 8,
    brief: ['Trait `Bentuk` dan dua implementasi sudah ada. Lengkapi `total_luas(daftar: &[Box<dyn Bentuk>]) -> f64`.'],
    hints: ['`daftar.iter().map(|b| b.luas()).sum()`'],
    starter: BENTUK + R`

fn total_luas(daftar: &[Box<dyn Bentuk>]) -> f64 {
    0.0
}`,
    ref: BENTUK + R`

fn total_luas(daftar: &[Box<dyn Bentuk>]) -> f64 {
    daftar.iter().map(|b| b.luas()).sum()
}`,
    tests: R`tes! {
    "Campur" => { let d: Vec<Box<dyn Bentuk>> = vec![Box::new(Persegi(2.0)), Box::new(Lingkaran(1.0))]; assert!(tempa::dekat(total_luas(&d), 4.0 + std::f64::consts::PI)); assert_eq!(d[1].nama(), "lingkaran"); }
}`,
    panduan: ['Method dipanggil lewat Box seperti biasa.'],
  }),
  taskFn({
    id: 'rs-l3t-4-2', title: 'Pabrik bentuk',
    brief: ['Lengkapi `buat(jenis: &str, ukuran: f64) -> Option<Box<dyn Bentuk>>`: `"persegi"` atau `"lingkaran"`.'],
    hints: ['`"persegi" => Some(Box::new(Persegi(ukuran))),`'],
    starter: BENTUK + R`

fn buat(jenis: &str, ukuran: f64) -> Option<Box<dyn Bentuk>> {
    None
}`,
    ref: BENTUK + R`

fn buat(jenis: &str, ukuran: f64) -> Option<Box<dyn Bentuk>> {
    match jenis {
        "persegi" => Some(Box::new(Persegi(ukuran))),
        "lingkaran" => Some(Box::new(Lingkaran(ukuran))),
        _ => None,
    }
}`,
    tests: R`tes! {
    "Persegi" => { assert_eq!(buat("persegi", 3.0).unwrap().nama(), "persegi"); }
    "Lingkaran" => { assert!(tempa::dekat(buat("lingkaran", 1.0).unwrap().luas(), std::f64::consts::PI)); }
    "Tidak dikenal" => { assert!(buat("segitiga", 1.0).is_none()); }
}`,
    panduan: ['Setiap arm membungkus type berbeda dalam Box yang sama.'],
  }),
  taskFn({
    id: 'rs-l3t-4-3', title: '&dyn sebagai parameter',
    brief: ['Lengkapi `deskripsi(b: &dyn Bentuk) -> String` → `"persegi: 4.00"`.'],
    hints: ['`format!("{}: {:.2}", b.nama(), b.luas())`'],
    starter: BENTUK + R`

fn deskripsi(b: &dyn Bentuk) -> String {
    String::new()
}`,
    ref: BENTUK + R`

fn deskripsi(b: &dyn Bentuk) -> String {
    format!("{}: {:.2}", b.nama(), b.luas())
}`,
    tests: R`tes! {
    "Persegi" => { assert_eq!(deskripsi(&Persegi(2.0)), "persegi: 4.00"); }
    "Lingkaran" => { assert_eq!(deskripsi(&Lingkaran(1.0)), "lingkaran: 3.14"); }
}`,
    panduan: ['`&dyn Bentuk` menerima reference ke type apa pun yang mengimplementasikan Bentuk.'],
  }),
  taskFn({
    id: 'rs-l3t-4-4', title: 'Terbesar dari campuran',
    brief: ['Lengkapi `terluas(daftar: &[Box<dyn Bentuk>]) -> Option<String>`: nama bentuk terluas.'],
    hints: ['`max_by(|a, b| a.luas().total_cmp(&b.luas()))`'],
    starter: BENTUK + R`

fn terluas(daftar: &[Box<dyn Bentuk>]) -> Option<String> {
    None
}`,
    ref: BENTUK + R`

fn terluas(daftar: &[Box<dyn Bentuk>]) -> Option<String> {
    daftar
        .iter()
        .max_by(|a, b| a.luas().total_cmp(&b.luas()))
        .map(|b| b.nama())
}`,
    tests: R`tes! {
    "Lingkaran menang" => { let d: Vec<Box<dyn Bentuk>> = vec![Box::new(Persegi(1.0)), Box::new(Lingkaran(1.0))]; assert_eq!(terluas(&d), Some(String::from("lingkaran"))); }
    "Kosong" => { assert_eq!(terluas(&[]), None); }
}`,
    panduan: ['Iterator bekerja sama dengan Box<dyn>.'],
  }),
  taskFn({
    id: 'rs-l3t-4-5', title: 'Plugin aturan',
    brief: ['`trait Aturan { fn cek(&self, nilai: i64) -> Option<String>; }` (Some = pesan pelanggaran).', 'Buat `Minimal(i64)` dan `Maksimal(i64)`, lalu `validasi(nilai: i64, aturan: &[Box<dyn Aturan>]) -> Vec<String>` mengumpulkan semua pesan.', 'Pesan: `"kurang dari <min>"`, `"lebih dari <maks>"`.'],
    hints: ['`aturan.iter().filter_map(|a| a.cek(nilai)).collect()`'],
    starter: R`fn main() {}`,
    ref: R`trait Aturan {
    fn cek(&self, nilai: i64) -> Option<String>;
}

struct Minimal(i64);
struct Maksimal(i64);

impl Aturan for Minimal {
    fn cek(&self, nilai: i64) -> Option<String> {
        if nilai < self.0 {
            Some(format!("kurang dari {}", self.0))
        } else {
            None
        }
    }
}

impl Aturan for Maksimal {
    fn cek(&self, nilai: i64) -> Option<String> {
        if nilai > self.0 {
            Some(format!("lebih dari {}", self.0))
        } else {
            None
        }
    }
}

fn validasi(nilai: i64, aturan: &[Box<dyn Aturan>]) -> Vec<String> {
    aturan.iter().filter_map(|a| a.cek(nilai)).collect()
}`,
    tests: R`tes! {
    "Lolos" => { let a: Vec<Box<dyn Aturan>> = vec![Box::new(Minimal(0)), Box::new(Maksimal(120))]; assert!(validasi(30, &a).is_empty()); }
    "Melanggar" => { let a: Vec<Box<dyn Aturan>> = vec![Box::new(Minimal(0)), Box::new(Maksimal(120))]; assert_eq!(validasi(130, &a), vec!["lebih dari 120"]); assert_eq!(validasi(-1, &a), vec!["kurang dari 0"]); }
}`,
    panduan: ['Setiap aturan adalah type sendiri.', 'Aturan baru bisa ditambahkan tanpa mengubah `validasi`.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Membuat custom error type berupa enum.', 'Mengimplementasikan `Display` dan `std::error::Error`.', 'Memakai `From` agar `?` mengubah error otomatis.', 'Memakai `Box<dyn Error>` di lapisan atas.'),
  ...isi('rs-305-error'),
  ...ringkasan('Error enum memberi tahu pemanggil jenis kegagalan, bukan sekadar teks.', '`impl From<ParseIntError> for ErrorKu` membuat `?` mengonversi otomatis.', '`Box<dyn std::error::Error>` menampung error apa pun.'),
];

const ERR = R`use std::fmt;
use std::num::ParseIntError;

#[derive(Debug, PartialEq)]
enum ErrorData {
    Kosong,
    BukanAngka(String),
    DiLuarRentang(i64),
}`;

const T5: Task[] = [
  taskFn({
    id: 'rs-l3t-5-1', title: 'Error enum', minutes: 8,
    brief: ['Enum `ErrorData` sudah ada. Lengkapi `baca_umur(t: &str) -> Result<i64, ErrorData>`: kosong → `Kosong`, gagal parse → `BukanAngka(t)`, di luar 0..=120 → `DiLuarRentang(n)`.'],
    hints: ['`let t = t.trim(); if t.is_empty() { return Err(ErrorData::Kosong); }`'],
    starter: ERR + R`

fn baca_umur(t: &str) -> Result<i64, ErrorData> {
    Ok(0)
}`,
    ref: ERR + R`

fn baca_umur(t: &str) -> Result<i64, ErrorData> {
    let t = t.trim();
    if t.is_empty() {
        return Err(ErrorData::Kosong);
    }
    let n = t
        .parse::<i64>()
        .map_err(|_| ErrorData::BukanAngka(t.to_string()))?;
    if !(0..=120).contains(&n) {
        return Err(ErrorData::DiLuarRentang(n));
    }
    Ok(n)
}

impl fmt::Display for ErrorData {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{self:?}")
    }
}

impl From<ParseIntError> for ErrorData {
    fn from(_: ParseIntError) -> Self {
        ErrorData::BukanAngka(String::new())
    }
}`,
    tests: R`tes! {
    "Valid" => { assert_eq!(baca_umur(" 40 "), Ok(40)); }
    "Kosong" => { assert_eq!(baca_umur("  "), Err(ErrorData::Kosong)); }
    "Bukan angka" => { assert_eq!(baca_umur("x"), Err(ErrorData::BukanAngka(String::from("x")))); }
    "Rentang" => { assert_eq!(baca_umur("130"), Err(ErrorData::DiLuarRentang(130))); }
    "Display dan From" => { assert_eq!(ErrorData::Kosong.to_string(), "Kosong"); let e: ErrorData = "x".parse::<i64>().unwrap_err().into(); assert_eq!(e, ErrorData::BukanAngka(String::new())); }
}`,
    panduan: ['Setiap kegagalan punya varian sendiri.', '`(0..=120).contains(&n)` memeriksa rentang.', 'Lengkapi juga `Display` dan `From` (dipakai di task berikutnya).'],
  }),
  taskFn({
    id: 'rs-l3t-5-2', title: 'Display untuk error',
    brief: ['Implementasikan `Display` untuk `ErrorData`: `"data kosong"`, `"bukan angka: x"`, `"di luar rentang: 130"`. Implementasikan juga `std::error::Error`.'],
    hints: ['`impl std::error::Error for ErrorData {}` cukup kosong.'],
    starter: ERR,
    ref: ERR + R`

impl fmt::Display for ErrorData {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            ErrorData::Kosong => write!(f, "data kosong"),
            ErrorData::BukanAngka(t) => write!(f, "bukan angka: {t}"),
            ErrorData::DiLuarRentang(n) => write!(f, "di luar rentang: {n}"),
        }
    }
}

impl std::error::Error for ErrorData {}

impl From<ParseIntError> for ErrorData {
    fn from(_: ParseIntError) -> Self {
        ErrorData::BukanAngka(String::new())
    }
}`,
    tests: R`tes! {
    "Pesan" => { assert_eq!(ErrorData::Kosong.to_string(), "data kosong"); assert_eq!(ErrorData::BukanAngka(String::from("x")).to_string(), "bukan angka: x"); assert_eq!(ErrorData::DiLuarRentang(130).to_string(), "di luar rentang: 130"); }
    "Error trait" => { let e: Box<dyn std::error::Error> = Box::new(ErrorData::Kosong); assert_eq!(e.to_string(), "data kosong"); }
    "From" => { let e: ErrorData = "x".parse::<i64>().unwrap_err().into(); assert_eq!(e, ErrorData::BukanAngka(String::new())); }
}`,
    panduan: ['match atas self di dalam `fmt`.', 'Trait `Error` butuh Debug + Display.', 'Tambahkan juga `From<ParseIntError>`.'],
  }),
  taskFn({
    id: 'rs-l3t-5-3', title: 'From untuk ?',
    brief: ['Dengan `From<ParseIntError> for ErrorData` (mengembalikan `BukanAngka(String::new())`), lengkapi `jumlah(a: &str, b: &str) -> Result<i64, ErrorData>` memakai `?` langsung tanpa `map_err`.'],
    hints: ['`Ok(a.trim().parse::<i64>()? + b.trim().parse::<i64>()?)`'],
    starter: ERR + R`

impl From<ParseIntError> for ErrorData {
    fn from(_: ParseIntError) -> Self {
        ErrorData::BukanAngka(String::new())
    }
}

impl fmt::Display for ErrorData {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{self:?}")
    }
}

fn jumlah(a: &str, b: &str) -> Result<i64, ErrorData> {
    Ok(0)
}`,
    ref: ERR + R`

impl From<ParseIntError> for ErrorData {
    fn from(_: ParseIntError) -> Self {
        ErrorData::BukanAngka(String::new())
    }
}

impl fmt::Display for ErrorData {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{self:?}")
    }
}

fn jumlah(a: &str, b: &str) -> Result<i64, ErrorData> {
    Ok(a.trim().parse::<i64>()? + b.trim().parse::<i64>()?)
}`,
    tests: R`tes! {
    "Valid" => { assert_eq!(jumlah("2", "3"), Ok(5)); }
    "Salah" => { assert_eq!(jumlah("2", "x"), Err(ErrorData::BukanAngka(String::new()))); }
    "Unused" => { assert_eq!(ErrorData::Kosong.to_string(), "Kosong"); assert_eq!(ErrorData::DiLuarRentang(1), ErrorData::DiLuarRentang(1)); }
}`,
    panduan: ['`?` memanggil `From::from` pada error secara otomatis.'],
  }),
  taskFn({
    id: 'rs-l3t-5-4', title: 'Box<dyn Error>',
    brief: ['Lengkapi `rata(teks: &str) -> Result<f64, Box<dyn std::error::Error>>`: angka dipisah koma; error parse diteruskan dengan `?`; kosong → `Err("data kosong".into())`.'],
    hints: ['`let n: f64 = b.trim().parse()?;`', '`return Err("data kosong".into());`'],
    starter: R`fn rata(teks: &str) -> Result<f64, Box<dyn std::error::Error>> {
    Ok(0.0)
}`,
    ref: R`fn rata(teks: &str) -> Result<f64, Box<dyn std::error::Error>> {
    let mut total = 0.0;
    let mut n = 0;
    for b in teks.split(',') {
        if b.trim().is_empty() {
            continue;
        }
        let x: f64 = b.trim().parse()?;
        total += x;
        n += 1;
    }
    if n == 0 {
        return Err("data kosong".into());
    }
    Ok(total / n as f64)
}`,
    tests: R`tes! {
    "Valid" => { assert!(tempa::dekat(rata("1, 2,3").unwrap(), 2.0)); }
    "Kosong" => { assert_eq!(rata(" , ").unwrap_err().to_string(), "data kosong"); }
    "Salah" => { assert!(rata("1, x").is_err()); }
}`,
    panduan: ['`Box<dyn Error>` menerima error parse maupun teks.'],
  }),
  taskFn({
    id: 'rs-l3t-5-5', title: 'Tugas modul: pipeline validasi data survei', minutes: 35, tugas: true,
    kasus: 'Satu baris isian `"umur;penghasilan"` harus divalidasi oleh beberapa aturan yang bisa ditambah, dan error-nya harus jelas jenisnya.',
    brief: [
      '`enum ErrorIsian { Format, Angka(String), Aturan(String) }` (Debug, PartialEq) dengan `Display`: `"format salah"`, `"bukan angka: x"`, `"melanggar: <pesan>"`.',
      '`struct Isian { umur: u32, penghasilan: u64 }` (Debug, PartialEq).',
      '`trait Aturan { fn periksa(&self, i: &Isian) -> Result<(), String>; }` dengan dua implementasi: `UmurKerja` (umur 15–64, pesan `"umur di luar usia kerja"`) dan `PenghasilanWajar(u64)` (penghasilan ≤ batas, pesan `"penghasilan terlalu besar"`).',
      '`proses(baris: &str, aturan: &[Box<dyn Aturan>]) -> Result<Isian, ErrorIsian>`.',
    ],
    hints: ['`split_once(\';\')` untuk format.', '`map_err(|_| ErrorIsian::Angka(t.to_string()))?`', '`for a in aturan { a.periksa(&isian).map_err(ErrorIsian::Aturan)?; }`'],
    starter: R`fn main() {}`,
    ref: R`use std::fmt;

#[derive(Debug, PartialEq)]
enum ErrorIsian {
    Format,
    Angka(String),
    Aturan(String),
}

impl fmt::Display for ErrorIsian {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            ErrorIsian::Format => write!(f, "format salah"),
            ErrorIsian::Angka(t) => write!(f, "bukan angka: {t}"),
            ErrorIsian::Aturan(p) => write!(f, "melanggar: {p}"),
        }
    }
}

#[derive(Debug, PartialEq)]
struct Isian {
    umur: u32,
    penghasilan: u64,
}

trait Aturan {
    fn periksa(&self, i: &Isian) -> Result<(), String>;
}

struct UmurKerja;
struct PenghasilanWajar(u64);

impl Aturan for UmurKerja {
    fn periksa(&self, i: &Isian) -> Result<(), String> {
        if (15..=64).contains(&i.umur) {
            Ok(())
        } else {
            Err(String::from("umur di luar usia kerja"))
        }
    }
}

impl Aturan for PenghasilanWajar {
    fn periksa(&self, i: &Isian) -> Result<(), String> {
        if i.penghasilan <= self.0 {
            Ok(())
        } else {
            Err(String::from("penghasilan terlalu besar"))
        }
    }
}

fn proses(baris: &str, aturan: &[Box<dyn Aturan>]) -> Result<Isian, ErrorIsian> {
    let (u, p) = baris.split_once(';').ok_or(ErrorIsian::Format)?;
    let (u, p) = (u.trim(), p.trim());
    let umur = u
        .parse::<u32>()
        .map_err(|_| ErrorIsian::Angka(u.to_string()))?;
    let penghasilan = p
        .parse::<u64>()
        .map_err(|_| ErrorIsian::Angka(p.to_string()))?;
    let isian = Isian { umur, penghasilan };
    for a in aturan {
        a.periksa(&isian).map_err(ErrorIsian::Aturan)?;
    }
    Ok(isian)
}`,
    tests: R`tes! {
    "Valid" => { let a: Vec<Box<dyn Aturan>> = vec![Box::new(UmurKerja), Box::new(PenghasilanWajar(100_000_000))]; assert_eq!(proses("30; 5000000", &a), Ok(Isian { umur: 30, penghasilan: 5_000_000 })); }
    "Format" => { assert_eq!(proses("30 5000", &[]), Err(ErrorIsian::Format)); }
    "Angka" => { assert_eq!(proses("tiga;5", &[]), Err(ErrorIsian::Angka(String::from("tiga")))); }
    "Aturan" => { let a: Vec<Box<dyn Aturan>> = vec![Box::new(UmurKerja)]; assert_eq!(proses("70;1", &a), Err(ErrorIsian::Aturan(String::from("umur di luar usia kerja")))); }
    "Display" => { assert_eq!(ErrorIsian::Aturan(String::from("x")).to_string(), "melanggar: x"); assert_eq!(ErrorIsian::Format.to_string(), "format salah"); assert_eq!(ErrorIsian::Angka(String::from("q")).to_string(), "bukan angka: q"); }
    "Batas penghasilan" => { let a: Vec<Box<dyn Aturan>> = vec![Box::new(PenghasilanWajar(10))]; assert!(proses("20;11", &a).is_err()); }
}`,
    panduan: ['Definisikan error, data, dan trait lebih dulu.', '`map_err(ErrorIsian::Aturan)`: varian enum bisa dipakai sebagai function.', 'Jalankan setiap aturan dengan `?`.'],
  }),
];

export const RS_L3_TRAIT = modulTask({
  id: 'rs-trait-dasar', bahasa: 'rust', level: 3, track: 'fondasi',
  judul: 'Trait, generic & error yang rapi',
  ringkas: 'Kontrak perilaku dengan trait, kode generic dengan trait bound, trait standar (Display, From, Add, Ord), trait object Box<dyn>, dan custom error type. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Apa itu trait?', opsi: ['Sebuah struct khusus yang tidak punya field sama sekali', 'Kumpulan method yang dijanjikan sebuah type', 'Macro untuk mencetak', 'Jenis error'], jawab: 1, alasan: 'Trait adalah kontrak perilaku.' },
    { tanya: 'Default method di trait…', opsi: ['Wajib di-override oleh setiap type yang mengimplementasikan trait', 'Punya body dan boleh di-override', 'Tidak boleh memanggil method lain', 'Hanya untuk generic'], jawab: 1, alasan: 'Implementasi bisa memakai default atau menggantinya.' },
    { tanya: 'Mengapa `fn f<T>(a: T, b: T) -> bool { a > b }` ditolak?', opsi: ['Generic tidak boleh dipakai untuk dua parameter sekaligus', 'T belum dibatasi `PartialOrd`', 'Harus memakai `&`', 'bool bukan type valid'], jawab: 1, alasan: 'Tanpa bound, compiler tidak tahu T bisa dibandingkan.' },
    { tanya: 'Monomorfisasi artinya…', opsi: ['Generic dijalankan lewat vtable saat program berjalan', 'Compiler membuat versi khusus per type', 'Generic diubah menjadi dyn', 'Satu type saja yang boleh'], jawab: 1, alasan: 'Generic tidak punya biaya runtime.' },
    { tanya: 'Setelah `impl From<A> for B`, kita juga mendapat…', opsi: ['`B::into()` sebagai associated function baru', '`a.into()` yang menghasilkan B', '`Display`', 'Tidak ada'], jawab: 1, alasan: '`Into` diturunkan otomatis dari `From`.' },
    { tanya: 'Untuk mencetak struct dengan `{}`, implementasikan…', opsi: ['Debug', 'Display', 'Clone', 'From'], jawab: 1, alasan: '`{}` memakai Display; `{:?}` memakai Debug.' },
    { tanya: 'Kapan memakai `Vec<Box<dyn Trait>>`?', opsi: ['Selalu, karena paling cepat untuk semua kebutuhan', 'Bila butuh koleksi berisi type berbeda', 'Bila type-nya Copy', 'Untuk menghindari trait'], jawab: 1, alasan: 'dyn memungkinkan koleksi campuran.' },
    { tanya: 'Apa yang membuat `?` bisa mengubah ParseIntError menjadi ErrorKu?', opsi: ['Display', '`impl From<ParseIntError> for ErrorKu`', 'Debug', 'Clone'], jawab: 1, alasan: '`?` memanggil `From::from` pada error.' },
    { tanya: '`Box<dyn std::error::Error>` berguna untuk…', opsi: ['Error yang selalu sama sehingga tidak perlu diperiksa', 'Menampung error berbagai type di lapisan atas', 'Mempercepat program', 'Menghindari Result'], jawab: 1, alasan: 'Cocok untuk main atau skrip yang menggabungkan banyak sumber error.' },
    { tanya: '`#[derive(PartialOrd, Ord)]` pada struct membandingkan…', opsi: ['Field terakhir dulu baru naik ke atas', 'Field dari atas ke bawah', 'Alamat memori', 'Panjang nama field'], jawab: 1, alasan: 'Perbandingan leksikografis menurut urutan field.' },
  ],
}, [
  { id: 'rs-l3t-m1', judul: 'Trait: kontrak perilaku', ringkas: 'Mendefinisikan dan mengimplementasikan trait.', ajarkan: ['trait', '.is_multiple_of'], materi: M1, task: T1 },
  { id: 'rs-l3t-m2', judul: 'Generic & trait bound', ringkas: 'Satu kode untuk banyak type.', ajarkan: ['where', 'PartialOrd', 'std::fmt', 'fmt::Display', 'Display', 'std::ops', 'ops::Add', 'Add', 'Output', 'T::default'], materi: M2, task: T2 },
  { id: 'rs-l3t-m3', judul: 'Trait standar', ringkas: 'Display, From, Into, Add, Ord.', ajarkan: ['fmt', 'Formatter', 'fmt::Formatter', 'fmt::Result', 'write!', 'From', 'Into', 'type', 'Sub', 'ops::Sub', 'Eq', 'Ord', '.into', 'Fahrenheit::from'], materi: M3, task: T3 },
  { id: 'rs-l3t-m4', judul: 'Trait object: Box<dyn Trait>', ringkas: 'Koleksi berisi type berbeda.', ajarkan: ['dyn', 'Box', 'Box::new'], materi: M4, task: T4 },
  { id: 'rs-l3t-m5', judul: 'Custom error type', ringkas: 'Error yang jelas jenisnya.', ajarkan: ['num::ParseIntError', 'std::error', 'error::Error', 'Error', '.unwrap_err'], materi: M5, task: T5 },
]);
