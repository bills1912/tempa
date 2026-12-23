/** Visual voxel: ownership. Variable (kartu di rak stack, atas) memegang tali ke balok huruf di heap (bawah). Tali kuning = pemilik, biru = pinjaman baca, jingga = pinjaman tulis. */
import type { Aktor, Tali } from '../voxel/mesin';
import { NADA, ubin } from '../voxel/benda';
import { MON, kartuError } from '../voxel/rangkai';
import { papanKartu, susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Ownership';

const EN: Terjemah = {
  string: { nama: '&str vs String', kata: [
    'The literal `"blue"` is already baked into the program (read-only data). `a: &str` only **borrows** that text: it holds a pointer + a length.',
    '`String::from` asks for memory on the **heap** and copies "blue" there. The variable `b` on the stack keeps three numbers: `ptr`, `len`, `cap`.',
    '`push_str(" moon")` needs 9 bytes, but the capacity is only 4. The String asks for a bigger heap block, copies the old contents, then frees the old block.',
    'In short: `&str` = borrowed text (can\'t grow), `String` = owner of text on the heap (can grow, needs `mut`).'] },
  move: { nama: 'move, clone & Copy', kata: [
    '`s1` owns the text "tea!" on the heap. **Every value has exactly one owner.**',
    '`let s2 = s1;` copies only the three numbers on the stack (ptr, len, cap), **not** what is on the heap. Ownership **moves**: `s1` is no longer valid.',
    'Using `s1` after the move is rejected. If it were allowed, two variables would free the same heap block (a *double free*).',
    '`clone()` copies **what is on the heap** too: a new block, a new owner. That is expensive for big data, which is why you have to write it out.',
    'Numbers such as `i32` live entirely on the stack and have the **Copy** trait: `let m = n;` copies the value, and both can still be used.',
    'Everything that is still valid can be printed.',
    'The end of the scope: every **owner** calls `drop` and frees its heap block, exactly once. `s1` owns nothing any more, so nothing is freed twice.'] },
  borrow: { nama: '& and &mut', kata: [
    '`s` owns "ai" on the heap.', '`&s` is a **read borrow**. There can be **many** read borrows at once, because nobody changes the data.',
    'Both of them read. The owner is still `s`; a borrow never frees memory.',
    '`&mut s` is a **write borrow**. The rule: while a write borrow exists, there may be **no other borrow**, neither read nor write.',
    '`w.push(\'!\')` changes the data through the write borrow: "ai" becomes "ai!".',
    'The problem is on line 7: `r1` is still used **after** `w` was made. So a reader and a writer are alive at the same time, while the writer can change the data that is being read.',
    'Delete line 7 and everything passes: a borrow only lives until its **last use** (line 4), so when `w` is made, the readers have already given it back. The golden rule: **many `&` OR one `&mut`**.'] },
};
const WT = { milik: 0xffd23f, baca: 0x5fb4ff, tulis: 0xff8a3d };
const isi = susun({
  rust: true, judul: ['Ownership: siapa memegang data?', 'Ownership: who holds the data?'], daftar: DAFTAR, en: EN,
  nama: { 'halo dunia': 'blue moon', halo: 'blue', ' dunia': ' moon', kopi: 'tea!', disalin: 'copied', '10 · cap 10': '9 · cap 9' }, tema: { string: 'salju', move: 'padang', borrow: 'sakura' },
  gambar: (s, { n, t, sk }) => {
    const a: Aktor[] = [], tali: Tali[] = [], KX: Record<string, number> = { a: -46, b: -2, s1: -49, s2: -24, s3: 1, n: 26, s: -21, r1: -48, r2: -21, w: 6 }, BX: Record<string, number> = { h1: -2, h2: -2, h: -30, hc: 6 }, BO = sk === 'borrow';
    a.push({ id: 'lh', buat: () => ubin('HEAP', NADA.ungu, { l: 16, t: 6, huruf: 4 }), p: sk === 'string' ? [36, 0, 0] : [-57, 0, -7], masuk: 'muncul' }, { id: 'ls', buat: () => ubin('STACK', NADA.tinta, { l: 18, t: 6, huruf: 4 }), p: [BO ? 6 : -52, BO ? 25 : 49, -7], masuk: 'muncul' });
    if (s.statis) a.push({ id: 'statis', buat: () => ubin(n('"halo"'), NADA.hijau, { l: 24, t: 10, huruf: 5 }), p: [-47, 0, 6], masuk: 'muncul', label: { teks: t('data read-only', 'read-only data'), warna: '#23804a', bawah: true, y: 0 } });
    s.kartu.forEach((k) => {
      const mati = k.status === 'pindah' || k.status === 'drop', pinjam = k.tipe.startsWith('&') && BO, w = k.status === 'tolak' ? NADA.merah : mati ? NADA.abu : k.status === 'baru' ? NADA.hijau : k.status === 'ubah' ? NADA.jingga : k.status === 'baca' ? NADA.langit : NADA.biru;
      a.push(papanKartu(`k-${k.id}`, [KX[k.id]!, pinjam ? 45 : BO ? 23 : 27, 0], { l: 24, judul: `${k.nama}: ${k.tipe}`, warna: w, huruf: 3.2, baris: [n(k.isi).startsWith('ptr · ') ? n(k.isi).slice(6).replace(' · ', '  ') : n(k.isi)] }, { k: mati ? 0.86 : 1, masuk: 'jatuh', label: k.status === 'pindah' ? { teks: 'MOVED', kode: true, warna: '#5b6586' } : k.status === 'drop' ? { teks: 'drop()', kode: true, warna: '#b52a2c' } : undefined }));
    });
    s.blok.forEach((b) => {
      const h = [...n(b.isi)], cap = Math.min(b.cap, b.cap > 4 && h.length < b.cap ? h.length : b.cap), L = cap > 4 ? 5 : 8, S = L + 0.6, w = cap * S + 3;
      a.push({ id: `b-${b.id}`, rupa: `${b.status === 'drop'}`, buat: () => ubin('', b.status === 'drop' ? NADA.abu : 0x5d3bb0, { l: Math.round(w), t: 3, d: 14 }), p: [BX[b.id]!, 0, 2], masuk: 'jatuh', tunda: b.status === 'salin' ? 0.3 : 0 });
      for (let k = 0; k < cap; k++) if (b.status !== 'drop') a.push({ id: `h-${b.id}-${k}`, rupa: h[k] ?? 'kosong', buat: () => ubin(h[k] ?? '', h[k] ? (b.status === 'ubah' && (cap > 4 ? k > 3 : k === h.length - 1) ? NADA.jingga : NADA.ungu) : 0xb9c3dc, { l: L, t: 9, huruf: L > 5 ? 5.4 : 4.6, d: 6 }), p: [BX[b.id]! - w / 2 + 1.5 + L / 2 + k * S, 3, 2], masuk: b.status === 'salin' ? [BX.h! + k * 4, 5, 6] : 'jatuh', tunda: k * 0.05, h: 8 });
      if (b.status !== 'drop') a.push({ id: `p-${b.id}`, buat: () => ubin('', 0xffffff, { l: 1, t: 12, d: 1 }), p: [BX[b.id]!, 0, -4], k: 1, masuk: 'diam' });
    });
    s.panah.forEach((p) => tali.push({ id: `${p.dari}-${p.jenis}`, dari: `k-${p.dari}`, ke: p.jenis === 'milik' ? `p-${p.ke}` : p.ke === 'statis' ? 'statis' : `k-${p.ke}`, warna: WT[p.jenis] }));
    a.push(...kartuError(s.error, BO ? [22, 30, 4] : [24, 60, 4], BO ? 58 : 44));
    return { aktor: a, tali, mon: BO ? { p: [57, 24, -15], k: 0.6 } : MON, kam: { x: 0, y: 28, j: 148 } };
  },
});
export default visual(isi, undefined, false);
