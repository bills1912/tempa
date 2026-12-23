/** Visual voxel: trait sebagai kontrak. Generic: compiler mencetak salinan function per type. `dyn`: pointer kedua menunjuk vtable yang dicari saat runtime. */
import type { Aktor, Tali } from '../voxel/mesin';
import { NADA, balokBentuk, pabrik, ubin } from '../voxel/benda';
import { MON } from '../voxel/rangkai';
import { papanKartu, susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR, LUAS, RUMUS, URUT, type Bentuk } from './isi/Trait';

const N: Record<Bentuk, string> = { Lingkaran: 'Circle', Persegi: 'Square', Segitiga: 'Triangle' };
const EN: Terjemah = {
  generic: { nama: 'generics & trait bounds', kata: [
    '`trait Shape` is a **contract**: every type that wants to be called a Shape must have `fn area(&self) -> f64`. Three types have signed it with an `impl`.',
    '`fn show<T: Shape>(b: &T)` accepts **any type**, as long as it meets the contract. `T: Shape` is called a *trait bound*.',
    ...(['Lingkaran', 'Persegi'] as Bentuk[]).flatMap((b) => [`At compile time, the call \`show(&${N[b].toLowerCase()})\` makes the compiler **print a special copy**, \`show::<${N[b]}>\`. This is called *monomorphization*.`, `When the program runs, that copy calls \`${N[b]}::area\` **directly** (static dispatch): as fast as an ordinary function.`]),
    'The consequence: the fastest code, but a slightly bigger binary (one copy per type), and one `Vec<T>` can only hold **one** type.'] },
  dyn: { nama: 'Box<dyn Trait> & vtables', kata: [
    'Want to keep **different** shapes in one Vec? Wrap each one in a `Box<dyn Shape>`. Every element becomes a *fat pointer*: the address of the data + the address of the **vtable**.',
    ...URUT.flatMap((b) => [`Iteration: the element \`${N[b]}\`. The compiler doesn't know its real type at compile time, so \`b.area()\` is looked up through the vtable.`, `Follow the vtable pointer → the \`area\` slot → run \`${RUMUS[b]}\` = ${LUAS[b]}. This is *dynamic dispatch*: one extra jump at runtime.`]),
    'Total area 27.57. Choose `dyn` when you need a mixed collection or plugins; choose generics when the type is known and you want maximum speed.'] },
};
const W: Record<Bentuk, number> = { Lingkaran: NADA.langit, Persegi: NADA.merahMuda, Segitiga: NADA.hijau };
const isi = susun({
  rust: true, judul: ['Trait: satu kontrak, dua cara memanggil', 'Traits: one contract, two ways to call'], daftar: DAFTAR, en: EN,
  nama: { Bentuk: 'Shape', luas: 'area', Lingkaran: 'Circle', Persegi: 'Square', Segitiga: 'Triangle', cetak: 'show', daftar: 'shapes' }, tema: { generic: 'padang', dyn: 'malam' },
  gambar: (s, { n }) => {
    const a: Aktor[] = [], tali: Tali[] = [], xb = (k: number) => -56 + k * 14.5;
    if (s.mode === 'generic') {
      a.push(papanKartu('kontrak', [-34, 39, -6], { l: 54, judul: n('trait Bentuk'), warna: NADA.ungu, huruf: 4, baris: [n('fn luas(&self) -> f64')] }, { apung: 0.4 }));
      URUT.forEach((b, k) => a.push({ id: b, buat: () => balokBentuk(k, W[b]), p: [xb(k), s.aktif === b ? 9 : 6, 8], k: s.aktif === b ? 1 : 0.82, masuk: 'jatuh', tunda: k * 0.12 }, { id: `n${b}`, buat: () => ubin(n(b), W[b], { l: 14, t: 5, huruf: 3, d: 10 }), p: [xb(k), 0, 8], masuk: 'muncul' }));
      a.push({ id: 'pabrik', buat: () => pabrik(n('cetak<T>'), ['&T'], false, 'fn'), p: [-4, 0, -10], k: 0.68, masuk: 'jatuh', data: { jalan: s.tahap === 'cap' } });
      s.salinan.forEach((b, i) => a.push(papanKartu(`c${b}`, [23, 26 - i * 22, 0], { l: 31, judul: n(`cetak::<${b}>`), warna: W[b], huruf: 3.4, baris: [n(`${b}::luas`), { t: RUMUS[b], latar: s.aktif === b && s.tahap === 'panggil' ? '#ffe48a' : undefined }] }, { masuk: [-10, 14, -10], k: s.aktif === b ? 1.05 : 0.94 })));
      if (s.aktif && s.tahap === 'panggil') tali.push({ id: `p${s.aktif}`, dari: `c${s.aktif}`, ke: s.aktif, warna: 0xffd23f, lurus: true });
      return { aktor: a, tali, mon: { p: [62, 15, -18], k: 0.52 }, kam: { x: 0, y: 25, j: 144 } };
    }
    URUT.forEach((b, k) => {
      const akt = s.aktif === b, vt = akt && s.tahap === 'vtable', x = -47 + k * 30;
      a.push(papanKartu(`v${k}`, [x, 0, 6], { l: 28, judul: `vtable ${k + 1}`, warna: vt ? NADA.kuning : NADA.abuTua, huruf: 3.4, baris: ['drop, size', { t: `${n('luas')}: ${RUMUS[b]}`, latar: vt ? '#ffe48a' : undefined }] }, { masuk: 'jatuh', tunda: k * 0.1 }));
      a.push({ id: `e${k}`, rupa: `${akt}`, buat: () => ubin('Box<dyn>', akt ? NADA.jingga : NADA.biru, { l: 26, t: 7, huruf: 3.8, d: 12 }), p: [x, 31, 0], masuk: 'jatuh', tunda: k * 0.1 }, { id: b, buat: () => balokBentuk(k, W[b]), p: [x, akt ? 40 : 38, 0], k: 0.85, masuk: 'jatuh', tunda: 0.2 + k * 0.1, label: { teks: n(b), kode: true, warna: '#1a2045' } });
      if (!s.aktif || akt) tali.push({ id: `t${k}${vt}`, dari: `e${k}`, ke: `v${k}`, warna: vt ? 0xffd23f : 0x9fb0ff });
    });
    return { aktor: a, tali, mon: MON, kam: { x: 0, y: 28, j: 146 }, tag: s.aktif && s.tahap === 'vtable' ? 'dynamic dispatch' : undefined };
  },
});
export default visual(isi, undefined, false);
