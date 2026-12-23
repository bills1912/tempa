/** Visual voxel: function sebagai pabrik. Argumen masuk corong parameter, body menghitung, nilai keluar lewat `-> i32`; titik koma dan type yang salah ditolak Pak Cek. */
import { useMemo, useState } from 'react';
import { Geser } from '../Panggung';
import type { Aktor } from '../voxel/mesin';
import { NADA, nilai, pabrik, slotPabrik } from '../voxel/benda';
import { papanNama } from '../voxel/model';
import { MON, kartuError } from '../voxel/rangkai';
import { papanKartu, susun, type Terjemah } from '../voxel/susun';
import { VisualVoxel } from '../voxel/Voxel';
import { skenario as daftar } from './isi/Fungsi';

const en = (p: number, l: number): Terjemah => { const h = p * l; return {
  return: { nama: 'expression becomes return value', kata: [
    `\`main\` calls \`area(${p}, ${l})\`. Two values are ready as **arguments**.`,
    'The arguments drop into the **parameter** funnels in order: the first becomes `p`, the second `l`. The compiler makes sure their types match `i32`.',
    `The body calculates the expression \`p * l\` → \`${p} * ${l}\` → \`${h}\`. The gears turn; nothing is printed here.`,
    'The last line of the body has **no semicolon**, so it is an expression: its value automatically becomes the **return value** and leaves through `-> i32`.',
    `The value ${h} goes back to \`main\` and is stored in the variable \`result\`.`,
    `\`println!\` prints ${h}. Try moving \`p\` and \`l\` above the stage, then play it again.`] },
  titikkoma: { nama: 'the semicolon trap', kata: [
    'The same code, with one character more: there is a `;` after `p * l`.', 'The arguments enter the parameters as usual.',
    'The semicolon turns the expression into a **statement**. A statement is carried out and its value is thrown away; the body now gives `()` (unit, "no value").',
    'The signature promises `-> i32`, but the body gives `()`. A broken promise: the program is rejected.',
    'The compiler even suggests: *remove this semicolon to return this value*. Delete the `;` on the last line, or write `return p * l;`.'] },
  type: { nama: 'wrong argument type', kata: [
    'Now the first argument is `4.5`, a decimal number (`f64`).',
    'The `p` funnel only accepts `i32`. Rust never converts types behind your back, so `4.5` is turned away at the door.',
    'Your options: send a whole number, or change the signature to `p: f64` if you really need decimals. A parameter type is a contract that is checked **before** the program runs.'] },
}; };
const URUT = ['diam', 'panggil', 'masuk', 'proses', 'keluar', 'simpan', 'cetak'];
export default function Fungsi({ skenario: awal }: { skenario?: string }) {
  const [p, setP] = useState(4), [l, setL] = useState(3);
  const isi = useMemo(() => susun({
    rust: true, judul: ['Function sebagai pabrik', 'A function is a factory'], daftar: daftar(p, l), en: en(p, l),
    nama: { luas: 'area', hasil: 'result' }, tema: { return: 'pantai', titikkoma: 'gugur', type: 'salju' },
    gambar: (s, { n, t }) => {
      const k = URUT.indexOf(s.fase), a: Aktor[] = [], X = -26, gagal = s.fase === 'gagal' || s.fase === 'tolak-arg', arg = [s.salah ? '4.5' : String(p), String(l)];
      a.push({ id: 'pabrik', buat: () => pabrik(n('luas'), ['p: i32', 'l: i32'], false, 'fn'), p: [X, 0, -4], masuk: 'jatuh', data: { jalan: s.fase === 'proses' }, tolak: gagal });
      if (k < 4 || gagal) arg.forEach((v, j) => { const di = k >= 2 || s.fase === 'gagal', px = X + slotPabrik(2, j); if (s.fase === 'diam') return; a.push({ id: `a${j}`, rupa: v, buat: () => nilai(v, undefined, { t: 9, huruf: 5 }), p: [px, di ? 27 : 42, -4], masuk: 'jatuh', apung: di ? 0 : 0.6, tunda: j * 0.2, label: s.fase === 'tolak-arg' && !j ? { teks: 'f64 ≠ i32', kode: true, warna: '#b52a2c' } : undefined }); });
      if (k < 5 && !s.error) a.push(papanKartu('body', [24, 24, -8], { l: 32, judul: '-> i32', warna: s.layar.includes('()') ? NADA.merah : NADA.toska, huruf: 4.4, baris: [s.layar] }, { masuk: 'diam' }));
      if (s.hasil) a.push({ id: 'hasil', rupa: s.hasil, buat: () => nilai(s.hasil!), p: k >= 5 ? [22, 0, 9] : [4, 0, 12], masuk: [-4, 4, 0], h: 8, tunda: 0.2 });
      if (k >= 5) a.push({ id: 'nama', buat: () => papanNama(n('hasil'), 1), p: [22, 13, 6], masuk: 'jatuh', tunda: 0.5 });
      a.push(...kartuError(s.error, [20, 58, 0], 44));
      return { aktor: a, mon: MON, ket: s.fase === 'panggil' || s.fase === 'diam' ? `${n('luas')}(${arg.join(', ')})` : s.fase === 'gagal' ? t('janji i32, hasil ()', 'promised i32, got ()') : undefined };
    },
  }), [p, l]);
  return <VisualVoxel isi={isi} awal={awal} py={false} kunci={`${p}-${l}`} kontrol={<div className="flex flex-wrap gap-4"><Geser label="p" nilai={p} min={1} max={9} ubah={setP} /><Geser label="l" nilai={l} min={1} max={9} ubah={setL} /></div>} />;
}
