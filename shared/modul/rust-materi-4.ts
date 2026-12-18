/** Materi lengkap Modul Rust 4 (Koleksi & iterator): menggantikan materi ringkas di rust-4.ts. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, gaya, h, info, kode, langkah, p, ringkasan, tabel, tujuan } from './penjelasan/bantu.ts';

export const MATERI_4: Record<string, BlokMateri[]> = {
  'rs-211-vec': [
    ...tujuan('Membuat `Vec<T>` dan memahami bedanya dengan array.', 'Menambah, mengambil, menyisipkan, dan menghapus element.', 'Membaca element dengan aman (`get`, `first`, `last`).', 'Menelusuri Vec: `for x in &v`, `for x in &mut v`, `for x in v`.', 'Mengurutkan, mencari, dan menyaring di tempat: `sort`, `sort_by`, `contains`, `retain`, `dedup`.', 'Mengenal closure dan `fold` secukupnya untuk menghitung minimum dan maksimum.'),
    h('Vec: daftar yang panjangnya bisa berubah'),
    p('Array punya panjang tetap yang ditulis di type-nya. `Vec<T>` ("vektor") menyimpan element ber-type `T` di heap dan bisa bertambah atau berkurang saat runtime. Ini koleksi yang paling sering dipakai di Rust, setara `list` di Python.'),
    kode('Membuat Vec', R`fn main() {
    let a: Vec<i32> = Vec::new();
    let b = vec![10, 20, 30];
    let c = vec![0.0; 5];
    let mut d = Vec::with_capacity(100);
    d.push(1);
    println!("{:?} {:?} {:?} {:?}", a, b, c, d);
    println!("panjang {} kapasitas {}", d.len(), d.capacity());
}`, '`Vec::new()` kosong (type-nya perlu ditulis bila belum ada element). `vec![...]` dengan isi awal, `vec![0.0; 5]` lima nol. `with_capacity(n)` menyiapkan tempat untuk n element sekaligus sehingga tidak perlu memindah memori berulang kali saat diisi.'),
    h('Menambah dan menghapus'),
    kode('push, pop, insert, remove, clear', R`fn main() {
    let mut v = vec![1, 2, 3];
    v.push(4);
    let terakhir = v.pop();
    v.insert(0, 99);
    let dihapus = v.remove(1);
    println!("{:?} pop={:?} hapus={}", v, terakhir, dihapus);
    v.extend([7, 8]);
    v.truncate(3);
    println!("{:?}", v);
    v.clear();
    println!("{:?} kosong? {}", v, v.is_empty());
}`, '`push` menambah di akhir, `pop` mengambil element terakhir (`Option`, karena Vec bisa kosong). `insert(i, x)` dan `remove(i)` bekerja di posisi i (menggeser element lain, jadi lebih lambat untuk Vec besar). `extend` menambah banyak element, `truncate(n)` memotong panjang.'),
    h('Membaca element'),
    kode('Index vs get', R`fn main() {
    let v = vec![10, 20, 30];
    println!("{}", v[1]);
    println!("{:?} {:?}", v.get(1), v.get(9));
    println!("{:?} {:?}", v.first(), v.last());
    if let Some(x) = v.get(2) {
        println!("elemen ke-2: {x}");
    }
    println!("ada 20? {} posisi 30: {:?}", v.contains(&20), v.iter().position(|&x| x == 30));
}`, '`v[i]` panic bila i di luar batas; `get(i)` mengembalikan `Option`. Pakai `get` bila index bisa saja tidak valid (misalnya berasal dari input pengguna). `position` mencari index element pertama yang memenuhi syarat.'),
    h('Tiga cara menelusuri'),
    kode('iter, iter_mut, into_iter', R`fn main() {
    let mut v = vec![1, 2, 3];
    for x in &v {
        print!("{x} ");
    }
    println!();
    for x in &mut v {
        *x *= 10;
    }
    println!("{:?}", v);
    for x in v {
        print!("{x} ");
    }
    println!();
}`, '`for x in &v` immutable borrow (sama dengan `v.iter()`), `for x in &mut v` mutable borrow (`v.iter_mut()`, ubah lewat `*x`), dan `for x in v` **me-move** isinya (`v.into_iter()`), sehingga `v` tidak bisa dipakai lagi setelahnya.'),
    tabel(['Penulisan', 'Setara', 'Type x', 'v setelahnya'], ['`for x in &v`', '`v.iter()`', '`&T`', 'masih utuh'], ['`for x in &mut v`', '`v.iter_mut()`', '`&mut T`', 'masih ada, isinya mungkin berubah'], ['`for x in v`', '`v.into_iter()`', '`T`', 'sudah di-move']),
    h('Closure: function kecil tanpa nama'),
    p('Banyak method koleksi menerima **closure**, yaitu function kecil yang ditulis di tempat: parameter di antara garis tegak `|...|`, lalu badannya. `|x| x * 2` artinya "function yang menerima x dan mengembalikan x * 2". Closure dibahas mendalam di pelajaran iterator dan closure; di sini cukup cara membacanya.'),
    kode('Closure sederhana', R`fn main() {
    let gandakan = |x: i32| x * 2;
    let lebih_dari = |a: i32, b: i32| a > b;
    println!("{} {}", gandakan(21), lebih_dari(3, 5));
    let batas = 10;
    let lolos = |x: i32| x >= batas;
    println!("{}", lolos(12));
}`, 'Closure bisa memakai variable di sekitarnya, seperti `batas` di atas. Inilah bedanya dengan function biasa.'),
    h('Menyaring, mengurutkan, menghapus duplikat'),
    kode('retain, sort, dedup', R`fn main() {
    let mut v = vec![5, -2, 9, -7, 5, 1, 9];
    v.retain(|&x| x >= 0);
    println!("tanpa negatif: {:?}", v);
    v.sort();
    println!("naik: {:?}", v);
    v.dedup();
    println!("unik berurutan: {:?}", v);
    v.sort_by(|a, b| b.cmp(a));
    println!("turun: {:?}", v);
    v.reverse();
    println!("dibalik: {:?}", v);
}`, '`retain(syarat)` menyimpan element yang memenuhi syarat, di tempat. `|&x|` membongkar reference agar `x` berupa angka. `dedup()` hanya membuang duplikat yang **bersebelahan**, jadi urutkan dulu. `sort_by` menerima comparator: `a.cmp(b)` naik, `b.cmp(a)` turun. `sort_unstable` lebih cepat bila urutan element yang sama tidak penting.'),
    h('Mengurutkan angka desimal'),
    kode('Naik, turun, dan f64', R`fn main() {
    let mut v: Vec<f64> = vec![3.2, 1.5, 2.8];
    v.sort_by(|a, b| a.total_cmp(b));
    println!("{:?}", v);
    v.sort_by(|a, b| b.total_cmp(a));
    println!("{:?}", v);
}`, '`f64` tidak bisa memakai `sort()` karena nilai `NaN` tidak bisa dibandingkan. `total_cmp` memberi urutan yang selalu terdefinisi.'),
    h('Minimum, maksimum, dan fold'),
    kode('Mencari min dan max', R`fn main() {
    let bulat = vec![4, 9, 1];
    println!("{:?} {:?}", bulat.iter().min(), bulat.iter().max());
    let desimal = vec![2.5, -1.0, 7.25];
    let kecil = desimal.iter().copied().fold(f64::INFINITY, f64::min);
    let besar = desimal.iter().copied().fold(f64::NEG_INFINITY, f64::max);
    let rata = desimal.iter().sum::<f64>() / desimal.len() as f64;
    println!("{kecil} {besar} {rata}");
}`, 'Untuk integer, `min()`/`max()` langsung tersedia (hasilnya Option). Untuk `f64`, pakai `fold(awal, fungsi)`: mulai dari nilai awal, lalu gabungkan setiap element satu per satu. `copied()` mengubah `&f64` menjadi `f64`. `f64::min` adalah function yang dioper langsung tanpa closure.'),
    awas('Jangan memanggil `v.push(...)` saat sedang memegang reference ke element v (misalnya `let p = &v[0];`). Compiler menolak (E0502) karena `push` bisa me-move seluruh isi ke memori baru.'),
    gaya(['rs_ptr_arg', 'rs_len_zero'], 'Terima `&[T]` alih-alih `&Vec<T>` bila hanya membaca, dan tulis `is_empty()` alih-alih `len() == 0`.', R`fn kosong(v: &Vec<i32>) -> bool {
    v.len() == 0
}`, R`fn kosong(v: &[i32]) -> bool {
    v.is_empty()
}`),
    ...ringkasan('`Vec<T>`: `vec![..]`, `Vec::new()`, `with_capacity`.', '`push`/`pop`/`insert`/`remove`/`clear`/`extend`; `get` untuk akses aman.', '`&v`, `&mut v`, `v` di `for`: immutable borrow, mutable borrow, pindahkan.', 'Closure `|x| ...`; `retain`, `sort`, `sort_by`, `dedup`, `contains`.', 'Min/max f64 dengan `fold`; urutkan f64 dengan `total_cmp`.'),
  ],
  'rs-212-hashmap': [
    ...tujuan('Menyimpan pasangan kunci → nilai dengan `HashMap`.', 'Menambah, membaca, mengubah, dan menghapus entri.', 'Memakai Entry API (`entry().or_insert()`) untuk menghitung dan menjumlahkan.', 'Menelusuri HashMap dan memahami bahwa urutannya acak.', 'Memilih entri terbesar dengan comparator berlapis.'),
    h('HashMap: kamus kunci → nilai'),
    p('`HashMap<K, V>` menyimpan pasangan **kunci** ber-type K dan **nilai** ber-type V, dan bisa mencari nilai berdasarkan kunci dengan sangat cepat. Setara `dict` di Python. HashMap tidak termasuk *prelude*, jadi perlu diimpor dengan `use std::collections::HashMap;`.'),
    kode('Dasar HashMap', R`use std::collections::HashMap;

fn main() {
    let mut harga: HashMap<String, u32> = HashMap::new();
    harga.insert(String::from("kopi"), 25_000);
    harga.insert(String::from("teh"), 10_000);
    harga.insert(String::from("kopi"), 27_000);
    println!("jumlah: {}", harga.len());
    println!("{:?}", harga.get("kopi"));
    println!("{:?}", harga.get("susu"));
    println!("ada teh? {}", harga.contains_key("teh"));
    if let Some(h) = harga.get("teh") {
        println!("teh Rp{h}");
    }
    let lama = harga.remove("teh");
    println!("dihapus {:?}, sisa {:?}", lama, harga);
}`, '`insert` dengan kunci yang sudah ada **menimpa** nilainya. `get` mengembalikan `Option<&V>`. Meski kuncinya `String`, mencari cukup dengan `&str` (`"kopi"`).'),
    h('Mengubah nilai yang ada'),
    kode('get_mut dan Entry API', R`use std::collections::HashMap;

fn main() {
    let mut stok: HashMap<&str, u32> = HashMap::new();
    stok.insert("beras", 10);
    if let Some(n) = stok.get_mut("beras") {
        *n += 5;
    }
    *stok.entry("gula").or_insert(0) += 3;
    *stok.entry("beras").or_insert(0) += 1;
    stok.entry("garam").or_insert(7);
    println!("{:?}", stok.get("beras"));
    println!("{:?}", stok.get("gula"));
    println!("{:?}", stok.get("garam"));
}`, '`entry(kunci)` membuka "tempat" untuk kunci itu. `.or_insert(awal)` mengisi nilai awal **hanya bila** kunci belum ada, lalu mengembalikan `&mut V` ke nilainya. `*... += 1` mengubahnya. Satu baris ini menggantikan "cek ada, kalau tidak buat, lalu tambah".'),
    h('Pattern menghitung (frekuensi)'),
    kode('Menghitung dan menjumlahkan', R`use std::collections::HashMap;

fn main() {
    let teks = "kopi teh Kopi susu teh kopi";
    let mut frek: HashMap<String, usize> = HashMap::new();
    for kata in teks.split_whitespace() {
        *frek.entry(kata.to_lowercase()).or_insert(0) += 1;
    }
    println!("kopi: {:?}", frek.get("kopi"));

    let panen = [("Sibolga", 12), ("Barus", 7), ("Sibolga", 3)];
    let mut total: HashMap<&str, u32> = HashMap::new();
    for &(kec, ton) in &panen {
        *total.entry(kec).or_insert(0) += ton;
    }
    println!("Sibolga: {:?}, Barus: {:?}", total.get("Sibolga"), total.get("Barus"));
}`, 'Dua pattern paling sering di analisis data: menghitung kemunculan, dan menjumlahkan per kelompok (*group by*).'),
    h('Menelusuri HashMap'),
    kode('Iteration dan urutan', R`use std::collections::HashMap;

fn main() {
    let mut nilai = HashMap::new();
    nilai.insert("Ani", 90);
    nilai.insert("Budi", 75);
    nilai.insert("Citra", 82);
    for (nama, n) in &nilai {
        println!("{nama}: {n}");
    }
    let mut urut: Vec<(&&str, &i32)> = nilai.iter().collect();
    urut.sort();
    println!("{:?}", urut);
    let total: i32 = nilai.values().sum();
    println!("total {total}, kunci {:?}", nilai.keys().count());
}`, 'Urutan iteration HashMap **acak** dan bisa berbeda setiap kali program dijalankan. Bila butuh urutan, kumpulkan ke Vec lalu urutkan, atau pakai `BTreeMap` (pelajaran HashSet & BTree). `keys()` dan `values()` menelusuri kunci atau nilai saja.'),
    h('Memilih entri terbesar'),
    kode('max_by dengan pemecah seri', R`use std::collections::HashMap;

fn main() {
    let mut f: HashMap<String, usize> = HashMap::new();
    f.insert(String::from("teh"), 3);
    f.insert(String::from("kopi"), 3);
    f.insert(String::from("susu"), 1);
    let juara = f
        .iter()
        .max_by(|a, b| a.1.cmp(b.1).then(b.0.cmp(a.0)))
        .map(|(k, &n)| (k.clone(), n));
    println!("{:?}", juara);
}`, '`max_by` memilih element terbesar menurut comparator. `a.1.cmp(b.1)` membandingkan hitungan; bila sama, `.then(b.0.cmp(a.0))` membandingkan kunci secara terbalik, sehingga kunci yang lebih awal secara alfabet dianggap "lebih besar" dan menang. `map` mengubah pasangan reference menjadi nilai milik sendiri.'),
    tabel(['Metode', 'Fungsi'], ['`insert(k, v)`', 'tambah / timpa'], ['`get(&k)`', '`Option<&V>`'], ['`get_mut(&k)`', '`Option<&mut V>`'], ['`remove(&k)`', 'hapus, kembalikan `Option<V>`'], ['`contains_key(&k)`', 'ada atau tidak'], ['`entry(k).or_insert(v)`', 'ambil atau buat, kembalikan `&mut V`'], ['`keys()`, `values()`, `iter()`', 'menelusuri'], ['`len()`, `is_empty()`', 'ukuran']),
    info('Kunci HashMap harus bisa di-*hash* dan dibandingkan (trait `Hash` + `Eq`): `String`, `&str`, integer, `char`, `bool`, tuple dari type itu. `f64` tidak bisa menjadi kunci. Struct buatanmu bisa, dengan `#[derive(Hash, PartialEq, Eq)]`.'),
    ...ringkasan('`use std::collections::HashMap;` lalu `HashMap::new()`.', '`insert`, `get`, `get_mut`, `remove`, `contains_key`.', '`*map.entry(k).or_insert(0) += x;` untuk menghitung dan menjumlahkan.', 'Urutan iteration acak; urutkan sendiri bila perlu.'),
  ],
  'rs-213-iterator': [
    ...tujuan('Memahami iterator: object yang menghasilkan element satu per satu, secara lazy (*lazy*).', 'Membedakan `iter()`, `iter_mut()`, `into_iter()`.', 'Merangkai adapter (`map`, `filter`, `enumerate`, `take`, `skip`, `rev`) dan consumer (`collect`, `sum`, `count`, `any`, `all`, `find`, `min`, `max`).', 'Menulis closure dengan benar, termasuk pattern `|&x|` dan `|&&x|`.', 'Memakai `copied()`/`cloned()` dan turbofish `collect::<Vec<_>>()`.'),
    h('Apa itu iterator?'),
    p('Iterator adalah sesuatu yang bisa ditanya "element berikutnya?" berulang kali, dan menjawab `Some(elemen)` atau `None` bila habis. Semua `for` di Rust sebenarnya memakai iterator. Kekuatannya: kamu bisa **merangkai** operasi seperti channel pipa, tanpa menulis loop dan variable sementara.'),
    kode('next() secara manual', R`fn main() {
    let v = vec![10, 20, 30];
    let mut it = v.iter();
    println!("{:?}", it.next());
    println!("{:?}", it.next());
    println!("{:?}", it.next());
    println!("{:?}", it.next());
}`, '`for x in v.iter()` melakukan persis ini: memanggil `next()` sampai `None`.'),
    h('Adapter dan consumer'),
    p('**Adapter** mengubah iterator menjadi iterator lain (`map`, `filter`, ...). Adapter bersifat **lazy**: tidak ada yang dihitung sampai ada **consumer** yang meminta hasilnya (`collect`, `sum`, `count`, ...).'),
    kode('Rantai iterator', R`fn main() {
    let nilai = vec![55, 80, 92, 40, 71];
    let lulus: Vec<i32> = nilai.iter().filter(|&&n| n >= 70).copied().collect();
    let bonus: Vec<i32> = nilai.iter().map(|n| n + 5).collect();
    let jumlah_lulus = nilai.iter().filter(|&&n| n >= 70).count();
    let total: i32 = nilai.iter().sum();
    println!("{:?} {:?} {jumlah_lulus} {total}", lulus, bonus);
}`, 'Baca dari kiri ke kanan: "ambil nilai, saring yang ≥ 70, salin, kumpulkan ke Vec". Type hasil `collect` ditulis di variable (`: Vec<i32>`) atau dengan turbofish `collect::<Vec<_>>()` (`_` = biarkan compiler menebak isinya).'),
    kode('Perhatian: adapter tanpa consumer tidak melakukan apa pun', R`fn main() {
    let v = vec![1, 2, 3];
    v.iter().map(|x| println!("{x}"));
    println!("tidak ada yang tercetak di atas");
}`, 'Program ini jalan, tetapi compiler memberi warning *unused `Map` that must be used: iterators are lazy*. Karena warning ini, contoh ini tidak mencetak angka apa pun. Untuk efek samping seperti mencetak, pakai `for` atau `.for_each(...)`.'),
    h('Closure dan reference: |x|, |&x|, |&&x|'),
    p('Ini bagian yang paling membingungkan pemula. `v.iter()` menghasilkan **reference** `&T`. `map` menerima element itu apa adanya, tetapi `filter` menerima **reference ke element**, jadi `&&T`. Pattern di parameter closure bisa membongkar reference tersebut.'),
    tabel(['Rantai', 'Yang diterima closure', 'Penulisan umum'], ['`v.iter().map(...)`', '`&i32`', '`|x| x * 2` (operator otomatis menembus &) atau `|&x| x * 2`'], ['`v.iter().filter(...)`', '`&&i32`', '`|&&x| x > 0` atau `|x| **x > 0`'], ['`v.iter().copied().filter(...)`', '`&i32`', '`|&x| x > 0`'], ['`v.into_iter().map(...)`', '`i32`', '`|x| x * 2`']),
    kode('Lebih sederhana dengan copied', R`fn main() {
    let v = vec![3, -1, 4, -5];
    let a: Vec<i32> = v.iter().filter(|&&x| x > 0).copied().collect();
    let b: Vec<i32> = v.iter().copied().filter(|&x| x > 0).collect();
    let c: Vec<i32> = v.iter().copied().filter(|x| *x > 0).collect();
    println!("{:?} {:?} {:?}", a, b, c);
}`, 'Ketiganya sama. `copied()` (untuk type Copy) atau `cloned()` (untuk type Clone seperti String) mengubah `&T` menjadi `T`, sehingga closure setelahnya lebih mudah ditulis.'),
    h('Consumer yang sering dipakai'),
    kode('any, all, find, position, min, max', R`fn main() {
    let v = vec![4, 8, 15, 16, 23];
    println!("ada ganjil? {}", v.iter().any(|x| x % 2 == 1));
    println!("semua positif? {}", v.iter().all(|&x| x > 0));
    println!("pertama > 10: {:?}", v.iter().find(|&&x| x > 10));
    println!("posisi 16: {:?}", v.iter().position(|&x| x == 16));
    println!("min {:?} max {:?}", v.iter().min(), v.iter().max());
    println!("terakhir {:?}", v.iter().last());
}`, '`any` = setidaknya satu, `all` = semua. `find` mengembalikan element pertama yang cocok (Option), `position` index-nya.'),
    h('Adapter yang sering dipakai'),
    kode('enumerate, take, skip, rev, chain', R`fn main() {
    let nama = ["Ani", "Budi", "Citra", "Dewi"];
    for (i, n) in nama.iter().enumerate() {
        print!("{}.{n} ", i + 1);
    }
    println!();
    let dua_pertama: Vec<_> = nama.iter().take(2).collect();
    let lewati_satu: Vec<_> = nama.iter().skip(1).collect();
    let terbalik: Vec<_> = nama.iter().rev().collect();
    println!("{:?} {:?} {:?}", dua_pertama, lewati_satu, terbalik);
    let gabung: Vec<i32> = (1..=3).chain(7..=8).collect();
    println!("{:?}", gabung);
}`),
    h('Mengubah teks dengan iterator'),
    kode('map pada &str', R`fn main() {
    let nama = ["ani", "budi"];
    let besar: Vec<String> = nama.iter().map(|n| n.to_uppercase()).collect();
    let panjang: usize = nama.iter().map(|n| n.chars().count()).sum();
    let gabung = nama.join(", ");
    println!("{:?} {panjang} {gabung}", besar);
}`),
    tabel(['Konsumen', 'Hasil'], ['`collect()`', 'Vec, String, HashMap, ... (type ditentukan)'], ['`sum()`, `product()`', 'jumlah, hasil kali'], ['`count()`', 'banyaknya element'], ['`min()`, `max()`', 'Option (integer, teks)'], ['`any(f)`, `all(f)`', 'bool'], ['`find(f)`, `position(f)`', 'Option element / index'], ['`last()`, `nth(i)`', 'Option'], ['`for_each(f)`', 'menjalankan f untuk setiap element']),
    gaya(['rs_needless_range_loop'], 'Untuk menelusuri koleksi, gunakan iterator, bukan index.', R`fn total(v: &[i32]) -> i32 {
    let mut t = 0;
    for i in 0..v.len() {
        t += v[i];
    }
    t
}`, R`fn total(v: &[i32]) -> i32 {
    v.iter().sum()
}`),
    ...ringkasan('Iterator menghasilkan element satu per satu; adapter lazy, consumer menjalankan.', '`map`, `filter`, `enumerate`, `take`, `skip`, `rev`, `chain` untuk mengubah aliran.', '`collect`, `sum`, `count`, `any`, `all`, `find`, `min`, `max` untuk mengambil hasil.', '`iter().filter` menerima `&&T`; `copied()` menyederhanakan.'),
  ],
  'rs-214-iterator-lanjut': [
    ...tujuan('Memasangkan dua deret dengan `zip`.', 'Menelusuri jendela geser (`windows`) dan potongan (`chunks`).', 'Merangkum dengan `fold` dan memilih element terbaik dengan `max_by` / `min_by`.', 'Memakai `flat_map`, `filter_map`, `take_while`, `skip_while`, `step_by`, `scan` sesuai kebutuhan.'),
    h('zip: memasangkan dua deret'),
    kode('zip', R`fn main() {
    let hari = ["Senin", "Selasa", "Rabu"];
    let hujan = [12.0, 0.0, 7.5, 99.0];
    for (h, mm) in hari.iter().zip(hujan.iter()) {
        println!("{h}: {mm} mm");
    }
    let total: f64 = hari.iter().zip(&hujan).map(|(_, mm)| mm).sum();
    println!("total {total}");
}`, '`zip` berhenti di deret yang lebih pendek (nilai 99.0 diabaikan). Setiap element berupa tuple `(a, b)`.'),
    h('windows dan chunks'),
    kode('Jendela geser dan potongan', R`fn main() {
    let harga = [100.0, 104.0, 101.0, 110.0, 108.0];
    let selisih: Vec<f64> = harga.windows(2).map(|w| w[1] - w[0]).collect();
    println!("perubahan: {:?}", selisih);
    let rata3: Vec<f64> = harga.windows(3).map(|w| w.iter().sum::<f64>() / 3.0).collect();
    println!("rata-rata bergerak 3: {:?}", rata3);
    for c in [1, 2, 3, 4, 5, 6, 7].chunks(3) {
        println!("kelompok {:?}", c);
    }
}`, '`windows(n)` menghasilkan setiap potongan **bertumpuk** sepanjang n (untuk selisih harian dan rata-rata bergerak). `chunks(n)` membagi menjadi potongan **tidak bertumpuk**; potongan terakhir boleh lebih pendek. Keduanya menghasilkan slice `&[T]`.'),
    h('fold: merangkum dengan accumulator'),
    kode('fold', R`fn main() {
    let rasio = [1.1, 0.9, 1.2];
    let pertumbuhan = rasio.iter().fold(1.0, |acc, r| acc * r);
    println!("{pertumbuhan:.3}");
    let kalimat = ["kopi", "teh", "susu"].iter().fold(String::new(), |mut acc, k| {
        if !acc.is_empty() {
            acc.push('+');
        }
        acc.push_str(k);
        acc
    });
    println!("{kalimat}");
}`, '`fold(awal, |akumulator, elemen| ...)`: accumulator dimulai dari `awal`, lalu diperbarui setiap element. `sum`, `product`, `count`, `max` sebenarnya bisa ditulis dengan fold.'),
    h('max_by dan min_by'),
    kode('Posisi nilai terbesar', R`fn main() {
    let v: [f64; 4] = [3.0, 9.5, 2.0, 9.5];
    let puncak = v
        .iter()
        .enumerate()
        .max_by(|a, b| a.1.total_cmp(b.1).then(b.0.cmp(&a.0)))
        .map(|(i, _)| i);
    println!("{:?}", puncak);
    let terpendek = ["sibolga", "barus", "sorkam"].iter().min_by_key(|s| s.len());
    println!("{:?}", terpendek);
}`, '`max_by` mengembalikan element **terakhir** bila ada yang seri. Pemecah seri `.then(b.0.cmp(&a.0))` membuat index lebih kecil menang. `min_by_key(f)` dan `max_by_key(f)` lebih ringkas bila cukup membandingkan satu kunci (tidak untuk f64).'),
    h('Adapter lain yang berguna'),
    kode('filter_map, flat_map, take_while, step_by', R`fn main() {
    let isian = ["12", "x", "7", "", "30"];
    let angka: Vec<u32> = isian.iter().filter_map(|s| s.parse().ok()).collect();
    println!("{:?}", angka);
    let kata: Vec<&str> = ["ikan bakar", "kopi"].iter().flat_map(|s| s.split(' ')).collect();
    println!("{:?}", kata);
    let awal_naik: Vec<i32> = [1, 3, 5, 2, 8].iter().copied().take_while(|&x| x < 5).collect();
    println!("{:?}", awal_naik);
    let genap: Vec<i32> = (0..=10).step_by(2).collect();
    println!("{:?}", genap);
}`, '`filter_map` = map yang menghasilkan Option, lalu membuang yang None (sangat berguna untuk parse). `flat_map` meratakan hasil yang berupa iterator. `take_while` berhenti saat syarat pertama kali salah.'),
    tabel(['Butuh', 'Pakai'], ['pasangkan dua deret', '`zip`'], ['selisih / rata-rata bergerak', '`windows(n)`'], ['bagi per kelompok', '`chunks(n)`'], ['rangkum menjadi satu nilai', '`fold`'], ['element terbaik dengan comparator', '`max_by`, `min_by`'], ['map + buang yang gagal', '`filter_map`'], ['ratakan list bersarang', '`flat_map`, `flatten`']),
    awas('`chunks(0)` panic. Pastikan ukuran potongan lebih dari 0.'),
    ...ringkasan('`zip` memasangkan; `windows` bertumpuk; `chunks` tidak bertumpuk.', '`fold(awal, |acc, x| ...)` merangkum.', '`max_by` + `.then(...)` untuk pemecah seri.', '`filter_map`, `flat_map`, `take_while`, `step_by` sesuai kebutuhan.'),
  ],
  'rs-215-closure': [
    ...tujuan('Memahami bagaimana closure menangkap lingkungannya: mem-borrow, mutable borrow, atau memiliki (`move`).', 'Mengenal tiga trait closure: `Fn`, `FnMut`, `FnOnce`.', 'Menulis function yang menerima closure (generic `F: Fn(..)` atau `impl Fn(..)`).', 'Mengembalikan closure dari function dengan `impl Fn` dan `move`.', 'Mengurutkan dengan closure comparator berlapis.'),
    h('Closure menangkap variable'),
    kode('Tiga cara menangkap', R`fn main() {
    let batas = 70;
    let lulus = |n: i32| n >= batas;
    println!("{}", lulus(75));

    let mut hitung = 0;
    let mut tambah = || hitung += 1;
    tambah();
    tambah();
    println!("hitung = {hitung}");

    let nama = String::from("Ani");
    let ambil = move || nama.len();
    println!("{}", ambil());
}`, 'Closure pertama **mem-borrow** `batas`. Closure kedua **mutable borrow** `hitung` sehingga closure-nya sendiri harus `mut`. Closure ketiga memakai `move` sehingga **memiliki** `nama`; setelah itu `nama` tidak bisa dipakai di luar.'),
    tabel(['Trait', 'Closure bisa', 'Contoh'], ['`Fn`', 'dipanggil berkali-kali, hanya membaca tangkapannya', '`|x| x * k`'], ['`FnMut`', 'dipanggil berkali-kali, mengubah tangkapannya', '`|| hitung += 1`'], ['`FnOnce`', 'dipanggil sekali, karena me-move tangkapannya keluar', '`move || nama` (mengembalikan nama)']),
    h('Function yang menerima closure'),
    kode('Generic F: Fn dan impl Fn', R`fn terapkan<F: Fn(i32) -> i32>(v: &[i32], f: F) -> Vec<i32> {
    v.iter().map(|&x| f(x)).collect()
}

fn hitung_jika(v: &[i32], syarat: impl Fn(i32) -> bool) -> usize {
    v.iter().filter(|&&x| syarat(x)).count()
}

fn kuadrat(x: i32) -> i32 {
    x * x
}

fn main() {
    let data = [1, -2, 3, -4];
    println!("{:?}", terapkan(&data, |x| x + 10));
    println!("{:?}", terapkan(&data, kuadrat));
    let batas = 0;
    println!("{}", hitung_jika(&data, |x| x > batas));
}`, '`F: Fn(i32) -> i32` artinya "F adalah type apa pun yang bisa dipanggil dengan i32 dan mengembalikan i32". `impl Fn(i32) -> bool` di posisi parameter adalah singkatan yang setara. Function biasa (`kuadrat`) juga bisa dioper.'),
    kode('FnMut untuk closure yang mengubah', R`fn ulangi<F: FnMut()>(n: u32, mut f: F) {
    for _ in 0..n {
        f();
    }
}

fn main() {
    let mut log = Vec::new();
    ulangi(3, || log.push("ping"));
    println!("{:?}", log);
}`),
    h('Mengembalikan closure'),
    kode('Pabrik closure', R`fn buat_pengali(k: i32) -> impl Fn(i32) -> i32 {
    move |x| x * k
}

fn ambang(v: &[f64]) -> impl Fn(f64) -> bool + use<> {
    let rata = v.iter().sum::<f64>() / v.len() as f64;
    move |x| x > rata
}

fn main() {
    let tiga_kali = buat_pengali(3);
    println!("{} {}", tiga_kali(5), buat_pengali(10)(2));
    let di_atas = ambang(&[2.0, 4.0, 6.0]);
    println!("{} {}", di_atas(5.0), di_atas(3.0));
}`, '`move` wajib: closure harus memiliki `k` (atau `rata`) karena local variable function akan hilang saat function selesai. `impl Fn(..)` di posisi kembalian berarti "suatu type closure tertentu". Tambahan `+ use<>` menyatakan bahwa closure **tidak** mem-borrow apa pun dari parameter `v`, sehingga boleh hidup lebih lama dari `v`.'),
    h('Mengurutkan dengan closure'),
    kode('then pada Ordering', R`fn main() {
    let mut nama = vec![
        String::from("Sorkam"),
        String::from("Barus"),
        String::from("Pandan"),
        String::from("Sibolga"),
    ];
    nama.sort_by(|a, b| a.len().cmp(&b.len()).then(a.cmp(b)));
    println!("{:?}", nama);
    nama.sort_by_key(|s| std::cmp::Reverse(s.len()));
    println!("{:?}", nama);
}`, '`cmp` menghasilkan `Ordering` (Less, Equal, Greater). `.then(...)` dipakai hanya bila hasil pertama Equal. `sort_by_key` lebih ringkas untuk satu kunci; `Reverse` membalik urutannya.'),
    info('Closure yang tidak menangkap apa pun bisa diubah menjadi pointer function biasa (`fn(i32) -> i32`). Di kebanyakan kasus kamu cukup memakai `impl Fn` dan membiarkan compiler mengatur sisanya.'),
    ...ringkasan('Closure menangkap dengan pinjam, mutable borrow, atau `move`.', '`Fn`, `FnMut`, `FnOnce` menggambarkan cara closure memakai tangkapannya.', 'Terima closure dengan `F: Fn(..)` / `impl Fn(..)`; kembalikan dengan `impl Fn(..)` + `move`.', '`sort_by` + `cmp` + `.then` untuk urutan berlapis.'),
  ],
  'rs-216-set-btree': [
    ...tujuan('Menyimpan nilai unik dengan `HashSet` dan `BTreeSet`.', 'Memakai operasi set: intersection, gabungan, selisih.', 'Memakai `BTreeMap` saat butuh kunci terurut.', 'Memilih koleksi yang tepat untuk setiap kebutuhan.'),
    h('Set: tidak ada duplikat'),
    kode('HashSet', R`use std::collections::HashSet;

fn main() {
    let mut dikunjungi = HashSet::new();
    println!("{}", dikunjungi.insert("Sibolga"));
    println!("{}", dikunjungi.insert("Barus"));
    println!("{}", dikunjungi.insert("Sibolga"));
    println!("jumlah {} ada Barus? {}", dikunjungi.len(), dikunjungi.contains("Barus"));
    let unik: HashSet<i32> = [3, 1, 3, 2, 1].into_iter().collect();
    println!("{} nilai unik", unik.len());
}`, '`insert` mengembalikan `true` bila nilai baru ditambahkan dan `false` bila sudah ada. Mengumpulkan ke HashSet adalah cara tercepat membuang duplikat. Seperti HashMap, urutannya acak.'),
    h('BTreeSet dan BTreeMap: selalu terurut'),
    kode('Terurut otomatis', R`use std::collections::{BTreeMap, BTreeSet};

fn main() {
    let unik: BTreeSet<i32> = [5, 1, 5, 3, 1].iter().copied().collect();
    println!("{:?}", unik);
    let v: Vec<i32> = unik.into_iter().collect();
    println!("{:?}", v);

    let mut per_tahun = BTreeMap::new();
    per_tahun.insert(2026, "SE2026");
    per_tahun.insert(2020, "SP2020");
    per_tahun.insert(2023, "ST2023");
    for (tahun, sensus) in &per_tahun {
        println!("{tahun}: {sensus}");
    }
    println!("{:?}", per_tahun.first_key_value());
}`, '`BTreeSet` dan `BTreeMap` menyimpan isinya terurut berdasarkan kunci, sehingga iteration selalu dari kecil ke besar. Sedikit lebih lambat dari versi Hash, tetapi hasilnya deterministik: cocok untuk laporan dan testing.'),
    h('Operasi set'),
    kode('intersection, union, difference', R`use std::collections::BTreeSet;

fn main() {
    let a: BTreeSet<&str> = ["kopi", "teh", "susu"].into_iter().collect();
    let b: BTreeSet<&str> = ["teh", "jus", "kopi"].into_iter().collect();
    let irisan: Vec<&&str> = a.intersection(&b).collect();
    let gabungan: Vec<&&str> = a.union(&b).collect();
    let hanya_a: Vec<&&str> = a.difference(&b).collect();
    println!("{:?} {:?} {:?}", irisan, gabungan, hanya_a);
}`, 'Karena set-nya berisi `&str`, iteration-nya menghasilkan `&&str`. Ubah ke `String` dengan `.map(|s| s.to_string())` bila perlu.'),
    h('Histogram dengan BTreeMap'),
    kode('Mengelompokkan ke range', R`use std::collections::BTreeMap;

fn main() {
    let umur = [34, 37, 8, 52, 31, 15];
    let lebar = 10;
    let mut kelompok: BTreeMap<u32, usize> = BTreeMap::new();
    for &u in &umur {
        *kelompok.entry(u / lebar * lebar).or_insert(0) += 1;
    }
    for (bawah, n) in &kelompok {
        println!("{bawah}-{}: {}", bawah + lebar - 1, "#".repeat(*n));
    }
}`, '`u / lebar * lebar` membulatkan ke bawah ke kelipatan lebar (34 menjadi 30) karena pembagian integer.'),
    tabel(['Koleksi', 'Kapan dipakai'], ['`Vec<T>`', 'daftar berurutan, boleh duplikat (pilihan bawaan)'], ['`HashMap<K, V>`', 'cari cepat berdasarkan kunci, urutan tidak penting'], ['`BTreeMap<K, V>`', 'kunci perlu terurut, atau perlu range kunci'], ['`HashSet<T>`', 'cek keanggotaan cepat, buang duplikat'], ['`BTreeSet<T>`', 'nilai unik dan terurut'], ['`VecDeque<T>`', 'antrean: tambah/ambil cepat di kedua ujung']),
    ...ringkasan('Set menyimpan nilai unik; `insert` memberi tahu apakah nilai baru.', 'Versi BTree selalu terurut; versi Hash lebih cepat tetapi acak.', '`intersection`, `union`, `difference` untuk operasi set.', '`BTreeMap` + `entry` untuk histogram terurut.'),
  ],
  'rs-217-tugas-rekap': [
    ...tujuan('Menggabungkan struct, Result, `?`, Vec, HashMap, iterator, dan sorting dalam satu tugas pengolahan data.', 'Membaca teks CSV sederhana baris demi baris dengan error message bernomor baris.'),
    h('Alur tugas'),
    langkah('Pecah teks menjadi baris dengan `lines()`, beri nomor dengan `enumerate()`, lewati header dengan `skip(1)`.', 'Untuk setiap baris tidak kosong: pecah per koma, `trim` setiap kolom, periksa jumlah kolom, ubah angka dengan `parse`.', 'Bila error, tambahkan nomor baris dengan `map_err` lalu teruskan dengan `?`.', 'Kelompokkan penduduk per kecamatan dengan HashMap + entry.', 'Ubah HashMap menjadi Vec dan urutkan dengan comparator berlapis.'),
    kode('Contoh input dan cara membacanya', R`fn main() {
    let teks = "kecamatan,desa,rt,penduduk
Sibolga Kota,Pasar Baru,4,1200
Sibolga Utara,Angin Nauli, 6 ,980

Sibolga Kota,Pancuran Gerobak,3,860";
    for (i, baris) in teks.lines().enumerate().skip(1) {
        if baris.trim().is_empty() {
            continue;
        }
        let kolom: Vec<&str> = baris.split(',').map(str::trim).collect();
        println!("baris {}: {:?}", i + 1, kolom);
    }
}`, 'Nomor baris di file = index enumerate + 1 (header adalah baris 1). `map(str::trim)` memanggil `trim` pada setiap kolom; `str::trim` adalah nama function yang dioper langsung, setara `|s| s.trim()`.'),
    kode('Closure kecil untuk parse berulang', R`fn main() {
    let angka = |s: &str| s.parse::<u32>().map_err(|_| format!("angka tidak valid: {s}"));
    println!("{:?} {:?}", angka("12"), angka("dua"));
}`, 'Karena dua kolom diparse dengan cara yang sama, closure menghindari kode berulang. Di dalam function yang mengembalikan Result, panggil `angka(kolom[2])?`.'),
    kode('Rekap dan urutkan', R`use std::collections::HashMap;

fn main() {
    let data = [("Sibolga Kota", 1200), ("Sibolga Utara", 980), ("Sibolga Kota", 860), ("Barus", 2060)];
    let mut total: HashMap<String, u32> = HashMap::new();
    for &(kec, n) in &data {
        *total.entry(kec.to_string()).or_insert(0) += n;
    }
    let mut hasil: Vec<(String, u32)> = total.into_iter().collect();
    hasil.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
    println!("{:?}", hasil);
}`, 'Urut total **turun** (`b.1.cmp(&a.1)`), lalu bila seri, nama **naik** (`a.0.cmp(&b.0)`). Di contoh ini Barus dan Sibolga Kota sama-sama 2060, sehingga Barus didahulukan.'),
    gaya(['rs_rustfmt', 'rs_nama_tipe'], 'Struct UpperCamelCase, function snake_case, rapikan dengan rustfmt.'),
    ...ringkasan('`lines().enumerate().skip(1)` untuk membaca CSV dengan nomor baris.', 'Error diberi konteks dengan `map_err` lalu `?`.', 'HashMap + entry untuk group by; Vec + `sort_by` berlapis untuk urutan akhir.'),
  ],
};

