import type { Langkah, Skenario } from '../../Panggung';

export type Gerbong = { id: string; nilai: string; tipe?: string; st?: 'pilih' | 'redup' | 'baru' };
export type Loker = { kunci: string; nilai: string; st?: 'cari' | 'baru' | 'ubah' };
export type S = {
  gerbong?: Gerbong[]; nama?: string; jendela?: { dari: number; sampai: number; langkah?: number }; tinggi?: boolean;
  kapsul?: { isi: string[]; tolak?: boolean };
  resleting?: { kiri: string[]; kanan: string[]; n: number; judul: string; nomor?: boolean };
  loker?: Loker[]; sinar?: string; hilang?: boolean;
  gelembung?: { a: string[]; b?: string[]; mode?: 'gabung' | 'irisan' | 'selisih'; dup?: string };
  rantai?: { teks: string; method?: string }[];
  out: string[];
};

export const G = (id: string, nilai: string, st?: Gerbong['st'], tipe = 'str'): Gerbong => ({ id, nilai, st, tipe });

function skList(): Skenario<S> {
  const a = G('a', '"apel"'), b = G('b', '"mangga"'), c = G('c', '"jeruk"'), d = G('d', '"kiwi"');
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'list = kereta gerbong berurutan. Setiap gerbong punya **index** mulai dari **0**, dan index negatif dari belakang (-1 = terakhir).', s: { gerbong: [a, b, c], nama: 'buah', out: [] } },
    { baris: [2], kata: '`buah[0]` mengambil gerbong pertama, `buah[-1]` yang terakhir.', efek: 'percik', s: { gerbong: [{ ...a, st: 'pilih' }, b, { ...c, st: 'pilih' }], nama: 'buah', out: ['apel jeruk'] } },
    { baris: [3], kata: '`append` menyambung gerbong baru di **ujung**. list bisa diubah (*mutable*): objeknya sama, isinya bertambah.', efek: 'percik', s: { gerbong: [a, b, c, { ...d, st: 'baru' }], nama: 'buah', out: ['apel jeruk'] } },
    { baris: [4], kata: '`buah[1] = "nanas"` mengganti isi gerbong index 1.', s: { gerbong: [a, { ...G('b2', '"nanas"'), st: 'pilih' }, c, d], nama: 'buah', out: ['apel jeruk'] } },
    { baris: [5], kata: '`pop()` melepas gerbong terakhir dan mengembalikannya. `len(buah)` sekarang 3.', mood: 'kaget', s: { gerbong: [a, G('b2', '"nanas"'), c], nama: 'buah', out: ['apel jeruk', 'kiwi 3'] } },
    { baris: [6], kata: '`buah[5]` tidak ada gerbongnya → `IndexError`. Index terbesar selalu `len - 1`.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { gerbong: [a, G('b2', '"nanas"'), c], nama: 'buah', out: ['apel jeruk', 'kiwi 3', 'IndexError: list index out of range'] } },
  ];
  return { id: 'list', nama: 'list', kode: `buah = ["apel", "mangga", "jeruk"]
print(buah[0], buah[-1])
buah.append("kiwi")
buah[1] = "nanas"
print(buah.pop(), len(buah))
buah[5]  # IndexError`, langkah: L };
}

function skSlice(): Skenario<S> {
  const v = [40, 12, 55, 23, 70, 31];
  const awal = v.map((x, k) => G(`n${k}`, String(x), undefined, 'int'));
  const urut = [...v].map((x, k) => ({ x, k })).sort((p, q) => p.x - q.x).map(({ x, k }) => G(`n${k}`, String(x), undefined, 'int'));
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Enam nilai. Slicing `a[mulai:berhenti]` mengambil potongan: **mulai ikut, berhenti tidak**.', s: { gerbong: awal, nama: 'nilai', tinggi: true, out: [] } },
    { baris: [2], kata: '`nilai[1:4]` → index 1, 2, 3. Bingkai kuning menandainya. Hasilnya **list baru**, aslinya tidak berubah.', efek: 'percik', s: { gerbong: awal.map((g, k) => ({ ...g, st: k >= 1 && k < 4 ? 'pilih' : 'redup' })), nama: 'nilai', tinggi: true, jendela: { dari: 1, sampai: 4 }, out: ['[12, 55, 23]'] } },
    { baris: [3], kata: 'Langkah ketiga = lompatan: `nilai[::2]` ambil setiap gerbong kedua dari awal sampai akhir.', s: { gerbong: awal.map((g, k) => ({ ...g, st: k % 2 === 0 ? 'pilih' : 'redup' })), nama: 'nilai', tinggi: true, jendela: { dari: 0, sampai: 6, langkah: 2 }, out: ['[12, 55, 23]', '[40, 55, 70]'] } },
    { baris: [4], kata: '`nilai[-2:]` = dua terakhir. Bagian yang dikosongkan berarti "dari awal" atau "sampai akhir".', s: { gerbong: awal.map((g, k) => ({ ...g, st: k >= 4 ? 'pilih' : 'redup' })), nama: 'nilai', tinggi: true, jendela: { dari: 4, sampai: 6 }, out: ['[12, 55, 23]', '[40, 55, 70]', '[70, 31]'] } },
    { baris: [5], kata: '`sorted(nilai)` membuat list baru yang terurut: gerbong bertukar tempat dari kecil ke besar.', mood: 'kaget', efek: 'percik', s: { gerbong: urut, nama: 'sorted(nilai)', tinggi: true, out: ['[12, 55, 23]', '[40, 55, 70]', '[70, 31]', '[12, 23, 31, 40, 55, 70]'] } },
    { baris: [6], kata: '`reverse=True` membalik urutan. Bedanya dengan `nilai.sort()`: method itu **mengubah list aslinya** dan mengembalikan `None`.', mood: 'bangga', efek: 'sukses', s: { gerbong: [...urut].reverse(), nama: 'sorted(..., reverse=True)', tinggi: true, out: ['[12, 55, 23]', '[40, 55, 70]', '[70, 31]', '[12, 23, 31, 40, 55, 70]', '[70, 55, 40, 31, 23, 12]'] } },
  ];
  return { id: 'slice', nama: 'slicing & sorting', kode: `nilai = [40, 12, 55, 23, 70, 31]
print(nilai[1:4])
print(nilai[::2])
print(nilai[-2:])
print(sorted(nilai))
print(sorted(nilai, reverse=True))`, langkah: L };
}

function skTuple(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'tuple ditulis dengan kurung biasa. Seperti list ia berurutan dan ber-index, tetapi **tersegel**: tidak bisa diubah (*immutable*).', s: { kapsul: { isi: ['3.59', '98.67'] }, out: [] } },
    { baris: [2], kata: 'Mengganti isi tuple ditolak dengan `TypeError`. Cocok untuk data yang memang satu paket tetap, seperti koordinat.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { kapsul: { isi: ['3.59', '98.67'], tolak: true }, out: ["TypeError: 'tuple' object does not support item assignment"] } },
    { baris: [3, 4], kata: '`enumerate` memasangkan setiap nilai dengan nomor urutnya, seperti memberi nomor antrean.', s: { resleting: { kiri: ['0', '1', '2'], kanan: ['"Ani"', '"Budi"', '"Cici"'], n: 0, judul: 'enumerate(nama)', nomor: true }, out: [] } },
    { baris: [3, 4], kata: 'Setiap putaran menghasilkan tuple `(nomor, nilai)` yang langsung dibongkar ke `i, n`.', efek: 'percik', s: { resleting: { kiri: ['0', '1', '2'], kanan: ['"Ani"', '"Budi"', '"Cici"'], n: 3, judul: 'enumerate(nama)', nomor: true }, out: ['0 Ani', '1 Budi', '2 Cici'] } },
    { baris: [6, 7], kata: '`zip` menggabungkan dua list: elemen yang posisinya sama dipasangkan. Berhenti di list **terpendek**.', s: { resleting: { kiri: ['"Ani"', '"Budi"', '"Cici"'], kanan: ['90', '75', '82'], n: 0, judul: 'zip(nama, skor)' }, out: ['0 Ani', '1 Budi', '2 Cici'] } },
    { baris: [6, 7], kata: 'Hasilnya pasangan `("Ani", 90)`, `("Budi", 75)`, `("Cici", 82)`.', mood: 'bangga', efek: 'sukses', s: { resleting: { kiri: ['"Ani"', '"Budi"', '"Cici"'], kanan: ['90', '75', '82'], n: 3, judul: 'zip(nama, skor)' }, out: ['0 Ani', '1 Budi', '2 Cici', 'Ani 90', 'Budi 75', 'Cici 82'] } },
  ];
  return { id: 'tuple', nama: 'tuple, enumerate, zip', kode: `titik = (3.59, 98.67)
titik[0] = 0  # TypeError
for i, n in enumerate(["Ani", "Budi", "Cici"]):
    print(i, n)

for n, s in zip(["Ani", "Budi", "Cici"], [90, 75, 82]):
    print(n, s)`, langkah: L };
}

function skDict(): Skenario<S> {
  const awal: Loker[] = [{ kunci: '"nama"', nilai: '"Dewi"' }, { kunci: '"kota"', nilai: '"Medan"' }, { kunci: '"umur"', nilai: '21' }];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'dict = lemari loker. Setiap loker diberi label **key** yang unik, isinya **value**.', s: { loker: awal, out: [] } },
    { baris: [2], kata: '`siswa["kota"]`: key di-*hash* menjadi alamat, Python langsung menuju lokernya tanpa memeriksa satu per satu. Karena itu dict sangat cepat.', efek: 'percik', s: { loker: awal.map((l) => (l.kunci === '"kota"' ? { ...l, st: 'cari' } : l)), sinar: '"kota"', out: ['Medan'] } },
    { baris: [3], kata: 'Assign ke key yang **sudah ada** mengganti isinya.', s: { loker: awal.map((l) => (l.kunci === '"umur"' ? { ...l, nilai: '22', st: 'ubah' } : l)), out: ['Medan'] } },
    { baris: [4], kata: 'Assign ke key **baru** membuat loker baru.', efek: 'percik', s: { loker: [...awal.map((l) => (l.kunci === '"umur"' ? { ...l, nilai: '22' } : l)), { kunci: '"hobi"', nilai: '"catur"', st: 'baru' }], out: ['Medan'] } },
    { baris: [5], kata: 'Key yang tidak ada → `KeyError`.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { loker: [...awal.map((l) => (l.kunci === '"umur"' ? { ...l, nilai: '22' } : l)), { kunci: '"hobi"', nilai: '"catur"' }], sinar: '"email"', hilang: true, out: ['Medan', "KeyError: 'email'"] } },
    { baris: [6, 7, 8], kata: '`.get(key, cadangan)` lebih aman: mengembalikan cadangan bila key tidak ada. `.items()` memberi pasangan key-value untuk di-loop.', mood: 'bangga', efek: 'sukses', s: { loker: [...awal.map((l) => (l.kunci === '"umur"' ? { ...l, nilai: '22' } : l)), { kunci: '"hobi"', nilai: '"catur"' }], out: ['Medan', '-', 'nama Dewi', 'kota Medan', 'umur 22', 'hobi catur'] } },
  ];
  return { id: 'dict', nama: 'dict', kode: `siswa = {"nama": "Dewi", "kota": "Medan", "umur": 21}
print(siswa["kota"])
siswa["umur"] = 22
siswa["hobi"] = "catur"
siswa["email"]  # KeyError
print(siswa.get("email", "-"))
for k, v in siswa.items():
    print(k, v)`, langkah: L };
}

function skSet(): Skenario<S> {
  const a = ['"py"', '"sql"', '"r"'], b = ['"sql"', '"js"', '"py"', '"go"'];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'set = kumpulan **tanpa duplikat** dan tanpa urutan. `"py"` yang kedua langsung menyatu dengan yang pertama.', efek: 'percik', s: { gelembung: { a, dup: '"py"' }, out: ["{'py', 'sql', 'r'}"] } },
    { baris: [2, 3], kata: 'Dua set bisa dibandingkan seperti diagram Venn.', s: { gelembung: { a, b }, out: [] } },
    { baris: [3], kata: '`a & b` (irisan) = yang ada di keduanya.', efek: 'percik', s: { gelembung: { a, b, mode: 'irisan' }, out: ["{'py', 'sql'}"] } },
    { baris: [4], kata: '`a | b` (gabungan) = semuanya, tanpa duplikat.', s: { gelembung: { a, b, mode: 'gabung' }, out: ["{'py', 'sql'}", "{'py', 'sql', 'r', 'js', 'go'}"] } },
    { baris: [5], kata: '`a - b` (selisih) = yang hanya ada di `a`.', mood: 'bangga', efek: 'sukses', s: { gelembung: { a, b, mode: 'selisih' }, out: ["{'py', 'sql'}", "{'py', 'sql', 'r', 'js', 'go'}", "{'r'}"] } },
    { baris: [7, 8, 9], kata: 'Method string tidak mengubah teks aslinya (string juga immutable): setiap method mengembalikan **string baru**, jadi bisa dirantai.', mood: 'mikir', s: { rantai: [{ teks: '"  Belajar Python Seru  "' }, { teks: '"Belajar Python Seru"', method: '.strip()' }, { teks: '"belajar python seru"', method: '.lower()' }, { teks: "['belajar', 'python', 'seru']", method: '.split()' }, { teks: '"belajar-python-seru"', method: '"-".join(...)' }], out: ['belajar-python-seru'] } },
  ];
  return { id: 'set', nama: 'set & method teks', kode: `a = {"py", "sql", "r", "py"}
b = {"sql", "js", "py", "go"}
print(a & b)
print(a | b)
print(a - b)

teks = "  Belajar Python Seru  "
kata = teks.strip().lower().split()
print("-".join(kata))`, langkah: L };
}

export const DAFTAR = [skList(), skSlice(), skTuple(), skDict(), skSet()];
