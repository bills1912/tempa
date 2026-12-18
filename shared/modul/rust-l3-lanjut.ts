/** Modul Belajar Rust — Level 3 (Menengah), modul 2: lifetime, smart pointer, iterator sendiri, modul & test. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, ringkasan, tujuan } from './penjelasan/bantu.ts';
import { isi } from './rust-sumber.ts';
import { taskFn } from './rust-l1-fungsi.ts';
import { modulTask, type Task } from './tipe.ts';

const M1: BlokMateri[] = [
  ...tujuan('Memahami lifetime: berapa lama sebuah reference sah.', 'Menulis lifetime annotation `\'a` pada function yang mengembalikan reference.', 'Menyimpan reference di dalam struct.'),
  ...isi('rs-311-lifetime'),
  ...ringkasan('Lifetime tidak mengubah umur data; ia menjelaskan hubungan umur reference kepada compiler.', '`fn f<\'a>(x: &\'a str, y: &\'a str) -> &\'a str` = hasil hidup selama keduanya hidup.', 'Lifetime elision: satu parameter reference atau `&self` biasanya tidak perlu ditulis.', 'Struct berisi reference butuh lifetime: `struct S<\'a> { t: &\'a str }`.'),
];

const T1: Task[] = [
  taskFn({
    id: 'rs-l3l-1-1', title: 'Yang lebih panjang', minutes: 8,
    brief: ['Lengkapi `lebih_panjang<\'a>(a: &\'a str, b: &\'a str) -> &\'a str` (seri → a).'],
    hints: ['`if b.chars().count() > a.chars().count() { b } else { a }`'],
    starter: R`fn lebih_panjang<'a>(a: &'a str, b: &'a str) -> &'a str {
    a
}`,
    ref: R`fn lebih_panjang<'a>(a: &'a str, b: &'a str) -> &'a str {
    if b.chars().count() > a.chars().count() {
        b
    } else {
        a
    }
}`,
    tests: R`tes! {
    "b lebih panjang" => { assert_eq!(lebih_panjang("ab", "abc"), "abc"); }
    "Seri" => { assert_eq!(lebih_panjang("ab", "cd"), "ab"); }
}`,
    panduan: ['Tanpa `\'a`, compiler tidak tahu reference mana yang dikembalikan.'],
  }),
  taskFn({
    id: 'rs-l3l-1-2', title: 'Elision',
    brief: ['Lengkapi `bagian_awal(t: &str, n: usize) -> &str`: n karakter pertama (aman untuk UTF-8). Tidak perlu menulis lifetime.'],
    hints: ['Cari posisi byte karakter ke-n dengan `char_indices().nth(n)`.'],
    starter: R`fn bagian_awal(t: &str, n: usize) -> &str {
    t
}`,
    ref: R`fn bagian_awal(t: &str, n: usize) -> &str {
    match t.char_indices().nth(n) {
        Some((i, _)) => &t[..i],
        None => t,
    }
}`,
    tests: R`tes! {
    "ASCII" => { assert_eq!(bagian_awal("Sibolga", 3), "Sib"); }
    "UTF-8" => { assert_eq!(bagian_awal("José", 4), "José"); assert_eq!(bagian_awal("Józef", 2), "Jó"); }
}`,
    panduan: ['Satu parameter reference → lifetime hasil mengikuti parameter itu.'],
  }),
  taskFn({
    id: 'rs-l3l-1-3', title: 'Struct berisi reference',
    brief: ['`struct Potongan<\'a> { teks: &\'a str }` dengan method `kata_pertama(&self) -> &\'a str`.'],
    hints: ['`self.teks.split_whitespace().next().unwrap_or("")`'],
    starter: R`struct Potongan<'a> {
    teks: &'a str,
}`,
    ref: R`struct Potongan<'a> {
    teks: &'a str,
}

impl<'a> Potongan<'a> {
    fn kata_pertama(&self) -> &'a str {
        self.teks.split_whitespace().next().unwrap_or("")
    }
}`,
    tests: R`tes! {
    "Kata" => { let s = String::from("sensus ekonomi"); let p = Potongan { teks: &s }; assert_eq!(p.kata_pertama(), "sensus"); }
    "Kosong" => { assert_eq!(Potongan { teks: "  " }.kata_pertama(), ""); }
}`,
    panduan: ['Struct tidak boleh hidup lebih lama dari teks yang dipinjamnya.'],
  }),
  taskFn({
    id: 'rs-l3l-1-4', title: 'Kumpulan potongan',
    brief: ['Lengkapi `kata_unik(teks: &str) -> Vec<&str>`: kata tanpa duplikat sesuai urutan kemunculan, tanpa menyalin teks.', 'Lifetime tidak perlu ditulis (elision): hasil otomatis meminjam dari `teks`. Clippy memberi warning bila `\'a` ditulis padahal bisa ditebak.'],
    hints: ['`if !hasil.contains(&k) { hasil.push(k); }`'],
    starter: R`fn kata_unik(teks: &str) -> Vec<&str> {
    Vec::new()
}`,
    ref: R`fn kata_unik(teks: &str) -> Vec<&str> {
    let mut hasil = Vec::new();
    for k in teks.split_whitespace() {
        if !hasil.contains(&k) {
            hasil.push(k);
        }
    }
    hasil
}`,
    tests: R`tes! {
    "Unik" => { assert_eq!(kata_unik("a b a c b"), vec!["a", "b", "c"]); }
}`,
    panduan: ['Vec berisi pinjaman, bukan String baru.'],
  }),
  taskFn({
    id: 'rs-l3l-1-5', title: 'Parser tanpa salin',
    brief: ['`struct Pasangan<\'a> { kunci: &\'a str, nilai: &\'a str }`. Lengkapi `parse_pasangan(t: &str) -> Vec<Pasangan<\'_>>` untuk `"a=1;b=2"`; potongan tanpa `=` dilewati; kunci dan nilai di-trim.'],
    hints: ['`t.split(\';\').filter_map(|b| b.split_once(\'=\'))`'],
    starter: R`struct Pasangan<'a> {
    kunci: &'a str,
    nilai: &'a str,
}

fn parse_pasangan(t: &str) -> Vec<Pasangan<'_>> {
    Vec::new()
}`,
    ref: R`struct Pasangan<'a> {
    kunci: &'a str,
    nilai: &'a str,
}

fn parse_pasangan(t: &str) -> Vec<Pasangan<'_>> {
    t.split(';')
        .filter_map(|b| b.split_once('='))
        .map(|(k, v)| Pasangan {
            kunci: k.trim(),
            nilai: v.trim(),
        })
        .collect()
}`,
    tests: R`tes! {
    "Dua" => { let p = parse_pasangan("a = 1; rusak ;b=2"); assert_eq!(p.len(), 2); assert_eq!((p[0].kunci, p[0].nilai), ("a", "1")); assert_eq!((p[1].kunci, p[1].nilai), ("b", "2")); }
}`,
    panduan: ['`\'_` = lifetime yang ditebak dari parameter.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Menyimpan data di heap dengan `Box<T>`.', 'Membuat type recursive (pohon, list) dengan Box.', 'Menulis function recursive atas struktur itu.'),
  ...isi('rs-312-box'),
  ...ringkasan('`Box<T>` menyimpan T di heap; ukurannya tetap satu pointer.', 'Type recursive butuh Box agar ukurannya terbatas.', 'Function recursive: kasus dasar + kasus recursive.'),
];

const EKS = R`enum Eks {
    Angka(f64),
    Tambah(Box<Eks>, Box<Eks>),
    Kali(Box<Eks>, Box<Eks>),
}`;

const T2: Task[] = [
  taskFn({
    id: 'rs-l3l-2-1', title: 'Hitung expression tree', minutes: 10,
    brief: ['Enum `Eks` sudah ada. Lengkapi `hitung(e: &Eks) -> f64` secara recursive.'],
    hints: ['`Eks::Tambah(a, b) => hitung(a) + hitung(b),`'],
    starter: EKS + R`

fn hitung(e: &Eks) -> f64 {
    0.0
}`,
    ref: EKS + R`

fn hitung(e: &Eks) -> f64 {
    match e {
        Eks::Angka(n) => *n,
        Eks::Tambah(a, b) => hitung(a) + hitung(b),
        Eks::Kali(a, b) => hitung(a) * hitung(b),
    }
}`,
    tests: R`tes! {
    "3 + 4 * 2" => { let e = Eks::Tambah(Box::new(Eks::Angka(3.0)), Box::new(Eks::Kali(Box::new(Eks::Angka(4.0)), Box::new(Eks::Angka(2.0))))); assert!(tempa::dekat(hitung(&e), 11.0)); }
}`,
    panduan: ['Kasus dasar: Angka.', 'Box otomatis di-deref saat dipanggil.'],
  }),
  taskFn({
    id: 'rs-l3l-2-2', title: 'Ke teks infix',
    brief: ['Lengkapi `infiks(e: &Eks) -> String`: `"(3 + (4 * 2))"`; angka ditulis apa adanya dengan `{}`.'],
    hints: ['`Eks::Tambah(a, b) => format!("({} + {})", infiks(a), infiks(b)),`'],
    starter: EKS + R`

fn infiks(e: &Eks) -> String {
    String::new()
}`,
    ref: EKS + R`

fn infiks(e: &Eks) -> String {
    match e {
        Eks::Angka(n) => format!("{n}"),
        Eks::Tambah(a, b) => format!("({} + {})", infiks(a), infiks(b)),
        Eks::Kali(a, b) => format!("({} * {})", infiks(a), infiks(b)),
    }
}`,
    tests: R`tes! {
    "Infix" => { let e = Eks::Tambah(Box::new(Eks::Angka(3.0)), Box::new(Eks::Kali(Box::new(Eks::Angka(4.0)), Box::new(Eks::Angka(2.5))))); assert_eq!(infiks(&e), "(3 + (4 * 2.5))"); }
}`,
    panduan: ['Recursion pada kedua anak.'],
  }),
  taskFn({
    id: 'rs-l3l-2-3', title: 'Kedalaman pohon',
    brief: ['Lengkapi `dalam(e: &Eks) -> usize`: Angka = 1, operasi = 1 + kedalaman anak terdalam.'],
    hints: ['`1 + dalam(a).max(dalam(b))`'],
    starter: EKS + R`

fn dalam(e: &Eks) -> usize {
    0
}`,
    ref: EKS + R`

fn dalam(e: &Eks) -> usize {
    match e {
        Eks::Angka(_) => 1,
        Eks::Tambah(a, b) | Eks::Kali(a, b) => 1 + dalam(a).max(dalam(b)),
    }
}`,
    tests: R`tes! {
    "Daun" => { assert_eq!(dalam(&Eks::Angka(1.0)), 1); }
    "Tiga" => { let e = Eks::Tambah(Box::new(Eks::Angka(3.0)), Box::new(Eks::Kali(Box::new(Eks::Angka(4.0)), Box::new(Eks::Angka(2.0))))); assert_eq!(dalam(&e), 3); }
}`,
    panduan: ['Pattern `|` menggabungkan dua varian dengan bentuk sama.'],
  }),
  taskFn({
    id: 'rs-l3l-2-4', title: 'Linked list sederhana',
    brief: ['`enum Daftar { Kosong, Isi(i32, Box<Daftar>) }`. Lengkapi `panjang(d: &Daftar) -> usize` dan `jumlah(d: &Daftar) -> i32`.'],
    hints: ['`Daftar::Isi(_, sisa) => 1 + panjang(sisa),`'],
    starter: R`enum Daftar {
    Kosong,
    Isi(i32, Box<Daftar>),
}

fn panjang(d: &Daftar) -> usize {
    0
}

fn jumlah(d: &Daftar) -> i32 {
    0
}`,
    ref: R`enum Daftar {
    Kosong,
    Isi(i32, Box<Daftar>),
}

fn panjang(d: &Daftar) -> usize {
    match d {
        Daftar::Kosong => 0,
        Daftar::Isi(_, sisa) => 1 + panjang(sisa),
    }
}

fn jumlah(d: &Daftar) -> i32 {
    match d {
        Daftar::Kosong => 0,
        Daftar::Isi(x, sisa) => x + jumlah(sisa),
    }
}`,
    tests: R`tes! {
    "Tiga" => { let d = Daftar::Isi(1, Box::new(Daftar::Isi(2, Box::new(Daftar::Isi(3, Box::new(Daftar::Kosong)))))); assert_eq!(panjang(&d), 3); assert_eq!(jumlah(&d), 6); }
}`,
    panduan: ['Struktur recursive, function recursive.'],
  }),
  taskFn({
    id: 'rs-l3l-2-5', title: 'Pohon pencarian biner',
    brief: ['`enum Pohon { Daun, Simpul(Box<Pohon>, i32, Box<Pohon>) }` dengan `sisip(self, x: i32) -> Pohon` (duplikat diabaikan), `ada(&self, x: i32) -> bool`, dan `urut(&self, hasil: &mut Vec<i32>)` (in-order).'],
    hints: ['`Pohon::Daun => Pohon::Simpul(Box::new(Pohon::Daun), x, Box::new(Pohon::Daun)),`', 'Sisip ke kiri: `Pohon::Simpul(Box::new(kiri.sisip(x)), v, kanan)`.'],
    starter: R`enum Pohon {
    Daun,
    Simpul(Box<Pohon>, i32, Box<Pohon>),
}`,
    ref: R`enum Pohon {
    Daun,
    Simpul(Box<Pohon>, i32, Box<Pohon>),
}

impl Pohon {
    fn sisip(self, x: i32) -> Pohon {
        match self {
            Pohon::Daun => Pohon::Simpul(Box::new(Pohon::Daun), x, Box::new(Pohon::Daun)),
            Pohon::Simpul(kiri, v, kanan) => {
                if x < v {
                    Pohon::Simpul(Box::new(kiri.sisip(x)), v, kanan)
                } else if x > v {
                    Pohon::Simpul(kiri, v, Box::new(kanan.sisip(x)))
                } else {
                    Pohon::Simpul(kiri, v, kanan)
                }
            }
        }
    }

    fn ada(&self, x: i32) -> bool {
        match self {
            Pohon::Daun => false,
            Pohon::Simpul(kiri, v, kanan) => {
                if x < *v {
                    kiri.ada(x)
                } else if x > *v {
                    kanan.ada(x)
                } else {
                    true
                }
            }
        }
    }

    fn urut(&self, hasil: &mut Vec<i32>) {
        if let Pohon::Simpul(kiri, v, kanan) = self {
            kiri.urut(hasil);
            hasil.push(*v);
            kanan.urut(hasil);
        }
    }
}`,
    tests: R`tes! {
    "Sisip dan cari" => {
        let mut p = Pohon::Daun; for x in [5, 2, 8, 2, 9, 1] { p = p.sisip(x); }
        assert!(p.ada(8)); assert!(!p.ada(7));
        let mut v = Vec::new(); p.urut(&mut v); assert_eq!(v, vec![1, 2, 5, 8, 9]);
    }
}`,
    panduan: ['`sisip(self)` mengambil ownership dan mengembalikan pohon baru.', 'In-order: kiri, simpul, kanan.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Berbagi ownership dengan `Rc<T>`.', 'Mengubah data di balik reference bersama dengan `RefCell<T>`.', 'Menggabungkan `Rc<RefCell<T>>`.'),
  ...isi('rs-313-rc-refcell'),
  ...ringkasan('`Rc::clone(&x)` menambah hitungan owner, tidak menyalin data.', '`Rc::strong_count` melihat jumlah owner.', '`RefCell::borrow()` / `borrow_mut()` dicek saat runtime; dua `borrow_mut` sekaligus → panic.'),
];

const T3: Task[] = [
  taskFn({
    id: 'rs-l3l-3-1', title: 'Rc: dibagi bersama', minutes: 8,
    brief: ['Lengkapi `bagikan(teks: &str, n: usize) -> (Vec<Rc<String>>, usize)`: buat satu `Rc<String>`, bagikan ke Vec sebanyak n dengan `Rc::clone`, kembalikan Vec dan `Rc::strong_count`.'],
    hints: ['`let asli = Rc::new(teks.to_string());`', 'Hitungan termasuk `asli` sendiri, jadi ambil count sebelum `asli` di-drop… cara termudah: masukkan semua lewat clone lalu `drop(asli)`.'],
    starter: R`use std::rc::Rc;

fn bagikan(teks: &str, n: usize) -> (Vec<Rc<String>>, usize) {
    (Vec::new(), 0)
}`,
    ref: R`use std::rc::Rc;

fn bagikan(teks: &str, n: usize) -> (Vec<Rc<String>>, usize) {
    let asli = Rc::new(teks.to_string());
    let mut v = Vec::new();
    for _ in 0..n {
        v.push(Rc::clone(&asli));
    }
    drop(asli);
    let jumlah = v.first().map(Rc::strong_count).unwrap_or(0);
    (v, jumlah)
}`,
    tests: R`tes! {
    "Tiga" => { let (v, c) = bagikan("data", 3); assert_eq!(c, 3); assert_eq!(*v[2], "data"); assert!(Rc::ptr_eq(&v[0], &v[1])); }
}`,
    panduan: ['`Rc::clone` murah: hanya menambah hitungan.', '`drop` melepas satu owner.'],
  }),
  taskFn({
    id: 'rs-l3l-3-2', title: 'RefCell: ubah lewat &',
    brief: ['`struct Pencatat { log: RefCell<Vec<String>> }` dengan `catat(&self, s: &str)` (perhatikan `&self`, bukan `&mut self`) dan `jumlah(&self) -> usize`.'],
    hints: ['`self.log.borrow_mut().push(s.to_string());`'],
    starter: R`use std::cell::RefCell;

struct Pencatat {
    log: RefCell<Vec<String>>,
}`,
    ref: R`use std::cell::RefCell;

struct Pencatat {
    log: RefCell<Vec<String>>,
}

impl Pencatat {
    fn catat(&self, s: &str) {
        self.log.borrow_mut().push(s.to_string());
    }

    fn jumlah(&self) -> usize {
        self.log.borrow().len()
    }
}`,
    tests: R`tes! {
    "Catat" => { let p = Pencatat { log: RefCell::new(Vec::new()) }; p.catat("a"); p.catat("b"); assert_eq!(p.jumlah(), 2); }
}`,
    panduan: ['Interior mutability: perubahan di balik `&self`.'],
  }),
  taskFn({
    id: 'rs-l3l-3-3', title: 'Rc<RefCell>: penghitung bersama',
    brief: ['Lengkapi `struct Loket { antrean: Rc<RefCell<u32>> }` dengan `ambil_nomor(&self) -> u32` (tambah 1 lalu kembalikan). Dua loket berbagi penghitung yang sama.'],
    hints: ['`let mut n = self.antrean.borrow_mut(); *n += 1; *n`'],
    starter: R`use std::cell::RefCell;
use std::rc::Rc;

struct Loket {
    antrean: Rc<RefCell<u32>>,
}`,
    ref: R`use std::cell::RefCell;
use std::rc::Rc;

struct Loket {
    antrean: Rc<RefCell<u32>>,
}

impl Loket {
    fn ambil_nomor(&self) -> u32 {
        let mut n = self.antrean.borrow_mut();
        *n += 1;
        *n
    }
}`,
    tests: R`tes! {
    "Berbagi" => {
        let c = Rc::new(RefCell::new(0)); let a = Loket { antrean: Rc::clone(&c) }; let b = Loket { antrean: Rc::clone(&c) };
        assert_eq!(a.ambil_nomor(), 1); assert_eq!(b.ambil_nomor(), 2); assert_eq!(a.ambil_nomor(), 3); assert_eq!(*c.borrow(), 3);
    }
}`,
    panduan: ['Rc untuk berbagi, RefCell untuk mengubah.'],
  }),
  taskFn({
    id: 'rs-l3l-3-4', title: 'Cell untuk Copy',
    brief: ['`struct Statistik { dibaca: Cell<u32>, isi: String }` dengan `baca(&self) -> &str` yang menambah `dibaca`.'],
    hints: ['`self.dibaca.set(self.dibaca.get() + 1);`'],
    starter: R`use std::cell::Cell;

struct Statistik {
    dibaca: Cell<u32>,
    isi: String,
}`,
    ref: R`use std::cell::Cell;

struct Statistik {
    dibaca: Cell<u32>,
    isi: String,
}

impl Statistik {
    fn baca(&self) -> &str {
        self.dibaca.set(self.dibaca.get() + 1);
        &self.isi
    }
}`,
    tests: R`tes! {
    "Dua kali" => { let s = Statistik { dibaca: Cell::new(0), isi: String::from("x") }; s.baca(); assert_eq!(s.baca(), "x"); assert_eq!(s.dibaca.get(), 2); }
}`,
    panduan: ['`Cell` untuk type Copy: `get` dan `set`, tanpa borrow.'],
  }),
  taskFn({
    id: 'rs-l3l-3-5', title: 'Grup berbagi anggota',
    brief: ['`struct Orang { nama: String, grup: RefCell<Vec<String>> }`. Lengkapi `gabung(o: &Rc<Orang>, grup: &str, daftar: &mut Vec<Rc<Orang>>)`: tambahkan nama grup ke orang itu dan masukkan clone Rc-nya ke daftar grup.'],
    hints: ['`o.grup.borrow_mut().push(grup.to_string()); daftar.push(Rc::clone(o));`'],
    starter: R`use std::cell::RefCell;
use std::rc::Rc;

struct Orang {
    nama: String,
    grup: RefCell<Vec<String>>,
}

fn gabung(o: &Rc<Orang>, grup: &str, daftar: &mut Vec<Rc<Orang>>) {}`,
    ref: R`use std::cell::RefCell;
use std::rc::Rc;

struct Orang {
    nama: String,
    grup: RefCell<Vec<String>>,
}

fn gabung(o: &Rc<Orang>, grup: &str, daftar: &mut Vec<Rc<Orang>>) {
    o.grup.borrow_mut().push(grup.to_string());
    daftar.push(Rc::clone(o));
}`,
    tests: R`tes! {
    "Dua grup" => {
        let ani = Rc::new(Orang { nama: String::from("Ani"), grup: RefCell::new(Vec::new()) });
        let (mut a, mut b) = (Vec::new(), Vec::new());
        gabung(&ani, "SE", &mut a); gabung(&ani, "Susenas", &mut b);
        assert_eq!(ani.grup.borrow().len(), 2); assert_eq!(Rc::strong_count(&ani), 3); assert_eq!(a[0].nama, "Ani");
    }
}`,
    panduan: ['Satu orang, dua daftar, satu data.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Membuat iterator sendiri dengan `impl Iterator`.', 'Memahami `type Item` dan method `next`.', 'Mendapatkan semua adapter (map, filter, take) secara gratis.'),
  ...isi('rs-314-iterator-sendiri'),
  ...ringkasan('`impl Iterator for S { type Item = T; fn next(&mut self) -> Option<T> { ... } }`', 'Setelah itu semua adapter dan consumer tersedia.', 'Iterator tak hingga aman bila dipotong dengan `take`.'),
];

const T4: Task[] = [
  taskFn({
    id: 'rs-l3l-4-1', title: 'Hitung mundur', minutes: 8,
    brief: ['`struct Mundur { n: u32 }` yang mengimplementasikan `Iterator<Item = u32>`: menghasilkan n, n-1, ..., 1.'],
    hints: ['`if self.n == 0 { None } else { self.n -= 1; Some(self.n + 1) }`'],
    starter: R`struct Mundur {
    n: u32,
}`,
    ref: R`struct Mundur {
    n: u32,
}

impl Iterator for Mundur {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if self.n == 0 {
            None
        } else {
            self.n -= 1;
            Some(self.n + 1)
        }
    }
}`,
    tests: R`tes! {
    "Tiga" => { assert_eq!(Mundur { n: 3 }.collect::<Vec<_>>(), vec![3, 2, 1]); }
    "Adapter" => { assert_eq!(Mundur { n: 5 }.filter(|x| x % 2 == 1).sum::<u32>(), 9); }
}`,
    panduan: ['`next` mengembalikan None untuk berhenti.'],
  }),
  taskFn({
    id: 'rs-l3l-4-2', title: 'Fibonacci tak hingga',
    brief: ['`struct Fib { a: u64, b: u64 }` dengan `Fib::new()` mulai 0, 1. Iterator menghasilkan 0, 1, 1, 2, 3, 5, ...'],
    hints: ['`let hasil = self.a; self.a = self.b; self.b += hasil; Some(hasil)`'],
    starter: R`struct Fib {
    a: u64,
    b: u64,
}`,
    ref: R`struct Fib {
    a: u64,
    b: u64,
}

impl Fib {
    fn new() -> Self {
        Fib { a: 0, b: 1 }
    }
}

impl Iterator for Fib {
    type Item = u64;

    fn next(&mut self) -> Option<u64> {
        let hasil = self.a;
        self.a = self.b;
        self.b += hasil;
        Some(hasil)
    }
}`,
    tests: R`tes! {
    "Tujuh" => { assert_eq!(Fib::new().take(7).collect::<Vec<_>>(), vec![0, 1, 1, 2, 3, 5, 8]); }
}`,
    panduan: ['Tak hingga: selalu Some; pemanggil memotong dengan `take`.'],
  }),
  taskFn({
    id: 'rs-l3l-4-3', title: 'Rentang tanggal',
    brief: ['`struct Hari { sekarang: u32, akhir: u32, langkah: u32 }` menghasilkan sekarang, sekarang+langkah, ... selama ≤ akhir.'],
    hints: ['Simpan nilai sekarang, majukan, kembalikan yang disimpan.'],
    starter: R`struct Hari {
    sekarang: u32,
    akhir: u32,
    langkah: u32,
}`,
    ref: R`struct Hari {
    sekarang: u32,
    akhir: u32,
    langkah: u32,
}

impl Iterator for Hari {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if self.sekarang > self.akhir {
            return None;
        }
        let h = self.sekarang;
        self.sekarang += self.langkah;
        Some(h)
    }
}`,
    tests: R`tes! {
    "Mingguan" => { assert_eq!(Hari { sekarang: 1, akhir: 30, langkah: 7 }.collect::<Vec<_>>(), vec![1, 8, 15, 22, 29]); }
}`,
    panduan: ['Periksa batas di awal `next`.'],
  }),
  taskFn({
    id: 'rs-l3l-4-4', title: 'Iterator atas struct',
    brief: ['`struct Kalimat { teks: String }` dengan method `kata(&self) -> impl Iterator<Item = &str>` yang menghasilkan kata dalam huruf asli, hanya yang panjangnya ≥ 3.'],
    hints: ['`self.teks.split_whitespace().filter(|k| k.len() >= 3)`'],
    starter: R`struct Kalimat {
    teks: String,
}`,
    ref: R`struct Kalimat {
    teks: String,
}

impl Kalimat {
    fn kata(&self) -> impl Iterator<Item = &str> {
        self.teks.split_whitespace().filter(|k| k.len() >= 3)
    }
}`,
    tests: R`tes! {
    "Kata" => { let k = Kalimat { teks: String::from("di kota ada data") }; assert_eq!(k.kata().collect::<Vec<_>>(), vec!["kota", "ada", "data"]); }
}`,
    panduan: ['Mengembalikan iterator tanpa membuat Vec.'],
  }),
  taskFn({
    id: 'rs-l3l-4-5', title: 'Pasangan berurutan',
    brief: ['Lengkapi `struct Pasang<I: Iterator> { it: I, sebelum: Option<I::Item> }` yang menghasilkan `(a, b)` berurutan: `[1,2,3]` → `(1,2), (2,3)`. Item harus Clone.'],
    hints: ['Di `next`: ambil `sebelum` (isi dari `it.next()` bila None), lalu ambil `b = it.next()?`, simpan `b.clone()` ke `sebelum`.'],
    starter: R`struct Pasang<I: Iterator> {
    it: I,
    sebelum: Option<I::Item>,
}`,
    ref: R`struct Pasang<I: Iterator> {
    it: I,
    sebelum: Option<I::Item>,
}

impl<I> Iterator for Pasang<I>
where
    I: Iterator,
    I::Item: Clone,
{
    type Item = (I::Item, I::Item);

    fn next(&mut self) -> Option<Self::Item> {
        let a = match self.sebelum.take() {
            Some(x) => x,
            None => self.it.next()?,
        };
        let b = self.it.next()?;
        self.sebelum = Some(b.clone());
        Some((a, b))
    }
}`,
    tests: R`tes! {
    "Tiga" => { let p = Pasang { it: vec![1, 2, 3].into_iter(), sebelum: None }; assert_eq!(p.collect::<Vec<_>>(), vec![(1, 2), (2, 3)]); }
    "Satu" => { let p = Pasang { it: vec![1].into_iter(), sebelum: None }; assert_eq!(p.count(), 0); }
}`,
    panduan: ['`Option::take` mengambil isi dan meninggalkan None.', 'Iterator generic atas iterator lain: inilah cara adapter bekerja.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Menata kode dengan `mod` dan visibility `pub`.', 'Menulis test dengan `#[test]` dan `assert!`.', 'Menyatukan semua konsep Level 3 dalam satu program.'),
  ...isi('rs-306-modul'),
  ...isi('rs-315-pengujian'),
  ...isi('rs-316-tugas-rpn'),
  ...ringkasan('`mod nama { pub fn ... }`, dipanggil `nama::f()`.', 'Item privat secara bawaan; `pub` membuka.', 'Test: `#[cfg(test)] mod tests { #[test] fn ...() { assert_eq!(...) } }`.'),
];

const T5: Task[] = [
  taskFn({
    id: 'rs-l3l-5-1', title: 'Modul pertama', minutes: 8,
    brief: ['Buat `mod konversi` berisi `pub fn km_ke_mil(km: f64) -> f64` (× 0.621371) dan function privat `faktor() -> f64`.'],
    hints: ['`pub fn km_ke_mil(km: f64) -> f64 { km * faktor() }`'],
    starter: R`fn main() {}`,
    ref: R`mod konversi {
    fn faktor() -> f64 {
        0.621371
    }

    pub fn km_ke_mil(km: f64) -> f64 {
        km * faktor()
    }
}`,
    tests: R`tes! {
    "10 km" => { assert!(tempa::dekat(konversi::km_ke_mil(10.0), 6.21371)); }
}`,
    panduan: ['Akses dari luar lewat path `konversi::`.'],
  }),
  taskFn({
    id: 'rs-l3l-5-2', title: 'Struct dengan field privat',
    brief: ['`mod bank { pub struct Rekening { saldo: u64 } }` dengan `pub fn new() -> Self`, `pub fn setor(&mut self, n: u64)`, `pub fn saldo(&self) -> u64`. Field `saldo` privat sehingga hanya bisa diubah lewat method.'],
    hints: ['Semua method yang dipakai dari luar diberi `pub`.'],
    starter: R`fn main() {}`,
    ref: R`mod bank {
    pub struct Rekening {
        saldo: u64,
    }

    impl Rekening {
        pub fn new() -> Self {
            Rekening { saldo: 0 }
        }

        pub fn setor(&mut self, n: u64) {
            self.saldo += n;
        }

        pub fn saldo(&self) -> u64 {
            self.saldo
        }
    }
}`,
    tests: R`tes! {
    "Setor" => { let mut r = bank::Rekening::new(); r.setor(5); r.setor(7); assert_eq!(r.saldo(), 12); }
}`,
    panduan: ['Encapsulation: data hanya diubah lewat pintu yang kamu sediakan.'],
  }),
  taskFn({
    id: 'rs-l3l-5-3', title: 'use di dalam modul',
    brief: ['`mod statistik` berisi `pub fn rata(d: &[f64]) -> Option<f64>` dan `pub fn ringkas(d: &[f64]) -> String` (`"rata 2.50"` atau `"kosong"`). `ringkas` memanggil `rata`.'],
    hints: ['Di dalam modul yang sama, panggil langsung `rata(d)`.'],
    starter: R`fn main() {}`,
    ref: R`mod statistik {
    pub fn rata(d: &[f64]) -> Option<f64> {
        if d.is_empty() {
            None
        } else {
            Some(d.iter().sum::<f64>() / d.len() as f64)
        }
    }

    pub fn ringkas(d: &[f64]) -> String {
        match rata(d) {
            Some(r) => format!("rata {r:.2}"),
            None => String::from("kosong"),
        }
    }
}

use statistik::ringkas;`,
    tests: R`tes! {
    "Rata" => { assert_eq!(statistik::rata(&[1.0, 4.0]), Some(2.5)); }
    "Ringkas" => { assert_eq!(ringkas(&[1.0, 4.0]), "rata 2.50"); assert_eq!(ringkas(&[]), "kosong"); }
}`,
    panduan: ['`use statistik::ringkas;` membuat nama pendek di luar modul.'],
  }),
  taskFn({
    id: 'rs-l3l-5-4', title: 'Menulis test sendiri',
    brief: ['Lengkapi `ganjil_genap(n: i64) -> &\'static str` (`"genap"`/`"ganjil"`, termasuk negatif) dan tulis modul test `#[cfg(test)] mod uji` berisi minimal dua `#[test]`.', 'Tempa tetap memakai test-nya sendiri; test milikmu dijalankan bila kamu menyalin kode ke proyek Cargo (`cargo test`).'],
    hints: ['`if n % 2 == 0 { "genap" } else { "ganjil" }`'],
    starter: R`fn ganjil_genap(n: i64) -> &'static str {
    ""
}`,
    ref: R`fn ganjil_genap(n: i64) -> &'static str {
    if n % 2 == 0 {
        "genap"
    } else {
        "ganjil"
    }
}

#[cfg(test)]
mod uji {
    use super::*;

    #[test]
    fn positif() {
        assert_eq!(ganjil_genap(4), "genap");
    }

    #[test]
    fn negatif() {
        assert_eq!(ganjil_genap(-3), "ganjil");
    }
}`,
    tests: R`tes! {
    "Genap" => { assert_eq!(ganjil_genap(10), "genap"); assert_eq!(ganjil_genap(-4), "genap"); }
    "Ganjil" => { assert_eq!(ganjil_genap(7), "ganjil"); assert_eq!(ganjil_genap(-7), "ganjil"); }
}`,
    panduan: ['`&\'static str` = teks literal yang hidup selama program.', '`use super::*;` mengimpor isi modul induk ke modul test.'],
  }),
  taskFn({
    id: 'rs-l3l-5-5', title: 'Tugas modul: kalkulator Reverse Polish Notation', minutes: 45, tugas: true,
    kasus: 'Rumus indikator diterima dalam notasi postfix, misalnya `"3 4 2 * +"` = 3 + (4 × 2). Ubah teks menjadi expression tree dengan stack, lalu hitung.',
    brief: [
      '`enum Simpul { Angka(f64), Operasi(char, Box<Simpul>, Box<Simpul>) }` untuk `+ - * /`.',
      '`parse_rpn(teks: &str) -> Result<Simpul, String>`: error `"token tidak dikenal: x"`, `"operand kurang untuk +"`, `"ekspresi tidak lengkap"` (sisa ≠ 1 di stack, termasuk teks kosong).',
      '`hitung(s: &Simpul) -> Result<f64, String>`: recursive; pembagian dengan nol → `"pembagian dengan nol"`.',
      '`ke_infiks(s: &Simpul) -> String`: `"(3 + (4 * 2))"`; angka ditulis dengan `{}`.',
    ],
    hints: ['Stack: `let mut tumpukan: Vec<Simpul> = Vec::new();`', 'Operator: pop kanan dulu, lalu kiri.', "`'/' if b == 0.0 => Err(...)`"],
    starter: R`fn main() {}`,
    ref: R`enum Simpul {
    Angka(f64),
    Operasi(char, Box<Simpul>, Box<Simpul>),
}

fn parse_rpn(teks: &str) -> Result<Simpul, String> {
    let mut tumpukan: Vec<Simpul> = Vec::new();
    for token in teks.split_whitespace() {
        match token {
            "+" | "-" | "*" | "/" => {
                let op = token.chars().next().unwrap_or('+');
                let kurang = || format!("operand kurang untuk {op}");
                let kanan = tumpukan.pop().ok_or_else(kurang)?;
                let kiri = tumpukan.pop().ok_or_else(kurang)?;
                tumpukan.push(Simpul::Operasi(op, Box::new(kiri), Box::new(kanan)));
            }
            _ => {
                let n = token
                    .parse::<f64>()
                    .map_err(|_| format!("token tidak dikenal: {token}"))?;
                tumpukan.push(Simpul::Angka(n));
            }
        }
    }
    if tumpukan.len() != 1 {
        return Err(String::from("ekspresi tidak lengkap"));
    }
    tumpukan.pop().ok_or(String::from("ekspresi tidak lengkap"))
}

fn hitung(s: &Simpul) -> Result<f64, String> {
    match s {
        Simpul::Angka(n) => Ok(*n),
        Simpul::Operasi(op, kiri, kanan) => {
            let a = hitung(kiri)?;
            let b = hitung(kanan)?;
            match op {
                '+' => Ok(a + b),
                '-' => Ok(a - b),
                '*' => Ok(a * b),
                '/' if b == 0.0 => Err(String::from("pembagian dengan nol")),
                _ => Ok(a / b),
            }
        }
    }
}

fn ke_infiks(s: &Simpul) -> String {
    match s {
        Simpul::Angka(n) => format!("{n}"),
        Simpul::Operasi(op, kiri, kanan) => {
            format!("({} {op} {})", ke_infiks(kiri), ke_infiks(kanan))
        }
    }
}`,
    tests: R`tes! {
    "Hitung" => { let s = parse_rpn("3 4 2 * +").unwrap(); assert!(tempa::dekat(hitung(&s).unwrap(), 11.0)); assert_eq!(ke_infiks(&s), "(3 + (4 * 2))"); }
    "Desimal" => { let s = parse_rpn("10 4 /").unwrap(); assert!(tempa::dekat(hitung(&s).unwrap(), 2.5)); }
    "Kurang" => { assert_eq!(parse_rpn("3 +").err(), Some(String::from("operand kurang untuk +"))); }
    "Token" => { assert_eq!(parse_rpn("3 x +").err(), Some(String::from("token tidak dikenal: x"))); }
    "Tidak lengkap" => { assert_eq!(parse_rpn("3 4").err(), Some(String::from("ekspresi tidak lengkap"))); assert_eq!(parse_rpn("").err(), Some(String::from("ekspresi tidak lengkap"))); }
    "Bagi nol" => { let s = parse_rpn("1 0 /").unwrap(); assert_eq!(hitung(&s), Err(String::from("pembagian dengan nol"))); }
}`,
    panduan: ['Parse: angka masuk stack, operator mengambil dua dan memasukkan Operasi.', 'Hitung dan infiks: recursive atas pohon.', '`ok_or_else` menerima closure yang membuat pesan error.'],
  }),
];

export const RS_L3_LANJUT = modulTask({
  id: 'rs-lanjut-dasar', bahasa: 'rust', level: 3, track: 'fondasi',
  judul: 'Lifetime, smart pointer, modul & test',
  ringkas: 'Lifetime annotation, Box dan type recursive, Rc dan RefCell, iterator buatan sendiri, modul dan visibility, test, ditutup kalkulator RPN. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Apa yang dinyatakan `\'a` pada `fn f<\'a>(x: &\'a str) -> &\'a str`?', opsi: ['x hidup tepat selama satu detik setelah dipanggil', 'Hasil hidup selama x hidup', 'x disalin ke heap', 'x boleh diubah'], jawab: 1, alasan: 'Lifetime menghubungkan umur reference input dan output.' },
    { tanya: 'Mengapa enum recursive butuh Box?', opsi: ['Agar program lebih cepat dan hemat memori', 'Agar ukuran type terbatas dan diketahui', 'Agar bisa di-clone', 'Box wajib untuk enum'], jawab: 1, alasan: 'Tanpa Box ukurannya tak hingga.' },
    { tanya: '`Rc::clone(&x)` melakukan…', opsi: ['Menyalin seluruh data ke lokasi heap yang baru', 'Menambah hitungan owner', 'Memindah ownership', 'Membuat RefCell'], jawab: 1, alasan: 'Rc membagi data yang sama.' },
    { tanya: 'Kapan `RefCell::borrow_mut` panic?', opsi: ['Tidak pernah, karena RefCell selalu aman', 'Bila sudah ada borrow lain yang aktif', 'Bila data kosong', 'Bila dipanggil dari method'], jawab: 1, alasan: 'Aturan borrowing dicek saat runtime.' },
    { tanya: 'Method wajib untuk `impl Iterator` adalah…', opsi: ['`iter`', '`next`', '`collect`', '`map`'], jawab: 1, alasan: 'Semua method lain dibangun dari `next`.' },
    { tanya: 'Iterator tak hingga aman dipakai bila…', opsi: ['dipanggil `collect` langsung tanpa batas apa pun', 'dipotong dengan `take` atau berhenti dengan kondisi', 'dibungkus Box', 'tidak pernah aman'], jawab: 1, alasan: '`collect` pada iterator tak hingga tidak pernah selesai.' },
    { tanya: 'Item di dalam `mod` secara bawaan…', opsi: ['public', 'privat', 'static', 'constant'], jawab: 1, alasan: 'Tambahkan `pub` untuk membukanya.' },
    { tanya: '`#[cfg(test)]` di atas modul test berarti…', opsi: ['Modul selalu di-compile di setiap build termasuk rilis', 'Modul hanya di-compile saat `cargo test`', 'Modul diabaikan selamanya', 'Modul dijalankan sebelum main'], jawab: 1, alasan: 'Kode test tidak masuk ke program rilis.' },
    { tanya: '`Option::take()` melakukan…', opsi: ['Mengembalikan salinan isi tanpa mengubah Option aslinya', 'Mengambil isi dan meninggalkan None', 'Menghapus Option', 'Mengubah ke Result'], jawab: 1, alasan: 'Berguna untuk memindahkan isi dari field `&mut`.' },
    { tanya: 'Pada notasi postfix `"2 3 -"`, hasilnya…', opsi: ['1', '-1', '5', '6'], jawab: 1, alasan: 'Kiri 2, kanan 3: 2 − 3 = −1.' },
  ],
}, [
  { id: 'rs-l3l-m1', judul: 'Lifetime', ringkas: 'Berapa lama reference sah.', ajarkan: ["'lifetime", '.nth'], materi: M1, task: T1 },
  { id: 'rs-l3l-m2', judul: 'Box & type recursive', ringkas: 'Data di heap dan pohon.', ajarkan: [], materi: M2, task: T2 },
  { id: 'rs-l3l-m3', judul: 'Rc, RefCell & Cell', ringkas: 'Ownership bersama dan interior mutability.', ajarkan: ['std::rc', 'rc::Rc', 'Rc', 'Rc::new', 'Rc::clone', 'Rc::strong_count', 'Rc::ptr_eq', 'drop', 'std::cell', 'cell::RefCell', 'RefCell', 'RefCell::new', '.borrow', '.borrow_mut', 'cell::Cell', 'Cell', 'Cell::new', '.set'], materi: M3, task: T3 },
  { id: 'rs-l3l-m4', judul: 'Iterator buatan sendiri', ringkas: 'impl Iterator, type Item, next.', ajarkan: ['Iterator', 'Item', 'I::Item', 'Self::Item', 'Fib::new', '.take'], materi: M4, task: T4 },
  { id: 'rs-l3l-m5', judul: 'Modul, test & tugas RPN', ringkas: 'Menata kode dan mengujinya.', ajarkan: ['mod', 'pub', 'super', 'static', 'assert_eq!', 'assert!', 'konversi::km_ke_mil', 'bank::Rekening', 'statistik::ringkas', 'statistik::rata', '.ok_or_else'], materi: M5, task: T5 },
]);
