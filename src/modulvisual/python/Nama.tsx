/** Visual voxel: nama adalah papan berbalon yang talinya menunjuk objek (balok di atas alas). Rebinding memindahkan
 * tali, objek tanpa nama diangkut lori garbage collector. f-string = kereta dengan gerbong kosong, konversi = gerbang. */
import type { Langkah, Skenario } from '../Panggung';
import { VisualVoxel, type S } from '../voxel/Voxel';
import { alas, balok, gerbang, gerbong, layar, lokomotif, loriKosong, papanNama, rak, type BarisLayar, type Tipe } from '../voxel/model';
import type { Aktor, EfekAdegan, Gerak, Tali, V3 } from '../voxel/mesin';

const TALI = [0x1f43bf, 0xab2a5c, 0x5d3bb0, 0x0a7088];
const WARNA: Record<string, string> = { str: '#0c7f70', int: '#b06f05', float: '#c2450f' };
const LAYAR = (p: V3, k: number, baris: BarisLayar[], tunda = 0.3): Aktor => ({ id: 'layar', buat: layar, p, k, r: -0.14, masuk: 'diam', data: { baris, tunda } });
const objek = (id: string, nilai: string, tipe: Tipe, x: number, lain: Partial<Aktor> = {}): Aktor => ({ id, buat: () => balok(nilai, tipe, { huruf: 5.4, min: 13 }), p: [x, 4, 0], masuk: 'jatuh', ...lain });
const alasnya = (id: string, x: number, tipe?: string, z = 0): Aktor => ({ id: `alas-${id}`, buat: () => alas(20), p: [x, 0, z], label: tipe ? { teks: tipe, warna: WARNA[tipe], kode: true, y: 1, bawah: true } : undefined });
const papan = (nama: string, k: number, x: number, y: number, lain: Partial<Aktor> = {}, konstan = false): Aktor => ({ id: `n-${nama}`, buat: () => papanNama(nama, k, konstan), p: [x, y, 2], k: 0.8, masuk: [x, y + 40, 2], apung: 0.9, ...lain });
const tali = (nama: string, ke: string, k: number): Tali => ({ id: `t-${nama}`, dari: `n-${nama}`, ke, warna: k < 0 ? 0xc98a0a : TALI[k]! });

function skAssign(): Skenario<S> {
  const X = [-34, -4, 24];
  const semua = (l: Partial<Record<number, Partial<Aktor>>> = {}) => [objek('a', '"Sari"', 'str', X[0]!, l[0]), objek('b', '16', 'int', X[1]!, { tunda: 0.1, ...l[1] }), objek('c', '1.58', 'float', X[2]!, { tunda: 0.5, ...l[2] })];
  const alasan = [alasnya('a', X[0]!, 'str'), alasnya('b', X[1]!, 'int'), alasnya('c', X[2]!, 'float')];
  const papan3 = [papan('nama', 0, -27, 36), papan('umur', 1, -2, 32, { tunda: 0.6 }), papan('tinggi', 2, 25, 37, { tunda: 1 })];
  const tali3 = [tali('nama', 'a', 0), tali('umur', 'b', 1), tali('tinggi', 'c', 2)];
  const dasar = { tema: 'pantai' as const, sisik: [47, 0, 15, -0.4] as [number, number, number, number] };
  const LY = (b: BarisLayar[], t?: number) => LAYAR([53, 0, -9], 0.62, b, t);
  const lompat = (p: number): Gerak[] => [{ t: p, d: 0.4, h: 7 }];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Sisi kanan `=` dijalankan **lebih dulu**: Python membuat objek string `"Sari"` di memory. Belum ada nama apa pun.', s: { ...dasar, kam: { x: -24, y: 18, j: 92 }, ket: 'objek lahir lebih dulu', sisik: [-6, 0, 10, -0.4], aktor: [alasnya('a', X[0]!, 'str'), objek('a', '"Sari"', 'str', X[0]!), LY([])], efek: [{ t: 0.33, p: [X[0]!, 5, 7], jenis: 'debu' }] } },
    { baris: [1], kata: 'Baru kemudian papan `nama` datang dan talinya diikat ke objek itu. Variable di Python = **nama yang menunjuk objek**, bukan kotak berisi nilai.', mood: 'bangga', s: { ...dasar, kam: { x: -22, y: 26, j: 116 }, ket: 'variable = nama yang menunjuk', sisik: [-6, 0, 10, -0.4], aktor: [alasnya('a', X[0]!, 'str'), objek('a', '"Sari"', 'str', X[0]!), papan3[0]!, LY([])], tali: [tali3[0]!], efek: [{ t: 1.4, p: [X[0]!, 18, 4] }] } },
    { baris: [2, 3], kata: 'Setiap objek membawa **type**-nya sendiri: `16` adalah `int` (balok bergerigi), `1.58` adalah `float` (balok bergelombang). Papan namanya sendiri tidak punya type.', mood: 'mikir', s: { ...dasar, kam: { x: 0, y: 25, j: 132 }, ket: 'type melekat pada objek', aktor: [...alasan, ...semua(), ...papan3, LY([])], tali: tali3 } },
    { baris: [4], kata: '`print(nama, umur)` mengikuti tali ke objeknya, lalu mencetak nilainya.', mood: 'senang', s: { ...dasar, kam: { x: 3, y: 25, j: 134 }, ket: 'ikuti nama → ambil nilai', aktor: [...alasan, ...semua({ 0: { jalur: lompat(0.1) }, 1: { jalur: lompat(0.4) } }), ...papan3, LY(['Sari 16'], 1.7),
      ...([['"Sari"', 'str', 0], ['16', 'int', 1]] as const).map(([v, t, k]): Aktor => ({ id: `salin${k}`, buat: () => balok(v, t, { huruf: 5.4 }), p: [X[k]!, 6, 6], k: 0, masuk: 'diam', jalur: [{ t: 0.3 + k * 0.3, d: 0.15, k: 0.6 }, { t: 0.45 + k * 0.3, d: 0.8, p: [53, 20, -4], k: 0.4, h: 26 }, { t: 1.25 + k * 0.3, d: 0.1, k: 0 }] }))], tali: tali3, efek: [{ t: 1.5, p: [53, 20, 0], n: 16, warna: [0x6ff0a8, 0xffffff] }] } },
    { baris: [5], kata: '`kakak = nama` **tidak menyalin** string. Papan kedua diikat ke objek yang **sama**: satu objek, dua nama.', mood: 'kaget', s: { ...dasar, kam: { x: -2, y: 25, j: 138 }, ket: 'satu objek, dua nama', tag: 'bukan salinan', aktor: [...alasan, ...semua(), ...papan3, papan('kakak', 3, -52, 29), LY(['Sari 16'])], tali: [...tali3, tali('kakak', 'a', 3)], efek: [{ t: 1.4, p: [X[0]!, 18, 4] }] } },
  ];
  return { id: 'variable', nama: 'variable = nama', kode: `nama = "Sari"
umur = 16
tinggi = 1.58
print(nama, umur)
kakak = nama`, langkah: L };
}

function skUbah(): Skenario<S> {
  const X = [-42, -10, 22], Y = 31;
  const o = [objek('x5', '5', 'int', X[0]!), objek('x8', '8', 'int', X[1]!), objek('x16', '16', 'int', X[2]!)];
  const al = [0, 1, 2].map((k) => alasnya(`${k}`, X[k]!));
  const skor = (k: number, tunda = 0): Aktor => papan('skor', 0, X[k]!, Y, { tunda, h: 6 });
  const angkut = (id: string, k: number, mulai: number): { a: Aktor[]; e: EfekAdegan[] } => {
    const x = X[k]!, m = mulai;
    return { a: [{ id: `lori-${id}`, buat: loriKosong, p: [-105, 0, 24], masuk: 'diam', jalur: [{ t: m, d: 1.2, p: [x, 0, 24] }, { t: m + 1.9, d: 1.9, p: [115, 0, 24] }] },
      { ...o[k]!, jalur: [{ t: m + 1.2, d: 0.6, p: [x, 5, 24], h: 14, k: 0.95 }, { t: m + 1.9, d: 1.9, p: [115, 5, 24] }] }], e: [{ t: m + 1.78, p: [x, 11, 28], jenis: 'debu' }] };
  };
  const dasar = { tema: 'tambang' as const, sisik: [46, 0, 9, -0.4] as [number, number, number, number], kam: { x: 2, y: 22, j: 134 } };
  const LY = (b: BarisLayar[], t?: number) => LAYAR([54, 0, -9], 0.6, b, t);
  const g1 = angkut('5', 0, 0.1), g2 = angkut('8', 1, 1.5);
  const L: Langkah<S>[] = [
    { baris: [1], kata: '`skor = 5`: nama `skor` menunjuk objek 5.', s: { ...dasar, kam: { x: -26, y: 23, j: 112 }, ket: 'skor → 5', aktor: [...al, o[0]!, skor(0), LY([])], tali: [tali('skor', 'x5', 0)] } },
    { baris: [2], kata: '`skor = skor + 3`: sisi kanan dihitung dari nilai lama, menghasilkan objek **baru** 8.', mood: 'mikir', s: { ...dasar, kam: { x: -24, y: 23, j: 114 }, ket: 'skor + 3 → objek baru', tali: [tali('skor', 'x5', 0)],
      aktor: [...al, o[0]!, skor(0), LY([]), { ...o[1]!, masuk: 'muncul', tunda: 1.35 },
        { id: 'salin5', buat: () => balok('5', 'int', { huruf: 5.4, min: 13 }), p: [X[0]!, 6, 5], k: 0, masuk: 'diam', jalur: [{ t: 0.1, d: 0.1, k: 0.8 }, { t: 0.2, d: 0.8, p: [X[1]!, 6, 3], h: 14 }, { t: 1.3, d: 0.05, k: 0 }] },
        { id: 'tambah3', buat: () => balok('+ 3', 'op', { huruf: 5.4 }), p: [X[1]!, 60, 3], masuk: 'diam', jalur: [{ t: 0.5, d: 0.8, p: [X[1]!, 14, 3] }, { t: 1.3, d: 0.05, k: 0 }] }], efek: [{ t: 1.32, p: [X[1]!, 12, 5] }] } },
    { baris: [2], kata: 'Papan `skor` **pindah** ke 8. Objek 5 tidak berubah (int tidak bisa diubah), ia hanya ditinggalkan…', mood: 'kaget', s: { ...dasar, ket: 'nama pindah, objek lama ditinggal', aktor: [...al, o[0]!, o[1]!, skor(1), LY([])], tali: [tali('skor', 'x8', 0)], efek: [{ t: 0.9, p: [X[1]!, 18, 4] }] } },
    { baris: [2], kata: '…dan objek yang tidak ditunjuk nama mana pun diangkut **garbage collector** untuk mengosongkan memory.', mood: 'sedih', s: { ...dasar, ket: 'tanpa nama → dibersihkan', aktor: [...al, ...g1.a, o[1]!, skor(1), LY([])], tali: [tali('skor', 'x8', 0)], efek: g1.e } },
    { baris: [3], kata: '`skor *= 2` adalah singkatan `skor = skor * 2`. Hasilnya sama: objek baru 16, nama pindah, 8 diangkut.', mood: 'jelas', s: { ...dasar, ket: 'skor *= 2', aktor: [...al, { ...o[2]!, masuk: 'muncul', tunda: 0.2 }, ...g2.a, skor(2, 0.8), LY([])], tali: [tali('skor', 'x16', 0)], efek: [{ t: 0.3, p: [X[2]!, 12, 5] }, ...g2.e] } },
    { baris: [4], kata: 'Yang tersisa hanya objek 16 yang ditunjuk `skor`.', mood: 'bangga', s: { ...dasar, ket: 'skor → 16', tag: 'skor = 16', aktor: [...al, { ...o[2]!, jalur: [{ t: 0.2, d: 0.5, h: 8 }] }, skor(2), LY(['16'], 0.6)], tali: [tali('skor', 'x16', 0)], efek: [{ t: 0.9, p: [X[2]!, 36, 4], jenis: 'pesta' }] } },
  ];
  return { id: 'ubah', nama: 'mengubah variable', kode: `skor = 5
skor = skor + 3
skor *= 2
print(skor)`, langkah: L };
}

function skFstring(): Skenario<S> {
  const A: V3 = [-40, 15, -10], B: V3 = [8, 15, -10], Z = 24;
  const rel: [string, () => ReturnType<typeof gerbong>, number][] = [['g-nama', () => gerbong('{nama}', 'slot', 24), -42], ['g-teks', () => gerbong(' bayar Rp', 'teks', 36), -14], ['g-harga', () => gerbong('{harga:,}', 'slot', 30), 16.5], ['loko', lokomotif, 41]];
  const kereta = (): Aktor[] => rel.map(([id, buat, x]) => ({ id, buat, k: 0.87, p: [x, 0, Z], masuk: [x - 150, 0, Z] }));
  const benda = (l: Record<string, Partial<Aktor>> = {}): Aktor[] => [
    { id: 'rak1', buat: () => rak(28, 15), p: [-40, 0, -10], masuk: 'diam' }, { id: 'rak2', buat: () => rak(28, 15), p: [8, 0, -10], masuk: 'diam' },
    { id: 'n', buat: () => balok('"Bima"', 'str', { huruf: 5 }), p: A, masuk: 'jatuh', ...l.n }, { id: 'h', buat: () => balok('12500', 'int', { huruf: 5 }), p: B, masuk: 'jatuh', tunda: 0.2, ...l.h },
    papan('nama', 0, -40, 38, { k: 0.72, tunda: 0.3 }), papan('harga', 1, 8, 38, { k: 0.72, tunda: 0.5 })];
  const muat = (id: string, teks: string, tipe: Tipe, dari: V3, x: number, baru: boolean, rupa?: { teks: string; t: number }): Aktor[] => {
    const naik: Aktor = { id: `m-${id}`, buat: () => balok(rupa?.teks ?? teks, tipe, { huruf: 4.6, t: 9 }), p: baru ? dari : [x, 8.5, Z], masuk: 'diam', jalur: baru ? [{ t: 0.2, d: 0.9, p: [x, 22, Z - 2], h: 10 }, ...(rupa ? [{ t: rupa.t, d: 0.05, k: 0 }] : [{ t: 1.15, d: 0.4, p: [x, 8.5, Z] as V3 }])] : undefined };
    return rupa ? [naik, { id: `m2-${id}`, buat: () => balok(teks, tipe, { huruf: 4.6, t: 9 }), p: [x, 22, Z - 2], k: 0, masuk: 'diam', jalur: [{ t: rupa.t, d: 0.35, k: 1 }, { t: rupa.t + 0.6, d: 0.4, p: [x, 8.5, Z] }] }] : [naik];
  };
  const tl = [tali('nama', 'n', 0), tali('harga', 'h', 1)];
  const LY = (b: BarisLayar[], t?: number): Aktor[] => [{ id: 'rak3', buat: () => rak(34, 15), p: [48, 0, -13], masuk: 'diam' }, LAYAR([48, 15, -13], 0.66, b, t)];
  const dasar = { tema: 'gurun' as const, kam: { x: 0, y: 21, j: 142 }, sisik: [-16, 0, 4, 0.1] as [number, number, number, number], tali: tl };
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: 'Dua objek: sebuah nama dan sebuah harga.', s: { ...dasar, kam: { x: -8, y: 26, j: 122 }, ket: 'dua objek di memory', aktor: [...benda(), ...LY([])] } },
    { baris: [3], kata: 'Huruf `f` di depan kutip membuat **f-string**: kereta berisi teks dengan gerbong `{ }` yang masih kosong.', mood: 'kaget', s: { ...dasar, ket: 'f-string = teks + slot { }', aktor: [...benda(), ...LY([]), ...kereta()] } },
    { baris: [3], kata: 'Gerbong pertama: expression `nama` dihitung, lalu `Bima` dimuat.', s: { ...dasar, ket: '{nama} → Bima', kam: { x: -8, y: 19, j: 126 }, aktor: [...benda(), ...LY([]), ...kereta(), ...muat('nama', 'Bima', 'str', [A[0], A[1], -4], -42, true)], efek: [{ t: 1.5, p: [-42, 13, Z + 5], jenis: 'debu' }] } },
    { baris: [3], kata: 'Gerbong kedua memakai **format spec** `:,` sehingga angkanya diberi pemisah ribuan: `12,500`.', mood: 'mikir', s: { ...dasar, ket: '{harga:,} → 12,500', kam: { x: 6, y: 19, j: 126 }, aktor: [...benda(), ...LY([]), ...kereta(), ...muat('nama', 'Bima', 'str', A, -42, false), ...muat('harga', '12,500', 'int', [B[0], B[1], -4], 16.5, true, { teks: '12500', t: 1.4 })], efek: [{ t: 1.4, p: [16.5, 27, Z] }, { t: 2.35, p: [16.5, 13, Z + 5], jenis: 'debu' }] } },
    { baris: [4], kata: 'Hasilnya satu string utuh. Di dalam `{ }` boleh expression apa saja: `{harga * 2}`, atau `{nilai:.2f}` untuk dua desimal.', mood: 'bangga', s: { ...dasar, ket: 'satu string utuh', tag: 'f-string', aktor: [...benda(), ...LY(['Bima bayar Rp12,500'], 0.7), ...kereta(), ...muat('nama', 'Bima', 'str', A, -42, false),
      { id: 'm2-harga', buat: () => balok('12,500', 'int', { huruf: 4.6, t: 9 }), p: [16.5, 8.5, Z], masuk: 'diam' }], efek: [{ t: 1.5, p: [48, 44, -6], jenis: 'pesta' }] } },
  ];
  return { id: 'fstring', nama: 'f-string', kode: `nama = "Bima"
harga = 12500
pesan = f"{nama} bayar Rp{harga:,}"
print(pesan)`, langkah: L };
}

function skTipe(): Skenario<S> {
  const M = -46, K = 30;
  const dasar = { tema: 'malam' as const, kam: { x: 0, y: 24, j: 138 }, sisik: [46, 0, 13, -0.4] as [number, number, number, number] };
  const masukan = [alasnya('t', M, 'str'), objek('t', '"42"', 'str', M), papan('masukan', 0, M + 2, 32)], angka = [alasnya('g', K, 'int'), objek('g', '42', 'int', K, { masuk: 'diam' }), papan('angka', 1, K, 32)];
  const gb = (data: Record<string, unknown> = {}): Aktor => ({ id: 'gerbang', buat: () => gerbang('int()'), p: [-8, 0, -4], masuk: [-8, -50, -4], data });
  const LY = (b: BarisLayar[], t?: number) => LAYAR([55, 0, -11], 0.62, b, t);
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Input dari pengguna selalu string. `"42"` terlihat seperti angka, tetapi type-nya `str`: `"42" + 1` akan error.', mood: 'mikir', s: { ...dasar, kam: { x: -28, y: 24, j: 112 }, ket: '"42" masih str', sisik: [-18, 0, 10, -0.4], aktor: [...masukan, LY([])], tali: [tali('masukan', 't', 0)] } },
    { baris: [2], kata: '`int()` adalah **gerbang konversi**: isi string masuk, keluar **objek int baru**. Objek yang lama tidak berubah.', mood: 'kaget', s: { ...dasar, ket: 'int("42") → 42', aktor: [...masukan, gb(), LY([]), alasnya('g', K, 'int'),
      { id: 'lewat', buat: () => balok('"42"', 'str', { huruf: 5.4, min: 13 }), p: [M, 6, 6], k: 0, masuk: 'diam', jalur: [{ t: 0.9, d: 0.15, k: 0.9 }, { t: 1.05, d: 0.6, p: [-22, 0, 4], h: 10 }, { t: 1.65, d: 0.4, p: [-8, 0, -4] }, { t: 2.05, d: 0.05, k: 0 }] },
      { id: 'g', buat: () => balok('42', 'int', { huruf: 5.4, min: 13 }), p: [-8, 0, -4], k: 0, masuk: 'diam', jalur: [{ t: 2.1, d: 0.1, k: 1 }, { t: 2.2, d: 0.45, p: [10, 0, 6] }, { t: 2.65, d: 0.6, p: [K, 4, 0], h: 12 }] },
      papan('angka', 1, K, 32, { tunda: 2.6 })], tali: [tali('masukan', 't', 0), tali('angka', 'g', 1)], efek: [{ t: 2.05, p: [-8, 12, 4], warna: [0x6ff0dc, 0xffffff, 0xffb928] }, { t: 3.2, p: [K, 5, 7], jenis: 'debu' }] } },
    { baris: [3], kata: 'Sekarang bisa dihitung, dan `type(angka)` memastikan type-nya.', mood: 'bangga', s: { ...dasar, ket: "type(angka) → <class 'int'>", aktor: [...masukan, gb(), ...angka, LY(["<class 'int'>"], 0.6)], tali: [tali('masukan', 't', 0), tali('angka', 'g', 1)] } },
    { baris: [4], kata: '`int("abc")` tidak bisa: gerbang memerah dan menolak dengan **ValueError**.', siapa: 'cek', vonis: 'tolak', mood: 'sedih', s: { ...dasar, kam: { x: -4, y: 22, j: 116 }, ket: 'int("abc") → ValueError', sisik: [40, 0, 12, -0.5], cek: [22, 0, 8, -0.4], aktor: [gb({ tolak: 0.95 }), LY(["<class 'int'>"]),
      { id: 'abc', buat: () => balok('"abc"', 'str', { huruf: 5.4 }), p: [-58, 0, 6], masuk: 'diam', jalur: [{ t: 0, d: 0.9, p: [-14, 0, 2], h: 3 }, { t: 0.95, d: 0.75, p: [-42, 0, 10], h: 18, r: -0.5 }, { t: 1.7, d: 0.35, p: [-44, 0, 10], h: 4 }], label: { teks: 'ValueError', warna: '#b52a2c', kode: true, t: 1.1 } }], efek: [{ t: 0.95, p: [-14, 8, 6], warna: [0xe8413c, 0xff8a80, 0xffffff] }] } },
    { baris: [6, 7], kata: '**Constant** ditulis HURUF_BESAR (papan emas). Python tidak menguncinya, tetapi itu janji antar-programmer: nilai ini tidak diubah. `float()` dan `str()` bekerja seperti `int()`.', mood: 'jelas', s: { ...dasar, ket: 'HURUF_BESAR = constant', tag: 'type & constant', aktor: [...masukan, alasnya('p', -8, 'float'), objek('p', '3.14', 'float', -8), papan('PI', 0, -8, 34, { tunda: 0.5 }, true), ...angka, LY(["<class 'int'>", '45.14'], 1.2)], tali: [tali('masukan', 't', 0), tali('PI', 'p', -1), tali('angka', 'g', 1)], efek: [{ t: 1.8, p: [-8, 46, 6], warna: [0xffcf3f, 0xfff2a8, 0xffffff] }] } },
  ];
  return { id: 'tipe', nama: 'type & conversion', kode: `masukan = "42"
angka = int(masukan)
print(type(angka))
# int("abc") -> ValueError

PI = 3.14
print(float(angka) + PI)`, langkah: L };
}

const DAFTAR = [skAssign(), skUbah(), skFstring(), skTipe()];

export default function Nama({ skenario }: { skenario?: string }) {
  return <VisualVoxel judul="Nama, tali, dan objek" skenario={DAFTAR} awal={skenario} />;
}
