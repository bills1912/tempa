/** Pendalaman Modul Rust 1: penjelasan panjang, konseptual, dan filosofis untuk setiap pelajaran. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, h, info, kode, kodeMentah, langkah, p, poin, tabel, teks } from './penjelasan/bantu.ts';

export const DALAM_1: Record<string, BlokMateri[]> = {
  'rs-101-halo': [
    h("Pendalaman: apa yang sebenarnya terjadi saat program Rust dijalankan"),
    p("Sebelum menulis lebih banyak kode, ada baiknya kamu punya gambaran utuh tentang perjalanan sebuah program Rust, karena hampir semua aturan Rust yang terasa \"rewel\" berasal dari gambaran ini. Di Python, kamu menulis berkas `.py`, lalu penerjemah (interpreter) Python membaca berkas itu baris demi baris **saat program berjalan**. Bila ada kesalahan di baris 200, kamu baru tahu ketika program sampai di baris 200. Di Rust, alurnya berbeda: kode sumbermu lebih dulu dibaca seluruhnya oleh **compiler** (`rustc`), diperiksa secara menyeluruh, lalu diterjemahkan menjadi **program mesin** (berkas biner) yang bisa langsung dijalankan oleh prosesor. Pemeriksaan ini terjadi **sebelum** program pernah berjalan satu kali pun."),
    langkah("**Parsing**: compiler membaca teks kodemu dan memastikan tata bahasanya benar: kurung berpasangan, titik koma di tempatnya, kata kunci dipakai dengan benar.", "**Resolusi nama**: setiap nama (variabel, fungsi, tipe) dicari asal-usulnya. Di sinilah error *cannot find value* muncul.", "**Pemeriksaan tipe**: setiap ekspresi diberi tipe, dan compiler memastikan tipe-tipe itu cocok. Di sinilah error *mismatched types* muncul.", "**Pemeriksaan kepemilikan (borrow checker)**: compiler memastikan setiap nilai punya pemilik yang jelas dan tidak ada akses memori yang berbahaya. Ini ciri khas Rust yang dibahas di modul 2.", "**Pembuatan kode mesin**: setelah semua lolos, kode diterjemahkan dan dioptimalkan menjadi program biner."),
    p("Karena seluruh pemeriksaan ini terjadi di depan, kalimat yang sering diucapkan programmer Rust adalah: *\"kalau sudah lolos kompilasi, biasanya program sudah benar\"*. Tidak selalu benar secara logika tentu saja (compiler tidak tahu rumus BMI yang benar), tetapi seluruh golongan kesalahan seperti salah tipe, lupa menangani nilai kosong, atau memakai memori yang sudah dibebaskan, sudah tersingkir sebelum program pernah berjalan. Inilah pertukaran utama Rust: **kamu membayar dengan kerja lebih di awal (memuaskan compiler), dan mendapat program yang jauh lebih jarang rusak saat dipakai**."),
    h("Pendalaman: item dan pernyataan, dua dunia yang berbeda"),
    p("Inilah konsep yang menjawab pertanyaan \"kenapa `let` tidak boleh ditulis di luar fungsi\". Kode Rust terdiri dari dua jenis bangunan yang sangat berbeda sifatnya:"),
    tabel(["", "Item", "Pernyataan (statement)"], ["Contoh", "`fn`, `struct`, `enum`, `const`, `static`, `use`, `mod`, `impl`, `trait`", "`let x = 5;`, `println!(...);`, `x += 1;`, `if`, `for`, `while`"], ["Kapan \"terjadi\"", "saat kompilasi: item adalah **deklarasi** tentang isi program", "saat program berjalan: pernyataan adalah **perintah** yang dikerjakan berurutan"], ["Urutan penulisan", "tidak penting (fungsi boleh dipanggil sebelum ditulis)", "sangat penting (dikerjakan dari atas ke bawah)"], ["Tempat", "tingkat atas berkas, di dalam `mod`, atau bahkan di dalam fungsi", "hanya di dalam badan fungsi (atau blok di dalamnya)"]),
    p("Cara paling mudah memahaminya: berkas Rust itu seperti **buku resep**, bukan seperti **acara memasak**. Di tingkat atas buku, kamu hanya boleh menulis daftar isi dan resep-resep (item): \"resep nasi goreng\", \"daftar bahan pokok\". Perintah seperti \"nyalakan kompor\" (pernyataan) hanya bermakna **di dalam sebuah resep**, karena perintah butuh urutan dan butuh waktu kapan ia dikerjakan. Pertanyaan \"kapan `let x = 5;` di tingkat atas berkas dikerjakan?\" tidak punya jawaban yang jelas: sebelum `main`? Bila ada dua berkas, berkas mana dulu? Rust memilih menghapus pertanyaan itu sama sekali dengan melarangnya."),
    kodeMentah("Ditolak: pernyataan di tingkat atas berkas", R`let jumlah = 0;
jumlah += 1;

fn main() {
    println!("{}", jumlah);
}`, "Compiler menolak di baris pertama: *expected item, found keyword `let`*. Ia sedang mencari item (karena berada di tingkat atas), tetapi menemukan pernyataan."),
    p("Sebaliknya, item boleh ditulis di mana saja, termasuk di dalam fungsi. Ini jarang dipakai, tetapi membuktikan bahwa item memang \"bukan perintah\": fungsi di dalam fungsi tidak dijalankan saat baris itu dilewati, ia hanya dideklarasikan."),
    kode("Item di dalam fungsi", R`fn main() {
    println!("{}", kuadrat(7));

    fn kuadrat(x: i32) -> i32 {
        x * x
    }

    const BATAS: i32 = 10;
    println!("batas {}", BATAS);
}`, "`kuadrat` dipanggil **sebelum** ditulis dan tetap berhasil, karena item tidak terikat urutan. Fungsi dan konstanta yang ditulis di dalam `main` hanya bisa dipakai di dalam `main`."),
    h("Pendalaman: mengapa main istimewa"),
    p("Sebuah program biner Rust harus punya tepat satu fungsi bernama `main` di akar crate. Ketika sistem operasi menjalankan programmu, kode persiapan kecil milik pustaka standar berjalan lebih dulu (menyiapkan penanganan panic, argumen baris perintah, dan sebagainya), lalu memanggil `main`. Saat `main` selesai, program selesai. Jadi `main` adalah **pintu masuk**; semua perintah yang ingin dijalankan harus dapat dicapai dari `main`, baik ditulis langsung di dalamnya maupun lewat fungsi lain yang dipanggilnya. Fungsi yang tidak pernah dipanggil tetap dikompilasi (compiler akan memberi peringatan *function is never used*), tetapi tidak pernah dijalankan."),
    p("Pustaka (library crate) tidak punya `main`, karena pustaka tidak dijalankan sendiri: ia dipakai oleh program lain. Itulah sebabnya latihan di Tempa tidak memintamu menulis `main`: kodemu diperlakukan seperti pustaka kecil, dan tes Tempa yang berperan sebagai \"program\" yang memanggil fungsi-fungsimu."),
    h("Pendalaman: mengapa println! adalah makro, bukan fungsi"),
    p("Fungsi di Rust punya jumlah parameter yang tetap dan tipe yang tetap. Tetapi `println!` bisa menerima satu, dua, atau sepuluh argumen dengan tipe apa saja, dan ia juga memeriksa saat kompilasi bahwa jumlah `{}` sesuai dengan jumlah argumen. Fungsi biasa tidak bisa melakukan itu. **Makro** adalah kode yang dijalankan compiler untuk *menghasilkan kode lain* sebelum pemeriksaan tipe. `println!(\"{} {}\", a, b)` diubah compiler menjadi kode yang lebih panjang yang memformat `a` dan `b`. Karena itu kesalahan seperti jumlah placeholder yang tidak cocok tertangkap saat kompilasi, bukan saat berjalan."),
    kode("Ditolak: jumlah placeholder tidak cocok", R`fn main() {
    let nama = "Ani";
    println!("{} berumur {} tahun", nama);
}`, "Error *2 positional arguments in format string, but there is 1 argument*. Di Python, kesalahan serupa baru ketahuan saat baris itu dijalankan."),
    p("Tanda seru selalu menandai makro, sehingga kamu langsung tahu bahwa ada \"sihir saat kompilasi\" di sana: `println!`, `format!`, `vec!`, `todo!`, `assert_eq!`, `matches!`. Kamu tidak perlu membuat makro sendiri di tahap ini; cukup mengenali bahwa tanda `!` berarti makro."),
    h("Pendalaman: tiga aliran keluaran"),
    p("Program di komputer punya tiga \"saluran\" standar: **stdin** (masukan), **stdout** (keluaran normal), dan **stderr** (keluaran pesan galat). `println!` menulis ke stdout, `eprintln!` ke stderr. Pemisahan ini penting saat program dipakai di terminal: hasil program bisa dialihkan ke berkas (`program > hasil.txt`) sementara pesan galat tetap muncul di layar. Kebiasaan baik: hasil ke stdout, pesan diagnosis ke stderr."),
    info("Di Tempa, keluaran `println!` dari `fn main` dan contoh materi tampil di panel Output. Keluaran stderr tidak ditampilkan di panel itu; jadi untuk mencoba-coba, pakai `println!`."),
  ],
  'rs-102-variabel': [
    h("Pendalaman: bolehkah variabel ditulis di luar fungsi?"),
    p("Jawaban singkatnya: **`let` tidak boleh**, tetapi Rust menyediakan dua jenis \"nilai bernama\" lain yang boleh berada di tingkat atas berkas: **`const`** dan **`static`**. Keduanya adalah *item*, bukan pernyataan, sehingga sah ditulis di luar fungsi. Jawaban panjangnya lebih menarik, karena menjelaskan cara berpikir Rust tentang data."),
    p("Variabel `let` adalah tempat penyimpanan **sementara** milik satu kali pemanggilan fungsi. Setiap kali fungsi dipanggil, variabel-variabelnya dibuat baru di **stack** (tumpukan memori khusus untuk fungsi yang sedang berjalan), dan semuanya hilang ketika fungsi selesai. Dua pemanggilan fungsi yang sama tidak berbagi variabel `let`. Karena hidupnya terikat pada jalannya fungsi, `let` memang tidak bermakna di luar fungsi."),
    p("`const` dan `static` hidup dengan cara yang sama sekali berbeda: nilainya **sudah ditentukan saat kompilasi** dan ikut tertanam di dalam berkas program. Mereka ada sebelum `main` dimulai dan tetap ada sampai program berakhir. Inilah yang di bahasa lain disebut \"variabel global\"."),
    h("Pendalaman: const, nilai yang disalin ke setiap tempat pemakaian"),
    p("`const` paling tepat dibayangkan sebagai **nama untuk sebuah nilai**, bukan sebagai kotak penyimpanan. Saat kompilasi, setiap kali kamu menulis `TARIF_PAJAK`, compiler pada dasarnya menempelkan nilai `0.11` di tempat itu. Konstanta tidak punya satu alamat memori yang tetap; ia \"disalin\" ke setiap tempat yang memakainya. Konsekuensinya:"),
    poin("Konstanta **wajib** diberi tipe, karena compiler harus tahu persis bentuk nilai yang akan ditempelkan di mana-mana tanpa perlu menebak dari pemakaiannya.", "Nilainya harus bisa dihitung **saat kompilasi**: literal, operasi aritmetika, atau pemanggilan `const fn`. Membaca berkas, meminta masukan pengguna, atau memanggil fungsi biasa tidak boleh.", "Konstanta **tidak pernah bisa diubah**, dan tidak ada `const mut`. Ini bukan batasan yang menyusahkan, tetapi justru inti maknanya: sesuatu yang konstan."),
    kode("Konstanta: dihitung saat kompilasi", R`const DETIK_PER_HARI: u64 = 24 * 60 * 60;
const NAMA_APLIKASI: &str = "Tempa";
const BATAS_UMUR: [u32; 3] = [15, 65, 120];

const fn kuadrat(x: u64) -> u64 {
    x * x
}

const LUAS: u64 = kuadrat(12);

fn main() {
    println!("{NAMA_APLIKASI}: {DETIK_PER_HARI} detik/hari, luas {LUAS}");
    println!("batas umur produktif: {}", BATAS_UMUR[1]);
}`, "`const fn` adalah fungsi yang boleh dijalankan oleh compiler saat kompilasi. Teks konstanta bertipe `&str` (tepatnya `&'static str`, karena tertanam di program)."),
    kode("Ditolak: const dari nilai yang baru ada saat berjalan", R`fn baca_tarif() -> f64 {
    0.11
}

const TARIF: f64 = baca_tarif();

fn main() {
    println!("{TARIF}");
}`, "Error *cannot call non-const fn `baca_tarif` in constants*. Compiler tidak mau menjalankan fungsi biasa saat kompilasi. Solusinya: jadikan `const fn`, atau hitung nilainya di dalam `main` dengan `let`."),
    h("Pendalaman: static, satu kotak dengan satu alamat"),
    p("`static` mirip `const`, tetapi bedanya penting: `static` adalah **satu lokasi memori nyata** yang ada sepanjang program berjalan, di bagian memori khusus program (bukan stack, bukan heap). Semua tempat yang memakai `static` merujuk ke kotak yang **sama**. Gunakan `static` bila memang butuh \"satu-satunya\" nilai bersama, misalnya penghitung global atau tabel besar yang tidak ingin disalin berkali-kali. Untuk sekadar memberi nama sebuah angka, pilih `const`."),
    kode("static dibaca dari mana saja", R`static NAMA_KANTOR: &str = "BPS Kota Sibolga";
static KODE_WILAYAH: [u32; 3] = [1271, 1272, 1273];

fn kop_surat() -> String {
    format!("{} ({} wilayah)", NAMA_KANTOR, KODE_WILAYAH.len())
}

fn main() {
    println!("{}", kop_surat());
    println!("{}", NAMA_KANTOR);
}`),
    tabel(["", "`let`", "`const`", "`static`"], ["Tempat ditulis", "hanya di dalam fungsi/blok", "di mana saja (biasanya tingkat atas)", "di mana saja (biasanya tingkat atas)"], ["Umur", "sampai akhir blok", "tidak punya \"umur\", nilainya ditempel", "sepanjang program berjalan"], ["Alamat memori", "di stack, baru setiap pemanggilan", "tidak ada alamat tetap", "satu alamat tetap"], ["Nilai dari perhitungan saat berjalan", "ya", "tidak", "tidak (kecuali lewat OnceLock/LazyLock)"], ["Bisa diubah", "dengan `mut`", "tidak pernah", "hanya lewat tipe aman (atomic, Mutex) atau `unsafe`"]),
    h("Pendalaman: bagaimana membuat variabel global yang bisa diubah?"),
    p("Di Python, kamu bisa menulis `total = 0` di tingkat atas berkas lalu `global total; total += 1` di dalam fungsi. Rust sengaja mempersulit hal ini, dan alasannya layak dipahami. Variabel global yang bisa diubah adalah sumber bug paling licin dalam pemrograman: siapa pun di mana pun bisa mengubahnya, sehingga untuk memahami satu fungsi kamu harus memahami **seluruh** program. Lebih buruk lagi, bila program memakai beberapa thread, dua thread bisa mengubah variabel itu pada saat yang sama dan hasilnya acak (*data race*). Rust tidak melarang state global sepenuhnya, tetapi memaksamu memilih alat yang aman."),
    kode("Ditolak: static biasa tidak bisa diubah", R`static JUMLAH: u32 = 0;

fn main() {
    JUMLAH += 1;
    println!("{}", JUMLAH);
}`, "Error *cannot assign to immutable static item `JUMLAH`*. `static` tanpa apa-apa hanya bisa dibaca."),
    p("Ada `static mut`, tetapi setiap akses ke `static mut` wajib dibungkus blok `unsafe`, artinya kamu berjanji kepada compiler: \"aku menjamin sendiri tidak ada data race\". Sejak edisi Rust 2024, bahkan membuat referensi ke `static mut` dianggap galat. Untuk pemula dan hampir semua kode aplikasi, **jangan pakai `static mut`**. Pakai salah satu dari tiga cara aman berikut:"),
    kode("Cara aman 1: atomic untuk angka sederhana", R`use std::sync::atomic::{AtomicU32, Ordering};

static PENGUNJUNG: AtomicU32 = AtomicU32::new(0);

fn kunjungi() -> u32 {
    PENGUNJUNG.fetch_add(1, Ordering::Relaxed) + 1
}

fn main() {
    kunjungi();
    kunjungi();
    println!("pengunjung ke-{}", kunjungi());
    println!("total {}", PENGUNJUNG.load(Ordering::Relaxed));
}`, "Tipe atomic bisa diubah lewat referensi biasa (tanpa `mut`) karena setiap operasinya dijamin tidak terpotong oleh thread lain. Cocok untuk penghitung dan bendera."),
    kode("Cara aman 2: Mutex untuk data yang lebih rumit", R`use std::sync::Mutex;

static CATATAN: Mutex<Vec<String>> = Mutex::new(Vec::new());

fn catat(pesan: &str) {
    CATATAN.lock().unwrap().push(pesan.to_string());
}

fn main() {
    catat("mulai");
    catat("hitung BMI");
    println!("{:?}", CATATAN.lock().unwrap());
}`, "`Mutex` (dibahas di modul 7) memastikan hanya satu pihak yang mengubah data pada satu waktu. `Mutex::new` dan `Vec::new` adalah `const fn`, sehingga boleh dipakai untuk mengisi `static`."),
    kode("Cara aman 3: LazyLock untuk nilai yang dihitung saat pertama dipakai", R`use std::collections::HashMap;
use std::sync::LazyLock;

static PROVINSI: LazyLock<HashMap<u32, &str>> = LazyLock::new(|| {
    println!("(tabel provinsi dibuat sekarang)");
    HashMap::from([(11, "Aceh"), (12, "Sumatera Utara"), (13, "Sumatera Barat")])
});

fn main() {
    println!("program mulai");
    println!("{:?}", PROVINSI.get(&12));
    println!("{:?}", PROVINSI.get(&13));
}`, "Nilai yang tidak bisa dihitung saat kompilasi (seperti HashMap) dibuat saat pertama kali diakses, tepat sekali, lalu dipakai ulang. Perhatikan bahwa pesan pembuatan hanya tercetak sekali."),
    kode("Cara aman 4: thread_local untuk global per thread", R`use std::cell::Cell;

thread_local! {
    static HITUNG: Cell<u32> = const { Cell::new(0) };
}

fn tambah() {
    HITUNG.with(|h| h.set(h.get() + 1));
}

fn main() {
    tambah();
    tambah();
    HITUNG.with(|h| println!("hitungan di thread ini: {}", h.get()));
}`, "Setiap thread mendapat salinannya sendiri, jadi tidak ada data race. Jarang dibutuhkan pemula, tetapi baik diketahui."),
    h("Pendalaman: cara Rust yang dianjurkan adalah tidak memakai global"),
    p("Walaupun cara-cara di atas tersedia, gaya Rust yang baik adalah **mengoper data secara eksplisit**: lewat parameter fungsi, atau dengan mengumpulkan data ke dalam struct lalu mengoper struct itu. Kesannya lebih bertele-tele dibanding global, tetapi manfaatnya besar: setiap fungsi menunjukkan dengan jujur di tanda tangannya data apa saja yang ia butuhkan dan yang ia ubah. Fungsi seperti itu mudah dibaca, mudah diuji (tes cukup memberi masukan, tanpa menyiapkan state global), dan aman dipakai paralel."),
    kode("Tanpa global: state dioper lewat parameter", R`fn kunjungi(pengunjung: &mut u32) -> u32 {
    *pengunjung += 1;
    *pengunjung
}

fn main() {
    let mut pengunjung = 0;
    kunjungi(&mut pengunjung);
    let ke = kunjungi(&mut pengunjung);
    println!("pengunjung ke-{ke}");
}`, "Tanda tangan `fn kunjungi(pengunjung: &mut u32)` langsung memberi tahu pembaca bahwa fungsi ini mengubah penghitung. Bandingkan dengan versi global, di mana kamu harus membaca isi fungsi untuk tahu bahwa ia mengubah sesuatu. `&mut` dibahas di modul 2."),
    tabel(["Kebutuhan", "Pilihan terbaik"], ["nama untuk nilai tetap (tarif, batas, teks)", "`const`"], ["tabel besar yang tetap, dibaca dari mana saja", "`static`"], ["penghitung/bendera global", "`static` + atomic"], ["data global yang bisa diubah", "`static` + `Mutex` (hindari bila bisa)"], ["nilai global yang dihitung sekali saat berjalan", "`static` + `LazyLock` / `OnceLock`"], ["state yang dipakai beberapa fungsi", "**oper lewat parameter atau struct** (paling dianjurkan)"]),
    h("Pendalaman: filosofi immutable secara bawaan"),
    p("Banyak bahasa membuat variabel bisa diubah secara bawaan, dan kamu harus menulis `final` atau `const` untuk melarangnya. Rust membalik kebiasaan itu: semuanya tidak bisa diubah, kecuali kamu menulis `mut`. Alasannya statistik sederhana: dalam program nyata, sebagian besar variabel sebenarnya diisi sekali dan tidak pernah diubah. Dengan membuat itu sebagai bawaan, kata `mut` menjadi **tanda peringatan** yang bermakna: setiap kali pembaca melihat `mut`, ia tahu \"nilai ini akan berubah, perhatikan\". Kode yang penuh `mut` adalah kode yang sulit dipahami; kode Rust yang baik biasanya memakai `mut` seperlunya saja."),
    p("Ada pula manfaat teknis: compiler bisa mengoptimalkan nilai yang dijamin tidak berubah, dan aturan peminjaman (modul 2) jauh lebih sederhana untuk nilai yang tidak berubah. Di program multi-thread, data yang tidak berubah boleh dibaca oleh banyak thread sekaligus tanpa kunci apa pun."),
    h("Pendalaman: shadowing bukan mengubah variabel"),
    p("Shadowing sering disalahpahami sebagai \"cara curang untuk mengubah variabel tanpa `mut`\". Sebenarnya yang terjadi adalah pembuatan **variabel baru** yang kebetulan bernama sama; variabel lama masih ada di memori sampai akhir bloknya, hanya saja namanya tidak bisa dijangkau lagi. Perbedaan ini terlihat jelas bila shadowing terjadi di dalam blok:"),
    kode("Shadowing di blok dalam tidak mengubah variabel luar", R`fn main() {
    let harga = 100;
    {
        let harga = harga * 2;
        println!("di dalam: {harga}");
    }
    println!("di luar: {harga}");

    let mut stok = 100;
    {
        stok *= 2;
        println!("di dalam: {stok}");
    }
    println!("di luar: {stok}");
}`, "Shadowing: di luar tetap 100. Dengan `mut`: di luar ikut menjadi 200, karena yang diubah variabel yang sama."),
    p("Kapan memakai yang mana? Gunakan **shadowing** ketika nilai melewati tahap-tahap transformasi dan versi lamanya tidak dibutuhkan lagi (teks mentah, teks bersih, angka). Gunakan **`mut`** ketika satu wadah memang menampung nilai yang terus berubah (penjumlah di dalam loop, posisi kursor)."),
    h("Pendalaman: cakupan adalah janji tentang umur"),
    p("Aturan \"variabel hidup sampai `}` bloknya\" bukan sekadar aturan penulisan; ini adalah dasar seluruh sistem memori Rust. Ketika variabel keluar dari cakupan, Rust **langsung** membersihkan nilainya (untuk nilai seperti `String`, memori di heap dibebaskan saat itu juga). Tidak ada garbage collector yang membersihkan \"nanti\". Karena saat pembersihan sudah pasti diketahui dari struktur kodenya, compiler bisa menjamin tidak ada yang memakai nilai setelah dibersihkan. Di modul 2 kamu akan melihat bahwa ownership pada dasarnya adalah perluasan dari ide sederhana ini."),
    kode("Blok untuk membatasi umur variabel", R`fn main() {
    let total_bersih = {
        let mentah = "  1250  ";
        let bersih = mentah.trim();
        let angka: u32 = bersih.parse().unwrap();
        angka * 2
    };
    println!("{total_bersih}");
}`, "Variabel bantu (`mentah`, `bersih`, `angka`) hanya hidup di dalam blok, sehingga tidak \"mengotori\" sisa fungsi dan tidak bisa tidak sengaja dipakai lagi. Teknik ini sering dipakai untuk menjaga fungsi panjang tetap rapi."),
    h("Pendalaman: urutan penulisan dan inisialisasi"),
    p("Di dalam fungsi, variabel hanya bisa dipakai **setelah** baris `let`-nya, dan hanya bila sudah pasti berisi nilai. Compiler melacak setiap jalur kemungkinan (setiap cabang `if`, setiap kemungkinan loop berhenti) dan menolak kode yang bisa membaca variabel kosong. Di C, membaca variabel yang belum diisi menghasilkan nilai sampah acak; di Rust hal itu mustahil terjadi."),
    kode("Ditolak: mungkin belum diisi", R`fn main() {
    let nilai = 60;
    let predikat: &str;
    if nilai >= 75 {
        predikat = "lulus";
    }
    println!("{predikat}");
}`, "Error *used binding `predikat` is possibly-uninitialized*: bila `nilai` < 75, `predikat` tidak pernah diisi."),
  ],
  'rs-108-operator': [
    h("Pendalaman: mengapa 7 / 2 menjadi 3"),
    p("Pembagian bilangan bulat yang \"membuang\" pecahan sering membuat pemula kaget, tetapi ini perilaku yang konsisten di hampir semua bahasa yang dikompilasi. Bilangan bulat (`i32`, `u32`, ...) secara definisi tidak bisa menyimpan pecahan, sehingga hasil `7 / 2` harus dibulatkan, dan aturan Rust adalah **dibulatkan menuju nol** (bagian desimal dibuang). Untuk bilangan negatif: `-7 / 2` = `-3`, bukan `-4`. Sisa baginya mengikuti tanda pembilang: `-7 % 2` = `-1`. Bila kamu butuh sisa yang selalu positif (misalnya untuk posisi melingkar), Rust menyediakan `rem_euclid`."),
    kode("Pembagian dan sisa pada bilangan negatif", R`fn main() {
    println!("{} {}", 7 / 2, 7 % 2);
    println!("{} {}", -7 / 2, -7 % 2);
    println!("{} {}", (-7_i32).div_euclid(2), (-7_i32).rem_euclid(2));
    let jam = 2;
    let mundur_lima = (jam - 5_i32).rem_euclid(24);
    println!("5 jam sebelum pukul {jam} adalah pukul {mundur_lima}");
}`, "`rem_euclid` selalu menghasilkan sisa positif. Berguna untuk jam, hari dalam seminggu, atau indeks melingkar."),
    p("Prinsip yang lebih dalam: Rust **tidak pernah memilihkan tipe hasil untukmu**. Bila operandnya bilangan bulat, hasilnya bilangan bulat; bila ingin desimal, kamu yang menulis konversinya. Bahasa seperti Python 3 memutuskan bahwa `/` selalu menghasilkan desimal, yang nyaman, tetapi menyembunyikan biaya dan perubahan tipe. Rust memilih kejelasan: apa yang tertulis adalah apa yang terjadi."),
    h("Pendalaman: overflow saat berhitung"),
    p("Setiap tipe angka punya batas. Apa yang terjadi bila hasil perhitungan melewatinya? Di Rust, jawabannya bergantung pada mode kompilasi: dalam **mode debug** (dipakai saat pengembangan, dan di Tempa) program **panic** dengan pesan *attempt to multiply with overflow*. Dalam **mode release** (program jadi untuk dipakai), pemeriksaan ini dimatikan demi kecepatan dan angka \"berputar\" (wrapping). Karena perilaku dua mode berbeda, overflow selalu dianggap **bug**. Bila overflow mungkin terjadi, tulis perilakunya secara eksplisit dengan `checked_*`, `saturating_*`, atau `wrapping_*` (pelajaran tipe data)."),
    kode("Ditolak saat berjalan: perkalian melewati batas", R`fn main() {
    let populasi: i32 = 2_000_000_000;
    let n = 2;
    println!("{}", populasi * n);
}`, "`i32` hanya sampai sekitar 2,1 miliar. Solusi: pakai `i64` untuk angka besar, atau `checked_mul` bila ingin tahu kapan gagal."),
    h("Pendalaman: short-circuit dan efek samping"),
    p("`a && b` hanya menghitung `b` bila `a` bernilai true; `a || b` hanya menghitung `b` bila `a` false. Ini bukan sekadar optimasi kecepatan; ini dipakai untuk **keamanan**. Contohnya, `jumlah > 0 && total / jumlah > 10` aman, karena pembagian dengan nol tidak pernah dijalankan ketika `jumlah` nol. Urutan kondisi di dalam `&&` dan `||` karena itu bermakna: letakkan pemeriksaan \"penjaga\" di sebelah kiri."),
    kode("Penjaga di sebelah kiri", R`fn main() {
    let data: Vec<i32> = Vec::new();
    let jumlah = data.len();
    let aman = jumlah > 0 && data[0] > 10;
    println!("aman: {aman}");
}`, "Bila urutannya dibalik (`data[0] > 10 && jumlah > 0`), program panic karena membaca indeks 0 dari array kosong."),
    h("Pendalaman: operator juga adalah fungsi"),
    p("Di balik layar, `a + b` di Rust adalah pemanggilan metode `a.add(b)` dari trait `Add`. Karena itu tipe buatanmu sendiri bisa mendukung operator `+` (misalnya tipe `Rupiah` di modul 5). Ini juga alasan kenapa `i32 + f64` ditolak: tidak ada implementasi `Add<f64> for i32`. Rust tidak punya aturan \"konversi otomatis ke tipe yang lebih besar\" seperti C atau Java; setiap kombinasi harus didefinisikan dengan jelas."),
    h("Pendalaman: membandingkan desimal dengan hati-hati"),
    p("Angka desimal (`f64`) disimpan dalam bentuk biner dengan presisi terbatas, sehingga banyak pecahan desimal sederhana tidak bisa disimpan tepat. Akibatnya `0.1 + 0.2 == 0.3` bernilai **false**. Ini bukan bug Rust; semua bahasa yang memakai standar IEEE 754 (Python, JavaScript, Java, C) berperilaku sama. Untuk membandingkan desimal, periksa apakah selisihnya cukup kecil."),
    kode("0.1 + 0.2", R`fn main() {
    let a: f64 = 0.1 + 0.2;
    println!("{a}");
    println!("sama persis? {}", a == 0.3);
    println!("cukup dekat? {}", (a - 0.3).abs() < 1e-9);
}`, "Itulah sebabnya tes Tempa untuk angka desimal memakai `tempa::dekat(a, b)`, bukan `==`. Untuk uang, simpan dalam satuan terkecil sebagai bilangan bulat (rupiah, sen), jangan sebagai desimal."),
  ],
  'rs-103-tipe': [
    h("Pendalaman: tipe adalah kontrak, bukan sekadar label"),
    p("Di bahasa bertipe dinamis seperti Python, tipe melekat pada **nilai**: variabel boleh berisi angka sekarang dan teks nanti. Di Rust, tipe melekat pada **variabel dan ekspresi**, dan ditentukan saat kompilasi. Setiap fungsi menyatakan tipe masukan dan keluarannya; setiap variabel punya tipe tetap. Hasilnya, tipe berfungsi sebagai **kontrak** yang diperiksa mesin: bila `fn bmi(berat: f64, tinggi: f64) -> f64`, compiler menjamin tidak ada yang memanggilnya dengan teks, dan tidak ada yang memperlakukan hasilnya sebagai teks. Sebagian besar dokumentasi fungsi Rust bisa dibaca langsung dari tanda tangannya."),
    p("Inferensi tipe membuat kontrak ini tidak merepotkan: di dalam fungsi kamu jarang menulis tipe, karena compiler menyimpulkannya dari pemakaian. Tetapi di **batas** antarbagian program (parameter fungsi, nilai kembalian, field struct, konstanta) tipe wajib ditulis. Ini keputusan desain yang disengaja: batas adalah tempat programmer lain membaca kodemu, jadi di situlah kejelasan paling dibutuhkan."),
    h("Pendalaman: bagaimana angka disimpan"),
    p("Sebuah `u8` adalah 8 bit: delapan saklar yang masing-masing 0 atau 1, sehingga ada 2⁸ = 256 kemungkinan pola, yaitu angka 0 sampai 255. `i8` juga 8 bit, tetapi pola-polanya dibagi untuk angka negatif dan positif (-128 sampai 127) dengan cara yang disebut *two's complement*. Itulah sebabnya `-1_i32 as u32` menjadi 4294967295: pola bitnya sama persis (semua 32 bit bernilai 1), hanya cara membacanya yang berbeda. `as` tidak mengubah pola bit sesuai makna, ia hanya \"membaca ulang\" atau memotongnya."),
    kode("Melihat pola bit", R`fn main() {
    let a: u8 = 5;
    let b: i8 = -1;
    println!("{a:08b}");
    println!("{:08b}", b as u8);
    println!("{}", b as u8);
    println!("ukuran i32 = {} byte, f64 = {} byte, char = {} byte", size_of::<i32>(), size_of::<f64>(), size_of::<char>());
}`, "`{:08b}` mencetak dalam bentuk biner 8 digit. `size_of::<T>()` memberi ukuran tipe dalam byte."),
    h("Pendalaman: memilih tipe angka yang tepat"),
    langkah("Mulai dari **`i32`** untuk bilangan bulat dan **`f64`** untuk desimal; keduanya pilihan bawaan yang baik.", "Gunakan **`usize`** untuk segala yang berhubungan dengan panjang, indeks, dan ukuran koleksi, karena itulah tipe yang dipakai `len()` dan indeks array.", "Gunakan tipe **tanpa tanda (`u...`)** bila nilai negatif memang tidak masuk akal (jumlah, umur, ID), sehingga compiler membantu mencegah nilai negatif.", "Gunakan **`i64`/`u64`** untuk nilai yang bisa melewati 2 miliar: uang dalam rupiah, jumlah penduduk dikali sesuatu, timestamp dalam milidetik.", "Gunakan tipe kecil (`u8`, `i16`, `f32`) hanya bila menghemat memori benar-benar penting, misalnya jutaan piksel citra satelit."),
    h("Pendalaman: char adalah Unicode, bukan byte"),
    p("Di bahasa C, `char` adalah satu byte, sehingga hanya cukup untuk huruf Latin dasar. Di Rust, `char` berukuran 4 byte dan mewakili satu **Unicode scalar value**: huruf apa pun dari aksara apa pun, termasuk aksara Batak, Arab, Jepang, dan emoji. Namun teks (`String`, `&str`) tidak disimpan sebagai deretan `char` 4 byte; teks disimpan dalam UTF-8 yang lebih hemat (1 sampai 4 byte per karakter). Inilah sumber perbedaan antara `len()` (byte) dan `chars().count()` (karakter) yang dibahas di modul 2."),
    kode("char dari berbagai aksara", R`fn main() {
    for c in ['a', 'é', 'ᯀ', '你', '🌴'] {
        println!("{c}: kode {}, butuh {} byte di UTF-8", c as u32, c.len_utf8());
    }
}`, "`ᯀ` adalah huruf aksara Batak. Semua tetap satu `char`, tetapi panjang UTF-8-nya berbeda."),
    h("Pendalaman: mengapa konversi harus eksplisit"),
    p("Bug terkenal dalam sejarah perangkat lunak sering berasal dari konversi tipe diam-diam: roket Ariane 5 meledak pada 1996 karena angka 64-bit dikonversi ke 16-bit tanpa pemeriksaan. Rust menolak semua konversi diam-diam supaya setiap titik konversi terlihat di kode dan bisa diperiksa. Untuk konversi yang **pasti aman** (misalnya `u8` ke `u32`), pakai `u32::from(x)` atau `x.into()`. Untuk konversi yang **bisa gagal** (misalnya `i64` ke `u8`), pakai `u8::try_from(x)` yang mengembalikan Result. `as` disimpan untuk saat kamu sadar dan menerima pemotongan."),
    kode("from, try_from, dan as", R`fn main() {
    let kecil: u8 = 200;
    let besar = u32::from(kecil);
    println!("{besar}");
    println!("{:?}", u8::try_from(300_i64));
    println!("{:?}", u8::try_from(42_i64));
    println!("{}", 300_i64 as u8);
}`, "`try_from` gagal dengan jelas untuk 300, sedangkan `as` diam-diam menghasilkan 44. Result dibahas di modul 3."),
  ],
  'rs-104-ekspresi': [
    h("Pendalaman: bahasa berorientasi ekspresi"),
    p("Rust adalah bahasa yang **berorientasi ekspresi**: hampir semua konstruksi menghasilkan nilai. `if` menghasilkan nilai, blok `{}` menghasilkan nilai, `match` menghasilkan nilai, `loop` bisa menghasilkan nilai lewat `break`. Bahkan pernyataan pun sebenarnya \"menghasilkan\" nilai khusus `()` (unit). Konsekuensinya, gaya penulisan Rust cenderung berbentuk \"hitung nilai lalu ikat ke nama\", bukan \"buat variabel kosong lalu isi di berbagai cabang\". Gaya ini mengurangi variabel `mut` dan mengurangi kemungkinan lupa mengisi variabel di salah satu cabang."),
    kode("Dua gaya, hasil sama", R`fn main() {
    let nilai = 82;

    let mut gaya_perintah = "";
    if nilai >= 75 {
        gaya_perintah = "lulus";
    } else {
        gaya_perintah = "remedial";
    }

    let gaya_ekspresi = if nilai >= 75 { "lulus" } else { "remedial" };

    println!("{gaya_perintah} {gaya_ekspresi}");
}`, "Gaya kedua lebih pendek, tidak butuh `mut`, dan compiler menjamin semua cabang menghasilkan nilai. Compiler bahkan memberi peringatan untuk gaya pertama (nilai awal \"\" tidak pernah dibaca)."),
    h("Pendalaman: unit () dan fungsi yang tidak mengembalikan apa-apa"),
    p("`()` dibaca \"unit\". Ia adalah tipe yang hanya punya satu nilai, yaitu `()` itu sendiri. Karena hanya ada satu kemungkinan nilai, `()` tidak membawa informasi apa pun, dan itulah maknanya: \"tidak ada yang perlu dikembalikan\". Fungsi tanpa `->` sebenarnya bertipe `-> ()`. Pernyataan yang diakhiri titik koma juga bernilai `()`. Inilah sebabnya pesan galat lupa-titik-koma berbunyi *expected `i32`, found `()`*: fungsi berjanji mengembalikan `i32`, tetapi badannya diakhiri pernyataan yang bernilai `()`."),
    kode("Unit terlihat bila dicetak", R`fn sapa() {
    println!("halo");
}

fn main() {
    let hasil = sapa();
    println!("{:?}", hasil);
    let x = {
        5;
    };
    println!("{:?}", x);
}`, "Keduanya mencetak `()`. Compiler memberi peringatan untuk kode seperti ini karena menyimpan `()` hampir selalu tanda kekeliruan."),
    h("Pendalaman: parameter disalin atau dipindahkan, tidak pernah \"dirujuk diam-diam\""),
    p("Saat kamu memanggil `f(x)`, nilai `x` diserahkan ke parameter fungsi. Untuk tipe sederhana seperti angka, nilainya **disalin**, sehingga fungsi bekerja dengan salinannya sendiri dan perubahan di dalam fungsi tidak memengaruhi pemanggil. Untuk tipe yang memiliki memori di heap seperti `String`, nilainya **dipindahkan** (modul 2). Satu-satunya cara fungsi bisa mengubah variabel pemanggil adalah bila pemanggil **secara eksplisit** mengirim pinjaman ubah (`&mut x`). Di Python atau Java, objek yang dioper ke fungsi bisa diubah diam-diam oleh fungsi itu; di Rust hal itu selalu terlihat di tempat pemanggilan."),
    kode("Parameter adalah salinan", R`fn coba_ubah(mut x: i32) {
    x += 100;
    println!("di dalam fungsi: {x}");
}

fn main() {
    let x = 5;
    coba_ubah(x);
    println!("di main: {x}");
}`, "`mut` pada parameter hanya membuat salinan lokal itu bisa diubah di dalam fungsi. Variabel `x` di main tetap 5."),
    h("Pendalaman: fungsi kecil, nama yang jelas"),
    p("Rust mendorong fungsi kecil yang melakukan satu hal: compiler mengoptimalkan pemanggilan fungsi kecil sehingga hampir tidak ada biaya (*inlining*), jadi kamu tidak perlu menulis fungsi raksasa demi kecepatan. Aturan praktis yang baik: bila kamu perlu menulis komentar untuk menjelaskan **apa** yang dilakukan sepotong kode, pertimbangkan memindahkannya ke fungsi dengan nama yang menjelaskan hal itu. `fn kategori_bmi(bmi: f64)` lebih jelas daripada komentar \"// tentukan kategori\" di tengah fungsi panjang."),
    h("Pendalaman: use dan jalur, cara Rust mengatur nama"),
    p("Pustaka standar Rust berisi ribuan item, dan semuanya tersusun dalam pohon modul: `std::f64::consts::PI`, `std::collections::HashMap`, `std::fmt::Display`. Tanda `::` memisahkan tingkat pohon, mirip garis miring pada alamat folder. `use` membuat \"jalan pintas\" agar kamu tidak perlu menulis jalur lengkap berulang kali. Sebagian kecil item yang sangat sering dipakai (`String`, `Vec`, `Option`, `Some`, `None`, `Result`, `Ok`, `Err`, `println!`) sudah otomatis tersedia lewat *prelude*, itulah sebabnya kamu tidak pernah menulis `use std::string::String;`."),
    kode("Beberapa cara menulis use", R`use std::collections::{BTreeMap, HashMap};
use std::f64::consts::{E, PI};
use std::fmt::Write as _;

fn main() {
    let mut teks = String::new();
    write!(teks, "pi={PI:.3}, e={E:.3}").unwrap();
    println!("{teks}");
    let a: HashMap<i32, i32> = HashMap::new();
    let b: BTreeMap<i32, i32> = BTreeMap::new();
    println!("{} {}", a.len(), b.len());
}`, "Kurung kurawal mengimpor beberapa item dari jalur yang sama. `as _` mengimpor trait tanpa memberinya nama (hanya agar metodenya bisa dipakai)."),
  ],
  'rs-105-kontrol': [
    h("Pendalaman: if hanya menerima bool, dan mengapa itu baik"),
    p("Di C, JavaScript, atau Python, kondisi `if` boleh berupa angka, teks, atau daftar: `0`, teks kosong, dan daftar kosong dianggap salah. Kebiasaan ini nyaman tetapi menyembunyikan maksud: apakah `if jumlah` berarti \"bila jumlah bukan nol\" atau \"bila jumlah ada\"? Rust mewajibkan kondisi bertipe `bool`, sehingga kamu menulis maksudmu dengan jelas: `if jumlah > 0`, `if !teks.is_empty()`, `if !daftar.is_empty()`. Bug klasik seperti menulis `if (x = 5)` (penugasan, bukan perbandingan) di C juga mustahil di Rust, karena penugasan bernilai `()`, bukan bool."),
    h("Pendalaman: memilih jenis perulangan"),
    p("Ketiga perulangan Rust bisa saling menggantikan, tetapi memilih yang tepat membuat maksud kodemu terbaca. **`for`** dipakai ketika kamu tahu apa yang ditelusuri (rentang angka, isi koleksi); ia tidak mungkin berputar selamanya dan tidak mungkin keluar batas, sehingga ini pilihan pertama. **`while`** dipakai ketika berhenti bergantung pada kondisi yang berubah dan jumlah putarannya tidak diketahui di awal (seperti Collatz, atau menunggu saldo mencukupi). **`loop`** dipakai untuk perulangan yang memang tidak punya kondisi berhenti alami (server yang terus melayani, menu yang terus ditampilkan) atau ketika titik berhentinya di tengah badan loop dan kamu ingin mengembalikan nilai dengan `break`."),
    tabel(["Situasi", "Pilihan"], ["proses setiap elemen koleksi", "`for x in &koleksi`"], ["ulang n kali", "`for _ in 0..n`"], ["ulang sampai kondisi tercapai", "`while kondisi`"], ["coba berulang sampai berhasil, lalu ambil hasilnya", "`let hasil = loop { ... break nilai; }`"], ["perulangan tanpa akhir (server, game)", "`loop`"]),
    h("Pendalaman: for sebenarnya bekerja dengan iterator"),
    p("`for x in sesuatu` bukan perulangan berbasis indeks seperti `for (i = 0; i < n; i++)` di C. Ia meminta `sesuatu` menghasilkan elemen satu per satu (lewat *iterator*, dibahas di modul 4) sampai habis. Rentang `0..n` adalah iterator angka. Array, Vec, dan teks (`.chars()`) bisa diubah menjadi iterator. Karena tidak ada indeks yang dikelola manual, kesalahan \"lewat satu\" (*off-by-one*) dan akses di luar batas hampir tidak mungkin terjadi pada `for` biasa. Itulah sebabnya Clippy menyarankan `for x in &data` daripada `for i in 0..data.len()`."),
    kode("for di balik layar", R`fn main() {
    let data = [10, 20, 30];
    let mut it = data.iter();
    while let Some(x) = it.next() {
        println!("{x}");
    }
}`, "Inilah kira-kira bentuk asli `for x in data.iter()`: ambil elemen berikutnya sampai `None`. `while let` dan `Option` dibahas di modul 3."),
    h("Pendalaman: match lebih kuat daripada switch"),
    p("Bila kamu mengenal `switch` di C atau Java, `match` terlihat mirip, tetapi ada tiga perbedaan mendasar. Pertama, `match` **wajib menyeluruh**: semua kemungkinan nilai harus tertangani, dan compiler memeriksanya. Kedua, tidak ada \"jatuh ke cabang berikutnya\" (*fall-through*) yang sering menjadi sumber bug di C: setiap cabang berdiri sendiri. Ketiga, `match` bekerja dengan **pola**, bukan hanya nilai tetap: rentang, gabungan, tuple, bahkan isi struct dan enum. Di modul 3 kamu akan melihat bahwa `match` adalah salah satu alat paling penting di Rust."),
    kode("Ditolak: match tidak menyeluruh", R`fn main() {
    let nilai: u8 = 70;
    let huruf = match nilai {
        85..=100 => 'A',
        70..=84 => 'B',
        0..=69 => 'C',
    };
    println!("{huruf}");
}`, "Error *non-exhaustive patterns: `101_u8..=u8::MAX` not covered*. Compiler tahu bahwa `u8` bisa bernilai sampai 255, dan nilai 101 sampai 255 belum ditangani. Tambahkan `_ => '?'` atau rentang yang tersisa."),
    h("Pendalaman: perulangan yang tidak berhenti"),
    p("Rust tidak bisa (dan tidak ada bahasa yang bisa, secara umum) memeriksa apakah sebuah loop pasti berhenti. Tanggung jawab itu ada padamu. Teknik berpikir yang berguna: untuk setiap `while` dan `loop`, tanyakan \"besaran apa yang mendekati kondisi berhenti di setiap putaran?\". Pada hitung mundur, `n` berkurang 1 setiap putaran dan berhenti di 0. Bila kamu tidak bisa menunjuk besaran seperti itu, loop-mu mungkin tidak berhenti. Di Tempa, program yang terlalu lama dihentikan dengan pesan waktu habis."),
  ],
  'rs-106-tuple-array': [
    h("Pendalaman: tipe gabungan dan tata letak memori"),
    p("Tuple dan array adalah dua cara paling dasar menggabungkan beberapa nilai menjadi satu, dan keduanya disimpan **berdampingan** di memori tanpa tambahan apa pun. Array `[i32; 5]` adalah tepat 20 byte berurutan (5 × 4 byte). Tidak ada \"objek pembungkus\", tidak ada penunjuk tersembunyi. Inilah salah satu alasan Rust cepat: data tersusun rapat sehingga prosesor bisa membacanya dengan efisien. Bandingkan dengan list Python, di mana setiap elemen adalah objek terpisah di heap dan list hanya menyimpan penunjuk ke objek-objek itu."),
    kode("Ukuran tuple dan array", R`fn main() {
    println!("[i32; 5] = {} byte", size_of::<[i32; 5]>());
    println!("(u8, u32) = {} byte", size_of::<(u8, u32)>());
    println!("(f64, f64) = {} byte", size_of::<(f64, f64)>());
}`, "Tuple `(u8, u32)` berukuran 8, bukan 5, karena compiler menambah ruang kosong (*padding*) agar `u32` berada di alamat kelipatan 4, yang lebih cepat dibaca prosesor."),
    h("Pendalaman: kapan tuple, kapan struct"),
    p("Tuple praktis untuk pengelompokan **sementara dan lokal**: mengembalikan dua nilai dari fungsi, pasangan (kunci, nilai) saat menelusuri. Tetapi tuple tidak menyebutkan arti setiap posisinya. Bila sebuah gabungan data dipakai di banyak tempat atau punya lebih dari dua-tiga elemen, beri nama dengan **struct** (modul 3): `Responden { nama, umur, kota }` jauh lebih jelas daripada `(String, u32, String)`. Aturan praktisnya: bila kamu mulai lupa apakah `.1` itu umur atau kota, saatnya beralih ke struct."),
    h("Pendalaman: array vs Vec vs slice"),
    p("Ketiganya sering membingungkan pemula karena sama-sama \"deretan elemen\":"),
    tabel(["", "Array `[T; N]`", "`Vec<T>`", "Slice `&[T]`"], ["Panjang", "tetap, bagian dari tipe", "bisa berubah saat berjalan", "tetap, tetapi diketahui saat berjalan"], ["Letak data", "di tempat variabel (biasanya stack)", "di heap", "menunjuk ke data milik orang lain"], ["Kepemilikan", "memiliki datanya", "memiliki datanya", "hanya meminjam"], ["Contoh", "12 bulan, 7 hari, koordinat 3D", "daftar responden dari berkas", "parameter fungsi yang membaca deretan"]),
    p("Array cocok ketika ukurannya memang bagian dari makna data (selalu 12 bulan). `Vec` cocok ketika jumlah data baru diketahui saat program berjalan. Slice adalah \"jendela\" untuk melihat sebagian atau seluruh array/Vec tanpa menyalinnya, dan menjadi tipe parameter yang paling fleksibel. Vec dan slice dibahas di modul 2 dan 4."),
    h("Pendalaman: pemeriksaan batas, harga kecil untuk keamanan besar"),
    p("Setiap akses `data[i]` di Rust disertai pemeriksaan \"apakah i kurang dari panjang?\". Bila tidak, program berhenti dengan panic. Di C, akses di luar batas diam-diam membaca atau menimpa memori lain, dan inilah sumber celah keamanan seperti *buffer overflow* yang menjadi penyebab sebagian besar serangan peretas selama puluhan tahun. Pemeriksaan batas memang memakan sedikit waktu, tetapi compiler sering bisa menghapusnya ketika ia bisa membuktikan indeksnya pasti aman (misalnya saat memakai iterator). Inilah salah satu alasan kode Rust yang idiomatik memakai iterator daripada indeks."),
  ],
  'rs-109-latihan-dasar': [
    h("Pendalaman: cara memecahkan soal pemrograman"),
    p("Latihan campuran ini bukan hanya soal sintaks, tetapi soal **cara berpikir**. Programmer berpengalaman jarang langsung menulis kode; mereka lebih dulu memahami soal dengan contoh konkret. Langkah berikut berlaku untuk soal kecil maupun proyek besar:"),
    langkah("**Pahami masukan dan keluaran.** Tulis tanda tangan fungsi lebih dulu. Apa tipe masukannya? Apa tipe hasilnya? Apa yang terjadi pada masukan ekstrem (0, kosong, sangat besar)?", "**Kerjakan contoh dengan tangan.** Untuk `balik_angka(1234)`, tulis di kertas: ambil 4, sisa 123; ambil 3, sisa 12; dan seterusnya. Langkah yang kamu lakukan dengan tangan biasanya sama dengan langkah yang harus ditulis di kode.", "**Cari pola yang sudah dikenal.** Kebanyakan soal adalah gabungan pola klasik: menjumlahkan, menghitung, mencari terbesar, memecah digit, menyusun teks. Materi pelajaran ini merangkum pola-pola itu.", "**Tulis versi paling sederhana yang benar**, belum perlu rapi atau ringkas. Jalankan tes.", "**Perbaiki dan rapikan.** Setelah benar, baru pikirkan cara yang lebih ringkas (iterator, ekspresi) dan rapikan dengan rustfmt."),
    h("Pendalaman: menguji kasus tepi"),
    p("Sebagian besar bug bersembunyi di **kasus tepi**: angka 0, teks kosong, array berisi satu elemen, nilai tepat di batas (`nilai == 85` pada nilai huruf), nilai seri. Biasakan selalu bertanya \"bagaimana bila masukannya kosong? bagaimana bila tepat di batas?\" sebelum menganggap fungsimu selesai. Tes Tempa sengaja memasukkan kasus-kasus ini, misalnya `deret_kuadrat(0)` dan `balik_angka(1200)`."),
    kode("Mencoba kasus tepi dengan fn main", R`fn jumlah_digit(n: u64) -> u64 {
    let mut n = n;
    let mut total = 0;
    while n > 0 {
        total += n % 10;
        n /= 10;
    }
    total
}

fn main() {
    for x in [0, 7, 10, 999, u64::MAX] {
        println!("{x} -> {}", jumlah_digit(x));
    }
}`, "Mencoba nilai ekstrem seperti 0 dan `u64::MAX` dengan cepat menunjukkan apakah fungsimu bertahan."),
  ],
  'rs-107-tugas-bmi': [
    h("Pendalaman: merancang sebelum menulis"),
    p("Tugas modul menggabungkan semua yang sudah dipelajari, dan di sinilah kebiasaan merancang mulai terasa manfaatnya. Perhatikan bahwa tugas ini terdiri dari empat fungsi yang saling bergantung: `laporan_bmi` dan `rata_bmi` sama-sama memakai `bmi`, dan `laporan_bmi` memakai `kategori_bmi`. Inilah prinsip **satu sumber kebenaran**: rumus BMI ditulis di satu tempat saja. Bila suatu hari standar kategori berubah (misalnya ambang Asia-Pasifik 23 untuk kelebihan berat), cukup satu fungsi atau satu konstanta yang diubah, dan semua fungsi lain otomatis mengikuti."),
    p("Urutan pengerjaan yang baik mengikuti arah ketergantungan: kerjakan dan uji fungsi yang tidak bergantung pada apa pun lebih dulu (`bmi`, `kategori_bmi`), lalu fungsi yang memakai keduanya. Bila `laporan_bmi` gagal, kamu sudah yakin `bmi` benar, jadi pencarian kesalahan menjadi sempit."),
    h("Pendalaman: konstanta bernama sebagai dokumentasi"),
    p("Angka seperti `18.5`, `25.0`, `30.0` yang muncul begitu saja di kode disebut *magic number*: pembaca tidak tahu asal-usul dan maknanya. Memberinya nama (`BATAS_KURUS`, `BATAS_NORMAL`) mengubah angka menjadi **dokumentasi yang diperiksa compiler**. Bila suatu hari kamu salah ketik nama konstanta, compiler langsung memberi tahu; bila salah ketik angka, tidak ada yang memberi tahu."),
    teks("Rencana tugas sebelum menulis kode", R`bmi(berat, tinggi_cm)         -> f64    [tidak bergantung apa pun]
kategori_bmi(bmi)             -> teks   [memakai konstanta batas]
laporan_bmi(nama, b, t)       -> String [memakai bmi + kategori_bmi]
rata_bmi([(b, t); 3])         -> f64    [memakai bmi]`, "Menulis rencana seperti ini (bahkan di kertas) membantu melihat urutan kerja dan bagian yang bisa dipakai ulang."),
    awas("Hati-hati dengan pembulatan di laporan: `{:.1}` membulatkan ke satu desimal saat ditampilkan, tetapi nilai aslinya tidak berubah. Jangan memakai nilai yang sudah dibulatkan untuk menentukan kategori, karena hasilnya bisa berbeda di dekat batas (misalnya 24.96 tampil 25.0 tetapi kategorinya tetap Normal)."),
  ],
};
