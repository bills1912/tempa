/** Modul Belajar Rust — Level 3 (Menengah), modul 5: trait, generik, error yang rapi, modul. */
import { R, awas, contoh, gaya, h, info, kode, langkah, p, ringkasan, tabel, teks, tujuan } from './penjelasan/bantu.ts';
import { modul } from './tipe.ts';

export const RS_TRAIT = modul({
  id: 'rs-trait', bahasa: 'rust', level: 3, track: 'fondasi',
  judul: 'Trait, generic & error yang rapi',
  ringkas: 'Abstraksi khas Rust: trait sebagai kontrak perilaku, generic dengan trait bound, trait standar (Display, From, Ord, Add), trait object dyn, custom error type, dan sistem modul.',
  ujian: [
    { tanya: 'Trait di Rust paling mirip dengan…', opsi: ['Kelas induk yang mewariskan field ke kelas anak', 'Kontrak perilaku, seperti interface', 'Macro yang menulis kode secara otomatis saat compile time', 'Modul berisi kumpulan function yang saling berkaitan'], jawab: 1, alasan: 'Trait mendefinisikan method yang wajib (atau bisa, lewat default) dimiliki type. Rust tidak punya inheritance field.' },
    { tanya: 'Apa arti `fn terbesar<T: PartialOrd + Copy>(v: &[T]) -> Option<T>`?', opsi: ['T harus berupa salah satu type angka bawaan', 'T: bisa dibandingkan dan di-copy', 'T harus String atau &str karena ada PartialOrd', 'T baru ditentukan saat runtime lewat refleksi'], jawab: 1, alasan: 'Trait bound membatasi type generic ke yang mengimplementasikan trait tersebut. Compiler membuat versi khusus untuk setiap T (monomorfisasi).' },
    { tanya: 'Kapan memakai `Box<dyn Trait>` alih-alih generic `T: Trait`?', opsi: ['Selalu, karena dyn selalu lebih cepat dari generic', 'Untuk koleksi berisi type campuran', 'Saat hanya ada satu type konkret yang dipakai di seluruh program', 'Tidak pernah, karena dyn sudah usang sejak Rust 2021'], jawab: 1, alasan: 'Generic = satu type konkret per pemakaian (dispatch statis). dyn = type ditentukan saat runtime lewat vtable (dispatch dinamis), cocok untuk koleksi campuran.' },
    { tanya: 'Trait yang perlu diimplementasikan agar type bisa dicetak dengan `{}` adalah…', opsi: ['`Debug` (dipakai untuk semua format)', '`Display`', '`ToString` yang diimplementasikan manual', '`Print` dari modul std::io'], jawab: 1, alasan: 'Display untuk tampilan pengguna (`{}`), Debug untuk programmer (`{:?}`). Implementasi Display otomatis memberi `.to_string()`.' },
    { tanya: 'Mengapa implementasi `From<ParseIntError> for GalatData` berguna?', opsi: ['Agar program berjalan lebih cepat saat parsing angka', 'Agar `?` mengonversi errornya otomatis', 'Agar pesan error dicetak berwarna merah di terminal', 'Agar tidak perlu membuat enum error sama sekali'], jawab: 1, alasan: '`?` memanggil `From::from` pada error sebelum mengembalikannya.' },
    { tanya: 'Dengan `#[derive(PartialOrd, Ord, PartialEq, Eq)]` pada struct, urutan perbandingan ditentukan oleh…', opsi: ['Nama struct dan nama modul tempat ia didefinisikan', 'Urutan declaration field', 'Field dengan type terbesar yang dibandingkan lebih dulu', 'Acak, berbeda setiap kali program di-compile'], jawab: 1, alasan: 'Perbandingan turunan bersifat leksikografis menurut urutan field yang ditulis.' },
    { tanya: 'Method default di trait artinya…', opsi: ['Method yang wajib ditulis ulang oleh setiap type', 'Punya badan bawaan; boleh ditimpa', 'Method statis yang dipanggil tanpa object sama sekali', 'Method privat yang hanya terlihat di dalam trait'], jawab: 1, alasan: 'Trait boleh menyediakan badan method. Type yang tidak menimpanya memakai versi bawaan.' },
    { tanya: 'Apa efek keyword `pub` pada function di dalam `mod geometri`?', opsi: ['Membuat function lebih cepat karena di-inline compiler', 'Bisa diakses dari luar modul', 'Membuat function menjadi constant yang dihitung saat compile time', 'Tidak ada efek karena semua item sudah publik'], jawab: 1, alasan: 'Semua item di modul bersifat privat secara bawaan. `pub` membukanya ke luar.' },
    { tanya: 'Implementasi trait `Add` memungkinkan…', opsi: ['Operator + untuk type sendiri', 'Menambah field baru ke struct yang sudah ada', 'Menambah method baru ke type Vec dari standard library', 'Menambah varian baru ke enum tanpa mengubah definisinya'], jawab: 0, alasan: 'Operator Rust adalah trait di `std::ops` (Add, Sub, Mul, …). Mengimplementasikannya memberi type-mu operator tersebut.' },
    { tanya: 'Error type yang cocok untuk function `main` atau kode aplikasi yang bisa gagal karena banyak jenis error adalah…', opsi: ['`String` berisi pesan yang digabung dari semua error', '`Box<dyn Error>`', '`Option<()>` karena error cukup ditandai None', '`panic!` di setiap tempat yang bisa gagal'], jawab: 1, alasan: 'Box<dyn Error> bisa menampung error jenis apa pun yang mengimplementasikan trait Error, dan `?` bekerja untuk semuanya.' },
    { tanya: 'Aturan orphan (yatim) melarang…', opsi: ['Impl trait asing untuk type asing', 'Membuat trait tanpa method wajib di dalamnya', 'Mendefinisikan struct tanpa field apa pun (unit struct)', 'Menulis function tanpa parameter di dalam block impl'], jawab: 0, alasan: 'Kamu hanya boleh `impl Trait for Tipe` bila trait atau type-nya milikmu. Pattern newtype dipakai untuk mengakalinya.' },
    { tanya: 'Apa yang dilakukan `impl<T: Display> Pasangan<T> { ... }`?', opsi: ['Method hanya bila T: Display', 'Menambah method untuk semua T tanpa syarat apa pun', 'Menghapus implementasi Pasangan yang sudah ada sebelumnya', 'Mengubah T secara otomatis menjadi String saat dipakai'], jawab: 0, alasan: 'Block impl bisa diberi trait bound sendiri, sehingga method-nya hanya tersedia bila syarat terpenuhi.' },
  ],
}, [
  {
    id: 'rs-301-trait', minutes: 30,
    title: 'Trait: kontrak perilaku',
    kasus: 'Aplikasi pemetaan menghitung luas lahan dari berbagai bentuk: persegi, persegi panjang, dan lingkaran (area sekitar menara). Semua bentuk harus bisa menjawab "berapa luasmu?" dan "berapa kelilingmu?" dengan cara masing-masing.',
    brief: ['Trait `Bentuk` dengan method wajib `luas(&self) -> f64`, `keliling(&self) -> f64`, dan method default `deskripsi(&self) -> String` → `"luas 12.00, keliling 14.00"`.', 'Struct `Persegi { sisi: f64 }`, `PersegiPanjang { p: f64, l: f64 }`, `Lingkaran { r: f64 }`, semuanya mengimplementasikan Bentuk.', 'Lingkaran menimpa `deskripsi` menjadi `"lingkaran r=2.0"` (satu desimal).', '`lebih_luas(a: &impl Bentuk, b: &impl Bentuk) -> bool`: true bila luas a > luas b.'],
    hints: ['[[trait Bentuk { fn luas(&self) -> f64; ... fn deskripsi(&self) -> String { format!(...) } }]]', '[[impl Bentuk for Persegi { fn luas(&self) -> f64 { self.sisi * self.sisi } ... }]]'],
    materi: [
      ...tujuan('Mendefinisikan trait dengan method wajib dan method default.', 'Mengimplementasikan trait untuk beberapa struct.', 'Menerima "type apa pun yang mengimplementasikan trait" dengan `impl Trait`.'),
      h('Trait = kemampuan yang dijanjikan'),
      p('Trait seperti sertifikat kemampuan: "siapa pun yang punya sertifikat Bentuk, pasti bisa menghitung luas dan keliling". Function lain cukup meminta "sesuatu yang punya sertifikat Bentuk" tanpa peduli wujud aslinya. Mirip *interface* di Java/TypeScript atau *protocol* di Python.'),
      kode('Definisi dan implementasi', R`trait Sapa {
    fn nama(&self) -> String;

    fn salam(&self) -> String {
        format!("Halo, saya {}", self.nama())
    }
}

struct Petugas {
    nama: String,
}

impl Sapa for Petugas {
    fn nama(&self) -> String {
        self.nama.clone()
    }
}`, '`nama` wajib ditulis oleh setiap type (tanpa badan di trait, diakhiri titik koma). `salam` punya badan bawaan sehingga boleh tidak ditulis ulang.'),
      h('Memakai trait sebagai parameter'),
      kode('impl Trait', R`trait Sapa {
    fn nama(&self) -> String;

    fn salam(&self) -> String {
        format!("Halo, saya {}", self.nama())
    }
}

struct Petugas {
    nama: String,
}

struct Robot;

impl Sapa for Petugas {
    fn nama(&self) -> String {
        self.nama.clone()
    }
}

impl Sapa for Robot {
    fn nama(&self) -> String {
        String::from("R2")
    }

    fn salam(&self) -> String {
        String::from("BIP BIP")
    }
}

fn perkenalkan(x: &impl Sapa) -> String {
    x.salam()
}

fn main() {
    let p = Petugas { nama: String::from("Ani") };
    println!("{}", perkenalkan(&p));
    println!("{}", perkenalkan(&Robot));
}`, '`&impl Sapa` artinya "reference ke type apa pun yang mengimplementasikan Sapa". Bentuk lengkapnya dengan generic: `fn perkenalkan<T: Sapa>(x: &T)`.'),
      tabel(['Konsep OOP', 'Padanan Rust'], ['class (data + method)', 'struct + impl'], ['interface', 'trait'], ['method bawaan interface', 'method default di trait'], ['inheritance field', 'tidak ada; pakai komposisi (struct di dalam struct)'], ['polimorfisme', 'generic (statis) atau `dyn Trait` (dinamis)']),
      info('Trait dari standard library yang paling sering kamu implementasikan: Display, Debug, Clone, PartialEq, Default, From, Iterator. Kamu juga boleh mengimplementasikan trait buatanmu untuk type bawaan, misalnya `impl Bentuk for f64`.'),
      gaya(['rs_nama_tipe', 'rs_baris_kosong'], 'Nama trait UpperCamelCase. Pisahkan method di dalam impl dengan satu baris kosong.'),
      ...ringkasan('`trait Nama { fn wajib(&self); fn bawaan(&self) { ... } }`.', '`impl Nama for Tipe { ... }`.', '`&impl Nama` atau `<T: Nama>` untuk menerima type apa pun yang memenuhi kontrak.'),
    ],
    panduan: [
      h('Bagian 1: trait Bentuk'),
      langkah('Dua method wajib tanpa badan, diakhiri `;`.', 'Method `deskripsi` dengan badan `format!("luas {:.2}, keliling {:.2}", self.luas(), self.keliling())`.'),
      h('Bagian 2: tiga struct'),
      contoh(['`Persegi { sisi: 3.0 }`', 'luas 9, keliling 12'], ['`PersegiPanjang { p: 4.0, l: 3.0 }`', 'luas 12, keliling 14, deskripsi `"luas 12.00, keliling 14.00"`'], ['`Lingkaran { r: 2.0 }`', 'luas 4π, keliling 4π, deskripsi `"lingkaran r=2.0"`']),
      langkah('Tulis struct, lalu `impl Bentuk for ...` untuk masing-masing.', 'Lingkaran memakai `std::f64::consts::PI` dan menulis ulang `deskripsi`.'),
      h('Bagian 3: lebih_luas'),
      langkah('`a.luas() > b.luas()`. Karena keduanya `impl Bentuk`, a dan b boleh ber-type berbeda.'),
    ],
    starter: R`trait Bentuk {
    fn luas(&self) -> f64;
}

struct Persegi {
    sisi: f64,
}

fn lebih_luas(a: &impl Bentuk, b: &impl Bentuk) -> bool {
    todo!()
}
`,
    ref: R`use std::f64::consts::PI;

trait Bentuk {
    fn luas(&self) -> f64;
    fn keliling(&self) -> f64;

    fn deskripsi(&self) -> String {
        format!("luas {:.2}, keliling {:.2}", self.luas(), self.keliling())
    }
}

struct Persegi {
    sisi: f64,
}

struct PersegiPanjang {
    p: f64,
    l: f64,
}

struct Lingkaran {
    r: f64,
}

impl Bentuk for Persegi {
    fn luas(&self) -> f64 {
        self.sisi * self.sisi
    }

    fn keliling(&self) -> f64 {
        4.0 * self.sisi
    }
}

impl Bentuk for PersegiPanjang {
    fn luas(&self) -> f64 {
        self.p * self.l
    }

    fn keliling(&self) -> f64 {
        2.0 * (self.p + self.l)
    }
}

impl Bentuk for Lingkaran {
    fn luas(&self) -> f64 {
        PI * self.r * self.r
    }

    fn keliling(&self) -> f64 {
        2.0 * PI * self.r
    }

    fn deskripsi(&self) -> String {
        format!("lingkaran r={:.1}", self.r)
    }
}

fn lebih_luas(a: &impl Bentuk, b: &impl Bentuk) -> bool {
    a.luas() > b.luas()
}
`,
    tests: R`tes! {
    "Persegi" => { let s = Persegi { sisi: 3.0 }; assert!(tempa::dekat(s.luas(), 9.0) && tempa::dekat(s.keliling(), 12.0)); }
    "Persegi panjang & deskripsi bawaan" => {
        let s = PersegiPanjang { p: 4.0, l: 3.0 };
        assert!(tempa::dekat(s.luas(), 12.0) && tempa::dekat(s.keliling(), 14.0));
        assert_eq!(s.deskripsi(), "luas 12.00, keliling 14.00");
    }
    "Lingkaran menimpa deskripsi" => {
        let l = Lingkaran { r: 2.0 };
        assert!(tempa::dekat(l.luas(), 4.0 * std::f64::consts::PI));
        assert_eq!(l.deskripsi(), "lingkaran r=2.0");
    }
    "Membandingkan dua bentuk berbeda" => {
        assert!(lebih_luas(&Lingkaran { r: 2.0 }, &Persegi { sisi: 3.0 }));
        assert!(!lebih_luas(&Persegi { sisi: 1.0 }, &PersegiPanjang { p: 2.0, l: 1.0 }));
    }
}`,
  },
  {
    id: 'rs-302-generik', minutes: 30,
    title: 'Generic & trait bound',
    kasus: 'Kamu menulis function utilitas yang dipakai untuk angka bulat, desimal, maupun teks: mencari nilai terbesar, menghitung kemunculan, dan pasangan nilai. Daripada menulis versi terpisah untuk setiap type, tulis sekali dengan generic.',
    brief: ['`terbesar<T: PartialOrd + Copy>(v: &[T]) -> Option<T>`.', '`hitung<T: PartialEq>(v: &[T], x: &T) -> usize`.', 'Struct `Pasangan<T> { a: T, b: T }` dengan `fn baru(a: T, b: T) -> Self` dan `fn tukar(self) -> Self`.', 'Untuk `Pasangan<T>` dengan `T: PartialOrd`, method `fn lebih_besar(&self) -> &T`.', 'Untuk `Pasangan<T>` dengan `T: Display`, method `fn tampil(&self) -> String` → `"(a, b)"`.'],
    hints: ['[[let mut maks = *v.first()?;]]', '[[v.iter().filter(|y| *y == x).count()]]', '[[impl<T: PartialOrd> Pasangan<T> { ... }]]'],
    materi: [
      ...tujuan('Menulis function dan struct generic.', 'Membatasi type generic dengan trait bound dan klausa `where`.', 'Menulis block impl bersyarat.', 'Memahami monomorfisasi: generic Rust tanpa biaya saat runtime.'),
      h('Satu function, banyak type'),
      kode('Tanpa dan dengan generic', R`fn terbesar_i32(v: &[i32]) -> i32 { /* ... */ 0 }
fn terbesar_f64(v: &[f64]) -> f64 { /* ... */ 0.0 }

fn terbesar<T: PartialOrd + Copy>(v: &[T]) -> Option<T> {
    let mut maks = *v.first()?;
    for &x in v {
        if x > maks {
            maks = x;
        }
    }
    Some(maks)
}`, '`T` adalah type parameter. `PartialOrd` diperlukan agar `>` bisa dipakai, `Copy` agar nilai bisa di-copy keluar dari slice. `?` pada Option: bila `first()` None, function langsung mengembalikan None.'),
      h('Monomorfisasi'),
      p('Saat kamu memanggil `terbesar(&[1, 2])` dan `terbesar(&[1.5, 2.5])`, compiler membuat dua copy function khusus i32 dan f64. Hasilnya secepat menulis function terpisah dengan tangan. Konsekuensinya, ukuran program sedikit bertambah.'),
      h('where: trait bound yang panjang'),
      kode('Lebih mudah dibaca', R`fn ringkas<T, U>(a: T, b: U) -> String
where
    T: std::fmt::Display,
    U: std::fmt::Debug,
{
    format!("{a} / {b:?}")
}`),
      h('Struct generic dan impl bersyarat'),
      kode('Method hanya bila syarat terpenuhi', R`struct Kotak<T> {
    isi: T,
}

impl<T> Kotak<T> {
    fn ambil(self) -> T {
        self.isi
    }
}

impl<T: std::fmt::Display> Kotak<T> {
    fn label(&self) -> String {
        format!("[{}]", self.isi)
    }
}`, '`ambil` tersedia untuk semua Kotak. `label` hanya ada bila isinya bisa ditampilkan. `Kotak<Vec<i32>>` tidak punya `label` karena Vec tidak mengimplementasikan Display.'),
      gaya(['rs_nama_tipe'], 'Type parameter generic lazimnya satu huruf kapital (T, U, K, V) atau UpperCamelCase pendek.'),
      ...ringkasan('`fn f<T: Trait>(x: T)` atau `where T: Trait`.', 'Struct generic `struct S<T>` + `impl<T> S<T>`.', 'Block impl bersyarat: `impl<T: Display> S<T>`.', 'Monomorfisasi = tanpa biaya saat runtime.'),
    ],
    panduan: [
      h('Function 1: terbesar'),
      contoh(['`&[3, 9, 2]`', '`Some(9)`'], ['`&[1.5, -2.0]`', '`Some(1.5)`'], ['`&["kopi", "teh"]`', '`Some("teh")`'], ['`&[]`', '`None`']),
      langkah('`let mut maks = *v.first()?;`', 'Telusuri dan perbarui bila lebih besar.', 'Kembalikan `Some(maks)`.'),
      h('Function 2: hitung'),
      contoh(['`(&["a", "b", "a"], &"a")`', '`2`']),
      langkah('`v.iter().filter(|y| *y == x).count()`.'),
      h('Bagian 3: Pasangan<T>'),
      contoh(['`Pasangan::baru(1, 2).tukar()`', 'a = 2, b = 1'], ['`Pasangan::baru(3, 8).lebih_besar()`', '`&8`'], ['`Pasangan::baru("x", "y").tampil()`', '`"(x, y)"`']),
      langkah('`impl<T> Pasangan<T>` untuk `baru` dan `tukar`.', '`impl<T: PartialOrd> Pasangan<T>` untuk `lebih_besar` (kembalikan `&self.a` atau `&self.b`).', '`impl<T: std::fmt::Display> Pasangan<T>` untuk `tampil`.'),
    ],
    starter: R`fn terbesar(v: &[i32]) -> Option<i32> {
    v.iter().max().copied()
}

fn hitung<T: PartialEq>(v: &[T], x: &T) -> usize {
    todo!()
}

struct Pasangan<T> {
    a: T,
    b: T,
}
`,
    ref: R`use std::fmt::Display;

fn terbesar<T: PartialOrd + Copy>(v: &[T]) -> Option<T> {
    let mut maks = *v.first()?;
    for &x in v {
        if x > maks {
            maks = x;
        }
    }
    Some(maks)
}

fn hitung<T: PartialEq>(v: &[T], x: &T) -> usize {
    v.iter().filter(|y| *y == x).count()
}

struct Pasangan<T> {
    a: T,
    b: T,
}

impl<T> Pasangan<T> {
    fn baru(a: T, b: T) -> Self {
        Self { a, b }
    }

    fn tukar(self) -> Self {
        Self {
            a: self.b,
            b: self.a,
        }
    }
}

impl<T: PartialOrd> Pasangan<T> {
    fn lebih_besar(&self) -> &T {
        if self.a >= self.b {
            &self.a
        } else {
            &self.b
        }
    }
}

impl<T: Display> Pasangan<T> {
    fn tampil(&self) -> String {
        format!("({}, {})", self.a, self.b)
    }
}
`,
    tests: R`tes! {
    "Terbesar untuk berbagai tipe" => {
        assert_eq!(terbesar(&[3, 9, 2]), Some(9)); assert_eq!(terbesar(&[1.5, -2.0]), Some(1.5));
        assert_eq!(terbesar(&["kopi", "teh"]), Some("teh")); assert_eq!(terbesar::<u8>(&[]), None);
    }
    "Hitung kemunculan" => { assert_eq!(hitung(&["a", "b", "a"], &"a"), 2); assert_eq!(hitung(&[1, 2], &3), 0); }
    "Pasangan tukar" => { let p = Pasangan::baru(1, 2).tukar(); assert_eq!((p.a, p.b), (2, 1)); }
    "Pasangan lebih besar & tampil" => {
        assert_eq!(*Pasangan::baru(3, 8).lebih_besar(), 8);
        assert_eq!(Pasangan::baru("x", "y").tampil(), "(x, y)");
    }
}`,
  },
  {
    id: 'rs-303-trait-std', minutes: 32,
    title: 'Trait standar: Display, From, Add, Ord',
    kasus: 'Uang rupiah sering salah dijumlahkan dengan angka biasa atau dicetak tanpa format. Buat type `Rupiah` yang bisa dicetak rapi, dibuat dari angka, dijumlahkan dengan +, serta type Peserta yang bisa diurutkan otomatis.',
    brief: ['`#[derive(Debug, Clone, Copy, PartialEq)] struct Rupiah(u64);`', '`impl Display for Rupiah` → `"Rp1.234.567"`.', '`impl From<u64> for Rupiah`.', '`impl Add for Rupiah` (Rupiah + Rupiah = Rupiah).', 'Struct `Peserta { nilai: u32, nama: String }` derive `PartialEq, Eq, PartialOrd, Ord, Debug`.', '`peringkat(v: Vec<Peserta>) -> Vec<String>`: nama urut nilai tertinggi; seri → nama alfabet naik.'],
    hints: ['Display: [[impl fmt::Display for Rupiah { fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result { write!(f, "Rp{}", ...) } }]]', 'Ribuan: susun dari digit terakhir, sisipkan titik setiap 3 digit.', '[[impl Add for Rupiah { type Output = Rupiah; fn add(self, lain: Rupiah) -> Rupiah { Rupiah(self.0 + lain.0) } }]]', '[[v.sort_by(|a, b| b.nilai.cmp(&a.nilai).then(a.nama.cmp(&b.nama)))]]'],
    materi: [
      ...tujuan('Mengimplementasikan `Display` untuk tampilan pengguna.', 'Mengimplementasikan `From` untuk conversion.', 'Memberi operator `+` lewat trait `Add`.', 'Memahami derive `Ord` dan urutan field.'),
      h('Display'),
      kode('Kerangka Display', R`use std::fmt;

struct Suhu(f64);

impl fmt::Display for Suhu {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{:.1} °C", self.0)
    }
}

let t = Suhu(28.46);
println!("{t}");
let teks = t.to_string();`, '`write!` bekerja seperti `format!` tetapi menulis ke Formatter. Begitu Display diimplementasikan, `to_string()` gratis.'),
      h('From dan Into'),
      kode('Konversi', R`#[derive(Debug)]
struct Rupiah(u64);

impl From<u64> for Rupiah {
    fn from(n: u64) -> Self {
        Rupiah(n)
    }
}

fn main() {
    let a = Rupiah::from(5000);
    let b: Rupiah = 7000.into();
    println!("{:?} {:?}", a, b);
    let teks: String = String::from("halo");
    let angka: f64 = f64::from(3u8);
    println!("{teks} {angka}");
}`, 'Mengimplementasikan `From<A> for B` otomatis memberi `Into<B> for A`. `From` juga yang dipakai operator `?` untuk mengonversi error.'),
      h('Operator adalah trait'),
      tabel(['Operator', 'Trait (std::ops)'], ['`a + b`', '`Add`'], ['`a - b`', '`Sub`'], ['`a * b`', '`Mul`'], ['`-a`', '`Neg`'], ['`a += b`', '`AddAssign`'], ['`a[i]`', '`Index`'], ['`a == b`', '`PartialEq` (std::cmp)'], ['`a < b`', '`PartialOrd` (std::cmp)']),
      kode('Add dengan type output', R`use std::ops::Add;

#[derive(Debug, Clone, Copy)]
struct Rupiah(u64);

impl Add for Rupiah {
    type Output = Rupiah;

    fn add(self, lain: Rupiah) -> Rupiah {
        Rupiah(self.0 + lain.0)
    }
}

fn main() {
    let total = Rupiah(1500) + Rupiah(2500);
    println!("{:?}", total);
}`, '`type Output` adalah *associated type*: type hasil operasi ditentukan oleh implementasi.'),
      h('Ord turunan'),
      p('`#[derive(PartialOrd, Ord)]` membandingkan field **sesuai urutan declaration**. Struct `Peserta { nilai, nama }` diurutkan berdasarkan nilai dulu, lalu nama. Untuk urutan lain (nilai turun), pakai `sort_by` dengan comparator sendiri atau `std::cmp::Reverse`.'),
      awas('`Ord` mensyaratkan `Eq` dan `PartialOrd`, dan `Eq` mensyaratkan `PartialEq`. Karena itu keempatnya biasa di-derive bersama. Type berisi f64 tidak bisa `Eq`/`Ord`.'),
      gaya(['rs_konstanta'], 'Bila memakai constant seperti pemisah ribuan, beri nama HURUF_BESAR.'),
      ...ringkasan('Display untuk `{}`; Debug untuk `{:?}`.', 'From/Into untuk conversion; dipakai juga oleh `?`.', 'Operator = trait std::ops.', 'derive Ord = urutan field.'),
    ],
    panduan: [
      h('Bagian 1: Display untuk Rupiah'),
      contoh(['`Rupiah(1234567)`', '`"Rp1.234.567"`'], ['`Rupiah(0)`', '`"Rp0"`'], ['`Rupiah(999)`', '`"Rp999"`']),
      langkah('Ubah angka ke teks: `self.0.to_string()`.', 'Telusuri karakternya; sisipkan titik sebelum karakter ke-i bila `i > 0` dan `(panjang - i)` habis dibagi 3.', 'Tulis dengan `write!(f, "Rp{teks}")`.'),
      h('Bagian 2: From dan Add'),
      contoh(['`Rupiah::from(5000)`', '`Rupiah(5000)`'], ['`Rupiah(1500) + Rupiah(2500)`', '`Rupiah(4000)`']),
      h('Bagian 3: peringkat'),
      contoh(['Ani 80, Budi 95, Cici 80', '`["Budi", "Ani", "Cici"]`']),
      langkah('`let mut v = v;` lalu `sort_by` nilai turun, lalu nama naik.', 'Ambil namanya: `v.into_iter().map(|p| p.nama).collect()`.'),
    ],
    starter: R`use std::fmt;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Rupiah(u64);

impl fmt::Display for Rupiah {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "Rp{}", self.0)
    }
}

struct Peserta {
    nilai: u32,
    nama: String,
}

fn peringkat(v: Vec<Peserta>) -> Vec<String> {
    todo!()
}
`,
    ref: R`use std::fmt;
use std::ops::Add;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Rupiah(u64);

impl fmt::Display for Rupiah {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        let angka = self.0.to_string();
        let n = angka.len();
        let mut teks = String::new();
        for (i, c) in angka.chars().enumerate() {
            if i > 0 && (n - i).is_multiple_of(3) {
                teks.push('.');
            }
            teks.push(c);
        }
        write!(f, "Rp{teks}")
    }
}

impl From<u64> for Rupiah {
    fn from(n: u64) -> Self {
        Rupiah(n)
    }
}

impl Add for Rupiah {
    type Output = Rupiah;

    fn add(self, lain: Rupiah) -> Rupiah {
        Rupiah(self.0 + lain.0)
    }
}

#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]
struct Peserta {
    nilai: u32,
    nama: String,
}

fn peringkat(v: Vec<Peserta>) -> Vec<String> {
    let mut v = v;
    v.sort_by(|a, b| b.nilai.cmp(&a.nilai).then(a.nama.cmp(&b.nama)));
    v.into_iter().map(|p| p.nama).collect()
}
`,
    tests: R`fn p(nama: &str, nilai: u32) -> Peserta {
    Peserta { nilai, nama: nama.to_string() }
}

tes! {
    "Display rupiah" => {
        assert_eq!(Rupiah(1234567).to_string(), "Rp1.234.567"); assert_eq!(format!("{}", Rupiah(0)), "Rp0");
        assert_eq!(Rupiah(999).to_string(), "Rp999"); assert_eq!(Rupiah(1000).to_string(), "Rp1.000");
    }
    "From & Into" => { assert_eq!(Rupiah::from(5000), Rupiah(5000)); let r: Rupiah = 7u64.into(); assert_eq!(r, Rupiah(7)); }
    "Operator +" => { assert_eq!(Rupiah(1500) + Rupiah(2500), Rupiah(4000)); }
    "Ord turunan" => { assert!(p("Zed", 70) < p("Ani", 80)); assert!(p("Ani", 80) < p("Budi", 80)); }
    "Peringkat" => { assert_eq!(peringkat(vec![p("Ani", 80), p("Budi", 95), p("Cici", 80)]), vec!["Budi", "Ani", "Cici"]); }
}`,
  },
  {
    id: 'rs-304-dyn', minutes: 32,
    title: 'Trait object: Box<dyn Trait>',
    kasus: 'Formulir aplikasi pendataan punya aturan validasi yang berbeda per kolom: tidak boleh kosong, panjang maksimum, hanya angka. Daftar aturan disusun saat runtime dan disimpan dalam satu Vec, padahal type-nya berbeda-beda.',
    brief: ["Trait `Aturan { fn nama(&self) -> String; fn cek(&self, nilai: &str) -> Result<(), String>; }`.", 'Struct `TidakKosong` (error `"wajib diisi"`), `PanjangMaks(usize)` (error `"maksimal N karakter"`, hitung karakter), `HanyaAngka` (error `"hanya boleh angka"`; teks kosong lolos).', 'Nama aturan: `"tidak_kosong"`, `"panjang_maks"`, `"hanya_angka"`.', '`validasi(nilai: &str, aturan: &[Box<dyn Aturan>]) -> Vec<String>`: kumpulkan semua error berbentuk `"nama_aturan: pesan"`.'],
    hints: ['[[let aturan: Vec<Box<dyn Aturan>> = vec![Box::new(TidakKosong), Box::new(PanjangMaks(5))];]]', "[[nilai.chars().all(|c| c.is_ascii_digit())]]", '[[aturan.iter().filter_map(|a| a.cek(nilai).err().map(|e| format!("{}: {e}", a.nama()))).collect()]]'],
    materi: [
      ...tujuan('Membedakan dispatch statis (generic) dan dinamis (`dyn`).', 'Menyimpan beberapa type berbeda dalam satu koleksi lewat `Box<dyn Trait>`.', 'Memahami syarat trait yang bisa dijadikan object (*dyn compatible*).'),
      h('Masalah: Vec hanya bisa satu type'),
      p('`Vec<TidakKosong>` hanya berisi TidakKosong. Generic `Vec<T>` juga hanya satu T. Untuk menyimpan campuran type yang sama-sama mengimplementasikan Aturan, kita butuh **trait object**: `Box<dyn Aturan>`. `Box` menaruh nilai di heap (ukurannya bisa berbeda-beda), dan `dyn` berarti "method yang dipanggil ditentukan saat runtime".'),
      kode('Koleksi campuran', R`trait Aturan {
    fn nama(&self) -> String;
    fn cek(&self, nilai: &str) -> Result<(), String>;
}

struct TidakKosong;
struct PanjangMaks(usize);

impl Aturan for TidakKosong {
    fn nama(&self) -> String {
        String::from("tidak_kosong")
    }

    fn cek(&self, nilai: &str) -> Result<(), String> {
        if nilai.trim().is_empty() {
            Err(String::from("tidak boleh kosong"))
        } else {
            Ok(())
        }
    }
}

impl Aturan for PanjangMaks {
    fn nama(&self) -> String {
        format!("panjang_maks_{}", self.0)
    }

    fn cek(&self, nilai: &str) -> Result<(), String> {
        if nilai.chars().count() > self.0 {
            Err(format!("maksimal {} karakter", self.0))
        } else {
            Ok(())
        }
    }
}

fn main() {
    let aturan: Vec<Box<dyn Aturan>> = vec![Box::new(TidakKosong), Box::new(PanjangMaks(5))];
    for a in &aturan {
        println!("{}", a.nama());
    }
    let nilai = "Sibolga";
    let pesan: Vec<String> = aturan.iter().filter_map(|a| a.cek(nilai).err()).collect();
    println!("{:?}", pesan);
}`, 'Satu Vec berisi dua type berbeda. Setiap pemanggilan `a.nama()` menjalankan versi milik type aslinya. Contoh ini juga memakai `filter_map` + `err()` yang dijelaskan di bawah.'),
      tabel(['', 'Generic `T: Trait`', '`dyn Trait`'], ['Kapan type diketahui', 'saat compile time', 'saat runtime'], ['Kecepatan pemanggilan', 'paling cepat (bisa di-inline)', 'sedikit lebih lambat (lewat vtable)'], ['Koleksi campuran', 'tidak bisa', 'bisa'], ['Ukuran program', 'lebih besar (copy per type)', 'lebih kecil']),
      info('Struct tanpa field seperti `struct TidakKosong;` disebut *unit struct*. Ia tidak memakan memori dan berguna sebagai "penanda" yang mengimplementasikan trait.'),
      awas('Tidak semua trait bisa dijadikan `dyn`. Trait yang method-nya generic atau mengembalikan `Self` tidak bisa (*not dyn compatible*), karena ukuran dan type-nya tidak diketahui saat runtime.'),
      kode('filter_map dan err()', R`fn main() {
    let hasil: Vec<Result<u32, String>> = vec![Ok(1), Err(String::from("a salah")), Ok(3), Err(String::from("b salah"))];
    let pesan: Vec<String> = hasil.iter().filter_map(|r| r.clone().err()).collect();
    let nilai: Vec<u32> = hasil.iter().filter_map(|r| r.clone().ok()).collect();
    println!("{:?} {:?}", pesan, nilai);
}`, '`Result::err()` mengubah `Err(e)` menjadi `Some(e)` dan `Ok` menjadi `None`. `filter_map` membuang None.'),
      gaya(['rs_nama_fungsi'], 'Nama method trait snake_case; nama struct penanda UpperCamelCase.'),
      ...ringkasan('`Box<dyn Trait>` untuk koleksi type campuran.', 'Generic = statis & cepat; dyn = fleksibel saat runtime.', '`filter_map` + `err()` untuk mengumpulkan kegagalan.'),
    ],
    panduan: [
      h('Bagian 1: trait dan tiga aturan'),
      contoh(['`TidakKosong.cek("  ")`', '`Err("wajib diisi")` (spasi saja dianggap kosong)'], ['`PanjangMaks(3).cek("Sibolga")`', '`Err("maksimal 3 karakter")`'], ['`HanyaAngka.cek("12a")`', '`Err("hanya boleh angka")`'], ['`HanyaAngka.cek("")`', '`Ok(())`']),
      langkah('`struct TidakKosong;`, `struct PanjangMaks(usize);`, `struct HanyaAngka;`.', 'Implementasikan `nama` dan `cek` untuk masing-masing.', 'TidakKosong memeriksa `nilai.trim().is_empty()`.', 'PanjangMaks memakai `chars().count() > self.0`.'),
      h('Bagian 2: validasi'),
      contoh(['`validasi("12ab56", &[TidakKosong, PanjangMaks(5), HanyaAngka])`', '`["panjang_maks: maksimal 5 karakter", "hanya_angka: hanya boleh angka"]`'], ['`validasi("123", ...)`', '`[]`']),
      langkah('Telusuri aturan, panggil `cek`, kumpulkan yang Err dengan format `"{nama}: {pesan}"`.'),
    ],
    starter: R`trait Aturan {
    fn nama(&self) -> String;
    fn cek(&self, nilai: &str) -> Result<(), String>;
}

struct TidakKosong;

fn validasi(nilai: &str, aturan: &[Box<dyn Aturan>]) -> Vec<String> {
    Vec::new()
}
`,
    ref: R`trait Aturan {
    fn nama(&self) -> String;
    fn cek(&self, nilai: &str) -> Result<(), String>;
}

struct TidakKosong;
struct PanjangMaks(usize);
struct HanyaAngka;

impl Aturan for TidakKosong {
    fn nama(&self) -> String {
        String::from("tidak_kosong")
    }

    fn cek(&self, nilai: &str) -> Result<(), String> {
        if nilai.trim().is_empty() {
            Err(String::from("wajib diisi"))
        } else {
            Ok(())
        }
    }
}

impl Aturan for PanjangMaks {
    fn nama(&self) -> String {
        String::from("panjang_maks")
    }

    fn cek(&self, nilai: &str) -> Result<(), String> {
        if nilai.chars().count() > self.0 {
            Err(format!("maksimal {} karakter", self.0))
        } else {
            Ok(())
        }
    }
}

impl Aturan for HanyaAngka {
    fn nama(&self) -> String {
        String::from("hanya_angka")
    }

    fn cek(&self, nilai: &str) -> Result<(), String> {
        if nilai.chars().all(|c| c.is_ascii_digit()) {
            Ok(())
        } else {
            Err(String::from("hanya boleh angka"))
        }
    }
}

fn validasi(nilai: &str, aturan: &[Box<dyn Aturan>]) -> Vec<String> {
    aturan
        .iter()
        .filter_map(|a| a.cek(nilai).err().map(|e| format!("{}: {e}", a.nama())))
        .collect()
}
`,
    tests: R`fn semua() -> Vec<Box<dyn Aturan>> {
    vec![Box::new(TidakKosong), Box::new(PanjangMaks(5)), Box::new(HanyaAngka)]
}

tes! {
    "Setiap aturan" => {
        assert_eq!(TidakKosong.cek("  "), Err(String::from("wajib diisi")));
        assert_eq!(PanjangMaks(3).cek("Sibolga"), Err(String::from("maksimal 3 karakter")));
        assert_eq!(PanjangMaks(4).cek("José"), Ok(()));
        assert_eq!(HanyaAngka.cek("12a"), Err(String::from("hanya boleh angka")));
        assert_eq!(HanyaAngka.cek(""), Ok(()));
    }
    "Validasi koleksi campuran" => {
        assert_eq!(validasi("12ab56", &semua()), vec!["panjang_maks: maksimal 5 karakter", "hanya_angka: hanya boleh angka"]);
        assert!(validasi("123", &semua()).is_empty());
        assert_eq!(validasi("", &semua()), vec!["tidak_kosong: wajib diisi"]);
    }
}`,
  },
  {
    id: 'rs-305-error', minutes: 35,
    title: 'Custom error type, From, dan Box<dyn Error>',
    kasus: 'Mengembalikan `String` sebagai error memang mudah, tetapi caller tidak bisa membedakan jenis kesalahan secara terprogram. Aplikasi yang serius memakai enum error yang jelas, bisa ditampilkan ke pengguna, dan bekerja mulus dengan `?`.',
    brief: ['Enum `GalatNilai { Kosong, BukanAngka(String), DiLuarRentang { nilai: i64, min: i64, max: i64 } }` derive Debug, PartialEq.', '`impl Display`: `"isian kosong"`, `"bukan angka: <s>"`, `"<nilai> di luar rentang <min>..=<max>"`; juga `impl std::error::Error`.', '`baca_nilai(s: &str, min: i64, max: i64) -> Result<i64, GalatNilai>` (trim; kosong → Kosong).', '`total(isian: &[&str]) -> Result<i64, GalatNilai>`: jumlah, range 0..=100, berhenti di error pertama.', '`total_umum(isian: &[&str]) -> Result<i64, Box<dyn Error>>`: sama, tetapi mengembalikan error umum (cukup `Ok(total(isian)?)`).'],
    hints: ['[[impl fmt::Display for GalatNilai { fn fmt(...) -> fmt::Result { match self { ... } } }]]', '[[impl std::error::Error for GalatNilai {}]]', '[[let n: i64 = s.parse().map_err(|_| GalatNilai::BukanAngka(s.to_string()))?;]]'],
    materi: [
      ...tujuan('Merancang enum error yang bermakna.', 'Mengimplementasikan Display dan trait Error.', 'Mengubah error otomatis dengan `From` sehingga `?` bekerja lintas jenis error.', 'Memakai `Box<dyn Error>` di lapisan aplikasi.'),
      h('Kenapa tidak String saja?'),
      p('Dengan `Result<i64, String>`, caller yang ingin bertindak berbeda untuk "kosong" vs "bukan angka" harus membandingkan teks pesan, rapuh dan mudah rusak bila pesannya diubah. Dengan enum, caller cukup `match` variannya, dan compiler memastikan semua jenis error ditangani.'),
      kode('Enum error + Display + Error', R`use std::fmt;

#[derive(Debug)]
enum GalatBaca {
    Kosong,
    Format(String),
}

impl fmt::Display for GalatBaca {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            GalatBaca::Kosong => write!(f, "isian kosong"),
            GalatBaca::Format(s) => write!(f, "format salah: {s}"),
        }
    }
}

impl std::error::Error for GalatBaca {}

fn main() {
    let a = GalatBaca::Kosong;
    let b = GalatBaca::Format(String::from("12a"));
    println!("{a} | {b} | {:?}", b);
}`, 'Trait `Error` tidak punya method wajib; cukup block impl kosong. Syaratnya type sudah Debug dan Display.'),
      h('From: conversion otomatis untuk ?'),
      kode('ParseIntError menjadi GalatBaca', R`#[derive(Debug)]
enum GalatBaca {
    Kosong,
    Format(String),
}

impl From<std::num::ParseIntError> for GalatBaca {
    fn from(e: std::num::ParseIntError) -> Self {
        GalatBaca::Format(e.to_string())
    }
}

fn baca(s: &str) -> Result<i64, GalatBaca> {
    if s.trim().is_empty() {
        return Err(GalatBaca::Kosong);
    }
    Ok(s.trim().parse::<i64>()?)
}

fn main() {
    println!("{:?}", baca(" 42 "));
    println!("{:?}", baca(""));
    println!("{:?}", baca("4x"));
}`, '`?` memanggil `From::from` pada error. Tanpa impl From, kamu harus menulis `map_err` di setiap tempat.'),
      h('Box<dyn Error> di lapisan atas'),
      p('Function tingkat aplikasi (misalnya `main`) sering memanggil banyak library dengan jenis error berbeda. `Result<T, Box<dyn std::error::Error>>` menampung semuanya, dan `?` otomatis membungkus error apa pun yang mengimplementasikan Error.'),
      tabel(['Lapisan', 'Error type yang disarankan'], ['Library / modul inti', 'enum error sendiri (bisa di-match)'], ['Aplikasi / main / skrip', '`Box<dyn Error>` atau crate `anyhow`'], ['Pembuatan enum error yang ringkas', 'crate `thiserror` (derive Display & From)']),
      info('Di proyek nyata, crate `thiserror` menghapus banyak kode boilerplate: `#[derive(thiserror::Error)]` + `#[error("bukan angka: {0}")]` di setiap varian.'),
      gaya(['rs_unwrap', 'rs_nama_tipe'], 'Error type diberi nama UpperCamelCase dan jangan menelan error dengan `unwrap()` di library.'),
      ...ringkasan('Enum error + Display + `impl Error`.', '`From<ErrorLain>` agar `?` mengonversi otomatis.', '`Box<dyn Error>` untuk lapisan aplikasi.'),
    ],
    panduan: [
      h('Bagian 1: enum dan Display'),
      contoh(['`GalatNilai::Kosong.to_string()`', '`"isian kosong"`'], ['`BukanAngka("x1")`', '`"bukan angka: x1"`'], ['`DiLuarRentang { nilai: 120, min: 0, max: 100 }`', '`"120 di luar rentang 0..=100"`']),
      langkah('Derive Debug, PartialEq; tulis `impl fmt::Display` dengan match tiga varian; tambahkan `impl std::error::Error for GalatNilai {}`.'),
      h('Bagian 2: baca_nilai'),
      contoh(['`(" 75 ", 0, 100)`', '`Ok(75)`'], ['`("", 0, 100)`', '`Err(Kosong)`'], ['`("1e2", 0, 100)`', '`Err(BukanAngka("1e2"))`'], ['`("-3", 0, 100)`', '`Err(DiLuarRentang { nilai: -3, min: 0, max: 100 })`']),
      langkah('Trim, cek kosong, parse dengan `map_err` + `?`, cek range dengan `(min..=max).contains(&n)`.'),
      h('Bagian 3: total dan total_umum'),
      contoh(['`["10", "20"]`', '`Ok(30)`'], ['`["10", "", "x"]`', '`Err(Kosong)`']),
      langkah('`total`: loop, `baca_nilai(s, 0, 100)?`.', '`total_umum`: `Ok(total(isian)?)`. `?` mengubah GalatNilai menjadi `Box<dyn Error>`.'),
    ],
    starter: R`use std::error::Error;

#[derive(Debug, PartialEq)]
enum GalatNilai {
    Kosong,
}

fn baca_nilai(s: &str, min: i64, max: i64) -> Result<i64, GalatNilai> {
    Ok(s.parse().unwrap())
}

fn total(isian: &[&str]) -> Result<i64, GalatNilai> {
    todo!()
}

fn total_umum(isian: &[&str]) -> Result<i64, Box<dyn Error>> {
    todo!()
}
`,
    ref: R`use std::error::Error;
use std::fmt;

#[derive(Debug, PartialEq)]
enum GalatNilai {
    Kosong,
    BukanAngka(String),
    DiLuarRentang { nilai: i64, min: i64, max: i64 },
}

impl fmt::Display for GalatNilai {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            GalatNilai::Kosong => write!(f, "isian kosong"),
            GalatNilai::BukanAngka(s) => write!(f, "bukan angka: {s}"),
            GalatNilai::DiLuarRentang { nilai, min, max } => {
                write!(f, "{nilai} di luar rentang {min}..={max}")
            }
        }
    }
}

impl Error for GalatNilai {}

fn baca_nilai(s: &str, min: i64, max: i64) -> Result<i64, GalatNilai> {
    let s = s.trim();
    if s.is_empty() {
        return Err(GalatNilai::Kosong);
    }
    let n: i64 = s
        .parse()
        .map_err(|_| GalatNilai::BukanAngka(s.to_string()))?;
    if !(min..=max).contains(&n) {
        return Err(GalatNilai::DiLuarRentang { nilai: n, min, max });
    }
    Ok(n)
}

fn total(isian: &[&str]) -> Result<i64, GalatNilai> {
    let mut jumlah = 0;
    for s in isian {
        jumlah += baca_nilai(s, 0, 100)?;
    }
    Ok(jumlah)
}

fn total_umum(isian: &[&str]) -> Result<i64, Box<dyn Error>> {
    Ok(total(isian)?)
}
`,
    tests: R`tes! {
    "Display setiap varian" => {
        assert_eq!(GalatNilai::Kosong.to_string(), "isian kosong");
        assert_eq!(GalatNilai::BukanAngka(String::from("x1")).to_string(), "bukan angka: x1");
        assert_eq!(GalatNilai::DiLuarRentang { nilai: 120, min: 0, max: 100 }.to_string(), "120 di luar rentang 0..=100");
    }
    "Baca nilai" => {
        assert_eq!(baca_nilai(" 75 ", 0, 100), Ok(75)); assert_eq!(baca_nilai("", 0, 100), Err(GalatNilai::Kosong));
        assert_eq!(baca_nilai("1e2", 0, 100), Err(GalatNilai::BukanAngka(String::from("1e2"))));
        assert_eq!(baca_nilai("-3", 0, 100), Err(GalatNilai::DiLuarRentang { nilai: -3, min: 0, max: 100 }));
    }
    "Total dengan ?" => { assert_eq!(total(&["10", "20"]), Ok(30)); assert_eq!(total(&["10", "", "x"]), Err(GalatNilai::Kosong)); }
    "Box dyn Error" => {
        assert_eq!(total_umum(&["40", "2"]).unwrap(), 42);
        let e = total_umum(&["101"]).unwrap_err();
        assert_eq!(e.to_string(), "101 di luar rentang 0..=100");
    }
}`,
  },
  {
    id: 'rs-306-modul', minutes: 25,
    title: 'Modul & visibility: menata kode besar',
    kasus: 'Kode proyek mulai panjang. Kelompokkan function geometri dan conversion satuan ke dalam modul, buka hanya yang perlu dipakai dari luar, dan sembunyikan function bantu internal.',
    brief: ['Modul `satuan` berisi `pub fn cm_ke_m(cm: f64) -> f64` dan `pub fn ha_ke_m2(ha: f64) -> f64` (1 ha = 10.000 m²).', 'Modul `geometri` berisi submodul publik `bidang` dengan `pub fn luas_persegi(sisi_cm: f64) -> f64` (hasil dalam m², memakai `super::super::satuan::cm_ke_m` atau `crate::satuan::cm_ke_m`).', 'Di `geometri`, function privat `kuadrat(x: f64) -> f64` dipakai oleh `bidang` (gunakan `super::kuadrat`).', '`pub use` di level crate: `use geometri::bidang::luas_persegi;` agar test bisa memanggil `luas_persegi` langsung.'],
    hints: ['[[mod satuan { pub fn cm_ke_m(cm: f64) -> f64 { cm / 100.0 } ... }]]', '[[mod geometri { fn kuadrat(x: f64) -> f64 { x * x } pub mod bidang { pub fn luas_persegi(...) { super::kuadrat(crate::satuan::cm_ke_m(sisi_cm)) } } }]]', '[[use geometri::bidang::luas_persegi;]]'],
    materi: [
      ...tujuan('Membuat modul dengan `mod` dan submodul bersarang.', 'Memahami privasi bawaan dan keyword `pub`.', 'Menavigasi path dengan `crate::`, `super::`, `self::`.', 'Mengimpor dan mengekspor ulang dengan `use` dan `pub use`.', 'Mengetahui bagaimana modul dipetakan ke file di proyek Cargo.'),
      h('Modul = folder untuk kode'),
      kode('Struktur modul dalam satu file', R`mod laporan {
    pub mod format {
        pub fn rupiah(n: u64) -> String {
            format!("Rp{}", super::bulatkan(n))
        }
    }

    fn bulatkan(n: u64) -> u64 {
        n / 100 * 100
    }
}

use laporan::format::rupiah;`, '`laporan::bulatkan` privat: hanya bisa dipakai di dalam `laporan` dan submodulnya. `format` dan `rupiah` diberi `pub` agar terlihat dari luar.'),
      tabel(['Jalur', 'Artinya'], ['`crate::a::b`', 'mulai dari akar crate'], ['`super::x`', 'modul induk (naik satu tingkat)'], ['`self::x`', 'modul ini sendiri'], ['`use a::b;`', 'singkatan agar cukup menulis `b`'], ['`pub use a::b;`', 'ekspor ulang: pengguna crate bisa memakai `b` langsung dari sini'], ['`pub(crate)`', 'publik hanya di dalam crate ini']),
      h('Modul di proyek Cargo'),
      teks('Peta file', R`src/
├── main.rs        // mod geometri; mod satuan;
├── satuan.rs      // isi modul satuan
└── geometri/
    ├── mod.rs     // isi modul geometri (atau geometri.rs di src/)
    └── bidang.rs  // pub mod bidang;`, 'Menulis `mod satuan;` (titik koma, tanpa kurung kurawal) menyuruh compiler mencari file `satuan.rs`. Di Tempa kita menulis semua modul dalam satu file dengan kurung kurawal; konsepnya sama persis.'),
      info('Field struct juga privat secara bawaan, bahkan bila struct-nya `pub`. Tulis `pub` pada setiap field yang boleh diakses, atau sediakan method. Ini cara Rust menjaga *invariant* data.'),
      gaya(['rs_nama_fungsi'], 'Nama modul snake_case, satu kata lebih disukai (`satuan`, `geometri`).'),
      ...ringkasan('`mod nama { ... }` atau file `nama.rs`.', 'Semua privat kecuali diberi `pub`.', '`crate::`, `super::`, `self::` untuk path.', '`pub use` untuk membentuk API yang rapi.'),
    ],
    panduan: [
      contoh(['`satuan::cm_ke_m(150.0)`', '`1.5`'], ['`satuan::ha_ke_m2(2.0)`', '`20000.0`'], ['`luas_persegi(200.0)`', '`4.0` (2 m × 2 m)']),
      langkah('Tulis `mod satuan { ... }` dengan dua function `pub`.', 'Tulis `mod geometri { fn kuadrat(...) ... pub mod bidang { pub fn luas_persegi(...) ... } }`.', 'Di dalam `luas_persegi`, panggil `super::kuadrat(crate::satuan::cm_ke_m(sisi_cm))`.', 'Di luar semua modul, tulis `use geometri::bidang::luas_persegi;`.'),
      awas('Kode awal lupa `pub` sehingga compiler menolak dengan error E0603 *function is private*. Baca bagian `note:` untuk melihat item mana yang privat.'),
    ],
    starter: R`mod satuan {
    fn cm_ke_m(cm: f64) -> f64 {
        cm / 100.0
    }
}

mod geometri {
    mod bidang {
        fn luas_persegi(sisi_cm: f64) -> f64 {
            todo!()
        }
    }
}
`,
    ref: R`mod satuan {
    pub fn cm_ke_m(cm: f64) -> f64 {
        cm / 100.0
    }

    pub fn ha_ke_m2(ha: f64) -> f64 {
        ha * 10_000.0
    }
}

mod geometri {
    fn kuadrat(x: f64) -> f64 {
        x * x
    }

    pub mod bidang {
        pub fn luas_persegi(sisi_cm: f64) -> f64 {
            super::kuadrat(crate::satuan::cm_ke_m(sisi_cm))
        }
    }
}

use geometri::bidang::luas_persegi;
`,
    tests: R`tes! {
    "Modul satuan" => { assert!(tempa::dekat(satuan::cm_ke_m(150.0), 1.5)); assert!(tempa::dekat(satuan::ha_ke_m2(2.0), 20_000.0)); }
    "Submodul geometri" => { assert!(tempa::dekat(geometri::bidang::luas_persegi(200.0), 4.0)); }
    "Diimpor ke akar" => { assert!(tempa::dekat(luas_persegi(50.0), 0.25)); }
}`,
  },
  {
    id: 'rs-307-tugas-validator', minutes: 45, tugas: true,
    title: 'Tugas modul: pipeline validasi data survei',
    kasus: 'Bangun komponen yang benar-benar bisa dipakai ulang: pipeline yang menerima daftar aturan (trait object), memeriksa setiap rekaman, dan menghasilkan laporan. Pipeline dibangun dengan pattern *builder*, aturan bisa ditambah pengguna lain tanpa mengubah kode pipeline.',
    brief: ['Struct `Rekaman { id: u32, umur: Option<u32>, pendapatan: Option<f64> }`.', "Trait `Aturan { fn periksa(&self, r: &Rekaman) -> Option<String>; }` (None = lolos, Some(pesan) = gagal).", 'Aturan `UmurWajib` (`"umur kosong"`), `UmurWajar { maks: u32 }` (`"umur 130 melebihi 120"`; umur kosong dilewati), `PendapatanTakNegatif` (`"pendapatan negatif"`).', 'Struct `Pipeline { aturan: Vec<Box<dyn Aturan>> }` dengan `fn baru() -> Self`, `fn dengan(self, a: impl Aturan + \'static) -> Self` (builder), `fn jalankan(&self, data: &[Rekaman]) -> Laporan`.', 'Struct `Laporan { valid: usize, galat: Vec<(u32, String)> }` derive Debug, PartialEq; error berisi (id, pesan) untuk setiap aturan yang gagal, urut sesuai data lalu urutan aturan.'],
    hints: ['[[fn dengan(mut self, a: impl Aturan + \'static) -> Self { self.aturan.push(Box::new(a)); self }]]', 'Rekaman valid bila tidak ada satu pun aturan yang mengembalikan Some.', 'Implementasikan Default untuk Pipeline atau beri `#[derive(Default)]`.'],
    materi: [
      ...tujuan('Menggabungkan trait object, builder pattern, Option, dan struct laporan.', 'Merancang API yang mudah diperluas (aturan baru tanpa mengubah Pipeline).'),
      h('Builder pattern'),
      kode('Merangkai konfigurasi', R`#[derive(Default, Debug)]
struct Pesanan {
    menu: Vec<String>,
    pedas: bool,
}

impl Pesanan {
    fn baru() -> Self {
        Self::default()
    }

    fn tambah(mut self, m: &str) -> Self {
        self.menu.push(m.to_string());
        self
    }

    fn pedas(mut self) -> Self {
        self.pedas = true;
        self
    }
}

fn main() {
    let p = Pesanan::baru().tambah("ikan bakar").tambah("nasi").pedas();
    println!("{:?}", p);
}`, 'Contoh builder di luar tugas. Pipeline di tugas memakai pattern yang sama: setiap `dengan` mengambil `self` (ownership), menambah aturan, lalu mengembalikan `Self`, sehingga pemanggilan bisa dirangkai. Pattern ini dipakai luas di Rust, misalnya `Command::new("ls").arg("-l")` dan client HTTP.'),
      h("Mengapa 'static?"),
      p("`impl Aturan + 'static` artinya type aturan tidak mem-borrow data yang umurnya pendek. Karena aturan disimpan di dalam Box di Pipeline untuk waktu yang tidak ditentukan, Rust perlu jaminan bahwa aturan tidak berisi reference yang bisa basi. Struct biasa tanpa reference otomatis memenuhinya."),
      h('Open/closed principle'),
      p('Pipeline **terbuka** untuk diperluas (siapa pun bisa menulis `impl Aturan for AturanBaru`) tetapi **tertutup** untuk diubah (kode Pipeline tidak perlu disentuh). Trait object adalah cara alami mencapai ini di Rust.'),
      gaya(['rs_new_without_default', 'rs_rustfmt'], 'Clippy menyarankan `Default` bila ada konstruktor tanpa argument. Rapikan dengan rustfmt sebelum mengumpulkan.'),
      ...ringkasan('Builder: `fn dengan(mut self, ...) -> Self`.', "`Box<dyn Trait>` + `'static` untuk menyimpan aturan.", 'Laporan sebagai struct dengan derive PartialEq agar mudah diuji.'),
    ],
    panduan: [
      h('Bagian 1: data dan aturan'),
      contoh(['`UmurWajib` pada umur None', '`Some("umur kosong")`'], ['`UmurWajar { maks: 120 }` pada umur 130', '`Some("umur 130 melebihi 120")`'], ['`UmurWajar` pada umur None', '`None`'], ['`PendapatanTakNegatif` pada -5.0', '`Some("pendapatan negatif")`']),
      langkah('Unit struct untuk UmurWajib dan PendapatanTakNegatif; struct berfield untuk UmurWajar.', 'Gunakan `match r.umur { Some(u) if u > self.maks => ..., _ => None }`.'),
      h('Bagian 2: Pipeline'),
      langkah('`#[derive(Default)] struct Pipeline { aturan: Vec<Box<dyn Aturan>> }` lalu `fn baru() -> Self { Self::default() }`.', '`dengan`: push Box, kembalikan self.', '`jalankan`: untuk setiap rekaman, kumpulkan pesan dari semua aturan; bila kosong tambah `valid`, selain itu tambahkan `(r.id, pesan)` ke error.'),
      contoh(['3 rekaman: valid; umur 130 & pendapatan -1; umur kosong', '`Laporan { valid: 1, galat: [(2, "umur 130 melebihi 120"), (2, "pendapatan negatif"), (3, "umur kosong")] }`']),
    ],
    starter: R`struct Rekaman {
    id: u32,
    umur: Option<u32>,
    pendapatan: Option<f64>,
}

trait Aturan {
    fn periksa(&self, r: &Rekaman) -> Option<String>;
}

struct Pipeline {
    aturan: Vec<Box<dyn Aturan>>,
}
`,
    ref: R`struct Rekaman {
    id: u32,
    umur: Option<u32>,
    pendapatan: Option<f64>,
}

trait Aturan {
    fn periksa(&self, r: &Rekaman) -> Option<String>;
}

struct UmurWajib;

struct UmurWajar {
    maks: u32,
}

struct PendapatanTakNegatif;

impl Aturan for UmurWajib {
    fn periksa(&self, r: &Rekaman) -> Option<String> {
        if r.umur.is_none() {
            Some(String::from("umur kosong"))
        } else {
            None
        }
    }
}

impl Aturan for UmurWajar {
    fn periksa(&self, r: &Rekaman) -> Option<String> {
        match r.umur {
            Some(u) if u > self.maks => Some(format!("umur {u} melebihi {}", self.maks)),
            _ => None,
        }
    }
}

impl Aturan for PendapatanTakNegatif {
    fn periksa(&self, r: &Rekaman) -> Option<String> {
        match r.pendapatan {
            Some(p) if p < 0.0 => Some(String::from("pendapatan negatif")),
            _ => None,
        }
    }
}

#[derive(Debug, PartialEq)]
struct Laporan {
    valid: usize,
    galat: Vec<(u32, String)>,
}

#[derive(Default)]
struct Pipeline {
    aturan: Vec<Box<dyn Aturan>>,
}

impl Pipeline {
    fn baru() -> Self {
        Self::default()
    }

    fn dengan(mut self, a: impl Aturan + 'static) -> Self {
        self.aturan.push(Box::new(a));
        self
    }

    fn jalankan(&self, data: &[Rekaman]) -> Laporan {
        let mut laporan = Laporan {
            valid: 0,
            galat: Vec::new(),
        };
        for r in data {
            let pesan: Vec<String> = self.aturan.iter().filter_map(|a| a.periksa(r)).collect();
            if pesan.is_empty() {
                laporan.valid += 1;
            }
            laporan.galat.extend(pesan.into_iter().map(|m| (r.id, m)));
        }
        laporan
    }
}
`,
    tests: R`fn rek(id: u32, umur: Option<u32>, pendapatan: Option<f64>) -> Rekaman {
    Rekaman { id, umur, pendapatan }
}

tes! {
    "Aturan satu per satu" => {
        assert_eq!(UmurWajib.periksa(&rek(1, None, None)), Some(String::from("umur kosong")));
        assert_eq!(UmurWajar { maks: 120 }.periksa(&rek(1, Some(130), None)), Some(String::from("umur 130 melebihi 120")));
        assert_eq!(UmurWajar { maks: 120 }.periksa(&rek(1, None, None)), None);
        assert_eq!(PendapatanTakNegatif.periksa(&rek(1, Some(3), Some(-5.0))), Some(String::from("pendapatan negatif")));
    }
    "Pipeline lengkap" => {
        let p = Pipeline::baru().dengan(UmurWajib).dengan(UmurWajar { maks: 120 }).dengan(PendapatanTakNegatif);
        let data = [rek(1, Some(30), Some(1.5)), rek(2, Some(130), Some(-1.0)), rek(3, None, None)];
        assert_eq!(p.jalankan(&data), Laporan { valid: 1, galat: vec![
            (2, String::from("umur 130 melebihi 120")), (2, String::from("pendapatan negatif")), (3, String::from("umur kosong")),
        ] });
    }
    "Pipeline tanpa aturan" => { assert_eq!(Pipeline::baru().jalankan(&[rek(9, None, None)]), Laporan { valid: 1, galat: vec![] }); }
}`,
  },
]);

