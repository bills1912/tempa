/** Pendalaman Modul Rust 6 (lifetime, smart pointer, iterator, pengujian): penjelasan panjang dan konseptual. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, h, info, kode, langkah, p, poin, tabel, teks } from './penjelasan/bantu.ts';

export const DALAM_6: Record<string, BlokMateri[]> = {
  'rs-311-lifetime': [
    h("Pendalaman: lifetime sudah ada sejak modul 2"),
    p("Kata \"lifetime\" sering terdengar menakutkan, padahal kamu sudah bekerja dengannya sejak modul ownership. Setiap reference punya **umur**: range kode di mana reference itu sah dipakai. Selama ini compiler menghitung umur itu sendiri, diam-diam, dan hanya menolak kodemu ketika ada reference yang dipakai melewati umur datanya. Yang baru di pelajaran ini hanyalah **menuliskan** hubungan umur secara eksplisit, untuk kasus-kasus di mana compiler tidak bisa menebaknya sendiri."),
    p("Penting dipahami: anotasi lifetime **tidak pernah mengubah** berapa lama data hidup. Data tetap dibuang saat owner-nya keluar scope. Anotasi hanya **mendeskripsikan hubungan** antarreferensi agar compiler bisa memeriksa caller. `fn terpanjang<'a>(x: &'a str, y: &'a str) -> &'a str` dibaca: \"ada suatu range `'a` di mana x dan y sama-sama sah; hasilnya juga sah selama range itu\". Dalam praktik, `'a` menjadi range **terpendek** dari umur x dan y."),
    kode("Ditolak: hasil dipakai melewati umur salah satu input", R`fn terpanjang<'a>(x: &'a str, y: &'a str) -> &'a str {
    if y.len() > x.len() { y } else { x }
}

fn main() {
    let a = String::from("Sibolga");
    let hasil;
    {
        let b = String::from("Tapanuli Tengah");
        hasil = terpanjang(&a, &b);
    }
    println!("{hasil}");
}`, "Error *`b` does not live long enough*. Compiler tidak menjalankan function-nya untuk tahu bahwa hasilnya kebetulan `b`; ia cukup membaca signature: hasil bisa berasal dari b, dan b dibuang sebelum `println!`. Signature adalah kontrak; compiler memeriksa caller hanya berdasarkan kontrak itu."),
    h("Pendalaman: mengapa compiler tidak bisa menebak sendiri"),
    p("Compiler Rust memeriksa setiap function **secara terpisah**, hanya dengan melihat function signature-fungsi lain, tidak isinya. Keputusan desain ini membuat compile bisa dipecah, membuat error message lokal (error di function-mu tidak bergantung pada isi function orang lain), dan membuat perubahan isi function tidak merusak caller-nya selama signature tetap. Konsekuensinya, bila hasil function berupa reference yang bisa berasal dari lebih dari satu input, signature harus menyatakan hubungannya, karena compiler tidak akan mengintip isi function untuk mencari tahu."),
    h("Pendalaman: tiga aturan elision"),
    p("Untuk mengurangi tulisan, Rust punya tiga aturan yang menebak lifetime pada function signature. Bila setelah tiga aturan ini masih ada lifetime output yang belum jelas, barulah kamu wajib menulisnya."),
    langkah("Setiap parameter reference mendapat lifetime sendiri-sendiri.", "Bila hanya ada **satu** lifetime input, lifetime itu dipakai untuk semua reference output.", "Bila salah satu parameter adalah `&self` atau `&mut self`, lifetime self dipakai untuk semua reference output."),
    tabel(["Signature yang kamu tulis", "Yang dipahami compiler"], ["`fn kata(s: &str) -> &str`", "`fn kata<'a>(s: &'a str) -> &'a str`"], ["`fn nama(&self) -> &str`", "hasil mem-borrow dari self"], ["`fn pilih(a: &str, b: &str) -> &str`", "**tidak bisa ditebak** → tulis lifetime sendiri"], ["`fn baru(s: &str) -> String`", "tidak ada reference output, tidak perlu apa-apa"]),
    h("Pendalaman: struct yang mem-borrow"),
    p("Struct yang menyimpan reference (`struct Kutipan<'a> { teks: &'a str }`) adalah janji bahwa struct itu **tidak akan hidup lebih lama** dari data yang di-borrow-nya. Ini berguna untuk performa (memproses dokumen besar tanpa meng-copy bagian-bagiannya), tetapi menambah kerumitan: struct itu terikat pada umur data lain. Aturan praktisnya: **mulailah dengan struct yang memiliki datanya (String, Vec)**, dan beralih ke struct yang mem-borrow hanya bila kamu yakin copying menjadi masalah nyata. Parser dan tokenizer berperforma tinggi adalah contoh tempat struct borrower benar-benar bermanfaat."),
    h("Pendalaman: 'static punya dua arti"),
    p("`&'static str` berarti reference yang sah **sepanjang program berjalan**, misalnya literal teks yang tertanam di file program. Sedangkan bound `T: 'static` (seperti di pipeline modul 5 dan thread di modul 7) berarti \"T tidak berisi borrow berumur pendek\"; T boleh saja nilai milik seperti String yang dibuang kapan pun. Pemula sering mencampuradukkan keduanya dan mengira `T: 'static` berarti \"harus hidup selamanya\"."),
    kode("Kedua arti 'static", R`fn simpan_lama<T: std::fmt::Debug + 'static>(x: T) -> String {
    format!("{:?}", x)
}

fn main() {
    let literal: &'static str = "tertanam di program";
    let milik = String::from("dibuat saat berjalan");
    println!("{literal}");
    println!("{}", simpan_lama(milik));
    println!("{}", simpan_lama(42));
}`, "`String` memenuhi bound `'static` karena tidak mem-borrow apa pun, walaupun String itu sendiri dibuang di akhir function."),
  ],
  'rs-312-box': [
    h("Pendalaman: mengapa ukuran harus diketahui"),
    p("Setiap variable Rust di stack harus punya ukuran yang diketahui saat compile time, karena compiler menghitung letak setiap variable di frame function sebelum program berjalan. Kebanyakan type memenuhinya: i32 selalu 4 byte, String selalu 24 byte (isinya di heap). Masalah muncul pada type recursive: `enum Ekspresi { Angka(f64), Tambah(Ekspresi, Ekspresi) }` berisi dirinya sendiri, sehingga ukurannya tak terhingga. `Box<T>` memecahkan masalah ini dengan meletakkan T di heap dan hanya menyimpan sebuah pointer (8 byte) di tempatnya."),
    kode("Ukuran dengan dan tanpa Box", R`#[allow(dead_code)]
enum Pohon {
    Daun(i64),
    Cabang(Box<Pohon>, Box<Pohon>),
}

fn main() {
    println!("Box<Pohon>: {} byte", size_of::<Box<Pohon>>());
    println!("Pohon: {} byte", size_of::<Pohon>());
    println!("Box<[i64; 1000]>: {} byte di stack", size_of::<Box<[i64; 1000]>>());
}`, "Tidak peduli sebesar apa isinya, Box di stack selalu sebesar satu pointer."),
    h("Pendalaman: Box adalah owner tunggal yang sederhana"),
    p("Box berperilaku persis seperti nilai biasa dalam hal ownership: ada satu owner, bisa di-move, dan saat owner-nya keluar scope, isi di heap ikut dibuang. Bedanya hanya letak penyimpanan. Karena Box mengimplementasikan `Deref`, kamu bisa memakainya hampir seperti nilai di dalamnya: memanggil method langsung, atau mengambil isinya dengan `*`. Tiga kegunaan utama Box:"),
    poin("**Type recursive**: pohon, daftar berantai, expression tree.", "**Trait object**: `Box<dyn Trait>` untuk koleksi campuran type (modul 5).", "**Data besar**: me-move Box hanya meng-copy 8 byte, bukan seluruh data (misalnya array besar)."),
    h("Pendalaman: recursion mengikuti bentuk data"),
    p("Ada prinsip yang sangat berguna saat bekerja dengan recursive data structure: **bentuk function mengikuti bentuk type**. Untuk setiap varian enum, tulis satu branch `match`. Bila varian berisi anak-anak yang ber-type sama, branch-nya memanggil function itu sendiri untuk anak-anaknya, lalu menggabungkan hasilnya. Varian yang tidak berisi anak (daun) adalah *kasus dasar* yang menghentikan recursion. Hampir semua function atas pohon (menghitung, menampilkan, mencari kedalaman, menyederhanakan) mengikuti kerangka yang sama."),
    kode("Satu kerangka, banyak function", R`enum Pohon {
    Daun(i64),
    Cabang(Box<Pohon>, Box<Pohon>),
}

fn jumlah(p: &Pohon) -> i64 {
    match p {
        Pohon::Daun(n) => *n,
        Pohon::Cabang(a, b) => jumlah(a) + jumlah(b),
    }
}

fn banyak_daun(p: &Pohon) -> usize {
    match p {
        Pohon::Daun(_) => 1,
        Pohon::Cabang(a, b) => banyak_daun(a) + banyak_daun(b),
    }
}

fn tampil(p: &Pohon) -> String {
    match p {
        Pohon::Daun(n) => n.to_string(),
        Pohon::Cabang(a, b) => format!("[{} {}]", tampil(a), tampil(b)),
    }
}

fn main() {
    let p = Pohon::Cabang(
        Box::new(Pohon::Daun(3)),
        Box::new(Pohon::Cabang(Box::new(Pohon::Daun(4)), Box::new(Pohon::Daun(5)))),
    );
    println!("{} jumlah {} daun {}", tampil(&p), jumlah(&p), banyak_daun(&p));
}`),
    awas("Recursion yang sangat dalam (puluhan ribu tingkat) bisa menghabiskan stack dan menghentikan program (*stack overflow*). Untuk data yang bisa sangat dalam, misalnya daftar berantai sangat panjang, gunakan loop atau struktur lain."),
  ],
  'rs-313-rc-refcell': [
    h("Pendalaman: ketika satu owner tidak cukup"),
    p("Aturan satu-pemilik sangat cocok untuk data yang mengalir seperti pohon: setiap simpul dimiliki induknya. Tetapi ada data yang secara alami **dimiliki bersama**: graf jaringan jalan di mana satu persimpangan terhubung ke banyak jalan, dokumen yang dibuka di beberapa jendela, kas bersama dalam tugas ini. Tidak ada satu pihak yang jelas \"bertanggung jawab\" membuang data itu. `Rc<T>` (*reference counted*) menyelesaikannya dengan menghitung berapa owner yang masih ada; data dibuang ketika hitungan mencapai nol."),
    kode("Melihat hitungan reference naik dan turun", R`use std::rc::Rc;

fn main() {
    let data = Rc::new(String::from("peta Sibolga"));
    println!("awal: {}", Rc::strong_count(&data));
    let salin_a = Rc::clone(&data);
    {
        let salin_b = Rc::clone(&data);
        println!("di blok: {} ({})", Rc::strong_count(&data), salin_b);
    }
    println!("setelah blok: {}", Rc::strong_count(&data));
    drop(salin_a);
    println!("setelah drop: {}", Rc::strong_count(&data));
}`),
    h("Pendalaman: interior mutability, melonggarkan aturan dengan aman"),
    p("Rc hanya memberi akses **baca**, karena bila beberapa owner bisa mengubah data bersama, aturan \"satu `&mut`\" akan terlanggar. Untuk data bersama yang perlu diubah, Rust menyediakan **interior mutability**: type yang mengizinkan perubahan lewat reference biasa (`&T`), dengan cara me-move pemeriksaan borrowing rules dari compile time ke waktu berjalan. `RefCell<T>` menyimpan hitungan berapa immutable borrower dan apakah ada mutable borrower; bila `borrow_mut()` dipanggil saat masih ada borrow lain, program panic, bukan diam-diam rusak."),
    tabel(["Pemeriksaan borrowing rules", "Kapan", "Bila dilanggar"], ["Reference biasa `&` / `&mut`", "saat compile time", "error compile"], ["`RefCell<T>`", "saat runtime", "panic"], ["`Mutex<T>` / `RwLock<T>`", "saat runtime, antar-thread", "menunggu (atau deadlock bila salah pakai)"]),
    kode("Ditolak saat runtime: dua borrow yang bertabrakan", R`use std::cell::RefCell;

fn main() {
    let catatan = RefCell::new(vec![1, 2, 3]);
    let baca = catatan.borrow();
    catatan.borrow_mut().push(4);
    println!("{:?}", baca);
}`, "Program terkompilasi, tetapi panic dengan *already borrowed: BorrowMutError*. RefCell tetap menegakkan aturan yang sama; hanya waktunya yang berbeda. Biasakan memegang borrow RefCell sesingkat mungkin."),
    h("Pendalaman: kebocoran lewat siklus"),
    p("Rc punya satu kelemahan: bila dua nilai saling memegang Rc satu sama lain (A menunjuk B, B menunjuk A), hitungan keduanya tidak pernah mencapai nol, sehingga memorinya tidak pernah dibebaskan. Ini satu-satunya cara umum membocorkan memori di Rust aman. Solusinya adalah `Weak<T>`: reference yang tidak ikut dihitung sebagai owner. Pattern umumnya: induk memegang anak dengan Rc, anak menunjuk induk dengan Weak."),
    kode("Weak untuk menunjuk induk", R`use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Simpul {
    nama: String,
    induk: RefCell<Weak<Simpul>>,
}

fn main() {
    let provinsi = Rc::new(Simpul { nama: String::from("Sumatera Utara"), induk: RefCell::new(Weak::new()) });
    let kota = Rc::new(Simpul { nama: String::from("Sibolga"), induk: RefCell::new(Weak::new()) });
    *kota.induk.borrow_mut() = Rc::downgrade(&provinsi);
    let induk = kota.induk.borrow().upgrade();
    println!("{} berada di {:?}", kota.nama, induk.map(|p| p.nama.clone()));
    println!("pemilik kuat provinsi: {}, lemah: {}", Rc::strong_count(&provinsi), Rc::weak_count(&provinsi));
}`, "`upgrade()` mengubah Weak menjadi `Option<Rc>`: None bila datanya sudah dibuang."),
    info("`Rc` dan `RefCell` hanya untuk satu thread; compiler menolak mengirimnya ke thread lain. Padanan untuk banyak thread adalah `Arc` dan `Mutex` (modul 7). Gunakan semuanya dengan hemat: desain dengan satu owner yang jelas hampir selalu lebih mudah dipahami."),
  ],
  'rs-314-iterator-sendiri': [
    h("Pendalaman: satu method, puluhan kemampuan"),
    p("Trait `Iterator` adalah contoh terbaik kekuatan method default. Kamu hanya menulis `next`, dan seketika type-mu bisa dipakai di `for`, bisa di-`map`, di-`filter`, di-`zip`, di-`sum`, di-`collect`, dan lebih dari 70 method lain. Semuanya didefinisikan di trait dengan memanggil `next` berulang-ulang. Ini juga menunjukkan mengapa desain trait yang baik meminta sesedikit mungkin dari pengimplementasi dan memberikan sebanyak mungkin kepada pemakai."),
    h("Pendalaman: iterator menyimpan keadaan"),
    p("Iterator adalah object dengan **keadaan** (*state*) yang berubah setiap kali `next` dipanggil, itulah sebabnya `next` menerima `&mut self`. Untuk Fibonacci, keadaannya dua bilangan terakhir; untuk hitung mundur, sisa hitungan; untuk iterator atas Vec, posisi saat ini. Merancang iterator berarti menjawab dua pertanyaan: **keadaan minimal apa yang perlu diingat?** dan **bagaimana keadaan itu berubah setiap langkah?**. Begitu keduanya jelas, `next` biasanya hanya beberapa baris."),
    kode("Iterator range tanggal sederhana", R`struct HariKerja {
    hari: u32,
    sampai: u32,
}

impl Iterator for HariKerja {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        while self.hari <= self.sampai {
            let h = self.hari;
            self.hari += 1;
            let hari_dalam_minggu = h % 7;
            if hari_dalam_minggu != 6 && hari_dalam_minggu != 0 {
                return Some(h);
            }
        }
        None
    }
}

fn main() {
    let jadwal: Vec<u32> = HariKerja { hari: 1, sampai: 14 }.collect();
    println!("hari kerja: {:?}", jadwal);
    let tiga_pertama: Vec<String> = HariKerja { hari: 1, sampai: 31 }
        .take(3)
        .map(|h| format!("tgl {h}"))
        .collect();
    println!("{:?}", tiga_pertama);
}`, "Contoh ini menganggap tanggal 1 jatuh pada Senin. Keadaannya cukup dua angka; aturan melompati Sabtu dan Minggu ditulis sekali di `next`, lalu semua adapter bisa dipakai."),
    h("Pendalaman: associated type, bukan generic"),
    p("Mengapa `Iterator` memakai `type Item` (associated type), bukan `Iterator<T>` (parameter generic)? Karena untuk satu type iterator, jenis element-nya **pasti satu**: iterator Fibonacci selalu menghasilkan u64, tidak mungkin sekaligus menghasilkan String. Associated type menyatakan \"type ini ditentukan oleh implementasinya, satu saja\", sedangkan parameter generic menyatakan \"pemakai boleh memilih, dan satu type bisa punya banyak implementasi\" (seperti `From<u64>` dan `From<u32>` untuk type yang sama). Memilih di antara keduanya adalah keputusan desain trait yang penting."),
    h("Pendalaman: iterator tak terhingga itu aman"),
    p("Karena iterator lazy, iterator yang tidak pernah mengembalikan None tidak berbahaya selama kamu tidak memintanya \"semua\". `collect()` atau `sum()` pada iterator tak terhingga akan berjalan selamanya, tetapi `take(n)`, `take_while`, `find`, dan `nth` berhenti begitu jawabannya diketahui. Banyak masalah lebih mudah dirumuskan sebagai \"deret tak terhingga lalu ambil yang dibutuhkan\" daripada \"hitung sampai batas tertentu\"."),
    awas("Waspadai overflow pada iterator tak terhingga: Fibonacci u64 melewati batas setelah sekitar 93 suku dan akan panic di mode debug. Bila suku besar diperlukan, gunakan `checked_add` dan kembalikan None saat overflow."),
  ],
  'rs-315-pengujian': [
    h("Pendalaman: test adalah spesifikasi yang bisa dijalankan"),
    p("Test bukan sekadar alat menangkap bug; test adalah **dokumentasi perilaku** yang tidak pernah usang, karena bila perilaku berubah, test-nya gagal. Saat membaca kode orang lain, test sering menjadi tempat terbaik untuk memahami apa yang sebenarnya dijanjikan sebuah function: kasus normal, edge case, dan apa yang terjadi pada input salah. Itulah sebabnya Rust membuat testing menjadi bagian bawaan bahasa (`#[test]`, `cargo test`), tanpa perlu library tambahan."),
    h("Pendalaman: tiga jenis test di Rust"),
    tabel(["Jenis", "Letak", "Menguji", "Dijalankan dengan"], ["Unit test", "`#[cfg(test)] mod tests` di file yang sama", "function satu per satu, termasuk function privat", "`cargo test`"], ["Integration test", "folder `tests/` di proyek", "library dari luar, seperti pemakai sungguhan (hanya bagian `pub`)", "`cargo test`"], ["Doc test", "contoh kode di comment `///`", "contoh di dokumentasi benar-benar bisa dijalankan", "`cargo test`"]),
    p("Doc test patut disebut khusus: contoh kode di dokumentasi otomatis dijalankan sebagai test, sehingga dokumentasi Rust hampir tidak pernah berisi contoh yang rusak. Ini salah satu alasan dokumentasi crate Rust terkenal berkualitas."),
    teks("Contoh doc test (di proyek Cargo)", R`/// Menghitung median.
///
/// # Contoh
/// let m = statistik::median(&[3.0, 1.0, 2.0]);
/// assert_eq!(m, Some(2.0));
pub fn median(v: &[f64]) -> Option<f64> { ... }`, "Di proyek sungguhan, baris contoh ditulis di dalam block kode markdown di comment dokumentasi, lalu `cargo test` meng-compile dan menjalankannya."),
    h("Pendalaman: memilih test case"),
    p("Menguji semua kemungkinan input mustahil, jadi pilih kasus yang paling mungkin mengungkap bug. Teknik klasik yang dipakai penguji software:"),
    langkah("**Partisi kelas**: bagi input menjadi kelompok yang diperlakukan sama oleh function (jumlah data ganjil vs genap untuk median), lalu uji satu wakil dari setiap kelompok.", "**Nilai batas**: uji tepat di batas dan di sebelahnya (umur 14, 15, 64, 65; tahun 1900, 2000, 2024). Kesalahan `<` vs `<=` hampir selalu tertangkap di sini.", "**Kasus kosong dan tunggal**: Vec kosong, teks kosong, satu element.", "**Input istimewa**: huruf non-ASCII, angka negatif, nilai maksimum type, NaN untuk f64.", "**Regression**: setiap bug yang pernah ditemukan dijadikan test, agar tidak pernah kembali."),
    kode("Tabel test case (table-driven test)", R`fn kabisat(t: u32) -> bool {
    (t.is_multiple_of(4) && !t.is_multiple_of(100)) || t.is_multiple_of(400)
}

fn main() {
    let kasus = [(2024, true), (2023, false), (1900, false), (2000, true), (2100, false), (2400, true)];
    let mut gagal = 0;
    for (tahun, harapan) in kasus {
        let hasil = kabisat(tahun);
        let tanda = if hasil == harapan { "ok" } else { "GAGAL" };
        if hasil != harapan {
            gagal += 1;
        }
        println!("{tanda:5} kabisat({tahun}) = {hasil}, harapan {harapan}");
    }
    println!("{gagal} kasus gagal");
}`, "Menyusun kasus dalam tabel membuat penambahan kasus baru semudah menambah satu baris. Di proyek Cargo, loop seperti ini biasa ditulis di dalam function `#[test]` dengan `assert_eq!`."),
    h("Pendalaman: debugging yang sistematis"),
    p("Saat test gagal, godaan terbesar adalah langsung mengubah kode secara acak sampai test-nya hijau. Cara yang lebih cepat dalam jangka panjang adalah method ilmiah: **amati** (baca pesan left/right), **susun hipotesis** (\"mungkin bug terjadi saat jumlah data genap\"), **uji hipotesis** dengan input terkecil yang memicu bug, lalu **perbaiki penyebabnya**, bukan gejalanya. Alat seperti `dbg!` dan `println!` membantu langkah \"amati\", tetapi pemikiran yang teratur adalah alat utamanya."),
  ],
  'rs-316-tugas-rpn': [
    h("Pendalaman: dari teks ke struktur ke nilai"),
    p("Tugas kalkulator ini adalah miniatur cara kerja **compiler dan interpreter**, termasuk compiler Rust sendiri. Ada tiga tahap yang selalu muncul: (1) **tokenisasi**, memecah teks menjadi potongan bermakna; (2) **parsing**, menyusun potongan itu menjadi struktur pohon yang mencerminkan makna (*abstract syntax tree*); (3) **evaluasi** atau penerjemahan, menelusuri pohon untuk menghasilkan nilai atau machine code. Memisahkan ketiga tahap membuat setiap tahap sederhana: parser tidak perlu tahu aritmetika, dan evaluator tidak perlu tahu teks."),
    teks("Tiga tahap untuk \"3 4 2 * +\"", R`teks     :  "3 4 2 * +"
token    :  [3] [4] [2] [*] [+]
pohon    :        +
                 / \
                3   *
                   / \
                  4   2
nilai    :  3 + (4 * 2) = 11`),
    h("Pendalaman: stack sebagai data structure"),
    p("Stack (tumpukan) adalah data structure dengan aturan \"masuk terakhir, keluar pertama\" (LIFO). Di Rust, `Vec` dengan `push` dan `pop` sudah merupakan stack yang efisien. Notasi postfix cocok sekali dengan stack karena setiap operator selalu bekerja pada **dua nilai paling baru**, yang memang selalu berada di puncak tumpukan. Stack juga ada di mana-mana dalam komputasi: stack function call (frame yang kamu pelajari di modul 2), tombol *undo* di editor, penelusuran graf secara mendalam, dan mesin virtual seperti JVM dan WebAssembly."),
    h("Pendalaman: validasi di setiap tahap"),
    p("Input dari pengguna selalu bisa rusak, dan tugas ini sengaja meminta error yang berbeda untuk setiap jenis kerusakan. Perhatikan bahwa kerusakan dideteksi **di tahap yang tepat**: token tidak dikenal terdeteksi saat tokenisasi, operand kurang terdeteksi saat menyusun pohon, expression tidak lengkap terdeteksi di akhir parsing, pembagian dengan nol baru bisa terdeteksi saat evaluasi (karena nilai pembagi baru diketahui saat itu). Mendeteksi masalah sedini mungkin dan dengan pesan yang spesifik adalah ciri program yang ramah pemakai."),
    poin("Tokenisasi: \"token tidak dikenal: x\".", "Parsing: \"operand kurang untuk +\", \"expression tidak lengkap\".", "Evaluasi: \"pembagian dengan nol\"."),
    info("Algoritma Shunting-yard karya Edsger Dijkstra mengubah notasi biasa (`3 + 4 * 2`) menjadi postfix dengan bantuan stack. Bila tertarik, ini latihan lanjutan yang bagus setelah tugas ini selesai."),
  ],
};

