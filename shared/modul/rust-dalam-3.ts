/** Pendalaman Modul Rust 3 (struct, enum, Option, Result, pola): penjelasan panjang dan konseptual. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, h, info, kode, langkah, p, poin, tabel } from './penjelasan/bantu.ts';

export const DALAM_3: Record<string, BlokMateri[]> = {
  'rs-201-struct': [
    h("Pendalaman: struct adalah cara memberi makna pada data"),
    p("Komputer hanya mengenal angka dan byte. Programmerlah yang memberi makna: bahwa tiga nilai ini adalah \"seorang responden\", bahwa dua angka ini adalah \"koordinat\". Struct adalah alat untuk menuliskan makna itu ke dalam kode sehingga compiler ikut menjaganya. Begitu kamu mendefinisikan `struct Responden`, function `fn kategori(r: &Responden)` tidak mungkin dipanggil dengan data yang bukan responden, dan field `umur` tidak mungkin tertukar dengan field `kota`. Pemodelan data yang baik adalah setengah dari pekerjaan pemrograman: bila type-mu mencerminkan dunia nyata dengan tepat, banyak bug menjadi mustahil ditulis."),
    h("Pendalaman: Rust tidak punya class, dan itu disengaja"),
    p("Bila kamu mengenal Python atau Java, kamu terbiasa dengan **class** yang menggabungkan tiga hal: data, perilaku (method), dan inheritance (class anak mewarisi class induk). Rust memisahkan ketiganya: **struct** untuk data, **impl** untuk perilaku, dan **trait** (modul 5) untuk perilaku bersama antartipe. Rust sengaja tidak punya inheritance data. Alasannya: hierarki inheritance yang dalam terkenal sulit diubah (mengubah class induk bisa merusak puluhan class anak), dan sering memaksa hubungan \"adalah\" yang tidak alami. Rust mendorong **komposisi**: struct yang berisi struct lain, plus trait untuk kemampuan bersama."),
    kode("Komposisi: struct berisi struct", R`#[derive(Debug)]
struct Alamat {
    kota: String,
    kode_pos: String,
}

#[derive(Debug)]
struct Responden {
    nama: String,
    umur: u32,
    alamat: Alamat,
}

fn main() {
    let r = Responden {
        nama: String::from("Ani"),
        umur: 34,
        alamat: Alamat {
            kota: String::from("Sibolga"),
            kode_pos: String::from("22511"),
        },
    };
    println!("{} tinggal di {} ({})", r.nama, r.alamat.kota, r.alamat.kode_pos);
    println!("{:#?}", r);
}`, "`Responden` **memiliki** sebuah `Alamat`. Field diakses berantai: `r.alamat.kota`."),
    h("Pendalaman: di mana struct disimpan di memori"),
    p("Field struct disimpan berdampingan, seperti tuple. Struct berisi `u32` dan dua `String` berukuran kira-kira 4 + 24 + 24 byte (ditambah padding), dan isi teksnya tetap di heap milik masing-masing String. Saat struct dibuang, Rust membuang setiap field-nya secara otomatis, termasuk membebaskan isi heap String-nya. Kamu tidak perlu menulis destruktor; ownership bekerja secara berlapis: struct memiliki field, field memiliki isi heap."),
    h("Pendalaman: mengapa self ditulis eksplisit"),
    p("Di Java, `this` tersedia diam-diam di setiap method. Rust mewajibkan kamu menulis `self`, `&self`, atau `&mut self` sebagai parameter pertama, karena **cara** method memakai object-nya adalah informasi penting: apakah ia hanya membaca, mengubah, atau menghabiskan object itu. Satu kata di signature memberi tahu caller apa yang akan terjadi pada nilainya, dan compiler memastikan janji itu ditepati: method `&self` tidak bisa mengubah field, dan method `self` membuat nilai caller tidak bisa dipakai lagi."),
    p("Method call `r.sapa()` sebenarnya hanyalah singkatan dari `Responden::sapa(&r)`. Rust otomatis menambahkan `&` atau `&mut` sesuai kebutuhan method. Kamu bisa menulis bentuk panjangnya untuk melihat bahwa method tidak lain adalah function dengan parameter pertama istimewa."),
    kode("Method adalah function biasa", R`struct Kotak {
    sisi: f64,
}

impl Kotak {
    fn luas(&self) -> f64 {
        self.sisi * self.sisi
    }
}

fn main() {
    let k = Kotak { sisi: 3.0 };
    println!("{}", k.luas());
    println!("{}", Kotak::luas(&k));
}`),
    h("Pendalaman: privasi field dan invarian"),
    p("Dalam satu file atau modul, semua field bisa diakses. Tetapi begitu struct dipakai dari modul lain (modul 5), field bersifat **privat** kecuali ditandai `pub`. Ini memungkinkan pattern penting: menjaga **invarian**, yaitu aturan yang harus selalu benar tentang data. Misalnya, umur tidak boleh lebih dari 150. Bila field `umur` privat dan satu-satunya cara membuat `Responden` adalah lewat `Responden::baru` yang memeriksa umur, maka di seluruh program tidak mungkin ada responden berumur 999. Type menjadi jaminan, bukan sekadar wadah."),
    kode("Konstruktor yang menjaga aturan", R`#[derive(Debug)]
struct Umur(u32);

impl Umur {
    fn baru(n: u32) -> Option<Umur> {
        if n <= 150 {
            Some(Umur(n))
        } else {
            None
        }
    }
}

fn main() {
    println!("{:?}", Umur::baru(34));
    println!("{:?}", Umur::baru(999));
}`, "Dengan konstruktor yang memeriksa, setiap nilai `Umur` yang ada di program dijamin wajar. Option dibahas di pelajaran berikutnya."),
  ],
  'rs-202-derive': [
    h("Pendalaman: derive adalah kode yang ditulis compiler untukmu"),
    p("`#[derive(Debug, Clone, PartialEq)]` bukan sihir; ia adalah macro yang menulis block `impl` untukmu berdasarkan field struct. `derive(PartialEq)` menghasilkan kode yang membandingkan setiap field satu per satu. `derive(Clone)` menghasilkan kode yang memanggil `clone()` pada setiap field. Karena itu derive hanya berhasil bila **setiap field** juga mendukung kemampuan itu. Kamu selalu bisa menulis `impl` sendiri bila perilaku bawaan tidak cocok, misalnya bila dua responden dianggap sama cukup berdasarkan NIK, bukan seluruh field."),
    kode("PartialEq buatan sendiri", R`struct Responden {
    nik: String,
    nama: String,
}

impl PartialEq for Responden {
    fn eq(&self, lain: &Self) -> bool {
        self.nik == lain.nik
    }
}

fn main() {
    let a = Responden { nik: String::from("1271"), nama: String::from("Ani") };
    let b = Responden { nik: String::from("1271"), nama: String::from("Ani S.") };
    println!("orang yang sama? {}", a == b);
    println!("{} / {}", a.nama, b.nama);
}`),
    h("Pendalaman: PartialEq vs Eq, PartialOrd vs Ord"),
    p("Kenapa ada \"Partial\"? Karena desimal: `f64::NAN == f64::NAN` bernilai **false**, sehingga kesamaan pada f64 tidak memenuhi aturan matematika \"setiap nilai sama dengan dirinya sendiri\". Type yang memenuhi aturan penuh boleh menandai `Eq`; type berisi f64 hanya boleh `PartialEq`. Hal yang sama berlaku untuk urutan: `Ord` menjamin setiap dua nilai bisa dibandingkan, `PartialOrd` tidak (NaN tidak lebih besar, lebih kecil, atau sama dengan apa pun). Inilah alasan `Vec<f64>` tidak bisa memakai `sort()` dan harus memakai `sort_by` dengan `total_cmp`. Rust jujur tentang sifat matematis type-nya."),
    kode("NaN tidak sama dengan dirinya sendiri", R`fn main() {
    let x = f64::NAN;
    println!("NaN == NaN ? {}", x == x);
    println!("NaN < 1 ? {}  NaN > 1 ? {}", x < 1.0, x > 1.0);
    println!("{:?}", x.partial_cmp(&1.0));
    println!("{:?}", x.total_cmp(&1.0));
}`, "`partial_cmp` mengembalikan `None` untuk NaN. `total_cmp` mendefinisikan urutan menyeluruh (NaN dianggap paling besar)."),
    h("Pendalaman: newtype, type kecil yang mencegah bug besar"),
    p("Pada 1999, wahana Mars Climate Orbiter senilai 125 juta dolar hilang karena satu tim menghitung dalam satuan pound-force dan tim lain dalam newton, dan keduanya hanya berupa \"angka\" di kode. Pattern **newtype** (tuple struct berisi satu field) mencegah kekeliruan semacam ini: `struct Kilogram(f64)` dan `struct Pound(f64)` adalah type berbeda, sehingga menjumlahkan keduanya ditolak compiler, padahal di memori keduanya sama-sama hanya sebuah `f64`. Tidak ada biaya kecepatan atau memori sama sekali."),
    kode("Ditolak: satuan berbeda tidak bisa dicampur", R`struct Meter(f64);
struct Kaki(f64);

fn total(a: Meter, b: Meter) -> f64 {
    a.0 + b.0
}

fn main() {
    let jalan = Meter(100.0);
    let jembatan = Kaki(30.0);
    println!("{}", total(jalan, jembatan));
}`, "Error *expected `Meter`, found `Kaki`*. Untuk mencampurnya, kamu harus menulis conversion secara eksplisit."),
    h("Pendalaman: Default dan kapan memakainya"),
    p("`Default` menjawab pertanyaan \"seperti apa nilai yang wajar bila tidak ada keterangan apa pun?\". Ia sangat berguna untuk struct konfigurasi dengan banyak field: pengguna cukup menyebut field yang berbeda, sisanya diisi bawaan lewat `..Default::default()`. Banyak type standard library mengimplementasikan Default: angka (0), bool (false), String (kosong), Vec (kosong), Option (None). Itulah sebabnya `#[derive(Default)]` sering langsung berhasil."),
  ],
  'rs-203-enum': [
    h("Pendalaman: enum adalah \"atau\", struct adalah \"dan\""),
    p("Dalam teori type, struct disebut *product type* dan enum disebut *sum type*. Struct `Titik { x: i32, y: i32 }` berisi x **dan** y; jumlah kemungkinan nilainya adalah hasil kali kemungkinan setiap field. Enum `Status { Belum, Proses(u8), Selesai }` berupa Belum **atau** Proses **atau** Selesai; jumlah kemungkinannya adalah jumlah kemungkinan setiap varian (1 + 256 + 1). Banyak bahasa populer hanya punya \"dan\" (class dengan field), sehingga programmer terpaksa memodelkan \"atau\" dengan cara yang rapuh: beberapa field opsional yang seharusnya tidak pernah terisi bersamaan, atau kode angka ajaib."),
    kode("Model yang rapuh vs model enum", R`#[derive(Debug)]
struct StatusRapuh {
    kode: u8,
    persen: u8,
    alasan: String,
}

#[derive(Debug)]
enum Status {
    Belum,
    Proses(u8),
    Ditolak(String),
}

fn main() {
    let aneh = StatusRapuh { kode: 0, persen: 70, alasan: String::from("??") };
    println!("{:?}  <- belum dicacah tetapi 70% dan punya alasan ditolak?", aneh);
    let jelas = Status::Proses(70);
    println!("{:?}", jelas);
    let lainnya = [Status::Belum, Status::Ditolak(String::from("pindah"))];
    println!("{:?}", lainnya);
}`, "Pada model rapuh, kombinasi yang mustahil (\"belum dicacah tetapi sudah 70%\") tetap bisa dibuat. Dengan enum, persen hanya ada pada Proses dan alasan hanya ada pada Ditolak. Prinsip ini sering disebut *make illegal states unrepresentable*: buat keadaan yang tidak sah mustahil dituliskan."),
    h("Pendalaman: bagaimana enum disimpan"),
    p("Di memori, enum disimpan sebagai **tag** (angka kecil penanda varian mana yang aktif) ditambah ruang yang cukup untuk varian terbesar. `match` pada dasarnya membaca tag lalu melompat ke branch yang sesuai, sangat cepat. Compiler juga pintar: untuk `Option<&T>` atau `Option<Box<T>>`, ia memakai nilai alamat nol (yang tidak mungkin dimiliki reference sah) sebagai penanda `None`, sehingga `Option<&T>` sama besarnya dengan `&T`. Keamanan Option tidak memakan memori tambahan."),
    kode("Ukuran enum", R`enum Arah {
    Utara,
    Selatan,
}

enum Pesan {
    Kosong,
    Angka(i64),
    Teks(String),
}

fn main() {
    println!("Arah: {} byte", size_of::<Arah>());
    println!("Pesan: {} byte", size_of::<Pesan>());
    println!("&i32: {}, Option<&i32>: {}", size_of::<&i32>(), size_of::<Option<&i32>>());
}`),
    h("Pendalaman: match yang menyeluruh adalah feature pemeliharaan"),
    p("Bayangkan aplikasi sensus dengan 40 tempat yang memeriksa status pencacahan. Suatu hari ditambahkan status baru `Tunda`. Di bahasa tanpa pemeriksaan menyeluruh, kamu harus mencari sendiri ke-40 tempat itu, dan tempat yang terlewat akan menangani `Tunda` dengan cara yang salah tanpa warning. Di Rust, begitu varian ditambahkan, setiap `match` yang belum menanganinya menjadi error compile dengan lokasi yang tepat. Inilah alasan sebaiknya **menghindari `_`** pada match atas enum buatanmu sendiri: `_` menelan varian baru secara diam-diam dan mematikan pemeriksaan ini."),
    awas("Gunakan `_` bila memang semua sisa varian diperlakukan sama dan akan tetap begitu walau varian baru ditambahkan. Bila ragu, sebutkan varian satu per satu."),
    h("Pendalaman: enum juga punya method"),
    p("Seperti struct, enum bisa punya block `impl` berisi method dan associated function. Ini membuat logika yang berkaitan dengan status berkumpul di satu tempat: `status.label()`, `status.bisa_diedit()`, `Status::dari_kode(3)`. Standard library penuh dengan contoh: `Option` dan `Result` adalah enum biasa dengan puluhan method."),
  ],
  'rs-204-option': [
    h("Pendalaman: \"kesalahan satu miliar dolar\""),
    p("Tony Hoare, ilmuwan komputer yang memperkenalkan reference null pada 1965, menyebutnya *\"my billion-dollar mistake\"*: keputusan yang selama puluhan tahun menyebabkan crash, celah keamanan, dan kerugian tak terhitung. Masalahnya bukan konsep \"tidak ada nilai\" itu sendiri; konsep itu sangat berguna. Masalahnya adalah null bisa muncul **di mana saja tanpa terlihat di type**. Di Java, setiap variable ber-type `String` mungkin berisi null, sehingga secara teori setiap pemakaian harus diperiksa, dan dalam praktik banyak yang terlewat."),
    p("Rust memisahkan dua hal itu di tingkat type: `String` **pasti** berisi teks, dan `Option<String>` **mungkin** berisi teks. Karena itu kamu hanya perlu memeriksa di tempat yang memang mungkin kosong, dan compiler memastikan pemeriksaan itu tidak terlupa. Kemungkinan \"tidak ada\" berubah dari jebakan tersembunyi menjadi bagian dokumentasi yang diperiksa mesin."),
    h("Pendalaman: Option memaksa keputusan"),
    p("Saat menerima `Option<T>`, kamu harus memutuskan apa yang terjadi bila nilainya tidak ada. Keputusan itu ada beberapa macam, dan masing-masing punya alat:"),
    tabel(["Keputusan", "Alat", "Contoh"], ["pakai nilai cadangan", "`unwrap_or`, `unwrap_or_default`, `unwrap_or_else`", "umur tidak diketahui dianggap 0"], ["lewati saja bila tidak ada", "`if let Some(x) = ...`", "cetak kota hanya bila ada"], ["teruskan \"tidak ada\" ke caller", "operator `?` di function yang mengembalikan Option", "cari responden lalu ambil umurnya"], ["ubah menjadi error dengan alasan", "`ok_or`, `ok_or_else`", "\"responden tidak ditemukan\""], ["olah isinya bila ada", "`map`, `and_then`, `filter`", "ubah nama menjadi huruf besar"], ["yakin pasti ada (atau program memang harus berhenti)", "`expect(\"alasan\")`", "konfigurasi wajib saat program dimulai"]),
    kode("? juga bekerja pada Option", R`fn inisial_kota(data: &[(&str, &str)], nama: &str) -> Option<char> {
    let (_, kota) = data.iter().find(|(n, _)| *n == nama)?;
    let huruf = kota.chars().next()?;
    Some(huruf.to_ascii_uppercase())
}

fn main() {
    let data = [("Ani", "sibolga"), ("Budi", "")];
    println!("{:?}", inisial_kota(&data, "Ani"));
    println!("{:?}", inisial_kota(&data, "Budi"));
    println!("{:?}", inisial_kota(&data, "Citra"));
}`, "Setiap `?` menghentikan function dengan `None` bila nilainya tidak ada. Tiga kemungkinan kegagalan (nama tidak ada, kota kosong) ditangani tanpa satu pun `if`."),
    h("Pendalaman: berpikir dalam rantai"),
    p("Method seperti `map` dan `and_then` memungkinkan kamu menulis operasi **seolah-olah nilainya pasti ada**, sementara kasus kosong mengalir otomatis sampai akhir rantai. Pattern ini (sering disebut *monadic chaining* di dunia pemrograman fungsional) membuat kode bebas dari `if` bersarang. Bacalah rantai `a.and_then(f).map(g).unwrap_or(d)` sebagai: \"ambil a, lanjutkan dengan f, lalu ubah dengan g; bila di mana pun ada yang kosong, pakai d\"."),
    kode("if bersarang vs rantai", R`fn panjang_nama_bersarang(nama: Option<&str>) -> usize {
    if let Some(n) = nama {
        let t = n.trim();
        if !t.is_empty() {
            return t.chars().count();
        }
    }
    0
}

fn panjang_nama_rantai(nama: Option<&str>) -> usize {
    nama.map(str::trim)
        .filter(|t| !t.is_empty())
        .map(|t| t.chars().count())
        .unwrap_or(0)
}

fn main() {
    for n in [Some(" Ani "), Some("   "), None] {
        println!("{} {}", panjang_nama_bersarang(n), panjang_nama_rantai(n));
    }
}`, "Keduanya benar. Pilih yang paling mudah dibaca untukmu dan timmu; seiring waktu, rantai biasanya terasa lebih alami."),
    h("Pendalaman: Option<&T> vs &Option<T>"),
    p("Dua type ini sering membingungkan. `&Option<T>` adalah borrow ke sebuah Option (misalnya field struct). `Option<&T>` adalah Option yang isinya borrow ke T. Function sebaiknya menerima dan mengembalikan `Option<&T>` karena lebih fleksibel. Method `as_ref()` mengubah `&Option<T>` menjadi `Option<&T>`, dan `as_deref()` mengubah `&Option<String>` langsung menjadi `Option<&str>`."),
    kode("as_ref dan as_deref", R`struct Responden {
    nama: String,
    kota: Option<String>,
}

fn main() {
    let r = Responden { nama: String::from("Ani"), kota: Some(String::from("Sibolga")) };
    let kota: Option<&str> = r.kota.as_deref();
    println!("{} dari {}", r.nama, kota.unwrap_or("(tidak diketahui)"));
    let panjang = r.kota.as_ref().map(|k| k.len());
    println!("{:?}, field masih utuh: {:?}", panjang, r.kota);
}`, "Tanpa `as_ref`/`as_deref`, memanggil `map` langsung pada `r.kota` akan me-move String keluar dari struct."),
  ],
  'rs-205-result': [
    h("Pendalaman: dua jenis kesalahan"),
    p("Rust membedakan dengan tegas dua jenis kesalahan. **Kesalahan yang bisa dipulihkan** (*recoverable*) adalah hal yang wajar terjadi dan program seharusnya menanganinya: file tidak ada, input pengguna bukan angka, server tidak menjawab. Ini diwakili `Result`. **Kesalahan yang tidak bisa dipulihkan** (*unrecoverable*) adalah tanda bug di program itu sendiri: index di luar batas, pembagian dengan nol pada integer, invarian yang dilanggar. Ini diwakili `panic!`, yang menghentikan thread. Prinsipnya: **jangan panic karena input dari luar; panic hanya bila ada yang mustahil terjadi bila kodenya benar**."),
    tabel(["", "Result", "panic!"], ["Untuk", "kegagalan yang diperkirakan", "bug, keadaan mustahil"], ["Contoh", "parse teks, buka file, request jaringan", "index di luar batas, `unwrap()` pada None"], ["Siapa yang memutuskan", "caller (bisa coba lagi, beri pesan, pakai cadangan)", "tidak ada; thread berhenti"], ["Terlihat di type", "ya, `-> Result<T, E>`", "tidak"]),
    h("Pendalaman: mengapa Rust tidak punya exception"),
    p("Bahasa seperti Python dan Java memakai *exception*: function bisa \"melempar\" error yang melompat keluar melewati banyak function sampai ada `try/except` yang menangkapnya. Kelemahannya: dari function signature kamu tidak tahu error apa yang mungkin dilempar, dan error bisa melompati kode pembersih atau membiarkan data setengah diubah. Rust memilih error sebagai **nilai biasa** yang dikembalikan function. Kamu selalu bisa melihat dari return type bahwa function bisa gagal, dan compiler memberi warning bila sebuah Result diabaikan (*unused `Result` that must be used*). Operator `?` membuat gaya ini hampir sepraktis exception, tetapi tetap eksplisit: setiap titik yang bisa menghentikan function ditandai dengan `?`."),
    kode("Warning: Result yang diabaikan", R`fn simpan(teks: &str) -> Result<(), String> {
    if teks.is_empty() {
        return Err(String::from("teks kosong"));
    }
    Ok(())
}

fn main() {
    simpan("");
    let hasil = simpan("");
    if let Err(e) = hasil {
        println!("gagal menyimpan: {e}");
    }
}`, "Baris `simpan(\"\");` yang pertama menghasilkan warning compiler karena kegagalannya diabaikan begitu saja. Baris berikutnya menangani hasilnya dengan benar."),
    h("Pendalaman: cara kerja ? dan From"),
    p("Operator `?` setara dengan `match` berikut: bila `Ok(v)`, hasil expression-nya `v`; bila `Err(e)`, function langsung `return Err(From::from(e))`. Bagian `From::from(e)` penting: `?` otomatis mengubah error type ke error type function, asalkan conversion-nya didefinisikan lewat trait `From`. Inilah yang memungkinkan satu function memakai `?` pada operasi dengan error type berbeda-beda. Di modul 5 kamu akan membuat custom error type yang memanfaatkan ini."),
    kode("? ditulis panjang", R`fn panjang(s: &str) -> Result<u32, String> {
    let n: u32 = match s.trim().parse::<u32>() {
        Ok(v) => v,
        Err(e) => return Err(format!("tidak valid: {e}")),
    };
    Ok(n * 2)
}

fn pendek(s: &str) -> Result<u32, String> {
    let n: u32 = s.trim().parse::<u32>().map_err(|e| format!("tidak valid: {e}"))?;
    Ok(n * 2)
}

fn main() {
    println!("{:?} {:?}", panjang("21"), pendek("21"));
    println!("{:?} {:?}", panjang("x"), pendek("x"));
}`),
    h("Pendalaman: merancang error message"),
    p("Error message yang baik menjawab tiga pertanyaan: **apa** yang gagal, **di mana** (baris, file, field), dan bila mungkin **mengapa**. \"invalid digit\" kurang membantu; \"baris 57, kolom umur: bukan angka: '3O' (huruf O, bukan nol)\" langsung bisa ditindaklanjuti. Pattern menambah konteks dengan `map_err` saat error naik dari function kecil ke function besar adalah kebiasaan yang membedakan program amatir dan program profesional. Di proyek nyata, crate **anyhow** (aplikasi) dan **thiserror** (library) memudahkan hal ini."),
    langkah("Function kecil mengembalikan error yang spesifik (\"bukan angka: 3O\").", "Function yang memanggilnya menambah konteks lokasi (\"kolom umur: ...\").", "Function tingkat atas menambah konteks yang lebih luas (\"baris 57: ...\").", "Program utama memutuskan cara menampilkannya ke pengguna."),
    info("Error ber-type `String` cocok untuk belajar dan program kecil. Untuk library yang dipakai orang lain, error sebaiknya enum agar caller bisa membedakan jenis kegagalan dengan `match`, bukan dengan membaca teks."),
  ],
  'rs-206-pola': [
    h("Pendalaman: pattern adalah kebalikan dari konstruksi"),
    p("Cara termudah memahami pattern: **pattern adalah cetakan yang bentuknya sama dengan cara nilai itu dibuat**. Kamu membuat titik dengan `Titik { x: 1, y: 2 }`, maka kamu membongkarnya dengan pattern `Titik { x, y }`. Kamu membuat nilai dengan `Some(5)`, maka kamu membongkarnya dengan `Some(n)`. Kamu membuat tuple dengan `(a, b)`, maka membongkarnya dengan `(a, b)`. Pattern \"membaca\" data structure sama seperti konstruktor \"menulis\"-nya. Begitu kamu melihatnya dengan cara ini, syntax pattern yang beragam menjadi konsisten."),
    kode("Konstruksi dan pembongkaran berpasangan", R`#[derive(Debug)]
struct Titik {
    x: i32,
    y: i32,
}

fn main() {
    let t = Titik { x: 3, y: 7 };
    let Titik { x, y } = t;
    println!("{x} {y}");

    let pasangan = (String::from("kopi"), 25_000);
    let (nama, harga) = pasangan;
    println!("{nama} {harga}");

    let mungkin = Some([1, 2, 3]);
    if let Some([pertama, .., terakhir]) = mungkin {
        println!("{pertama}..{terakhir}");
    }
}`, "Pattern bisa bersarang sedalam apa pun: Option berisi array, dibongkar sekaligus menjadi element pertama dan terakhir."),
    h("Pendalaman: pattern dan ownership"),
    p("Saat pattern mengikat sebuah variable, nilainya **di-move** ke variable itu (untuk type non-Copy), kecuali yang dicocokkan adalah reference. Inilah sebabnya `match self { Status::Ditolak { alasan } => ... }` di dalam method `&self` menghasilkan `alasan: &String`, bukan String: Rust otomatis \"menembus\" reference dan mengikat setiap bagian sebagai reference juga (*default binding modes*). Bila kamu mencocokkan nilai milik (bukan reference), bagian yang diikat ikut di-move, dan nilai asalnya tidak bisa dipakai lagi."),
    kode("Pattern me-move atau mem-borrow", R`fn main() {
    let data = Some(String::from("Sibolga"));
    if let Some(kota) = &data {
        println!("dipinjam: {kota}");
    }
    println!("masih ada: {:?}", data);
    if let Some(kota) = data {
        println!("dipindahkan: {kota}");
    }
}`, "Setelah `if let` yang kedua, `data` sebagian telah di-move sehingga tidak bisa dipakai lagi. Mencocokkan `&data` hanya mem-borrow."),
    h("Pendalaman: urutan branch dan branch yang tak terjangkau"),
    p("`match` memeriksa branch dari atas ke bawah dan memakai yang **pertama** cocok. Karena itu branch spesifik harus di atas branch umum. Compiler membantu: bila sebuah branch tidak mungkin pernah tercapai karena sudah tertutup branch di atasnya, kamu mendapat warning *unreachable pattern*. Warning ini hampir selalu menandakan kesalahan urutan."),
    kode("Warning: branch tak terjangkau", R`fn main() {
    let nilai = 90;
    let huruf = match nilai {
        0..=100 => "valid",
        85..=100 => "A",
        _ => "tidak valid",
    };
    println!("{huruf}");
}`, "Branch `85..=100` tidak akan pernah dipakai karena semua nilai itu sudah tertangkap branch pertama. Compiler memberi warning."),
    h("Pendalaman: refutable dan irrefutable"),
    p("Pattern **irrefutable** pasti cocok dengan nilai apa pun dari type-nya (misalnya `(a, b)` untuk tuple dua element, atau nama variable). Pattern **refutable** bisa gagal (misalnya `Some(x)`, karena nilainya bisa None). `let` biasa dan parameter function hanya menerima pattern irrefutable, karena tidak ada \"jalan lain\" bila gagal. `if let`, `while let`, `match`, dan `let ... else` menerima pattern refutable karena mereka menyediakan jalan lain."),
    kode("Ditolak: pattern yang bisa gagal di let biasa", R`fn main() {
    let isian: Option<u32> = Some(5);
    let Some(n) = isian;
    println!("{n}");
}`, "Error *refutable pattern in local binding*. Compiler bahkan menyarankan memakai `let ... else` atau `if let`."),
    poin("`let` dan parameter: pattern harus pasti cocok.", "`if let`, `while let`: jalankan block hanya bila cocok.", "`let ... else`: harus cocok, atau keluar dari function lewat block else.", "`match`: pilih satu di antara banyak pattern; harus menyeluruh."),
  ],
  'rs-207-tugas-status': [
    h("Pendalaman: memodelkan aturan bisnis sebagai type"),
    p("Tugas ini adalah contoh kecil dari teknik yang sangat kuat: **menuliskan aturan bisnis ke dalam type dan pattern**, sehingga aturan itu dibaca dan diperiksa di satu tempat. Daripada aturan persetujuan dokumen tersebar di puluhan `if` di seluruh aplikasi (\"bila status 2 dan tombol 3 ditekan dan pengguna bukan admin...\"), semua transisi yang sah tertulis sebagai daftar pattern di function `transisi`. Membacanya terasa seperti membaca diagram alur."),
    p("Di dunia nyata pattern ini dipakai untuk status pesanan e-commerce, alur pengajuan cuti, tahapan pencacahan sensus, protokol jaringan, dan permainan. Setiap kali kamu melihat \"status\" yang berganti-ganti menurut aturan, pertimbangkan enum + match."),
    h("Pendalaman: mengapa transisi mengambil status, bukan mem-borrow-nya"),
    p("Signature `fn transisi(s: Status, a: Aksi) -> Result<Status, String>` **mengambil ownership** status lama dan mengembalikan status baru. Ini mencerminkan makna dunia nyata: setelah dokumen diajukan, status \"Draf\" yang lama tidak berlaku lagi. Caller yang menulis `s = transisi(s, a)?;` tidak mungkin tidak sengaja terus memakai status lama. Ownership di sini bukan sekadar urusan memori, tetapi juga alat untuk menyatakan bahwa sesuatu sudah \"habis dipakai\"."),
    h("Pendalaman: diagram status"),
    kode("Mencetak semua transisi yang sah", R`#[derive(Debug, Clone, Copy, PartialEq)]
enum Status {
    Draf,
    Diajukan,
    Disetujui,
}

#[derive(Debug, Clone, Copy)]
enum Aksi {
    Ajukan,
    Setujui,
    Tarik,
}

fn transisi(s: Status, a: Aksi) -> Option<Status> {
    match (s, a) {
        (Status::Draf, Aksi::Ajukan) => Some(Status::Diajukan),
        (Status::Diajukan, Aksi::Setujui) => Some(Status::Disetujui),
        (Status::Diajukan, Aksi::Tarik) => Some(Status::Draf),
        _ => None,
    }
}

fn main() {
    for s in [Status::Draf, Status::Diajukan, Status::Disetujui] {
        for a in [Aksi::Ajukan, Aksi::Setujui, Aksi::Tarik] {
            if let Some(baru) = transisi(s, a) {
                println!("{:?} --{:?}--> {:?}", s, a, baru);
            }
        }
    }
}`, "Dengan mencoba semua pasangan, kamu mendapat diagram status otomatis dari kodenya sendiri. Versi tugas memakai Result dan data di dalam varian, tetapi strukturnya sama."),
    awas("Pada tugas, `match (&s, &a)` membuat pattern mengikat data varian sebagai reference (`alasan: &String`). Untuk menyimpannya ke status baru, perlu `alasan.clone()`. Ini wajar: status baru harus memiliki teks alasannya sendiri."),
  ],
};

