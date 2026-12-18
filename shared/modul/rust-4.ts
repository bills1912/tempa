/** Modul Belajar Rust — Level 2 (Dasar), modul 4: koleksi, iterator & closure. */
import { R, awas, contoh, h, langkah, p } from './penjelasan/bantu.ts';
import { modul } from './tipe.ts';

export const RS_KOLEKSI = modul({
  id: 'rs-koleksi', bahasa: 'rust', level: 2, track: 'fondasi',
  judul: 'Koleksi, iterator & closure',
  ringkas: 'Vec, HashMap, HashSet, BTreeMap, closure, dan rantai iterator (map, filter, fold, zip, windows, chunks): cara Rust mengolah data secara ringkas dan cepat.',
  ujian: [
    { tanya: 'Apa beda `v[10]` dan `v.get(10)` pada Vec berisi 3 element?', opsi: ['Keduanya mengembalikan None karena index-nya tidak ada', '`v[10]` panic, `get` → None', 'Keduanya panic dengan pesan index out of bounds', '`v.get(10)` panic, sedangkan `v[10]` mengembalikan 0'], jawab: 1, alasan: 'Index langsung memeriksa batas dan panic bila di luar. `get` mengembalikan Option sehingga bisa ditangani.' },
    { tanya: 'Cara idiomatis menambah hitungan sebuah kunci di HashMap adalah…', opsi: ['`*peta.entry(k).or_insert(0) += 1;`', '`peta[k] += 1;` (otomatis membuat kunci baru)', '`peta.add(k, 1);` (method bawaan HashMap)', '`peta.get(k) + 1;` lalu disimpan kembali'], jawab: 0, alasan: 'Entry API mengambil slot kunci, menyisipkan 0 bila belum ada, lalu mengembalikan `&mut` yang bisa ditambah.' },
    { tanya: 'Mengapa urutan iteration HashMap tidak bisa diandalkan?', opsi: ['Posisi ditentukan hash kunci', 'Karena HashMap rusak setelah lebih dari seribu element', 'Karena Rust mengacak urutan setiap kali satu baris dijalankan', 'Sebenarnya urutannya selalu alfabetis seperti BTreeMap'], jawab: 0, alasan: 'Gunakan `BTreeMap` bila butuh kunci terurut, atau kumpulkan ke Vec lalu urutkan.' },
    { tanya: 'Iterator di Rust bersifat *lazy*. Artinya…', opsi: ['Iterator lebih lambat daripada loop for biasa', 'Baru dihitung saat dikonsumsi', 'Iterator hanya bisa dipakai sekali selama program berjalan', 'Iterator otomatis berjalan paralel di semua inti CPU'], jawab: 1, alasan: '`v.iter().map(f)` belum menjalankan f. Baru dijalankan saat dikonsumsi (collect, sum, count, for).' },
    { tanya: 'Apa hasil kode ini?', kode: 'let v = vec![1, 2, 3, 4];\nlet x: i32 = v.iter().filter(|&&n| n % 2 == 0).map(|n| n * 10).sum();', opsi: ['100', '60', '40', '10'], jawab: 1, alasan: 'Genap: 2 dan 4, dikali 10 menjadi 20 dan 40, dijumlah 60.' },
    { tanya: 'Untuk mencari nilai maksimum di `Vec<f64>`, mengapa `v.iter().max()` ditolak?', opsi: ['f64 bukan Ord karena NaN', 'Karena Vec tidak punya method iter untuk type desimal', 'Karena max hanya didefinisikan untuk String dan char', 'Karena nilai maksimum hanya bisa dicari dengan loop for'], jawab: 0, alasan: 'NaN tidak bisa diurutkan dengan pasti, jadi f64 hanya PartialOrd. Pakai `max_by(|a, b| a.total_cmp(b))` atau `fold(f64::MIN, f64::max)`.' },
    { tanya: '`[1, 2, 3, 4].windows(2)` menghasilkan…', opsi: ['[1,2] dan [3,4] saja, tanpa tumpang tindih', '[1,2], [2,3], [3,4]', '[1], [2], [3], [4] masing-masing satu element', '[1,2,3,4] diulang dua kali berturut-turut'], jawab: 1, alasan: '`windows(n)` menggeser jendela selebar n satu langkah. `chunks(n)` membagi tanpa tumpang tindih.' },
    { tanya: 'Closure `|x| x + k` disebut "menangkap" k. Artinya…', opsi: ['k otomatis menjadi parameter kedua closure', 'Closure memakai k dari sekitarnya', 'k langsung dihapus dari memori setelah closure dibuat', 'k wajib dideklarasikan sebagai constant const'], jawab: 1, alasan: 'Closure bisa mem-borrow (atau dengan `move`, memiliki) variable di sekitarnya.' },
    { tanya: 'Return type yang tepat untuk function yang mengembalikan closure pengali adalah…', opsi: ['`fn(i32) -> i32` selalu', '`impl Fn(i32) -> i32`', '`Closure<i32>`', '`&dyn Fn`'], jawab: 1, alasan: '`impl Fn(i32) -> i32` mengembalikan closure (yang menangkap variable) tanpa heap allocation. Closure biasanya butuh `move`.' },
    { tanya: 'Koleksi yang tepat untuk "daftar kata unik, tanpa urutan"?', opsi: ['`Vec<String>`', '`HashSet<String>`', '`HashMap<String, ()>`', '`[String; 100]`'], jawab: 1, alasan: 'HashSet menyimpan nilai unik dengan pencarian cepat. BTreeSet bila butuh terurut.' },
    { tanya: '`v.iter()` vs `v.into_iter()` pada `Vec<String>`:', opsi: ['Sama saja, hanya beda nama untuk kenyamanan', '`iter` mem-borrow, `into_iter` memiliki', '`iter` jauh lebih lambat karena meng-copy setiap String', '`into_iter` hanya bisa dipakai untuk Vec berisi angka'], jawab: 1, alasan: 'Setelah `into_iter()`, vektor aslinya habis dipakai. `iter_mut()` memberi `&mut`.' },
    { tanya: 'Apa yang dilakukan `collect::<Vec<_>>()`?', opsi: ['Mengumpulkan ke Vec; `_` ditebak compiler', 'Menghapus element duplikat sebelum dimasukkan ke Vec', 'Mengurutkan semua element iterator dari kecil ke besar', 'Menghitung jumlah element lalu menyimpannya dalam Vec'], jawab: 0, alasan: 'collect bisa membuat banyak jenis koleksi (Vec, HashMap, String, …); type tujuan disebut lewat anotasi atau turbofish.' },
  ],
}, [
  {
    id: 'rs-211-vec', minutes: 30,
    title: 'Vec: daftar yang bisa bertambah',
    kasus: 'Data pengukuran harian tidak diketahui jumlahnya di awal. Vec adalah koleksi paling sering dipakai di Rust: kamu akan menghitung statistik, menambah data unik, membuang nilai tidak valid, dan mengurutkan.',
    brief: ['`statistik(v: &[f64]) -> Option<(f64, f64, f64)>`: (minimum, maksimum, rata-rata); None bila kosong.', '`tambah_unik(v: &mut Vec<i32>, x: i32) -> bool`: tambahkan x bila belum ada; kembalikan true bila ditambahkan.', '`buang_negatif(v: &mut Vec<i32>)`: hapus semua nilai negatif (di tempat).', '`urut_turun(v: &mut [i32])`: urutkan dari besar ke kecil.'],
    hints: ['[[let mut kecil = f64::INFINITY;]] atau [[v.iter().copied().fold(f64::INFINITY, f64::min)]]', '[[if v.contains(&x) { return false; } v.push(x); true]]', '[[v.retain(|&x| x >= 0)]]', '[[v.sort_unstable_by(|a, b| b.cmp(a))]] atau sort lalu reverse'],
    materi: [],
    panduan: [
      h('Function 1: statistik'),
      contoh(['`[3.0, 1.0, 5.0, 3.0]`', '`Some((1.0, 5.0, 3.0))`'], ['`[]`', '`None`']),
      langkah('Bila `v.is_empty()`, kembalikan None.', 'Cari minimum dan maksimum dengan loop (mulai dari `f64::INFINITY` dan `f64::NEG_INFINITY`) atau dengan `fold`.', 'Rata-rata = jumlah / panjang.', 'Kembalikan `Some((kecil, besar, rata))`.'),
      h('Function 2: tambah_unik'),
      contoh(['v = `[1, 2]`, x = 3', 'true; v = `[1, 2, 3]`'], ['v = `[1, 2]`, x = 2', 'false; v tetap']),
      langkah('`if v.contains(&x) { return false; }`', '`v.push(x);` lalu `true`.'),
      h('Function 3: buang_negatif'),
      contoh(['`[3, -1, 0, -7, 5]`', '`[3, 0, 5]`']),
      langkah('`v.retain(|&x| x >= 0);` (nol dipertahankan).'),
      h('Function 4: urut_turun'),
      contoh(['`[3, 9, 1, 5]`', '`[9, 5, 3, 1]`']),
      langkah('`v.sort_unstable_by(|a, b| b.cmp(a));`.'),
    ],
    starter: R`fn statistik(v: &Vec<f64>) -> Option<(f64, f64, f64)> {
    todo!()
}

fn tambah_unik(v: &mut Vec<i32>, x: i32) -> bool {
    v.push(x);
    true
}

fn buang_negatif(v: &mut Vec<i32>) {
    todo!()
}

fn urut_turun(v: &mut [i32]) {
    v.sort();
}
`,
    ref: R`fn statistik(v: &[f64]) -> Option<(f64, f64, f64)> {
    if v.is_empty() {
        return None;
    }
    let kecil = v.iter().copied().fold(f64::INFINITY, f64::min);
    let besar = v.iter().copied().fold(f64::NEG_INFINITY, f64::max);
    let rata = v.iter().sum::<f64>() / v.len() as f64;
    Some((kecil, besar, rata))
}

fn tambah_unik(v: &mut Vec<i32>, x: i32) -> bool {
    if v.contains(&x) {
        return false;
    }
    v.push(x);
    true
}

fn buang_negatif(v: &mut Vec<i32>) {
    v.retain(|&x| x >= 0);
}

fn urut_turun(v: &mut [i32]) {
    v.sort_unstable_by(|a, b| b.cmp(a));
}
`,
    tests: R`tes! {
    "Statistik" => { assert_eq!(statistik(&[3.0, 1.0, 5.0, 3.0]), Some((1.0, 5.0, 3.0))); assert_eq!(statistik(&[]), None); }
    "Tambah unik" => {
        let mut v = vec![1, 2];
        assert!(tambah_unik(&mut v, 3)); assert!(!tambah_unik(&mut v, 2));
        assert_eq!(v, vec![1, 2, 3]);
    }
    "Buang negatif" => { let mut v = vec![3, -1, 0, -7, 5]; buang_negatif(&mut v); assert_eq!(v, vec![3, 0, 5]); }
    "Urut turun" => { let mut v = vec![3, 9, 1, 5]; urut_turun(&mut v); assert_eq!(v, vec![9, 5, 3, 1]); }
}`,
  },
  {
    id: 'rs-212-hashmap', minutes: 30,
    title: 'HashMap: kunci → nilai',
    kasus: 'Menghitung frekuensi kata dalam isian bebas, menjumlahkan penduduk per kecamatan dari banyak baris data desa, dan menemukan kata yang paling sering muncul. Tiga tugas klasik yang diselesaikan dengan HashMap.',
    brief: ['`frekuensi(teks: &str) -> HashMap<String, usize>`: hitung kata (huruf kecil, dipisah spasi).', '`total_per_kecamatan(data: &[(&str, u32)]) -> HashMap<String, u32>`.', '`terbanyak(f: &HashMap<String, usize>) -> Option<(String, usize)>`: kata dengan hitungan tertinggi; bila seri, kata yang paling awal secara alfabet.'],
    hints: ['[[use std::collections::HashMap;]]', '[[*peta.entry(kata.to_lowercase()).or_insert(0) += 1;]]', 'Bandingkan dengan tuple: hitungan lebih besar, atau sama tetapi kata lebih kecil.'],
    materi: [],
    panduan: [
      h('Function 1: frekuensi'),
      contoh(['`"Kopi sawit KOPI karet kopi"`', '`{"kopi": 3, "sawit": 1, "karet": 1}`']),
      langkah('Impor HashMap di bagian atas.', 'Buat peta kosong, telusuri `split_whitespace()`.', 'Tambah hitungan dengan entry API, kunci berupa `kata.to_lowercase()`.'),
      h('Function 2: total_per_kecamatan'),
      contoh(['`[("Kota", 100), ("Utara", 50), ("Kota", 25)]`', '`{"Kota": 125, "Utara": 50}`']),
      langkah('Telusuri `for &(kec, n) in data`.', '`*peta.entry(kec.to_string()).or_insert(0) += n;`'),
      h('Function 3: terbanyak'),
      contoh(['`{"kopi": 3, "sawit": 1}`', '`Some(("kopi", 3))`'], ['`{"b": 2, "a": 2}`', '`Some(("a", 2))`'], ['peta kosong', '`None`']),
      langkah('Simpan kandidat terbaik `let mut terbaik: Option<(String, usize)> = None;`.', 'Untuk setiap `(k, &n)`, ganti kandidat bila belum ada, atau `n` lebih besar, atau `n` sama dan `k` lebih kecil secara alfabet.', 'Alternatif ringkas: `f.iter().max_by(|a, b| a.1.cmp(b.1).then(b.0.cmp(a.0)))`.'),
      awas('Karena urutan HashMap acak, aturan seri (alfabet) wajib agar hasilnya selalu sama.'),
    ],
    starter: R`use std::collections::HashMap;

fn frekuensi(teks: &str) -> HashMap<String, usize> {
    HashMap::new()
}

fn total_per_kecamatan(data: &[(&str, u32)]) -> HashMap<String, u32> {
    let mut peta = HashMap::new();
    for &(kec, n) in data {
        peta.insert(kec.to_string(), n);
    }
    peta
}

fn terbanyak(f: &HashMap<String, usize>) -> Option<(String, usize)> {
    todo!()
}
`,
    ref: R`use std::collections::HashMap;

fn frekuensi(teks: &str) -> HashMap<String, usize> {
    let mut peta = HashMap::new();
    for kata in teks.split_whitespace() {
        *peta.entry(kata.to_lowercase()).or_insert(0) += 1;
    }
    peta
}

fn total_per_kecamatan(data: &[(&str, u32)]) -> HashMap<String, u32> {
    let mut peta = HashMap::new();
    for &(kec, n) in data {
        *peta.entry(kec.to_string()).or_insert(0) += n;
    }
    peta
}

fn terbanyak(f: &HashMap<String, usize>) -> Option<(String, usize)> {
    f.iter()
        .max_by(|a, b| a.1.cmp(b.1).then(b.0.cmp(a.0)))
        .map(|(k, &n)| (k.clone(), n))
}
`,
    tests: R`tes! {
    "Frekuensi kata" => {
        let f = frekuensi("Kopi sawit KOPI karet kopi");
        assert_eq!(f.len(), 3); assert_eq!(f["kopi"], 3); assert_eq!(f["sawit"], 1);
        assert!(frekuensi("   ").is_empty());
    }
    "Total per kecamatan" => {
        let t = total_per_kecamatan(&[("Kota", 100), ("Utara", 50), ("Kota", 25)]);
        assert_eq!(t["Kota"], 125); assert_eq!(t["Utara"], 50);
    }
    "Terbanyak dengan aturan seri" => {
        assert_eq!(terbanyak(&frekuensi("kopi sawit kopi")), Some((String::from("kopi"), 2)));
        assert_eq!(terbanyak(&frekuensi("b a b a c")), Some((String::from("a"), 2)));
        assert_eq!(terbanyak(&HashMap::new()), None);
    }
}`,
  },
  {
    id: 'rs-213-iterator', minutes: 30,
    title: 'Iterator & closure dasar',
    kasus: 'Daripada menulis loop dan variable penampung berulang-ulang, Rust mendorong rantai iterator: ambil data, saring, ubah, kumpulkan. Hasilnya ringkas, mudah dibaca, dan sama cepatnya dengan loop manual.',
    brief: ['`kuadrat_genap(v: &[i32]) -> Vec<i32>`: kuadrat dari setiap bilangan genap.', '`ada_negatif(v: &[i32]) -> bool`.', '`semua_lulus(nilai: &[u32], batas: u32) -> bool`.', '`nama_besar(nama: &[&str]) -> Vec<String>`: semua nama dalam huruf besar.', '`total_panjang(nama: &[&str]) -> usize`: jumlah karakter semua nama.', 'Kerjakan semuanya dengan rantai iterator, tanpa `for`.'],
    hints: ['[[v.iter().filter(|&&x| x % 2 == 0).map(|&x| x * x).collect()]]', '[[v.iter().any(|&x| x < 0)]]', '[[nama.iter().map(|n| n.to_uppercase()).collect()]]'],
    forbid: ['for '],
    materi: [],
    panduan: [
      p('Latihan ini **melarang** keyword `for` agar kamu berlatih rantai iterator.'),
      h('Function 1: kuadrat_genap'),
      contoh(['`[1, 2, 3, 4]`', '`[4, 16]`']),
      langkah('`v.iter()`, lalu `filter` genap, lalu `map` kuadrat, lalu `collect()`.'),
      h('Function 2 & 3: ada_negatif, semua_lulus'),
      contoh(['`ada_negatif(&[1, -2])`', '`true`'], ['`semua_lulus(&[70, 80], 70)`', '`true`'], ['`semua_lulus(&[], 70)`', '`true` (tidak ada yang gagal)']),
      langkah('`any` dan `all` dengan closure syarat.'),
      h('Function 4: nama_besar'),
      contoh(['`["ani", "Budi"]`', '`["ANI", "BUDI"]`']),
      langkah('`map(|n| n.to_uppercase())` lalu `collect()`.'),
      h('Function 5: total_panjang'),
      contoh(['`["Ani", "José"]`', '`7`']),
      langkah('`map(|n| n.chars().count())` lalu `sum()`.'),
    ],
    starter: R`fn kuadrat_genap(v: &[i32]) -> Vec<i32> {
    let mut hasil = Vec::new();
    for x in v {
        hasil.push(x * x);
    }
    hasil
}

fn ada_negatif(v: &[i32]) -> bool {
    todo!()
}

fn semua_lulus(nilai: &[u32], batas: u32) -> bool {
    todo!()
}

fn nama_besar(nama: &[&str]) -> Vec<String> {
    todo!()
}

fn total_panjang(nama: &[&str]) -> usize {
    todo!()
}
`,
    ref: R`fn kuadrat_genap(v: &[i32]) -> Vec<i32> {
    v.iter().filter(|&&x| x % 2 == 0).map(|&x| x * x).collect()
}

fn ada_negatif(v: &[i32]) -> bool {
    v.iter().any(|&x| x < 0)
}

fn semua_lulus(nilai: &[u32], batas: u32) -> bool {
    nilai.iter().all(|&n| n >= batas)
}

fn nama_besar(nama: &[&str]) -> Vec<String> {
    nama.iter().map(|n| n.to_uppercase()).collect()
}

fn total_panjang(nama: &[&str]) -> usize {
    nama.iter().map(|n| n.chars().count()).sum()
}
`,
    tests: R`tes! {
    "Kuadrat genap" => { assert_eq!(kuadrat_genap(&[1, 2, 3, 4]), vec![4, 16]); assert_eq!(kuadrat_genap(&[-2]), vec![4]); }
    "Ada negatif" => { assert!(ada_negatif(&[1, -2])); assert!(!ada_negatif(&[0, 3])); }
    "Semua lulus" => { assert!(semua_lulus(&[70, 80], 70)); assert!(!semua_lulus(&[69, 99], 70)); assert!(semua_lulus(&[], 70)); }
    "Nama besar" => { assert_eq!(nama_besar(&["ani", "Budi"]), vec!["ANI", "BUDI"]); }
    "Total panjang" => { assert_eq!(total_panjang(&["Ani", "José"]), 7); }
}`,
  },
  {
    id: 'rs-214-iterator-lanjut', minutes: 32,
    title: 'Iterator lanjutan: zip, windows, chunks, fold',
    kasus: 'Deret harga harian perlu diubah menjadi perubahan harian, diringkas per minggu, dicari hari puncaknya, dipasangkan dengan nama hari, dan dikalikan berantai untuk index pertumbuhan. Semua tanpa index manual.',
    brief: ['`perubahan(v: &[f64]) -> Vec<f64>`: selisih setiap element dengan sebelumnya (panjang n − 1).', '`rata_per_kelompok(v: &[f64], n: usize) -> Vec<f64>`: rata-rata setiap kelompok berisi n element (kelompok terakhir boleh lebih pendek).', '`indeks_puncak(v: &[f64]) -> Option<usize>`: posisi nilai terbesar (yang pertama bila seri).', '`pasangkan(hari: &[&str], nilai: &[u32]) -> Vec<String>`: `"Senin=10"`, berhenti di list yang lebih pendek.', '`pertumbuhan(rasio: &[f64]) -> f64`: hasil kali semua rasio (1.0 bila kosong), dengan `fold`.'],
    hints: ['[[v.windows(2).map(|w| w[1] - w[0]).collect()]]', '[[v.chunks(n).map(|c| c.iter().sum::<f64>() / c.len() as f64).collect()]]', '[[v.iter().enumerate().max_by(|a, b| a.1.total_cmp(b.1).then(b.0.cmp(&a.0))).map(|(i, _)| i)]]', '[[rasio.iter().fold(1.0, |acc, r| acc * r)]]'],
    materi: [],
    panduan: [
      h('Function 1: perubahan'),
      contoh(['`[100.0, 110.0, 105.0]`', '`[10.0, -5.0]`'], ['`[5.0]`', '`[]`']),
      langkah('`v.windows(2).map(|w| w[1] - w[0]).collect()`.'),
      h('Function 2: rata_per_kelompok'),
      contoh(['`([1, 2, 3, 4, 5], 2)`', '`[1.5, 3.5, 5.0]`']),
      langkah('`v.chunks(n)` lalu rata-rata setiap potongan (`c.len()` bisa lebih kecil di potongan terakhir).'),
      h('Function 3: indeks_puncak'),
      contoh(['`[3.0, 9.0, 2.0, 9.0]`', '`Some(1)`'], ['`[]`', '`None`']),
      langkah('`enumerate()`, lalu `max_by` dengan perbandingan nilai `total_cmp` dan kriteria seri index lebih kecil, lalu `map(|(i, _)| i)`.'),
      h('Function 4: pasangkan'),
      contoh(['`(["Senin", "Selasa", "Rabu"], [10, 20])`', '`["Senin=10", "Selasa=20"]`']),
      langkah('`hari.iter().zip(nilai).map(|(h, n)| format!("{h}={n}")).collect()`.'),
      h('Function 5: pertumbuhan'),
      contoh(['`[1.1, 1.2, 0.5]`', '`0.66`'], ['`[]`', '`1.0`']),
      langkah('`fold(1.0, |acc, r| acc * r)`.'),
    ],
    starter: R`fn perubahan(v: &[f64]) -> Vec<f64> {
    let mut hasil = Vec::new();
    for i in 0..v.len() {
        hasil.push(v[i + 1] - v[i]);
    }
    hasil
}

fn rata_per_kelompok(v: &[f64], n: usize) -> Vec<f64> {
    todo!()
}

fn indeks_puncak(v: &[f64]) -> Option<usize> {
    todo!()
}

fn pasangkan(hari: &[&str], nilai: &[u32]) -> Vec<String> {
    todo!()
}

fn pertumbuhan(rasio: &[f64]) -> f64 {
    todo!()
}
`,
    ref: R`fn perubahan(v: &[f64]) -> Vec<f64> {
    v.windows(2).map(|w| w[1] - w[0]).collect()
}

fn rata_per_kelompok(v: &[f64], n: usize) -> Vec<f64> {
    v.chunks(n)
        .map(|c| c.iter().sum::<f64>() / c.len() as f64)
        .collect()
}

fn indeks_puncak(v: &[f64]) -> Option<usize> {
    v.iter()
        .enumerate()
        .max_by(|a, b| a.1.total_cmp(b.1).then(b.0.cmp(&a.0)))
        .map(|(i, _)| i)
}

fn pasangkan(hari: &[&str], nilai: &[u32]) -> Vec<String> {
    hari.iter()
        .zip(nilai)
        .map(|(h, n)| format!("{h}={n}"))
        .collect()
}

fn pertumbuhan(rasio: &[f64]) -> f64 {
    rasio.iter().fold(1.0, |acc, r| acc * r)
}
`,
    tests: R`tes! {
    "Perubahan harian" => { assert_eq!(perubahan(&[100.0, 110.0, 105.0]), vec![10.0, -5.0]); assert!(perubahan(&[5.0]).is_empty()); }
    "Rata per kelompok" => { assert_eq!(rata_per_kelompok(&[1.0, 2.0, 3.0, 4.0, 5.0], 2), vec![1.5, 3.5, 5.0]); }
    "Indeks puncak" => { assert_eq!(indeks_puncak(&[3.0, 9.0, 2.0, 9.0]), Some(1)); assert_eq!(indeks_puncak(&[]), None); assert_eq!(indeks_puncak(&[-1.0]), Some(0)); }
    "Pasangkan dengan zip" => { assert_eq!(pasangkan(&["Senin", "Selasa", "Rabu"], &[10, 20]), vec!["Senin=10", "Selasa=20"]); }
    "Pertumbuhan dengan fold" => { assert!(tempa::dekat(pertumbuhan(&[1.1, 1.2, 0.5]), 0.66)); assert!(tempa::dekat(pertumbuhan(&[]), 1.0)); }
}`,
  },
  {
    id: 'rs-215-closure', minutes: 30,
    title: 'Closure lanjutan: generic Fn & mengembalikan closure',
    kasus: 'Kamu membangun library kecil pengolah data: function yang menerima "aturan" dari caller (closure), function yang membuat aturan baru, dan sorting berdasarkan kunci yang ditentukan pengguna.',
    brief: ['`terapkan<F: Fn(i32) -> i32>(v: &[i32], f: F) -> Vec<i32>`: terapkan f ke setiap element.', '`buat_pengali(k: i32) -> impl Fn(i32) -> i32`: closure yang mengalikan dengan k.', '`hitung_jika(v: &[i32], syarat: impl Fn(i32) -> bool) -> usize`.', '`urut_menurut_panjang(v: &mut [String])`: urutkan dari yang terpendek (jumlah karakter); bila sama, alfabet.', '`ambang_dinamis(v: &[f64]) -> impl Fn(f64) -> bool + use<>`: closure yang bernilai true bila nilai di atas rata-rata v (closure memiliki rata-ratanya sendiri dengan `move`).'],
    hints: ['[[v.iter().map(|&x| f(x)).collect()]]', '[[move |x| x * k]]', '[[v.sort_by(|a, b| a.chars().count().cmp(&b.chars().count()).then(a.cmp(b)))]]', '[[let rata = ...; move |x| x > rata]]'],
    materi: [],
    panduan: [
      h('Function 1: terapkan'),
      contoh(['`terapkan(&[1, 2, 3], |x| x * 10)`', '`[10, 20, 30]`']),
      langkah('`v.iter().map(|&x| f(x)).collect()`.'),
      h('Function 2: buat_pengali'),
      contoh(['`let kali3 = buat_pengali(3); kali3(7)`', '`21`']),
      langkah('Kembalikan `move |x| x * k`.'),
      h('Function 3: hitung_jika'),
      contoh(['`hitung_jika(&[1, 5, 8], |x| x > 4)`', '`2`']),
      langkah('`v.iter().filter(|&&x| syarat(x)).count()`.'),
      h('Function 4: urut_menurut_panjang'),
      contoh(['`["bakar", "ikan", "kopi", "es"]`', '`["es", "ikan", "kopi", "bakar"]`']),
      langkah('`sort_by` dengan panjang karakter, lalu `.then(a.cmp(b))`.'),
      h('Function 5: ambang_dinamis'),
      contoh(['`let di_atas = ambang_dinamis(&[1.0, 2.0, 3.0]); di_atas(2.5)`', '`true` (rata-rata 2.0)'], ['`di_atas(2.0)`', '`false`']),
      langkah('Hitung rata-rata v (0.0 bila kosong) ke variable `rata`.', 'Kembalikan `move |x| x > rata`.'),
    ],
    starter: R`fn terapkan<F: Fn(i32) -> i32>(v: &[i32], f: F) -> Vec<i32> {
    todo!()
}

fn buat_pengali(k: i32) -> impl Fn(i32) -> i32 {
    |x| x * k
}

fn hitung_jika(v: &[i32], syarat: impl Fn(i32) -> bool) -> usize {
    todo!()
}

fn urut_menurut_panjang(v: &mut [String]) {
    v.sort();
}

fn ambang_dinamis(v: &[f64]) -> impl Fn(f64) -> bool + use<> {
    |x| x > 0.0
}
`,
    ref: R`fn terapkan<F: Fn(i32) -> i32>(v: &[i32], f: F) -> Vec<i32> {
    v.iter().map(|&x| f(x)).collect()
}

fn buat_pengali(k: i32) -> impl Fn(i32) -> i32 {
    move |x| x * k
}

fn hitung_jika(v: &[i32], syarat: impl Fn(i32) -> bool) -> usize {
    v.iter().filter(|&&x| syarat(x)).count()
}

fn urut_menurut_panjang(v: &mut [String]) {
    v.sort_by(|a, b| a.chars().count().cmp(&b.chars().count()).then(a.cmp(b)));
}

fn ambang_dinamis(v: &[f64]) -> impl Fn(f64) -> bool + use<> {
    let rata = if v.is_empty() {
        0.0
    } else {
        v.iter().sum::<f64>() / v.len() as f64
    };
    move |x| x > rata
}
`,
    tests: R`tes! {
    "Terapkan closure" => { assert_eq!(terapkan(&[1, 2, 3], |x| x * 10), vec![10, 20, 30]); }
    "Membuat pengali" => { let kali3 = buat_pengali(3); assert_eq!(kali3(7), 21); assert_eq!(buat_pengali(-1)(5), -5); }
    "Hitung jika" => { assert_eq!(hitung_jika(&[1, 5, 8], |x| x > 4), 2); }
    "Urut menurut panjang" => {
        let mut v: Vec<String> = ["bakar", "ikan", "kopi", "es"].iter().map(|s| s.to_string()).collect();
        urut_menurut_panjang(&mut v);
        assert_eq!(v, vec!["es", "ikan", "kopi", "bakar"]);
    }
    "Ambang dinamis" => {
        let data = vec![1.0, 2.0, 3.0];
        let di_atas = ambang_dinamis(&data);
        drop(data);
        assert!(di_atas(2.5) && !di_atas(2.0));
    }
}`,
  },
  {
    id: 'rs-216-set-btree', minutes: 25,
    title: 'HashSet, BTreeSet & BTreeMap',
    kasus: 'Mencari kode wilayah unik dalam urutan, komoditas yang ditanam di dua desa sekaligus, dan histogram umur yang terurut. Pilihan koleksi yang tepat membuat kodenya pendek dan hasilnya stabil.',
    brief: ['`unik_terurut(v: &[i32]) -> Vec<i32>`: nilai unik, urut naik (pakai BTreeSet).', '`irisan(a: &[&str], b: &[&str]) -> Vec<String>`: kata yang ada di kedua list, unik, urut alfabet.', '`histogram(umur: &[u32], lebar: u32) -> BTreeMap<u32, usize>`: kelompokkan umur ke batas bawah kelompok (misalnya lebar 10: 34 → 30), hitung jumlahnya.'],
    hints: ['[[v.iter().copied().collect::<BTreeSet<_>>().into_iter().collect()]]', '[[let sa: HashSet<&str> = a.iter().copied().collect();]] lalu [[intersection]]', '[[*peta.entry(u / lebar * lebar).or_insert(0) += 1;]]'],
    materi: [],
    panduan: [
      h('Function 1: unik_terurut'),
      contoh(['`[5, 1, 5, 3, 1]`', '`[1, 3, 5]`']),
      langkah('Kumpulkan ke `BTreeSet`, lalu kumpulkan lagi ke `Vec`.'),
      h('Function 2: intersection'),
      contoh(['`(["kopi", "karet", "padi", "kopi"], ["padi", "kopi", "jagung"])`', '`["kopi", "padi"]`']),
      langkah('Buat dua `BTreeSet<&str>` (atau HashSet).', '`intersection`, ubah setiap element menjadi String, kumpulkan. Dengan BTreeSet hasilnya otomatis terurut.'),
      h('Function 3: histogram'),
      contoh(['`([34, 37, 41, 8, 30], 10)`', '`{0: 1, 30: 3, 40: 1}`']),
      langkah('`let mut peta = BTreeMap::new();`', 'Batas bawah kelompok = `u / lebar * lebar` (pembagian bulat membuang sisa).', 'Tambah hitungan dengan entry API.'),
    ],
    starter: R`use std::collections::{BTreeMap, BTreeSet, HashSet};

fn unik_terurut(v: &[i32]) -> Vec<i32> {
    v.to_vec()
}

fn irisan(a: &[&str], b: &[&str]) -> Vec<String> {
    todo!()
}

fn histogram(umur: &[u32], lebar: u32) -> BTreeMap<u32, usize> {
    todo!()
}
`,
    ref: R`use std::collections::{BTreeMap, BTreeSet};

fn unik_terurut(v: &[i32]) -> Vec<i32> {
    v.iter()
        .copied()
        .collect::<BTreeSet<_>>()
        .into_iter()
        .collect()
}

fn irisan(a: &[&str], b: &[&str]) -> Vec<String> {
    let sa: BTreeSet<&str> = a.iter().copied().collect();
    let sb: BTreeSet<&str> = b.iter().copied().collect();
    sa.intersection(&sb).map(|s| s.to_string()).collect()
}

fn histogram(umur: &[u32], lebar: u32) -> BTreeMap<u32, usize> {
    let mut peta = BTreeMap::new();
    for &u in umur {
        *peta.entry(u / lebar * lebar).or_insert(0) += 1;
    }
    peta
}
`,
    tests: R`tes! {
    "Unik terurut" => { assert_eq!(unik_terurut(&[5, 1, 5, 3, 1]), vec![1, 3, 5]); assert!(unik_terurut(&[]).is_empty()); }
    "Irisan dua desa" => { assert_eq!(irisan(&["kopi", "karet", "padi", "kopi"], &["padi", "kopi", "jagung"]), vec!["kopi", "padi"]); }
    "Histogram terurut" => {
        let h = histogram(&[34, 37, 41, 8, 30], 10);
        assert_eq!(h.into_iter().collect::<Vec<_>>(), vec![(0, 1), (30, 3), (40, 1)]);
    }
}`,
  },
  {
    id: 'rs-217-tugas-rekap', minutes: 45, tugas: true,
    title: 'Tugas modul: rekap data desa dari teks CSV',
    kasus: 'Kamu menerima ekspor data desa berupa teks CSV: kecamatan, desa, jumlah RT, jumlah penduduk. Parse setiap baris menjadi struct dengan validasi, laporkan nomor baris yang rusak, lalu buat rekap penduduk per kecamatan yang terurut.',
    brief: ['Struct `Desa { kecamatan: String, desa: String, rt: u32, penduduk: u32 }` (derive Debug, PartialEq).', '`parse_baris(baris: &str) -> Result<Desa, String>`: harus tepat 4 kolom dipisah koma (spasi tepi tiap kolom dibuang). Error: `"jumlah kolom salah"` atau `"angka tidak valid: <isi>"`.', '`parse_semua(teks: &str) -> Result<Vec<Desa>, String>`: lewati baris pertama (header) dan baris kosong; error diberi nomor baris (1 = header): `"baris 3: jumlah kolom salah"`.', '`rekap(data: &[Desa]) -> Vec<(String, u32)>`: total penduduk per kecamatan, urut total turun lalu nama naik.'],
    hints: ['[[let kolom: Vec<&str> = baris.split(\',\').map(str::trim).collect();]]', '[[let angka = |s: &str| s.parse::<u32>().map_err(|_| format!("angka tidak valid: {s}"));]]', '[[for (i, b) in teks.lines().enumerate().skip(1)]] lalu [[map_err(|e| format!("baris {}: {e}", i + 1))?]]', 'Agregasi dengan HashMap, lalu [[into_iter().collect::<Vec<_>>()]] dan [[sort_by]].'],
    materi: [],
    panduan: [
      h('Bagian 1: parse_baris'),
      contoh(['`" Sibolga Kota, Pasar Baru, 12, 3400 "`', '`Ok(Desa { kecamatan: "Sibolga Kota", desa: "Pasar Baru", rt: 12, penduduk: 3400 })`'], ['`"A,B,12"`', '`Err("jumlah kolom salah")`'], ['`"A,B,dua,5"`', '`Err("angka tidak valid: dua")`']),
      langkah('Pecah dengan `split(\',\')`, trim setiap kolom, kumpulkan ke Vec.', 'Bila panjangnya bukan 4, kembalikan error.', 'Parse kolom 3 dan 4 dengan `map_err` + `?`.', 'Kembalikan `Ok(Desa { ... })`.'),
      h('Bagian 2: parse_semua'),
      contoh(['contoh di materi', '3 desa'], ['baris ke-3 hanya 3 kolom', '`Err("baris 3: jumlah kolom salah")`']),
      langkah('Siapkan `let mut hasil = Vec::new();`.', 'Telusuri `teks.lines().enumerate().skip(1)`, lewati baris kosong.', 'Parse dengan konteks nomor baris, lalu `push`.', 'Kembalikan `Ok(hasil)`.'),
      h('Bagian 3: rekap'),
      contoh(['contoh di materi', '`[("Sibolga Kota", 6350), ("Sibolga Utara", 2800)]`']),
      langkah('Jumlahkan per kecamatan di HashMap.', 'Ubah menjadi `Vec<(String, u32)>`.', 'Urutkan `sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)))`.'),
    ],
    starter: R`#[derive(Debug, PartialEq)]
struct Desa {
    kecamatan: String,
    desa: String,
    rt: u32,
    penduduk: u32,
}

fn parse_baris(baris: &str) -> Result<Desa, String> {
    let k: Vec<&str> = baris.split(',').collect();
    Ok(Desa {
        kecamatan: k[0].to_string(),
        desa: k[1].to_string(),
        rt: k[2].parse().unwrap(),
        penduduk: k[3].parse().unwrap(),
    })
}

fn parse_semua(teks: &str) -> Result<Vec<Desa>, String> {
    todo!()
}

fn rekap(data: &[Desa]) -> Vec<(String, u32)> {
    todo!()
}
`,
    ref: R`use std::collections::HashMap;

#[derive(Debug, PartialEq)]
struct Desa {
    kecamatan: String,
    desa: String,
    rt: u32,
    penduduk: u32,
}

fn parse_baris(baris: &str) -> Result<Desa, String> {
    let kolom: Vec<&str> = baris.split(',').map(str::trim).collect();
    if kolom.len() != 4 {
        return Err(String::from("jumlah kolom salah"));
    }
    let angka = |s: &str| {
        s.parse::<u32>()
            .map_err(|_| format!("angka tidak valid: {s}"))
    };
    Ok(Desa {
        kecamatan: kolom[0].to_string(),
        desa: kolom[1].to_string(),
        rt: angka(kolom[2])?,
        penduduk: angka(kolom[3])?,
    })
}

fn parse_semua(teks: &str) -> Result<Vec<Desa>, String> {
    let mut hasil = Vec::new();
    for (i, b) in teks.lines().enumerate().skip(1) {
        if b.trim().is_empty() {
            continue;
        }
        hasil.push(parse_baris(b).map_err(|e| format!("baris {}: {e}", i + 1))?);
    }
    Ok(hasil)
}

fn rekap(data: &[Desa]) -> Vec<(String, u32)> {
    let mut total: HashMap<String, u32> = HashMap::new();
    for d in data {
        *total.entry(d.kecamatan.clone()).or_insert(0) += d.penduduk;
    }
    let mut hasil: Vec<(String, u32)> = total.into_iter().collect();
    hasil.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(&b.0)));
    hasil
}
`,
    tests: R`const CSV: &str = "kecamatan,desa,rt,penduduk
Sibolga Kota, Pasar Baru, 12, 3400
Sibolga Utara, Angin Nauli, 9, 2800

Sibolga Kota, Kota Baringin, 10, 2950
Sibolga Selatan, Aek Habil, 7, 2800
";

tes! {
    "Parse satu baris" => {
        assert_eq!(parse_baris(" Sibolga Kota, Pasar Baru, 12, 3400 "), Ok(Desa { kecamatan: String::from("Sibolga Kota"), desa: String::from("Pasar Baru"), rt: 12, penduduk: 3400 }));
        assert_eq!(parse_baris("A,B,12"), Err(String::from("jumlah kolom salah")));
        assert_eq!(parse_baris("A,B,dua,5"), Err(String::from("angka tidak valid: dua")));
    }
    "Parse semua & lewati kosong" => { let d = parse_semua(CSV).unwrap(); assert_eq!(d.len(), 4); assert_eq!(d[2].desa, "Kota Baringin"); }
    "Error menyebut nomor baris" => {
        assert_eq!(parse_semua("h\nA,B,1,2\nA,B,3"), Err(String::from("baris 3: jumlah kolom salah")));
        assert_eq!(parse_semua("h\nA,B,x,2"), Err(String::from("baris 2: angka tidak valid: x")));
    }
    "Rekap terurut" => {
        let r = rekap(&parse_semua(CSV).unwrap());
        assert_eq!(r, vec![(String::from("Sibolga Kota"), 6350), (String::from("Sibolga Selatan"), 2800), (String::from("Sibolga Utara"), 2800)]);
    }
}`,
  },
]);

