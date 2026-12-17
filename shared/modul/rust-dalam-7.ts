/** Pendalaman Modul Rust 7 (konkurensi): penjelasan panjang dan konseptual. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, h, info, kode, langkah, p, poin, tabel, teks } from './penjelasan/bantu.ts';

export const DALAM_7: Record<string, BlokMateri[]> = {
  'rs-401-thread': [
    h("Pendalaman: konkurensi dan paralelisme"),
    p("Dua istilah ini sering tertukar. **Konkurensi** adalah tentang *menangani* banyak pekerjaan yang bisa berjalan tumpang-tindih, seperti seorang pelayan yang melayani beberapa meja bergantian. **Paralelisme** adalah tentang *mengerjakan* banyak pekerjaan pada saat yang benar-benar bersamaan, seperti beberapa pelayan yang masing-masing melayani satu meja. Thread memberi keduanya: sistem operasi membagi waktu prosesor di antara thread (konkurensi), dan bila komputer punya beberapa inti, beberapa thread berjalan sungguh-sungguh bersamaan (paralelisme)."),
    kode("Berapa inti yang tersedia?", R`use std::thread;

fn main() {
    let inti = thread::available_parallelism().map(|n| n.get()).unwrap_or(1);
    println!("thread paralel yang disarankan: {inti}");
    println!("thread ini: {:?}", thread::current().id());
}`, "Membuat lebih banyak thread pekerja daripada jumlah inti biasanya tidak mempercepat pekerjaan komputasi; thread hanya akan bergantian."),
    h("Pendalaman: mengapa program multi-thread terkenal sulit"),
    p("Di bahasa seperti C, C++, atau Java, bug konkurensi adalah jenis bug yang paling ditakuti karena tiga sifatnya: **tidak deterministik** (muncul sesekali tergantung urutan kerja thread yang berubah-ubah), **sulit direproduksi** (hilang saat diamati dengan debugger karena waktunya berubah), dan **merusak diam-diam** (data salah tanpa pesan galat). Penyebab utamanya adalah *data race*: dua thread mengakses data yang sama tanpa koordinasi, dan setidaknya satu menulis."),
    teks("Bagaimana data race merusak penjumlahan", R`nilai awal: total = 10

thread A: baca total (10)
                              thread B: baca total (10)
thread A: tulis 10 + 1 = 11
                              thread B: tulis 10 + 1 = 11

hasil akhir: 11, padahal seharusnya 12`, "Operasi `total += 1` sebenarnya tiga langkah (baca, tambah, tulis). Bila dua thread menyelinap di antara langkah-langkah itu, satu penambahan hilang."),
    p("Rust menjawab masalah ini dengan cara yang unik: aturan kepemilikan dan peminjaman yang sama yang kamu pelajari di modul 2 ternyata juga mencegah data race. `&mut` yang eksklusif berarti hanya satu pihak yang bisa mengubah data; ditambah trait `Send` dan `Sync` yang menandai tipe mana yang aman dibagi antar-thread, compiler bisa menolak kode yang berpotensi data race **sebelum program berjalan**. Inilah yang dimaksud *fearless concurrency*: kamu tetap harus berpikir, tetapi kelas bug yang paling berbahaya sudah disingkirkan."),
    h("Pendalaman: mengapa spawn membutuhkan 'static dan move"),
    p("`thread::spawn` meminta closure yang `'static`: closure tidak boleh meminjam variabel lokal. Alasannya: thread yang dibuat bisa terus berjalan setelah fungsi pembuatnya selesai, bahkan setelah `main` hampir selesai. Bila closure meminjam variabel lokal, variabel itu bisa saja sudah dibuang saat thread masih memakainya. `move` memindahkan kepemilikan data ke dalam closure, sehingga thread membawa datanya sendiri dan tidak bergantung pada umur fungsi pembuat."),
    p("`thread::scope` menawarkan jalan lain: semua thread yang dibuat di dalam scope **dijamin selesai** sebelum `scope` kembali. Karena umur thread terbatas pada scope itu, thread boleh meminjam data lokal yang hidup lebih lama dari scope. Inilah yang membuat scoped thread sangat praktis untuk pola \"bagi pekerjaan, tunggu semua, gabungkan hasil\"."),
    h("Pendalaman: biaya thread"),
    p("Thread sistem operasi tidak gratis: membuat satu thread butuh puluhan mikrodetik dan memori stack sendiri (biasanya 2–8 MB yang dipesan). Untuk pekerjaan kecil, biaya membuat thread bisa jauh lebih besar daripada pekerjaannya sendiri. Aturan praktis: paralelkan pekerjaan yang benar-benar berat (jutaan operasi), buat thread sejumlah inti, dan biarkan setiap thread mengerjakan potongan besar. Untuk program yang menunggu banyak hal sekaligus (ribuan koneksi jaringan), Rust punya model lain, yaitu **async/await** dengan runtime seperti tokio, yang tidak membuat satu thread per tugas."),
    kode("Mengukur waktu dengan dan tanpa thread", R`use std::thread;
use std::time::Instant;

fn berat(dari: u64, sampai: u64) -> u64 {
    (dari..sampai).map(|x| x * x % 7).sum()
}

fn main() {
    let n = 20_000_000;
    let t = Instant::now();
    let a = berat(0, n);
    println!("satu thread: {a} dalam {:?}", t.elapsed());

    let t = Instant::now();
    let b: u64 = thread::scope(|s| {
        let kiri = s.spawn(|| berat(0, n / 2));
        let kanan = s.spawn(|| berat(n / 2, n));
        kiri.join().unwrap() + kanan.join().unwrap()
    });
    println!("dua thread : {b} dalam {:?}", t.elapsed());
}`, "Hasilnya sama; waktunya bergantung pada mesin. Di Rust Playground mode debug, angka waktu bisa bervariasi. Jalankan beberapa kali untuk melihat polanya."),
  ],
  'rs-402-channel': [
    h("Pendalaman: dua filosofi berbagi data"),
    p("Ada dua cara besar agar thread bisa bekerja sama. **Memori bersama** (*shared memory*): semua thread melihat data yang sama, dan mereka bergiliran mengaksesnya lewat kunci. **Pengiriman pesan** (*message passing*): setiap thread memiliki datanya sendiri, dan berbagi hanya dengan **mengirim** data ke thread lain. Pada pengiriman pesan, data berpindah kepemilikan saat dikirim, sehingga pada satu waktu hanya satu thread yang memegangnya, dan data race mustahil terjadi tanpa kunci apa pun."),
    p("Rust mendukung keduanya, dan kepemilikan membuat pengiriman pesan terasa sangat alami: `tx.send(nilai)` **memindahkan** nilai ke channel. Setelah dikirim, pengirim tidak bisa lagi memakai atau mengubah nilai itu, dan compiler memastikannya. Di bahasa lain, mengirim objek lalu tetap mengubahnya adalah bug klasik; di Rust ini galat kompilasi."),
    kode("Ditolak: memakai nilai setelah dikirim", R`use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    thread::spawn(move || {
        let laporan = String::from("rekap Barus");
        tx.send(laporan).unwrap();
        println!("{laporan}");
    });
    println!("{}", rx.recv().unwrap());
}`, "Error *borrow of moved value: `laporan`*. Setelah dikirim, laporan menjadi milik penerima."),
    h("Pendalaman: pola pekerja dan pengumpul"),
    p("Pola yang paling sering dipakai dengan channel adalah **fan-out / fan-in**: satu koordinator membagi pekerjaan ke banyak pekerja (fan-out), lalu semua pekerja mengirim hasilnya ke satu penerima (fan-in). Pola ini cocok untuk pengolahan data yang bisa dibagi-bagi: memproses ribuan berkas laporan, mengunduh banyak halaman, menghitung statistik per wilayah. Karena urutan kedatangan hasil tidak terjamin, setiap pesan sebaiknya membawa identitas (indeks atau kunci) agar penerima bisa menyusun ulang."),
    langkah("Buat channel: `let (tx, rx) = mpsc::channel();`.", "Untuk setiap pekerja, buat salinan pengirim (`tx.clone()`) dan pindahkan ke thread-nya.", "Setiap pekerja mengirim `(identitas, hasil)`.", "Buang pengirim asli dengan `drop(tx)` agar penerima tahu kapan semua pengirim sudah selesai.", "Penerima mengumpulkan semua pesan, lalu mengurutkan menurut identitas bila urutan penting."),
    h("Pendalaman: channel berkapasitas dan tekanan balik"),
    p("`mpsc::channel()` tidak punya batas: bila pekerja mengirim lebih cepat daripada penerima memproses, pesan menumpuk di memori tanpa batas. `mpsc::sync_channel(n)` membatasi antrean sebanyak n pesan; pengirim akan **menunggu** bila antrean penuh. Mekanisme ini disebut *backpressure* (tekanan balik), dan penting untuk sistem yang berjalan lama: produsen yang terlalu cepat otomatis diperlambat sesuai kemampuan konsumen, sehingga memori tidak habis."),
    kode("sync_channel menahan produsen", R`use std::sync::mpsc;
use std::thread;
use std::time::Duration;

fn main() {
    let (tx, rx) = mpsc::sync_channel(2);
    let produsen = thread::spawn(move || {
        for i in 1..=5 {
            tx.send(i).unwrap();
            println!("kirim {i}");
        }
    });
    thread::sleep(Duration::from_millis(50));
    for x in rx {
        println!("  terima {x}");
        thread::sleep(Duration::from_millis(10));
    }
    produsen.join().unwrap();
}`, "Produsen hanya bisa mengirim sampai antrean penuh, lalu menunggu penerima mengambil. Urutan cetak persisnya bisa berbeda antar-jalannya."),
  ],
  'rs-403-arc-mutex': [
    h("Pendalaman: Send dan Sync, dua janji tentang thread"),
    p("Seluruh keamanan konkurensi Rust bertumpu pada dua trait penanda yang hampir tidak pernah kamu tulis sendiri, karena compiler menurunkannya otomatis dari isi tipe. **`Send`**: nilai tipe ini aman **dipindahkan** ke thread lain. **`Sync`**: tipe ini aman **dipakai bersama** lewat `&T` dari banyak thread sekaligus. Hampir semua tipe adalah keduanya. Pengecualian penting: `Rc` bukan Send maupun Sync (penghitungnya tidak atomik), `RefCell` bukan Sync (pemeriksaan pinjamannya tidak atomik). Begitu kamu mencoba mengirim Rc ke thread lain, compiler menolak dengan pesan yang menyebut Send."),
    kode("Ditolak: Rc tidak boleh menyeberang thread", R`use std::rc::Rc;
use std::thread;

fn main() {
    let data = Rc::new(vec![1, 2, 3]);
    let salinan = Rc::clone(&data);
    let h = thread::spawn(move || salinan.len());
    println!("{}", h.join().unwrap());
}`, "Error *`Rc<Vec<i32>>` cannot be sent between threads safely*. Ganti `Rc` dengan `Arc` dan kode ini diterima."),
    tabel(["Tipe", "Send", "Sync", "Pengganti untuk banyak thread"], ["`Rc<T>`", "tidak", "tidak", "`Arc<T>`"], ["`RefCell<T>`", "ya (bila T Send)", "tidak", "`Mutex<T>` / `RwLock<T>`"], ["`Cell<T>`", "ya", "tidak", "tipe atomic"], ["`Arc<Mutex<T>>`", "ya", "ya", "-"]),
    h("Pendalaman: Mutex melindungi data, bukan kode"),
    p("Di banyak bahasa, mutex adalah objek terpisah: kamu \"mengunci\" mutex, lalu mengakses data yang **seharusnya** dilindunginya, lalu \"membuka\" kunci. Tidak ada yang mencegahmu mengakses data tanpa mengunci, atau lupa membuka kunci. Di Rust, `Mutex<T>` **membungkus** datanya: satu-satunya cara menyentuh T adalah lewat `lock()`, yang mengembalikan *guard*. Guard memberi akses `&mut T` dan otomatis membuka kunci saat dibuang. Lupa mengunci dan lupa membuka kunci sama-sama mustahil secara struktur."),
    h("Pendalaman: deadlock, bug yang tidak dicegah compiler"),
    p("Rust mencegah data race, tetapi tidak mencegah **deadlock**: dua thread saling menunggu kunci yang dipegang yang lain, sehingga keduanya berhenti selamanya. Contoh klasiknya: thread A mengunci X lalu menunggu Y, sementara thread B mengunci Y lalu menunggu X. Aturan pencegahan yang dipakai praktisi:"),
    poin("**Urutan kunci tetap**: bila perlu mengunci beberapa Mutex, selalu kunci dalam urutan yang sama di seluruh program.", "**Kunci sesingkat mungkin**: ambil data, lepaskan guard, baru lakukan pekerjaan lama (komputasi, I/O).", "**Hindari mengunci di dalam kunci** bila bisa; gabungkan data yang selalu dipakai bersama ke dalam satu Mutex.", "**Jangan memanggil kode yang tidak kamu kenal** (closure dari pemanggil) sambil memegang kunci."),
    kode("Melepas kunci lebih awal dengan blok", R`use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let antrean = Arc::new(Mutex::new(vec![3_u64, 5, 7, 9]));
    let pekerja: Vec<_> = (0..2)
        .map(|_| {
            let q = Arc::clone(&antrean);
            thread::spawn(move || {
                let mut hasil = 0;
                loop {
                    let tugas = {
                        let mut daftar = q.lock().unwrap();
                        daftar.pop()
                    };
                    match tugas {
                        Some(n) => hasil += (1..=n).product::<u64>(),
                        None => break,
                    }
                }
                hasil
            })
        })
        .collect();
    let total: u64 = pekerja.into_iter().map(|p| p.join().unwrap()).sum();
    println!("jumlah faktorial: {total}");
}`, "Guard hanya hidup di dalam blok kecil yang mengambil tugas. Perhitungan faktorial (bagian berat) dilakukan tanpa memegang kunci, sehingga pekerja lain bisa mengambil tugas bersamaan."),
    h("Pendalaman: poisoning"),
    p("Bila sebuah thread panic saat memegang kunci, data di dalam Mutex mungkin sedang setengah diubah. Rust menandai Mutex itu sebagai **poisoned** (teracuni), dan `lock()` berikutnya mengembalikan `Err`. Ini peringatan bahwa data mungkin tidak konsisten. Dalam kode belajar, `unwrap()` (ikut panic) adalah pilihan wajar; di sistem sungguhan, kamu bisa memeriksa dan memulihkan data dengan `into_inner()` pada galat itu."),
  ],
  'rs-404-atomic': [
    h("Pendalaman: atomic, operasi yang tidak bisa dipotong"),
    p("Ingat ilustrasi data race: `total += 1` terdiri dari baca, tambah, tulis, dan thread lain bisa menyelinap di antaranya. Prosesor modern menyediakan instruksi khusus yang melakukan baca-ubah-tulis sebagai **satu langkah tak terpisahkan** (atomic). Tipe `AtomicUsize`, `AtomicBool`, `AtomicU64`, dan kawan-kawannya membungkus instruksi itu. Hasilnya penghitung bersama yang aman tanpa kunci sama sekali, sehingga jauh lebih ringan daripada Mutex untuk data sesederhana satu angka atau satu bendera."),
    h("Pendalaman: memory ordering secara sederhana"),
    p("Parameter `Ordering` adalah bagian tersulit dari atomic, dan penjelasan lengkapnya butuh pemahaman arsitektur prosesor. Intinya: compiler dan prosesor boleh **mengubah urutan** operasi memori demi kecepatan, selama hasilnya tidak berubah bagi satu thread. Bagi thread lain, perubahan urutan itu bisa terlihat. `Ordering` menyatakan seberapa ketat urutan harus dijaga di sekitar operasi atomic itu."),
    tabel(["Ordering", "Artinya", "Pakai untuk"], ["`Relaxed`", "operasi ini atomic, tetapi tidak menjamin urutan terhadap memori lain", "penghitung statistik yang hanya dibaca totalnya"], ["`Release` (saat menulis)", "semua tulisan sebelumnya terlihat oleh thread yang membaca dengan Acquire", "menandai \"data sudah siap\""], ["`Acquire` (saat membaca)", "melihat semua yang ditulis sebelum Release pasangannya", "memeriksa \"apakah data sudah siap\""], ["`SeqCst`", "urutan global paling ketat untuk semua operasi SeqCst", "bila ragu; sedikit lebih lambat"]),
    kode("Pola Release/Acquire: menandai data siap", R`use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::thread;

static DATA: AtomicU64 = AtomicU64::new(0);
static SIAP: AtomicBool = AtomicBool::new(false);

fn main() {
    let penulis = thread::spawn(|| {
        DATA.store(42, Ordering::Relaxed);
        SIAP.store(true, Ordering::Release);
    });
    let pembaca = thread::spawn(|| {
        while !SIAP.load(Ordering::Acquire) {
            std::hint::spin_loop();
        }
        DATA.load(Ordering::Relaxed)
    });
    penulis.join().unwrap();
    println!("pembaca melihat {}", pembaca.join().unwrap());
}`, "Pasangan Release (penulis) dan Acquire (pembaca) menjamin bahwa begitu pembaca melihat SIAP = true, ia juga melihat DATA = 42. Dengan Relaxed di kedua tempat, jaminan itu hilang."),
    awas("Untuk pemula, aturan yang aman: pakai `Relaxed` hanya untuk penghitung mandiri, dan `SeqCst` untuk hal lain. Bila koordinasi antar-thread mulai rumit, lebih baik memakai Mutex atau channel yang lebih mudah dipahami."),
    h("Pendalaman: RwLock dan OnceLock dalam desain nyata"),
    p("`RwLock` cocok untuk data yang **sering dibaca, jarang ditulis**: konfigurasi aplikasi, tabel kode wilayah, cache. Banyak pembaca bisa memegang kunci baca bersamaan, sedangkan penulis menunggu sampai semua pembaca selesai. Bila penulisan sering terjadi, RwLock bisa lebih lambat daripada Mutex biasa karena biaya pengelolaannya lebih besar."),
    p("`OnceLock` dan `LazyLock` menyelesaikan masalah \"nilai global yang dihitung sekali saat berjalan\" (dibahas sekilas di pelajaran variabel, modul 1). Keduanya menjamin inisialisasi terjadi **tepat sekali**, walaupun banyak thread memintanya bersamaan: thread pertama menghitung, thread lain menunggu lalu memakai hasil yang sama. Ini pengganti modern untuk crate `lazy_static` dan `once_cell`."),
    tabel(["Kebutuhan", "Alat"], ["satu angka/bendera bersama", "atomic"], ["data bersama yang sering ditulis", "`Mutex<T>`"], ["data bersama yang sering dibaca, jarang ditulis", "`RwLock<T>`"], ["nilai global dibuat sekali", "`OnceLock<T>` / `LazyLock<T>`"], ["mengoper data antar-thread tanpa berbagi", "channel"]),
  ],
  'rs-405-tugas-paralel': [
    h("Pendalaman: syarat agar pekerjaan bisa diparalelkan"),
    p("Tidak semua perhitungan bisa dibagi ke banyak thread. Syarat utamanya: potongan-potongan pekerjaan bisa dikerjakan **terpisah**, lalu hasilnya **digabungkan**. Jumlah, minimum, maksimum, dan hitungan memenuhinya, karena urutan penggabungan tidak mengubah hasil. Secara matematis, operasi penggabungan harus **asosiatif** ((a ⊕ b) ⊕ c = a ⊕ (b ⊕ c)) dan punya **elemen identitas** (nilai \"kosong\" yang tidak mengubah apa pun bila digabung). Struktur dengan kedua sifat itu disebut **monoid**, dan inilah dasar teoretis MapReduce, Spark, dan agregasi paralel di Polars."),
    tabel(["Operasi", "Identitas", "Bisa diparalelkan langsung?"], ["jumlah", "0", "ya"], ["hasil kali", "1", "ya"], ["minimum", "+∞", "ya"], ["maksimum", "−∞", "ya"], ["rata-rata", "-", "**tidak langsung**: gabungkan (jumlah, banyak), bagi di akhir"], ["median", "-", "tidak; butuh seluruh data terurut"]),
    p("Perhatikan rata-rata: rata-rata dari rata-rata potongan **salah** bila potongannya berbeda ukuran. Solusinya adalah membawa informasi yang cukup (jumlah dan banyak) sampai akhir, baru menghitung rata-rata sekali. Median lebih sulit lagi: ia membutuhkan seluruh data, sehingga untuk data raksasa biasanya dipakai pendekatan (algoritma *approximate quantile* seperti t-digest)."),
    kode("Rata-rata dari rata-rata itu keliru", R`fn main() {
    let potongan_a = [10.0, 20.0];
    let potongan_b = [90.0];
    let rata_a = potongan_a.iter().sum::<f64>() / potongan_a.len() as f64;
    let rata_b = potongan_b.iter().sum::<f64>() / potongan_b.len() as f64;
    println!("rata-rata dari rata-rata: {}", (rata_a + rata_b) / 2.0);
    let jumlah = potongan_a.iter().sum::<f64>() + potongan_b.iter().sum::<f64>();
    let banyak = potongan_a.len() + potongan_b.len();
    println!("rata-rata sebenarnya: {}", jumlah / banyak as f64);
}`),
    h("Pendalaman: versi berurutan sebagai acuan kebenaran"),
    p("Kebiasaan penting saat menulis kode paralel: tulis lebih dulu **versi berurutan** yang sederhana dan jelas benar, lalu tulis versi paralel, lalu uji bahwa keduanya menghasilkan hasil yang sama untuk banyak masukan (termasuk jumlah thread yang berbeda-beda: 1, 3, 8, lebih dari jumlah data). Versi berurutan menjadi *oracle* (sumber kebenaran). Bug paralel sering hanya muncul pada pembagian tertentu, misalnya ketika data tidak habis dibagi jumlah thread, jadi variasikan parameternya."),
    info("Di proyek nyata, crate **rayon** mengubah `data.iter()` menjadi `data.par_iter()` dan membagi pekerjaan ke semua inti secara otomatis, lengkap dengan penyeimbangan beban. Memahami cara manualnya (seperti di tugas ini) membuatmu mengerti apa yang dilakukan rayon dan kapan ia tidak bisa membantu."),
  ],
};

