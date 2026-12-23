/** Visual voxel: `if` dan `match` sebagai pos pemeriksaan di jalur rel. Lori membawa nilai, lampu hijau = cocok, lalu lori berhenti di hasil cabang itu. */
import { useMemo, useState } from 'react';
import { Geser } from '../Panggung';
import type { Aktor } from '../voxel/mesin';
import { NADA, nilai, pos, ubin } from '../voxel/benda';
import { loriKosong } from '../voxel/model';
import { kartuError } from '../voxel/rangkai';
import { susun, type Terjemah } from '../voxel/susun';
import { VisualVoxel } from '../voxel/Voxel';
import { skenarioIf, skenarioMatch } from './isi/Kondisi';

function en(suhu: number, v: number): Terjemah {
  const a = [`The cart carries \`temp = ${suhu}\`. It stops at every gate, from first to last.`], g: [string, boolean, string][] = [['temp > 35', suhu > 35, '"hot"'], ['temp > 25', suhu > 25, '"warm"'], ['else', true, '"cool"']];
  for (const [i, [t, ok, h]] of g.entries()) { if (!ok) { a.push(`\`${t}\` → \`${suhu} > ${t.split('> ')[1]}\` is **false**. The cart moves on to the next gate.`); continue; } a.push(i === 2 ? 'No condition is true, so the `else` track is used. `else` has no condition: it catches whatever is left.' : `\`${t}\` is **true**. This track is chosen, and the gates after it are **not checked at all**.`, `The cart leaves through the branch ${h}. Because \`if\` is an **expression**, the winning branch becomes the value of the whole \`if\`.`, 'That value is stored in `let status`. All branches have to give the same type (`&str`), otherwise the compiler refuses. Move `temp` and play again!'); break; }
  const b = [`\`score = ${v}\` enters the \`match\`. Every arm holds a **pattern**; they are tried from first to last.`], m: [string, boolean, string][] = [['90..=100', v >= 90, "'A'"], ['80..=89', v >= 80 && v < 90, "'B'"], ['70..=79', v >= 70 && v < 80, "'C'"], ['_', true, "'D'"]];
  for (const [t, ok, h] of m) { if (!ok) { b.push(`\`${v}\` is not in the range \`${t}\`. On to the next arm.`); continue; } b.push(t === '_' ? 'The `_` arm matches anything. It goes **last**, to catch everything that is left.' : `The range pattern \`${t}\` **matches**! The first matching arm wins; the rest are skipped.`, `\`match\` is an expression too: \`grade\` holds ${h}. Move the value to try another arm.`); break; }
  return { if: { nama: 'if / else if / else', kata: a }, match: { nama: 'match & patterns', kata: b }, tanpa: { nama: 'forgetting the _ arm', kata: ['This version has no `_` arm. What if the value is 42, or 250?', '`match` has to be **exhaustive**: every possible `u8` value (0 to 255) must be handled. The ranges 0..=69 and 101..=255 have no arm.', 'Add a catch-all arm `_ => ...` at the very end. That is the strength of `match`: forget one case and the program doesn\'t compile.'] } };
}
const X = (k: number, n: number) => (n > 3 ? -38 + k * 23 : -34 + k * 28);
export default function Kondisi({ skenario }: { skenario?: string }) {
  const [suhu, setSuhu] = useState(31), [v, setV] = useState(84);
  const isi = useMemo(() => susun({
    rust: true, judul: ['Jalur keputusan: if dan match', 'Decision tracks: if and match'], daftar: [skenarioIf(suhu), skenarioMatch(v, true), skenarioMatch(v, false)], en: en(suhu, v),
    nama: { suhu: 'temp', nilai: 'score', huruf: 'grade', '"panas"': '"hot"', '"hangat"': '"warm"', '"sejuk"': '"cool"' }, tema: { if: 'tambang', match: 'gurun', tanpa: 'gurun' },
    gambar: (s, { n, sk }) => {
      const a: Aktor[] = [], m = s.gerbang.length, keluar = s.keluarDi !== undefined, di = keluar ? X(s.keluarDi!, m) : s.posisi < 0 ? -48 : X(s.posisi, m);
      s.gerbang.forEach((g, k) => { const menang = s.keluarDi === k, lewat = (keluar || s.gerbang.some((q, j) => q.hasil && j < k)) && g.hasil === undefined;
        a.push({ id: `c${k}`, rupa: `${g.label}-${g.hasil}-${lewat}`, buat: () => pos(n(g.label), lewat ? 'mati' : g.hasil ?? null, m > 3 ? 22 : 27, 16), p: [X(k, m), 0, -6], masuk: 'jatuh', tunda: k * 0.12 }, { id: `t${k}`, rupa: `${menang}`, buat: () => ubin(n(s.keluaran[k]!), menang ? NADA.hijau : 0xd7deee, { l: m > 3 ? 20 : 24, t: 8, huruf: 4.2 }), p: [X(k, m), 0, 0], masuk: 'diam', k: menang ? 1.1 : 1 }); });
      a.push({ id: 'lori', buat: loriKosong, p: keluar ? [di, 0, 11] : [di, 1, 24], masuk: 'diam', h: 0 }, { id: 'isi', rupa: s.nilai, buat: () => nilai(s.nilai, undefined, { t: 9, huruf: 5 }), p: keluar ? [di, 8, 11] : [di, 9, 24], masuk: 'diam', h: 0 }, ...kartuError(s.error, [-14, 59, 2], 88));
      return { aktor: a, kam: { x: 0, y: 22, j: 144 }, bara: [54, 0, 6, -0.5], ket: s.hasil ? n(`let ${sk === 'if' ? 'status' : 'huruf'} = ${s.hasil}`) : undefined };
    },
  }), [suhu, v]);
  return <VisualVoxel isi={isi} awal={skenario} py={false} kunci={`${suhu}-${v}`} kontrol={<div className="flex flex-wrap gap-4"><Geser label="suhu" nilai={suhu} min={0} max={45} ubah={setSuhu} /><Geser label="nilai" nilai={v} min={0} max={100} ubah={setV} /></div>} />;
}
