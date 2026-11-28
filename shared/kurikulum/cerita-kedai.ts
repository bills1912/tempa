/* Mode Cerita — Saga "Kedai Kopi Senja" (logika bisnis, Python). */
import type { Tantangan } from './tipe.ts';
import { kisah } from './cerita-alat.ts';

const R = String.raw;
const C: Tantangan[] = [];

C.push(kisah({
  id: 'kk-1-struk', lang: 'python', track: 'fondasi', kesulitan: 1, minutes: 8,
  title: 'Struk pertama Kedai Senja',
  cerita: {
    kisah: 'kedai', bab: 1, gaya: 'lanjutkan',
    pembuka: 'Bu Senja baru membuka kedai kopi kecil di sudut pasar. Mesin kasirnya rusak di hari pertama, jadi keponakannya menulis program kasir sederhana... tapi baru setengah jadi.\n\n"Tolong, Nak. Pelanggan sudah antre, struknya masih salah total!"',
    penutup: 'Struk tercetak rapi: "TOTAL Rp50.000". Bu Senja tersenyum lega dan memberimu kopi susu gratis.',
  },
  kasus: 'Lengkapi dua baris yang hilang di program kasir.',
  brief: [
    '[[rupiah(nilai)]]: ubah angka jadi teks seperti [[Rp32.000]]. Petunjuk: [[f"{nilai:,}"]] menghasilkan [[32,000]] — tinggal ganti koma dengan titik.',
    '[[total(pesanan)]]: [[pesanan]] berupa list [[(nama_item, jumlah)]]. Tambahkan [[harga × jumlah]] setiap item ke [[jumlah_bayar]].',
  ],
  konsep: ['Format specifier [[:,]] menambahkan pemisah ribuan.', '[[str.replace(lama, baru)]] mengganti semua kemunculan.', 'Unpacking di for: [[for nama, jumlah in pesanan]].'],
  standar: ['Total berupa int (rupiah tidak pecahan)', 'Format konsisten Rp tanpa spasi'],
  hints: ['return "Rp" + f"{nilai:,}".replace(",", ".")', 'jumlah_bayar += menu[nama] * jumlah'],
  starter: R`"""Kasir Kedai Kopi Senja."""

MENU = {"kopi susu": 18000, "americano": 15000, "teh tarik": 12000, "roti bakar": 14000}


def rupiah(nilai):
    """Format angka jadi teks rupiah, mis. 32000 -> 'Rp32.000'."""
    # TODO: pakai f"{nilai:,}" lalu ganti koma dengan titik
    return str(nilai)


def total(pesanan, menu=None):
    """pesanan: list (nama_item, jumlah). Kembalikan total harga (int)."""
    menu = MENU if menu is None else menu
    jumlah_bayar = 0
    for nama, jumlah in pesanan:
        # TODO: tambahkan harga item x jumlah ke jumlah_bayar
        pass
    return jumlah_bayar


def struk(pesanan):
    baris = [f"{jumlah} x {nama}" for nama, jumlah in pesanan]
    baris.append(f"TOTAL {rupiah(total(pesanan))}")
    return "\n".join(baris)
`,
  ref: R`"""Kasir Kedai Kopi Senja."""

MENU = {"kopi susu": 18000, "americano": 15000, "teh tarik": 12000, "roti bakar": 14000}


def rupiah(nilai):
    """Format angka jadi teks rupiah, mis. 32000 -> 'Rp32.000'."""
    return "Rp" + f"{nilai:,}".replace(",", ".")


def total(pesanan, menu=None):
    """pesanan: list (nama_item, jumlah). Kembalikan total harga (int)."""
    menu = MENU if menu is None else menu
    jumlah_bayar = 0
    for nama, jumlah in pesanan:
        jumlah_bayar += menu[nama] * jumlah
    return jumlah_bayar


def struk(pesanan):
    baris = [f"{jumlah} x {nama}" for nama, jumlah in pesanan]
    baris.append(f"TOTAL {rupiah(total(pesanan))}")
    return "\n".join(baris)
`,
  tests: R`
@test("rupiah(32000) -> 'Rp32.000'")
def _():
    assert rupiah(32000) == "Rp32.000", rupiah(32000)

@test("Ribuan & jutaan")
def _():
    assert rupiah(1250000) == "Rp1.250.000", rupiah(1250000)
    assert rupiah(500) == "Rp500", rupiah(500)

@test("Total pesanan pelanggan pertama")
def _():
    assert total([("kopi susu", 2), ("roti bakar", 1)]) == 50000, total([("kopi susu", 2), ("roti bakar", 1)])

@test("Pesanan kosong = 0, menu khusus dipakai")
def _():
    assert total([]) == 0
    assert total([("es kelapa", 3)], {"es kelapa": 9000}) == 27000

@test("Struk lengkap")
def _():
    s = struk([("kopi susu", 2), ("roti bakar", 1)])
    print(s)
    assert s.endswith("TOTAL Rp50.000"), s
`,
}));

C.push(kisah({
  id: 'kk-2-jam-sibuk', lang: 'python', track: 'data', kesulitan: 1, minutes: 10,
  title: 'Kapan kedai paling ramai?',
  cerita: {
    kisah: 'kedai', bab: 2, gaya: 'lanjutkan',
    pembuka: 'Sebulan berjalan, kedai makin ramai. Bu Senja ingin menambah satu barista paruh waktu, tapi bingung jam berapa sebaiknya dia masuk.\n\n"Data jam pesanan sudah tercatat semua di kasir. Coba cari jam yang paling sibuk!"',
    penutup: 'Ternyata jam 16 paling padat — pas pulang sekolah dan kantor. Bu Senja langsung memasang lowongan barista sore.',
  },
  kasus: 'Hitung jam dengan pesanan terbanyak dari daftar waktu [[HH:MM]].',
  brief: [
    'Isi [[hitung]] dengan [[Counter]] dari jam setiap waktu (pakai fungsi [[jam()]] yang sudah ada).',
    'Kembalikan jam dengan jumlah terbanyak. Jika seri, ambil jam paling awal. Daftar kosong → [[None]] (sudah ditangani).',
  ],
  konsep: ['[[collections.Counter]] menghitung frekuensi dalam satu baris.', 'Generator expression: [[Counter(jam(w) for w in daftar)]].', 'Tie-break eksplisit: cari nilai maksimum dulu, lalu [[min]] dari kunci yang nilainya maksimum.'],
  standar: ['Tie-break deterministik', 'Tanpa loop bersarang'],
  hints: ['hitung = Counter(jam(w) for w in daftar_waktu)', 'puncak = max(hitung.values()); return min(j for j, n in hitung.items() if n == puncak)'],
  starter: R`"""Analisis jam sibuk Kedai Senja."""
from collections import Counter


def jam(waktu):
    """'14:35' -> 14"""
    return int(waktu.split(":")[0])


def jam_tersibuk(daftar_waktu):
    """Jam dengan pesanan terbanyak; seri -> jam paling awal; kosong -> None."""
    if not daftar_waktu:
        return None
    hitung = Counter()  # TODO: hitung jam dari setiap waktu
    # TODO: cari jumlah terbanyak, lalu kembalikan jam terkecil dengan jumlah itu
    return 0
`,
  ref: R`"""Analisis jam sibuk Kedai Senja."""
from collections import Counter


def jam(waktu):
    """'14:35' -> 14"""
    return int(waktu.split(":")[0])


def jam_tersibuk(daftar_waktu):
    """Jam dengan pesanan terbanyak; seri -> jam paling awal; kosong -> None."""
    if not daftar_waktu:
        return None
    hitung = Counter(jam(w) for w in daftar_waktu)
    puncak = max(hitung.values())
    return min(j for j, n in hitung.items() if n == puncak)
`,
  tests: R`
@test("Jam 16 paling ramai")
def _():
    data = ["07:10", "16:05", "16:40", "12:00", "16:59", "07:45", "12:30"]
    assert jam_tersibuk(data) == 16, jam_tersibuk(data)

@test("Seri -> jam paling awal")
def _():
    assert jam_tersibuk(["19:00", "08:15", "19:30", "08:45"]) == 8

@test("Satu pesanan & daftar kosong")
def _():
    assert jam_tersibuk(["23:59"]) == 23
    assert jam_tersibuk([]) is None

@test("Data sebulan (3.000 pesanan)")
def _():
    data = [f"{(i * 7) % 15 + 7:02d}:{i % 60:02d}" for i in range(3000)]
    assert jam_tersibuk(data) == 7, jam_tersibuk(data)
`,
}));

C.push(kisah({
  id: 'kk-3-diskon', lang: 'python', track: 'fondasi', kesulitan: 2, minutes: 18,
  title: 'Diskon member vs happy hour',
  cerita: {
    kisah: 'kedai', bab: 3, gaya: 'teka-teki',
    pembuka: 'Bu Senja meluncurkan dua promo sekaligus: kartu member (diskon 10%) dan happy hour jam 14–16 (diskon 20% khusus minuman). Hari pertama langsung kacau — ada pelanggan yang dapat dua diskon sekaligus, ada yang tidak dapat apa-apa.\n\n"Aturannya sederhana kok," kata Bu Senja sambil menyerahkan catatan. "Pilih SATU diskon yang paling menguntungkan pelanggan, tapi jangan lebih dari 25 ribu."',
    penutup: 'Promo berjalan adil. Pelanggan senang, kas tetap aman. Bu Senja menempel aturanmu di dinding dapur sebagai "Hukum Diskon Senja".',
  },
  kasus: 'Hitung harga akhir sesuai aturan promo.',
  brief: [
    '[[harga_akhir(pesanan, member, jam)]] → dict [[{"subtotal", "diskon", "bayar"}]]. [[pesanan]] = list [[(nama, jumlah)]] dari [[MENU]] (nama → (kategori, harga)).',
    'Diskon member = 10% subtotal (jika [[member]]). Diskon happy hour = 20% dari subtotal MINUMAN saja, berlaku bila [[14 <= jam < 16]].',
    'Pakai diskon yang lebih besar (tidak ditumpuk), maksimal 25.000, lalu bulatkan ke bawah ke kelipatan 100.',
    'Item yang tidak ada di menu → [[ValueError]].',
  ],
  konsep: ['Aturan bisnis sebaiknya ditulis sebagai konstanta bernama (TARIF_MEMBER, BATAS_DISKON) agar mudah diubah.', 'Pembulatan uang: hindari float untuk nilai akhir; [[int(x) // 100 * 100]].'],
  standar: ['Tidak ada angka ajaib di tengah logika', 'Pesan error jelas', 'Hasil int'],
  hints: ['Hitung subtotal dan subtotal_minuman dalam satu loop.', 'diskon = max(member_diskon, hh_diskon); diskon = min(diskon, 25000)', 'diskon = int(diskon) // 100 * 100'],
  starter: R`"""Mesin promo Kedai Senja."""

MENU = {
    "kopi susu": ("minuman", 18000),
    "americano": ("minuman", 15000),
    "matcha": ("minuman", 22000),
    "air mineral": ("minuman", 4500),
    "roti bakar": ("makanan", 14000),
    "pisang goreng": ("makanan", 12000),
}


def harga_akhir(pesanan, member, jam):
    """Kembalikan {"subtotal": int, "diskon": int, "bayar": int}."""
    return {"subtotal": 0, "diskon": 0, "bayar": 0}
`,
  ref: R`"""Mesin promo Kedai Senja."""

MENU = {
    "kopi susu": ("minuman", 18000),
    "americano": ("minuman", 15000),
    "matcha": ("minuman", 22000),
    "air mineral": ("minuman", 4500),
    "roti bakar": ("makanan", 14000),
    "pisang goreng": ("makanan", 12000),
}
TARIF_MEMBER = 0.10
TARIF_HAPPY_HOUR = 0.20
JAM_HAPPY_HOUR = range(14, 16)
BATAS_DISKON = 25000


def harga_akhir(pesanan, member, jam):
    """Kembalikan {"subtotal": int, "diskon": int, "bayar": int}."""
    subtotal = 0
    minuman = 0
    for nama, jumlah in pesanan:
        if nama not in MENU:
            raise ValueError(f"item tidak ada di menu: {nama!r}")
        kategori, harga = MENU[nama]
        subtotal += harga * jumlah
        if kategori == "minuman":
            minuman += harga * jumlah
    diskon_member = subtotal * TARIF_MEMBER if member else 0
    diskon_hh = minuman * TARIF_HAPPY_HOUR if jam in JAM_HAPPY_HOUR else 0
    diskon = min(max(diskon_member, diskon_hh), BATAS_DISKON)
    diskon = int(diskon) // 100 * 100
    return {"subtotal": subtotal, "diskon": diskon, "bayar": subtotal - diskon}
`,
  tests: R`
P = [("kopi susu", 2), ("roti bakar", 1)]

@test("Tanpa promo")
def _():
    assert harga_akhir(P, False, 10) == {"subtotal": 50000, "diskon": 0, "bayar": 50000}, harga_akhir(P, False, 10)

@test("Member 10%")
def _():
    assert harga_akhir(P, True, 10)["diskon"] == 5000, harga_akhir(P, True, 10)

@test("Happy hour hanya untuk minuman")
def _():
    assert harga_akhir(P, False, 15)["diskon"] == 7200, harga_akhir(P, False, 15)

@test("Dua promo -> ambil yang terbesar")
def _():
    h = harga_akhir(P, True, 15)
    assert h["diskon"] == 7200 and h["bayar"] == 42800, h

@test("Batas diskon 25.000")
def _():
    h = harga_akhir([("matcha", 10)], True, 14)
    assert h == {"subtotal": 220000, "diskon": 25000, "bayar": 195000}, h

@test("Bulatkan ke bawah ke kelipatan 100")
def _():
    assert harga_akhir([("air mineral", 1)], True, 9)["diskon"] == 400
    assert harga_akhir([("air mineral", 1)], False, 14)["diskon"] == 900

@test("Jam 16 sudah bukan happy hour")
def _():
    assert harga_akhir(P, False, 16)["diskon"] == 0

@test("Item asing -> ValueError")
def _():
    try:
        harga_akhir([("es kepal", 1)], False, 10)
    except ValueError:
        return
    raise AssertionError("seharusnya ValueError")
`,
}));

C.push(kisah({
  id: 'kk-4-barista', lang: 'python', track: 'fondasi', kesulitan: 2, minutes: 20,
  title: 'Dua barista, satu antrean',
  cerita: {
    kisah: 'kedai', bab: 4, gaya: 'teka-teki',
    pembuka: 'Barista baru, Dimas, sudah mulai bekerja. Sekarang ada dua barista, tapi pembagian pesanan masih asal-asalan — kadang Dimas menganggur sementara Bu Senja kewalahan.\n\nAturan baru: pesanan dikerjakan sesuai urutan datang, dan selalu diberikan ke barista yang PALING CEPAT selesai. Kalau dua-duanya kosong, berikan ke barista bernomor kecil.',
    penutup: 'Antrean mengalir lancar, rata-rata tunggu turun drastis. Dimas bilang ini pertama kalinya dia merasa "dibagi adil oleh algoritma".',
  },
  kasus: 'Simulasikan penjadwalan pesanan ke beberapa barista.',
  brief: [
    '[[jadwal(pesanan, jumlah_barista)]]: [[pesanan]] = list [[(id, datang, durasi)]] dalam menit. Urutkan berdasarkan [[datang]] (stabil bila sama).',
    'Tiap pesanan diberikan ke barista yang paling awal bebas (seri → nomor terkecil, mulai dari 0). [[mulai = max(datang, bebas)]].',
    'Kembalikan list [[(id, barista, mulai, selesai)]] sesuai urutan dikerjakan.',
    '[[rata_tunggu(hasil, pesanan)]] → rata-rata [[mulai − datang]], dibulatkan 2 desimal (0.0 bila kosong).',
  ],
  konsep: ['[[heapq]] menyimpan pasangan [[(waktu_bebas, nomor_barista)]] — elemen terkecil selalu barista yang paling cepat bebas, seri otomatis pilih nomor terkecil.', 'Ini model antrean M/M/c yang dipakai di call center, kasir, hingga server.'],
  standar: ['O(n log c)', 'Urutan stabil', 'Tidak mengubah list masukan'],
  hints: ['heap = [(0, i) for i in range(jumlah_barista)]; heapq.heapify(heap)', 'bebas, b = heapq.heappop(heap); mulai = max(datang, bebas); heapq.heappush(heap, (mulai + durasi, b))', 'sorted(pesanan, key=lambda p: p[1]) bersifat stabil.'],
  starter: R`"""Penjadwal barista Kedai Senja."""
import heapq


def jadwal(pesanan, jumlah_barista):
    """List (id, barista, mulai, selesai)."""
    return []


def rata_tunggu(hasil, pesanan):
    """Rata-rata (mulai - datang), 2 desimal."""
    return 0.0
`,
  ref: R`"""Penjadwal barista Kedai Senja."""
import heapq


def jadwal(pesanan, jumlah_barista):
    """List (id, barista, mulai, selesai)."""
    heap = [(0, i) for i in range(jumlah_barista)]
    heapq.heapify(heap)
    hasil = []
    for id_, datang, durasi in sorted(pesanan, key=lambda p: p[1]):
        bebas, b = heapq.heappop(heap)
        mulai = max(datang, bebas)
        selesai = mulai + durasi
        heapq.heappush(heap, (selesai, b))
        hasil.append((id_, b, mulai, selesai))
    return hasil


def rata_tunggu(hasil, pesanan):
    """Rata-rata (mulai - datang), 2 desimal."""
    if not hasil:
        return 0.0
    datang = {p[0]: p[1] for p in pesanan}
    total = sum(mulai - datang[id_] for id_, _b, mulai, _s in hasil)
    return round(total / len(hasil), 2)
`,
  tests: R`
P = [("A", 0, 5), ("B", 1, 3), ("C", 2, 4), ("D", 3, 2), ("E", 9, 1)]
HARAP = [("A", 0, 0, 5), ("B", 1, 1, 4), ("C", 1, 4, 8), ("D", 0, 5, 7), ("E", 0, 9, 10)]

@test("Jadwal dua barista")
def _():
    assert jadwal(P, 2) == HARAP, jadwal(P, 2)

@test("Rata-rata tunggu")
def _():
    assert rata_tunggu(HARAP, P) == 0.8, rata_tunggu(HARAP, P)

@test("Masukan tidak urut tetap benar & tidak diubah")
def _():
    acak = [P[3], P[0], P[4], P[2], P[1]]
    salinan = list(acak)
    assert jadwal(acak, 2) == HARAP, jadwal(acak, 2)
    assert acak == salinan, "list masukan berubah"

@test("Seri bebas -> barista nomor kecil")
def _():
    h = jadwal([("X", 0, 2), ("Y", 0, 2), ("W", 5, 1)], 2)
    assert h == [("X", 0, 0, 2), ("Y", 1, 0, 2), ("W", 0, 5, 6)], h

@test("Satu barista = antre berurutan; kosong")
def _():
    assert [h[2] for h in jadwal([("a", 0, 3), ("b", 0, 3), ("c", 0, 3)], 1)] == [0, 3, 6]
    assert jadwal([], 2) == [] and rata_tunggu([], []) == 0.0
`,
}));

C.push(kisah({
  id: 'kk-5-stok', lang: 'python', track: 'fondasi', kesulitan: 3, minutes: 25,
  title: 'Stok bahan yang tidak pernah bohong',
  cerita: {
    kisah: 'kedai', bab: 5, gaya: 'teka-teki',
    pembuka: 'Bencana kecil: pelanggan sudah membayar matcha latte, ternyata bubuk matcha habis. Bu Senja harus mengembalikan uang sambil minta maaf.\n\n"Mulai sekarang, kasir harus tahu stok bahan secara real-time. Kalau bahan tidak cukup, tolak pesanan SEBELUM dibuat. Dan kalau ada kiriman bahan, langsung tambahkan."',
    penutup: 'Tidak ada lagi pesanan yang dibatalkan setelah dibayar. Daftar belanja otomatis membuat Bu Senja tidak pernah kehabisan susu lagi.',
  },
  kasus: 'Proses urutan kejadian pesanan & pengisian stok.',
  brief: [
    '[[layani(stok, kejadian)]]: [[kejadian]] berisi [[("pesan", nama_menu)]] atau [[("isi", bahan, jumlah)]], diproses berurutan.',
    'Pesanan dilayani jika SEMUA bahan di [[RESEP]] cukup (stok dikurangi); jika tidak, ditolak tanpa mengurangi apa pun. Menu yang tidak ada di RESEP → ditolak.',
    'Kembalikan [[{"dilayani": [...], "ditolak": [...], "sisa": {...}}]]. Jangan mengubah dict [[stok]] asli.',
    '[[perlu_belanja(sisa, minimum)]] → list bahan (urut abjad) yang sisanya di bawah minimum (bahan yang tidak ada di sisa dianggap 0).',
  ],
  konsep: ['Transaksi all-or-nothing: cek dulu semua syarat, baru ubah state — prinsip atomisitas di database.', '[[dict(stok)]] membuat salinan dangkal agar masukan tidak termutasi.'],
  standar: ['Atomik per pesanan', 'Tidak memutasi masukan', 'Menu tak dikenal tidak membuat crash'],
  hints: ['resep = RESEP.get(nama); if resep is None or any(sisa.get(b, 0) < q for b, q in resep.items()): tolak', 'Pengisian: sisa[bahan] = sisa.get(bahan, 0) + jumlah', 'sorted(b for b, m in minimum.items() if sisa.get(b, 0) < m)'],
  starter: R`"""Manajemen stok bahan Kedai Senja."""

RESEP = {
    "kopi susu": {"kopi": 18, "susu": 120, "gula": 10},
    "americano": {"kopi": 18},
    "matcha latte": {"matcha": 5, "susu": 150},
}


def layani(stok, kejadian):
    """{"dilayani": [...], "ditolak": [...], "sisa": {...}}"""
    return {"dilayani": [], "ditolak": [], "sisa": dict(stok)}


def perlu_belanja(sisa, minimum):
    """Bahan (urut abjad) yang sisanya < minimum."""
    return []
`,
  ref: R`"""Manajemen stok bahan Kedai Senja."""

RESEP = {
    "kopi susu": {"kopi": 18, "susu": 120, "gula": 10},
    "americano": {"kopi": 18},
    "matcha latte": {"matcha": 5, "susu": 150},
}


def layani(stok, kejadian):
    """{"dilayani": [...], "ditolak": [...], "sisa": {...}}"""
    sisa = dict(stok)
    dilayani, ditolak = [], []
    for k in kejadian:
        if k[0] == "isi":
            _, bahan, jumlah = k
            sisa[bahan] = sisa.get(bahan, 0) + jumlah
            continue
        nama = k[1]
        resep = RESEP.get(nama)
        if resep is None or any(sisa.get(b, 0) < q for b, q in resep.items()):
            ditolak.append(nama)
            continue
        for b, q in resep.items():
            sisa[b] -= q
        dilayani.append(nama)
    return {"dilayani": dilayani, "ditolak": ditolak, "sisa": sisa}


def perlu_belanja(sisa, minimum):
    """Bahan (urut abjad) yang sisanya < minimum."""
    return sorted(b for b, m in minimum.items() if sisa.get(b, 0) < m)
`,
  tests: R`
STOK = {"kopi": 40, "susu": 300, "gula": 15, "matcha": 4}
KEJADIAN = [
    ("pesan", "kopi susu"), ("pesan", "kopi susu"), ("pesan", "americano"),
    ("pesan", "matcha latte"), ("isi", "matcha", 10), ("pesan", "matcha latte"),
    ("pesan", "es teh"), ("pesan", "americano"),
]

@test("Pesanan dilayani & ditolak dengan benar")
def _():
    h = layani(STOK, KEJADIAN)
    assert h["dilayani"] == ["kopi susu", "americano", "matcha latte"], h["dilayani"]
    assert h["ditolak"] == ["kopi susu", "matcha latte", "es teh", "americano"], h["ditolak"]

@test("Sisa stok akurat")
def _():
    h = layani(STOK, KEJADIAN)
    assert h["sisa"] == {"kopi": 4, "susu": 30, "gula": 5, "matcha": 9}, h["sisa"]

@test("Stok asli tidak berubah")
def _():
    s = dict(STOK)
    layani(s, KEJADIAN)
    assert s == STOK

@test("Penolakan tidak mengurangi bahan apa pun")
def _():
    h = layani({"kopi": 100, "susu": 50, "gula": 100}, [("pesan", "kopi susu")])
    assert h["sisa"] == {"kopi": 100, "susu": 50, "gula": 100}, h["sisa"]

@test("Daftar belanja")
def _():
    sisa = {"kopi": 4, "susu": 30, "gula": 5, "matcha": 9}
    assert perlu_belanja(sisa, {"kopi": 20, "susu": 100, "gula": 5, "es": 1}) == ["es", "kopi", "susu"]
`,
}));

C.push(kisah({
  id: 'kk-6-paket', lang: 'python', track: 'fondasi', kesulitan: 4, minutes: 40,
  title: 'Paket hemat paling memuaskan',
  cerita: {
    kisah: 'kedai', bab: 6, gaya: 'teka-teki',
    pembuka: 'Kedai Senja ikut festival kuliner kota! Bu Senja ingin menawarkan "Paket Hemat Senja": pengunjung menyebut anggarannya, kasir langsung menyarankan kombinasi menu dengan skor kepuasan tertinggi (dari survei pelanggan).\n\nSetiap menu paling banyak dipilih satu kali. Kalau ada beberapa kombinasi sama memuaskan, pilih yang lebih murah. Masih seri? Pilih yang daftar namanya paling awal menurut abjad.\n\nMenu festival ada 30 item, jadi mencoba semua kombinasi (2³⁰ ≈ 1 miliar) jelas tidak mungkin.',
    penutup: 'Antrean festival mengular. "Paket Hemat Senja" jadi menu terlaris, dan panitia menobatkan Kedai Senja sebagai "Stan Terpintar". Kamu baru saja menulis 0/1 knapsack dengan tie-breaking — klasik wawancara kerja!',
  },
  kasus: '0/1 knapsack dengan aturan seri yang ketat.',
  brief: [
    '[[paket_terbaik(menu, anggaran)]]: [[menu]] = list [[(nama, harga, kepuasan)]]. Pilih himpunan bagian dengan total harga ≤ anggaran.',
    'Urutan prioritas: kepuasan total terbesar → total harga terkecil → list nama terurut yang paling awal secara leksikografis.',
    'Kembalikan [[(kepuasan, harga, [nama, ...])]] dengan nama terurut abjad. Anggaran tidak cukup untuk apa pun → [[(0, 0, [])]].',
  ],
  konsep: ['Dynamic programming: simpan solusi terbaik untuk setiap total harga yang mungkin, perbarui item demi item (iterasi dari salinan agar item tidak dipakai dua kali).', 'Harga festival kelipatan 500 sehingga jumlah total harga berbeda sedikit — DP berbasis dict sangat efisien.', 'Kunci perbandingan tuple: [[(-kepuasan, harga, nama)]] → [[min]] langsung memberi pemenang.'],
  standar: ['Tidak brute force 2^n', 'Tie-break tepat', '< 1 detik untuk 30 item'],
  hints: ['terbaik = {0: (0, ())}  # total_harga -> (kepuasan, tuple_nama_terurut)', 'Untuk tiap item: for h, (k, nama) in list(terbaik.items()): h2 = h + harga; kandidat = (k + kp, tuple(sorted(nama + (n,)))); simpan jika h2 <= anggaran dan lebih baik.', 'Lebih baik untuk total harga yang SAMA: kepuasan lebih besar, atau sama tapi nama lebih awal. Di akhir: min(terbaik.items(), key=lambda x: (-x[1][0], x[0], x[1][1])).'],
  starter: R`"""Penyusun Paket Hemat Senja (0/1 knapsack)."""


def paket_terbaik(menu, anggaran):
    """(kepuasan_total, harga_total, [nama terurut])."""
    return (0, 0, [])
`,
  ref: R`"""Penyusun Paket Hemat Senja (0/1 knapsack)."""


def _lebih_baik(a, b):
    """a, b = (kepuasan, tuple_nama). True bila a lebih baik untuk harga yang sama."""
    return (-a[0], a[1]) < (-b[0], b[1])


def paket_terbaik(menu, anggaran):
    """(kepuasan_total, harga_total, [nama terurut])."""
    terbaik = {0: (0, ())}
    for nama, harga, puas in menu:
        for total, (k, daftar) in list(terbaik.items()):
            baru_total = total + harga
            if baru_total > anggaran:
                continue
            calon = (k + puas, tuple(sorted(daftar + (nama,))))
            lama = terbaik.get(baru_total)
            if lama is None or _lebih_baik(calon, lama):
                terbaik[baru_total] = calon
    total, (k, daftar) = min(terbaik.items(), key=lambda x: (-x[1][0], x[0], x[1][1]))
    return (k, total, list(daftar))
`,
  tests: R`
from itertools import combinations as _komb


def _brute(menu, anggaran):
    best = (0, 0, ())
    for r in range(len(menu) + 1):
        for kombi in _komb(menu, r):
            h = sum(x[1] for x in kombi)
            if h > anggaran:
                continue
            k = sum(x[2] for x in kombi)
            nm = tuple(sorted(x[0] for x in kombi))
            if (-k, h, nm) < (-best[0], best[1], best[2]):
                best = (k, h, nm)
    return (best[0], best[1], list(best[2]))


KECIL = [("kopi susu", 18000, 8), ("americano", 15000, 6), ("roti bakar", 14000, 7), ("pisang goreng", 12000, 5), ("matcha", 22000, 9)]

@test("Anggaran 40.000")
def _():
    assert paket_terbaik(KECIL, 40000) == (17, 40000, ["kopi susu", "matcha"]), paket_terbaik(KECIL, 40000)
    assert paket_terbaik(KECIL, 39000) == (16, 36000, ["matcha", "roti bakar"]), paket_terbaik(KECIL, 39000)

@test("Seri kepuasan -> yang lebih murah")
def _():
    menu = [("a", 10000, 5), ("b", 8000, 5), ("c", 9000, 1)]
    assert paket_terbaik(menu, 10000) == (5, 8000, ["b"]), paket_terbaik(menu, 10000)

@test("Seri harga juga -> nama paling awal")
def _():
    menu = [("zebra", 5000, 3), ("apel", 5000, 3)]
    assert paket_terbaik(menu, 6000) == (3, 5000, ["apel"])

@test("Anggaran terlalu kecil")
def _():
    assert paket_terbaik(KECIL, 1000) == (0, 0, [])

@test("Cocok dengan brute force (12 item)")
def _():
    menu = [(f"menu{i:02d}", 500 * ((i * 7) % 13 + 4), (i * 5) % 11 + 1) for i in range(12)]
    for anggaran in (8000, 15000, 30000):
        assert paket_terbaik(menu, anggaran) == _brute(menu, anggaran), anggaran

@test("Festival: 30 item cepat")
def _():
    menu = [(f"festival{i:02d}", 500 * ((i * 11) % 17 + 3), (i * 7) % 13 + 2) for i in range(30)]
    k, h, nama = paket_terbaik(menu, 60000)
    harga = {m[0]: m[1] for m in menu}
    assert h == sum(harga[n] for n in nama) <= 60000 and nama == sorted(nama)
    assert k == sum(m[2] for m in menu if m[0] in nama)
`,
}));

export default C;
