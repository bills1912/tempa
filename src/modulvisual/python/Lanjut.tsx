/** Visual voxel: comprehension sebagai jalur sortir, call stack dengan bola error yang jatuh, ember penghitung kata, dan class sebagai cetak biru. */
import type { Aktor } from '../voxel/mesin';
import { NADA, bingkai, bolaDuri, ember, jaring, nilai, pos } from '../voxel/benda';
import { ban, mesinCetak } from '../voxel/model';
import { papanKartu, susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Lanjut';

const EN: Terjemah = {
  comprehension: { nama: 'comprehension', kata: [
    'A list comprehension = loop + filter + transformation in one expression. Read it as: "**x * x** for every **x** in data, **if** x is even".',
    '3 arrives at the gate: 3 % 2 == 0? No → thrown out.', 'The `if` gate filters **before** the expression is calculated.',
    '8 passes, and the `x * x` machine turns it into 64.', '5 arrives at the gate: 5 % 2 == 0? No → thrown out.', '12 passes, and the `x * x` machine turns it into 144.',
    '7 arrives at the gate: 7 % 2 == 0? No → thrown out.', '4 passes, and the `x * x` machine turns it into 16.',
    'The result is a new list, `[64, 144, 16]`. The same shape works for dicts (`{k: v for ...}`) and sets (`{x for ...}`). When it gets long or nested, go back to a normal loop so it stays readable.'] },
  error: { nama: 'errors & try/except', kata: [
    'Every function call stacks a frame on the **call stack**. `main` calls `load_data`, which calls `read_number`.',
    '`int("12a")` fails: Python **raises** a `ValueError`, and a spiky ball appears on the top frame.',
    '`read_number` doesn\'t catch it, so its frame is abandoned and the ball **falls** to the caller.',
    '`load_data` doesn\'t catch it either. The ball keeps falling until `main`, which has a **net**: `try/except ValueError`.',
    'The `finally` block always runs, error or not: the place to close files or connections. Catch **specific** errors; a bare `except:` hides bugs.'] },
  teks: { nama: 'text processing', kata: [
    '`.lower().split()` breaks the text into a list of words.',
    '`counts[w] = counts.get(w, 0) + 1`: each word goes into its own bucket, and the bucket grows by one.',
    'Another "coffee" goes in → 2.', 'Another "coffee" goes in → 3.',
    '`sorted(..., key=..., reverse=True)` orders them from most to least. `collections.Counter` does all of this in one line: `Counter(words).most_common()`.'] },
  class: { nama: 'classes & dataclasses', kata: [
    'A class is a **blueprint**. `@dataclass` writes `__init__` and `__repr__` for you from the list of fields.',
    'Calling `Account("Ani", 50)` builds a new **object** from the blueprint, with its own attributes.',
    'A second object from the same blueprint, with separate data. `balance` uses the default, 0.',
    'A **method** is a function that belongs to a class. `self` is the object it was called on: `a.deposit(25)` changes the balance of `a` only.',
    '`@property` lets you read a method like an attribute (`a.rich`, no parentheses). Good for derived values or validation.',
    '`print(b)` uses the `__repr__` written by dataclass: neat, and you didn\'t have to write it.'] },
};
const isi = susun({
  judul: ['Python lanjutan dalam gambar', 'Intermediate Python in pictures'], daftar: DAFTAR, en: EN,
  nama: { kuadrat: 'squares', baca_angka: 'read_number', muat_data: 'load_data', teks: 'text', 'data rusak': 'bad data', selesai: 'done', 'Kopi teh kopi susu teh kopi': 'Coffee tea coffee milk tea coffee', kopi: 'coffee', teh: 'tea', susu: 'milk', kata: 'words', hitung: 'counts', Rekening: 'Account', nama: 'name', saldo: 'balance', setor: 'deposit', jumlah: 'amount', kaya: 'rich', Budi: 'Ben' },
  tema: { comprehension: 'pantai', error: 'senja', teks: 'hutan', class: 'gugur' },
  gambar: (s, { n, t, i }) => {
    const a: Aktor[] = [];
    if (s.sabuk) {
      const b = s.sabuk, kerja = b.barang.some((q) => q.pos === 'mesin');
      a.push({ id: 'ban', buat: () => ban(78), p: [-22, 0, 8], masuk: 'diam', data: { kerja: [0, 1.6] } }, { id: 'pos', rupa: `${b.barang.some((q) => q.pos === 'gerbang')}-${kerja}`, buat: () => pos(b.syarat, b.barang.some((q) => q.pos === 'gerbang') ? false : kerja ? true : null, 28, 24), p: [-25, 0, -5], masuk: 'jatuh' });
      a.push({ id: 'mesin', buat: () => { return mesinCetak(b.ekspr); }, p: [6, 0, -6], masuk: 'jatuh', k: 0.72, data: kerja ? { kerja: [0.8, 1.7] } : {} });
      const antre = b.barang.map((q, k) => ({ q, k })).filter(({ q }) => q.pos === 'antre');
      b.barang.forEach((q, k) => {
        const ke = antre.findIndex((z) => z.k === k);
        if (q.pos === 'antre') a.push({ id: `x${k}`, rupa: 'asal', buat: () => nilai(q.nilai, 'int', { t: 9, huruf: 5 }), p: [-38 - ke * 11, 5, 8], k: 0.85, masuk: 'jatuh', tunda: ke * 0.07 });
        else if (q.pos === 'gerbang') a.push({ id: `x${k}`, rupa: 'asal', buat: () => nilai(q.nilai, 'int', { t: 9, huruf: 5 }), p: [-25, 8, 9], masuk: 'diam' });
        else if (q.pos === 'buang') a.push({ id: `x${k}`, rupa: 'asal', buat: () => nilai(q.nilai, 'int', { t: 9, huruf: 5 }), p: [-46 + k * 7, 0, 24], k: 0.62, masuk: 'diam', h: 10 });
        else if (q.pos === 'mesin') a.push({ id: `x${k}`, rupa: 'asal', buat: () => nilai(q.nilai, 'int', { t: 9, huruf: 5 }), p: [-6, 6, -4], k: 0, masuk: 'diam', jalur: [{ t: 0.1, d: 0.6, p: [-24, 5, 8], k: 0.9 }, { t: 0.7, d: 0.4, p: [-7, 7, -2], k: 0.7 }, { t: 1.1, d: 0.1, k: 0 }] }, { id: `h${k}`, buat: () => nilai(q.jadi!, 'khusus', { t: 9, huruf: 5 }), p: [12, 5, 8], masuk: [10, 6, -4], tunda: 1.5 });
      });
      b.hasil.forEach((v, k) => a.push({ id: `h${b.barang.findIndex((q) => q.jadi === v)}`, buat: () => nilai(v, 'khusus', { t: 9, huruf: 5 }), p: [-6 + k * 18, 0, 24], masuk: 'diam', h: 6 }));
      return { aktor: a, kam: { x: -2, y: 22, j: 144 }, ket: b.hasil.length ? `${n('kuadrat')} = [${b.hasil.join(', ')}]` : undefined };
    }
    if (s.tumpukan) {
      const q = s.tumpukan;
      q.bingkai.forEach((b, k) => a.push({ id: `f${k}`, rupa: `${b.st}`, buat: () => bingkai(n(b.nama), b.st, 54), p: [-26, k * 11, 0], masuk: 'jatuh', tunda: k * 0.35 }));
      if (q.bola !== undefined) a.push({ id: 'bola', buat: bolaDuri, p: [q.bola === 0 ? 10 : 12, q.bola === 0 ? 6 : q.bola * 11 + 2, 8], masuk: 'muncul', h: 8, tunda: 0.2, label: { teks: 'ValueError', kode: true, warna: '#b52a2c' } });
      a.push({ id: 'jaring', buat: () => jaring(22), p: [12, 0, 6], masuk: 'jatuh', label: q.bola === 0 || q.finally ? { teks: 'except ValueError', kode: true, warna: '#23804a', bawah: true, y: 0 } : undefined });
      if (q.finally) a.push(papanKartu('finally', [-26, 38, 0], { l: 50, judul: 'finally', baris: [t('selalu jalan, error atau tidak', 'always runs, error or not')], huruf: 3.4, warna: NADA.toska }, { masuk: 'jatuh' }));
      return { aktor: a, ket: q.bola === 0 ? t('tertangkap oleh try/except', 'caught by try/except') : undefined };
    }
    if (s.ember) {
      const e = s.ember, x = (k: number) => -48 + k * 28, isi: Record<number, number> = {};
      e.isi.forEach((q, k) => a.push({ id: `e${k}`, buat: () => ember([NADA.cokelat, NADA.toska, NADA.langit][k]!), p: [x(k), 0, 2], k: 1.15, masuk: 'jatuh', label: { teks: `${n(q.k)}: ${q.n}`, kode: true, warna: '#1a2045', bawah: true, y: 0 } }));
      e.kata.forEach((q, k) => { const di = q.ke; if (di === undefined) { a.push({ id: `k${k}`, buat: () => nilai(n(q.w), 'str', { t: 7, huruf: 3.8 }), p: [-54 + k * 17, 44, -2], masuk: 'jatuh', tunda: k * 0.08 }); return; } const u = (isi[di] = (isi[di] ?? 0) + 1); a.push({ id: `k${k}`, buat: () => nilai(n(q.w), 'str', { t: 7, huruf: 3.8 }), p: [x(di), 6 + u * 7.4, 2], masuk: 'diam', h: 10 }); });
      return { aktor: a, kam: { x: 0, y: 25, j: 142 } };
    }
    const k = s.kelas!;
    a.push(papanKartu('kelas', [-44, 6, -4], { l: 32, judul: `class ${n(k.nama)}`, warna: NADA.langit, huruf: 3.6, baris: [...(k.dataclass ? [{ t: '@dataclass', w: '#5d3bb0' }] : []), ...k.field.map((f) => n(f)), { t: `${n('setor')}(self, ${n('jumlah')})`, w: '#1f43bf' }, { t: `@property ${n('kaya')}`, w: '#1f43bf' }] }, { masuk: 'jatuh', label: { teks: t('cetak biru', 'blueprint'), warna: '#1f43bf' } }));
    k.objek.forEach((o, j) => a.push(papanKartu(`o${j}`, [-9 + j * 25, 6, 4], { l: 24, judul: o.nama, warna: j ? NADA.merahMuda : NADA.toska, huruf: 3.4, baris: o.attr.map((q) => ({ t: `${n(q.k)} = ${n(q.v)}`, latar: q.st === 'ubah' ? '#ffd9a8' : undefined })) }, { masuk: [-44, 14, -2], h: 14, tunda: 0.2, label: k.panggil?.di === j ? { teks: `.${n(k.panggil.method)} → ${n(k.panggil.hasil)}`, kode: true, warna: '#c2450f' } : undefined })));
    return { aktor: a, mon: { p: [56, 11, -15], k: 0.6 }, ket: i === 5 ? 'print(b)' : undefined };
  },
  layar: { p: [52, 0, -15], k: 0.66 },
});
export default visual(isi);
