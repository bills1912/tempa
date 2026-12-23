/** Visual voxel: koleksi. list = kereta gerbong ber-index, tuple = kotak kaca tersegel, dict = lemari loker, set = dua lingkaran di lantai. */
import type { Aktor, V3 } from '../voxel/mesin';
import { NADA, bingkaiDeteksi, cakram, kubah, loker, nilai, panah } from '../voxel/benda';
import { gerbong, lokomotif, palu, papanNama } from '../voxel/model';
import { papanKartu, susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Koleksi';

const EN: Terjemah = {
  list: { nama: 'list', kata: [
    'A list is a train of wagons in order. Every wagon has an **index** starting from **0**, and negative indexes count from the back (-1 = last).',
    '`fruits[0]` takes the first wagon, `fruits[-1]` the last one.',
    '`append` hooks a new wagon onto the **end**. A list can be changed (*mutable*): same object, more contents.',
    '`fruits[1] = "grape"` replaces what is in wagon 1.',
    '`pop()` unhooks the last wagon and hands it to you. `len(fruits)` is now 3.',
    'There is no wagon at `fruits[5]` → `IndexError`. The highest index is always `len - 1`.'] },
  slice: { nama: 'slicing & sorting', kata: [
    'Six values. The slice `a[start:stop]` takes a piece: **start is included, stop is not**.',
    '`scores[1:4]` → indexes 1, 2, 3, inside the yellow frame. The result is a **new list**; the original doesn\'t change.',
    'The third number is the step: `scores[::2]` takes every second wagon from start to end.',
    '`scores[-2:]` = the last two. Leaving a part empty means "from the start" or "to the end".',
    '`sorted(scores)` builds a new, ordered list: the wagons swap places from small to large.',
    '`reverse=True` flips the order. The difference with `scores.sort()`: that method **changes the original list** and returns `None`.'] },
  tuple: { nama: 'tuple, enumerate, zip', kata: [
    'A tuple is written with plain parentheses. Like a list it is ordered and indexed, but it is **sealed**: it can\'t be changed (*immutable*).',
    'Replacing an item in a tuple is rejected with a `TypeError`. Good for data that belongs together, like coordinates.',
    '`enumerate` pairs every value with its position number.',
    'Each round gives a tuple `(number, value)` that is unpacked straight into `i, n`.',
    '`zip` joins two lists: items in the same position become a pair. It stops at the **shortest** list.',
    'The result: `("Ani", 90)`, `("Ben", 75)`, `("Cici", 82)`.'] },
  dict: { nama: 'dict', kata: [
    'A dict is a wall of lockers. Each locker has a unique **key** on its label, and the **value** inside.',
    '`student["city"]`: the key is *hashed* into an address, so Python goes straight to the right locker without checking them one by one. That is why a dict is so fast.',
    'Assigning to a key that **already exists** replaces its contents.',
    'Assigning to a **new** key creates a new locker.',
    'A key that doesn\'t exist → `KeyError`.',
    '`.get(key, fallback)` is safer: it returns the fallback when the key is missing. `.items()` gives you key-value pairs to loop over.'] },
  set: { nama: 'sets & string methods', kata: [
    'A set is a collection **without duplicates** and without order. The second `"py"` melts into the first one.',
    'Two sets can be compared like a Venn diagram.',
    '`a & b` (intersection) = what is in both.',
    '`a | b` (union) = everything, without duplicates.',
    '`a - b` (difference) = what is only in `a`.',
    'String methods never change the original text (strings are immutable too): each one returns a **new string**, so you can chain them.'] },
};
const isi = susun({
  judul: ['Gudang koleksi Python', 'The Python collections warehouse'], daftar: DAFTAR, en: EN,
  nama: { buah: 'fruits', apel: 'apple', mangga: 'mango', jeruk: 'orange', nanas: 'grape', nilai: 'scores', nama: 'name', skor: 'score', titik: 'point', Budi: 'Ben', siswa: 'student', kota: 'city', umur: 'age', hobi: 'hobby', catur: 'chess', teks: 'text', kata: 'words', 'Belajar Python Seru': 'Learning Python Rocks', 'belajar python seru': 'learning python rocks', 'belajar-python-seru': 'learning-python-rocks', belajar: 'learning', seru: 'rocks' },
  tema: { list: 'gurun', slice: 'tambang', tuple: 'salju', dict: 'sakura', set: ['malam', 'malam', 'malam', 'malam', 'malam', 'padang'] },
  gambar: (s, { n, t, i }) => {
    const a: Aktor[] = [];
    if (s.gerbong) {
      const g = s.gerbong, banyak = g.length > 4, jarak = banyak ? 16.5 : 23, L = banyak ? 14 : 20, x = (k: number) => (banyak ? -38 : -30) + k * jarak;
      a.push({ id: 'loko', buat: lokomotif, p: [-57, 1, 24], r: Math.PI, masuk: 'diam', k: 0.9 });
      g.forEach((q, k) => {
        a.push({ id: `w${k}`, buat: () => gerbong(`[${k}]`, 'slot', L), p: [x(k), 1, 24], masuk: q.st === 'baru' ? [80, 1, 24] : 'diam' });
        a.push({ id: `n-${q.id}`, buat: () => nilai(n(q.nilai), undefined, { t: 9, huruf: banyak ? 5 : 4.4 }), p: [x(k), q.st === 'pilih' ? 18 : 10, 24], k: q.st === 'redup' ? 0.68 : banyak ? 1 : 0.95, masuk: q.st === 'baru' ? [80, 10, 24] : 'jatuh', h: banyak ? 12 : 0, tunda: banyak ? k * 0.06 : 0 });
      });
      if (s.nama) a.push({ id: 'nama', rupa: s.nama, buat: () => papanNama(n(s.nama!), 0), p: [Math.max(-34, -60 + n(s.nama).length * 1.9), 31, -2], masuk: 'jatuh', apung: 0.7 });
      if (s.jendela && !s.jendela.langkah) { const j = s.jendela, w = (j.sampai - j.dari) * jarak; a.push({ id: 'jendela', rupa: `${j.dari}-${j.sampai}`, buat: () => bingkaiDeteksi(w, 29, 0xffd23f), p: [(x(j.dari) + x(j.sampai - 1)) / 2, 2, 31], masuk: 'muncul', tunda: 0.5 }); }
      return { aktor: a, kam: { x: 0, y: 22, j: 146 }, sisik: [-54, 19, 24, 0.35], cek: s.gerbong.length < 4 && i === 5 && s.nama === 'buah' ? [52, 0, 14, -0.45] : undefined, mon: { p: [53, 25, -15], k: 0.6 }, tag: i === 4 && s.nama === 'buah' ? 'pop() → "kiwi"' : undefined, ket: s.jendela?.langkah ? n('nilai[::2]') : s.jendela ? n(`nilai[${s.jendela.dari === 4 ? '-2:' : '1:4'}]`) : undefined };
    }
    if (s.kapsul) {
      a.push({ id: 'kubah', buat: () => kubah(62), p: [-24, 0, 0], masuk: 'jatuh' });
      s.kapsul.isi.forEach((v, k) => a.push({ id: `k${k}`, buat: () => nilai(v), p: [-39 + k * 30, 5, 0], masuk: 'jatuh', label: { teks: `[${k}]`, kode: true, warna: '#1f43bf', y: 21 } }));
      if (s.kapsul.tolak) a.push({ id: 'palu', buat: palu, p: [-40, 26, 2], r: 0.5, masuk: [-40, 56, 2], tunda: 0.3 });
      return { aktor: a, ket: s.kapsul.tolak ? 'TypeError' : n('titik = (3.59, 98.67)'), efek: s.kapsul.tolak ? [{ t: 1.4, p: [-38, 27, 6], warna: [0xe8413c, 0xffffff] }] : undefined };
    }
    if (s.resleting) {
      const r = s.resleting;
      a.push(papanKartu('judul', [-24, 46, -8], { l: 46, baris: [{ t: n(r.judul) }], huruf: 4.6, warna: NADA.ungu }, { apung: 0.4 }));
      r.kiri.forEach((v, k) => { const x = -50 + k * 27, tutup = k < r.n; a.push({ id: `a${k}`, rupa: v, buat: () => nilai(n(v)), p: [x, tutup ? 12.5 : 27, 4], masuk: 'jatuh', tunda: k * 0.35, h: 0 }, { id: `b${k}`, rupa: r.kanan[k], buat: () => nilai(n(r.kanan[k]!)), p: [x, 0, 4], masuk: 'jatuh', tunda: k * 0.12, label: tutup ? { teks: `(${n(v)}, ${n(r.kanan[k]!)})`, kode: true, warna: '#5d3bb0', bawah: true, y: -1, t: 0.6 + k * 0.35 } : undefined }); });
      return { aktor: a, kam: { x: 0, y: 25, j: 142 } };
    }
    if (s.loker) {
      const x = (k: number) => -52 + k * 23;
      s.loker.forEach((q, k) => a.push({ id: `l${k}`, rupa: `${q.nilai}-${q.st}`, buat: () => loker(n(q.kunci), n(q.nilai), q.st), p: [x(k), 0, -2], k: 0.9, masuk: 'jatuh', tunda: q.st === 'baru' ? 0.2 : k * 0.12 }));
      if (s.sinar) {
        const k = s.loker.findIndex((q) => q.kunci === s.sinar), tx = k < 0 ? -12 : x(k);
        a.push({ id: 'kunci', rupa: s.sinar, buat: () => nilai(n(s.sinar!), 'str', { t: 8, huruf: 4.4 }), p: [tx, 37, 4], masuk: [-50, 40, 4], apung: 0.6 });
        if (k >= 0) a.push({ id: 'panah', buat: () => panah(NADA.jingga), p: [tx, 27, 2], masuk: 'muncul', tunda: 1, apung: 0.8 });
      }
      return { aktor: a, mon: { p: [56, 11, -15], k: 0.6 }, ket: s.hilang ? "KeyError: 'email'" : s.sinar ? n('siswa["kota"] → "Medan"') : undefined };
    }
    if (s.gelembung) {
      const g = s.gelembung, b = g.b ?? [], mode = g.mode;
      a.push({ id: 'A', buat: () => cakram(b.length ? 27 : 30, NADA.biru), p: [b.length ? -38 : -26, 0, 0], masuk: 'muncul', label: { teks: 'a', kode: true, warna: '#1f43bf', bawah: true, y: 0 } });
      if (b.length) a.push({ id: 'B', buat: () => cakram(27, NADA.merahMuda), p: [-3, 0.3, 0], masuk: 'muncul', label: { teks: 'b', kode: true, warna: '#c0307a', bawah: true, y: 0 } });
      const semua = [...new Set([...g.a, ...b])], hit: Record<string, number> = {};
      semua.forEach((v) => {
        const da = g.a.includes(v), db = b.includes(v), z = da && db ? 'dua' : da ? 'a' : 'b', k = (hit[z] = (hit[z] ?? -1) + 1), masuk = !mode || mode === 'gabung' || (mode === 'irisan' ? da && db : da && !db);
        const p: V3 = b.length ? [z === 'dua' ? -20 : z === 'a' ? -51 : 11, 1 + k * 12, z === 'dua' ? 3 : 0] : [-44 + k * 18, 1, 0];
        a.push({ id: `s${v}`, rupa: `${v}-${masuk}`, buat: () => nilai(v, masuk ? (mode ? 'khusus' : 'str') : 'abu', { t: 9, huruf: 4.8 }), p: [p[0], p[1] + (mode && masuk ? 2 : 0), p[2]], k: masuk ? (mode ? 1.08 : 1) : 0.7, masuk: 'jatuh' });
      });
      if (g.dup) a.push({ id: 'dup', buat: () => nilai(g.dup!, 'str', { t: 9, huruf: 4.8 }), p: [-44, 12, 0], masuk: 'jatuh', tunda: 0.7, jalur: [{ t: 2, d: 0.5, p: [-44, 2, 0] }, { t: 2.4, d: 0.15, k: 0 }] });
      return { aktor: a, ket: mode === 'irisan' ? 'a & b' : mode === 'gabung' ? 'a | b' : mode === 'selisih' ? 'a - b' : undefined };
    }
    const r = s.rantai!;
    r.forEach((q, k) => { const l = Math.max(34, n(q.teks).length * 2.5 + 4); a.push(papanKartu(`r${k}`, [-60 + l / 2, 41 - k * 10, k * 2 - 4], { l, baris: [{ t: n(q.teks) }], huruf: 4, warna: [NADA.abuTua, NADA.biru, NADA.toska, NADA.ungu, NADA.jingga][k] }, { masuk: 'muncul', tunda: k * 0.45, label: q.method ? { teks: q.method, kode: true, warna: '#c2450f', y: 8, t: k * 0.45 + 0.3 } : undefined })); });
    return { aktor: a, ket: t('setiap method mengembalikan string baru', 'every method returns a new string') };
  },
  layar: { p: [52, 0, -15], k: 0.66 },
});
export default visual(isi);
