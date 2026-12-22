/** Visual voxel: percetakan `print()`. Balok argumen melompat ke mesin, kertas hasilnya terbang ke monitor.
 * Escape: palu melebur `\` + huruf menjadi satu balok emas. Comment: Pak Cek menuruni tangga membaca baris demi baris. */
import type { Langkah, Skenario } from '../Panggung';
import { VisualVoxel, type S } from '../voxel/Voxel';
import { balok, ban, bara, layar, mesinCetak, palu, papanKode, rak, tangga, type BarisLayar, type Potong, type StatusBaris, type Tipe } from '../voxel/model';
import type { Aktor, V3 } from '../voxel/mesin';

const P = (...x: [string, Potong['j']?][]): Potong[] => x.map(([t, j]) => ({ t, j }));
const LAYAR = (p: V3, k: number, baris: BarisLayar[], tunda = 0.3): Aktor => ({ id: 'layar', buat: layar, p, k, r: -0.12, masuk: 'diam', data: { baris, tunda } });
const SEMUA = { x: 0, y: 24, j: 140 };

function skPrint(): Skenario<S> {
  const satu: BarisLayar = P(['Halo, Tempa!'], ['↵', 'end']);
  const dua: BarisLayar = P(['Umur:'], ['␣', 'sep'], ['17'], ['␣', 'sep'], ['1.5'], ['↵', 'end']);
  const tiga: BarisLayar = P(['a'], ['-', 'sep'], ['b'], ['-', 'sep'], ['c'], ['!↵', 'end']);
  type Arg = [string, Tipe, number];
  const SATU: Arg[] = [['"Halo, Tempa!"', 'str', -38]], DUA: Arg[] = [['"Umur:"', 'str', -52], ['17', 'int', -33], ['1.5', 'float', -18.5]], TIGA: Arg[] = [['"a"', 'str', -54], ['"b"', 'str', -38], ['"c"', 'str', -22]];
  const NAMA: Record<string, string> = { str: '#0c7f70', int: '#b06f05', float: '#c2450f' };
  const adegan = (n: string, args: Arg[], proses: boolean, baris: BarisLayar[], lain: Partial<S> & { ekstra?: [string, Tipe, number][] } = {}): S => {
    const { ekstra = [], ...sisa } = lain;
    const semua = [...args.map((a) => ({ a, y: 5, z: 3 })), ...ekstra.map((a) => ({ a, y: 0, z: 17 }))];
    const akhir = 0.2 + semua.length * 0.22 + 0.75;
    return {
      tema: 'padang', kam: SEMUA, sisik: [ekstra.length ? 39 : 24, 0, ekstra.length ? 13 : 19, -0.35],
      aktor: [
        { id: 'ban', buat: () => ban(52), p: [-39, 0, 3], masuk: 'diam', data: proses ? undefined : { kerja: [0, 1.4] } },
        { id: 'mesin', buat: mesinCetak, p: [3, 0, -2], masuk: 'diam', data: proses ? { kerja: [0.8, akhir + 0.5] } : {} },
        LAYAR([49, 0, -7], 0.8, baris, proses ? akhir + 1.15 : 0),
        ...semua.map(({ a: [t, tp, x], y, z }, k): Aktor => ({
          id: `${n}-${k}`, buat: () => balok(t, tp, { huruf: t.length > 9 ? 4.4 : z > 10 ? 4.6 : 4.8, t: z > 10 ? 9 : 11 }), p: [x, y, z], masuk: 'jatuh', tunda: k * 0.16,
          label: z > 10 ? undefined : { teks: tp, warna: NAMA[tp], kode: true },
          jalur: proses ? [{ t: 0.2 + k * 0.22, d: 0.75, p: [2, 25, -2], k: 0.5, h: z > 10 ? 12 : 20 }, { t: 0.95 + k * 0.22, d: 0.12, k: 0 }] : undefined,
        })),
        ...(proses ? [{ id: `${n}-kertas`, buat: () => balok(' ', 'teks', { t: 7, min: 12 }), p: [15, 7, 0] as V3, k: 0, masuk: 'diam' as const, jalur: [{ t: akhir + 0.4, d: 0.15, k: 0.9 }, { t: akhir + 0.55, d: 0.6, p: [44, 26, -4] as V3, k: 0.7, h: 16 }, { t: akhir + 1.15, d: 0.1, k: 0 }] }] : []),
      ],
      efek: proses ? [...semua.map((_, k) => ({ t: 0.95 + k * 0.22, p: [3, 28, 0] as V3, n: 12 })), { t: akhir + 0.4, p: [15, 9, 2], jenis: 'debu' }, { t: akhir + 1.15, p: [44, 26, 0], n: 14, warna: [0xffffff, 0x6ff0a8] }]
        : semua.map((q, k) => ({ t: k * 0.16 + 0.32, p: [q.a[2], q.y + 1, q.z + 5] as V3, jenis: 'debu' as const })),
      ...sisa,
    };
  };
  const L: Langkah<S>[] = [
    { baris: [1], kata: '`print` adalah **function bawaan** Python, seperti mesin cetak. Apa pun yang dimasukkan ke dalam kurung (**argument**) akan dicetak ke layar. Argument pertama kita: satu string.', s: adegan('a', SATU, false, [], { ket: 'argument = isi di dalam kurung', kam: { x: -12, y: 22, j: 112 } }) },
    { baris: [1], kata: 'Balok melompat ke mesin, mesin bekerja, lalu hasilnya dikirim ke layar. Tanda kutip **tidak ikut tercetak**: kutip hanya penanda awal dan akhir string.', mood: 'bangga', s: adegan('a', SATU, true, [satu], { ket: 'kutip tidak ikut tercetak' }) },
    { baris: [2], kata: 'Satu `print` boleh menerima banyak argument, dipisah koma, dan type-nya boleh berbeda: string, int, dan float. Bentuk baloknya juga berbeda.', mood: 'mikir', s: adegan('b', DUA, false, [satu], { ket: 'beberapa argument, dipisah koma', kam: { x: -16, y: 21, j: 108 } }) },
    { baris: [2], kata: 'Lihat baris di layar: `print` menyisipkan **satu spasi** (kotak kuning) di antara argument, lalu menutup dengan **pindah baris** (kotak biru).', mood: 'jelas', s: adegan('b', DUA, true, [satu, dua], { ket: 'spasi di antara argument, ↵ di akhir', kam: { x: 24, y: 23, j: 106 } }) },
    { baris: [3], kata: 'Dua kotak itu bisa diganti. `sep` mengatur pemisah antar-argument, `end` mengatur akhiran baris (bawaan `"\\n"`).', mood: 'mikir', s: adegan('c', TIGA, false, [satu, dua], { ket: 'sep = pemisah, end = akhiran', kam: { x: -8, y: 17, j: 120 }, ekstra: [['sep="-"', 'int', -15], ['end="!\\n"', 'op', 19]] }) },
    { baris: [3], kata: 'Hasilnya `a-b-c!` lalu pindah baris. `sep` dan `end` adalah **keyword argument**: ditulis dengan namanya agar maksudnya jelas.', mood: 'bangga', s: adegan('c', TIGA, true, [satu, dua, tiga], { ket: 'a-b-c!', tag: 'sep & end dikuasai', ekstra: [['sep="-"', 'int', -15], ['end="!\\n"', 'op', 19]] }) },
  ];
  const akhir = L[5]!.s; akhir.efek!.push({ t: 3.4, p: [46, 34, 0], jenis: 'pesta' });
  return { id: 'print', nama: 'print & argument', kode: `print("Halo, Tempa!")
print("Umur:", 17, 1.5)
print("a", "b", "c", sep="-", end="!\\n")`, langkah: L };
}

function skEscape(): Skenario<S> {
  type Ubin = { c: string; pecah?: string };
  const ubin: Ubin[] = [...[...'Halo'].map((c) => ({ c })), { c: '↵', pecah: '\\n' }, ...[...'Dunia'].map((c) => ({ c })), { c: '⇥', pecah: '\\t' }, { c: 'O' }, { c: 'K' }];
  const D = 7.9, Z = 9;
  const lebar = ubin.length + 2, awal: number[] = [];
  let x = -((lebar - 1) * D) / 2;
  for (const u of ubin) { awal.push(x + (u.pecah ? D / 2 : 0)); x += u.pecah ? 2 * D : D; }
  const rapat = ubin.map((_, k) => (k - (ubin.length - 1) / 2) * D);
  const huruf = (c: string, t: Tipe = 'op') => () => balok(c, t, { t: 7, huruf: 5.2, min: 7 });
  const PUKUL: Record<number, number> = { 4: 0.9, 10: 1.8 };
  const deret = (fase: 'pecah' | 'lebur' | 'rapat' | 'baris', sorot = -1): Aktor[] => ubin.flatMap((u, k): Aktor[] => {
    const pos: V3 = fase === 'pecah' || fase === 'lebur' ? [awal[k]!, 0, Z] : fase === 'rapat' ? [rapat[k]!, sorot === k ? 3 : 0, sorot === k ? Z + 6 : Z]
      : k <= 4 ? [-60 + k * D, 17, -2] : [-60 + (k - 5) * D + (k > 10 ? D : 0) + (k === 10 ? D / 2 : 0), 0, Z];
    const dasar: Aktor = { id: `u${k}`, rupa: u.pecah ? 'emas' : 'biasa', buat: huruf(u.c, u.pecah ? 'emas' : 'op'), p: pos, k: sorot === k ? 1.35 : 1, tunda: fase === 'baris' ? k * 0.07 : 0, h: fase === 'baris' ? 16 : 2 };
    if (!u.pecah) return [{ ...dasar, masuk: 'jatuh', tunda: fase === 'pecah' ? k * 0.05 : dasar.tunda }];
    if (fase === 'pecah') return [0, 1].map((n) => ({ id: `u${k}-${n}`, buat: huruf(u.pecah![n]!, 'float'), p: [awal[k]! + (n - 0.5) * D, 0, Z] as V3, masuk: 'jatuh' as const, tunda: k * 0.05 }));
    if (fase === 'lebur') return [...[0, 1].map((n): Aktor => ({ id: `u${k}-${n}`, buat: huruf(u.pecah![n]!, 'float'), p: [awal[k]!, 0, Z], jalur: [{ t: PUKUL[k]! - 0.45, d: 0.35, p: [awal[k]! + (n - 0.5) * 5, 0, Z] }, { t: PUKUL[k]!, d: 0.05, k: 0 }] })), { ...dasar, masuk: 'muncul', tunda: PUKUL[k]! + 0.03 }];
    return [{ ...dasar, label: { teks: k === 4 ? 'newline' : 'tab', warna: '#a93408' } }];
  });
  const orang = (px: number, pz = -10, mood: Aktor['mood'] = 'senang'): Aktor => ({ id: 'bara', buat: bara, p: [px, 0, pz], r: 0.15, k: 0.95, mood });
  const dasar = { tema: 'gugur' as const, kam: { x: 0, y: 22, j: 142 } };
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'String adalah **deretan karakter**. Di kode tertulis `\\n` dan `\\t`: masing-masing terlihat seperti dua huruf (balok jingga).', s: { ...dasar, ket: 'string = deretan karakter', sisik: [-6, 0, -9], aktor: [...deret('pecah'), orang(-34), LAYAR([40, 0, -14], 0.74, [])] } },
    { baris: [1], kata: 'Garis miring terbalik `\\` memulai **escape sequence**: Python menempa `\\` dan huruf sesudahnya menjadi **satu** karakter khusus.', mood: 'kaget', s: { ...dasar, ket: '\\ + huruf → satu karakter khusus', sisik: [-6, 0, -9], aktor: [...deret('lebur'), orang(-34, -10, 'bangga'), LAYAR([40, 0, -14], 0.74, []),
      { id: 'palu', buat: palu, p: [awal[4]!, 48, Z], k: 0, masuk: 'diam', jalur: [{ t: 0.1, d: 0.3, k: 1 }, { t: 0.7, d: 0.2, p: [awal[4]!, 5, Z] }, { t: 0.98, d: 0.5, p: [awal[10]!, 44, Z] }, { t: 1.6, d: 0.2, p: [awal[10]!, 5, Z] }, { t: 1.95, d: 0.5, p: [awal[10]!, 60, Z], k: 0 }] }],
      efek: [{ t: 0.9, p: [awal[4]!, 6, Z + 4] }, { t: 1.8, p: [awal[10]!, 6, Z + 4] }] } },
    { baris: [1], kata: '`\\n` = pindah baris (**newline**).', s: { ...dasar, kam: { x: rapat[4]!, y: 13, j: 92 }, ket: '\\n = newline', sisik: [4, 0, -9], aktor: [...deret('rapat', 4), orang(-34), LAYAR([40, 0, -14], 0.74, [])] } },
    { baris: [1], kata: '`\\t` = **tab**, loncatan ke kolom berikutnya.', mood: 'mikir', s: { ...dasar, kam: { x: rapat[10]! - 6, y: 13, j: 92 }, ket: '\\t = tab', sisik: [4, 0, -9], aktor: [...deret('rapat', 10), orang(-34), LAYAR([40, 0, -14], 0.74, [])] } },
    { baris: [1], kata: 'Saat dicetak, karakter newline membuat "Dunia" turun ke baris kedua, dan tab memberi jarak sebelum "OK".', mood: 'bangga', s: { ...dasar, ket: 'dua baris dari satu string', sisik: [8, 0, -8], aktor: [{ id: 'rak', buat: () => rak(44, 17), p: [-44, 0, -2] }, ...deret('baris'), LAYAR([44, 0, -10], 0.82, ['Halo', 'Dunia   OK'], 1.4)] } },
    { baris: [2, 3], kata: 'Escape lain: `\\"` untuk kutip di dalam string berkutip sama, dan `\\\\` untuk garis miringnya sendiri.', mood: 'jelas', s: { ...dasar, ket: '\\" dan \\\\', tag: 'escape sequence', sisik: [8, 0, -8], aktor: [
      { id: 'rak', buat: () => rak(44, 17), p: [-44, 0, -2] },
      ...([['\\"', '"', 17, -2], ['\\\\', '\\', 0, 9]] as const).flatMap(([a, b, y, z], k): Aktor[] => [
        { id: `e${k}`, buat: () => balok(a, 'float', { t: 9, huruf: 6 }), p: [-58, y, z], masuk: 'jatuh', tunda: k * 0.3 }, { id: `s${k}`, buat: () => balok('→', 'teks', { t: 7, huruf: 5 }), p: [-44, y, z], tunda: 0.8 + k * 0.3 },
        { id: `h${k}`, buat: () => balok(b, 'emas', { t: 9, huruf: 6.4 }), p: [-30, y, z], masuk: 'jatuh', tunda: 0.9 + k * 0.3 }]),
      LAYAR([44, 0, -10], 0.82, ['Halo', 'Dunia   OK', 'Dia bilang "hai"', 'C:\\data'], 1.6)], efek: [{ t: 2.4, p: [0, 40, 0], jenis: 'pesta' }] } },
  ];
  return { id: 'escape', nama: 'escape sequence', kode: `print("Halo\\nDunia\\tOK")
print("Dia bilang \\"hai\\"")
print("C:\\\\data")`, langkah: L };
}

function skKomentar(): Skenario<S> {
  const baris = ['# Hitung luas kamar', 'panjang = 8', 'lebar = 5  # meter', '# print("debug")', 'print(panjang * lebar)'];
  const HASIL: StatusBaris[] = ['lewat', 'jalan', 'jalan', 'lewat', 'jalan'], Y = (k: number) => 43 - k * 9.4;
  const adegan = (n: number, keluar: BarisLayar[], lain: Partial<S>): S => ({
    tema: 'salju', kam: { x: 0, y: 23, j: 138 }, sisik: [27, 0, 17, -0.3], cek: [-58, Y(Math.max(0, n)) - 1, 2, 0.4],
    aktor: [
      { id: 'tangga', buat: () => tangga(50), p: [-58, 0, 1], masuk: 'diam' }, { id: 'tiang1', buat: () => tangga(50), p: [-36, 0, -2], masuk: 'diam' }, { id: 'tiang2', buat: () => tangga(50), p: [2, 0, -2], masuk: 'diam' },
      ...baris.map((t, k): Aktor => { const st: StatusBaris = k <= n ? HASIL[k]! : 'diam'; return { id: `b${k}`, rupa: st, buat: () => papanKode(t, st, 64), p: [-17, Y(k), k === n && st === 'jalan' ? 5 : k <= n && st === 'lewat' ? -1 : 1], masuk: 'diam', tunda: k === n ? 0.35 : 0, h: 0 }; }),
      LAYAR([45, 0, -6], 0.78, keluar, 0.9),
    ],
    efek: n < 0 ? [] : HASIL[n] === 'jalan' ? [{ t: 0.45, p: [-46, Y(n) + 4, 8], warna: [0x6ff0a8, 0xffffff, 0x1fae7a] }] : [{ t: 0.45, p: [-40, Y(n) + 4, 6], jenis: 'debu' }, { t: 0.45, p: [-4, Y(n) + 4, 6], jenis: 'debu' }],
    ...lain,
  });
  const L: Langkah<S>[] = [
    { kata: 'Interpreter membaca program **dari atas ke bawah**, satu baris setiap kali. Aku akan menuruni tangga ini dan membacanya satu per satu.', siapa: 'cek', s: adegan(-1, [], { ket: 'dibaca dari atas ke bawah' }) },
    { baris: [1], kata: 'Baris yang diawali `#` adalah **comment**: catatan untuk manusia. Interpreter langsung melewatinya.', siapa: 'cek', mood: 'jelas', s: adegan(0, [], { ket: '# … = comment, dilewati', kam: { x: -16, y: 32, j: 106 } }) },
    { baris: [2], kata: '`panjang = 8` dijalankan. Papannya menyala hijau.', siapa: 'cek', s: adegan(1, [], { ket: 'baris kode biasa dijalankan', kam: { x: -16, y: 27, j: 106 } }) },
    { baris: [3], kata: 'Comment juga boleh di **akhir baris**: kode sebelum `#` tetap jalan, sisanya diabaikan.', siapa: 'cek', mood: 'mikir', s: adegan(2, [], { ket: 'comment di akhir baris', kam: { x: -16, y: 22, j: 106 } }) },
    { baris: [4], kata: 'Trik umum: menonaktifkan baris sementara dengan menaruh `#` di depannya (**comment out**).', mood: 'mikir', s: adegan(3, [], { ket: 'comment out = nonaktif sementara', kam: { x: -16, y: 18, j: 106 } }) },
    { baris: [5], kata: 'Baris terakhir mencetak 40. Comment yang baik menjelaskan **kenapa**, bukan mengulang apa yang sudah jelas dari kode.', mood: 'bangga', s: { ...adegan(4, ['40'], { ket: 'tulis kenapa, bukan apa' }), efek: [{ t: 0.45, p: [-46, Y(4) + 4, 8], warna: [0x6ff0a8, 0xffffff] }, { t: 1.4, p: [45, 32, 0], jenis: 'pesta' }] } },
  ];
  return { id: 'comment', nama: 'comment', kode: baris.join('\n'), langkah: L };
}

const DAFTAR = [skPrint(), skEscape(), skKomentar()];

export default function Cetak({ skenario }: { skenario?: string }) {
  return <VisualVoxel judul="Percetakan print: dari kode ke layar" skenario={DAFTAR} awal={skenario} />;
}
