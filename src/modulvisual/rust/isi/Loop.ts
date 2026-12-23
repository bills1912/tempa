import type { Langkah, Skenario } from '../../Panggung';

type Var = { nama: string; nilai: string; status?: 'ubah' | 'baca' };
type Bendera = { nilai: string; status: 'tunggu' | 'aktif' | 'selesai' | 'lewati' };
export type S = { putaran: number; lari: boolean; keluar: boolean; vars: Var[]; gerbang?: { label: string; hasil?: boolean }; bendera?: Bendera[]; aksi?: 'break' | 'continue' };

function skLoop(): Skenario<S> {
  const L: Langkah<S>[] = [{ baris: [1], kata: '`let mut n = 0;` lalu masuk `loop`. `loop` tidak punya syarat: ia berputar **selamanya** sampai bertemu `break`.', s: { putaran: 0, lari: false, keluar: false, vars: [{ nama: 'n', nilai: '0' }] } }];
  for (let n = 1; n <= 4; n++) {
    L.push({ baris: [3], kata: `Putaran ke-${n}: \`n += 1\` → n = ${n}.`, mood: 'senang', s: { putaran: n, lari: true, keluar: false, vars: [{ nama: 'n', nilai: String(n), status: 'ubah' }] } });
    if (n < 4) L.push({ baris: [4], kata: `\`n == 4\`? ${n} bukan 4, jadi \`break\` dilewati dan pelari berputar lagi.`, mood: 'mikir', s: { putaran: n, lari: false, keluar: false, vars: [{ nama: 'n', nilai: String(n), status: 'baca' }] } });
  }
  L.push({ baris: [4, 5], kata: '`n == 4` true → `break;` dijalankan: pelari langsung keluar lintasan, sisa body tidak dikerjakan.', mood: 'kaget', efek: 'percik', s: { putaran: 4, lari: false, keluar: true, aksi: 'break', vars: [{ nama: 'n', nilai: '4', status: 'baca' }] } });
  L.push({ baris: [8], kata: '`break n * 10` bahkan bisa membawa nilai keluar: `loop` adalah expression, jadi `hasil` = 40.', mood: 'bangga', efek: 'sukses', s: { putaran: 4, lari: false, keluar: true, vars: [{ nama: 'n', nilai: '4' }, { nama: 'hasil', nilai: '40', status: 'ubah' }] } });
  return { id: 'loop', nama: 'loop & break', kode: `let mut n = 0;
let hasil = loop {
    n += 1;
    if n == 4 {
        break n * 10;
    }
};
// hasil == 40`, langkah: L };
}

function skWhile(): Skenario<S> {
  const L: Langkah<S>[] = [{ baris: [1], kata: 'Tangki berisi 10 liter. `while` memeriksa syarat di **gerbang sebelum setiap putaran**.', s: { putaran: 0, lari: false, keluar: false, vars: [{ nama: 'tangki', nilai: '10' }], gerbang: { label: 'tangki > 0' } } }];
  let t = 10, put = 0;
  while (t > 0) {
    L.push({ baris: [2], kata: `\`tangki > 0\` → \`${t} > 0\` true: boleh masuk putaran.`, mood: 'senang', s: { putaran: put, lari: false, keluar: false, vars: [{ nama: 'tangki', nilai: String(t), status: 'baca' }], gerbang: { label: 'tangki > 0', hasil: true } } });
    t -= 3; put++;
    L.push({ baris: [3], kata: `Satu putaran menghabiskan 3 liter: tangki = ${t}.`, s: { putaran: put, lari: true, keluar: false, vars: [{ nama: 'tangki', nilai: String(t), status: 'ubah' }], gerbang: { label: 'tangki > 0' } } });
  }
  L.push({ baris: [2], kata: `\`${t} > 0\` false. Gerbang menolak, pelari keluar tanpa menjalankan body lagi. Total ${put} putaran.`, mood: 'jelas', efek: 'percik', s: { putaran: put, lari: false, keluar: true, vars: [{ nama: 'tangki', nilai: String(t), status: 'baca' }], gerbang: { label: 'tangki > 0', hasil: false } } });
  L.push({ baris: [5], kata: 'Perhatikan: tangki berakhir negatif (−2) karena syarat baru dicek **di awal** putaran berikutnya. Pakai `while` saat jumlah putaran tidak diketahui sebelumnya.', mood: 'mikir', s: { putaran: put, lari: false, keluar: true, vars: [{ nama: 'tangki', nilai: String(t) }], gerbang: { label: 'tangki > 0', hasil: false } } });
  return { id: 'while', nama: 'while', kode: `let mut tangki = 10;
while tangki > 0 {
    tangki -= 3;
}
println!("{tangki}"); // -2`, langkah: L };
}

function skFor(): Skenario<S> {
  const B = (aktif: number, sel: number[], skip: number[]): Bendera[] => [1, 2, 3, 4, 5].map((v) => ({ nilai: String(v), status: v === aktif ? 'aktif' : skip.includes(v) ? 'lewati' : sel.includes(v) ? 'selesai' : 'tunggu' }));
  const L: Langkah<S>[] = [{ baris: [2], kata: '`1..=5` adalah **range inklusif**: 1, 2, 3, 4, 5 (ditunjukkan papan angka). `for` mengambil satu nilai per putaran ke variable `i`.', s: { putaran: 0, lari: false, keluar: false, vars: [{ nama: 'total', nilai: '0' }], bendera: B(0, [], []) } }];
  let total = 0; const sel: number[] = []; const skip: number[] = [];
  for (let i = 1; i <= 5; i++) {
    if (i === 3) {
      skip.push(3);
      L.push({ baris: [3, 4], kata: '`i == 3` → `continue;` Sisa body (`total += i`) **dilewati**, tetapi loop lanjut ke nilai berikutnya.', mood: 'kaget', efek: 'percik', s: { putaran: i, lari: true, keluar: false, aksi: 'continue', vars: [{ nama: 'i', nilai: '3', status: 'baca' }, { nama: 'total', nilai: String(total) }], bendera: B(3, sel, skip) } });
      continue;
    }
    total += i; sel.push(i);
    L.push({ baris: [6], kata: `i = ${i}: \`total += i\` → total = ${total}.`, mood: 'senang', s: { putaran: i, lari: true, keluar: false, vars: [{ nama: 'i', nilai: String(i) }, { nama: 'total', nilai: String(total), status: 'ubah' }], bendera: B(i, sel, skip) } });
  }
  L.push({ baris: [8], kata: `Range habis, \`for\` berhenti sendiri tanpa \`break\`. total = 1 + 2 + 4 + 5 = ${total}. \`for\` tidak bisa kelebihan putaran: tidak ada index yang bisa keluar batas.`, mood: 'bangga', efek: 'sukses', s: { putaran: 5, lari: false, keluar: true, vars: [{ nama: 'total', nilai: String(total), status: 'baca' }], bendera: B(0, sel, skip) } });
  return { id: 'for', nama: 'for, range & continue', kode: `let mut total = 0;
for i in 1..=5 {
    if i == 3 {
        continue;
    }
    total += i;
}
println!("{total}"); // 12`, langkah: L };
}

export const DAFTAR = [skLoop(), skWhile(), skFor()];
