/** Modul Belajar Rust — Level 4 (Mahir), modul 7: konkurensi tanpa takut. */
import { R, awas, contoh, gaya, h, info, kode, langkah, p, ringkasan, tabel, tujuan } from './penjelasan/bantu.ts';
import { modul } from './tipe.ts';

export const RS_KONKURENSI = modul({
  id: 'rs-konkurensi', bahasa: 'rust', level: 4, track: 'fondasi',
  judul: 'Concurrency tanpa takut',
  ringkas: 'Menjalankan pekerjaan secara paralel dengan aman: thread dan join, scoped thread, channel mpsc, Arc + Mutex, atomic, serta trait Send dan Sync yang membuat data race mustahil di-compile.',
  ujian: [
    { tanya: 'Mengapa closure untuk `thread::spawn` biasanya memakai `move`?', opsi: ['Thread bisa hidup lebih lama', 'Agar thread berjalan lebih cepat karena data di-copy ke cache CPU', 'Karena move wajib ditulis untuk semua closure di Rust', 'Agar data di-move ke memori GPU sebelum thread dimulai'], jawab: 0, alasan: 'Tanpa move, closure mem-borrow local variable yang mungkin sudah dibuang saat thread masih berjalan. Compiler menolaknya.' },
    { tanya: 'Apa yang dikembalikan `handle.join()`?', opsi: ['Result berisi return value thread', 'Selalu () karena thread tidak bisa mengembalikan nilai', 'Option yang None bila thread belum selesai berjalan', 'Jumlah thread yang masih berjalan di proses saat ini'], jawab: 0, alasan: 'join menunggu thread selesai. Panic di thread tidak menghentikan thread utama; ia muncul sebagai Err.' },
    { tanya: 'Keunggulan `thread::scope` dibanding `thread::spawn` biasa adalah…', opsi: ['Boleh mem-borrow data lokal', 'Bisa membuat jauh lebih banyak thread daripada spawn biasa', 'Thread tidak perlu dan tidak bisa di-join sama sekali', 'Bisa dipakai di lingkungan no_std tanpa sistem operasi'], jawab: 0, alasan: 'Scope otomatis menunggu semua thread, sehingga reference ke data lokal aman tanpa Arc.' },
    { tanya: 'Mengapa `Rc` tidak bisa dikirim ke thread lain?', opsi: ['Penghitungnya tidak atomik (Rc tidak Send)', 'Ukuran Rc terlalu besar untuk di-move antar-thread', 'Rc hanya boleh membungkus String dan type teks lain', 'Bisa, tidak ada larangan apa pun dari compiler'], jawab: 0, alasan: 'Gunakan `Arc` (Atomic Reference Counted) untuk berbagi ownership lintas thread.' },
    { tanya: 'Pattern standar untuk data yang dibagi dan diubah oleh banyak thread adalah…', opsi: ['`Arc<Mutex<T>>`', '`Rc<RefCell<T>>` yang di-clone ke setiap thread', '`Box<T>` yang di-move dengan move ke setiap thread', '`&mut T` yang diberikan ke setiap thread sekaligus'], jawab: 0, alasan: 'Arc membagi ownership lintas thread, Mutex memastikan hanya satu thread mengubah data pada satu waktu.' },
    { tanya: 'Kapan kunci Mutex dilepas?', opsi: ['Saat MutexGuard dibuang', 'Harus memanggil method unlock() secara manual setiap kali', 'Otomatis setelah satu detik oleh penjadwal sistem operasi', 'Hanya saat seluruh program selesai berjalan'], jawab: 0, alasan: 'RAII: guard melepas kunci otomatis di akhir scope. Jaga scope sesingkat mungkin.' },
    { tanya: 'Pada channel `mpsc`, singkatan mpsc berarti…', opsi: ['multiple producer, single consumer', 'multi process shared cache untuk komunikasi antarproses', 'main pipe send channel milik thread utama program', 'mutex per single core yang dikunci oleh sistem operasi'], jawab: 0, alasan: 'Banyak sender (clone Sender) dan satu receiver.' },
    { tanya: 'Kapan loop `for x in rx` atas Receiver berhenti?', opsi: ['Saat semua Sender dibuang', 'Setelah sepuluh pesan diterima karena kapasitas bawaan', 'Tidak pernah, loop harus dihentikan dengan break manual', 'Segera setelah pesan pertama diterima dari salah satu sender'], jawab: 0, alasan: 'Selama masih ada Sender hidup, receiver menunggu. Lupa membuang `tx` asli adalah penyebab program menggantung yang sering terjadi.' },
    { tanya: 'Untuk penghitung sederhana yang dinaikkan banyak thread, alternatif yang lebih ringan dari Mutex adalah…', opsi: ['`AtomicUsize::fetch_add`', '`Cell<usize>` yang dibagikan lewat reference ke setiap thread', '`static mut` yang diubah langsung dari setiap thread', '`RefCell<usize>` yang dibungkus Arc agar bisa dibagikan'], jawab: 0, alasan: 'Operasi atomik dilakukan CPU tanpa kunci. Cell/RefCell tidak Sync; static mut butuh unsafe.' },
    { tanya: 'Apa yang dimaksud data race?', opsi: ['Akses bersamaan tanpa sinkronisasi, minimal satu menulis', 'Dua program yang berlomba menjadi tercepat di benchmark', 'Thread yang berjalan terlalu lambat dibanding thread lainnya', 'Data yang terlalu besar untuk muat di memori cache CPU'], jawab: 0, alasan: 'Di Rust aman (tanpa unsafe), data race adalah error compile berkat Send, Sync, dan borrowing rules.' },
    { tanya: 'Deadlock dapat terjadi bila…', opsi: ['Dua thread saling menunggu kunci', 'Thread selesai terlalu cepat sebelum thread utama siap menerima', 'Program memakai channel mpsc untuk mengirim pesan', 'Program memakai type atomic dengan Ordering::Relaxed'], jawab: 0, alasan: 'Rust mencegah data race, tetapi tidak mencegah deadlock. Kunci selalu dalam urutan yang sama dan lepaskan secepatnya.' },
    { tanya: 'Untuk komputasi data paralel di proyek nyata, crate populer yang mengubah `iter()` menjadi `par_iter()` adalah…', opsi: ['rayon', 'serde untuk serialisasi data paralel', 'tokio sebagai runtime iterator paralel', 'clap untuk membagi argument ke banyak inti'], jawab: 0, alasan: 'rayon membagi pekerjaan iterator ke banyak thread secara otomatis. tokio untuk I/O asinkron.' },
  ],
}, [
  {
    id: 'rs-401-thread', minutes: 32,
    title: 'Thread, join & scoped thread',
    kasus: 'Menjumlahkan jutaan nilai transaksi terasa lambat bila dikerjakan satu inti CPU. Bagi data menjadi beberapa bagian, jumlahkan setiap bagian di thread terpisah, lalu gabungkan hasilnya.',
    brief: ['`jumlah_paralel(data: &[u64], n_thread: usize) -> u64`: bagi data menjadi n_thread potongan (pakai `chunks`), jumlahkan setiap potongan di thread memakai `std::thread::scope`, lalu jumlahkan hasilnya. n_thread minimal 1; data kosong → 0.', '`kuadrat_di_thread(nilai: Vec<i64>) -> Vec<i64>`: jalankan satu `thread::spawn` dengan `move`, kembalikan kuadrat semua nilai lewat `join()`.', '`hitung_panic() -> bool`: spawn thread yang panic, kembalikan true bila `join()` mengembalikan Err.'],
    hints: ['[[let ukuran = data.len().div_ceil(n_thread.max(1)).max(1);]]', '[[thread::scope(|s| { let h: Vec<_> = data.chunks(ukuran).map(|c| s.spawn(move || c.iter().sum::<u64>())).collect(); h.into_iter().map(|t| t.join().unwrap()).sum() })]]', '[[thread::spawn(move || nilai.iter().map(|x| x * x).collect::<Vec<_>>()).join().unwrap()]]'],
    materi: [
      ...tujuan('Membuat thread dengan `thread::spawn` dan menunggunya dengan `join`.', 'Memahami mengapa `move` diperlukan.', 'Memakai `thread::scope` untuk mem-borrow data lokal dengan aman.', 'Menangani panic di thread.'),
      h('Concurrency tanpa takut'),
      p('Di banyak bahasa, kode multi-thread terkenal sulit: dua thread mengubah data yang sama lalu hasilnya acak (*data race*). Rust memeriksa ini **saat compile time**: kode yang berpotensi data race tidak bisa di-compile. Itulah slogan *fearless concurrency*.'),
      kode('Thread pertama', R`use std::thread;

let h = thread::spawn(|| {
    (1..=100u64).sum::<u64>()
});
let hasil = h.join().unwrap();
println!("jumlah 1..100 = {hasil}");`, '`spawn` menjalankan closure di thread baru dan langsung kembali. `join` menunggu thread selesai dan mengembalikan `Result` berisi return value-nya.'),
      h('move: me-move data ke thread'),
      kode('Ditolak: thread mem-borrow tanpa move', R`use std::thread;

fn main() {
    let v = vec![1, 2, 3];
    let h = thread::spawn(|| v.len());
    println!("{}", h.join().unwrap());
}`, 'Tanpa `move`, closure mem-borrow `v`, padahal thread mungkin masih berjalan setelah function pembuatnya selesai dan `v` sudah dibuang. Compiler menolak (E0373) dengan saran menambahkan `move`.'),
      kode('Diperbaiki dengan move', R`use std::thread;

fn main() {
    let v = vec![1, 2, 3];
    let h = thread::spawn(move || v.len());
    println!("panjang di thread: {}", h.join().unwrap());
}`, 'Sekarang `v` dimiliki closure (dan thread). Setelah baris spawn, `v` tidak bisa dipakai lagi di thread utama.'),
      h('Scoped thread: mem-borrow dengan aman'),
      kode('thread::scope', R`use std::thread;

fn main() {
    let data = vec![1u64, 2, 3, 4, 5, 6];
    let total: u64 = thread::scope(|s| {
        let kiri = s.spawn(|| data[..3].iter().sum::<u64>());
        let kanan = s.spawn(|| data[3..].iter().sum::<u64>());
        kiri.join().unwrap() + kanan.join().unwrap()
    });
    println!("total {total}, data masih bisa dipakai: {:?}", data);
}`, 'Semua thread di dalam scope dijamin selesai sebelum `scope` kembali, sehingga mereka boleh mem-borrow `data` tanpa `move` dan tanpa Arc.'),
      tabel(['', '`thread::spawn`', '`thread::scope`'], ['Boleh mem-borrow data lokal', 'tidak (butuh move / Arc)', 'ya'], ['Thread bisa hidup lebih lama', 'ya', 'tidak, selesai di akhir scope'], ['Cocok untuk', 'pekerja latar belakang', 'membagi komputasi paralel']),
      info('`n.div_ceil(k)` membagi lalu membulatkan ke atas: 10.div_ceil(3) = 4. Berguna untuk menghitung ukuran potongan agar semua data tercakup.'),
      awas('Thread punya biaya pembuatan. Untuk data kecil, versi berurutan sering lebih cepat. Paralelkan pekerjaan yang benar-benar berat dan ukur hasilnya.'),
      gaya(['rs_unwrap'], 'Di contoh dan test, `join().unwrap()` lazim; di kode produksi tangani panic thread dengan `match` atau `expect` yang jelas.'),
      ...ringkasan('`spawn` + `join`; join mengembalikan Result.', '`move` untuk me-move data ke thread.', '`thread::scope` untuk mem-borrow data lokal.', 'Panic di thread → `join` mengembalikan Err.'),
    ],
    panduan: [
      h('Function 1: jumlah_paralel'),
      contoh(['`([1..=1000], 4)`', '`500500`'], ['`([], 3)`', '`0`'], ['`([5, 5], 8)`', '`10`']),
      langkah('Hitung ukuran potongan: `data.len().div_ceil(n_thread.max(1)).max(1)`.', 'Di dalam `thread::scope(|s| { ... })`, buat handle untuk setiap `data.chunks(ukuran)` dengan `s.spawn(move || c.iter().sum::<u64>())`. `move` di sini me-move slice `c` (yang hanya sebuah reference).', 'Kumpulkan handle ke Vec lebih dulu (agar semua thread berjalan bersamaan), baru join dan jumlahkan.'),
      awas('Bila kamu memanggil `join` langsung di dalam `map` sebelum `collect`, thread dijalankan satu per satu (tidak paralel). Kumpulkan handle dulu.'),
      h('Function 2: kuadrat_di_thread'),
      contoh(['`vec![1, -2, 3]`', '`vec![1, 4, 9]`']),
      langkah('`thread::spawn(move || ...)` lalu `join().unwrap()`.'),
      h('Function 3: hitung_panic'),
      langkah("`thread::spawn(|| panic!(\"gagal\")).join().is_err()`. Tempa membungkam pesan panic sehingga output-nya tetap bersih."),
    ],
    starter: R`use std::thread;

fn jumlah_paralel(data: &[u64], n_thread: usize) -> u64 {
    data.iter().sum()
}

fn kuadrat_di_thread(nilai: Vec<i64>) -> Vec<i64> {
    let h = thread::spawn(|| nilai.iter().map(|x| x * x).collect::<Vec<_>>());
    h.join().unwrap()
}

fn hitung_panic() -> bool {
    todo!()
}
`,
    ref: R`use std::thread;

fn jumlah_paralel(data: &[u64], n_thread: usize) -> u64 {
    let ukuran = data.len().div_ceil(n_thread.max(1)).max(1);
    thread::scope(|s| {
        let pekerja: Vec<_> = data
            .chunks(ukuran)
            .map(|c| s.spawn(move || c.iter().sum::<u64>()))
            .collect();
        pekerja.into_iter().map(|t| t.join().unwrap()).sum()
    })
}

fn kuadrat_di_thread(nilai: Vec<i64>) -> Vec<i64> {
    let h = thread::spawn(move || nilai.iter().map(|x| x * x).collect::<Vec<_>>());
    h.join().unwrap()
}

fn hitung_panic() -> bool {
    thread::spawn(|| panic!("gagal")).join().is_err()
}
`,
    tests: R`tes! {
    "Jumlah paralel" => {
        let data: Vec<u64> = (1..=1000).collect();
        assert_eq!(jumlah_paralel(&data, 4), 500_500);
        assert_eq!(jumlah_paralel(&data, 1), 500_500);
        assert_eq!(jumlah_paralel(&[], 3), 0);
        assert_eq!(jumlah_paralel(&[5, 5], 8), 10);
    }
    "Thread dengan move" => { assert_eq!(kuadrat_di_thread(vec![1, -2, 3]), vec![1, 4, 9]); }
    "Panic di thread" => { assert!(hitung_panic()); }
}`,
  },
  {
    id: 'rs-402-channel', minutes: 30,
    title: 'Channel: mengirim pesan antar-thread',
    kasus: 'Beberapa petugas (thread) memproses dokumen secara bersamaan dan melaporkan hasilnya ke satu koordinator. Daripada berbagi memori, mereka saling mengirim pesan lewat channel.',
    brief: ['`proses_paralel(dokumen: Vec<String>, n_pekerja: usize) -> Vec<(usize, usize)>`: setiap dokumen diproses (hitung jumlah kata) oleh salah satu pekerja. Pekerja ke-k memproses dokumen dengan index i di mana `i % n_pekerja == k`. Kirim `(indeks, jumlah_kata)` lewat `mpsc::channel`, kumpulkan di thread utama, urutkan berdasarkan index.', '`jumlah_pesan(n_pengirim: usize, per_pengirim: usize) -> usize`: buat n sender (clone Sender), masing-masing mengirim `per_pengirim` angka; hitung semua pesan yang diterima.'],
    hints: ['[[let (tx, rx) = mpsc::channel();]]', 'Pakai [[thread::scope]] agar pekerja cukup mem-borrow dokumen.', '[[drop(tx);]] sebelum [[for pesan in rx]] agar loop berhenti.'],
    materi: [
      ...tujuan('Membuat channel dengan `mpsc::channel`.', 'Mengirim dari banyak thread dengan `Sender::clone`.', 'Menerima dengan `recv` dan iteration `for x in rx`.', 'Memahami kapan receiver berhenti menunggu.'),
      h('Berbagi lewat komunikasi'),
      p('Semboyan dari bahasa Go yang juga dianut Rust: *jangan berkomunikasi dengan berbagi memori; berbagilah memori dengan berkomunikasi*. Thread pekerja mengirim hasil lewat channel, dan satu receiver mengumpulkannya. Tidak ada data yang diubah bersamaan, sehingga tidak perlu kunci.'),
      kode('Satu sender, satu receiver', R`use std::sync::mpsc;
use std::thread;

let (tx, rx) = mpsc::channel();
thread::spawn(move || {
    for i in 1..=3 {
        tx.send(i).unwrap();
    }
});
for x in rx {
    println!("terima {x}");
}`, '`tx` (*transmitter*) di-move ke thread. Saat thread selesai, `tx` dibuang, sehingga `for x in rx` tahu tidak akan ada pesan lagi dan berhenti.'),
      kode('Banyak sender', R`use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    for id in 0..3 {
        let tx = tx.clone();
        thread::spawn(move || tx.send(id * 10).unwrap());
    }
    drop(tx);
    let mut semua: Vec<i32> = rx.iter().collect();
    semua.sort();
    println!("{:?}", semua);
}`, 'Setiap pekerja mendapat clone Sender sendiri. `drop(tx)` membuang Sender asli; tanpa itu, receiver menunggu selamanya karena Sender asli masih hidup.'),
      awas('Urutan kedatangan pesan dari banyak thread **tidak terjamin**. Sertakan index atau ID di dalam pesan bila urutan penting, lalu urutkan di receiver.'),
      tabel(['Metode', 'Perilaku'], ['`tx.send(v)`', 'kirim; Err bila receiver sudah dibuang'], ['`rx.recv()`', 'tunggu satu pesan; Err bila semua Sender dibuang'], ['`rx.try_recv()`', 'tidak menunggu; Err bila kosong'], ['`rx.recv_timeout(d)`', 'tunggu paling lama d'], ['`mpsc::sync_channel(n)`', 'channel berkapasitas n; sender menunggu bila penuh (*backpressure*)']),
      info('Untuk berbagi Vec dokumen ke banyak pekerja tanpa meng-copy, bungkus dengan `Arc` (dibahas di pelajaran berikutnya) atau pakai `thread::scope` sehingga pekerja cukup mem-borrow.'),
      ...ringkasan('`mpsc::channel()` → `(Sender, Receiver)`.', 'Clone Sender untuk setiap pekerja; drop Sender asli.', 'Sertakan index bila urutan penting.'),
    ],
    panduan: [
      h('Function 1: proses_paralel'),
      contoh(['dokumen `["a b", "c", "d e f"]`, 2 pekerja', '`[(0, 2), (1, 1), (2, 3)]`']),
      langkah('Buat channel.', 'Gunakan `thread::scope(|s| { ... })` agar pekerja bisa mem-borrow `dokumen`.', 'Untuk k dalam 0..n_pekerja: clone tx, spawn pekerja yang menelusuri `dokumen.iter().enumerate()`, memproses yang `i % n == k`, dan mengirim `(i, jumlah_kata)`.', 'Setelah memulai semua pekerja, `drop(tx)`, kumpulkan `rx.iter()` ke Vec, lalu urutkan.'),
      awas('`drop(tx)` harus dilakukan sebelum mengumpulkan dari `rx`, jika tidak program menggantung (test akan time out).'),
      h('Function 2: jumlah_pesan'),
      contoh(['`(4, 25)`', '`100`']),
      langkah('Clone tx untuk setiap sender, kirim angka di loop, drop tx asli, lalu `rx.iter().count()`.'),
    ],
    starter: R`use std::sync::mpsc;
use std::thread;

fn proses_paralel(dokumen: Vec<String>, n_pekerja: usize) -> Vec<(usize, usize)> {
    todo!()
}

fn jumlah_pesan(n_pengirim: usize, per_pengirim: usize) -> usize {
    let (tx, rx) = mpsc::channel::<usize>();
    for _ in 0..n_pengirim {
        let tx = tx.clone();
        thread::spawn(move || {
            for i in 0..per_pengirim {
                tx.send(i).unwrap();
            }
        });
    }
    rx.iter().take(1).count()
}
`,
    ref: R`use std::sync::mpsc;
use std::thread;

fn proses_paralel(dokumen: Vec<String>, n_pekerja: usize) -> Vec<(usize, usize)> {
    let n = n_pekerja.max(1);
    let (tx, rx) = mpsc::channel();
    thread::scope(|s| {
        for k in 0..n {
            let tx = tx.clone();
            let dokumen = &dokumen;
            s.spawn(move || {
                for (i, d) in dokumen.iter().enumerate() {
                    if i % n == k {
                        tx.send((i, d.split_whitespace().count())).unwrap();
                    }
                }
            });
        }
    });
    drop(tx);
    let mut hasil: Vec<(usize, usize)> = rx.iter().collect();
    hasil.sort();
    hasil
}

fn jumlah_pesan(n_pengirim: usize, per_pengirim: usize) -> usize {
    let (tx, rx) = mpsc::channel::<usize>();
    for _ in 0..n_pengirim {
        let tx = tx.clone();
        thread::spawn(move || {
            for i in 0..per_pengirim {
                tx.send(i).unwrap();
            }
        });
    }
    drop(tx);
    rx.iter().count()
}
`,
    tests: R`tes! {
    "Proses paralel berurutan" => {
        let d: Vec<String> = ["a b", "c", "d e f", "", "g h"].iter().map(|s| s.to_string()).collect();
        assert_eq!(proses_paralel(d.clone(), 2), vec![(0, 2), (1, 1), (2, 3), (3, 0), (4, 2)]);
        assert_eq!(proses_paralel(d, 7).len(), 5);
    }
    "Banyak pengirim" => { assert_eq!(jumlah_pesan(4, 25), 100); assert_eq!(jumlah_pesan(1, 0), 0); }
}`,
  },
  {
    id: 'rs-403-arc-mutex', minutes: 32,
    title: 'Arc & Mutex: berbagi data yang bisa diubah',
    kasus: 'Banyak thread menghitung frekuensi komoditas dari berbagai file laporan dan mencatatnya ke satu tabel bersama. Tabel harus dilindungi agar dua thread tidak menulis pada saat yang sama.',
    brief: ['`hitung_bersama(potongan: Vec<Vec<String>>) -> HashMap<String, usize>`: satu thread per potongan; semua menulis ke `Arc<Mutex<HashMap<String, usize>>>` (kunci huruf kecil); kembalikan isi akhirnya.', '`hitung_gabung(potongan: Vec<Vec<String>>) -> HashMap<String, usize>`: versi tanpa kunci bersama: setiap thread membuat HashMap sendiri, lalu thread utama menggabungkan hasil join.', '`penghitung(n_thread: usize, per: usize) -> usize`: n thread masing-masing menaikkan `Arc<Mutex<usize>>` sebanyak `per` kali.'],
    hints: ['[[let tabel = Arc::new(Mutex::new(HashMap::new()));]]', 'Di thread: [[let mut t = tabel.lock().unwrap(); *t.entry(k).or_insert(0) += 1;]]', 'Ambil isi akhir: [[Arc::try_unwrap(tabel).unwrap().into_inner().unwrap()]] atau [[tabel.lock().unwrap().clone()]]'],
    materi: [
      ...tujuan('Membagi ownership lintas thread dengan `Arc`.', 'Melindungi data dengan `Mutex` dan memahami MutexGuard.', 'Membandingkan pattern "kunci bersama" dengan "hitung lokal lalu gabungkan".'),
      h('Arc + Mutex'),
      kode('Penghitung bersama', R`use std::sync::{Arc, Mutex};
use std::thread;

let total = Arc::new(Mutex::new(0));
let mut pekerja = Vec::new();
for _ in 0..4 {
    let total = Arc::clone(&total);
    pekerja.push(thread::spawn(move || {
        *total.lock().unwrap() += 1;
    }));
}
for p in pekerja {
    p.join().unwrap();
}
println!("{}", *total.lock().unwrap());`, '`Arc` (Atomic Rc) memberi banyak owner lintas thread. `Mutex` memastikan hanya satu thread memegang kunci. `lock()` mengembalikan MutexGuard yang otomatis melepas kunci saat dibuang.'),
      h('Kunci sesingkat mungkin'),
      p('Selama satu thread memegang kunci, thread lain menunggu. Bila pekerjaan berat dilakukan sambil memegang kunci, program paralel justru berjalan seperti program berurutan. Ambil kunci, ubah sedikit, lepaskan.'),
      h('Alternatif yang sering lebih cepat'),
      p('Pattern **map-reduce**: setiap thread menghitung di HashMap miliknya sendiri (tanpa kunci), lalu thread utama menggabungkan hasilnya. Tidak ada perebutan kunci, dan kodenya mudah diuji. Untuk data besar, pattern ini biasanya lebih cepat.'),
      tabel(['Tipe', 'Kegunaan'], ['`Mutex<T>`', 'satu pemegang pada satu waktu'], ['`RwLock<T>`', 'banyak pembaca atau satu penulis'], ['`AtomicUsize`, `AtomicBool`', 'angka/bool tanpa kunci'], ['`OnceLock<T>`', 'inisialisasi sekali, dibaca banyak thread'], ['`Condvar`', 'menunggu sinyal dari thread lain']),
      awas('`lock()` mengembalikan Err bila thread lain panic saat memegang kunci (*poisoned*). Di contoh ini `unwrap()` cukup; di produksi tentukan kebijakannya.'),
      kode('Perbaikan: guard sementara di akhir function', R`use std::sync::{Arc, Mutex};

fn ambil(total: Arc<Mutex<u32>>) -> u32 {
    let hasil = *total.lock().unwrap();
    hasil
}

fn main() {
    let t = Arc::new(Mutex::new(41));
    *t.lock().unwrap() += 1;
    println!("{}", ambil(t));
}`, 'Menulis `*total.lock().unwrap()` langsung sebagai expression terakhir bisa ditolak (E0597): MutexGuard sementara baru dibuang setelah local variable `total`. Simpan dulu ke variable, seperti saran compiler.'),
      info('`Send`: type aman **di-move** ke thread lain. `Sync`: type aman **dipakai bersama** (lewat `&T`) oleh banyak thread. Rc tidak Send, RefCell tidak Sync. Compiler menolak kode yang melanggarnya, inilah sebabnya data race mustahil di Rust aman.'),
      ...ringkasan('`Arc<Mutex<T>>` untuk data bersama yang diubah.', 'MutexGuard melepas kunci otomatis; jaga scope tetap pendek.', 'Hitung lokal lalu gabungkan sering lebih cepat.'),
    ],
    panduan: [
      h('Function 1: hitung_bersama'),
      contoh(['`[["Kopi", "sawit"], ["kopi"], ["KOPI", "karet"]]`', '`{"kopi": 3, "sawit": 1, "karet": 1}`']),
      langkah('Buat `Arc<Mutex<HashMap>>`.', 'Untuk setiap potongan (pakai `into_iter` agar Vec di-move ke thread), clone Arc dan spawn thread dengan `move`.', 'Di dalam thread, untuk setiap kata: kunci, tambah hitungan, lepas (cukup satu baris).', 'Join semua thread, lalu ambil isi: `tabel.lock().unwrap().clone()`.'),
      h('Function 2: hitung_gabung'),
      langkah('Setiap thread mengembalikan HashMap miliknya sendiri.', 'Thread utama: buat HashMap hasil, lalu untuk setiap hasil join, tambahkan hitungannya.'),
      h('Function 3: penghitung'),
      contoh(['`(8, 1000)`', '`8000`']),
      langkah('Pattern Arc + Mutex seperti contoh materi.'),
    ],
    starter: R`use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::thread;

fn hitung_bersama(potongan: Vec<Vec<String>>) -> HashMap<String, usize> {
    let mut tabel = HashMap::new();
    for p in potongan {
        thread::spawn(move || {
            for k in p {
                *tabel.entry(k.to_lowercase()).or_insert(0) += 1;
            }
        });
    }
    tabel
}

fn hitung_gabung(potongan: Vec<Vec<String>>) -> HashMap<String, usize> {
    todo!()
}

fn penghitung(n_thread: usize, per: usize) -> usize {
    todo!()
}
`,
    ref: R`use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::thread;

fn hitung_bersama(potongan: Vec<Vec<String>>) -> HashMap<String, usize> {
    let tabel = Arc::new(Mutex::new(HashMap::new()));
    let pekerja: Vec<_> = potongan
        .into_iter()
        .map(|p| {
            let tabel = Arc::clone(&tabel);
            thread::spawn(move || {
                for k in p {
                    *tabel.lock().unwrap().entry(k.to_lowercase()).or_insert(0) += 1;
                }
            })
        })
        .collect();
    for p in pekerja {
        p.join().unwrap();
    }
    let isi = tabel.lock().unwrap().clone();
    isi
}

fn hitung_gabung(potongan: Vec<Vec<String>>) -> HashMap<String, usize> {
    let pekerja: Vec<_> = potongan
        .into_iter()
        .map(|p| {
            thread::spawn(move || {
                let mut lokal: HashMap<String, usize> = HashMap::new();
                for k in p {
                    *lokal.entry(k.to_lowercase()).or_insert(0) += 1;
                }
                lokal
            })
        })
        .collect();
    let mut hasil = HashMap::new();
    for p in pekerja {
        for (k, n) in p.join().unwrap() {
            *hasil.entry(k).or_insert(0) += n;
        }
    }
    hasil
}

fn penghitung(n_thread: usize, per: usize) -> usize {
    let total = Arc::new(Mutex::new(0));
    let pekerja: Vec<_> = (0..n_thread)
        .map(|_| {
            let total = Arc::clone(&total);
            thread::spawn(move || {
                for _ in 0..per {
                    *total.lock().unwrap() += 1;
                }
            })
        })
        .collect();
    for p in pekerja {
        p.join().unwrap();
    }
    let hasil = *total.lock().unwrap();
    hasil
}
`,
    tests: R`fn data() -> Vec<Vec<String>> {
    vec![vec!["Kopi", "sawit"], vec!["kopi"], vec!["KOPI", "karet"]]
        .into_iter()
        .map(|v| v.into_iter().map(String::from).collect())
        .collect()
}

tes! {
    "Hitung dengan kunci bersama" => { let h = hitung_bersama(data()); assert_eq!((h["kopi"], h["sawit"], h["karet"], h.len()), (3, 1, 1, 3)); }
    "Hitung lokal lalu gabung" => { assert_eq!(hitung_gabung(data()), hitung_bersama(data())); }
    "Penghitung bersama" => { assert_eq!(penghitung(8, 1000), 8000); assert_eq!(penghitung(0, 5), 0); }
}`,
  },
  {
    id: 'rs-404-atomic', minutes: 28,
    title: 'Atomic, RwLock & OnceLock',
    kasus: 'Server statistik menghitung jumlah request (sangat sering, harus ringan), menyimpan konfigurasi yang dibaca terus-menerus tetapi jarang diubah, dan memuat tabel reference wilayah sekali saja saat pertama dibutuhkan.',
    brief: ['`hitung_atomik(n_thread: usize, per: usize) -> usize`: memakai `Arc<AtomicUsize>` dan `fetch_add`.', 'Struct `Konfig { batas: RwLock<u32> }` dengan `fn baca(&self) -> u32` dan `fn ubah(&self, b: u32)`.', '`baca_bersamaan(k: &Konfig, n: usize) -> u32`: n thread (scope) membaca batas bersamaan dan menjumlahkan hasilnya.', '`nama_provinsi(kode: u32) -> Option<&\'static str>`: tabel `HashMap<u32, &\'static str>` yang dibangun sekali lewat `static TABEL: OnceLock<...>`; isi 11 → Aceh, 12 → Sumatera Utara, 13 → Sumatera Barat.'],
    hints: ['[[total.fetch_add(1, Ordering::Relaxed);]] dan [[total.load(Ordering::Relaxed)]]', '[[*self.batas.read().unwrap()]] dan [[*self.batas.write().unwrap() = b;]]', '[[static TABEL: OnceLock<HashMap<u32, &str>> = OnceLock::new();]] lalu [[TABEL.get_or_init(|| ...).get(&kode).copied()]]'],
    materi: [
      ...tujuan('Memakai type atomik untuk penghitung tanpa kunci.', 'Memakai RwLock untuk data yang sering dibaca, jarang ditulis.', 'Membuat nilai global yang diinisialisasi sekali dengan OnceLock.'),
      h('Atomic: operasi tak terbagi'),
      kode('Penghitung tanpa kunci', R`use std::sync::atomic::{AtomicUsize, Ordering};

static PERMINTAAN: AtomicUsize = AtomicUsize::new(0);

fn tangani() {
    PERMINTAAN.fetch_add(1, Ordering::Relaxed);
}`, '`fetch_add` dijalankan CPU sebagai satu instruction tak terbagi, sehingga aman dari banyak thread tanpa Mutex. `Ordering::Relaxed` cukup untuk penghitung yang hanya perlu total akhir.'),
      tabel(['Ordering', 'Kapan'], ['`Relaxed`', 'penghitung/statistik, tidak menyinkronkan data lain'], ['`Acquire` / `Release`', 'menandai data lain siap dibaca (bendera "selesai")'], ['`SeqCst`', 'urutan global paling ketat; pilihan aman bila ragu']),
      h('RwLock: banyak pembaca, satu penulis'),
      kode('Konfigurasi bersama', R`use std::sync::RwLock;

let batas = RwLock::new(100);
{
    let r1 = batas.read().unwrap();
    let r2 = batas.read().unwrap();
    println!("{} {}", *r1, *r2);
}
*batas.write().unwrap() = 200;`, 'Banyak `read()` bisa aktif bersamaan; `write()` menunggu sampai semua pembaca selesai. Cocok untuk konfigurasi dan cache.'),
      h('OnceLock: inisialisasi sekali'),
      kode('Tabel global lazy', R`use std::sync::OnceLock;

static NAMA: OnceLock<String> = OnceLock::new();

fn nama() -> &'static str {
    NAMA.get_or_init(|| String::from("Tempa"))
}`, 'Closure di `get_or_init` dijalankan sekali saja, walaupun dipanggil bersamaan dari banyak thread. Pengganti modern untuk crate `lazy_static`.'),
      awas('`static mut` membutuhkan `unsafe` dan rawan data race. Di Rust modern hampir tidak pernah diperlukan: pakai atomic, Mutex, atau OnceLock.'),
      gaya(['rs_konstanta'], 'Nama `static` ditulis SCREAMING_SNAKE_CASE seperti constant.'),
      ...ringkasan('Atomic untuk angka/bool bersama tanpa kunci.', 'RwLock untuk baca-banyak tulis-jarang.', 'OnceLock untuk nilai global yang dibuat sekali.'),
    ],
    panduan: [
      h('Function 1: hitung_atomik'),
      contoh(['`(8, 1000)`', '`8000`']),
      langkah('`Arc::new(AtomicUsize::new(0))`, clone ke setiap thread, `fetch_add(1, Ordering::Relaxed)`, join, lalu `load`.'),
      h('Bagian 2: Konfig'),
      contoh(['`k.ubah(42); k.baca()`', '`42`']),
      h('Function 3: baca_bersamaan'),
      contoh(['batas 7, n = 5', '`35`']),
      langkah('`thread::scope`, setiap thread `k.baca()`, kumpulkan handle, join dan jumlahkan.'),
      h('Function 4: nama_provinsi'),
      contoh(['`12`', '`Some("Sumatera Utara")`'], ['`99`', '`None`']),
      langkah("`static TABEL: OnceLock<HashMap<u32, &'static str>> = OnceLock::new();` di luar function.", '`get_or_init` membangun HashMap dari array pasangan dengan `HashMap::from([...])`.', '`.get(&kode).copied()`.'),
    ],
    starter: R`use std::sync::RwLock;

fn hitung_atomik(n_thread: usize, per: usize) -> usize {
    let mut total = 0;
    for _ in 0..n_thread * per {
        total += 1;
    }
    total
}

struct Konfig {
    batas: RwLock<u32>,
}

fn nama_provinsi(kode: u32) -> Option<&'static str> {
    todo!()
}
`,
    ref: R`use std::collections::HashMap;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, OnceLock, RwLock};
use std::thread;

fn hitung_atomik(n_thread: usize, per: usize) -> usize {
    let total = Arc::new(AtomicUsize::new(0));
    let pekerja: Vec<_> = (0..n_thread)
        .map(|_| {
            let total = Arc::clone(&total);
            thread::spawn(move || {
                for _ in 0..per {
                    total.fetch_add(1, Ordering::Relaxed);
                }
            })
        })
        .collect();
    for p in pekerja {
        p.join().unwrap();
    }
    total.load(Ordering::Relaxed)
}

struct Konfig {
    batas: RwLock<u32>,
}

impl Konfig {
    fn baca(&self) -> u32 {
        *self.batas.read().unwrap()
    }

    fn ubah(&self, b: u32) {
        *self.batas.write().unwrap() = b;
    }
}

fn baca_bersamaan(k: &Konfig, n: usize) -> u32 {
    thread::scope(|s| {
        let pekerja: Vec<_> = (0..n).map(|_| s.spawn(|| k.baca())).collect();
        pekerja.into_iter().map(|p| p.join().unwrap()).sum()
    })
}

static TABEL: OnceLock<HashMap<u32, &'static str>> = OnceLock::new();

fn nama_provinsi(kode: u32) -> Option<&'static str> {
    TABEL
        .get_or_init(|| {
            HashMap::from([(11, "Aceh"), (12, "Sumatera Utara"), (13, "Sumatera Barat")])
        })
        .get(&kode)
        .copied()
}
`,
    tests: R`tes! {
    "Atomik" => { assert_eq!(hitung_atomik(8, 1000), 8000); }
    "RwLock" => { let k = Konfig { batas: RwLock::new(1) }; k.ubah(42); assert_eq!(k.baca(), 42); }
    "Baca bersamaan" => { let k = Konfig { batas: RwLock::new(7) }; assert_eq!(baca_bersamaan(&k, 5), 35); }
    "OnceLock" => {
        assert_eq!(nama_provinsi(12), Some("Sumatera Utara")); assert_eq!(nama_provinsi(11), Some("Aceh"));
        assert_eq!(nama_provinsi(99), None);
        let h: Vec<_> = (0..4).map(|_| std::thread::spawn(|| nama_provinsi(13))).collect();
        for t in h { assert_eq!(t.join().unwrap(), Some("Sumatera Barat")); }
    }
}`,
  },
  {
    id: 'rs-405-tugas-paralel', minutes: 45, tugas: true,
    title: 'Tugas modul: statistik paralel data sensor',
    kasus: 'Ribuan pembacaan suhu dari stasiun pantau perlu diringkas: jumlah, minimum, maksimum, dan rata-rata. Tulis versi berurutan sebagai acuan, lalu versi paralel yang membagi data ke beberapa thread dan menggabungkan ringkasan sebagian. Keduanya harus memberi hasil yang sama.',
    brief: ['Struct `Ringkasan { n: usize, jumlah: f64, min: f64, maks: f64 }` derive Debug, Clone, Copy, PartialEq.', '`Ringkasan::kosong()` (n 0, jumlah 0, min +∞, maks −∞), `fn tambah(&mut self, x: f64)`, `fn gabung(self, lain: Ringkasan) -> Ringkasan`, `fn rata(&self) -> Option<f64>`.', '`ringkas_berurutan(data: &[f64]) -> Ringkasan`.', '`ringkas_paralel(data: &[f64], n_thread: usize) -> Ringkasan`: scoped thread per potongan, lalu `gabung` semua hasil.'],
    hints: ['Gabung: n dan jumlah dijumlah, min memakai [[f64::min]], maks [[f64::max]].', '[[data.chunks(ukuran).map(|c| s.spawn(move || ringkas_berurutan(c)))]]', '[[.fold(Ringkasan::kosong(), Ringkasan::gabung)]]'],
    materi: [
      ...tujuan('Merancang ringkasan yang bisa digabung (*monoid*): kunci membagi pekerjaan ke banyak thread.', 'Membandingkan versi berurutan dan paralel dengan test yang sama.'),
      h('Ringkasan yang bisa digabung'),
      p('Rata-rata dua potongan **tidak** bisa dirata-ratakan begitu saja (bila ukurannya berbeda hasilnya salah). Tetapi (n, jumlah, min, maks) bisa digabung dengan aturan sederhana, dan rata-rata dihitung di akhir. Struktur dengan nilai "kosong" dan operasi "gabung" yang asosiatif disebut *monoid*; inilah dasar MapReduce, Spark, dan agregasi paralel di Polars.'),
      tabel(['Field', 'Kosong', 'Gabung a + b'], ['n', '0', 'a.n + b.n'], ['jumlah', '0', 'a.jumlah + b.jumlah'], ['min', '+∞', 'min(a.min, b.min)'], ['maks', '−∞', 'max(a.maks, b.maks)']),
      kode('Gabung berantai dengan fold', R`#[derive(Debug, Clone, Copy)]
struct Hitung {
    n: usize,
    jumlah: i64,
}

impl Hitung {
    fn kosong() -> Self {
        Hitung { n: 0, jumlah: 0 }
    }

    fn gabung(self, lain: Hitung) -> Hitung {
        Hitung {
            n: self.n + lain.n,
            jumlah: self.jumlah + lain.jumlah,
        }
    }
}

fn main() {
    let bagian = vec![Hitung { n: 2, jumlah: 10 }, Hitung { n: 3, jumlah: 5 }];
    let total = bagian.into_iter().fold(Hitung::kosong(), Hitung::gabung);
    println!("{:?}", total);
}`, 'Nama function `Ringkasan::gabung` bisa dioper langsung sebagai closure karena signature-nya `fn(Ringkasan, Ringkasan) -> Ringkasan`.'),
      info('Di proyek nyata, crate `rayon` melakukan hal yang sama hanya dengan mengganti `iter()` menjadi `par_iter()`: `data.par_iter().copied().fold(...).reduce(...)`.'),
      awas('Penjumlahan desimal di urutan berbeda bisa menghasilkan selisih sangat kecil (pembulatan floating point). Bandingkan jumlah dengan toleransi, bukan `==` mutlak.'),
      ...ringkasan('Desain ringkasan yang bisa digabung.', 'Versi berurutan sebagai acuan kebenaran.', 'Paralel = potong → ringkas → gabung.'),
    ],
    panduan: [
      contoh(['`[3.0, -1.0, 4.0, 1.5]`', 'n 4, jumlah 7.5, min −1, maks 4, rata 1.875'], ['`[]`', 'kosong; `rata()` = None']),
      langkah('Tulis struct dan `kosong`.', '`tambah`: n += 1, jumlah += x, min = min.min(x), maks = maks.max(x).', '`gabung` sesuai tabel.', '`rata`: None bila n = 0.', '`ringkas_berurutan`: mulai dari kosong, tambah setiap nilai.', '`ringkas_paralel`: ukuran potongan `len.div_ceil(n_thread.max(1)).max(1)`, spawn di scope, kumpulkan handle, join, fold gabung.'),
    ],
    starter: R`#[derive(Debug, Clone, Copy, PartialEq)]
struct Ringkasan {
    n: usize,
    jumlah: f64,
    min: f64,
    maks: f64,
}

fn ringkas_berurutan(data: &[f64]) -> Ringkasan {
    todo!()
}

fn ringkas_paralel(data: &[f64], n_thread: usize) -> Ringkasan {
    ringkas_berurutan(data)
}
`,
    ref: R`use std::thread;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Ringkasan {
    n: usize,
    jumlah: f64,
    min: f64,
    maks: f64,
}

impl Ringkasan {
    fn kosong() -> Self {
        Self {
            n: 0,
            jumlah: 0.0,
            min: f64::INFINITY,
            maks: f64::NEG_INFINITY,
        }
    }

    fn tambah(&mut self, x: f64) {
        self.n += 1;
        self.jumlah += x;
        self.min = self.min.min(x);
        self.maks = self.maks.max(x);
    }

    fn gabung(self, lain: Ringkasan) -> Ringkasan {
        Ringkasan {
            n: self.n + lain.n,
            jumlah: self.jumlah + lain.jumlah,
            min: self.min.min(lain.min),
            maks: self.maks.max(lain.maks),
        }
    }

    fn rata(&self) -> Option<f64> {
        if self.n == 0 {
            None
        } else {
            Some(self.jumlah / self.n as f64)
        }
    }
}

fn ringkas_berurutan(data: &[f64]) -> Ringkasan {
    let mut r = Ringkasan::kosong();
    for &x in data {
        r.tambah(x);
    }
    r
}

fn ringkas_paralel(data: &[f64], n_thread: usize) -> Ringkasan {
    let ukuran = data.len().div_ceil(n_thread.max(1)).max(1);
    thread::scope(|s| {
        let pekerja: Vec<_> = data
            .chunks(ukuran)
            .map(|c| s.spawn(move || ringkas_berurutan(c)))
            .collect();
        pekerja
            .into_iter()
            .map(|p| p.join().unwrap())
            .fold(Ringkasan::kosong(), Ringkasan::gabung)
    })
}
`,
    tests: R`tes! {
    "Ringkasan berurutan" => {
        let r = ringkas_berurutan(&[3.0, -1.0, 4.0, 1.5]);
        assert_eq!((r.n, r.min, r.maks), (4, -1.0, 4.0));
        assert!(tempa::dekat(r.jumlah, 7.5) && tempa::dekat(r.rata().unwrap(), 1.875));
        assert_eq!(ringkas_berurutan(&[]).rata(), None);
    }
    "Gabung" => {
        let a = ringkas_berurutan(&[1.0, 2.0]);
        let b = ringkas_berurutan(&[10.0]);
        assert_eq!(a.gabung(b), ringkas_berurutan(&[1.0, 2.0, 10.0]));
        assert_eq!(Ringkasan::kosong().gabung(a), a);
    }
    "Paralel sama dengan berurutan" => {
        let data: Vec<f64> = (0..10_000).map(|i| ((i * 37) % 101) as f64 - 50.0).collect();
        let s = ringkas_berurutan(&data);
        for n in [1, 3, 8, 64] {
            let p = ringkas_paralel(&data, n);
            assert_eq!((p.n, p.min, p.maks), (s.n, s.min, s.maks));
            assert!((p.jumlah - s.jumlah).abs() < 1e-6);
        }
        assert_eq!(ringkas_paralel(&[], 4).n, 0);
    }
}`,
  },
]);

