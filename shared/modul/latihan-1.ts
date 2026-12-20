/** Latihan tambahan Level 1 (Pemula). */
import { LINT, R } from './bantu.ts';
import type { Pelajaran } from './tipe.ts';

export const TAMBAH_FONDASI: Pelajaran[] = [
  {
    id: 'mp-105-string', minutes: 15,
    title: 'Olah teks: membersihkan & memformat',
    kasus: 'Data hasil entri lapangan penuh spasi berlebih dan huruf yang tidak konsisten. Laporan juga butuh angka rupiah dan kode wilayah dengan format baku.',
    brief: ['`rapikan_nama(teks)`: buang spasi di awal/akhir, gabungkan spasi ganda jadi satu, dan jadikan huruf awal tiap kata kapital. `"  budi   SANTOSO "` → `"Budi Santoso"`.', '`format_rupiah(n)`: `1234567` → `"Rp1.234.567"`, `-2500` → `"-Rp2.500"`, `1999.6` → `"Rp2.000"` (bulatkan).', '`kode_wilayah(prov, kab, kec)`: `(12, 73, 10)` → `"1273010"` (2 + 2 + 3 digit dengan nol di depan).', '`hanya_kecamatan(daftar)`: ambil teks yang diawali `"KEC-"`, memakai `startswith`.'],
    hints: ['[[" ".join(teks.split()).title()]]', 'Pemisah ribuan: [[f"{angka:,}".replace(",", ".")]]', 'Lebar tetap: [[f"{prov:02d}{kab:02d}{kec:03d}"]]'],
    materi: [
      { t: 'p', teks: 'String di Python tidak bisa diubah (*immutable*): setiap method seperti `strip()`, `lower()`, atau `replace()` mengembalikan string **baru**. Karena itu method bisa dirangkai: `teks.strip().lower()`.' },
      { t: 'tabel', kolom: ['Metode', 'Contoh', 'Hasil'], baris: [['`strip()`', '`"  a b  ".strip()`', '`"a b"`'], ['`split()` tanpa argument', '`"a   b".split()`', '`["a", "b"]` (spasi ganda hilang)'], ['`title()`', '`"budi santoso".title()`', '`"Budi Santoso"`'], ['`zfill(n)`', '`"7".zfill(3)`', '`"007"`'], ['`startswith(x)`', '`"KEC-01".startswith("KEC")`', '`True`']] },
      { t: 'kode', judul: 'Format spec di f-string', kode: R`harga = 1234567.891
print(f"{harga:,.2f}")
print(f"{0.4567:.1%}")
print(f"{42:05d}")
print(f"{'kiri':<10}|{'kanan':>10}")`, catatan: 'Setelah titik dua: `,` = pemisah ribuan, `.2f` = 2 desimal, `%` = persen, `05d` = lebar 5 diisi nol, `<`/`>` = rata kiri/kanan.' },
      { t: 'pep8', aturan: ['startswith', 'kutip'], teks: 'Cek awalan dengan `startswith`, bukan dengan memotong string. Selain lebih mudah dibaca, `startswith` tidak salah bila panjang awalan berubah. Untuk tanda kutip, pilih satu gaya dan konsisten.', buruk: R`if kode[:4] == "KEC-":
    ...`, baik: R`if kode.startswith("KEC-"):
    ...` },
    ],
    starter: R`def rapikan_nama(teks):
    return teks.strip().capitalize()


def format_rupiah(n):
    return "Rp" + str(n)


def kode_wilayah(prov, kab, kec):
    return str(prov) + str(kab) + str(kec)


def hanya_kecamatan(daftar):
    return [d for d in daftar if d[:4] == "KEC-"]
`,
    ref: R`def rapikan_nama(teks: str) -> str:
    return " ".join(teks.split()).title()


def format_rupiah(n: float) -> str:
    angka = round(n)
    tanda = "-" if angka < 0 else ""
    return f"{tanda}Rp{abs(angka):,}".replace(",", ".")


def kode_wilayah(prov: int, kab: int, kec: int) -> str:
    return f"{prov:02d}{kab:02d}{kec:03d}"


def hanya_kecamatan(daftar: list[str]) -> list[str]:
    return [d for d in daftar if d.startswith("KEC-")]
`,
    tests: R`
@test("Nama dirapikan")
def _():
    assert rapikan_nama("  budi   SANTOSO ") == "Budi Santoso"
    assert rapikan_nama("siti") == "Siti"

@test("Format rupiah")
def _():
    assert format_rupiah(1234567) == "Rp1.234.567"
    assert format_rupiah(-2500) == "-Rp2.500"
    assert format_rupiah(1999.6) == "Rp2.000" and format_rupiah(0) == "Rp0"

@test("Kode wilayah 7 digit")
def _():
    assert kode_wilayah(12, 73, 10) == "1273010" and kode_wilayah(3, 1, 5) == "0301005"

@test("Filter awalan dengan startswith")
def _():
    assert hanya_kecamatan(["KEC-01", "DESA-02", "KEC-77", "KE"]) == ["KEC-01", "KEC-77"]
    assert "startswith" in SRC
` + LINT,
  },
  {
    id: 'mp-106-iterasi', minutes: 18,
    title: 'Iteration idiomatis: enumerate, zip, sorted & dict',
    kasus: 'Kamu menyusun peringkat kinerja petugas dan mengelompokkan dokumen per kecamatan. Tulis dengan idiom Python, bukan gaya index ala bahasa lain.',
    brief: ['`peringkat(nilai)`: dari dict `{nama: skor}` kembalikan list `(peringkat, nama, skor)` urut skor turun, seri diurutkan nama naik. Skor sama mendapat peringkat sama dan peringkat berikutnya dilompati (1, 2, 2, 4).', '`kelompokkan(pasangan)`: list `(kategori, item)` → dict `{kategori: [item, ...]}` dengan urutan item terjaga.', '`pasangkan(kunci, nilai)`: buat dict; lempar `ValueError` bila panjang berbeda.'],
    hints: ['[[sorted(nilai.items(), key=lambda kv: (-kv[1], kv[0]))]]', 'Dengan [[enumerate(urut, start=1)]], peringkat = posisi kecuali skor sama dengan sebelumnya.', '[[dict(zip(kunci, nilai, strict=True))]] otomatis melempar ValueError.'],
    materi: [
      { t: 'p', teks: 'Python punya cara iteration yang lebih ringkas dan aman daripada `for i in range(len(x))`. `enumerate` memberi index dan nilai sekaligus, `zip` berjalan paralel atas beberapa urutan, dan `sorted(..., key=...)` mengurutkan berdasarkan kunci apa pun.' },
      { t: 'kode', judul: 'Idiom yang sering dipakai', kode: R`for i, nama in enumerate(petugas, start=1):
    print(i, nama)

for nama, skor in zip(petugas, skor_akhir, strict=True):
    print(nama, skor)

urut = sorted(data, key=lambda d: (-d["skor"], d["nama"]))
indeks = {kode: nama for kode, nama in pasangan}
hitung = {}
for kata in teks.split():
    hitung[kata] = hitung.get(kata, 0) + 1` },
      { t: 'info', teks: '`collections.defaultdict(list)` dan `dict.setdefault(k, [])` menghindari pengecekan `if k not in d`. Untuk menghitung, `collections.Counter` lebih ringkas lagi.' },
      { t: 'pep8', aturan: ['urutan_kosong', 'lambda'], teks: 'Gunakan sifat "urutan kosong bernilai False" alih-alih `len(...) == 0`. Lambda boleh dipakai langsung sebagai argument `key=`, tetapi jangan disimpan ke nama variable; tulis `def` biasa.', buruk: R`kunci_urut = lambda d: d["skor"]
if len(daftar) == 0:
    return []`, baik: R`def kunci_urut(d):
    return d["skor"]


if not daftar:
    return []` },
    ],
    starter: R`def peringkat(nilai):
    hasil = []
    nama = list(nilai.keys())
    for i in range(len(nama)):
        hasil.append((i + 1, nama[i], nilai[nama[i]]))
    return hasil


def kelompokkan(pasangan):
    return dict(pasangan)


def pasangkan(kunci, nilai):
    return dict(zip(kunci, nilai))
`,
    ref: R`from collections import defaultdict


def peringkat(nilai: dict[str, float]) -> list[tuple[int, str, float]]:
    urut = sorted(nilai.items(), key=lambda kv: (-kv[1], kv[0]))
    hasil = []
    for posisi, (nama, skor) in enumerate(urut, start=1):
        if hasil and hasil[-1][2] == skor:
            posisi = hasil[-1][0]
        hasil.append((posisi, nama, skor))
    return hasil


def kelompokkan(pasangan: list[tuple[str, str]]) -> dict[str, list[str]]:
    hasil = defaultdict(list)
    for kategori, item in pasangan:
        hasil[kategori].append(item)
    return dict(hasil)


def pasangkan(kunci: list, nilai: list) -> dict:
    return dict(zip(kunci, nilai, strict=True))
`,
    tests: R`
@test("Peringkat kompetisi (1, 2, 2, 4)")
def _():
    got = peringkat({"Rina": 88, "Ani": 92, "Budi": 88, "Dedi": 70})
    assert got == [(1, "Ani", 92), (2, "Budi", 88), (2, "Rina", 88), (4, "Dedi", 70)], got
    assert peringkat({}) == []

@test("Kelompokkan menjaga urutan")
def _():
    got = kelompokkan([("Sibolga Kota", "D1"), ("Sibolga Utara", "D2"), ("Sibolga Kota", "D3")])
    assert got == {"Sibolga Kota": ["D1", "D3"], "Sibolga Utara": ["D2"]}
    assert type(got) is dict

@test("Pasangkan menolak panjang berbeda")
def _():
    assert pasangkan(["a", "b"], [1, 2]) == {"a": 1, "b": 2}
    try:
        pasangkan(["a", "b"], [1])
    except ValueError:
        return
    raise AssertionError("harus ValueError")
` + LINT,
  },
  {
    id: 'mp-107-rapikan', minutes: 15,
    title: 'Latihan PEP 8: rapikan kode warisan',
    kasus: 'Kamu mewarisi skrip penilaian dari rekan. Hasilnya benar, tetapi gayanya melanggar banyak aturan PEP 8 dan menyimpan bug tersembunyi. Rapikan tanpa mengubah perilakunya.',
    brief: ['Ganti nama function `HitungRataRata` menjadi `hitung_rata_rata`; function lain tetap namanya.', '`hitung_rata_rata(data)` mengembalikan `None` untuk data kosong atau `None`.', '`status_lulus(nilai, batas=60)` mengembalikan `False` bila nilai tidak bisa diubah ke angka; tangkap hanya `TypeError` dan `ValueError`.', 'Lulus bila semua test perilaku lulus **dan** lint bersih. Lihat catatan kualitas kode di panel hasil: setiap catatan kini menunjuk nomor aturan PEP 8-nya.'],
    hints: ['Jalankan test dulu, lalu perbaiki catatan lint satu per satu dari atas.', '[[if not data:]] menangani [[None]] dan list kosong sekaligus.', '[[except (TypeError, ValueError):]]'],
    materi: [
      { t: 'p', teks: 'Linter seperti **pycodestyle**, **pyflakes**, dan **ruff** memeriksa gaya penulisan secara otomatis. Setiap catatan punya kode: huruf menunjukkan pemeriksa (E/W = pycodestyle, F = pyflakes, N = pep8-naming, B = flake8-bugbear) dan angka menunjukkan aturannya.' },
      { t: 'tabel', kolom: ['Pelanggaran di kode warisan', 'Kode lint', 'Aturan'], baris: [['`import math, statistics`', 'E401, F401', 'PEP 8 §3.7 Imports; pyflakes'], ['Tidak ada 2 baris kosong antar function', 'E302', 'PEP 8 §3.5 Blank Lines'], ['`def HitungRataRata`, variable `Total`', 'N802, N806', 'PEP 8 §8.3.8 Function and Variable Names'], ['`data == None`', 'E711', 'PEP 8 §9 Programming Recommendations'], ['`except:` kosong', 'E722', 'PEP 8 §9 Programming Recommendations'], ['`== True`', 'E712', 'PEP 8 §9 Programming Recommendations'], ['spasi di akhir baris', 'W291', 'PEP 8 §5.2 Other Recommendations']] },
      { t: 'pep8', aturan: ['impor_terpisah', 'baris_kosong', 'pembanding_none', 'bare_except', 'pembanding_bool', 'spasi_akhir'], teks: 'Rujukan lengkap untuk setiap pelanggaran di tabel. Kebiasaan yang baik: aktifkan *format on save* (Black/ruff format) dan linter di editor, sehingga sebagian besar aturan ini terpenuhi otomatis.' },
      { t: 'info', teks: 'Bare `except:` di kode warisan ini menyembunyikan bug: penekanan Ctrl+C (`KeyboardInterrupt`) pun ikut tertangkap dan dianggap "tidak lulus". Merapikan gaya sering kali sekaligus memperbaiki bug.' },
    ],
    starter: R`import math, statistics
def HitungRataRata(data):
    if data == None or len(data) == 0:
        return None
    Total = sum(data)
    return Total / len(data)
def status_lulus(nilai, batas=60):
    try:
        return float(nilai) >= batas
    except:
        return False
def jumlah_lulus(daftar):
    hasil = 0
    for n in daftar:
        if status_lulus(n) == True:
            hasil += 1
    return hasil
`,
    ref: R`def hitung_rata_rata(data: list[float] | None) -> float | None:
    if not data:
        return None
    total = sum(data)
    return total / len(data)


def status_lulus(nilai, batas: float = 60) -> bool:
    try:
        return float(nilai) >= batas
    except (TypeError, ValueError):
        return False


def jumlah_lulus(daftar: list) -> int:
    return sum(1 for n in daftar if status_lulus(n))
`,
    tests: R`
@test("Rata-rata & kasus kosong")
def _():
    assert close(hitung_rata_rata([70, 80, 90]), 80.0)
    assert hitung_rata_rata([]) is None and hitung_rata_rata(None) is None

@test("Status lulus menangani masukan aneh")
def _():
    assert status_lulus(75) and status_lulus("60") and not status_lulus(59.9)
    assert not status_lulus("abc") and not status_lulus(None)

@test("Jumlah lulus")
def _():
    assert jumlah_lulus([90, "70", "x", None, 40, 60]) == 3

@test("Tidak ada bare except")
def _():
    import ast
    tangkap = [n for n in ast.walk(ast.parse(SRC)) if isinstance(n, ast.ExceptHandler)]
    assert tangkap and all(n.type is not None for n in tangkap)
` + LINT,
  },
  {
    id: 'mp-108-kelas', minutes: 22,
    title: 'Kelas, dataclass & property',
    kasus: 'Untuk memantau pencacahan, setiap petugas punya target dokumen. Modelkan petugas dan dokumennya sebagai object agar logika progres tidak tercecer di banyak function.',
    brief: ['`@dataclass` `Dokumen` dengan field `kode: str` dan `status: str = "belum"`.', 'Kelas `Petugas(nama, target)`: lempar `ValueError` bila `target <= 0`; atribut `dokumen` berupa list kosong.', 'Method `tambah(dok)` menambah dokumen; `jumlah_selesai()` menghitung dokumen berstatus `"selesai"`.', 'Property `progres` = `jumlah_selesai() / target` (float, read-only).', '`repr(p)` → `"Petugas(\'Ani\', 1/10)"`.'],
    hints: ['[[from dataclasses import dataclass]]', '[[@property]] di atas [[def progres(self):]]', 'Di [[__repr__]] pakai [[{self.nama!r}]] agar kutipnya ikut.'],
    materi: [
      { t: 'p', teks: 'Kelas mengikat **data** (atribut) dan **perilaku** (method). `@dataclass` membuat `__init__`, `__repr__`, dan `__eq__` otomatis dari anotasi field, cocok untuk object yang terutama membawa data.' },
      { t: 'kode', judul: 'Kelas biasa vs dataclass', kode: R`from dataclasses import dataclass, field


@dataclass
class Rumah:
    kode: str
    anggota: list[str] = field(default_factory=list)


class Wilayah:
    def __init__(self, nama: str):
        self.nama = nama
        self._rumah: list[Rumah] = []

    @property
    def jumlah(self) -> int:
        return len(self._rumah)`, catatan: 'Untuk field list/dict di dataclass gunakan `field(default_factory=list)`, alasannya sama dengan larangan default mutable pada function.' },
      { t: 'poin', item: ['`@property` membuat method diakses seperti atribut (`p.progres`, bukan `p.progres()`), dan tanpa setter ia read-only.', '`__repr__` sebaiknya menghasilkan teks yang membantu debugging; `!r` di f-string memakai `repr()` dari nilainya.', 'Awalan garis bawah (`_rumah`) menandakan atribut internal.'] },
      { t: 'pep8', aturan: ['nama_kelas', 'docstring'], teks: 'Nama kelas CapWords, method dan atribut snake_case. Tulis docstring singkat untuk kelas dan method publik agar `help(Petugas)` informatif.', buruk: R`class petugas_lapangan:
    def JumlahSelesai(self):
        ...`, baik: R`class PetugasLapangan:
    """Petugas pencacahan beserta dokumennya."""

    def jumlah_selesai(self):
        ...` },
    ],
    starter: R`class Petugas:
    def __init__(self, nama, target):
        self.nama = nama
        self.target = target

    def progres(self):
        return 0
`,
    ref: R`from dataclasses import dataclass


@dataclass
class Dokumen:
    kode: str
    status: str = "belum"


class Petugas:
    """Petugas pencacahan dengan target dokumen."""

    def __init__(self, nama: str, target: int):
        if target <= 0:
            raise ValueError(f"target harus positif, didapat {target}")
        self.nama = nama
        self.target = target
        self.dokumen: list[Dokumen] = []

    def tambah(self, dok: Dokumen) -> None:
        self.dokumen.append(dok)

    def jumlah_selesai(self) -> int:
        return sum(1 for d in self.dokumen if d.status == "selesai")

    @property
    def progres(self) -> float:
        return self.jumlah_selesai() / self.target

    def __repr__(self) -> str:
        return f"Petugas({self.nama!r}, {self.jumlah_selesai()}/{self.target})"
`,
    tests: R`
import dataclasses

@test("Dokumen adalah dataclass dengan default")
def _():
    d = Dokumen("A01")
    assert dataclasses.is_dataclass(d) and d.status == "belum" and Dokumen("A01") == d

@test("Petugas, progres & repr")
def _():
    p = Petugas("Ani", 10)
    p.tambah(Dokumen("A01", "selesai"))
    p.tambah(Dokumen("A02"))
    assert p.jumlah_selesai() == 1 and close(p.progres, 0.1)
    assert repr(p) == "Petugas('Ani', 1/10)", repr(p)
    q = Petugas("Budi", 3)
    assert q.dokumen == [] and p.dokumen is not q.dokumen

@test("progres read-only & validasi target")
def _():
    p = Petugas("Ani", 4)
    try:
        p.progres = 1
    except AttributeError:
        pass
    else:
        raise AssertionError("progres harus property tanpa setter")
    try:
        Petugas("X", 0)
    except ValueError:
        return
    raise AssertionError("target 0 harus ValueError")
` + LINT,
  },
];
