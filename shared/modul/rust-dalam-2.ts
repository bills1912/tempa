/** Pendalaman Modul Rust 2 (ownership & borrowing): penjelasan panjang dan konseptual. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, h, info, kode, langkah, p, poin, tabel, teks } from './penjelasan/bantu.ts';

export const DALAM_2: Record<string, BlokMateri[]> = {
  'rs-111-string': [
    h("Pendalaman: tiga wilayah memori — stack, heap, dan data statis"),
    p("Untuk benar-benar memahami `String` dan `&str` (dan seluruh modul ini), kamu perlu gambaran tentang **di mana** data disimpan. Program yang berjalan memakai tiga wilayah memori utama, dan masing-masing punya sifat yang sangat berbeda:"),
    tabel(["Wilayah", "Isinya", "Sifat", "Siapa yang membersihkan"], ["**Stack** (tumpukan)", "variabel lokal berukuran tetap: angka, bool, char, array, tuple, struct kecil, dan \"kepala\" dari String/Vec", "sangat cepat; ukuran setiap nilai harus diketahui saat kompilasi; otomatis dibuang saat fungsi selesai", "otomatis saat fungsi/blok selesai"], ["**Heap**", "data yang ukurannya baru diketahui atau bisa berubah saat berjalan: isi String, isi Vec, isi HashMap", "lebih lambat (perlu meminta memori ke sistem); ukurannya fleksibel", "di Rust: pemiliknya, tepat saat pemilik keluar cakupan"], ["**Data statis**", "literal teks `\"halo\"`, `const`, `static`", "ada sejak program dimulai sampai selesai; tidak bisa berubah", "tidak pernah dibersihkan (hidup sepanjang program)"]),
    p("Stack bekerja seperti tumpukan piring: setiap kali fungsi dipanggil, satu \"piring\" (disebut *frame*) berisi semua variabel lokalnya diletakkan di atas; ketika fungsi selesai, piring itu diangkat dan semua isinya hilang sekaligus. Ini sangat cepat, tetapi syaratnya ukuran setiap variabel harus pasti diketahui saat kompilasi. Teks yang dibaca dari pengguna atau dari berkas tidak bisa diketahui panjangnya saat kompilasi, sehingga isinya harus disimpan di **heap**, wilayah memori fleksibel tempat program bisa meminta ruang sebesar apa pun saat berjalan."),
    h("Pendalaman: anatomi sebuah String"),
    p("Sebuah `String` sebenarnya terdiri dari **dua bagian**. Di stack ada \"kepala\" berukuran tetap 24 byte (di komputer 64-bit) berisi tiga angka: **penunjuk** ke lokasi teks di heap, **panjang** (berapa byte yang terpakai), dan **kapasitas** (berapa byte yang sudah dipesan). Isi teksnya sendiri berada di heap. Ketika kamu `push_str` dan kapasitas tidak cukup, String meminta ruang baru yang lebih besar di heap, menyalin isinya ke sana, lalu membebaskan ruang lama."),
    teks("Gambaran memori sebuah String", R`let s = String::from("Sibolga");

  STACK (variabel s)               HEAP
  +-----------+----------+        +---+---+---+---+---+---+---+
  | penunjuk  | -------- | -----> | S | i | b | o | l | g | a |
  | panjang   |    7     |        +---+---+---+---+---+---+---+
  | kapasitas |    7     |
  +-----------+----------+`, "Kepala di stack, isi di heap. Saat `s` keluar cakupan, Rust membebaskan isi di heap lalu membuang kepalanya."),
    kode("Melihat panjang dan kapasitas", R`fn main() {
    let mut s = String::with_capacity(4);
    println!("panjang {} kapasitas {}", s.len(), s.capacity());
    for kata in ["Si", "bol", "ga", " Kota"] {
        s.push_str(kata);
        println!("{:<14} panjang {:>2} kapasitas {:>2}", s, s.len(), s.capacity());
    }
    println!("ukuran kepala String di stack: {} byte", size_of::<String>());
}`, "Perhatikan kapasitas bertambah dua kali lipat ketika penuh. Strategi ini membuat penambahan teks rata-rata tetap cepat walaupun sesekali perlu memindahkan isi."),
    h("Pendalaman: &str adalah jendela, bukan wadah"),
    p("`&str` hanya terdiri dari dua angka: **penunjuk** ke awal teks dan **panjang**. Ia tidak punya kapasitas karena tidak bisa menambah teks; ia tidak memiliki teks itu, hanya \"melihat\" teks milik orang lain. Teks itu bisa berada di mana saja: di heap milik sebuah `String`, atau di data statis program (untuk literal). Karena itu satu fungsi dengan parameter `&str` bisa menerima keduanya. Analoginya: `String` adalah **buku milikmu** yang bisa kamu tulisi; `&str` adalah **jari yang menunjuk** ke beberapa halaman dari suatu buku, entah buku siapa."),
    kode("Satu String, banyak jendela", R`fn main() {
    let alamat = String::from("Jalan Sisingamangaraja, Sibolga");
    let jalan: &str = &alamat[..22];
    let kota: &str = &alamat[24..];
    let literal: &str = "Sumatera Utara";
    println!("[{jalan}] [{kota}] [{literal}]");
    println!("ukuran &str: {} byte", size_of::<&str>());
}`, "`jalan` dan `kota` menunjuk ke bagian berbeda dari isi `alamat` di heap, tanpa menyalin satu huruf pun. `literal` menunjuk ke data statis program."),
    h("Pendalaman: mengapa teks tidak bisa diindeks dengan angka"),
    p("Di Python, `teks[0]` memberikan huruf pertama. Di Rust, `teks[0]` ditolak. Alasannya UTF-8: huruf tidak selalu 1 byte. Bila Rust mengizinkan `teks[3]`, apakah artinya byte ke-3 (yang bisa berada di tengah huruf é) atau huruf ke-3 (yang untuk menemukannya harus membaca teks dari awal, sehingga lambat)? Daripada memilih salah satu arti secara diam-diam dan membuatmu terkejut, Rust memaksamu menyatakan maksudmu: `teks.as_bytes()[3]` untuk byte, `teks.chars().nth(3)` untuk huruf, atau potongan `&teks[a..b]` dengan batas byte yang kamu tanggung keabsahannya. Ini pola desain Rust yang akan sering kamu temui: **operasi yang mahal atau ambigu tidak disembunyikan di balik sintaks yang terlihat murah**."),
    kode("Byte, huruf, dan potongan", R`fn main() {
    let t = "José";
    println!("byte: {:?}", t.as_bytes());
    println!("huruf ke-3: {:?}", t.chars().nth(3));
    println!("byte ke-3: {}", t.as_bytes()[3]);
    println!("aman dipotong di 3? {}", t.is_char_boundary(3));
    println!("aman dipotong di 4? {}", t.is_char_boundary(4));
}`, "Huruf é disimpan sebagai dua byte (195, 169). Memotong di byte ke-4 berarti memotong di tengah é, sehingga `&t[..4]` akan panic."),
    h("Pendalaman: kapan memakai String, kapan &str"),
    langkah("**Parameter fungsi yang hanya membaca teks** → `&str`. Pemanggil bebas memberi literal, String, atau potongan.", "**Nilai kembalian yang berupa teks baru** (hasil format, gabungan, perubahan huruf) → `String`, karena teks baru harus dimiliki seseorang dan fungsi yang membuatnya akan selesai.", "**Nilai kembalian yang berupa bagian dari masukan** (kata pertama, bagian setelah titik dua) → `&str`, karena tidak perlu menyalin.", "**Field struct** → hampir selalu `String`, agar struct memiliki datanya sendiri dan tidak terikat umur teks lain (struct dengan `&str` butuh lifetime, modul 6).", "**Parameter yang perlu mengubah teks pemanggil** → `&mut String`."),
    info("Ada juga `char`, `&[u8]` (deretan byte mentah), `OsString` dan `PathBuf` (nama berkas dari sistem operasi, yang belum tentu UTF-8 valid). Untuk pemula, `String` dan `&str` sudah mencakup hampir semua kebutuhan."),
  ],
  'rs-112-ownership': [
    h("Pendalaman: masalah yang ingin dipecahkan, secara sungguh-sungguh"),
    p("Setiap bahasa pemrograman harus menjawab pertanyaan yang sama: **kapan memori di heap boleh dibebaskan?** Terlalu cepat, dan program akan membaca memori yang sudah dipakai untuk hal lain (bug *use after free*, sumber crash dan celah keamanan). Terlalu lambat atau lupa, dan program terus menumpuk memori sampai habis (*memory leak*). Membebaskan dua kali (*double free*) merusak struktur internal pengelola memori. Ketiga jenis bug ini menyumbang sekitar 70% celah keamanan serius di perangkat lunak besar seperti Windows dan Chrome, menurut laporan Microsoft dan Google."),
    tabel(["Pendekatan", "Contoh bahasa", "Cara kerja", "Harga yang dibayar"], ["Manual", "C, C++ (gaya lama)", "programmer memanggil `free`/`delete` sendiri", "bug memori sangat mudah terjadi"], ["Garbage collector", "Python, Java, Go, JavaScript", "program sesekali berhenti sebentar untuk mencari memori yang tidak terpakai", "jeda tak terduga, konsumsi memori lebih besar, kurang cocok untuk sistem waktu nyata"], ["Ownership", "Rust", "compiler menentukan saat pembebasan dari struktur kode", "kamu harus mengikuti aturan kepemilikan; kurva belajar lebih curam"]),
    p("Rust memilih jalan ketiga: memori dibebaskan **tepat** saat pemiliknya keluar cakupan, dan aturan kepemilikan diperiksa compiler sehingga tidak mungkin ada yang memakai memori setelah dibebaskan. Tidak ada biaya saat program berjalan, karena semua \"perhitungan\" sudah dilakukan saat kompilasi. Inilah yang dimaksud slogan Rust: *memory safety without garbage collection*."),
    h("Pendalaman: mengapa harus tepat satu pemilik"),
    p("Bayangkan `let b = a;` untuk String **menyalin kepalanya saja** (penunjuk, panjang, kapasitas), seperti yang terjadi di banyak bahasa. Sekarang `a` dan `b` sama-sama menunjuk ke isi yang sama di heap. Saat cakupan berakhir, siapa yang membebaskan isi itu? Bila keduanya, terjadi *double free*. Bila tidak ada, terjadi kebocoran. Bila salah satu, yang lain akan menunjuk memori yang sudah bebas. Satu-satunya jawaban yang selalu aman adalah: **hanya satu yang bertanggung jawab**. Maka setelah `let b = a;`, Rust menganggap tanggung jawab sudah berpindah ke `b`, dan `a` dinonaktifkan oleh compiler. Tidak ada byte yang disalin dari heap; yang berpindah hanya hak dan tanggung jawab."),
    teks("Apa yang terjadi pada let b = a;", R`Sebelum:                          Sesudah:
  a: [ptr|len|cap] --> "Sibolga"     a: (tidak sah lagi)
                                     b: [ptr|len|cap] --> "Sibolga"

Isi di heap tidak disalin. Hanya kepala 24 byte yang berpindah,
dan compiler mencatat bahwa a tidak boleh dipakai lagi.`),
    h("Pendalaman: drop, saat pembersihan terjadi"),
    p("Ketika pemilik keluar cakupan, Rust memanggil **drop** pada nilainya: kode pembersih yang membebaskan isi heap (untuk String, Vec) atau menutup sumber daya lain (berkas, koneksi jaringan, kunci Mutex). Kamu bisa melihat kapan drop terjadi dengan mengimplementasikan trait `Drop` sendiri. Pola \"sumber daya dibersihkan saat pemiliknya hilang\" disebut **RAII** dan menjadi alasan Rust tidak butuh `try/finally` untuk menutup berkas."),
    kode("Melihat urutan drop", R`struct Penanda(&'static str);

impl Drop for Penanda {
    fn drop(&mut self) {
        println!("drop {}", self.0);
    }
}

fn main() {
    let _a = Penanda("a");
    {
        let _b = Penanda("b");
        println!("akhir blok dalam");
    }
    let c = Penanda("c");
    let _d = c;
    println!("akhir main");
}`, "Urutan keluaran: b dibuang di akhir blok dalam; di akhir main, nilai dibuang dalam urutan **terbalik** dari pembuatannya (d lalu a). Perhatikan bahwa `c` tidak dibuang sendiri, karena nilainya sudah berpindah ke `_d`."),
    h("Pendalaman: Copy, Clone, dan arti \"salinan\""),
    p("Mengapa angka disalin tetapi String dipindahkan? Karena menyalin angka berarti menyalin beberapa byte di stack: murah, dan tidak ada sumber daya yang perlu dibersihkan dua kali. Tipe yang aman disalin dengan cara itu ditandai trait **`Copy`**. Tipe yang memiliki sesuatu di heap tidak boleh `Copy`, karena salinan byte kepalanya akan berbagi isi heap yang sama. Untuk tipe seperti itu ada **`Clone`**: salinan **dalam** yang benar-benar membuat isi heap baru. `Clone` harus dipanggil eksplisit (`.clone()`) karena biayanya bisa besar: menyalin String sepanjang satu juta huruf berarti menyalin satu juta huruf."),
    poin("**Move** (bawaan untuk tipe non-Copy): pindah tanggung jawab, biaya hampir nol, sumber tidak bisa dipakai lagi.", "**Copy** (otomatis untuk tipe Copy): salin byte, biaya kecil, sumber tetap bisa dipakai.", "**Clone** (eksplisit): salin dalam, biaya sebanding ukuran data, sumber tetap bisa dipakai."),
    p("Desain ini membuat biaya program **terlihat** di kode: setiap kali kamu melihat `.clone()`, kamu tahu ada penyalinan yang mungkin mahal. Di bahasa lain, penyalinan atau berbagi referensi terjadi diam-diam, dan kamu baru sadar saat program lambat atau ada data yang berubah secara misterius."),
    h("Pendalaman: memindahkan bukan berarti boros"),
    p("Pemula sering khawatir bahwa \"memindahkan\" String ke fungsi lalu mengembalikannya itu mahal. Tidak: yang berpindah hanya kepala 24 byte, isinya tetap di tempat. Kesulitan sesungguhnya dari memindahkan adalah **ergonomi**: pemanggil kehilangan akses ke nilainya. Untuk kebanyakan fungsi yang hanya perlu membaca atau mengubah, solusinya adalah **meminjam** (pelajaran berikutnya). Memindahkan tepat digunakan ketika fungsi memang perlu memiliki nilai itu: menyimpannya di struct, mengirimnya ke thread lain, atau mengubahnya menjadi sesuatu yang baru."),
    kode("Kapan fungsi sebaiknya mengambil kepemilikan", R`struct Laporan {
    judul: String,
}

fn buat_laporan(judul: String) -> Laporan {
    Laporan { judul }
}

fn panjang_judul(judul: &str) -> usize {
    judul.chars().count()
}

fn main() {
    let j = String::from("Rekap SE2026");
    println!("{}", panjang_judul(&j));
    let lap = buat_laporan(j);
    println!("{}", lap.judul);
}`, "`buat_laporan` menyimpan judul di dalam struct, jadi wajar ia mengambil kepemilikan. `panjang_judul` hanya membaca, jadi cukup meminjam."),
  ],
  'rs-113-borrow': [
    h("Pendalaman: referensi itu apa, secara fisik"),
    p("Referensi `&x` adalah **alamat memori** tempat `x` berada, dibungkus dengan jaminan dari compiler bahwa alamat itu selalu sah selama referensi dipakai. Secara fisik ukurannya hanya 8 byte (atau 16 byte untuk `&str` dan `&[T]`, karena ikut membawa panjang). Mengoper referensi ke fungsi karena itu sangat murah, berapa pun besar data yang ditunjuknya. Yang membuat referensi Rust istimewa dibanding pointer di C adalah **jaminannya**: referensi Rust tidak pernah null, tidak pernah menunjuk ke memori yang sudah dibebaskan, dan aturan `&`/`&mut` mencegah perubahan saat data sedang dibaca."),
    h("Pendalaman: aturan peminjaman sebagai aturan baca-tulis"),
    p("Aturan \"banyak `&` ATAU satu `&mut`\" sering disebut juga **aliasing XOR mutability**: sebuah data boleh *dibagi* (punya banyak alias) atau boleh *diubah*, tetapi tidak keduanya pada saat yang sama. Aturan ini bukan penemuan Rust; ini aturan yang sama dengan basis data (banyak pembaca atau satu penulis), sistem berkas, dan dokumen bersama. Rust hanya memeriksanya secara otomatis saat kompilasi. Bug yang dicegahnya sangat nyata:"),
    poin("**Iterator invalidation**: menambah elemen ke daftar sambil menelusurinya. Di Java menghasilkan `ConcurrentModificationException` saat berjalan; di C++ perilaku tak terdefinisi; di Rust ditolak saat kompilasi.", "**Referensi basi**: menyimpan penunjuk ke elemen Vec, lalu Vec membesar dan pindah ke memori baru, sehingga penunjuk lama menunjuk ke memori yang sudah dibebaskan.", "**Data race**: dua thread mengubah data yang sama bersamaan. Di Rust, `&mut` yang eksklusif membuat hal ini mustahil (modul 7)."),
    kode("Ditolak: mengubah koleksi sambil menelusurinya", R`fn main() {
    let mut daftar = vec![1, 2, 3];
    for x in &daftar {
        if *x == 2 {
            daftar.push(4);
        }
    }
    println!("{:?}", daftar);
}`, "Error E0502: `daftar` sedang dipinjam oleh loop, jadi tidak boleh dipinjam ubah oleh `push`. Solusinya biasanya mengumpulkan perubahan dulu, lalu menerapkannya setelah loop selesai."),
    kode("Diperbaiki: kumpulkan dulu, ubah kemudian", R`fn main() {
    let mut daftar = vec![1, 2, 3];
    let mut tambahan = Vec::new();
    for x in &daftar {
        if *x == 2 {
            tambahan.push(4);
        }
    }
    daftar.extend(tambahan);
    println!("{:?}", daftar);
}`),
    h("Pendalaman: umur pinjaman (non-lexical lifetimes)"),
    p("Dulu (sebelum 2018), compiler Rust menganggap pinjaman hidup sampai akhir blok tempat referensi dibuat, sehingga banyak kode yang sebenarnya aman ikut ditolak. Sekarang compiler memakai **non-lexical lifetimes (NLL)**: pinjaman dianggap selesai setelah **pemakaian terakhirnya**, bukan di akhir blok. Inilah sebabnya contoh \"pinjaman berakhir setelah pemakaian terakhir\" di atas diterima. Saat membaca pesan galat peminjaman, carilah selalu tiga titik: di mana pinjaman dibuat, di mana konflik terjadi, dan di mana pinjaman pertama **masih dipakai lagi**. Seringkali perbaikannya cukup memindahkan baris pemakaian itu ke atas."),
    h("Pendalaman: dereferensi otomatis"),
    p("Kamu mungkin heran: mengapa `s.push(\'.\')` bekerja langsung pada `s: &mut String` tanpa `*`, tetapi `*angka += 1` butuh `*`? Karena saat memanggil metode dengan titik, Rust otomatis menambah atau mengurangi `&` dan `*` sampai metodenya cocok (*auto-deref* / *auto-ref*). Operator seperti `+=` tidak mendapat bantuan ini untuk angka, jadi kamu harus menulis `*` sendiri. Aturan praktis: **metode → tidak perlu `*`; operator dan penugasan langsung → perlu `*`**."),
    kode("Kapan perlu bintang", R`fn proses(teks: &mut String, angka: &mut i32, daftar: &mut Vec<i32>) {
    teks.push('!');
    daftar.push(*angka);
    *angka += 1;
    let panjang = teks.len();
    *angka += panjang as i32;
}

fn main() {
    let mut t = String::from("ok");
    let mut n = 10;
    let mut v = Vec::new();
    proses(&mut t, &mut n, &mut v);
    println!("{t} {n} {:?}", v);
}`),
    h("Pendalaman: memilih jenis parameter"),
    tabel(["Fungsi perlu…", "Parameter", "Pemanggil menulis", "Setelah dipanggil"], ["hanya membaca", "`&T` (atau `&str`, `&[T]`)", "`f(&x)`", "x utuh, bisa dipakai"], ["mengubah milik pemanggil", "`&mut T`", "`f(&mut x)`", "x ada, isinya mungkin berubah"], ["memiliki (menyimpan, mengubah jadi lain, mengirim ke thread)", "`T`", "`f(x)`", "x tidak bisa dipakai lagi"], ["nilai kecil Copy (angka, bool)", "`T`", "`f(x)`", "x tetap bisa dipakai (disalin)"]),
    p("Mulailah selalu dari pilihan paling \"lemah\" yang cukup: pinjam baca bila bisa, pinjam ubah bila perlu mengubah, ambil kepemilikan hanya bila benar-benar perlu. Fungsi yang meminta lebih sedikit lebih mudah dipakai oleh pemanggilnya."),
  ],
  'rs-114-slice': [
    h("Pendalaman: slice adalah fat pointer"),
    p("Referensi biasa (`&i32`) hanya berisi alamat. Slice (`&[T]` dan `&str`) berisi **alamat + panjang**, sehingga disebut *fat pointer* (penunjuk gemuk, 16 byte). Dengan membawa panjang, slice tahu batasnya sendiri, dan setiap akses diperiksa terhadap batas itu. Karena slice tidak memiliki data, membuat slice tidak menyalin apa pun: `&data[1000..2000]` dari Vec berisi satu juta angka tetap hanya 16 byte."),
    kode("Ukuran berbagai referensi", R`fn main() {
    println!("&i32   : {} byte", size_of::<&i32>());
    println!("&[i32] : {} byte", size_of::<&[i32]>());
    println!("&str   : {} byte", size_of::<&str>());
    println!("Vec    : {} byte", size_of::<Vec<i32>>());
    println!("String : {} byte", size_of::<String>());
}`, "Vec dan String 24 byte (penunjuk, panjang, kapasitas). Slice 16 byte (penunjuk, panjang)."),
    h("Pendalaman: mengapa fungsi sebaiknya menerima slice"),
    p("Prinsip desain yang penting: **terimalah tipe paling umum yang cukup untuk tugasmu**. Fungsi yang menerima `&Vec<f64>` hanya bisa dipanggil dengan Vec. Fungsi yang menerima `&[f64]` bisa dipanggil dengan Vec, array, potongan Vec, potongan array, bahkan data dari struktur lain yang bisa menghasilkan slice. Tidak ada yang hilang: semua yang bisa dilakukan untuk membaca `&Vec` juga bisa dilakukan untuk `&[T]`. Pengecualiannya hanya bila fungsi perlu menambah elemen (`push`), yang butuh `&mut Vec<T>`."),
    h("Pendalaman: slice dan keabsahan"),
    p("Slice meminjam data asalnya, sehingga aturan peminjaman berlaku: selama slice masih dipakai, data asal tidak boleh diubah atau dibuang. Inilah yang mencegah bug klasik \"menyimpan potongan teks lalu teks aslinya dikosongkan\"."),
    kode("Ditolak: slice masih dipakai saat data asal diubah", R`fn main() {
    let mut kalimat = String::from("ikan bakar sibolga");
    let pertama = kalimat.split_whitespace().next().unwrap_or("");
    kalimat.clear();
    println!("{pertama}");
}`, "Error E0502: `kalimat.clear()` butuh pinjaman ubah, tetapi `pertama` (pinjaman baca ke isi kalimat) masih dipakai di baris berikutnya. Di bahasa tanpa pemeriksaan ini, `pertama` akan menunjuk ke teks yang sudah dihapus."),
    h("Pendalaman: slice mutable"),
    p("`&mut [T]` adalah pinjaman ubah ke sebagian deretan. Banyak operasi pustaka standar bekerja di atas slice mutable: `sort`, `reverse`, `swap`, `fill`. Menariknya, kamu bisa membelah satu slice mutable menjadi dua bagian yang **tidak tumpang tindih** dengan `split_at_mut`, lalu mengubah keduanya sekaligus. Compiler mengizinkannya karena dua bagian itu dijamin tidak berbagi elemen."),
    kode("Mengubah sebagian dan membelah", R`fn main() {
    let mut nilai = [5, 3, 9, 1, 7, 2];
    nilai[2..5].sort();
    println!("{:?}", nilai);
    let (kiri, kanan) = nilai.split_at_mut(3);
    kiri[0] = 100;
    kanan[0] = 200;
    println!("{:?}", nilai);
    nilai[4..].fill(0);
    println!("{:?}", nilai);
}`),
  ],
  'rs-115-borrow-checker': [
    h("Pendalaman: berdamai dengan borrow checker"),
    p("Hampir semua orang yang belajar Rust melewati fase \"bertengkar dengan borrow checker\": kode yang terasa wajar ditolak, dan perbaikannya tidak jelas. Fase ini wajar dan akan berlalu. Kuncinya adalah mengubah cara bertanya: bukan \"bagaimana membungkam compiler?\", tetapi **\"bug apa yang sedang dicegah compiler di sini?\"**. Dalam sebagian besar kasus, compiler menunjuk ke situasi yang memang berbahaya di bahasa lain. Dalam sebagian kecil kasus, kodemu sebenarnya aman tetapi compiler belum cukup pintar untuk membuktikannya; untuk kasus itu selalu ada cara menulis ulang yang diterima."),
    h("Pendalaman: lima strategi perbaikan"),
    langkah("**Persempit umur pinjaman.** Pindahkan pemakaian terakhir referensi ke atas, sebelum perubahan. Atau bungkus pemakaian referensi dalam blok `{ }` sendiri.", "**Salin nilai kecil.** Bila yang kamu butuhkan hanya angka dari dalam koleksi, ambil nilainya (`let x = v[0];`) bukan referensinya (`let x = &v[0];`).", "**Pisahkan baca dan tulis.** Kumpulkan dulu apa yang ingin diubah (misalnya indeks atau nilai baru) ke wadah lain, lalu terapkan perubahan setelah selesai membaca.", "**Kembalikan nilai milik, bukan referensi.** Fungsi yang membuat data baru mengembalikan `String`/`Vec`, bukan `&str`/`&[T]`.", "**Kloning sebagai jalan terakhir.** `clone()` selalu berhasil membungkam galat kepemilikan, tetapi dengan biaya. Pakailah dengan sadar, bukan sebagai refleks."),
    kode("Strategi 1: blok untuk mengakhiri pinjaman", R`fn main() {
    let mut nilai = vec![70, 85, 90];
    {
        let tertinggi = nilai.iter().max().unwrap();
        println!("tertinggi sebelum ditambah: {tertinggi}");
    }
    nilai.push(95);
    println!("{:?}", nilai);
}`),
    kode("Strategi 3: kumpulkan indeks, lalu ubah", R`fn main() {
    let mut stok = vec![5, 0, 12, 0, 3];
    let habis: Vec<usize> = stok
        .iter()
        .enumerate()
        .filter(|(_, &n)| n == 0)
        .map(|(i, _)| i)
        .collect();
    for i in habis {
        stok[i] = 10;
    }
    println!("{:?}", stok);
}`, "Membaca dan mengubah dipisahkan menjadi dua tahap. Untuk kasus sesederhana ini `for x in stok.iter_mut()` juga bisa, tetapi pola dua tahap ini berguna saat keputusan perubahan butuh melihat elemen lain."),
    h("Pendalaman: mengapa \"referensi ke variabel lokal\" tidak masuk akal"),
    p("Ingat bahwa variabel lokal hidup di *frame* stack milik fungsi, dan frame itu diangkat ketika fungsi selesai. Mengembalikan `&s` dari fungsi berarti mengembalikan alamat di frame yang **sudah tidak ada**. Di C, ini menghasilkan program yang kadang bekerja dan kadang menghasilkan sampah, tergantung apa yang kebetulan menimpa memori itu. Rust menolaknya saat kompilasi. Pesan galatnya (*missing lifetime specifier* atau *returns a reference to data owned by the current function*) akan lebih masuk akal setelah modul lifetime, tetapi intinya sederhana: **data yang dibuat di dalam fungsi harus dikembalikan sebagai pemilik**, bukan sebagai pinjaman."),
    tabel(["Situasi", "Tipe kembalian yang tepat"], ["fungsi membuat teks baru", "`String`"], ["fungsi memilih bagian dari teks masukan", "`&str` (meminjam dari masukan)"], ["fungsi membuat daftar baru", "`Vec<T>`"], ["fungsi memilih bagian dari slice masukan", "`&[T]`"], ["fungsi memilih satu elemen dari masukan", "`&T` atau `Option<&T>`"]),
    info("Bila kamu benar-benar buntu, membaca pesan lengkap dengan `rustc --explain E0502` (ganti dengan kode galatnya) sering membantu. Dokumentasinya memuat contoh salah dan contoh perbaikan untuk setiap kode galat."),
  ],
  'rs-116-tugas-teks': [
    h("Pendalaman: memilih tanda tangan fungsi"),
    p("Tugas ini sengaja memakai tiga jenis tanda tangan yang berbeda, dan memahami alasannya adalah inti modul ini. `bersihkan(s: &str) -> String` meminjam teks lalu **membuat teks baru** (karena isinya berubah: huruf kecil, spasi dirapikan), sehingga kembaliannya harus dimiliki. `kata_terpanjang(s: &str) -> &str` hanya **memilih bagian** dari teks masukan, sehingga cukup mengembalikan pinjaman ke dalam teks itu tanpa menyalin. `kapital_awal(s: &mut String)` **mengubah teks milik pemanggil di tempat**, sehingga butuh pinjaman ubah dan tidak mengembalikan apa-apa."),
    teks("Tiga pola, tiga tanda tangan", R`buat yang baru     : fn f(masukan: &str) -> String
pilih bagian       : fn f(masukan: &str) -> &str
ubah di tempat     : fn f(sasaran: &mut String)`, "Saat merancang fungsi sendiri, tanyakan: apakah aku membuat sesuatu yang baru, memilih sebagian, atau mengubah milik pemanggil?"),
    h("Pendalaman: biaya alokasi"),
    p("Setiap `String` baru berarti satu permintaan memori ke heap (*alokasi*). Untuk teks pendek dan program kecil, biaya ini tidak terasa. Tetapi bila fungsi dipanggil jutaan kali (misalnya membersihkan isian kuesioner sensus), alokasi yang tidak perlu menjadi beban. Karena itu `kata_terpanjang` yang mengembalikan `&str` bukan hanya \"lebih benar\" secara gaya, tetapi juga lebih cepat: tidak ada alokasi sama sekali. Kebiasaan memilih pinjaman saat cukup adalah salah satu alasan program Rust cepat tanpa perlu dioptimasi khusus."),
    awas("Ubahan huruf besar/kecil Unicode tidak selalu mempertahankan panjang. Huruf Jerman ß menjadi SS saat dikapitalkan, sehingga `to_uppercase()` pada `char` menghasilkan iterator (bisa lebih dari satu huruf), bukan satu `char`. Itulah sebabnya kode kapital awal memakai `collect::<String>()`."),
  ],
};
