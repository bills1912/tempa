/** Modul Belajar Rust — Level 5 (Industri), modul 2: Rust untuk pengembangan web. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, ringkasan, tujuan } from './penjelasan/bantu.ts';
import { isi } from './rust-sumber.ts';
import { taskFn } from './rust-l1-fungsi.ts';
import { modulTask, type Task } from './tipe.ts';

const M1: BlokMateri[] = [
  ...tujuan('Memahami anatomi request HTTP: request line, header, body.', 'Mem-parse request mentah menjadi struct dengan alat string Rust.'),
  ...isi('rs-601-permintaan'),
  ...ringkasan('Request line: `METHOD PATH VERSI`.', 'Header `Nama: nilai`, nama tidak peka huruf besar-kecil.', 'Baris kosong memisahkan header dan body.', 'Query string `?a=1&b=2` setelah path.'),
];

const T1: Task[] = [
  taskFn({
    id: 'rs-l5w-1-1', title: 'Request line', minutes: 8,
    brief: ['Lengkapi `request_line(baris: &str) -> Option<(String, String)>`: (method, path) dari `"GET /produk HTTP/1.1"`. None bila bukan tiga bagian.'],
    hints: ['`let mut b = baris.split_whitespace();` lalu tiga `next()?` dan pastikan tidak ada keempat.'],
    starter: R`fn request_line(baris: &str) -> Option<(String, String)> {
    None
}`,
    ref: R`fn request_line(baris: &str) -> Option<(String, String)> {
    let mut b = baris.split_whitespace();
    let method = b.next()?;
    let path = b.next()?;
    b.next()?;
    if b.next().is_some() {
        return None;
    }
    Some((method.to_string(), path.to_string()))
}`,
    tests: R`tes! {
    "GET" => { assert_eq!(request_line("GET /produk HTTP/1.1"), Some((String::from("GET"), String::from("/produk")))); }
    "Rusak" => { assert_eq!(request_line("GET /x"), None); assert_eq!(request_line("A B C D"), None); }
}`,
    panduan: ['Tiga bagian dipisah spasi.'],
  }),
  taskFn({
    id: 'rs-l5w-1-2', title: 'Header',
    brief: ['Lengkapi `ambil_header(req: &str, nama: &str) -> Option<String>`: nilai header (nama tidak peka huruf besar-kecil, nilai di-trim). Berhenti di baris kosong.'],
    hints: ['`for b in req.lines().skip(1) { if b.is_empty() { break; } ... }`', '`k.eq_ignore_ascii_case(nama)`'],
    starter: R`fn ambil_header(req: &str, nama: &str) -> Option<String> {
    None
}`,
    ref: R`fn ambil_header(req: &str, nama: &str) -> Option<String> {
    for b in req.lines().skip(1) {
        if b.is_empty() {
            break;
        }
        if let Some((k, v)) = b.split_once(':') {
            if k.trim().eq_ignore_ascii_case(nama) {
                return Some(v.trim().to_string());
            }
        }
    }
    None
}`,
    tests: R`tes! {
    "Ada" => { let r = "GET / HTTP/1.1\r\nHost: tempa.id\r\nContent-Type: text/plain\r\n\r\nisi: bukan header"; assert_eq!(ambil_header(r, "content-type"), Some(String::from("text/plain"))); }
    "Body bukan header" => { let r = "GET / HTTP/1.1\nHost: a\n\nisi: x"; assert_eq!(ambil_header(r, "isi"), None); }
}`,
    panduan: ['`lines()` juga memotong `\\r\\n`.'],
  }),
  taskFn({
    id: 'rs-l5w-1-3', title: 'Query string',
    brief: ['Lengkapi `query(path: &str) -> Vec<(String, String)>`: pasangan dari `"/cari?kata=kopi&hal=2"`. Tanpa `?` → kosong; pasangan tanpa `=` → nilai kosong.'],
    hints: ['`let Some((_, q)) = path.split_once(\'?\') else { return Vec::new(); };`'],
    starter: R`fn query(path: &str) -> Vec<(String, String)> {
    Vec::new()
}`,
    ref: R`fn query(path: &str) -> Vec<(String, String)> {
    let Some((_, q)) = path.split_once('?') else {
        return Vec::new();
    };
    q.split('&')
        .filter(|p| !p.is_empty())
        .map(|p| match p.split_once('=') {
            Some((k, v)) => (k.to_string(), v.to_string()),
            None => (p.to_string(), String::new()),
        })
        .collect()
}`,
    tests: R`tes! {
    "Dua" => { assert_eq!(query("/cari?kata=kopi&hal=2"), vec![(String::from("kata"), String::from("kopi")), (String::from("hal"), String::from("2"))]); }
    "Tanpa nilai" => { assert_eq!(query("/x?debug"), vec![(String::from("debug"), String::new())]); }
    "Tanpa query" => { assert!(query("/x").is_empty()); }
}`,
    panduan: ['let-else untuk kasus tanpa query.'],
  }),
  taskFn({
    id: 'rs-l5w-1-4', title: 'Body',
    brief: ['Lengkapi `body(req: &str) -> &str`: bagian setelah baris kosong pertama (`"\\r\\n\\r\\n"` atau `"\\n\\n"`), atau `""`.'],
    hints: ['`if let Some((_, b)) = req.split_once("\\r\\n\\r\\n") { return b; }`'],
    starter: R`fn body(req: &str) -> &str {
    req
}`,
    ref: R`fn body(req: &str) -> &str {
    if let Some((_, b)) = req.split_once("\r\n\r\n") {
        return b;
    }
    if let Some((_, b)) = req.split_once("\n\n") {
        return b;
    }
    ""
}`,
    tests: R`tes! {
    "CRLF" => { assert_eq!(body("POST / HTTP/1.1\r\nA: b\r\n\r\n{\"x\":1}"), "{\"x\":1}"); }
    "LF" => { assert_eq!(body("POST /\n\nhalo"), "halo"); }
    "Tanpa body" => { assert_eq!(body("GET / HTTP/1.1"), ""); }
}`,
    panduan: ['Mengembalikan slice tanpa menyalin.'],
  }),
  taskFn({
    id: 'rs-l5w-1-5', title: 'Struct Request',
    brief: ['`struct Request { method: String, path: String, body: String }` dengan `parse(teks: &str) -> Result<Request, String>`: `"request kosong"` atau `"request line rusak"`.'],
    hints: ['Ambil baris pertama dengan `lines().next()`.'],
    starter: R`struct Request {
    method: String,
    path: String,
    body: String,
}`,
    ref: R`struct Request {
    method: String,
    path: String,
    body: String,
}

impl Request {
    fn parse(teks: &str) -> Result<Request, String> {
        let pertama = teks.lines().next().ok_or("request kosong")?;
        let mut b = pertama.split_whitespace();
        let (Some(method), Some(path), Some(_)) = (b.next(), b.next(), b.next()) else {
            return Err(String::from("request line rusak"));
        };
        let body = teks
            .split_once("\r\n\r\n")
            .or_else(|| teks.split_once("\n\n"))
            .map(|(_, x)| x)
            .unwrap_or("");
        Ok(Request {
            method: method.to_string(),
            path: path.to_string(),
            body: body.to_string(),
        })
    }
}`,
    tests: R`tes! {
    "POST" => { let r = Request::parse("POST /produk HTTP/1.1\nA: b\n\nisi").unwrap(); assert_eq!((r.method.as_str(), r.path.as_str(), r.body.as_str()), ("POST", "/produk", "isi")); }
    "Kosong" => { assert_eq!(Request::parse("").err(), Some(String::from("request kosong"))); }
    "Rusak" => { assert_eq!(Request::parse("GET").err(), Some(String::from("request line rusak"))); }
}`,
    panduan: ['`ok_or("...")?` dengan `&str` otomatis menjadi String lewat From.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Mencocokkan path dengan slice pattern.', 'Mengambil parameter dari path seperti `/produk/42`.'),
  ...isi('rs-602-rute'),
  ...ringkasan('Pecah path: `path.trim_matches(\'/\').split(\'/\').collect::<Vec<_>>()`.', '`match (method, segmen.as_slice()) { ("GET", ["produk", id]) => ... }`.', 'Rute tidak dikenal → 404.'),
];

const T2: Task[] = [
  taskFn({
    id: 'rs-l5w-2-1', title: 'Segmen path', minutes: 6,
    brief: ['Lengkapi `segmen(path: &str) -> Vec<&str>`: `"/produk/42/"` → `["produk", "42"]`; query diabaikan; `"/"` → kosong.'],
    hints: ['Buang query dulu: `path.split(\'?\').next().unwrap_or("")`.'],
    starter: R`fn segmen(path: &str) -> Vec<&str> {
    Vec::new()
}`,
    ref: R`fn segmen(path: &str) -> Vec<&str> {
    path.split('?')
        .next()
        .unwrap_or("")
        .split('/')
        .filter(|s| !s.is_empty())
        .collect()
}`,
    tests: R`tes! {
    "Biasa" => { assert_eq!(segmen("/produk/42/"), vec!["produk", "42"]); }
    "Query" => { assert_eq!(segmen("/cari?q=a/b"), vec!["cari"]); }
    "Akar" => { assert!(segmen("/").is_empty()); }
}`,
    panduan: ['Saring segmen kosong.'],
  }),
  taskFn({
    id: 'rs-l5w-2-2', title: 'Router enum',
    brief: ['`enum Rute { Beranda, DaftarProduk, Produk(u32), TidakAda }` (Debug, PartialEq). Lengkapi `rute(method: &str, path: &str) -> Rute` untuk GET `/`, `/produk`, `/produk/<id>`.'],
    hints: ['`match (method, s.as_slice()) { ("GET", []) => ..., ("GET", ["produk", id]) => ... }`'],
    starter: R`#[derive(Debug, PartialEq)]
enum Rute {
    Beranda,
    DaftarProduk,
    Produk(u32),
    TidakAda,
}

fn rute(method: &str, path: &str) -> Rute {
    Rute::TidakAda
}`,
    ref: R`#[derive(Debug, PartialEq)]
enum Rute {
    Beranda,
    DaftarProduk,
    Produk(u32),
    TidakAda,
}

fn rute(method: &str, path: &str) -> Rute {
    let s: Vec<&str> = path.split('/').filter(|x| !x.is_empty()).collect();
    match (method, s.as_slice()) {
        ("GET", []) => Rute::Beranda,
        ("GET", ["produk"]) => Rute::DaftarProduk,
        ("GET", ["produk", id]) => match id.parse() {
            Ok(n) => Rute::Produk(n),
            Err(_) => Rute::TidakAda,
        },
        _ => Rute::TidakAda,
    }
}`,
    tests: R`tes! {
    "Beranda" => { assert_eq!(rute("GET", "/"), Rute::Beranda); }
    "Daftar" => { assert_eq!(rute("GET", "/produk"), Rute::DaftarProduk); }
    "Produk" => { assert_eq!(rute("GET", "/produk/7"), Rute::Produk(7)); assert_eq!(rute("GET", "/produk/x"), Rute::TidakAda); }
    "Method lain" => { assert_eq!(rute("DELETE", "/produk"), Rute::TidakAda); }
}`,
    panduan: ['Slice pattern mencocokkan jumlah dan isi segmen.'],
  }),
  taskFn({
    id: 'rs-l5w-2-3', title: 'Method yang tidak diizinkan',
    brief: ['Lengkapi `status_rute(method: &str, path: &str) -> u16`: `/produk` menerima GET dan POST (200); method lain di path itu 405; path lain 404.'],
    hints: ['Cocokkan path dulu, lalu method.'],
    starter: R`fn status_rute(method: &str, path: &str) -> u16 {
    0
}`,
    ref: R`fn status_rute(method: &str, path: &str) -> u16 {
    let s: Vec<&str> = path.split('/').filter(|x| !x.is_empty()).collect();
    match (s.as_slice(), method) {
        (["produk"], "GET" | "POST") => 200,
        (["produk"], _) => 405,
        _ => 404,
    }
}`,
    tests: R`tes! {
    "200" => { assert_eq!(status_rute("POST", "/produk"), 200); }
    "405" => { assert_eq!(status_rute("PUT", "/produk/"), 405); }
    "404" => { assert_eq!(status_rute("GET", "/lain"), 404); }
}`,
    panduan: ['Pola `"GET" | "POST"` di dalam tuple.'],
  }),
  taskFn({
    id: 'rs-l5w-2-4', title: 'Rute bersarang',
    brief: ['Lengkapi `rute_wilayah(path: &str) -> Option<(u32, Option<u32>)>` untuk `/wilayah/<prov>` dan `/wilayah/<prov>/kab/<kab>`.'],
    hints: ['`["wilayah", p] => Some((p.parse().ok()?, None)),`'],
    starter: R`fn rute_wilayah(path: &str) -> Option<(u32, Option<u32>)> {
    None
}`,
    ref: R`fn rute_wilayah(path: &str) -> Option<(u32, Option<u32>)> {
    let s: Vec<&str> = path.split('/').filter(|x| !x.is_empty()).collect();
    match s.as_slice() {
        ["wilayah", p] => Some((p.parse().ok()?, None)),
        ["wilayah", p, "kab", k] => Some((p.parse().ok()?, Some(k.parse().ok()?))),
        _ => None,
    }
}`,
    tests: R`tes! {
    "Provinsi" => { assert_eq!(rute_wilayah("/wilayah/12"), Some((12, None))); }
    "Kabupaten" => { assert_eq!(rute_wilayah("/wilayah/12/kab/73"), Some((12, Some(73)))); }
    "Salah" => { assert_eq!(rute_wilayah("/wilayah/x"), None); assert_eq!(rute_wilayah("/wilayah/12/kota/73"), None); }
}`,
    panduan: ['Literal di pattern menyaring segmen tetap.'],
  }),
  taskFn({
    id: 'rs-l5w-2-5', title: 'Router dengan handler',
    brief: ['Lengkapi `tangani(method: &str, path: &str) -> (u16, String)`: GET `/halo/<nama>` → (200, `"Halo, <nama>!"`); GET `/jumlah/<a>/<b>` → (200, hasil); angka salah → (400, `"angka tidak valid"`); lainnya (404, `"tidak ditemukan"`).'],
    hints: ['Function bantu `jumlah(a: &str, b: &str) -> Result<i64, String>`.'],
    starter: R`fn tangani(method: &str, path: &str) -> (u16, String) {
    (0, String::new())
}`,
    ref: R`fn jumlah(a: &str, b: &str) -> Result<i64, String> {
    let x: i64 = a.parse().map_err(|_| String::from("angka tidak valid"))?;
    let y: i64 = b.parse().map_err(|_| String::from("angka tidak valid"))?;
    Ok(x + y)
}

fn tangani(method: &str, path: &str) -> (u16, String) {
    let s: Vec<&str> = path.split('/').filter(|x| !x.is_empty()).collect();
    match (method, s.as_slice()) {
        ("GET", ["halo", nama]) => (200, format!("Halo, {nama}!")),
        ("GET", ["jumlah", a, b]) => match jumlah(a, b) {
            Ok(n) => (200, n.to_string()),
            Err(e) => (400, e),
        },
        _ => (404, String::from("tidak ditemukan")),
    }
}`,
    tests: R`tes! {
    "Halo" => { assert_eq!(tangani("GET", "/halo/Ani"), (200, String::from("Halo, Ani!"))); }
    "Jumlah" => { assert_eq!(tangani("GET", "/jumlah/2/40"), (200, String::from("42"))); }
    "400" => { assert_eq!(tangani("GET", "/jumlah/2/x"), (400, String::from("angka tidak valid"))); }
    "404" => { assert_eq!(tangani("POST", "/halo/Ani").0, 404); }
}`,
    panduan: ['Router memilih handler; handler mengembalikan status + body.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Membangun response HTTP yang benar: status line, header, Content-Length, body.', 'Memakai builder pattern.'),
  ...isi('rs-603-respons'),
  ...ringkasan('`HTTP/1.1 200 OK\\r\\n` + header + `\\r\\n` + body.', 'Content-Length dalam byte (`body.len()`).', 'Builder: method yang mengambil `self` dan mengembalikan `Self` agar bisa dirangkai.'),
];

const T3: Task[] = [
  taskFn({
    id: 'rs-l5w-3-1', title: 'Teks status', minutes: 6,
    brief: ['Lengkapi `alasan(kode: u16) -> &\'static str`: 200 OK, 201 Created, 400 Bad Request, 404 Not Found, 405 Method Not Allowed, 500 Internal Server Error, lainnya `"Unknown"`.'],
    hints: ['`match kode { 200 => "OK", ... }`'],
    starter: R`fn alasan(kode: u16) -> &'static str {
    ""
}`,
    ref: R`fn alasan(kode: u16) -> &'static str {
    match kode {
        200 => "OK",
        201 => "Created",
        400 => "Bad Request",
        404 => "Not Found",
        405 => "Method Not Allowed",
        500 => "Internal Server Error",
        _ => "Unknown",
    }
}`,
    tests: R`tes! {
    "Kode" => { assert_eq!(alasan(201), "Created"); assert_eq!(alasan(405), "Method Not Allowed"); assert_eq!(alasan(999), "Unknown"); }
}`,
    panduan: ['Teks literal hidup selama program: `&\'static str`.'],
  }),
  taskFn({
    id: 'rs-l5w-3-2', title: 'Response sederhana',
    brief: ['Lengkapi `respons(kode: u16, body: &str) -> String`: `"HTTP/1.1 <kode> <alasan>\\r\\nContent-Length: <n>\\r\\n\\r\\n<body>"` dengan alasan 200 OK atau 404 Not Found (lainnya "Unknown").'],
    hints: ['`body.len()` = byte.'],
    starter: R`fn respons(kode: u16, body: &str) -> String {
    String::new()
}`,
    ref: R`fn respons(kode: u16, body: &str) -> String {
    let alasan = match kode {
        200 => "OK",
        404 => "Not Found",
        _ => "Unknown",
    };
    format!(
        "HTTP/1.1 {kode} {alasan}\r\nContent-Length: {}\r\n\r\n{body}",
        body.len()
    )
}`,
    tests: R`tes! {
    "200" => { assert_eq!(respons(200, "hai"), "HTTP/1.1 200 OK\r\nContent-Length: 3\r\n\r\nhai"); }
    "UTF-8" => { assert!(respons(404, "é").contains("Content-Length: 2\r\n")); }
}`,
    panduan: ['Content-Length dalam byte, bukan karakter.'],
  }),
  taskFn({
    id: 'rs-l5w-3-3', title: 'Builder',
    brief: ['`struct Respons { kode: u16, header: Vec<(String, String)>, body: String }` dengan `new(kode)`, `header(self, k, v) -> Self`, `body(self, b) -> Self`, `teks(&self) -> String` (header sesuai urutan, lalu Content-Length).'],
    hints: ['Method builder: `fn header(mut self, k: &str, v: &str) -> Self { self.header.push(...); self }`'],
    starter: R`struct Respons {
    kode: u16,
    header: Vec<(String, String)>,
    body: String,
}`,
    ref: R`struct Respons {
    kode: u16,
    header: Vec<(String, String)>,
    body: String,
}

impl Respons {
    fn new(kode: u16) -> Self {
        Respons {
            kode,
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

    fn teks(&self) -> String {
        let mut s = format!("HTTP/1.1 {}\r\n", self.kode);
        for (k, v) in &self.header {
            s.push_str(&format!("{k}: {v}\r\n"));
        }
        s.push_str(&format!(
            "Content-Length: {}\r\n\r\n{}",
            self.body.len(),
            self.body
        ));
        s
    }
}`,
    tests: R`tes! {
    "Rangkai" => {
        let r = Respons::new(201).header("Content-Type", "text/plain").body("ok");
        assert_eq!(r.teks(), "HTTP/1.1 201\r\nContent-Type: text/plain\r\nContent-Length: 2\r\n\r\nok");
    }
}`,
    panduan: ['`mut self` di parameter membuat self bisa diubah lalu dikembalikan.'],
  }),
  taskFn({
    id: 'rs-l5w-3-4', title: 'JSON manual',
    brief: ['Lengkapi `json_pesan(pesan: &str) -> String`: `{"pesan":"..."}` dengan escape `"` dan `\\`.'],
    hints: ['Telusuri karakter: `\'"\' => s.push_str("\\\\\\""),`'],
    starter: R`fn json_pesan(pesan: &str) -> String {
    String::new()
}`,
    ref: R`fn json_pesan(pesan: &str) -> String {
    let mut s = String::from("{\"pesan\":\"");
    for c in pesan.chars() {
        match c {
            '"' => s.push_str("\\\""),
            '\\' => s.push_str("\\\\"),
            _ => s.push(c),
        }
    }
    s.push_str("\"}");
    s
}`,
    tests: R`tes! {
    "Biasa" => { assert_eq!(json_pesan("halo"), "{\"pesan\":\"halo\"}"); }
    "Escape" => { assert_eq!(json_pesan("a\"b\\c"), "{\"pesan\":\"a\\\"b\\\\c\"}"); }
}`,
    panduan: ['Inilah alasan memakai serde di materi berikutnya: escape manual mudah salah.'],
  }),
  taskFn({
    id: 'rs-l5w-3-5', title: 'Respons error yang konsisten',
    brief: ['Lengkapi `error_json(kode: u16, pesan: &str) -> String`: response lengkap dengan header `Content-Type: application/json` dan body `{"error":"<pesan>","kode":<kode>}` (pesan tanpa karakter khusus).'],
    hints: ['Susun body dulu, lalu hitung panjangnya.'],
    starter: R`fn error_json(kode: u16, pesan: &str) -> String {
    String::new()
}`,
    ref: R`fn error_json(kode: u16, pesan: &str) -> String {
    let body = format!("{{\"error\":\"{pesan}\",\"kode\":{kode}}}");
    format!(
        "HTTP/1.1 {kode}\r\nContent-Type: application/json\r\nContent-Length: {}\r\n\r\n{body}",
        body.len()
    )
}`,
    tests: R`tes! {
    "404" => { assert_eq!(error_json(404, "tidak ada"), "HTTP/1.1 404\r\nContent-Type: application/json\r\nContent-Length: 32\r\n\r\n{\"error\":\"tidak ada\",\"kode\":404}"); }
}`,
    panduan: ['`{{` dan `}}` di format string menghasilkan kurung kurawal literal.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Mengubah struct ke JSON dan sebaliknya dengan serde.', 'Memakai atribut serde: `default`, `rename`, `skip_serializing_if`.', 'Memisahkan struct input dan output.'),
  ...isi('rs-604-serde'),
  ...ringkasan('`#[derive(Serialize, Deserialize)]`.', '`serde_json::to_string(&x)` dan `serde_json::from_str::<T>(s)`.', 'Error JSON ditangani seperti Result lain.'),
];

const T4: Task[] = [
  taskFn({
    id: 'rs-l5w-4-1', title: 'Serialize', minutes: 8,
    brief: ['`#[derive(Serialize)] struct Produk { id: u32, nama: String, harga: u64 }`. Lengkapi `ke_json(p: &Produk) -> String`.'],
    hints: ['`serde_json::to_string(p).unwrap()`'],
    starter: R`use serde::Serialize;

#[derive(Serialize)]
struct Produk {
    id: u32,
    nama: String,
    harga: u64,
}

fn ke_json(p: &Produk) -> String {
    String::new()
}`,
    ref: R`use serde::Serialize;

#[derive(Serialize)]
struct Produk {
    id: u32,
    nama: String,
    harga: u64,
}

fn ke_json(p: &Produk) -> String {
    serde_json::to_string(p).unwrap()
}`,
    tests: R`tes! {
    "JSON" => { assert_eq!(ke_json(&Produk { id: 1, nama: String::from("Kopi"), harga: 18000 }), "{\"id\":1,\"nama\":\"Kopi\",\"harga\":18000}"); }
}`,
    panduan: ['Urutan field JSON mengikuti urutan field struct.'],
  }),
  taskFn({
    id: 'rs-l5w-4-2', title: 'Deserialize dengan error',
    brief: ['`#[derive(Deserialize, Debug, PartialEq)] struct Input { nama: String, jumlah: u32 }`. Lengkapi `baca(json: &str) -> Result<Input, String>` dengan pesan `"JSON tidak valid"`.'],
    hints: ['`serde_json::from_str(json).map_err(|_| String::from("JSON tidak valid"))`'],
    starter: R`use serde::Deserialize;

#[derive(Deserialize, Debug, PartialEq)]
struct Input {
    nama: String,
    jumlah: u32,
}

fn baca(json: &str) -> Result<Input, String> {
    Err(String::new())
}`,
    ref: R`use serde::Deserialize;

#[derive(Deserialize, Debug, PartialEq)]
struct Input {
    nama: String,
    jumlah: u32,
}

fn baca(json: &str) -> Result<Input, String> {
    serde_json::from_str(json).map_err(|_| String::from("JSON tidak valid"))
}`,
    tests: R`tes! {
    "Valid" => { assert_eq!(baca("{\"nama\":\"teh\",\"jumlah\":2}"), Ok(Input { nama: String::from("teh"), jumlah: 2 })); }
    "Type salah" => { assert_eq!(baca("{\"nama\":\"teh\",\"jumlah\":-1}"), Err(String::from("JSON tidak valid"))); }
    "Rusak" => { assert!(baca("{").is_err()); }
}`,
    panduan: ['Validasi type terjadi otomatis saat deserialize.'],
  }),
  taskFn({
    id: 'rs-l5w-4-3', title: 'Atribut serde',
    brief: ['`struct Filter { kata: String, #[serde(default)] halaman: u32, #[serde(rename = "per_halaman", default = "dua_puluh")] batas: u32 }` dengan function `dua_puluh() -> u32`. Lengkapi `baca_filter(json: &str) -> Option<Filter>`.'],
    hints: ['`serde_json::from_str(json).ok()`'],
    starter: R`use serde::Deserialize;

fn baca_filter(json: &str) -> Option<u32> {
    None
}`,
    ref: R`use serde::Deserialize;

fn dua_puluh() -> u32 {
    20
}

#[derive(Deserialize)]
struct Filter {
    kata: String,
    #[serde(default)]
    halaman: u32,
    #[serde(rename = "per_halaman", default = "dua_puluh")]
    batas: u32,
}

fn baca_filter(json: &str) -> Option<Filter> {
    serde_json::from_str(json).ok()
}`,
    tests: R`tes! {
    "Default" => { let f = baca_filter("{\"kata\":\"kopi\"}").unwrap(); assert_eq!((f.kata.as_str(), f.halaman, f.batas), ("kopi", 0, 20)); }
    "Rename" => { let f = baca_filter("{\"kata\":\"a\",\"halaman\":2,\"per_halaman\":5}").unwrap(); assert_eq!((f.halaman, f.batas), (2, 5)); }
}`,
    panduan: ['`default = "nama_fn"` memanggil function untuk nilai bawaan.'],
  }),
  taskFn({
    id: 'rs-l5w-4-4', title: 'Field opsional di output',
    brief: ['`#[derive(Serialize)] struct Profil { nama: String, #[serde(skip_serializing_if = "Option::is_none")] telepon: Option<String> }`. Lengkapi `profil_json(nama: &str, telepon: Option<&str>) -> String`.'],
    hints: ['`telepon.map(str::to_string)`'],
    starter: R`use serde::Serialize;

fn profil_json(nama: &str, telepon: Option<&str>) -> String {
    String::new()
}`,
    ref: R`use serde::Serialize;

#[derive(Serialize)]
struct Profil {
    nama: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    telepon: Option<String>,
}

fn profil_json(nama: &str, telepon: Option<&str>) -> String {
    let p = Profil {
        nama: nama.to_string(),
        telepon: telepon.map(str::to_string),
    };
    serde_json::to_string(&p).unwrap()
}`,
    tests: R`tes! {
    "Ada" => { assert_eq!(profil_json("Ani", Some("0812")), "{\"nama\":\"Ani\",\"telepon\":\"0812\"}"); }
    "Tidak ada" => { assert_eq!(profil_json("Budi", None), "{\"nama\":\"Budi\"}"); }
}`,
    panduan: ['Tanpa atribut, None ditulis `null`.'],
  }),
  taskFn({
    id: 'rs-l5w-4-5', title: 'Input → validasi → output',
    brief: ['Input `{nama, harga}` (Deserialize), output `{id, nama, harga, harga_ppn}` (Serialize, harga_ppn = harga × 111 / 100). Lengkapi `buat_produk(id: u32, json: &str) -> Result<String, String>`: nama kosong → `"nama wajib"`, harga 0 → `"harga wajib"`, JSON salah → `"JSON tidak valid"`.'],
    hints: ['Dua struct berbeda: input tidak boleh menentukan id.'],
    starter: R`fn buat_produk(id: u32, json: &str) -> Result<String, String> {
    Err(String::new())
}`,
    ref: R`use serde::{Deserialize, Serialize};

#[derive(Deserialize)]
struct Masuk {
    nama: String,
    harga: u64,
}

#[derive(Serialize)]
struct Keluar {
    id: u32,
    nama: String,
    harga: u64,
    harga_ppn: u64,
}

fn buat_produk(id: u32, json: &str) -> Result<String, String> {
    let m: Masuk = serde_json::from_str(json).map_err(|_| String::from("JSON tidak valid"))?;
    let nama = m.nama.trim().to_string();
    if nama.is_empty() {
        return Err(String::from("nama wajib"));
    }
    if m.harga == 0 {
        return Err(String::from("harga wajib"));
    }
    let k = Keluar {
        id,
        nama,
        harga: m.harga,
        harga_ppn: m.harga * 111 / 100,
    };
    serde_json::to_string(&k).map_err(|e| e.to_string())
}`,
    tests: R`tes! {
    "Valid" => { assert_eq!(buat_produk(3, "{\"nama\":\" Kopi \",\"harga\":10000}"), Ok(String::from("{\"id\":3,\"nama\":\"Kopi\",\"harga\":10000,\"harga_ppn\":11100}"))); }
    "Nama" => { assert_eq!(buat_produk(1, "{\"nama\":\" \",\"harga\":1}"), Err(String::from("nama wajib"))); }
    "Harga" => { assert_eq!(buat_produk(1, "{\"nama\":\"a\",\"harga\":0}"), Err(String::from("harga wajib"))); }
    "JSON" => { assert_eq!(buat_produk(1, "x"), Err(String::from("JSON tidak valid"))); }
}`,
    panduan: ['Struct input vs output memisahkan apa yang boleh dikirim client.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Menyimpan state bersama yang aman antar-thread di server.', 'Menyatukan parsing, routing, JSON, dan state dalam mini REST API.'),
  ...isi('rs-605-state'),
  ...isi('rs-606-tugas-api'),
  ...ringkasan('State server: `Arc<Mutex<...>>` atau `RwLock`.', 'Satu request: parse → route → handler → response.', 'Versi produksi: axum + tokio + serde.'),
];

const STORE = R`use std::collections::BTreeMap;
use std::sync::{Arc, Mutex};

#[derive(Clone)]
struct Toko {
    data: Arc<Mutex<BTreeMap<u32, String>>>,
    berikut: Arc<Mutex<u32>>,
}`;

const T5: Task[] = [
  taskFn({
    id: 'rs-l5w-5-1', title: 'State bersama', minutes: 10,
    brief: ['`Toko` sudah ada. Lengkapi `new() -> Self` (id mulai 1), `tambah(&self, nama: &str) -> u32`, dan `ambil(&self, id: u32) -> Option<String>`.'],
    hints: ['`let mut n = self.berikut.lock().unwrap(); let id = *n; *n += 1;`'],
    starter: STORE,
    ref: STORE + R`

impl Toko {
    fn new() -> Self {
        Toko {
            data: Arc::new(Mutex::new(BTreeMap::new())),
            berikut: Arc::new(Mutex::new(1)),
        }
    }

    fn tambah(&self, nama: &str) -> u32 {
        let mut n = self.berikut.lock().unwrap();
        let id = *n;
        *n += 1;
        self.data.lock().unwrap().insert(id, nama.to_string());
        id
    }

    fn ambil(&self, id: u32) -> Option<String> {
        self.data.lock().unwrap().get(&id).cloned()
    }
}`,
    tests: R`tes! {
    "Tambah" => { let t = Toko::new(); assert_eq!(t.tambah("kopi"), 1); assert_eq!(t.tambah("teh"), 2); assert_eq!(t.ambil(2), Some(String::from("teh"))); assert_eq!(t.ambil(9), None); }
    "Antar thread" => {
        let t = Toko::new();
        std::thread::scope(|s| { for _ in 0..4 { let t = t.clone(); s.spawn(move || { for _ in 0..25 { t.tambah("x"); } }); } });
        assert_eq!(t.data.lock().unwrap().len(), 100);
    }
}`,
    panduan: ['Clone Toko = clone Arc, data tetap satu.'],
  }),
  taskFn({
    id: 'rs-l5w-5-2', title: 'Hapus & daftar',
    brief: ['Tambahkan `hapus(&self, id: u32) -> bool` dan `daftar(&self) -> Vec<(u32, String)>` (terurut id) pada `Toko`.'],
    hints: ['`self.data.lock().unwrap().remove(&id).is_some()`'],
    starter: STORE,
    ref: STORE + R`

impl Toko {
    fn new() -> Self {
        Toko {
            data: Arc::new(Mutex::new(BTreeMap::new())),
            berikut: Arc::new(Mutex::new(1)),
        }
    }

    fn tambah(&self, nama: &str) -> u32 {
        let mut n = self.berikut.lock().unwrap();
        let id = *n;
        *n += 1;
        self.data.lock().unwrap().insert(id, nama.to_string());
        id
    }

    fn hapus(&self, id: u32) -> bool {
        self.data.lock().unwrap().remove(&id).is_some()
    }

    fn daftar(&self) -> Vec<(u32, String)> {
        self.data
            .lock()
            .unwrap()
            .iter()
            .map(|(k, v)| (*k, v.clone()))
            .collect()
    }
}`,
    tests: R`tes! {
    "Hapus" => { let t = Toko::new(); t.tambah("a"); t.tambah("b"); assert!(t.hapus(1)); assert!(!t.hapus(1)); assert_eq!(t.daftar(), vec![(2, String::from("b"))]); }
}`,
    panduan: ['BTreeMap menjaga urutan id.'],
  }),
  taskFn({
    id: 'rs-l5w-5-3', title: 'Handler JSON',
    brief: ['Lengkapi `handler_daftar(data: &[(u32, &str)]) -> String`: JSON array `[{"id":1,"nama":"kopi"}, ...]` dengan serde.'],
    hints: ['`#[derive(Serialize)] struct Item<\'a> { id: u32, nama: &\'a str }`'],
    starter: R`fn handler_daftar(data: &[(u32, &str)]) -> String {
    String::new()
}`,
    ref: R`use serde::Serialize;

#[derive(Serialize)]
struct Item<'a> {
    id: u32,
    nama: &'a str,
}

fn handler_daftar(data: &[(u32, &str)]) -> String {
    let v: Vec<Item> = data
        .iter()
        .map(|(id, nama)| Item { id: *id, nama })
        .collect();
    serde_json::to_string(&v).unwrap()
}`,
    tests: R`tes! {
    "Dua" => { assert_eq!(handler_daftar(&[(1, "kopi"), (2, "teh")]), "[{\"id\":1,\"nama\":\"kopi\"},{\"id\":2,\"nama\":\"teh\"}]"); }
    "Kosong" => { assert_eq!(handler_daftar(&[]), "[]"); }
}`,
    panduan: ['Serde juga bisa serialize struct yang meminjam.'],
  }),
  taskFn({
    id: 'rs-l5w-5-4', title: 'Satu siklus request',
    brief: ['Lengkapi `layani(req: &str) -> String`: parse request line; `GET /sehat` → `"HTTP/1.1 200 OK\\r\\nContent-Length: 2\\r\\n\\r\\nok"`; selain itu 404 dengan body `"tidak ditemukan"`; request line rusak → 400 dengan body `"request rusak"`.'],
    hints: ['Function bantu `respons(kode, alasan, body)`.'],
    starter: R`fn layani(req: &str) -> String {
    String::new()
}`,
    ref: R`fn respons(kode: u16, alasan: &str, body: &str) -> String {
    format!(
        "HTTP/1.1 {kode} {alasan}\r\nContent-Length: {}\r\n\r\n{body}",
        body.len()
    )
}

fn layani(req: &str) -> String {
    let baris = req.lines().next().unwrap_or("");
    let mut b = baris.split_whitespace();
    let (Some(method), Some(path), Some(_)) = (b.next(), b.next(), b.next()) else {
        return respons(400, "Bad Request", "request rusak");
    };
    match (method, path) {
        ("GET", "/sehat") => respons(200, "OK", "ok"),
        _ => respons(404, "Not Found", "tidak ditemukan"),
    }
}`,
    tests: R`tes! {
    "Sehat" => { assert_eq!(layani("GET /sehat HTTP/1.1\r\n\r\n"), "HTTP/1.1 200 OK\r\nContent-Length: 2\r\n\r\nok"); }
    "404" => { assert!(layani("GET /x HTTP/1.1").starts_with("HTTP/1.1 404 Not Found")); }
    "400" => { assert!(layani("halo").starts_with("HTTP/1.1 400 Bad Request")); }
}`,
    panduan: ['Parse → route → response.'],
  }),
  taskFn({
    id: 'rs-l5w-5-5', title: 'Tugas modul: mini REST API toko', minutes: 60, tugas: true,
    kasus: 'Bangun inti REST API toko: daftar, lihat, tambah, dan hapus produk, dengan state aman antar-thread dan JSON lewat serde.',
    brief: [
      '`struct Api { produk: Arc<Mutex<BTreeMap<u32, Produk>>>, berikut: Arc<Mutex<u32>> }` dengan `Produk { id: u32, nama: String, harga: u64 }` (Serialize, Clone).',
      '`Api::new()` dan `Api::tangani(&self, method: &str, path: &str, body: &str) -> (u16, String)`:',
      'GET `/produk` → 200 + JSON array; GET `/produk/<id>` → 200 + JSON produk atau 404 `{"error":"produk tidak ada"}`; POST `/produk` dengan body `{"nama":..,"harga":..}` → 201 + JSON produk baru (nama kosong atau harga 0 → 400 `{"error":"input tidak valid"}`, JSON rusak juga 400); DELETE `/produk/<id>` → 204 dengan body kosong atau 404; lainnya 404 `{"error":"rute tidak ada"}`.',
    ],
    hints: ['Router dengan slice pattern atas segmen path.', 'Function bantu `galat(kode, pesan) -> (u16, String)`.', 'Struct input terpisah untuk POST.'],
    starter: R`fn main() {}`,
    ref: R`use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::sync::{Arc, Mutex};

#[derive(Serialize, Clone)]
struct Produk {
    id: u32,
    nama: String,
    harga: u64,
}

#[derive(Deserialize)]
struct Masuk {
    nama: String,
    harga: u64,
}

#[derive(Clone)]
struct Api {
    produk: Arc<Mutex<BTreeMap<u32, Produk>>>,
    berikut: Arc<Mutex<u32>>,
}

fn galat(kode: u16, pesan: &str) -> (u16, String) {
    (kode, format!("{{\"error\":\"{pesan}\"}}"))
}

impl Api {
    fn new() -> Self {
        Api {
            produk: Arc::new(Mutex::new(BTreeMap::new())),
            berikut: Arc::new(Mutex::new(1)),
        }
    }

    fn tangani(&self, method: &str, path: &str, body: &str) -> (u16, String) {
        let s: Vec<&str> = path.split('/').filter(|x| !x.is_empty()).collect();
        match (method, s.as_slice()) {
            ("GET", ["produk"]) => {
                let p = self.produk.lock().unwrap();
                let v: Vec<&Produk> = p.values().collect();
                (200, serde_json::to_string(&v).unwrap())
            }
            ("GET", ["produk", id]) => {
                let Ok(id) = id.parse::<u32>() else {
                    return galat(404, "produk tidak ada");
                };
                match self.produk.lock().unwrap().get(&id) {
                    Some(p) => (200, serde_json::to_string(p).unwrap()),
                    None => galat(404, "produk tidak ada"),
                }
            }
            ("POST", ["produk"]) => {
                let Ok(m) = serde_json::from_str::<Masuk>(body) else {
                    return galat(400, "input tidak valid");
                };
                let nama = m.nama.trim().to_string();
                if nama.is_empty() || m.harga == 0 {
                    return galat(400, "input tidak valid");
                }
                let mut n = self.berikut.lock().unwrap();
                let p = Produk {
                    id: *n,
                    nama,
                    harga: m.harga,
                };
                *n += 1;
                self.produk.lock().unwrap().insert(p.id, p.clone());
                (201, serde_json::to_string(&p).unwrap())
            }
            ("DELETE", ["produk", id]) => {
                let dihapus = id
                    .parse::<u32>()
                    .ok()
                    .and_then(|id| self.produk.lock().unwrap().remove(&id));
                match dihapus {
                    Some(_) => (204, String::new()),
                    None => galat(404, "produk tidak ada"),
                }
            }
            _ => galat(404, "rute tidak ada"),
        }
    }
}`,
    tests: R`tes! {
    "Alur" => {
        let a = Api::new();
        assert_eq!(a.tangani("POST", "/produk", "{\"nama\":\"Kopi\",\"harga\":18000}"), (201, String::from("{\"id\":1,\"nama\":\"Kopi\",\"harga\":18000}")));
        a.tangani("POST", "/produk", "{\"nama\":\"Teh\",\"harga\":5000}");
        assert_eq!(a.tangani("GET", "/produk/2", ""), (200, String::from("{\"id\":2,\"nama\":\"Teh\",\"harga\":5000}")));
        assert_eq!(a.tangani("GET", "/produk", "").1, "[{\"id\":1,\"nama\":\"Kopi\",\"harga\":18000},{\"id\":2,\"nama\":\"Teh\",\"harga\":5000}]");
        assert_eq!(a.tangani("DELETE", "/produk/1", ""), (204, String::new()));
        assert_eq!(a.tangani("DELETE", "/produk/1", "").0, 404);
    }
    "Validasi" => {
        let a = Api::new();
        assert_eq!(a.tangani("POST", "/produk", "{\"nama\":\" \",\"harga\":1}"), (400, String::from("{\"error\":\"input tidak valid\"}")));
        assert_eq!(a.tangani("POST", "/produk", "rusak").0, 400);
        assert_eq!(a.tangani("GET", "/produk/9", ""), (404, String::from("{\"error\":\"produk tidak ada\"}")));
        assert_eq!(a.tangani("PUT", "/produk", ""), (404, String::from("{\"error\":\"rute tidak ada\"}")));
    }
    "Paralel" => {
        let a = Api::new();
        std::thread::scope(|s| { for _ in 0..4 { let a = a.clone(); s.spawn(move || { for _ in 0..10 { a.tangani("POST", "/produk", "{\"nama\":\"x\",\"harga\":1}"); } }); } });
        assert_eq!(a.produk.lock().unwrap().len(), 40);
    }
}`,
    panduan: ['Mulai dari GET daftar, lalu GET satu, POST, DELETE.', 'Uji setiap rute di `fn main` dengan `println!` sebelum menjalankan test.', 'Versi produksinya di materi: axum + tokio.'],
  }),
];

export const RS_L5_WEB = modulTask({
  id: 'rs-web-dasar', bahasa: 'rust', level: 5, track: 'fondasi',
  judul: 'Rust untuk pengembangan web',
  ringkas: 'Backend web dari prinsip dasar: parsing request HTTP, routing dengan slice pattern, response dan builder, JSON dengan serde, state bersama, ditutup mini REST API. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Request line HTTP berisi…', opsi: ['Header dan body sekaligus', 'Method, path, dan versi', 'Hanya path tanpa method', 'Status dan alasan'], jawab: 1, alasan: 'Contoh: `GET /produk HTTP/1.1`.' },
    { tanya: 'Apa yang memisahkan header dan body?', opsi: ['Titik koma di akhir header', 'Satu baris kosong', 'Kata kunci BODY', 'Tanda kurung kurawal'], jawab: 1, alasan: '`\\r\\n\\r\\n`.' },
    { tanya: 'Nama header HTTP bersifat…', opsi: ['Peka huruf besar-kecil', 'Tidak peka huruf besar-kecil', 'Selalu huruf besar', 'Bebas spasi di tengah'], jawab: 1, alasan: '`Content-Type` dan `content-type` sama.' },
    { tanya: 'Content-Length dihitung dalam…', opsi: ['karakter Unicode', 'byte', 'kata', 'baris'], jawab: 1, alasan: '`body.len()` di Rust = byte.' },
    { tanya: 'Kode status untuk method yang tidak diizinkan pada path yang ada?', opsi: ['404', '405', '400', '500'], jawab: 1, alasan: '405 Method Not Allowed.' },
    { tanya: 'Builder pattern di Rust biasanya…', opsi: ['Memakai variable global', 'Method mengambil self dan mengembalikan Self', 'Memakai unsafe', 'Hanya untuk struct kosong'], jawab: 1, alasan: 'Agar bisa dirangkai: `R::new().a().b()`.' },
    { tanya: '`#[serde(default)]` berarti…', opsi: ['Field wajib ada di JSON', 'Field boleh tidak ada; nilai Default dipakai', 'Field tidak ditulis ke output', 'Field dienkripsi'], jawab: 1, alasan: 'Kunci yang hilang tidak menjadi error.' },
    { tanya: 'Mengapa struct input dan output dipisah?', opsi: ['Agar program lebih cepat', 'Agar client tidak bisa menentukan field seperti id', 'serde mewajibkannya', 'Tidak ada alasan'], jawab: 1, alasan: 'Batas kepercayaan: server yang menentukan id.' },
    { tanya: 'State server web yang diakses banyak thread biasanya dibungkus…', opsi: ['Rc<RefCell<T>>', 'Arc<Mutex<T>>', 'Box<T>', 'Cell<T>'], jawab: 1, alasan: 'Rc dan RefCell tidak aman antar-thread.' },
    { tanya: 'Framework web Rust populer yang dibangun di atas tokio adalah…', opsi: ['serde', 'axum', 'rayon', 'polars'], jawab: 1, alasan: 'axum, actix-web, dan Rocket adalah framework web.' },
  ],
}, [
  { id: 'rs-l5w-m1', judul: 'Anatomi & parsing request HTTP', ringkas: 'Request line, header, query, body.', ajarkan: ['.eq_ignore_ascii_case', '.or_else', '.as_str', 'Request::parse'], materi: M1, task: T1 },
  { id: 'rs-l5w-m2', judul: 'Routing dengan slice pattern', ringkas: 'Mencocokkan path dan method.', ajarkan: ['.as_slice', '.trim_matches'], materi: M2, task: T2 },
  { id: 'rs-l5w-m3', judul: 'Response & builder pattern', ringkas: 'Membangun response yang benar.', ajarkan: ['Respons::new'], materi: M3, task: T3 },
  { id: 'rs-l5w-m4', judul: 'JSON dengan serde', ringkas: 'Serialize dan Deserialize.', ajarkan: ['serde::Serialize', 'serde::Deserialize', 'Serialize', 'Deserialize', 'serde_json::to_string', 'serde_json::from_str', 'str::to_string'], materi: M4, task: T4 },
  { id: 'rs-l5w-m5', judul: 'State bersama & mini REST API', ringkas: 'Menyatukan semua bagian.', ajarkan: ['.values', 'Toko::new', 'Api::new'], materi: M5, task: T5 },
]);
