/* Mode Cerita — Saga "Misi Satelit Nusantara" (citra & data spasial, Python). */
import type { Tantangan } from './tipe.ts';
import { kisah } from './cerita-alat.ts';

const R = String.raw;
const C: Tantangan[] = [];

C.push(kisah({
  id: 'ms-1-ndvi', lang: 'python', track: 'cv', kesulitan: 1, minutes: 8,
  title: 'NDVI pertama dari satelit',
  cerita: {
    kisah: 'satelit', bab: 1, gaya: 'lanjutkan',
    pembuka: 'Satelit observasi "Garuda-1" baru saja mengirim citra pertamanya dari orbit! Dr. Laksmi, kepala tim analis, memanggilmu ke ruang kendali.\n\n"Kita perlu tahu mana hutan, mana sawah, mana air. Rumus NDVI dan klasifikasinya hampir selesai — tinggal beberapa baris lagi."',
    penutup: 'Peta NDVI pertama terpampang di layar besar: hijau tua untuk hutan, biru untuk danau. Ruang kendali bersorak!',
  },
  kasus: 'Lengkapi rumus NDVI dan klasifikasi tutupan lahan.',
  brief: [
    '[[ndvi(nir, red)]] = [[(nir − red) / (nir + red)]], dibulatkan 3 desimal. Penyebut 0 → 0.0 (sudah ditangani).',
    '[[kelas(nilai)]]: < 0 → "air", < 0.2 → "lahan terbuka" (sudah ada); lengkapi < 0.5 → "vegetasi jarang", selain itu "vegetasi rapat".',
  ],
  konsep: ['NDVI memanfaatkan pantulan tinggi daun di Near-InfraRed dan serapan kuat di merah.', 'Nilai NDVI berkisar −1 sampai 1: air negatif, vegetasi sehat di atas 0.5.'],
  standar: ['Aman terhadap pembagian nol', 'Ambang batas konsisten'],
  hints: ['return round((nir - red) / penyebut, 3)', 'if nilai < 0.5: return "vegetasi jarang" lalu return "vegetasi rapat"'],
  starter: R`"""Pengolah NDVI Garuda-1."""


def ndvi(nir, red):
    """(NIR - Red) / (NIR + Red), dibulatkan 3 desimal; penyebut 0 -> 0.0."""
    penyebut = nir + red
    if penyebut == 0:
        return 0.0
    # TODO: hitung NDVI dan bulatkan 3 desimal
    return 0.0


def kelas(nilai):
    """Klasifikasi tutupan lahan dari nilai NDVI."""
    if nilai < 0:
        return "air"
    if nilai < 0.2:
        return "lahan terbuka"
    # TODO: < 0.5 -> "vegetasi jarang", selain itu "vegetasi rapat"
    return "?"


def peta_ndvi(citra_nir, citra_red):
    """NDVI per piksel untuk dua grid berukuran sama."""
    return [
        [ndvi(n, r) for n, r in zip(baris_nir, baris_red)]
        for baris_nir, baris_red in zip(citra_nir, citra_red)
    ]
`,
  ref: R`"""Pengolah NDVI Garuda-1."""


def ndvi(nir, red):
    """(NIR - Red) / (NIR + Red), dibulatkan 3 desimal; penyebut 0 -> 0.0."""
    penyebut = nir + red
    if penyebut == 0:
        return 0.0
    return round((nir - red) / penyebut, 3)


def kelas(nilai):
    """Klasifikasi tutupan lahan dari nilai NDVI."""
    if nilai < 0:
        return "air"
    if nilai < 0.2:
        return "lahan terbuka"
    if nilai < 0.5:
        return "vegetasi jarang"
    return "vegetasi rapat"


def peta_ndvi(citra_nir, citra_red):
    """NDVI per piksel untuk dua grid berukuran sama."""
    return [
        [ndvi(n, r) for n, r in zip(baris_nir, baris_red)]
        for baris_nir, baris_red in zip(citra_nir, citra_red)
    ]
`,
  tests: R`
@test("NDVI hutan lebat")
def _():
    assert ndvi(0.45, 0.05) == 0.8, ndvi(0.45, 0.05)

@test("NDVI air negatif & penyebut nol")
def _():
    assert ndvi(0.02, 0.06) == -0.5, ndvi(0.02, 0.06)
    assert ndvi(0, 0) == 0.0

@test("Empat kelas tutupan lahan")
def _():
    assert [kelas(v) for v in (-0.3, 0.1, 0.35, 0.8)] == ["air", "lahan terbuka", "vegetasi jarang", "vegetasi rapat"]

@test("Batas tepat 0.5 = vegetasi rapat")
def _():
    assert kelas(0.5) == "vegetasi rapat" and kelas(0.2) == "vegetasi jarang"

@test("Peta NDVI 2x2")
def _():
    assert peta_ndvi([[0.45, 0.02], [0.3, 0.2]], [[0.05, 0.06], [0.1, 0.2]]) == [[0.8, -0.5], [0.5, 0.0]]
`,
}));

C.push(kisah({
  id: 'ms-2-awan', lang: 'python', track: 'cv', kesulitan: 2, minutes: 18,
  title: 'Masker awan & bayangannya',
  cerita: {
    kisah: 'satelit', bab: 2, gaya: 'teka-teki',
    pembuka: 'Musim hujan tiba dan citra Garuda-1 penuh awan. Hasil NDVI jadi kacau karena awan terbaca sebagai "lahan terbuka".\n\nDr. Laksmi menjelaskan: "Piksel dengan kecerahan di atas ambang adalah awan. Tapi tepi awan selalu tipis dan tetap mengganggu, jadi lebarkan masker satu piksel ke segala arah — termasuk diagonal."',
    penutup: 'Masker awan bekerja. Piksel yang tertutup awan diabaikan, dan peta NDVI kembali bersih. Teknik "dilasi" yang kamu tulis juga dipakai di software GIS profesional.',
  },
  kasus: 'Buat masker awan dengan dilasi 8-arah satu piksel.',
  brief: [
    '[[masker_awan(citra, ambang)]] → grid boolean berukuran sama. Piksel awan = nilai > ambang. Lalu setiap piksel yang punya tetangga 8-arah berupa awan (berdasarkan deteksi AWAL) juga jadi True.',
    '[[persen_awan(masker)]] → persentase True, dibulatkan 1 desimal (grid kosong → 0.0).',
  ],
  konsep: ['Dilasi morfologi: memperbesar objek biner dengan elemen penstruktur 3×3.', 'Hitung dari salinan deteksi awal — jangan dilasi berantai di atas hasil yang sedang diubah.'],
  standar: ['Tidak memutasi masukan', 'Aman di tepi grid', 'Grid kosong tidak error'],
  hints: ['awal = [[v > ambang for v in baris] for baris in citra]', 'Untuk setiap (r, c): True jika any(awal[r+dr][c+dc]) untuk dr, dc di -1..1 yang masih di dalam grid.', 'total = sum(len(b) for b in masker); return round(100 * jumlah_true / total, 1) if total else 0.0'],
  starter: R`"""Masker awan Garuda-1."""


def masker_awan(citra, ambang):
    """Grid boolean: awan (> ambang) yang didilasi 1 piksel ke 8 arah."""
    return [[False for _ in baris] for baris in citra]


def persen_awan(masker):
    """Persentase piksel True (1 desimal)."""
    return 0.0
`,
  ref: R`"""Masker awan Garuda-1."""


def masker_awan(citra, ambang):
    """Grid boolean: awan (> ambang) yang didilasi 1 piksel ke 8 arah."""
    awal = [[v > ambang for v in baris] for baris in citra]
    tinggi = len(awal)
    hasil = []
    for r in range(tinggi):
        lebar = len(awal[r])
        baris = []
        for c in range(lebar):
            kena = False
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < tinggi and 0 <= nc < len(awal[nr]) and awal[nr][nc]:
                        kena = True
            baris.append(kena)
        hasil.append(baris)
    return hasil


def persen_awan(masker):
    """Persentase piksel True (1 desimal)."""
    total = sum(len(b) for b in masker)
    if total == 0:
        return 0.0
    return round(100 * sum(sum(b) for b in masker) / total, 1)
`,
  tests: R`
CITRA = [
    [10, 10, 10, 10, 10],
    [10, 90, 10, 10, 10],
    [10, 10, 10, 10, 95],
    [10, 10, 10, 10, 10],
]
T, F = True, False
HARAP = [
    [T, T, T, F, F],
    [T, T, T, T, T],
    [T, T, T, T, T],
    [F, F, F, T, T],
]

@test("Masker awan terdilasi")
def _():
    assert masker_awan(CITRA, 80) == HARAP, masker_awan(CITRA, 80)

@test("Persen awan")
def _():
    assert persen_awan(HARAP) == 75.0, persen_awan(HARAP)

@test("Tanpa awan")
def _():
    m = masker_awan([[1, 2], [3, 4]], 50)
    assert m == [[F, F], [F, F]] and persen_awan(m) == 0.0

@test("Ambang adalah batas eksklusif")
def _():
    assert masker_awan([[80]], 80) == [[F]] and masker_awan([[81]], 80) == [[T]]

@test("Grid kosong & citra tidak berubah")
def _():
    assert masker_awan([], 10) == [] and persen_awan([]) == 0.0
    salinan = [b[:] for b in CITRA]
    masker_awan(CITRA, 80)
    assert CITRA == salinan
`,
}));

C.push(kisah({
  id: 'ms-3-zona', lang: 'python', track: 'data', kesulitan: 2, minutes: 18,
  title: 'Statistik zona tutupan lahan',
  cerita: {
    kisah: 'satelit', bab: 3, gaya: 'teka-teki',
    pembuka: 'Dinas Pertanian meminta laporan: berapa rata-rata NDVI untuk setiap jenis lahan — sawah, kebun sawit, hutan — di kabupaten mereka.\n\n"Hati-hati," pesan Dr. Laksmi, "ada piksel tanpa data (None) karena tertutup awan atau di luar batas wilayah. Jangan sampai ikut dihitung."',
    penutup: 'Laporan terkirim. Dinas Pertanian menemukan kebun sawit di satu kecamatan NDVI-nya turun — tanda awal serangan hama yang bisa segera ditangani.',
  },
  kasus: 'Zonal statistics: ringkas nilai NDVI per kelas lahan.',
  brief: [
    '[[statistik_zona(kelas, ndvi)]]: dua grid berukuran sama. Lewati piksel bila kelasnya [[None]] ATAU NDVI-nya [[None]].',
    'Kembalikan dict [[{kelas: {"n": jumlah, "rata": rata-rata 3 desimal, "maks": maksimum}}]] dengan kunci terurut abjad.',
  ],
  konsep: ['Zonal statistics adalah operasi inti GIS (QGIS "Zonal Statistics", Google Earth Engine [[reduceRegions]]).', 'Kumpulkan dulu per kelas ([[dict]] berisi list atau akumulator), baru ringkas.'],
  standar: ['NoData diabaikan', 'Urutan kunci deterministik'],
  hints: ['for baris_k, baris_v in zip(kelas, ndvi): for k, v in zip(baris_k, baris_v): ...', 'kumpulan.setdefault(k, []).append(v)', 'return {k: {...} for k in sorted(kumpulan)}'],
  starter: R`"""Statistik zona NDVI per kelas lahan."""


def statistik_zona(kelas, ndvi):
    """{kelas: {"n": int, "rata": float, "maks": float}} terurut abjad."""
    return {}
`,
  ref: R`"""Statistik zona NDVI per kelas lahan."""


def statistik_zona(kelas, ndvi):
    """{kelas: {"n": int, "rata": float, "maks": float}} terurut abjad."""
    kumpulan = {}
    for baris_k, baris_v in zip(kelas, ndvi):
        for k, v in zip(baris_k, baris_v):
            if k is None or v is None:
                continue
            kumpulan.setdefault(k, []).append(v)
    return {
        k: {"n": len(vs), "rata": round(sum(vs) / len(vs), 3), "maks": max(vs)}
        for k, vs in sorted(kumpulan.items())
    }
`,
  tests: R`
K = [["sawah", "sawah", "sawit"], ["hutan", None, "sawit"], ["hutan", "hutan", "sawah"]]
V = [[0.42, 0.38, 0.61], [0.82, 0.9, None], [0.79, 0.85, 0.35]]

@test("Statistik tiga kelas")
def _():
    h = statistik_zona(K, V)
    assert h == {
        "hutan": {"n": 3, "rata": 0.82, "maks": 0.85},
        "sawah": {"n": 3, "rata": 0.383, "maks": 0.42},
        "sawit": {"n": 1, "rata": 0.61, "maks": 0.61},
    }, h

@test("Kunci terurut abjad")
def _():
    assert list(statistik_zona(K, V)) == ["hutan", "sawah", "sawit"]

@test("Semua NoData -> dict kosong")
def _():
    assert statistik_zona([[None, "air"]], [[0.1, None]]) == {}
`,
}));

C.push(kisah({
  id: 'ms-4-pulau', lang: 'python', track: 'cv', kesulitan: 3, minutes: 25,
  title: 'Menghitung pulau-pulau kecil',
  cerita: {
    kisah: 'satelit', bab: 4, gaya: 'game',
    pembuka: 'Badan Informasi Geospasial meminta bantuan: ada gugusan pulau kecil tanpa nama di perairan timur. Mereka perlu tahu berapa jumlahnya dan seberapa luas masing-masing.\n\nGaruda-1 sudah mengubah citra menjadi masker biner: 1 = daratan, 0 = laut. Dua piksel daratan termasuk pulau yang sama jika bersebelahan atas/bawah/kiri/kanan. Citra aslinya besar, jadi solusi rekursif bisa crash!',
    penutup: 'Gugusan itu terdiri dari puluhan pulau. Yang terbesar akan diusulkan diberi nama — dan tim mengusulkan namamu (setengah bercanda).',
  },
  kasus: 'Connected component labeling (4-konektivitas) tanpa rekursi.',
  brief: [
    '[[luas_pulau(masker)]] → list luas (jumlah piksel) setiap pulau, terurut dari besar ke kecil.',
    '[[kotak_terbesar(masker)]] → bounding box pulau terbesar [[(r0, c0, r1, c1)]] (inklusif); seri → pulau yang ditemukan pertama saat menyisir baris demi baris. Tanpa pulau → [[None]].',
    'Harus kuat untuk masker 150×150 penuh daratan (rekursi biasa akan RecursionError).',
  ],
  konsep: ['Flood fill dengan stack/queue eksplisit menggantikan rekursi.', 'Tandai piksel sebagai "sudah dikunjungi" saat dimasukkan ke stack, bukan saat dikeluarkan, agar tidak dobel.'],
  standar: ['Iteratif', 'O(baris × kolom)', 'Tidak memutasi masker'],
  hints: ['Buat fungsi bantu _pulau(masker) yang mengembalikan list (luas, (r0, c0, r1, c1)) sesuai urutan ditemukan.', 'stack = [(r, c)]; dikunjungi.add((r, c)); while stack: pop, perbarui luas & min/max, dorong tetangga 1 yang belum dikunjungi.', 'kotak_terbesar: max(daftar, key=lambda x: x[0]) mengembalikan yang pertama bila seri.'],
  starter: R`"""Penghitung pulau dari masker biner Garuda-1."""


def luas_pulau(masker):
    """Luas setiap pulau (4-konektivitas), terurut menurun."""
    return []


def kotak_terbesar(masker):
    """(r0, c0, r1, c1) pulau terbesar, atau None."""
    return None
`,
  ref: R`"""Penghitung pulau dari masker biner Garuda-1."""

ARAH = [(-1, 0), (1, 0), (0, -1), (0, 1)]


def _pulau(masker):
    """List (luas, (r0, c0, r1, c1)) sesuai urutan ditemukan."""
    dikunjungi = set()
    hasil = []
    for r, baris in enumerate(masker):
        for c, v in enumerate(baris):
            if v != 1 or (r, c) in dikunjungi:
                continue
            dikunjungi.add((r, c))
            stack = [(r, c)]
            luas, r0, c0, r1, c1 = 0, r, c, r, c
            while stack:
                y, x = stack.pop()
                luas += 1
                r0, c0, r1, c1 = min(r0, y), min(c0, x), max(r1, y), max(c1, x)
                for dy, dx in ARAH:
                    ny, nx = y + dy, x + dx
                    if 0 <= ny < len(masker) and 0 <= nx < len(masker[ny]):
                        if masker[ny][nx] == 1 and (ny, nx) not in dikunjungi:
                            dikunjungi.add((ny, nx))
                            stack.append((ny, nx))
            hasil.append((luas, (r0, c0, r1, c1)))
    return hasil


def luas_pulau(masker):
    """Luas setiap pulau (4-konektivitas), terurut menurun."""
    return sorted((luas for luas, _ in _pulau(masker)), reverse=True)


def kotak_terbesar(masker):
    """(r0, c0, r1, c1) pulau terbesar, atau None."""
    daftar = _pulau(masker)
    if not daftar:
        return None
    return max(daftar, key=lambda x: x[0])[1]
`,
  tests: R`
M = [
    [1, 1, 0, 0, 0, 1],
    [1, 0, 0, 1, 0, 1],
    [0, 0, 1, 1, 0, 0],
    [0, 1, 0, 1, 1, 0],
    [0, 0, 0, 0, 0, 1],
]

@test("Luas setiap pulau")
def _():
    assert luas_pulau(M) == [5, 3, 2, 1, 1], luas_pulau(M)

@test("Diagonal bukan tetangga")
def _():
    assert luas_pulau([[1, 0], [0, 1]]) == [1, 1]

@test("Bounding box pulau terbesar")
def _():
    assert kotak_terbesar(M) == (1, 2, 3, 4), kotak_terbesar(M)

@test("Seri -> pulau yang ditemukan pertama")
def _():
    assert kotak_terbesar([[1, 0, 1]]) == (0, 0, 0, 0)

@test("Tanpa pulau")
def _():
    assert luas_pulau([[0, 0]]) == [] and kotak_terbesar([[0]]) is None and luas_pulau([]) == []

@test("Masker 150x150 penuh (tanpa RecursionError)")
def _():
    n = 150
    m = [[1] * n for _ in range(n)]
    assert luas_pulau(m) == [n * n] and kotak_terbesar(m) == (0, 0, n - 1, n - 1)
`,
}));

C.push(kisah({
  id: 'ms-5-banjir', lang: 'python', track: 'cv', kesulitan: 4, minutes: 40,
  title: 'Peringatan dini area banjir baru',
  cerita: {
    kisah: 'satelit', bab: 5, gaya: 'game',
    pembuka: 'Hujan deras tiga hari di Sumatera Utara. BNPB meminta Garuda-1 memetakan daerah yang BARU tergenang — bukan sungai atau danau yang memang sudah ada sebelumnya.\n\nKamu punya dua masker air: sebelum dan sesudah hujan. Genangan baru yang terlalu kecil (di bawah luas minimum) kemungkinan hanya noise. Tim lapangan butuh daftar lokasi: luas, kotak batas, dan titik pusat untuk koordinat helikopter.',
    penutup: 'Daftar genangan baru dikirim ke posko BNPB dalam hitungan detik. Helikopter logistik langsung diarahkan ke titik pusat genangan terbesar. Pekerjaanmu hari ini benar-benar menolong orang.',
  },
  kasus: 'Change detection + komponen terhubung 8-arah + filter luas.',
  brief: [
    '[[genangan_baru(sebelum, sesudah, luas_min)]]: piksel genangan baru = [[sesudah == 1]] dan [[sebelum == 0]]. Kelompokkan dengan 8-konektivitas (diagonal ikut).',
    'Buang kelompok dengan luas < [[luas_min]]. Untuk setiap kelompok tersisa kembalikan dict [[{"luas", "kotak": (r0, c0, r1, c1), "pusat": (rata_baris, rata_kolom)}]] — pusat dibulatkan 2 desimal.',
    'Urutkan menurut luas menurun, lalu kotak menaik. Harus cepat untuk citra 200×200.',
  ],
  konsep: ['Change detection biner: operasi logika antar dua waktu (AND NOT).', '8-konektivitas cocok untuk genangan karena air mengalir juga secara diagonal antar piksel.', 'Centroid = rata-rata koordinat piksel anggota.'],
  standar: ['Iteratif', 'Filter luas setelah pelabelan', 'Urutan deterministik'],
  hints: ['baru[r][c] = sesudah[r][c] == 1 and sebelum[r][c] == 0', '8 arah: for dr in (-1, 0, 1): for dc in (-1, 0, 1): if dr or dc: ...', 'Kumpulkan anggota tiap kelompok; pusat = (round(sum(r)/n, 2), round(sum(c)/n, 2)). Urutkan dengan key=lambda g: (-g["luas"], g["kotak"]).'],
  starter: R`"""Deteksi genangan banjir baru (Garuda-1)."""


def genangan_baru(sebelum, sesudah, luas_min):
    """List dict {"luas", "kotak", "pusat"} terurut luas menurun."""
    return []
`,
  ref: R`"""Deteksi genangan banjir baru (Garuda-1)."""

ARAH8 = [(dr, dc) for dr in (-1, 0, 1) for dc in (-1, 0, 1) if dr or dc]


def genangan_baru(sebelum, sesudah, luas_min):
    """List dict {"luas", "kotak", "pusat"} terurut luas menurun."""
    tinggi = len(sesudah)
    baru = [
        [s == 1 and b == 0 for s, b in zip(bs, bb)]
        for bs, bb in zip(sesudah, sebelum)
    ]
    dikunjungi = [[False] * len(b) for b in baru]
    hasil = []
    for r in range(tinggi):
        for c in range(len(baru[r])):
            if not baru[r][c] or dikunjungi[r][c]:
                continue
            dikunjungi[r][c] = True
            stack = [(r, c)]
            anggota = []
            while stack:
                y, x = stack.pop()
                anggota.append((y, x))
                for dy, dx in ARAH8:
                    ny, nx = y + dy, x + dx
                    if 0 <= ny < tinggi and 0 <= nx < len(baru[ny]):
                        if baru[ny][nx] and not dikunjungi[ny][nx]:
                            dikunjungi[ny][nx] = True
                            stack.append((ny, nx))
            n = len(anggota)
            if n < luas_min:
                continue
            ys = [p[0] for p in anggota]
            xs = [p[1] for p in anggota]
            hasil.append({
                "luas": n,
                "kotak": (min(ys), min(xs), max(ys), max(xs)),
                "pusat": (round(sum(ys) / n, 2), round(sum(xs) / n, 2)),
            })
    hasil.sort(key=lambda g: (-g["luas"], g["kotak"]))
    return hasil
`,
  tests: R`
SEBELUM = [
    [0, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0],
]
SESUDAH = [
    [0, 0, 0, 0, 0, 1, 0],
    [0, 1, 1, 1, 0, 0, 1],
    [0, 1, 1, 0, 1, 0, 0],
    [0, 0, 0, 0, 1, 0, 0],
    [1, 0, 0, 0, 0, 0, 0],
]

@test("Genangan baru 8-arah")
def _():
    h = genangan_baru(SEBELUM, SESUDAH, 1)
    assert h == [
        {"luas": 3, "kotak": (1, 3, 3, 4), "pusat": (2.0, 3.67)},
        {"luas": 2, "kotak": (0, 5, 1, 6), "pusat": (0.5, 5.5)},
        {"luas": 1, "kotak": (4, 0, 4, 0), "pusat": (4.0, 0.0)},
    ], h

@test("Air lama (danau) tidak dihitung")
def _():
    assert genangan_baru(SESUDAH, SESUDAH, 1) == []

@test("Filter luas minimum")
def _():
    h = genangan_baru(SEBELUM, SESUDAH, 2)
    assert [g["luas"] for g in h] == [3, 2], h

@test("Citra 200x200 cepat")
def _():
    n = 200
    seb = [[0] * n for _ in range(n)]
    ses = [[1 if (r // 20 + c // 20) % 2 == 0 else 0 for c in range(n)] for r in range(n)]
    h = genangan_baru(seb, ses, 10)
    assert len(h) == 1 and h[0]["luas"] == n * n // 2, (len(h), h[:1])
`,
}));

export default C;
