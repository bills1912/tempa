import type { Skenario } from '../../Panggung';

type Fase = 'diam' | 'panggil' | 'masuk' | 'proses' | 'keluar' | 'simpan' | 'cetak' | 'gagal' | 'tolak-arg';
export type S = { fase: Fase; layar: string; keluar: string[]; error?: { kode: string; teks: string }; hasil?: string; salah?: boolean };

export function skenario(p: number, l: number): Skenario<S>[] {
  const h = String(p * l);
  const kodeBenar = `fn luas(p: i32, l: i32) -> i32 {
    p * l
}

fn main() {
    let hasil = luas(${p}, ${l});
    println!("{hasil}");
}`;
  const dasar: S = { fase: 'diam', layar: 'p * l', keluar: [] };
  return [
    {
      id: 'return', nama: 'expression jadi return value', kode: kodeBenar,
      langkah: [
        { baris: [6], kata: `\`main\` memanggil \`luas(${p}, ${l})\`. Dua nilai disiapkan sebagai **argumen**.`, s: { ...dasar, fase: 'panggil' } },
        { baris: [1], kata: 'Argumen masuk ke corong **parameter** sesuai urutan: yang pertama menjadi `p`, yang kedua `l`. Compiler memastikan type-nya cocok dengan `i32`.', mood: 'jelas', efek: 'percik', s: { ...dasar, fase: 'masuk' } },
        { baris: [2], kata: `Body menghitung expression \`p * l\` → \`${p} * ${l}\` → \`${h}\`. Roda berputar, tidak ada yang dicetak di sini.`, mood: 'mikir', s: { ...dasar, fase: 'proses', layar: `${p} * ${l} = ${h}` } },
        { baris: [2, 3], kata: 'Baris terakhir body **tanpa titik koma** adalah expression, jadi nilainya otomatis menjadi **return value** dan keluar lewat corong `-> i32`.', mood: 'senang', efek: 'percik', s: { ...dasar, fase: 'keluar', layar: h, hasil: h } },
        { baris: [6], kata: `Nilai ${h} kembali ke \`main\` dan disimpan di variable \`hasil\`.`, mood: 'jelas', s: { ...dasar, fase: 'simpan', layar: h, hasil: h } },
        { baris: [7], kata: `\`println!\` mencetak ${h}. Coba geser nilai \`p\` dan \`l\` di atas panggung, lalu putar lagi.`, mood: 'bangga', efek: 'sukses', s: { ...dasar, fase: 'cetak', layar: h, hasil: h, keluar: [h] } },
      ],
    },
    {
      id: 'titikkoma', nama: 'jebakan titik koma',
      kode: kodeBenar.replace('    p * l\n', '    p * l;\n'),
      langkah: [
        { baris: [6], kata: 'Kode yang sama, hanya beda satu karakter: ada `;` setelah `p * l`.', s: { ...dasar, fase: 'panggil' } },
        { baris: [1], kata: 'Argumen masuk ke parameter seperti biasa.', s: { ...dasar, fase: 'masuk' } },
        { baris: [2], kata: 'Titik koma mengubah expression menjadi **statement**. Statement dikerjakan lalu nilainya dibuang; hasil body menjadi `()` (unit, "tidak ada nilai").', mood: 'kaget', s: { ...dasar, fase: 'proses', layar: `${p} * ${l};  → ()` } },
        { baris: [1, 2], siapa: 'cek', vonis: 'tolak', mood: 'kaget', efek: 'tolak', kata: 'Signature menjanjikan `-> i32`, tetapi body menghasilkan `()`. Janji dilanggar, program ditolak.', s: { ...dasar, fase: 'gagal', layar: '()', error: { kode: 'E0308', teks: 'mismatched types: expected `i32`, found `()`' } } },
        { baris: [2], siapa: 'cek', mood: 'jelas', kata: 'Compiler bahkan menyarankan: *remove this semicolon to return this value*. Hapus `;` di baris terakhir, atau tulis `return p * l;`.', s: { ...dasar, fase: 'proses', layar: 'p * l' } },
      ],
    },
    {
      id: 'type', nama: 'type argumen salah',
      kode: kodeBenar.replace(`luas(${p}, ${l})`, `luas(4.5, ${l})`),
      langkah: [
        { baris: [6], kata: 'Sekarang argumen pertama `4.5`, sebuah angka desimal (`f64`).', mood: 'mikir', s: { ...dasar, fase: 'panggil', salah: true } },
        { baris: [1, 6], siapa: 'cek', vonis: 'tolak', mood: 'kaget', efek: 'tolak', kata: 'Corong `p` hanya menerima `i32`. Rust tidak mengubah type diam-diam, jadi `4.5` ditolak di depan pintu.', s: { ...dasar, fase: 'tolak-arg', salah: true, error: { kode: 'E0308', teks: 'mismatched types: expected `i32`, found floating-point number' } } },
        { baris: [1], siapa: 'cek', mood: 'jelas', kata: 'Pilihannya: kirim bilangan bulat, atau ubah signature menjadi `p: f64` bila memang butuh desimal. Type parameter adalah kontrak yang dicek **sebelum** program jalan.', s: { ...dasar, fase: 'diam', salah: true } },
      ],
    },
  ];
}
