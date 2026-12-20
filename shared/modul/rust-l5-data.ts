/** Modul Belajar Rust — Level 5 (Industri), modul 1: Rust untuk data science. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, ringkasan, tujuan } from './penjelasan/bantu.ts';
import { isi } from './rust-sumber.ts';
import { taskFn } from './rust-l1-fungsi.ts';
import { modulTask, type Task } from './tipe.ts';

const M1: BlokMateri[] = [
  ...tujuan('Menulis descriptive statistics dari nol: mean, varians, standar deviasi, median, quantile.', 'Mengurutkan f64 dengan aman.'),
  ...isi('rs-501-statistik'),
  ...ringkasan('Function statistik menerima `&[f64]` dan mengembalikan `Option<f64>` untuk data kosong.', 'Varians sampel membagi n − 1.', 'Quantile linear ala NumPy: posisi = q × (n − 1).'),
];

const T1: Task[] = [
  taskFn({
    id: 'rs-l5d-1-1', title: 'Mean', minutes: 6,
    brief: ['Lengkapi `mean(d: &[f64]) -> Option<f64>`.'],
    hints: ['`if d.is_empty() { return None; }`'],
    starter: R`fn mean(d: &[f64]) -> Option<f64> {
    None
}`,
    ref: R`fn mean(d: &[f64]) -> Option<f64> {
    if d.is_empty() {
        return None;
    }
    Some(d.iter().sum::<f64>() / d.len() as f64)
}`,
    tests: R`tes! {
    "Mean" => { assert!(tempa::dekat(mean(&[2.0, 4.0, 9.0]).unwrap(), 5.0)); }
    "Kosong" => { assert_eq!(mean(&[]), None); }
}`,
    panduan: ['Jumlah dibagi n.'],
  }),
  taskFn({
    id: 'rs-l5d-1-2', title: 'Varians & standar deviasi sampel',
    brief: ['Lengkapi `std_sampel(d: &[f64]) -> Option<f64>` (n − 1). None bila n < 2.'],
    hints: ['`let m = d.iter().sum::<f64>() / n;` lalu jumlah `(x - m).powi(2)`.'],
    starter: R`fn std_sampel(d: &[f64]) -> Option<f64> {
    None
}`,
    ref: R`fn std_sampel(d: &[f64]) -> Option<f64> {
    if d.len() < 2 {
        return None;
    }
    let n = d.len() as f64;
    let m = d.iter().sum::<f64>() / n;
    let ss: f64 = d.iter().map(|x| (x - m).powi(2)).sum();
    Some((ss / (n - 1.0)).sqrt())
}`,
    tests: R`tes! {
    "Std" => { assert!(tempa::dekat(std_sampel(&[2.0, 4.0, 4.0, 4.0, 5.0, 5.0, 7.0, 9.0]).unwrap(), 2.138089935299395)); }
    "Satu data" => { assert_eq!(std_sampel(&[1.0]), None); }
}`,
    panduan: ['Varians sampel membagi n − 1.'],
  }),
  taskFn({
    id: 'rs-l5d-1-3', title: 'Median',
    brief: ['Lengkapi `median(d: &[f64]) -> Option<f64>` tanpa mengubah data asli.'],
    hints: ['`let mut v = d.to_vec(); v.sort_by(f64::total_cmp);`'],
    starter: R`fn median(d: &[f64]) -> Option<f64> {
    None
}`,
    ref: R`fn median(d: &[f64]) -> Option<f64> {
    if d.is_empty() {
        return None;
    }
    let mut v = d.to_vec();
    v.sort_by(f64::total_cmp);
    let n = v.len();
    Some(if n % 2 == 1 {
        v[n / 2]
    } else {
        (v[n / 2 - 1] + v[n / 2]) / 2.0
    })
}`,
    tests: R`tes! {
    "Genap" => { assert_eq!(median(&[4.0, 1.0, 3.0, 2.0]), Some(2.5)); }
    "Ganjil" => { assert_eq!(median(&[5.0, 1.0, 3.0]), Some(3.0)); }
}`,
    panduan: ['`f64::total_cmp` bisa langsung dipakai sebagai pembanding.'],
  }),
  taskFn({
    id: 'rs-l5d-1-4', title: 'Quantile ala NumPy',
    brief: ['Lengkapi `quantile(d: &[f64], q: f64) -> Option<f64>` dengan interpolasi linear: posisi = q × (n − 1).'],
    hints: ['`let pos = q * (n - 1) as f64; let i = pos.floor() as usize; let frac = pos - i as f64;`'],
    starter: R`fn quantile(d: &[f64], q: f64) -> Option<f64> {
    None
}`,
    ref: R`fn quantile(d: &[f64], q: f64) -> Option<f64> {
    if d.is_empty() || !(0.0..=1.0).contains(&q) {
        return None;
    }
    let mut v = d.to_vec();
    v.sort_by(f64::total_cmp);
    let pos = q * (v.len() - 1) as f64;
    let i = pos.floor() as usize;
    let frac = pos - i as f64;
    if i + 1 < v.len() {
        Some(v[i] + frac * (v[i + 1] - v[i]))
    } else {
        Some(v[i])
    }
}`,
    tests: R`tes! {
    "Q1" => { assert!(tempa::dekat(quantile(&[1.0, 2.0, 3.0, 4.0], 0.25).unwrap(), 1.75)); }
    "Maks" => { assert_eq!(quantile(&[3.0, 1.0], 1.0), Some(3.0)); }
    "q salah" => { assert_eq!(quantile(&[1.0], 1.5), None); }
}`,
    panduan: ['Urutkan, cari posisi, interpolasi antara dua tetangga.'],
  }),
  taskFn({
    id: 'rs-l5d-1-5', title: 'Ringkasan lima angka',
    brief: ['Lengkapi `lima_angka(d: &[f64]) -> Option<[f64; 5]>`: [min, Q1, median, Q3, maks] dengan quantile linear.'],
    hints: ['Tulis function bantu `q(v: &[f64], p: f64) -> f64` untuk data yang sudah terurut.'],
    starter: R`fn lima_angka(d: &[f64]) -> Option<[f64; 5]> {
    None
}`,
    ref: R`fn q(v: &[f64], p: f64) -> f64 {
    let pos = p * (v.len() - 1) as f64;
    let i = pos.floor() as usize;
    let frac = pos - i as f64;
    if i + 1 < v.len() {
        v[i] + frac * (v[i + 1] - v[i])
    } else {
        v[i]
    }
}

fn lima_angka(d: &[f64]) -> Option<[f64; 5]> {
    if d.is_empty() {
        return None;
    }
    let mut v = d.to_vec();
    v.sort_by(f64::total_cmp);
    Some([v[0], q(&v, 0.25), q(&v, 0.5), q(&v, 0.75), v[v.len() - 1]])
}`,
    tests: R`tes! {
    "Lima" => { assert_eq!(lima_angka(&[5.0, 1.0, 4.0, 2.0, 3.0]), Some([1.0, 2.0, 3.0, 4.0, 5.0])); }
}`,
    panduan: ['Urutkan sekali, lalu pakai berulang.'],
  }),
];

const M2: BlokMateri[] = [
  ...tujuan('Membaca CSV secara manual dan menangani missing value.', 'Memberi konteks pada error (nomor baris, kolom).'),
  ...isi('rs-502-csv'),
  ...ringkasan('Pisahkan parsing per baris dalam function kecil.', 'Missing value → `Option`.', 'Error dengan konteks: `format!("baris {n}: ...")`.'),
];

const T2: Task[] = [
  taskFn({
    id: 'rs-l5d-2-1', title: 'Kolom numerik', minutes: 8,
    brief: ['Lengkapi `kolom(csv: &str, idx: usize) -> Vec<Option<f64>>`: lewati header; sel kosong atau tidak valid → None.'],
    hints: ['`b.split(\',\').nth(idx).and_then(|s| s.trim().parse().ok())`'],
    starter: R`fn kolom(csv: &str, idx: usize) -> Vec<Option<f64>> {
    Vec::new()
}`,
    ref: R`fn kolom(csv: &str, idx: usize) -> Vec<Option<f64>> {
    csv.lines()
        .skip(1)
        .map(|b| b.split(',').nth(idx).and_then(|s| s.trim().parse().ok()))
        .collect()
}`,
    tests: R`tes! {
    "Kolom" => { assert_eq!(kolom("a,b\n1,2\n3,\n4,x", 1), vec![Some(2.0), None, None]); }
}`,
    panduan: ['`and_then` merangkai operasi yang menghasilkan Option.'],
  }),
  taskFn({
    id: 'rs-l5d-2-2', title: 'Isi missing dengan mean',
    brief: ['Lengkapi `isi_mean(d: &[Option<f64>]) -> Vec<f64>`: None diganti mean dari nilai yang ada (0.0 bila semua None).'],
    hints: ['Hitung mean dari `d.iter().flatten()`.'],
    starter: R`fn isi_mean(d: &[Option<f64>]) -> Vec<f64> {
    Vec::new()
}`,
    ref: R`fn isi_mean(d: &[Option<f64>]) -> Vec<f64> {
    let ada: Vec<f64> = d.iter().flatten().copied().collect();
    let m = if ada.is_empty() {
        0.0
    } else {
        ada.iter().sum::<f64>() / ada.len() as f64
    };
    d.iter().map(|x| x.unwrap_or(m)).collect()
}`,
    tests: R`tes! {
    "Isi" => { assert_eq!(isi_mean(&[Some(1.0), None, Some(3.0)]), vec![1.0, 2.0, 3.0]); }
    "Semua None" => { assert_eq!(isi_mean(&[None, None]), vec![0.0, 0.0]); }
}`,
    panduan: ['`flatten` pada iterator Option membuang None.'],
  }),
  taskFn({
    id: 'rs-l5d-2-3', title: 'Error dengan nomor baris',
    brief: ['Lengkapi `baca_ketat(csv: &str) -> Result<Vec<(String, f64)>, String>` untuk kolom `nama,nilai`. Error: `"baris 3: nilai tidak valid"` (nomor baris file, header = baris 1).'],
    hints: ['`for (i, b) in csv.lines().enumerate().skip(1)` lalu nomor = i + 1.'],
    starter: R`fn baca_ketat(csv: &str) -> Result<Vec<(String, f64)>, String> {
    Ok(Vec::new())
}`,
    ref: R`fn baca_ketat(csv: &str) -> Result<Vec<(String, f64)>, String> {
    let mut hasil = Vec::new();
    for (i, b) in csv.lines().enumerate().skip(1) {
        let no = i + 1;
        let (nama, nilai) = b
            .split_once(',')
            .ok_or(format!("baris {no}: kolom kurang"))?;
        let nilai: f64 = nilai
            .trim()
            .parse()
            .map_err(|_| format!("baris {no}: nilai tidak valid"))?;
        hasil.push((nama.trim().to_string(), nilai));
    }
    Ok(hasil)
}`,
    tests: R`tes! {
    "Valid" => { assert_eq!(baca_ketat("nama,nilai\nA,1.5\nB,2"), Ok(vec![(String::from("A"), 1.5), (String::from("B"), 2.0)])); }
    "Salah" => { assert_eq!(baca_ketat("nama,nilai\nA,1\nB,x"), Err(String::from("baris 3: nilai tidak valid"))); }
    "Kurang" => { assert_eq!(baca_ketat("nama,nilai\nA"), Err(String::from("baris 2: kolom kurang"))); }
}`,
    panduan: ['Konteks membuat error mudah dilacak di file besar.'],
  }),
  taskFn({
    id: 'rs-l5d-2-4', title: 'Statistik missing',
    brief: ['Lengkapi `persen_missing(csv: &str) -> Vec<(String, f64)>`: per kolom (nama dari header), persen sel kosong (setelah trim), urutan kolom.'],
    hints: ['Hitung per index kolom dengan Vec penghitung.'],
    starter: R`fn persen_missing(csv: &str) -> Vec<(String, f64)> {
    Vec::new()
}`,
    ref: R`fn persen_missing(csv: &str) -> Vec<(String, f64)> {
    let mut baris = csv.lines();
    let Some(header) = baris.next() else {
        return Vec::new();
    };
    let nama: Vec<&str> = header.split(',').map(str::trim).collect();
    let mut kosong = vec![0u32; nama.len()];
    let mut n = 0u32;
    for b in baris {
        n += 1;
        let sel: Vec<&str> = b.split(',').collect();
        for (i, k) in kosong.iter_mut().enumerate() {
            if sel.get(i).is_none_or(|s| s.trim().is_empty()) {
                *k += 1;
            }
        }
    }
    nama.iter()
        .zip(kosong)
        .map(|(nm, k)| {
            let p = if n == 0 {
                0.0
            } else {
                k as f64 / n as f64 * 100.0
            };
            (nm.to_string(), p)
        })
        .collect()
}`,
    tests: R`tes! {
    "Missing" => { assert_eq!(persen_missing("a,b\n1,\n,2\n3,4\n5"), vec![(String::from("a"), 25.0), (String::from("b"), 50.0)]); }
}`,
    panduan: ['Baris pendek dianggap kosong di kolom yang hilang.', '`is_none_or` memeriksa None atau syarat.'],
  }),
  taskFn({
    id: 'rs-l5d-2-5', title: 'Struct dari CSV',
    brief: ['`struct Rumah { luas: f64, kamar: u32, harga: f64 }`. Lengkapi `baca_rumah(csv: &str) -> (Vec<Rumah>, usize)`: baris valid dan jumlah baris yang dilewati.'],
    hints: ['Function bantu `baris(b: &str) -> Option<Rumah>` dengan `?`.'],
    starter: R`struct Rumah {
    luas: f64,
    kamar: u32,
    harga: f64,
}

fn baca_rumah(csv: &str) -> (Vec<Rumah>, usize) {
    (Vec::new(), 0)
}`,
    ref: R`struct Rumah {
    luas: f64,
    kamar: u32,
    harga: f64,
}

fn baris(b: &str) -> Option<Rumah> {
    let mut k = b.split(',').map(str::trim);
    let luas = k.next()?.parse().ok()?;
    let kamar = k.next()?.parse().ok()?;
    let harga = k.next()?.parse().ok()?;
    Some(Rumah { luas, kamar, harga })
}

fn baca_rumah(csv: &str) -> (Vec<Rumah>, usize) {
    let mut ok = Vec::new();
    let mut lewat = 0;
    for b in csv.lines().skip(1) {
        match baris(b) {
            Some(r) => ok.push(r),
            None => lewat += 1,
        }
    }
    (ok, lewat)
}`,
    tests: R`tes! {
    "Baca" => { let (r, l) = baca_rumah("luas,kamar,harga\n36,2,300\nx,1,1\n72,3,650.5"); assert_eq!(l, 1); assert_eq!(r.len(), 2); assert_eq!(r[1].kamar, 3); assert!(tempa::dekat(r[1].harga + r[0].luas, 686.5)); }
}`,
    panduan: ['Parsing per baris dengan Option + `?`.'],
  }),
];

const M3: BlokMateri[] = [
  ...tujuan('Group by dan agregasi.', 'Menghitung z-score dan korelasi Pearson.'),
  ...isi('rs-503-agregasi'),
  ...ringkasan('Group by = HashMap/BTreeMap kunci → akumulasi.', 'z = (x − mean) / std.', 'Korelasi Pearson = kovarians / (std_x × std_y).'),
];

const T3: Task[] = [
  taskFn({
    id: 'rs-l5d-3-1', title: 'Group by mean', minutes: 8,
    brief: ['Lengkapi `mean_per(data: &[(&str, f64)]) -> Vec<(String, f64)>`: rata-rata per kategori, terurut kategori.'],
    hints: ['`BTreeMap<&str, (f64, u32)>`'],
    starter: R`fn mean_per(data: &[(&str, f64)]) -> Vec<(String, f64)> {
    Vec::new()
}`,
    ref: R`use std::collections::BTreeMap;

fn mean_per(data: &[(&str, f64)]) -> Vec<(String, f64)> {
    let mut peta: BTreeMap<&str, (f64, u32)> = BTreeMap::new();
    for (k, v) in data {
        let e = peta.entry(k).or_insert((0.0, 0));
        e.0 += v;
        e.1 += 1;
    }
    peta.into_iter()
        .map(|(k, (j, n))| (k.to_string(), j / n as f64))
        .collect()
}`,
    tests: R`tes! {
    "Mean" => { assert_eq!(mean_per(&[("b", 2.0), ("a", 1.0), ("b", 4.0)]), vec![(String::from("a"), 1.0), (String::from("b"), 3.0)]); }
}`,
    panduan: ['Akumulasi (jumlah, n) per kunci.'],
  }),
  taskFn({
    id: 'rs-l5d-3-2', title: 'z-score',
    brief: ['Lengkapi `z_score(d: &[f64]) -> Vec<f64>` dengan standar deviasi populasi. Bila std = 0, semua 0.'],
    hints: ['std populasi membagi n.'],
    starter: R`fn z_score(d: &[f64]) -> Vec<f64> {
    Vec::new()
}`,
    ref: R`fn z_score(d: &[f64]) -> Vec<f64> {
    if d.is_empty() {
        return Vec::new();
    }
    let n = d.len() as f64;
    let m = d.iter().sum::<f64>() / n;
    let s = (d.iter().map(|x| (x - m).powi(2)).sum::<f64>() / n).sqrt();
    d.iter()
        .map(|x| if s == 0.0 { 0.0 } else { (x - m) / s })
        .collect()
}`,
    tests: R`tes! {
    "Z" => { let z = z_score(&[2.0, 4.0, 4.0, 4.0, 5.0, 5.0, 7.0, 9.0]); assert!(tempa::dekat(z[0], -1.5)); assert!(tempa::dekat(z[7], 2.0)); }
    "Konstan" => { assert_eq!(z_score(&[3.0, 3.0]), vec![0.0, 0.0]); }
}`,
    panduan: ['Hitung mean dan std sekali.'],
  }),
  taskFn({
    id: 'rs-l5d-3-3', title: 'Outlier IQR',
    brief: ['Lengkapi `outlier(d: &[f64]) -> Vec<f64>`: nilai di luar [Q1 − 1.5 IQR, Q3 + 1.5 IQR] (quantile linear), urutan asli.'],
    hints: ['Buat function bantu quantile untuk data terurut.'],
    starter: R`fn outlier(d: &[f64]) -> Vec<f64> {
    Vec::new()
}`,
    ref: R`fn q(v: &[f64], p: f64) -> f64 {
    let pos = p * (v.len() - 1) as f64;
    let i = pos.floor() as usize;
    let f = pos - i as f64;
    if i + 1 < v.len() {
        v[i] + f * (v[i + 1] - v[i])
    } else {
        v[i]
    }
}

fn outlier(d: &[f64]) -> Vec<f64> {
    if d.is_empty() {
        return Vec::new();
    }
    let mut v = d.to_vec();
    v.sort_by(f64::total_cmp);
    let (q1, q3) = (q(&v, 0.25), q(&v, 0.75));
    let iqr = q3 - q1;
    let (bawah, atas) = (q1 - 1.5 * iqr, q3 + 1.5 * iqr);
    d.iter()
        .copied()
        .filter(|x| *x < bawah || *x > atas)
        .collect()
}`,
    tests: R`tes! {
    "Outlier" => { assert_eq!(outlier(&[10.0, 12.0, 11.0, 13.0, 12.0, 95.0, -40.0]), vec![95.0, -40.0]); }
}`,
    panduan: ['Aturan Tukey: 1.5 × IQR.'],
  }),
  taskFn({
    id: 'rs-l5d-3-4', title: 'Korelasi Pearson',
    brief: ['Lengkapi `korelasi(x: &[f64], y: &[f64]) -> Option<f64>`: None bila panjang beda, < 2, atau salah satu konstan.'],
    hints: ['Σ(x−mx)(y−my) / sqrt(Σ(x−mx)² Σ(y−my)²)'],
    starter: R`fn korelasi(x: &[f64], y: &[f64]) -> Option<f64> {
    None
}`,
    ref: R`fn korelasi(x: &[f64], y: &[f64]) -> Option<f64> {
    if x.len() != y.len() || x.len() < 2 {
        return None;
    }
    let n = x.len() as f64;
    let mx = x.iter().sum::<f64>() / n;
    let my = y.iter().sum::<f64>() / n;
    let mut sxy = 0.0;
    let mut sxx = 0.0;
    let mut syy = 0.0;
    for (a, b) in x.iter().zip(y) {
        sxy += (a - mx) * (b - my);
        sxx += (a - mx).powi(2);
        syy += (b - my).powi(2);
    }
    if sxx == 0.0 || syy == 0.0 {
        return None;
    }
    Some(sxy / (sxx * syy).sqrt())
}`,
    tests: R`tes! {
    "Sempurna" => { assert!(tempa::dekat(korelasi(&[1.0, 2.0, 3.0], &[2.0, 4.0, 6.0]).unwrap(), 1.0)); }
    "Negatif" => { assert!(tempa::dekat(korelasi(&[1.0, 2.0, 3.0], &[3.0, 2.0, 1.0]).unwrap(), -1.0)); }
    "Konstan" => { assert_eq!(korelasi(&[1.0, 1.0], &[1.0, 2.0]), None); }
}`,
    panduan: ['Satu loop zip untuk tiga jumlah.'],
  }),
  taskFn({
    id: 'rs-l5d-3-5', title: 'Pivot sederhana',
    brief: ['Lengkapi `pivot(data: &[(&str, &str, f64)]) -> Vec<(String, f64, f64)>`: baris (wilayah, tahun, nilai) dengan tahun `"2021"` atau `"2025"` → (wilayah, total 2021, total 2025), terurut wilayah.'],
    hints: ['`BTreeMap<&str, (f64, f64)>`'],
    starter: R`fn pivot(data: &[(&str, &str, f64)]) -> Vec<(String, f64, f64)> {
    Vec::new()
}`,
    ref: R`use std::collections::BTreeMap;

fn pivot(data: &[(&str, &str, f64)]) -> Vec<(String, f64, f64)> {
    let mut peta: BTreeMap<&str, (f64, f64)> = BTreeMap::new();
    for (w, t, v) in data {
        let e = peta.entry(w).or_insert((0.0, 0.0));
        match *t {
            "2021" => e.0 += v,
            "2025" => e.1 += v,
            _ => {}
        }
    }
    peta.into_iter()
        .map(|(w, (a, b))| (w.to_string(), a, b))
        .collect()
}`,
    tests: R`tes! {
    "Pivot" => { assert_eq!(pivot(&[("B", "2021", 1.0), ("A", "2025", 2.0), ("A", "2021", 3.0), ("A", "2025", 1.0), ("B", "2030", 9.0)]), vec![(String::from("A"), 3.0, 3.0), (String::from("B"), 1.0, 0.0)]); }
}`,
    panduan: ['Kolom tahun menjadi dua kolom nilai.'],
  }),
];

const M4: BlokMateri[] = [
  ...tujuan('Linear regression dengan least squares.', 'Evaluasi model: MAE, RMSE, R².', 'Operasi matrix dengan dimensi yang dicek.'),
  ...isi('rs-504-regresi'),
  ...isi('rs-505-matriks'),
  ...ringkasan('slope = Σ(x−mx)(y−my) / Σ(x−mx)²; intercept = my − slope × mx.', 'R² = 1 − SS_res / SS_tot.', 'Matrix row-major: index = baris × kolom + j.'),
];

const T4: Task[] = [
  taskFn({
    id: 'rs-l5d-4-1', title: 'Fit regresi linear', minutes: 10,
    brief: ['Lengkapi `fit(x: &[f64], y: &[f64]) -> Option<(f64, f64)>` → (slope, intercept).'],
    hints: ['None bila panjang beda, kurang dari 2, atau x konstan.'],
    starter: R`fn fit(x: &[f64], y: &[f64]) -> Option<(f64, f64)> {
    None
}`,
    ref: R`fn fit(x: &[f64], y: &[f64]) -> Option<(f64, f64)> {
    if x.len() != y.len() || x.len() < 2 {
        return None;
    }
    let n = x.len() as f64;
    let mx = x.iter().sum::<f64>() / n;
    let my = y.iter().sum::<f64>() / n;
    let mut sxy = 0.0;
    let mut sxx = 0.0;
    for (a, b) in x.iter().zip(y) {
        sxy += (a - mx) * (b - my);
        sxx += (a - mx).powi(2);
    }
    if sxx == 0.0 {
        return None;
    }
    let slope = sxy / sxx;
    Some((slope, my - slope * mx))
}`,
    tests: R`tes! {
    "Garis" => { let (a, b) = fit(&[1.0, 2.0, 3.0, 4.0], &[3.0, 5.0, 7.0, 9.0]).unwrap(); assert!(tempa::dekat(a, 2.0) && tempa::dekat(b, 1.0)); }
    "x konstan" => { assert_eq!(fit(&[1.0, 1.0], &[2.0, 3.0]), None); }
}`,
    panduan: ['Least squares tertutup.'],
  }),
  taskFn({
    id: 'rs-l5d-4-2', title: 'Metrik evaluasi',
    brief: ['Lengkapi `metrik(y: &[f64], pred: &[f64]) -> (f64, f64, f64)` → (MAE, RMSE, R²). Data dijamin sama panjang, minimal 2, dan y tidak konstan.'],
    hints: ['R² = 1 − Σ(y−pred)² / Σ(y−mean)²'],
    starter: R`fn metrik(y: &[f64], pred: &[f64]) -> (f64, f64, f64) {
    (0.0, 0.0, 0.0)
}`,
    ref: R`fn metrik(y: &[f64], pred: &[f64]) -> (f64, f64, f64) {
    let n = y.len() as f64;
    let my = y.iter().sum::<f64>() / n;
    let mut abs = 0.0;
    let mut res = 0.0;
    let mut tot = 0.0;
    for (a, p) in y.iter().zip(pred) {
        abs += (a - p).abs();
        res += (a - p).powi(2);
        tot += (a - my).powi(2);
    }
    (abs / n, (res / n).sqrt(), 1.0 - res / tot)
}`,
    tests: R`tes! {
    "Metrik" => { let (mae, rmse, r2) = metrik(&[1.0, 2.0, 3.0, 4.0], &[1.5, 2.0, 2.5, 4.0]); assert!(tempa::dekat(mae, 0.25)); assert!(tempa::dekat(rmse, 0.3535533905932738)); assert!(tempa::dekat(r2, 0.9)); }
}`,
    panduan: ['Satu loop untuk tiga jumlah.'],
  }),
  taskFn({
    id: 'rs-l5d-4-3', title: 'Matrix dengan dimensi',
    brief: ['`struct Matriks { baris: usize, kolom: usize, data: Vec<f64> }` (row-major). Lengkapi `new(baris, kolom, data) -> Option<Self>` (cek panjang) dan `get(&self, i, j) -> f64`.'],
    hints: ['`self.data[i * self.kolom + j]`'],
    starter: R`struct Matriks {
    baris: usize,
    kolom: usize,
    data: Vec<f64>,
}`,
    ref: R`struct Matriks {
    baris: usize,
    kolom: usize,
    data: Vec<f64>,
}

impl Matriks {
    fn new(baris: usize, kolom: usize, data: Vec<f64>) -> Option<Self> {
        if data.len() != baris * kolom {
            return None;
        }
        Some(Matriks { baris, kolom, data })
    }

    fn get(&self, i: usize, j: usize) -> f64 {
        self.data[i * self.kolom + j]
    }
}`,
    tests: R`tes! {
    "Get" => { let m = Matriks::new(2, 3, vec![1.0, 2.0, 3.0, 4.0, 5.0, 6.0]).unwrap(); assert_eq!(m.get(1, 2), 6.0); assert_eq!(m.baris, 2); }
    "Salah" => { assert!(Matriks::new(2, 2, vec![1.0]).is_none()); }
}`,
    panduan: ['Validasi dimensi di constructor.'],
  }),
  taskFn({
    id: 'rs-l5d-4-4', title: 'Perkalian matrix',
    brief: ['Lengkapi `kali(a: &Matriks, b: &Matriks) -> Option<Matriks>`: None bila kolom a ≠ baris b.'],
    hints: ['Tiga loop: i, j, k.'],
    starter: R`struct Matriks {
    baris: usize,
    kolom: usize,
    data: Vec<f64>,
}

fn kali(a: &Matriks, b: &Matriks) -> Option<Matriks> {
    None
}`,
    ref: R`struct Matriks {
    baris: usize,
    kolom: usize,
    data: Vec<f64>,
}

fn kali(a: &Matriks, b: &Matriks) -> Option<Matriks> {
    if a.kolom != b.baris {
        return None;
    }
    let mut data = vec![0.0; a.baris * b.kolom];
    for i in 0..a.baris {
        for j in 0..b.kolom {
            let mut s = 0.0;
            for k in 0..a.kolom {
                s += a.data[i * a.kolom + k] * b.data[k * b.kolom + j];
            }
            data[i * b.kolom + j] = s;
        }
    }
    Some(Matriks {
        baris: a.baris,
        kolom: b.kolom,
        data,
    })
}`,
    tests: R`tes! {
    "2x2" => { let a = Matriks { baris: 2, kolom: 2, data: vec![1.0, 2.0, 3.0, 4.0] }; let b = Matriks { baris: 2, kolom: 2, data: vec![5.0, 6.0, 7.0, 8.0] }; let c = kali(&a, &b).unwrap(); assert_eq!(c.data, vec![19.0, 22.0, 43.0, 50.0]); }
    "Dimensi" => { let a = Matriks { baris: 1, kolom: 2, data: vec![1.0, 2.0] }; assert!(kali(&a, &a).is_none()); }
}`,
    panduan: ['Hasil berdimensi a.baris × b.kolom.'],
  }),
  taskFn({
    id: 'rs-l5d-4-5', title: 'Train/test split & evaluasi',
    brief: ['Lengkapi `evaluasi(x: &[f64], y: &[f64], latih: usize) -> Option<f64>`: fit pada `latih` data pertama, prediksi sisanya, kembalikan RMSE data uji.'],
    hints: ['Tulis ulang `fit`.', '`x.split_at(latih)`'],
    starter: R`fn evaluasi(x: &[f64], y: &[f64], latih: usize) -> Option<f64> {
    None
}`,
    ref: R`fn fit(x: &[f64], y: &[f64]) -> Option<(f64, f64)> {
    if x.len() != y.len() || x.len() < 2 {
        return None;
    }
    let n = x.len() as f64;
    let mx = x.iter().sum::<f64>() / n;
    let my = y.iter().sum::<f64>() / n;
    let mut sxy = 0.0;
    let mut sxx = 0.0;
    for (a, b) in x.iter().zip(y) {
        sxy += (a - mx) * (b - my);
        sxx += (a - mx).powi(2);
    }
    if sxx == 0.0 {
        return None;
    }
    let slope = sxy / sxx;
    Some((slope, my - slope * mx))
}

fn evaluasi(x: &[f64], y: &[f64], latih: usize) -> Option<f64> {
    if latih >= x.len() || x.len() != y.len() {
        return None;
    }
    let (xl, xu) = x.split_at(latih);
    let (yl, yu) = y.split_at(latih);
    let (a, b) = fit(xl, yl)?;
    let se: f64 = xu
        .iter()
        .zip(yu)
        .map(|(xi, yi)| (yi - (a * xi + b)).powi(2))
        .sum();
    Some((se / xu.len() as f64).sqrt())
}`,
    tests: R`tes! {
    "Sempurna" => { assert!(tempa::dekat(evaluasi(&[1.0, 2.0, 3.0, 4.0, 5.0], &[2.0, 4.0, 6.0, 8.0, 10.0], 3).unwrap(), 0.0)); }
    "Galat" => { assert!(tempa::dekat(evaluasi(&[1.0, 2.0, 3.0, 4.0], &[1.0, 2.0, 3.0, 5.0], 3).unwrap(), 1.0)); }
}`,
    panduan: ['Jangan pernah mengevaluasi pada data latih saja.'],
  }),
];

const M5: BlokMateri[] = [
  ...tujuan('Klasifikasi KNN dari nol.', 'Menyusun pipeline: baca → bersihkan → model → evaluasi.'),
  ...isi('rs-506-knn'),
  ...isi('rs-507-tugas-pipeline'),
  ...ringkasan('KNN: urutkan jarak, ambil k terdekat, voting.', 'Pipeline = function kecil yang disambung dan diuji masing-masing.', 'Di proyek nyata: crate csv, polars, ndarray, linfa.'),
];

const T5: Task[] = [
  taskFn({
    id: 'rs-l5d-5-1', title: 'Jarak Euclid', minutes: 6,
    brief: ['Lengkapi `jarak(a: &[f64], b: &[f64]) -> f64` (dimensi sama).'],
    hints: ['`a.iter().zip(b).map(|(x, y)| (x - y).powi(2)).sum::<f64>().sqrt()`'],
    starter: R`fn jarak(a: &[f64], b: &[f64]) -> f64 {
    0.0
}`,
    ref: R`fn jarak(a: &[f64], b: &[f64]) -> f64 {
    a.iter()
        .zip(b)
        .map(|(x, y)| (x - y).powi(2))
        .sum::<f64>()
        .sqrt()
}`,
    tests: R`tes! {
    "3-4-5" => { assert!(tempa::dekat(jarak(&[0.0, 0.0], &[3.0, 4.0]), 5.0)); }
}`,
    panduan: ['Satu rantai iterator.'],
  }),
  taskFn({
    id: 'rs-l5d-5-2', title: 'k tetangga terdekat',
    brief: ['Lengkapi `tetangga(latih: &[(Vec<f64>, u32)], titik: &[f64], k: usize) -> Vec<u32>`: label k data terdekat, urut dari yang terdekat.'],
    hints: ['Hitung jarak semua, urutkan dengan `total_cmp`, ambil `take(k)`.'],
    starter: R`fn tetangga(latih: &[(Vec<f64>, u32)], titik: &[f64], k: usize) -> Vec<u32> {
    Vec::new()
}`,
    ref: R`fn jarak(a: &[f64], b: &[f64]) -> f64 {
    a.iter()
        .zip(b)
        .map(|(x, y)| (x - y).powi(2))
        .sum::<f64>()
        .sqrt()
}

fn tetangga(latih: &[(Vec<f64>, u32)], titik: &[f64], k: usize) -> Vec<u32> {
    let mut d: Vec<(f64, u32)> = latih.iter().map(|(x, l)| (jarak(x, titik), *l)).collect();
    d.sort_by(|a, b| a.0.total_cmp(&b.0));
    d.into_iter().take(k).map(|(_, l)| l).collect()
}`,
    tests: R`tes! {
    "Tiga" => { let l = vec![(vec![0.0], 0), (vec![10.0], 1), (vec![1.0], 0), (vec![9.0], 1)]; assert_eq!(tetangga(&l, &[2.0], 3), vec![0, 0, 1]); }
}`,
    panduan: ['Simpan pasangan (jarak, label).'],
  }),
  taskFn({
    id: 'rs-l5d-5-3', title: 'Voting mayoritas',
    brief: ['Lengkapi `voting(label: &[u32]) -> Option<u32>`: label terbanyak; seri → label terkecil.'],
    hints: ['BTreeMap hitungan, lalu `max_by` dengan aturan seri.'],
    starter: R`fn voting(label: &[u32]) -> Option<u32> {
    None
}`,
    ref: R`use std::collections::BTreeMap;

fn voting(label: &[u32]) -> Option<u32> {
    let mut hitung: BTreeMap<u32, u32> = BTreeMap::new();
    for l in label {
        *hitung.entry(*l).or_insert(0) += 1;
    }
    hitung
        .into_iter()
        .max_by(|a, b| a.1.cmp(&b.1).then(b.0.cmp(&a.0)))
        .map(|(l, _)| l)
}`,
    tests: R`tes! {
    "Mayoritas" => { assert_eq!(voting(&[1, 0, 1]), Some(1)); }
    "Seri" => { assert_eq!(voting(&[2, 1]), Some(1)); }
    "Kosong" => { assert_eq!(voting(&[]), None); }
}`,
    panduan: ['Aturan seri membuat hasil deterministik.'],
  }),
  taskFn({
    id: 'rs-l5d-5-4', title: 'Akurasi KNN',
    brief: ['Lengkapi `akurasi(latih: &[(Vec<f64>, u32)], uji: &[(Vec<f64>, u32)], k: usize) -> f64`: proporsi prediksi benar.'],
    hints: ['Gabungkan `tetangga` dan `voting` dari task sebelumnya.'],
    starter: R`fn akurasi(latih: &[(Vec<f64>, u32)], uji: &[(Vec<f64>, u32)], k: usize) -> f64 {
    0.0
}`,
    ref: R`use std::collections::BTreeMap;

fn jarak(a: &[f64], b: &[f64]) -> f64 {
    a.iter()
        .zip(b)
        .map(|(x, y)| (x - y).powi(2))
        .sum::<f64>()
        .sqrt()
}

fn prediksi(latih: &[(Vec<f64>, u32)], titik: &[f64], k: usize) -> Option<u32> {
    let mut d: Vec<(f64, u32)> = latih.iter().map(|(x, l)| (jarak(x, titik), *l)).collect();
    d.sort_by(|a, b| a.0.total_cmp(&b.0));
    let mut hitung: BTreeMap<u32, u32> = BTreeMap::new();
    for (_, l) in d.into_iter().take(k) {
        *hitung.entry(l).or_insert(0) += 1;
    }
    hitung
        .into_iter()
        .max_by(|a, b| a.1.cmp(&b.1).then(b.0.cmp(&a.0)))
        .map(|(l, _)| l)
}

fn akurasi(latih: &[(Vec<f64>, u32)], uji: &[(Vec<f64>, u32)], k: usize) -> f64 {
    if uji.is_empty() {
        return 0.0;
    }
    let benar = uji
        .iter()
        .filter(|(x, l)| prediksi(latih, x, k) == Some(*l))
        .count();
    benar as f64 / uji.len() as f64
}`,
    tests: R`tes! {
    "Akurasi" => {
        let latih = vec![(vec![0.0, 0.0], 0), (vec![0.5, 0.2], 0), (vec![5.0, 5.0], 1), (vec![4.8, 5.3], 1)];
        let uji = vec![(vec![0.1, 0.1], 0), (vec![5.1, 4.9], 1), (vec![0.2, 0.3], 1)];
        assert!(tempa::dekat(akurasi(&latih, &uji, 1), 2.0 / 3.0));
    }
}`,
    panduan: ['Function kecil yang disambung = pipeline.'],
  }),
  taskFn({
    id: 'rs-l5d-5-5', title: 'Tugas modul: pipeline prediksi produksi', minutes: 45, tugas: true,
    kasus: 'Data CSV `luas_ha,curah_hujan,produksi_ton` dari beberapa kecamatan. Bangun pipeline: baca, isi missing curah hujan dengan median, latih regresi produksi terhadap luas, dan laporkan.',
    brief: [
      '`baca(csv: &str) -> Vec<(f64, Option<f64>, f64)>`: baris tanpa luas atau produksi valid dilewati; curah hujan kosong → None.',
      '`isi_median(d: &[Option<f64>]) -> Vec<f64>`.',
      '`laporan(csv: &str) -> Option<String>`: `"n=4 slope=2.00 intercept=1.00 r2=1.000 hujan_median=150.0"` (regresi produksi ~ luas pada data hasil baca, median curah hujan setelah diisi).',
    ],
    hints: ['Pisahkan setiap tahap dalam function dan uji sendiri-sendiri.', 'r2 dihitung dari prediksi pada data yang sama.'],
    starter: R`fn main() {}`,
    ref: R`fn baca(csv: &str) -> Vec<(f64, Option<f64>, f64)> {
    csv.lines()
        .skip(1)
        .filter_map(|b| {
            let mut k = b.split(',').map(str::trim);
            let luas: f64 = k.next()?.parse().ok()?;
            let hujan: Option<f64> = k.next()?.parse().ok();
            let prod: f64 = k.next()?.parse().ok()?;
            Some((luas, hujan, prod))
        })
        .collect()
}

fn median(v: &mut [f64]) -> Option<f64> {
    if v.is_empty() {
        return None;
    }
    v.sort_by(f64::total_cmp);
    let n = v.len();
    Some(if n % 2 == 1 {
        v[n / 2]
    } else {
        (v[n / 2 - 1] + v[n / 2]) / 2.0
    })
}

fn isi_median(d: &[Option<f64>]) -> Vec<f64> {
    let mut ada: Vec<f64> = d.iter().flatten().copied().collect();
    let m = median(&mut ada).unwrap_or(0.0);
    d.iter().map(|x| x.unwrap_or(m)).collect()
}

fn fit(x: &[f64], y: &[f64]) -> Option<(f64, f64)> {
    if x.len() != y.len() || x.len() < 2 {
        return None;
    }
    let n = x.len() as f64;
    let mx = x.iter().sum::<f64>() / n;
    let my = y.iter().sum::<f64>() / n;
    let mut sxy = 0.0;
    let mut sxx = 0.0;
    for (a, b) in x.iter().zip(y) {
        sxy += (a - mx) * (b - my);
        sxx += (a - mx).powi(2);
    }
    if sxx == 0.0 {
        return None;
    }
    let slope = sxy / sxx;
    Some((slope, my - slope * mx))
}

fn laporan(csv: &str) -> Option<String> {
    let data = baca(csv);
    let x: Vec<f64> = data.iter().map(|d| d.0).collect();
    let y: Vec<f64> = data.iter().map(|d| d.2).collect();
    let hujan: Vec<Option<f64>> = data.iter().map(|d| d.1).collect();
    let (a, b) = fit(&x, &y)?;
    let my = y.iter().sum::<f64>() / y.len() as f64;
    let res: f64 = x
        .iter()
        .zip(&y)
        .map(|(xi, yi)| (yi - (a * xi + b)).powi(2))
        .sum();
    let tot: f64 = y.iter().map(|yi| (yi - my).powi(2)).sum();
    let r2 = if tot == 0.0 { 1.0 } else { 1.0 - res / tot };
    let mut isi = isi_median(&hujan);
    let hm = median(&mut isi)?;
    Some(format!(
        "n={} slope={a:.2} intercept={b:.2} r2={r2:.3} hujan_median={hm:.1}",
        x.len()
    ))
}`,
    tests: R`tes! {
    "Baca" => { assert_eq!(baca("l,h,p\n1,100,3\nx,1,1\n2,,5"), vec![(1.0, Some(100.0), 3.0), (2.0, None, 5.0)]); }
    "Isi median" => { assert_eq!(isi_median(&[Some(1.0), None, Some(3.0), Some(10.0)]), vec![1.0, 3.0, 3.0, 10.0]); }
    "Laporan" => { assert_eq!(laporan("luas,hujan,prod\n1,100,3\n2,,5\n3,150,7\n4,200,9").as_deref(), Some("n=4 slope=2.00 intercept=1.00 r2=1.000 hujan_median=150.0")); }
    "Kurang data" => { assert_eq!(laporan("luas,hujan,prod\n1,100,3"), None); }
}`,
    panduan: ['Tahap 1: baca. Tahap 2: bersihkan. Tahap 3: model. Tahap 4: laporan.', 'Uji setiap tahap di `fn main` sebelum menyambungkan.'],
  }),
];

export const RS_L5_DATA = modulTask({
  id: 'rs-data-sains', bahasa: 'rust', level: 5, track: 'fondasi',
  judul: 'Rust untuk data science',
  ringkas: 'Statistik deskriptif dari nol, membaca CSV dengan missing value, group by, z-score, korelasi, regresi linear, matrix, dan KNN, ditutup pipeline prediksi. Setiap materi punya 5 task.',
  ujian: [
    { tanya: 'Mengapa function statistik mengembalikan `Option<f64>`?', opsi: ['Agar lebih cepat dihitung oleh prosesor', 'Data kosong tidak punya mean', 'f64 tidak bisa dikembalikan langsung', 'Kebiasaan saja tanpa alasan'], jawab: 1, alasan: 'Membagi nol harus ditangani secara eksplisit.' },
    { tanya: 'Varians sampel membagi dengan…', opsi: ['n', 'n − 1', 'n + 1', '2n'], jawab: 1, alasan: 'Koreksi Bessel.' },
    { tanya: 'Cara aman mengurutkan `Vec<f64>`?', opsi: ['`sort()`', '`sort_by(f64::total_cmp)`', '`sort_unstable()`', 'Tidak bisa diurutkan'], jawab: 1, alasan: 'f64 tidak Ord karena NaN.' },
    { tanya: 'Quantile linear 0.5 dari `[1, 2, 3, 4]` adalah…', opsi: ['2', '2.5', '3', '1.5'], jawab: 1, alasan: 'Posisi 1.5 → antara 2 dan 3.' },
    { tanya: '`iter().flatten()` pada iterator Option…', opsi: ['Error karena Option bukan iterator', 'Membuang None dan membuka Some', 'Mengubah ke Vec', 'Menghitung jumlah'], jawab: 1, alasan: 'Option adalah iterator 0 atau 1 element.' },
    { tanya: 'z-score bernilai 2 artinya…', opsi: ['Nilai dua kali lipat dari mean data', 'Dua standar deviasi di atas mean', 'Peringkat kedua', 'Dua kali median'], jawab: 1, alasan: 'z = (x − mean) / std.' },
    { tanya: 'Batas outlier aturan Tukey adalah…', opsi: ['mean ± 2 std', 'Q1 − 1.5 IQR dan Q3 + 1.5 IQR', 'min dan maks', 'median ± 1'], jawab: 1, alasan: 'IQR = Q3 − Q1.' },
    { tanya: 'R² = 1 berarti…', opsi: ['Model buruk dan tidak bisa dipakai sama sekali', 'Prediksi tepat sama dengan data', 'Ada satu outlier', 'Slope bernilai 1'], jawab: 1, alasan: 'SS_res = 0.' },
    { tanya: 'Pada matrix row-major 3 kolom, element (1, 2) ada di index…', opsi: ['3', '5', '6', '2'], jawab: 1, alasan: '1 × 3 + 2 = 5.' },
    { tanya: 'Mengapa model dievaluasi pada data uji terpisah?', opsi: ['Agar pelatihan lebih cepat selesai', 'Untuk mengukur kemampuan pada data baru', 'Wajib di Rust', 'Agar R² selalu 1'], jawab: 1, alasan: 'Evaluasi di data latih terlalu optimis.' },
  ],
}, [
  { id: 'rs-l5d-m1', judul: 'Statistik deskriptif dari nol', ringkas: 'Mean, std, median, quantile.', ajarkan: ['f64::total_cmp', '.floor', '.abs'], materi: M1, task: T1 },
  { id: 'rs-l5d-m2', judul: 'CSV & missing value', ringkas: 'Membaca dan membersihkan data.', ajarkan: ['.and_then', '.flatten', 'str::trim', '.is_none_or'], materi: M2, task: T2 },
  { id: 'rs-l5d-m3', judul: 'Group by, z-score & korelasi', ringkas: 'Agregasi dan hubungan antar-variable.', ajarkan: [], materi: M3, task: T3 },
  { id: 'rs-l5d-m4', judul: 'Regresi linear & matrix', ringkas: 'Model pertama dan evaluasinya.', ajarkan: ['Matriks::new'], materi: M4, task: T4 },
  { id: 'rs-l5d-m5', judul: 'KNN & pipeline', ringkas: 'Klasifikasi dan menyambung tahap.', ajarkan: ['.as_deref'], materi: M5, task: T5 },
]);
