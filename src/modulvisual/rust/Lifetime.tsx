/** Visual voxel: lifetime sebagai menara yang tingginya sepanjang baris hidupnya, dan Rc sebagai kapal bersama dengan penghitung pemilik. */
import type { Aktor, Tali } from '../voxel/mesin';
import { NADA, bolaDuri, kapal, titik, ubin } from '../voxel/benda';
import { papanKode, papanNama } from '../voxel/model';
import { kartuError } from '../voxel/rangkai';
import { susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Lifetime';

const EN: Terjemah = {
  lifetime: { nama: "lifetime 'a", kata: [
    'Every variable has a **lifetime**: the range of lines in which it is alive. The bars on the right show that range.', '`x` is born inside the block, so its bar is short: line 3 to 5.',
    '`r = &x` borrows `x`. The blue rope: `r` points at data that belongs to `x`.',
    'On line 5, `x` dies and its memory is thrown away. Line 6 still uses `r`: a **dangling** reference to memory that is gone. The borrow checker compares the bars and refuses.',
    'The fix: create `x` first, outside the block. Now the bar of `x` wraps around every use of `r`. The rule: **a reference may not outlive its owner**.',
    "In a function signature, the compiler needs to know which reference is returned. `<'a>` says: the result lives **as long as the shorter** of the two arguments.",
    "`p` is used on line 5, still inside the bar of `b` (the shorter one), so it passes. A lifetime **doesn't change** how long data lives; it is only a label so the compiler can check."] },
  rc: { nama: 'Rc & RefCell', kata: [
    'Sometimes one piece of data needs **many owners** (graph nodes, for example). `Rc::new` puts the data on the heap together with an owner counter.',
    '`Rc::clone(&a)` does **not** copy the ship. It only makes a new pointer and raises the count to 2.', 'A third owner, `c`, is born inside the block: the count is 3.',
    '`Rc` only gives read access. To change shared contents, wrap the data in a `RefCell`: `borrow_mut()` checks the borrowing rules **at runtime** (a panic if another borrow is active).',
    'The block ends and `c` is dropped: the count goes down to 2. The ship lives on, because it still has owners.', '`drop(b)` lets go of one more: 1 left.',
    'The last owner leaves: the count is 0, and **only then** is the ship\'s memory freed. For many threads, use `Arc` (atomic) and `Mutex`.'] },
};
const W: Record<string, number> = { r: NADA.langit, p: NADA.langit, x: NADA.kuning, a: NADA.kuning, b: NADA.merahMuda };
const isi = susun({
  rust: true, judul: ['Berapa lama data hidup?', 'How long does data live?'], daftar: DAFTAR, en: EN,
  nama: { terpanjang: 'longest', '"kapal"': '"ship"', '"ikan"': '"fish"', Kapal: 'Ship', muatan: 'cargo', 'a di-drop': 'a is dropped' }, tema: { lifetime: 'senja', rc: 'pantai' },
  gambar: (s, { n, t }) => {
    const a: Aktor[] = [], tali: Tali[] = [];
    if (s.jenis === 'lifetime') {
      const y = (b: number) => 50 - b * 8.4, x = (k: number) => 6 + k * 13;
      s.kode.forEach((k, i) => a.push({ id: `k${i}`, rupa: `${k}-${s.baris === i + 1}`, buat: () => papanKode(n(k).replace(/ {4}/g, '  '), s.baris === i + 1 ? (s.bahaya ? 'baca' : 'jalan') : 'diam', 54), p: [-32, y(i + 1), 0], masuk: 'jatuh', tunda: i * 0.06, h: 0 }));
      s.batang.forEach((b, k) => { const h = Math.round((b.sampai - b.dari + 1) * 8.4 - 1); a.push({ id: `b-${b.nama}`, rupa: `${h}`, buat: () => ubin('', W[b.nama]!, { l: 8, t: h, d: 6 }), p: [x(k), y(b.sampai), 0], masuk: 'muncul', label: { teks: b.label, kode: true, warna: '#1a2045' } }); if (b.pakai) a.push({ id: `u-${b.nama}`, rupa: `${!!s.bahaya}`, buat: () => titik(s.bahaya ? NADA.merah : NADA.putih, 2.4), p: [x(k), y(b.pakai) + 1.6, 6], masuk: 'jatuh', tunda: 0.4 }); });
      if (s.pinjam) { const [d, k] = s.pinjam.map((q) => s.batang.findIndex((b) => b.nama === q)) as [number, number], yy = y(4) + 3; a.push({ id: 'pa', buat: () => titik(NADA.langit, 1.5), p: [x(d) + 4, yy, 5], masuk: 'muncul' }, { id: 'pb', buat: () => titik(NADA.langit, 1.5), p: [x(k) - 4, yy, 5], masuk: 'muncul' }); tali.push({ id: 'pinjam', dari: 'pa', ke: 'pb', lurus: true, warna: 0x5fd0ff }); }
      if (s.bahaya) a.push({ id: 'duri', buat: bolaDuri, p: [x(1), y(6) - 1, 4], k: 0.7, masuk: 'jatuh', tunda: 0.5, label: { teks: t('x sudah tidak ada', 'x is gone'), warna: '#b52a2c' } });
      a.push(...kartuError(s.error, [45, 48, -8], 42));
      return { aktor: a, tali, kam: { x: 0, y: 24, j: 140 }, ket: s.ok ? t('reference selalu di dalam umur pemiliknya ✓', 'the reference stays inside its owner\'s lifetime ✓') : undefined };
    }
    const urut = ['a', 'b', 'c'];
    if (!s.bebas) a.push({ id: 'kapal', buat: kapal, p: [-20, 2, 4], k: 1.35, masuk: 'jatuh' }, { id: 'hitung', rupa: `${s.hitung}`, buat: () => ubin(`${s.hitung}`, NADA.ungu, { l: 18, t: 18, huruf: 12 }), p: [22, 8, 2], masuk: 'muncul', label: { teks: 'strong_count', kode: true, warna: '#5d3bb0' } });
    if (s.refcell && !s.bebas) a.push({ id: 'muatan', buat: () => ubin('5t', NADA.hijau, { l: 11, t: 8, huruf: 4.6, d: 8 }), p: [-13, 11, 6], masuk: 'jatuh', h: 20 });
    s.pemilik.forEach((p) => { a.push({ id: `o${p}`, buat: () => papanNama(p, 2), p: [-46 + urut.indexOf(p) * 26, 37, 0], masuk: 'jatuh', apung: 0.7 }); tali.push({ id: `t${p}`, dari: `o${p}`, ke: 'kapal', warna: 0xc3a8ff }); });
    return { aktor: a, tali, ket: s.bebas ? t('count = 0, memori dibebaskan', 'count = 0, the memory is freed') : undefined, efek: s.bebas ? [{ t: 0.2, p: [-20, 14, 6], n: 60 }] : undefined };
  },
});
export default visual(isi, undefined, false);
