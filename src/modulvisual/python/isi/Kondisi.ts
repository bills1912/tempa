import type { Langkah, Skenario } from '../../Panggung';

export type Timbang = { kiri: string; kanan: string; op: string; hasil?: boolean; miring: number };
export type Lampu = { label: string; nilai?: boolean; lewat?: boolean };
export type Gerbang = { op: 'and' | 'or' | 'not'; a: Lampu; b?: Lampu; hasil?: boolean };
export type Cabang = { label: string; hasil?: boolean | null; tujuan: string };
export type Rel = { cabang: Cabang[]; bola: { nilai: string; tipe: string }; di: number; masuk?: boolean; judul?: string };
export type S = { timbang?: Timbang; gerbang?: Gerbang; rel?: Rel; out: string[]; daftar?: { isi: string[]; cari: string; ketemu?: number } };


function skBanding(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Operator perbandingan menimbang dua nilai: `==`, `!=`, `<`, `>`, `<=`, `>=`. Hasilnya selalu **bool**.', s: { timbang: { kiri: '7', kanan: '5', op: '>', miring: 0 }, out: [] } },
    { baris: [1], kata: '`7 > 5` → timbangan miring ke kiri, koin jatuh: **True**.', efek: 'percik', s: { timbang: { kiri: '7', kanan: '5', op: '>', miring: 1, hasil: true }, out: ['True'] } },
    { baris: [2], kata: '`==` membandingkan **nilai**, bukan menyimpan. Satu `=` untuk assignment, dua `==` untuk bertanya "samakah?".', mood: 'mikir', s: { timbang: { kiri: '3', kanan: '3.0', op: '==', miring: 0, hasil: true }, out: ['True', 'True'] } },
    { baris: [3], kata: 'String dibandingkan per huruf (urutan kamus): `"apel" < "jeruk"` True karena a sebelum j. Huruf besar dan kecil dianggap berbeda.', s: { timbang: { kiri: '"apel"', kanan: '"jeruk"', op: '<', miring: -1, hasil: true }, out: ['True', 'True', 'True'] } },
    { baris: [4], kata: 'Python boleh **berantai**: `0 <= nilai <= 100` sama dengan `0 <= nilai and nilai <= 100`.', mood: 'bangga', efek: 'sukses', s: { timbang: { kiri: '0', kanan: '100', op: '≤ 85 ≤', miring: 0, hasil: true }, out: ['True', 'True', 'True', 'True'] } },
  ];
  return { id: 'banding', nama: 'perbandingan & bool', kode: `print(7 > 5)
print(3 == 3.0)
print("apel" < "jeruk")
print(0 <= 85 <= 100)`, langkah: L };
}

function skLogika(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '`and` True hanya bila **kedua** sisi True.', s: { gerbang: { op: 'and', a: { label: 'umur >= 17' }, b: { label: 'punya_sim' } }, out: [] } },
    { baris: [3], kata: 'Sisi kiri dicek: `umur >= 17` → True. Karena kiri True, kanan perlu dicek juga.', s: { gerbang: { op: 'and', a: { label: 'umur >= 17', nilai: true }, b: { label: 'punya_sim' } }, out: [] } },
    { baris: [3], kata: '`punya_sim` False → hasil `and` **False**.', efek: 'percik', s: { gerbang: { op: 'and', a: { label: 'umur >= 17', nilai: true }, b: { label: 'punya_sim', nilai: false }, hasil: false }, out: ['False'] } },
    { baris: [4], kata: '`or` cukup satu True. Di sini kiri sudah True, jadi **kanan tidak dihitung sama sekali** (short-circuit).', mood: 'kaget', efek: 'percik', s: { gerbang: { op: 'or', a: { label: 'hari == "Sabtu"', nilai: true }, b: { label: 'libur_nasional', lewat: true }, hasil: true }, out: ['False', 'True'] } },
    { baris: [5], kata: '`not` membalik: True jadi False, False jadi True.', s: { gerbang: { op: 'not', a: { label: 'hujan', nilai: false }, hasil: true }, out: ['False', 'True', 'True'] } },
    { baris: [6], kata: '`in` memeriksa keanggotaan: apakah `"kopi"` ada di daftar menu? Kaca pembesar menyisir dari kiri.', mood: 'bangga', efek: 'sukses', s: { gerbang: { op: 'not', a: { label: 'hujan', nilai: false }, hasil: true }, daftar: { isi: ['"teh"', '"susu"', '"kopi"', '"jus"'], cari: '"kopi"', ketemu: 2 }, out: ['False', 'True', 'True', 'True'] } },
  ];
  return { id: 'logika', nama: 'and, or, not, in', kode: `umur, punya_sim = 18, False
hari, hujan = "Sabtu", False
print(umur >= 17 and punya_sim)
print(hari == "Sabtu" or libur_nasional)  # kanan tidak dievaluasi
print(not hujan)
print("kopi" in ["teh", "susu", "kopi", "jus"])`, langkah: L };
}

function skIf(): Skenario<S> {
  const cab = (h: (boolean | null | undefined)[]): Cabang[] => [
    { label: 'nilai >= 85', hasil: h[0], tujuan: '"A"' }, { label: 'nilai >= 70', hasil: h[1], tujuan: '"B"' }, { label: 'nilai >= 55', hasil: h[2], tujuan: '"C"' }, { label: 'else', hasil: h[3], tujuan: '"D"' },
  ];
  const b = { nilai: '72', tipe: 'int' };
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Lori membawa nilai 72 di atas rel. Setiap pos adalah satu kondisi: `if`, lalu `elif`, terakhir `else`.', s: { rel: { cabang: cab([]), bola: b, di: -1 }, out: [] } },
    { baris: [2], kata: 'Pos `if nilai >= 85`: 72 tidak memenuhi → False, lori lanjut lurus.', mood: 'mikir', s: { rel: { cabang: cab([false]), bola: b, di: 0 }, out: [] } },
    { baris: [4], kata: 'Pos `elif nilai >= 70`: **True!** Wesel berbelok.', efek: 'percik', s: { rel: { cabang: cab([false, true]), bola: b, di: 1 }, out: [] } },
    { baris: [5], kata: 'Lori masuk cabang B dan menjalankan body-nya. **Pos berikutnya tidak dicek sama sekali**: hanya satu cabang yang jalan.', mood: 'bangga', efek: 'sukses', s: { rel: { cabang: cab([false, true, null, null]), bola: b, di: 1, masuk: true }, out: ['B'] } },
    { baris: [8, 9], kata: 'Karena itu urutan penting: taruh syarat paling ketat di atas. Bila `>= 55` ditaruh pertama, nilai 90 pun akan dapat C. `else` menangkap semua sisanya.', mood: 'jelas', s: { rel: { cabang: cab([]), bola: { nilai: '40', tipe: 'int' }, di: 3, masuk: true }, out: ['B'] } },
  ];
  return { id: 'if', nama: 'if, elif, else', kode: `nilai = 72
if nilai >= 85:
    huruf = "A"
elif nilai >= 70:
    huruf = "B"
elif nilai >= 55:
    huruf = "C"
else:
    huruf = "D"
print(huruf)`, langkah: L };
}

function skEkspresi(): Skenario<S> {
  const cab = (h: (boolean | null | undefined)[]): Cabang[] => [
    { label: 'not data', hasil: h[0], tujuan: 'return 0' }, { label: 'min(data) < 0', hasil: h[1], tujuan: 'raise' }, { label: '(lanjut)', hasil: h[2], tujuan: 'hitung' },
  ];
  const L: Langkah<S>[] = [
    { baris: [1], kata: '*Conditional expression* memilih nilai dalam satu baris: `A if syarat else B`.', s: { timbang: { kiri: '8', kanan: '2', op: '% 2 ==', miring: 0, hasil: true }, out: [] } },
    { baris: [1, 2], kata: '`8 % 2 == 0` True → yang dipakai sisi kiri, `"genap"`.', efek: 'percik', s: { timbang: { kiri: '8', kanan: '0', op: '% 2 ==', miring: 0, hasil: true }, out: ['genap'] } },
    { baris: [4, 5, 6], kata: '**Guard clause**: kasus yang tidak valid ditolak di awal dengan `return` cepat. Kode utama tidak perlu bersarang dalam banyak `if`.', mood: 'mikir', s: { rel: { judul: 'guard clause: keluar lebih awal', cabang: cab([]), bola: { nilai: '[]', tipe: 'list' }, di: -1 }, out: ['genap'] } },
    { baris: [5, 6], kata: 'Data kosong? Langsung keluar lewat pintu pertama.', efek: 'percik', s: { rel: { judul: 'guard clause: keluar lebih awal', cabang: cab([true]), bola: { nilai: '[]', tipe: 'list' }, di: 0, masuk: true }, out: ['genap', '0'] } },
    { baris: [9], kata: 'Data normal melewati semua penjaga dan sampai di bagian utama. Struktur ini lebih **datar** dan mudah dibaca.', mood: 'bangga', efek: 'sukses', s: { rel: { judul: 'guard clause: keluar lebih awal', cabang: cab([false, false, true]), bola: { nilai: '[3,4]', tipe: 'list' }, di: 2, masuk: true }, out: ['genap', '0', '3.5'] } },
  ];
  return { id: 'ekspresi', nama: 'ekspresi & guard', kode: `jenis = "genap" if 8 % 2 == 0 else "ganjil"
print(jenis)

def rata(data):
    if not data:
        return 0
    if min(data) < 0:
        raise ValueError("ada angka negatif")
    return sum(data) / len(data)`, langkah: L };
}

function skMatch(): Skenario<S> {
  const cab = (h: (boolean | null | undefined)[]): Cabang[] => [
    { label: '"GET"', hasil: h[0], tujuan: 'ambil' }, { label: '"POST" | "PUT"', hasil: h[1], tujuan: 'simpan' }, { label: '"DELETE"', hasil: h[2], tujuan: 'hapus' }, { label: '_', hasil: h[3], tujuan: 'tidak dikenal' },
  ];
  const b = { nilai: '"PUT"', tipe: 'str' };
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '`match` mencocokkan satu nilai dengan beberapa **pattern** berurutan, seperti mesin sortir paket.', s: { rel: { cabang: cab([]), bola: b, di: -1 }, out: [] } },
    { baris: [3], kata: '`case "GET"` tidak cocok.', mood: 'mikir', s: { rel: { cabang: cab([false]), bola: b, di: 0 }, out: [] } },
    { baris: [5, 6], kata: '`case "POST" | "PUT"`: tanda `|` berarti "atau". `"PUT"` cocok!', efek: 'percik', s: { rel: { cabang: cab([false, true]), bola: b, di: 1, masuk: true }, out: ['simpan'] } },
    { baris: [9, 10], kata: '`case _` adalah wildcard: cocok dengan apa saja, jadi selalu ditaruh **paling akhir** sebagai cadangan.', mood: 'bangga', efek: 'sukses', s: { rel: { cabang: cab([false, false, false, true]), bola: { nilai: '"PATCH"', tipe: 'str' }, di: 3, masuk: true }, out: ['simpan', 'tidak dikenal'] } },
  ];
  return { id: 'match', nama: 'match / case', kode: `metode = "PUT"
match metode:
    case "GET":
        print("ambil")
    case "POST" | "PUT":
        print("simpan")
    case "DELETE":
        print("hapus")
    case _:
        print("tidak dikenal")`, langkah: L };
}

export const DAFTAR = [skBanding(), skLogika(), skIf(), skEkspresi(), skMatch()];
