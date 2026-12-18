/** Modul Belajar Rust — Level 2 (Dasar), modul 3: struct, enum, pattern matching, Option & Result. */
import { R, awas, contoh, h, langkah } from './penjelasan/bantu.ts';
import { modul } from './tipe.ts';

export const RS_TIPE = modul({
  id: 'rs-tipe', bahasa: 'rust', level: 2, track: 'fondasi',
  judul: 'Struct, enum & pattern matching',
  ringkas: 'Membuat data type sendiri: struct dan method, enum yang membawa data, match yang wajib lengkap, Option untuk nilai yang mungkin kosong, Result dan operator ? untuk kegagalan.',
  ujian: [
    { tanya: 'Apa arti `&self` pada method `fn ringkasan(&self) -> String`?', opsi: ['Method mengambil ownership struct sehingga habis dipakai', 'Mem-borrow struct untuk dibaca', 'Method statis yang dipanggil tanpa object sama sekali', 'Method boleh mengubah isi field struct'], jawab: 1, alasan: '`&self` mem-borrow secara immutable. `&mut self` untuk mengubah, `self` untuk mengambil ownership, dan function tanpa self dipanggil dengan `Tipe::fungsi()`.' },
    { tanya: 'Bagaimana memanggil associated function (associated function) `baru` milik struct `Responden`?', opsi: ['`Responden.baru(...)`', '`Responden::baru(...)`', '`new Responden(...)`', '`baru::Responden(...)`'], jawab: 1, alasan: 'Function tanpa `self` dipanggil dengan `::`. Rust tidak punya keyword `new`; nama `new`/`baru` hanya konvensi.' },
    { tanya: 'Apa yang terjadi bila `match` atas sebuah enum tidak menangani salah satu varian?', opsi: ['Varian itu diam-diam diabaikan saat runtime', 'Compile gagal: match tidak lengkap', 'Program panic saat varian yang terlewat itu muncul', 'Compiler otomatis menambahkan branch kosong untuknya'], jawab: 1, alasan: 'match wajib menangani semua kemungkinan. Tambahkan branch yang hilang atau `_ =>` sebagai penangkap sisanya.' },
    { tanya: 'Type yang tepat untuk "nilai yang mungkin tidak ada" adalah…', opsi: ['`Option<T>`', '`Result<T, E>`', '`null`', '`Vec<T>` kosong'], jawab: 0, alasan: 'Rust tidak punya null. `Option<T>` bernilai `Some(nilai)` atau `None`, dan compiler memaksa kamu menangani keduanya.' },
    { tanya: 'Apa function operator `?` pada `let n: u32 = teks.parse()?;` di dalam function yang mengembalikan Result?', opsi: ['Mengabaikan error dan melanjutkan dengan default value 0', 'Ok: ambil nilainya; Err: kembalikan ke caller', 'Mengubah setiap error menjadi panic yang menghentikan program', 'Mencetak error ke layar lalu melanjutkan eksekusi'], jawab: 1, alasan: '`?` adalah singkatan match: Ok(v) menjadi v, Err(e) langsung `return Err(e.into())`.' },
    { tanya: '`Some(5).unwrap_or(0)` dan `None.unwrap_or(0)` menghasilkan…', opsi: ['5 dan 0', '5 dan panic', '0 dan 0', 'Some(5) dan None'], jawab: 0, alasan: '`unwrap_or` memberi nilai cadangan bila None, tanpa panic.' },
    { tanya: 'Kapan `unwrap()` boleh dipakai?', opsi: ['Di semua kode produksi agar kode tetap ringkas dan cepat', 'Di contoh, test, atau saat nilai pasti ada', 'Hanya pada Result, karena Option tidak punya method unwrap', 'Tidak pernah boleh, karena compiler selalu menolak unwrap'], jawab: 1, alasan: '`unwrap()` membuat program panic bila None/Err. Di kode produksi tangani kasus gagal dengan match, `?`, atau `unwrap_or`.' },
    { tanya: 'Varian enum mana yang membawa data bernama (seperti struct)?', kode: 'enum Status {\n    Belum,\n    Proses(u8),\n    Ditolak { alasan: String },\n}', opsi: ['`Belum`', '`Proses(u8)`', '`Ditolak { .. }`', 'Tidak ada, enum tidak bisa membawa data bernama'], jawab: 2, alasan: '`Proses(u8)` membawa data tanpa nama (tuple), `Ditolak { alasan }` membawa field bernama, `Belum` tidak membawa data.' },
    { tanya: 'Apa guna `#[derive(Debug, PartialEq)]` di atas struct?', opsi: ['Membuat struct lebih cepat karena dioptimalkan compiler', 'Bisa dicetak `{:?}` dan dibandingkan `==`', 'Membuat semua field struct menjadi pub dan bisa diakses', 'Meng-copy struct otomatis setiap kali ditugaskan ke variable'], jawab: 1, alasan: '`derive` menulis implementasi trait standar untukmu. Debug untuk `{:?}`, PartialEq untuk `==`/`assert_eq!`.' },
    { tanya: 'Pattern `n @ 90..=100` dalam match artinya…', opsi: ['n dikalikan dengan setiap angka dari 90 sampai 100', 'Range 90–100, nilainya diikat ke n', 'Ambil element ke-90 sampai ke-100 dari koleksi n', 'Error syntax karena @ hanya untuk alamat email'], jawab: 1, alasan: '`@` mengikat nilai yang cocok dengan pattern ke nama variable.' },
    { tanya: 'Apa hasil `"12a".parse::<u32>()`?', opsi: ['`Ok(12)`, sisa huruf diabaikan', '`Err(...)`', '`Some(12)` karena parse mengembalikan Option', 'panic dengan pesan invalid digit'], jawab: 1, alasan: 'parse mengembalikan Result. Teks yang bukan angka utuh menghasilkan Err, bukan panic.' },
    { tanya: 'Syntax `Konfigurasi { tahun: 2026, ..Default::default() }` disebut…', opsi: ['Struct update syntax', 'Spread operator', 'Destrukturisasi', 'Shadowing'], jawab: 0, alasan: 'Field yang tidak ditulis diambil dari struct lain, di sini dari nilai Default.' },
  ],
}, [
  {
    id: 'rs-201-struct', minutes: 30,
    title: 'Struct & impl: data type buatan sendiri',
    kasus: 'Data responden survei punya nama, umur, dan kota. Daripada mengoper tiga variable terpisah ke setiap function, satukan dalam satu struct beserta perilakunya.',
    brief: ['Struct `Responden` dengan field `nama: String`, `umur: u32`, `kota: String`.', 'Associated function `Responden::baru(nama: &str, umur: u32, kota: &str) -> Self`.', "Method `kategori(&self) -> &'static str`: `\"anak\"` (< 15), `\"produktif\"` (< 65), `\"lansia\"`.", 'Method `ringkasan(&self) -> String` → `"Ani (34) - Sibolga"`.', 'Method `ulang_tahun(&mut self)`: umur bertambah 1.'],
    hints: ['[[impl Responden { fn baru(...) -> Self { Self { nama: nama.to_string(), umur, kota: kota.to_string() } } }]]', 'Field init shorthand: tulis [[umur]] saja bila nama variable sama dengan nama field.'],
    materi: [],
    panduan: [
      h('Bagian 1: struct dan konstruktor'),
      langkah('Tulis `struct Responden` dengan tiga field sesuai brief.', 'Di `impl Responden`, tulis `fn baru(nama: &str, umur: u32, kota: &str) -> Self`.', 'Ubah `&str` menjadi `String` dengan `.to_string()` saat mengisi field.'),
      h('Bagian 2: kategori dan ringkasan'),
      contoh(['`Responden::baru("Ani", 34, "Sibolga").ringkasan()`', '`"Ani (34) - Sibolga"`'], ['umur 70', '`kategori()` = `"lansia"`']),
      langkah('`kategori` memakai `self.umur` dalam rantai if.', '`ringkasan` memakai `format!("{} ({}) - {}", self.nama, self.umur, self.kota)`.'),
      h('Bagian 3: ulang_tahun'),
      langkah('`fn ulang_tahun(&mut self) { self.umur += 1; }`.'),
      awas('Test membuat `let mut r = ...` lalu memanggil `r.ulang_tahun()`. Bila kamu menulis `&self`, compiler menolak `self.umur += 1`.'),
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
    kasus: 'Titik lokasi sampling disimpan sebagai pasangan koordinat, dan konfigurasi survei punya banyak default value yang jarang diubah. Kamu juga ingin struct bisa dicetak dan dibandingkan di test tanpa menulis kode tambahan.',
    brief: ['Tuple struct `Koordinat(f64, f64)` (x, y) dengan method `jarak(&self, lain: &Koordinat) -> f64` (Euclidean).', 'Struct `Konfigurasi { tahun: u32, provinsi: String, aktif: bool, sampel: u32 }` dengan `#[derive(Debug, Clone, PartialEq)]`.', 'Implementasi `Default` untuk Konfigurasi: tahun 2026, provinsi `"Sumatera Utara"`, aktif true, sampel 100.', '`konfigurasi_untuk(provinsi: &str) -> Konfigurasi`: sama dengan bawaan kecuali provinsinya, memakai struct update syntax.'],
    hints: ['[[((self.0 - lain.0).powi(2) + (self.1 - lain.1).powi(2)).sqrt()]]', '[[impl Default for Konfigurasi { fn default() -> Self { ... } }]]', '[[Konfigurasi { provinsi: provinsi.to_string(), ..Default::default() }]]'],
    materi: [],
    panduan: [
      h('Bagian 1: Koordinat'),
      contoh(['`Koordinat(0.0, 0.0).jarak(&Koordinat(3.0, 4.0))`', '`5.0`']),
      langkah('`struct Koordinat(f64, f64);`', 'Di impl: selisih x = `self.0 - lain.0`, selisih y = `self.1 - lain.1`.', 'Jarak = akar dari jumlah kuadrat: `(dx * dx + dy * dy).sqrt()`.'),
      h('Bagian 2: Konfigurasi & Default'),
      langkah('Tulis `#[derive(Debug, Clone, PartialEq)]` tepat di atas struct.', 'Tulis `impl Default for Konfigurasi` dengan nilai dari brief.'),
      h('Bagian 3: konfigurasi_untuk'),
      contoh(['`konfigurasi_untuk("Aceh")`', 'sama dengan bawaan, tetapi provinsi `"Aceh"`']),
      langkah('`Konfigurasi { provinsi: provinsi.to_string(), ..Default::default() }`.'),
      awas('Test memakai `assert_eq!` atas dua Konfigurasi, sehingga `Debug` dan `PartialEq` wajib di-derive.'),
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
    brief: ['Enum `Status` dengan varian `Belum`, `Proses(u8)` (persen), `Selesai`, `Ditolak { alasan: String }`; derive Debug & PartialEq.', 'Method `label(&self) -> String`: `"Belum dicacah"`, `"Proses 40%"`, `"Selesai"`, `"Ditolak: <alasan>"`.', 'Method `persen(&self) -> u8`: Belum 0, Proses(p) p, Selesai 100, Ditolak 0.', 'Method `bisa_diedit(&self) -> bool`: true hanya untuk Belum dan Proses (gunakan `matches!`).'],
    hints: ['[[match self { Status::Belum => ..., Status::Proses(p) => format!("Proses {p}%"), ... }]]', '[[Status::Ditolak { alasan } => format!("Ditolak: {alasan}")]]', '[[matches!(self, Status::Belum | Status::Proses(_))]]'],
    materi: [],
    panduan: [
      h('Bagian 1: enum'),
      langkah('Tulis `#[derive(Debug, PartialEq)]` lalu `enum Status { ... }` dengan empat varian.'),
      h('Bagian 2: label'),
      contoh(['`Status::Belum`', '`"Belum dicacah"`'], ['`Status::Proses(40)`', '`"Proses 40%"`'], ['`Status::Ditolak { alasan: "rumah kosong" }`', '`"Ditolak: rumah kosong"`']),
      langkah('`match self { ... }` dengan empat branch, setiap branch menghasilkan `String`.', 'Untuk teks tetap pakai `String::from(...)`, untuk teks berisi data pakai `format!`.'),
      h('Bagian 3: persen'),
      contoh(['`Proses(75)`', '`75`'], ['`Selesai`', '`100`']),
      langkah('Match lagi; untuk `Proses(p)` kembalikan `*p` (p adalah reference karena kita match atas `&self`).'),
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
    materi: [],
    panduan: [
      h('Function 1: cari_umur'),
      contoh(['data `[("Ani", 34), ("Budi", 41)]`, nama `"Budi"`', '`Some(41)`'], ['nama `"Cici"`', '`None`']),
      langkah('Telusuri `for &(n, u) in data` (pattern `&(n, u)` membongkar reference tuple).', 'Bila `n == nama`, `return Some(u);`.', 'Setelah loop selesai tanpa ketemu, kembalikan `None`.'),
      h('Function 2: bagi'),
      contoh(['`(10.0, 4.0)`', '`Some(2.5)`'], ['`(1.0, 0.0)`', '`None`']),
      langkah('Bila `b == 0.0` kembalikan None, selain itu `Some(a / b)`.'),
      h('Function 3: umur_atau_nol'),
      langkah('Panggil `cari_umur(data, nama)` lalu `.unwrap_or(0)`.'),
      h('Function 4: huruf_kota'),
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
    kasus: 'Isian umur dari formulir bisa berupa teks acak, angka negatif, atau umur 300 tahun. Function yang membacanya harus bisa gagal dengan pesan yang jelas, dan function yang memproses banyak isian harus berhenti di kesalahan pertama.',
    brief: ['`parse_umur(s: &str) -> Result<u32, String>`: buang spasi; bukan angka → `Err("bukan angka: <s>")` (s setelah trim); di atas 120 → `Err("umur tidak wajar: <n>")`.', '`jumlah_umur(daftar: &[&str]) -> Result<u32, String>`: jumlahkan semua, berhenti di error pertama memakai `?`.', '`rata_umur(daftar: &[&str]) -> Result<f64, String>`: rata-rata; daftar kosong → `Err("daftar kosong")`.'],
    hints: ['[[let n: u32 = s.parse().map_err(|_| format!("bukan angka: {s}"))?;]]', '[[for t in daftar { total += parse_umur(t)?; }]]'],
    materi: [],
    panduan: [
      h('Function 1: parse_umur'),
      contoh(['`" 34 "`', '`Ok(34)`'], ['`"tiga"`', '`Err("bukan angka: tiga")`'], ['`"130"`', '`Err("umur tidak wajar: 130")`'], ['`"-5"`', '`Err("bukan angka: -5")` (u32 tidak bisa negatif)']),
      langkah('`let s = s.trim();` (shadowing).', '`let n: u32 = s.parse().map_err(|_| format!("bukan angka: {s}"))?;`', 'Bila `n > 120`, `return Err(format!("umur tidak wajar: {n}"));`.', 'Kembalikan `Ok(n)`.'),
      h('Function 2: jumlah_umur'),
      contoh(['`["10", "20", "5"]`', '`Ok(35)`'], ['`["10", "x", "200"]`', '`Err("bukan angka: x")` (error pertama)']),
      langkah('`let mut total = 0;`', '`for t in daftar { total += parse_umur(t)?; }`', '`Ok(total)`.'),
      h('Function 3: rata_umur'),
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
    kasus: 'Conversion nilai ke huruf mutu, menentukan kuadran sebuah titik, dan meringkas deret data sesuai panjangnya. Ketiganya jauh lebih rapi dengan pattern match ketimbang if bertingkat.',
    brief: ["`huruf_mutu(nilai: u8) -> char`: 85–100 `'A'`, 70–84 `'B'`, 55–69 `'C'`, 40–54 `'D'`, 0–39 `'E'`; di atas 100 `'?'`. Gunakan pattern range.", "`kuadran(x: i32, y: i32) -> &'static str`: `\"pusat\"`, `\"sumbu\"` (salah satu 0), `\"I\"`, `\"II\"`, `\"III\"`, `\"IV\"`. Gunakan match atas tuple + guard.", '`ringkas(v: &[i32]) -> String`: `[]` → `"kosong"`, `[a]` → `"satu: a"`, `[a, b]` → `"dua: a, b"`, lebih panjang → `"a sampai z (n data)"`. Gunakan pattern slice.'],
    hints: ["[[match nilai { 85..=100 => 'A', ... }]]", '[[match (x, y) { (0, 0) => "pusat", (0, _) | (_, 0) => "sumbu", (x, y) if x > 0 && y > 0 => "I", ... }]]', '[[[pertama, .., terakhir] => ...]]'],
    materi: [],
    panduan: [
      h('Function 1: huruf_mutu'),
      contoh(['`100`, `85`', "`'A'`"], ['`84`', "`'B'`"], ['`39`', "`'E'`"], ['`101`', "`'?'`"]),
      langkah('Satu match dengan lima range dan `_ => \'?\'` di akhir.'),
      h('Function 2: kuadran'),
      contoh(['`(0, 0)`', '`"pusat"`'], ['`(0, 5)`, `(-2, 0)`', '`"sumbu"`'], ['`(3, 4)`', '`"I"`'], ['`(-3, 4)`', '`"II"`'], ['`(-3, -4)`', '`"III"`'], ['`(3, -4)`', '`"IV"`']),
      langkah('`match (x, y)`.', 'Branch `(0, 0)` dulu, lalu `(0, _) | (_, 0)`.', 'Sisanya dengan guard, contoh `(x, y) if x > 0 && y > 0 => "I"`.', 'Branch terakhir boleh `_ => "IV"` karena semua kemungkinan lain sudah tertangani.'),
      h('Function 3: ringkas'),
      contoh(['`[]`', '`"kosong"`'], ['`[7]`', '`"satu: 7"`'], ['`[1, 2]`', '`"dua: 1, 2"`'], ['`[4, 9, 2, 8]`', '`"4 sampai 8 (4 data)"`']),
      langkah('`match v { [] => ..., [a] => ..., [a, b] => ..., [pertama, .., terakhir] => ... }`.', 'Panjang untuk branch terakhir: `v.len()`.'),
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
    materi: [],
    panduan: [
      h('Bagian 1: dua enum'),
      langkah('Tulis `#[derive(Debug, Clone, PartialEq)]` di atas kedua enum.', 'Varian persis seperti brief, termasuk `Ditolak(String)` dan `Tolak(String)`.'),
      h('Bagian 2: transisi'),
      contoh(['`transisi(Draf, Ajukan)`', '`Ok(Diajukan)`'], ['`transisi(Diperiksa, Tolak("foto buram"))`', '`Ok(Ditolak("foto buram"))`'], ['`transisi(Draf, Setujui)`', '`Err("aksi Setujui tidak sah dari status Draf")`']),
      langkah('`match (&s, &a)` dengan lima branch sah.', 'Branch terakhir `_ => Err(format!("aksi {a:?} tidak sah dari status {s:?}"))`.'),
      awas('Bila match atas `(s, a)` tanpa `&`, nilai s dan a di-move ke pattern sehingga tidak bisa dipakai lagi di pesan error.'),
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

