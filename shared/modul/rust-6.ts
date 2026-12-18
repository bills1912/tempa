/** Modul Belajar Rust — Level 3 (Menengah), modul 6: lifetime, smart pointer, iterator sendiri, pengujian. */
import { R, awas, contoh, gaya, h, info, kode, langkah, p, ringkasan, tabel, tujuan } from './penjelasan/bantu.ts';
import { modul } from './tipe.ts';

export const RS_LANJUT = modul({
  id: 'rs-lanjut', bahasa: 'rust', level: 3, track: 'fondasi',
  judul: 'Lifetime, smart pointer & testing',
  ringkas: 'Konsep yang membuat Rust aman tanpa garbage collector: anotasi lifetime, Box untuk recursive data structure, Rc dan RefCell untuk ownership bersama, iterator buatan sendiri, serta menulis dan memakai test untuk memburu bug.',
  ujian: [
    { tanya: "Apa arti `fn terpanjang<'a>(x: &'a str, y: &'a str) -> &'a str`?", opsi: ['Hasil sah selama x dan y sah', 'Hasil hidup selamanya karena dianotasi dengan lifetime', 'x dan y di-copy ke heap agar hasilnya tidak menggantung', "'a adalah nama variable ber-type usize yang menyimpan umur"], jawab: 0, alasan: "Anotasi lifetime menghubungkan umur reference: hasil dijamin sah selama kedua input masih hidup." },
    { tanya: 'Mengapa sebagian besar function tidak perlu menulis lifetime?', opsi: ['Lifetime elision menebak pattern umum', 'Karena lifetime hanya diperlukan di dalam block unsafe', 'Karena Rust diam-diam memakai garbage collector untuk reference', "Karena semua reference di Rust otomatis ber-type 'static"], jawab: 0, alasan: 'Misalnya satu parameter reference: hasil diasumsikan mem-borrow dari parameter itu. Lifetime hanya ditulis bila compiler tidak bisa menebak.' },
    { tanya: 'Mengapa enum recursive `enum Daftar { Isi(i32, Daftar), Kosong }` ditolak?', opsi: ['Ukurannya tak hingga; pakai Box', 'Enum tidak boleh berisi field ber-type i32 bersama type lain', 'Nama Daftar adalah keyword yang dicadangkan oleh Rust', 'Enum recursive hanya boleh dibuat dengan Vec di semua varian'], jawab: 0, alasan: 'Box menyimpan data di heap dan ukurannya tetap (sebuah pointer), sehingga ukuran enum menjadi terbatas.' },
    { tanya: '`Rc<T>` dipakai untuk…', opsi: ['Banyak owner, satu thread', 'Mengubah data lewat reference immutable tanpa pemeriksaan', 'Berbagi data dengan aman antar-thread yang berjalan paralel', 'Membuat data di stack agar lebih cepat daripada Box'], jawab: 0, alasan: 'Rc = Reference counted. Data dibuang saat owner terakhir hilang. Untuk lintas thread gunakan Arc.' },
    { tanya: '`RefCell<T>` me-move pemeriksaan borrowing rules ke…', opsi: ['Saat runtime; panic bila dilanggar', 'Saat compile time, sama seperti reference biasa', 'Saat linking, setelah semua modul di-compile', 'Tidak ada pemeriksaan sama sekali, seperti pointer mentah di C'], jawab: 0, alasan: 'RefCell memberi *interior mutability*: `borrow_mut()` saat masih ada `borrow()` aktif akan panic.' },
    { tanya: 'Untuk membuat type sendiri bisa dipakai di `for x in ...`, trait apa yang diimplementasikan?', opsi: ['`Iterator` (method `next`)', '`Display` agar setiap element bisa dicetak di loop', '`Loop` dari modul std::iter', '`Clone` agar for bisa meng-copy setiap element'], jawab: 0, alasan: 'Cukup `type Item` dan `fn next(&mut self) -> Option<Self::Item>`; semua adapter (map, filter, take) otomatis tersedia.' },
    { tanya: 'Apa function `#[cfg(test)]` di atas `mod tests`?', opsi: ['Hanya di-compile saat `cargo test`', 'Mempercepat test dengan mengaktifkan optimization compiler', 'Membuat semua test di dalamnya berjalan paralel di beberapa thread', 'Menyembunyikan pesan error compiler di dalam modul test'], jawab: 0, alasan: 'Kode test tidak ikut ke program rilis, sehingga tidak menambah ukuran biner.' },
    { tanya: 'Atribut untuk test yang diharapkan panic adalah…', opsi: ['`#[should_panic]`', '`#[panic]` di atas `#[test]`', '`#[expect_panic]` dengan pesan opsional', '`#[test(panic = true)]` dalam satu atribut'], jawab: 0, alasan: '`#[should_panic(expected = "pesan")]` juga bisa memeriksa isi pesannya.' },
    { tanya: "Apa arti `&'static str`?", opsi: ['Sah selama program berjalan', 'Teks yang tidak bisa dibaca setelah function selesai', 'Teks yang disimpan di stack function caller', 'String milik sendiri yang bisa ditambah dengan push_str'], jawab: 0, alasan: "Literal string tertanam di biner program sehingga umurnya 'static." },
    { tanya: '`Rc::strong_count(&x)` mengembalikan…', opsi: ['Jumlah owner Rc yang hidup', 'Ukuran data di heap dalam satuan byte', 'Jumlah borrower mutable RefCell yang sedang aktif', 'Alamat memori tempat data Rc disimpan di heap'], jawab: 0, alasan: 'Setiap `Rc::clone` menambah hitungan; setiap drop menguranginya. Saat 0, data dibuang.' },
    { tanya: 'Mengapa `Rc::clone(&a)` lebih disukai daripada `a.clone()` untuk Rc?', opsi: ['Menegaskan hanya pointer yang di-copy', 'Rc::clone jauh lebih cepat karena memakai instruction khusus CPU', 'Karena a.clone() selalu meng-copy seluruh data di dalam Rc', 'Karena Rc sama sekali tidak mengimplementasikan trait Clone'], jawab: 0, alasan: 'Keduanya sama-sama hanya menambah hitungan reference. `Rc::clone` dipakai agar pembaca kode tidak mengira ada copying mahal.' },
    { tanya: 'Kapan sebaiknya menulis test terlebih dahulu sebelum memperbaiki bug?', opsi: ['Sebisa mungkin selalu', 'Tidak pernah, karena test hanya ditulis setelah kode rilis', 'Hanya untuk kode unsafe yang tidak diperiksa compiler', 'Hanya bila ada waktu luang di akhir proyek'], jawab: 0, alasan: 'Test regression mencegah bug yang sama muncul lagi di kemudian hari.' },
  ],
}, [
  {
    id: 'rs-311-lifetime', minutes: 32,
    title: 'Lifetime: berapa lama reference sah?',
    kasus: 'Kamu menulis function yang mengembalikan potongan teks dari input-nya, dan struct yang menyimpan reference ke dokumen besar tanpa meng-copy-nya. Compiler meminta kepastian: hasilnya mem-borrow dari mana, dan sampai kapan?',
    brief: ["`terpanjang<'a>(x: &'a str, y: &'a str) -> &'a str`: teks yang lebih panjang (jumlah karakter); bila sama, x.", "Struct `Kutipan<'a> { teks: &'a str }` dengan method `kalimat_pertama(&self) -> &'a str` (sampai titik pertama, tanpa titik, di-trim; seluruh teks bila tidak ada titik).", "`kata_terpanjang<'a>(daftar: &[&'a str]) -> Option<&'a str>`.", "`awalan_sama<'a>(a: &'a str, b: &str) -> &'a str`: awalan terpanjang yang sama dari a dan b (per karakter), dipotong dari a."],
    hints: ["[[if y.chars().count() > x.chars().count() { y } else { x }]]", "[[self.teks.split('.').next().unwrap_or(self.teks).trim()]]", '[[daftar.iter().copied().max_by_key(|s| s.chars().count())]] mengambil yang terakhir bila seri; gunakan fold atau loop.', '[[a.char_indices().zip(b.chars()).take_while(|((_, x), y)| x == y).last()]]'],
    materi: [
      ...tujuan("Memahami apa yang dicegah oleh lifetime: reference menggantung (*dangling*).", "Membaca dan menulis anotasi `'a`.", 'Menyimpan reference di dalam struct.', 'Mengenal aturan *lifetime elision*.'),
      h('Masalah yang dicegah'),
      kode('Ditolak compiler', R`let r;
{
    let s = String::from("sementara");
    r = &s;
}
println!("{r}");`, '`s` dibuang di akhir block, tetapi `r` masih menunjuk ke sana. Compiler menolak: *`s` does not live long enough*. Lifetime adalah cara compiler melacak "sampai kapan reference ini sah".'),
      h('Kapan harus menulis lifetime?'),
      p("Dalam function `fn panjang(s: &str) -> usize`, tidak ada reference yang dikembalikan. Dalam `fn kata(s: &str) -> &str`, hanya satu sumber, jadi compiler menebak hasil mem-borrow dari `s`. Tetapi dalam `fn terpanjang(x: &str, y: &str) -> &str`, hasilnya bisa dari x **atau** y. Compiler tidak bisa menebak, jadi kamu menulis: \"hasil sah selama x dan y sah\"."),
      kode('Anotasi lifetime', R`fn terpanjang<'a>(x: &'a str, y: &'a str) -> &'a str {
    if y.len() > x.len() { y } else { x }
}`, "`'a` (dibaca \"lifetime a\") bukan nilai, melainkan label. Ia tidak mengubah berapa lama data hidup; ia hanya mendeskripsikan hubungan agar compiler bisa memeriksa pemakaian di caller."),
      h('Reference di dalam struct'),
      kode('Struct yang mem-borrow', R`struct Kutipan<'a> {
    teks: &'a str,
}

impl<'a> Kutipan<'a> {
    fn awal(&self) -> &'a str {
        &self.teks[..5]
    }
}`, "Struct ini tidak boleh hidup lebih lama dari teks yang di-borrow-nya. Keuntungannya: dokumen besar tidak perlu di-copy."),
      tabel(['Aturan elision', 'Contoh'], ['setiap parameter reference mendapat lifetime sendiri', '`fn f(a: &str, b: &str)`'], ['bila hanya satu parameter reference, hasil memakai lifetime-nya', '`fn f(a: &str) -> &str`'], ['bila ada `&self`, hasil memakai lifetime self', '`fn nama(&self) -> &str`']),
      info("Bila bingung, pertimbangkan mengembalikan `String` (milik sendiri). Lifetime diperlukan bila performa penting atau data terlalu besar untuk di-copy."),
      gaya(['rs_ptr_arg'], 'Reference parameter tetap memakai `&str` / `&[T]`. Lifetime ditulis hanya bila elision tidak cukup.'),
      ...ringkasan("Lifetime mencegah reference menggantung.", "`<'a>` menghubungkan umur input dan output.", "Struct berisi reference butuh parameter lifetime.", 'Elision menebak kasus umum.'),
    ],
    panduan: [
      h('Function 1: terpanjang'),
      contoh(['`("kopi", "sawit")`', '`"sawit"`'], ['`("aa", "bb")`', '`"aa"`']),
      h('Function 2: Kutipan::kalimat_pertama'),
      contoh(['`"Rust aman. Rust cepat."`', '`"Rust aman"`'], ['`"tanpa titik"`', '`"tanpa titik"`']),
      langkah("Tulis `struct Kutipan<'a> { teks: &'a str }` dan `impl<'a> Kutipan<'a>`.", "Return type `&'a str` (bukan `&str` yang mem-borrow dari self).", "`self.teks.split('.').next()` selalu Some; tetap pakai `unwrap_or(self.teks)` lalu `trim()`."),
      h('Function 3: kata_terpanjang'),
      contoh(['`["ikan", "sambal", "teri", "kelapa"]`', '`Some("sambal")` (seri dengan kelapa, ambil yang pertama)'], ['`[]`', '`None`']),
      langkah('Loop dengan kandidat `Option<&str>`; ganti hanya bila **lebih panjang**.'),
      h('Function 4: awalan_sama'),
      contoh(['`("sibolga", "sibuhuan")`', '`"sib"`'], ['`("medan", "aceh")`', '`""`'], ['`("élan", "élite")`', '`"él"`']),
      langkah("Telusuri `a.char_indices()` berpasangan dengan `b.chars()`, berhenti saat berbeda.", 'Hitung posisi byte akhir awalan: index byte + panjang byte karakter terakhir yang sama (`c.len_utf8()`).', 'Kembalikan `&a[..akhir]`.'),
    ],
    starter: R`fn terpanjang(x: &str, y: &str) -> &str {
    if y.len() > x.len() {
        y
    } else {
        x
    }
}

struct Kutipan {
    teks: &str,
}

fn kata_terpanjang<'a>(daftar: &[&'a str]) -> Option<&'a str> {
    todo!()
}

fn awalan_sama<'a>(a: &'a str, b: &str) -> &'a str {
    todo!()
}
`,
    ref: R`fn terpanjang<'a>(x: &'a str, y: &'a str) -> &'a str {
    if y.chars().count() > x.chars().count() {
        y
    } else {
        x
    }
}

struct Kutipan<'a> {
    teks: &'a str,
}

impl<'a> Kutipan<'a> {
    fn kalimat_pertama(&self) -> &'a str {
        self.teks.split('.').next().unwrap_or(self.teks).trim()
    }
}

fn kata_terpanjang<'a>(daftar: &[&'a str]) -> Option<&'a str> {
    let mut terbaik: Option<&'a str> = None;
    for &kata in daftar {
        let lebih = match terbaik {
            Some(t) => kata.chars().count() > t.chars().count(),
            None => true,
        };
        if lebih {
            terbaik = Some(kata);
        }
    }
    terbaik
}

fn awalan_sama<'a>(a: &'a str, b: &str) -> &'a str {
    let mut akhir = 0;
    for ((i, x), y) in a.char_indices().zip(b.chars()) {
        if x != y {
            break;
        }
        akhir = i + x.len_utf8();
    }
    &a[..akhir]
}
`,
    tests: R`tes! {
    "Terpanjang" => { assert_eq!(terpanjang("kopi", "sawit"), "sawit"); assert_eq!(terpanjang("aa", "bb"), "aa"); }
    "Kutipan menyimpan referensi" => {
        let dokumen = String::from("Rust aman. Rust cepat.");
        let k = Kutipan { teks: &dokumen };
        let kalimat = k.kalimat_pertama();
        drop(k);
        assert_eq!(kalimat, "Rust aman");
        assert_eq!(Kutipan { teks: "tanpa titik" }.kalimat_pertama(), "tanpa titik");
    }
    "Kata terpanjang" => { assert_eq!(kata_terpanjang(&["ikan", "sambal", "teri", "kelapa"]), Some("sambal")); assert_eq!(kata_terpanjang(&[]), None); }
    "Awalan sama" => { assert_eq!(awalan_sama("sibolga", "sibuhuan"), "sib"); assert_eq!(awalan_sama("medan", "aceh"), ""); assert_eq!(awalan_sama("élan", "élite"), "él"); }
}`,
  },
  {
    id: 'rs-312-box', minutes: 32,
    title: 'Box & recursive data structure: expression tree',
    kasus: 'Kalkulator rumus indikator (misalnya `(a + b) * c`) perlu menyimpan rumus sebagai pohon: setiap simpul adalah angka atau operasi yang punya anak berupa expression lain. Recursive data structure seperti ini membutuhkan Box.',
    brief: ['Enum `Ekspresi { Angka(f64), Tambah(Box<Ekspresi>, Box<Ekspresi>), Kali(Box<Ekspresi>, Box<Ekspresi>), Negatif(Box<Ekspresi>) }`.', 'Method `hitung(&self) -> f64`.', 'Method `tampil(&self) -> String`: angka tanpa desimal bila bulat (`3`), selain itu apa adanya (`2.5`); operasi dalam kurung: `"(1 + (2 * 3))"`, negatif `"-(4)"`.', 'Method `kedalaman(&self) -> usize`: angka = 1, operasi = 1 + kedalaman anak terdalam.', 'Function pembantu `angka(x)`, `tambah(a, b)`, `kali(a, b)` yang mengembalikan Expression agar mudah dirakit.'],
    hints: ['[[Ekspresi::Tambah(a, b) => a.hitung() + b.hitung()]]', '[[fn tambah(a: Ekspresi, b: Ekspresi) -> Ekspresi { Ekspresi::Tambah(Box::new(a), Box::new(b)) }]]', 'Angka bulat: [[if x.fract() == 0.0 { format!("{x:.0}") } else { x.to_string() }]]'],
    materi: [
      ...tujuan('Memahami stack vs heap secara sederhana.', 'Memakai `Box<T>` untuk menaruh data di heap.', 'Membuat type recursive (pohon, daftar berantai).', 'Menulis recursive function atas pohon dengan match.'),
      h('Stack dan heap'),
      p('**Stack** adalah memori cepat dengan ukuran tetap yang diketahui saat compile time (angka, struct kecil). **Heap** adalah memori fleksibel untuk data yang ukurannya baru diketahui saat runtime (String, Vec). `Box<T>` adalah cara paling sederhana menaruh nilai di heap: Box itu sendiri hanya sebuah pointer berukuran tetap, dan saat Box dibuang, datanya ikut dibebaskan.'),
      h('Kenapa type recursive butuh Box?'),
      kode('Ditolak: ukuran tak hingga', R`enum Pohon {
    Daun(i32),
    Cabang(Pohon, Pohon),
}`, 'Untuk menghitung ukuran `Pohon`, compiler perlu ukuran `Pohon`, yang butuh ukuran `Pohon`, dan seterusnya. Error E0072 *recursive type has infinite size* dengan saran: *insert some indirection (e.g., a Box)*.'),
      kode('Diterima', R`enum Pohon {
    Daun(i32),
    Cabang(Box<Pohon>, Box<Pohon>),
}

fn jumlah(p: &Pohon) -> i32 {
    match p {
        Pohon::Daun(n) => *n,
        Pohon::Cabang(kiri, kanan) => jumlah(kiri) + jumlah(kanan),
    }
}`, 'Recursive function mengikuti bentuk type: satu branch match per varian, dan memanggil dirinya sendiri untuk anak-anaknya. `jumlah(kiri)` bekerja karena `&Box<Pohon>` otomatis di-deref menjadi `&Pohon`.'),
      tabel(['Smart pointer', 'Kegunaan'], ['`Box<T>`', 'satu owner, data di heap; type recursive, trait object'], ['`Rc<T>`', 'banyak owner, satu thread'], ['`Arc<T>`', 'banyak owner, lintas thread'], ['`RefCell<T>`', 'mengubah data walau di-borrow immutable (dicek saat runtime)'], ['`Cow<T>`', 'pinjam bila bisa, salin bila perlu']),
      info('Expression tree adalah dasar kerja compiler, kalkulator, mesin kueri (SQL/SPARQL), bahkan library data seperti Polars yang menyusun "rencana kueri" berbentuk pohon sebelum dieksekusi.'),
      gaya(['rs_nama_tipe'], 'Varian enum UpperCamelCase; function pembantu snake_case.'),
      ...ringkasan('Box = pointer ke heap dengan satu owner.', 'Type recursive wajib memakai indireksi (Box).', 'Recursive function mengikuti bentuk enum.'),
    ],
    panduan: [
      h('Bagian 1: enum dan function pembantu'),
      langkah('Tulis enum dengan Box di setiap anak.', '`fn angka(x: f64) -> Ekspresi`, `fn tambah(a, b)`, `fn kali(a, b)` membungkus dengan `Box::new`.'),
      h('Bagian 2: hitung'),
      contoh(['`tambah(angka(1.0), kali(angka(2.0), angka(3.0)))`', '`7.0`'], ['`Negatif(angka(4.0))`', '`-4.0`']),
      langkah('Match empat varian; panggil `hitung` recursive pada anak.'),
      h('Bagian 3: tampil'),
      contoh(['contoh di atas', '`"(1 + (2 * 3))"`'], ['`kali(angka(2.5), angka(2.0))`', '`"(2.5 * 2)"`'], ['`Negatif(angka(4.0))`', '`"-(4)"`']),
      h('Bagian 4: kedalaman'),
      contoh(['`angka(1.0)`', '`1`'], ['contoh pertama', '`3`']),
      langkah('Untuk operasi biner: `1 + a.kedalaman().max(b.kedalaman())`.'),
    ],
    starter: R`enum Ekspresi {
    Angka(f64),
    Tambah(Ekspresi, Ekspresi),
}
`,
    ref: R`enum Ekspresi {
    Angka(f64),
    Tambah(Box<Ekspresi>, Box<Ekspresi>),
    Kali(Box<Ekspresi>, Box<Ekspresi>),
    Negatif(Box<Ekspresi>),
}

fn angka(x: f64) -> Ekspresi {
    Ekspresi::Angka(x)
}

fn tambah(a: Ekspresi, b: Ekspresi) -> Ekspresi {
    Ekspresi::Tambah(Box::new(a), Box::new(b))
}

fn kali(a: Ekspresi, b: Ekspresi) -> Ekspresi {
    Ekspresi::Kali(Box::new(a), Box::new(b))
}

impl Ekspresi {
    fn hitung(&self) -> f64 {
        match self {
            Ekspresi::Angka(x) => *x,
            Ekspresi::Tambah(a, b) => a.hitung() + b.hitung(),
            Ekspresi::Kali(a, b) => a.hitung() * b.hitung(),
            Ekspresi::Negatif(a) => -a.hitung(),
        }
    }

    fn tampil(&self) -> String {
        match self {
            Ekspresi::Angka(x) if x.fract() == 0.0 => format!("{x:.0}"),
            Ekspresi::Angka(x) => x.to_string(),
            Ekspresi::Tambah(a, b) => format!("({} + {})", a.tampil(), b.tampil()),
            Ekspresi::Kali(a, b) => format!("({} * {})", a.tampil(), b.tampil()),
            Ekspresi::Negatif(a) => format!("-({})", a.tampil()),
        }
    }

    fn kedalaman(&self) -> usize {
        match self {
            Ekspresi::Angka(_) => 1,
            Ekspresi::Tambah(a, b) | Ekspresi::Kali(a, b) => 1 + a.kedalaman().max(b.kedalaman()),
            Ekspresi::Negatif(a) => 1 + a.kedalaman(),
        }
    }
}
`,
    tests: R`tes! {
    "Hitung pohon" => {
        let e = tambah(angka(1.0), kali(angka(2.0), angka(3.0)));
        assert!(tempa::dekat(e.hitung(), 7.0));
        assert!(tempa::dekat(Ekspresi::Negatif(Box::new(angka(4.0))).hitung(), -4.0));
    }
    "Tampil" => {
        assert_eq!(tambah(angka(1.0), kali(angka(2.0), angka(3.0))).tampil(), "(1 + (2 * 3))");
        assert_eq!(kali(angka(2.5), angka(2.0)).tampil(), "(2.5 * 2)");
        assert_eq!(Ekspresi::Negatif(Box::new(angka(4.0))).tampil(), "-(4)");
    }
    "Kedalaman" => {
        assert_eq!(angka(1.0).kedalaman(), 1);
        assert_eq!(tambah(angka(1.0), kali(angka(2.0), angka(3.0))).kedalaman(), 3);
    }
}`,
  },
  {
    id: 'rs-313-rc-refcell', minutes: 32,
    title: 'Rc & RefCell: ownership bersama',
    kasus: 'Beberapa petugas memakai satu kas operasional yang sama. Setiap petugas memegang "kartu" ke kas itu: siapa pun bisa menyetor atau menarik, dan semua melihat saldo yang sama. Aturan satu owner tidak cukup di sini.',
    brief: ['Struct `Kas { saldo: Rc<RefCell<i64>> }`.', '`Kas::baru(awal: i64) -> Kas`.', '`bagikan(&self) -> Kas`: kartu baru yang menunjuk saldo yang sama.', '`setor(&self, n: i64)` dan `tarik(&self, n: i64) -> Result<(), String>` (error `"saldo tidak cukup"` bila saldo < n).', '`saldo(&self) -> i64` dan `jumlah_pemegang(&self) -> usize` (Rc::strong_count).'],
    hints: ['[[Kas { saldo: Rc::new(RefCell::new(awal)) }]]', '[[Kas { saldo: Rc::clone(&self.saldo) }]]', '[[*self.saldo.borrow_mut() += n;]]', '[[let mut s = self.saldo.borrow_mut(); if *s < n { return Err(...) } *s -= n;]]'],
    materi: [
      ...tujuan('Memakai `Rc<T>` untuk banyak owner.', 'Memakai `RefCell<T>` untuk mengubah data di balik reference immutable.', 'Menggabungkan `Rc<RefCell<T>>` dan memahami risikonya.'),
      h('Rc: hitung reference'),
      kode('Banyak owner', R`use std::rc::Rc;

let data = Rc::new(vec![1, 2, 3]);
let a = Rc::clone(&data);
let b = Rc::clone(&data);
println!("{}", Rc::strong_count(&data));`, 'Mencetak 3. Data dibuang saat owner terakhir hilang. `Rc::clone` hanya menambah penghitung, tidak meng-copy vektor. Rc hanya memberi akses **baca**.'),
      h('RefCell: interior mutability'),
      p('Kadang kita perlu mengubah data padahal hanya punya reference immutable (misalnya lewat Rc). `RefCell<T>` me-move pemeriksaan aturan "banyak pembaca atau satu penulis" dari saat compile time ke **saat runtime**. `borrow()` mem-borrow untuk baca, `borrow_mut()` untuk tulis.'),
      kode('Mengubah lewat &self', R`use std::cell::RefCell;

let catatan = RefCell::new(Vec::new());
catatan.borrow_mut().push("mulai");
println!("{}", catatan.borrow().len());`),
      awas('Bila `borrow_mut()` dipanggil saat masih ada `borrow()` yang aktif, program **panic** (*already borrowed*). Jaga agar borrow RefCell sesingkat mungkin: ambil, pakai, lepaskan.'),
      tabel(['Kebutuhan', 'Satu thread', 'Banyak thread'], ['banyak owner, baca saja', '`Rc<T>`', '`Arc<T>`'], ['banyak owner, bisa ubah', '`Rc<RefCell<T>>`', '`Arc<Mutex<T>>` / `Arc<RwLock<T>>`'], ['nilai Copy kecil yang bisa diubah', '`Cell<T>`', 'atomic (`AtomicUsize`, …)']),
      info('`Rc<RefCell<T>>` sering dipakai untuk graf dan struktur bersama di program GUI atau game. Untuk data biasa, coba dulu desain dengan satu owner; ownership bersama membuat kode lebih sulit dipahami.'),
      gaya(['rs_redundant_clone'], 'Tulis `Rc::clone(&x)` (bukan `x.clone()`) agar jelas bahwa yang di-copy hanya pointer.'),
      ...ringkasan('Rc = banyak owner (baca).', 'RefCell = ubah lewat &self, dicek saat runtime.', 'Rc<RefCell<T>> = data bersama yang bisa diubah (satu thread).'),
    ],
    panduan: [
      contoh(['`let a = Kas::baru(100); let b = a.bagikan(); b.setor(50);`', '`a.saldo()` = 150, `jumlah_pemegang()` = 2'], ['`a.tarik(500)`', '`Err("saldo tidak cukup")`, saldo tetap'], ['setelah `drop(b)`', '`a.jumlah_pemegang()` = 1']),
      langkah('Impor `std::cell::RefCell` dan `std::rc::Rc`.', '`baru`: bungkus `awal` dengan `RefCell::new` lalu `Rc::new`.', '`bagikan`: struct baru dengan `Rc::clone(&self.saldo)`.', '`setor`: `*self.saldo.borrow_mut() += n;`.', '`tarik`: pinjam mutable sekali, periksa, kurangi.', '`saldo`: `*self.saldo.borrow()`.', '`jumlah_pemegang`: `Rc::strong_count(&self.saldo)`.'),
    ],
    starter: R`struct Kas {
    saldo: i64,
}

impl Kas {
    fn baru(awal: i64) -> Kas {
        Kas { saldo: awal }
    }

    fn setor(&self, n: i64) {
        self.saldo += n;
    }
}
`,
    ref: R`use std::cell::RefCell;
use std::rc::Rc;

struct Kas {
    saldo: Rc<RefCell<i64>>,
}

impl Kas {
    fn baru(awal: i64) -> Kas {
        Kas {
            saldo: Rc::new(RefCell::new(awal)),
        }
    }

    fn bagikan(&self) -> Kas {
        Kas {
            saldo: Rc::clone(&self.saldo),
        }
    }

    fn setor(&self, n: i64) {
        *self.saldo.borrow_mut() += n;
    }

    fn tarik(&self, n: i64) -> Result<(), String> {
        let mut s = self.saldo.borrow_mut();
        if *s < n {
            return Err(String::from("saldo tidak cukup"));
        }
        *s -= n;
        Ok(())
    }

    fn saldo(&self) -> i64 {
        *self.saldo.borrow()
    }

    fn jumlah_pemegang(&self) -> usize {
        Rc::strong_count(&self.saldo)
    }
}
`,
    tests: R`tes! {
    "Berbagi saldo" => {
        let a = Kas::baru(100);
        let b = a.bagikan();
        b.setor(50);
        assert_eq!(a.saldo(), 150);
        assert_eq!(a.jumlah_pemegang(), 2);
    }
    "Tarik dengan validasi" => {
        let a = Kas::baru(100);
        assert_eq!(a.tarik(500), Err(String::from("saldo tidak cukup")));
        assert_eq!(a.saldo(), 100);
        assert_eq!(a.bagikan().tarik(30), Ok(()));
        assert_eq!(a.saldo(), 70);
    }
    "Pemegang berkurang saat drop" => {
        let a = Kas::baru(1);
        let b = a.bagikan();
        let c = b.bagikan();
        assert_eq!(a.jumlah_pemegang(), 3);
        drop(b);
        drop(c);
        assert_eq!(a.jumlah_pemegang(), 1);
    }
}`,
  },
  {
    id: 'rs-314-iterator-sendiri', minutes: 30,
    title: 'Membuat iterator sendiri',
    kasus: 'Deret Fibonacci untuk latihan, range tanggal harian untuk jadwal pencacahan, dan pembagian data menjadi batch. Dengan mengimplementasikan trait Iterator, type buatanmu langsung bisa dipakai bersama `map`, `filter`, `take`, dan `for`.',
    brief: ['Struct `Fibonacci { a: u64, b: u64 }` dengan `fn fibonacci() -> Fibonacci` (mulai 0, 1) dan `impl Iterator` (Item = u64).', 'Struct `HitungMundur { sisa: u32 }` → menghasilkan sisa, sisa−1, …, 1 lalu berhenti.', '`fib_genap_kurang_dari(batas: u64) -> u64`: jumlah bilangan Fibonacci genap < batas memakai adapter.', '`jadwal(hari_mulai: u32, jumlah: usize) -> Vec<String>`: `["Hari 3", "Hari 4", …]` sebanyak `jumlah`, memakai range tak hingga `(hari_mulai..)` dengan `take` dan `map`.'],
    hints: ['[[impl Iterator for Fibonacci { type Item = u64; fn next(&mut self) -> Option<u64> { let x = self.a; self.a = self.b; self.b += x; Some(x) } }]]', '[[fibonacci().take_while(|&x| x < batas).filter(|x| x % 2 == 0).sum()]]'],
    materi: [
      ...tujuan('Mengimplementasikan trait Iterator: `type Item` dan `next`.', 'Membuat iterator tak hingga dan menghentikannya dengan `take`/`take_while`.', 'Mendapat semua adapter standar secara gratis.'),
      h('Iterator hanya butuh satu method'),
      kode('Kerangka', R`struct Hitung {
    n: u32,
}

impl Iterator for Hitung {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if self.n < 3 {
            self.n += 1;
            Some(self.n)
        } else {
            None
        }
    }
}

for x in (Hitung { n: 0 }) {
    println!("{x}");
}`, 'Setiap panggilan `next` mengembalikan element berikutnya, atau None bila habis. Mencetak 1, 2, 3. `type Item` adalah *associated type*: jenis element yang dihasilkan.'),
      h('Iterator tak hingga'),
      p('Iterator boleh tidak pernah mengembalikan None, misalnya deret Fibonacci atau `(1..)`. Aman, karena iterator lazy: element dihitung hanya saat diminta. Hentikan dengan `take(n)` atau `take_while(syarat)`.'),
      kode('Rangkaian di atas iterator buatan sendiri', R`struct Kelipatan {
    k: u64,
    n: u64,
}

impl Iterator for Kelipatan {
    type Item = u64;

    fn next(&mut self) -> Option<u64> {
        self.n += self.k;
        Some(self.n)
    }
}

fn kelipatan(k: u64) -> Kelipatan {
    Kelipatan { k, n: 0 }
}

fn main() {
    let lima_pertama: Vec<u64> = kelipatan(7).take(5).collect();
    let jumlah_kecil: u64 = kelipatan(7).take_while(|&x| x < 50).sum();
    let genap: Vec<u64> = kelipatan(3).filter(|x| x % 2 == 0).take(3).collect();
    println!("{:?} {jumlah_kecil} {:?}", lima_pertama, genap);
}`),
      info('Begitu `next` ada, lebih dari 70 method adapter (map, filter, zip, enumerate, step_by, chain, rev untuk DoubleEndedIterator, dll.) langsung tersedia. Inilah kekuatan *default method* pada trait.'),
      gaya(['rs_multiple_of'], 'Untuk cek genap pada u64, Clippy menyarankan `is_multiple_of(2)`.'),
      ...ringkasan('`impl Iterator for T { type Item = ...; fn next(&mut self) -> Option<Item> }`.', 'Iterator tak hingga + `take`/`take_while`.', 'Semua adapter standar otomatis tersedia.'),
    ],
    panduan: [
      h('Bagian 1: Fibonacci'),
      contoh(['`fibonacci().take(7)`', '`[0, 1, 1, 2, 3, 5, 8]`']),
      langkah('Simpan dua nilai berurutan `a`, `b`.', 'Di `next`: ambil `a` sebagai hasil, geser: `a = b`, `b = a_lama + b`.'),
      h('Bagian 2: HitungMundur'),
      contoh(['`HitungMundur { sisa: 3 }`', '`[3, 2, 1]`'], ['`HitungMundur { sisa: 0 }`', '`[]`']),
      langkah('Bila `sisa == 0` kembalikan None; selain itu simpan nilai, kurangi, kembalikan Some.'),
      h('Bagian 3: fib_genap_kurang_dari'),
      contoh(['`100`', '`44` (0 + 2 + 8 + 34)']),
      langkah('`take_while`, `filter` genap, `sum`.'),
      h('Bagian 4: jadwal'),
      contoh(['`(3, 2)`', '`["Hari 3", "Hari 4"]`']),
      langkah('`(hari_mulai..).take(jumlah).map(|h| format!("Hari {h}")).collect()`.'),
    ],
    starter: R`struct Fibonacci {
    a: u64,
    b: u64,
}

fn fibonacci() -> Fibonacci {
    Fibonacci { a: 0, b: 1 }
}

struct HitungMundur {
    sisa: u32,
}

fn fib_genap_kurang_dari(batas: u64) -> u64 {
    todo!()
}

fn jadwal(hari_mulai: u32, jumlah: usize) -> Vec<String> {
    todo!()
}
`,
    ref: R`struct Fibonacci {
    a: u64,
    b: u64,
}

fn fibonacci() -> Fibonacci {
    Fibonacci { a: 0, b: 1 }
}

impl Iterator for Fibonacci {
    type Item = u64;

    fn next(&mut self) -> Option<u64> {
        let x = self.a;
        self.a = self.b;
        self.b += x;
        Some(x)
    }
}

struct HitungMundur {
    sisa: u32,
}

impl Iterator for HitungMundur {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if self.sisa == 0 {
            return None;
        }
        let x = self.sisa;
        self.sisa -= 1;
        Some(x)
    }
}

fn fib_genap_kurang_dari(batas: u64) -> u64 {
    fibonacci()
        .take_while(|&x| x < batas)
        .filter(|x| x.is_multiple_of(2))
        .sum()
}

fn jadwal(hari_mulai: u32, jumlah: usize) -> Vec<String> {
    (hari_mulai..)
        .take(jumlah)
        .map(|h| format!("Hari {h}"))
        .collect()
}
`,
    tests: R`tes! {
    "Fibonacci" => { assert_eq!(fibonacci().take(7).collect::<Vec<_>>(), vec![0, 1, 1, 2, 3, 5, 8]); }
    "Hitung mundur" => {
        assert_eq!(HitungMundur { sisa: 3 }.collect::<Vec<_>>(), vec![3, 2, 1]);
        assert_eq!(HitungMundur { sisa: 0 }.count(), 0);
        assert_eq!(HitungMundur { sisa: 4 }.map(|x| x * 10).sum::<u32>(), 100);
    }
    "Fibonacci genap" => { assert_eq!(fib_genap_kurang_dari(100), 44); assert_eq!(fib_genap_kurang_dari(4_000_000), 4_613_732); }
    "Jadwal" => { assert_eq!(jadwal(3, 2), vec!["Hari 3", "Hari 4"]); assert!(jadwal(1, 0).is_empty()); }
}`,
  },
  {
    id: 'rs-315-pengujian', minutes: 35,
    title: 'Menulis test & memburu bug',
    kasus: 'Tiga function warisan ini lolos compile tetapi salah: median salah untuk data genap, jumlah hari Februari salah di tahun kabisat, dan pemotong teks panic untuk huruf beraksen. Test sudah ditulis dan gagal. Tugasmu: baca test-nya, temukan bug, perbaiki.',
    brief: ['`median(v: &[f64]) -> Option<f64>`: median (rata-rata dua nilai tengah bila jumlah genap); tidak boleh mengubah urutan data caller.', '`hari_dalam_bulan(bulan: u32, tahun: u32) -> Option<u32>`: None untuk bulan di luar 1–12; Februari 29 hari pada tahun kabisat (habis dibagi 4, kecuali habis dibagi 100 tetapi tidak habis dibagi 400).', '`potong(teks: &str, n: usize) -> String`: n karakter pertama, ditambah `"…"` bila terpotong. Harus aman untuk UTF-8.'],
    hints: ['Salin dan urutkan: [[let mut s = v.to_vec(); s.sort_by(|a, b| a.total_cmp(b));]]', 'Kabisat: [[(t.is_multiple_of(4) && !t.is_multiple_of(100)) || t.is_multiple_of(400)]]', '[[teks.chars().take(n).collect::<String>()]] dan bandingkan dengan [[teks.chars().count()]]'],
    materi: [
      ...tujuan('Menulis unit test Rust dengan `#[test]` dan `#[cfg(test)]`.', 'Memakai macro assert dan `#[should_panic]`.', 'Membaca test yang gagal untuk menemukan bug.', 'Membiasakan alur: test gagal → perbaiki → test lulus.'),
      h('Test di proyek Cargo'),
      kode('src/lib.rs', R`pub fn tambah(a: i32, b: i32) -> i32 {
    a + b
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn menjumlahkan() {
        assert_eq!(tambah(2, 3), 5);
    }

    #[test]
    #[should_panic(expected = "overflow")]
    fn overflow_panic() {
        tambah(i32::MAX, 1);
    }
}`, 'Jalankan dengan `cargo test`. `use super::*;` mengimpor semua item dari modul induk. Setiap function `#[test]` dijalankan terpisah; satu test gagal tidak menghentikan yang lain.'),
      tabel(['Makro', 'Gagal bila'], ['`assert!(kondisi)`', 'kondisi false'], ['`assert_eq!(a, b)`', 'a ≠ b (menampilkan keduanya)'], ['`assert_ne!(a, b)`', 'a = b'], ['`assert!(x, "pesan {}", y)`', 'semua assert menerima pesan tambahan']),
      h('Test di Tempa'),
      p('Tempa memakai macro `tes!` buatan sendiri yang bekerja seperti `#[test]`: setiap block dijalankan terpisah dan panic-nya ditangkap. Di proyekmu sendiri, tetap gunakan `#[test]` dan `cargo test`.'),
      h('Strategi memburu bug'),
      langkah('Baca **nama test** dan **pesan gagal**: `left` (hasilmu) vs `right` (harapan).', 'Cari input paling kecil yang membuat gagal (data genap? tahun 2000? huruf é?).', 'Telusuri kode dengan input itu di kepala atau dengan `println!`/`dbg!`.', 'Perbaiki, jalankan semua test lagi, pastikan tidak ada yang rusak.'),
      kode('dbg! untuk menelusuri', R`fn main() {
    let v = vec![4.0, 1.0, 3.0];
    let tengah = dbg!(v.len() / 2);
    println!("indeks tengah {tengah}, nilainya {}", v[tengah]);
}`, '`dbg!` mencetak file, baris, expression, dan nilainya ke stderr, lalu mengembalikan nilai itu. Hapus sebelum commit.'),
      awas("Memotong string dengan `&teks[..n]` memotong per **byte**. Bila byte ke-n berada di tengah huruf multi-byte (é, ñ, emoji), program panic: *byte index is not a char boundary*."),
      gaya(['rs_multiple_of', 'rs_manual_range'], 'Gunakan `is_multiple_of` untuk cek habis dibagi dan `contains` untuk range bulan.'),
      ...ringkasan('`#[cfg(test)] mod tests` + `#[test]` + `cargo test`.', 'Pesan `left`/`right` menunjukkan selisih hasil dan harapan.', 'Cari edge case: kosong, genap/ganjil, batas, Unicode.'),
    ],
    panduan: [
      h('Bug 1: median'),
      contoh(['`[5.0, 1.0, 3.0]`', '`Some(3.0)`'], ['`[4.0, 1.0, 3.0, 2.0]`', '`Some(2.5)`'], ['`[]`', '`None`']),
      langkah('Kode awal sudah meng-copy dan mengurutkan dengan benar, tetapi selalu mengambil satu nilai tengah.', 'Bila panjang genap, rata-ratakan dua nilai tengah: index `n / 2 - 1` dan `n / 2`.'),
      h('Bug 2: hari_dalam_bulan'),
      contoh(['`(2, 2024)`', '`Some(29)`'], ['`(2, 1900)`', '`Some(28)`'], ['`(2, 2000)`', '`Some(29)`'], ['`(13, 2024)`', '`None`']),
      langkah('Tulis function bantu `kabisat(t)` dengan aturan lengkap.', 'Match bulan: 4, 6, 9, 11 → 30; 2 → 28/29; 1..=12 sisanya → 31; selain itu None.'),
      h('Bug 3: potong'),
      contoh(['`("Sibolga", 3)`', '`"Sib…"`'], ['`("José", 3)`', '`"Jos…"`'], ['`("Ok", 5)`', '`"Ok"`']),
      langkah('Ambil n karakter dengan `chars().take(n).collect()`.', 'Tambahkan `"…"` hanya bila jumlah karakter asli lebih dari n.'),
    ],
    starter: R`fn median(v: &[f64]) -> Option<f64> {
    if v.is_empty() {
        return None;
    }
    let mut s = v.to_vec();
    s.sort_by(|a, b| a.total_cmp(b));
    Some(s[s.len() / 2])
}

fn hari_dalam_bulan(bulan: u32, tahun: u32) -> Option<u32> {
    match bulan {
        2 => Some(if tahun % 4 == 0 { 29 } else { 28 }),
        4 | 6 | 9 | 11 => Some(30),
        _ => Some(31),
    }
}

fn potong(teks: &str, n: usize) -> String {
    if teks.len() <= n {
        return teks.to_string();
    }
    format!("{}…", &teks[..n])
}
`,
    ref: R`fn median(v: &[f64]) -> Option<f64> {
    if v.is_empty() {
        return None;
    }
    let mut s = v.to_vec();
    s.sort_by(|a, b| a.total_cmp(b));
    let n = s.len();
    if n.is_multiple_of(2) {
        Some((s[n / 2 - 1] + s[n / 2]) / 2.0)
    } else {
        Some(s[n / 2])
    }
}

fn kabisat(t: u32) -> bool {
    (t.is_multiple_of(4) && !t.is_multiple_of(100)) || t.is_multiple_of(400)
}

fn hari_dalam_bulan(bulan: u32, tahun: u32) -> Option<u32> {
    match bulan {
        2 => Some(if kabisat(tahun) { 29 } else { 28 }),
        4 | 6 | 9 | 11 => Some(30),
        1..=12 => Some(31),
        _ => None,
    }
}

fn potong(teks: &str, n: usize) -> String {
    let awal: String = teks.chars().take(n).collect();
    if teks.chars().count() > n {
        format!("{awal}…")
    } else {
        awal
    }
}
`,
    tests: R`tes! {
    "Median ganjil & genap" => {
        assert_eq!(median(&[5.0, 1.0, 3.0]), Some(3.0));
        assert_eq!(median(&[4.0, 1.0, 3.0, 2.0]), Some(2.5));
        assert_eq!(median(&[]), None);
    }
    "Median tidak mengubah data" => { let v = vec![3.0, 1.0, 2.0]; let _ = median(&v); assert_eq!(v, vec![3.0, 1.0, 2.0]); }
    "Hari dalam bulan" => {
        assert_eq!(hari_dalam_bulan(2, 2024), Some(29)); assert_eq!(hari_dalam_bulan(2, 1900), Some(28));
        assert_eq!(hari_dalam_bulan(2, 2000), Some(29)); assert_eq!(hari_dalam_bulan(9, 2026), Some(30));
        assert_eq!(hari_dalam_bulan(12, 2026), Some(31)); assert_eq!(hari_dalam_bulan(13, 2024), None); assert_eq!(hari_dalam_bulan(0, 2024), None);
    }
    "Potong aman UTF-8" => { assert_eq!(potong("Sibolga", 3), "Sib…"); assert_eq!(potong("José", 3), "Jos…"); assert_eq!(potong("Ok", 5), "Ok"); assert_eq!(potong("José", 4), "José"); }
}`,
  },
  {
    id: 'rs-316-tugas-rpn', minutes: 45, tugas: true,
    title: 'Tugas modul: kalkulator Reverse Polish Notation',
    kasus: 'Kalkulator rumus indikator menerima expression dalam notasi postfix (Reverse Polish Notation), misalnya `"3 4 2 * +"` yang berarti 3 + (4 × 2). Ubah teks menjadi expression tree dengan tumpukan (stack), lalu hitung. Tangani input rusak dengan error yang jelas.',
    brief: ['Enum `Simpul { Angka(f64), Operasi(char, Box<Simpul>, Box<Simpul>) }` untuk operator `+ - * /`.', '`parse_rpn(teks: &str) -> Result<Simpul, String>`: token dipisah spasi; error `"token tidak dikenal: x"`, `"operand kurang untuk +"`, `"ekspresi tidak lengkap"` (sisa ≠ 1 di stack, termasuk teks kosong).', '`hitung(s: &Simpul) -> Result<f64, String>`: recursive; pembagian dengan nol → `"pembagian dengan nol"`.', '`ke_infiks(s: &Simpul) -> String`: `"(3 + (4 * 2))"`; angka bulat tanpa desimal.'],
    hints: ['Stack: [[let mut tumpukan: Vec<Simpul> = Vec::new();]]', 'Operator: pop kanan dulu, lalu kiri: [[let kanan = tumpukan.pop().ok_or(...)?;]]', "[[match c { '+' => a + b, '/' if b == 0.0 => return Err(...), ... }]]"],
    materi: [
      ...tujuan('Menggabungkan Box, enum recursive, Vec sebagai stack, Result + `?`, dan recursion dalam satu program utuh.', 'Mengenal algoritma evaluasi postfix yang dipakai di kalkulator, compiler, dan mesin virtual.'),
      h('Notasi postfix'),
      p('Pada notasi biasa (infiks) `3 + 4 * 2` kita butuh aturan prioritas dan kurung. Pada postfix, operator ditulis setelah operandnya: `3 4 2 * +`. Tidak perlu kurung dan prioritas, cukup satu stack.'),
      langkah('Baca token dari kiri ke kanan.', 'Bila angka: dorong (push) ke stack.', 'Bila operator: ambil (pop) dua element teratas. Yang pertama diambil adalah operand **kanan**, yang kedua operand **kiri**. Gabungkan, lalu push hasilnya.', 'Di akhir, stack harus berisi tepat satu element: itulah seluruh expression.'),
      tabel(['Token', 'Stack setelahnya'], ['3', '[3]'], ['4', '[3, 4]'], ['2', '[3, 4, 2]'], ['*', '[3, (4*2)]'], ['+', '[(3+(4*2))]']),
      kode('ok_or: Option menjadi Result', R`fn ambil_dua(tumpukan: &mut Vec<f64>, c: char) -> Result<(f64, f64), String> {
    let kanan = tumpukan.pop().ok_or(format!("operand kurang untuk {c}"))?;
    let kiri = tumpukan.pop().ok_or_else(|| format!("operand kurang untuk {c}"))?;
    Ok((kiri, kanan))
}

fn main() {
    let mut a = vec![3.0, 4.0];
    println!("{:?}", ambil_dua(&mut a, '+'));
    let mut b = vec![1.0];
    println!("{:?}", ambil_dua(&mut b, '*'));
}`, '`pop` mengembalikan Option. `ok_or(err)` mengubah None menjadi `Err(err)` sehingga bisa langsung diteruskan dengan `?`. `ok_or_else(|| ...)` sama, tetapi error message baru dibuat bila memang dibutuhkan (lebih hemat bila membuat pesannya mahal).'),
      info('Banyak mesin virtual (JVM, WebAssembly, EVM) bekerja dengan stack persis seperti ini.'),
      gaya(['rs_rustfmt', 'rs_nama_tipe'], 'Rapikan dengan rustfmt; nama varian UpperCamelCase.'),
      ...ringkasan('Vec sebagai stack: push/pop.', 'Operand kanan diambil lebih dulu.', '`ok_or` + `?` untuk Option yang harus ada.', 'Validasi akhir: tepat satu simpul tersisa.'),
    ],
    panduan: [
      h('Bagian 1: parse_rpn'),
      contoh(['`"3 4 2 * +"`', 'pohon untuk 3 + (4 × 2)'], ['`"1 +"`', '`Err("operand kurang untuk +")`'], ['`"1 2"`', '`Err("ekspresi tidak lengkap")`'], ['`"2 x +"`', '`Err("token tidak dikenal: x")`']),
      langkah('Loop `split_whitespace()`.', "Token satu karakter `+ - * /`: pop kanan, pop kiri, push `Simpul::Operasi(c, Box::new(kiri), Box::new(kanan))`.", 'Selain itu coba `parse::<f64>()`; gagal → error token tidak dikenal.', 'Akhir: bila `tumpukan.len() != 1` error; selain itu pop satu-satunya simpul.'),
      h('Bagian 2: hitung'),
      contoh(['`"3 4 2 * +"`', '`Ok(11.0)`'], ['`"10 4 -"`', '`Ok(6.0)`'], ['`"1 0 /"`', '`Err("pembagian dengan nol")`']),
      langkah('Recursive: hitung kiri dan kanan dengan `?`, lalu match operator.'),
      h('Bagian 3: ke_infiks'),
      contoh(['`"3 4 2 * +"`', '`"(3 + (4 * 2))"`'], ['`"7.5 2 /"`', '`"(7.5 / 2)"`']),
    ],
    starter: R`enum Simpul {
    Angka(f64),
}

fn parse_rpn(teks: &str) -> Result<Simpul, String> {
    let x: f64 = teks.parse().unwrap();
    Ok(Simpul::Angka(x))
}

fn hitung(s: &Simpul) -> Result<f64, String> {
    todo!()
}

fn ke_infiks(s: &Simpul) -> String {
    todo!()
}
`,
    ref: R`enum Simpul {
    Angka(f64),
    Operasi(char, Box<Simpul>, Box<Simpul>),
}

fn parse_rpn(teks: &str) -> Result<Simpul, String> {
    let mut tumpukan: Vec<Simpul> = Vec::new();
    for token in teks.split_whitespace() {
        match token {
            "+" | "-" | "*" | "/" => {
                let c = token.chars().next().unwrap_or('+');
                let kurang = || format!("operand kurang untuk {c}");
                let kanan = tumpukan.pop().ok_or_else(kurang)?;
                let kiri = tumpukan.pop().ok_or_else(kurang)?;
                tumpukan.push(Simpul::Operasi(c, Box::new(kiri), Box::new(kanan)));
            }
            _ => {
                let x: f64 = token
                    .parse()
                    .map_err(|_| format!("token tidak dikenal: {token}"))?;
                tumpukan.push(Simpul::Angka(x));
            }
        }
    }
    if tumpukan.len() != 1 {
        return Err(String::from("ekspresi tidak lengkap"));
    }
    tumpukan
        .pop()
        .ok_or_else(|| String::from("ekspresi tidak lengkap"))
}

fn hitung(s: &Simpul) -> Result<f64, String> {
    match s {
        Simpul::Angka(x) => Ok(*x),
        Simpul::Operasi(c, kiri, kanan) => {
            let a = hitung(kiri)?;
            let b = hitung(kanan)?;
            match c {
                '+' => Ok(a + b),
                '-' => Ok(a - b),
                '*' => Ok(a * b),
                _ if b == 0.0 => Err(String::from("pembagian dengan nol")),
                _ => Ok(a / b),
            }
        }
    }
}

fn ke_infiks(s: &Simpul) -> String {
    match s {
        Simpul::Angka(x) if x.fract() == 0.0 => format!("{x:.0}"),
        Simpul::Angka(x) => x.to_string(),
        Simpul::Operasi(c, kiri, kanan) => {
            format!("({} {c} {})", ke_infiks(kiri), ke_infiks(kanan))
        }
    }
}
`,
    tests: R`fn nilai(t: &str) -> Result<f64, String> {
    hitung(&parse_rpn(t)?)
}

tes! {
    "Hitung ekspresi" => {
        assert_eq!(nilai("3 4 2 * +"), Ok(11.0)); assert_eq!(nilai("10 4 -"), Ok(6.0));
        assert_eq!(nilai("2 3 + 4 *"), Ok(20.0)); assert_eq!(nilai("7"), Ok(7.0));
    }
    "Error parsing" => {
        assert_eq!(parse_rpn("1 +").err(), Some(String::from("operand kurang untuk +")));
        assert_eq!(parse_rpn("1 2").err(), Some(String::from("ekspresi tidak lengkap")));
        assert_eq!(parse_rpn("").err(), Some(String::from("ekspresi tidak lengkap")));
        assert_eq!(parse_rpn("2 x +").err(), Some(String::from("token tidak dikenal: x")));
    }
    "Pembagian dengan nol" => { assert_eq!(nilai("1 0 /"), Err(String::from("pembagian dengan nol"))); }
    "Ke infiks" => {
        assert_eq!(ke_infiks(&parse_rpn("3 4 2 * +").unwrap()), "(3 + (4 * 2))");
        assert_eq!(ke_infiks(&parse_rpn("7.5 2 /").unwrap()), "(7.5 / 2)");
    }
}`,
  },
]);

