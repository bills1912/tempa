/** Modul Belajar Rust — Level 2 (Dasar), modul 4: koleksi. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, h, kodeMentah, p, ringkasan, tujuan } from './penjelasan/bantu.ts';
import { ambil, isi } from './rust-sumber.ts';
import { taskFn } from './rust-l1-fungsi.ts';
import { modulTask, type Task } from './tipe.ts';

const M1: BlokMateri[] = [
  ...tujuan('Membuat daftar yang bisa bertambah dengan `Vec<T>`.', 'Menambah, mengambil, dan menghapus element: `push`, `pop`, `insert`, `remove`.', 'Membaca dengan aman lewat `get` yang mengembalikan Option.'),
  ...ambil('rs-211-vec', 'Vec: daftar yang panjangnya bisa berubah', 'Menambah dan menghapus', 'Membaca element', 'Tiga cara menelusuri'),
  p('Vec dan slice saling melengkapi: function yang hanya **membaca** daftar sebaiknya menerima `&[T]`, karena `&Vec<T>` otomatis menjadi `&[T]` dan function-nya juga bisa dipakai untuk array. Function yang **menambah atau menghapus** element butuh `&mut Vec<T>`. Function yang **membuat** daftar baru mengembalikan `Vec<T>`.'),
  ...ringkasan('`Vec::new()` / `vec![1, 2, 3]`; `push`, `pop` (Option), `insert(i, x)`, `remove(i)`.', '`v[i]` panic bila di luar batas; `v.get(i)` mengembalikan Option.', 'Parameter baca: `&[T]`; ubah panjang: `&mut Vec<T>`; hasil baru: `Vec<T>`.'),
];

const T1: Task[] = [
  taskFn({
    id: 'rs-l2k-1-1', title: 'Daftar kelipatan', minutes: 6,
    brief: ['Lengkapi `kelipatan(k: u32, n: u32) -> Vec<u32>`: n kelipatan pertama k.'],
    hints: ['`let mut v = Vec::new(); for i in 1..=n { v.push(k * i); } v`'],
    starter: R`fn kelipatan(k: u32, n: u32) -> Vec<u32> {
    Vec::new()
}`,
    ref: R`fn kelipatan(k: u32, n: u32) -> Vec<u32> {
    let mut v = Vec::new();
    for i in 1..=n {
        v.push(k * i);
    }
    v
}`,
    tests: R`tes! {
    "Tiga" => { assert_eq!(kelipatan(7, 3), vec![7, 14, 21]); }
    "Nol" => { assert_eq!(kelipatan(7, 0), Vec::<u32>::new()); }
}`,
    panduan: ['Vec kosong yang mutable, lalu `push`.'],
  }),
  taskFn({
    id: 'rs-l2k-1-2', title: 'Antrean',
    brief: ['Lengkapi `layani(antrean: &mut Vec<String>) -> Option<String>`: ambil dan hapus orang **pertama**.', 'Lalu `daftar(antrean: &mut Vec<String>, nama: &str)`: tambah di belakang.'],
    hints: ['`if antrean.is_empty() { None } else { Some(antrean.remove(0)) }`'],
    starter: R`fn layani(antrean: &mut Vec<String>) -> Option<String> {
    None
}

fn daftar(antrean: &mut Vec<String>, nama: &str) {}`,
    ref: R`fn layani(antrean: &mut Vec<String>) -> Option<String> {
    if antrean.is_empty() {
        None
    } else {
        Some(antrean.remove(0))
    }
}

fn daftar(antrean: &mut Vec<String>, nama: &str) {
    antrean.push(String::from(nama));
}`,
    tests: R`tes! {
    "Urutan" => {
        let mut a = Vec::new(); daftar(&mut a, "Ani"); daftar(&mut a, "Budi");
        assert_eq!(layani(&mut a), Some(String::from("Ani"))); assert_eq!(layani(&mut a), Some(String::from("Budi"))); assert_eq!(layani(&mut a), None);
    }
}`,
    panduan: ['`remove(0)` mengambil element pertama.', 'Periksa kosong agar tidak panic.'],
  }),
  taskFn({
    id: 'rs-l2k-1-3', title: 'Ambil dengan aman',
    brief: ['Lengkapi `nilai_ke(data: &[u32], urutan: usize) -> u32`: element ke-`urutan` (mulai 1), atau 0 bila tidak ada.'],
    hints: ['`data.get(urutan.wrapping_sub(1))` rumit; lebih jelas: `if urutan == 0 { return 0; } *data.get(urutan - 1).unwrap_or(&0)`'],
    starter: R`fn nilai_ke(data: &[u32], urutan: usize) -> u32 {
    data[urutan]
}`,
    ref: R`fn nilai_ke(data: &[u32], urutan: usize) -> u32 {
    if urutan == 0 {
        return 0;
    }
    *data.get(urutan - 1).unwrap_or(&0)
}`,
    tests: R`tes! {
    "Ada" => { assert_eq!(nilai_ke(&[10, 20, 30], 2), 20); }
    "Lewat" => { assert_eq!(nilai_ke(&[10, 20, 30], 4), 0); assert_eq!(nilai_ke(&[10], 0), 0); }
}`,
    panduan: ['`get` mengembalikan `Option<&u32>`.', '`unwrap_or(&0)` lalu dereference `*`.'],
  }),
  taskFn({
    id: 'rs-l2k-1-4', title: 'Sisipkan terurut',
    brief: ['Lengkapi `sisip(v: &mut Vec<i32>, x: i32)`: `v` sudah terurut naik; sisipkan `x` di posisi yang menjaga urutan.'],
    hints: ['Cari posisi pertama yang nilainya lebih besar dari `x`, lalu `v.insert(pos, x)`.'],
    starter: R`fn sisip(v: &mut Vec<i32>, x: i32) {
    v.push(x);
}`,
    ref: R`fn sisip(v: &mut Vec<i32>, x: i32) {
    let mut pos = v.len();
    for (i, y) in v.iter().enumerate() {
        if *y > x {
            pos = i;
            break;
        }
    }
    v.insert(pos, x);
}`,
    tests: R`tes! {
    "Tengah" => { let mut v = vec![1, 3, 5]; sisip(&mut v, 4); assert_eq!(v, vec![1, 3, 4, 5]); }
    "Depan" => { let mut v = vec![1, 3]; sisip(&mut v, 0); assert_eq!(v, vec![0, 1, 3]); }
    "Belakang" => { let mut v = vec![1, 3]; sisip(&mut v, 9); assert_eq!(v, vec![1, 3, 9]); }
}`,
    panduan: ['`v.iter().enumerate()` memberi pasangan (index, &element).', 'Default posisi = paling belakang.'],
  }),
  taskFn({
    id: 'rs-l2k-1-5', title: 'Tumpukan undo',
    brief: ['`struct Editor { teks: String, riwayat: Vec<String> }` dengan `new()`, `ketik(&mut self, s: &str)` (simpan teks lama ke riwayat, lalu tambah), dan `undo(&mut self) -> bool` (kembalikan teks terakhir dari riwayat dengan `pop`).'],
    hints: ['`self.riwayat.push(self.teks.clone());`', '`match self.riwayat.pop() { Some(t) => { self.teks = t; true } None => false }`'],
    starter: R`struct Editor {
    teks: String,
    riwayat: Vec<String>,
}

impl Editor {}`,
    ref: R`struct Editor {
    teks: String,
    riwayat: Vec<String>,
}

impl Editor {
    fn new() -> Self {
        Self {
            teks: String::new(),
            riwayat: Vec::new(),
        }
    }

    fn ketik(&mut self, s: &str) {
        self.riwayat.push(self.teks.clone());
        self.teks.push_str(s);
    }

    fn undo(&mut self) -> bool {
        match self.riwayat.pop() {
            Some(t) => {
                self.teks = t;
                true
            }
            None => false,
        }
    }
}`,
    tests: R`tes! {
    "Ketik dan undo" => {
        let mut e = Editor::new(); e.ketik("Halo"); e.ketik(", dunia"); assert_eq!(e.teks, "Halo, dunia");
        assert!(e.undo()); assert_eq!(e.teks, "Halo"); assert!(e.undo()); assert_eq!(e.teks, ""); assert!(!e.undo());
    }
}`,
    panduan: ['Vec sebagai stack: `push` dan `pop`.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Mengurutkan, membalik, dan menghapus duplikat.', 'Menyaring element dengan `retain`.', 'Mengurutkan `f64` dengan `sort_by` dan `total_cmp`.'),
  ...ambil('rs-211-vec', 'Menyaring, mengurutkan, menghapus duplikat', 'Mengurutkan angka desimal'),
  kodeMentah('retain dan extend', R`fn main() {
    let mut v = vec![5, 12, 7, 20, 3];
    v.retain(|x| *x >= 7);
    println!("{v:?}");
    v.extend([1, 2]);
    v.sort();
    v.reverse();
    println!("{v:?}");
}`),
  ...ringkasan('`sort()`, `reverse()`, `dedup()` (setelah sort).', '`retain(|x| syarat)` menyimpan yang memenuhi syarat.', '`sort_by(|a, b| a.total_cmp(b))` untuk f64.', '`extend` menambahkan banyak element sekaligus.'),
];

const T2: Task[] = [
  taskFn({
    id: 'rs-l2k-2-1', title: 'Urut menurun', minutes: 6,
    brief: ['Lengkapi `urut_turun(v: &mut [i32])`. Parameter slice `&mut [i32]` sudah cukup, karena mengurutkan tidak mengubah panjang; Clippy menganjurkannya daripada `&mut Vec<i32>`.'],
    hints: ['`v.sort(); v.reverse();`'],
    starter: R`fn urut_turun(v: &mut [i32]) {}`,
    ref: R`fn urut_turun(v: &mut [i32]) {
    v.sort();
    v.reverse();
}`,
    tests: R`tes! {
    "Acak" => { let mut v = vec![3, 1, 2]; urut_turun(&mut v); assert_eq!(v, vec![3, 2, 1]); }
}`,
    panduan: ['Dua method.'],
  }),
  taskFn({
    id: 'rs-l2k-2-2', title: 'Kode unik',
    brief: ['Lengkapi `unik(v: Vec<u32>) -> Vec<u32>`: terurut naik tanpa duplikat.'],
    hints: ['`let mut v = v; v.sort(); v.dedup(); v`'],
    starter: R`fn unik(v: Vec<u32>) -> Vec<u32> {
    v
}`,
    ref: R`fn unik(v: Vec<u32>) -> Vec<u32> {
    let mut v = v;
    v.sort();
    v.dedup();
    v
}`,
    tests: R`tes! {
    "Duplikat" => { assert_eq!(unik(vec![3, 1, 3, 2, 1]), vec![1, 2, 3]); }
}`,
    panduan: ['`dedup` hanya membuang duplikat yang bersebelahan, jadi urutkan dulu.'],
  }),
  taskFn({
    id: 'rs-l2k-2-3', title: 'Buang outlier',
    brief: ['Lengkapi `saring(v: &mut Vec<f64>, batas_bawah: f64, batas_atas: f64)`: simpan hanya nilai dalam rentang (inklusif).'],
    hints: ['`v.retain(|x| *x >= batas_bawah && *x <= batas_atas);`'],
    starter: R`fn saring(v: &mut Vec<f64>, batas_bawah: f64, batas_atas: f64) {}`,
    ref: R`fn saring(v: &mut Vec<f64>, batas_bawah: f64, batas_atas: f64) {
    v.retain(|x| *x >= batas_bawah && *x <= batas_atas);
}`,
    tests: R`tes! {
    "Rentang" => { let mut v = vec![-5.0, 1.0, 50.0, 200.0, 99.9]; saring(&mut v, 0.0, 100.0); assert_eq!(v, vec![1.0, 50.0, 99.9]); }
}`,
    panduan: ['`retain` dengan closure.'],
  }),
  taskFn({
    id: 'rs-l2k-2-4', title: 'Median',
    brief: ['Lengkapi `median(data: &[f64]) -> Option<f64>`.'],
    hints: ['Salin ke Vec: `let mut v = data.to_vec();` lalu `v.sort_by(|a, b| a.total_cmp(b));`', 'Genap: rata-rata dua tengah.'],
    starter: R`fn median(data: &[f64]) -> Option<f64> {
    None
}`,
    ref: R`fn median(data: &[f64]) -> Option<f64> {
    if data.is_empty() {
        return None;
    }
    let mut v = data.to_vec();
    v.sort_by(|a, b| a.total_cmp(b));
    let n = v.len();
    if n % 2 == 1 {
        Some(v[n / 2])
    } else {
        Some((v[n / 2 - 1] + v[n / 2]) / 2.0)
    }
}`,
    tests: R`tes! {
    "Ganjil" => { assert_eq!(median(&[3.0, 1.0, 2.0]), Some(2.0)); }
    "Genap" => { assert_eq!(median(&[4.0, 1.0, 3.0, 2.0]), Some(2.5)); }
    "Kosong" => { assert_eq!(median(&[]), None); }
}`,
    panduan: ['`to_vec` membuat salinan agar slice asli tidak berubah.', '`total_cmp` membandingkan f64.'],
  }),
  taskFn({
    id: 'rs-l2k-2-5', title: 'Gabung dua daftar',
    brief: ['Lengkapi `gabung(a: &[u32], b: &[u32]) -> Vec<u32>`: semua element a lalu b, terurut naik, tanpa duplikat.'],
    hints: ['`let mut v = a.to_vec(); v.extend_from_slice(b);`'],
    starter: R`fn gabung(a: &[u32], b: &[u32]) -> Vec<u32> {
    Vec::new()
}`,
    ref: R`fn gabung(a: &[u32], b: &[u32]) -> Vec<u32> {
    let mut v = a.to_vec();
    v.extend_from_slice(b);
    v.sort();
    v.dedup();
    v
}`,
    tests: R`tes! {
    "Gabung" => { assert_eq!(gabung(&[5, 1], &[3, 5, 2]), vec![1, 2, 3, 5]); }
}`,
    panduan: ['Salin, tambah, urutkan, buang duplikat.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Menyimpan pasangan kunci → nilai dengan `HashMap`.', 'Menambah, membaca, dan mengubah nilai.', 'Menghitung frekuensi dengan `entry().or_insert()`.'),
  ...isi('rs-212-hashmap'),
  ...ringkasan('`use std::collections::HashMap;`', '`insert(k, v)`, `get(&k)` (Option), `contains_key`, `remove`.', '`*map.entry(k).or_insert(0) += 1;` untuk menghitung.', 'Urutan HashMap tidak tetap; urutkan sendiri bila perlu.'),
];

const T3: Task[] = [
  taskFn({
    id: 'rs-l2k-3-1', title: 'Kamus kode wilayah', minutes: 8,
    brief: ['Lengkapi `kamus() -> HashMap<u32, String>` berisi 1271 → "Sibolga Lama", 1273 → "Sibolga", 1275 → "Medan".', 'Lengkapi `nama_wilayah(k: &HashMap<u32, String>, kode: u32) -> String`: nama, atau `"tidak dikenal"`.'],
    hints: ['`match k.get(&kode) { Some(n) => n.clone(), None => ... }`'],
    starter: R`use std::collections::HashMap;

fn kamus() -> HashMap<u32, String> {
    HashMap::new()
}

fn nama_wilayah(k: &HashMap<u32, String>, kode: u32) -> String {
    String::new()
}`,
    ref: R`use std::collections::HashMap;

fn kamus() -> HashMap<u32, String> {
    let mut k = HashMap::new();
    k.insert(1271, String::from("Sibolga Lama"));
    k.insert(1273, String::from("Sibolga"));
    k.insert(1275, String::from("Medan"));
    k
}

fn nama_wilayah(k: &HashMap<u32, String>, kode: u32) -> String {
    match k.get(&kode) {
        Some(n) => n.clone(),
        None => String::from("tidak dikenal"),
    }
}`,
    tests: R`tes! {
    "Ada" => { assert_eq!(nama_wilayah(&kamus(), 1273), "Sibolga"); }
    "Tidak" => { assert_eq!(nama_wilayah(&kamus(), 9999), "tidak dikenal"); }
    "Isi" => { assert_eq!(kamus().len(), 3); }
}`,
    panduan: ['`use` di baris paling atas.', '`get` menerima reference ke kunci.'],
  }),
  taskFn({
    id: 'rs-l2k-3-2', title: 'Frekuensi kata',
    brief: ['Lengkapi `frekuensi(teks: &str) -> HashMap<String, u32>`: kata (huruf kecil, dipisah whitespace) → jumlah.'],
    hints: ['`*peta.entry(kata.to_lowercase()).or_insert(0) += 1;`'],
    starter: R`use std::collections::HashMap;

fn frekuensi(teks: &str) -> HashMap<String, u32> {
    HashMap::new()
}`,
    ref: R`use std::collections::HashMap;

fn frekuensi(teks: &str) -> HashMap<String, u32> {
    let mut peta = HashMap::new();
    for kata in teks.split_whitespace() {
        *peta.entry(kata.to_lowercase()).or_insert(0) += 1;
    }
    peta
}`,
    tests: R`tes! {
    "Kata" => { let f = frekuensi("Data data Sensus data"); assert_eq!(f.get("data"), Some(&3)); assert_eq!(f.get("sensus"), Some(&1)); assert_eq!(f.len(), 2); }
}`,
    panduan: ['Pola entry-or_insert.'],
  }),
  taskFn({
    id: 'rs-l2k-3-3', title: 'Total per kategori',
    brief: ['Lengkapi `total_per(data: &[(&str, u32)]) -> HashMap<String, u32>`: jumlahkan nilai per kategori.'],
    hints: ['`for (kat, n) in data { *peta.entry(kat.to_string()).or_insert(0) += n; }`'],
    starter: R`use std::collections::HashMap;

fn total_per(data: &[(&str, u32)]) -> HashMap<String, u32> {
    HashMap::new()
}`,
    ref: R`use std::collections::HashMap;

fn total_per(data: &[(&str, u32)]) -> HashMap<String, u32> {
    let mut peta = HashMap::new();
    for (kat, n) in data {
        *peta.entry(kat.to_string()).or_insert(0) += n;
    }
    peta
}`,
    tests: R`tes! {
    "Kategori" => { let t = total_per(&[("kopi", 3), ("teh", 2), ("kopi", 5)]); assert_eq!(t["kopi"], 8); assert_eq!(t["teh"], 2); }
}`,
    panduan: ['Destructuring tuple di `for`.'],
  }),
  taskFn({
    id: 'rs-l2k-3-4', title: 'Kategori terbanyak',
    brief: ['Lengkapi `terbanyak(peta: &HashMap<String, u32>) -> Option<String>`: kunci dengan nilai terbesar; bila seri, kunci yang lebih kecil secara alfabet.'],
    hints: ['Telusuri `for (k, v) in peta` dan simpan pasangan terbaik di `Option<(&String, u32)>`.', 'Ganti bila `v` lebih besar, atau sama tetapi `k` lebih kecil.'],
    starter: R`use std::collections::HashMap;

fn terbanyak(peta: &HashMap<String, u32>) -> Option<String> {
    None
}`,
    ref: R`use std::collections::HashMap;

fn terbanyak(peta: &HashMap<String, u32>) -> Option<String> {
    let mut terbaik: Option<(&String, u32)> = None;
    for (k, v) in peta {
        let ganti = match terbaik {
            None => true,
            Some((bk, bv)) => *v > bv || (*v == bv && k < bk),
        };
        if ganti {
            terbaik = Some((k, *v));
        }
    }
    terbaik.map(|(k, _)| k.clone())
}`,
    tests: R`tes! {
    "Jelas" => { let mut p = HashMap::new(); p.insert(String::from("teh"), 2); p.insert(String::from("kopi"), 8); assert_eq!(terbanyak(&p), Some(String::from("kopi"))); }
    "Seri" => { let mut p = HashMap::new(); p.insert(String::from("b"), 3); p.insert(String::from("a"), 3); assert_eq!(terbanyak(&p), Some(String::from("a"))); }
    "Kosong" => { assert_eq!(terbanyak(&HashMap::new()), None); }
}`,
    panduan: ['Aturan seri penting karena urutan HashMap tidak tetap.'],
  }),
  taskFn({
    id: 'rs-l2k-3-5', title: 'Update stok',
    brief: ['Lengkapi `ambil_stok(stok: &mut HashMap<String, u32>, barang: &str, n: u32) -> Result<u32, String>`: kurangi stok, kembalikan sisa. `Err("barang tidak ada")` atau `Err("stok kurang")`.'],
    hints: ['`let s = stok.get_mut(barang).ok_or(String::from("barang tidak ada"))?;`'],
    starter: R`use std::collections::HashMap;

fn ambil_stok(stok: &mut HashMap<String, u32>, barang: &str, n: u32) -> Result<u32, String> {
    Ok(0)
}`,
    ref: R`use std::collections::HashMap;

fn ambil_stok(stok: &mut HashMap<String, u32>, barang: &str, n: u32) -> Result<u32, String> {
    let s = stok
        .get_mut(barang)
        .ok_or(String::from("barang tidak ada"))?;
    if *s < n {
        return Err(String::from("stok kurang"));
    }
    *s -= n;
    Ok(*s)
}`,
    tests: R`tes! {
    "Berhasil" => { let mut s = HashMap::new(); s.insert(String::from("tinta"), 5); assert_eq!(ambil_stok(&mut s, "tinta", 2), Ok(3)); assert_eq!(s["tinta"], 3); }
    "Kurang" => { let mut s = HashMap::new(); s.insert(String::from("tinta"), 1); assert_eq!(ambil_stok(&mut s, "tinta", 2), Err(String::from("stok kurang"))); }
    "Tidak ada" => { let mut s = HashMap::new(); assert_eq!(ambil_stok(&mut s, "kertas", 1), Err(String::from("barang tidak ada"))); }
}`,
    panduan: ['`get_mut` memberi `Option<&mut u32>`.', 'Ubah lewat `*s`.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Menyimpan nilai unik dengan `HashSet`.', 'Memakai `BTreeMap` dan `BTreeSet` yang selalu terurut.', 'Operasi himpunan: irisan, gabungan, selisih.'),
  ...isi('rs-216-set-btree'),
  ...ringkasan('`HashSet::insert` mengembalikan false bila sudah ada.', '`BTreeMap`/`BTreeSet` menelusuri dalam urutan kunci.', '`a.intersection(&b)`, `a.union(&b)`, `a.difference(&b)`.'),
];

const T4: Task[] = [
  taskFn({
    id: 'rs-l2k-4-1', title: 'Ada duplikat?', minutes: 6,
    brief: ['Lengkapi `ada_duplikat(kode: &[u32]) -> bool` dengan `HashSet`.'],
    hints: ['`if !lihat.insert(*k) { return true; }`'],
    starter: R`use std::collections::HashSet;

fn ada_duplikat(kode: &[u32]) -> bool {
    false
}`,
    ref: R`use std::collections::HashSet;

fn ada_duplikat(kode: &[u32]) -> bool {
    let mut lihat = HashSet::new();
    for k in kode {
        if !lihat.insert(*k) {
            return true;
        }
    }
    false
}`,
    tests: R`tes! {
    "Ada" => { assert!(ada_duplikat(&[1, 2, 3, 2])); }
    "Tidak" => { assert!(!ada_duplikat(&[1, 2, 3])); }
}`,
    panduan: ['`insert` memberi tahu apakah nilai baru.'],
  }),
  taskFn({
    id: 'rs-l2k-4-2', title: 'Huruf unik terurut',
    brief: ['Lengkapi `huruf_unik(teks: &str) -> String`: huruf (alfabet, huruf kecil) yang muncul, tanpa duplikat, terurut.'],
    hints: ['`BTreeSet<char>` lalu susun String.'],
    starter: R`use std::collections::BTreeSet;

fn huruf_unik(teks: &str) -> String {
    String::new()
}`,
    ref: R`use std::collections::BTreeSet;

fn huruf_unik(teks: &str) -> String {
    let mut set = BTreeSet::new();
    for c in teks.chars() {
        if c.is_alphabetic() {
            set.insert(c.to_ascii_lowercase());
        }
    }
    let mut hasil = String::new();
    for c in set {
        hasil.push(c);
    }
    hasil
}`,
    tests: R`tes! {
    "Sibolga" => { assert_eq!(huruf_unik("Sibolga Kota!"), "abgiklost"); }
}`,
    panduan: ['BTreeSet sudah terurut saat ditelusuri.'],
  }),
  taskFn({
    id: 'rs-l2k-4-3', title: 'Responden di dua survei',
    brief: ['Lengkapi `di_keduanya(a: &[u32], b: &[u32]) -> Vec<u32>`: id yang ada di kedua daftar, terurut naik.'],
    hints: ['Buat dua `BTreeSet`, lalu `x.intersection(&y)`; salin element dengan `*`.'],
    starter: R`use std::collections::BTreeSet;

fn di_keduanya(a: &[u32], b: &[u32]) -> Vec<u32> {
    Vec::new()
}`,
    ref: R`use std::collections::BTreeSet;

fn di_keduanya(a: &[u32], b: &[u32]) -> Vec<u32> {
    let mut x = BTreeSet::new();
    for v in a {
        x.insert(*v);
    }
    let mut y = BTreeSet::new();
    for v in b {
        y.insert(*v);
    }
    let mut hasil = Vec::new();
    for v in x.intersection(&y) {
        hasil.push(*v);
    }
    hasil
}`,
    tests: R`tes! {
    "Irisan" => { assert_eq!(di_keduanya(&[5, 1, 3, 3], &[3, 5, 7]), vec![3, 5]); }
}`,
    panduan: ['Set membuang duplikat otomatis.'],
  }),
  taskFn({
    id: 'rs-l2k-4-4', title: 'Histogram terurut',
    brief: ['Lengkapi `histogram(nilai: &[u32]) -> String`: kelompok puluhan (`70`, `80`, ...) → jumlah, terurut, format `"70:2 80:1 90:3"`.'],
    hints: ['`BTreeMap<u32, u32>`, kunci `n / 10 * 10`.', 'Susun teks; tambahkan spasi sebelum pasangan kedua dan seterusnya.'],
    starter: R`use std::collections::BTreeMap;

fn histogram(nilai: &[u32]) -> String {
    String::new()
}`,
    ref: R`use std::collections::BTreeMap;

fn histogram(nilai: &[u32]) -> String {
    let mut peta = BTreeMap::new();
    for n in nilai {
        *peta.entry(n / 10 * 10).or_insert(0) += 1;
    }
    let mut hasil = String::new();
    for (k, v) in &peta {
        if !hasil.is_empty() {
            hasil.push(' ');
        }
        hasil.push_str(&format!("{k}:{v}"));
    }
    hasil
}`,
    tests: R`tes! {
    "Nilai" => { assert_eq!(histogram(&[95, 72, 88, 91, 79, 99]), "70:2 80:1 90:3"); }
    "Kosong" => { assert_eq!(histogram(&[]), ""); }
}`,
    panduan: ['BTreeMap menjamin urutan kunci.'],
  }),
  taskFn({
    id: 'rs-l2k-4-5', title: 'Yang belum mengisi',
    brief: ['Lengkapi `belum_mengisi(semua: &[&str], sudah: &[&str]) -> Vec<String>`: nama di `semua` yang tidak ada di `sudah`, terurut alfabet.'],
    hints: ['`HashSet` dari `sudah` untuk pencarian cepat, lalu kumpulkan dan `sort()`.'],
    starter: R`use std::collections::HashSet;

fn belum_mengisi(semua: &[&str], sudah: &[&str]) -> Vec<String> {
    Vec::new()
}`,
    ref: R`use std::collections::HashSet;

fn belum_mengisi(semua: &[&str], sudah: &[&str]) -> Vec<String> {
    let mut set = HashSet::new();
    for s in sudah {
        set.insert(*s);
    }
    let mut hasil = Vec::new();
    for n in semua {
        if !set.contains(n) {
            hasil.push(n.to_string());
        }
    }
    hasil.sort();
    hasil
}`,
    tests: R`tes! {
    "Belum" => { assert_eq!(belum_mengisi(&["Cici", "Ani", "Budi", "Dodi"], &["Budi"]), vec!["Ani", "Cici", "Dodi"]); }
}`,
    panduan: ['`contains` pada HashSet cepat.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Menggabungkan Vec, HashMap, struct, dan Result untuk mengolah data mentah.'),
  ...isi('rs-217-tugas-rekap'),
  h('Memilih koleksi'),
  p('`Vec` untuk urutan, `HashMap` untuk mencari berdasarkan kunci, `HashSet` untuk keanggotaan, `BTreeMap`/`BTreeSet` bila butuh urutan kunci. Pilih yang paling sederhana yang memenuhi kebutuhan.'),
  ...ringkasan('Baca teks baris demi baris dengan `lines()`.', 'Kumpulkan ke struct, kelompokkan dengan map.', 'Hasil yang dibandingkan di test harus terurut.'),
];

const T5: Task[] = [
  taskFn({
    id: 'rs-l2k-5-1', title: 'Baris menjadi Vec', minutes: 8,
    brief: ['Lengkapi `angka_per_baris(teks: &str) -> Vec<i64>`: setiap baris (`lines()`) yang berisi angka valid diambil; baris lain dilewati.'],
    hints: ['`if let Ok(n) = b.trim().parse::<i64>() { v.push(n); }`'],
    starter: R`fn angka_per_baris(teks: &str) -> Vec<i64> {
    Vec::new()
}`,
    ref: R`fn angka_per_baris(teks: &str) -> Vec<i64> {
    let mut v = Vec::new();
    for b in teks.lines() {
        if let Ok(n) = b.trim().parse::<i64>() {
            v.push(n);
        }
    }
    v
}`,
    tests: R`tes! {
    "Campur" => { assert_eq!(angka_per_baris("10\nx\n 20 \n\n-5"), vec![10, 20, -5]); }
}`,
    panduan: ['`lines()` memecah per baris.'],
  }),
  taskFn({
    id: 'rs-l2k-5-2', title: 'Kelompok per wilayah',
    brief: ['Lengkapi `per_wilayah(baris: &[&str]) -> BTreeMap<String, Vec<u32>>` untuk baris `"wilayah;nilai"` (baris salah dilewati).'],
    hints: ['`peta.entry(w.to_string()).or_insert_with(Vec::new).push(n);`'],
    starter: R`use std::collections::BTreeMap;

fn per_wilayah(baris: &[&str]) -> BTreeMap<String, Vec<u32>> {
    BTreeMap::new()
}`,
    ref: R`use std::collections::BTreeMap;

fn per_wilayah(baris: &[&str]) -> BTreeMap<String, Vec<u32>> {
    let mut peta: BTreeMap<String, Vec<u32>> = BTreeMap::new();
    for b in baris {
        let mut k = b.split(';');
        let (Some(w), Some(n)) = (k.next(), k.next()) else {
            continue;
        };
        let Ok(n) = n.trim().parse::<u32>() else {
            continue;
        };
        peta.entry(w.trim().to_string()).or_default().push(n);
    }
    peta
}`,
    tests: R`tes! {
    "Kelompok" => {
        let p = per_wilayah(&["A;3", "B;1", "A;5", "salah", "B;x"]);
        assert_eq!(p["A"], vec![3, 5]); assert_eq!(p["B"], vec![1]); assert_eq!(p.len(), 2);
    }
}`,
    panduan: ['`let ... else { continue; }` (let-else) melewati baris yang tidak cocok pattern.', '`or_default()` membuat Vec kosong bila kunci belum ada.'],
  }),
  taskFn({
    id: 'rs-l2k-5-3', title: 'Rata-rata per kelompok',
    brief: ['Lengkapi `rata_per(data: &BTreeMap<String, Vec<u32>>) -> Vec<(String, f64)>`: urutan kunci, rata-rata setiap Vec (Vec kosong dilewati).'],
    hints: ['`for (k, v) in data { ... }`'],
    starter: R`use std::collections::BTreeMap;

fn rata_per(data: &BTreeMap<String, Vec<u32>>) -> Vec<(String, f64)> {
    Vec::new()
}`,
    ref: R`use std::collections::BTreeMap;

fn rata_per(data: &BTreeMap<String, Vec<u32>>) -> Vec<(String, f64)> {
    let mut hasil = Vec::new();
    for (k, v) in data {
        if v.is_empty() {
            continue;
        }
        let mut total = 0;
        for x in v {
            total += x;
        }
        hasil.push((k.clone(), total as f64 / v.len() as f64));
    }
    hasil
}`,
    tests: R`tes! {
    "Rata" => {
        let mut d = BTreeMap::new(); d.insert(String::from("B"), vec![1, 2]); d.insert(String::from("A"), vec![4]); d.insert(String::from("C"), vec![]);
        assert_eq!(rata_per(&d), vec![(String::from("A"), 4.0), (String::from("B"), 1.5)]);
    }
}`,
    panduan: ['Loop bersarang: per kunci, lalu per nilai.'],
  }),
  taskFn({
    id: 'rs-l2k-5-4', title: 'Peringkat',
    brief: ['Lengkapi `peringkat(data: &[(&str, u32)]) -> Vec<String>`: nama terurut dari nilai tertinggi; nilai sama diurutkan nama.'],
    hints: ['Salin ke `Vec<(String, u32)>`, lalu `sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)))`.'],
    starter: R`fn peringkat(data: &[(&str, u32)]) -> Vec<String> {
    Vec::new()
}`,
    ref: R`fn peringkat(data: &[(&str, u32)]) -> Vec<String> {
    let mut v = Vec::new();
    for (n, s) in data {
        v.push((n.to_string(), *s));
    }
    v.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
    let mut hasil = Vec::new();
    for (n, _) in v {
        hasil.push(n);
    }
    hasil
}`,
    tests: R`tes! {
    "Urut" => { assert_eq!(peringkat(&[("Cici", 80), ("Ani", 90), ("Budi", 80)]), vec!["Ani", "Budi", "Cici"]); }
}`,
    panduan: ['`cmp` membandingkan dua nilai; `then` dipakai bila hasil pertama seri.', '`b.1.cmp(&a.1)` (dibalik) untuk urutan menurun.'],
  }),
  taskFn({
    id: 'rs-l2k-5-5', title: 'Tugas modul: rekap data desa dari teks CSV', minutes: 35, tugas: true,
    kasus: 'Hasil pencacahan dikirim dalam teks CSV `desa,kk,penduduk` (baris pertama header). Ada baris rusak yang harus dilaporkan.',
    brief: [
      '`struct Desa { nama: String, kk: u32, penduduk: u32 }` (derive Debug, PartialEq).',
      '`baca_csv(teks: &str) -> (Vec<Desa>, Vec<usize>)`: desa valid dan nomor baris (mulai 1, termasuk header) yang rusak. Header dilewati.',
      '`ringkas(desa: &[Desa]) -> String`: `"3 desa, 1200 KK, 4500 jiwa, rata 3.75 jiwa/KK, terbesar: Aek Suhat"` (rata dua desimal; terbesar berdasarkan penduduk). Untuk daftar kosong: `"tidak ada data"`.',
    ],
    hints: ['`for (i, b) in teks.lines().enumerate().skip(1)`; nomor baris = `i + 1`.', 'Pisah kolom dengan `split(\',\')` dan validasi seperti tugas modul Option/Result.'],
    starter: R`fn main() {}`,
    ref: R`#[derive(Debug, PartialEq)]
struct Desa {
    nama: String,
    kk: u32,
    penduduk: u32,
}

fn baca_baris(b: &str) -> Option<Desa> {
    let mut k = b.split(',');
    let nama = k.next()?.trim();
    let kk = k.next()?.trim().parse::<u32>().ok()?;
    let penduduk = k.next()?.trim().parse::<u32>().ok()?;
    if k.next().is_some() || nama.is_empty() {
        return None;
    }
    Some(Desa {
        nama: nama.to_string(),
        kk,
        penduduk,
    })
}

fn baca_csv(teks: &str) -> (Vec<Desa>, Vec<usize>) {
    let mut desa = Vec::new();
    let mut rusak = Vec::new();
    for (i, b) in teks.lines().enumerate().skip(1) {
        match baca_baris(b) {
            Some(d) => desa.push(d),
            None => rusak.push(i + 1),
        }
    }
    (desa, rusak)
}

fn ringkas(desa: &[Desa]) -> String {
    let Some(pertama) = desa.first() else {
        return String::from("tidak ada data");
    };
    let mut kk = 0;
    let mut jiwa = 0;
    let mut terbesar = pertama;
    for d in desa {
        kk += d.kk;
        jiwa += d.penduduk;
        if d.penduduk > terbesar.penduduk {
            terbesar = d;
        }
    }
    let rata = jiwa as f64 / kk as f64;
    format!(
        "{} desa, {kk} KK, {jiwa} jiwa, rata {rata:.2} jiwa/KK, terbesar: {}",
        desa.len(),
        terbesar.nama
    )
}`,
    tests: R`tes! {
    "Baca" => {
        let (d, r) = baca_csv("desa,kk,penduduk\nAek Suhat,500,2000\nrusak\nSosopan,400,1500\nX,1\nAek Haruaya,300,1000");
        assert_eq!(d.len(), 3); assert_eq!(r, vec![3, 5]);
        assert_eq!(d[0], Desa { nama: String::from("Aek Suhat"), kk: 500, penduduk: 2000 });
    }
    "Ringkas" => {
        let (d, _) = baca_csv("desa,kk,penduduk\nAek Suhat,500,2000\nSosopan,400,1500\nAek Haruaya,300,1000");
        assert_eq!(ringkas(&d), "3 desa, 1200 KK, 4500 jiwa, rata 3.75 jiwa/KK, terbesar: Aek Suhat");
    }
    "Kosong" => { assert_eq!(ringkas(&[]), "tidak ada data"); }
}`,
    panduan: ['Buat function bantu `baca_baris(b: &str) -> Option<Desa>` dengan `?`.', 'Di `baca_csv`, nomori baris dengan `enumerate` dan lewati header.', 'Di `ringkas`, satu loop untuk total dan desa terbesar.'],
  }),
];

export const RS_L2_KOLEKSI = modulTask({
  id: 'rs-koleksi-dasar', bahasa: 'rust', level: 2, track: 'fondasi',
  judul: 'Koleksi: Vec, HashMap & Set',
  ringkas: 'Menyimpan banyak data: Vec yang bisa bertambah, mengurutkan dan menyaring, HashMap kunci → nilai, HashSet dan BTreeMap, lalu mengolah teks CSV. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Apa beda array dan Vec?', opsi: ['Tidak ada bedanya sama sekali', 'Panjang Vec bisa berubah', 'Vec hanya boleh berisi teks', 'Array lebih aman dari panic karena tidak punya index'], jawab: 1, alasan: 'Array panjangnya tetap; Vec bisa `push` dan `pop`.' },
    { tanya: '`v.pop()` mengembalikan…', opsi: ['Element terakhir secara langsung tanpa pembungkus', '`Option` berisi element terakhir', 'Element pertama', 'Panjang Vec setelah dikurangi'], jawab: 1, alasan: 'Vec bisa kosong, jadi `pop` mengembalikan Option.' },
    { tanya: 'Mengapa function baca sebaiknya menerima `&[T]` alih-alih `&Vec<T>`?', opsi: ['Supaya lebih cepat dikompilasi oleh rustc', 'Bisa menerima array maupun Vec', 'Wajib menurut compiler', 'Agar bisa push'], jawab: 1, alasan: '`&Vec<T>` otomatis menjadi `&[T]`, dan array juga bisa.' },
    { tanya: 'Mengapa `dedup()` biasanya dipanggil setelah `sort()`?', opsi: ['dedup mengurutkan sendiri', 'dedup hanya membuang duplikat yang bersebelahan', 'sort membuat Vec lebih pendek', 'Tidak ada alasan, urutannya bebas'], jawab: 1, alasan: 'Duplikat harus berdekatan agar terbuang.' },
    { tanya: 'Bagaimana mengurutkan `Vec<f64>`?', opsi: ['`v.sort()` seperti integer', '`v.sort_by(|a, b| a.total_cmp(b))`', '`v.order()`', 'f64 tidak bisa diurutkan dengan cara apa pun'], jawab: 1, alasan: 'f64 tidak punya urutan total karena NaN; `total_cmp` menyediakannya.' },
    { tanya: '`map.get(&k)` mengembalikan…', opsi: ['Nilai langsung tanpa pembungkus apa pun', '`Option<&V>`', '`Result<V, E>`', '`bool`'], jawab: 1, alasan: 'Kunci mungkin tidak ada.' },
    { tanya: 'Pola menghitung frekuensi yang idiomatis adalah…', opsi: ['`map[k] += 1`', '`*map.entry(k).or_insert(0) += 1`', '`map.insert(k, +1)`', '`map.count(k)`'], jawab: 1, alasan: '`entry` menyisipkan 0 bila belum ada, lalu menambah.' },
    { tanya: 'Kapan memakai BTreeMap alih-alih HashMap?', opsi: ['Selalu, karena BTreeMap lebih cepat di semua kasus', 'Bila butuh kunci terurut', 'Bila kuncinya angka', 'Tidak pernah'], jawab: 1, alasan: 'BTreeMap menelusuri dalam urutan kunci.' },
    { tanya: '`set.insert(x)` pada HashSet mengembalikan false bila…', opsi: ['Set sudah penuh dan tidak bisa menampung lagi', 'x sudah ada di set', 'x bertype salah', 'Selalu true'], jawab: 1, alasan: 'Set tidak menyimpan duplikat.' },
    { tanya: '`let Some(x) = opt else { return; };` disebut…', opsi: ['if let', 'let-else', 'match guard', 'while let'], jawab: 1, alasan: 'let-else: bila pattern tidak cocok, jalankan block else yang harus keluar.' },
  ],
}, [
  { id: 'rs-l2k-m1', judul: 'Vec: daftar yang bisa bertambah', ringkas: 'push, pop, insert, remove, get.', ajarkan: ['Vec', 'Vec::new', 'vec!', '.pop', '.get', '.remove', '.insert', '.iter', '.enumerate'], materi: M1, task: T1 },
  { id: 'rs-l2k-m2', judul: 'Mengurutkan & menyaring', ringkas: 'sort, dedup, retain, extend.', ajarkan: ['.sort', '.reverse', '.dedup', '.retain', '.extend', '.extend_from_slice', '.to_vec', '.sort_by', '.total_cmp'], materi: M2, task: T2 },
  { id: 'rs-l2k-m3', judul: 'HashMap', ringkas: 'Kunci → nilai dan frekuensi.', ajarkan: ['use', 'std::collections', 'collections::HashMap', 'HashMap', 'HashMap::new', '.entry', '.or_insert', '.contains_key', '.get_mut'], materi: M3, task: T3 },
  { id: 'rs-l2k-m4', judul: 'HashSet, BTreeSet & BTreeMap', ringkas: 'Nilai unik dan koleksi terurut.', ajarkan: ['collections::HashSet', 'HashSet', 'HashSet::new', 'collections::BTreeSet', 'BTreeSet', 'BTreeSet::new', 'collections::BTreeMap', 'BTreeMap', 'BTreeMap::new', '.intersection', '.union', '.difference'], materi: M4, task: T4 },
  { id: 'rs-l2k-m5', judul: 'Mengolah data teks', ringkas: 'lines, kelompok, peringkat.', ajarkan: ['.lines', '.or_default', '.or_insert_with', '.cmp', '.then', '.skip', '.first', '.last'], materi: M5, task: T5 },
]);
