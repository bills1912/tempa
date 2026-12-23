/** Visual voxel: percetakan `print()`. Balok argumen melompat ke mesin, kertas hasilnya terbang ke monitor.
 * Escape: palu melebur `\` + huruf menjadi satu balok emas. Comment: Pak Cek menuruni tangga membaca baris demi baris. */
import type { Langkah, Skenario } from '../Panggung';
import { VisualVoxel, duaBahasa, type Pilih, type S } from '../voxel/Voxel';
import { balok, ban, bara, layar, mesinCetak, palu, papanKode, rak, tangga, type BarisLayar, type Potong, type StatusBaris, type Tipe } from '../voxel/model';
import type { Aktor, V3 } from '../voxel/mesin';

const P = (...x: [string, Potong['j']?][]): Potong[] => x.map(([t, j]) => ({ t, j }));
const LAYAR = (p: V3, k: number, baris: BarisLayar[], tunda = 0.3): Aktor => ({ id: 'layar', buat: layar, p, k, r: -0.12, masuk: 'diam', data: { baris, tunda } });
const SEMUA = { x: 0, y: 24, j: 140 };

function skPrint(t: Pilih): Skenario<S> {
  const satu: BarisLayar = P([t('Halo, Tempa!', 'Hello, Tempa!')], ['↵', 'end']);
  const dua: BarisLayar = P([t('Umur:', 'Age:')], ['␣', 'sep'], ['17'], ['␣', 'sep'], ['1.5'], ['↵', 'end']);
  const tiga: BarisLayar = P(['a'], ['-', 'sep'], ['b'], ['-', 'sep'], ['c'], ['!↵', 'end']);
  type Arg = [string, Tipe, number];
  const SATU: Arg[] = [[t('"Halo, Tempa!"', '"Hello, Tempa!"'), 'str', -38]], DUA: Arg[] = [[t('"Umur:"', '"Age:"'), 'str', t(-52, -49)], ['17', 'int', -33], ['1.5', 'float', -18.5]], TIGA: Arg[] = [['"a"', 'str', -54], ['"b"', 'str', -38], ['"c"', 'str', -22]];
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
        ...semua.map(({ a: [isi, tp, x], y, z }, k): Aktor => ({
          id: `${n}-${k}`, buat: () => balok(isi, tp, { huruf: isi.length > 9 ? 4.4 : z > 10 ? 4.6 : 4.8, t: z > 10 ? 9 : 11 }), p: [x, y, z], masuk: 'jatuh', tunda: k * 0.16,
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
    { baris: [1], kata: t('`print` adalah **function bawaan** Python, seperti mesin cetak. Apa pun yang dimasukkan ke dalam kurung (**argument**) akan dicetak ke layar. Argument pertama kita: satu string.', '`print` is one of Python\'s **built-in functions**, like a printing press. Whatever you put inside the parentheses (an **argument**) is printed on the screen. Our first argument is a single string.'), s: adegan('a', SATU, false, [], { ket: t('argument = isi di dalam kurung', 'argument = what goes in the parentheses'), kam: { x: -12, y: 22, j: 112 } }) },
    { baris: [1], kata: t('Balok melompat ke mesin, mesin bekerja, lalu hasilnya dikirim ke layar. Tanda kutip **tidak ikut tercetak**: kutip hanya penanda awal dan akhir string.', 'The block hops into the machine, the machine works, and the result is sent to the screen. The quotes are **not printed**: they only mark where the string starts and ends.'), mood: 'bangga', s: adegan('a', SATU, true, [satu], { ket: t('kutip tidak ikut tercetak', 'the quotes are not printed') }) },
    { baris: [2], kata: t('Satu `print` boleh menerima banyak argument, dipisah koma, dan type-nya boleh berbeda: string, int, dan float. Bentuk baloknya juga berbeda.', 'One `print` can take several arguments, separated by commas, and their types can differ: string, int, and float. The blocks have different shapes too.'), mood: 'mikir', s: adegan('b', DUA, false, [satu], { ket: t('beberapa argument, dipisah koma', 'several arguments, separated by commas'), kam: { x: -16, y: 21, j: 108 } }) },
    { baris: [2], kata: t('Lihat baris di layar: `print` menyisipkan **satu spasi** (kotak kuning) di antara argument, lalu menutup dengan **pindah baris** (kotak biru).', 'Look at the line on the screen: `print` inserts **one space** (yellow box) between arguments, then finishes with a **new line** (blue box).'), mood: 'jelas', s: adegan('b', DUA, true, [satu, dua], { ket: t('spasi di antara argument, ↵ di akhir', 'a space between arguments, ↵ at the end'), kam: { x: 24, y: 23, j: 106 } }) },
    { baris: [3], kata: t('Dua kotak itu bisa diganti. `sep` mengatur pemisah antar-argument, `end` mengatur akhiran baris (bawaan `"\\n"`).', 'Both boxes can be changed. `sep` sets the separator between arguments, `end` sets the line ending (default `"\\n"`).'), mood: 'mikir', s: adegan('c', TIGA, false, [satu, dua], { ket: t('sep = pemisah, end = akhiran', 'sep = separator, end = ending'), kam: { x: -8, y: 17, j: 120 }, ekstra: [['sep="-"', 'int', -15], ['end="!\\n"', 'op', 19]] }) },
    { baris: [3], kata: t('Hasilnya `a-b-c!` lalu pindah baris. `sep` dan `end` adalah **keyword argument**: ditulis dengan namanya agar maksudnya jelas.', 'The result is `a-b-c!` followed by a new line. `sep` and `end` are **keyword arguments**: you write their names so the meaning is clear.'), mood: 'bangga', s: adegan('c', TIGA, true, [satu, dua, tiga], { ket: 'a-b-c!', tag: t('sep & end dikuasai', 'sep & end mastered'), ekstra: [['sep="-"', 'int', -15], ['end="!\\n"', 'op', 19]] }) },
  ];
  const akhir = L[5]!.s; akhir.efek!.push({ t: 3.4, p: [46, 34, 0], jenis: 'pesta' });
  return { id: 'print', nama: 'print & argument', kode: `print("${t('Halo', 'Hello')}, Tempa!")
print("${t('Umur', 'Age')}:", 17, 1.5)
print("a", "b", "c", sep="-", end="!\\n")`, langkah: L };
}

function skEscape(t: Pilih): Skenario<S> {
  type Ubin = { c: string; pecah?: string };
  const w1 = t('Halo', 'Hello'), w2 = t('Dunia', 'World'), NL = w1.length, TB = NL + 1 + w2.length;
  const ubin: Ubin[] = [...[...w1].map((c) => ({ c })), { c: '↵', pecah: '\\n' }, ...[...w2].map((c) => ({ c })), { c: '⇥', pecah: '\\t' }, { c: 'O' }, { c: 'K' }];
  const D = Math.min(7.9, 118.5 / (ubin.length + 2)), Z = 9;
  const lebar = ubin.length + 2, awal: number[] = [];
  let x = -((lebar - 1) * D) / 2;
  for (const u of ubin) { awal.push(x + (u.pecah ? D / 2 : 0)); x += u.pecah ? 2 * D : D; }
  const rapat = ubin.map((_, k) => (k - (ubin.length - 1) / 2) * D);
  const huruf = (c: string, tp: Tipe = 'op') => () => balok(c, tp, { t: 7, huruf: 5.2, min: 7 });
  const PUKUL: Record<number, number> = { [NL]: 0.9, [TB]: 1.8 };
  const deret = (fase: 'pecah' | 'lebur' | 'rapat' | 'baris', sorot = -1): Aktor[] => ubin.flatMap((u, k): Aktor[] => {
    const pos: V3 = fase === 'pecah' || fase === 'lebur' ? [awal[k]!, 0, Z] : fase === 'rapat' ? [rapat[k]!, sorot === k ? 3 : 0, sorot === k ? Z + 6 : Z]
      : k <= NL ? [-60 + k * D, 17, -2] : [-60 + (k - NL - 1) * D + (k > TB ? D : 0) + (k === TB ? D / 2 : 0), 0, Z];
    const dasar: Aktor = { id: `u${k}`, rupa: u.pecah ? 'emas' : 'biasa', buat: huruf(u.c, u.pecah ? 'emas' : 'op'), p: pos, k: sorot === k ? 1.35 : 1, tunda: fase === 'baris' ? k * 0.07 : 0, h: fase === 'baris' ? 16 : 2 };
    if (!u.pecah) return [{ ...dasar, masuk: 'jatuh', tunda: fase === 'pecah' ? k * 0.05 : dasar.tunda }];
    if (fase === 'pecah') return [0, 1].map((n) => ({ id: `u${k}-${n}`, buat: huruf(u.pecah![n]!, 'float'), p: [awal[k]! + (n - 0.5) * D, 0, Z] as V3, masuk: 'jatuh' as const, tunda: k * 0.05 }));
    if (fase === 'lebur') return [...[0, 1].map((n): Aktor => ({ id: `u${k}-${n}`, buat: huruf(u.pecah![n]!, 'float'), p: [awal[k]!, 0, Z], jalur: [{ t: PUKUL[k]! - 0.45, d: 0.35, p: [awal[k]! + (n - 0.5) * 5, 0, Z] }, { t: PUKUL[k]!, d: 0.05, k: 0 }] })), { ...dasar, masuk: 'muncul', tunda: PUKUL[k]! + 0.03 }];
    return [{ ...dasar, label: { teks: k === NL ? 'newline' : 'tab', warna: '#a93408' } }];
  });
  const orang = (px: number, pz = -10, mood: Aktor['mood'] = 'senang'): Aktor => ({ id: 'bara', buat: bara, p: [px, 0, pz], r: 0.15, k: 0.95, mood });
  const dasar = { tema: 'gugur' as const, kam: { x: 0, y: 22, j: 142 } };
  const L: Langkah<S>[] = [
    { baris: [1], kata: t('String adalah **deretan karakter**. Di kode tertulis `\\n` dan `\\t`: masing-masing terlihat seperti dua huruf (balok jingga).', 'A string is a **sequence of characters**. In the code you see `\\n` and `\\t`: each one looks like two letters (the orange blocks).'), s: { ...dasar, ket: t('string = deretan karakter', 'string = a sequence of characters'), sisik: [-6, 0, -9], aktor: [...deret('pecah'), orang(-34), LAYAR([40, 0, -14], 0.74, [])] } },
    { baris: [1], kata: t('Garis miring terbalik `\\` memulai **escape sequence**: Python menempa `\\` dan huruf sesudahnya menjadi **satu** karakter khusus.', 'A backslash `\\` starts an **escape sequence**: Python forges `\\` and the letter after it into **one** special character.'), mood: 'kaget', s: { ...dasar, ket: t('\\ + huruf → satu karakter khusus', '\\ + letter → one special character'), sisik: [-6, 0, -9], aktor: [...deret('lebur'), orang(-34, -10, 'bangga'), LAYAR([40, 0, -14], 0.74, []),
      { id: 'palu', buat: palu, p: [awal[NL]!, 48, Z], k: 0, masuk: 'diam', jalur: [{ t: 0.1, d: 0.3, k: 1 }, { t: 0.7, d: 0.2, p: [awal[NL]!, 5, Z] }, { t: 0.98, d: 0.5, p: [awal[TB]!, 44, Z] }, { t: 1.6, d: 0.2, p: [awal[TB]!, 5, Z] }, { t: 1.95, d: 0.5, p: [awal[TB]!, 60, Z], k: 0 }] }],
      efek: [{ t: 0.9, p: [awal[NL]!, 6, Z + 4] }, { t: 1.8, p: [awal[TB]!, 6, Z + 4] }] } },
    { baris: [1], kata: t('`\\n` = pindah baris (**newline**).', '`\\n` = start a new line (**newline**).'), s: { ...dasar, kam: { x: rapat[NL]!, y: 13, j: 92 }, ket: '\\n = newline', sisik: [4, 0, -9], aktor: [...deret('rapat', NL), orang(-34), LAYAR([40, 0, -14], 0.74, [])] } },
    { baris: [1], kata: t('`\\t` = **tab**, loncatan ke kolom berikutnya.', '`\\t` = **tab**, a jump to the next column.'), mood: 'mikir', s: { ...dasar, kam: { x: rapat[TB]! - 6, y: 13, j: 92 }, ket: '\\t = tab', sisik: [4, 0, -9], aktor: [...deret('rapat', TB), orang(-34), LAYAR([40, 0, -14], 0.74, [])] } },
    { baris: [1], kata: t('Saat dicetak, karakter newline membuat "Dunia" turun ke baris kedua, dan tab memberi jarak sebelum "OK".', 'When printed, the newline character drops "World" to the second line, and the tab leaves a gap before "OK".'), mood: 'bangga', s: { ...dasar, ket: t('dua baris dari satu string', 'two lines from one string'), sisik: [8, 0, -8], aktor: [{ id: 'rak', buat: () => rak(44, 17), p: [-44, 0, -2] }, ...deret('baris'), LAYAR([44, 0, -10], 0.82, [w1, `${w2}   OK`], 1.4)] } },
    { baris: [2, 3], kata: t('Escape lain: `\\"` untuk kutip di dalam string berkutip sama, dan `\\\\` untuk garis miringnya sendiri.', 'More escapes: `\\"` for a quote inside a string that uses the same quotes, and `\\\\` for the backslash itself.'), mood: 'jelas', s: { ...dasar, ket: t('\\" dan \\\\', '\\" and \\\\'), tag: 'escape sequence', sisik: [8, 0, -8], aktor: [
      { id: 'rak', buat: () => rak(44, 17), p: [-44, 0, -2] },
      ...([['\\"', '"', 17, -2], ['\\\\', '\\', 0, 9]] as const).flatMap(([a, b, y, z], k): Aktor[] => [
        { id: `e${k}`, buat: () => balok(a, 'float', { t: 9, huruf: 6 }), p: [-58, y, z], masuk: 'jatuh', tunda: k * 0.3 }, { id: `s${k}`, buat: () => balok('→', 'teks', { t: 7, huruf: 5 }), p: [-44, y, z], tunda: 0.8 + k * 0.3 },
        { id: `h${k}`, buat: () => balok(b, 'emas', { t: 9, huruf: 6.4 }), p: [-30, y, z], masuk: 'jatuh', tunda: 0.9 + k * 0.3 }]),
      LAYAR([44, 0, -10], 0.82, [w1, `${w2}   OK`, t('Dia bilang "hai"', 'She said "hi"'), 'C:\\data'], 1.6)], efek: [{ t: 2.4, p: [0, 40, 0], jenis: 'pesta' }] } },
  ];
  return { id: 'escape', nama: 'escape sequence', kode: `print("${w1}\\n${w2}\\tOK")
print("${t('Dia bilang', 'She said')} \\"${t('hai', 'hi')}\\"")
print("C:\\\\data")`, langkah: L };
}

function skKomentar(t: Pilih): Skenario<S> {
  const baris = t(['# Hitung luas kamar', 'panjang = 8', 'lebar = 5  # meter', '# print("debug")', 'print(panjang * lebar)'], ['# Work out room area', 'length = 8', 'width = 5  # meters', '# print("debug")', 'print(length * width)']);
  const HASIL: StatusBaris[] = ['lewat', 'jalan', 'jalan', 'lewat', 'jalan'], Y = (k: number) => 43 - k * 9.4;
  const adegan = (n: number, keluar: BarisLayar[], lain: Partial<S>): S => ({
    tema: 'salju', kam: { x: 0, y: 23, j: 138 }, sisik: [27, 0, 17, -0.3], cek: [-58, Y(Math.max(0, n)) - 1, 2, 0.4],
    aktor: [
      { id: 'tangga', buat: () => tangga(50), p: [-58, 0, 1], masuk: 'diam' }, { id: 'tiang1', buat: () => tangga(50), p: [-36, 0, -2], masuk: 'diam' }, { id: 'tiang2', buat: () => tangga(50), p: [2, 0, -2], masuk: 'diam' },
      ...baris.map((b, k): Aktor => { const st: StatusBaris = k <= n ? HASIL[k]! : 'diam'; return { id: `b${k}`, rupa: st, buat: () => papanKode(b, st, 64), p: [-17, Y(k), k === n && st === 'jalan' ? 5 : k <= n && st === 'lewat' ? -1 : 1], masuk: 'diam', tunda: k === n ? 0.35 : 0, h: 0 }; }),
      LAYAR([45, 0, -6], 0.78, keluar, 0.9),
    ],
    efek: n < 0 ? [] : HASIL[n] === 'jalan' ? [{ t: 0.45, p: [-46, Y(n) + 4, 8], warna: [0x6ff0a8, 0xffffff, 0x1fae7a] }] : [{ t: 0.45, p: [-40, Y(n) + 4, 6], jenis: 'debu' }, { t: 0.45, p: [-4, Y(n) + 4, 6], jenis: 'debu' }],
    ...lain,
  });
  const L: Langkah<S>[] = [
    { kata: t('Interpreter membaca program **dari atas ke bawah**, satu baris setiap kali. Aku akan menuruni tangga ini dan membacanya satu per satu.', 'The interpreter reads a program **from top to bottom**, one line at a time. I\'ll climb down this ladder and read them one by one.'), siapa: 'cek', s: adegan(-1, [], { ket: t('dibaca dari atas ke bawah', 'read from top to bottom') }) },
    { baris: [1], kata: t('Baris yang diawali `#` adalah **comment**: catatan untuk manusia. Interpreter langsung melewatinya.', 'A line that starts with `#` is a **comment**: a note for humans. The interpreter skips it.'), siapa: 'cek', mood: 'jelas', s: adegan(0, [], { ket: t('# … = comment, dilewati', '# … = comment, skipped'), kam: { x: -16, y: 32, j: 106 } }) },
    { baris: [2], kata: t('`panjang = 8` dijalankan. Papannya menyala hijau.', '`length = 8` runs. The board lights up green.'), siapa: 'cek', s: adegan(1, [], { ket: t('baris kode biasa dijalankan', 'a normal line of code runs'), kam: { x: -16, y: 27, j: 106 } }) },
    { baris: [3], kata: t('Comment juga boleh di **akhir baris**: kode sebelum `#` tetap jalan, sisanya diabaikan.', 'A comment can also go at the **end of a line**: the code before `#` still runs, the rest is ignored.'), siapa: 'cek', mood: 'mikir', s: adegan(2, [], { ket: t('comment di akhir baris', 'comment at the end of a line'), kam: { x: -16, y: 22, j: 106 } }) },
    { baris: [4], kata: t('Trik umum: menonaktifkan baris sementara dengan menaruh `#` di depannya (**comment out**).', 'A common trick: switch a line off for now by putting `#` in front of it (**comment out**).'), mood: 'mikir', s: adegan(3, [], { ket: t('comment out = nonaktif sementara', 'comment out = switched off for now'), kam: { x: -16, y: 18, j: 106 } }) },
    { baris: [5], kata: t('Baris terakhir mencetak 40. Comment yang baik menjelaskan **kenapa**, bukan mengulang apa yang sudah jelas dari kode.', 'The last line prints 40. A good comment explains **why**, instead of repeating what the code already makes clear.'), mood: 'bangga', s: { ...adegan(4, ['40'], { ket: t('tulis kenapa, bukan apa', 'write why, not what') }), efek: [{ t: 0.45, p: [-46, Y(4) + 4, 8], warna: [0x6ff0a8, 0xffffff] }, { t: 1.4, p: [45, 32, 0], jenis: 'pesta' }] } },
  ];
  return { id: 'comment', nama: 'comment', kode: baris.join('\n'), langkah: L };
}

const ISI = duaBahasa((t) => ({ judul: t('Percetakan print: dari kode ke layar', 'The print shop: from code to screen'), skenario: [skPrint(t), skEscape(t), skKomentar(t)] }));

export default function Cetak({ skenario }: { skenario?: string }) {
  return <VisualVoxel isi={ISI} suara="cetak" awal={skenario} />;
}
