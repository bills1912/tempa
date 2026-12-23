/** Visual voxel: array sebagai deretan sel berurutan di memori, penunjuk index, bounds check yang panic, dan slice sebagai bingkai pinjaman dengan fat pointer. */
import { useMemo, useState } from 'react';
import { Geser } from '../Panggung';
import type { Aktor } from '../voxel/mesin';
import { NADA, bingkaiDeteksi, bolaDuri, nilai, panah, ubin } from '../voxel/benda';
import { MON } from '../voxel/rangkai';
import { papanKartu, susun, type Terjemah } from '../voxel/susun';
import { VisualVoxel } from '../voxel/Voxel';
import { DATA, skIndex, skSlice } from './isi/ArrayMemori';

const hex = (k: number) => `0x${(0x1000 + k * 4).toString(16)}`;
const en = (i: number, a: number, b: number): Terjemah => ({
  index: { nama: 'index & bounds check', kata: [
    'The array `[28, 31, 30, 27, 33]` sits on the **stack** as 5 `i32` cells **side by side**, 4 bytes each.', `An index is requested: \`i = ${i}\`. Rust indexes start at 0 and have the type \`usize\`.`,
    'The address of the cell is calculated, not searched for: start address + index × element size. That is why index access is so fast (O(1)).',
    ...(i < 5 ? [`Before reading, Rust checks \`${i} < len (5)\` → safe. The value is ${DATA[i]}.`] : [`\`${i} < 5\` is wrong! In C, the program would silently read someone else's memory. Rust chooses to **panic**: the program stops with a clear message instead of reading garbage.`, 'If the index comes from outside the program, use `temps.get(i)`: it gives an `Option`, `None` when out of bounds, without a panic.'])] },
  slice: { nama: 'slice &[i32]', kata: [
    'The whole array is on the stack.', `\`&temps[${a}..${b}]\` makes a **slice**: it borrows part of the array, from index ${a} up to but **not including** ${b} (${b - a} elements). No data is copied.`,
    'A slice is stored as a **fat pointer**: the address of the first element (`ptr`) + the length (`len`). Those two numbers are enough to know its bounds.',
    ...DATA.slice(a, b).map((v, k) => `\`for x in part\` reads element ${k} of the slice (= \`temps[${a + k}]\`) = ${v}.`), `\`part.len()\` = ${b - a}. A function that takes \`&[i32]\` works for arrays, Vecs and pieces of them: that is the power of slices.`] },
});
export default function ArrayMemori({ skenario }: { skenario?: string }) {
  const [i, setI] = useState(2), [a0, setA] = useState(1), [b0, setB] = useState(4), a = Math.min(a0, b0 - 1), b = Math.max(b0, a0 + 1);
  const isi = useMemo(() => susun({
    rust: true, judul: ['Array dan slice di dalam memori', 'Arrays and slices in memory'], daftar: [skIndex(i), skSlice(a, b)], en: en(i, a, b),
    nama: { suhu: 'temps', bagian: 'part', baca_index: 'read_index' }, tema: { index: 'tambang', slice: 'sakura' },
    gambar: (s, { n }) => {
      const k: Aktor[] = [], x = (q: number) => -52 + q * 15.5, dasar = 18;
      k.push({ id: 'alas', buat: () => ubin('stack', 0x5b6586, { l: 80, t: 5, d: 16, huruf: 3.6 }), p: [-21, dasar - 5, 0], masuk: 'diam' });
      DATA.forEach((v, q) => { const pakai = s.tunjuk === q || s.baca?.includes(q), dalam = s.potong && q >= s.potong[0] && q < s.potong[1]; k.push({ id: `s${q}`, rupa: `${pakai}`, buat: () => nilai(String(v), pakai ? 'khusus' : 'int', { t: 12, huruf: 6 }), p: [x(q), dasar + (s.baca?.includes(q) ? 3 : 0), 0], k: s.potong && !dalam ? 0.8 : 1, masuk: 'jatuh', tunda: q * 0.08 }, { id: `i${q}`, buat: () => ubin(`[${q}]`, NADA.tinta, { l: 13, t: 6, huruf: 4, d: 3 }), p: [x(q), dasar - 12, 6], masuk: 'muncul', label: { teks: hex(q), kode: true, warna: '#5b6586', bawah: true, y: 0 } }); });
      if (s.tunjuk !== undefined) k.push({ id: 'panah', rupa: `${!!s.panic}`, buat: () => panah(s.panic ? NADA.merah : NADA.jingga), p: [x(Math.min(5, s.tunjuk)), dasar + (s.baca ? 19 : 16), 2], masuk: 'jatuh', apung: 0.8, k: 1.2, label: { teks: `i = ${s.tunjuk}`, kode: true, warna: s.panic ? '#b52a2c' : '#c2450f' } });
      if (s.panic) k.push({ id: 'duri', buat: bolaDuri, p: [x(5), dasar - 2, 2], masuk: 'jatuh', tunda: 0.3 });
      if (s.potong) k.push({ id: 'potong', rupa: s.potong.join(), buat: () => bingkaiDeteksi((s.potong![1] - s.potong![0]) * 15.5 + 1, 21, 0x5fd0ff), p: [(x(s.potong[0]) + x(s.potong[1] - 1)) / 2, dasar - 2, 9], masuk: 'muncul', tunda: 0.4, label: s.fat ? undefined : { teks: n(`&suhu[${s.potong[0]}..${s.potong[1]}]`), kode: true, warna: '#1672a3' } });
      if (s.fat) k.push(papanKartu('fat', [-24, 43, -2], { l: 50, judul: n('bagian: &[i32]'), warna: NADA.langit, huruf: 4.4, baris: [`ptr = ${hex(s.potong![0])}   len = ${s.potong![1] - s.potong![0]}`] }, { masuk: 'jatuh' }));
      return { aktor: k, tali: s.fat ? [{ id: 'tf', dari: 'fat', ke: `s${s.potong![0]}`, warna: 0x5fd0ff }] : undefined, mon: MON, kam: { x: 0, y: 26, j: 142 }, ket: s.rumus && n(s.rumus) };
    },
  }), [i, a, b]);
  return <VisualVoxel isi={isi} awal={skenario} py={false} kunci={`${i}-${a}-${b}`} kontrol={<div className="flex flex-wrap gap-4"><Geser label="i" nilai={i} min={0} max={7} ubah={setI} /><Geser label="awal" nilai={a0} min={0} max={4} ubah={setA} /><Geser label="akhir" nilai={b0} min={1} max={5} ubah={setB} /></div>} />;
}
