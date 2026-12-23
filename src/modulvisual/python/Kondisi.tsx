/** Visual voxel: kondisi. Timbangan untuk perbandingan, gerbang logika dengan pos lampu, dan lori di rel untuk if/elif/else dan match. */
import type { Aktor, V3 } from '../voxel/mesin';
import { NADA, gerbangLogika, kacaPembesar, koin, nilai, pos, timbangan, tinggiPiring, ubin } from '../voxel/benda';
import { loriKosong } from '../voxel/model';
import { susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Kondisi';

const EN: Terjemah = {
  banding: { nama: 'comparison & bool', kata: [
    'Comparison operators weigh two values: `==`, `!=`, `<`, `>`, `<=`, `>=`. The answer is always a **bool**.',
    '`7 > 5` → the scale tips to the left and a coin drops: **True**.',
    '`==` compares **values**, it doesn\'t store anything. One `=` assigns, two `==` ask "are they equal?".',
    'Strings are compared letter by letter (dictionary order): `"apple" < "orange"` is True because a comes before o. Upper and lower case count as different.',
    'Python lets you **chain** them: `0 <= x <= 100` means `0 <= x and x <= 100`.'] },
  logika: { nama: 'and, or, not, in', kata: [
    '`and` is True only when **both** sides are True.',
    'The left side is checked: `age >= 17` → True. Because the left is True, the right must be checked too.',
    '`has_license` is False → the result of `and` is **False**.',
    '`or` needs just one True. The left is already True here, so **the right is never evaluated** (short-circuit).',
    '`not` flips it: True becomes False, False becomes True.',
    '`in` checks membership: is `"coffee"` on the menu list? The magnifying glass scans from the left.'] },
  if: { nama: 'if, elif, else', kata: [
    'A mine cart carries the value 72 along the rails. Each post is one condition: `if`, then `elif`, and finally `else`.',
    'Post `if score >= 85`: 72 doesn\'t qualify → False, the cart rolls on.',
    'Post `elif score >= 70`: **True!** The switch turns.',
    'The cart enters branch B and runs its body. **The remaining posts are never checked**: only one branch runs.',
    'That is why order matters: put the strictest condition first. If `>= 55` came first, even a 90 would get a C. `else` catches everything left over.'] },
  ekspresi: { nama: 'expressions & guards', kata: [
    'A *conditional expression* picks a value in one line: `A if condition else B`.',
    '`8 % 2 == 0` is True → the left side is used, `"even"`.',
    '**Guard clause**: invalid cases are turned away early with a quick `return`. The main code doesn\'t have to nest inside many `if`s.',
    'Empty data? It leaves through the first exit straight away.',
    'Normal data passes every guard and reaches the main part. This structure is **flatter** and easier to read.'] },
  match: { nama: 'match / case', kata: [
    '`match` compares one value with several **patterns** in order, like a parcel sorting machine.',
    '`case "GET"` doesn\'t match.',
    '`case "POST" | "PUT"`: the `|` means "or". `"PUT"` matches!',
    '`case _` is a wildcard: it matches anything, so it always goes **last** as the fallback.'] },
};
const X4 = (k: number, m: number) => -38 + k * (m > 3 ? 23 : 29);

const isi = susun({
  judul: ['Persimpangan keputusan', 'Decision junction'], daftar: DAFTAR, en: EN,
  nama: { apel: 'apple', jeruk: 'orange', umur: 'age', punya_sim: 'has_license', hari: 'day', hujan: 'raining', Sabtu: 'Saturday', libur_nasional: 'holiday', 'kanan tidak dievaluasi': 'right side is not evaluated', kopi: 'coffee', teh: 'tea', susu: 'milk', jus: 'juice', nilai: 'score', huruf: 'grade', jenis: 'kind', genap: 'even', ganjil: 'odd', rata: 'average', 'ada angka negatif': 'negative number found', lanjut: 'next', hitung: 'compute', metode: 'method', ambil: 'fetch', simpan: 'save', hapus: 'delete', 'tidak dikenal': 'unknown' },
  tema: { banding: 'padang', logika: 'malam', if: 'tambang', ekspresi: ['sakura', 'sakura', 'gurun', 'gurun', 'gurun'], match: 'gurun' },
  gambar: (s, { n, t, i }) => {
    const a: Aktor[] = [];
    if (s.daftar) {
      const d = s.daftar, x = (k: number) => -52 + k * 24, f = d.ketemu ?? 0;
      d.isi.forEach((v, k) => a.push({ id: `d${k}`, buat: () => nilai(n(v), 'str'), p: [x(k), k === f ? 5 : 0, 2], masuk: 'jatuh', tunda: k * 0.1 }));
      a.push({ id: 'kaca', buat: kacaPembesar, p: [x(f), 14, 9], masuk: 'diam', jalur: Array.from({ length: f + 1 }, (_, k) => ({ t: 0.6 + k * 0.7, d: k ? 0.6 : 0.01, p: [x(k), 14, 9] as V3 })), apung: 0.5 });
      a.push({ id: 'koin', rupa: 'in', buat: () => koin(true), p: [-16, 30, -6], masuk: 'jatuh', tunda: 2.6 });
      return { aktor: a, ket: n('"kopi" in [...] → True') };
    }
    if (s.timbang) {
      const w = s.timbang, m = w.miring;
      a.push({ id: 'timbangan', buat: timbangan, p: [-20, 0, 0], masuk: 'jatuh', data: { miring: m } });
      ([[w.kiri, -42, -1], [w.kanan, 2, 1]] as const).forEach(([v, x, sisi], k) => a.push({ id: `b${k}`, rupa: `${i}-${v}`, buat: () => nilai(n(v)), p: [x, tinggiPiring(sisi, m), 4], masuk: 'jatuh', tunda: 0.35 + k * 0.2 }));
      a.push({ id: 'op', rupa: w.op, buat: () => ubin(w.op, NADA.tinta, { l: Math.max(14, w.op.length * 4 + 4), t: 11, huruf: 6.5 }), p: [-20, 35, 3], masuk: 'muncul' });
      if (w.hasil !== undefined) a.push({ id: 'koin', rupa: `${i}`, buat: () => koin(w.hasil!), p: [24, 0, 8], masuk: 'jatuh', tunda: 1.2 });
      return { aktor: a, ket: w.op.includes('85') ? '0 <= 85 <= 100 → True' : w.hasil === undefined ? undefined : `${n(w.kiri)} ${w.op} ${w.op.includes('%') ? '0' : n(w.kanan)} → True` };
    }
    if (s.gerbang) {
      const g = s.gerbang;
      const lampu = (id: string, q: { label: string; nilai?: boolean; lewat?: boolean }, tinggi: number, z: number) => a.push({ id, rupa: `${q.label}-${q.nilai}-${q.lewat}`, buat: () => pos(n(q.label), q.lewat ? 'mati' : q.nilai ?? null, 38, tinggi), p: [-42, 0, z], masuk: 'jatuh', label: q.lewat ? { teks: t('tidak dihitung', 'not evaluated'), warna: '#5b6586' } : undefined });
      lampu('a', g.a, g.b ? 27 : 14, g.b ? -6 : 0); if (g.b) lampu('b', g.b, 3, 8);
      a.push({ id: 'gerbang', rupa: `${g.op}-${g.hasil}`, buat: () => gerbangLogika(g.op, g.hasil), p: [2, 0, -2], masuk: 'jatuh' });
      if (g.hasil !== undefined) a.push({ id: 'koin', rupa: `${i}`, buat: () => koin(g.hasil!), p: [28, 0, 8], masuk: [14, 6, 0], h: 14, tunda: 0.5 });
      return { aktor: a, ket: g.hasil === undefined ? undefined : `${g.op} → ${g.hasil ? 'True' : 'False'}` };
    }
    const r = s.rel!, m = r.cabang.length, di = r.di < 0 ? -50 : X4(r.di, m), p: V3 = r.masuk ? [di, 0, 11] : [di, 1, 24];
    r.cabang.forEach((c, k) => {
      const st = c.hasil === undefined ? null : c.hasil === null ? 'mati' as const : c.hasil, aktif = r.masuk && r.di === k;
      a.push({ id: `c${k}`, rupa: `${c.label}-${st}`, buat: () => pos(n(c.label), st, m > 3 ? 22 : 27, 16), p: [X4(k, m), 0, -6], masuk: 'jatuh', tunda: k * 0.12 });
      a.push({ id: `t${k}`, rupa: `${c.tujuan}-${aktif}`, buat: () => ubin(n(c.tujuan), aktif ? NADA.hijau : 0xd7deee, { l: m > 3 ? 20 : 24, t: 8, huruf: 4 }), p: [X4(k, m), 0, 0], masuk: 'diam', k: aktif ? 1.1 : 1 });
    });
    a.push({ id: 'lori', buat: loriKosong, p, masuk: 'diam', h: 0 }, { id: 'isi', rupa: r.bola.nilai, buat: () => nilai(n(r.bola.nilai), undefined, { t: 9, huruf: 5 }), p: [p[0], p[1] + 8, p[2]], masuk: 'diam', h: 0 });
    return { aktor: a, mon: { p: [57, 14, -15], k: 0.6 }, kam: { x: 0, y: 22, j: 146 }, sisik: [58, 0, 6, -0.5], ket: r.masuk ? `${n(r.cabang[r.di]!.label)} → ${n(r.cabang[r.di]!.tujuan)}` : r.judul ? t('guard clause: keluar lebih awal', 'guard clause: leave early') : undefined };
  },
  layar: { p: [54, 0, -15], k: 0.62 },
});
export default visual(isi);
