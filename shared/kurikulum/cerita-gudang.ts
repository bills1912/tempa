/* Mode Cerita — Saga "Robot Gudang BOT-7" (game papan, Python). */
import type { Tantangan } from './tipe.ts';
import { kisah } from './cerita-alat.ts';

const R = String.raw;

/** Pemeriksa jalur dipakai bersama oleh tes game papan (nama berawalan _ agar tidak bentrok dengan kode pengguna). */
const ALAT_GRID = R`
from collections import deque as _deque

_A4 = [(-1, 0), (1, 0), (0, -1), (0, 1)]


def _cari(peta, s):
    for r, b in enumerate(peta):
        for c, x in enumerate(b):
            if x == s:
                return (r, c)
    return None


def _di_dalam(peta, p):
    return 0 <= p[0] < len(peta) and 0 <= p[1] < len(peta[p[0]])


def _bfs_panjang(peta, larang="#^"):
    S, G = _cari(peta, "S"), _cari(peta, "G")
    jarak = {S: 0}
    q = _deque([S])
    while q:
        p = q.popleft()
        if p == G:
            return jarak[p]
        for dr, dc in _A4:
            n = (p[0] + dr, p[1] + dc)
            if _di_dalam(peta, n) and peta[n[0]][n[1]] not in larang and n not in jarak:
                jarak[n] = jarak[p] + 1
                q.append(n)
    return None


def _cek_jalur(peta, jalur, larang="#^"):
    """Kembalikan pesan kesalahan, atau '' bila jalur sah dari S ke G."""
    if not jalur:
        return "jalur kosong"
    jalur = [tuple(p) for p in jalur]
    if jalur[0] != _cari(peta, "S"):
        return f"jalur harus dimulai di S {_cari(peta, 'S')}, bukan {jalur[0]}"
    if jalur[-1] != _cari(peta, "G"):
        return f"jalur harus berakhir di G {_cari(peta, 'G')}, bukan {jalur[-1]}"
    for a, b in zip(jalur, jalur[1:]):
        if abs(a[0] - b[0]) + abs(a[1] - b[1]) != 1:
            return f"loncatan tidak sah {a} -> {b} (harus 1 petak atas/bawah/kiri/kanan)"
        if not _di_dalam(peta, b) or peta[b[0]][b[1]] in larang:
            return f"menabrak {peta[b[0]][b[1]] if _di_dalam(peta, b) else 'tepi peta'} di {b}"
    return ""
`;

const C: Tantangan[] = [];

C.push(kisah({
  id: 'rg-1-langkah', lang: 'python', track: 'fondasi', kesulitan: 1, minutes: 8,
  title: 'Langkah pertama BOT-7',
  cerita: {
    kisah: 'gudang', bab: 1, gaya: 'lanjutkan',
    pembuka: 'Selamat datang di Gudang Nusantara! Aku Rara, kepala gudang. Robot baru kita, BOT-7, baru saja tiba — tapi modul geraknya belum selesai dipasang teknisi.\n\nBOT-7 hanya mengerti empat perintah: U (atas), D (bawah), L (kiri), R (kanan). Arah atas dan bawah sudah jadi. Bisakah kamu melengkapi sisanya supaya BOT-7 bisa mengantar paket pertamanya ke titik G?',
    penutup: 'BOT-7 berjalan mulus dan paket pertama sampai di titik G! Rara bertepuk tangan. "Besok kita uji di lorong yang lebih sempit," katanya.',
  },
  kasus: 'Lengkapi modul gerak BOT-7. Peta gudang berupa list string; [[S]] = posisi awal, [[G]] = tujuan, [[#]] = dinding.',
  brief: [
    'Isi arah [[L]] (kiri) dan [[R]] (kanan) di kamus [[ARAH]] — masing-masing berupa pasangan [[(perubahan_baris, perubahan_kolom)]].',
    'Lengkapi [[gerak(pos, arah)]] agar mengembalikan posisi baru [[(baris + dr, kolom + dc)]].',
    'Fungsi [[cari]] dan [[jalankan]] sudah jadi — cukup jalankan tes dan lihat BOT-7 bergerak di papan!',
  ],
  konsep: ['Koordinat grid: baris bertambah ke bawah, kolom bertambah ke kanan.', 'Tuple unpacking: [[dr, dc = ARAH[arah]]] mengambil dua nilai sekaligus.'],
  standar: ['Tidak mengubah fungsi yang sudah jadi', 'Mengembalikan tuple, bukan list'],
  hints: ['Kiri berarti kolom berkurang 1, baris tetap: (0, -1).', 'return (pos[0] + dr, pos[1] + dc)'],
  starter: R`"""BOT-7: menjalankan perintah gerak di peta gudang."""

ARAH = {
    "U": (-1, 0),  # atas: baris berkurang
    "D": (1, 0),  # bawah: baris bertambah
    "L": (0, 0),  # TODO: kiri
    "R": (0, 0),  # TODO: kanan
}


def cari(peta, simbol):
    """Posisi (baris, kolom) pertama dari simbol di peta, atau None."""
    for r, baris in enumerate(peta):
        for c, isi in enumerate(baris):
            if isi == simbol:
                return (r, c)
    return None


def gerak(pos, arah):
    """Posisi baru setelah satu langkah ke arah tertentu."""
    dr, dc = ARAH[arah]
    # TODO: kembalikan posisi baru (baris + dr, kolom + dc)
    return pos


def jalankan(peta, perintah):
    """Jalankan string perintah, kembalikan daftar posisi yang dilewati."""
    pos = cari(peta, "S")
    jejak = [pos]
    for p in perintah:
        pos = gerak(pos, p)
        jejak.append(pos)
    return jejak
`,
  ref: R`"""BOT-7: menjalankan perintah gerak di peta gudang."""

ARAH = {
    "U": (-1, 0),  # atas: baris berkurang
    "D": (1, 0),  # bawah: baris bertambah
    "L": (0, -1),  # kiri: kolom berkurang
    "R": (0, 1),  # kanan: kolom bertambah
}


def cari(peta, simbol):
    """Posisi (baris, kolom) pertama dari simbol di peta, atau None."""
    for r, baris in enumerate(peta):
        for c, isi in enumerate(baris):
            if isi == simbol:
                return (r, c)
    return None


def gerak(pos, arah):
    """Posisi baru setelah satu langkah ke arah tertentu."""
    dr, dc = ARAH[arah]
    return (pos[0] + dr, pos[1] + dc)


def jalankan(peta, perintah):
    """Jalankan string perintah, kembalikan daftar posisi yang dilewati."""
    pos = cari(peta, "S")
    jejak = [pos]
    for p in perintah:
        pos = gerak(pos, p)
        jejak.append(pos)
    return jejak
`,
  tests: R`
PETA = [
    "#######",
    "#S...##",
    "####.##",
    "#G...##",
    "#######",
]

@test("Arah kiri & kanan benar")
def _():
    assert ARAH["L"] == (0, -1), f"L = {ARAH['L']}"
    assert ARAH["R"] == (0, 1), f"R = {ARAH['R']}"

@test("gerak() memindahkan tepat satu petak")
def _():
    assert gerak((2, 3), "U") == (1, 3)
    assert gerak((2, 3), "R") == (2, 4), gerak((2, 3), "R")
    assert gerak((2, 3), "L") == (2, 2), gerak((2, 3), "L")

@test("BOT-7 sampai di G dengan perintah RRRDDLLL")
def _():
    jejak = jalankan(PETA, "RRRDDLLL")
    ok = jejak[-1] == (3, 1)
    viz({"type": "grid", "judul": "Gudang A — rute pengantaran", "peta": PETA, "jalur": jejak,
         "berhasil": ok, "status": "BOT-7 tiba di titik G!" if ok else f"BOT-7 berhenti di {jejak[-1]}, belum di G"})
    assert ok, f"posisi akhir {jejak[-1]}, harusnya (3, 1)"
    assert len(jejak) == 9
`,
}));

C.push(kisah({
  id: 'rg-2-dinding', lang: 'python', track: 'fondasi', kesulitan: 1, minutes: 10,
  title: 'Awas dinding, kumpulkan koin!',
  cerita: {
    kisah: 'gudang', bab: 2, gaya: 'lanjutkan',
    pembuka: 'Kemarin BOT-7 menabrak rak dan menjatuhkan tiga kardus. Rara geleng-geleng kepala.\n\n"Tambahkan sensor dinding: kalau perintah membuatnya menabrak #, BOT-7 harus diam di tempat. Oh ya, ada koin bonus ($) berserakan di lantai — hitung berapa koin berbeda yang dia ambil!"',
    penutup: 'Tidak ada kardus jatuh lagi, dan BOT-7 pulang membawa koin! Rara memasukkannya ke kotak "dana servis robot".',
  },
  kasus: 'Tambahkan pengecekan dinding dan penghitung koin ke BOT-7.',
  brief: [
    'Lengkapi [[bisa_dilewati(peta, pos)]]: [[False]] bila di luar peta (sudah ditangani) atau petaknya [[#]]; selain itu [[True]].',
    'Di [[jalankan]], setelah bergerak: jika petak di posisi BOT-7 adalah [[$]], tambahkan posisinya ke himpunan [[koin]].',
    '[[jalankan]] mengembalikan [[(jejak, banyak_koin_berbeda)]]. Koin yang diinjak dua kali tetap dihitung satu.',
  ],
  konsep: ['[[set]] otomatis menolak duplikat — cocok untuk "berapa yang berbeda".', 'Short-circuit: pengecekan batas dulu, baru akses [[peta[r][c]]] agar tidak IndexError.'],
  standar: ['Tidak IndexError di tepi peta', 'Koin dihitung unik'],
  hints: ['return peta[r][c] != "#"', 'if peta[pos[0]][pos[1]] == "$": koin.add(pos)'],
  starter: R`"""BOT-7 v2: sensor dinding + penghitung koin."""

ARAH = {"U": (-1, 0), "D": (1, 0), "L": (0, -1), "R": (0, 1)}


def cari(peta, simbol):
    for r, baris in enumerate(peta):
        for c, isi in enumerate(baris):
            if isi == simbol:
                return (r, c)
    return None


def bisa_dilewati(peta, pos):
    """True bila pos ada di dalam peta dan bukan dinding '#'."""
    r, c = pos
    if r < 0 or r >= len(peta) or c < 0 or c >= len(peta[r]):
        return False
    # TODO: kembalikan True hanya jika petak bukan "#"
    return True


def jalankan(peta, perintah):
    """Kembalikan (jejak, banyak koin '$' berbeda yang diinjak)."""
    pos = cari(peta, "S")
    jejak = [pos]
    koin = set()
    for p in perintah:
        dr, dc = ARAH[p]
        baru = (pos[0] + dr, pos[1] + dc)
        if bisa_dilewati(peta, baru):
            pos = baru
        # TODO: jika petak di pos adalah "$", catat pos ke himpunan koin
        jejak.append(pos)
    return jejak, len(koin)
`,
  ref: R`"""BOT-7 v2: sensor dinding + penghitung koin."""

ARAH = {"U": (-1, 0), "D": (1, 0), "L": (0, -1), "R": (0, 1)}


def cari(peta, simbol):
    for r, baris in enumerate(peta):
        for c, isi in enumerate(baris):
            if isi == simbol:
                return (r, c)
    return None


def bisa_dilewati(peta, pos):
    """True bila pos ada di dalam peta dan bukan dinding '#'."""
    r, c = pos
    if r < 0 or r >= len(peta) or c < 0 or c >= len(peta[r]):
        return False
    return peta[r][c] != "#"


def jalankan(peta, perintah):
    """Kembalikan (jejak, banyak koin '$' berbeda yang diinjak)."""
    pos = cari(peta, "S")
    jejak = [pos]
    koin = set()
    for p in perintah:
        dr, dc = ARAH[p]
        baru = (pos[0] + dr, pos[1] + dc)
        if bisa_dilewati(peta, baru):
            pos = baru
        if peta[pos[0]][pos[1]] == "$":
            koin.add(pos)
        jejak.append(pos)
    return jejak, len(koin)
`,
  tests: R`
PETA = [
    "########",
    "#S.$#..#",
    "#.#.#$.#",
    "#..$..G#",
    "########",
]

@test("Dinding menahan BOT-7")
def _():
    assert bisa_dilewati(PETA, (1, 4)) is False, "petak (1, 4) adalah dinding"
    assert bisa_dilewati(PETA, (1, 2)) is True
    assert bisa_dilewati(PETA, (-1, 0)) is False

@test("Menabrak dinding = diam di tempat")
def _():
    jejak, _k = jalankan(PETA, "RRR")
    assert jejak[-1] == (1, 3), f"posisi {jejak[-1]}"

@test("Rute RRRDDRRR: sampai G dengan 2 koin")
def _():
    jejak, koin = jalankan(PETA, "RRRDDRRR")
    ok = jejak[-1] == (3, 6) and koin == 2
    viz({"type": "grid", "judul": "Lorong rak B", "peta": PETA, "jalur": jejak, "berhasil": ok,
         "status": f"Tiba di G dengan {koin} koin!" if ok else f"Posisi {jejak[-1]}, koin {koin}"})
    assert jejak[-1] == (3, 6), f"posisi akhir {jejak[-1]}"
    assert koin == 2, f"koin {koin}, harusnya 2"

@test("Koin yang sama tidak dihitung dua kali")
def _():
    _j, koin = jalankan(PETA, "RRLRR")
    assert koin == 1, f"koin {koin}"

@test("Peta 1 petak: tidak keluar batas")
def _():
    jejak, koin = jalankan(["S"], "UDLR")
    assert jejak == [(0, 0)] * 5 and koin == 0
`,
}));

C.push(kisah({
  id: 'rg-3-sensor', lang: 'python', track: 'fondasi', kesulitan: 2, minutes: 15,
  title: 'Sensor tetangga & persimpangan',
  cerita: {
    kisah: 'gudang', bab: 3, gaya: 'teka-teki',
    pembuka: 'Gudang diperluas dan sekarang ada jebakan api (^) dari mesin pemanas yang bocor. BOT-7 butuh "mata" baru.\n\nRara ingin dua hal: BOT-7 bisa melihat petak mana saja di sekitarnya yang aman, dan daftar semua persimpangan (petak dengan 3 jalan atau lebih) untuk dipasangi lampu rambu.',
    penutup: 'Lampu rambu terpasang di setiap persimpangan. Teknisi bilang peta sensor buatanmu "lebih rapi dari punya vendor".',
  },
  kasus: 'Tulis sensor tetangga dan pendeteksi persimpangan. Petak terlarang: [[#]] (dinding) dan [[^]] (api).',
  brief: [
    '[[tetangga(peta, pos)]] → list posisi tetangga yang aman dengan urutan atas, bawah, kiri, kanan. Abaikan yang di luar peta (baris boleh beda panjang) dan yang terlarang.',
    '[[persimpangan(peta)]] → list semua petak aman yang punya ≥ 3 tetangga aman, urut baris lalu kolom.',
  ],
  konsep: ['Daftar arah [[[(-1, 0), (1, 0), (0, -1), (0, 1)]]] membuat kode 4 arah tanpa if berulang.', 'Cek batas per baris: [[0 <= c < len(peta[r])]] (peta bisa bergerigi).'],
  standar: ['Urutan arah konsisten', 'Aman untuk peta bergerigi', 'Memakai ulang tetangga() di persimpangan()'],
  hints: ['Buat konstanta TERLARANG = {"#", "^"}.', 'Untuk setiap arah: hitung (nr, nc), cek 0 <= nr < len(peta) dulu, baru 0 <= nc < len(peta[nr]).', 'persimpangan: dua loop enumerate, panggil len(tetangga(peta, (r, c))) >= 3.'],
  starter: R`"""Sensor tetangga BOT-7."""

ARAH = [(-1, 0), (1, 0), (0, -1), (0, 1)]  # atas, bawah, kiri, kanan
TERLARANG = {"#", "^"}


def tetangga(peta, pos):
    """List tetangga aman (urutan atas, bawah, kiri, kanan)."""
    # Langkah: untuk tiap (dr, dc) di ARAH -> hitung posisi baru ->
    # pastikan di dalam peta -> pastikan bukan TERLARANG -> simpan
    return []


def persimpangan(peta):
    """Semua petak aman dengan >= 3 tetangga aman, urut baris lalu kolom."""
    return []
`,
  ref: R`"""Sensor tetangga BOT-7."""

ARAH = [(-1, 0), (1, 0), (0, -1), (0, 1)]  # atas, bawah, kiri, kanan
TERLARANG = {"#", "^"}


def tetangga(peta, pos):
    """List tetangga aman (urutan atas, bawah, kiri, kanan)."""
    r, c = pos
    hasil = []
    for dr, dc in ARAH:
        nr, nc = r + dr, c + dc
        if 0 <= nr < len(peta) and 0 <= nc < len(peta[nr]):
            if peta[nr][nc] not in TERLARANG:
                hasil.append((nr, nc))
    return hasil


def persimpangan(peta):
    """Semua petak aman dengan >= 3 tetangga aman, urut baris lalu kolom."""
    titik = []
    for r, baris in enumerate(peta):
        for c, isi in enumerate(baris):
            if isi not in TERLARANG and len(tetangga(peta, (r, c))) >= 3:
                titik.append((r, c))
    return titik
`,
  tests: R`
PETA = [
    "#######",
    "#S..^.#",
    "#.#.#.#",
    "#...G.#",
    "#######",
]
LAPANG = [
    "#####",
    "#S..#",
    "#...#",
    "#..G#",
    "#####",
]

@test("Tetangga di pojok")
def _():
    assert tetangga(PETA, (1, 1)) == [(2, 1), (1, 2)], tetangga(PETA, (1, 1))

@test("Api (^) dihindari")
def _():
    assert tetangga(PETA, (1, 3)) == [(2, 3), (1, 2)], tetangga(PETA, (1, 3))

@test("Urutan atas, bawah, kiri, kanan")
def _():
    assert tetangga(PETA, (3, 3)) == [(2, 3), (3, 2), (3, 4)], tetangga(PETA, (3, 3))

@test("Peta bergerigi & tepi peta aman")
def _():
    assert tetangga(["S."], (0, 0)) == [(0, 1)]
    assert tetangga(["S..", "."], (0, 1)) == [(0, 0), (0, 2)]

@test("Persimpangan di lorong")
def _():
    assert persimpangan(PETA) == [(3, 3)], persimpangan(PETA)

@test("Persimpangan di lapangan terbuka")
def _():
    hasil = persimpangan(LAPANG)
    viz({"type": "grid", "judul": "Lampu rambu dipasang di persimpangan", "peta": LAPANG, "jalur": hasil,
         "berhasil": hasil == [(1, 2), (2, 1), (2, 2), (2, 3), (3, 2)], "status": f"{len(hasil)} persimpangan ditandai"})
    assert hasil == [(1, 2), (2, 1), (2, 2), (2, 3), (3, 2)], hasil
`,
}));

C.push(kisah({
  id: 'rg-4-rute', lang: 'python', track: 'fondasi', kesulitan: 3, minutes: 25,
  title: 'Rute terpendek ke dok muat',
  cerita: {
    kisah: 'gudang', bab: 4, gaya: 'game',
    pembuka: 'Truk ekspedisi menunggu di dok muat (G) dan sopirnya tidak sabar. Mengetik perintah satu per satu sudah tidak praktis lagi.\n\nBOT-7 harus menemukan sendiri rute TERPENDEK dari S ke G — menghindari dinding (#) dan jebakan api (^). Kalau tidak ada jalan, dia harus jujur bilang tidak bisa.',
    penutup: 'Truk berangkat tepat waktu. Sopirnya memberi BOT-7 stiker "Robot Teladan" yang langsung ditempel Rara di kepalanya.',
  },
  kasus: 'Implementasikan pencarian rute terpendek (BFS) pada grid.',
  brief: [
    '[[rute(peta)]] → list posisi [[(baris, kolom)]] dari [[S]] sampai [[G]] (keduanya ikut), setiap langkah 1 petak atas/bawah/kiri/kanan.',
    'Rute harus terpendek. Petak [[#]] dan [[^]] tidak boleh diinjak. Jika G tak terjangkau, kembalikan [[[]]].',
  ],
  konsep: ['Breadth-First Search menjelajah lapis demi lapis, jadi petak pertama kali dicapai = jarak terpendek (graf tak berbobot).', 'Simpan [[asal[petak] = petak_sebelumnya]] lalu telusuri mundur dari G untuk merekonstruksi rute.', '[[collections.deque]] membuat popleft O(1).'],
  standar: ['Kompleksitas O(baris × kolom)', 'Mengembalikan [] bila buntu, bukan error', 'Tidak rekursif (aman untuk peta besar)'],
  hints: ['from collections import deque; antrean = deque([S]); asal = {S: None}', 'Saat mengeluarkan p: jika p == G berhenti. Untuk tiap tetangga n yang aman & belum di asal: asal[n] = p, append(n).', 'Rekonstruksi: mulai dari G, ikuti asal sampai None, lalu balik list-nya.'],
  starter: R`"""Navigasi otomatis BOT-7: rute terpendek S -> G."""
from collections import deque

ARAH = [(-1, 0), (1, 0), (0, -1), (0, 1)]
TERLARANG = {"#", "^"}


def cari(peta, simbol):
    for r, baris in enumerate(peta):
        for c, isi in enumerate(baris):
            if isi == simbol:
                return (r, c)
    return None


def rute(peta):
    """List posisi dari S ke G (terpendek), atau [] bila tidak ada jalan."""
    awal, tujuan = cari(peta, "S"), cari(peta, "G")
    antrean = deque([awal])
    asal = {awal: None}
    # TODO: BFS, lalu rekonstruksi rute dari tujuan ke awal
    return []
`,
  ref: R`"""Navigasi otomatis BOT-7: rute terpendek S -> G."""
from collections import deque

ARAH = [(-1, 0), (1, 0), (0, -1), (0, 1)]
TERLARANG = {"#", "^"}


def cari(peta, simbol):
    for r, baris in enumerate(peta):
        for c, isi in enumerate(baris):
            if isi == simbol:
                return (r, c)
    return None


def rute(peta):
    """List posisi dari S ke G (terpendek), atau [] bila tidak ada jalan."""
    awal, tujuan = cari(peta, "S"), cari(peta, "G")
    antrean = deque([awal])
    asal = {awal: None}
    while antrean:
        p = antrean.popleft()
        if p == tujuan:
            break
        for dr, dc in ARAH:
            n = (p[0] + dr, p[1] + dc)
            if not (0 <= n[0] < len(peta) and 0 <= n[1] < len(peta[n[0]])):
                continue
            if peta[n[0]][n[1]] in TERLARANG or n in asal:
                continue
            asal[n] = p
            antrean.append(n)
    if tujuan not in asal:
        return []
    jalur = []
    p = tujuan
    while p is not None:
        jalur.append(p)
        p = asal[p]
    return jalur[::-1]
`,
  tests: ALAT_GRID + R`
PETA = [
    "##########",
    "#S...#...#",
    "#.##.#.#.#",
    "#.#....#.#",
    "#.#.####.#",
    "#...^..G.#",
    "##########",
]
BUNTU = ["#####", "#S#G#", "#####"]

@test("Rute sah dari S ke G")
def _():
    j = rute(PETA)
    msg = _cek_jalur(PETA, j)
    viz({"type": "grid", "judul": "Menuju dok muat", "peta": PETA, "jalur": j, "berhasil": not msg,
         "status": f"Rute {len(j) - 1} langkah ditemukan!" if not msg else msg})
    assert not msg, msg

@test("Rute benar-benar terpendek")
def _():
    j = rute(PETA)
    assert len(j) - 1 == _bfs_panjang(PETA), f"{len(j) - 1} langkah, terpendek {_bfs_panjang(PETA)}"

@test("Buntu -> []")
def _():
    assert rute(BUNTU) == [], rute(BUNTU)

@test("S bersebelahan dengan G")
def _():
    assert rute(["SG"]) == [(0, 0), (0, 1)]

@test("Gudang besar 60x60 (tanpa rekursi, cepat)")
def _():
    n = 60
    peta = ["S" + "." * (n - 1)] + ["." * n for _ in range(n - 2)] + ["." * (n - 1) + "G"]
    j = rute(peta)
    assert len(j) - 1 == 2 * (n - 1) and not _cek_jalur(peta, j)
`,
}));

C.push(kisah({
  id: 'rg-5-kunci', lang: 'python', track: 'fondasi', kesulitan: 4, minutes: 40,
  title: 'Kunci, pintu, dan ruang arsip',
  cerita: {
    kisah: 'gudang', bab: 5, gaya: 'game',
    pembuka: 'Malam ini audit tahunan. Dokumen penting ada di ruang arsip (G), tapi pintunya (D) terkunci. Kunci cadangan (K) tergantung di suatu sudut gudang.\n\nBOT-7 boleh mengambil kunci lalu kembali — satu kunci membuka SEMUA pintu. Rara ingin rute dengan langkah paling sedikit, karena baterai BOT-7 tinggal sedikit.',
    penutup: 'Pintu arsip berderit terbuka. Auditor terkesan: "Robot kalian bahkan tahu kapan harus memutar dulu ambil kunci." Kamu baru saja menulis BFS dengan state!',
  },
  kasus: 'BFS dengan state tambahan: posisi + apakah sudah membawa kunci.',
  brief: [
    '[[rute_kunci(peta)]] → list posisi terpendek dari [[S]] ke [[G]]. Simbol: [[#]] dinding, [[^]] api, [[K]] kunci, [[D]] pintu (hanya bisa dilewati setelah menginjak K).',
    'Posisi yang sama boleh dikunjungi lagi (mis. bolak-balik mengambil kunci). Kembalikan [[[]]] bila mustahil.',
  ],
  konsep: ['State space search: simpul graf = (baris, kolom, punya_kunci). Petak yang sama dengan status kunci berbeda adalah simpul berbeda.', 'Teknik yang sama dipakai di robotika (mis. state baterai) dan game puzzle.'],
  standar: ['Terpendek secara global', 'Kompleksitas O(baris × kolom × 2)', 'Rute bisa melewati petak yang sama dua kali'],
  hints: ['State awal: (S, False). Saat masuk petak K, state berikutnya punya_kunci = True.', 'Tetangga D hanya boleh dimasuki bila punya_kunci.', 'Simpan asal[state] = state_sebelumnya, rekonstruksi dari state mana pun yang posisinya G.'],
  starter: R`"""BOT-7: rute terpendek dengan kunci dan pintu."""
from collections import deque

ARAH = [(-1, 0), (1, 0), (0, -1), (0, 1)]


def cari(peta, simbol):
    for r, baris in enumerate(peta):
        for c, isi in enumerate(baris):
            if isi == simbol:
                return (r, c)
    return None


def rute_kunci(peta):
    """Rute terpendek S -> G; pintu D butuh kunci K. [] bila mustahil."""
    return []
`,
  ref: R`"""BOT-7: rute terpendek dengan kunci dan pintu."""
from collections import deque

ARAH = [(-1, 0), (1, 0), (0, -1), (0, 1)]


def cari(peta, simbol):
    for r, baris in enumerate(peta):
        for c, isi in enumerate(baris):
            if isi == simbol:
                return (r, c)
    return None


def rute_kunci(peta):
    """Rute terpendek S -> G; pintu D butuh kunci K. [] bila mustahil."""
    awal = (cari(peta, "S"), False)
    asal = {awal: None}
    antrean = deque([awal])
    akhir = None
    while antrean:
        state = antrean.popleft()
        (r, c), kunci = state
        if peta[r][c] == "G":
            akhir = state
            break
        for dr, dc in ARAH:
            nr, nc = r + dr, c + dc
            if not (0 <= nr < len(peta) and 0 <= nc < len(peta[nr])):
                continue
            isi = peta[nr][nc]
            if isi in "#^" or (isi == "D" and not kunci):
                continue
            baru = ((nr, nc), kunci or isi == "K")
            if baru not in asal:
                asal[baru] = state
                antrean.append(baru)
    if akhir is None:
        return []
    jalur = []
    while akhir is not None:
        jalur.append(akhir[0])
        akhir = asal[akhir]
    return jalur[::-1]
`,
  tests: ALAT_GRID + R`
def _acuan(peta):
    S = _cari(peta, "S")
    jarak = {(S, False): 0}
    q = _deque([(S, False)])
    while q:
        (p, k) = q.popleft()
        if peta[p[0]][p[1]] == "G":
            return jarak[(p, k)]
        for dr, dc in _A4:
            n = (p[0] + dr, p[1] + dc)
            if not _di_dalam(peta, n):
                continue
            x = peta[n[0]][n[1]]
            if x in "#^" or (x == "D" and not k):
                continue
            s = (n, k or x == "K")
            if s not in jarak:
                jarak[s] = jarak[(p, k)] + 1
                q.append(s)
    return None


def _cek_kunci(peta, j):
    msg = _cek_jalur(peta, j, larang="#^")
    if msg:
        return msg
    punya = False
    for p in j:
        x = peta[p[0]][p[1]]
        if x == "K":
            punya = True
        if x == "D" and not punya:
            return f"melewati pintu {tuple(p)} tanpa kunci"
    return ""


ARSIP = [
    "###########",
    "#S..#....K#",
    "#.#.#.###.#",
    "#.#...#...#",
    "#.#####.###",
    "#...D...#G#",
    "###.#####.#",
    "#.......D.#",
    "###########",
]

@test("Rute sah: kunci diambil sebelum pintu")
def _():
    j = rute_kunci(ARSIP)
    msg = _cek_kunci(ARSIP, j)
    viz({"type": "grid", "judul": "Menuju ruang arsip", "peta": ARSIP, "jalur": j, "berhasil": not msg,
         "status": f"Arsip terbuka dalam {len(j) - 1} langkah!" if not msg else msg})
    assert not msg, msg

@test("Langkah paling sedikit")
def _():
    j = rute_kunci(ARSIP)
    assert len(j) - 1 == _acuan(ARSIP), f"{len(j) - 1} langkah, optimal {_acuan(ARSIP)}"

@test("Tanpa pintu: sama dengan BFS biasa")
def _():
    peta = ["S...", ".##.", "...G"]
    assert len(rute_kunci(peta)) - 1 == 5

@test("Tidak ada kunci -> mustahil")
def _():
    assert rute_kunci(["S.D.G"]) == []

@test("Harus memutar ambil kunci lalu kembali")
def _():
    peta = ["K.S.D.G"]
    j = rute_kunci(peta)
    assert len(j) - 1 == 8 and not _cek_kunci(peta, j), j
`,
}));

C.push(kisah({
  id: 'rg-6-koin', lang: 'python', track: 'fondasi', kesulitan: 4, minutes: 45,
  title: 'Sapu bersih semua koin',
  cerita: {
    kisah: 'gudang', bab: 6, gaya: 'game',
    pembuka: 'Gudang tutup akhir pekan, dan Rara menantang BOT-7: "Kumpulkan SEMUA koin di lantai dengan langkah sesedikit mungkin, lalu boleh berhenti di mana saja."\n\nUrutan mengambil koin sangat menentukan. Menghitung semua urutan satu per satu terlalu lambat... ada cara yang lebih cerdas?',
    penutup: 'BOT-7 menyapu bersih semua koin dengan rute optimal. Rara mencatat skor itu di papan "Rekor Gudang". Kamu baru saja menaklukkan BFS di atas bitmask — teknik kelas kompetisi!',
  },
  kasus: 'Cari jumlah langkah minimum untuk mengunjungi semua [[$]] (maks 8 koin) dari [[S]]. Berakhir di mana saja.',
  brief: [
    '[[sapu_koin(peta)]] → [[(langkah, jalur)]]. [[jalur]] dimulai di S dan menginjak semua [[$]]; [[langkah = len(jalur) - 1]] minimum.',
    'Dinding [[#]] dan api [[^]] tidak boleh diinjak. Jika ada koin yang tak terjangkau → [[(-1, [])]]. Tanpa koin → [[(0, [S])]].',
  ],
  konsep: ['Bitmask: koin ke-i diambil ⇔ bit i bernilai 1. State = (posisi, mask) — hanya 2^k kombinasi, bukan k! urutan.', 'BFS di atas (posisi, mask) memberi langkah minimum karena setiap langkah berbobot 1.'],
  standar: ['Optimal', 'Tidak brute force permutasi', 'Selesai < 1 detik untuk 8 koin'],
  hints: ['Beri nomor koin: indeks = {pos: i for i, pos in enumerate(daftar_koin)}.', 'Saat masuk petak koin i: mask_baru = mask | (1 << i). Target: mask == (1 << k) - 1.', 'Simpan asal[(pos, mask)] untuk rekonstruksi jalur.'],
  starter: R`"""BOT-7: kumpulkan semua koin dengan langkah minimum."""
from collections import deque

ARAH = [(-1, 0), (1, 0), (0, -1), (0, 1)]


def sapu_koin(peta):
    """(langkah_minimum, jalur) atau (-1, []) bila mustahil."""
    return (-1, [])
`,
  ref: R`"""BOT-7: kumpulkan semua koin dengan langkah minimum."""
from collections import deque

ARAH = [(-1, 0), (1, 0), (0, -1), (0, 1)]


def sapu_koin(peta):
    """(langkah_minimum, jalur) atau (-1, []) bila mustahil."""
    awal = None
    koin = {}
    for r, baris in enumerate(peta):
        for c, isi in enumerate(baris):
            if isi == "S":
                awal = (r, c)
            elif isi == "$":
                koin[(r, c)] = len(koin)
    penuh = (1 << len(koin)) - 1
    mulai = (awal, 0)
    asal = {mulai: None}
    antrean = deque([mulai])
    while antrean:
        state = antrean.popleft()
        pos, mask = state
        if mask == penuh:
            jalur = []
            while state is not None:
                jalur.append(state[0])
                state = asal[state]
            return (len(jalur) - 1, jalur[::-1])
        for dr, dc in ARAH:
            nr, nc = pos[0] + dr, pos[1] + dc
            if not (0 <= nr < len(peta) and 0 <= nc < len(peta[nr])):
                continue
            if peta[nr][nc] in "#^":
                continue
            baru_mask = mask | (1 << koin[(nr, nc)]) if (nr, nc) in koin else mask
            baru = ((nr, nc), baru_mask)
            if baru not in asal:
                asal[baru] = state
                antrean.append(baru)
    return (-1, [])
`,
  tests: ALAT_GRID + R`
def _acuan(peta):
    S = _cari(peta, "S")
    ks = {}
    for r, b in enumerate(peta):
        for c, x in enumerate(b):
            if x == "$":
                ks[(r, c)] = len(ks)
    full = (1 << len(ks)) - 1
    jarak = {(S, 0): 0}
    q = _deque([(S, 0)])
    while q:
        p, m = q.popleft()
        if m == full:
            return jarak[(p, m)]
        for dr, dc in _A4:
            n = (p[0] + dr, p[1] + dc)
            if not _di_dalam(peta, n) or peta[n[0]][n[1]] in "#^":
                continue
            m2 = m | (1 << ks[n]) if n in ks else m
            if (n, m2) not in jarak:
                jarak[(n, m2)] = jarak[(p, m)] + 1
                q.append((n, m2))
    return -1


def _cek_sapu(peta, langkah, j):
    if not j or tuple(j[0]) != _cari(peta, "S"):
        return "jalur harus dimulai di S"
    for a, b in zip(j, j[1:]):
        if abs(a[0] - b[0]) + abs(a[1] - b[1]) != 1 or not _di_dalam(peta, b) or peta[b[0]][b[1]] in "#^":
            return f"langkah tidak sah {tuple(a)} -> {tuple(b)}"
    sisa = {(r, c) for r, b in enumerate(peta) for c, x in enumerate(b) if x == "$"} - {tuple(p) for p in j}
    if sisa:
        return f"koin belum terambil: {sorted(sisa)}"
    if langkah != len(j) - 1:
        return f"langkah {langkah} tidak sama dengan panjang jalur {len(j) - 1}"
    return ""


LANTAI = [
    "###########",
    "#S..$...#$#",
    "#.###.#.#.#",
    "#$..#.#...#",
    "###.#.###.#",
    "#$....^.$.#",
    "#.#####.###",
    "#...$.....#",
    "###########",
]

@test("Jalur sah mengambil semua koin")
def _():
    langkah, j = sapu_koin(LANTAI)
    msg = _cek_sapu(LANTAI, langkah, j)
    viz({"type": "grid", "judul": "Sapu bersih lantai gudang", "peta": LANTAI, "jalur": j, "berhasil": not msg,
         "status": f"Semua koin terkumpul dalam {langkah} langkah!" if not msg else msg})
    assert not msg, msg

@test("Langkah minimum")
def _():
    langkah, _j = sapu_koin(LANTAI)
    assert langkah == _acuan(LANTAI), f"{langkah} langkah, optimal {_acuan(LANTAI)}"

@test("Tanpa koin -> (0, [S])")
def _():
    assert sapu_koin(["#S#"]) == (0, [(0, 1)])

@test("Koin tak terjangkau -> (-1, [])")
def _():
    assert sapu_koin(["S.#$"]) == (-1, [])

@test("Urutan cerdas, bukan koin terdekat dulu")
def _():
    peta = ["$..S.$$$"]
    langkah, j = sapu_koin(peta)
    assert langkah == _acuan(peta) == 10 and not _cek_sapu(peta, langkah, j), (langkah, j)
`,
}));

export default C;
