/** Pendalaman Modul Rust 9 (pengembangan web): penjelasan panjang dan konseptual. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, h, info, kode, langkah, p, poin, tabel, teks } from './penjelasan/bantu.ts';

export const DALAM_9: Record<string, BlokMateri[]> = {
  'rs-601-permintaan': [
    h("Pendalaman: apa yang terjadi saat kamu membuka sebuah halaman"),
    p("Memahami web dari dasar membuat framework tidak lagi terasa seperti sihir. Saat kamu mengetik alamat di browser, rangkaian kejadian berikut berlangsung dalam hitungan milidetik:"),
    langkah("**DNS**: nama domain (misalnya toko.contoh.id) diterjemahkan menjadi alamat IP server.", "**TCP**: browser membuka sambungan ke server di port 443 (HTTPS) atau 80 (HTTP).", "**TLS**: untuk HTTPS, browser dan server menyepakati kunci enkripsi agar isi percakapan tidak bisa dibaca pihak lain.", "**Permintaan HTTP**: browser mengirim teks permintaan (baris permintaan, header, baris kosong, body), seperti yang kamu parse di latihan.", "**Server memproses**: program server membaca permintaan, menentukan handler (routing), menjalankan logika, mengakses basis data.", "**Respons HTTP**: server mengirim kembali teks respons (status, header, body).", "**Browser menampilkan** HTML, atau aplikasi web membaca JSON dan memperbarui tampilan."),
    p("HTTP/1.1 sengaja berbentuk **teks** yang bisa dibaca manusia, salah satu alasan web berkembang begitu cepat: siapa pun bisa melihat dan menulis permintaan dengan tangan. Versi lebih baru (HTTP/2 dan HTTP/3) memakai format biner yang lebih efisien, tetapi konsepnya (metode, jalur, header, status, body) tetap sama, dan pustaka menyembunyikan perbedaan formatnya darimu."),
    h("Pendalaman: metode HTTP punya makna"),
    tabel(["Metode", "Makna", "Aman (tidak mengubah data)?", "Idempoten (diulang hasilnya sama)?"], ["GET", "ambil sumber daya", "ya", "ya"], ["POST", "buat sumber daya baru / kirim aksi", "tidak", "tidak"], ["PUT", "ganti seluruh sumber daya", "tidak", "ya"], ["PATCH", "ubah sebagian sumber daya", "tidak", "tidak selalu"], ["DELETE", "hapus sumber daya", "tidak", "ya"]),
    p("Sifat **aman** dan **idempoten** bukan teori belaka. Browser, proksi, dan pustaka boleh mengulang permintaan GET otomatis bila koneksi terputus, karena GET dijanjikan tidak mengubah apa pun. Bila kamu membuat endpoint GET yang menghapus data (`GET /hapus?id=5`), mesin pencari yang menjelajah situsmu bisa menghapus seluruh data. Pilih metode sesuai maknanya."),
    h("Pendalaman: parser adalah garis depan keamanan"),
    p("Parser HTTP menerima teks dari siapa saja di internet, termasuk penyerang. Teks itu bisa sangat panjang (berusaha menghabiskan memori), berisi karakter aneh, header ganda yang saling bertentangan, atau angka Content-Length palsu. Banyak celah keamanan terkenal (misalnya *HTTP request smuggling*) berasal dari parser yang tidak teliti. Karena itulah server produksi memakai parser yang teruji ketat seperti **hyper** dan **httparse**, dengan batas ukuran yang jelas. Kelebihan Rust di sini: parser yang salah memang bisa menolak permintaan dengan keliru, tetapi tidak bisa menyebabkan *buffer overflow* yang mengambil alih server, seperti yang terjadi pada parser C."),
    kode("Batas ukuran sebagai pertahanan pertama", R`const BATAS_KEPALA: usize = 8 * 1024;

fn periksa(mentah: &str) -> Result<(), String> {
    let kepala = mentah.split("\r\n\r\n").next().unwrap_or("");
    if kepala.len() > BATAS_KEPALA {
        return Err(format!("header terlalu besar: {} byte", kepala.len()));
    }
    if kepala.lines().count() > 100 {
        return Err(String::from("terlalu banyak header"));
    }
    Ok(())
}

fn main() {
    let normal = "GET / HTTP/1.1\r\nHost: a\r\n\r\n";
    let serangan = format!("GET / HTTP/1.1\r\nX: {}\r\n\r\n", "a".repeat(20_000));
    println!("{:?}", periksa(normal));
    println!("{:?}", periksa(&serangan));
}`),
  ],
  'rs-602-rute': [
    h("Pendalaman: REST dan desain URL"),
    p("**REST** adalah gaya desain API yang memperlakukan data sebagai **sumber daya** dengan alamat (URL), lalu memakai metode HTTP sebagai kata kerja. Hasilnya API yang mudah ditebak: bila kamu tahu `GET /barang` memberi daftar barang, kamu bisa menebak bahwa `GET /barang/42` memberi satu barang, `POST /barang` membuat barang baru, dan `DELETE /barang/42` menghapusnya. Prinsip desain URL yang baik: memakai kata benda jamak untuk koleksi, kata kerja diserahkan pada metode HTTP, dan hierarki URL mencerminkan hubungan data (`/kecamatan/12/desa`)."),
    tabel(["Kurang baik", "Lebih baik", "Alasan"], ["`GET /ambilBarang?id=42`", "`GET /barang/42`", "kata kerja sudah dinyatakan metode"], ["`POST /hapusBarang`", "`DELETE /barang/42`", "metode menyatakan maksud dan sifatnya"], ["`GET /barang_list`", "`GET /barang`", "koleksi cukup kata benda jamak"], ["`GET /desa?kecamatan=12`", "keduanya sah", "query cocok untuk filter; path untuk hierarki tetap"]),
    h("Pendalaman: path, query, dan body"),
    p("Data bisa dikirim lewat tiga tempat, dan masing-masing punya kegunaan. **Path** (`/barang/42`) mengidentifikasi sumber daya; tanpanya permintaan tidak bermakna. **Query** (`?page=2&urut=harga`) mengubah cara sumber daya ditampilkan: filter, urutan, paginasi; semuanya opsional dengan nilai bawaan. **Body** membawa isi yang dikirim (data barang baru), biasanya dalam JSON, dan hanya untuk metode yang mengubah data (POST, PUT, PATCH). Memilih tempat yang tepat membuat API konsisten dan mudah di-*cache*."),
    h("Pendalaman: pencocokan rute dengan pola"),
    p("Router di framework mana pun pada dasarnya melakukan yang kamu tulis di latihan: memecah jalur menjadi segmen lalu mencocokkannya dengan daftar pola. Slice pattern Rust membuat pencocokan ini sangat jelas dan diperiksa compiler. Router produksi seperti milik axum memakai struktur data pohon awalan (*radix tree*) agar pencocokan tetap cepat walau ada ratusan rute, tetapi perilakunya sama."),
    kode("Router kecil dengan parameter bersarang", R`fn rute(metode: &str, jalur: &str) -> String {
    let seg: Vec<&str> = jalur.split('/').filter(|s| !s.is_empty()).collect();
    match (metode, seg.as_slice()) {
        ("GET", ["kecamatan"]) => String::from("daftar kecamatan"),
        ("GET", ["kecamatan", k]) => format!("detail kecamatan {k}"),
        ("GET", ["kecamatan", k, "desa"]) => format!("desa di kecamatan {k}"),
        ("GET", ["kecamatan", k, "desa", d]) => format!("desa {d} di kecamatan {k}"),
        (_, ["kecamatan", ..]) => String::from("405 metode tidak diizinkan"),
        _ => String::from("404 tidak ditemukan"),
    }
}

fn main() {
    for (m, j) in [("GET", "/kecamatan/12/desa"), ("GET", "/kecamatan/12/desa/7"), ("POST", "/kecamatan"), ("GET", "/x")] {
        println!("{m:6} {j:22} -> {}", rute(m, j));
    }
}`),
    h("Pendalaman: kode status adalah bahasa bersama"),
    p("Kode status bukan hiasan; klien (browser, aplikasi seluler, skrip) mengambil keputusan berdasarkan angka itu. Kelompoknya ditentukan digit pertama: **2xx** berhasil, **3xx** pengalihan, **4xx** kesalahan di pihak klien (permintaannya salah, perbaiki sebelum mengulang), **5xx** kesalahan di pihak server (klien boleh mencoba lagi nanti). Mengembalikan 200 dengan body `{\"error\": ...}` adalah kebiasaan buruk yang membingungkan klien dan alat pemantau."),
    tabel(["Kode", "Kapan"], ["200 OK", "berhasil, ada body"], ["201 Created", "sumber daya baru dibuat"], ["204 No Content", "berhasil, tanpa body (misalnya setelah DELETE)"], ["400 Bad Request", "format permintaan salah (JSON rusak, id bukan angka)"], ["401 / 403", "belum masuk / tidak berhak"], ["404 Not Found", "sumber daya tidak ada"], ["405 Method Not Allowed", "jalur ada, metode tidak didukung"], ["409 Conflict", "bentrok dengan keadaan sekarang (misalnya nama sudah dipakai)"], ["422 Unprocessable Content", "format benar tetapi isinya tidak sah (validasi gagal)"], ["500 Internal Server Error", "bug atau galat tak terduga di server"]),
  ],
  'rs-603-respons': [
    h("Pendalaman: header sebagai metadata percakapan"),
    p("Header membawa informasi **tentang** body dan percakapan, bukan isinya. `Content-Type` memberi tahu cara membaca body (JSON, HTML, gambar). `Content-Length` memberi tahu di mana body berakhir, karena pada koneksi yang dipakai ulang, beberapa respons dikirim berurutan di saluran yang sama. `Cache-Control` mengatur berapa lama respons boleh disimpan browser. Header keamanan seperti `Content-Security-Policy` dan `Strict-Transport-Security` melindungi pengguna dari serangan tertentu. Server yang baik selalu mengirim `Content-Type` yang benar."),
    h("Pendalaman: byte, bukan huruf, sekali lagi"),
    p("Kamu sudah bertemu perbedaan byte dan huruf di modul 2. Di HTTP, perbedaan ini bisa merusak sambungan: bila `Content-Length` menghitung huruf (\"Kopi é\" = 6) padahal body berisi 7 byte, klien membaca 6 byte, lalu menganggap byte sisanya sebagai awal respons berikutnya. Data jadi kacau, dan dalam kondisi tertentu ini menjadi celah keamanan. Karena `String::len()` di Rust selalu menghitung byte, perhitungan yang benar justru yang paling sederhana."),
    h("Pendalaman: builder pattern dan API yang sulit disalahgunakan"),
    p("Builder pattern lebih dari sekadar gaya penulisan yang enak dibaca. Dengan mengambil `self` dan mengembalikan `Self`, setiap tahap konfigurasi menghasilkan nilai baru, dan nilai lama tidak bisa dipakai lagi. Rust bahkan memungkinkan *typestate builder*: tipe yang berbeda untuk setiap tahap, sehingga misalnya `kirim()` hanya tersedia setelah `status()` dipanggil, dan lupa mengisi status menjadi galat kompilasi. Prinsip umumnya: **rancang API sehingga cara pakai yang salah sulit atau mustahil ditulis**."),
    kode("Builder bertahap dengan tipe", R`struct TanpaStatus;
struct DenganStatus(u16);

struct Respons<S> {
    status: S,
    body: String,
}

impl Respons<TanpaStatus> {
    fn baru() -> Self {
        Respons { status: TanpaStatus, body: String::new() }
    }

    fn status(self, kode: u16) -> Respons<DenganStatus> {
        Respons { status: DenganStatus(kode), body: self.body }
    }
}

impl<S> Respons<S> {
    fn body(mut self, isi: &str) -> Self {
        self.body = isi.to_string();
        self
    }
}

impl Respons<DenganStatus> {
    fn ke_teks(&self) -> String {
        format!("HTTP/1.1 {}\r\nContent-Length: {}\r\n\r\n{}", self.status.0, self.body.len(), self.body)
    }
}

fn main() {
    let r = Respons::baru().body("halo").status(200);
    println!("{:?}", r.ke_teks());
}`, "`Respons::baru().body(\"x\").ke_teks()` ditolak compiler karena tipe `Respons<TanpaStatus>` tidak punya metode `ke_teks`. Lupa menetapkan status menjadi mustahil."),
    info("Framework seperti axum memakai trait `IntoResponse`: apa pun yang mengimplementasikannya (String, tuple status + body, `Json<T>`, tipe galatmu sendiri) bisa dikembalikan langsung dari handler. Ini perwujudan lain dari prinsip yang sama."),
  ],
  'rs-604-serde': [
    h("Pendalaman: serialisasi, jembatan antara memori dan dunia luar"),
    p("Data di dalam program hidup sebagai struct, enum, dan Vec di memori. Data yang dikirim lewat jaringan atau disimpan ke berkas harus berupa deretan byte dengan format yang disepakati: JSON, CSV, YAML, MessagePack. **Serialisasi** mengubah struktur di memori menjadi deretan byte, **deserialisasi** sebaliknya. Di bahasa dinamis seperti Python, `json.loads` menghasilkan dict yang isinya bisa apa saja, dan kesalahan bentuk baru ketahuan saat field dipakai. Di Rust dengan serde, deserialisasi langsung menghasilkan struct bertipe; bila JSON tidak sesuai bentuk struct, galatnya muncul **di pintu masuk**, lengkap dengan lokasi baris dan kolom."),
    h("Pendalaman: arsitektur serde"),
    p("Serde memisahkan dua hal yang di pustaka lain biasanya bercampur: **struktur data** dan **format**. Tipe-tipemu cukup menurunkan `Serialize` dan `Deserialize` sekali, lalu bisa dipakai dengan format apa pun yang punya crate serde: `serde_json`, `csv`, `toml`, `serde_yaml`, `bincode`, dan puluhan lainnya. Kode yang dihasilkan derive dibuat saat kompilasi tanpa refleksi saat berjalan, sehingga serde termasuk pustaka serialisasi tercepat di bahasa mana pun."),
    teks("Pemisahan tipe dan format", R`        tipe-tipemu (derive Serialize/Deserialize)
                         │
      ┌──────────┬───────┴──────┬────────────┐
 serde_json     csv          toml        bincode
   (JSON)    (tabel)    (konfigurasi)   (biner cepat)`),
    h("Pendalaman: validasi dua lapis"),
    p("Deserialisasi memberi validasi **bentuk** gratis: field wajib ada, tipe cocok, angka tidak negatif untuk `u64`. Tetapi aturan **makna** (harga lebih dari 0, nama tidak kosong, tanggal selesai setelah tanggal mulai) harus diperiksa sendiri setelahnya. Pola yang baik: deserialisasi ke struct masukan, validasi, lalu ubah menjadi tipe domain yang hanya bisa berisi data sah. Ini kembali ke prinsip *parse, don't validate* dari modul 4."),
    kode("Galat serde menunjukkan lokasi", R`use serde::Deserialize;

#[allow(dead_code)]
#[derive(Deserialize, Debug)]
struct Barang {
    nama: String,
    harga: u64,
}

fn main() {
    let masukan = [
        r#"{"nama": "Kopi", "harga": 50000}"#,
        r#"{"nama": "Kopi"}"#,
        r#"{"nama": "Kopi", "harga": "lima puluh"}"#,
        r#"{"nama": "Kopi", "harga": -5}"#,
        r#"{"nama": "Kopi", "harga": 50000"#,
    ];
    for m in masukan {
        match serde_json::from_str::<Barang>(m) {
            Ok(b) => println!("ok: {:?}", b),
            Err(e) => println!("galat: {e}"),
        }
    }
}`, "Setiap galat menyebut masalahnya dan posisinya (baris, kolom). Pesan seperti ini bisa diteruskan ke klien sebagai respons 400."),
    h("Pendalaman: memisahkan model API dari model internal"),
    p("Godaan pemula adalah memakai satu struct untuk semuanya: masukan API, penyimpanan basis data, dan keluaran API. Ini menimbulkan masalah keamanan dan pemeliharaan: field rahasia (hash kata sandi) bisa ikut terkirim ke klien, klien bisa mengirim field yang seharusnya hanya diisi server (id, peran admin), dan mengubah basis data memaksa perubahan API. Membuat struct terpisah (`BarangBaru` untuk masukan, `Barang` untuk keluaran) terasa berulang, tetapi itulah garis pertahanan yang jelas."),
    poin("Struct masukan: hanya field yang boleh diisi klien.", "Struct keluaran: hanya field yang boleh dilihat klien.", "Struct internal / basis data: semua field yang dibutuhkan server.", "Atribut `#[serde(deny_unknown_fields)]` menolak field tak dikenal, berguna untuk menangkap salah ketik nama field dari klien."),
  ],
  'rs-605-state': [
    h("Pendalaman: server web adalah program konkuren"),
    p("Server web harus melayani banyak klien sekaligus. Bila satu permintaan menunggu basis data selama 50 milidetik, permintaan lain tidak boleh ikut menunggu. Karena itu semua server modern bersifat konkuren: framework seperti axum menjalankan setiap permintaan sebagai tugas async yang dijadwalkan di beberapa thread. Akibatnya, **data apa pun yang dibagi antar-permintaan adalah data yang dibagi antar-thread**, dan semua pelajaran modul 7 (Arc, Mutex, Send, Sync) berlaku langsung. Rust menolak saat kompilasi bila kamu mencoba berbagi state yang tidak aman antar-thread, sehingga bug konkurensi yang biasanya baru muncul saat beban tinggi tertangkap sebelum aplikasi dijalankan."),
    h("Pendalaman: atomisitas operasi bisnis"),
    p("Mutex melindungi struktur data dari kerusakan, tetapi kebenaran **logika bisnis** bergantung pada batas kunci yang kamu pilih. Bayangkan fungsi `beli`: periksa stok cukup, lalu kurangi stok. Bila pemeriksaan dan pengurangan dilakukan dengan dua penguncian terpisah, dua pembeli bisa sama-sama lolos pemeriksaan untuk barang terakhir, lalu stok menjadi negatif. Ini disebut *race condition* tingkat logika (*check-then-act*), dan compiler tidak bisa mencegahnya karena tidak ada data race secara teknis. Aturannya: **pemeriksaan dan perubahan yang harus terjadi bersama dilakukan dalam satu kunci**."),
    kode("Check-then-act dalam satu kunci", R`use std::sync::{Arc, Mutex};
use std::thread;

struct Toko {
    stok: Mutex<u32>,
}

impl Toko {
    fn beli(&self, n: u32) -> Result<u32, String> {
        let mut stok = self.stok.lock().unwrap();
        if *stok < n {
            return Err(format!("stok tinggal {}", *stok));
        }
        *stok -= n;
        Ok(*stok)
    }
}

fn main() {
    let toko = Arc::new(Toko { stok: Mutex::new(5) });
    let pembeli: Vec<_> = (0..8)
        .map(|_| {
            let t = Arc::clone(&toko);
            thread::spawn(move || t.beli(1))
        })
        .collect();
    let berhasil = pembeli.into_iter().map(|p| p.join().unwrap()).filter(|r| r.is_ok()).count();
    println!("berhasil membeli: {berhasil}, stok akhir: {}", toko.stok.lock().unwrap());
}`, "Delapan pembeli berebut lima barang. Karena pemeriksaan dan pengurangan terjadi dalam satu kunci, tepat lima yang berhasil dan stok tidak pernah negatif."),
    h("Pendalaman: dari memori ke basis data"),
    p("State dalam memori (seperti Toko di latihan) hilang setiap kali server dimulai ulang, dan tidak bisa dibagi bila aplikasi dijalankan di beberapa server. Untuk aplikasi sungguhan, state dipindahkan ke **basis data** (PostgreSQL, SQLite), dan basis data mengambil alih peran Mutex lewat **transaksi**: sekumpulan operasi yang berhasil seluruhnya atau gagal seluruhnya. Crate **sqlx** memungkinkan menulis SQL biasa yang diperiksa terhadap skema basis data **saat kompilasi**, sehingga salah ketik nama kolom tertangkap sebelum aplikasi dijalankan."),
    tabel(["Kebutuhan", "Pilihan"], ["prototipe, data sementara, cache", "`Mutex<HashMap>` di memori"], ["aplikasi kecil, satu server", "SQLite"], ["aplikasi produksi, banyak pengguna", "PostgreSQL"], ["cache bersama antar-server, antrean", "Redis"]),
    awas("Jangan memegang `std::sync::Mutex` melewati `.await` di handler async. Thread bisa berpindah tugas saat menunggu, dan kunci yang tertahan memblokir permintaan lain atau menyebabkan deadlock. Ambil data, lepas kunci, baru lakukan operasi yang menunggu."),
  ],
  'rs-606-tugas-api': [
    h("Pendalaman: lapisan-lapisan sebuah layanan web"),
    p("Tugas ini membangun seluruh tumpukan layanan web dengan tangan, dan setiap fungsi yang kamu tulis punya padanan di aplikasi produksi. Memahami lapisan-lapisan ini membantu saat men-debug masalah di framework apa pun: kamu tahu di lapisan mana masalah kemungkinan berada."),
    tabel(["Lapisan", "Di tugas ini", "Di produksi (axum + tokio)"], ["Jaringan & TLS", "(tidak ada, teks langsung)", "tokio, rustls"], ["Parser HTTP", "`parse`", "hyper"], ["Routing", "`cocokkan`", "`Router` axum"], ["Ekstraksi & validasi masukan", "`baca_barang_baru`", "extractor `Json<T>`, `Path<T>` + validator"], ["Logika bisnis", "metode Toko", "modul domain milikmu"], ["Penyimpanan", "`Mutex<BTreeMap>`", "basis data lewat sqlx"], ["Pembentukan respons", "`respons`, `galat`", "`IntoResponse`"]),
    h("Pendalaman: hal-hal yang belum ditangani"),
    p("Mini API ini sengaja disederhanakan. Sebelum layanan web dibuka untuk umum, daftar berikut perlu dipikirkan. Mengetahui daftarnya saja sudah membedakan programmer yang siap membangun layanan sungguhan:"),
    poin("**Autentikasi dan otorisasi**: siapa yang memanggil, dan apakah ia berhak menghapus barang?", "**Batas ukuran dan laju** (*rate limiting*): mencegah satu klien menghabiskan sumber daya.", "**Validasi menyeluruh**: panjang maksimal nama, rentang harga, karakter yang diizinkan.", "**Log terstruktur dan pemantauan**: crate tracing, metrik waktu respons, galat 5xx.", "**Penanganan galat yang tidak membocorkan detail internal**: galat 500 cukup berpesan umum; detail masuk log.", "**CORS dan header keamanan** bila API dipanggil dari browser.", "**Pengujian**: tes per handler dan tes ujung ke ujung, seperti tes di tugas ini.", "**Deploy**: Dockerfile multi-stage, variabel lingkungan untuk konfigurasi, pemeriksaan kesehatan (`/sehat`)."),
    h("Pendalaman: mengapa Rust untuk backend"),
    p("Layanan web Rust biasanya memakai memori jauh lebih kecil dan latensi lebih stabil daripada layanan setara di bahasa bergarbage-collector, karena tidak ada jeda pengumpulan sampah. Bagi layanan yang berjalan di platform berbayar per pemakaian memori (seperti Railway), ini langsung berarti biaya lebih rendah. Harganya waktu kompilasi lebih lama dan kurva belajar lebih curam. Pilihan yang masuk akal: gunakan Rust untuk layanan yang kritis kinerjanya atau berjalan sangat lama, dan tetap gunakan bahasa lain bila kecepatan pengembangan lebih penting."),
    teks("Dockerfile multi-stage untuk layanan Rust (gambaran)", R`FROM rust:1 AS bangun
WORKDIR /app
COPY . .
RUN cargo build --release

FROM debian:bookworm-slim
COPY --from=bangun /app/target/release/toko /usr/local/bin/toko
ENV PORT=8080
CMD ["toko"]`, "Tahap pertama mengompilasi dengan seluruh toolchain Rust; tahap kedua hanya membawa program jadi, sehingga image akhir berukuran puluhan MB, bukan gigabyte. Program harus mendengarkan di `0.0.0.0:$PORT` agar bisa dijangkau di Railway."),
    info("Langkah lanjut yang disarankan setelah modul ini: tulis ulang mini API dengan axum + tokio + serde di proyek Cargo sendiri, tambahkan SQLite lewat sqlx, lalu deploy ke Railway."),
  ],
};

