/** Modul Belajar Rust — Level 4 (Mahir): concurrency. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, ringkasan, tujuan } from './penjelasan/bantu.ts';
import { isi } from './rust-sumber.ts';
import { taskFn } from './rust-l1-fungsi.ts';
import { modulTask, type Task } from './tipe.ts';

const M1: BlokMateri[] = [
  ...tujuan('Menjalankan pekerjaan paralel dengan `thread::spawn` dan `join`.', 'Memindahkan data ke thread dengan `move`.', 'Meminjam data lokal dengan aman lewat `thread::scope`.'),
  ...isi('rs-401-thread'),
  ...ringkasan('`thread::spawn(move || ...)` mengembalikan `JoinHandle`; `join()` menunggu dan memberi hasil.', 'Thread biasa butuh data `\'static` → pakai `move`.', '`thread::scope(|s| { s.spawn(|| ...); })` boleh meminjam data lokal.'),
];

const T1: Task[] = [
  taskFn({
    id: 'rs-l4k-1-1', title: 'Spawn dan join', minutes: 8,
    brief: ['Lengkapi `kuadrat_paralel(a: u64, b: u64) -> (u64, u64)`: hitung `a*a` dan `b*b` di dua thread terpisah, lalu kembalikan hasilnya.'],
    hints: ['`let h1 = thread::spawn(move || a * a);`', '`(h1.join().unwrap(), h2.join().unwrap())`'],
    starter: R`use std::thread;

fn kuadrat_paralel(a: u64, b: u64) -> (u64, u64) {
    (0, 0)
}`,
    ref: R`use std::thread;

fn kuadrat_paralel(a: u64, b: u64) -> (u64, u64) {
    let h1 = thread::spawn(move || a * a);
    let h2 = thread::spawn(move || b * b);
    (h1.join().unwrap(), h2.join().unwrap())
}`,
    tests: R`tes! {
    "Dua thread" => { assert_eq!(kuadrat_paralel(3, 12), (9, 144)); }
}`,
    panduan: ['`join` mengembalikan Result (Err bila thread panic).'],
  }),
  taskFn({
    id: 'rs-l4k-1-2', title: 'Banyak thread',
    brief: ['Lengkapi `jumlah_per_thread(n: u64) -> Vec<u64>`: buat n thread; thread ke-i menghitung jumlah 1..=i (i mulai 1). Kumpulkan hasil sesuai urutan i.'],
    hints: ['Simpan handle di Vec, lalu `join` satu per satu.'],
    starter: R`use std::thread;

fn jumlah_per_thread(n: u64) -> Vec<u64> {
    Vec::new()
}`,
    ref: R`use std::thread;

fn jumlah_per_thread(n: u64) -> Vec<u64> {
    let mut handle = Vec::new();
    for i in 1..=n {
        handle.push(thread::spawn(move || (1..=i).sum::<u64>()));
    }
    handle.into_iter().map(|h| h.join().unwrap()).collect()
}`,
    tests: R`tes! {
    "Empat" => { assert_eq!(jumlah_per_thread(4), vec![1, 3, 6, 10]); }
}`,
    panduan: ['Urutan hasil mengikuti urutan handle, bukan urutan selesai.'],
  }),
  taskFn({
    id: 'rs-l4k-1-3', title: 'Pindahkan Vec ke thread',
    brief: ['Lengkapi `total_di_thread(data: Vec<u32>) -> u32`: jumlahkan di thread lain.'],
    hints: ['`thread::spawn(move || data.iter().sum::<u32>())`'],
    starter: R`use std::thread;

fn total_di_thread(data: Vec<u32>) -> u32 {
    0
}`,
    ref: R`use std::thread;

fn total_di_thread(data: Vec<u32>) -> u32 {
    thread::spawn(move || data.iter().sum::<u32>())
        .join()
        .unwrap()
}`,
    tests: R`tes! {
    "Total" => { assert_eq!(total_di_thread(vec![1, 2, 3, 4]), 10); }
}`,
    panduan: ['`move` memindahkan ownership Vec ke thread.'],
  }),
  taskFn({
    id: 'rs-l4k-1-4', title: 'Scoped thread',
    brief: ['Lengkapi `jumlah_dua_bagian(data: &[i64]) -> i64`: bagi slice menjadi dua, jumlahkan setiap bagian di thread berbeda dengan `thread::scope`, lalu tambahkan.'],
    hints: ['`let (kiri, kanan) = data.split_at(data.len() / 2);`', '`thread::scope(|s| { let a = s.spawn(|| kiri.iter().sum::<i64>()); ... })`'],
    starter: R`use std::thread;

fn jumlah_dua_bagian(data: &[i64]) -> i64 {
    0
}`,
    ref: R`use std::thread;

fn jumlah_dua_bagian(data: &[i64]) -> i64 {
    let (kiri, kanan) = data.split_at(data.len() / 2);
    thread::scope(|s| {
        let a = s.spawn(|| kiri.iter().sum::<i64>());
        let b = s.spawn(|| kanan.iter().sum::<i64>());
        a.join().unwrap() + b.join().unwrap()
    })
}`,
    tests: R`tes! {
    "Ganjil" => { assert_eq!(jumlah_dua_bagian(&[1, 2, 3, 4, 5]), 15); }
    "Kosong" => { assert_eq!(jumlah_dua_bagian(&[]), 0); }
}`,
    panduan: ['Scoped thread boleh meminjam karena dijamin selesai sebelum scope berakhir.'],
  }),
  taskFn({
    id: 'rs-l4k-1-5', title: 'Paralel per chunk',
    brief: ['Lengkapi `maks_paralel(data: &[i32], bagian: usize) -> Option<i32>`: bagi menjadi potongan berukuran `bagian`, cari maksimum setiap potongan di thread sendiri (scoped), lalu maksimum dari semuanya.'],
    hints: ['`data.chunks(bagian).map(|c| s.spawn(move || c.iter().max().copied())).collect::<Vec<_>>()`', 'Lalu join semua dan ambil max dari hasil yang Some.'],
    starter: R`use std::thread;

fn maks_paralel(data: &[i32], bagian: usize) -> Option<i32> {
    None
}`,
    ref: R`use std::thread;

fn maks_paralel(data: &[i32], bagian: usize) -> Option<i32> {
    thread::scope(|s| {
        let handle: Vec<_> = data
            .chunks(bagian)
            .map(|c| s.spawn(move || c.iter().max().copied()))
            .collect();
        handle.into_iter().filter_map(|h| h.join().unwrap()).max()
    })
}`,
    tests: R`tes! {
    "Maks" => { assert_eq!(maks_paralel(&[4, 9, 1, 7, 12, 3, 5], 3), Some(12)); }
    "Kosong" => { assert_eq!(maks_paralel(&[], 3), None); }
}`,
    panduan: ['Kumpulkan semua handle dulu (collect) agar thread berjalan bersamaan.', '`copied()` mengubah `Option<&i32>` menjadi `Option<i32>`.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Berkomunikasi antar-thread dengan channel `mpsc`.', 'Mengirim dari banyak producer.', 'Menelusuri penerima sebagai iterator.'),
  ...isi('rs-402-channel'),
  ...ringkasan('`let (tx, rx) = mpsc::channel();`', '`tx.send(x)`; `rx.recv()` atau `for x in rx`.', 'Clone `tx` untuk banyak producer; loop penerima berhenti saat semua `tx` di-drop.'),
];

const T2: Task[] = [
  taskFn({
    id: 'rs-l4k-2-1', title: 'Kirim satu pesan', minutes: 8,
    brief: ['Lengkapi `pesan_dari_thread(teks: &str) -> String`: thread lain mengirim teks dalam huruf besar lewat channel; thread utama menerimanya.'],
    hints: ['`let t = teks.to_string(); thread::spawn(move || tx.send(t.to_uppercase()).unwrap());`', '`rx.recv().unwrap()`'],
    starter: R`use std::sync::mpsc;
use std::thread;

fn pesan_dari_thread(teks: &str) -> String {
    String::new()
}`,
    ref: R`use std::sync::mpsc;
use std::thread;

fn pesan_dari_thread(teks: &str) -> String {
    let (tx, rx) = mpsc::channel();
    let t = teks.to_string();
    thread::spawn(move || tx.send(t.to_uppercase()).unwrap());
    rx.recv().unwrap()
}`,
    tests: R`tes! {
    "Huruf besar" => { assert_eq!(pesan_dari_thread("halo"), "HALO"); }
}`,
    panduan: ['`recv` menunggu sampai pesan datang.'],
  }),
  taskFn({
    id: 'rs-l4k-2-2', title: 'Stream angka',
    brief: ['Lengkapi `kumpulkan(n: u32) -> Vec<u32>`: satu thread mengirim 1..=n lewat channel; thread utama mengumpulkan dengan `for x in rx`.'],
    hints: ['Loop penerima berhenti saat `tx` di-drop (thread selesai).'],
    starter: R`use std::sync::mpsc;
use std::thread;

fn kumpulkan(n: u32) -> Vec<u32> {
    Vec::new()
}`,
    ref: R`use std::sync::mpsc;
use std::thread;

fn kumpulkan(n: u32) -> Vec<u32> {
    let (tx, rx) = mpsc::channel();
    thread::spawn(move || {
        for i in 1..=n {
            tx.send(i).unwrap();
        }
    });
    rx.into_iter().collect()
}`,
    tests: R`tes! {
    "Lima" => { assert_eq!(kumpulkan(5), vec![1, 2, 3, 4, 5]); }
}`,
    panduan: ['Penerima adalah iterator.'],
  }),
  taskFn({
    id: 'rs-l4k-2-3', title: 'Banyak producer',
    brief: ['Lengkapi `total_dari_pekerja(bagian: Vec<Vec<u32>>) -> u32`: setiap Vec diproses thread sendiri yang mengirim jumlahnya; thread utama menjumlahkan semua pesan.'],
    hints: ['`let tx = tx.clone();` di dalam loop sebelum spawn.', 'Drop `tx` asli setelah loop: `drop(tx);`'],
    starter: R`use std::sync::mpsc;
use std::thread;

fn total_dari_pekerja(bagian: Vec<Vec<u32>>) -> u32 {
    0
}`,
    ref: R`use std::sync::mpsc;
use std::thread;

fn total_dari_pekerja(bagian: Vec<Vec<u32>>) -> u32 {
    let (tx, rx) = mpsc::channel();
    for b in bagian {
        let tx = tx.clone();
        thread::spawn(move || tx.send(b.iter().sum::<u32>()).unwrap());
    }
    drop(tx);
    rx.iter().sum()
}`,
    tests: R`tes! {
    "Tiga pekerja" => { assert_eq!(total_dari_pekerja(vec![vec![1, 2], vec![3], vec![4, 5, 6]]), 21); }
}`,
    panduan: ['Tanpa `drop(tx)`, penerima menunggu selamanya.'],
  }),
  taskFn({
    id: 'rs-l4k-2-4', title: 'Pesan bertype enum',
    brief: ['`enum Pesan { Data(i32), Selesai }`. Lengkapi `proses(data: Vec<i32>) -> i32`: thread mengirim setiap Data lalu Selesai; penerima menjumlahkan sampai Selesai.'],
    hints: ['`while let Ok(p) = rx.recv() { match p { Pesan::Data(x) => total += x, Pesan::Selesai => break } }`'],
    starter: R`use std::sync::mpsc;
use std::thread;

enum Pesan {
    Data(i32),
    Selesai,
}

fn proses(data: Vec<i32>) -> i32 {
    0
}`,
    ref: R`use std::sync::mpsc;
use std::thread;

enum Pesan {
    Data(i32),
    Selesai,
}

fn proses(data: Vec<i32>) -> i32 {
    let (tx, rx) = mpsc::channel();
    thread::spawn(move || {
        for x in data {
            tx.send(Pesan::Data(x)).unwrap();
        }
        tx.send(Pesan::Selesai).unwrap();
    });
    let mut total = 0;
    while let Ok(p) = rx.recv() {
        match p {
            Pesan::Data(x) => total += x,
            Pesan::Selesai => break,
        }
    }
    total
}`,
    tests: R`tes! {
    "Jumlah" => { assert_eq!(proses(vec![5, -2, 10]), 13); }
}`,
    panduan: ['Enum membuat protokol pesan yang jelas.'],
  }),
  taskFn({
    id: 'rs-l4k-2-5', title: 'Pipeline dua tahap',
    brief: ['Lengkapi `pipeline(teks: Vec<String>) -> Vec<usize>`: tahap 1 (thread A) membersihkan (`trim`) dan mengirim ke tahap 2; tahap 2 (thread B) mengirim panjang karakter ke thread utama.'],
    hints: ['Dua channel: `(tx1, rx1)` dan `(tx2, rx2)`; thread B membaca `for s in rx1`.'],
    starter: R`use std::sync::mpsc;
use std::thread;

fn pipeline(teks: Vec<String>) -> Vec<usize> {
    Vec::new()
}`,
    ref: R`use std::sync::mpsc;
use std::thread;

fn pipeline(teks: Vec<String>) -> Vec<usize> {
    let (tx1, rx1) = mpsc::channel::<String>();
    let (tx2, rx2) = mpsc::channel::<usize>();
    thread::spawn(move || {
        for t in teks {
            tx1.send(t.trim().to_string()).unwrap();
        }
    });
    thread::spawn(move || {
        for s in rx1 {
            tx2.send(s.chars().count()).unwrap();
        }
    });
    rx2.into_iter().collect()
}`,
    tests: R`tes! {
    "Panjang" => { assert_eq!(pipeline(vec![String::from(" ab "), String::from("José")]), vec![2, 4]); }
}`,
    panduan: ['Setiap tahap berjalan bersamaan; data mengalir lewat channel.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Berbagi data yang bisa diubah antar-thread dengan `Arc<Mutex<T>>`.', 'Mengunci sesingkat mungkin.', 'Memahami kapan menghindari lock dengan membagi pekerjaan.'),
  ...isi('rs-403-arc-mutex'),
  ...ringkasan('`Arc` = Rc yang aman untuk thread.', '`Mutex::lock()` memberi guard; lock dilepas saat guard di-drop.', 'Sering lebih cepat: setiap thread menghitung sendiri, lalu gabungkan sekali.'),
];

const T3: Task[] = [
  taskFn({
    id: 'rs-l4k-3-1', title: 'Penghitung bersama', minutes: 8,
    brief: ['Lengkapi `hitung_bersama(thread_n: u32, per_thread: u32) -> u32`: setiap thread menambah penghitung bersama sebanyak `per_thread` kali.'],
    hints: ['`let c = Arc::new(Mutex::new(0));`', 'Di thread: `*c.lock().unwrap() += 1;`'],
    starter: R`use std::sync::{Arc, Mutex};
use std::thread;

fn hitung_bersama(thread_n: u32, per_thread: u32) -> u32 {
    0
}`,
    ref: R`use std::sync::{Arc, Mutex};
use std::thread;

fn hitung_bersama(thread_n: u32, per_thread: u32) -> u32 {
    let c = Arc::new(Mutex::new(0));
    let mut handle = Vec::new();
    for _ in 0..thread_n {
        let c = Arc::clone(&c);
        handle.push(thread::spawn(move || {
            for _ in 0..per_thread {
                *c.lock().unwrap() += 1;
            }
        }));
    }
    for h in handle {
        h.join().unwrap();
    }
    let hasil = *c.lock().unwrap();
    hasil
}`,
    tests: R`tes! {
    "8 x 1000" => { assert_eq!(hitung_bersama(8, 1000), 8000); }
}`,
    panduan: ['Arc untuk berbagi, Mutex untuk mengubah dengan aman.'],
  }),
  taskFn({
    id: 'rs-l4k-3-2', title: 'Kumpulkan ke Vec bersama',
    brief: ['Lengkapi `kumpul(n: u32) -> Vec<u32>`: n thread, thread ke-i memasukkan `i * 10` ke `Arc<Mutex<Vec<u32>>>`. Kembalikan Vec terurut.'],
    hints: ['`c.lock().unwrap().push(i * 10);`', 'Setelah join: `let mut v = c.lock().unwrap().clone(); v.sort(); v`'],
    starter: R`use std::sync::{Arc, Mutex};
use std::thread;

fn kumpul(n: u32) -> Vec<u32> {
    Vec::new()
}`,
    ref: R`use std::sync::{Arc, Mutex};
use std::thread;

fn kumpul(n: u32) -> Vec<u32> {
    let c = Arc::new(Mutex::new(Vec::new()));
    let handle: Vec<_> = (0..n)
        .map(|i| {
            let c = Arc::clone(&c);
            thread::spawn(move || c.lock().unwrap().push(i * 10))
        })
        .collect();
    for h in handle {
        h.join().unwrap();
    }
    let mut v = c.lock().unwrap().clone();
    v.sort();
    v
}`,
    tests: R`tes! {
    "Empat" => { assert_eq!(kumpul(4), vec![0, 10, 20, 30]); }
}`,
    panduan: ['Urutan push dari thread tidak pasti, jadi urutkan.'],
  }),
  taskFn({
    id: 'rs-l4k-3-3', title: 'Kunci sesingkat mungkin',
    brief: ['Lengkapi `frekuensi_paralel(teks: Vec<String>) -> usize`: setiap thread menghitung kata di teksnya **tanpa** lock, lalu mengunci sekali untuk menambahkan hasilnya ke total bersama.'],
    hints: ['`let n = t.split_whitespace().count(); *total.lock().unwrap() += n;`'],
    starter: R`use std::sync::{Arc, Mutex};
use std::thread;

fn frekuensi_paralel(teks: Vec<String>) -> usize {
    0
}`,
    ref: R`use std::sync::{Arc, Mutex};
use std::thread;

fn frekuensi_paralel(teks: Vec<String>) -> usize {
    let total = Arc::new(Mutex::new(0));
    let mut handle = Vec::new();
    for t in teks {
        let total = Arc::clone(&total);
        handle.push(thread::spawn(move || {
            let n = t.split_whitespace().count();
            *total.lock().unwrap() += n;
        }));
    }
    for h in handle {
        h.join().unwrap();
    }
    let hasil = *total.lock().unwrap();
    hasil
}`,
    tests: R`tes! {
    "Tiga teks" => { assert_eq!(frekuensi_paralel(vec![String::from("a b c"), String::from("d"), String::from("e f")]), 6); }
}`,
    panduan: ['Kerjakan yang berat di luar lock.'],
  }),
  taskFn({
    id: 'rs-l4k-3-4', title: 'Tanpa lock: gabung hasil',
    brief: ['Lengkapi `jumlah_tanpa_lock(data: &[u64], n: usize) -> u64`: bagi ke n potongan, setiap scoped thread mengembalikan jumlahnya, lalu jumlahkan hasil join. Tidak ada Mutex.'],
    hints: ['Ukuran potongan: `data.len().div_ceil(n).max(1)`.'],
    starter: R`use std::thread;

fn jumlah_tanpa_lock(data: &[u64], n: usize) -> u64 {
    0
}`,
    ref: R`use std::thread;

fn jumlah_tanpa_lock(data: &[u64], n: usize) -> u64 {
    let ukuran = data.len().div_ceil(n).max(1);
    thread::scope(|s| {
        let h: Vec<_> = data
            .chunks(ukuran)
            .map(|c| s.spawn(move || c.iter().sum::<u64>()))
            .collect();
        h.into_iter().map(|x| x.join().unwrap()).sum()
    })
}`,
    tests: R`tes! {
    "1..=100" => { let d: Vec<u64> = (1..=100).collect(); assert_eq!(jumlah_tanpa_lock(&d, 4), 5050); }
    "Kosong" => { assert_eq!(jumlah_tanpa_lock(&[], 3), 0); }
}`,
    panduan: ['Pola map-reduce: hitung terpisah, gabung di akhir.'],
  }),
  taskFn({
    id: 'rs-l4k-3-5', title: 'Map bersama',
    brief: ['Lengkapi `hitung_kata(teks: Vec<String>) -> Vec<(String, usize)>`: setiap thread menambah frekuensi kata ke `Arc<Mutex<HashMap<String, usize>>>`. Kembalikan pasangan terurut kata.'],
    hints: ['Di thread: kunci sekali, lalu loop kata dengan `entry`.', 'Setelah join, salin ke Vec dan urutkan.'],
    starter: R`use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::thread;

fn hitung_kata(teks: Vec<String>) -> Vec<(String, usize)> {
    Vec::new()
}`,
    ref: R`use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::thread;

fn hitung_kata(teks: Vec<String>) -> Vec<(String, usize)> {
    let peta = Arc::new(Mutex::new(HashMap::new()));
    let mut handle = Vec::new();
    for t in teks {
        let peta = Arc::clone(&peta);
        handle.push(thread::spawn(move || {
            let mut p = peta.lock().unwrap();
            for k in t.split_whitespace() {
                *p.entry(k.to_string()).or_insert(0) += 1;
            }
        }));
    }
    for h in handle {
        h.join().unwrap();
    }
    let mut v: Vec<(String, usize)> = peta.lock().unwrap().clone().into_iter().collect();
    v.sort();
    v
}`,
    tests: R`tes! {
    "Kata" => { assert_eq!(hitung_kata(vec![String::from("a b"), String::from("b c b")]), vec![(String::from("a"), 1), (String::from("b"), 3), (String::from("c"), 1)]); }
}`,
    panduan: ['Guard Mutex di-drop saat closure thread selesai.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Memakai atomic untuk penghitung sederhana tanpa lock.', 'Membaca banyak, menulis sedikit dengan `RwLock`.', 'Inisialisasi sekali dengan `OnceLock`.'),
  ...isi('rs-404-atomic'),
  ...ringkasan('`AtomicU64::fetch_add(1, Ordering::Relaxed)` untuk penghitung.', '`RwLock`: banyak `read()` bersamaan atau satu `write()`.', '`OnceLock::get_or_init` untuk nilai global yang dihitung sekali.'),
];

const T4: Task[] = [
  taskFn({
    id: 'rs-l4k-4-1', title: 'Atomic counter', minutes: 8,
    brief: ['Lengkapi `hitung_atomic(thread_n: u64, per: u64) -> u64` dengan `AtomicU64` dan scoped thread.'],
    hints: ['`c.fetch_add(1, Ordering::Relaxed);`', '`c.load(Ordering::Relaxed)`'],
    starter: R`use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;

fn hitung_atomic(thread_n: u64, per: u64) -> u64 {
    0
}`,
    ref: R`use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;

fn hitung_atomic(thread_n: u64, per: u64) -> u64 {
    let c = AtomicU64::new(0);
    thread::scope(|s| {
        for _ in 0..thread_n {
            s.spawn(|| {
                for _ in 0..per {
                    c.fetch_add(1, Ordering::Relaxed);
                }
            });
        }
    });
    c.load(Ordering::Relaxed)
}`,
    tests: R`tes! {
    "4 x 1000" => { assert_eq!(hitung_atomic(4, 1000), 4000); }
}`,
    panduan: ['Atomic tidak butuh Arc di scoped thread karena bisa dipinjam.'],
  }),
  taskFn({
    id: 'rs-l4k-4-2', title: 'Maksimum atomic',
    brief: ['Lengkapi `maks_atomic(data: &[u64]) -> u64`: setiap element diproses scoped thread per potongan 2 element; perbarui maksimum dengan `fetch_max`.'],
    hints: ['`m.fetch_max(*x, Ordering::Relaxed);`'],
    starter: R`use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;

fn maks_atomic(data: &[u64]) -> u64 {
    0
}`,
    ref: R`use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;

fn maks_atomic(data: &[u64]) -> u64 {
    let m = AtomicU64::new(0);
    thread::scope(|s| {
        for c in data.chunks(2) {
            let m = &m;
            s.spawn(move || {
                for x in c {
                    m.fetch_max(*x, Ordering::Relaxed);
                }
            });
        }
    });
    m.load(Ordering::Relaxed)
}`,
    tests: R`tes! {
    "Maks" => { assert_eq!(maks_atomic(&[3, 17, 4, 9, 11]), 17); }
}`,
    panduan: ['`fetch_max` membandingkan dan menulis secara atomic.'],
  }),
  taskFn({
    id: 'rs-l4k-4-3', title: 'RwLock: banyak pembaca',
    brief: ['Lengkapi `struct Konfigurasi { nilai: RwLock<HashMap<String, String>> }` dengan `baca(&self, k: &str) -> Option<String>` dan `tulis(&self, k: &str, v: &str)`.'],
    hints: ['`self.nilai.read().unwrap().get(k).cloned()`', '`self.nilai.write().unwrap().insert(...)`'],
    starter: R`use std::collections::HashMap;
use std::sync::RwLock;

struct Konfigurasi {
    nilai: RwLock<HashMap<String, String>>,
}`,
    ref: R`use std::collections::HashMap;
use std::sync::RwLock;

struct Konfigurasi {
    nilai: RwLock<HashMap<String, String>>,
}

impl Konfigurasi {
    fn baca(&self, k: &str) -> Option<String> {
        self.nilai.read().unwrap().get(k).cloned()
    }

    fn tulis(&self, k: &str, v: &str) {
        self.nilai
            .write()
            .unwrap()
            .insert(k.to_string(), v.to_string());
    }
}`,
    tests: R`tes! {
    "Baca tulis" => {
        let k = Konfigurasi { nilai: RwLock::new(HashMap::new()) }; k.tulis("tema", "gelap");
        std::thread::scope(|s| { for _ in 0..4 { s.spawn(|| assert_eq!(k.baca("tema"), Some(String::from("gelap")))); } });
        assert_eq!(k.baca("x"), None);
    }
}`,
    panduan: ['`cloned()` menyalin isi Option<&String>.'],
  }),
  taskFn({
    id: 'rs-l4k-4-4', title: 'OnceLock',
    brief: ['Lengkapi `tabel_kuadrat() -> &\'static [u64]` yang menghitung kuadrat 0..100 **sekali saja** memakai `static TABEL: OnceLock<Vec<u64>>`.'],
    hints: ['`TABEL.get_or_init(|| (0..100).map(|x| x * x).collect())`'],
    starter: R`use std::sync::OnceLock;

fn tabel_kuadrat() -> &'static [u64] {
    &[]
}`,
    ref: R`use std::sync::OnceLock;

static TABEL: OnceLock<Vec<u64>> = OnceLock::new();

fn tabel_kuadrat() -> &'static [u64] {
    TABEL.get_or_init(|| (0..100).map(|x| x * x).collect())
}`,
    tests: R`tes! {
    "Isi" => { assert_eq!(tabel_kuadrat()[12], 144); assert_eq!(tabel_kuadrat().len(), 100); }
    "Sama" => { assert!(std::ptr::eq(tabel_kuadrat(), tabel_kuadrat())); }
}`,
    panduan: ['Static global yang aman tanpa `unsafe`.'],
  }),
  taskFn({
    id: 'rs-l4k-4-5', title: 'Statistik akses',
    brief: ['`struct Statistik { baca: AtomicU64, tulis: AtomicU64 }` dengan `new()`, `catat_baca(&self)`, `catat_tulis(&self)`, `ringkas(&self) -> (u64, u64)`. Uji dengan banyak thread.'],
    hints: ['Semua method memakai `&self`; atomic mengubah tanpa `&mut`.'],
    starter: R`use std::sync::atomic::{AtomicU64, Ordering};

struct Statistik {
    baca: AtomicU64,
    tulis: AtomicU64,
}`,
    ref: R`use std::sync::atomic::{AtomicU64, Ordering};

struct Statistik {
    baca: AtomicU64,
    tulis: AtomicU64,
}

impl Statistik {
    fn new() -> Self {
        Statistik {
            baca: AtomicU64::new(0),
            tulis: AtomicU64::new(0),
        }
    }

    fn catat_baca(&self) {
        self.baca.fetch_add(1, Ordering::Relaxed);
    }

    fn catat_tulis(&self) {
        self.tulis.fetch_add(1, Ordering::Relaxed);
    }

    fn ringkas(&self) -> (u64, u64) {
        (
            self.baca.load(Ordering::Relaxed),
            self.tulis.load(Ordering::Relaxed),
        )
    }
}`,
    tests: R`tes! {
    "Paralel" => {
        let s = Statistik::new();
        std::thread::scope(|sc| { for _ in 0..4 { sc.spawn(|| { for _ in 0..100 { s.catat_baca(); } s.catat_tulis(); }); } });
        assert_eq!(s.ringkas(), (400, 4));
    }
}`,
    panduan: ['Atomic cocok untuk metrik dan penghitung.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Merancang ringkasan yang bisa digabung (associative) untuk komputasi paralel.', 'Menyatukan thread, channel, dan Arc dalam satu tugas.'),
  ...isi('rs-405-tugas-paralel'),
  ...ringkasan('Ringkasan yang bisa digabung: count, sum, min, max, sum of squares.', 'Hitung per potongan di thread, gabung di akhir.', 'Hasil paralel harus sama dengan hasil serial.'),
];

const RING = R`#[derive(Debug, Clone, Copy, PartialEq)]
struct Ringkas {
    n: u64,
    jumlah: f64,
    min: f64,
    maks: f64,
}`;

const T5: Task[] = [
  taskFn({
    id: 'rs-l4k-5-1', title: 'Ringkasan satu potongan', minutes: 10,
    brief: ['Lengkapi `ringkas(data: &[f64]) -> Option<Ringkas>` (None bila kosong).'],
    hints: ['`fold` dengan nilai awal dari element pertama.'],
    starter: RING + R`

fn ringkas(data: &[f64]) -> Option<Ringkas> {
    None
}`,
    ref: RING + R`

fn ringkas(data: &[f64]) -> Option<Ringkas> {
    let pertama = *data.first()?;
    Some(data.iter().fold(
        Ringkas {
            n: 0,
            jumlah: 0.0,
            min: pertama,
            maks: pertama,
        },
        |r, x| Ringkas {
            n: r.n + 1,
            jumlah: r.jumlah + x,
            min: r.min.min(*x),
            maks: r.maks.max(*x),
        },
    ))
}`,
    tests: R`tes! {
    "Ringkas" => { assert_eq!(ringkas(&[2.0, 5.0, 1.0]), Some(Ringkas { n: 3, jumlah: 8.0, min: 1.0, maks: 5.0 })); }
    "Kosong" => { assert_eq!(ringkas(&[]), None); }
}`,
    panduan: ['`f64::min`/`f64::max` untuk dua angka.'],
  }),
  taskFn({
    id: 'rs-l4k-5-2', title: 'Menggabung dua ringkasan',
    brief: ['Lengkapi method `gabung(self, lain: Ringkas) -> Ringkas`.'],
    hints: ['n dan jumlah ditambah; min dan maks dibandingkan.'],
    starter: RING + R`

impl Ringkas {
    fn gabung(self, lain: Ringkas) -> Ringkas {
        self
    }
}`,
    ref: RING + R`

impl Ringkas {
    fn gabung(self, lain: Ringkas) -> Ringkas {
        Ringkas {
            n: self.n + lain.n,
            jumlah: self.jumlah + lain.jumlah,
            min: self.min.min(lain.min),
            maks: self.maks.max(lain.maks),
        }
    }
}`,
    tests: R`tes! {
    "Gabung" => {
        let a = Ringkas { n: 2, jumlah: 3.0, min: 1.0, maks: 2.0 }; let b = Ringkas { n: 1, jumlah: 9.0, min: 9.0, maks: 9.0 };
        assert_eq!(a.gabung(b), Ringkas { n: 3, jumlah: 12.0, min: 1.0, maks: 9.0 });
    }
}`,
    panduan: ['Gabung harus bersifat asosiatif agar urutan potongan tidak penting.'],
  }),
  taskFn({
    id: 'rs-l4k-5-3', title: 'Ringkasan paralel',
    brief: ['Lengkapi `ringkas_paralel(data: &[f64], potongan: usize) -> Option<Ringkas>` dengan scoped thread per potongan, lalu gabungkan hasil yang Some.'],
    hints: ['`.filter_map(|h| h.join().unwrap()).reduce(Ringkas::gabung)`'],
    starter: RING + R`

fn ringkas_paralel(data: &[f64], potongan: usize) -> Option<Ringkas> {
    None
}`,
    ref: RING + R`

impl Ringkas {
    fn gabung(self, lain: Ringkas) -> Ringkas {
        Ringkas {
            n: self.n + lain.n,
            jumlah: self.jumlah + lain.jumlah,
            min: self.min.min(lain.min),
            maks: self.maks.max(lain.maks),
        }
    }
}

fn ringkas(data: &[f64]) -> Option<Ringkas> {
    let pertama = *data.first()?;
    Some(data.iter().fold(
        Ringkas {
            n: 0,
            jumlah: 0.0,
            min: pertama,
            maks: pertama,
        },
        |r, x| Ringkas {
            n: r.n + 1,
            jumlah: r.jumlah + x,
            min: r.min.min(*x),
            maks: r.maks.max(*x),
        },
    ))
}

fn ringkas_paralel(data: &[f64], potongan: usize) -> Option<Ringkas> {
    std::thread::scope(|s| {
        let h: Vec<_> = data
            .chunks(potongan.max(1))
            .map(|c| s.spawn(move || ringkas(c)))
            .collect();
        h.into_iter()
            .filter_map(|x| x.join().unwrap())
            .reduce(Ringkas::gabung)
    })
}`,
    tests: R`tes! {
    "Sama dengan serial" => { let d: Vec<f64> = (1..=10).map(|x| x as f64).collect(); assert_eq!(ringkas_paralel(&d, 3), Some(Ringkas { n: 10, jumlah: 55.0, min: 1.0, maks: 10.0 })); }
    "Kosong" => { assert_eq!(ringkas_paralel(&[], 3), None); }
}`,
    panduan: ['Tulis ulang `ringkas` dan `gabung` dari task sebelumnya.', '`reduce` menggabung semua tanpa nilai awal.'],
  }),
  taskFn({
    id: 'rs-l4k-5-4', title: 'Rata-rata dan varians',
    brief: ['Tambahkan field `kuadrat: f64` (jumlah x²) pada ringkasan, lalu lengkapi `rata_varians(data: &[f64]) -> Option<(f64, f64)>` dengan potongan paralel. Varians populasi = E[x²] − (E[x])².'],
    hints: ['Gabungkan (n, jumlah, kuadrat) dari setiap thread.'],
    starter: R`fn rata_varians(data: &[f64]) -> Option<(f64, f64)> {
    None
}`,
    ref: R`fn rata_varians(data: &[f64]) -> Option<(f64, f64)> {
    if data.is_empty() {
        return None;
    }
    let (n, jumlah, kuadrat) = std::thread::scope(|s| {
        let h: Vec<_> = data
            .chunks(4)
            .map(|c| {
                s.spawn(move || {
                    let n = c.len() as f64;
                    let j: f64 = c.iter().sum();
                    let k: f64 = c.iter().map(|x| x * x).sum();
                    (n, j, k)
                })
            })
            .collect();
        h.into_iter()
            .map(|x| x.join().unwrap())
            .fold((0.0, 0.0, 0.0), |a, b| (a.0 + b.0, a.1 + b.1, a.2 + b.2))
    });
    let rata = jumlah / n;
    Some((rata, kuadrat / n - rata * rata))
}`,
    tests: R`tes! {
    "Varians" => { let (r, v) = rata_varians(&[2.0, 4.0, 4.0, 4.0, 5.0, 5.0, 7.0, 9.0]).unwrap(); assert!(tempa::dekat(r, 5.0)); assert!(tempa::dekat(v, 4.0)); }
    "Kosong" => { assert_eq!(rata_varians(&[]), None); }
}`,
    panduan: ['Jumlah kuadrat bisa digabung; varians dihitung di akhir.'],
  }),
  taskFn({
    id: 'rs-l4k-5-5', title: 'Tugas modul: statistik paralel data sensor', minutes: 40, tugas: true,
    kasus: 'Ribuan bacaan sensor suhu dikirim sebagai teks `"id:nilai"` dipisah baris. Hitung statistik per sensor secara paralel.',
    brief: [
      '`statistik(teks: &str, thread_n: usize) -> Vec<(String, u64, f64, f64)>`: (id, jumlah bacaan, rata-rata, maksimum) per sensor, terurut id. Baris rusak dilewati.',
      'Bagi baris ke `thread_n` potongan; setiap thread membuat `HashMap` sendiri; gabungkan di akhir (tanpa Mutex).',
    ],
    hints: ['`let baris: Vec<&str> = teks.lines().collect();`', 'Setiap thread: `HashMap<String, (u64, f64, f64)>` = (n, jumlah, maks).', 'Gabung: `entry(k).and_modify(...).or_insert(v)`.'],
    starter: R`fn main() {}`,
    ref: R`use std::collections::{BTreeMap, HashMap};
use std::thread;

type Akumulasi = HashMap<String, (u64, f64, f64)>;

fn olah(baris: &[&str]) -> Akumulasi {
    let mut peta = HashMap::new();
    for b in baris {
        let Some((id, v)) = b.split_once(':') else {
            continue;
        };
        let Ok(v) = v.trim().parse::<f64>() else {
            continue;
        };
        let e = peta
            .entry(id.trim().to_string())
            .or_insert((0, 0.0, f64::MIN));
        e.0 += 1;
        e.1 += v;
        e.2 = e.2.max(v);
    }
    peta
}

fn statistik(teks: &str, thread_n: usize) -> Vec<(String, u64, f64, f64)> {
    let baris: Vec<&str> = teks.lines().collect();
    let ukuran = baris.len().div_ceil(thread_n.max(1)).max(1);
    let bagian: Vec<Akumulasi> = thread::scope(|s| {
        let h: Vec<_> = baris
            .chunks(ukuran)
            .map(|c| s.spawn(move || olah(c)))
            .collect();
        h.into_iter().map(|x| x.join().unwrap()).collect()
    });
    let mut total: BTreeMap<String, (u64, f64, f64)> = BTreeMap::new();
    for p in bagian {
        for (k, (n, j, m)) in p {
            total
                .entry(k)
                .and_modify(|e| {
                    e.0 += n;
                    e.1 += j;
                    e.2 = e.2.max(m);
                })
                .or_insert((n, j, m));
        }
    }
    total
        .into_iter()
        .map(|(k, (n, j, m))| (k, n, j / n as f64, m))
        .collect()
}`,
    tests: R`tes! {
    "Dua sensor" => {
        let t = "A:20\nB:30\nA:24\nrusak\nB:x\nA:22\nB:32";
        assert_eq!(statistik(t, 3), vec![(String::from("A"), 3, 22.0, 24.0), (String::from("B"), 2, 31.0, 32.0)]);
    }
    "Satu thread sama" => { let t = "A:1\nA:2\nC:5"; assert_eq!(statistik(t, 1), statistik(t, 4)); }
}`,
    panduan: ['Function `olah` untuk satu potongan, diuji dulu secara serial.', 'Scoped thread per potongan.', 'Gabung ke BTreeMap agar hasil terurut.'],
  }),
];

export const RS_L4_KONKURENSI = modulTask({
  id: 'rs-konkurensi-dasar', bahasa: 'rust', level: 4, track: 'fondasi',
  judul: 'Concurrency tanpa takut',
  ringkas: 'Thread dan scoped thread, channel, Arc dan Mutex, atomic, RwLock, OnceLock, dan statistik paralel yang bisa digabung. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Mengapa closure untuk `thread::spawn` biasanya memakai `move`?', opsi: ['Agar thread berjalan lebih cepat di CPU', 'Data harus dipindah ke thread', 'Karena wajib untuk semua closure tanpa kecuali', 'Agar thread bisa di-join oleh thread utama'], jawab: 1, alasan: 'spawn membutuhkan data `\'static`.' },
    { tanya: 'Kelebihan `thread::scope`?', opsi: ['Thread berjalan lebih cepat daripada spawn biasa', 'Boleh meminjam data lokal', 'Tidak perlu join sama sekali di mana pun', 'Thread di dalamnya tidak bisa panic'], jawab: 1, alasan: 'Scope menjamin semua thread selesai sebelum scope berakhir.' },
    { tanya: 'Kapan loop `for x in rx` berhenti?', opsi: ['Setelah menerima sepuluh pesan pertama', 'Saat semua sender di-drop', 'Tidak pernah berhenti sampai program ditutup', 'Saat menerima nilai 0 dari pengirim'], jawab: 1, alasan: 'Channel tertutup saat semua `tx` hilang.' },
    { tanya: 'Mengapa `Rc` tidak bisa dipakai antar-thread?', opsi: ['Rc terlalu lambat untuk dipakai di thread', 'Hitungannya tidak atomic', 'Rc hanya boleh membungkus String', 'Bisa, tidak ada masalah sama sekali'], jawab: 1, alasan: 'Pakai `Arc` yang hitungannya atomic.' },
    { tanya: 'Kapan lock Mutex dilepas?', opsi: ['Saat seluruh program selesai berjalan', 'Saat guard di-drop', 'Otomatis setelah satu detik berlalu', 'Harus dipanggil `unlock()` secara manual'], jawab: 1, alasan: 'Guard melepas lock di akhir scope-nya.' },
    { tanya: 'Pola yang sering lebih cepat daripada satu Mutex bersama adalah…', opsi: ['Menambah jumlah thread sebanyak mungkin', 'Hitung terpisah, lalu gabung', 'Mengganti Arc dengan Rc di semua tempat', 'Mengunci lebih lama agar aman'], jawab: 1, alasan: 'Map-reduce menghindari perebutan lock.' },
    { tanya: '`AtomicU64::fetch_add` cocok untuk…', opsi: ['Menyimpan String panjang antar-thread', 'Penghitung tanpa Mutex', 'Mengirim pesan dari satu thread ke thread lain', 'Mengurutkan data di banyak thread'], jawab: 1, alasan: 'Operasi tak terbagi pada angka.' },
    { tanya: '`RwLock` memungkinkan…', opsi: ['Banyak penulis yang menulis bersamaan', 'Banyak pembaca atau satu penulis', 'Akses bebas tanpa aturan apa pun', 'Hanya satu pembaca pada satu waktu'], jawab: 1, alasan: 'Ideal untuk data yang sering dibaca, jarang diubah.' },
    { tanya: '`OnceLock::get_or_init` menjamin…', opsi: ['Nilai dihitung ulang setiap kali dipanggil', 'Inisialisasi tepat sekali', 'Nilai bisa diubah kapan saja oleh thread mana pun', 'Hanya bisa dipakai untuk angka'], jawab: 1, alasan: 'Panggilan berikutnya memakai nilai yang sama.' },
    { tanya: 'Ringkasan mana yang bisa digabung dari potongan paralel?', opsi: ['Median dari setiap potongan data', 'Jumlah dan count', 'Modus dari setiap potongan data', 'Persentil 90 dari setiap potongan'], jawab: 1, alasan: 'Jumlah dan count asosiatif; median tidak bisa digabung langsung.' },
  ],
}, [
  { id: 'rs-l4k-m1', judul: 'Thread, join & scoped thread', ringkas: 'Menjalankan pekerjaan paralel.', ajarkan: ['std::thread', 'thread::spawn', 'thread::scope', '.spawn', '.join', '.split_at', '.copied', '.div_ceil'], materi: M1, task: T1 },
  { id: 'rs-l4k-m2', judul: 'Channel', ringkas: 'Berbagi lewat komunikasi.', ajarkan: ['std::sync', 'sync::mpsc', 'mpsc::channel', '.send', '.recv'], materi: M2, task: T2 },
  { id: 'rs-l4k-m3', judul: 'Arc & Mutex', ringkas: 'Data bersama yang bisa diubah.', ajarkan: ['Arc', 'Mutex', 'Arc::new', 'Mutex::new', 'Arc::clone', '.lock'], materi: M3, task: T3 },
  { id: 'rs-l4k-m4', judul: 'Atomic, RwLock & OnceLock', ringkas: 'Alat sinkronisasi lain.', ajarkan: ['sync::atomic', 'AtomicU64', 'Ordering', 'AtomicU64::new', 'Ordering::Relaxed', '.fetch_add', '.fetch_max', '.load', 'sync::RwLock', 'RwLock', 'RwLock::new', '.read', '.write', '.cloned', 'sync::OnceLock', 'OnceLock', 'OnceLock::new', '.get_or_init', 'std::ptr', 'ptr::eq', 'thread::scope'], materi: M4, task: T4 },
  { id: 'rs-l4k-m5', judul: 'Statistik paralel', ringkas: 'Ringkasan yang bisa digabung.', ajarkan: ['.reduce', 'Ringkas::gabung', 'f64::MIN', '.and_modify'], materi: M5, task: T5 },
]);
