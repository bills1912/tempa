/** Modul Belajar Rust — Level 5 (Industri), modul 9: Rust untuk pengembangan web. */
import { R, awas, contoh, gaya, h, info, kode, langkah, p, poin, ringkasan, tabel, teks, tujuan } from './penjelasan/bantu.ts';
import { modul } from './tipe.ts';

export const RS_WEB = modul({
  id: 'rs-web', bahasa: 'rust', level: 5, track: 'ai',
  judul: 'Rust untuk pengembangan web',
  ringkas: 'Membangun backend web dari prinsip dasarnya: mem-parse permintaan HTTP, routing dengan slice pattern, membangun respons, JSON dengan serde, state bersama yang aman antar-thread, hingga mini REST API utuh. Setiap pelajaran disandingkan dengan padanannya di framework axum.',
  ujian: [
    { tanya: 'Apa yang memisahkan bagian header dan body pada pesan HTTP/1.1?', opsi: ['Satu baris kosong (CRLF CRLF)', 'Tanda titik koma setelah header terakhir', 'Header khusus bernama Body-Start', 'Karakter NUL di akhir header'], jawab: 0, alasan: 'Header diakhiri `\\r\\n\\r\\n`; sisanya body, panjangnya ditentukan Content-Length.' },
    { tanya: 'Mengapa nama header sebaiknya dibandingkan tanpa membedakan huruf besar/kecil?', opsi: ['Spesifikasi HTTP: nama header case-insensitive', 'Karena HashMap Rust tidak bisa menyimpan huruf besar', 'Agar ukuran memori header lebih kecil', 'Karena browser selalu mengirim huruf kapital'], jawab: 0, alasan: '`Content-Type` dan `content-type` adalah header yang sama. Menormalkan ke huruf kecil saat parsing menghindari bug.' },
    { tanya: 'Pola `["barang", id]` pada `match segmen.as_slice()` disebut…', opsi: ['Slice pattern', 'Closure pattern untuk iterator', 'Makro routing bawaan std', 'Lifetime elision pada slice'], jawab: 0, alasan: 'Slice pattern mencocokkan panjang dan isi slice sekaligus, dan bisa mengikat elemen ke variabel.' },
    { tanya: 'Kapan server sebaiknya membalas 405, bukan 404?', opsi: ['Jalur ada, metodenya tidak didukung', 'Ketika server sedang terlalu sibuk menerima permintaan', 'Ketika body JSON tidak bisa di-parse', 'Ketika barang dengan id tersebut sudah dihapus'], jawab: 0, alasan: '404 = sumber daya tidak ada; 405 = sumber daya ada tetapi, misalnya, PUT tidak diizinkan.' },
    { tanya: 'Mengapa Content-Length dihitung dengan `body.len()`, bukan jumlah karakter?', opsi: ['Content-Length dalam byte, dan len() memberi byte', 'Karena chars().count() tidak tersedia untuk String', 'Agar teks beraksen otomatis dibuang dari body', 'Karena HTTP hanya mendukung huruf ASCII'], jawab: 0, alasan: 'String Rust berisi UTF-8; "é" = 2 byte. Panjang yang salah membuat klien memotong atau menunggu body.' },
    { tanya: 'Metode builder seperti `fn header(mut self, k, v) -> Self` memungkinkan…', opsi: ['Rantai panggilan: `Respons::baru(200).header(..).header(..)`', 'Mengubah respons yang sedang dipinjam immutable', 'Menghindari alokasi String sepenuhnya', 'Mengirim respons ke banyak klien sekaligus'], jawab: 0, alasan: 'Mengambil `self` dan mengembalikannya memungkinkan rantai yang rapi tanpa variabel perantara.' },
    { tanya: '`#[derive(Serialize, Deserialize)]` dari serde berfungsi untuk…', opsi: ['Membuat kode konversi struct dari/ke JSON', 'Mengenkripsi struct sebelum dikirim lewat jaringan', 'Membuat struct otomatis bisa dibagikan antar-thread', 'Menyimpan struct ke database SQL tanpa kueri'], jawab: 0, alasan: 'Makro derive menulis implementasi trait saat kompilasi; serde_json lalu memakai trait itu.' },
    { tanya: 'Apa efek `#[serde(default)]` pada sebuah field?', opsi: ['Field boleh tidak ada di JSON', 'Field tidak akan pernah ditulis ke JSON keluaran', 'Field wajib bernilai nol saat deserialisasi', 'Field diubah menjadi Option secara otomatis'], jawab: 0, alasan: 'Bila kunci tidak ada, nilai `Default::default()` (misalnya 0) dipakai, bukan error.' },
    { tanya: 'Mengapa state bersama server web dibungkus `Mutex` (atau `RwLock`)?', opsi: ['Permintaan ditangani banyak thread bersamaan', 'Agar data otomatis tersimpan ke disk', 'Karena HashMap tidak bisa dipakai tanpa Mutex', 'Agar respons JSON lebih cepat dibuat'], jawab: 0, alasan: 'Server seperti axum/tokio memproses banyak permintaan paralel. Tanpa sinkronisasi, kode tidak bisa dikompilasi.' },
    { tanya: 'Status yang tepat setelah berhasil membuat sumber daya baru dengan POST adalah…', opsi: ['201 Created', '200 OK dengan body kosong', '204 No Content beserta data baru', '302 Found ke halaman daftar'], jawab: 0, alasan: '201 menandakan sumber daya baru dibuat; body biasanya berisi sumber daya itu (dengan id barunya).' },
    { tanya: 'Mengapa validasi masukan dilakukan di server walau formulir sudah memvalidasi?', opsi: ['Klien bisa mengirim permintaan apa pun', 'Karena validasi di browser selalu dimatikan', 'Agar server bisa mengubah data tanpa izin pengguna', 'Karena serde tidak bisa mem-parse JSON yang valid'], jawab: 0, alasan: 'Permintaan bisa dibuat dengan curl atau skrip; server adalah batas kepercayaan terakhir.' },
    { tanya: 'Framework web Rust yang dibangun di atas tokio dan tower, dikembangkan tim tokio, adalah…', opsi: ['axum', 'serde sebagai framework web', 'rayon untuk routing HTTP', 'polars dengan modul server'], jawab: 0, alasan: 'axum, actix-web, dan Rocket adalah framework web Rust yang populer; axum paling sering dipakai untuk proyek baru.' },
  ],
}, [
  {
    id: 'rs-601-permintaan', minutes: 32,
    title: 'Anatomi & parsing permintaan HTTP',
    kasus: 'Sebelum memakai framework, pahami apa yang sebenarnya diterima server: teks HTTP mentah. Tulis parser yang mengubah teks itu menjadi struct Permintaan yang rapi, lengkap dengan query string dan header.',
    brief: ['Struct `Permintaan { metode: String, jalur: String, query: HashMap<String, String>, header: HashMap<String, String>, body: String }` derive Debug.', '`parse_query(q: &str) -> HashMap<String, String>`: `a=1&b=2`; pasangan tanpa `=` bernilai `""`; bagian kosong diabaikan.', '`parse(mentah: &str) -> Result<Permintaan, String>`: terima `\\r\\n` maupun `\\n`. Baris pertama harus 3 bagian (`"baris permintaan rusak"`); metode GET/POST/PUT/PATCH/DELETE (`"metode tidak dikenal: X"`); header `Nama: nilai` (`"header rusak: <baris>"`), nama disimpan huruf kecil, nilai di-trim; body = setelah baris kosong (boleh tidak ada).'],
    hints: ['[[let teks = mentah.replace("\\r\\n", "\\n"); let (kepala, body) = teks.split_once("\\n\\n").unwrap_or((&teks, ""));]]', '[[let bagian: Vec<&str> = pertama.split_whitespace().collect();]]', '[[let (jalur, q) = target.split_once(\'?\').unwrap_or((target, ""));]]'],
    materi: [
      ...tujuan('Memahami struktur pesan HTTP/1.1.', 'Mem-parse teks dengan `split_once`, `lines`, `split_whitespace`.', 'Menormalkan data masukan (huruf kecil, trim).', 'Mengembalikan error yang jelas untuk masukan rusak.'),
      h('Seperti apa permintaan HTTP?'),
      teks('Teks yang diterima server', R`POST /barang?sumber=web HTTP/1.1
Host: toko.local
Content-Type: application/json
Content-Length: 31

{"nama":"Kopi","harga":50000}`, 'Baris pertama: **metode**, **target** (jalur + query), **versi**. Lalu header `Nama: nilai` per baris. Baris kosong memisahkan header dari **body**. Di jaringan setiap baris diakhiri `\\r\\n`.'),
      h('Alat parsing string'),
      tabel(['Metode', 'Contoh', 'Hasil'], ['`split_once(\'?\')`', '`"/a?b=1"`', '`Some(("/a", "b=1"))`'], ['`split_whitespace()`', '`"GET  /  HTTP/1.1"`', 'tiga bagian'], ['`lines()`', 'teks multibaris', 'tiap baris tanpa `\\n`'], ['`to_ascii_lowercase()`', '`"Content-Type"`', '`"content-type"`'], ['`trim()`', '`" json "`', '`"json"`']),
      kode('Padanan di axum', R`async fn buat(
    Query(q): Query<HashMap<String, String>>,
    headers: HeaderMap,
    body: String,
) -> String {
    format!("{} {:?}", body.len(), q.get("sumber"))
}`, 'Framework mem-parse semuanya untukmu dan memberikan potongan yang diminta lewat *extractor*. Mengetahui apa yang terjadi di baliknya membuatmu bisa men-debug masalah seperti header yang salah atau body yang terpotong. (Tidak dijalankan di Tempa.)'),
      awas('Parser HTTP sungguhan harus menangani banyak hal lain: percent-encoding (`%20`), header berulang, chunked encoding, batas ukuran agar tidak kehabisan memori. Untuk produksi, selalu pakai pustaka teruji (hyper, httparse).'),
      gaya(['rs_single_char'], 'Pemisah satu karakter ditulis sebagai `char` (`\'?\'`, `\'&\'`) bukan `"?"`.'),
      ...ringkasan('HTTP = baris permintaan + header + baris kosong + body.', '`split_once` adalah alat utama parsing.', 'Normalkan nama header ke huruf kecil.', 'Pesan error yang jelas untuk masukan rusak.'),
    ],
    panduan: [
      h('Fungsi 1: parse_query'),
      contoh(['`"kategori=kopi&urut=harga"`', '2 pasangan'], ['`"a=1&&b"`', '`{"a": "1", "b": ""}`'], ['`""`', 'map kosong']),
      langkah("`q.split('&')`, lewati bagian kosong, `split_once('=')` dengan cadangan `(bagian, \"\")`."),
      h('Fungsi 2: parse'),
      contoh(['`"GET /barang?kategori=kopi HTTP/1.1\\r\\nHost: x\\r\\n\\r\\n"`', 'metode GET, jalur `/barang`, query kategori=kopi, header host'], ['`"TERBANG / HTTP/1.1\\n\\n"`', '`Err("metode tidak dikenal: TERBANG")`'], ['header `Host x`', '`Err("header rusak: Host x")`']),
      langkah('Ganti `\\r\\n` menjadi `\\n`, pisahkan kepala dan body.', 'Ambil baris pertama dari `kepala.lines()`, pecah menjadi 3 bagian.', 'Validasi metode dengan `matches!(metode, "GET" | "POST" | ...)`.', 'Pisahkan jalur dan query.', 'Loop sisa baris: `split_once(\':\')`, simpan nama huruf kecil.'),
    ],
    starter: R`use std::collections::HashMap;

#[derive(Debug)]
struct Permintaan {
    metode: String,
    jalur: String,
    query: HashMap<String, String>,
    header: HashMap<String, String>,
    body: String,
}

fn parse(mentah: &str) -> Result<Permintaan, String> {
    let pertama = mentah.lines().next().unwrap();
    let bagian: Vec<&str> = pertama.split(' ').collect();
    Ok(Permintaan {
        metode: bagian[0].to_string(),
        jalur: bagian[1].to_string(),
        query: HashMap::new(),
        header: HashMap::new(),
        body: String::new(),
    })
}
`,
    ref: R`use std::collections::HashMap;

#[derive(Debug)]
struct Permintaan {
    metode: String,
    jalur: String,
    query: HashMap<String, String>,
    header: HashMap<String, String>,
    body: String,
}

fn parse_query(q: &str) -> HashMap<String, String> {
    q.split('&')
        .filter(|b| !b.is_empty())
        .map(|b| {
            let (k, v) = b.split_once('=').unwrap_or((b, ""));
            (k.to_string(), v.to_string())
        })
        .collect()
}

fn parse(mentah: &str) -> Result<Permintaan, String> {
    let teks = mentah.replace("\r\n", "\n");
    let (kepala, body) = teks.split_once("\n\n").unwrap_or((&teks, ""));
    let mut baris = kepala.lines();
    let pertama = baris.next().unwrap_or("");
    let bagian: Vec<&str> = pertama.split_whitespace().collect();
    if bagian.len() != 3 {
        return Err(String::from("baris permintaan rusak"));
    }
    let metode = bagian[0];
    if !matches!(metode, "GET" | "POST" | "PUT" | "PATCH" | "DELETE") {
        return Err(format!("metode tidak dikenal: {metode}"));
    }
    let (jalur, q) = bagian[1].split_once('?').unwrap_or((bagian[1], ""));
    let mut header = HashMap::new();
    for b in baris {
        let (k, v) = b
            .split_once(':')
            .ok_or_else(|| format!("header rusak: {b}"))?;
        header.insert(k.trim().to_ascii_lowercase(), v.trim().to_string());
    }
    Ok(Permintaan {
        metode: metode.to_string(),
        jalur: jalur.to_string(),
        query: parse_query(q),
        header,
        body: body.to_string(),
    })
}
`,
    tests: R`tes! {
    "Query string" => {
        let q = parse_query("kategori=kopi&urut=harga");
        assert_eq!(q.len(), 2); assert_eq!(q["urut"], "harga");
        let q = parse_query("a=1&&b"); assert_eq!(q["b"], ""); assert_eq!(q.len(), 2);
        assert!(parse_query("").is_empty());
    }
    "Parse GET" => {
        let p = parse("GET /barang?kategori=kopi HTTP/1.1\r\nHost: toko.local\r\nAccept: */*\r\n\r\n").unwrap();
        assert_eq!((p.metode.as_str(), p.jalur.as_str()), ("GET", "/barang"));
        assert_eq!(p.query["kategori"], "kopi"); assert_eq!(p.header["host"], "toko.local"); assert_eq!(p.body, "");
    }
    "Parse POST dengan body" => {
        let p = parse("POST /barang HTTP/1.1\nContent-Type:  application/json \n\n{\"nama\":\"Kopi\"}").unwrap();
        assert_eq!(p.header["content-type"], "application/json"); assert_eq!(p.body, "{\"nama\":\"Kopi\"}");
        assert!(p.query.is_empty());
    }
    "Tanpa baris kosong" => { assert_eq!(parse("GET / HTTP/1.1").unwrap().jalur, "/"); }
    "Masukan rusak" => {
        assert_eq!(parse("GET /").err(), Some(String::from("baris permintaan rusak")));
        assert_eq!(parse("TERBANG / HTTP/1.1\n\n").err(), Some(String::from("metode tidak dikenal: TERBANG")));
        assert_eq!(parse("GET / HTTP/1.1\nHost x\n\n").err(), Some(String::from("header rusak: Host x")));
    }
}`,
  },
  {
    id: 'rs-602-rute', minutes: 30,
    title: 'Routing dengan slice pattern',
    kasus: 'Server toko perlu memutuskan kode mana yang menangani setiap permintaan: daftar barang, satu barang berdasarkan id, tambah, hapus, serta cek kesehatan. Jalur yang tidak dikenal harus 404, metode yang salah 405, dan id yang bukan angka 400.',
    brief: ['Enum `Rute { DaftarBarang, AmbilBarang(u32), BuatBarang, HapusBarang(u32), Sehat }` derive Debug, PartialEq.', '`cocokkan(metode: &str, jalur: &str) -> Result<Rute, u16>`: GET/POST `/barang`, GET/DELETE `/barang/{id}`, GET `/sehat`; id bukan angka → 400; jalur dikenal tetapi metode salah → 405; selain itu 404. Garis miring di awal/akhir diabaikan.', '`halaman(query: &HashMap<String, String>) -> Result<(usize, usize), String>`: `page` (bawaan 1, minimal 1) dan `per` (bawaan 10, 1..=100); selain itu `Err("parameter halaman tidak valid")`.'],
    hints: ["[[let seg: Vec<&str> = jalur.split('/').filter(|s| !s.is_empty()).collect();]]", '[[match (metode, seg.as_slice()) { ("GET", ["barang"]) => Ok(Rute::DaftarBarang), ... }]]', '[[("GET", ["barang", id]) => id.parse().map(Rute::AmbilBarang).map_err(|_| 400)]]'],
    materi: [
      ...tujuan('Mencocokkan tuple dan slice dengan `match`.', 'Membedakan 400, 404, dan 405.', 'Membaca parameter query dengan nilai bawaan dan validasi.'),
      h('Slice pattern'),
      kode('match atas potongan jalur', R`fn rute(metode: &str, jalur: &str) -> String {
    let seg: Vec<&str> = jalur.split('/').filter(|s| !s.is_empty()).collect();
    match (metode, seg.as_slice()) {
        ("GET", ["barang"]) => String::from("daftar"),
        ("GET", ["barang", id]) => format!("satu barang, id {id}"),
        (_, ["barang", ..]) => String::from("metode salah"),
        _ => String::from("tidak ditemukan"),
    }
}

fn main() {
    for (m, j) in [("GET", "/barang"), ("GET", "/barang/7/"), ("PUT", "/barang"), ("GET", "/x")] {
        println!("{m} {j} -> {}", rute(m, j));
    }
}`, '`["barang", id]` cocok bila slice tepat dua elemen dan yang pertama `"barang"`; elemen kedua diikat ke `id`. `..` cocok dengan sisa elemen berapa pun. Urutan cabang penting: yang spesifik di atas.'),
      tabel(['Status', 'Arti', 'Contoh'], ['400 Bad Request', 'permintaan salah bentuk', '`/barang/abc`'], ['404 Not Found', 'sumber daya tidak ada', '`/pelanggan`'], ['405 Method Not Allowed', 'metode tidak didukung di jalur itu', '`PUT /barang`']),
      kode('Padanan di axum', R`let app = Router::new()
    .route("/barang", get(daftar).post(buat))
    .route("/barang/{id}", get(ambil).delete(hapus))
    .route("/sehat", get(sehat));`, 'axum membangun tabel rute yang sama, otomatis membalas 404/405, dan `Path(id): Path<u32>` membalas 400 bila id bukan angka. (Tidak dijalankan di Tempa.)'),
      kode('Query dengan nilai bawaan', R`use std::collections::HashMap;

fn ambil_page(q: &HashMap<&str, &str>) -> Result<usize, String> {
    let page: usize = match q.get("page") {
        Some(v) => v.parse().map_err(|_| String::from("tidak valid"))?,
        None => 1,
    };
    Ok(page)
}

fn main() {
    let kosong = HashMap::new();
    let ada = HashMap::from([("page", "3")]);
    let rusak = HashMap::from([("page", "tiga")]);
    println!("{:?} {:?} {:?}", ambil_page(&kosong), ambil_page(&ada), ambil_page(&rusak));
}`),
      gaya(['rs_manual_range'], 'Cek rentang dengan `(1..=100).contains(&per)`.'),
      ...ringkasan('`match (metode, seg.as_slice())` adalah router mini.', 'Cabang spesifik di atas, tangkapan umum di bawah.', '400 vs 404 vs 405.', 'Query: bawaan + validasi.'),
    ],
    panduan: [
      h('Fungsi 1: cocokkan'),
      contoh(['`("GET", "/barang/42/")`', '`Ok(AmbilBarang(42))`'], ['`("GET", "/barang/abc")`', '`Err(400)`'], ['`("PUT", "/barang")`', '`Err(405)`'], ['`("GET", "/pelanggan")`', '`Err(404)`']),
      langkah('Pecah jalur menjadi segmen tanpa string kosong.', 'Tulis cabang sukses lebih dulu.', 'Lalu cabang 405 untuk bentuk jalur yang dikenal: `(_, ["barang"]) | (_, ["barang", _]) | (_, ["sehat"])`.', 'Terakhir `_ => Err(404)`.'),
      h('Fungsi 2: halaman'),
      contoh(['query kosong', '`Ok((1, 10))`'], ['`page=3&per=50`', '`Ok((3, 50))`'], ['`per=500`', '`Err(...)`'], ['`page=0`', '`Err(...)`']),
    ],
    starter: R`use std::collections::HashMap;

#[derive(Debug, PartialEq)]
enum Rute {
    DaftarBarang,
    AmbilBarang(u32),
    BuatBarang,
    HapusBarang(u32),
    Sehat,
}

fn cocokkan(metode: &str, jalur: &str) -> Result<Rute, u16> {
    if jalur == "/barang" {
        Ok(Rute::DaftarBarang)
    } else {
        Err(404)
    }
}
`,
    ref: R`use std::collections::HashMap;

#[derive(Debug, PartialEq)]
enum Rute {
    DaftarBarang,
    AmbilBarang(u32),
    BuatBarang,
    HapusBarang(u32),
    Sehat,
}

fn cocokkan(metode: &str, jalur: &str) -> Result<Rute, u16> {
    let seg: Vec<&str> = jalur.split('/').filter(|s| !s.is_empty()).collect();
    match (metode, seg.as_slice()) {
        ("GET", ["barang"]) => Ok(Rute::DaftarBarang),
        ("POST", ["barang"]) => Ok(Rute::BuatBarang),
        ("GET", ["barang", id]) => id.parse().map(Rute::AmbilBarang).map_err(|_| 400),
        ("DELETE", ["barang", id]) => id.parse().map(Rute::HapusBarang).map_err(|_| 400),
        ("GET", ["sehat"]) => Ok(Rute::Sehat),
        (_, ["barang"]) | (_, ["barang", _]) | (_, ["sehat"]) => Err(405),
        _ => Err(404),
    }
}

fn halaman(query: &HashMap<String, String>) -> Result<(usize, usize), String> {
    let salah = || String::from("parameter halaman tidak valid");
    let ambil = |k: &str, bawaan: usize| -> Result<usize, String> {
        match query.get(k) {
            Some(v) => v.parse().map_err(|_| salah()),
            None => Ok(bawaan),
        }
    };
    let page = ambil("page", 1)?;
    let per = ambil("per", 10)?;
    if page == 0 || !(1..=100).contains(&per) {
        return Err(salah());
    }
    Ok((page, per))
}
`,
    tests: R`fn q(pasangan: &[(&str, &str)]) -> HashMap<String, String> {
    pasangan.iter().map(|(k, v)| (k.to_string(), v.to_string())).collect()
}

tes! {
    "Rute sukses" => {
        assert_eq!(cocokkan("GET", "/barang"), Ok(Rute::DaftarBarang)); assert_eq!(cocokkan("POST", "/barang/"), Ok(Rute::BuatBarang));
        assert_eq!(cocokkan("GET", "/barang/42/"), Ok(Rute::AmbilBarang(42))); assert_eq!(cocokkan("DELETE", "/barang/7"), Ok(Rute::HapusBarang(7)));
        assert_eq!(cocokkan("GET", "/sehat"), Ok(Rute::Sehat));
    }
    "400, 404, 405" => {
        assert_eq!(cocokkan("GET", "/barang/abc"), Err(400)); assert_eq!(cocokkan("PUT", "/barang"), Err(405));
        assert_eq!(cocokkan("POST", "/barang/3"), Err(405)); assert_eq!(cocokkan("DELETE", "/sehat"), Err(405));
        assert_eq!(cocokkan("GET", "/pelanggan"), Err(404)); assert_eq!(cocokkan("GET", "/barang/1/foto"), Err(404)); assert_eq!(cocokkan("GET", "/"), Err(404));
    }
    "Paginasi" => {
        assert_eq!(halaman(&q(&[])), Ok((1, 10))); assert_eq!(halaman(&q(&[("page", "3"), ("per", "50")])), Ok((3, 50)));
        let e = Err(String::from("parameter halaman tidak valid"));
        assert_eq!(halaman(&q(&[("per", "500")])), e); assert_eq!(halaman(&q(&[("page", "0")])), e); assert_eq!(halaman(&q(&[("page", "x")])), e);
    }
}`,
  },
  {
    id: 'rs-603-respons', minutes: 28,
    title: 'Membangun respons HTTP (builder pattern)',
    kasus: 'Setiap handler harus mengembalikan respons yang benar: baris status dengan teks yang tepat, header, Content-Length dalam byte, lalu body. Buat tipe Respons dengan builder agar handler mudah ditulis dan sulit salah.',
    brief: ['`teks_status(kode: u16) -> &\'static str`: 200 OK, 201 Created, 204 No Content, 400 Bad Request, 404 Not Found, 405 Method Not Allowed, 500 Internal Server Error, lainnya "Unknown".', 'Struct `Respons { status: u16, header: Vec<(String, String)>, body: String }`.', '`Respons::baru(status)`, builder `fn header(self, k: &str, v: &str) -> Self`, `fn body(self, b: &str) -> Self`, dan `Respons::json(status, body)` (menambahkan `Content-Type: application/json`).', '`fn ke_http(&self) -> String`: `HTTP/1.1 {kode} {teks}\\r\\n`, header sesuai urutan, `Content-Length: {byte}\\r\\n`, baris kosong, body.'],
    hints: ['[[fn header(mut self, k: &str, v: &str) -> Self { self.header.push((k.to_string(), v.to_string())); self }]]', '[[for (k, v) in &self.header { s.push_str(&format!("{k}: {v}\\r\\n")); }]]', 'Content-Length: [[self.body.len()]]'],
    materi: [
      ...tujuan('Memakai builder pattern dengan metode yang mengambil `self`.', 'Mengembalikan `&\'static str` dari match.', 'Menghitung Content-Length dalam byte.'),
      h('Respons HTTP'),
      teks('Teks yang dikirim server', R`HTTP/1.1 201 Created
Content-Type: application/json
Content-Length: 39

{"id":1,"nama":"Kopi","harga":50000}`),
      h('Builder pattern'),
      kode('Metode yang mengambil dan mengembalikan self', R`#[derive(Debug)]
struct Kartu {
    judul: String,
    baris: Vec<String>,
}

impl Kartu {
    fn baru(judul: &str) -> Self {
        Kartu { judul: judul.to_string(), baris: Vec::new() }
    }

    fn baris(mut self, isi: &str) -> Self {
        self.baris.push(isi.to_string());
        self
    }
}

fn main() {
    let k = Kartu::baru("Pesanan").baris("Kopi x2").baris("Teh x1");
    println!("{:?}", k);
}`, 'Contoh builder dengan tipe lain agar tidak membocorkan latihan. Karena setiap metode memindahkan `self` dan mengembalikannya, panggilan bisa dirangkai. Pola ini dipakai di mana-mana: `reqwest::Client::builder()`, `Command::new("ls").arg("-l")`, `Router::new().route(...)`.'),
      awas('Content-Length adalah jumlah **byte**, bukan karakter. Untuk `"Kopi Gayo é"`, `len()` = 12, `chars().count()` = 11. Nilai yang salah membuat klien memotong body atau menunggu selamanya.'),
      kode('Padanan di axum', R`async fn buat() -> impl IntoResponse {
    (StatusCode::CREATED, [("cache-control", "no-store")], Json(barang))
}`, 'axum menerima tuple (status, header, body) atau tipe apa pun yang mengimplementasikan `IntoResponse`, lalu menghitung Content-Length otomatis. (Tidak dijalankan di Tempa.)'),
      gaya(['rs_new_without_default'], 'Bila konstruktor tanpa argumen bernama `new`, Clippy menyarankan `Default`. Di sini konstruktor menerima status, jadi tidak berlaku.'),
      ...ringkasan('Respons = status + header + Content-Length + body.', 'Builder: `fn x(mut self, ..) -> Self`.', 'Content-Length = `body.len()` (byte).'),
    ],
    panduan: [
      contoh(['`Respons::baru(204).ke_http()`', '`"HTTP/1.1 204 No Content\\r\\nContent-Length: 0\\r\\n\\r\\n"`'], ['`Respons::json(201, "{}")`', 'mengandung `Content-Type: application/json\\r\\n` dan `Content-Length: 2`'], ['body `"é"`', '`Content-Length: 2`']),
      langkah('`teks_status` dengan match ke literal string.', '`baru`: header kosong, body kosong.', '`header` dan `body` sebagai builder.', '`json` = `baru(status).header("Content-Type", "application/json").body(b)`.', '`ke_http`: susun dengan `format!` dan `push_str`.'),
    ],
    starter: R`struct Respons {
    status: u16,
    header: Vec<(String, String)>,
    body: String,
}

impl Respons {
    fn ke_http(&self) -> String {
        format!("HTTP/1.1 {} OK\r\n\r\n{}", self.status, self.body)
    }
}
`,
    ref: R`struct Respons {
    status: u16,
    header: Vec<(String, String)>,
    body: String,
}

fn teks_status(kode: u16) -> &'static str {
    match kode {
        200 => "OK",
        201 => "Created",
        204 => "No Content",
        400 => "Bad Request",
        404 => "Not Found",
        405 => "Method Not Allowed",
        500 => "Internal Server Error",
        _ => "Unknown",
    }
}

impl Respons {
    fn baru(status: u16) -> Self {
        Self {
            status,
            header: Vec::new(),
            body: String::new(),
        }
    }

    fn header(mut self, k: &str, v: &str) -> Self {
        self.header.push((k.to_string(), v.to_string()));
        self
    }

    fn body(mut self, b: &str) -> Self {
        self.body = b.to_string();
        self
    }

    fn json(status: u16, b: &str) -> Self {
        Self::baru(status)
            .header("Content-Type", "application/json")
            .body(b)
    }

    fn ke_http(&self) -> String {
        let mut s = format!("HTTP/1.1 {} {}\r\n", self.status, teks_status(self.status));
        for (k, v) in &self.header {
            s.push_str(&format!("{k}: {v}\r\n"));
        }
        s.push_str(&format!("Content-Length: {}\r\n\r\n", self.body.len()));
        s.push_str(&self.body);
        s
    }
}
`,
    tests: R`tes! {
    "Teks status" => { assert_eq!(teks_status(405), "Method Not Allowed"); assert_eq!(teks_status(201), "Created"); assert_eq!(teks_status(418), "Unknown"); }
    "Respons kosong" => { assert_eq!(Respons::baru(204).ke_http(), "HTTP/1.1 204 No Content\r\nContent-Length: 0\r\n\r\n"); }
    "Builder & JSON" => {
        let r = Respons::json(201, "{}").header("X-Id", "7").ke_http();
        assert_eq!(r, "HTTP/1.1 201 Created\r\nContent-Type: application/json\r\nX-Id: 7\r\nContent-Length: 2\r\n\r\n{}");
    }
    "Content-Length dalam byte" => { assert!(Respons::baru(200).body("Kopi é").ke_http().contains("Content-Length: 7\r\n")); }
}`,
  },
  {
    id: 'rs-604-serde', minutes: 35,
    title: 'JSON dengan serde',
    kasus: 'API toko bertukar data dalam JSON. Gunakan serde untuk mengubah JSON menjadi struct dan sebaliknya, lalu validasi isinya: JSON yang rusak, nama kosong, atau harga nol harus ditolak dengan pesan yang jelas.',
    brief: ['`#[derive(Serialize, Deserialize, Debug, Clone, PartialEq)] struct Barang { id: u32, nama: String, harga: u64, #[serde(default)] stok: u32 }`.', '`#[derive(Deserialize, Debug)] struct BarangBaru { nama: String, harga: u64, #[serde(default)] stok: u32 }`.', '`baca_barang_baru(json: &str) -> Result<BarangBaru, String>`: error serde → `"JSON tidak valid: <pesan serde>"`; nama (setelah trim) kosong → `"nama wajib diisi"`; harga 0 → `"harga harus lebih dari 0"`. Nama di-trim.', '`ke_json(b: &Barang) -> String`.', '`ringkasan_json(daftar: &[Barang]) -> String`: `{"jumlah":n,"total_nilai":Σ harga×stok}` memakai `serde_json::json!`.'],
    hints: ['[[use serde::{Deserialize, Serialize};]]', '[[let mut b: BarangBaru = serde_json::from_str(json).map_err(|e| format!("JSON tidak valid: {e}"))?;]]', '[[serde_json::json!({ "jumlah": daftar.len(), "total_nilai": total }).to_string()]]'],
    materi: [
      ...tujuan('Memakai crate serde + serde_json (tersedia di Rust Playground).', 'Derive Serialize/Deserialize dan atribut `#[serde(default)]`.', 'Membedakan struct masukan (tanpa id) dan struct keluaran.', 'Memvalidasi data setelah deserialisasi.'),
      h('Crate pertama: serde'),
      p('Di proyek Cargo, tambahkan dependensi dengan `cargo add serde --features derive` dan `cargo add serde_json`. Rust Playground sudah menyediakan 100 crate terpopuler termasuk serde, jadi di Tempa cukup `use`.'),
      kode('Cargo.toml', R`[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"`),
      kode('Dua arah', R`use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
struct Barang {
    id: u32,
    nama: String,
    harga: u64,
}

fn main() -> Result<(), serde_json::Error> {
    let b: Barang = serde_json::from_str(r#"{"id":1,"nama":"Kopi","harga":50000}"#)?;
    println!("{:?}", b);
    let teks = serde_json::to_string(&b)?;
    println!("{teks}");
    let salah = serde_json::from_str::<Barang>(r#"{"id":1,"nama":"Kopi","harga":-5}"#);
    println!("{:?}", salah.map_err(|e| e.to_string()));
    Ok(())
}`, '`from_str` memeriksa tipe: harga negatif atau berupa teks langsung ditolak dengan pesan yang menyebut baris dan kolomnya. `r#"..."#` adalah *raw string*, sehingga tanda kutip tidak perlu di-escape.'),
      h('Struct masukan vs keluaran'),
      p('Klien tidak boleh menentukan `id`; server yang memberikannya. Karena itu masukan POST memakai struct `BarangBaru` (tanpa id), sedangkan respons memakai `Barang`. Pemisahan ini juga mencegah klien menyusupkan field yang tidak seharusnya (*mass assignment*).'),
      tabel(['Atribut serde', 'Efek'], ['`#[serde(default)]`', 'field boleh tidak ada; pakai Default'], ['`#[serde(rename = "namaBarang")]`', 'nama kunci JSON berbeda'], ['`#[serde(rename_all = "camelCase")]`', 'semua field camelCase'], ['`#[serde(skip_serializing_if = "Option::is_none")]`', 'lewati None saat menulis'], ['`#[serde(deny_unknown_fields)]`', 'tolak kunci yang tidak dikenal']),
      kode('json! untuk JSON ad-hoc', R`let v = serde_json::json!({ "status": "ok", "versi": 2 });
println!("{v}");`),
      awas('Lolos deserialisasi ≠ data valid. serde memastikan **tipe** benar (harga adalah angka), tetapi aturan bisnis (harga > 0, nama tidak kosong) tetap tugasmu.'),
      info('Di axum, extractor `Json<BarangBaru>` memanggil serde untukmu dan otomatis membalas 400/422 bila JSON rusak. Kembalikan `Json(barang)` untuk respons JSON.'),
      gaya(['rs_nama_tipe'], 'Nama field mengikuti snake_case Rust; gunakan `rename_all` bila API memakai camelCase.'),
      ...ringkasan('`derive(Serialize, Deserialize)` + serde_json.', 'Struct masukan terpisah dari struct keluaran.', 'Validasi aturan bisnis setelah deserialisasi.', '`json!` untuk objek ad-hoc.'),
    ],
    panduan: [
      contoh(['`{"nama":" Kopi ","harga":50000}`', '`Ok`, nama `"Kopi"`, stok 0'], ['`{"nama":"Teh"}`', '`Err` diawali `"JSON tidak valid: "`'], ['`{"nama":"  ","harga":1}`', '`Err("nama wajib diisi")`'], ['`ringkasan_json` dua barang', '`{"jumlah":2,"total_nilai":...}`']),
      langkah('Impor `serde::{Deserialize, Serialize}`.', 'Tulis dua struct dengan derive dan `#[serde(default)]` pada stok.', '`baca_barang_baru`: `from_str` + `map_err`, lalu trim nama dan validasi.', '`ke_json`: `serde_json::to_string(b).unwrap_or_default()`.', '`ringkasan_json`: hitung total dengan iterator (`harga * stok as u64`), lalu `json!`.'),
    ],
    starter: R`struct Barang {
    id: u32,
    nama: String,
    harga: u64,
    stok: u32,
}

fn ke_json(b: &Barang) -> String {
    format!("{{\"id\":{},\"nama\":\"{}\"}}", b.id, b.nama)
}
`,
    ref: R`use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug, Clone, PartialEq)]
struct Barang {
    id: u32,
    nama: String,
    harga: u64,
    #[serde(default)]
    stok: u32,
}

#[derive(Deserialize, Debug)]
struct BarangBaru {
    nama: String,
    harga: u64,
    #[serde(default)]
    stok: u32,
}

fn baca_barang_baru(json: &str) -> Result<BarangBaru, String> {
    let mut b: BarangBaru =
        serde_json::from_str(json).map_err(|e| format!("JSON tidak valid: {e}"))?;
    b.nama = b.nama.trim().to_string();
    if b.nama.is_empty() {
        return Err(String::from("nama wajib diisi"));
    }
    if b.harga == 0 {
        return Err(String::from("harga harus lebih dari 0"));
    }
    Ok(b)
}

fn ke_json(b: &Barang) -> String {
    serde_json::to_string(b).unwrap_or_default()
}

fn ringkasan_json(daftar: &[Barang]) -> String {
    let total: u64 = daftar.iter().map(|b| b.harga * b.stok as u64).sum();
    serde_json::json!({ "jumlah": daftar.len(), "total_nilai": total }).to_string()
}
`,
    tests: R`fn kopi() -> Barang {
    Barang { id: 1, nama: String::from("Kopi"), harga: 50000, stok: 3 }
}

tes! {
    "Baca masukan valid" => {
        let b = baca_barang_baru(r#"{"nama":" Kopi ","harga":50000}"#).unwrap();
        assert_eq!((b.nama.as_str(), b.harga, b.stok), ("Kopi", 50000, 0));
        assert_eq!(baca_barang_baru(r#"{"nama":"Teh","harga":1,"stok":5}"#).unwrap().stok, 5);
    }
    "Tolak masukan salah" => {
        assert!(baca_barang_baru(r#"{"nama":"Teh"}"#).unwrap_err().starts_with("JSON tidak valid: "));
        assert!(baca_barang_baru("bukan json").unwrap_err().starts_with("JSON tidak valid: "));
        assert!(baca_barang_baru(r#"{"nama":"Teh","harga":-5}"#).is_err());
        assert_eq!(baca_barang_baru(r#"{"nama":"  ","harga":1}"#).unwrap_err(), "nama wajib diisi");
        assert_eq!(baca_barang_baru(r#"{"nama":"Teh","harga":0}"#).unwrap_err(), "harga harus lebih dari 0");
    }
    "Serialisasi" => {
        assert_eq!(ke_json(&kopi()), r#"{"id":1,"nama":"Kopi","harga":50000,"stok":3}"#);
        let balik: Barang = serde_json::from_str(&ke_json(&kopi())).unwrap();
        assert_eq!(balik, kopi());
    }
    "Ringkasan" => {
        let teh = Barang { id: 2, nama: String::from("Teh"), harga: 10000, stok: 2 };
        assert_eq!(ringkasan_json(&[kopi(), teh]), r#"{"jumlah":2,"total_nilai":170000}"#);
        assert_eq!(ringkasan_json(&[]), r#"{"jumlah":0,"total_nilai":0}"#);
    }
}`,
  },
  {
    id: 'rs-605-state', minutes: 32,
    title: 'State bersama: penyimpanan aman antar-thread',
    kasus: 'Server web menangani banyak permintaan bersamaan di thread berbeda, tetapi semuanya membaca dan mengubah daftar barang yang sama. Bangun penyimpanan dalam memori yang aman dipakai bersama, dengan id yang tidak pernah bentrok.',
    brief: ['Struct `Barang { id: u32, nama: String, harga: u64, stok: u32 }` derive Debug, Clone, PartialEq.', 'Struct `Toko { isi: Mutex<Data> }` dengan `Data { barang: BTreeMap<u32, Barang>, berikut: u32 }` (id pertama 1).', 'Metode `Toko::baru()`, `tambah(&self, nama: &str, harga: u64, stok: u32) -> Barang`, `semua(&self) -> Vec<Barang>` (urut id), `ambil(&self, id) -> Option<Barang>`, `hapus(&self, id) -> bool`.', '`ubah_stok(&self, id: u32, delta: i64) -> Result<Barang, String>`: error `"barang tidak ditemukan"` atau `"stok tidak cukup"` (stok tidak boleh negatif).', '`impl Default for Toko`.'],
    hints: ['[[let mut d = self.isi.lock().unwrap(); let id = d.berikut; d.berikut += 1;]]', '[[let b = d.barang.get_mut(&id).ok_or("barang tidak ditemukan")?;]]', 'Stok baru: [[let baru = b.stok as i64 + delta; if baru < 0 { ... }]] lalu [[b.stok = baru as u32;]]'],
    materi: [
      ...tujuan('Merancang state aplikasi web yang aman diakses paralel.', 'Membagikan state dengan `Arc` ke banyak thread.', 'Menjaga operasi "baca-ubah-tulis" tetap atomik dalam satu kunci.'),
      h('Kenapa perlu Mutex di server web?'),
      p('Server asinkron seperti axum di atas tokio menjalankan handler di banyak thread. Bila dua permintaan POST datang bersamaan dan keduanya membaca `berikut = 5`, keduanya bisa memberi id 5. Mutex memastikan "ambil id, naikkan, simpan barang" terjadi sebagai satu langkah tak terpotong.'),
      kode('Satu kunci untuk satu operasi utuh', R`use std::collections::BTreeMap;
use std::sync::{Arc, Mutex};
use std::thread;

struct Data {
    barang: BTreeMap<u32, String>,
    berikut: u32,
}

struct Toko {
    isi: Mutex<Data>,
}

impl Toko {
    fn tambah(&self, nama: &str) -> u32 {
        let mut d = self.isi.lock().unwrap();
        let id = d.berikut;
        d.berikut += 1;
        d.barang.insert(id, nama.to_string());
        id
    }
}

fn main() {
    let toko = Arc::new(Toko { isi: Mutex::new(Data { barang: BTreeMap::new(), berikut: 1 }) });
    let pekerja: Vec<_> = (0..4)
        .map(|i| {
            let t = Arc::clone(&toko);
            thread::spawn(move || t.tambah(&format!("barang-{i}")))
        })
        .collect();
    for p in pekerja {
        p.join().unwrap();
    }
    println!("{:?}", toko.isi.lock().unwrap().barang.keys().collect::<Vec<_>>());
}`, 'Kunci dipegang sepanjang fungsi dan dilepas otomatis di akhir. Jangan mengunci dua kali terpisah untuk membaca lalu menulis: di antara keduanya thread lain bisa menyelinap (*race condition* logis).'),
      kode('Padanan di axum', R`#[derive(Clone)]
struct AppState {
    toko: Arc<Toko>,
}

async fn ambil(State(s): State<AppState>, Path(id): Path<u32>) -> Result<Json<Barang>, StatusCode> {
    s.toko.ambil(id).map(Json).ok_or(StatusCode::NOT_FOUND)
}

let app = Router::new()
    .route("/barang/{id}", get(ambil))
    .with_state(AppState { toko: Arc::new(Toko::baru()) });`, 'State dibagikan ke semua handler dengan `Arc`. Tipe Toko-mu bisa dipakai apa adanya. (Tidak dijalankan di Tempa.)'),
      awas('Jangan memegang MutexGuard melewati `.await` di kode async (std::sync::Mutex bukan untuk itu). Ambil data, lepas kunci, baru lakukan I/O. Untuk penyimpanan permanen, ganti Toko dengan database (sqlx + PostgreSQL/SQLite).'),
      gaya(['rs_new_without_default'], 'Clippy `new_without_default`: tipe dengan konstruktor tanpa argumen sebaiknya juga mengimplementasikan Default.'),
      ...ringkasan('State bersama = `Arc<Toko>` dengan Mutex di dalamnya.', 'Satu operasi utuh dalam satu kunci.', 'Kembalikan salinan (clone) data, bukan referensi ke dalam kunci.'),
    ],
    panduan: [
      contoh(['tambah Kopi lalu Teh', 'id 1 dan 2'], ['hapus 1 lalu tambah lagi', 'id baru 3 (id tidak dipakai ulang)'], ['`ubah_stok(2, -10)` stok 4', '`Err("stok tidak cukup")`'], ['8 thread × 10 tambah', '80 barang, id 1..=80 unik']),
      langkah('Struct Data dan Toko; `baru()` dengan `berikut: 1`; `Default` memanggil `baru()`.', 'Setiap metode mulai dengan `let mut d = self.isi.lock().unwrap();`.', '`semua`: `d.barang.values().cloned().collect()` (BTreeMap sudah urut id).', '`hapus`: `d.barang.remove(&id).is_some()`.', '`ubah_stok`: `get_mut`, hitung stok baru sebagai i64, validasi, simpan, kembalikan clone.'),
    ],
    starter: R`use std::collections::BTreeMap;

#[derive(Debug, Clone, PartialEq)]
struct Barang {
    id: u32,
    nama: String,
    harga: u64,
    stok: u32,
}

struct Toko {
    barang: BTreeMap<u32, Barang>,
}

impl Toko {
    fn tambah(&mut self, nama: &str, harga: u64, stok: u32) -> Barang {
        let id = self.barang.len() as u32 + 1;
        let b = Barang {
            id,
            nama: nama.to_string(),
            harga,
            stok,
        };
        self.barang.insert(id, b.clone());
        b
    }
}
`,
    ref: R`use std::collections::BTreeMap;
use std::sync::Mutex;

#[derive(Debug, Clone, PartialEq)]
struct Barang {
    id: u32,
    nama: String,
    harga: u64,
    stok: u32,
}

struct Data {
    barang: BTreeMap<u32, Barang>,
    berikut: u32,
}

struct Toko {
    isi: Mutex<Data>,
}

impl Default for Toko {
    fn default() -> Self {
        Self::baru()
    }
}

impl Toko {
    fn baru() -> Self {
        Self {
            isi: Mutex::new(Data {
                barang: BTreeMap::new(),
                berikut: 1,
            }),
        }
    }

    fn tambah(&self, nama: &str, harga: u64, stok: u32) -> Barang {
        let mut d = self.isi.lock().unwrap();
        let id = d.berikut;
        d.berikut += 1;
        let b = Barang {
            id,
            nama: nama.to_string(),
            harga,
            stok,
        };
        d.barang.insert(id, b.clone());
        b
    }

    fn semua(&self) -> Vec<Barang> {
        self.isi.lock().unwrap().barang.values().cloned().collect()
    }

    fn ambil(&self, id: u32) -> Option<Barang> {
        self.isi.lock().unwrap().barang.get(&id).cloned()
    }

    fn hapus(&self, id: u32) -> bool {
        self.isi.lock().unwrap().barang.remove(&id).is_some()
    }

    fn ubah_stok(&self, id: u32, delta: i64) -> Result<Barang, String> {
        let mut d = self.isi.lock().unwrap();
        let b = d
            .barang
            .get_mut(&id)
            .ok_or_else(|| String::from("barang tidak ditemukan"))?;
        let baru = b.stok as i64 + delta;
        if baru < 0 {
            return Err(String::from("stok tidak cukup"));
        }
        b.stok = baru as u32;
        Ok(b.clone())
    }
}
`,
    tests: R`tes! {
    "Tambah, ambil, semua" => {
        let t = Toko::baru();
        assert_eq!(t.tambah("Kopi", 50000, 3).id, 1); assert_eq!(t.tambah("Teh", 10000, 4).id, 2);
        assert_eq!(t.ambil(2).unwrap().nama, "Teh"); assert_eq!(t.ambil(9), None);
        assert_eq!(t.semua().iter().map(|b| b.id).collect::<Vec<_>>(), vec![1, 2]);
    }
    "Hapus & id tidak dipakai ulang" => {
        let t = Toko::default();
        t.tambah("A", 1, 0); t.tambah("B", 1, 0);
        assert!(t.hapus(1)); assert!(!t.hapus(1));
        assert_eq!(t.tambah("C", 1, 0).id, 3); assert_eq!(t.semua().len(), 2);
    }
    "Ubah stok" => {
        let t = Toko::baru(); t.tambah("Kopi", 1, 4);
        assert_eq!(t.ubah_stok(1, 6).unwrap().stok, 10); assert_eq!(t.ubah_stok(1, -10).unwrap().stok, 0);
        assert_eq!(t.ubah_stok(1, -1), Err(String::from("stok tidak cukup"))); assert_eq!(t.ubah_stok(5, 1), Err(String::from("barang tidak ditemukan")));
        assert_eq!(t.ambil(1).unwrap().stok, 0);
    }
    "Aman antar-thread" => {
        let t = std::sync::Arc::new(Toko::baru());
        let h: Vec<_> = (0..8).map(|_| { let t = std::sync::Arc::clone(&t); std::thread::spawn(move || { for _ in 0..10 { t.tambah("x", 1, 1); } }) }).collect();
        for x in h { x.join().unwrap(); }
        let ids: Vec<u32> = t.semua().iter().map(|b| b.id).collect();
        assert_eq!(ids, (1..=80).collect::<Vec<u32>>());
    }
}`,
  },
  {
    id: 'rs-606-tugas-api', minutes: 60, tugas: true,
    title: 'Tugas modul: mini REST API toko',
    kasus: 'Satukan semua pelajaran web: fungsi `tangani` menerima teks permintaan HTTP mentah dan mengembalikan teks respons HTTP lengkap. Parsing, routing, validasi JSON, state, dan kode status harus benar. Inilah inti dari setiap server web, yang biasanya disembunyikan oleh framework.',
    brief: ['Gunakan `Toko` (Mutex + BTreeMap, id mulai 1) dengan `Barang` yang derive Serialize, dan masukan `BarangBaru` (nama, harga, stok opsional) yang derive Deserialize.', '`tangani(toko: &Toko, mentah: &str) -> String`. Semua respons berisi body JSON dengan `Content-Type: application/json`, kecuali 204 (tanpa header selain Content-Length).', 'Rute: `GET /sehat` → 200 `{"status":"ok"}`; `GET /barang` → 200 array; `GET /barang/{id}` → 200 atau 404; `POST /barang` → 201 barang baru; `DELETE /barang/{id}` → 204 atau 404.', 'Error ditulis `{"error":"<pesan>"}`: permintaan rusak 400 (pesan dari parser), id bukan angka 400 `"id tidak valid"`, 404 `"tidak ditemukan"` (jalur) atau `"barang tidak ditemukan"`, 405 `"metode tidak diizinkan"`, body POST salah 400 (pesan validasi seperti pelajaran serde).'],
    hints: ['Pisahkan: [[fn parse(..)]], [[fn cocokkan(..)]], [[fn baca_barang_baru(..)]], [[fn respons(status, body) -> String]].', '[[fn galat(status: u16, pesan: &str) -> String { respons(status, &serde_json::json!({ "error": pesan }).to_string()) }]]', '[[match cocokkan(&p.metode, &p.jalur) { Err(400) => galat(400, "id tidak valid"), ... }]]'],
    materi: [
      ...tujuan('Menyusun aplikasi web utuh dari komponen yang sudah dibuat.', 'Memetakan setiap kondisi ke status HTTP yang tepat.', 'Menguji API secara end-to-end lewat teks permintaan/respons.'),
      h('Alur satu permintaan'),
      tabel(['Tahap', 'Gagal →'], ['parse teks HTTP', '400 + pesan parser'], ['cocokkan rute', '400 id / 404 / 405'], ['baca & validasi JSON (POST)', '400 + pesan validasi'], ['akses state', '404 barang tidak ditemukan'], ['bangun respons', '200 / 201 / 204']),
      teks('Kerangka', R`fn tangani(toko: &Toko, mentah: &str) -> String {
    let p = match parse(mentah) {
        Ok(p) => p,
        Err(e) => return galat(400, &e),
    };
    match cocokkan(&p.metode, &p.jalur) {
        Ok(Rute::Sehat) => respons(200, r#"{"status":"ok"}"#),
        ...
    }
}`, 'Setiap fungsi kecil sudah teruji di pelajaran sebelumnya; tangani hanya merangkainya. Tes tugas ini mengirim teks HTTP lengkap, persis seperti yang dikirim browser atau curl.'),
      h('Versi produksi dengan axum'),
      kode('Aplikasi yang sama dengan axum + tokio', R`#[tokio::main]
async fn main() {
    let toko = Arc::new(Toko::baru());
    let app = Router::new()
        .route("/sehat", get(|| async { Json(json!({ "status": "ok" })) }))
        .route("/barang", get(daftar).post(buat))
        .route("/barang/{id}", get(ambil).delete(hapus))
        .with_state(toko);
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}

async fn buat(State(toko): State<Arc<Toko>>, Json(b): Json<BarangBaru>) -> (StatusCode, Json<Barang>) {
    (StatusCode::CREATED, Json(toko.tambah(&b.nama, b.harga, b.stok)))
}`, 'Cargo.toml: `axum`, `tokio = { version = "1", features = ["full"] }`, `serde`, `serde_json`. Untuk deploy ke Railway: dengarkan `0.0.0.0:$PORT`, build dengan `cargo build --release`, gunakan Dockerfile multi-stage agar image kecil. (Tidak dijalankan di Tempa.)'),
      poin('**sqlx**: kueri SQL yang diperiksa saat kompilasi (PostgreSQL, SQLite).', '**tower-http**: CORS, kompresi, log permintaan, batas ukuran body.', '**tracing**: log terstruktur.', '**utoipa**: dokumentasi OpenAPI otomatis.'),
      awas('Batasi ukuran body dan jumlah item yang dikembalikan (paginasi). Tanpa batas, satu klien bisa menghabiskan memori server.'),
      gaya(['rs_rustfmt'], 'Program besar paling terasa manfaat rustfmt-nya. Rapikan sebelum menyerahkan.'),
      ...ringkasan('tangani = parse → rute → validasi → state → respons.', 'Setiap kegagalan punya status yang tepat.', 'Framework (axum) mengotomatiskan semua langkah ini.'),
    ],
    panduan: [
      contoh(['`GET /sehat`', '`HTTP/1.1 200 OK`, body `{"status":"ok"}`'], ['`POST /barang` body `{"nama":"Kopi","harga":50000}`', '201, body `{"id":1,"nama":"Kopi","harga":50000,"stok":0}`'], ['`DELETE /barang/1`', '`"HTTP/1.1 204 No Content\\r\\nContent-Length: 0\\r\\n\\r\\n"`'], ['`GET /barang/abc`', '400 `{"error":"id tidak valid"}`'], ['`PUT /barang`', '405 `{"error":"metode tidak diizinkan"}`']),
      langkah('Salin dan sesuaikan parse (cukup metode, jalur, body), cocokkan, teks_status, baca_barang_baru dari pelajaran sebelumnya.', 'Tulis `respons(status, body)` yang membuat teks HTTP dengan Content-Type JSON (atau tanpa header untuk 204).', 'Tulis `galat(status, pesan)` dengan `json!`.', 'Di `tangani`, match semua varian Rute dan semua kode error.', 'Uji manual di `fn main` dengan `println!("{}", tangani(&toko, "GET /sehat HTTP/1.1\\r\\n\\r\\n"))`.'),
    ],
    starter: R`use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::sync::Mutex;

#[derive(Serialize, Debug, Clone)]
struct Barang {
    id: u32,
    nama: String,
    harga: u64,
    stok: u32,
}

#[derive(Deserialize)]
struct BarangBaru {
    nama: String,
    harga: u64,
    #[serde(default)]
    stok: u32,
}

struct Data {
    barang: BTreeMap<u32, Barang>,
    berikut: u32,
}

struct Toko {
    isi: Mutex<Data>,
}

impl Toko {
    fn baru() -> Self {
        Self {
            isi: Mutex::new(Data {
                barang: BTreeMap::new(),
                berikut: 1,
            }),
        }
    }
}

fn tangani(toko: &Toko, mentah: &str) -> String {
    String::from("HTTP/1.1 200 OK\r\nContent-Length: 0\r\n\r\n")
}
`,
    ref: R`use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::sync::Mutex;

#[derive(Serialize, Debug, Clone)]
struct Barang {
    id: u32,
    nama: String,
    harga: u64,
    stok: u32,
}

#[derive(Deserialize)]
struct BarangBaru {
    nama: String,
    harga: u64,
    #[serde(default)]
    stok: u32,
}

struct Data {
    barang: BTreeMap<u32, Barang>,
    berikut: u32,
}

struct Toko {
    isi: Mutex<Data>,
}

impl Toko {
    fn baru() -> Self {
        Self {
            isi: Mutex::new(Data {
                barang: BTreeMap::new(),
                berikut: 1,
            }),
        }
    }

    fn tambah(&self, b: BarangBaru) -> Barang {
        let mut d = self.isi.lock().unwrap();
        let id = d.berikut;
        d.berikut += 1;
        let barang = Barang {
            id,
            nama: b.nama,
            harga: b.harga,
            stok: b.stok,
        };
        d.barang.insert(id, barang.clone());
        barang
    }

    fn semua(&self) -> Vec<Barang> {
        self.isi.lock().unwrap().barang.values().cloned().collect()
    }

    fn ambil(&self, id: u32) -> Option<Barang> {
        self.isi.lock().unwrap().barang.get(&id).cloned()
    }

    fn hapus(&self, id: u32) -> bool {
        self.isi.lock().unwrap().barang.remove(&id).is_some()
    }
}

struct Permintaan {
    metode: String,
    jalur: String,
    body: String,
}

enum Rute {
    Sehat,
    Daftar,
    Ambil(u32),
    Buat,
    Hapus(u32),
}

fn parse(mentah: &str) -> Result<Permintaan, String> {
    let teks = mentah.replace("\r\n", "\n");
    let (kepala, body) = teks.split_once("\n\n").unwrap_or((&teks, ""));
    let mut baris = kepala.lines();
    let bagian: Vec<&str> = baris.next().unwrap_or("").split_whitespace().collect();
    if bagian.len() != 3 {
        return Err(String::from("baris permintaan rusak"));
    }
    if !matches!(bagian[0], "GET" | "POST" | "PUT" | "PATCH" | "DELETE") {
        return Err(format!("metode tidak dikenal: {}", bagian[0]));
    }
    for b in baris {
        if !b.contains(':') {
            return Err(format!("header rusak: {b}"));
        }
    }
    let jalur = bagian[1].split_once('?').map_or(bagian[1], |(j, _)| j);
    Ok(Permintaan {
        metode: bagian[0].to_string(),
        jalur: jalur.to_string(),
        body: body.to_string(),
    })
}

fn cocokkan(metode: &str, jalur: &str) -> Result<Rute, u16> {
    let seg: Vec<&str> = jalur.split('/').filter(|s| !s.is_empty()).collect();
    match (metode, seg.as_slice()) {
        ("GET", ["sehat"]) => Ok(Rute::Sehat),
        ("GET", ["barang"]) => Ok(Rute::Daftar),
        ("POST", ["barang"]) => Ok(Rute::Buat),
        ("GET", ["barang", id]) => id.parse().map(Rute::Ambil).map_err(|_| 400),
        ("DELETE", ["barang", id]) => id.parse().map(Rute::Hapus).map_err(|_| 400),
        (_, ["sehat"]) | (_, ["barang"]) | (_, ["barang", _]) => Err(405),
        _ => Err(404),
    }
}

fn baca_barang_baru(json: &str) -> Result<BarangBaru, String> {
    let mut b: BarangBaru =
        serde_json::from_str(json).map_err(|e| format!("JSON tidak valid: {e}"))?;
    b.nama = b.nama.trim().to_string();
    if b.nama.is_empty() {
        return Err(String::from("nama wajib diisi"));
    }
    if b.harga == 0 {
        return Err(String::from("harga harus lebih dari 0"));
    }
    Ok(b)
}

fn teks_status(kode: u16) -> &'static str {
    match kode {
        200 => "OK",
        201 => "Created",
        204 => "No Content",
        400 => "Bad Request",
        404 => "Not Found",
        405 => "Method Not Allowed",
        _ => "Internal Server Error",
    }
}

fn respons(status: u16, body: &str) -> String {
    let jenis = if status == 204 {
        ""
    } else {
        "Content-Type: application/json\r\n"
    };
    format!(
        "HTTP/1.1 {status} {}\r\n{jenis}Content-Length: {}\r\n\r\n{body}",
        teks_status(status),
        body.len()
    )
}

fn galat(status: u16, pesan: &str) -> String {
    respons(status, &serde_json::json!({ "error": pesan }).to_string())
}

fn ke_json<T: Serialize>(nilai: &T) -> String {
    serde_json::to_string(nilai).unwrap_or_default()
}

fn tangani(toko: &Toko, mentah: &str) -> String {
    let p = match parse(mentah) {
        Ok(p) => p,
        Err(e) => return galat(400, &e),
    };
    match cocokkan(&p.metode, &p.jalur) {
        Ok(Rute::Sehat) => respons(200, r#"{"status":"ok"}"#),
        Ok(Rute::Daftar) => respons(200, &ke_json(&toko.semua())),
        Ok(Rute::Ambil(id)) => match toko.ambil(id) {
            Some(b) => respons(200, &ke_json(&b)),
            None => galat(404, "barang tidak ditemukan"),
        },
        Ok(Rute::Buat) => match baca_barang_baru(&p.body) {
            Ok(b) => respons(201, &ke_json(&toko.tambah(b))),
            Err(e) => galat(400, &e),
        },
        Ok(Rute::Hapus(id)) => {
            if toko.hapus(id) {
                respons(204, "")
            } else {
                galat(404, "barang tidak ditemukan")
            }
        }
        Err(400) => galat(400, "id tidak valid"),
        Err(405) => galat(405, "metode tidak diizinkan"),
        Err(_) => galat(404, "tidak ditemukan"),
    }
}
`,
    tests: R`fn status(r: &str) -> u16 {
    r.split_whitespace().nth(1).and_then(|s| s.parse().ok()).unwrap_or(0)
}

fn badan(r: &str) -> &str {
    r.split_once("\r\n\r\n").map(|(_, b)| b).unwrap_or("")
}

fn kirim(t: &Toko, metode_jalur: &str, body: &str) -> String {
    tangani(t, &format!("{metode_jalur} HTTP/1.1\r\nHost: toko\r\nContent-Type: application/json\r\n\r\n{body}"))
}

tes! {
    "Sehat & daftar kosong" => {
        let t = Toko::baru();
        let r = kirim(&t, "GET /sehat", "");
        assert_eq!(r, "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: 15\r\n\r\n{\"status\":\"ok\"}");
        assert_eq!(badan(&kirim(&t, "GET /barang", "")), "[]");
    }
    "Buat & ambil" => {
        let t = Toko::baru();
        let r = kirim(&t, "POST /barang", r#"{"nama":" Kopi ","harga":50000}"#);
        assert_eq!(status(&r), 201); assert!(r.starts_with("HTTP/1.1 201 Created\r\n"));
        assert_eq!(badan(&r), r#"{"id":1,"nama":"Kopi","harga":50000,"stok":0}"#);
        kirim(&t, "POST /barang", r#"{"nama":"Teh","harga":10000,"stok":4}"#);
        assert_eq!(badan(&kirim(&t, "GET /barang/2", "")), r#"{"id":2,"nama":"Teh","harga":10000,"stok":4}"#);
        assert_eq!(badan(&kirim(&t, "GET /barang?page=1", "")).matches("\"id\"").count(), 2);
    }
    "Hapus" => {
        let t = Toko::baru();
        kirim(&t, "POST /barang", r#"{"nama":"Kopi","harga":1}"#);
        assert_eq!(kirim(&t, "DELETE /barang/1", ""), "HTTP/1.1 204 No Content\r\nContent-Length: 0\r\n\r\n");
        let r = kirim(&t, "DELETE /barang/1", "");
        assert_eq!(status(&r), 404); assert_eq!(badan(&r), r#"{"error":"barang tidak ditemukan"}"#);
        assert_eq!(status(&kirim(&t, "GET /barang/1", "")), 404);
    }
    "Kode error" => {
        let t = Toko::baru();
        assert_eq!(badan(&kirim(&t, "GET /barang/abc", "")), r#"{"error":"id tidak valid"}"#);
        let r = kirim(&t, "PUT /barang", ""); assert_eq!(status(&r), 405); assert_eq!(badan(&r), r#"{"error":"metode tidak diizinkan"}"#);
        assert_eq!(badan(&kirim(&t, "GET /pelanggan", "")), r#"{"error":"tidak ditemukan"}"#);
        assert_eq!(badan(&tangani(&t, "GET /\r\n\r\n")), r#"{"error":"baris permintaan rusak"}"#);
        assert_eq!(status(&tangani(&t, "TERBANG / HTTP/1.1\r\n\r\n")), 400);
    }
    "Validasi body" => {
        let t = Toko::baru();
        assert_eq!(badan(&kirim(&t, "POST /barang", r#"{"nama":"","harga":5}"#)), r#"{"error":"nama wajib diisi"}"#);
        assert_eq!(badan(&kirim(&t, "POST /barang", r#"{"nama":"A","harga":0}"#)), r#"{"error":"harga harus lebih dari 0"}"#);
        let r = kirim(&t, "POST /barang", "{rusak");
        assert_eq!(status(&r), 400); assert!(badan(&r).starts_with(r#"{"error":"JSON tidak valid: "#));
        assert_eq!(badan(&kirim(&t, "GET /barang", "")), "[]");
    }
}`,
  },
]);
