/** Materi lengkap Modul Rust 3 (Struct, enum & pattern): menggantikan materi ringkas di rust-3.ts. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, gaya, h, info, kode, p, ringkasan, tabel, tujuan } from './penjelasan/bantu.ts';

export const MATERI_3: Record<string, BlokMateri[]> = {
  'rs-201-struct': [
    ...tujuan('Mendefinisikan data type sendiri dengan `struct`.', 'Membuat nilai struct, membaca dan mengubah field-nya.', 'Menulis block `impl`: associated function (`Self::baru`) dan method (`&self`, `&mut self`, `self`).', 'Memakai singkatan field (*field init shorthand*).', 'Mencetak struct dengan `#[derive(Debug)]`.'),
    h('Mengapa struct?'),
    p('Data responden punya nama, umur, dan kota. Menyimpannya sebagai tiga variable terpisah atau tuple `(String, u32, String)` mudah tertukar: element `.1` itu umur atau kota? **Struct** memberi nama pada setiap bagian sehingga kode lebih jelas dan compiler bisa memeriksa type-nya.'),
    kode('Mendefinisikan dan membuat struct', R`struct Responden {
    nama: String,
    umur: u32,
    kota: String,
}

fn main() {
    let r = Responden {
        nama: String::from("Ani"),
        umur: 34,
        kota: String::from("Sibolga"),
    };
    println!("{} berumur {} dari {}", r.nama, r.umur, r.kota);
}`, 'Definisi struct ditulis di luar function (ia adalah item). Saat membuat nilainya, **semua** field wajib diisi, urutannya bebas. Field dibaca dengan titik: `r.nama`.'),
    kode('Mengubah field', R`struct Titik {
    x: i32,
    y: i32,
}

fn main() {
    let mut t = Titik { x: 1, y: 2 };
    t.x = 10;
    t.y += 5;
    println!("({}, {})", t.x, t.y);
}`, 'Untuk mengubah field, seluruh variable struct harus `mut`. Rust tidak mengizinkan hanya sebagian field yang `mut`.'),
    h('Singkatan field'),
    kode('Nama parameter sama dengan nama field', R`struct Barang {
    nama: String,
    harga: u32,
}

fn buat_barang(nama: &str, harga: u32) -> Barang {
    Barang {
        nama: nama.to_string(),
        harga,
    }
}

fn main() {
    let b = buat_barang("Kopi", 50_000);
    println!("{} Rp{}", b.nama, b.harga);
}`, '`harga,` adalah singkatan `harga: harga,`. Nama field `String` diisi dari `&str` dengan `to_string()`.'),
    h('impl: menempelkan function ke struct'),
    p('Block `impl NamaStruct { ... }` berisi function milik struct itu. Ada dua jenis:'),
    tabel(['Jenis', 'Parameter pertama', 'Dipanggil dengan', 'Contoh'], ['Associated function (*associated function*)', 'tidak ada `self`', '`Tipe::nama(...)`', '`Responden::baru("Ani", 34, "Medan")`, `String::new()`'], ['Method (*method*)', '`&self`, `&mut self`, atau `self`', '`nilai.nama(...)`', '`r.ringkasan()`, `r.ulang_tahun()`']),
    kode('Associated function dan method', R`struct Responden {
    nama: String,
    umur: u32,
}

impl Responden {
    fn baru(nama: &str, umur: u32) -> Self {
        Self {
            nama: nama.to_string(),
            umur,
        }
    }

    fn sapa(&self) -> String {
        format!("Halo, {} ({} tahun)", self.nama, self.umur)
    }

    fn ulang_tahun(&mut self) {
        self.umur += 1;
    }

    fn dewasa(&self) -> bool {
        self.umur >= 17
    }
}

fn main() {
    let mut r = Responden::baru("Ani", 16);
    println!("{} dewasa? {}", r.sapa(), r.dewasa());
    r.ulang_tahun();
    println!("{} dewasa? {}", r.sapa(), r.dewasa());
}`, '`Self` (huruf besar) adalah nama lain untuk type yang sedang di-`impl`, di sini `Responden`. `self` (huruf kecil) adalah nilai yang method-nya dipanggil. `baru` adalah konvensi nama konstruktor di Tempa (di library Rust biasanya `new`).'),
    h('&self, &mut self, self'),
    tabel(['Penulisan', 'Arti', 'Kapan dipakai'], ['`&self`', 'immutable borrow', 'membaca field, menghitung sesuatu (paling sering)'], ['`&mut self`', 'mutable borrow', 'mengubah field; variable caller harus `mut`'], ['`self`', 'mengambil ownership', 'mengubah nilai menjadi bentuk lain; setelah dipanggil nilai lama tidak bisa dipakai']),
    kode('Method yang mengambil self', R`struct Draf {
    isi: String,
}

impl Draf {
    fn terbitkan(self) -> String {
        format!("[TERBIT] {}", self.isi)
    }
}

fn main() {
    let d = Draf { isi: String::from("Laporan Q4") };
    let hasil = d.terbitkan();
    println!("{hasil}");
}`, 'Setelah `d.terbitkan()`, `d` sudah di-move. Ini cocok untuk "perubahan satu arah" seperti draf menjadi terbit.'),
    h('Mencetak struct dengan Debug'),
    kode('#[derive(Debug)]', R`#[derive(Debug)]
struct Titik {
    x: i32,
    y: i32,
}

fn main() {
    let t = Titik { x: 3, y: -1 };
    println!("{:?}", t);
    println!("{:#?}", t);
}`, '`{:?}` mencetak semua field dalam satu baris, `{:#?}` dalam beberapa baris rapi. Tanpa `#[derive(Debug)]`, compiler menolak: struct tidak tahu cara menampilkan dirinya. `derive` dibahas lengkap di pelajaran berikutnya.'),
    info('Satu struct boleh punya beberapa block `impl`. Method juga bisa memanggil method lain lewat `self.nama_metode()`.'),
    gaya(['rs_nama_tipe', 'rs_nama_fungsi'], 'Nama struct UpperCamelCase; nama field, method, dan function snake_case.', R`struct data_responden {
    NamaLengkap: String,
}`, R`struct DataResponden {
    nama_lengkap: String,
}`),
    ...ringkasan('`struct Nama { field: Tipe, ... }` mendefinisikan type; semua field wajib diisi saat membuat nilai.', 'Akses field dengan titik; ubah field bila variable `mut`.', '`impl` berisi associated function (`Tipe::f()`) dan method (`x.f()`).', '`&self` baca, `&mut self` ubah, `self` ambil ownership; `Self` = type itu sendiri.', '`#[derive(Debug)]` + `{:?}` untuk mencetak.'),
  ],
  'rs-202-derive': [
    ...tujuan('Membuat tuple struct dan unit struct.', 'Memahami `#[derive(...)]`: Debug, Clone, Copy, PartialEq, Default.', 'Mengimplementasikan `Default` sendiri.', 'Memakai *struct update syntax* `..`.'),
    h('Tuple struct'),
    kode('Struct tanpa nama field', R`struct Koordinat(f64, f64);
struct Rupiah(u64);

fn main() {
    let titik = Koordinat(3.0, 4.0);
    let gaji = Rupiah(4_500_000);
    println!("x = {}, y = {}", titik.0, titik.1);
    let Koordinat(x, y) = titik;
    println!("{x} {y} | Rp{}", gaji.0);
}`, 'Field diakses dengan `.0`, `.1` seperti tuple. Gunanya memberi **nama type** pada data: `Rupiah(5)` dan `Kilogram(5)` adalah type berbeda sehingga tidak bisa tertukar (pattern *newtype*). Tuple struct bisa dibongkar dengan `let`.'),
    kode('Unit struct', R`struct Penanda;

fn main() {
    let _p = Penanda;
    println!("unit struct tidak punya isi");
}`, 'Struct tanpa field sama sekali. Berguna nanti saat bekerja dengan trait.'),
    h('derive: implementasi otomatis'),
    p('Banyak kemampuan dasar (dicetak, di-copy, dibandingkan) bisa dibuatkan compiler secara otomatis dengan atribut `#[derive(...)]` di atas struct atau enum.'),
    tabel(['Derive', 'Memberi kemampuan', 'Contoh pemakaian'], ['`Debug`', 'dicetak dengan `{:?}`', '`println!("{:?}", x)`'], ['`Clone`', 'di-copy eksplisit', '`x.clone()`'], ['`Copy`', 'di-copy otomatis seperti angka (semua field harus Copy; butuh Clone)', '`let y = x;` lalu x tetap bisa dipakai'], ['`PartialEq`', 'dibandingkan dengan `==` dan `!=`', '`a == b`, `assert_eq!`'], ['`Default`', 'default value', '`Tipe::default()`'], ['`PartialOrd`, `Ord`', 'diurutkan / dibandingkan `<`', '`a < b`, `sort()`'], ['`Hash`, `Eq`', 'menjadi kunci HashMap/HashSet', 'dibahas di modul 4']),
    kode('Clone, Copy, PartialEq', R`#[derive(Debug, Clone, Copy, PartialEq)]
struct Titik {
    x: i32,
    y: i32,
}

#[derive(Debug, Clone, PartialEq)]
struct Kota {
    nama: String,
}

fn main() {
    let a = Titik { x: 1, y: 2 };
    let b = a;
    println!("{:?} {:?} sama? {}", a, b, a == b);
    let k1 = Kota { nama: String::from("Medan") };
    let k2 = k1.clone();
    println!("{:?} {}", k2, k1 == k2);
}`, '`Titik` boleh `Copy` karena semua field-nya angka. `Kota` berisi `String` sehingga hanya bisa `Clone`, tidak `Copy`.'),
    h('Default'),
    kode('Default dari derive dan buatan sendiri', R`#[derive(Debug, Default)]
struct Statistik {
    jumlah: u32,
    total: f64,
    nama: String,
}

#[derive(Debug)]
struct Konfigurasi {
    tahun: u32,
    aktif: bool,
}

impl Default for Konfigurasi {
    fn default() -> Self {
        Self {
            tahun: 2026,
            aktif: true,
        }
    }
}

fn main() {
    println!("{:?}", Statistik::default());
    println!("{:?}", Konfigurasi::default());
}`, '`derive(Default)` mengisi setiap field dengan default value type-nya (0, 0.0, false, teks kosong). Bila ingin default value lain, tulis `impl Default for Tipe { fn default() -> Self { ... } }` sendiri.'),
    h('Struct update syntax'),
    kode('Salin sisa field dengan ..', R`#[derive(Debug)]
struct Konfigurasi {
    tahun: u32,
    provinsi: String,
    sampel: u32,
}

impl Default for Konfigurasi {
    fn default() -> Self {
        Self {
            tahun: 2026,
            provinsi: String::from("Sumatera Utara"),
            sampel: 100,
        }
    }
}

fn main() {
    let a = Konfigurasi {
        provinsi: String::from("Aceh"),
        ..Default::default()
    };
    let b = Konfigurasi { sampel: 500, ..a };
    println!("{:?}", b);
}`, '`..sumber` mengisi field yang tidak disebut dari nilai lain. `..Default::default()` sangat umum dipakai: tulis hanya field yang berbeda. Perhatian: `..a` me-move field non-Copy (seperti `provinsi`) dari `a`.'),
    awas('Derive hanya berhasil bila semua field juga mendukung kemampuan itu. Misalnya `#[derive(Copy)]` pada struct berisi `String` ditolak compiler.'),
    gaya(['rs_new_without_default'], 'Bila type punya konstruktor tanpa argument, Clippy menyarankan juga mengimplementasikan `Default`.'),
    ...ringkasan('Tuple struct `Nama(T1, T2)` diakses `.0`; berguna untuk pattern newtype.', '`#[derive(Debug, Clone, PartialEq, Default, ...)]` membuat implementasi otomatis.', '`Copy` hanya untuk struct yang semua field-nya Copy.', '`impl Default` untuk default value sendiri; `..Default::default()` untuk mengisi sisanya.'),
  ],
  'rs-203-enum': [
    ...tujuan('Mendefinisikan enum: type yang nilainya salah satu dari beberapa varian.', 'Memberi data pada varian (tuple dan struct-like).', 'Menangani setiap varian dengan `match`, termasuk mengambil data di dalamnya.', 'Memahami bahwa `match` harus menyeluruh (*exhaustive*).', 'Memakai `matches!` dan menulis method untuk enum.'),
    h('Enum: salah satu dari beberapa kemungkinan'),
    p('Status pencacahan sebuah rumah tangga bisa **belum**, **sedang proses**, **selesai**, atau **ditolak**, tidak mungkin dua sekaligus. Enum memodelkan pilihan seperti ini. Struct = "punya A **dan** B **dan** C"; enum = "berupa A **atau** B **atau** C".'),
    kode('Enum sederhana', R`#[derive(Debug)]
enum Arah {
    Utara,
    Selatan,
    Timur,
    Barat,
}

fn main() {
    let a = Arah::Timur;
    println!("{:?}", a);
    let langkah = match a {
        Arah::Utara => "naik",
        Arah::Selatan => "turun",
        Arah::Timur => "ke kanan",
        Arah::Barat => "ke kiri",
    };
    println!("{langkah}");
}`, 'Varian ditulis `NamaEnum::Varian`. `match` memeriksa varian mana yang dipegang dan menjalankan branch-nya.'),
    h('Varian dengan data'),
    kode('Tiga bentuk varian', R`#[derive(Debug)]
enum Status {
    Belum,
    Proses(u8),
    Selesai,
    Ditolak { alasan: String },
}

fn main() {
    let daftar = [
        Status::Belum,
        Status::Proses(40),
        Status::Selesai,
        Status::Ditolak { alasan: String::from("alamat tidak ditemukan") },
    ];
    for s in &daftar {
        println!("{:?}", s);
    }
}`, '`Belum` tanpa data, `Proses(u8)` membawa satu angka (seperti tuple), `Ditolak { alasan }` membawa field bernama (seperti struct). Setiap varian boleh membawa data berbeda.'),
    h('match: mengambil data dari varian'),
    kode('Menangani setiap varian', R`enum Status {
    Belum,
    Proses(u8),
    Selesai,
    Ditolak { alasan: String },
}

impl Status {
    fn label(&self) -> String {
        match self {
            Status::Belum => String::from("Belum dicacah"),
            Status::Proses(p) => format!("Proses {p}%"),
            Status::Selesai => String::from("Selesai"),
            Status::Ditolak { alasan } => format!("Ditolak: {alasan}"),
        }
    }
}

fn main() {
    let s = Status::Proses(75);
    println!("{}", s.label());
    println!("{}", Status::Ditolak { alasan: String::from("pindah") }.label());
    println!("{}", Status::Belum.label());
    println!("{}", Status::Selesai.label());
}`, 'Pada branch `Status::Proses(p)`, isi varian diikat ke variable `p`. Karena `self` adalah `&Status`, `p` di sini ber-type `&u8`; untuk mengambil nilainya tulis `*p`.'),
    h('match harus menyeluruh'),
    kode('Ditolak: ada varian yang lupa ditangani', R`enum Cuaca {
    Cerah,
    Hujan,
    Badai,
}

fn main() {
    let c = Cuaca::Badai;
    let saran = match c {
        Cuaca::Cerah => "jemur pakaian",
        Cuaca::Hujan => "bawa payung",
    };
    println!("{saran}");
}`, 'Error *non-exhaustive patterns: `Cuaca::Badai` not covered*. Inilah kekuatan enum: bila kelak varian baru ditambahkan, compiler menunjukkan semua `match` yang perlu diperbarui.'),
    kode('Menggabungkan dan menangkap sisanya', R`enum Cuaca {
    Cerah,
    Berawan,
    Hujan,
    Badai,
}

fn main() {
    for c in [Cuaca::Cerah, Cuaca::Berawan, Cuaca::Badai] {
        let aman = match c {
            Cuaca::Cerah | Cuaca::Berawan => true,
            _ => false,
        };
        println!("aman melaut? {aman}");
    }
}`, '`|` menggabungkan beberapa varian dalam satu branch. `_` menangkap semua varian lain; pakai dengan hemat, karena varian baru akan "tertelan" diam-diam.'),
    h('matches! untuk pertanyaan ya/tidak'),
    kode('matches!', R`#[derive(Debug)]
enum Status {
    Belum,
    Proses(u8),
    Selesai,
}

fn main() {
    for s in [Status::Belum, Status::Proses(10), Status::Selesai] {
        let bisa_edit = matches!(s, Status::Belum | Status::Proses(_));
        println!("{:?}: bisa diedit? {bisa_edit}", s);
    }
}`, '`Proses(_)` artinya varian Proses dengan isi apa pun. Untuk varian berfield, tulis `Ditolak { .. }` (titik dua mengabaikan semua field).'),
    info('Enum Rust jauh lebih kuat daripada enum di banyak bahasa lain karena setiap varian membawa data. Dua enum terpenting di Rust, `Option` dan `Result`, dibahas di dua pelajaran berikutnya.'),
    gaya(['rs_nama_tipe'], 'Nama enum dan variannya UpperCamelCase.', R`enum status_kirim {
    sedang_dikirim,
}`, R`enum StatusKirim {
    SedangDikirim,
}`),
    ...ringkasan('Enum = salah satu dari beberapa varian; varian boleh membawa data.', '`match` mengambil data varian ke variable dan wajib menyeluruh.', '`|` menggabungkan pattern; `_` menangkap sisanya.', '`matches!(x, Pola)` untuk pertanyaan ya/tidak.'),
  ],
  'rs-204-option': [
    ...tujuan('Memahami `Option<T>`: `Some(nilai)` atau `None`, pengganti `null`.', 'Membuat function yang mengembalikan Option.', 'Mengambil isi Option dengan aman: `match`, `if let`, `unwrap_or`, `let else`.', 'Mengubah Option dengan `map`, `and_then`, `filter`, dan memeriksa dengan `is_some`/`is_none`.', 'Tahu kapan `unwrap` dan `expect` berbahaya.'),
    h('Tidak ada null di Rust'),
    p('Banyak bahasa punya `null` / `None` yang bisa muncul di mana saja dan membuat program crash ("null pointer exception"). Rust tidak punya `null`. Sebagai gantinya, nilai yang **mungkin tidak ada** diberi type `Option<T>`, sebuah enum bawaan:'),
    kode('Definisi Option (sudah tersedia di std)', R`enum Pilihan<T> {
    Ada(T),
    Kosong,
}

fn main() {
    let a: Pilihan<i32> = Pilihan::Ada(5);
    let b: Pilihan<i32> = Pilihan::Kosong;
    for x in [a, b] {
        match x {
            Pilihan::Ada(n) => println!("ada {n}"),
            Pilihan::Kosong => println!("kosong"),
        }
    }
}`, 'Ini tiruan `Option` dengan nama Indonesia agar strukturnya terlihat. Aslinya: `enum Option<T> { Some(T), None }`. `T` adalah *parameter tipe*: bisa `i32`, `String`, apa saja (generic dibahas di modul 5). `Some` dan `None` bisa ditulis langsung tanpa `Option::`.'),
    p('Karena `Option<u32>` **bukan** `u32`, kamu tidak bisa lupa menangani kemungkinan kosong: compiler menolak `Some(5) + 1`.'),
    h('Function yang mengembalikan Option'),
    kode('Mencari dan membagi', R`fn cari_umur(data: &[(&str, u32)], nama: &str) -> Option<u32> {
    for &(n, u) in data {
        if n == nama {
            return Some(u);
        }
    }
    None
}

fn bagi(a: f64, b: f64) -> Option<f64> {
    if b == 0.0 {
        None
    } else {
        Some(a / b)
    }
}

fn main() {
    let data = [("Ani", 34), ("Budi", 28)];
    println!("{:?} {:?}", cari_umur(&data, "Budi"), cari_umur(&data, "Citra"));
    println!("{:?} {:?}", bagi(1.0, 4.0), bagi(1.0, 0.0));
}`, '`for &(n, u) in data` membongkar setiap tuple borrow langsung di pattern. Banyak method bawaan juga mengembalikan Option: `v.first()`, `v.get(i)`, `s.find(x)`, `iter.next()`, `s.parse().ok()`.'),
    h('Mengambil isi Option'),
    kode('match dan if let', R`fn main() {
    let umur: Option<u32> = Some(34);
    match umur {
        Some(u) => println!("umur {u}"),
        None => println!("umur tidak diketahui"),
    }
    if let Some(u) = umur {
        println!("tahun depan {}", u + 1);
    }
    let kosong: Option<u32> = None;
    if let Some(u) = kosong {
        println!("tidak dicetak {u}");
    } else {
        println!("kosong");
    }
}`, '`if let` adalah `match` ringkas untuk satu pattern.'),
    kode('Nilai cadangan', R`fn main() {
    let a: Option<u32> = Some(7);
    let b: Option<u32> = None;
    println!("{} {}", a.unwrap_or(0), b.unwrap_or(0));
    println!("{}", b.unwrap_or_default());
    let nama: Option<&str> = None;
    println!("{}", nama.unwrap_or("tanpa nama"));
}`, '`unwrap_or(x)` mengambil isi atau memakai cadangan `x`. `unwrap_or_default()` memakai default value type (0, teks kosong, ...).'),
    kode('let else: keluar lebih awal', R`fn huruf_pertama_besar(teks: &str) -> char {
    let Some(c) = teks.chars().next() else {
        return '-';
    };
    c.to_ascii_uppercase()
}

fn main() {
    println!("{} {}", huruf_pertama_besar("sibolga"), huruf_pertama_besar(""));
}`, '`let Some(c) = ... else { return ...; };` mengikat isi bila ada, dan bila tidak, block `else` wajib keluar dari function. Sangat rapi untuk validasi di awal function.'),
    h('Mengubah Option tanpa membongkarnya'),
    kode('map, and_then, filter', R`fn main() {
    let kota: Option<&str> = Some("medan");
    let besar = kota.map(|k| k.to_uppercase());
    println!("{:?}", besar);
    let huruf = kota.and_then(|k| k.chars().next());
    println!("{:?}", huruf);
    let kosong: Option<&str> = Some("");
    println!("{:?}", kosong.and_then(|k| k.chars().next()));
    let genap = Some(4).filter(|x| x % 2 == 0);
    println!("{:?} {}", genap, genap.is_some());
    let tak_ada: Option<i32> = None;
    println!("{:?} {}", tak_ada.map(|x| x * 2), tak_ada.is_none());
}`, '`map(f)` menerapkan f pada isi bila ada (None tetap None). `and_then(f)` dipakai bila f sendiri mengembalikan Option, sehingga tidak menjadi `Option<Option<..>>`. `filter` mengubah Some menjadi None bila syarat tidak terpenuhi. Closure `|k| ...` adalah function kecil tanpa nama; lengkapnya di modul 4.'),
    tabel(['Metode', 'Some(x)', 'None'], ['`unwrap_or(d)`', '`x`', '`d`'], ['`map(f)`', '`Some(f(x))`', '`None`'], ['`and_then(f)`', '`f(x)` (sudah Option)', '`None`'], ['`filter(p)`', '`Some(x)` bila p benar, selain itu None', '`None`'], ['`is_some()` / `is_none()`', '`true` / `false`', '`false` / `true`'], ['`ok_or(e)`', '`Ok(x)`', '`Err(e)` (lihat pelajaran Result)'], ['`unwrap()`', '`x`', '**panic**']),
    h('unwrap dan expect: hati-hati'),
    kode('Ditolak saat runtime: unwrap pada None', R`fn main() {
    let data: [i32; 0] = [];
    let pertama = data.first().unwrap();
    println!("{pertama}");
}`, '`unwrap()` langsung panic bila nilainya None. `expect("pesan")` sama tetapi pesannya bisa kamu tentukan. Pakai hanya di contoh singkat, test, atau bila kamu benar-benar yakin nilainya ada.'),
    gaya(['rs_unwrap'], 'Di kode yang sungguhan, ganti `unwrap()` dengan penanganan yang jelas (`unwrap_or`, `if let`, `?`).', R`fn umur(data: &[u32]) -> u32 {
    *data.first().unwrap()
}`, R`fn umur(data: &[u32]) -> u32 {
    data.first().copied().unwrap_or(0)
}`),
    ...ringkasan('`Option<T>` = `Some(T)` atau `None`; pengganti null yang aman.', 'Bongkar dengan `match`, `if let`, `let ... else`.', '`unwrap_or`, `map`, `and_then`, `filter`, `is_some`/`is_none` untuk mengolah tanpa membongkar.', '`unwrap`/`expect` panic pada None.'),
  ],
  'rs-205-result': [
    ...tujuan('Memahami `Result<T, E>`: `Ok(nilai)` atau `Err(galat)`.', 'Mengubah teks menjadi angka dengan `parse` dan menangani kegagalannya.', 'Mengubah pesan error dengan `map_err`.', 'Meneruskan error dengan operator `?`.', 'Mengenal `ok_or`, `ok()`, `unwrap_or`, dan `is_ok`/`is_err`.'),
    h('Operasi yang bisa gagal'),
    p('Option menjawab "ada atau tidak". **Result** menjawab "berhasil atau gagal, dan **kenapa** gagal". Contoh: mengubah teks `"34a"` menjadi angka gagal, dan kita ingin tahu alasannya.'),
    kode('Definisi Result (sudah tersedia di std)', R`fn main() {
    let a: Result<u32, String> = Ok(34);
    let b: Result<u32, String> = Err(String::from("bukan angka"));
    for r in [a, b] {
        match r {
            Ok(n) => println!("berhasil: {n}"),
            Err(e) => println!("gagal: {e}"),
        }
    }
}`, 'Aslinya: `enum Result<T, E> { Ok(T), Err(E) }`. `T` = type hasil bila berhasil, `E` = error type bila gagal. Di modul ini error-nya berupa `String` agar sederhana; modul 5 membahas custom error type.'),
    h('parse mengembalikan Result'),
    kode('Mengubah teks menjadi angka', R`fn main() {
    for t in ["34", " 7 ", "tiga", "-5"] {
        let hasil: Result<u32, _> = t.trim().parse::<u32>();
        match hasil {
            Ok(n) => println!("{:?} -> {n}", t),
            Err(e) => println!("{:?} -> error: {e}", t),
        }
    }
}`, '`parse::<u32>()` menyebut type tujuan. Error-nya ber-type `ParseIntError` dengan pesan bawaan seperti *invalid digit found in string*. Spasi dibuang dulu dengan `trim()`, dan `-5` gagal karena `u32` tidak boleh negatif.'),
    h('map_err: mengganti error message'),
    kode('Pesan yang dipahami pengguna', R`fn parse_umur(s: &str) -> Result<u32, String> {
    s.trim().parse::<u32>().map_err(|_| format!("bukan angka: {}", s.trim()))
}

fn main() {
    println!("{:?}", parse_umur(" 42 "));
    println!("{:?}", parse_umur("empat"));
}`, '`map_err(f)` mengubah isi `Err` (error asli diabaikan dengan `_`), sedangkan `Ok` dibiarkan.'),
    h('Operator ?'),
    p('Menulis `match` untuk setiap langkah yang bisa gagal sangat panjang. Operator `?` di belakang sebuah Result artinya: **bila Ok, ambil isinya dan lanjut; bila Err, langsung kembalikan Err itu dari function ini**. Function-nya sendiri harus mengembalikan Result (atau Option).'),
    kode('? meringkas error handling', R`fn parse_umur(s: &str) -> Result<u32, String> {
    let s = s.trim();
    let n: u32 = s.parse().map_err(|_| format!("bukan angka: {s}"))?;
    if n > 120 {
        return Err(format!("umur tidak wajar: {n}"));
    }
    Ok(n)
}

fn jumlah(daftar: &[&str]) -> Result<u32, String> {
    let mut total = 0;
    for t in daftar {
        total += parse_umur(t)?;
    }
    Ok(total)
}

fn main() {
    println!("{:?}", jumlah(&["20", "30", " 5"]));
    println!("{:?}", jumlah(&["20", "abc", "200"]));
    println!("{:?}", jumlah(&["20", "200"]));
}`, 'Di `jumlah`, error pertama langsung menghentikan function dan diteruskan ke caller. Tanpa `?`, setiap baris butuh `match` sendiri.'),
    kode('Ditolak: ? di function yang tidak mengembalikan Result', R`fn main() {
    let n: u32 = "5".parse()?;
    println!("{n}");
}`, 'Error *the `?` operator can only be used in a function that returns `Result` or `Option`*. Di `main` kamu bisa menulis `fn main() -> Result<(), Box<dyn std::error::Error>>` dan mengakhiri dengan `Ok(())`, atau menangani dengan `match`.'),
    h('Option dan Result saling berubah'),
    kode('ok_or dan ok', R`fn main() {
    let data = [3, 5];
    let pertama: Result<&i32, String> = data.first().ok_or(String::from("data kosong"));
    println!("{:?}", pertama);
    let kosong: [i32; 0] = [];
    println!("{:?}", kosong.first().ok_or("data kosong"));
    let angka: Option<u32> = "12".parse().ok();
    println!("{:?} {:?}", angka, "x".parse::<u32>().ok());
    let r: Result<u32, String> = Err(String::from("gagal"));
    println!("{} {} {}", r.is_err(), r.is_ok(), r.clone().unwrap_or(0));
}`, '`ok_or(e)` mengubah Option menjadi Result (None menjadi `Err(e)`). `.ok()` mengubah Result menjadi Option (error dibuang). Versi `ok_or_else(|| ...)` hanya membuat error bila memang dibutuhkan.'),
    tabel(['Kebutuhan', 'Pakai'], ['nilai mungkin tidak ada, alasannya tidak penting', '`Option<T>`'], ['operasi bisa gagal dan alasan perlu dilaporkan', '`Result<T, E>`'], ['meneruskan error ke caller', '`?`'], ['mengganti/menambah konteks error', '`map_err`'], ['nilai cadangan bila gagal', '`unwrap_or`']),
    awas('`unwrap()` pada `Err` menyebabkan panic. Dalam kode sungguhan, teruskan error dengan `?` atau tangani dengan `match`.'),
    gaya(['rs_unwrap'], 'Teruskan error dengan `?`, jangan `unwrap()`.', R`fn baca(s: &str) -> Result<u32, String> {
    Ok(s.parse().unwrap())
}`, R`fn baca(s: &str) -> Result<u32, String> {
    s.parse().map_err(|_| format!("bukan angka: {s}"))
}`),
    ...ringkasan('`Result<T, E>` = `Ok(T)` atau `Err(E)`.', '`parse` mengembalikan Result; sebut type tujuannya.', '`map_err` mengubah error; `?` meneruskannya ke caller.', '`ok_or`, `.ok()`, `is_ok`/`is_err`, `unwrap_or` untuk conversion dan cadangan.'),
  ],
  'rs-206-pola': [
    ...tujuan('Menguasai semua bentuk pattern: literal, range, `|`, `_`, tuple, slice, struct.', 'Menambahkan syarat pada pattern dengan *match guard* (`if`).', 'Mengikat nilai sambil mencocokkan dengan `@`.', 'Memakai pattern di `let`, parameter function, `if let`, `while let`, dan `for`.'),
    h('Pattern ada di mana-mana'),
    p('**Pattern** (*pattern*) adalah bentuk yang dicocokkan dengan nilai. Kamu sudah memakainya tanpa sadar: `let (a, b) = t;`, `for (i, x) in ...enumerate()`, `Some(n) =>`. Pelajaran ini merangkum semuanya.'),
    tabel(['Pola', 'Cocok dengan', 'Contoh'], ['literal', 'nilai persis', '`0`, `\'a\'`, `"ya"`, `true`'], ['rentang', 'nilai dalam range inklusif', '`1..=9`, `\'a\'..=\'z\'`'], ['`a | b`', 'salah satu', '`1 | 3 | 5`'], ['`_`', 'apa saja (tanpa mengikat)', '`_ =>`'], ['nama variable', 'apa saja, diikat ke nama itu', '`n =>`'], ['tuple', 'tuple dengan isi cocok', '`(0, y)`'], ['slice', 'panjang dan isi slice', '`[a, b]`, `[pertama, ..]`'], ['struct / enum', 'type dan field cocok', '`Titik { x: 0, y }`, `Some(v)`'], ['`n @ 1..=9`', 'range, sekaligus mengikat ke n', '`n @ 10..=99`']),
    h('Range dan guard'),
    kode('Pattern range dan @', R`fn kategori(nilai: u8) -> String {
    match nilai {
        0 => String::from("nol"),
        n @ 1..=9 => format!("satuan {n}"),
        n @ 10..=99 => format!("puluhan {n}"),
        _ => String::from("ratusan"),
    }
}

fn main() {
    for x in [0, 7, 42, 200] {
        println!("{}", kategori(x));
    }
}`, '`n @ 1..=9` mencocokkan range dan sekaligus menyimpan nilainya ke `n`.'),
    kode('match guard', R`fn main() {
    for (x, y) in [(0, 0), (0, 5), (3, 4), (-2, 1), (-1, -1), (4, -2)] {
        let posisi = match (x, y) {
            (0, 0) => "pusat",
            (0, _) | (_, 0) => "di sumbu",
            (x, y) if x > 0 && y > 0 => "kuadran I",
            (x, y) if x < 0 && y > 0 => "kuadran II",
            (x, y) if x < 0 && y < 0 => "kuadran III",
            _ => "kuadran IV",
        };
        println!("({x}, {y}) {posisi}");
    }
}`, '`if` setelah pattern adalah *guard*: branch dipilih bila pattern cocok **dan** syaratnya benar. Compiler tidak bisa memeriksa kelengkapan guard, jadi akhiri dengan `_`.'),
    h('Pattern slice'),
    kode('Pattern slice', R`fn ringkas(v: &[i32]) -> String {
    match v {
        [] => String::from("kosong"),
        [a] => format!("satu: {a}"),
        [a, b] => format!("dua: {a} dan {b}"),
        [pertama, .., terakhir] => format!("{pertama} … {terakhir} ({} data)", v.len()),
    }
}

fn main() {
    println!("{}", ringkas(&[]));
    println!("{}", ringkas(&[7]));
    println!("{}", ringkas(&[7, 8]));
    println!("{}", ringkas(&[1, 2, 3, 4, 5]));
}`, '`..` dalam pattern slice berarti "nol atau lebih element di tengah". Pattern diperiksa dari atas, jadi letakkan yang paling spesifik lebih dulu.'),
    h('Pattern struct'),
    kode('Membongkar struct', R`struct Titik {
    x: i32,
    y: i32,
}

fn main() {
    let t = Titik { x: 0, y: 7 };
    let Titik { x, y } = t;
    println!("{x} {y}");
    let pesan = match t {
        Titik { x: 0, y } => format!("di sumbu y, tinggi {y}"),
        Titik { y: 0, .. } => String::from("di sumbu x"),
        Titik { .. } => String::from("di tempat lain"),
    };
    println!("{pesan}");
}`, '`Titik { x: 0, y }` cocok bila x bernilai 0 dan mengikat y. `..` mengabaikan field lainnya.'),
    h('while let dan pattern di parameter'),
    kode('while let', R`fn main() {
    let mut tumpukan = vec![1, 2, 3];
    while let Some(atas) = tumpukan.pop() {
        println!("ambil {atas}");
    }
    println!("tumpukan kosong: {:?}", tumpukan);
}`, '`pop()` mengambil element terakhir Vec dan mengembalikan `Option`. `while let` terus berulang selama pattern-nya cocok, di sini selama masih ada element.'),
    kode('Pattern di parameter dan for', R`fn jarak(&(x1, y1): &(f64, f64), &(x2, y2): &(f64, f64)) -> f64 {
    ((x2 - x1).powi(2) + (y2 - y1).powi(2)).sqrt()
}

fn main() {
    println!("{}", jarak(&(0.0, 0.0), &(3.0, 4.0)));
    let pasangan = [("kopi", 3), ("teh", 5)];
    for &(nama, jumlah) in &pasangan {
        println!("{nama}: {jumlah}");
    }
}`, 'Pattern `&(x, y)` membongkar reference ke tuple sekaligus.'),
    h('Match atas pasangan nilai'),
    kode('Mesin status kecil', R`#[derive(Debug)]
enum Lampu {
    Merah,
    Kuning,
    Hijau,
}

fn berikut(l: &Lampu, darurat: bool) -> Lampu {
    match (l, darurat) {
        (_, true) => Lampu::Merah,
        (Lampu::Merah, false) => Lampu::Hijau,
        (Lampu::Hijau, false) => Lampu::Kuning,
        (Lampu::Kuning, false) => Lampu::Merah,
    }
}

fn main() {
    let mut l = Lampu::Merah;
    for _ in 0..4 {
        l = berikut(&l, false);
        println!("{:?}", l);
    }
    println!("{:?}", berikut(&l, true));
}`, 'Mencocokkan tuple `(status, kejadian)` adalah cara rapi menulis aturan transisi; pattern ini dipakai di tugas modul.'),
    info('Pattern yang **pasti cocok** (seperti `let (a, b) = t;`) disebut *irrefutable*. Pattern yang bisa gagal (seperti `Some(x)`) disebut *refutable* dan hanya boleh dipakai di `match`, `if let`, `while let`, atau `let ... else`.'),
    gaya(['rs_manual_range'], 'Di `match`, range ditulis sebagai pattern `a..=b`; di luar match, cek range dengan `(a..=b).contains(&x)`.'),
    ...ringkasan('Pattern: literal, range, `|`, `_`, tuple, slice, struct/enum, `@`.', 'Guard `if` menambah syarat; akhiri dengan `_`.', 'Pattern slice `[a, .., z]` untuk mengenali panjang data.', 'Pattern juga dipakai di `let`, parameter, `for`, `if let`, `while let`.'),
  ],
  'rs-207-tugas-status': [
    ...tujuan('Memodelkan alur kerja dengan enum.', 'Menulis aturan transisi dengan `match` atas pasangan `(status, aksi)`.', 'Menggabungkan Result dan `?` untuk menghentikan alur pada aksi yang tidak sah.'),
    h('Mesin status (state machine)'),
    p('Banyak sistem nyata adalah mesin status: dokumen (draf → diajukan → diperiksa → disetujui/ditolak), pesanan, tiket bantuan. Setiap status hanya mengizinkan aksi tertentu. Dengan enum + match, aturan itu ditulis jelas dan compiler membantu memeriksa kelengkapannya.'),
    kode('Match atas pasangan reference', R`#[derive(Debug, Clone, PartialEq)]
enum Status {
    Draf,
    Diajukan,
}

#[derive(Debug, Clone, PartialEq)]
enum Aksi {
    Ajukan,
    Tarik,
}

fn transisi(s: Status, a: Aksi) -> Result<Status, String> {
    match (&s, &a) {
        (Status::Draf, Aksi::Ajukan) => Ok(Status::Diajukan),
        (Status::Diajukan, Aksi::Tarik) => Ok(Status::Draf),
        _ => Err(format!("aksi {a:?} tidak sah dari status {s:?}")),
    }
}

fn main() {
    println!("{:?}", transisi(Status::Draf, Aksi::Ajukan));
    println!("{:?}", transisi(Status::Draf, Aksi::Tarik));
}`, 'Kenapa `(&s, &a)`? Agar `s` dan `a` tidak di-move ke dalam match, sehingga masih bisa dipakai di error message. `{a:?}` mencetak dengan Debug.'),
    h('Data di dalam varian'),
    kode('Meng-copy data varian', R`#[derive(Debug, Clone)]
enum Aksi {
    Tolak(String),
}

#[derive(Debug)]
enum Status {
    Ditolak(String),
}

fn main() {
    let a = Aksi::Tolak(String::from("data tidak lengkap"));
    let s = match &a {
        Aksi::Tolak(alasan) => Status::Ditolak(alasan.clone()),
    };
    println!("{:?} (aksi masih ada: {:?})", s, a);
}`, 'Karena yang dicocokkan reference, `alasan` ber-type `&String`; untuk menyimpannya di status baru dibutuhkan `clone()`.'),
    h('Menjalankan banyak aksi'),
    kode('Loop dengan ?', R`fn langkah(n: u32) -> Result<u32, String> {
    if n >= 3 {
        Err(format!("sudah maksimal di {n}"))
    } else {
        Ok(n + 1)
    }
}

fn jalankan(berapa: u32) -> Result<u32, String> {
    let mut n = 0;
    for _ in 0..berapa {
        n = langkah(n)?;
    }
    Ok(n)
}

fn main() {
    println!("{:?} {:?}", jalankan(2), jalankan(5));
}`, 'Pattern yang sama dipakai di tugas: mulai dari status awal, terapkan setiap aksi, dan berhenti di error pertama.'),
    gaya(['rs_nama_tipe', 'rs_rustfmt'], 'Varian enum UpperCamelCase; rapikan dengan rustfmt.'),
    ...ringkasan('Mesin status = enum status + enum aksi + match atas pasangan.', '`match (&s, &a)` agar nilai masih bisa dipakai di error message.', 'Loop + `?` untuk menerapkan aksi berurutan.'),
  ],
};
