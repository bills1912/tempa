import type { Langkah, Skenario } from '../../Panggung';

export type Mat = { id: string; data: (number | string)[][]; x: number; y: number; label?: string; sorot?: boolean[][]; redup?: boolean[][]; mode?: 'angka' | 'ndvi' | 'band'; warna?: string; uk?: number; regang?: number };
export type S = {
  mat: Mat[]; robot?: { n: number; total: number }; serentak?: boolean; teks?: { x: number; y: number; t: string; w?: string }[];
  kotak?: { nilai: number[]; q1: number; q3: number; bawah: number; atas: number; tampil: number };
  panah?: string[]; out: string[];
};

export const harga = [[12, 7, 30, 15, 9, 22], [5, 18, 11, 26, 14, 8]];

function skVektor(): Skenario<S> {
  const kali = harga.map((b) => b.map((v) => v * 2));
  const M = (data: number[][], sorot?: boolean[][]): Mat => ({ id: 'a', data, x: 50, y: 130, label: 'harga (2×6)', sorot, uk: 56 });
  const sampai = (n: number) => harga.map((b, r) => b.map((v, c) => (r * 6 + c < n ? v * 2 : v)));
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: 'Array NumPy = grid angka dengan **satu type** dan bentuk tetap (`shape`). Di sini 2 baris × 6 kolom.', s: { mat: [M(harga)], out: ['(2, 6) int64'] } },
    { baris: [4, 5], kata: 'Cara loop Python: robot mengunjungi sel **satu per satu**. Untuk jutaan sel, ini lambat.', mood: 'mikir', s: { mat: [M(sampai(3))], robot: { n: 3, total: 12 }, out: ['(2, 6) int64'] } },
    { baris: [4, 5], kata: 'Robot masih berjalan… setiap langkah ada biaya interpreter Python.', s: { mat: [M(sampai(7))], robot: { n: 7, total: 12 }, out: ['(2, 6) int64'] } },
    { baris: [7], kata: '**Vektorisasi**: `harga * 2` diserahkan ke kode C di dalam NumPy, semua sel dihitung **serentak**. Biasanya puluhan sampai ratusan kali lebih cepat.', mood: 'kaget', efek: 'percik', s: { mat: [M(kali)], serentak: true, out: ['(2, 6) int64', 'loop: 1.8 s', 'vektor: 0.012 s'] } },
    { baris: [8], kata: 'Operasi antar-array juga per elemen: `a + b`, `a > 10`, `np.sqrt(a)`. Tulislah dalam bentuk ekspresi array, bukan loop.', mood: 'bangga', efek: 'sukses', s: { mat: [M(kali)], out: ['(2, 6) int64', 'loop: 1.8 s', 'vektor: 0.012 s', '[24 14 60 30 18 44]'] } },
  ];
  return { id: 'vektor', nama: 'array & vektorisasi', kode: `harga = np.array([[12, 7, 30, 15, 9, 22], [5, 18, 11, 26, 14, 8]])
print(harga.shape, harga.dtype)

# lambat: for r in range(2): for c in range(6): ...
# cepat:
hasil = harga * 2
print(hasil[0])`, langkah: L };
}

function skMask(): Skenario<S> {
  const mask = harga.map((b) => b.map((v) => v > 15));
  const L: Langkah<S>[] = [
    { baris: [1], kata: '`harga > 15` tidak menghasilkan satu True/False, tetapi **array bool** dengan bentuk sama: stensil.', s: { mat: [{ id: 'a', data: harga, x: 50, y: 80, label: 'harga', uk: 52 }, { id: 'm', data: mask.map((b) => b.map((v) => (v ? 'T' : 'F'))), x: 50, y: 250, label: 'mask = harga > 15', sorot: mask, uk: 52 }], out: [] } },
    { baris: [2], kata: 'Stensil ditempelkan: `harga[mask]` hanya mengambil sel yang True, hasilnya array 1 dimensi.', efek: 'percik', s: { mat: [{ id: 'a', data: harga, x: 50, y: 110, uk: 56, label: 'harga[mask]', sorot: mask, redup: mask.map((b) => b.map((v) => !v)) }], out: ['[30 22 18 26]'] } },
    { baris: [3], kata: 'Kombinasi syarat memakai `&` (dan), `|` (atau), `~` (bukan), dengan kurung: `(harga > 10) & (harga < 20)`.', mood: 'mikir', s: { mat: [{ id: 'a', data: harga, x: 50, y: 110, uk: 56, label: '(harga > 10) & (harga < 20)', sorot: harga.map((b) => b.map((v) => v > 10 && v < 20)), redup: harga.map((b) => b.map((v) => !(v > 10 && v < 20))) }], out: ['[30 22 18 26]', '[12 15 18 11 14]'] } },
    { baris: [4], kata: 'Mask juga bisa dipakai untuk **mengubah**: `harga[harga > 25] = 25` memotong nilai besar. `.sum()` pada mask menghitung berapa yang True.', mood: 'bangga', efek: 'sukses', s: { mat: [{ id: 'a', data: harga.map((b) => b.map((v) => Math.min(v, 25))), x: 50, y: 110, uk: 56, label: 'harga (dipotong 25)', sorot: harga.map((b) => b.map((v) => v > 25)) }], out: ['[30 22 18 26]', '[12 15 18 11 14]', 'diubah: 2'] } },
  ];
  return { id: 'mask', nama: 'boolean mask', kode: `mask = harga > 15
print(harga[mask])
print(harga[(harga > 10) & (harga < 20)])
harga[harga > 25] = 25`, langkah: L };
}

function skIqr(): Skenario<S> {
  const nilai = [42, 45, 47, 48, 50, 51, 53, 55, 58, 95, 12];
  const k = (t: number) => ({ nilai, q1: 46, q3: 54, bawah: 34, atas: 66, tampil: t });
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Data waktu tunggu (menit). Ada yang terlihat aneh? Kita cari dengan aturan **IQR**, yang tahan terhadap outlier itu sendiri.', s: { mat: [], kotak: k(0), out: [] } },
    { baris: [2, 3], kata: '`np.percentile` memberi Q1 (25%) dan Q3 (75%). Bingkai ungu = separuh data di tengah; lebarnya = IQR = Q3 − Q1 = 8.', efek: 'percik', s: { mat: [], kotak: k(1), out: ['Q1=46.0 Q3=54.0'] } },
    { baris: [4, 5], kata: 'Pagar dipasang 1.5 × IQR di luar kotak: 46 − 12 = 34 dan 54 + 12 = 66.', mood: 'mikir', s: { mat: [], kotak: k(2), out: ['Q1=46.0 Q3=54.0', 'batas 34.0 66.0'] } },
    { baris: [6], kata: 'Titik di luar pagar ditandai outlier lewat boolean mask: 12 dan 95. Jangan langsung dihapus: cek dulu apakah salah input atau kejadian nyata.', mood: 'bangga', efek: 'sukses', s: { mat: [], kotak: k(3), out: ['Q1=46.0 Q3=54.0', 'batas 34.0 66.0', '[95 12]'] } },
  ];
  return { id: 'iqr', nama: 'outlier IQR', kode: `x = np.array([42, 45, 47, 48, 50, 51, 53, 55, 58, 95, 12])
q1, q3 = np.percentile(x, [25, 75])
iqr = q3 - q1
bawah, atas = q1 - 1.5 * iqr, q3 + 1.5 * iqr
print(bawah, atas)
print(x[(x < bawah) | (x > atas)])`, langkah: L };
}

function skBroadcast(): Skenario<S> {
  const nilai = [[70, 80, 90], [60, 75, 85], [90, 95, 100], [50, 65, 70]];
  const bobot = [[0.2, 0.3, 0.5]];
  const hasil = nilai.map((b) => b.map((v, c) => v * bobot[0]![c]!));
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: 'Nilai 4 siswa × 3 ujian (shape `(4, 3)`) dan bobot tiap ujian (shape `(3,)`). Bentuknya berbeda.', s: { mat: [{ id: 'n', data: nilai, x: 40, y: 90, label: 'nilai (4, 3)' }, { id: 'b', data: bobot, x: 300, y: 90, label: 'bobot (3,)', warna: '#fbbf24' }], out: [] } },
    { baris: [3], kata: '**Broadcasting**: NumPy merentangkan vektor bobot ke setiap baris **tanpa menyalin data** (dimensi yang cocok dari kanan).', mood: 'kaget', efek: 'percik', s: { mat: [{ id: 'n', data: nilai, x: 40, y: 90, label: 'nilai (4, 3)' }, { id: 'b2', data: [bobot[0]!, bobot[0]!, bobot[0]!, bobot[0]!], x: 300, y: 90, label: 'bobot direntangkan (4, 3)', warna: '#fbbf24' }], panah: ['M 250 160 H 292'], out: [] } },
    { baris: [3], kata: 'Lalu dikalikan per elemen.', efek: 'percik', s: { mat: [{ id: 'h', data: hasil, x: 40, y: 90, label: 'nilai * bobot', uk: 46 }], serentak: true, out: [] } },
    { baris: [4], kata: 'Aturannya: dua dimensi cocok bila **sama** atau salah satunya **1**. `(4, 3)` dengan `(4,)` gagal; ubah jadi `(4, 1)` dulu dengan `[:, None]`.', mood: 'mikir', siapa: 'cek', s: { mat: [{ id: 'h', data: hasil, x: 40, y: 90, label: 'nilai * bobot', uk: 46 }], out: ['[83.  77.  96.5 64.5]'] } },
  ];
  return { id: 'broadcast', nama: 'broadcasting', kode: `nilai = np.array([[70, 80, 90], [60, 75, 85], [90, 95, 100], [50, 65, 70]])
bobot = np.array([0.2, 0.3, 0.5])
berbobot = nilai * bobot
print(berbobot.sum(axis=1))`, langkah: L };
}

function skSumbu(): Skenario<S> {
  const d = [[3, 5, 2], [4, 1, 6], [2, 7, 3]];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Penjualan 3 toko (baris) × 3 hari (kolom).', s: { mat: [{ id: 'd', data: d, x: 60, y: 110, label: 'jual (3, 3)', uk: 50 }], out: [] } },
    { baris: [2], kata: '`axis=0` meruntuhkan **baris**: setiap kolom dijumlah ke bawah → total per hari.', efek: 'percik', s: { mat: [{ id: 'd', data: d, x: 60, y: 110, label: 'jual (3, 3)', uk: 50 }, { id: 'a0', data: [[9, 13, 11]], x: 60, y: 330, label: 'sum(axis=0)', warna: '#fbbf24', uk: 50 }], panah: ['M 85 290 V 322', 'M 139 290 V 322', 'M 193 290 V 322'], out: ['[ 9 13 11]'] } },
    { baris: [3], kata: '`axis=1` meruntuhkan **kolom**: setiap baris dijumlah ke samping → total per toko. Ingat: axis yang disebut adalah yang **hilang**.', efek: 'percik', s: { mat: [{ id: 'd', data: d, x: 60, y: 110, label: 'jual (3, 3)', uk: 50 }, { id: 'a1', data: [[10], [11], [12]], x: 300, y: 110, label: 'sum(axis=1)', warna: '#f472b6', uk: 50 }], panah: ['M 230 135 H 292', 'M 230 189 H 292', 'M 230 243 H 292'], out: ['[ 9 13 11]', '[10 11 12]'] } },
    { baris: [5, 6], kata: '**Pembagian aman**: membagi dengan 0 memberi `inf`/`nan` dan peringatan. `np.divide(a, b, out=..., where=b != 0)` hanya membagi di sel yang penyebutnya bukan nol.', mood: 'mikir', siapa: 'cek', s: { mat: [{ id: 'p', data: [[4, 0, 6]], x: 60, y: 110, label: 'pembilang', uk: 50 }, { id: 'q', data: [[2, 0, 3]], x: 60, y: 210, label: 'penyebut', uk: 50, sorot: [[false, true, false]] }, { id: 'r', data: [[2, 0, 2]], x: 60, y: 330, label: 'hasil aman (0 bila penyebut 0)', warna: '#4ade80', uk: 50 }], out: ['[ 9 13 11]', '[10 11 12]', '[2. 0. 2.]'] } },
  ];
  return { id: 'sumbu', nama: 'agregasi per sumbu', kode: `jual = np.array([[3, 5, 2], [4, 1, 6], [2, 7, 3]])
print(jual.sum(axis=0))
print(jual.sum(axis=1))

aman = np.divide(a, b, out=np.zeros_like(a, dtype=float),
                 where=b != 0)`, langkah: L };
}

function skCitra(): Skenario<S> {
  const nir = [[60, 72, 80, 30], [65, 78, 82, 28], [20, 25, 70, 0], [18, 22, 66, 0]];
  const red = [[20, 18, 15, 28], [22, 16, 14, 27], [24, 26, 18, 0], [25, 24, 20, 0]];
  const ndvi = nir.map((b, r) => b.map((v, c) => (v + red[r]![c]! === 0 ? 0 : (v - red[r]![c]!) / (v + red[r]![c]!))));
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Citra satelit = **array 3D**: (band, tinggi, lebar). Setiap band adalah satu grid pantulan cahaya.', s: { mat: [{ id: 'nir', data: nir, x: 60, y: 90, label: 'band NIR', mode: 'band', warna: '#f43f5e', uk: 38 }, { id: 'red', data: red, x: 290, y: 90, label: 'band Red', mode: 'band', warna: '#fb923c', uk: 38 }], out: ['(4, 4, 4)'] } },
    { baris: [2, 3], kata: 'Tanaman sehat memantulkan banyak **NIR** dan sedikit **merah**. NDVI = (NIR − Red) / (NIR + Red), dihitung untuk semua piksel sekaligus.', mood: 'mikir', s: { mat: [{ id: 'nir', data: nir, x: 60, y: 90, label: 'band NIR', mode: 'band', warna: '#f43f5e', uk: 38 }, { id: 'red', data: red, x: 290, y: 90, label: 'band Red', mode: 'band', warna: '#fb923c', uk: 38 }], teks: [{ x: 60, y: 330, t: '(nir - red) / (nir + red)' }], out: ['(4, 4, 4)'] } },
    { baris: [4, 5], kata: 'Piksel di pojok kanan bawah bernilai 0 di kedua band (tanpa data). Pembagian aman membuatnya 0, bukan `nan`.', siapa: 'cek', mood: 'jelas', s: { mat: [{ id: 'ndvi', data: ndvi, x: 60, y: 90, label: 'NDVI', mode: 'ndvi', uk: 56, sorot: ndvi.map((b, r) => b.map((_, c) => nir[r]![c]! + red[r]![c]! === 0)) }], serentak: true, out: ['(4, 4, 4)'] } },
    { baris: [6], kata: 'Hijau tua = vegetasi lebat, cokelat/biru = tanah atau air. Mask `ndvi > 0.4` lalu `.mean()` memberi persentase tutupan vegetasi.', mood: 'bangga', efek: 'sukses', s: { mat: [{ id: 'ndvi', data: ndvi, x: 60, y: 90, label: 'NDVI > 0.4', mode: 'ndvi', uk: 56, redup: ndvi.map((b) => b.map((v) => v <= 0.4)) }], out: ['(4, 4, 4)', 'vegetasi: 50.0%'] } },
  ];
  return { id: 'citra', nama: 'citra satelit', kode: `print(citra.shape)  # (band, tinggi, lebar)
nir, red = citra[3].astype(float), citra[2].astype(float)
penyebut = nir + red
ndvi = np.divide(nir - red, penyebut, out=np.zeros_like(nir),
                 where=penyebut != 0)
print(f"vegetasi: {(ndvi > 0.4).mean():.1%}")`, langkah: L };
}

export const DAFTAR = [skVektor(), skMask(), skIqr(), skBroadcast(), skSumbu(), skCitra()];
