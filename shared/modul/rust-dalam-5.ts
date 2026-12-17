/** Pendalaman Modul Rust 5 (trait, generik, galat, modul): penjelasan panjang dan konseptual. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, h, info, kode, langkah, p, poin, tabel, teks } from './penjelasan/bantu.ts';

export const DALAM_5: Record<string, BlokMateri[]> = {
  'rs-301-trait': [
    h("Pendalaman: memisahkan \"apa\" dari \"bagaimana\""),
    p("Trait adalah jawaban Rust untuk pertanyaan klasik desain perangkat lunak: **bagaimana menulis kode yang bekerja untuk banyak tipe berbeda tanpa harus tahu tipe-tipe itu satu per satu?** Fungsi `lebih_luas(a, b)` tidak peduli apakah yang dibandingkan persegi, lingkaran, atau poligon yang baru akan dibuat tahun depan. Yang ia butuhkan hanya **kemampuan**: \"bisa menghitung luas\". Trait menuliskan kemampuan itu sebagai kontrak, tipe-tipe menandatanganinya dengan `impl Trait for Tipe`, dan compiler memeriksa bahwa setiap penanda tangan benar-benar memenuhi semua isi kontrak."),
    p("Dengan cara ini, kode terbagi menjadi dua sisi yang tidak saling mengenal secara langsung: sisi yang **menyediakan** kemampuan (struct Persegi, Lingkaran) dan sisi yang **memakai** kemampuan (fungsi lebih_luas, laporan). Menambah bentuk baru tidak mengubah fungsi pemakai sama sekali. Prinsip ini, membuka kode untuk perluasan tanpa mengubah yang sudah ada, adalah salah satu fondasi desain yang baik di bahasa mana pun."),
    h("Pendalaman: trait vs interface vs pewarisan"),
    tabel(["", "Pewarisan class (Java/Python)", "Interface (Java)", "Trait (Rust)"], ["Berbagi data/field", "ya", "tidak", "tidak"], ["Berbagi implementasi metode", "ya (dari induk)", "terbatas (default method)", "ya (metode default)"], ["Satu tipe bisa punya banyak", "biasanya hanya satu induk", "ya", "ya"], ["Bisa ditambahkan ke tipe yang sudah ada", "tidak", "tidak", "**ya** (trait milikmu untuk tipe orang lain)"], ["Dipakai statis (tanpa biaya) atau dinamis", "dinamis", "dinamis", "keduanya (generik atau `dyn`)"]),
    p("Kemampuan unik trait adalah implementasi untuk tipe yang **bukan milikmu**. Kamu bisa menulis `impl Bentuk for f64` atau `impl Ringkas for Vec<i32>`, sehingga tipe bawaan pun mendapat metode baru. Ada satu batasan yang disebut **orphan rule**: kamu hanya boleh menulis `impl Trait for Tipe` bila trait-nya atau tipenya (minimal salah satu) didefinisikan di crate-mu sendiri. Aturan ini mencegah dua pustaka berbeda menulis implementasi yang bertabrakan untuk pasangan yang sama."),
    kode("Menambah kemampuan pada tipe bawaan", R`trait Ringkas {
    fn ringkas(&self) -> String;
}

impl Ringkas for Vec<f64> {
    fn ringkas(&self) -> String {
        let n = self.len();
        let total: f64 = self.iter().sum();
        format!("{n} data, rata-rata {:.2}", total / n as f64)
    }
}

impl Ringkas for str {
    fn ringkas(&self) -> String {
        let kata = self.split_whitespace().count();
        format!("{kata} kata, {} huruf", self.chars().count())
    }
}

fn main() {
    println!("{}", vec![2.0, 4.5, 6.0].ringkas());
    println!("{}", "Pasar ikan Sibolga".ringkas());
}`),
    h("Pendalaman: metode default dan ketergantungannya"),
    p("Metode default boleh memanggil metode wajib. `deskripsi()` dalam tugas ini ditulis sekali di trait dengan memanggil `luas()` dan `keliling()`, sehingga setiap tipe yang mengimplementasikan kedua metode wajib itu otomatis mendapat deskripsi yang benar. Tipe tertentu (seperti Lingkaran) boleh menimpanya dengan versi khusus. Inilah pola *template method*: kerangka ditulis sekali, detail diisi oleh setiap tipe."),
    h("Pendalaman: impl Trait sebagai parameter adalah generik"),
    p("`fn lebih_luas(a: &impl Bentuk, b: &impl Bentuk)` adalah singkatan dari `fn lebih_luas<A: Bentuk, B: Bentuk>(a: &A, b: &B)`. Compiler membuat salinan fungsi khusus untuk setiap kombinasi tipe yang benar-benar dipakai (misalnya `(Persegi, Lingkaran)` dan `(Lingkaran, Lingkaran)`), sehingga pemanggilan `luas()` di dalamnya adalah pemanggilan langsung yang bisa dioptimalkan sepenuhnya. Tidak ada pencarian metode saat program berjalan. Pelajaran berikutnya membahas generik ini secara mendalam, dan pelajaran `dyn` membahas alternatif dinamisnya."),
  ],
  'rs-302-generik': [
    h("Pendalaman: mengapa generik ada"),
    p("Tanpa generik, kamu harus menulis `terbesar_i32`, `terbesar_f64`, `terbesar_char`, dan seterusnya: kode yang identik kecuali tipenya. Generik memungkinkan menulis algoritmanya **sekali** dengan parameter tipe `T`, lalu compiler menghasilkan versi khusus untuk setiap tipe yang dipakai. Kamu sudah memakai generik sejak modul pertama tanpa menyadarinya: `Vec<T>`, `Option<T>`, `Result<T, E>`, `HashMap<K, V>` semuanya generik."),
    h("Pendalaman: trait bound adalah syarat kemampuan"),
    p("Generik tanpa batasan (`fn f<T>(x: T)`) hampir tidak bisa melakukan apa-apa dengan `x`, karena compiler tidak tahu apa pun tentang T: apakah bisa dibandingkan, dicetak, disalin? **Trait bound** menuliskan syarat itu: `T: PartialOrd` artinya \"T apa saja asalkan bisa dibandingkan\". Bound adalah perjanjian dua arah: di dalam fungsi kamu boleh memakai kemampuan yang dijanjikan bound, dan pemanggil hanya boleh memberi tipe yang memenuhi bound. Pesan galat seperti *the trait bound `T: Display` is not satisfied* berarti salah satu pihak melanggar perjanjian ini."),
    kode("Ditolak: memakai kemampuan yang tidak dijanjikan", R`fn cetak_dua_kali<T>(x: T) {
    println!("{} {}", x, x);
}

fn main() {
    cetak_dua_kali(5);
}`, "Error *`T` doesn't implement `std::fmt::Display`*. Di dalam fungsi, T bisa tipe apa saja, termasuk yang tidak bisa dicetak. Perbaikannya: `fn cetak_dua_kali<T: std::fmt::Display>(x: T)`."),
    kode("Bentuk-bentuk penulisan bound", R`use std::fmt::{Debug, Display};

fn a<T: Display + PartialOrd>(x: T, y: T) -> String {
    if x > y { format!("{x}") } else { format!("{y}") }
}

fn b<T>(x: T) -> String
where
    T: Debug + Clone,
{
    format!("{:?} {:?}", x.clone(), x)
}

fn c(x: impl Display) -> String {
    format!("[{x}]")
}

fn main() {
    println!("{} | {} | {}", a(3, 9), b(vec![1, 2]), c("ok"));
}`, "Tiga gaya yang setara: bound di dalam kurung sudut, klausa `where` (lebih rapi untuk bound yang panjang), dan `impl Trait` di posisi parameter (paling ringkas)."),
    h("Pendalaman: monomorphization, generik tanpa biaya"),
    p("Saat kompilasi, setiap pemakaian fungsi generik dengan tipe konkret menghasilkan salinan fungsi khusus. `terbesar::<i32>` dan `terbesar::<f64>` menjadi dua fungsi mesin yang berbeda, masing-masing dioptimalkan untuk tipenya. Proses ini disebut **monomorphization**. Keuntungannya: generik Rust secepat kode yang ditulis khusus. Harganya: program sedikit lebih besar dan kompilasi sedikit lebih lama. Bandingkan dengan Java, di mana generik dihapus saat kompilasi (*type erasure*) dan semua diperlakukan sebagai Object, sehingga butuh pemeriksaan dan konversi saat berjalan."),
    h("Pendalaman: impl bersyarat"),
    p("Rust mengizinkan metode yang **hanya ada** untuk sebagian tipe. Dalam tugas ini, `Pasangan<T>` selalu punya `tukar`, tetapi `lebih_besar` hanya ada bila T bisa dibandingkan, dan `tampil` hanya ada bila T bisa dicetak. Pustaka standar penuh dengan pola ini: `Vec<T>` punya `sort()` hanya bila `T: Ord`, `contains()` hanya bila `T: PartialEq`. Pola ini membuat tipe generik tetap bisa dipakai untuk tipe apa pun, sambil memberi kemampuan tambahan bagi tipe yang memenuhi syarat."),
    kode("Metode yang muncul hanya bila syarat terpenuhi", R`struct Kotak<T> {
    isi: T,
}

impl<T> Kotak<T> {
    fn ambil(self) -> T {
        self.isi
    }
}

impl<T: std::fmt::Display> Kotak<T> {
    fn label(&self) -> String {
        format!("<{}>", self.isi)
    }
}

struct TanpaDisplay;

fn main() {
    let a = Kotak { isi: 42 };
    println!("{}", a.label());
    let b = Kotak { isi: TanpaDisplay };
    let _isi = b.ambil();
    println!("Kotak<TanpaDisplay> tidak punya metode label, tetapi tetap punya ambil");
}`),
  ],
  'rs-303-trait-std': [
    h("Pendalaman: trait standar adalah \"bahasa bersama\" ekosistem"),
    p("Pustaka standar mendefinisikan sekumpulan trait yang dipahami seluruh ekosistem Rust. Begitu tipemu mengimplementasikan `Display`, ia bisa dipakai di `println!`, `format!`, `to_string()`, dan di pustaka log mana pun. Begitu mengimplementasikan `Ord`, ia bisa diurutkan dengan `sort()`, menjadi kunci `BTreeMap`, dicari dengan `binary_search`. Begitu mengimplementasikan `From`, ia bisa dibuat dengan `.into()` dan dipakai oleh operator `?`. Mengimplementasikan trait standar adalah cara membuat tipemu **terasa seperti tipe bawaan**."),
    tabel(["Trait", "Memberi", "Biasanya"], ["`Debug`", "`{:?}`", "derive"], ["`Display`", "`{}`, `to_string()`", "tulis sendiri (untuk pengguna)"], ["`Clone` / `Copy`", "salinan", "derive"], ["`PartialEq` / `Eq`", "`==`", "derive"], ["`PartialOrd` / `Ord`", "`<`, sort, kunci BTreeMap", "derive atau tulis sendiri"], ["`Hash`", "kunci HashMap/HashSet", "derive"], ["`Default`", "nilai bawaan", "derive atau tulis sendiri"], ["`From` / `Into`", "konversi, `?`", "tulis sendiri"], ["`Add`, `Sub`, `Mul`, ...", "operator", "tulis sendiri"], ["`Iterator`", "for, map, filter, ...", "tulis sendiri (modul 6)"]),
    h("Pendalaman: Debug untuk programmer, Display untuk pengguna"),
    p("Dua trait cetak ini punya tujuan berbeda. `Debug` menampilkan **struktur** data apa adanya untuk programmer yang sedang mencari masalah: `Rupiah(1500000)`. `Display` menampilkan **makna** data untuk manusia biasa: `Rp1.500.000`. Karena tampilan untuk pengguna bergantung pada konteks (bahasa, mata uang, format tanggal), Rust tidak mengizinkan derive Display; kamu harus memutuskannya sendiri."),
    h("Pendalaman: From dan Into adalah sepasang"),
    p("Bila kamu menulis `impl From<u64> for Rupiah`, kamu mendapat `Into<Rupiah> for u64` secara otomatis lewat *blanket implementation* di pustaka standar. Karena itu aturan praktisnya: **selalu implementasikan From, jangan Into**. Pakai `Rupiah::from(5000)` bila ingin menegaskan tipe tujuan, dan `.into()` bila tipe tujuan sudah jelas dari konteks (misalnya argumen fungsi yang bertipe Rupiah)."),
    kode("into() dipandu oleh tipe tujuan", R`struct Rupiah(u64);

impl From<u64> for Rupiah {
    fn from(n: u64) -> Self {
        Rupiah(n)
    }
}

fn bayar(jumlah: Rupiah) -> String {
    format!("membayar {}", jumlah.0)
}

fn main() {
    println!("{}", bayar(25_000.into()));
    let teks: String = "Sibolga".into();
    let angka: f64 = 7u32.into();
    println!("{teks} {angka}");
}`),
    h("Pendalaman: urutan derive Ord mengikuti urutan field"),
    p("`#[derive(PartialOrd, Ord)]` membandingkan field satu per satu **sesuai urutan penulisan** di struct, seperti mengurutkan kata di kamus huruf demi huruf. Struct `Peserta { nilai, nama }` diurutkan menurut nilai, lalu nama bila nilai sama. Menukar urutan field mengubah urutan sortir! Ini mudah terlupa. Bila aturan urutan penting dan tidak sesuai urutan field, lebih jelas menulis `sort_by` dengan pembanding eksplisit, atau mengimplementasikan `Ord` sendiri."),
    kode("Urutan field menentukan urutan sortir", R`#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]
struct NilaiDulu {
    nilai: u32,
    nama: &'static str,
}

#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]
struct NamaDulu {
    nama: &'static str,
    nilai: u32,
}

fn main() {
    let mut a = vec![NilaiDulu { nilai: 90, nama: "Budi" }, NilaiDulu { nilai: 75, nama: "Ani" }];
    let mut b = vec![NamaDulu { nama: "Budi", nilai: 90 }, NamaDulu { nama: "Ani", nilai: 75 }];
    a.sort();
    b.sort();
    println!("{:?}", a);
    println!("{:?}", b);
}`),
  ],
  'rs-304-dyn': [
    h("Pendalaman: dispatch statis dan dinamis"),
    p("Ketika program memanggil `bentuk.luas()`, harus ada yang memutuskan **kode luas yang mana** yang dijalankan: milik Persegi atau milik Lingkaran? Keputusan itu disebut *dispatch*. Dengan generik, keputusan diambil **saat kompilasi** (dispatch statis): compiler tahu tipe pastinya dan menulis pemanggilan langsung. Dengan `dyn Trait`, keputusan diambil **saat program berjalan** (dispatch dinamis): nilai membawa penunjuk ke tabel metode tipenya, dan pemanggilan membaca tabel itu dulu."),
    teks("Isi sebuah Box<dyn Aturan>", R`Box<dyn Aturan>  =  [ penunjuk data | penunjuk vtable ]
                           |                 |
                           v                 v
                    data PanjangMaks    vtable PanjangMaks
                    (usize: 10)         - nama()  -> kode milik PanjangMaks
                                        - cek()   -> kode milik PanjangMaks
                                        - drop, ukuran, perataan`, "`dyn Trait` adalah fat pointer: alamat data plus alamat *vtable*, tabel berisi alamat setiap metode untuk tipe aslinya. Setiap tipe yang dipakai sebagai `dyn Aturan` punya satu vtable."),
    p("Kapan memilih yang mana? Pilih **generik** sebagai bawaan: lebih cepat dan compiler bisa mengoptimalkan lebih jauh. Pilih **`dyn`** ketika tipe-tipe yang terlibat baru diketahui saat berjalan atau perlu dicampur dalam satu koleksi: daftar aturan validasi yang dibaca dari konfigurasi, plugin, berbagai jenis handler di server web. Biaya dispatch dinamis sangat kecil (satu lompatan tidak langsung), jadi jangan takut memakainya bila memang dibutuhkan."),
    h("Pendalaman: mengapa dyn harus di balik penunjuk"),
    p("`Vec<dyn Aturan>` ditolak, sedangkan `Vec<Box<dyn Aturan>>` diterima. Alasannya ukuran: setiap elemen Vec harus berukuran sama agar bisa disusun berderet, tetapi `TidakKosong` berukuran 0 byte dan `PanjangMaks` 8 byte. Tipe `dyn Aturan` tidak punya ukuran tetap (disebut *unsized*). Solusinya meletakkan nilai di heap dengan `Box` dan menyimpan penunjuknya, yang selalu berukuran tetap (16 byte). Penunjuk lain juga bisa: `&dyn Aturan` (pinjaman) atau `Rc<dyn Aturan>` (milik bersama, modul 6)."),
    kode("&dyn tanpa Box", R`trait Sapa {
    fn sapa(&self) -> String;
}

struct Pagi;
struct Malam;

impl Sapa for Pagi {
    fn sapa(&self) -> String {
        String::from("Selamat pagi")
    }
}

impl Sapa for Malam {
    fn sapa(&self) -> String {
        String::from("Selamat malam")
    }
}

fn umumkan(daftar: &[&dyn Sapa]) {
    for s in daftar {
        println!("{}", s.sapa());
    }
}

fn main() {
    umumkan(&[&Pagi, &Malam, &Pagi]);
}`, "Bila objek-objeknya sudah dimiliki pihak lain, cukup pinjam dengan `&dyn Trait`."),
    h("Pendalaman: syarat trait yang bisa dijadikan dyn"),
    p("Tidak semua trait bisa dipakai sebagai `dyn` (istilah resminya *dyn compatible*, dulu *object safe*). Syarat utamanya: metode-metodenya bisa dipanggil hanya dengan mengetahui vtable, tanpa mengetahui tipe asli. Metode yang mengembalikan `Self` (seperti `clone`) melanggar syarat itu, karena pemanggil tidak tahu ukuran `Self`. Metode generik juga melanggar, karena vtable tidak bisa memuat salinan tak terhingga untuk setiap kemungkinan tipe. Bila trait-mu perlu dipakai sebagai `dyn`, rancang metodenya dengan `&self` dan tipe konkret."),
  ],
  'rs-305-error': [
    h("Pendalaman: galat sebagai bagian dari desain API"),
    p("Tipe galat adalah bagian dari \"wajah\" fungsimu, sama pentingnya dengan tipe hasil. Ketika pemanggil melihat `fn baca_nilai(...) -> Result<i64, GalatNilai>` dan membuka definisi `GalatNilai`, ia langsung tahu **semua** cara fungsi itu bisa gagal: kosong, bukan angka, atau di luar rentang. Ia bisa memutuskan penanganan berbeda untuk setiap kasus dengan `match`, dan compiler memastikan tidak ada kasus yang terlewat. Galat bertipe `String` tidak memberi jaminan apa pun: pemanggil hanya bisa menampilkan teksnya atau mencocokkan teks, yang rapuh."),
    h("Pendalaman: tiga tingkat penanganan galat"),
    tabel(["Pendekatan", "Kapan cocok", "Kelebihan", "Kekurangan"], ["`Result<T, String>`", "latihan, skrip kecil", "paling mudah", "pemanggil tidak bisa membedakan jenis galat"], ["Enum galat sendiri", "pustaka, kode yang dipakai pihak lain", "pemanggil bisa `match`, semua kasus terdokumentasi", "lebih banyak kode (Display, From)"], ["`Box<dyn Error>`", "fungsi `main`, aplikasi, prototipe", "`?` menerima galat jenis apa pun", "jenis galat asli tersembunyi"]),
    p("Pola yang umum dipakai di proyek nyata: **pustaka** mendefinisikan enum galat yang tepat (sering dibantu crate *thiserror*), sedangkan **aplikasi** di lapisan paling atas mengumpulkan semuanya sebagai galat umum (sering dengan crate *anyhow*) karena yang penting hanyalah menampilkan pesannya dengan konteks."),
    h("Pendalaman: Box<dyn Error> dan ?"),
    p("`Box<dyn Error>` adalah trait object untuk \"galat jenis apa pun\". Pustaka standar menyediakan `impl<E: Error> From<E> for Box<dyn Error>`, artinya setiap tipe yang mengimplementasikan `Error` bisa otomatis diubah menjadi `Box<dyn Error>`. Ditambah kemampuan `?` memanggil `From::from`, hasilnya: di fungsi yang mengembalikan `Result<T, Box<dyn Error>>`, kamu bisa memakai `?` pada operasi dengan tipe galat apa pun (parse angka, baca berkas, galat buatanmu) tanpa konversi manual."),
    kode("Satu fungsi, banyak jenis galat", R`use std::error::Error;

fn hitung(teks: &str) -> Result<f64, Box<dyn Error>> {
    let mut bagian = teks.split('/');
    let a: i64 = bagian.next().ok_or("bagian pertama kosong")?.trim().parse()?;
    let b: f64 = bagian.next().ok_or("tidak ada pembagi")?.trim().parse()?;
    if b == 0.0 {
        return Err("pembagian dengan nol".into());
    }
    Ok(a as f64 / b)
}

fn main() {
    for t in ["10 / 4", "x / 4", "10 / y", "10", "1 / 0"] {
        match hitung(t) {
            Ok(v) => println!("{t:>8} = {v}"),
            Err(e) => println!("{t:>8} -> galat: {e}"),
        }
    }
}`, "`?` di sini menerima `ParseIntError`, `ParseFloatError`, dan teks biasa (`&str` juga bisa diubah menjadi `Box<dyn Error>`). Semuanya mengalir ke satu tipe galat."),
    h("Pendalaman: main boleh mengembalikan Result"),
    p("`fn main() -> Result<(), Box<dyn Error>>` adalah pola umum program Rust. Bila main mengembalikan `Err`, program mencetak galatnya (dengan format Debug) dan keluar dengan kode status gagal, yang penting saat program dipakai dalam skrip otomatis atau CI. Dengan begitu, `main` sendiri bisa memakai `?` dan tetap ringkas."),
    kode("main yang bisa gagal", R`use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    let umur: u32 = " 34 ".trim().parse()?;
    println!("umur {umur}");
    let gagal: Result<u32, _> = "tiga puluh".parse::<u32>();
    if let Err(e) = &gagal {
        println!("ditangani di sini: {e}");
    }
    Ok(())
}`),
    awas("Hindari memakai `Box<dyn Error>` di dalam pustaka yang dipakai orang lain bila pemanggil mungkin perlu membedakan jenis galat. Untuk mereka, enum galat yang jelas jauh lebih berguna."),
  ],
  'rs-306-modul': [
    h("Pendalaman: modul adalah alat berpikir, bukan sekadar folder"),
    p("Seiring program membesar, masalah terbesar bukan lagi menulis kode, tetapi **memahami** kode: di mana sesuatu berada, apa yang boleh dipakai dari luar, apa yang aman diubah. Sistem modul Rust menjawab ketiganya. Modul mengelompokkan item yang berkaitan, dan **visibilitas** (`pub` atau tidak) memisahkan **antarmuka** (yang dijanjikan kepada pemakai) dari **implementasi** (yang bebas kamu ubah kapan saja). Semakin sedikit yang `pub`, semakin bebas kamu memperbaiki dan mengubah bagian dalam tanpa merusak kode lain."),
    p("Rust memilih **privat sebagai bawaan**, berlawanan dengan Python yang semuanya publik (dengan konvensi garis bawah) atau Java yang memerlukan kata kunci di setiap tempat. Alasannya sama dengan immutable bawaan: membuka sesuatu harus menjadi keputusan sadar, bukan kebetulan."),
    h("Pendalaman: crate, modul, dan jalur"),
    langkah("**Crate** adalah satu unit kompilasi: satu program biner atau satu pustaka. Proyek Cargo biasanya satu crate. Pustaka dari crates.io (seperti serde) adalah crate lain.", "**Modul** adalah ruang nama di dalam crate, tersusun sebagai pohon. Akar pohon adalah `crate` (berkas `main.rs` atau `lib.rs`).", "**Jalur** menunjuk item di pohon: absolut (`crate::satuan::cm_ke_m`), relatif ke modul induk (`super::kuadrat`), atau relatif ke modul ini (`self::bidang`).", "**`use`** membuat nama pendek untuk jalur panjang di cakupan tertentu; **`pub use`** sekaligus mengekspornya kembali agar pemakai tidak perlu tahu struktur dalam."),
    kode("Pohon modul dalam satu berkas", R`mod kantor {
    pub mod statistik {
        pub fn rata(v: &[f64]) -> f64 {
            super::bantu::jumlah(v) / v.len() as f64
        }
    }

    mod bantu {
        pub fn jumlah(v: &[f64]) -> f64 {
            v.iter().sum()
        }
    }

    pub fn laporan(v: &[f64]) -> String {
        format!("rata-rata {:.2}", statistik::rata(v))
    }
}

use kantor::statistik::rata;

fn main() {
    let data = [3.0, 4.0, 8.0];
    println!("{}", rata(&data));
    println!("{}", kantor::laporan(&data));
}`, "`bantu` privat: bisa dipakai oleh `statistik` (saudaranya di dalam `kantor`), tetapi tidak dari `main`. Coba tambahkan `kantor::bantu::jumlah(&data)` di main: compiler menolak dengan *module `bantu` is private*."),
    h("Pendalaman: aturan visibilitas yang tepat"),
    p("Aturannya ringkas tetapi sering disalahpahami: sebuah item privat bisa dilihat oleh **modul tempat ia berada dan semua keturunannya**. Item di modul anak bisa melihat item privat di modul induk (karena itu `super::kuadrat` boleh walaupun `kuadrat` privat), tetapi induk tidak bisa melihat isi privat anaknya. Analogi rumah: anak-anak boleh masuk ke semua ruangan orang tua di rumah yang sama, tetapi tamu dari luar hanya boleh masuk ke ruangan yang dibuka (`pub`)."),
    tabel(["Penanda", "Terlihat oleh"], ["(tanpa penanda)", "modul ini dan keturunannya"], ["`pub(super)`", "modul induk (dan keturunannya)"], ["`pub(crate)`", "seluruh crate ini, tidak oleh crate lain"], ["`pub`", "siapa pun yang bisa mencapai modulnya"]),
    h("Pendalaman: field struct dan modul"),
    p("Visibilitas berlaku per field. Struct `pub` dengan field privat adalah teknik penting: pemakai bisa memegang dan mengoper nilai struct itu, tetapi tidak bisa membuat atau mengubahnya secara langsung, sehingga harus lewat fungsi yang kamu sediakan (yang bisa memeriksa aturan). Inilah cara Rust menegakkan invarian tanpa kata kunci `private`/`protected` yang rumit."),
    kode("Field privat menjaga aturan", R`mod nilai {
    #[derive(Debug)]
    pub struct Persen {
        angka: f64,
    }

    impl Persen {
        pub fn baru(angka: f64) -> Option<Persen> {
            if (0.0..=100.0).contains(&angka) {
                Some(Persen { angka })
            } else {
                None
            }
        }

        pub fn nilai(&self) -> f64 {
            self.angka
        }
    }
}

fn main() {
    let p = nilai::Persen::baru(87.5).unwrap();
    println!("{} {:?}", p.nilai(), nilai::Persen::baru(140.0));
}`, "Dari `main`, menulis `nilai::Persen { angka: 140.0 }` ditolak karena field `angka` privat. Satu-satunya jalan adalah `baru`, yang memeriksa rentang."),
    info("Di proyek Cargo, `mod satuan;` (dengan titik koma) memberi tahu compiler untuk membaca isi modul dari berkas `satuan.rs` atau `satuan/mod.rs`. Strukturnya persis sama dengan modul berkurung kurawal yang kamu tulis di Tempa."),
  ],
  'rs-307-tugas-validator': [
    h("Pendalaman: arsitektur yang terbuka untuk perluasan"),
    p("Pipeline validasi di tugas ini adalah contoh kecil arsitektur **plugin**. Pipeline tidak tahu aturan apa saja yang ada; ia hanya tahu bahwa setiap aturan bisa diminta \"periksa rekaman ini\". Menambah aturan baru (misalnya \"pendapatan tidak boleh lebih dari 1 miliar\") berarti menulis satu struct baru dan satu `impl Aturan`, tanpa menyentuh Pipeline, tanpa menyentuh aturan lain, dan tanpa menyentuh tes yang sudah ada. Inilah *open/closed principle* yang diwujudkan dengan trait object."),
    h("Pendalaman: memilih Option, Result, atau Vec untuk hasil pemeriksaan"),
    p("Perhatikan keputusan desain kecil di tugas ini: `periksa` mengembalikan `Option<String>` (None berarti lolos), bukan `Result<(), String>`. Keduanya sah. `Result` menekankan \"operasi bisa gagal\", cocok bila kegagalan harus menghentikan proses dengan `?`. `Option<String>` menekankan \"mungkin ada temuan\", cocok bila semua temuan dikumpulkan dan proses berlanjut. Karena validasi data survei seharusnya **mengumpulkan semua masalah** (bukan berhenti di masalah pertama), bentuk temuan lebih cocok. Memilih tipe yang mencerminkan maksud adalah keterampilan desain yang akan terus kamu asah."),
    h("Pendalaman: 'static pada trait object"),
    p("`fn dengan(self, a: impl Aturan + 'static)` berarti tipe aturan tidak boleh berisi referensi yang umurnya terbatas. Pipeline menyimpan aturan di dalam `Box` untuk waktu yang tidak ditentukan, jadi ia butuh jaminan bahwa aturan tidak memegang pinjaman ke data yang mungkin sudah dibuang. Struct yang hanya berisi data milik (angka, String) otomatis memenuhi `'static`. Ini berbeda dari arti `'static` pada `&'static str` (referensi yang hidup selama program): bound `T: 'static` berarti \"T tidak meminjam apa pun yang berumur pendek\". Lifetime dibahas tuntas di modul 6."),
    poin("Struct berisi angka dan String → memenuhi `'static`.", "Struct berisi `&'static str` → memenuhi `'static`.", "Struct berisi `&'a str` dengan `'a` pendek → tidak memenuhi; harus diubah menjadi String."),
  ],
};
