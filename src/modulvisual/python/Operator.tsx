/** Visual voxel: 17 kristal dibagi ke 5 teman (`/ // %`), pohon expression yang balok-baloknya melebur dari cabang
 * terdalam, dan landasan Bara yang menempa dua angka menjadi hasil dengan type tertentu. */
import type { Langkah, Skenario } from '../Panggung';
import { VisualVoxel, duaBahasa, type Pilih, type S } from '../voxel/Voxel';
import { balok, keranjang, kristal, layar, penempa, pohonBesar, rak, teman, tungku, type BarisLayar, type Tipe } from '../voxel/model';
import type { Aktor, EfekAdegan, V3 } from '../voxel/mesin';

const LAYAR = (p: V3, k: number, baris: BarisLayar[], tunda = 0.3): Aktor => ({ id: 'layar', buat: layar, p, k, r: -0.14, masuk: 'diam', data: { baris, tunda } });

function skBagi(t: Pilih): Skenario<S> {
  const XT = (k: number) => -56 + k * 19;
  const KR = t('kristal', 'crystals'), TM = t('teman', 'friends'), SISA = t('sisa 2', '2 left over');
  type Tahap = 'awal' | 'bagi' | 'sisa' | 'pasang';
  const kristalnya = (t: Tahap): Aktor[] => Array.from({ length: 17 }, (_, k) => {
    const merah = (t === 'sisa' && k >= 15) || (t === 'pasang' && k === 16), ke = k % 5, lapis = Math.floor(k / 5);
    const p: V3 = t === 'awal' || (t === 'bagi' && k >= 15) ? [-56 + (k % 9) * 9.5, k < 9 ? 37 : 28, 2] : t === 'pasang' ? [-56 + Math.floor(k / 2) * 9.6, 25 + (k % 2) * 8, 4] : k < 15 ? [XT(ke) + (lapis - 1) * 4.7, lapis === 1 ? 21.5 : 16.5, 6] : [32.5 + (k - 15) * 9, 3, 12];
    return { id: `k${k}`, rupa: merah ? 'sisa' : 'biasa', buat: () => kristal(merah), p, k: k < 15 && (t === 'bagi' || t === 'sisa') ? 0.72 : 0.95, apung: 0.5, masuk: 'jatuh', tunda: t === 'bagi' ? lapis * 0.45 + ke * 0.07 : t === 'pasang' ? k * 0.03 : t === 'awal' ? k * 0.03 : 0.1, h: 13 };
  });
  const adegan = (t: Tahap, baris: BarisLayar[], lain: Partial<S> & { label?: string; mood?: Aktor['mood'] } = {}): S => {
    const { label, mood = 'senang', ...sisa } = lain;
    return { tema: 'sakura', kam: { x: 0, y: 23, j: 138 }, sisik: [54, 0, 12, -0.5], ...sisa, aktor: [
      ...Array.from({ length: 5 }, (_, k): Aktor => ({ id: `t${k}`, buat: () => teman(k), p: [XT(k), 0, 6], k: 0.92, masuk: 'diam', mood, label: label ? { teks: label, warna: '#1f43bf', kode: true, y: t === 'awal' ? 17 : 28, t: t === 'awal' ? 0.2 : 1.8 } : undefined })),
      { id: 'keranjang', buat: keranjang, p: [37, 0, 12], masuk: 'diam', label: t === 'sisa' ? { teks: SISA, warna: '#b52a2c', y: 2, bawah: true } : undefined },
      LAYAR([52, 0, -13], 0.72, baris, t === 'bagi' ? 1.9 : 0.7), ...kristalnya(t)] };
  };
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: t('17 kristal dibagi rata ke 5 teman. Python punya **tiga** cara menjawab "17 dibagi 5".', '17 crystals are shared equally between 5 friends. Python has **three** ways to answer "17 divided by 5".'), s: adegan('awal', [], { ket: t('17 kristal, 5 teman', '17 crystals, 5 friends') }) },
    { baris: [3], kata: t('`/` adalah pembagian biasa: hasilnya **selalu float**, `3.4`. Cocok untuk rata-rata, tetapi kristal tidak bisa dipotong 0.4.', '`/` is ordinary division: the result is **always a float**, `3.4`. Good for averages, but you can\'t cut off 0.4 of a crystal.'), mood: 'mikir', s: adegan('awal', ['3.4'], { ket: '17 / 5 = 3.4 (float)', label: '3.4', mood: 'mikir' }) },
    { baris: [4], kata: t('`//` (**floor division**) = berapa kristal **utuh** per orang: 3. Lihat, setiap teman menerima tiga.', '`//` (**floor division**) = how many **whole** crystals each friend gets: 3. Look, everyone receives three.'), mood: 'senang', s: adegan('bagi', ['3.4', '3'], { ket: '17 // 5 = 3', label: '3', mood: 'bangga' }) },
    { baris: [5], kata: t('`%` (**modulo**) = **sisa** yang tidak terbagi: 2 kristal merah. Rumus kuncinya `17 == 5 * 3 + 2`.', '`%` (**modulo**) = the **remainder** that can\'t be shared: the 2 red crystals. The key formula is `17 == 5 * 3 + 2`.'), mood: 'bangga', s: adegan('sisa', ['3.4', '3', '2'], { ket: '17 % 5 = 2', tag: '17 = 5 × 3 + 2', efek: [{ t: 0.9, p: [37, 6, 16], warna: [0xff4f6e, 0xffb0bd, 0xffffff] }] }) },
    { baris: [6], kata: t('`%` sering dipakai untuk mengecek genap/ganjil: `n % 2 == 0` berarti genap. Dipasangkan dua-dua, 17 menyisakan 1, jadi ganjil.', '`%` is often used to check even or odd: `n % 2 == 0` means even. Paired two by two, 17 leaves 1 over, so it is odd.'), mood: 'jelas', s: adegan('pasang', ['3.4', '3', '2', 'False'], { ket: '17 % 2 == 0 → False', mood: 'kaget' }) },
  ];
  return { id: 'bagi', nama: '/  //  %', kode: `${KR} = 17
${TM} = 5
print(${KR} / ${TM})
print(${KR} // ${TM})
print(${KR} % ${TM})
print(${KR} % 2 == 0)`, langkah: L };
}

function skUrutan(t: Pilih): Skenario<S> {
  type N = { id: string; t: string; x: number; y: number; induk?: string; op?: boolean };
  const p1: N[] = [{ id: 'plus', t: '+', x: -24, y: 45, op: true }, { id: 'a', t: '2', x: -48, y: 30, induk: 'plus' }, { id: 'kali', t: '*', x: -2, y: 30, op: true, induk: 'plus' }, { id: 'b', t: '3', x: -22, y: 15, induk: 'kali' }, { id: 'pangkat', t: '**', x: 18, y: 15, op: true, induk: 'kali' }, { id: 'c', t: '4', x: 5, y: 0, induk: 'pangkat' }, { id: 'd', t: '2', x: 31, y: 0, induk: 'pangkat' }];
  const p2: N[] = [{ id: 'q', t: '*', x: -24, y: 45, op: true }, { id: 'qp', t: '+', x: -44, y: 29, op: true, induk: 'q' }, { id: 'q4', t: '4', x: -2, y: 29, induk: 'q' }, { id: 'q2', t: '2', x: -57, y: 12, induk: 'qp' }, { id: 'q3', t: '3', x: -31, y: 12, induk: 'qp' }];
  const simpul = (n: N, lain: Partial<Aktor> = {}): Aktor => ({ id: n.id, buat: () => balok(n.t, n.op ? 'op' : 'int', { t: 9, huruf: 6 }), p: [n.x, n.y, 4], apung: 0.35, masuk: 'jatuh', ...lain });
  const lebur = (n: N, ke: N): Aktor => simpul(n, { jalur: [{ t: 0.3, d: 0.6, p: [ke.x + Math.sign(n.x - ke.x) * 6, ke.y, 6], h: 4 }, { t: 1, d: 0.06, k: 0 }] });
  const hasil = (id: string, t: string, n: N, baru: boolean, induk?: string): [N, Aktor] => { const b = { id, t, x: n.x, y: n.y, induk }; return [b, { ...simpul(b), buat: () => balok(t, 'int', { t: 10, huruf: 6.4 }), masuk: baru ? 'muncul' : 'diam', tunda: baru ? 1.02 : 0 }]; };
  const tl = (n: N[]) => n.filter((x) => x.induk).map((x) => ({ id: `e-${x.id}`, dari: x.induk!, ke: x.id, warna: 0x7a4527, lurus: true }));
  const g = (id: string) => p1.find((x) => x.id === id)!, h = (id: string) => p2.find((x) => x.id === id)!;
  const [n16, a16] = hasil('r16', '16', g('pangkat'), true, 'kali'), [n48, a48] = hasil('r48', '48', g('kali'), true, 'plus'), [, a50] = hasil('r50', '50', g('plus'), true), [n5, a5] = hasil('r5', '5', h('qp'), true, 'q'), [, a20] = hasil('r20', '20', h('q'), true);
  const D = (a: Aktor): Aktor => ({ ...a, masuk: 'diam', tunda: 0 });
  const pecik = (n: N): EfekAdegan[] => [{ t: 1, p: [n.x, n.y + 5, 9] }];
  const dasar = { tema: 'hutan' as const, kam: { x: 0, y: 25, j: 138 }, sisik: [50, 0, 12, -0.5] as [number, number, number, number] };
  const tetap = (b: BarisLayar[], t?: number): Aktor[] => [{ id: 'pohon', buat: pohonBesar, p: [-24, 0, -24], masuk: 'diam' }, LAYAR([51, 0, -13], 0.68, b, t)];
  const L: Langkah<S>[] = [
    { baris: [1], kata: t('Python membaca `2 + 3 * 4 ** 2` sebagai **pohon**. Operator yang lebih kuat menggantung lebih dalam dan dihitung lebih dulu.', 'Python reads `2 + 3 * 4 ** 2` as a **tree**. Stronger operators hang lower and are calculated first.'), s: { ...dasar, ket: t('expression = pohon', 'expression = a tree'), aktor: [...tetap([]), ...p1.map((n, k) => simpul(n, { tunda: k * 0.12 }))], tali: tl(p1) } },
    { baris: [1], kata: t('`**` (pangkat) paling kuat: cabang `4 ** 2` melebur menjadi 16.', '`**` (power) is the strongest: the branch `4 ** 2` melts into 16.'), s: { ...dasar, kam: { x: 6, y: 18, j: 100 }, ket: '4 ** 2 = 16', aktor: [...tetap([]), ...['plus', 'a', 'kali', 'b'].map((i) => simpul(g(i))), lebur(g('c'), g('pangkat')), lebur(g('d'), g('pangkat')), simpul(g('pangkat'), { jalur: [{ t: 1, d: 0.06, k: 0 }] }), a16], tali: tl([...p1, n16]), efek: pecik(g('pangkat')) } },
    { baris: [1], kata: t('Lalu `*`: `3 * 16` = 48. Perkalian dan pembagian sebelum penjumlahan, seperti di matematika.', 'Then `*`: `3 * 16` = 48. Multiplication and division come before addition, just like in maths.'), mood: 'jelas', s: { ...dasar, kam: { x: -8, y: 27, j: 104 }, ket: '3 * 16 = 48', aktor: [...tetap([]), simpul(g('plus')), simpul(g('a')), lebur(g('b'), g('kali')), { ...D(a16), jalur: lebur(n16, g('kali')).jalur }, simpul(g('kali'), { jalur: [{ t: 1, d: 0.06, k: 0 }] }), a48], tali: tl([g('a'), g('kali'), g('b'), n16, n48]), efek: pecik(g('kali')) } },
    { baris: [1], kata: t('Terakhir `+`: `2 + 48` = **50**.', 'Finally `+`: `2 + 48` = **50**.'), mood: 'bangga', s: { ...dasar, ket: '2 + 48 = 50', tag: t('hasil 50', 'result: 50'), aktor: [...tetap(['50'], 1.8), lebur(g('a'), g('plus')), { ...D(a48), jalur: lebur(n48, g('plus')).jalur }, simpul(g('plus'), { jalur: [{ t: 1, d: 0.06, k: 0 }] }), { ...a50, k: 1.3, jalur: undefined }], tali: tl([g('a'), n48]), efek: [...pecik(g('plus')), { t: 1.6, p: [-24, 48, 8], jenis: 'pesta' }] } },
    { baris: [2], kata: t('Kurung mengubah bentuk pohon. Pada `(2 + 3) * 4`, tanda `+` kini menggantung lebih dalam, jadi dihitung lebih dulu: 5.', 'Parentheses change the shape of the tree. In `(2 + 3) * 4`, the `+` now hangs lower, so it is calculated first: 5.'), mood: 'mikir', s: { ...dasar, ket: '(2 + 3) = 5', aktor: [...tetap(['50']), simpul(h('q')), simpul(h('q4'), { tunda: 0.1 }), simpul(h('qp'), { masuk: 'jatuh', tunda: 0.15, jalur: [{ t: 2.4, d: 0.06, k: 0 }] }), ...['q2', 'q3'].map((i) => simpul(h(i), { tunda: 0.25, jalur: [{ t: 1.7, d: 0.6, p: [h('qp').x + Math.sign(h(i).x - h('qp').x) * 6, h('qp').y, 6], h: 4 }, { t: 2.4, d: 0.06, k: 0 }] })), { ...a5, tunda: 2.42 }], tali: tl([...p2, n5]), efek: [{ t: 2.4, p: [h('qp').x, h('qp').y + 5, 9] }] } },
    { baris: [2], kata: t('Baru kemudian `5 * 4` = 20. Bila ragu, pakai kurung agar maksudnya jelas bagi pembaca.', 'Only then `5 * 4` = 20. If in doubt, use parentheses so your intention is clear to the reader.'), mood: 'jelas', s: { ...dasar, ket: '5 * 4 = 20', aktor: [...tetap(['50', '20'], 1.8), { ...D(a5), jalur: lebur(n5, h('q')).jalur }, lebur(h('q4'), h('q')), simpul(h('q'), { jalur: [{ t: 1, d: 0.06, k: 0 }] }), { ...a20, k: 1.3 }], tali: tl([h('q4'), n5]), efek: pecik(h('q')) } },
  ];
  return { id: 'urutan', nama: t('urutan operator', 'operator precedence'), kode: `print(2 + 3 * 4 ** 2)
print((2 + 3) * 4)`, langkah: L };
}

function skTipe(t: Pilih): Skenario<S> {
  const TITIK: V3 = [-16, 11, 6], WARNA: Record<string, string> = { int: '#b06f05', float: '#c2450f' };
  type Bahan = [string, Tipe];
  const keluar = ['9', '9.0', '2.0', '1024', '2.67', '5'];
  const adegan = (n: number, bahan: Bahan[], hasil: Bahan, lain: Partial<S> & { ekstra?: Aktor[]; mood?: Aktor['mood'] } = {}): S => {
    const { ekstra = [], mood = 'senang', ...sisa } = lain, mulai = 0.9, pukul = mulai + bahan.length * 0.18 + 0.85;
    const x0 = bahan.length === 3 ? 8 : 12, langkah = bahan.length === 3 ? 15 : 24;
    return { tema: 'senja', kam: { x: 0, y: 23, j: 134 }, sisik: [47, 0, 13, -0.4], ...sisa, aktor: [
      { id: 'tungku', buat: tungku, p: [-42, 0, -20], masuk: 'diam' }, { id: 'bara', buat: penempa, p: [-39, 0, 4], k: 1.1, masuk: 'diam', mood, data: { pukul: [pukul, pukul + 0.75] } },
      { id: 'rak', buat: () => rak(38, 13), p: [48, 0, -14], masuk: 'diam' }, LAYAR([48, 13, -14], 0.74, keluar.slice(0, n + 1), pukul + 1.2),
      ...bahan.map(([t, tp], k): Aktor => ({ id: `r${n}-${k}`, buat: () => balok(t, tp, { huruf: t.length > 7 ? 4.2 : 5.6 }), p: [x0 + k * langkah, 0, 12], masuk: 'jatuh', tunda: k * 0.1, label: WARNA[tp] ? { teks: tp, warna: WARNA[tp], kode: true } : undefined,
        jalur: [{ t: mulai + 0.05 + k * 0.18, d: 0.7, p: [TITIK[0] + (k - (bahan.length - 1) / 2) * 5, TITIK[1], TITIK[2]], k: 0.55, h: 16 }, { t: pukul + 0.01, d: 0.05, k: 0 }] })),
      { id: `h${n}`, buat: () => balok(hasil[0], hasil[1], { huruf: 6.2, t: 12 }), p: TITIK, k: 0, masuk: 'diam', label: { teks: hasil[1], warna: WARNA[hasil[1]], kode: true, t: pukul + 0.9 }, jalur: [{ t: pukul + 0.02, d: 0.2, k: 0.6 }, { t: pukul + 0.85, d: 0.6, p: [22, 0, 13], k: 1.15, h: 18 }] },
      ...ekstra],
    efek: [{ t: pukul, p: [TITIK[0], TITIK[1] + 1, 9] }, { t: pukul + 0.75, p: [TITIK[0], TITIK[1] + 1, 9], n: 34 }, { t: pukul + 1.4, p: [22, 1, 18], jenis: 'debu' }, ...(sisa.efek ?? [])] };
  };
  const L: Langkah<S>[] = [
    { baris: [1], kata: t('Bengkel angka: dua balok ditempa, satu hasil keluar. `int + int` tetap **int** (balok bergerigi).', 'The number workshop: two blocks are forged, one result comes out. `int + int` stays an **int** (block with studs).'), s: adegan(0, [['7', 'int'], ['+', 'op'], ['2', 'int']], ['9', 'int'], { ket: '7 + 2 = 9 (int)' }) },
    { baris: [2], kata: t('Begitu ada satu **float**, hasilnya ikut float (jingga bergelombang): Python menaikkan type ke yang lebih umum.', 'As soon as there is one **float**, the result is a float too (wavy orange): Python moves up to the more general type.'), mood: 'mikir', s: adegan(1, [['7', 'int'], ['+', 'op'], ['2.0', 'float']], ['9.0', 'float'], { ket: '7 + 2.0 = 9.0 (float)' }) },
    { baris: [3], kata: t('`/` **selalu** menghasilkan float, walaupun hasilnya bulat.', '`/` **always** produces a float, even when the result is whole.'), mood: 'kaget', s: adegan(2, [['6', 'int'], ['/', 'op'], ['3', 'int']], ['2.0', 'float'], { ket: '6 / 3 = 2.0', mood: 'kaget' }) },
    { baris: [4], kata: t('int di Python **tidak punya batas ukuran**: `2 ** 10` = 1024, dan `2 ** 100` pun dihitung tepat.', 'Ints in Python have **no size limit**: `2 ** 10` = 1024, and even `2 ** 100` is calculated exactly.'), mood: 'senang', s: adegan(3, [['2', 'int'], ['**', 'op'], ['10', 'int']], ['1024', 'int'], { ket: '2 ** 10 = 1024' }) },
    { baris: [5], kata: t('Hati-hati: float disimpan dalam biner, jadi `2.675` sebenarnya 2.67499999…, dan `round` memberi 2.67, bukan 2.68.', 'Careful: floats are stored in binary, so `2.675` is really 2.67499999…, and `round` gives 2.67, not 2.68.'), mood: 'kaget', siapa: 'cek', s: adegan(4, [['2.675', 'float'], ['round(…, 2)', 'op']], ['2.67', 'float'], { ket: t('float tidak selalu tepat', 'floats are not always exact'), mood: 'mikir', sisik: false, cek: [46, 0, 13, -0.4],
      ekstra: [{ id: 'mikro', buat: () => balok('2.67499999…', 'abu', { t: 8, huruf: 4.2 }), p: [-2, 27, -4], tunda: 0.3, apung: 0.6, label: { teks: t('yang tersimpan', 'what is stored'), warna: '#1a2045' } }] }) },
    { baris: [6], kata: t('Function angka bawaan lain: `abs`, `round`, `min`, `max`, `pow`.', 'Other built-in number functions: `abs`, `round`, `min`, `max`, `pow`.'), mood: 'bangga', s: adegan(5, [['-5', 'int'], ['abs()', 'op']], ['5', 'int'], { ket: 'abs(-5) = 5', tag: 'int & float', mood: 'bangga', efek: [{ t: 3.3, p: [22, 18, 14], jenis: 'pesta' }] }) },
  ];
  return { id: 'tipe', nama: 'int vs float', kode: `print(7 + 2)
print(7 + 2.0)
print(6 / 3)
print(2 ** 10)
print(round(2.675, 2))
print(abs(-5))`, langkah: L };
}

const ISI = duaBahasa((t) => ({ judul: t('Bengkel angka & operator', 'The number & operator workshop'), skenario: [skBagi(t), skUrutan(t), skTipe(t)] }));

export default function Operator({ skenario }: { skenario?: string }) {
  return <VisualVoxel isi={ISI} suara="operator" awal={skenario} />;
}
