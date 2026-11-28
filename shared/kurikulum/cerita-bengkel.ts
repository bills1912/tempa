/* Mode Cerita — Saga "Bengkel Nusantara" (mobil 3D interaktif, Python). */
import type { Tantangan } from './tipe.ts';
import { kisah } from './cerita-alat.ts';

const R = String.raw;
const C: Tantangan[] = [];

/** Urutan resmi ganti busi — dipakai juga oleh adegan 3D (src/adegan/Bengkel.tsx). */
export const LANGKAH_BUSI = ['buka kap', 'lepas koil', 'cabut busi lama', 'cek celah', 'pasang busi', 'kencangkan', 'pasang koil', 'tutup kap'];

C.push(kisah({
  id: 'bk-1-mogok', lang: 'python', track: 'sim', kesulitan: 1, minutes: 8, adegan: 'bengkel-diagnosa',
  title: 'Mobil mogok di tanjakan',
  cerita: {
    kisah: 'bengkel', bab: 1, gaya: 'lanjutkan',
    pembuka: 'Telepon bengkel berdering. "Pak Hendra, mobil saya mogok di tanjakan Sipirok! Mesinnya brebet, lalu mati. Pagi tadi juga susah sekali dihidupkan."\n\nPak Hendra, kepala Bengkel Nusantara, menyalakan tablet diagnosanya. "Programnya bisa menebak komponen yang rusak dari gejala — tapi daftar gejalanya belum lengkap dan penghitungnya belum selesai. Bantu aku, ya. Lihat mobilnya di layar: setiap komponen yang kamu sebut di kode akan menyala."',
    penutup: 'Diagnosa tepat: busi aus! Pak Hendra membuka kap dan menunjuk busi silinder 1 yang menghitam. "Besok kita ganti busi ini — dan kamu yang memprogram robot mekaniknya."',
  },
  kasus: 'Lengkapi tabel gejala dan penghitung diagnosa.',
  brief: [
    'Tambahkan gejala [["susah hidup pagi hari"]] → [["busi"]] ke kamus [[PETA_GEJALA]].',
    'Di [[diagnosa(gejala)]]: lewati gejala yang tidak dikenal ([[komponen is None]]), lalu tambahkan 1 ke [[hitung[komponen]]].',
    'Fungsi mengembalikan komponen paling sering muncul (seri → urut abjad, sudah ditulis). Lihat panel 3D: komponen yang kamu ketik di kode ikut menyala!',
  ],
  konsep: ['[[dict.get]] mengembalikan None untuk kunci yang tidak ada — aman tanpa KeyError.', '[[min(..., key=lambda k: (-hitung[k], k))]] = nilai terbanyak, seri → abjad terkecil.'],
  standar: ['Gejala asing tidak membuat error', 'Tie-break deterministik'],
  hints: ['"susah hidup pagi hari": "busi",', 'if komponen is None: continue', 'hitung[komponen] = hitung.get(komponen, 0) + 1'],
  starter: R`"""Diagnosa mobil mogok Bengkel Nusantara."""

# Gejala -> komponen yang paling mungkin bermasalah
PETA_GEJALA = {
    "lampu redup": "aki",
    "starter tidak berputar": "aki",
    "bau bensin": "injektor",
    "mesin brebet": "busi",
    # TODO: tambahkan "susah hidup pagi hari" -> "busi"
}


def diagnosa(gejala):
    """Komponen yang paling sering muncul dari daftar gejala (seri -> abjad)."""
    hitung = {}
    for g in gejala:
        komponen = PETA_GEJALA.get(g)
        # TODO: lewati jika komponen None, lalu tambah 1 ke hitung[komponen]
    if not hitung:
        return None
    return min(hitung, key=lambda k: (-hitung[k], k))
`,
  ref: R`"""Diagnosa mobil mogok Bengkel Nusantara."""

# Gejala -> komponen yang paling mungkin bermasalah
PETA_GEJALA = {
    "lampu redup": "aki",
    "starter tidak berputar": "aki",
    "bau bensin": "injektor",
    "mesin brebet": "busi",
    "susah hidup pagi hari": "busi",
}


def diagnosa(gejala):
    """Komponen yang paling sering muncul dari daftar gejala (seri -> abjad)."""
    hitung = {}
    for g in gejala:
        komponen = PETA_GEJALA.get(g)
        if komponen is None:
            continue
        hitung[komponen] = hitung.get(komponen, 0) + 1
    if not hitung:
        return None
    return min(hitung, key=lambda k: (-hitung[k], k))
`,
  tests: R`
@test("Gejala baru terdaftar")
def _():
    assert PETA_GEJALA.get("susah hidup pagi hari") == "busi", PETA_GEJALA

@test("Mobil di tanjakan Sipirok: busi")
def _():
    g = ["mesin brebet", "susah hidup pagi hari", "lampu redup"]
    assert diagnosa(g) == "busi", diagnosa(g)

@test("Seri -> urut abjad")
def _():
    assert diagnosa(["lampu redup", "bau bensin"]) == "aki"

@test("Gejala asing diabaikan, kosong -> None")
def _():
    assert diagnosa(["ban kempes", "mesin brebet"]) == "busi"
    assert diagnosa(["ban kempes"]) is None and diagnosa([]) is None
`,
}));

C.push(kisah({
  id: 'bk-2-busi', lang: 'python', track: 'sim', kesulitan: 1, minutes: 10, adegan: 'bengkel-busi',
  title: 'Robot mekanik mengganti busi',
  cerita: {
    kisah: 'bengkel', bab: 2, gaya: 'lanjutkan',
    pembuka: 'Robot mekanik baru bengkel, MEKA-2, siap bekerja. Ia hanya butuh dua hal: daftar LANGKAH yang urut, dan aturan kapan celah busi aman.\n\n"Urutan itu nyawa bengkel," kata Pak Hendra. "Kalau busi dipasang sebelum celahnya dicek, mesin bisa brebet lagi. Kalau lupa dikencangkan, busi bisa terlempar." Setiap langkah yang kamu ketik akan langsung diperagakan MEKA-2 di layar 3D.',
    penutup: 'Kunci diputar... mesin menyala halus! Lampu depan menyala dan knalpot mengepulkan asap tipis. Pemilik mobil memeluk Pak Hendra. "MEKA-2 bekerja persis seperti yang kamu programkan," katanya bangga.',
  },
  kasus: 'Susun urutan prosedur ganti busi dan aturan celah elektroda.',
  brief: [
    'Lengkapi 4 langkah yang hilang di [[LANGKAH]]. Pilihan (masih acak): [["kencangkan"]], [["cek celah"]], [["pasang busi"]], [["cabut busi lama"]]. Logikanya: busi lama dicabut dulu, celah busi baru dicek SEBELUM dipasang, lalu dikencangkan.',
    '[[celah_aman(mm)]] → [[True]] bila [[CELAH_MIN <= mm <= CELAH_MAX]] (spesifikasi pabrik 0,7–0,8 mm).',
    'Perhatikan panel 3D: setiap langkah benar yang kamu ketik langsung diperagakan. Langkah yang salah urutan ditandai merah.',
  ],
  konsep: ['Prosedur kerja (SOP) sebagai data: list berurutan mudah diperiksa dan dijalankan mesin.', 'Perbandingan berantai Python: [[a <= x <= b]].'],
  standar: ['Urutan sesuai SOP', 'Batas spesifikasi inklusif'],
  hints: ['"cabut busi lama", "cek celah", "pasang busi", "kencangkan",', 'return CELAH_MIN <= mm <= CELAH_MAX'],
  starter: R`"""Prosedur ganti busi untuk robot mekanik MEKA-2."""

LANGKAH = [
    "buka kap",
    "lepas koil",
    # TODO: 4 langkah: "kencangkan", "cek celah", "pasang busi", "cabut busi lama"
    "pasang koil",
    "tutup kap",
]

CELAH_MIN, CELAH_MAX = 0.7, 0.8  # mm, spesifikasi pabrik
TORSI_MIN, TORSI_MAX = 20, 25  # Nm


def celah_aman(mm):
    """True bila celah elektroda busi dalam spesifikasi (inklusif)."""
    # TODO
    return False


def torsi_aman(nm):
    """True bila torsi pengencangan dalam spesifikasi (inklusif)."""
    return TORSI_MIN <= nm <= TORSI_MAX
`,
  ref: R`"""Prosedur ganti busi untuk robot mekanik MEKA-2."""

LANGKAH = [
    "buka kap",
    "lepas koil",
    "cabut busi lama",
    "cek celah",
    "pasang busi",
    "kencangkan",
    "pasang koil",
    "tutup kap",
]

CELAH_MIN, CELAH_MAX = 0.7, 0.8  # mm, spesifikasi pabrik
TORSI_MIN, TORSI_MAX = 20, 25  # Nm


def celah_aman(mm):
    """True bila celah elektroda busi dalam spesifikasi (inklusif)."""
    return CELAH_MIN <= mm <= CELAH_MAX


def torsi_aman(nm):
    """True bila torsi pengencangan dalam spesifikasi (inklusif)."""
    return TORSI_MIN <= nm <= TORSI_MAX
`,
  tests: R`
@test("Urutan prosedur sesuai SOP")
def _():
    harap = ["buka kap", "lepas koil", "cabut busi lama", "cek celah", "pasang busi", "kencangkan", "pasang koil", "tutup kap"]
    assert LANGKAH == harap, f"LANGKAH = {LANGKAH}"

@test("Celah dalam spesifikasi")
def _():
    assert celah_aman(0.75) and celah_aman(0.7) and celah_aman(0.8)

@test("Celah di luar spesifikasi ditolak")
def _():
    assert not celah_aman(0.6) and not celah_aman(0.85), (celah_aman(0.6), celah_aman(0.85))

@test("Torsi pengencangan")
def _():
    assert torsi_aman(22) and not torsi_aman(30)
`,
}));

C.push(kisah({
  id: 'bk-3-pengapian', lang: 'python', track: 'sim', kesulitan: 2, minutes: 18, adegan: 'bengkel-pengapian',
  title: 'Irama pengapian 4 silinder',
  cerita: {
    kisah: 'bengkel', bab: 3, gaya: 'teka-teki',
    pembuka: 'Mobil berikutnya lebih aneh: mesin hidup, tapi bergetar hebat seperti orang batuk. Pak Hendra mendengarkan sebentar. "Irama pengapiannya kacau. Mesin 4 silinder ini harus menyala dengan urutan 1-3-4-2."\n\nSatu siklus mesin 4-tak = 720° putaran engkol. Setiap 180°, satu silinder menyala. Tulis urutan pengapian di kode — busi di mesin 3D akan berkedip mengikuti urutan yang kamu ketik!',
    penutup: 'Mesin berdengung halus dan stabil seperti kucing mendengkur. Pak Hendra tersenyum: "Kamu baru saja menulis firmware pengapian sederhana."',
  },
  kasus: 'Hitung silinder yang menyala untuk sudut engkol tertentu dan jadwal pengapian.',
  brief: [
    'Isi [[URUTAN]] dengan urutan pengapian [[[1, 3, 4, 2]]].',
    '[[silinder_menyala(sudut)]] → silinder yang menyala pada interval [[[k·180, (k+1)·180)]]: 0–179° → URUTAN[0], 180–359° → URUTAN[1], dst. Sudut bisa ≥ 720 atau negatif (pakai modulo 720).',
    '[[jadwal(rpm, durasi_ms)]] → list [[(waktu_ms, silinder)]] untuk setiap pengapian dari t = 0 selama [[t < durasi_ms]]. Satu putaran (360°) = [[60000 / rpm]] ms, jadi jeda antarpengapian = setengahnya. Bulatkan waktu 2 desimal.',
  ],
  konsep: ['Modulo untuk siklus berulang: [[sudut % 720]] juga benar untuk angka negatif di Python.', 'Konversi satuan: rpm → ms per derajat.'],
  standar: ['Sudut negatif & > 720 ditangani', 'Tidak ada floating error di batas interval'],
  hints: ['return URUTAN[(sudut % 720) // 180]', 'jeda = 60000 / rpm / 2; buat event selama i * jeda < durasi_ms', 'silinder ke-i = URUTAN[i % 4]'],
  starter: R`"""Pengendali pengapian mesin 4 silinder."""

URUTAN = []  # TODO: urutan pengapian 1-3-4-2


def silinder_menyala(sudut):
    """Silinder yang menyala pada sudut engkol (derajat)."""
    return 0


def jadwal(rpm, durasi_ms):
    """List (waktu_ms, silinder) setiap pengapian selama durasi."""
    return []
`,
  ref: R`"""Pengendali pengapian mesin 4 silinder."""

URUTAN = [1, 3, 4, 2]


def silinder_menyala(sudut):
    """Silinder yang menyala pada sudut engkol (derajat)."""
    return URUTAN[int(sudut % 720) // 180]


def jadwal(rpm, durasi_ms):
    """List (waktu_ms, silinder) setiap pengapian selama durasi."""
    jeda = 60000 / rpm / 2
    hasil = []
    i = 0
    while i * jeda < durasi_ms:
        hasil.append((round(i * jeda, 2), URUTAN[i % 4]))
        i += 1
    return hasil
`,
  tests: R`
@test("Urutan pengapian 1-3-4-2")
def _():
    assert URUTAN == [1, 3, 4, 2], URUTAN

@test("Silinder per sudut")
def _():
    assert [silinder_menyala(s) for s in (0, 90, 180, 359, 360, 540, 719)] == [1, 1, 3, 3, 4, 2, 2]

@test("Sudut > 720 dan negatif")
def _():
    assert silinder_menyala(720) == 1 and silinder_menyala(900) == 3
    assert silinder_menyala(-1) == 2, silinder_menyala(-1)

@test("Jadwal 1000 rpm")
def _():
    assert jadwal(1000, 100) == [(0.0, 1), (30.0, 3), (60.0, 4), (90.0, 2)], jadwal(1000, 100)

@test("Jadwal 3000 rpm")
def _():
    assert jadwal(3000, 45) == [(0.0, 1), (10.0, 3), (20.0, 4), (30.0, 2), (40.0, 1)], jadwal(3000, 45)
`,
}));

C.push(kisah({
  id: 'bk-4-ecu', lang: 'python', track: 'sim', kesulitan: 3, minutes: 25, adegan: 'bengkel-ecu',
  title: 'Peta pengapian ECU',
  cerita: {
    kisah: 'bengkel', bab: 4, gaya: 'teka-teki',
    pembuka: 'Sebuah mobil reli datang untuk "remap" ECU. Pembalapnya ingin tenaga maksimal di trek tanjakan Tapanuli.\n\nECU menyimpan peta sudut pengapian (advance) berbentuk tabel: baris = RPM, kolom = beban mesin. Tapi mesin jarang berada TEPAT di titik tabel — ECU harus menginterpolasi di antaranya. Pak Hendra menyalakan dynamometer: setiap kali kamu mengetik, mesin di layar ikut meraung.',
    penutup: 'Di atas dynamometer, mobil reli meraung mulus dari 1.000 sampai 4.000 rpm tanpa satu pun hentakan. Pembalap mengacungkan dua jempol. Interpolasi bilinear yang kamu tulis dipakai di hampir semua ECU modern.',
  },
  kasus: 'Interpolasi bilinear pada tabel 2D dengan clamping di luar rentang.',
  brief: [
    '[[sudut_maju(rpm, beban)]]: cari sel tabel yang mengapit (rpm, beban), interpolasi linear di dua arah, bulatkan 2 desimal.',
    'Nilai di luar rentang tabel di-clamp ke tepi (rpm < 1000 dianggap 1000, beban > 80 dianggap 80, dst).',
    '[[kurva(beban, daftar_rpm)]] → list sudut untuk setiap rpm pada beban tetap.',
  ],
  konsep: ['Interpolasi bilinear = dua kali interpolasi linear: dulu sepanjang satu sumbu, lalu sumbu lainnya.', 'Clamping mencegah ekstrapolasi liar — praktik keselamatan di sistem kendali.', '[[bisect]] mencari indeks sel dengan cepat pada sumbu terurut.'],
  standar: ['Tepat di titik tabel = nilai tabel', 'Clamp di kedua sumbu', 'Tidak IndexError di tepi atas'],
  hints: ['def _lerp(a, b, t): return a + (b - a) * t', 'Cari i dengan RPM[i] <= rpm <= RPM[i+1] (batasi i ke len - 2 agar tepi atas aman); t = (rpm - RPM[i]) / (RPM[i+1] - RPM[i]).', 'atas = lerp(T[i][j], T[i][j+1], u); bawah = lerp(T[i+1][j], T[i+1][j+1], u); hasil = lerp(atas, bawah, t)'],
  starter: R`"""Peta pengapian ECU (derajat sebelum TMA)."""

RPM = [1000, 2000, 3000, 4000]
BEBAN = [20, 40, 60, 80]  # persen
TABEL = [
    [10, 8, 6, 4],
    [16, 14, 11, 8],
    [22, 19, 15, 11],
    [28, 24, 19, 14],
]


def sudut_maju(rpm, beban):
    """Sudut pengapian hasil interpolasi bilinear (2 desimal)."""
    return 0.0


def kurva(beban, daftar_rpm):
    """Sudut untuk setiap rpm pada beban tetap."""
    return []
`,
  ref: R`"""Peta pengapian ECU (derajat sebelum TMA)."""
from bisect import bisect_right

RPM = [1000, 2000, 3000, 4000]
BEBAN = [20, 40, 60, 80]  # persen
TABEL = [
    [10, 8, 6, 4],
    [16, 14, 11, 8],
    [22, 19, 15, 11],
    [28, 24, 19, 14],
]


def _lerp(a, b, t):
    return a + (b - a) * t


def _sel(sumbu, x):
    """(indeks kiri, pecahan t) untuk x yang sudah di-clamp."""
    x = min(max(x, sumbu[0]), sumbu[-1])
    i = min(bisect_right(sumbu, x) - 1, len(sumbu) - 2)
    return i, (x - sumbu[i]) / (sumbu[i + 1] - sumbu[i])


def sudut_maju(rpm, beban):
    """Sudut pengapian hasil interpolasi bilinear (2 desimal)."""
    i, t = _sel(RPM, rpm)
    j, u = _sel(BEBAN, beban)
    atas = _lerp(TABEL[i][j], TABEL[i][j + 1], u)
    bawah = _lerp(TABEL[i + 1][j], TABEL[i + 1][j + 1], u)
    return round(_lerp(atas, bawah, t), 2)


def kurva(beban, daftar_rpm):
    """Sudut untuk setiap rpm pada beban tetap."""
    return [sudut_maju(r, beban) for r in daftar_rpm]
`,
  tests: R`
@test("Tepat di titik tabel")
def _():
    assert sudut_maju(2000, 40) == 14 and sudut_maju(4000, 80) == 14 and sudut_maju(1000, 20) == 10

@test("Tengah sel")
def _():
    assert sudut_maju(1500, 30) == 12.0, sudut_maju(1500, 30)
    assert sudut_maju(2500, 70) == 11.25, sudut_maju(2500, 70)
    assert sudut_maju(3500, 50) == 19.25, sudut_maju(3500, 50)

@test("Interpolasi satu sumbu")
def _():
    assert sudut_maju(1250, 20) == 11.5, sudut_maju(1250, 20)

@test("Clamp di luar rentang")
def _():
    assert sudut_maju(500, 10) == 10 and sudut_maju(5000, 100) == 14
    assert sudut_maju(5000, 30) == 26.0, sudut_maju(5000, 30)

@test("Kurva pada beban 60%")
def _():
    assert kurva(60, [1000, 2500, 4000]) == [6, 13.0, 19], kurva(60, [1000, 2500, 4000])
`,
}));

export default C;
