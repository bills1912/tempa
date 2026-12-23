import type { Langkah, Skenario } from '../../Panggung';

export type Param = { nama: string; isi?: string; tipe?: string; cara?: 'posisi' | 'nama' | 'default' };
export type Mesin = { nama: string; params: Param[]; status: 'biru' | 'siap' | 'jalan' | 'selesai'; keluar?: { nilai: string; tipe: string }; lokal?: { nama: string; nilai: string }[]; pecah?: boolean };
export type S = { mesin: Mesin[]; hasil?: { nama: string; nilai: string; tipe: string }; global?: { nama: string; nilai: string; sorot?: boolean }[]; out: string[]; catatan?: string };

export const M = (nama: string, params: Param[], status: Mesin['status'], lain: Partial<Mesin> = {}): Mesin => ({ nama, params, status, ...lain });

function skDef(): Skenario<S> {
  const p = (isi?: string): Param[] => [{ nama: 'nama', isi, tipe: 'str', cara: isi ? 'posisi' : undefined }];
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '`def` **hanya membuat** function: Python menyimpan cetak birunya dengan nama `sapa`. Belum ada yang dicetak.', mood: 'mikir', s: { mesin: [M('sapa', p(), 'biru')], out: [] } },
    { baris: [4], kata: 'Memanggil `sapa("Ani")`: pabrik dibangun dari cetak biru, dan `"Ani"` masuk ke slot parameter `nama`.', efek: 'percik', s: { mesin: [M('sapa', p('"Ani"'), 'siap')], out: [] } },
    { baris: [2], kata: 'Body function dijalankan: roda gigi berputar, `print` mencetak sapaan.', s: { mesin: [M('sapa', p('"Ani"'), 'jalan')], out: ['Halo, Ani!'] } },
    { baris: [5], kata: 'Satu cetak biru bisa dipakai berkali-kali dengan isi berbeda. Itulah gunanya function: **tulis sekali, pakai berulang**.', mood: 'bangga', efek: 'sukses', s: { mesin: [M('sapa', p('"Budi"'), 'jalan')], out: ['Halo, Ani!', 'Halo, Budi!'] } },
  ];
  return { id: 'def', nama: 'def & memanggil', kode: `def sapa(nama):
    print(f"Halo, {nama}!")

sapa("Ani")
sapa("Budi")`, langkah: L };
}

function skParam(): Skenario<S> {
  const ps = (a?: Partial<Param>, b?: Partial<Param>, c?: Partial<Param>): Param[] => [{ nama: 'harga', ...a }, { nama: 'jumlah', ...b }, { nama: 'diskon', ...c }];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Tiga parameter. `diskon=0` punya **nilai default**: boleh tidak diisi saat memanggil.', s: { mesin: [M('total', ps(undefined, undefined, { isi: '0', tipe: 'int', cara: 'default' }), 'siap')], out: [] } },
    { baris: [4], kata: 'Argument **posisi** mengisi slot berurutan: `5000` ke `harga`, `3` ke `jumlah`. `diskon` tetap 0.', efek: 'percik', s: { mesin: [M('total', ps({ isi: '5000', tipe: 'int', cara: 'posisi' }, { isi: '3', tipe: 'int', cara: 'posisi' }, { isi: '0', tipe: 'int', cara: 'default' }), 'jalan')], out: ['15000'] } },
    { baris: [5], kata: 'Argument **keyword** ditulis dengan nama, jadi urutannya bebas: `jumlah=2` langsung ke slot `jumlah`.', mood: 'kaget', efek: 'percik', s: { mesin: [M('total', ps({ isi: '5000', tipe: 'int', cara: 'nama' }, { isi: '2', tipe: 'int', cara: 'nama' }, { isi: '1000', tipe: 'int', cara: 'nama' }), 'jalan')], out: ['15000', '9000'] } },
    { baris: [6], kata: 'Aturannya: argument posisi harus **sebelum** keyword. `total(harga=5000, 2)` ditolak sebagai SyntaxError.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { mesin: [M('total', ps(), 'siap')], out: ['15000', '9000'], catatan: 'positional argument follows keyword argument' } },
    { baris: [1], kata: 'Jangan pakai list/dict sebagai default (`def f(x=[])`): objeknya dibuat sekali dan dipakai bersama semua panggilan. Pakai `None` lalu buat di dalam.', mood: 'mikir', s: { mesin: [M('total', ps(undefined, undefined, { isi: '0', tipe: 'int', cara: 'default' }), 'siap')], out: ['15000', '9000'] } },
  ];
  return { id: 'param', nama: 'parameter & default', kode: `def total(harga, jumlah, diskon=0):
    return harga * jumlah - diskon

print(total(5000, 3))
print(total(jumlah=2, harga=5000, diskon=1000))
# total(harga=5000, 2)  -> SyntaxError`, langkah: L };
}

function skReturn(): Skenario<S> {
  const p = (a?: string): Param[] => [{ nama: 'sisi', isi: a, tipe: 'int', cara: a ? 'posisi' : undefined }];
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '`return` mengirim nilai **kembali** ke tempat function dipanggil, lalu function langsung selesai.', s: { mesin: [M('luas', p(), 'siap')], out: [] } },
    { baris: [4], kata: '`luas(4)`: slot `sisi` diisi 4, body menghitung `4 * 4`.', s: { mesin: [M('luas', p('4'), 'jalan')], out: [] } },
    { baris: [4], kata: 'Hasil 16 keluar lewat `return`, lalu ditangkap nama `kamar`.', mood: 'bangga', efek: 'percik', s: { mesin: [M('luas', p('4'), 'selesai', { keluar: { nilai: '16', tipe: 'int' } })], hasil: { nama: 'kamar', nilai: '16', tipe: 'int' }, out: [] } },
    { baris: [5], kata: 'Karena hasilnya nilai, ia bisa dipakai lagi dalam ekspresi: `kamar * 2`.', s: { mesin: [M('luas', p('4'), 'selesai')], hasil: { nama: 'kamar', nilai: '16', tipe: 'int' }, out: ['32'] } },
    { baris: [7, 8, 10], kata: 'Bandingkan dengan function yang hanya `print`: teksnya tampil, tetapi yang dikembalikan **`None`**. Hasilnya tidak bisa dihitung lagi.', mood: 'kaget', siapa: 'cek', vonis: 'tolak', s: { mesin: [M('cetak_luas', p('4'), 'selesai', { keluar: { nilai: 'None', tipe: 'None' } })], hasil: { nama: 'x', nilai: 'None', tipe: 'None' }, out: ['32', '16'] } },
  ];
  return { id: 'return', nama: 'return vs print', kode: `def luas(sisi):
    return sisi * sisi

kamar = luas(4)
print(kamar * 2)

def cetak_luas(sisi):
    print(sisi * sisi)

x = cetak_luas(4)  # x adalah None`, langkah: L };
}

function skKomposisi(): Skenario<S> {
  const a = (isi?: string): Param[] => [{ nama: 'c', isi, tipe: 'float', cara: isi ? 'posisi' : undefined }];
  const b = (isi?: string): Param[] => [{ nama: 'f', isi, tipe: 'float', cara: isi ? 'posisi' : undefined }];
  const L: Langkah<S>[] = [
    { baris: [1, 5], kata: 'Dua function kecil, masing-masing satu tugas. Function yang baik **pendek dan fokus**.', s: { mesin: [M('ke_f', a(), 'siap'), M('bulatkan', b(), 'siap')], out: [] } },
    { baris: [9], kata: '`bulatkan(ke_f(36.6))` dibaca dari **dalam ke luar**: `ke_f` dijalankan dulu.', efek: 'percik', s: { mesin: [M('ke_f', a('36.6'), 'jalan'), M('bulatkan', b(), 'siap')], out: [] } },
    { baris: [9], kata: 'Hasil `ke_f` (97.88) mengalir menjadi argument `bulatkan`.', mood: 'kaget', s: { mesin: [M('ke_f', a('36.6'), 'selesai', { keluar: { nilai: '97.88', tipe: 'float' } }), M('bulatkan', b('97.88'), 'jalan')], out: [] } },
    { baris: [6, 9], kata: 'Hasil akhir 98. *Docstring* (teks tiga kutip di baris pertama body) menjelaskan apa yang dilakukan function: muncul di `help(ke_f)`.', mood: 'bangga', efek: 'sukses', s: { mesin: [M('ke_f', a('36.6'), 'selesai'), M('bulatkan', b('97.88'), 'selesai', { keluar: { nilai: '98', tipe: 'int' } })], out: ['98'] } },
  ];
  return { id: 'komposisi', nama: 'komposisi & docstring', kode: `def ke_f(c):
    """Celsius ke Fahrenheit."""
    return c * 9 / 5 + 32

def bulatkan(f):
    """Bulatkan ke derajat terdekat."""
    return round(f)

print(bulatkan(ke_f(36.6)))`, langkah: L };
}

function skScope(): Skenario<S> {
  const p = (isi?: string): Param[] => [{ nama: 'angka', isi, tipe: 'list', cara: isi ? 'posisi' : undefined }];
  const L: Langkah<S>[] = [
    { baris: [1], kata: '`batas = 10` dibuat di luar function: **scope global**, bisa dibaca dari mana saja.', s: { mesin: [M('cek', p(), 'siap')], global: [{ nama: 'batas', nilai: '10' }], out: [] } },
    { baris: [8], kata: 'Saat dipanggil, function mendapat **scope lokal** sendiri.', efek: 'percik', s: { mesin: [M('cek', p('[4,9,14]'), 'jalan', { lokal: [] })], global: [{ nama: 'batas', nilai: '10' }], out: [] } },
    { baris: [4, 5], kata: '`kecil` dan `lewat` lahir di dalam scope lokal. `batas` dibaca dari global karena tidak ada di lokal.', mood: 'mikir', s: { mesin: [M('cek', p('[4,9,14]'), 'jalan', { lokal: [{ nama: 'kecil', nilai: '4' }, { nama: 'lewat', nilai: '4' }] })], global: [{ nama: 'batas', nilai: '10', sorot: true }], out: [] } },
    { baris: [6, 8], kata: '`return kecil, lewat` mengembalikan **dua nilai** sekaligus (sebuah tuple), lalu dibongkar ke `a, b`.', efek: 'percik', s: { mesin: [M('cek', p('[4,9,14]'), 'selesai', { lokal: [{ nama: 'kecil', nilai: '4' }, { nama: 'lewat', nilai: '4' }], keluar: { nilai: '(4, 4)', tipe: 'tuple' } })], global: [{ nama: 'batas', nilai: '10' }, { nama: 'a', nilai: '4' }, { nama: 'b', nilai: '4' }], out: [] } },
    { baris: [9, 10], kata: 'Function selesai → scope lokalnya **pecah**. `kecil` sudah tidak ada: mengaksesnya dari luar memberi `NameError`.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { mesin: [M('cek', p('[4,9,14]'), 'selesai', { lokal: [], pecah: true })], global: [{ nama: 'batas', nilai: '10' }, { nama: 'a', nilai: '4' }, { nama: 'b', nilai: '4' }], out: ['4 4', "NameError: name 'kecil' is not defined"] } },
  ];
  return { id: 'scope', nama: 'banyak nilai & scope', kode: `batas = 10

def cek(angka):
    kecil = min(angka)
    lewat = max(angka) - batas
    return kecil, lewat

a, b = cek([4, 9, 14])
print(a, b)
print(kecil)  # NameError`, langkah: L };
}

export const DAFTAR = [skDef(), skParam(), skReturn(), skKomposisi(), skScope()];
