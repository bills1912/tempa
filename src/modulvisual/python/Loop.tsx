/** Visual voxel: perulangan. Robot memutari gerbang syarat (while), nama variable berpindah di ban berjalan (for), kisi untuk loop bersarang, menara dan tangki untuk pola akumulator. */
import type { Aktor } from '../voxel/mesin';
import { NADA, batang, mahkota, nilai, pos, robot, tangki, ubin } from '../voxel/benda';
import { ban, gerbang, papanNama } from '../voxel/model';
import { papanKartu, susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Loop';

const angka = (k: number, f: (a: number) => string[]) => Array.from({ length: k }, (_, j) => f(j)).flat();
const JML = [0, 2, 6, 12, 20], D = [12, 30, 18, 42, 25];
const EN: Terjemah = {
  while: { nama: 'while', kata: [
    'A balance of 100, and 30 spent on snacks every week. `while` checks the gate **before** every round.',
    ...angka(3, (k) => [`\`${100 - k * 30} >= 30\` is True: another round begins.`, `One lap: the balance drops to ${70 - k * 30}, week becomes ${k + 1}.`]),
    '`10 >= 30` is False: the gate closes and the loop ends after 3 rounds.',
    'Remember: something in the body **must** move the condition towards False (here the balance shrinks). Otherwise the loop runs forever.'] },
  for: { nama: 'for & range', kata: [
    '`range(0, 10, 2)` gives 0, 2, 4, 6, 8: start at 0, stop **before** 10, jump by 2. The values line up on the belt.',
    ...JML.map((j, k) => `The name \`i\` jumps to block ${k * 2}. \`total += i\` → ${j}.`),
    'No blocks left, so `for` stops by itself. No manual counter, and no way to forget increasing `i`.',
    '`for` can walk through **anything iterable**: a list, a string (letter by letter), a dict, a file. `range` is just one of them.'] },
  break: { nama: 'break, continue, else', kata: [
    'We look for a 0 in the data while skipping negative numbers.',
    '4 isn\'t negative and isn\'t 0: it gets printed.',
    '-1 is negative → `continue`: the rest of the body is skipped, **straight** to the next block.',
    '7 is checked and printed.',
    'Found 0 → `break`: the loop stops right there. 9 is **never** checked.',
    'The `else` block of a `for` only runs when the loop ends **without** `break`. Here it is skipped. Neat for "search, and say so if nothing was found".'] },
  bersarang: { nama: 'nested loops', kata: [
    'A loop inside a loop: for **every** row, the inner loop runs through all the columns.',
    ...angka(3, (r) => [`Row ${r}: the inner loop starts at column 0.`, `Column 3 is done: the inner loop ends and the row "****" is printed.`]),
    'The inner body runs `3 × 4 = 12` times in total. Nested loops multiply the work, so be careful with big data.'] },
  pola: { nama: 'accumulator & maximum', kata: [
    'The two most common patterns: the **accumulator** (adding up) and the **maximum finder** (remembering the best so far).',
    '12 is added to the tank: total = 12. The champion is still 12.',
    '30 beats the old champion → the crown moves. total = 42.', '18 is added to the tank: total = 60. The champion is still 30.',
    '42 beats the old champion → the crown moves. total = 102.', '25 is added to the tank: total = 127. The champion is still 42.',
    'Done. Python also has `sum()` and `max()` for this, but understanding the loop lets you write your own variations (a conditional total, for example).'] },
};
const isi = susun({
  judul: ['Putaran demi putaran', 'Round after round'], daftar: DAFTAR, en: EN,
  nama: { saldo: 'balance', minggu: 'week', sisa: 'left', jumlah: 'total', kopi: 'coff', cek: 'check', 'ketemu nol': 'found zero', 'tidak ada nol': 'no zero here', baris: 'row', kol: 'col', teks: 'text', terbesar: 'biggest' },
  tema: { while: 'gugur', for: 'pantai', break: 'senja', bersarang: 'malam', pola: 'hutan' },
  gambar: (s, { n, t, i }) => {
    const a: Aktor[] = [], vars = (p: Aktor['p'], l = 26) => { if (s.vars.length) a.push(papanKartu('vars', p, { l, judul: 'variable', warna: NADA.ungu, baris: s.vars.map((v) => ({ t: `${n(v.nama)} = ${n(v.nilai)}`, latar: v.st === 'ubah' ? '#ffd9a8' : v.st === 'baca' ? '#cfe4ff' : undefined })) }, { apung: 0.5, masuk: 'diam' })); };
    if (s.gerbang) {
      const g = s.gerbang, u = Number(s.vars[0]!.nilai);
      a.push({ id: 'gate', buat: () => gerbang(n(g.label)), p: [-28, 0, -4], masuk: 'jatuh', data: g.hasil === false ? { tolak: 0.4 } : {} });
      a.push({ id: 'robot', buat: robot, p: s.keluar || (g.hasil === false && !s.orbit) ? [4, 0, 14] : [-28, 0, 14], masuk: 'diam', h: 0, k: 0.85,
        jalur: s.orbit ? [{ t: 0.2, d: 0.7, p: [-28, 0, -14] }, { t: 0.9, d: 0.5, p: [-58, 0, -14] }, { t: 1.4, d: 0.6, p: [-58, 0, 14] }, { t: 2, d: 0.5, p: [-28, 0, 14] }] : undefined });
      a.push({ id: 'saldo', buat: () => batang({ w: 9, d: 9, warna: NADA.kuning, maks: 40 }), p: [24, 0, 6], masuk: 'diam', data: { h: u * 0.26 }, label: { teks: `${n('saldo')} ${u}`, kode: true, warna: '#b06f05' } });
      vars([10, 38, -12], 26);
      return { aktor: a, mon: { p: [57, 11, -15], k: 0.6 }, ket: g.hasil === undefined ? undefined : `${u} >= 30 → ${g.hasil ? 'True' : 'False'}` };
    }
    if (s.grid) {
      const g = s.grid;
      for (let r = 0; r < g.baris; r++) for (let c = 0; c < g.kolom; c++) { const k = r * g.kolom + c, ada = k < g.terisi, akt = g.aktif?.[0] === r && g.aktif[1] === c; a.push({ id: `g${k}`, rupa: `${ada}-${akt}`, buat: () => ubin(ada ? '*' : '', akt ? NADA.jingga : ada ? NADA.toska : 0x9fb0dc, { l: 11, t: 11, huruf: 11 }), p: [-46 + c * 13, 28 - r * 13, 4], k: akt ? 1.12 : 1, masuk: 'muncul', tunda: k * 0.03 }); }
      for (let r = 0; r < 3; r++) a.push({ id: `r${r}`, buat: () => ubin(`${r}`, g.aktif?.[0] === r ? NADA.kuning : NADA.tinta, { l: 7, t: 9 }), rupa: `${g.aktif?.[0] === r}`, p: [-58, 29 - r * 13, 3], masuk: 'diam' });
      vars([18, 29, -8], 30);
      return { aktor: a, mon: { p: [57, 11, -15], k: 0.6 }, kam: { x: 0, y: 25, j: 142 }, ket: g.terisi === 12 && !g.aktif ? '3 × 4 = 12' : undefined };
    }
    if (s.batang) {
      const b = s.batang;
      b.nilai.forEach((v, k) => a.push({ id: `b${k}`, buat: () => batang({ w: 9, d: 9, warna: NADA.langit, maks: 40 }), p: [-56 + k * 14, 0, 2], masuk: 'diam', data: { h: v * 0.75, warna: k === b.aktif ? NADA.jingga : k === b.terbesar ? NADA.toska : NADA.langit }, label: { teks: String(v), kode: true, bawah: true, y: 1, warna: '#1f43bf' } }));
      const j = b.terbesar ?? 0; a.push({ id: 'mahkota', buat: mahkota, p: [-56 + j * 14, D[j]! * 0.75 + 2.5, 2], masuk: 'jatuh', h: 12, tunda: 0.4 });
      a.push({ id: 'tangki', buat: () => tangki(18, 32), p: [17, 0, 0], masuk: 'jatuh', data: { isi: (b.total ?? 0) / 127 }, label: { teks: `total = ${b.total}`, kode: true, warna: '#1f43bf' } });
      if (b.aktif !== undefined) a.push({ id: `tetes${i}`, buat: () => nilai(String(b.nilai[b.aktif!]), 'int', { t: 7, huruf: 4.4 }), p: [17, 10, 0], masuk: 'diam', jalur: [{ t: 0, d: 0.01, p: [-56 + b.aktif * 14, 34, 6] }, { t: 0.2, d: 0.9, p: [17, 34, 0], h: 10 }, { t: 1.1, d: 0.35, p: [17, 14, 0], k: 0.6 }, { t: 1.45, d: 0.1, k: 0 }] });
      return { aktor: a, mon: { p: [56, 11, -15], k: 0.6 }, ket: `total = ${b.total}, ${n('terbesar')} = ${b.nilai[j]}` };
    }
    const m = s.manik!, x = (k: number) => -56 + k * 15, akt = m.findIndex((q) => q.st === 'aktif');
    a.push({ id: 'ban', buat: () => ban(82), p: [-24, 0, 4], masuk: 'diam', data: s.orbit ? { kerja: [0, 0.8] } : {} });
    m.forEach((q, k) => a.push({ id: `m${k}`, rupa: `${m.length}-${q.nilai}-${q.st === 'lewat'}`, buat: () => nilai(q.nilai, q.st === 'lewat' ? 'abu' : m.length === 4 ? 'str' : 'int'), p: [x(k), 5 + (k === akt ? 3 : 0), 4], k: q.st === 'lewat' ? 0.75 : q.st === 'selesai' ? 0.88 : 1, masuk: 'jatuh', tunda: k * 0.08 }));
    if (s.namaVar && akt >= 0) a.push({ id: 'nama', rupa: s.namaVar, buat: () => papanNama(s.namaVar!, 1), p: [x(akt), 27, 2], masuk: 'jatuh', apung: 0.6 });
    vars([28, 35, -8], 24);
    if (s.aksi === 'else') a.push({ id: 'else', buat: () => pos('else', 'mati', 18, 12), p: [25, 0, 8], k: 0.8, masuk: 'jatuh', label: { teks: t('dilewati', 'skipped'), warna: '#5b6586' } });
    return { aktor: a, mon: s.aksi === 'else' ? { p: [57, 11, -15], k: 0.6 } : undefined, tali: s.namaVar && akt >= 0 ? [{ id: 'tn', dari: 'nama', ke: `m${akt}`, warna: 0xe0457f }] : undefined, ket: s.aksi === 'continue' ? '-1 < 0 → continue' : s.aksi === 'break' ? '0 == 0 → break' : undefined };
  },
});
export default visual(isi);
