/** Visual voxel: function sebagai pabrik. `def` = cetak biru, argument jatuh ke corong parameter, hasil keluar lewat `return`. */
import type { Aktor } from '../voxel/mesin';
import { NADA, nilai, pabrik, slotPabrik } from '../voxel/benda';
import { papanNama } from '../voxel/model';
import { papanKartu, susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Fungsi';

const EN: Terjemah = {
  def: { nama: 'def & calling', kata: [
    '`def` **only creates** the function: Python keeps the blueprint under the name `greet`. Nothing has been printed yet.',
    'Calling `greet("Ani")`: the factory is built from the blueprint, and `"Ani"` drops into the `name` parameter slot.',
    'The function body runs: the gears turn and `print` shows the greeting.',
    'One blueprint can be used again and again with different contents. That is the point of a function: **write once, reuse often**.'] },
  param: { nama: 'parameters & defaults', kata: [
    'Three parameters. `discount=0` has a **default value**: you may leave it out when calling.',
    '**Positional** arguments fill the slots in order: `5000` goes to `price`, `3` to `qty`. `discount` stays 0.',
    '**Keyword** arguments are written with a name, so the order is free: `qty=2` goes straight to the `qty` slot.',
    'The rule: positional arguments must come **before** keyword ones. `total(price=5000, 2)` is rejected with a SyntaxError.',
    'Never use a list or dict as a default (`def f(x=[])`): the object is created once and shared by every call. Use `None` and create it inside.'] },
  return: { nama: 'return vs print', kata: [
    '`return` sends a value **back** to where the function was called, and the function ends right there.',
    '`area(4)`: the `side` slot gets 4, and the body calculates `4 * 4`.',
    'The result, 16, comes out through `return` and is caught by the name `room`.',
    'Because the result is a value, you can use it again in an expression: `room * 2`.',
    'Compare that with a function that only uses `print`: the text appears, but what comes back is **`None`**. You can\'t calculate with it.'] },
  komposisi: { nama: 'composition & docstrings', kata: [
    'Two small functions, one job each. Good functions are **short and focused**.',
    '`round_it(to_f(36.6))` is read from the **inside out**: `to_f` runs first.',
    'The result of `to_f` (97.88) flows on and becomes the argument of `round_it`.',
    'The final result is 98. The *docstring* (triple-quoted text on the first line of the body) explains what the function does: it shows up in `help(to_f)`.'] },
  scope: { nama: 'multiple values & scope', kata: [
    '`limit = 10` is created outside the function: **global scope**, readable from anywhere.',
    'When called, the function gets its own **local scope**.',
    '`low` and `over` are born in the local scope. `limit` is read from the global one because it isn\'t found locally.',
    '`return low, over` returns **two values** at once (a tuple), which is then unpacked into `a, b`.',
    'The function ends → its local scope **bursts**. `low` is gone: using it from outside gives a `NameError`.'] },
};

const isi = susun({
  judul: ['Pabrik function', 'The function factory'], daftar: DAFTAR, en: EN,
  nama: { sapa: 'greet', nama: 'name', Halo: 'Hello', harga: 'price', jumlah: 'qty', diskon: 'discount', luas: 'area', sisi: 'side', kamar: 'room', cetak_luas: 'print_area', 'x adalah None': 'x is None', ke_f: 'to_f', bulatkan: 'round_it', 'Celsius ke Fahrenheit.': 'Celsius to Fahrenheit.', 'Bulatkan ke derajat terdekat.': 'Round to the nearest degree.', batas: 'limit', cek: 'check', angka: 'nums', kecil: 'low', lewat: 'over' },
  tema: { def: 'padang', param: 'gugur', return: 'pantai', komposisi: 'salju', scope: 'sakura' },
  gambar: (s, { n, t, l }) => {
    const dua = s.mesin.length > 1, X = dua ? [-42, 6] : [-28], a: Aktor[] = [];
    s.mesin.forEach((m, k) => {
      const x = X[k]!, L = Math.max(40, m.params.length * (m.params.length > 2 ? 17 : 20) + 8);
      a.push({ id: `m${k}`, rupa: `${m.nama}-${m.status === 'biru'}`, buat: () => pabrik(n(m.nama), m.params.map((p) => n(p.nama)), m.status === 'biru'), p: [x, 0, -4], masuk: 'jatuh', data: { jalan: m.status === 'jalan' }, label: m.status === 'biru' ? { teks: t('cetak biru, belum dijalankan', 'blueprint, not run yet'), warna: '#2c5cf0', y: 26 } : undefined });
      m.params.forEach((p, j) => { if (p.isi) a.push({ id: `p${k}-${p.nama}`, rupa: p.isi, buat: () => nilai(n(p.isi!), undefined, { t: 9, huruf: 5 }), p: [x + slotPabrik(m.params.length, j), 27, -4], k: p.cara === 'default' ? 0.8 : 0.95, masuk: dua && k ? [x - 24, 6, 8] : 'jatuh', h: 34, tunda: 0.3 + j * 0.25, apung: m.status === 'jalan' ? 0.5 : 0, label: { teks: p.cara === 'nama' ? 'keyword' : p.cara === 'default' ? 'default' : t('posisi', 'positional'), warna: p.cara === 'nama' ? '#c0307a' : p.cara === 'default' ? '#5b6586' : '#5d3bb0', t: 1.2 } }); });
      if (m.lokal && !m.pecah) a.push(papanKartu('lokal', [x + 26, 33, -8], { l: 26, judul: t('scope lokal', 'local scope'), warna: NADA.toska, baris: m.lokal.length ? m.lokal.map((v) => `${n(v.nama)} = ${v.nilai}`) : ['…'] }, { apung: 0.6 }));
      if (m.keluar && !s.hasil) a.push({ id: `k${k}`, rupa: m.keluar.nilai, buat: () => nilai(m.keluar!.nilai), p: [x + L / 2 + (dua ? 5 : 16), 0, 10], masuk: [x + L / 2 - 2, 4, 0], h: 6, tunda: 0.6, label: { teks: 'return', warna: '#c2450f', kode: true, t: 1.6 } });
    });
    if (s.global) a.push(papanKartu('global', [20, 0, -10], { l: 24, kaki: true, judul: t('scope global', 'global scope'), warna: NADA.kuning, baris: s.global.map((g) => ({ t: `${n(g.nama)} = ${g.nilai}`, latar: g.sorot ? '#ffe48a' : undefined })) }));
    const pecah = s.mesin.some((m) => m.pecah);
    if (s.hasil) a.push({ id: 'hasil', rupa: s.hasil.nilai, buat: () => nilai(s.hasil!.nilai), p: [16, 0, 8], masuk: [-10, 4, 0], h: 8, tunda: 0.4 }, { id: 'nm', rupa: s.hasil.nama, buat: () => papanNama(n(s.hasil!.nama), 1), p: [16, 25, 4], masuk: 'jatuh', tunda: 1.1, apung: 0.7 });
    return { aktor: a, tali: s.hasil ? [{ id: 'th', dari: 'nm', ke: 'hasil', warna: 0xe0457f }] : undefined, mon: s.global ? { p: [56, 11, -15], k: 0.6 } : undefined, kam: { x: 0, y: 24, j: 140 }, ket: s.catatan,
      efek: pecah ? [{ t: 0.4, p: [4, 32, 0], warna: [0x5fdcc4, 0xffffff, 0x16ab8f], n: 50 }] : undefined, tag: l.kata.includes('SyntaxError') ? 'SyntaxError' : undefined };
  },
});
export default visual(isi);
