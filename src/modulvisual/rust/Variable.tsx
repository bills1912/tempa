/** Visual voxel: variable sebagai loker di rak stack frame. Gembok kuning = immutable, gembok hijau terbuka = `mut`; shadowing menutup loker lama, block adalah rak tambahan di atas. */
import type { Aktor } from '../voxel/mesin';
import { NADA, gembok, loker, ubin } from '../voxel/benda';
import { MON, kartuError } from '../voxel/rangkai';
import { susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Variable';

const EN: Terjemah = {
  mut: { nama: 'let & mut', kata: [
    'The program starts at `fn main`. Rust prepares a **stack frame**: an empty shelf for every variable that belongs to `main`.',
    '`let score = 10;` makes a locker named `score`. Its type is inferred as `i32`. Notice the padlock: Rust variables are **immutable** by default.',
    '`let mut lives = 3;`: the word `mut` opens the padlock. This locker may be refilled later.',
    '`lives -= 1;` is a *compound assignment*: take the old value (3), subtract 1, and put it back in the same locker. It now holds 2.',
    '`println!` only **reads** both lockers and prints them to the terminal. Reading doesn\'t need `mut`.',
    'Stop! `score` is locked (not `mut`), but the code tries to refill it. This program is **rejected at compile time**, so it never runs with this bug.',
    'The fix is what the compiler suggests: write `let mut score = 10;` if the value really has to change. If it doesn\'t, leave it immutable: that is safer for whoever reads it.',
    'At the closing `}`, the scope of `main` ends: every locker on the shelf is thrown away automatically (*drop*). There is no garbage collector to wait for.'] },
  bayang: { nama: 'shadowing & scope', kata: [
    'A locker `x` holding 5 is made on the `main` shelf.',
    '`let x = x * 2;` does **not** change the old locker. This is a **new** locker that is also named `x` (holding 5 × 2 = 10). The old one is hidden in its shadow: that is *shadowing*.',
    'The brace `{` opens a new **block**: a small shelf above the `main` shelf. Everything born inside lives only until `}`.',
    'Inside the block, `let x = "text";` shadows again, even with a **different type** (`&str`). Shadowing may change the type; `mut` may not.',
    '`println!` looks for the nearest `x` from the inside out, so it prints `text`.',
    'The block ends: the `"text"` locker falls and is thrown away. The shadow lifts, and the `x` with 10 is visible again.',
    'So the second `println!` prints `10`. The first `x` (5) stays in memory until the end of `main`; you just can\'t reach it by name any more.',
    'End of `main`: every locker is dropped. In short: shadowing = a new locker with the same name; `mut` = the same locker, refilled.'] },
};
const isi = susun({
  rust: true, judul: ['Variable di rak memori', 'Variables on the memory shelf'], daftar: DAFTAR, en: EN,
  nama: { skor: 'score', nyawa: 'lives', '"teks"': '"text"', teks: 'text' }, tema: { mut: 'padang', bayang: 'sakura' },
  gambar: (s, { n, t, sk }) => {
    const a: Aktor[] = [], x = [-45, -16, 13];
    a.push({ id: 'rak', buat: () => ubin('stack frame: main', 0x8a5a34, { l: 88, t: 6, d: 18, huruf: 4.2 }), p: [-16, 0, 0], masuk: 'diam' });
    if (s.lapisDalam) a.push({ id: 'rak2', buat: () => ubin('{ block }', NADA.langit, { l: 40, t: 5, d: 16, huruf: 3.8 }), p: [-30, 33, -8], masuk: 'jatuh' });
    const hit = [0, 0];
    s.kotak.forEach((k) => {
      const i = hit[k.lapis]!++, dalam = k.lapis === 1, gelap = k.status === 'bayang', px = dalam ? -30 : x[i]!, py = dalam ? 38 : 6, pz = dalam ? -8 : gelap ? -4 : 0;
      a.push({ id: k.id, rupa: `${k.nilai}-${k.status === 'tolak'}-${k.status}`, buat: () => loker(n(k.nama), n(k.nilai), k.status === 'baru' ? 'baru' : k.status === 'ubah' || k.status === 'tolak' ? 'ubah' : k.status === 'baca' ? 'cari' : undefined), p: [px, py, pz], k: gelap ? 0.7 : 0.92, masuk: 'jatuh', label: gelap ? { teks: t('tertutup bayangan', 'in the shadow'), warna: '#5b6586' } : undefined });
      if (!gelap) a.push({ id: `g-${k.id}`, rupa: `${!!k.mut}`, buat: () => gembok(!!k.mut), p: [px - 4, py + 23, pz], k: 0.85, masuk: 'jatuh', tunda: 0.3, h: 0 }, { id: `t-${k.id}`, buat: () => ubin(k.tipe, NADA.ungu, { l: 12, t: 5, huruf: 3.4, d: 2 }), p: [px + 6, py + 23.5, pz], masuk: 'muncul', tunda: 0.3 });
    });
    a.push(...kartuError(s.error && { ...s.error, teks: n(s.error.teks) }, [-16, 59, 2], 66));
    return { aktor: a, mon: MON, kam: sk === 'bayang' ? { x: 0, y: 31, j: 156 } : { x: 0, y: 25, j: 142 }, ket: s.frame ? undefined : t('drop: rak main dikosongkan', 'drop: the main shelf is emptied'), efek: s.frame ? undefined : [{ t: 0.2, p: [-40, 16, 6], n: 40 }, { t: 0.4, p: [-12, 16, 6], n: 40 }] };
  },
});
export default visual(isi, undefined, false);
