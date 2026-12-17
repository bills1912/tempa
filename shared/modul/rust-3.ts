/** Modul Belajar Rust — Level 2 (Dasar), modul 3: struct, enum, pattern matching, Option & Result. */
import { R, awas, contoh, gaya, h, info, kode, langkah, p, ringkasan, tabel, tujuan } from './penjelasan/bantu.ts';
import { modul } from './tipe.ts';

export const RS_TIPE = modul({
  id: 'rs-tipe', bahasa: 'rust', level: 2, track: 'fondasi',
  judul: 'Struct, enum & pattern matching',
  ringkas: 'Membuat tipe data sendiri: struct dan metode, enum yang membawa data, match yang wajib lengkap, Option untuk nilai yang mungkin kosong, Result dan operator ? untuk kegagalan.',
  ujian: [
    { tanya: 'Apa arti `&self` pada metode `fn ringkasan(&self) -> String`?', opsi: ['Metode mengambil kepemilikan struct sehingga habis dipakai', 'Meminjam struct untuk dibaca', 'Metode statis yang dipanggil tanpa objek sama sekali', 'Metode boleh mengubah isi field struct'], jawab: 1, alasan: '`&self` meminjam secara immutable. `&mut self` untuk mengubah, `self` untuk mengambil kepemilikan, dan fungsi tanpa self dipanggil dengan `Tipe::fungsi()`.' },
    { tanya: 'Bagaimana memanggil fungsi terkait (associated function) `baru` milik struct `Responden`?', opsi: ['`Responden.baru(...)`', '`Responden::baru(...)`', '`new Responden(...)`', '`baru::Responden(...)`'], jawab: 1, alasan: 'Fungsi tanpa `self` dipanggil dengan `::`. Rust tidak punya kata kunci `new`; nama `new`/`baru` hanya konvensi.' },
    { tanya: 'Apa yang terjadi bila `match` atas sebuah enum tidak menangani salah satu varian?', opsi: ['Varian itu diam-diam diabaikan saat program berjalan', 'Kompilasi gagal: match tidak lengkap', 'Program panic saat varian yang terlewat itu muncul', 'Compiler otomatis menambahkan cabang kosong untuknya'], jawab: 1, alasan: 'match wajib menangani semua kemungkinan. Tambahkan cabang yang hilang atau `_ =>` sebagai penangkap sisanya.' },
    { tanya: 'Tipe yang tepat untuk "nilai yang mungkin tidak ada" adalah…', opsi: ['`Option<T>`', '`Result<T, E>`', '`null`', '`Vec<T>` kosong'], jawab: 0, alasan: 'Rust tidak punya null. `Option<T>` bernilai `Some(nilai)` atau `None`, dan compiler memaksa kamu menangani keduanya.' },
    { tanya: 'Apa fungsi operator `?` pada `let n: u32 = teks.parse()?;` di dalam fungsi yang mengembalikan Result?', opsi: ['Mengabaikan error dan melanjutkan dengan nilai bawaan 0', 'Ok: ambil nilainya; Err: kembalikan ke pemanggil', 'Mengubah setiap error menjadi panic yang menghentikan program', 'Mencetak error ke layar lalu melanjutkan eksekusi'], jawab: 1, alasan: '`?` adalah singkatan match: Ok(v) menjadi v, Err(e) langsung `return Err(e.into())`.' },
    { tanya: '`Some(5).unwrap_or(0)` dan `None.unwrap_or(0)` menghasilkan…', opsi: ['5 dan 0', '5 dan panic', '0 dan 0', 'Some(5) dan None'], jawab: 0, alasan: '`unwrap_or` memberi nilai cadangan bila None, tanpa panic.' },
    { tanya: 'Kapan `unwrap()` boleh dipakai?', opsi: ['Di semua kode produksi agar kode tetap ringkas dan cepat', 'Di contoh, tes, atau saat nilai pasti ada', 'Hanya pada Result, karena Option tidak punya metode unwrap', 'Tidak pernah boleh, karena compiler selalu menolak unwrap'], jawab: 1, alasan: '`unwrap()` membuat program panic bila None/Err. Di kode produksi tangani kasus gagal dengan match, `?`, atau `unwrap_or`.' },
    { tanya: 'Varian enum mana yang membawa data bernama (seperti struct)?', kode: 'enum Status {\n    Belum,\n    Proses(u8),\n    Ditolak { alasan: String },\n}', opsi: ['`Belum`', '`Proses(u8)`', '`Ditolak { .. }`', 'Tidak ada, enum tidak bisa membawa data bernama'], jawab: 2, alasan: '`Proses(u8)` membawa data tanpa nama (tuple), `Ditolak { alasan }` membawa field bernama, `Belum` tidak membawa data.' },
    { tanya: 'Apa guna `#[derive(Debug, PartialEq)]` di atas struct?', opsi: ['Membuat struct lebih cepat karena dioptimalkan compiler', 'Bisa dicetak `{:?}` dan dibandingkan `==`', 'Membuat semua field struct menjadi pub dan bisa diakses', 'Menyalin struct otomatis setiap kali ditugaskan ke variabel'], jawab: 1, alasan: '`derive` menulis implementasi trait standar untukmu. Debug untuk `{:?}`, PartialEq untuk `==`/`assert_eq!`.' },
    { tanya: 'Pola `n @ 90..=100` dalam match artinya…', opsi: ['n dikalikan dengan setiap angka dari 90 sampai 100', 'Rentang 90–100, nilainya diikat ke n', 'Ambil elemen ke-90 sampai ke-100 dari koleksi n', 'Error sintaks karena @ hanya untuk alamat email'], jawab: 1, alasan: '`@` mengikat nilai yang cocok dengan pola ke nama variabel.' },
    { tanya: 'Apa hasil `"12a".parse::<u32>()`?', opsi: ['`Ok(12)`, sisa huruf diabaikan', '`Err(...)`', '`Some(12)` karena parse mengembalikan Option', 'panic dengan pesan invalid digit'], jawab: 1, alasan: 'parse mengembalikan Result. Teks yang bukan angka utuh menghasilkan Err, bukan panic.' },
    { tanya: 'Sintaks `Konfigurasi { tahun: 2026, ..Default::default() }` disebut…', opsi: ['Struct update syntax', 'Spread operator', 'Destrukturisasi', 'Shadowing'], jawab: 0, alasan: 'Field yang tidak ditulis diambil dari struct lain, di sini dari nilai Default.' },
  ],
}, [
  {
    id: 'rs-201-struct', minutes: 30,
    title: 'Struct & impl: tipe data buatan sendiri',
    kasus: 'Data responden survei punya nama, umur, dan kota. Daripada mengoper tiga variabel terpisah ke setiap fungsi, satukan dalam satu struct beserta perilakunya.',
    brief: ['Struct `Responden` dengan field `nama: String`, `umur: u32`, `kota: String`.', 'Fungsi terkait `Responden::baru(nama: &str, umur: u32, kota: &str) -> Self`.', "Metode `kategori(&self) -> &'static str`: `\"anak\"` (< 15), `\"produktif\"` (< 65), `\"lansia\"`.", 'Metode `ringkasan(&self) -> String` → `"Ani (34) - Sibolga"`.', 'Metode `ulang_tahun(&mut self)`: umur bertambah 1.'],
    hints: ['[[impl Responden { fn baru(...) -> Self { Self { nama: nama.to_string(), umur, kota: kota.to_string() } } }]]', 'Field init shorthand: tulis [[umur]] saja bila nama variabel sama dengan nama field.'],
    materi: [
      ...tujuan('Mendefinisikan struct dengan field bertipe.', 'Membuat instance struct dan mengakses field-nya.', 'Menulis blok `impl`: fungsi terkait (`Self::baru`) dan metode (`&self`, `&mut self`).', 'Memahami `Self` dan *field init shorthand*.'),
      h('Struct = cetakan data'),
      p('Struct mengelompokkan beberapa nilai yang saling berkaitan di bawah satu nama, mirip satu baris tabel atau satu formulir. Setiap field punya nama dan tipe.'),
      kode('Mendefinisikan dan membuat struct', R`struct Responden {
    nama: String,
    umur: u32,
    kota: String,
}

let ani = Responden {
    nama: String::from("Ani"),
    umur: 34,
    kota: String::from("Sibolga"),
};
println!("{} tinggal di {}", ani.nama, ani.kota);`),
      p('Untuk mengubah field, seluruh variabel harus `mut`: `let mut ani = ...; ani.umur += 1;`. Rust tidak mengizinkan hanya sebagian field yang mutable.'),
      h('impl: memberi perilaku'),
      kode('Fungsi terkait dan metode', R`impl Responden {
    fn baru(nama: &str, umur: u32, kota: &str) -> Self {
        Self {
            nama: nama.to_string(),
            umur,
            kota: kota.to_string(),
        }
    }

    fn sapa(&self) -> String {
        format!("Halo, {}", self.nama)
    }

    fn pindah(&mut self, kota_baru: &str) {
        self.kota = kota_baru.to_string();
    }
}

let mut r = Responden::baru("Ani", 34, "Sibolga");
r.pindah("Medan");`, '`Self` adalah nama lain untuk tipe yang sedang di-impl (di sini `Responden`). `umur,` adalah singkatan `umur: umur,`.'),
      tabel(['Parameter pertama', 'Artinya', 'Dipanggil dengan'], ['(tidak ada self)', 'fungsi terkait, seperti konstruktor', '`Responden::baru(...)`'], ['`&self`', 'meminjam untuk membaca', '`r.sapa()`'], ['`&mut self`', 'meminjam untuk mengubah', '`r.pindah("Medan")` (r harus mut)'], ['`self`', 'mengambil kepemilikan (struct habis dipakai)', '`r.selesai()`']),
      info('Rust tidak punya `class` dan pewarisan. Data (struct) dan perilaku (impl) ditulis terpisah, dan perilaku bersama antartipe dibagi lewat trait (modul Level 3).'),
      gaya(['rs_nama_tipe', 'rs_new_without_default'], 'Nama struct UpperCamelCase, field snake_case. Konvensi umum Rust menamai konstruktor `new`; di Tempa kita memakai nama Indonesia `baru` agar konsisten dengan bahasa materi.', R`struct data_responden {
    NamaLengkap: String,
}`, R`struct DataResponden {
    nama_lengkap: String,
}`),
      ...ringkasan('`struct Nama { field: Tipe }` lalu `Nama { field: nilai }`.', '`impl Nama { ... }` berisi fungsi terkait dan metode.', '`&self` baca, `&mut self` ubah, `Self` = tipe itu sendiri.'),
    ],
    panduan: [
      h('Bagian 1: struct dan konstruktor'),
      langkah('Tulis `struct Responden` dengan tiga field sesuai brief.', 'Di `impl Responden`, tulis `fn baru(nama: &str, umur: u32, kota: &str) -> Self`.', 'Ubah `&str` menjadi `String` dengan `.to_string()` saat mengisi field.'),
      h('Bagian 2: kategori dan ringkasan'),
      contoh(['`Responden::baru("Ani", 34, "Sibolga").ringkasan()`', '`"Ani (34) - Sibolga"`'], ['umur 70', '`kategori()` = `"lansia"`']),
      langkah('`kategori` memakai `self.umur` dalam rantai if.', '`ringkasan` memakai `format!("{} ({}) - {}", self.nama, self.umur, self.kota)`.'),
      h('Bagian 3: ulang_tahun'),
      langkah('`fn ulang_tahun(&mut self) { self.umur += 1; }`.'),
      awas('Tes membuat `let mut r = ...` lalu memanggil `r.ulang_tahun()`. Bila kamu menulis `&self`, compiler menolak `self.umur += 1`.'),
    ],
    starter: R`struct Responden {
    nama: String,
}

impl Responden {
    fn baru(nama: &str, umur: u32, kota: &str) -> Self {
        todo!()
    }
}
`,
    ref: R`struct Responden {
    nama: String,
    umur: u32,
    kota: String,
}

impl Responden {
    fn baru(nama: &str, umur: u32, kota: &str) -> Self {
        Self {
            nama: nama.to_string(),
            umur,
            kota: kota.to_string(),
        }
    }

    fn kategori(&self) -> &'static str {
        if self.umur < 15 {
            "anak"
        } else if self.umur < 65 {
            "produktif"
        } else {
            "lansia"
        }
    }

    fn ringkasan(&self) -> String {
        format!("{} ({}) - {}", self.nama, self.umur, self.kota)
    }

    fn ulang_tahun(&mut self) {
        self.umur += 1;
    }
}
`,
    tests: R`tes! {
    "Konstruktor mengisi field" => { let r = Responden::baru("Ani", 34, "Sibolga"); assert_eq!((r.nama.as_str(), r.umur, r.kota.as_str()), ("Ani", 34, "Sibolga")); }
    "Kategori" => {
        assert_eq!(Responden::baru("A", 14, "X").kategori(), "anak");
        assert_eq!(Responden::baru("B", 64, "X").kategori(), "produktif");
        assert_eq!(Responden::baru("C", 65, "X").kategori(), "lansia");
    }
    "Ringkasan" => { assert_eq!(Responden::baru("Ani", 34, "Sibolga").ringkasan(), "Ani (34) - Sibolga"); }
    "Ulang tahun mengubah umur" => { let mut r = Responden::baru("Ani", 64, "Sibolga"); r.ulang_tahun(); assert_eq!(r.umur, 65); assert_eq!(r.kategori(), "lansia"); }
}`,
  },
  {
    id: 'rs-202-derive', minutes: 28,
    title: 'Tuple struct, derive & struct update',
    kasus: 'Titik lokasi sampling disimpan sebagai pasangan koordinat, dan konfigurasi survei punya banyak nilai bawaan yang jarang diubah. Kamu juga ingin struct bisa dicetak dan dibandingkan di tes tanpa menulis kode tambahan.',
    brief: ['Tuple struct `Koordinat(f64, f64)` (x, y) dengan metode `jarak(&self, lain: &Koordinat) -> f64` (Euclidean).', 'Struct `Konfigurasi { tahun: u32, provinsi: String, aktif: bool, sampel: u32 }` dengan `#[derive(Debug, Clone, PartialEq)]`.', 'Implementasi `Default` untuk Konfigurasi: tahun 2026, provinsi `"Sumatera Utara"`, aktif true, sampel 100.', '`konfigurasi_untuk(provinsi: &str) -> Konfigurasi`: sama dengan bawaan kecuali provinsinya, memakai struct update syntax.'],
    hints: ['[[((self.0 - lain.0).powi(2) + (self.1 - lain.1).powi(2)).sqrt()]]', '[[impl Default for Konfigurasi { fn default() -> Self { ... } }]]', '[[Konfigurasi { provinsi: provinsi.to_string(), ..Default::default() }]]'],
    materi: [
      ...tujuan('Membuat tuple struct untuk tipe sederhana yang bermakna.', 'Memakai `#[derive(...)]` untuk Debug, Clone, PartialEq.', 'Mengimplementasikan trait `Default`.', 'Memakai struct update syntax `..`.'),
      h('Tuple struct: tipe bernama tanpa nama field'),
      kode('Tipe kecil yang jelas maksudnya', R`struct Meter(f64);
struct Koordinat(f64, f64);

let tinggi = Meter(1.62);
let titik = Koordinat(98.77, 1.74);
println!("{}", titik.0);`, 'Mengapa tidak `f64` saja? Karena `Meter` dan `Kilogram` jadi tipe berbeda, sehingga compiler menolak bila kamu tidak sengaja menjumlahkan tinggi dengan berat. Pola ini disebut *newtype*.'),
      h('derive: kode standar ditulis otomatis'),
      kode('Mencetak dan membandingkan', R`#[derive(Debug, Clone, PartialEq)]
struct Titik {
    x: i32,
    y: i32,
}

let a = Titik { x: 1, y: 2 };
let b = a.clone();
println!("{a:?}");
assert_eq!(a, b);`, '`{:?}` mencetak bentuk Debug: `Titik { x: 1, y: 2 }`. `{:#?}` mencetak versi rapi beberapa baris.'),
      tabel(['Trait', 'Memberi kemampuan'], ['`Debug`', 'dicetak dengan `{:?}` (wajib untuk `assert_eq!`)'], ['`Clone`', '`.clone()`'], ['`Copy`', 'disalin otomatis (hanya bila semua field Copy)'], ['`PartialEq` / `Eq`', '`==` dan `!=`'], ['`PartialOrd` / `Ord`', '`<`, `>`, mengurutkan'], ['`Hash`', 'dipakai sebagai kunci HashMap'], ['`Default`', '`Tipe::default()`']),
      h('Default dan struct update'),
      kode('Nilai bawaan', R`impl Default for Konfigurasi {
    fn default() -> Self {
        Self {
            tahun: 2026,
            provinsi: String::from("Sumatera Utara"),
            aktif: true,
            sampel: 100,
        }
    }
}

let k = Konfigurasi {
    sampel: 250,
    ..Default::default()
};`, '`..Default::default()` mengisi field sisanya dari nilai bawaan. `Default` bisa juga di-derive bila nilai bawaan setiap field cukup (0, false, string kosong).'),
      gaya(['rs_new_without_default', 'rs_koma'], 'Bila tipe punya "nilai bawaan" yang masuk akal, implementasikan `Default`. Daftar field yang ditulis beberapa baris diakhiri koma.'),
      ...ringkasan('Tuple struct `struct Nama(T1, T2);` akses `.0`, `.1`.', '`#[derive(Debug, Clone, PartialEq)]` hampir selalu berguna.', '`impl Default` + `..Default::default()` untuk konfigurasi.'),
    ],
    panduan: [
      h('Bagian 1: Koordinat'),
      contoh(['`Koordinat(0.0, 0.0).jarak(&Koordinat(3.0, 4.0))`', '`5.0`']),
      langkah('`struct Koordinat(f64, f64);`', 'Di impl: selisih x = `self.0 - lain.0`, selisih y = `self.1 - lain.1`.', 'Jarak = akar dari jumlah kuadrat: `(dx * dx + dy * dy).sqrt()`.'),
      h('Bagian 2: Konfigurasi & Default'),
      langkah('Tulis `#[derive(Debug, Clone, PartialEq)]` tepat di atas struct.', 'Tulis `impl Default for Konfigurasi` dengan nilai dari brief.'),
      h('Bagian 3: konfigurasi_untuk'),
      contoh(['`konfigurasi_untuk("Aceh")`', 'sama dengan bawaan, tetapi provinsi `"Aceh"`']),
      langkah('`Konfigurasi { provinsi: provinsi.to_string(), ..Default::default() }`.'),
      awas('Tes memakai `assert_eq!` atas dua Konfigurasi, sehingga `Debug` dan `PartialEq` wajib di-derive.'),
    ],
    starter: R`struct Koordinat(f64, f64);

struct Konfigurasi {
    tahun: u32,
    provinsi: String,
    aktif: bool,
    sampel: u32,
}

fn konfigurasi_untuk(provinsi: &str) -> Konfigurasi {
    todo!()
}
`,
    ref: R`struct Koordinat(f64, f64);

impl Koordinat {
    fn jarak(&self, lain: &Koordinat) -> f64 {
        let dx = self.0 - lain.0;
        let dy = self.1 - lain.1;
        (dx * dx + dy * dy).sqrt()
    }
}

#[derive(Debug, Clone, PartialEq)]
struct Konfigurasi {
    tahun: u32,
    provinsi: String,
    aktif: bool,
    sampel: u32,
}

impl Default for Konfigurasi {
    fn default() -> Self {
        Self {
            tahun: 2026,
            provinsi: String::from("Sumatera Utara"),
            aktif: true,
            sampel: 100,
        }
    }
}

fn konfigurasi_untuk(provinsi: &str) -> Konfigurasi {
    Konfigurasi {
        provinsi: provinsi.to_string(),
        ..Default::default()
    }
}
`,
    tests: R`tes! {
    "Jarak koordinat" => { assert!(tempa::dekat(Koordinat(0.0, 0.0).jarak(&Koordinat(3.0, 4.0)), 5.0)); assert!(tempa::dekat(Koordinat(1.0, 1.0).jarak(&Koordinat(1.0, 1.0)), 0.0)); }
    "Nilai bawaan" => {
        let k = Konfigurasi::default();
        assert_eq!(k, Konfigurasi { tahun: 2026, provinsi: String::from("Sumatera Utara"), aktif: true, sampel: 100 });
    }
    "Struct update" => {
        let k = konfigurasi_untuk("Aceh");
        assert_eq!(k.provinsi, "Aceh");
        assert_eq!(k, Konfigurasi { provinsi: String::from("Aceh"), ..Konfigurasi::default() });
    }
    "Clone & Debug" => { let k = Konfigurasi::default(); let s = k.clone(); assert_eq!(format!("{s:?}").starts_with("Konfigurasi"), true); }
}`,
  },
  {
    id: 'rs-203-enum', minutes: 30,
    title: 'Enum & match',
    kasus: 'Setiap dokumen sensus punya status: belum dicacah, sedang diproses dengan persentase tertentu, selesai, atau ditolak dengan alasan. Enum memodelkan "salah satu dari beberapa kemungkinan" dengan tepat.',
    brief: ['Enum `Status` dengan varian `Belum`, `Proses(u8)` (persen), `Selesai`, `Ditolak { alasan: String }`; derive Debug & PartialEq.', 'Metode `label(&self) -> String`: `"Belum dicacah"`, `"Proses 40%"`, `"Selesai"`, `"Ditolak: <alasan>"`.', 'Metode `persen(&self) -> u8`: Belum 0, Proses(p) p, Selesai 100, Ditolak 0.', 'Metode `bisa_diedit(&self) -> bool`: true hanya untuk Belum dan Proses (gunakan `matches!`).'],
    hints: ['[[match self { Status::Belum => ..., Status::Proses(p) => format!("Proses {p}%"), ... }]]', '[[Status::Ditolak { alasan } => format!("Ditolak: {alasan}")]]', '[[matches!(self, Status::Belum | Status::Proses(_))]]'],
    materi: [
      ...tujuan('Mendefinisikan enum dengan varian tanpa data, data tuple, dan data bernama.', 'Memakai `match` untuk menangani setiap varian.', 'Memahami bahwa match wajib lengkap (*exhaustive*).', 'Memakai `matches!` dan pola `_`.'),
      h('Enum: salah satu dari beberapa kemungkinan'),
      p('Struct berkata "data ini punya A **dan** B **dan** C". Enum berkata "data ini adalah A **atau** B **atau** C". Bedanya dengan enum di banyak bahasa lain: setiap varian Rust boleh membawa data yang berbeda.'),
      kode('Varian dengan data', R`enum Status {
    Belum,
    Proses(u8),
    Selesai,
    Ditolak { alasan: String },
}

let s = Status::Proses(40);
let t = Status::Ditolak { alasan: String::from("alamat tidak ditemukan") };`),
      h('match: switch yang tidak bisa lupa'),
      kode('Menangani setiap varian', R`fn ikon(s: &Status) -> &'static str {
    match s {
        Status::Belum => "○",
        Status::Proses(p) if *p >= 50 => "◑",
        Status::Proses(_) => "◔",
        Status::Selesai => "●",
        Status::Ditolak { .. } => "✕",
    }
}`, 'Setiap baris `pola => hasil`. `Status::Proses(p)` mengambil data persen ke variabel `p`. `if *p >= 50` adalah *guard* (syarat tambahan). `_` = abaikan nilai, `..` = abaikan sisa field.'),
      p('Bila suatu hari kamu menambah varian `Dibatalkan`, **setiap** match yang belum menanganinya akan gagal dikompilasi. Compiler menunjukkan semua tempat yang perlu diperbarui. Inilah alasan enum + match sangat disukai untuk memodelkan status.'),
      h('Pola ringkas'),
      tabel(['Kebutuhan', 'Cara'], ['cek satu varian, bool', '`matches!(s, Status::Selesai)`'], ['tangani satu varian saja', '`if let Status::Proses(p) = s { ... }`'], ['varian lain disatukan', '`_ => ...` di akhir match'], ['beberapa varian satu cabang', '`Status::Belum | Status::Selesai => ...`']),
      info('Di dalam `impl Status`, kamu bisa menulis `Self::Belum` sebagai pengganti `Status::Belum`.'),
      gaya(['rs_nama_tipe'], 'Nama enum dan variannya UpperCamelCase.', R`enum status_dokumen {
    BELUM,
    sedang_proses(u8),
}`, R`enum StatusDokumen {
    Belum,
    SedangProses(u8),
}`),
      ...ringkasan('Enum = salah satu dari beberapa varian; varian boleh membawa data.', '`match` wajib lengkap; gunakan pola, guard `if`, `_`, `..`.', '`matches!` untuk cek bool, `if let` untuk satu varian.'),
    ],
    panduan: [
      h('Bagian 1: enum'),
      langkah('Tulis `#[derive(Debug, PartialEq)]` lalu `enum Status { ... }` dengan empat varian.'),
      h('Bagian 2: label'),
      contoh(['`Status::Belum`', '`"Belum dicacah"`'], ['`Status::Proses(40)`', '`"Proses 40%"`'], ['`Status::Ditolak { alasan: "rumah kosong" }`', '`"Ditolak: rumah kosong"`']),
      langkah('`match self { ... }` dengan empat cabang, setiap cabang menghasilkan `String`.', 'Untuk teks tetap pakai `String::from(...)`, untuk teks berisi data pakai `format!`.'),
      h('Bagian 3: persen'),
      contoh(['`Proses(75)`', '`75`'], ['`Selesai`', '`100`']),
      langkah('Match lagi; untuk `Proses(p)` kembalikan `*p` (p adalah referensi karena kita match atas `&self`).'),
      h('Bagian 4: bisa_diedit'),
      langkah('`matches!(self, Status::Belum | Status::Proses(_))`.'),
    ],
    starter: R`enum Status {
    Belum,
    Selesai,
}

impl Status {
    fn label(&self) -> String {
        match self {
            Status::Belum => String::from("Belum dicacah"),
        }
    }
}
`,
    ref: R`#[derive(Debug, PartialEq)]
enum Status {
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

    fn persen(&self) -> u8 {
        match self {
            Status::Proses(p) => *p,
            Status::Selesai => 100,
            Status::Belum | Status::Ditolak { .. } => 0,
        }
    }

    fn bisa_diedit(&self) -> bool {
        matches!(self, Status::Belum | Status::Proses(_))
    }
}
`,
    tests: R`tes! {
    "Label setiap varian" => {
        assert_eq!(Status::Belum.label(), "Belum dicacah");
        assert_eq!(Status::Proses(40).label(), "Proses 40%");
        assert_eq!(Status::Selesai.label(), "Selesai");
        assert_eq!(Status::Ditolak { alasan: String::from("rumah kosong") }.label(), "Ditolak: rumah kosong");
    }
    "Persen" => {
        assert_eq!(Status::Proses(75).persen(), 75); assert_eq!(Status::Selesai.persen(), 100);
        assert_eq!(Status::Belum.persen(), 0); assert_eq!(Status::Ditolak { alasan: String::new() }.persen(), 0);
    }
    "Bisa diedit" => {
        assert!(Status::Belum.bisa_diedit() && Status::Proses(10).bisa_diedit());
        assert!(!Status::Selesai.bisa_diedit() && !Status::Ditolak { alasan: String::new() }.bisa_diedit());
    }
}`,
  },
  {
    id: 'rs-204-option', minutes: 30,
    title: 'Option: nilai yang mungkin tidak ada',
    kasus: 'Mencari umur responden berdasarkan nama bisa gagal (nama tidak ada). Membagi bisa gagal (penyebut nol). Kolom kota boleh kosong. Rust tidak punya `null`; semua kemungkinan "kosong" ditulis jelas dengan Option.',
    brief: ['`cari_umur(data: &[(&str, u32)], nama: &str) -> Option<u32>`.', '`bagi(a: f64, b: f64) -> Option<f64>`: None bila b = 0.', '`umur_atau_nol(data: &[(&str, u32)], nama: &str) -> u32`: memakai `cari_umur` + `unwrap_or`.', "`huruf_kota(kota: Option<&str>) -> char`: huruf pertama kota dalam huruf besar; `'-'` bila kota None atau teks kosong."],
    hints: ['[[for &(n, u) in data { if n == nama { return Some(u); } } None]]', 'Atau: [[data.iter().find(|(n, _)| *n == nama).map(|&(_, u)| u)]]', "[[kota.and_then(|k| k.chars().next()).map(|c| c.to_ascii_uppercase()).unwrap_or('-')]]"],
    materi: [
      ...tujuan('Memahami mengapa Rust tidak punya null.', 'Mengembalikan `Some(nilai)` atau `None`.', 'Membuka Option dengan `match`, `if let`, `unwrap_or`, `map`, `and_then`.', 'Mengetahui bahaya `unwrap()`.'),
      h('Kesalahan miliaran dolar'),
      p('Penemu konsep null, Tony Hoare, menyebutnya *"my billion-dollar mistake"*: di banyak bahasa, nilai apa pun bisa diam-diam null dan program crash saat dipakai. Rust memisahkan secara tegas: `u32` **pasti** berisi angka. Bila angka mungkin tidak ada, tipenya `Option<u32>`, dan compiler memaksa kamu menangani kasus kosong sebelum memakai angkanya.'),
      kode('Definisi Option di pustaka standar', R`enum Option<T> {
    Some(T),
    None,
}`, 'Option hanyalah enum biasa dengan dua varian. `T` adalah tipe generik: bisa `Option<u32>`, `Option<String>`, dan seterusnya.'),
      h('Cara membuka Option'),
      tabel(['Cara', 'Contoh', 'Perilaku saat None'], ['match', '`match x { Some(v) => v, None => 0 }`', 'kamu tentukan'], ['if let', '`if let Some(v) = x { ... }`', 'blok dilewati'], ['unwrap_or', '`x.unwrap_or(0)`', 'pakai nilai cadangan'], ['unwrap_or_default', '`x.unwrap_or_default()`', 'nilai Default (0, "")'], ['map', '`x.map(|v| v * 2)`', 'tetap None'], ['and_then', '`x.and_then(|v| cari(v))`', 'tetap None; dipakai bila fungsi berikutnya juga mengembalikan Option'], ['unwrap', '`x.unwrap()`', '**panic**']),
      kode('Rangkaian Option', R`let kota: Option<&str> = Some("sibolga");
let huruf = kota
    .and_then(|k| k.chars().next())
    .map(|c| c.to_ascii_uppercase())
    .unwrap_or('-');`, 'Dibaca: bila ada kota, ambil huruf pertamanya (bisa gagal bila teks kosong), lalu jadikan huruf besar, dan bila di salah satu langkah kosong, pakai tanda `-`.'),
      h('Closure singkat'),
      p('`|k| k.chars().next()` adalah **closure**: fungsi kecil tanpa nama. Parameternya di antara `| |`, badannya setelahnya. Closure dibahas lebih dalam di modul Iterator; untuk sekarang anggap sebagai "fungsi sekali pakai".'),
      gaya(['rs_unwrap'], 'Hindari `unwrap()` pada data yang mungkin kosong. Tangani kasus None secara eksplisit.', R`let umur = cari_umur(&data, "Budi").unwrap();`, R`let umur = cari_umur(&data, "Budi").unwrap_or(0);`),
      ...ringkasan('`Option<T>` = `Some(T)` atau `None`; Rust tidak punya null.', 'Kembalikan `Some(...)` / `None` dari fungsi pencarian.', '`unwrap_or`, `map`, `and_then`, `if let` untuk membuka dengan aman.'),
    ],
    panduan: [
      h('Fungsi 1: cari_umur'),
      contoh(['data `[("Ani", 34), ("Budi", 41)]`, nama `"Budi"`', '`Some(41)`'], ['nama `"Cici"`', '`None`']),
      langkah('Telusuri `for &(n, u) in data` (pola `&(n, u)` membongkar referensi tuple).', 'Bila `n == nama`, `return Some(u);`.', 'Setelah loop selesai tanpa ketemu, kembalikan `None`.'),
      h('Fungsi 2: bagi'),
      contoh(['`(10.0, 4.0)`', '`Some(2.5)`'], ['`(1.0, 0.0)`', '`None`']),
      langkah('Bila `b == 0.0` kembalikan None, selain itu `Some(a / b)`.'),
      h('Fungsi 3: umur_atau_nol'),
      langkah('Panggil `cari_umur(data, nama)` lalu `.unwrap_or(0)`.'),
      h('Fungsi 4: huruf_kota'),
      contoh(['`Some("sibolga")`', "`'S'`"], ['`Some("")`', "`'-'`"], ['`None`', "`'-'`"]),
      langkah('Pakai `and_then` untuk mengambil huruf pertama, `map` untuk huruf besar, `unwrap_or` untuk cadangan.'),
    ],
    starter: R`fn cari_umur(data: &[(&str, u32)], nama: &str) -> Option<u32> {
    todo!()
}

fn bagi(a: f64, b: f64) -> Option<f64> {
    Some(a / b)
}

fn umur_atau_nol(data: &[(&str, u32)], nama: &str) -> u32 {
    cari_umur(data, nama).unwrap()
}

fn huruf_kota(kota: Option<&str>) -> char {
    todo!()
}
`,
    ref: R`fn cari_umur(data: &[(&str, u32)], nama: &str) -> Option<u32> {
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

fn umur_atau_nol(data: &[(&str, u32)], nama: &str) -> u32 {
    cari_umur(data, nama).unwrap_or(0)
}

fn huruf_kota(kota: Option<&str>) -> char {
    kota.and_then(|k| k.chars().next())
        .map(|c| c.to_ascii_uppercase())
        .unwrap_or('-')
}
`,
    tests: R`tes! {
    "Cari umur" => {
        let data = [("Ani", 34), ("Budi", 41)];
        assert_eq!(cari_umur(&data, "Budi"), Some(41));
        assert_eq!(cari_umur(&data, "Cici"), None);
    }
    "Bagi aman" => { assert_eq!(bagi(10.0, 4.0), Some(2.5)); assert_eq!(bagi(1.0, 0.0), None); }
    "Umur atau nol" => { let data = [("Ani", 34)]; assert_eq!(umur_atau_nol(&data, "Ani"), 34); assert_eq!(umur_atau_nol(&data, "X"), 0); }
    "Huruf kota" => { assert_eq!(huruf_kota(Some("sibolga")), 'S'); assert_eq!(huruf_kota(Some("")), '-'); assert_eq!(huruf_kota(None), '-'); }
}`,
  },
  {
    id: 'rs-205-result', minutes: 32,
    title: 'Result & operator ?',
    kasus: 'Isian umur dari formulir bisa berupa teks acak, angka negatif, atau umur 300 tahun. Fungsi yang membacanya harus bisa gagal dengan pesan yang jelas, dan fungsi yang memproses banyak isian harus berhenti di kesalahan pertama.',
    brief: ['`parse_umur(s: &str) -> Result<u32, String>`: buang spasi; bukan angka → `Err("bukan angka: <s>")` (s setelah trim); di atas 120 → `Err("umur tidak wajar: <n>")`.', '`jumlah_umur(daftar: &[&str]) -> Result<u32, String>`: jumlahkan semua, berhenti di error pertama memakai `?`.', '`rata_umur(daftar: &[&str]) -> Result<f64, String>`: rata-rata; daftar kosong → `Err("daftar kosong")`.'],
    hints: ['[[let n: u32 = s.parse().map_err(|_| format!("bukan angka: {s}"))?;]]', '[[for t in daftar { total += parse_umur(t)?; }]]'],
    materi: [
      ...tujuan('Membedakan Option (bisa kosong) dan Result (bisa gagal dengan alasan).', 'Mengembalikan `Ok(nilai)` dan `Err(pesan)`.', 'Memakai `?` untuk meneruskan error.', 'Mengubah jenis error dengan `map_err`.'),
      h('Result: berhasil atau gagal, dengan alasan'),
      kode('Definisi', R`enum Result<T, E> {
    Ok(T),
    Err(E),
}`, '`T` = tipe hasil bila berhasil, `E` = tipe error bila gagal. Di pelajaran ini E berupa `String` agar sederhana; di Level 3 kamu membuat tipe error sendiri.'),
      p('Rust tidak memakai *exception* yang "melompat" keluar fungsi tanpa terlihat. Fungsi yang bisa gagal menyatakannya di tipe kembaliannya, sehingga pemanggil **tahu** dan **wajib** menanganinya.'),
      kode('parse mengembalikan Result', R`let a: Result<u32, _> = "42".parse();
let b: Result<u32, _> = "4x2".parse();`, '`a` = `Ok(42)`, `b` = `Err(ParseIntError { kind: InvalidDigit })`.'),
      h('Operator ?'),
      kode('Tanpa ? vs dengan ?', R`fn dua_kali(s: &str) -> Result<u32, String> {
    let n = match s.parse::<u32>() {
        Ok(v) => v,
        Err(_) => return Err(String::from("bukan angka")),
    };
    Ok(n * 2)
}

fn dua_kali_ringkas(s: &str) -> Result<u32, String> {
    let n: u32 = s.parse().map_err(|_| String::from("bukan angka"))?;
    Ok(n * 2)
}`, '`?` di akhir ekspresi: bila Ok, ambil nilainya; bila Err, langsung `return Err(...)` dari fungsi. `?` hanya boleh dipakai di fungsi yang juga mengembalikan Result (atau Option).'),
      p('`map_err` mengubah jenis error: di sini `ParseIntError` diubah menjadi `String` agar cocok dengan tipe error fungsi kita.'),
      tabel(['Situasi', 'Pilih'], ['nilai mungkin tidak ada, tanpa perlu alasan', '`Option<T>`'], ['operasi bisa gagal dan pemanggil perlu tahu alasannya', '`Result<T, E>`'], ['keadaan mustahil / bug program', '`panic!` (misalnya lewat `unreachable!`)']),
      gaya(['rs_unwrap'], 'Di kode produksi, teruskan error dengan `?` daripada `unwrap()` yang menghentikan program.', R`let umur: u32 = teks.parse().unwrap();`, R`let umur: u32 = teks.parse().map_err(|e| format!("{e}"))?;`),
      ...ringkasan('`Result<T, E>` = `Ok(T)` atau `Err(E)`.', '`?` meneruskan Err ke pemanggil secara otomatis.', '`map_err` mengubah tipe error.', 'Pesan error yang baik menyertakan nilai yang bermasalah.'),
    ],
    panduan: [
      h('Fungsi 1: parse_umur'),
      contoh(['`" 34 "`', '`Ok(34)`'], ['`"tiga"`', '`Err("bukan angka: tiga")`'], ['`"130"`', '`Err("umur tidak wajar: 130")`'], ['`"-5"`', '`Err("bukan angka: -5")` (u32 tidak bisa negatif)']),
      langkah('`let s = s.trim();` (shadowing).', '`let n: u32 = s.parse().map_err(|_| format!("bukan angka: {s}"))?;`', 'Bila `n > 120`, `return Err(format!("umur tidak wajar: {n}"));`.', 'Kembalikan `Ok(n)`.'),
      h('Fungsi 2: jumlah_umur'),
      contoh(['`["10", "20", "5"]`', '`Ok(35)`'], ['`["10", "x", "200"]`', '`Err("bukan angka: x")` (error pertama)']),
      langkah('`let mut total = 0;`', '`for t in daftar { total += parse_umur(t)?; }`', '`Ok(total)`.'),
      h('Fungsi 3: rata_umur'),
      contoh(['`["10", "20"]`', '`Ok(15.0)`'], ['`[]`', '`Err("daftar kosong")`']),
      langkah('Cek kosong dulu dengan `is_empty()`.', 'Pakai `jumlah_umur(daftar)?` lalu bagi dengan panjang (keduanya diubah ke f64).'),
    ],
    starter: R`fn parse_umur(s: &str) -> Result<u32, String> {
    Ok(s.parse().unwrap())
}

fn jumlah_umur(daftar: &[&str]) -> Result<u32, String> {
    todo!()
}

fn rata_umur(daftar: &[&str]) -> Result<f64, String> {
    todo!()
}
`,
    ref: R`fn parse_umur(s: &str) -> Result<u32, String> {
    let s = s.trim();
    let n: u32 = s.parse().map_err(|_| format!("bukan angka: {s}"))?;
    if n > 120 {
        return Err(format!("umur tidak wajar: {n}"));
    }
    Ok(n)
}

fn jumlah_umur(daftar: &[&str]) -> Result<u32, String> {
    let mut total = 0;
    for t in daftar {
        total += parse_umur(t)?;
    }
    Ok(total)
}

fn rata_umur(daftar: &[&str]) -> Result<f64, String> {
    if daftar.is_empty() {
        return Err(String::from("daftar kosong"));
    }
    Ok(jumlah_umur(daftar)? as f64 / daftar.len() as f64)
}
`,
    tests: R`tes! {
    "Parse umur valid" => { assert_eq!(parse_umur(" 34 "), Ok(34)); assert_eq!(parse_umur("0"), Ok(0)); }
    "Parse umur gagal" => {
        assert_eq!(parse_umur("tiga"), Err(String::from("bukan angka: tiga")));
        assert_eq!(parse_umur("-5"), Err(String::from("bukan angka: -5")));
        assert_eq!(parse_umur("130"), Err(String::from("umur tidak wajar: 130")));
    }
    "Jumlah berhenti di error pertama" => {
        assert_eq!(jumlah_umur(&["10", "20", "5"]), Ok(35));
        assert_eq!(jumlah_umur(&["10", "x", "200"]), Err(String::from("bukan angka: x")));
    }
    "Rata-rata" => { assert_eq!(rata_umur(&["10", "20"]), Ok(15.0)); assert_eq!(rata_umur(&[]), Err(String::from("daftar kosong"))); }
}`,
  },
  {
    id: 'rs-206-pola', minutes: 28,
    title: 'Pattern matching lanjutan',
    kasus: 'Konversi nilai ke huruf mutu, menentukan kuadran sebuah titik, dan meringkas deret data sesuai panjangnya. Ketiganya jauh lebih rapi dengan pola match ketimbang if bertingkat.',
    brief: ["`huruf_mutu(nilai: u8) -> char`: 85–100 `'A'`, 70–84 `'B'`, 55–69 `'C'`, 40–54 `'D'`, 0–39 `'E'`; di atas 100 `'?'`. Gunakan pola rentang.", "`kuadran(x: i32, y: i32) -> &'static str`: `\"pusat\"`, `\"sumbu\"` (salah satu 0), `\"I\"`, `\"II\"`, `\"III\"`, `\"IV\"`. Gunakan match atas tuple + guard.", '`ringkas(v: &[i32]) -> String`: `[]` → `"kosong"`, `[a]` → `"satu: a"`, `[a, b]` → `"dua: a, b"`, lebih panjang → `"a sampai z (n data)"`. Gunakan pola slice.'],
    hints: ["[[match nilai { 85..=100 => 'A', ... }]]", '[[match (x, y) { (0, 0) => "pusat", (0, _) | (_, 0) => "sumbu", (x, y) if x > 0 && y > 0 => "I", ... }]]', '[[[pertama, .., terakhir] => ...]]'],
    materi: [
      ...tujuan('Memakai pola rentang `a..=b`.', 'Mencocokkan tuple dan memakai guard `if`.', 'Mengikat nilai dengan `@`.', 'Memakai pola slice `[a, b]`, `[pertama, .., terakhir]`.'),
      h('Pola itu bentuk, bukan hanya nilai'),
      p('Pola match tidak terbatas pada nilai tunggal. Ia bisa mencocokkan rentang, beberapa alternatif, bentuk tuple, isi struct, bahkan panjang slice. Compiler tetap memeriksa bahwa semua kemungkinan tertangani.'),
      tabel(['Pola', 'Cocok dengan'], ['`5`', 'nilai 5'], ['`1 | 2 | 3`', 'salah satu'], ['`10..=19`', 'rentang inklusif'], ['`(0, y)`', 'tuple dengan elemen pertama 0; y diikat'], ['`n @ 1..=9`', 'rentang, lalu nilainya disimpan ke n'], ['`Some(x) if x > 0`', 'pola + syarat (guard)'], ['`[]`, `[a]`, `[a, b]`', 'slice dengan panjang tertentu'], ['`[a, .., z]`', 'slice minimal 2 elemen; ambil pertama & terakhir'], ['`_`', 'apa saja']),
      kode('Contoh gabungan', R`fn jenis(umur: u32) -> String {
    match umur {
        0 => String::from("bayi baru lahir"),
        n @ 1..=4 => format!("balita {n} tahun"),
        5..=17 => String::from("anak/remaja"),
        _ => String::from("dewasa"),
    }
}`),
      kode('Pola slice', R`match data.as_slice() {
    [] => println!("kosong"),
    [x] => println!("hanya {x}"),
    [pertama, .., terakhir] => println!("{pertama} … {terakhir}"),
}`, 'Untuk `&[i32]`, pola slice langsung dipakai. Untuk Vec, ubah dulu dengan `.as_slice()` atau `&v[..]`.'),
      awas('Urutan cabang penting: cabang pertama yang cocok yang dipakai. Taruh pola spesifik sebelum pola umum, dan `_` paling akhir. Compiler memperingatkan cabang yang tidak akan pernah tercapai (*unreachable pattern*).'),
      gaya(['rs_manual_range'], 'Rentang di pola match lebih jelas daripada rantai perbandingan.', R`if n >= 85 && n <= 100 { 'A' } else if n >= 70 && n <= 84 { 'B' } else { 'C' }`, R`match n {
    85..=100 => 'A',
    70..=84 => 'B',
    _ => 'C',
}`),
      ...ringkasan('Pola bisa berupa rentang, alternatif, tuple, struct, slice.', 'Guard `if` menambahkan syarat; `@` mengikat nilai.', 'Pola spesifik dulu, `_` terakhir.'),
    ],
    panduan: [
      h('Fungsi 1: huruf_mutu'),
      contoh(['`100`, `85`', "`'A'`"], ['`84`', "`'B'`"], ['`39`', "`'E'`"], ['`101`', "`'?'`"]),
      langkah('Satu match dengan lima rentang dan `_ => \'?\'` di akhir.'),
      h('Fungsi 2: kuadran'),
      contoh(['`(0, 0)`', '`"pusat"`'], ['`(0, 5)`, `(-2, 0)`', '`"sumbu"`'], ['`(3, 4)`', '`"I"`'], ['`(-3, 4)`', '`"II"`'], ['`(-3, -4)`', '`"III"`'], ['`(3, -4)`', '`"IV"`']),
      langkah('`match (x, y)`.', 'Cabang `(0, 0)` dulu, lalu `(0, _) | (_, 0)`.', 'Sisanya dengan guard, contoh `(x, y) if x > 0 && y > 0 => "I"`.', 'Cabang terakhir boleh `_ => "IV"` karena semua kemungkinan lain sudah tertangani.'),
      h('Fungsi 3: ringkas'),
      contoh(['`[]`', '`"kosong"`'], ['`[7]`', '`"satu: 7"`'], ['`[1, 2]`', '`"dua: 1, 2"`'], ['`[4, 9, 2, 8]`', '`"4 sampai 8 (4 data)"`']),
      langkah('`match v { [] => ..., [a] => ..., [a, b] => ..., [pertama, .., terakhir] => ... }`.', 'Panjang untuk cabang terakhir: `v.len()`.'),
    ],
    starter: R`fn huruf_mutu(nilai: u8) -> char {
    if nilai >= 85 {
        'A'
    } else {
        'E'
    }
}

fn kuadran(x: i32, y: i32) -> &'static str {
    todo!()
}

fn ringkas(v: &[i32]) -> String {
    todo!()
}
`,
    ref: R`fn huruf_mutu(nilai: u8) -> char {
    match nilai {
        85..=100 => 'A',
        70..=84 => 'B',
        55..=69 => 'C',
        40..=54 => 'D',
        0..=39 => 'E',
        _ => '?',
    }
}

fn kuadran(x: i32, y: i32) -> &'static str {
    match (x, y) {
        (0, 0) => "pusat",
        (0, _) | (_, 0) => "sumbu",
        (x, y) if x > 0 && y > 0 => "I",
        (x, _) if x < 0 && y > 0 => "II",
        (x, _) if x < 0 => "III",
        _ => "IV",
    }
}

fn ringkas(v: &[i32]) -> String {
    match v {
        [] => String::from("kosong"),
        [a] => format!("satu: {a}"),
        [a, b] => format!("dua: {a}, {b}"),
        [pertama, .., terakhir] => format!("{pertama} sampai {terakhir} ({} data)", v.len()),
    }
}
`,
    tests: R`tes! {
    "Huruf mutu" => {
        let hasil: String = [100u8, 85, 84, 70, 69, 55, 54, 40, 39, 0, 101].iter().map(|&n| huruf_mutu(n)).collect();
        assert_eq!(hasil, "AABBCCDDEE?");
    }
    "Kuadran" => {
        assert_eq!(kuadran(0, 0), "pusat"); assert_eq!(kuadran(0, 5), "sumbu"); assert_eq!(kuadran(-2, 0), "sumbu");
        assert_eq!(kuadran(3, 4), "I"); assert_eq!(kuadran(-3, 4), "II"); assert_eq!(kuadran(-3, -4), "III"); assert_eq!(kuadran(3, -4), "IV");
    }
    "Ringkas slice" => {
        assert_eq!(ringkas(&[]), "kosong"); assert_eq!(ringkas(&[7]), "satu: 7");
        assert_eq!(ringkas(&[1, 2]), "dua: 1, 2"); assert_eq!(ringkas(&[4, 9, 2, 8]), "4 sampai 8 (4 data)");
    }
}`,
  },
  {
    id: 'rs-207-tugas-status', minutes: 40, tugas: true,
    title: 'Tugas modul: alur persetujuan dokumen',
    kasus: 'Aplikasi pemeriksaan dokumen memiliki alur: Draf → Diajukan → Diperiksa → Disetujui, dan bisa Ditolak (dengan alasan) saat diperiksa. Dokumen yang ditolak bisa direvisi kembali menjadi Draf. Langkah yang tidak sah harus ditolak dengan pesan jelas. Gabungkan struct-less enum, match tuple, dan Result.',
    brief: ['Enum `Status { Draf, Diajukan, Diperiksa, Disetujui, Ditolak(String) }` dan `Aksi { Ajukan, Periksa, Setujui, Tolak(String), Revisi }`, keduanya derive Debug, Clone, PartialEq.', '`transisi(s: Status, a: Aksi) -> Result<Status, String>` dengan aturan: Draf+Ajukan → Diajukan; Diajukan+Periksa → Diperiksa; Diperiksa+Setujui → Disetujui; Diperiksa+Tolak(x) → Ditolak(x); Ditolak(_)+Revisi → Draf. Selain itu `Err(format!("aksi {a:?} tidak sah dari status {s:?}"))`.', '`jalankan(aksi: Vec<Aksi>) -> Result<Status, String>`: mulai dari Draf, terapkan semua aksi berurutan, berhenti di error pertama.'],
    hints: ['[[match (&s, &a) { (Status::Draf, Aksi::Ajukan) => Ok(Status::Diajukan), ... }]]', 'Error memakai format Debug [[{a:?}]] dan [[{s:?}]].', '[[let mut s = Status::Draf; for a in aksi { s = transisi(s, a)?; } Ok(s)]]'],
    materi: [
      ...tujuan('Memodelkan mesin status (*state machine*) dengan enum.', 'Mencocokkan pasangan (status, aksi) sekaligus dengan match tuple.', 'Menolak transisi tidak sah dengan Result dan meneruskannya dengan `?`.'),
      h('Mesin status'),
      p('Banyak proses bisnis berupa mesin status: pesanan (dipesan, dibayar, dikirim), dokumen (draf, diajukan, disetujui), tiket helpdesk. Dengan enum + match, **status yang mustahil tidak bisa dibuat** dan transisi yang tidak sah tertangkap secara eksplisit.'),
      tabel(['Status sekarang', 'Aksi', 'Status berikutnya'], ['Draf', 'Ajukan', 'Diajukan'], ['Diajukan', 'Periksa', 'Diperiksa'], ['Diperiksa', 'Setujui', 'Disetujui'], ['Diperiksa', 'Tolak(alasan)', 'Ditolak(alasan)'], ['Ditolak(_)', 'Revisi', 'Draf'], ['lainnya', 'apa pun', 'Err(pesan)']),
      kode('Match atas pasangan', R`match (&s, &a) {
    (Status::Draf, Aksi::Ajukan) => Ok(Status::Diajukan),
    (Status::Diperiksa, Aksi::Tolak(alasan)) => Ok(Status::Ditolak(alasan.clone())),
    _ => Err(format!("aksi {a:?} tidak sah dari status {s:?}")),
}`, 'Match atas referensi `(&s, &a)` agar s dan a tetap bisa dipakai di pesan error. Karena `alasan` berupa `&String`, kita `clone()` untuk membuat status baru.'),
      info('`{:?}` memakai implementasi Debug hasil derive, sehingga pesan error otomatis memuat nama varian, misalnya `aksi Setujui tidak sah dari status Draf`.'),
      gaya(['rs_nama_tipe', 'rs_rustfmt'], 'Nama varian UpperCamelCase. Format dengan rustfmt sebelum mengumpulkan tugas.'),
      ...ringkasan('Enum + match tuple = mesin status yang aman.', '`_ =>` menangkap semua transisi tidak sah.', 'Loop dengan `?` berhenti di error pertama.'),
    ],
    panduan: [
      h('Bagian 1: dua enum'),
      langkah('Tulis `#[derive(Debug, Clone, PartialEq)]` di atas kedua enum.', 'Varian persis seperti brief, termasuk `Ditolak(String)` dan `Tolak(String)`.'),
      h('Bagian 2: transisi'),
      contoh(['`transisi(Draf, Ajukan)`', '`Ok(Diajukan)`'], ['`transisi(Diperiksa, Tolak("foto buram"))`', '`Ok(Ditolak("foto buram"))`'], ['`transisi(Draf, Setujui)`', '`Err("aksi Setujui tidak sah dari status Draf")`']),
      langkah('`match (&s, &a)` dengan lima cabang sah.', 'Cabang terakhir `_ => Err(format!("aksi {a:?} tidak sah dari status {s:?}"))`.'),
      awas('Bila match atas `(s, a)` tanpa `&`, nilai s dan a dipindahkan ke pola sehingga tidak bisa dipakai lagi di pesan error.'),
      h('Bagian 3: jalankan'),
      contoh(['`[Ajukan, Periksa, Setujui]`', '`Ok(Disetujui)`'], ['`[Ajukan, Periksa, Tolak("x"), Revisi, Ajukan]`', '`Ok(Diajukan)`'], ['`[Ajukan, Setujui]`', '`Err("aksi Setujui tidak sah dari status Diajukan")`']),
      langkah('`let mut s = Status::Draf;`', '`for a in aksi { s = transisi(s, a)?; }`', '`Ok(s)`.'),
    ],
    starter: R`#[derive(Debug, Clone, PartialEq)]
enum Status {
    Draf,
    Disetujui,
}

#[derive(Debug, Clone, PartialEq)]
enum Aksi {
    Setujui,
}

fn transisi(s: Status, a: Aksi) -> Result<Status, String> {
    Ok(Status::Disetujui)
}

fn jalankan(aksi: Vec<Aksi>) -> Result<Status, String> {
    todo!()
}
`,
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

fn transisi(s: Status, a: Aksi) -> Result<Status, String> {
    match (&s, &a) {
        (Status::Draf, Aksi::Ajukan) => Ok(Status::Diajukan),
        (Status::Diajukan, Aksi::Periksa) => Ok(Status::Diperiksa),
        (Status::Diperiksa, Aksi::Setujui) => Ok(Status::Disetujui),
        (Status::Diperiksa, Aksi::Tolak(alasan)) => Ok(Status::Ditolak(alasan.clone())),
        (Status::Ditolak(_), Aksi::Revisi) => Ok(Status::Draf),
        _ => Err(format!("aksi {a:?} tidak sah dari status {s:?}")),
    }
}

fn jalankan(aksi: Vec<Aksi>) -> Result<Status, String> {
    let mut s = Status::Draf;
    for a in aksi {
        s = transisi(s, a)?;
    }
    Ok(s)
}
`,
    tests: R`tes! {
    "Transisi sah" => {
        assert_eq!(transisi(Status::Draf, Aksi::Ajukan), Ok(Status::Diajukan));
        assert_eq!(transisi(Status::Diajukan, Aksi::Periksa), Ok(Status::Diperiksa));
        assert_eq!(transisi(Status::Diperiksa, Aksi::Setujui), Ok(Status::Disetujui));
        assert_eq!(transisi(Status::Diperiksa, Aksi::Tolak(String::from("foto buram"))), Ok(Status::Ditolak(String::from("foto buram"))));
        assert_eq!(transisi(Status::Ditolak(String::from("x")), Aksi::Revisi), Ok(Status::Draf));
    }
    "Transisi tidak sah" => {
        assert_eq!(transisi(Status::Draf, Aksi::Setujui), Err(String::from("aksi Setujui tidak sah dari status Draf")));
        assert!(transisi(Status::Disetujui, Aksi::Revisi).is_err());
    }
    "Jalankan alur lengkap" => {
        assert_eq!(jalankan(vec![Aksi::Ajukan, Aksi::Periksa, Aksi::Setujui]), Ok(Status::Disetujui));
        assert_eq!(jalankan(vec![Aksi::Ajukan, Aksi::Periksa, Aksi::Tolak(String::from("x")), Aksi::Revisi, Aksi::Ajukan]), Ok(Status::Diajukan));
        assert_eq!(jalankan(vec![Aksi::Ajukan, Aksi::Setujui]), Err(String::from("aksi Setujui tidak sah dari status Diajukan")));
        assert_eq!(jalankan(vec![]), Ok(Status::Draf));
    }
}`,
  },
]);

