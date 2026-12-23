import type { Langkah, Skenario } from '../../Panggung';

type Gerbang = { label: string; hasil?: boolean };
export type S = { gerbang: Gerbang[]; keluaran: string[]; posisi: number; keluarDi?: number; nilai: string; hasil?: string; error?: { kode: string; teks: string } };

export function skenarioIf(suhu: number): Skenario<S> {
  const syarat = [{ label: 'suhu > 35', cek: suhu > 35 }, { label: 'suhu > 25', cek: suhu > 25 }, { label: 'else', cek: true }];
  const keluaran = ['"panas"', '"hangat"', '"sejuk"'];
  const dasar: S = { gerbang: syarat.map((x) => ({ label: x.label })), keluaran, posisi: -1, nilai: String(suhu) };
  const langkah: Langkah<S>[] = [{ baris: [1], kata: `Lori membawa nilai \`suhu = ${suhu}\`. Ia akan berhenti di setiap gerbang dari awal sampai akhir.`, s: dasar }];
  const g = dasar.gerbang.map((x) => ({ ...x }));
  for (let i = 0; i < syarat.length; i++) {
    g[i] = { ...g[i]!, hasil: syarat[i]!.cek };
    const salin = g.map((x) => ({ ...x }));
    if (syarat[i]!.cek) {
      langkah.push({ baris: [2 + i * 2], mood: i === 2 ? 'jelas' : 'senang', efek: 'percik', kata: i === 2 ? 'Tidak ada syarat yang true, jadi jalur `else` yang dipakai. `else` tidak punya syarat: ia penampung sisa.' : `\`${syarat[i]!.label}\` bernilai **true**. Jalur ini dipilih, dan gerbang setelahnya **tidak diperiksa lagi**.`, s: { ...dasar, gerbang: salin, posisi: i } });
      langkah.push({ baris: [3 + i * 2], kata: `Lori keluar di cabang ${keluaran[i]}. Karena \`if\` adalah **expression**, cabang yang menang menjadi nilai seluruh \`if\`.`, mood: 'senang', s: { ...dasar, gerbang: salin, posisi: i, keluarDi: i } });
      langkah.push({ baris: [1], kata: `Nilai itu disimpan ke \`let status\`. Semua cabang wajib menghasilkan type yang sama (\`&str\`), kalau tidak, compiler menolak. Geser \`suhu\` lalu putar lagi!`, mood: 'bangga', efek: 'sukses', s: { ...dasar, gerbang: salin, posisi: i, keluarDi: i, hasil: keluaran[i] } });
      break;
    }
    langkah.push({ baris: [2 + i * 2], mood: 'mikir', kata: `\`${syarat[i]!.label}\` → \`${suhu} > ${syarat[i]!.label.split('> ')[1]}\` bernilai **false**. Lori maju ke gerbang berikutnya.`, s: { ...dasar, gerbang: salin, posisi: i } });
  }
  return {
    id: 'if', nama: 'if / else if / else',
    kode: `let suhu = ${suhu};
let status = if suhu > 35 {
    "panas"
} else if suhu > 25 {
    "hangat"
} else {
    "sejuk"
};`,
    langkah,
  };
}

export function skenarioMatch(nilai: number, lengkap: boolean): Skenario<S> {
  const lengan = [
    { label: '90..=100', cek: nilai >= 90 && nilai <= 100, keluar: "'A'" },
    { label: '80..=89', cek: nilai >= 80 && nilai <= 89, keluar: "'B'" },
    { label: '70..=79', cek: nilai >= 70 && nilai <= 79, keluar: "'C'" },
    ...(lengkap ? [{ label: '_', cek: true, keluar: "'D'" }] : []),
  ];
  const kode = `let nilai: u8 = ${nilai};
let huruf = match nilai {
    90..=100 => 'A',
    80..=89 => 'B',
    70..=79 => 'C',${lengkap ? "\n    _ => 'D'," : ''}
};`;
  const dasar: S = { gerbang: lengan.map((x) => ({ label: `${x.label} =>` })), keluaran: lengan.map((x) => x.keluar), posisi: -1, nilai: String(nilai) };
  if (!lengkap) {
    return {
      id: 'tanpa', nama: 'lupa lengan _', kode,
      langkah: [
        { baris: [2], kata: 'Versi ini tidak punya lengan `_`. Bagaimana kalau nilainya 42, atau 250?', mood: 'mikir', s: dasar },
        { baris: [2, 6], siapa: 'cek', vonis: 'tolak', mood: 'kaget', efek: 'tolak', kata: '`match` wajib **exhaustive**: setiap kemungkinan nilai `u8` (0 sampai 255) harus tertangani. Rentang 0..=69 dan 101..=255 tidak punya lengan.', s: { ...dasar, error: { kode: 'E0004', teks: 'non-exhaustive patterns: `0_u8..=69_u8` and `101_u8..=u8::MAX` not covered' } } },
        { baris: [6], siapa: 'cek', mood: 'jelas', kata: 'Tambahkan lengan penampung `_ => ...` di paling akhir. Inilah keunggulan `match`: lupa satu kasus = program tidak lolos compile.', s: dasar },
      ],
    };
  }
  const langkah: Langkah<S>[] = [{ baris: [1], kata: `\`nilai = ${nilai}\` masuk ke \`match\`. Setiap lengan berisi **pattern**; dicoba dari awal sampai akhir.`, s: dasar }];
  const g = dasar.gerbang.map((x) => ({ ...x }));
  for (let i = 0; i < lengan.length; i++) {
    g[i] = { ...g[i]!, hasil: lengan[i]!.cek };
    const salin = g.map((x) => ({ ...x }));
    if (lengan[i]!.cek) {
      langkah.push({ baris: [3 + i], efek: 'percik', kata: lengan[i]!.label === '_' ? 'Lengan `_` cocok dengan apa saja. Ia ditaruh **terakhir** sebagai penampung semua sisa.' : `Pattern rentang \`${lengan[i]!.label}\` **cocok**! Lengan pertama yang cocok menang; sisanya dilewati.`, s: { ...dasar, gerbang: salin, posisi: i } });
      langkah.push({ baris: [2], mood: 'bangga', efek: 'sukses', kata: `\`match\` juga expression: \`huruf\` berisi ${lengan[i]!.keluar}. Geser nilai untuk mencoba lengan lain.`, s: { ...dasar, gerbang: salin, posisi: i, keluarDi: i, hasil: lengan[i]!.keluar } });
      break;
    }
    langkah.push({ baris: [3 + i], mood: 'mikir', kata: `\`${nilai}\` tidak berada di rentang \`${lengan[i]!.label}\`. Lanjut ke lengan berikutnya.`, s: { ...dasar, gerbang: salin, posisi: i } });
  }
  return { id: 'match', nama: 'match & pattern', kode, langkah };
}
