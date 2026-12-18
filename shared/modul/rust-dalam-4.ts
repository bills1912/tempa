/** Pendalaman Modul Rust 4 (koleksi, iterator, closure): penjelasan panjang dan konseptual. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, h, info, kode, langkah, p, poin, tabel } from './penjelasan/bantu.ts';

export const DALAM_4: Record<string, BlokMateri[]> = {
  'rs-211-vec': [
    h("Pendalaman: bagaimana Vec tumbuh"),
    p("Sama seperti String (yang sebenarnya adalah `Vec<u8>` berisi UTF-8 valid), sebuah `Vec<T>` terdiri dari kepala di stack (pointer, panjang, kapasitas) dan isi yang tersusun berurutan di heap. Ketika kamu `push` dan kapasitas masih cukup, element langsung ditulis di slot kosong berikutnya: sangat cepat. Ketika kapasitas habis, Vec meminta block memori baru yang kira-kira **dua kali lebih besar**, meng-copy semua element ke sana, lalu membebaskan block lama. Copying ini mahal, tetapi karena kapasitas berlipat dua, ia jarang terjadi: rata-rata biaya `push` tetap konstan (*amortized O(1)*)."),
    kode("Mengamati reallocation", R`fn main() {
    let mut v: Vec<u32> = Vec::new();
    let mut kapasitas_lama = v.capacity();
    for i in 0..40 {
        v.push(i);
        if v.capacity() != kapasitas_lama {
            println!("panjang {:>2}: kapasitas {:>2} -> {:>2}", v.len(), kapasitas_lama, v.capacity());
            kapasitas_lama = v.capacity();
        }
    }
}`, "Hanya beberapa kali reallocation untuk 40 element. Bila kamu tahu jumlah akhirnya sejak awal, `Vec::with_capacity(n)` menghindari semua reallocation itu."),
    p("Fakta ini juga menjelaskan borrowing rules yang tadi terasa aneh: mengapa `push` dilarang saat ada reference ke element. Saat reallocation, seluruh isi pindah ke alamat baru, sehingga reference lama akan menunjuk ke memori yang sudah dibebaskan. Borrowing rules bukan aturan sewenang-wenang; ia mengikuti cara kerja fisik data structure."),
    h("Pendalaman: biaya setiap operasi"),
    p("Memahami biaya operasi membantu memilih cara yang tepat, terutama saat data besar (jutaan baris data sensus atau piksel citra). Notasi O(n) berarti waktunya sebanding dengan jumlah element; O(1) berarti tetap, berapa pun banyaknya element."),
    tabel(["Operasi", "Biaya", "Keterangan"], ["`v[i]`, `v.get(i)`, `v.len()`", "O(1)", "langsung dihitung dari alamat awal"], ["`push`, `pop` (di akhir)", "O(1) rata-rata", "kadang reallocation"], ["`insert(0, x)`, `remove(0)`", "O(n)", "semua element setelahnya digeser"], ["`contains(&x)`, `position`", "O(n)", "memeriksa satu per satu"], ["`sort()`", "O(n log n)", "cukup cepat untuk jutaan element"], ["`retain`, `dedup`", "O(n)", "satu kali lewat"]),
    p("Konsekuensi praktisnya: bila kamu sering menambah atau mengambil di **depan**, Vec bukan pilihan yang baik; pakai `VecDeque`. Bila kamu sering bertanya \"apakah x ada?\" pada data besar, Vec juga bukan pilihan yang baik; pakai `HashSet`. Memilih data structure yang cocok dengan pattern pemakaianmu sering jauh lebih berpengaruh daripada optimization apa pun."),
    h("Pendalaman: Vec memiliki element-nya"),
    p("Vec adalah **owner** semua element-nya. Memasukkan String ke Vec me-move String itu ke dalam Vec. Mengambil element dengan `v[i]` untuk type non-Copy tidak bisa me-move-nya keluar (karena akan meninggalkan \"lubang\" di Vec), sehingga kamu hanya bisa mem-borrow-nya (`&v[i]`), meng-copy-nya (`v[i].clone()`), atau mengeluarkannya dengan method yang memang me-move (`pop`, `remove`, `swap_remove`, atau `into_iter`)."),
    kode("Ditolak: me-move element keluar lewat index", R`fn main() {
    let nama = vec![String::from("Ani"), String::from("Budi")];
    let pertama = nama[0];
    println!("{pertama}");
}`, "Error *cannot move out of index of `Vec<String>`*. Pilih: `&nama[0]` (pinjam), `nama[0].clone()` (salin), atau `nama.into_iter().next()` (habiskan Vec)."),
    kode("Cara yang benar mengambil element", R`fn main() {
    let mut nama = vec![String::from("Ani"), String::from("Budi"), String::from("Citra")];
    let dipinjam: &String = &nama[0];
    println!("pinjam: {dipinjam}");
    let disalin = nama[1].clone();
    let dikeluarkan = nama.remove(2);
    println!("salin: {disalin}, keluarkan: {dikeluarkan}, sisa: {:?}", nama);
}`),
    h("Pendalaman: generic Vec<T>"),
    p("Huruf `T` pada `Vec<T>` adalah **type parameter**: Vec adalah satu definisi yang bisa dipakai untuk type element apa pun. Saat compile time, Rust membuat versi khusus untuk setiap type yang kamu pakai (`Vec<i32>`, `Vec<String>`, ...), sehingga tidak ada biaya kecepatan dibanding menulisnya satu per satu (*monomorphization*). Semua element satu Vec harus ber-type sama. Untuk menyimpan campuran type, pakai enum (\"angka atau teks\") atau trait object (modul 5)."),
    kode("Campuran type lewat enum", R`#[derive(Debug)]
enum Sel {
    Angka(f64),
    Teks(String),
    Kosong,
}

fn main() {
    let baris = vec![Sel::Teks(String::from("Sibolga")), Sel::Angka(1250.0), Sel::Kosong];
    for s in &baris {
        match s {
            Sel::Angka(x) => println!("angka {x}"),
            Sel::Teks(t) => println!("teks {t}"),
            Sel::Kosong => println!("(kosong)"),
        }
    }
}`, "Pattern ini sering dipakai untuk membaca sel spreadsheet atau CSV yang isinya beragam."),
  ],
  'rs-212-hashmap': [
    h("Pendalaman: bagaimana HashMap menemukan nilai secepat itu"),
    p("Mencari kunci di Vec berisi sejuta pasangan berarti memeriksa satu per satu (O(n)). HashMap melakukannya dalam waktu hampir tetap (O(1) rata-rata) lewat **function hash**: setiap kunci diubah menjadi sebuah angka besar dengan rumus yang selalu menghasilkan angka sama untuk kunci yang sama. Angka itu menentukan \"laci\" (*bucket*) tempat pasangan disimpan. Untuk mencari, HashMap cukup menghitung hash kunci yang dicari lalu langsung membuka laci itu. Kadang dua kunci berbeda jatuh ke laci yang sama (*collision*), dan HashMap menanganinya dengan memeriksa isi laci itu satu per satu, yang biasanya hanya sedikit."),
    p("Inilah alasan **urutan HashMap tampak acak**: pasangan disimpan menurut nilai hash, bukan urutan penyisipan. Rust bahkan sengaja memakai \"bumbu\" acak (*random seed*) yang berbeda setiap program dijalankan, agar penyerang tidak bisa menyusun kunci-kunci yang sengaja bertabrakan untuk melambatkan server (*HashDoS attack*). Konsekuensinya: jangan pernah mengandalkan urutan iteration HashMap."),
    h("Pendalaman: ownership kunci dan nilai"),
    p("HashMap **memiliki** semua kunci dan nilainya. `insert(String::from(\"kopi\"), 10)` me-move String itu ke dalam map. Saat mencari dengan `get`, kamu cukup memberi borrow (`&str` untuk kunci `String`), karena HashMap hanya perlu membandingkan, tidak perlu memiliki. Bila kamu memakai `HashMap<&str, ...>` (kunci berupa borrow), map itu tidak boleh hidup lebih lama dari teks asalnya; untuk data yang disimpan lama, pakai kunci `String`."),
    kode("Nilai yang dimasukkan di-move", R`use std::collections::HashMap;

fn main() {
    let kota = String::from("Sibolga");
    let mut penduduk: HashMap<String, u32> = HashMap::new();
    penduduk.insert(kota, 89_000);
    println!("{:?}", penduduk.get("Sibolga"));
    let kota2 = String::from("Barus");
    penduduk.insert(kota2.clone(), 38_000);
    println!("kota2 masih bisa dipakai: {kota2}");
}`, "Setelah `insert(kota, ...)`, variable `kota` tidak bisa dipakai lagi. Pakai `clone()` bila kamu masih membutuhkannya."),
    h("Pendalaman: Entry API, satu pencarian untuk banyak keperluan"),
    p("Pattern naif untuk menghitung frekuensi adalah: \"bila kunci ada, ambil nilainya dan tambah satu; bila tidak, masukkan 1\". Itu memerlukan dua kali pencarian hash, dan di Rust juga sulit ditulis karena borrowing rules. Entry API menyelesaikan keduanya: `entry(k)` mencari **sekali** dan mengembalikan \"tempat\" untuk kunci itu, entah sudah terisi atau masih kosong, lalu kamu memutuskan apa yang dilakukan."),
    kode("Berbagai method Entry", R`use std::collections::HashMap;

fn main() {
    let mut daftar: HashMap<&str, Vec<&str>> = HashMap::new();
    for (kec, desa) in [("Barus", "Kedai Gadang"), ("Sorkam", "Pasar"), ("Barus", "Padang Masiang")] {
        daftar.entry(kec).or_default().push(desa);
    }
    println!("{:?}", daftar.get("Barus"));

    let mut cache: HashMap<u64, u64> = HashMap::new();
    let nilai = *cache.entry(10).or_insert_with(|| {
        println!("menghitung kuadrat 10...");
        10 * 10
    });
    let lagi = *cache.entry(10).or_insert_with(|| 0);
    println!("{nilai} {lagi}");

    let mut skor: HashMap<&str, i32> = HashMap::from([("Ani", 70)]);
    skor.entry("Ani").and_modify(|s| *s += 5).or_insert(0);
    skor.entry("Budi").and_modify(|s| *s += 5).or_insert(0);
    println!("{:?} {:?}", skor.get("Ani"), skor.get("Budi"));
}`, "`or_default()` memakai default value type (Vec kosong). `or_insert_with(f)` hanya menjalankan f bila kunci belum ada, cocok untuk nilai yang mahal dihitung. `and_modify` mengubah nilai yang sudah ada."),
    h("Pendalaman: HashMap untuk analisis data"),
    p("Hampir semua operasi *group by* dalam analisis data (total penduduk per kecamatan, rata-rata produksi per komoditas, jumlah responden per kategori) bisa ditulis dengan HashMap atau BTreeMap + Entry. Pattern umumnya selalu sama: tentukan **kunci pengelompokan**, tentukan **accumulator** (jumlah, hitungan, atau pasangan jumlah-hitungan untuk rata-rata), lalu telusuri data sekali sambil memperbarui accumulator. Library seperti Polars melakukan hal yang sama, hanya jauh lebih dioptimalkan."),
    info("Kunci harus mengimplementasikan `Hash` dan `Eq`. Itulah sebabnya `f64` tidak bisa menjadi kunci (NaN melanggar Eq). Bila kamu perlu mengelompokkan berdasarkan angka desimal, bulatkan dulu ke integer (misalnya rupiah, atau nilai × 100)."),
  ],
  'rs-213-iterator': [
    h("Pendalaman: iterator adalah trait dengan satu method wajib"),
    p("Seluruh keluarga iterator Rust dibangun di atas satu trait sederhana: `Iterator` dengan satu method wajib, `fn next(&mut self) -> Option<Self::Item>`. Semua adapter (`map`, `filter`, `zip`, ...) dan consumer (`sum`, `collect`, ...) adalah **method bawaan** trait itu yang dibangun di atas `next`. Artinya, begitu sebuah type bisa menjawab \"element berikutnya?\", ia langsung mendapat puluhan method gratis. Kamu akan membuat iterator sendiri di modul 6."),
    h("Pendalaman: laziness dan mengapa itu penting"),
    p("Adapter seperti `map` dan `filter` tidak langsung menghitung apa pun. `v.iter().map(f)` hanya membuat sebuah object kecil yang **mengingat** \"nanti, setiap kali diminta, ambil element dari v lalu terapkan f\". Perhitungan baru terjadi saat consumer menarik element satu per satu. Ada tiga manfaat besar dari sifat ini:"),
    poin("**Tanpa Vec sementara.** `v.iter().map(f).filter(g).sum()` tidak pernah membuat Vec hasil map atau Vec hasil filter. Setiap element mengalir langsung dari awal sampai akhir rantai. Di Python dengan list comprehension bertingkat, setiap tahap membuat list baru.", "**Bisa berhenti lebih awal.** `find`, `any`, `take(3)` berhenti segera setelah jawabannya diketahui, tanpa memproses sisa data.", "**Bisa tak terhingga.** `(1..).map(|x| x * x)` adalah deret kuadrat tak berujung, dan aman selama kamu mengambil sebagian saja dengan `take` atau `take_while`."),
    kode("Melihat urutan kerja yang sebenarnya", R`fn main() {
    let hasil: Vec<i32> = (1..=5)
        .map(|x| {
            println!("map {x}");
            x * 10
        })
        .filter(|x| {
            println!("  filter {x}");
            *x > 20
        })
        .take(2)
        .collect();
    println!("{:?}", hasil);
}`, "Perhatikan urutan cetaknya: setiap element melewati map lalu filter sebelum element berikutnya diproses (bukan semua map dulu lalu semua filter), dan element 5 tidak pernah diproses karena `take(2)` sudah terpenuhi."),
    h("Pendalaman: iterator sama cepatnya dengan loop"),
    p("Kekhawatiran yang wajar: bukankah rantai closure dan object iterator lebih lambat daripada `for` biasa? Di Rust, tidak. Compiler menggabungkan seluruh rantai menjadi satu loop yang dioptimalkan, sering kali lebih cepat daripada loop berindeks karena bounds checking index bisa dihapus. Konsep ini disebut **zero-cost abstraction**: abstraksi tingkat tinggi yang tidak menambah biaya dibanding menulis versi tingkat rendahnya dengan tangan. Jadi pilihlah antara `for` dan iterator berdasarkan **kejelasan**, bukan kecepatan."),
    h("Pendalaman: tiga sumber iterator dan ownership"),
    p("`iter()`, `iter_mut()`, dan `into_iter()` adalah tiga cara berbeda menjawab pertanyaan ownership yang sama yang kamu pelajari di modul 2: apakah element di-borrow baca, di-borrow ubah, atau di-move keluar? Pilihan ini menentukan type element yang mengalir di rantai: `&T`, `&mut T`, atau `T`. Kebanyakan kebingungan tentang `|&x|` dan `|&&x|` hilang begitu kamu selalu bertanya \"type apa yang sedang mengalir di titik ini?\"."),
    kode("Melacak type di setiap tahap", R`fn main() {
    let v: Vec<i32> = vec![1, -2, 3];
    let a: Vec<&i32> = v.iter().collect();
    let b: Vec<i32> = v.iter().copied().collect();
    let c: Vec<i32> = v.iter().map(|x: &i32| x.abs()).collect();
    let d: Vec<&i32> = v.iter().filter(|x: &&i32| **x > 0).collect();
    println!("{:?} {:?} {:?} {:?}", a, b, c, d);
    let pemilik: Vec<String> = vec![String::from("a"), String::from("b")];
    let huruf_besar: Vec<String> = pemilik.into_iter().map(|s: String| s.to_uppercase()).collect();
    println!("{:?}", huruf_besar);
}`, "Type annotation di parameter closure (`|x: &i32|`) boleh ditulis untuk membantu dirimu memahami, walaupun biasanya compiler bisa menebaknya."),
    h("Pendalaman: collect bisa menghasilkan banyak bentuk"),
    p("`collect()` mengumpulkan element ke wadah apa pun yang mengimplementasikan `FromIterator`: Vec, String, HashMap, HashSet, BTreeMap, bahkan `Result<Vec<T>, E>`. Bentuk terakhir sangat berguna: iterator berisi Result dikumpulkan menjadi satu Result yang `Ok` berisi semua nilai bila semuanya berhasil, atau `Err` pertama yang ditemui."),
    kode("collect ke berbagai wadah", R`use std::collections::{HashMap, HashSet};

fn main() {
    let kata = ["kopi", "teh", "kopi", "susu"];
    let unik: HashSet<&str> = kata.iter().copied().collect();
    let panjang: HashMap<&str, usize> = kata.iter().map(|k| (*k, k.len())).collect();
    let gabung: String = kata.iter().map(|k| k.to_uppercase()).collect::<Vec<_>>().join("-");
    println!("{} unik, {:?}, {gabung}", unik.len(), panjang.get("susu"));

    let semua_benar: Result<Vec<u32>, _> = ["1", "2", "3"].iter().map(|s| s.parse::<u32>()).collect();
    let ada_salah: Result<Vec<u32>, _> = ["1", "x", "3"].iter().map(|s| s.parse::<u32>()).collect();
    println!("{:?} {:?}", semua_benar, ada_salah.is_err());
}`),
  ],
  'rs-214-iterator-lanjut': [
    h("Pendalaman: berpikir dalam aliran data"),
    p("Adapter lanjutan seperti `zip`, `windows`, `chunks`, dan `fold` mengajak kamu berpikir tentang data sebagai **aliran** yang dibentuk ulang, bukan sebagai index yang dihitung manual. Bandingkan dua cara menghitung perubahan harga harian. Cara index: `for i in 1..v.len() { hasil.push(v[i] - v[i - 1]); }`, dengan risiko salah batas (mulai dari 0? sampai len atau len-1?). Cara aliran: `v.windows(2).map(|w| w[1] - w[0])`, yang membaca persis seperti definisinya: \"untuk setiap pasangan berurutan, ambil selisihnya\". Kode yang membaca seperti definisi masalahnya jauh lebih sulit salah."),
    h("Pendalaman: fold adalah ibu dari banyak consumer"),
    p("`fold` adalah operasi paling umum untuk merangkum aliran menjadi satu nilai. `sum` adalah `fold(0, |a, x| a + x)`, `count` adalah `fold(0, |a, _| a + 1)`, `max` adalah fold yang menyimpan yang terbesar. Ketika tidak ada consumer bawaan yang cocok, tanyakan: \"apa nilai awalnya, dan bagaimana menggabungkan accumulator dengan satu element baru?\". Kedua jawaban itu langsung menjadi argument `fold`."),
    kode("Beberapa ringkasan sekaligus dengan satu fold", R`fn main() {
    let nilai = [72.0, 85.5, 90.0, 64.5, 78.0];
    let (n, total, min, maks) = nilai.iter().fold(
        (0, 0.0, f64::INFINITY, f64::NEG_INFINITY),
        |(n, t, mn, mx), &x| (n + 1, t + x, f64::min(mn, x), f64::max(mx, x)),
    );
    println!("n={n} rata={:.2} min={min} maks={maks}", total / n as f64);
}`, "Satu kali lewat data menghasilkan empat ringkasan. Pada data sangat besar, membaca data sekali saja (bukan empat kali) bisa sangat berarti."),
    h("Pendalaman: fold vs reduce vs scan"),
    tabel(["Metode", "Nilai awal", "Hasil", "Contoh pemakaian"], ["`fold(awal, f)`", "kamu tentukan", "satu nilai (type bebas)", "total, ringkasan gabungan"], ["`reduce(f)`", "element pertama", "`Option` (None bila kosong)", "maksimum dengan aturan khusus"], ["`scan(awal, f)`", "kamu tentukan", "iterator berisi setiap keadaan antara", "jumlah kumulatif, saldo berjalan"]),
    kode("scan untuk jumlah kumulatif", R`fn main() {
    let setoran = [100, -30, 50, -80, 20];
    let saldo: Vec<i32> = setoran
        .iter()
        .scan(0, |s, &x| {
            *s += x;
            Some(*s)
        })
        .collect();
    println!("{:?}", saldo);
    let terbesar = setoran.iter().copied().reduce(i32::max);
    println!("{:?}", terbesar);
}`),
    h("Pendalaman: pemecah seri yang disengaja"),
    p("Saat memilih \"yang terbaik\" dari data, keputusan tentang **seri** adalah bagian dari spesifikasi, bukan detail kecil. Bila dua kecamatan punya produksi sama, mana yang dilaporkan sebagai tertinggi? Tanpa aturan eksplisit, hasilnya bergantung pada urutan data, yang bisa berubah diam-diam. Rust memaksa kejelasan lewat comparator: `max_by` mengembalikan element terakhir yang seri, `min_by` mengembalikan yang pertama, dan `.then(...)` memungkinkan kamu menulis aturan pemecah seri secara tegas. Biasakan selalu bertanya \"bagaimana bila seri?\" setiap kali menulis sorting atau pemilihan."),
    awas("`windows(n)` menghasilkan potongan kosong (tidak ada sama sekali) bila panjang data kurang dari n. Ini aman, tetapi pastikan function-mu menangani hasil kosong dengan benar (misalnya rata-rata dari nol element)."),
  ],
  'rs-215-closure': [
    h("Pendalaman: closure adalah struct tersembunyi"),
    p("Ketika kamu menulis `let k = 3; let kali = |x| x * k;`, compiler membuat sebuah **struct anonim** yang menyimpan tangkapan (di sini reference ke `k`, atau nilainya bila `move`), lalu mengimplementasikan trait `Fn` untuk struct itu dengan badan closure sebagai isinya. Setiap closure punya type uniknya sendiri yang tidak bisa kamu tulis namanya. Itulah sebabnya function yang menerima closure memakai generic (`F: Fn(i32) -> i32`) atau `impl Fn`: kita tidak bisa menyebut type-nya, hanya kemampuannya."),
    kode("Closure tanpa tangkapan dan dengan tangkapan", R`fn main() {
    let tanpa = |x: i32| x + 1;
    let k = 10;
    let dengan_pinjam = |x: i32| x + k;
    let teks = String::from("panjang sekali");
    let dengan_milik = move |x: usize| x + teks.len();
    println!("ukuran: {} {} {}", size_of_val(&tanpa), size_of_val(&dengan_pinjam), size_of_val(&dengan_milik));
    println!("{} {} {}", tanpa(1), dengan_pinjam(1), dengan_milik(1));
}`, "Closure tanpa tangkapan berukuran 0 byte. Closure yang mem-borrow `k` berukuran sebesar sebuah reference (8 byte). Closure `move` yang memiliki String berukuran 24 byte, persis sebuah String."),
    h("Pendalaman: hierarki Fn, FnMut, FnOnce"),
    p("Ketiga trait closure membentuk tingkatan berdasarkan seberapa \"bebas\" closure bisa dipanggil. Setiap `Fn` juga merupakan `FnMut`, dan setiap `FnMut` juga merupakan `FnOnce`. Saat menulis function yang menerima closure, mintalah trait **paling longgar** yang cukup untuk kebutuhanmu, agar caller bisa memberi lebih banyak jenis closure:"),
    tabel(["Function-mu memanggil closure…", "Minta", "Closure yang bisa diberikan"], ["sekali saja", "`FnOnce`", "semua closure"], ["berkali-kali, dan closure boleh mengubah tangkapannya", "`FnMut`", "closure yang membaca atau mengubah"], ["berkali-kali, mungkin dari beberapa tempat bersamaan", "`Fn`", "hanya closure yang membaca"]),
    kode("Contoh ketiganya di standard library", R`fn main() {
    let nama = String::from("Ani");
    let sapaan = Some(5).map(move |n| format!("{nama} {n}"));
    println!("{:?}", sapaan);

    let mut jumlah_dipanggil = 0;
    let mut v = vec![3, 1, 2];
    v.sort_by(|a, b| {
        jumlah_dipanggil += 1;
        a.cmp(b)
    });
    println!("{:?}, pembanding dipanggil {jumlah_dipanggil} kali", v);

    let batas = 2;
    let besar: Vec<_> = v.iter().filter(|x| **x >= batas).collect();
    println!("{:?}", besar);
}`, "`Option::map` meminta `FnOnce` (dipanggil paling banyak sekali), jadi closure boleh me-move `nama`. `sort_by` meminta `FnMut`, jadi comparator boleh mengubah penghitung. `filter` juga `FnMut`."),
    h("Pendalaman: mengapa move diperlukan saat mengembalikan closure"),
    p("Closure yang dikembalikan dari function akan dipakai **setelah function itu selesai**, saat semua local variable function sudah dibuang. Bila closure hanya mem-borrow local variable, ia akan memegang reference ke sesuatu yang sudah tidak ada, persis bug reference menggantung dari modul 2. `move` me-move tangkapan ke dalam closure sehingga closure membawa datanya sendiri. Compiler akan menolak dan menyarankan `move` bila kamu lupa. Aturan yang sama berlaku untuk closure yang dikirim ke thread lain (modul 7)."),
    info("Function biasa juga bisa dioper di tempat closure: `v.iter().map(f64::sqrt)`, `kata.iter().map(str::trim)`. Function biasa mengimplementasikan ketiga trait Fn dan tidak menangkap apa pun."),
  ],
  'rs-216-set-btree': [
    h("Pendalaman: hash atau pohon?"),
    p("Versi \"Hash\" (HashMap, HashSet) dan versi \"BTree\" (BTreeMap, BTreeSet) menyelesaikan masalah yang sama dengan dua strategi berbeda. **Hash** menyebar data ke laci-laci menurut nilai hash: pencarian rata-rata O(1), tetapi tanpa urutan. **BTree** menyusun data dalam pohon seimbang yang selalu terurut: pencarian O(log n), sedikit lebih lambat, tetapi dengan bonus urutan dan kemampuan mengambil **range** (\"semua kunci antara 2020 dan 2025\"). B-tree adalah struktur yang sama yang dipakai database dan sistem file, karena sangat cocok dengan cara memori dan disk membaca data dalam block."),
    tabel(["Butuh", "Hash", "BTree"], ["cari/tambah/hapus satu kunci", "lebih cepat", "cepat"], ["iteration terurut", "tidak", "ya"], ["kunci terkecil/terbesar, range kunci", "tidak", "ya (`first_key_value`, `range`)"], ["syarat kunci", "`Hash + Eq`", "`Ord`"], ["hasil deterministik untuk laporan & test", "harus diurutkan dulu", "otomatis"]),
    kode("Range kunci di BTreeMap", R`use std::collections::BTreeMap;

fn main() {
    let mut produksi: BTreeMap<u32, f64> = BTreeMap::new();
    for (tahun, ton) in [(2019, 120.5), (2021, 98.0), (2023, 140.2), (2020, 110.0), (2025, 150.9)] {
        produksi.insert(tahun, ton);
    }
    for (tahun, ton) in produksi.range(2020..=2023) {
        println!("{tahun}: {ton}");
    }
    println!("pertama {:?}, terakhir {:?}", produksi.first_key_value(), produksi.last_key_value());
}`),
    h("Pendalaman: set sebagai alat berpikir"),
    p("Banyak pertanyaan data sebenarnya pertanyaan set: \"responden mana yang ada di survei 2024 tetapi tidak di 2025?\" (selisih), \"komoditas apa yang ditanam di kedua kecamatan?\" (intersection), \"semua jenis usaha yang pernah tercatat\" (gabungan). Mengubah daftar menjadi set lalu memakai operasi set sering menggantikan loop bersarang yang lambat (O(n × m)) dengan operasi yang hampir linear."),
    kode("Pertanyaan data sebagai operasi set", R`use std::collections::BTreeSet;

fn main() {
    let survei_2024: BTreeSet<u32> = [101, 102, 103, 104, 105].into_iter().collect();
    let survei_2025: BTreeSet<u32> = [103, 104, 105, 106].into_iter().collect();
    let hilang: Vec<_> = survei_2024.difference(&survei_2025).collect();
    let baru: Vec<_> = survei_2025.difference(&survei_2024).collect();
    let panel: Vec<_> = survei_2024.intersection(&survei_2025).collect();
    println!("keluar dari panel: {:?}", hilang);
    println!("responden baru: {:?}", baru);
    println!("tetap ikut: {:?}", panel);
    println!("2025 bagian dari 2024? {}", survei_2025.is_subset(&survei_2024));
}`),
  ],
  'rs-217-tugas-rekap': [
    h("Pendalaman: arsitektur kecil sebuah pengolah data"),
    p("Tugas ini adalah miniatur dari hampir semua program pengolahan data: **baca → validasi → ubah menjadi type → agregasi → urutkan → laporkan**. Struktur yang sama dipakai pipeline ETL di kantor statistik, pengolah log server, dan aplikasi analitik. Memisahkan tahap-tahap itu ke function kecil (`parse_baris`, `parse_semua`, `rekap`) membuat setiap tahap bisa diuji sendiri, dan kesalahan di satu tahap tidak bercampur dengan tahap lain."),
    langkah("**Batas sistem**: teks mentah masuk. Di sinilah semua kecurigaan diletakkan: spasi berlebih, kolom kurang, angka rusak.", "**Type domain**: setelah lolos validasi, data menjadi `Desa` ber-type jelas. Kode setelah titik ini tidak perlu lagi memeriksa apakah penduduk berupa angka.", "**Logika inti**: agregasi dan sorting bekerja dengan type yang bersih, sehingga sederhana dan mudah diuji.", "**Output**: hasil dikembalikan sebagai data (`Vec<(String, u32)>`), bukan langsung dicetak, sehingga bisa dipakai untuk laporan, grafik, atau test."),
    p("Prinsip ini sering disebut **parse, don't validate**: daripada memeriksa data berulang-ulang di setiap function, ubah data mentah menjadi type yang hanya bisa berisi data sah, satu kali di pintu masuk. Setelah itu, type menjadi bukti bahwa data sudah diperiksa."),
    h("Pendalaman: nomor baris dan error message"),
    p("Bila file berisi 50.000 baris dan satu baris rusak, pesan \"angka tidak valid\" hampir tidak berguna. \"baris 31.207: angka tidak valid: 1.2OO\" langsung bisa diperbaiki. Perhatikan pembagian tugas di tugas ini: `parse_baris` tidak tahu nomor barisnya (ia hanya menerima satu baris teks), sehingga ia melaporkan **apa** yang salah. `parse_semua` tahu nomor barisnya, sehingga ia menambahkan **di mana**. Setiap tingkat menambahkan konteks yang hanya ia ketahui."),
    kode("Konteks bertingkat", R`fn parse_angka(s: &str) -> Result<u32, String> {
    s.trim().parse().map_err(|_| format!("angka tidak valid: {}", s.trim()))
}

fn parse_kolom(nama: &str, isi: &str) -> Result<u32, String> {
    parse_angka(isi).map_err(|e| format!("kolom {nama}: {e}"))
}

fn main() {
    let baris = ["Barus, 12, 3400", "Sorkam, 7, 2.1OO"];
    for (i, b) in baris.iter().enumerate() {
        let kolom: Vec<&str> = b.split(',').collect();
        let hasil = parse_kolom("penduduk", kolom[2]).map_err(|e| format!("baris {}: {e}", i + 2));
        println!("{:?}", hasil);
    }
}`),
    awas("Sorting akhir memakai dua kriteria. Uji khusus kasus dua kecamatan dengan total yang sama: tanpa pemecah seri, urutannya bisa berubah-ubah karena HashMap tidak punya urutan."),
  ],
};

