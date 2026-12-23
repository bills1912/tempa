import type { Langkah, Skenario } from '../../Panggung';

export const DATA = [28, 31, 30, 27, 33];
export type S = { tampil: number; tunjuk?: number; rumus?: string; potong?: [number, number]; fat?: boolean; baca?: number[]; panic?: boolean; keluar: string[] };

export function skIndex(i: number): Skenario<S> {
  const dasar: S = { tampil: 5, keluar: [] };
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Array `[28, 31, 30, 27, 33]` diletakkan di **stack** sebagai 5 sel `i32` yang **berurutan**, masing-masing 4 byte.', efek: 'percik', s: { ...dasar } },
    { baris: [2], kata: `Index diminta: \`i = ${i}\`. Index Rust dimulai dari 0 dan bertype \`usize\`.`, mood: 'mikir', s: { ...dasar, tunjuk: i } },
    { baris: [3], kata: 'Alamat sel dihitung, bukan dicari: alamat awal + index × ukuran element. Karena itu akses index sangat cepat (O(1)).', mood: 'jelas', s: { ...dasar, tunjuk: i, rumus: `0x1000 + ${i} × 4 = 0x${(0x1000 + i * 4).toString(16)}` } },
  ];
  if (i < 5) {
    L.push({ baris: [3], kata: `Sebelum membaca, Rust mengecek \`${i} < len (5)\` → aman. Nilainya ${DATA[i]}.`, mood: 'bangga', efek: 'sukses', s: { ...dasar, tunjuk: i, baca: [i], rumus: `${i} < 5 ✓  →  suhu[${i}] = ${DATA[i]}`, keluar: [String(DATA[i])] } });
  } else {
    L.push({ baris: [3], siapa: 'cek', mood: 'kaget', vonis: 'tolak', efek: 'tolak', kata: `\`${i} < 5\` salah! Di C, program akan membaca memori milik orang lain diam-diam. Rust memilih **panic**: program berhenti dengan pesan jelas, bukan membaca sampah.`, s: { ...dasar, tunjuk: i, panic: true, rumus: `index out of bounds: the len is 5 but the index is ${i}`, keluar: ['thread main panicked'] } });
    L.push({ baris: [3], siapa: 'cek', mood: 'jelas', kata: 'Bila index berasal dari luar program, pakai `suhu.get(i)`: hasilnya `Option`, `None` bila di luar batas, tanpa panic.', s: { ...dasar, tunjuk: i, rumus: 'suhu.get(7) → None' } });
  }
  return { id: 'index', nama: 'index & bounds check', kode: `let suhu = [28, 31, 30, 27, 33];
let i: usize = baca_index(); // ${i}
println!("{}", suhu[i]);`, langkah: L };
}

export function skSlice(a: number, b: number): Skenario<S> {
  const isi = DATA.slice(a, b);
  const dasar: S = { tampil: 5, keluar: [] };
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Array lengkap ada di stack.', s: dasar },
    { baris: [2], kata: `\`&suhu[${a}..${b}]\` membuat **slice**: pinjaman sebagian array dari index ${a} sampai **sebelum** ${b} (${b - a} element). Tidak ada data yang disalin.`, mood: 'jelas', efek: 'percik', s: { ...dasar, potong: [a, b] } },
    { baris: [2], kata: 'Slice disimpan sebagai **fat pointer**: alamat element pertama (`ptr`) + panjang (`len`). Dua angka ini cukup untuk tahu batasnya.', mood: 'senang', s: { ...dasar, potong: [a, b], fat: true } },
  ];
  isi.forEach((v, k) => L.push({ baris: [3, 4], kata: `\`for x in bagian\` membaca element ke-${k} slice (= \`suhu[${a + k}]\`) = ${v}.`, s: { ...dasar, potong: [a, b], fat: true, baca: [a + k], keluar: isi.slice(0, k + 1).map(String) } }));
  L.push({ baris: [6], kata: `\`bagian.len()\` = ${b - a}. Function yang menerima \`&[i32]\` bisa dipakai untuk array, Vec, maupun potongannya: itulah kekuatan slice.`, mood: 'bangga', efek: 'sukses', s: { ...dasar, potong: [a, b], fat: true, keluar: [...isi.map(String), `len = ${b - a}`] } });
  return { id: 'slice', nama: 'slice &[i32]', kode: `let suhu = [28, 31, 30, 27, 33];
let bagian = &suhu[${a}..${b}];
for x in bagian {
    println!("{x}");
}
println!("len = {}", bagian.len());`, langkah: L };
}
