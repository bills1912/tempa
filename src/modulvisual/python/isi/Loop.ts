import type { Langkah, Skenario } from '../../Panggung';

export type Manik = { nilai: string; st: 'tunggu' | 'aktif' | 'selesai' | 'lewat' };
export type Var = { nama: string; nilai: string; st?: 'ubah' | 'baca' };
export type S = {
  putaran: number; orbit?: boolean; keluar?: boolean; manik?: Manik[]; namaVar?: string; gerbang?: { label: string; hasil?: boolean };
  aksi?: 'break' | 'continue' | 'else'; vars: Var[]; out: string[];
  grid?: { baris: number; kolom: number; terisi: number; aktif?: [number, number] };
  batang?: { nilai: number[]; aktif?: number; terbesar?: number; total?: number };
};


function skWhile(): Skenario<S> {
  const L: Langkah<S>[] = [{ baris: [1], kata: 'Saldo 100 ribu, setiap minggu jajan 30 ribu. `while` memeriksa gerbang **sebelum** setiap putaran.', s: { putaran: 0, vars: [{ nama: 'saldo', nilai: '100' }, { nama: 'minggu', nilai: '0' }], gerbang: { label: 'saldo >= 30' }, out: [] } }];
  let saldo = 100, mg = 0; const out: string[] = [];
  while (saldo >= 30) {
    L.push({ baris: [3], kata: `\`${saldo} >= 30\` True: masuk putaran.`, s: { putaran: mg, vars: [{ nama: 'saldo', nilai: String(saldo), st: 'baca' }, { nama: 'minggu', nilai: String(mg) }], gerbang: { label: 'saldo >= 30', hasil: true }, out: [...out] } });
    saldo -= 30; mg++; out.push(`minggu ${mg}: sisa ${saldo}`);
    L.push({ baris: [4, 5, 6], kata: `Satu putaran: saldo turun jadi ${saldo}, minggu jadi ${mg}.`, mood: 'senang', s: { putaran: mg, orbit: true, vars: [{ nama: 'saldo', nilai: String(saldo), st: 'ubah' }, { nama: 'minggu', nilai: String(mg), st: 'ubah' }], gerbang: { label: 'saldo >= 30' }, out: [...out] } });
  }
  L.push({ baris: [3], kata: `\`${saldo} >= 30\` False: gerbang menutup, loop selesai setelah ${mg} putaran.`, mood: 'jelas', efek: 'percik', s: { putaran: mg, keluar: true, vars: [{ nama: 'saldo', nilai: String(saldo), st: 'baca' }, { nama: 'minggu', nilai: String(mg) }], gerbang: { label: 'saldo >= 30', hasil: false }, out: [...out] } });
  L.push({ kata: 'Ingat: sesuatu di body **harus** mendekatkan kondisi ke False (di sini saldo berkurang). Kalau tidak, loop berputar selamanya.', mood: 'mikir', siapa: 'cek', s: { putaran: mg, vars: [{ nama: 'saldo', nilai: String(saldo) }, { nama: 'minggu', nilai: String(mg) }], gerbang: { label: 'saldo >= 30', hasil: false }, out: [...out] } });
  return { id: 'while', nama: 'while', kode: `saldo = 100
minggu = 0
while saldo >= 30:
    saldo -= 30
    minggu += 1
    print(f"minggu {minggu}: sisa {saldo}")`, langkah: L };
}

function skFor(): Skenario<S> {
  const nilai = ['0', '2', '4', '6', '8'];
  const M = (a: number): Manik[] => nilai.map((v, k) => ({ nilai: v, st: k === a ? 'aktif' : k < a ? 'selesai' : 'tunggu' }));
  const L: Langkah<S>[] = [{ baris: [1], kata: '`range(0, 10, 2)` menghasilkan 0, 2, 4, 6, 8: mulai 0, berhenti **sebelum** 10, lompat 2. Nilainya berbaris di ban berjalan.', s: { putaran: 0, manik: M(-1), vars: [{ nama: 'jumlah', nilai: '0' }], out: [] } }];
  let j = 0;
  nilai.forEach((v, k) => {
    j += Number(v);
    L.push({ baris: [2, 3], kata: `Nama \`i\` melompat ke balok ${v}. \`jumlah += i\` → ${j}.`, efek: k === 0 ? 'percik' : undefined, s: { putaran: k + 1, orbit: true, manik: M(k), namaVar: 'i', vars: [{ nama: 'i', nilai: v, st: 'baca' }, { nama: 'jumlah', nilai: String(j), st: 'ubah' }], out: [] } });
  });
  L.push({ baris: [4], kata: 'Balok habis, `for` berhenti sendiri. Tidak perlu penghitung manual dan tidak mungkin lupa menaikkan `i`.', mood: 'bangga', efek: 'sukses', s: { putaran: 5, manik: nilai.map((v) => ({ nilai: v, st: 'selesai' })), vars: [{ nama: 'jumlah', nilai: String(j) }], out: [String(j)] } });
  L.push({ baris: [6, 7], kata: '`for` bisa menyusuri **apa saja yang iterable**: list, string (per huruf), dict, file. `range` hanya salah satunya.', mood: 'jelas', s: { putaran: 3, manik: [{ nilai: 'k', st: 'selesai' }, { nilai: 'o', st: 'selesai' }, { nilai: 'p', st: 'aktif' }, { nilai: 'i', st: 'tunggu' }], namaVar: 'h', vars: [{ nama: 'h', nilai: '"p"', st: 'baca' }], out: [String(j), 'K', 'O', 'P'] } });
  return { id: 'for', nama: 'for & range', kode: `jumlah = 0
for i in range(0, 10, 2):
    jumlah += i
print(jumlah)

for h in "kopi":
    print(h.upper())`, langkah: L };
}

function skBreak(): Skenario<S> {
  const isi = ['4', '-1', '7', '0', '9'];
  const M = (a: number, lewat: number[]): Manik[] => isi.map((v, k) => ({ nilai: v, st: k === a ? 'aktif' : lewat.includes(k) ? 'lewat' : k < a ? 'selesai' : 'tunggu' }));
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Mencari angka 0 di data, sambil melewati angka negatif.', s: { putaran: 0, manik: M(-1, []), vars: [], out: [] } },
    { baris: [2, 3, 5], kata: '4 bukan negatif, bukan 0: dicetak.', s: { putaran: 1, orbit: true, manik: M(0, []), namaVar: 'x', vars: [{ nama: 'x', nilai: '4', st: 'baca' }], out: ['cek 4'] } },
    { baris: [3, 4], kata: '-1 negatif → `continue`: sisa body dilompati, **langsung** ke balok berikutnya.', mood: 'kaget', efek: 'percik', s: { putaran: 2, orbit: true, aksi: 'continue', manik: M(1, [1]), namaVar: 'x', vars: [{ nama: 'x', nilai: '-1', st: 'baca' }], out: ['cek 4'] } },
    { baris: [5, 6], kata: '7 diperiksa dan dicetak.', s: { putaran: 3, orbit: true, manik: M(2, [1]), namaVar: 'x', vars: [{ nama: 'x', nilai: '7', st: 'baca' }], out: ['cek 4', 'cek 7'] } },
    { baris: [6, 7, 8], kata: 'Ketemu 0 → `break`: loop berhenti saat itu juga. 9 **tidak pernah** diperiksa.', mood: 'kaget', efek: 'percik', s: { putaran: 4, keluar: true, aksi: 'break', manik: M(3, [1]), namaVar: 'x', vars: [{ nama: 'x', nilai: '0', st: 'baca' }], out: ['cek 4', 'cek 7', 'cek 0', 'ketemu nol'] } },
    { baris: [9, 10], kata: 'Blok `else` milik `for` hanya jalan bila loop selesai **tanpa** `break`. Di sini dilewati. Pola ini rapi untuk "cari, kalau tidak ketemu beri tahu".', mood: 'jelas', s: { putaran: 4, aksi: 'else', manik: M(3, [1]), vars: [], out: ['cek 4', 'cek 7', 'cek 0', 'ketemu nol'] } },
  ];
  return { id: 'break', nama: 'break, continue, else', kode: `data = [4, -1, 7, 0, 9]
for x in data:
    if x < 0:
        continue
    print("cek", x)
    if x == 0:
        print("ketemu nol")
        break
else:
    print("tidak ada nol")`, langkah: L };
}

function skBersarang(): Skenario<S> {
  const L: Langkah<S>[] = [{ baris: [1], kata: 'Loop di dalam loop: untuk **setiap** baris, loop dalam berjalan penuh untuk semua kolom.', s: { putaran: 0, grid: { baris: 3, kolom: 4, terisi: 0 }, vars: [], out: [] } }];
  const out: string[] = [];
  for (let r = 0; r < 3; r++) {
    let teks = '';
    for (let c = 0; c < 4; c++) {
      teks += '*';
      if (c === 0 || c === 3) L.push({ baris: [2, 3], kata: c === 0 ? `Baris ${r}: loop dalam mulai dari kolom 0.` : `Kolom 3 selesai: loop dalam habis, teks baris "${teks}" dicetak.`, s: { putaran: r * 4 + c + 1, grid: { baris: 3, kolom: 4, terisi: r * 4 + c + 1, aktif: [r, c] }, vars: [{ nama: 'baris', nilai: String(r) }, { nama: 'kol', nilai: String(c), st: 'ubah' }, { nama: 'teks', nilai: `"${teks}"`, st: 'ubah' }], out: c === 3 ? [...out, teks] : [...out] } });
    }
    out.push(teks);
  }
  L.push({ baris: [5], kata: 'Total `3 × 4 = 12` kali body dalam dijalankan. Loop bersarang mengalikan jumlah kerja, jadi hati-hati dengan data besar.', mood: 'bangga', efek: 'sukses', s: { putaran: 12, grid: { baris: 3, kolom: 4, terisi: 12 }, vars: [], out } });
  return { id: 'bersarang', nama: 'loop bersarang', kode: `for baris in range(3):
    teks = ""
    for kol in range(4):
        teks += "*"
    print(teks)`, langkah: L };
}

function skPola(): Skenario<S> {
  const d = [12, 30, 18, 42, 25];
  const L: Langkah<S>[] = [{ baris: [1, 2, 3], kata: 'Dua pola paling sering: **akumulator** (menjumlah) dan **pencari maksimum** (mengingat yang terbaik sejauh ini).', s: { putaran: 0, batang: { nilai: d, total: 0 }, vars: [{ nama: 'total', nilai: '0' }, { nama: 'terbesar', nilai: '12' }], out: [] } }];
  let tot = 0, best = 0;
  d.forEach((v, k) => {
    tot += v; const naik = v > d[best]!; if (naik) best = k;
    L.push({ baris: naik ? [5, 6, 7] : [5], kata: naik ? `${v} lebih besar dari juara lama → mahkota pindah. total = ${tot}.` : `${v} ditambahkan ke tangki: total = ${tot}. Juara tetap ${d[best]}.`, mood: naik ? 'kaget' : 'senang', efek: naik ? 'percik' : undefined, s: { putaran: k + 1, batang: { nilai: d, aktif: k, terbesar: best, total: tot }, vars: [{ nama: 'total', nilai: String(tot), st: 'ubah' }, { nama: 'terbesar', nilai: String(d[best]), st: naik ? 'ubah' : 'baca' }], out: [] } });
  });
  L.push({ baris: [8], kata: 'Selesai. Python juga punya `sum()` dan `max()` untuk pola ini, tetapi memahami loop-nya membuatmu bisa menulis variasi sendiri (misalnya total bersyarat).', mood: 'bangga', efek: 'sukses', s: { putaran: 5, batang: { nilai: d, terbesar: best, total: tot }, vars: [{ nama: 'total', nilai: String(tot) }, { nama: 'terbesar', nilai: String(d[best]) }], out: [`${tot} ${d[best]}`] } });
  return { id: 'pola', nama: 'akumulator & maksimum', kode: `data = [12, 30, 18, 42, 25]
total = 0
terbesar = data[0]
for x in data:
    total += x
    if x > terbesar:
        terbesar = x
print(total, terbesar)`, langkah: L };
}

export const DAFTAR = [skWhile(), skFor(), skBreak(), skBersarang(), skPola()];
