import type { Langkah, Skenario } from '../../Panggung';

export type Kolom = { nama: string; tipe: string; hilang: number; unik: number; ringkas: string; st?: 'buruk' | 'baik' };
export type S = {
  profil?: Kolom[];
  titik?: { v: number[]; batas?: [number, number]; potong?: boolean; skala?: 'log' };
  heat?: { nama: string[]; r: number[][]; sorot?: [number, number] };
  sebar?: { xy: [number, number][]; r: string };
  onehot?: { nilai: string[]; pecah: boolean };
  peta?: { wilayah: { n: string; v?: number; d: string }[]; judul: string };
  bin?: { v: number[]; tepi: number[]; label: string[]; masuk: boolean };
  uji?: { a: number[]; b: number[]; acak?: boolean; p?: string; beda?: number };
  out: string[];
};


function skProfil(): Skenario<S> {
  const k: Kolom[] = [
    { nama: 'id', tipe: 'int64', hilang: 0, unik: 500, ringkas: '1 … 500' }, { nama: 'umur', tipe: 'float64', hilang: 4, unik: 61, ringkas: '17 … 240' },
    { nama: 'kota', tipe: 'object', hilang: 0, unik: 9, ringkas: 'Medan (31%)' }, { nama: 'gaji', tipe: 'object', hilang: 12, unik: 410, ringkas: '"4.500.000"' },
    { nama: 'tgl', tipe: 'object', hilang: 0, unik: 365, ringkas: '"2024-01-03"' }, { nama: 'catatan', tipe: 'object', hilang: 78, unik: 52, ringkas: '…' },
  ];
  const L: Langkah<S>[] = [
    { baris: [1, 2, 3, 4, 5, 6], kata: 'Langkah pertama EDA: **profil** satu tabel per kolom (type, persen hilang, jumlah unik, contoh nilai). Satu pandangan, banyak masalah terlihat.', s: { profil: k, out: [] } },
    { baris: [3], kata: '`umur` maksimum 240: mustahil. Tandai untuk dicek.', mood: 'kaget', siapa: 'cek', s: { profil: k.map((c) => (c.nama === 'umur' ? { ...c, st: 'buruk' } : c)), out: ['umur max 240?'] } },
    { baris: [2], kata: '`gaji` dan `tgl` bertipe `object` (teks), padahal seharusnya angka dan tanggal. Perlu dibersihkan dan dikonversi.', mood: 'mikir', s: { profil: k.map((c) => (c.nama === 'gaji' || c.nama === 'tgl' ? { ...c, st: 'buruk' } : c)), out: ['umur max 240?', 'gaji, tgl salah type'] } },
    { baris: [4], kata: '`catatan` hilang 78%: hampir tidak berguna untuk model. `id` unik 100%: bukan feature, hanya penanda.', mood: 'jelas', s: { profil: k.map((c) => (c.nama === 'catatan' || c.nama === 'id' ? { ...c, st: 'buruk' } : c.nama === 'kota' ? { ...c, st: 'baik' } : c)), out: ['umur max 240?', 'gaji, tgl salah type', 'buang: id, catatan'] } },
  ];
  return { id: 'profil', nama: 'profil dataset', kode: `profil = pd.DataFrame({
    "tipe": df.dtypes.astype(str),
    "hilang_%": df.isna().mean().mul(100).round(1),
    "unik": df.nunique(),
    "contoh": df.iloc[0],
})`, langkah: L };
}

function skWinsor(): Skenario<S> {
  const v = [12, 15, 17, 18, 18, 20, 21, 22, 22, 23, 24, 25, 26, 27, 29, 31, 33, 2, 58, 64];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Distribusi dengan beberapa nilai ekstrem di kedua ujung. Menghapusnya membuang baris; **winsorizing** memotongnya ke batas.', s: { titik: { v }, out: [] } },
    { baris: [1], kata: 'Batas = persentil ke-1 dan ke-99 (di contoh ini dibulatkan 10 dan 40).', mood: 'mikir', s: { titik: { v, batas: [10, 40] }, out: ['p1=10 p99=40'] } },
    { baris: [2], kata: '`clip(bawah, atas)`: titik di luar pagar **ditarik** ke pagar. Jumlah baris tetap, pengaruh ekstrem melemah.', efek: 'percik', s: { titik: { v, batas: [10, 40], potong: true }, out: ['p1=10 p99=40', '3 nilai dipotong'] } },
    { baris: [3], kata: 'Hitung batas dari data **latih** saja lalu terapkan ke data uji: kalau dihitung dari semua data, informasi uji bocor ke model.', mood: 'jelas', siapa: 'cek', s: { titik: { v, batas: [10, 40], potong: true }, out: ['p1=10 p99=40', '3 nilai dipotong'] } },
  ];
  return { id: 'winsor', nama: 'winsorizing', kode: `bawah, atas = latih["x"].quantile([0.01, 0.99])
latih["x"] = latih["x"].clip(bawah, atas)
uji["x"] = uji["x"].clip(bawah, atas)`, langkah: L };
}

function skKorelasi(): Skenario<S> {
  const nama = ['luas', 'kamar', 'umur', 'harga'];
  const r = [[1, 0.92, -0.1, 0.81], [0.92, 1, -0.05, 0.76], [-0.1, -0.05, 1, -0.38], [0.81, 0.76, -0.38, 1]];
  const xy = (k: number): [number, number][] => Array.from({ length: 40 }, (_, i) => { const x = ((i * 37) % 40) / 40; const e = (((i * 53) % 17) / 17 - 0.5) * (1 - k); return [x, Math.min(1, Math.max(0, x * k + 0.5 * (1 - k) + e))]; });
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Matriks korelasi Pearson: merah = naik bersama, biru = berlawanan, pucat = hampir tak berhubungan.', s: { heat: { nama, r }, out: [] } },
    { baris: [2], kata: '`luas` dan `harga` r = 0.81: feature yang kuat untuk target. Scatter-nya rapat mengikuti garis.', efek: 'percik', s: { heat: { nama, r, sorot: [0, 3] }, sebar: { xy: xy(0.85), r: '0.81' }, out: ['luas     0.81', 'kamar    0.76', 'umur    -0.38'] } },
    { baris: [3], kata: '`luas` dan `kamar` r = 0.92: dua feature hampir **redundan** (membawa informasi yang sama). Untuk model linear, cukup pakai salah satu.', mood: 'mikir', s: { heat: { nama, r, sorot: [0, 1] }, sebar: { xy: xy(0.95), r: '0.92' }, out: ['luas     0.81', 'kamar    0.76', 'umur    -0.38', 'redundan: luas~kamar'] } },
    { baris: [1], kata: 'Ingat: r hanya mengukur hubungan **garis lurus**, dan korelasi bukan sebab-akibat. Selalu lihat scatter-nya juga.', mood: 'jelas', siapa: 'cek', s: { heat: { nama, r, sorot: [2, 3] }, sebar: { xy: xy(0.4), r: '-0.38' }, out: ['luas     0.81', 'kamar    0.76', 'umur    -0.38', 'redundan: luas~kamar'] } },
  ];
  return { id: 'korelasi', nama: 'korelasi & redundansi', kode: `r = df[["luas", "kamar", "umur", "harga"]].corr()
print(r["harga"].drop("harga").sort_values(ascending=False))
redundan = (r.abs() > 0.9) & (r.abs() < 1)`, langkah: L };
}

function skEncoding(): Skenario<S> {
  const gaji = [3, 4, 4, 5, 5, 6, 6, 7, 8, 9, 11, 14, 20, 35, 80];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Pendapatan biasanya **condong kanan**: banyak yang kecil, sedikit yang sangat besar. Titik-titik menumpuk di kiri.', s: { titik: { v: gaji }, out: ['skew = 2.64'] } },
    { baris: [1], kata: '`np.log1p` menarik ujung panjang ke dalam: distribusi jadi lebih simetris, cocok untuk model linear.', efek: 'percik', s: { titik: { v: gaji, skala: 'log' }, out: ['skew = 2.64', 'skew log = 1.25'] } },
    { baris: [2], kata: 'Kolom kategori tidak bisa langsung dihitung model.', mood: 'mikir', s: { onehot: { nilai: ['mobil', 'motor', 'bus', 'motor', 'mobil'], pecah: false }, out: ['skew = 2.64', 'skew log = 1.25'] } },
    { baris: [2], kata: '**One-hot encoding**: setiap kategori jadi kolom 0/1 sendiri. Tidak ada urutan palsu seperti "bus=1 < mobil=2".', mood: 'bangga', efek: 'sukses', s: { onehot: { nilai: ['mobil', 'motor', 'bus', 'motor', 'mobil'], pecah: true }, out: ['skew = 2.64', 'skew log = 1.25', '3 kolom baru'] } },
  ];
  return { id: 'encoding', nama: 'transformasi & encoding', kode: `df["log_gaji"] = np.log1p(df["gaji"])
dummy = pd.get_dummies(df["jenis"], prefix="jenis")`, langkah: L };
}

const WIL = [
  { n: 'A', d: 'M 70 110 L 200 95 L 230 180 L 150 230 L 80 200 Z' }, { n: 'B', d: 'M 200 95 L 330 110 L 350 190 L 230 180 Z' },
  { n: 'C', d: 'M 330 110 L 470 140 L 460 240 L 350 190 Z' }, { n: 'D', d: 'M 150 230 L 230 180 L 350 190 L 330 300 L 190 320 Z' },
  { n: 'E', d: 'M 350 190 L 460 240 L 440 360 L 330 300 Z' },
];
function skWilayah(): Skenario<S> {
  const v = [14.2, 9.8, 21.5, 17.1, 26.3];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Data rumah tangga ribuan baris, masing-masing punya kode wilayah. Peta masih kosong.', s: { peta: { wilayah: WIL, judul: 'persentase miskin per kecamatan' }, out: [] } },
    { baris: [1, 2, 3, 4], kata: '`groupby("kecamatan")` + `agg(miskin=("miskin", "mean"))`: ribuan baris diringkas menjadi satu angka per wilayah, lalu peta diwarnai (*poverty mapping*).', efek: 'percik', s: { peta: { wilayah: WIL.map((w, k) => ({ ...w, v: v[k] })), judul: 'persentase miskin per kecamatan' }, out: ['E  26.3', 'C  21.5', 'D  17.1'] } },
    { baris: [5], kata: 'Selalu sertakan **jumlah sampel** per wilayah: persentase dari 8 rumah tangga jauh lebih tidak pasti daripada dari 800.', mood: 'mikir', siapa: 'cek', s: { peta: { wilayah: WIL.map((w, k) => ({ ...w, v: v[k] })), judul: 'persentase miskin per kecamatan' }, out: ['E  26.3  n=812', 'C  21.5  n=640', 'D  17.1  n=8 (!)'] } },
  ];
  return { id: 'wilayah', nama: 'agregasi per wilayah', kode: `peta = (df.groupby("kecamatan")
          .agg(miskin=("miskin", "mean"), n=("miskin", "size"))
          .mul({"miskin": 100, "n": 1})
          .sort_values("miskin", ascending=False))
peta = peta[peta["n"] >= 30]`, langkah: L };
}

function skUji(): Skenario<S> {
  const v = [5, 9, 14, 18, 23, 27, 31, 36, 41, 44, 48, 52, 57, 63, 68, 72, 77, 85, 91, 96];
  const a = [62, 68, 71, 74, 66, 79, 70, 73, 65, 77], b = [71, 82, 76, 88, 79, 84, 75, 90, 81, 86];
  const L: Langkah<S>[] = [
    { baris: [1], kata: '**Binning**: angka kontinu dikelompokkan ke rentang. Umur 20 orang masih berupa titik lepas.', s: { bin: { v, tepi: [0, 25, 50, 75, 100], label: ['anak-muda', 'dewasa', 'paruh baya', 'lansia'], masuk: false }, out: [] } },
    { baris: [1], kata: '`pd.cut` memasukkan setiap titik ke rentangnya. Hasilnya kolom kategori yang mudah diringkas.', efek: 'percik', s: { bin: { v, tepi: [0, 25, 50, 75, 100], label: ['anak-muda', 'dewasa', 'paruh baya', 'lansia'], masuk: true }, out: ['dewasa      6', 'paruh baya  5'] } },
    { baris: [3], kata: '**Uji statistik**: skor kelas B rata-rata 10.7 poin lebih tinggi. Kebetulan atau sungguhan?', mood: 'mikir', s: { uji: { a, b, beda: 10.7 }, out: [] } },
    { baris: [4, 5], kata: 'Uji permutasi: label kelas **diacak** ribuan kali. Seberapa sering selisih acak sebesar 10.7 muncul?', mood: 'kaget', s: { uji: { a, b, acak: true, beda: 1.4 }, out: ['acak: Δ=1.4', 'acak: Δ=-2.0', 'acak: Δ=0.6'] } },
    { baris: [6], kata: 'Hampir tidak pernah: p ≈ 0.0006. Selisihnya sulit dijelaskan oleh kebetulan. p kecil bukan berarti efeknya **besar**: laporkan juga ukuran selisihnya.', mood: 'bangga', efek: 'sukses', s: { uji: { a, b, beda: 10.7, p: '0.0006' }, out: ['t = -4.17', 'p = 0.0006'] } },
  ];
  return { id: 'uji', nama: 'binning & uji statistik', kode: `df["kelompok"] = pd.cut(df["umur"], bins=[0, 25, 50, 75, 100])

selisih = b.mean() - a.mean()
semua = np.concatenate([a, b])
acak = [rng.permutation(semua) for _ in range(5000)]
p = np.mean([abs(x[10:].mean() - x[:10].mean()) >= selisih for x in acak])`, langkah: L };
}

export const DAFTAR = [skProfil(), skWinsor(), skKorelasi(), skEncoding(), skWilayah(), skUji()];
