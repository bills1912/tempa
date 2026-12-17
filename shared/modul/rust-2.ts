/** Modul Belajar Rust — Level 1 (Pemula), modul 2: ownership & borrowing. */
import { R, awas, contoh, h, langkah } from './penjelasan/bantu.ts';
import { modul } from './tipe.ts';

export const RS_KEPEMILIKAN = modul({
  id: 'rs-kepemilikan', bahasa: 'rust', level: 1, track: 'fondasi',
  judul: 'Ownership & borrowing',
  ringkas: 'Konsep paling khas Rust: String vs &str, kepemilikan dan perpindahan (move), peminjaman (&, &mut), slice, dan membaca pesan borrow checker.',
  ujian: [
    { tanya: 'Berapa banyak pemilik (owner) yang dimiliki sebuah nilai di Rust pada satu waktu?', opsi: ['Tidak terbatas', 'Tepat satu', 'Dua: satu pembaca dan satu penulis', 'Tergantung tipe datanya'], jawab: 1, alasan: 'Aturan ownership: setiap nilai punya tepat satu pemilik. Saat pemilik keluar dari scope, nilainya dibuang (drop).' },
    { tanya: 'Apa yang terjadi pada kode ini?', kode: 'let a = String::from("Sibolga");\nlet b = a;\nprintln!("{a}");', opsi: ['Mencetak Sibolga dua kali karena a dan b berbagi data', 'Error kompilasi: a sudah dipindahkan ke b', 'Mencetak string kosong karena a sudah dikosongkan', 'Program berjalan lalu panic saat mencetak a'], jawab: 1, alasan: '`let b = a;` memindahkan kepemilikan String ke b. Setelah itu a tidak boleh dipakai (E0382: borrow of moved value).' },
    { tanya: 'Mengapa `let y = x;` dengan `x: i32` tidak membuat x tidak bisa dipakai lagi?', opsi: ['i32 bertipe Copy, jadi nilainya disalin', 'Karena i32 disimpan di heap dan dihitung referensinya otomatis', 'Karena compiler tidak memeriksa ownership untuk tipe angka sama sekali', 'Karena x otomatis diubah menjadi referensi &i32 oleh compiler'], jawab: 0, alasan: 'Tipe kecil berukuran tetap (bilangan, bool, char, tuple berisi tipe Copy) mengimplementasikan Copy: penugasan membuat salinan.' },
    { tanya: 'Aturan peminjaman yang benar adalah…', opsi: ['Boleh banyak &mut sekaligus asalkan di fungsi yang berbeda', 'Banyak & atau satu &mut, tidak keduanya', 'Hanya boleh satu & pada satu waktu, dan &mut tidak dibatasi', '& dan &mut boleh dicampur bebas selama variabelnya mut'], jawab: 1, alasan: 'Banyak pembaca atau satu penulis, tidak keduanya. Aturan ini mencegah data race dan referensi yang basi.' },
    { tanya: 'Tipe parameter mana yang paling fleksibel untuk fungsi yang hanya membaca teks?', opsi: ['`String`', '`&String`', '`&str`', '`&mut String`'], jawab: 2, alasan: '`&str` menerima literal maupun `&String` (melalui deref coercion), dan tidak mengambil kepemilikan.' },
    { tanya: '`"héllo".len()` bernilai…', opsi: ['5', '6', '4', 'Error'], jawab: 1, alasan: '`len()` menghitung byte UTF-8. Huruf é memakai 2 byte. Gunakan `chars().count()` untuk menghitung karakter (5).' },
    { tanya: 'Apa tipe `&s[0..3]` bila `s` bertipe `String`?', opsi: ['`String`', '`&str`', '`char`', '`[u8; 3]`'], jawab: 1, alasan: 'Memotong String dengan rentang menghasilkan string slice `&str` yang meminjam sebagian data.' },
    { tanya: 'Fungsi mana yang tidak lolos kompilasi?', opsi: ['`fn a(s: &str) -> usize { s.len() }`', '`fn b() -> String { String::from("x") }`', '`fn c() -> &str { let s = String::from("x"); &s }`', '`fn d(s: String) -> String { s }`'], jawab: 2, alasan: 'c mengembalikan referensi ke String lokal yang akan dibuang saat fungsi selesai (dangling reference). Kembalikan `String` sebagai gantinya.' },
    { tanya: 'Untuk mengubah isi String milik pemanggil di dalam fungsi, parameternya bertipe…', opsi: ['`String`', '`&String`', '`&mut String`', '`Box<String>`'], jawab: 2, alasan: 'Referensi mutable `&mut String` meminjamkan akses tulis tanpa memindahkan kepemilikan. Pemanggil menulis `ubah(&mut teks)`.' },
    { tanya: 'Apa fungsi tanda `*` pada `*angka += 1` bila `angka: &mut i32`?', opsi: ['Perkalian angka dengan dirinya sendiri', 'Dereferensi ke nilai yang ditunjuk', 'Membuat pointer mentah baru ke angka', 'Menyalin nilai angka ke variabel sementara'], jawab: 1, alasan: '`*` mengikuti referensi ke nilainya, sehingga yang ditambah adalah i32 milik pemanggil.' },
    { tanya: 'Apa kekurangan memanggil `.clone()` untuk "mengakali" error move?', opsi: ['Tidak ada kekurangan, clone selalu gratis di Rust', 'Data disalin: lebih lambat dan boros memori', 'clone hanya bisa dipanggil sekali untuk setiap variabel', 'clone membuat data asli menjadi immutable selamanya'], jawab: 1, alasan: '`clone()` sah dan kadang perlu, tetapi meminjam (`&`) biasanya lebih hemat. Clippy bahkan memperingatkan clone yang tidak perlu.' },
    { tanya: 'Mengapa kode ini ditolak?', kode: 'let mut v = vec![1, 2, 3];\nlet pertama = &v[0];\nv.push(4);\nprintln!("{pertama}");', opsi: ['Makro vec! tidak boleh disimpan ke variabel mut', '`push` butuh &mut selagi `pertama` masih meminjam', 'Indeks 0 tidak ada karena Vec dimulai dari indeks 1', 'println tidak bisa mencetak referensi ke elemen Vec'], jawab: 1, alasan: '`push` bisa memindahkan isi vektor ke lokasi memori baru sehingga `pertama` menjadi basi. Borrow checker mencegahnya.' },
  ],
}, [
  {
    id: 'rs-111-string', minutes: 25,
    title: 'String dan &str',
    kasus: 'Data nama responden perlu digabung, diambil inisialnya, dihitung jumlah hurufnya (termasuk nama dengan huruf beraksen), dan kata tertentu disensor sebelum dipublikasikan.',
    brief: ['`gabung_nama(depan: &str, belakang: &str) -> String` → `"Budi Santoso"`.', '`inisial(nama: &str) -> String`: huruf pertama setiap kata, huruf besar. `"budi santoso"` → `"BS"`.', '`jumlah_huruf(teks: &str) -> usize`: jumlah karakter (bukan byte). `"José"` → 4.', '`sensor(teks: &str, kata: &str) -> String`: ganti setiap kemunculan `kata` dengan `"***"`.'],
    hints: ['[[let mut hasil = String::new(); hasil.push_str(depan);]] atau [[format!("{depan} {belakang}")]]', '[[for kata in nama.split_whitespace()]] lalu [[kata.chars().next()]]', '[[teks.chars().count()]]', '[[teks.replace(kata, "***")]]'],
    materi: [],
    panduan: [
      h('Fungsi 1: gabung_nama'),
      contoh(['`("Budi", "Santoso")`', '`"Budi Santoso"`']),
      langkah('Cara termudah: `format!("{depan} {belakang}")`.', 'Cara manual (latihan bagus): `let mut s = String::from(depan); s.push(\' \'); s.push_str(belakang); s`.'),
      h('Fungsi 2: inisial'),
      contoh(['`"budi santoso"`', '`"BS"`'], ['`"  ani  "`', '`"A"`'], ['`""`', '`""`']),
      langkah('`let mut hasil = String::new();`', 'Telusuri `for kata in nama.split_whitespace()`.', 'Ambil huruf pertama: `if let Some(c) = kata.chars().next() { ... }`.', 'Tambahkan versi huruf besarnya: `hasil.push(c.to_ascii_uppercase());`.', 'Kembalikan `hasil`.'),
      h('Fungsi 3: jumlah_huruf'),
      contoh(['`"José"`', '`4`'], ['`"Sibolga"`', '`7`']),
      langkah('`teks.chars().count()`.'),
      awas('`teks.len()` memberi 5 untuk "José". Tes memeriksa ini.'),
      h('Fungsi 4: sensor'),
      contoh(['`("data rahasia dan rahasia lagi", "rahasia")`', '`"data *** dan *** lagi"`']),
      langkah('`replace` mengganti semua kemunculan dan mengembalikan String baru.'),
    ],
    starter: R`fn gabung_nama(depan: &str, belakang: &str) -> String {
    depan + " " + belakang
}

fn inisial(nama: &str) -> String {
    todo!()
}

fn jumlah_huruf(teks: &str) -> usize {
    teks.len()
}

fn sensor(teks: &str, kata: &str) -> String {
    todo!()
}
`,
    ref: R`fn gabung_nama(depan: &str, belakang: &str) -> String {
    format!("{depan} {belakang}")
}

fn inisial(nama: &str) -> String {
    let mut hasil = String::new();
    for kata in nama.split_whitespace() {
        if let Some(c) = kata.chars().next() {
            hasil.push(c.to_ascii_uppercase());
        }
    }
    hasil
}

fn jumlah_huruf(teks: &str) -> usize {
    teks.chars().count()
}

fn sensor(teks: &str, kata: &str) -> String {
    teks.replace(kata, "***")
}
`,
    tests: R`tes! {
    "Gabung nama" => { assert_eq!(gabung_nama("Budi", "Santoso"), "Budi Santoso"); }
    "Inisial" => { assert_eq!(inisial("budi santoso"), "BS"); assert_eq!(inisial("  ani  "), "A"); assert_eq!(inisial(""), ""); }
    "Jumlah huruf UTF-8" => { assert_eq!(jumlah_huruf("José"), 4); assert_eq!(jumlah_huruf("Sibolga"), 7); }
    "Sensor kata" => { assert_eq!(sensor("data rahasia dan rahasia lagi", "rahasia"), "data *** dan *** lagi"); }
}`,
  },
  {
    id: 'rs-112-ownership', minutes: 30,
    title: 'Ownership: move, clone, dan Copy',
    kasus: 'Kode warisan ini tidak mau dikompilasi: compiler mengeluh *use of moved value*. Perbaiki ketiga fungsi tanpa mengubah tanda tangannya, dan pahami mengapa Rust menolaknya.',
    brief: ['`dua_salinan(s: String) -> (String, String)`: kembalikan dua String yang isinya sama.', '`panjang_dan_kembalikan(s: String) -> (String, usize)`: kembalikan String itu sendiri beserta panjang byte-nya.', '`tempel(a: String, b: &str) -> String`: gabungkan a dan b, memakai operator `+`.', '`total_harga(harga: [u32; 3]) -> u32`: jumlahkan, lalu pastikan pemanggil tetap bisa memakai array aslinya (array `u32` bertipe Copy).'],
    hints: ['[[(s.clone(), s)]]: salin dulu, baru pindahkan yang asli.', 'Hitung panjang **sebelum** s dipindahkan: [[let n = s.len(); (s, n)]]', '[[a + b]]: String + &str menghasilkan String baru (a dipindahkan).'],
    materi: [],
    panduan: [
      h('Fungsi 1: dua_salinan'),
      contoh(['`dua_salinan(String::from("abc"))`', '`("abc", "abc")`']),
      langkah('Kode awal `(s, s)` memindahkan s dua kali.', 'Buat salinan dulu: elemen pertama `s.clone()`, elemen kedua `s` (pemindahan terakhir).'),
      awas('Urutan penting: `(s, s.clone())` gagal karena s sudah dipindahkan sebelum di-clone.'),
      h('Fungsi 2: panjang_dan_kembalikan'),
      contoh(['`String::from("Sibolga")`', '`("Sibolga", 7)`']),
      langkah('Simpan panjang ke variabel lebih dulu: `let n = s.len();`.', 'Lalu kembalikan `(s, n)`.'),
      h('Fungsi 3: tempel'),
      contoh(['`(String::from("Kota "), "Sibolga")`', '`"Kota Sibolga"`']),
      langkah('`a + b` memakai kepemilikan `a` dan meminjam `b`, menghasilkan String baru.', 'Kode awal menulis `b + &a` yang ditolak karena di sisi kiri `+` harus String milik sendiri.'),
      h('Fungsi 4: total_harga'),
      contoh(['`[1000, 2500, 500]`', '`4000`; array aslinya tetap bisa dipakai pemanggil']),
      langkah('Array `[u32; 3]` bertipe Copy, jadi cukup jumlahkan dengan loop atau `harga.iter().sum()`.'),
    ],
    starter: R`fn dua_salinan(s: String) -> (String, String) {
    (s, s)
}

fn panjang_dan_kembalikan(s: String) -> (String, usize) {
    (s, s.len())
}

fn tempel(a: String, b: &str) -> String {
    b + &a
}

fn total_harga(harga: [u32; 3]) -> u32 {
    todo!()
}
`,
    ref: R`fn dua_salinan(s: String) -> (String, String) {
    (s.clone(), s)
}

fn panjang_dan_kembalikan(s: String) -> (String, usize) {
    let n = s.len();
    (s, n)
}

fn tempel(a: String, b: &str) -> String {
    a + b
}

fn total_harga(harga: [u32; 3]) -> u32 {
    harga.iter().sum()
}
`,
    tests: R`tes! {
    "Dua salinan" => { assert_eq!(dua_salinan(String::from("abc")), (String::from("abc"), String::from("abc"))); }
    "Panjang dan kembalikan" => { let (s, n) = panjang_dan_kembalikan(String::from("Sibolga")); assert_eq!((s.as_str(), n), ("Sibolga", 7)); }
    "Tempel dengan +" => { assert_eq!(tempel(String::from("Kota "), "Sibolga"), "Kota Sibolga"); }
    "Array Copy tetap bisa dipakai" => {
        let harga = [1000, 2500, 500];
        assert_eq!(total_harga(harga), 4000);
        assert_eq!(harga[1], 2500);
    }
}`,
  },
  {
    id: 'rs-113-borrow', minutes: 30,
    title: 'Borrowing: referensi & dan &mut',
    kasus: 'Daripada memindahkan dan mengembalikan data bolak-balik, fungsi cukup meminjamnya. Kamu menulis fungsi yang membaca teks tanpa mengambil kepemilikan, dan fungsi yang mengubah data milik pemanggil.',
    brief: ['`hitung_huruf(teks: &str, c: char) -> usize`: berapa kali karakter c muncul.', '`tambah_seru(teks: &mut String)`: tambahkan `"!"` di akhir teks milik pemanggil.', '`naikkan_semua(nilai: &mut [i32], tambah: i32)`: tambahkan `tambah` ke setiap elemen.', '`rapikan(teks: &mut String)`: ganti isi teks dengan versi yang sudah di-trim dan huruf kecil.'],
    hints: ['[[teks.chars().filter(|&x| x == c).count()]]', '[[for x in nilai.iter_mut() { *x += tambah; }]]', '[[*teks = teks.trim().to_lowercase();]]'],
    materi: [],
    panduan: [
      h('Fungsi 1: hitung_huruf'),
      contoh(["`(\"banana\", 'a')`", '`3`'], ["`(\"Sibolga\", 'z')`", '`0`']),
      langkah('Telusuri `teks.chars()`; hitung yang sama dengan `c`. Bisa dengan loop + penghitung, atau `filter(...).count()`.'),
      h('Fungsi 2: tambah_seru'),
      contoh(['`let mut s = String::from("Mantap"); tambah_seru(&mut s);`', '`s` menjadi `"Mantap!"`']),
      langkah('Fungsi tidak mengembalikan apa pun.', 'Pakai `teks.push(\'!\')` atau `teks.push_str("!")`.'),
      h('Fungsi 3: naikkan_semua'),
      contoh(['`[1, 2, 3]` dengan `tambah = 10`', 'menjadi `[11, 12, 13]`']),
      langkah('`for x in nilai.iter_mut() { *x += tambah; }`'),
      awas('Tanpa `*`, compiler mengeluh tidak bisa menambah `i32` ke `&mut i32`.'),
      h('Fungsi 4: rapikan'),
      contoh(['`"  HaLo Dunia  "`', '`"halo dunia"`']),
      langkah('Buat nilai baru dari teks lama: `teks.trim().to_lowercase()` (hasilnya String).', 'Ganti seluruh isi milik pemanggil: `*teks = ...;`.'),
    ],
    starter: R`fn hitung_huruf(teks: &str, c: char) -> usize {
    todo!()
}

fn tambah_seru(teks: String) {
    teks.push('!');
}

fn naikkan_semua(nilai: &mut [i32], tambah: i32) {
    for x in nilai.iter_mut() {
        x += tambah;
    }
}

fn rapikan(teks: &mut String) {
    todo!()
}
`,
    ref: R`fn hitung_huruf(teks: &str, c: char) -> usize {
    teks.chars().filter(|&x| x == c).count()
}

fn tambah_seru(teks: &mut String) {
    teks.push('!');
}

fn naikkan_semua(nilai: &mut [i32], tambah: i32) {
    for x in nilai.iter_mut() {
        *x += tambah;
    }
}

fn rapikan(teks: &mut String) {
    *teks = teks.trim().to_lowercase();
}
`,
    tests: R`tes! {
    "Hitung huruf" => { assert_eq!(hitung_huruf("banana", 'a'), 3); assert_eq!(hitung_huruf("Sibolga", 'z'), 0); }
    "Tambah seru lewat &mut" => { let mut s = String::from("Mantap"); tambah_seru(&mut s); assert_eq!(s, "Mantap!"); }
    "Naikkan semua elemen" => {
        let mut v = [1, 2, 3];
        naikkan_semua(&mut v, 10);
        assert_eq!(v, [11, 12, 13]);
        let mut w = vec![-1, 0];
        naikkan_semua(&mut w, 1);
        assert_eq!(w, vec![0, 1]);
    }
    "Rapikan di tempat" => { let mut s = String::from("  HaLo Dunia  "); rapikan(&mut s); assert_eq!(s, "halo dunia"); }
}`,
  },
  {
    id: 'rs-114-slice', minutes: 28,
    title: 'Slice: meminjam sebagian data',
    kasus: 'Kamu sering hanya butuh sebagian data: kata pertama dari alamat, beberapa nilai terakhir dari deret pengukuran, atau data tanpa nilai pertama dan terakhir (misalnya untuk membuang outlier). Slice meminjam potongan itu tanpa menyalin.',
    brief: ['`kata_pertama(s: &str) -> &str`: kata pertama (dipisah spasi); teks kosong menghasilkan `""`.', '`jumlah(v: &[i32]) -> i32`: jumlah semua elemen slice.', '`tanpa_ujung(v: &[i32]) -> &[i32]`: tanpa elemen pertama dan terakhir; bila panjang < 3 kembalikan slice kosong.', '`ekor(v: &[i32], n: usize) -> &[i32]`: n elemen terakhir (semua bila n melebihi panjang).'],
    hints: ['[[s.split_whitespace().next().unwrap_or("")]]', '[[&v[1..v.len() - 1]]]', '[[&v[v.len().saturating_sub(n)..]]]'],
    materi: [],
    panduan: [
      h('Fungsi 1: kata_pertama'),
      contoh(['`"Jl. Sudirman No. 5"`', '`"Jl."`'], ['`"   "`', '`""`']),
      langkah('`s.split_whitespace().next()` memberi `Option<&str>`.', 'Gunakan `.unwrap_or("")` untuk kasus tidak ada kata.'),
      h('Fungsi 2: jumlah'),
      contoh(['`&[1, 2, 3]`', '`6`'], ['`&[]`', '`0`']),
      langkah('`v.iter().sum()`.'),
      h('Fungsi 3: tanpa_ujung'),
      contoh(['`&[1, 2, 3, 4]`', '`&[2, 3]`'], ['`&[1, 2]`', '`&[]`']),
      langkah('Bila `v.len() < 3`, kembalikan `&[]`.', 'Selain itu `&v[1..v.len() - 1]`.'),
      h('Fungsi 4: ekor'),
      contoh(['`(&[1, 2, 3, 4, 5], 2)`', '`&[4, 5]`'], ['`(&[1, 2], 5)`', '`&[1, 2]`']),
      langkah('Titik awal = `v.len().saturating_sub(n)` (bernilai 0 bila n lebih besar).', 'Kembalikan `&v[awal..]`.'),
      awas('`v.len() - n` dengan n lebih besar dari panjang menyebabkan panic *attempt to subtract with overflow*.'),
    ],
    starter: R`fn kata_pertama(s: &str) -> &str {
    &s[0..5]
}

fn jumlah(v: &[i32]) -> i32 {
    todo!()
}

fn tanpa_ujung(v: &[i32]) -> &[i32] {
    &v[1..v.len() - 1]
}

fn ekor(v: &[i32], n: usize) -> &[i32] {
    &v[v.len() - n..]
}
`,
    ref: R`fn kata_pertama(s: &str) -> &str {
    s.split_whitespace().next().unwrap_or("")
}

fn jumlah(v: &[i32]) -> i32 {
    v.iter().sum()
}

fn tanpa_ujung(v: &[i32]) -> &[i32] {
    if v.len() < 3 {
        return &[];
    }
    &v[1..v.len() - 1]
}

fn ekor(v: &[i32], n: usize) -> &[i32] {
    &v[v.len().saturating_sub(n)..]
}
`,
    tests: R`tes! {
    "Kata pertama" => { assert_eq!(kata_pertama("Jl. Sudirman No. 5"), "Jl."); assert_eq!(kata_pertama("   "), ""); assert_eq!(kata_pertama("Ok"), "Ok"); }
    "Jumlah slice" => { assert_eq!(jumlah(&[1, 2, 3]), 6); assert_eq!(jumlah(&[]), 0); let v = vec![5, 5]; assert_eq!(jumlah(&v), 10); }
    "Tanpa ujung" => { assert_eq!(tanpa_ujung(&[1, 2, 3, 4]), &[2, 3]); assert!(tanpa_ujung(&[1, 2]).is_empty()); assert!(tanpa_ujung(&[]).is_empty()); }
    "Ekor" => { assert_eq!(ekor(&[1, 2, 3, 4, 5], 2), &[4, 5]); assert_eq!(ekor(&[1, 2], 5), &[1, 2]); assert!(ekor(&[1, 2], 0).is_empty()); }
}`,
  },
  {
    id: 'rs-115-borrow-checker', minutes: 30,
    title: 'Membaca & memperbaiki error borrow checker',
    kasus: 'Tiga fungsi ini ditulis oleh rekan yang baru belajar Rust dan tidak lolos kompilasi. Masing-masing mewakili error borrow checker paling umum. Perbaiki semuanya.',
    brief: ['`tambah_lalu_ambil_pertama(v: &mut Vec<i32>, x: i32) -> i32`: tambahkan x ke v, lalu kembalikan elemen pertama.', '`buat_sapaan(nama: &str) -> String`: kembalikan `"Halo, <nama>"` (kode awal mencoba mengembalikan referensi ke variabel lokal).', '`kosongkan(v: &mut Vec<i32>)`: hapus semua isi v milik pemanggil.', '`gandakan_teks(s: &mut String)`: s menjadi dua kali isinya, misalnya `"ab"` menjadi `"abab"`.'],
    hints: ['Ambil nilai pertama setelah push, atau salin nilainya (i32 Copy) sebelum push.', 'Kembalikan String miliknya sendiri, bukan &str.', '[[v.clear()]] membutuhkan &mut.', '[[let salinan = s.clone(); s.push_str(&salinan);]]'],
    materi: [],
    panduan: [
      h('Fungsi 1: tambah_lalu_ambil_pertama'),
      contoh(['`v = [7, 8]`, `x = 9`', '`v` menjadi `[7, 8, 9]`, hasil `7`'], ['`v = []`, `x = 5`', 'hasil `5`']),
      langkah('Lakukan `v.push(x)` lebih dulu.', 'Lalu kembalikan `v[0]` (nilai i32 disalin, bukan dipinjam).'),
      h('Fungsi 2: buat_sapaan'),
      contoh(['`"Ani"`', '`"Halo, Ani"`']),
      langkah('Ubah tipe kembalian menjadi `String`.', 'Kembalikan hasil `format!` langsung.'),
      h('Fungsi 3: kosongkan'),
      langkah('Ubah parameter dari `&Vec<i32>` menjadi `&mut Vec<i32>`.', 'Panggil `v.clear()`.'),
      h('Fungsi 4: gandakan_teks'),
      contoh(['`"ab"`', '`"abab"`'], ['`""`', '`""`']),
      langkah('Salin isi lama: `let salinan = s.clone();`.', 'Tambahkan: `s.push_str(&salinan);`.'),
      awas('Tes memanggil fungsi persis seperti tanda tangan di brief. Pastikan nama dan tipe parameter sesuai.'),
    ],
    starter: R`fn tambah_lalu_ambil_pertama(v: &mut Vec<i32>, x: i32) -> i32 {
    let pertama = &v[0];
    v.push(x);
    *pertama
}

fn buat_sapaan(nama: &str) -> &str {
    let s = format!("Halo, {nama}");
    &s
}

fn kosongkan(v: &Vec<i32>) {
    v.clear();
}

fn gandakan_teks(s: &mut String) {
    s.push_str(s);
}
`,
    ref: R`fn tambah_lalu_ambil_pertama(v: &mut Vec<i32>, x: i32) -> i32 {
    v.push(x);
    v[0]
}

fn buat_sapaan(nama: &str) -> String {
    format!("Halo, {nama}")
}

fn kosongkan(v: &mut Vec<i32>) {
    v.clear();
}

fn gandakan_teks(s: &mut String) {
    let salinan = s.clone();
    s.push_str(&salinan);
}
`,
    tests: R`tes! {
    "Tambah lalu ambil pertama" => {
        let mut v = vec![7, 8];
        assert_eq!(tambah_lalu_ambil_pertama(&mut v, 9), 7);
        assert_eq!(v, vec![7, 8, 9]);
        let mut kosong = Vec::new();
        assert_eq!(tambah_lalu_ambil_pertama(&mut kosong, 5), 5);
    }
    "Sapaan milik sendiri" => { let s: String = buat_sapaan("Ani"); assert_eq!(s, "Halo, Ani"); }
    "Kosongkan lewat &mut" => { let mut v = vec![1, 2, 3]; kosongkan(&mut v); assert!(v.is_empty()); }
    "Gandakan teks" => {
        let mut s = String::from("ab"); gandakan_teks(&mut s); assert_eq!(s, "abab");
        let mut k = String::new(); gandakan_teks(&mut k); assert_eq!(k, "");
    }
}`,
  },
  {
    id: 'rs-116-tugas-teks', minutes: 35, tugas: true,
    title: 'Tugas modul: pengolah isian kuesioner',
    kasus: 'Isian teks bebas dari aplikasi pencacahan perlu dibersihkan sebelum dianalisis: spasi berlebih, huruf tak seragam, hitungan kata, kata terpanjang, dan kapitalisasi huruf pertama. Kerjakan dengan prinsip ownership yang benar: pinjam bila cukup membaca, &mut bila mengubah, String bila membuat teks baru.',
    brief: ['`bersihkan(s: &str) -> String`: buang spasi tepi, satukan spasi ganda, jadikan huruf kecil. `"  Ikan   BAKAR "` → `"ikan bakar"`.', '`hitung_kata(s: &str) -> usize`.', '`kata_terpanjang(s: &str) -> &str`: kata terpanjang (jumlah karakter); bila seri, kata yang muncul pertama; teks kosong → `""`.', '`kapital_awal(s: &mut String)`: ubah huruf pertama menjadi kapital di tempat (teks lain tidak berubah; teks kosong tetap kosong).'],
    hints: ['[[s.split_whitespace().collect::<Vec<_>>().join(" ").to_lowercase()]]', 'Simpan kandidat terbaik [[let mut terbaik = "";]] lalu bandingkan [[kata.chars().count()]]', '[[let mut c = s.chars(); if let Some(awal) = c.next() { *s = awal.to_uppercase().collect::<String>() + c.as_str(); }]]'],
    materi: [],
    panduan: [
      h('Fungsi 1: bersihkan'),
      contoh(['`"  Ikan   BAKAR "`', '`"ikan bakar"`'], ['`""`', '`""`']),
      langkah('Pecah dengan `split_whitespace()`, kumpulkan ke `Vec<&str>`, sambung dengan `join(" ")`, lalu `to_lowercase()`.'),
      h('Fungsi 2: hitung_kata'),
      contoh(['`"satu  dua tiga "`', '`3`']),
      langkah('`s.split_whitespace().count()`.'),
      h('Fungsi 3: kata_terpanjang'),
      contoh(['`"ikan bakar sambal"`', '`"sambal"`'], ['`"aa bb"`', '`"aa"` (seri, ambil yang pertama)'], ['`"kopi Gayo é"`', '`"kopi"`']),
      langkah('`let mut terbaik = "";`', 'Untuk setiap kata, bila jumlah karakternya **lebih besar** (bukan sama dengan) dari `terbaik`, ganti `terbaik`.', 'Kembalikan `terbaik`. Karena kata adalah slice dari `s`, tipe `&str` sah dikembalikan.'),
      h('Fungsi 4: kapital_awal'),
      contoh(['`"sibolga kota"`', '`"Sibolga kota"`'], ['`""`', '`""`'], ['`"élan"`', '`"Élan"`']),
      langkah('`let mut c = s.chars();`', '`if let Some(awal) = c.next() { ... }` untuk menangani teks kosong.', 'Di dalamnya susun String baru: huruf besar dari `awal` + `c.as_str()`, lalu simpan ke `*s`.'),
      awas('Pinjaman `c` (dari `s.chars()`) harus selesai dipakai sebelum `*s = ...`. Susun nilai baru dalam satu ekspresi, baru tugaskan ke `*s`.'),
    ],
    starter: R`fn bersihkan(s: &str) -> String {
    s.trim().to_lowercase()
}

fn hitung_kata(s: &str) -> usize {
    todo!()
}

fn kata_terpanjang(s: &str) -> &str {
    todo!()
}

fn kapital_awal(s: &mut String) {
    todo!()
}
`,
    ref: R`fn bersihkan(s: &str) -> String {
    s.split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
        .to_lowercase()
}

fn hitung_kata(s: &str) -> usize {
    s.split_whitespace().count()
}

fn kata_terpanjang(s: &str) -> &str {
    let mut terbaik = "";
    for kata in s.split_whitespace() {
        if kata.chars().count() > terbaik.chars().count() {
            terbaik = kata;
        }
    }
    terbaik
}

fn kapital_awal(s: &mut String) {
    let mut c = s.chars();
    if let Some(awal) = c.next() {
        *s = awal.to_uppercase().collect::<String>() + c.as_str();
    }
}
`,
    tests: R`tes! {
    "Bersihkan spasi & huruf" => { assert_eq!(bersihkan("  Ikan   BAKAR "), "ikan bakar"); assert_eq!(bersihkan(""), ""); }
    "Hitung kata" => { assert_eq!(hitung_kata("satu  dua tiga "), 3); assert_eq!(hitung_kata("   "), 0); }
    "Kata terpanjang" => {
        assert_eq!(kata_terpanjang("ikan bakar sambal"), "sambal");
        assert_eq!(kata_terpanjang("aa bb"), "aa");
        assert_eq!(kata_terpanjang(""), "");
        assert_eq!(kata_terpanjang("kopi Gayo é"), "kopi");
    }
    "Kapital huruf pertama" => {
        let mut s = String::from("sibolga kota"); kapital_awal(&mut s); assert_eq!(s, "Sibolga kota");
        let mut k = String::new(); kapital_awal(&mut k); assert_eq!(k, "");
        let mut u = String::from("élan"); kapital_awal(&mut u); assert_eq!(u, "Élan");
    }
}`,
  },
]);

