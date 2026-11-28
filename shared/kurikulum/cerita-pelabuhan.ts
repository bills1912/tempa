/* Mode Cerita — Saga "Pelabuhan Pesisir" (Python). */
import type { Tantangan } from './tipe.ts';
import { kisah } from './cerita-alat.ts';

const R = String.raw;
const C: Tantangan[] = [];

C.push(kisah({
  id: 'np-1-timbang', lang: 'python', track: 'data', kesulitan: 1, minutes: 8,
  title: 'Timbangan hasil tangkapan',
  cerita: {
    kisah: 'pelabuhan', bab: 1, gaya: 'lanjutkan',
    pembuka: 'Fajar di pelabuhan Sibolga. Kapal-kapal nelayan merapat membawa hasil tangkapan. Pak Tigor, syahbandar, mencatat setiap timbangan di buku besar — dan tangannya sudah pegal.\n\n"Catatanmu cukup: jenis ikan dan beratnya. Aku cuma butuh total per jenis, dari yang paling banyak."',
    penutup: 'Rekap pagi ini selesai dalam sekejap. Pak Tigor menutup buku besarnya dan berkata, "Besok-besok aku tinggal kirim fotonya saja ya."',
  },
  kasus: 'Rekap berat tangkapan per jenis ikan.',
  brief: [
    'Di [[rekap(catatan)]], tambahkan [[kg]] ke [[total[jenis]]] (jenis yang belum ada mulai dari 0).',
    'Kembalikan list [[(jenis, total_kg)]] dengan total dibulatkan 1 desimal, urut dari total terbesar; seri → abjad.',
  ],
  konsep: ['[[dict.get(kunci, 0)]] memberi nilai awal tanpa if.', 'Kunci sorting tuple: [[key=lambda x: (-x[1], x[0])]] = menurun menurut berat, menaik menurut nama.'],
  standar: ['Tie-break deterministik', 'Pembulatan di akhir, bukan di tengah penjumlahan'],
  hints: ['total[jenis] = total.get(jenis, 0) + kg', 'return sorted(((j, round(t, 1)) for j, t in total.items()), key=lambda x: (-x[1], x[0]))'],
  starter: R`"""Rekap timbangan pelabuhan."""


def rekap(catatan):
    """catatan: list (jenis, kg). Hasil: list (jenis, total) urut menurun."""
    total = {}
    for jenis, kg in catatan:
        # TODO: tambahkan kg ke total[jenis]
        pass
    # TODO: urutkan (jenis, total dibulatkan 1 desimal) dari terbesar; seri -> abjad
    return list(total.items())
`,
  ref: R`"""Rekap timbangan pelabuhan."""


def rekap(catatan):
    """catatan: list (jenis, kg). Hasil: list (jenis, total) urut menurun."""
    total = {}
    for jenis, kg in catatan:
        total[jenis] = total.get(jenis, 0) + kg
    hasil = [(j, round(t, 1)) for j, t in total.items()]
    return sorted(hasil, key=lambda x: (-x[1], x[0]))
`,
  tests: R`
@test("Rekap pagi ini")
def _():
    data = [("tongkol", 12.5), ("kakap", 4.2), ("tongkol", 8.0), ("cakalang", 15.1), ("kakap", 3.3)]
    assert rekap(data) == [("tongkol", 20.5), ("cakalang", 15.1), ("kakap", 7.5)], rekap(data)

@test("Seri -> urut abjad")
def _():
    assert rekap([("teri", 5), ("bawal", 5)]) == [("bawal", 5), ("teri", 5)]

@test("Pembulatan 1 desimal di akhir")
def _():
    assert rekap([("cumi", 0.04)] * 3) == [("cumi", 0.1)], rekap([("cumi", 0.04)] * 3)

@test("Tanpa catatan")
def _():
    assert rekap([]) == []
`,
}));

C.push(kisah({
  id: 'np-2-pasang', lang: 'python', track: 'data', kesulitan: 1, minutes: 10,
  title: 'Jendela pasang untuk kapal besar',
  cerita: {
    kisah: 'pelabuhan', bab: 2, gaya: 'lanjutkan',
    pembuka: 'Kapal kargo besar hanya bisa masuk pelabuhan saat air pasang cukup tinggi. Pak Tigor punya tabel ketinggian air per jam dari stasiun pasang surut.\n\n"Sebutkan jam-jam yang aman, dan berapa jam berturut-turut paling lama air tetap tinggi. Nakhoda butuh jendela waktu yang panjang."',
    penutup: 'Nakhoda kapal kargo mendapat jendela 4 jam. Kapal masuk dengan mulus tanpa kandas — Pak Tigor mengacungkan jempol dari menara.',
  },
  kasus: 'Saring jam aman dan cari rentang berturut-turut terpanjang.',
  brief: [
    '[[jam_aman(data, minimal)]]: [[data]] = list [[(jam, tinggi_cm)]] berurutan per jam. Kembalikan list jam dengan [[tinggi >= minimal]] (pakai list comprehension).',
    '[[rentang_terpanjang(data, minimal)]] sudah hampir jadi: lengkapi baris yang me-reset hitungan saat air turun di bawah minimal.',
  ],
  konsep: ['List comprehension dengan filter: [[[j for j, t in data if t >= minimal]]].', 'Pola "streak counter": tambah 1 saat syarat terpenuhi, reset ke 0 saat gagal, catat maksimum.'],
  standar: ['Satu kali lintas data (O(n))'],
  hints: ['return [j for j, t in data if t >= minimal]', 'else: sekarang = 0'],
  starter: R`"""Jendela pasang surut pelabuhan."""


def jam_aman(data, minimal):
    """List jam dengan tinggi air >= minimal."""
    # TODO: list comprehension
    return []


def rentang_terpanjang(data, minimal):
    """Jumlah jam berturut-turut terpanjang dengan tinggi >= minimal."""
    terbaik = sekarang = 0
    for _jam, tinggi in data:
        if tinggi >= minimal:
            sekarang += 1
            terbaik = max(terbaik, sekarang)
        else:
            pass  # TODO: reset hitungan
    return terbaik
`,
  ref: R`"""Jendela pasang surut pelabuhan."""


def jam_aman(data, minimal):
    """List jam dengan tinggi air >= minimal."""
    return [j for j, t in data if t >= minimal]


def rentang_terpanjang(data, minimal):
    """Jumlah jam berturut-turut terpanjang dengan tinggi >= minimal."""
    terbaik = sekarang = 0
    for _jam, tinggi in data:
        if tinggi >= minimal:
            sekarang += 1
            terbaik = max(terbaik, sekarang)
        else:
            sekarang = 0
    return terbaik
`,
  tests: R`
DATA = [(0, 180), (1, 210), (2, 240), (3, 250), (4, 230), (5, 190), (6, 150), (7, 205), (8, 220), (9, 160)]

@test("Jam aman (>= 200 cm)")
def _():
    assert jam_aman(DATA, 200) == [1, 2, 3, 4, 7, 8], jam_aman(DATA, 200)

@test("Rentang terpanjang 4 jam")
def _():
    assert rentang_terpanjang(DATA, 200) == 4, rentang_terpanjang(DATA, 200)

@test("Reset benar-benar terjadi")
def _():
    d = [(0, 300), (1, 300), (2, 100), (3, 300), (4, 100), (5, 300)]
    assert rentang_terpanjang(d, 200) == 2, rentang_terpanjang(d, 200)

@test("Tidak ada jam aman")
def _():
    assert jam_aman(DATA, 999) == [] and rentang_terpanjang(DATA, 999) == 0
`,
}));

C.push(kisah({
  id: 'np-3-sandar', lang: 'python', track: 'fondasi', kesulitan: 2, minutes: 18,
  title: 'Jadwal sandar dermaga',
  cerita: {
    kisah: 'pelabuhan', bab: 3, gaya: 'teka-teki',
    pembuka: 'Musim ikan tiba, puluhan kapal minta jadwal sandar. Pak Tigor ingin dua jawaban:\n\n1) Kapan saja dermaga SIBUK (gabungkan jadwal yang tumpang tindih atau bersambung — kapal berangkat jam 10 dan kapal lain datang jam 10 dihitung sambung).\n2) Berapa dermaga MINIMUM yang dibutuhkan supaya tidak ada kapal menunggu. Dermaga yang dikosongkan jam 10 boleh langsung dipakai kapal yang datang jam 10.',
    penutup: 'Ternyata cukup 3 dermaga, bukan 5 seperti rencana awal. Anggaran pembangunan dermaga tambahan bisa dialihkan ke cold storage untuk nelayan.',
  },
  kasus: 'Merge intervals & jumlah sumber daya minimum (sweep line).',
  brief: [
    '[[gabung(jadwal)]]: [[jadwal]] = list [[(mulai, selesai)]] dalam menit. Gabungkan yang tumpang tindih ATAU bersentuhan, kembalikan list terurut.',
    '[[dermaga_minimum(jadwal)]]: jumlah maksimum kapal yang bersandar bersamaan; kapal yang selesai di t tidak bentrok dengan yang mulai di t.',
  ],
  konsep: ['Merge intervals: urutkan menurut mulai, lalu sambung ke interval terakhir bila [[mulai <= selesai_terakhir]].', 'Sweep line: ubah jadi kejadian (waktu, +1/−1); urutkan sehingga −1 diproses sebelum +1 pada waktu sama.'],
  standar: ['O(n log n)', 'Perbedaan aturan "bersentuhan" ditangani tepat'],
  hints: ['for m, s in sorted(jadwal): if hasil and m <= hasil[-1][1]: hasil[-1] = (hasil[-1][0], max(hasil[-1][1], s)) else: hasil.append((m, s))', 'kejadian = [(m, 1) for m, _ in jadwal] + [(s, -1) for _, s in jadwal]; sorted(kejadian) otomatis menaruh -1 sebelum 1.', 'Jalankan akumulasi dan catat maksimum.'],
  starter: R`"""Penjadwalan dermaga pelabuhan."""


def gabung(jadwal):
    """Gabungkan interval yang tumpang tindih atau bersentuhan."""
    return []


def dermaga_minimum(jadwal):
    """Jumlah dermaga minimum agar tidak ada kapal menunggu."""
    return 0
`,
  ref: R`"""Penjadwalan dermaga pelabuhan."""


def gabung(jadwal):
    """Gabungkan interval yang tumpang tindih atau bersentuhan."""
    hasil = []
    for mulai, selesai in sorted(jadwal):
        if hasil and mulai <= hasil[-1][1]:
            hasil[-1] = (hasil[-1][0], max(hasil[-1][1], selesai))
        else:
            hasil.append((mulai, selesai))
    return hasil


def dermaga_minimum(jadwal):
    """Jumlah dermaga minimum agar tidak ada kapal menunggu."""
    kejadian = [(m, 1) for m, _ in jadwal] + [(s, -1) for _, s in jadwal]
    aktif = puncak = 0
    for _waktu, delta in sorted(kejadian):
        aktif += delta
        puncak = max(puncak, aktif)
    return puncak
`,
  tests: R`
J = [(600, 660), (630, 720), (720, 780), (800, 840), (810, 900), (820, 830), (950, 960)]

@test("Gabung tumpang tindih & bersentuhan")
def _():
    assert gabung(J) == [(600, 780), (800, 900), (950, 960)], gabung(J)

@test("Dermaga minimum")
def _():
    assert dermaga_minimum(J) == 3, dermaga_minimum(J)

@test("Bersentuhan: 1 dermaga cukup")
def _():
    assert dermaga_minimum([(0, 10), (10, 20), (20, 30)]) == 1
    assert gabung([(20, 30), (0, 10), (10, 20)]) == [(0, 30)]

@test("Interval di dalam interval lain")
def _():
    assert gabung([(0, 100), (10, 20)]) == [(0, 100)]

@test("Kosong")
def _():
    assert gabung([]) == [] and dermaga_minimum([]) == 0
`,
}));

C.push(kisah({
  id: 'np-4-lelang', lang: 'python', track: 'fondasi', kesulitan: 3, minutes: 25,
  title: 'Lelang ikan subuh',
  cerita: {
    kisah: 'pelabuhan', bab: 4, gaya: 'teka-teki',
    pembuka: 'Setiap subuh ada lelang ikan di tempat pelelangan. Para pengepul menawar harga per kg dan jumlah yang mereka mau. Selama ini juru lelang mengandalkan ingatan — dan sering ada protes.\n\nAturan resmi koperasi: tawaran tertinggi dilayani duluan; harga sama → yang menawar lebih dulu. Stok terakhir boleh dibagi sebagian. Tawaran di bawah harga dasar diabaikan.',
    penutup: 'Lelang subuh ini selesai tanpa satu pun protes. Ketua koperasi meminta programmu dicetak dan ditempel di papan pengumuman sebagai bukti transparansi.',
  },
  kasus: 'Alokasi lelang dengan prioritas ganda dan alokasi parsial.',
  brief: [
    '[[lelang(stok_kg, tawaran, harga_dasar=0)]]: [[tawaran]] = list [[(pembeli, harga_per_kg, kg, waktu)]].',
    'Abaikan tawaran dengan harga < harga_dasar. Urutkan: harga menurun, lalu waktu menaik. Alokasikan [[min(kg, sisa_stok)]] secara berurutan sampai stok habis.',
    'Kembalikan [[(alokasi, pendapatan)]]: alokasi = list [[(pembeli, kg, bayar)]] (lewati yang 0 kg), pendapatan = total bayar.',
  ],
  konsep: ['Sorting multi-kunci dengan [[key=lambda t: (-t[1], t[3])]].', 'Greedy alokasi berprioritas — dipakai juga di order book bursa (price-time priority).'],
  standar: ['Price-time priority benar', 'Alokasi parsial di akhir', 'Tidak alokasi 0 kg'],
  hints: ['sah = [t for t in tawaran if t[1] >= harga_dasar]', 'for pembeli, harga, kg, _w in sorted(sah, key=lambda t: (-t[1], t[3])):', 'ambil = min(kg, sisa); if ambil <= 0: break'],
  starter: R`"""Juru lelang otomatis TPI."""


def lelang(stok_kg, tawaran, harga_dasar=0):
    """(alokasi [(pembeli, kg, bayar)], pendapatan)."""
    return ([], 0)
`,
  ref: R`"""Juru lelang otomatis TPI."""


def lelang(stok_kg, tawaran, harga_dasar=0):
    """(alokasi [(pembeli, kg, bayar)], pendapatan)."""
    sah = [t for t in tawaran if t[1] >= harga_dasar]
    sisa = stok_kg
    alokasi = []
    for pembeli, harga, kg, _waktu in sorted(sah, key=lambda t: (-t[1], t[3])):
        ambil = min(kg, sisa)
        if ambil <= 0:
            break
        alokasi.append((pembeli, ambil, ambil * harga))
        sisa -= ambil
    return (alokasi, sum(a[2] for a in alokasi))
`,
  tests: R`
T = [
    ("Pak Udin", 32000, 50, 3),
    ("Bu Rina", 35000, 30, 5),
    ("Koperasi", 32000, 40, 1),
    ("Pak Lubis", 28000, 100, 2),
]

@test("Harga tertinggi duluan, seri -> waktu lebih awal")
def _():
    alok, total = lelang(100, T)
    assert alok == [("Bu Rina", 30, 1050000), ("Koperasi", 40, 1280000), ("Pak Udin", 30, 960000)], alok
    assert total == 3290000, total

@test("Harga dasar menyaring tawaran")
def _():
    alok, _t = lelang(500, T, harga_dasar=30000)
    assert [a[0] for a in alok] == ["Bu Rina", "Koperasi", "Pak Udin"], alok

@test("Stok berlebih: semua dapat penuh")
def _():
    alok, total = lelang(1000, T)
    assert [a[1] for a in alok] == [30, 40, 50, 100] and total == 1050000 + 1280000 + 1600000 + 2800000

@test("Stok 0 atau tanpa tawaran")
def _():
    assert lelang(0, T) == ([], 0) and lelang(10, []) == ([], 0)
`,
}));

C.push(kisah({
  id: 'np-5-gelombang', lang: 'python', track: 'sim', kesulitan: 3, minutes: 25,
  title: 'Jendela berlayar teraman',
  cerita: {
    kisah: 'pelabuhan', bab: 5, gaya: 'teka-teki',
    pembuka: 'BMKG mengirim prakiraan tinggi gelombang per jam untuk seminggu ke depan (ratusan ribu data dari banyak titik). Kapal nelayan perlu k jam berturut-turut di laut.\n\nPak Tigor ingin tahu: kapan sebaiknya berangkat agar gelombang TERTINGGI selama perjalanan sekecil mungkin? Dan programnya harus cepat — data datang setiap jam.',
    penutup: 'Rekomendasi jam berangkat kini diumumkan otomatis lewat pengeras suara pelabuhan. Musim ini, tidak ada satu pun kapal yang terjebak badai.',
  },
  kasus: 'Sliding window maximum dalam O(n) dengan deque monoton.',
  brief: [
    '[[jendela_teraman(gelombang, k)]] → [[(indeks_mulai, maks_gelombang)]] untuk jendela sepanjang k yang nilai maksimumnya paling kecil. Seri → indeks paling awal.',
    'Jika [[k <= 0]] atau [[k > len(gelombang)]] → [[None]]. Harus O(n): data uji berisi 300.000 jam.',
  ],
  konsep: ['Deque monoton menyimpan indeks dengan nilai menurun; depan deque selalu maksimum jendela.', 'Setiap indeks masuk & keluar deque paling banyak sekali → O(n) total.'],
  standar: ['O(n)', 'Tie-break indeks terkecil'],
  hints: ['from collections import deque; dq = deque()', 'Untuk i: buang dari belakang selama gelombang[dq[-1]] <= gelombang[i]; append(i); buang depan jika dq[0] <= i - k.', 'Mulai i >= k - 1: maks = gelombang[dq[0]], mulai = i - k + 1; simpan jika maks < terbaik.'],
  starter: R`"""Rekomendasi jam berangkat berdasarkan prakiraan gelombang."""
from collections import deque


def jendela_teraman(gelombang, k):
    """(indeks_mulai, maks) dengan maks terkecil, atau None."""
    return None
`,
  ref: R`"""Rekomendasi jam berangkat berdasarkan prakiraan gelombang."""
from collections import deque


def jendela_teraman(gelombang, k):
    """(indeks_mulai, maks) dengan maks terkecil, atau None."""
    if k <= 0 or k > len(gelombang):
        return None
    dq = deque()
    terbaik = None
    for i, nilai in enumerate(gelombang):
        while dq and gelombang[dq[-1]] <= nilai:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            maks = gelombang[dq[0]]
            if terbaik is None or maks < terbaik[1]:
                terbaik = (i - k + 1, maks)
    return terbaik
`,
  tests: R`
G = [1.2, 2.5, 0.8, 0.9, 1.1, 3.0, 0.7, 0.6, 1.0, 2.2]

@test("Jendela 3 jam")
def _():
    assert jendela_teraman(G, 3) == (6, 1.0), jendela_teraman(G, 3)

@test("Jendela 2 jam")
def _():
    assert jendela_teraman(G, 2) == (6, 0.7), jendela_teraman(G, 2)

@test("Seri -> indeks paling awal")
def _():
    assert jendela_teraman([1, 1, 1, 1], 2) == (0, 1)

@test("k tidak sah")
def _():
    assert jendela_teraman(G, 0) is None and jendela_teraman(G, 11) is None
    assert jendela_teraman(G, 10) == (0, 3.0)

@test("300.000 jam data (harus O(n))")
def _():
    import time
    n = 300000
    data = [((i * 7919) % 1000) / 100 for i in range(n)]
    data[123456:123456 + 50] = [0.1] * 50
    t0 = time.perf_counter()
    h = jendela_teraman(data, 50)
    dt = time.perf_counter() - t0
    assert h == (123456, 0.1), h
    assert dt < 6, f"terlalu lambat: {dt:.1f} detik"
`,
}));

C.push(kisah({
  id: 'np-6-rute', lang: 'python', track: 'sim', kesulitan: 4, minutes: 40,
  title: 'Rute antar pulau paling hemat',
  cerita: {
    kisah: 'pelabuhan', bab: 6, gaya: 'game',
    pembuka: 'Kapal logistik pemerintah harus mengantar bantuan dari Sibolga ke pulau-pulau terluar. Setiap jalur laut punya biaya bahan bakar berbeda, dan beberapa pelabuhan sedang ditutup karena cuaca.\n\nPak Tigor butuh rute dengan biaya termurah. Jika ada beberapa rute sama murah, pilih yang singgahnya lebih sedikit; masih seri, pilih yang urutan nama pelabuhannya paling awal menurut abjad.',
    penutup: 'Bantuan sampai di pulau terluar sehari lebih cepat dari jadwal, dan anggaran bahan bakar tersisa 18%. Kamu baru saja mengimplementasikan Dijkstra dengan tie-breaking — persis seperti di sistem navigasi sungguhan.',
  },
  kasus: 'Dijkstra pada graf tak berarah dengan simpul terlarang dan tie-break bertingkat.',
  brief: [
    '[[rute_termurah(jalur, asal, tujuan, tutup=())]]: [[jalur]] = list [[(a, b, biaya)]] dua arah. Pelabuhan di [[tutup]] tidak boleh disinggahi (termasuk asal/tujuan → tidak ada rute).',
    'Kembalikan [[(biaya_total, [asal, ..., tujuan])]]. Prioritas: biaya terkecil → jumlah singgah (panjang rute) terkecil → list nama paling awal secara leksikografis. Tidak ada rute → [[(None, [])]].',
    'Graf uji berisi 1.500 pelabuhan, jadi gunakan antrean prioritas (heapq).',
  ],
  konsep: ['Dijkstra: selalu perluas simpul dengan jarak sementara terkecil (heap).', 'Tie-break bertingkat bisa dibawa langsung di kunci heap: [[(biaya, panjang, rute)]] — perbandingan tuple Python melakukannya untukmu.', 'Lewati entri heap usang dengan mengecek himpunan simpul yang sudah final.'],
  standar: ['O((V + E) log V)', 'Tie-break tepat', 'Simpul tertutup dihormati'],
  hints: ['Bangun graf: dict nama -> list (tetangga, biaya), tambahkan dua arah.', 'heap = [(0, 1, [asal])]; selesai = set(). Pop; jika node di selesai: lanjut; tandai; jika node == tujuan: kembalikan.', 'Push (biaya + w, panjang + 1, rute + [tetangga]) untuk tetangga yang tidak tutup & belum selesai.'],
  starter: R`"""Perencana rute logistik antar pulau."""
import heapq


def rute_termurah(jalur, asal, tujuan, tutup=()):
    """(biaya_total, rute) atau (None, [])."""
    return (None, [])
`,
  ref: R`"""Perencana rute logistik antar pulau."""
import heapq


def rute_termurah(jalur, asal, tujuan, tutup=()):
    """(biaya_total, rute) atau (None, [])."""
    tertutup = set(tutup)
    if asal in tertutup or tujuan in tertutup:
        return (None, [])
    graf = {}
    for a, b, biaya in jalur:
        graf.setdefault(a, []).append((b, biaya))
        graf.setdefault(b, []).append((a, biaya))
    heap = [(0, 1, [asal])]
    selesai = set()
    while heap:
        biaya, panjang, rute = heapq.heappop(heap)
        simpul = rute[-1]
        if simpul in selesai:
            continue
        selesai.add(simpul)
        if simpul == tujuan:
            return (biaya, rute)
        for tetangga, w in graf.get(simpul, []):
            if tetangga in tertutup or tetangga in selesai:
                continue
            heapq.heappush(heap, (biaya + w, panjang + 1, rute + [tetangga]))
    return (None, [])
`,
  tests: R`
J = [
    ("Sibolga", "Nias", 70), ("Sibolga", "Mursala", 20), ("Mursala", "Nias", 45),
    ("Nias", "Pulau Banyak", 60), ("Mursala", "Pulau Banyak", 120),
    ("Nias", "Simeulue", 90), ("Pulau Banyak", "Simeulue", 30),
]

@test("Rute termurah Sibolga -> Simeulue")
def _():
    assert rute_termurah(J, "Sibolga", "Simeulue") == (155, ["Sibolga", "Mursala", "Nias", "Simeulue"]), rute_termurah(J, "Sibolga", "Simeulue")

@test("Pelabuhan ditutup -> memutar")
def _():
    h = rute_termurah(J, "Sibolga", "Simeulue", tutup=("Nias",))
    assert h == (170, ["Sibolga", "Mursala", "Pulau Banyak", "Simeulue"]), h

@test("Biaya sama -> singgah lebih sedikit")
def _():
    j = [("A", "B", 5), ("B", "C", 5), ("A", "C", 10)]
    assert rute_termurah(j, "A", "C") == (10, ["A", "C"])

@test("Biaya & singgah sama -> abjad")
def _():
    j = [("A", "Y", 5), ("Y", "D", 5), ("A", "B", 5), ("B", "D", 5)]
    assert rute_termurah(j, "A", "D") == (10, ["A", "B", "D"])

@test("Tidak ada rute / tujuan tutup / asal = tujuan")
def _():
    assert rute_termurah(J, "Sibolga", "Bali") == (None, [])
    assert rute_termurah(J, "Sibolga", "Nias", tutup=["Nias"]) == (None, [])
    assert rute_termurah(J, "Nias", "Nias") == (0, ["Nias"])

@test("1.500 pelabuhan")
def _():
    n = 1500
    j = [(f"P{i}", f"P{i + 1}", 3) for i in range(n - 1)] + [(f"P{i}", f"P{i * 7 % n}", 50) for i in range(n)]
    biaya, rute = rute_termurah(j, "P0", f"P{n - 1}")
    assert rute[0] == "P0" and rute[-1] == f"P{n - 1}" and biaya <= 3 * (n - 1)
`,
}));

export default C;
