/** Visual voxel: perulangan sebagai lintasan. Pelari memutari lintasan satu kali per iterasi; gerbang memeriksa syarat `while`, papan angka menunjukkan nilai `i`. */
import type { Aktor, V3 } from '../voxel/mesin';
import { NADA, cakram, pos, ubin } from '../voxel/benda';
import { teman } from '../voxel/model';
import { papanKartu, susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Loop';

const KET = (() => { const o: string[] = ['`let mut n = 0;`, then into `loop`. A `loop` has no condition: it goes round **forever** until it meets `break`.']; for (let n = 1; n <= 4; n++) { o.push(`Round ${n}: \`n += 1\` → n = ${n}.`); if (n < 4) o.push(`\`n == 4\`? ${n} isn't 4, so \`break\` is skipped and the runner goes again.`); } o.push('`n == 4` is true → `break;` runs: the runner leaves the track at once, and the rest of the body isn\'t done.', '`break n * 10` can even carry a value out: `loop` is an expression, so `result` = 40.'); return o; })();
const WH = (() => { const o: string[] = ['The tank holds 10 litres. `while` checks its condition at the **gate, before every round**.']; let t = 10; while (t > 0) { o.push(`\`tank > 0\` → \`${t} > 0\` is true: another round is allowed.`); t -= 3; o.push(`One round uses 3 litres: tank = ${t}.`); } o.push(`\`${t} > 0\` is false. The gate refuses, and the runner leaves without running the body again. 4 rounds in total.`, 'Notice: the tank ends below zero (−2), because the condition is only checked **at the start** of the next round. Use `while` when you don\'t know the number of rounds beforehand.'); return o; })();
const EN: Terjemah = {
  loop: { nama: 'loop & break', kata: KET }, while: { nama: 'while', kata: WH },
  for: { nama: 'for, range & continue', kata: [
    '`1..=5` is an **inclusive range**: 1, 2, 3, 4, 5 (shown on the signs). `for` takes one value per round into the variable `i`.', 'i = 1: `total += i` → total = 1.', 'i = 2: `total += i` → total = 3.',
    '`i == 3` → `continue;` The rest of the body (`total += i`) is **skipped**, but the loop goes on with the next value.', 'i = 4: `total += i` → total = 7.', 'i = 5: `total += i` → total = 12.',
    'The range is used up, so `for` stops by itself without a `break`. total = 1 + 2 + 4 + 5 = 12. A `for` can\'t go round too often: there is no index that can run out of bounds.'] },
};
const isi = susun({
  rust: true, judul: ['Lintasan perulangan', 'The loop track'], daftar: DAFTAR, en: EN,
  nama: { hasil: 'result', tangki: 'tank' }, tema: { loop: 'padang', while: 'gugur', for: 'pantai' },
  gambar: (s, { n, t }) => {
    const a: Aktor[] = [], cx = -26, rx = 25, z0 = 2, rz = 12, titik = (u: number): V3 => [cx + Math.sin((u + 0.14) * Math.PI * 2) * -rx, 1, z0 + Math.cos((u + 0.14) * Math.PI * 2) * rz];
    a.push({ id: 'trek', buat: () => cakram(31, 0xd9704a), p: [cx, 0, z0], masuk: 'diam' }, { id: 'tengah', buat: () => cakram(20, 0x57a862), p: [cx, 0.6, z0], masuk: 'diam' }, { id: 'hitung', rupa: `${s.putaran}`, buat: () => ubin(`${s.putaran}`, NADA.tinta, { l: 14, t: 13, huruf: 9 }), p: [cx, 1, z0 - 1], masuk: 'muncul', label: { teks: t('iterasi', 'iteration'), warna: '#1a2045' } });
    a.push({ id: 'pelari', buat: () => teman(1), p: s.keluar ? [24, 0, 16] : titik(0), k: 0.85, masuk: 'diam', h: s.keluar ? 6 : 0, jalur: s.lari ? [1, 2, 3, 4, 5, 6, 7, 8].map((q) => ({ t: 0.1 + (q - 1) * 0.24, d: 0.25, p: titik(q / 8), h: 1.5 })) : undefined });
    if (s.gerbang) a.push({ id: 'gerbang', rupa: `${s.gerbang.hasil}`, buat: () => pos(n(s.gerbang!.label), s.gerbang!.hasil ?? null, 34, 26), p: [cx, 0, -17], masuk: 'diam' });
    s.bendera?.forEach((b, k) => a.push({ id: `b${k}`, rupa: b.status, buat: () => ubin(b.nilai, b.status === 'aktif' ? NADA.jingga : b.status === 'selesai' ? NADA.hijau : b.status === 'lewati' ? NADA.abu : NADA.langit, { l: 11, t: 11, huruf: 6.4 }), p: [-50 + k * 12.5, b.status === 'aktif' ? 38 : 34, -14], k: b.status === 'aktif' ? 1.12 : 1, masuk: 'jatuh', tunda: k * 0.08, label: b.status === 'lewati' ? { teks: 'continue', kode: true, warna: '#5b6586' } : undefined }));
    a.push(papanKartu('vars', [33, 19, -10], { l: 34, judul: 'variable', warna: NADA.ungu, huruf: 5, baris: s.vars.map((v) => ({ t: `${n(v.nama)} = ${v.nilai}`, latar: v.status === 'ubah' ? '#ffd9a8' : v.status === 'baca' ? '#cfe4ff' : undefined })) }, { masuk: 'diam', apung: 0.4 }));
   
    return { aktor: a, ket: s.aksi ? (s.aksi === 'break' ? 'break n * 10;' : 'i == 3 → continue;') : undefined };
  },
});
export default visual(isi, undefined, false);
