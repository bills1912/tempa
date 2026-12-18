/** Pendalaman Modul Rust 2 (ownership & borrowing): penjelasan panjang dan konseptual. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, h, info, kode, langkah, p, poin, tabel, teks } from './penjelasan/bantu.ts';

export const DALAM_2: Record<string, BlokMateri[]> = {
  'rs-111-string': [
    h("Pendalaman: tiga wilayah memori — stack, heap, dan data statis"),
    p("Untuk benar-benar memahami `String` dan `&str` (dan seluruh modul ini), kamu perlu gambaran tentang **di mana** data disimpan. Program yang berjalan memakai tiga wilayah memori utama, dan masing-masing punya sifat yang sangat berbeda:"),
    tabel(["Wilayah", "Isinya", "Sifat", "Siapa yang membersihkan"], ["**Stack** (tumpukan)", "local variable berukuran tetap: angka, bool, char, array, tuple, struct kecil, dan \"kepala\" dari String/Vec", "sangat cepat; ukuran setiap nilai harus diketahui saat compile time; otomatis dibuang saat function selesai", "otomatis saat function/block selesai"], ["**Heap**", "data yang ukurannya baru diketahui atau bisa berubah saat runtime: isi String, isi Vec, isi HashMap", "lebih lambat (perlu meminta memori ke sistem); ukurannya fleksibel", "di Rust: owner-nya, tepat saat owner keluar scope"], ["**Data statis**", "literal teks `\"halo\"`, `const`, `static`", "ada sejak program dimulai sampai selesai; tidak bisa berubah", "tidak pernah dibersihkan (hidup sepanjang program)"]),
    p("Stack bekerja seperti tumpukan piring: setiap kali function dipanggil, satu \"piring\" (disebut *frame*) berisi semua local variable-nya diletakkan di atas; ketika function selesai, piring itu diangkat dan semua isinya hilang sekaligus. Ini sangat cepat, tetapi syaratnya ukuran setiap variable harus pasti diketahui saat compile time. Teks yang dibaca dari pengguna atau dari file tidak bisa diketahui panjangnya saat compile time, sehingga isinya harus disimpan di **heap**, wilayah memori fleksibel tempat program bisa meminta ruang sebesar apa pun saat runtime."),
    h("Pendalaman: anatomi sebuah String"),
    p("Sebuah `String` sebenarnya terdiri dari **dua bagian**. Di stack ada \"kepala\" berukuran tetap 24 byte (di komputer 64-bit) berisi tiga angka: **pointer** ke lokasi teks di heap, **panjang** (berapa byte yang terpakai), dan **kapasitas** (berapa byte yang sudah dipesan). Isi teksnya sendiri berada di heap. Ketika kamu `push_str` dan kapasitas tidak cukup, String meminta ruang baru yang lebih besar di heap, meng-copy isinya ke sana, lalu membebaskan ruang lama."),
    teks("Gambaran memori sebuah String", R`let s = String::from("Sibolga");

  STACK (variabel s)               HEAP
  +-----------+----------+        +---+---+---+---+---+---+---+
  | penunjuk  | -------- | -----> | S | i | b | o | l | g | a |
  | panjang   |    7     |        +---+---+---+---+---+---+---+
  | kapasitas |    7     |
  +-----------+----------+`, "Kepala di stack, isi di heap. Saat `s` keluar scope, Rust membebaskan isi di heap lalu membuang kepalanya."),
    kode("Melihat panjang dan kapasitas", R`fn main() {
    let mut s = String::with_capacity(4);
    println!("panjang {} kapasitas {}", s.len(), s.capacity());
    for kata in ["Si", "bol", "ga", " Kota"] {
        s.push_str(kata);
        println!("{:<14} panjang {:>2} kapasitas {:>2}", s, s.len(), s.capacity());
    }
    println!("ukuran kepala String di stack: {} byte", size_of::<String>());
}`, "Perhatikan kapasitas bertambah dua kali lipat ketika penuh. Strategi ini membuat penambahan teks rata-rata tetap cepat walaupun sesekali perlu me-move isi."),
    h("Pendalaman: &str adalah jendela, bukan wadah"),
    p("`&str` hanya terdiri dari dua angka: **pointer** ke awal teks dan **panjang**. Ia tidak punya kapasitas karena tidak bisa menambah teks; ia tidak memiliki teks itu, hanya \"melihat\" teks milik orang lain. Teks itu bisa berada di mana saja: di heap milik sebuah `String`, atau di data statis program (untuk literal). Karena itu satu function dengan parameter `&str` bisa menerima keduanya. Analoginya: `String` adalah **buku milikmu** yang bisa kamu tulisi; `&str` adalah **jari yang menunjuk** ke beberapa halaman dari suatu buku, entah buku siapa."),
    kode("Satu String, banyak jendela", R`fn main() {
    let alamat = String::from("Jalan Sisingamangaraja, Sibolga");
    let jalan: &str = &alamat[..22];
    let kota: &str = &alamat[24..];
    let literal: &str = "Sumatera Utara";
    println!("[{jalan}] [{kota}] [{literal}]");
    println!("ukuran &str: {} byte", size_of::<&str>());
}`, "`jalan` dan `kota` menunjuk ke bagian berbeda dari isi `alamat` di heap, tanpa meng-copy satu huruf pun. `literal` menunjuk ke data statis program."),
    h("Pendalaman: mengapa teks tidak bisa diindeks dengan angka"),
    p("Di Python, `teks[0]` memberikan huruf pertama. Di Rust, `teks[0]` ditolak. Alasannya UTF-8: huruf tidak selalu 1 byte. Bila Rust mengizinkan `teks[3]`, apakah artinya byte ke-3 (yang bisa berada di tengah huruf é) atau huruf ke-3 (yang untuk menemukannya harus membaca teks dari awal, sehingga lambat)? Daripada memilih salah satu arti secara diam-diam dan membuatmu terkejut, Rust memaksamu menyatakan maksudmu: `teks.as_bytes()[3]` untuk byte, `teks.chars().nth(3)` untuk huruf, atau potongan `&teks[a..b]` dengan batas byte yang kamu tanggung keabsahannya. Ini pattern desain Rust yang akan sering kamu temui: **operasi yang mahal atau ambigu tidak disembunyikan di balik syntax yang terlihat murah**."),
    kode("Byte, huruf, dan potongan", R`fn main() {
    let t = "José";
    println!("byte: {:?}", t.as_bytes());
    println!("huruf ke-3: {:?}", t.chars().nth(3));
    println!("byte ke-3: {}", t.as_bytes()[3]);
    println!("aman dipotong di 3? {}", t.is_char_boundary(3));
    println!("aman dipotong di 4? {}", t.is_char_boundary(4));
}`, "Huruf é disimpan sebagai dua byte (195, 169). Memotong di byte ke-4 berarti memotong di tengah é, sehingga `&t[..4]` akan panic."),
    h("Pendalaman: kapan memakai String, kapan &str"),
    langkah("**Parameter function yang hanya membaca teks** → `&str`. Caller bebas memberi literal, String, atau potongan.", "**Return value yang berupa teks baru** (hasil format, gabungan, perubahan huruf) → `String`, karena teks baru harus dimiliki seseorang dan function yang membuatnya akan selesai.", "**Return value yang berupa bagian dari input** (kata pertama, bagian setelah titik dua) → `&str`, karena tidak perlu meng-copy.", "**Field struct** → hampir selalu `String`, agar struct memiliki datanya sendiri dan tidak terikat umur teks lain (struct dengan `&str` butuh lifetime, modul 6).", "**Parameter yang perlu mengubah teks caller** → `&mut String`."),
    info("Ada juga `char`, `&[u8]` (deretan byte mentah), `OsString` dan `PathBuf` (nama file dari sistem operasi, yang belum tentu UTF-8 valid). Untuk pemula, `String` dan `&str` sudah mencakup hampir semua kebutuhan."),
  ],
  'rs-112-ownership': [
    h("Pendalaman: masalah yang ingin dipecahkan, secara sungguh-sungguh"),
    p("Setiap bahasa pemrograman harus menjawab pertanyaan yang sama: **kapan memori di heap boleh dibebaskan?** Terlalu cepat, dan program akan membaca memori yang sudah dipakai untuk hal lain (bug *use after free*, sumber crash dan celah keamanan). Terlalu lambat atau lupa, dan program terus menumpuk memori sampai habis (*memory leak*). Membebaskan dua kali (*double free*) merusak struktur internal pengelola memori. Ketiga jenis bug ini menyumbang sekitar 70% celah keamanan serius di software besar seperti Windows dan Chrome, menurut laporan Microsoft dan Google."),
    tabel(["Pendekatan", "Contoh bahasa", "Cara kerja", "Harga yang dibayar"], ["Manual", "C, C++ (gaya lama)", "programmer memanggil `free`/`delete` sendiri", "bug memori sangat mudah terjadi"], ["Garbage collector", "Python, Java, Go, JavaScript", "program sesekali berhenti sebentar untuk mencari memori yang tidak terpakai", "jeda tak terduga, konsumsi memori lebih besar, kurang cocok untuk sistem waktu nyata"], ["Ownership", "Rust", "compiler menentukan saat pembebasan dari struktur kode", "kamu harus mengikuti aturan ownership; kurva belajar lebih curam"]),
    p("Rust memilih jalan ketiga: memori dibebaskan **tepat** saat owner-nya keluar scope, dan aturan ownership diperiksa compiler sehingga tidak mungkin ada yang memakai memori setelah dibebaskan. Tidak ada biaya saat runtime, karena semua \"perhitungan\" sudah dilakukan saat compile time. Inilah yang dimaksud slogan Rust: *memory safety without garbage collection*."),
    h("Pendalaman: mengapa harus tepat satu owner"),
    p("Bayangkan `let b = a;` untuk String **meng-copy kepalanya saja** (pointer, panjang, kapasitas), seperti yang terjadi di banyak bahasa. Sekarang `a` dan `b` sama-sama menunjuk ke isi yang sama di heap. Saat scope berakhir, siapa yang membebaskan isi itu? Bila keduanya, terjadi *double free*. Bila tidak ada, terjadi kebocoran. Bila salah satu, yang lain akan menunjuk memori yang sudah bebas. Satu-satunya jawaban yang selalu aman adalah: **hanya satu yang bertanggung jawab**. Maka setelah `let b = a;`, Rust menganggap tanggung jawab sudah berpindah ke `b`, dan `a` dinonaktifkan oleh compiler. Tidak ada byte yang di-copy dari heap; yang berpindah hanya hak dan tanggung jawab."),
    teks("Apa yang terjadi pada let b = a;", R`Sebelum:                          Sesudah:
  a: [ptr|len|cap] --> "Sibolga"     a: (tidak sah lagi)
                                     b: [ptr|len|cap] --> "Sibolga"

Isi di heap tidak disalin. Hanya kepala 24 byte yang berpindah,
dan compiler mencatat bahwa a tidak boleh dipakai lagi.`),
    h("Pendalaman: drop, saat pembersihan terjadi"),
    p("Ketika owner keluar scope, Rust memanggil **drop** pada nilainya: kode pembersih yang membebaskan isi heap (untuk String, Vec) atau menutup sumber daya lain (file, koneksi jaringan, kunci Mutex). Kamu bisa melihat kapan drop terjadi dengan mengimplementasikan trait `Drop` sendiri. Pattern \"sumber daya dibersihkan saat owner-nya hilang\" disebut **RAII** dan menjadi alasan Rust tidak butuh `try/finally` untuk menutup file."),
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
}`, "Urutan output: b dibuang di akhir block dalam; di akhir main, nilai dibuang dalam urutan **terbalik** dari pembuatannya (d lalu a). Perhatikan bahwa `c` tidak dibuang sendiri, karena nilainya sudah berpindah ke `_d`."),
    h("Pendalaman: Copy, Clone, dan arti \"copy\""),
    p("Mengapa angka di-copy tetapi String di-move? Karena meng-copy angka berarti meng-copy beberapa byte di stack: murah, dan tidak ada sumber daya yang perlu dibersihkan dua kali. Type yang aman di-copy dengan cara itu ditandai trait **`Copy`**. Type yang memiliki sesuatu di heap tidak boleh `Copy`, karena copy byte kepalanya akan berbagi isi heap yang sama. Untuk type seperti itu ada **`Clone`**: copy **dalam** yang benar-benar membuat isi heap baru. `Clone` harus dipanggil eksplisit (`.clone()`) karena biayanya bisa besar: meng-copy String sepanjang satu juta huruf berarti meng-copy satu juta huruf."),
    poin("**Move** (bawaan untuk type non-Copy): pindah tanggung jawab, biaya hampir nol, sumber tidak bisa dipakai lagi.", "**Copy** (otomatis untuk type Copy): salin byte, biaya kecil, sumber tetap bisa dipakai.", "**Clone** (eksplisit): salin dalam, biaya sebanding ukuran data, sumber tetap bisa dipakai."),
    p("Desain ini membuat biaya program **terlihat** di kode: setiap kali kamu melihat `.clone()`, kamu tahu ada copying yang mungkin mahal. Di bahasa lain, copying atau berbagi reference terjadi diam-diam, dan kamu baru sadar saat program lambat atau ada data yang berubah secara misterius."),
    h("Pendalaman: me-move bukan berarti boros"),
    p("Pemula sering khawatir bahwa \"me-move\" String ke function lalu mengembalikannya itu mahal. Tidak: yang berpindah hanya kepala 24 byte, isinya tetap di tempat. Kesulitan sesungguhnya dari me-move adalah **ergonomi**: caller kehilangan akses ke nilainya. Untuk kebanyakan function yang hanya perlu membaca atau mengubah, solusinya adalah **mem-borrow** (pelajaran berikutnya). Me-move tepat digunakan ketika function memang perlu memiliki nilai itu: menyimpannya di struct, mengirimnya ke thread lain, atau mengubahnya menjadi sesuatu yang baru."),
    kode("Kapan function sebaiknya mengambil ownership", R`struct Laporan {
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
}`, "`buat_laporan` menyimpan judul di dalam struct, jadi wajar ia mengambil ownership. `panjang_judul` hanya membaca, jadi cukup mem-borrow."),
  ],
  'rs-113-borrow': [
    h("Pendalaman: reference itu apa, secara fisik"),
    p("Reference `&x` adalah **alamat memori** tempat `x` berada, dibungkus dengan jaminan dari compiler bahwa alamat itu selalu sah selama reference dipakai. Secara fisik ukurannya hanya 8 byte (atau 16 byte untuk `&str` dan `&[T]`, karena ikut membawa panjang). Mengoper reference ke function karena itu sangat murah, berapa pun besar data yang ditunjuknya. Yang membuat reference Rust istimewa dibanding pointer di C adalah **jaminannya**: reference Rust tidak pernah null, tidak pernah menunjuk ke memori yang sudah dibebaskan, dan aturan `&`/`&mut` mencegah perubahan saat data sedang dibaca."),
    h("Pendalaman: borrowing rules sebagai aturan baca-tulis"),
    p("Aturan \"banyak `&` ATAU satu `&mut`\" sering disebut juga **aliasing XOR mutability**: sebuah data boleh *dibagi* (punya banyak alias) atau boleh *diubah*, tetapi tidak keduanya pada saat yang sama. Aturan ini bukan penemuan Rust; ini aturan yang sama dengan database (banyak pembaca atau satu penulis), sistem file, dan dokumen bersama. Rust hanya memeriksanya secara otomatis saat compile time. Bug yang dicegahnya sangat nyata:"),
    poin("**Iterator invalidation**: menambah element ke daftar sambil menelusurinya. Di Java menghasilkan `ConcurrentModificationException` saat runtime; di C++ perilaku tak terdefinisi; di Rust ditolak saat compile time.", "**Reference basi**: menyimpan pointer ke element Vec, lalu Vec membesar dan pindah ke memori baru, sehingga pointer lama menunjuk ke memori yang sudah dibebaskan.", "**Data race**: dua thread mengubah data yang sama bersamaan. Di Rust, `&mut` yang eksklusif membuat hal ini mustahil (modul 7)."),
    kode("Ditolak: mengubah koleksi sambil menelusurinya", R`fn main() {
    let mut daftar = vec![1, 2, 3];
    for x in &daftar {
        if *x == 2 {
            daftar.push(4);
        }
    }
    println!("{:?}", daftar);
}`, "Error E0502: `daftar` sedang di-borrow oleh loop, jadi tidak boleh di-borrow ubah oleh `push`. Solusinya biasanya mengumpulkan perubahan dulu, lalu menerapkannya setelah loop selesai."),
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
    h("Pendalaman: umur borrow (non-lexical lifetimes)"),
    p("Dulu (sebelum 2018), compiler Rust menganggap borrow hidup sampai akhir block tempat reference dibuat, sehingga banyak kode yang sebenarnya aman ikut ditolak. Sekarang compiler memakai **non-lexical lifetimes (NLL)**: borrow dianggap selesai setelah **pemakaian terakhirnya**, bukan di akhir block. Inilah sebabnya contoh \"borrow berakhir setelah pemakaian terakhir\" di atas diterima. Saat membaca error message borrowing, carilah selalu tiga titik: di mana borrow dibuat, di mana konflik terjadi, dan di mana borrow pertama **masih dipakai lagi**. Seringkali perbaikannya cukup me-move baris pemakaian itu ke atas."),
    h("Pendalaman: dereference otomatis"),
    p("Kamu mungkin heran: mengapa `s.push(\'.\')` bekerja langsung pada `s: &mut String` tanpa `*`, tetapi `*angka += 1` butuh `*`? Karena saat memanggil method dengan titik, Rust otomatis menambah atau mengurangi `&` dan `*` sampai method-nya cocok (*auto-deref* / *auto-ref*). Operator seperti `+=` tidak mendapat bantuan ini untuk angka, jadi kamu harus menulis `*` sendiri. Aturan praktis: **metode → tidak perlu `*`; operator dan penugasan langsung → perlu `*`**."),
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
    tabel(["Function perlu…", "Parameter", "Caller menulis", "Setelah dipanggil"], ["hanya membaca", "`&T` (atau `&str`, `&[T]`)", "`f(&x)`", "x utuh, bisa dipakai"], ["mengubah milik caller", "`&mut T`", "`f(&mut x)`", "x ada, isinya mungkin berubah"], ["memiliki (menyimpan, mengubah jadi lain, mengirim ke thread)", "`T`", "`f(x)`", "x tidak bisa dipakai lagi"], ["nilai kecil Copy (angka, bool)", "`T`", "`f(x)`", "x tetap bisa dipakai (di-copy)"]),
    p("Mulailah selalu dari pilihan paling \"lemah\" yang cukup: immutable borrow bila bisa, mutable borrow bila perlu mengubah, ambil ownership hanya bila benar-benar perlu. Function yang meminta lebih sedikit lebih mudah dipakai oleh caller-nya."),
  ],
  'rs-114-slice': [
    h("Pendalaman: slice adalah fat pointer"),
    p("Reference biasa (`&i32`) hanya berisi alamat. Slice (`&[T]` dan `&str`) berisi **alamat + panjang**, sehingga disebut *fat pointer* (pointer gemuk, 16 byte). Dengan membawa panjang, slice tahu batasnya sendiri, dan setiap akses diperiksa terhadap batas itu. Karena slice tidak memiliki data, membuat slice tidak meng-copy apa pun: `&data[1000..2000]` dari Vec berisi satu juta angka tetap hanya 16 byte."),
    kode("Ukuran berbagai reference", R`fn main() {
    println!("&i32   : {} byte", size_of::<&i32>());
    println!("&[i32] : {} byte", size_of::<&[i32]>());
    println!("&str   : {} byte", size_of::<&str>());
    println!("Vec    : {} byte", size_of::<Vec<i32>>());
    println!("String : {} byte", size_of::<String>());
}`, "Vec dan String 24 byte (pointer, panjang, kapasitas). Slice 16 byte (pointer, panjang)."),
    h("Pendalaman: mengapa function sebaiknya menerima slice"),
    p("Prinsip desain yang penting: **terimalah type paling umum yang cukup untuk tugasmu**. Function yang menerima `&Vec<f64>` hanya bisa dipanggil dengan Vec. Function yang menerima `&[f64]` bisa dipanggil dengan Vec, array, potongan Vec, potongan array, bahkan data dari struktur lain yang bisa menghasilkan slice. Tidak ada yang hilang: semua yang bisa dilakukan untuk membaca `&Vec` juga bisa dilakukan untuk `&[T]`. Pengecualiannya hanya bila function perlu menambah element (`push`), yang butuh `&mut Vec<T>`."),
    h("Pendalaman: slice dan keabsahan"),
    p("Slice mem-borrow data asalnya, sehingga borrowing rules berlaku: selama slice masih dipakai, data asal tidak boleh diubah atau dibuang. Inilah yang mencegah bug klasik \"menyimpan potongan teks lalu teks aslinya dikosongkan\"."),
    kode("Ditolak: slice masih dipakai saat data asal diubah", R`fn main() {
    let mut kalimat = String::from("ikan bakar sibolga");
    let pertama = kalimat.split_whitespace().next().unwrap_or("");
    kalimat.clear();
    println!("{pertama}");
}`, "Error E0502: `kalimat.clear()` butuh mutable borrow, tetapi `pertama` (immutable borrow ke isi kalimat) masih dipakai di baris berikutnya. Di bahasa tanpa pemeriksaan ini, `pertama` akan menunjuk ke teks yang sudah dihapus."),
    h("Pendalaman: slice mutable"),
    p("`&mut [T]` adalah mutable borrow ke sebagian deretan. Banyak operasi standard library bekerja di atas slice mutable: `sort`, `reverse`, `swap`, `fill`. Menariknya, kamu bisa membelah satu slice mutable menjadi dua bagian yang **tidak tumpang tindih** dengan `split_at_mut`, lalu mengubah keduanya sekaligus. Compiler mengizinkannya karena dua bagian itu dijamin tidak berbagi element."),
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
    langkah("**Persempit umur borrow.** Pindahkan pemakaian terakhir reference ke atas, sebelum perubahan. Atau bungkus pemakaian reference dalam block `{ }` sendiri.", "**Salin nilai kecil.** Bila yang kamu butuhkan hanya angka dari dalam koleksi, ambil nilainya (`let x = v[0];`) bukan reference-nya (`let x = &v[0];`).", "**Pisahkan baca dan tulis.** Kumpulkan dulu apa yang ingin diubah (misalnya index atau nilai baru) ke wadah lain, lalu terapkan perubahan setelah selesai membaca.", "**Kembalikan nilai milik, bukan reference.** Function yang membuat data baru mengembalikan `String`/`Vec`, bukan `&str`/`&[T]`.", "**Kloning sebagai jalan terakhir.** `clone()` selalu berhasil membungkam error ownership, tetapi dengan biaya. Pakailah dengan sadar, bukan sebagai refleks."),
    kode("Strategi 1: block untuk mengakhiri borrow", R`fn main() {
    let mut nilai = vec![70, 85, 90];
    {
        let tertinggi = nilai.iter().max().unwrap();
        println!("tertinggi sebelum ditambah: {tertinggi}");
    }
    nilai.push(95);
    println!("{:?}", nilai);
}`),
    kode("Strategi 3: kumpulkan index, lalu ubah", R`fn main() {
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
}`, "Membaca dan mengubah dipisahkan menjadi dua tahap. Untuk kasus sesederhana ini `for x in stok.iter_mut()` juga bisa, tetapi pattern dua tahap ini berguna saat keputusan perubahan butuh melihat element lain."),
    h("Pendalaman: mengapa \"reference ke local variable\" tidak masuk akal"),
    p("Ingat bahwa local variable hidup di *frame* stack milik function, dan frame itu diangkat ketika function selesai. Mengembalikan `&s` dari function berarti mengembalikan alamat di frame yang **sudah tidak ada**. Di C, ini menghasilkan program yang kadang bekerja dan kadang menghasilkan sampah, tergantung apa yang kebetulan menimpa memori itu. Rust menolaknya saat compile time. Error message-nya (*missing lifetime specifier* atau *returns a reference to data owned by the current function*) akan lebih masuk akal setelah modul lifetime, tetapi intinya sederhana: **data yang dibuat di dalam function harus dikembalikan sebagai owner**, bukan sebagai borrow."),
    tabel(["Situasi", "Return type yang tepat"], ["function membuat teks baru", "`String`"], ["function memilih bagian dari teks input", "`&str` (mem-borrow dari input)"], ["function membuat daftar baru", "`Vec<T>`"], ["function memilih bagian dari slice input", "`&[T]`"], ["function memilih satu element dari input", "`&T` atau `Option<&T>`"]),
    info("Bila kamu benar-benar buntu, membaca pesan lengkap dengan `rustc --explain E0502` (ganti dengan error code-nya) sering membantu. Dokumentasinya memuat contoh salah dan contoh perbaikan untuk setiap error code."),
  ],
  'rs-116-tugas-teks': [
    h("Pendalaman: memilih function signature"),
    p("Tugas ini sengaja memakai tiga jenis signature yang berbeda, dan memahami alasannya adalah inti modul ini. `bersihkan(s: &str) -> String` mem-borrow teks lalu **membuat teks baru** (karena isinya berubah: huruf kecil, spasi dirapikan), sehingga kembaliannya harus dimiliki. `kata_terpanjang(s: &str) -> &str` hanya **memilih bagian** dari teks input, sehingga cukup mengembalikan borrow ke dalam teks itu tanpa meng-copy. `kapital_awal(s: &mut String)` **mengubah teks milik caller di tempat**, sehingga butuh mutable borrow dan tidak mengembalikan apa-apa."),
    teks("Tiga pattern, tiga signature", R`buat yang baru     : fn f(masukan: &str) -> String
pilih bagian       : fn f(masukan: &str) -> &str
ubah di tempat     : fn f(sasaran: &mut String)`, "Saat merancang function sendiri, tanyakan: apakah aku membuat sesuatu yang baru, memilih sebagian, atau mengubah milik caller?"),
    h("Pendalaman: biaya allocation"),
    p("Setiap `String` baru berarti satu request memori ke heap (*alokasi*). Untuk teks pendek dan program kecil, biaya ini tidak terasa. Tetapi bila function dipanggil jutaan kali (misalnya membersihkan isian kuesioner sensus), allocation yang tidak perlu menjadi beban. Karena itu `kata_terpanjang` yang mengembalikan `&str` bukan hanya \"lebih benar\" secara gaya, tetapi juga lebih cepat: tidak ada allocation sama sekali. Kebiasaan memilih borrow saat cukup adalah salah satu alasan program Rust cepat tanpa perlu dioptimasi khusus."),
    awas("Ubahan huruf besar/kecil Unicode tidak selalu mempertahankan panjang. Huruf Jerman ß menjadi SS saat dikapitalkan, sehingga `to_uppercase()` pada `char` menghasilkan iterator (bisa lebih dari satu huruf), bukan satu `char`. Itulah sebabnya kode kapital awal memakai `collect::<String>()`."),
  ],
};
