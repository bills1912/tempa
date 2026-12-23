import type { Skenario } from '../../Panggung';

type StatusKartu = 'baru' | 'pindah' | 'baca' | 'ubah' | 'tolak' | 'drop' | undefined;
export type Kartu = { id: string; nama: string; tipe: string; isi: string; status?: StatusKartu };
type Blok = { id: string; isi: string; cap: number; status?: 'baru' | 'salin' | 'ubah' | 'drop' };
type Panah = { dari: string; ke: string; jenis: 'milik' | 'baca' | 'tulis' };
export type S = { kartu: Kartu[]; blok: Blok[]; panah: Panah[]; statis?: string; error?: { kode: string; teks: string }; keluar: string[] };

const S0: S = { kartu: [], blok: [], panah: [], keluar: [] };

const SK_STRING: Skenario<S> = {
  id: 'string', nama: '&str vs String',
  kode: `let a: &str = "halo";
let mut b = String::from("halo");
b.push_str(" dunia");
println!("{a} | {b}");`,
  langkah: [
    { baris: [1], kata: 'Literal `"halo"` sudah tertanam di dalam program (data read-only). `a: &str` hanya **meminjam** teks itu: isinya pointer + panjang.', efek: 'percik', s: { ...S0, statis: '"halo"', kartu: [{ id: 'a', nama: 'a', tipe: '&str', isi: 'ptr · len 4', status: 'baru' }], panah: [{ dari: 'a', ke: 'statis', jenis: 'baca' }] } },
    { baris: [2], kata: '`String::from` meminta memori di **heap** lalu menyalin "halo" ke sana. Variable `b` di stack menyimpan tiga angka: `ptr`, `len`, `cap`.', mood: 'jelas', efek: 'percik', s: { ...S0, statis: '"halo"', kartu: [{ id: 'a', nama: 'a', tipe: '&str', isi: 'ptr · len 4' }, { id: 'b', nama: 'b', tipe: 'String', isi: 'ptr · len 4 · cap 4', status: 'baru' }], blok: [{ id: 'h1', isi: 'halo', cap: 4, status: 'baru' }], panah: [{ dari: 'a', ke: 'statis', jenis: 'baca' }, { dari: 'b', ke: 'h1', jenis: 'milik' }] } },
    { baris: [3], kata: '`push_str(" dunia")` butuh 10 byte, kapasitas hanya 4. String meminta blok heap yang lebih besar, menyalin isi lama, lalu membebaskan blok lama.', mood: 'mikir', s: { ...S0, statis: '"halo"', kartu: [{ id: 'a', nama: 'a', tipe: '&str', isi: 'ptr · len 4' }, { id: 'b', nama: 'b', tipe: 'String', isi: 'ptr · len 10 · cap 10', status: 'ubah' }], blok: [{ id: 'h2', isi: 'halo dunia', cap: 10, status: 'ubah' }], panah: [{ dari: 'a', ke: 'statis', jenis: 'baca' }, { dari: 'b', ke: 'h2', jenis: 'milik' }] } },
    { baris: [4], kata: 'Ringkasnya: `&str` = pinjaman teks (tidak bisa tumbuh), `String` = pemilik teks di heap (bisa tumbuh, butuh `mut`).', mood: 'bangga', efek: 'sukses', s: { ...S0, statis: '"halo"', keluar: ['halo | halo dunia'], kartu: [{ id: 'a', nama: 'a', tipe: '&str', isi: 'ptr · len 4', status: 'baca' }, { id: 'b', nama: 'b', tipe: 'String', isi: 'ptr · len 10 · cap 10', status: 'baca' }], blok: [{ id: 'h2', isi: 'halo dunia', cap: 10 }], panah: [{ dari: 'a', ke: 'statis', jenis: 'baca' }, { dari: 'b', ke: 'h2', jenis: 'milik' }] } },
  ],
};

const s1 = (status?: StatusKartu): Kartu => ({ id: 's1', nama: 's1', tipe: 'String', isi: 'ptr · len 4 · cap 4', status });
const s2 = (status?: StatusKartu): Kartu => ({ id: 's2', nama: 's2', tipe: 'String', isi: 'ptr · len 4 · cap 4', status });
const SK_MOVE: Skenario<S> = {
  id: 'move', nama: 'move, clone & Copy',
  kode: `let s1 = String::from("kopi");
let s2 = s1;
println!("{s1}");
let s3 = s2.clone();
let n = 5;
let m = n;
println!("{s2} {s3} {n} {m}");
} // drop`,
  langkah: [
    { baris: [1], kata: '`s1` memiliki teks "kopi" di heap. **Setiap nilai punya tepat satu pemilik.**', efek: 'percik', s: { ...S0, kartu: [s1('baru')], blok: [{ id: 'h', isi: 'kopi', cap: 4, status: 'baru' }], panah: [{ dari: 's1', ke: 'h', jenis: 'milik' }] } },
    { baris: [2], kata: '`let s2 = s1;` menyalin hanya tiga angka di stack (ptr, len, cap), **bukan** isi heap. Kepemilikan **berpindah** (move): `s1` sekarang tidak berlaku.', mood: 'kaget', efek: 'percik', s: { ...S0, kartu: [s1('pindah'), s2('baru')], blok: [{ id: 'h', isi: 'kopi', cap: 4 }], panah: [{ dari: 's2', ke: 'h', jenis: 'milik' }] } },
    { baris: [3], siapa: 'cek', vonis: 'tolak', mood: 'kaget', efek: 'tolak', kata: 'Memakai `s1` setelah move ditolak. Kalau diizinkan, dua variable akan membebaskan blok heap yang sama (*double free*).', s: { ...S0, kartu: [s1('tolak'), s2()], blok: [{ id: 'h', isi: 'kopi', cap: 4 }], panah: [{ dari: 's2', ke: 'h', jenis: 'milik' }], error: { kode: 'E0382', teks: 'borrow of moved value: `s1`' } } },
    { baris: [4], kata: '`clone()` menyalin **isi heap** juga: blok baru, pemilik baru. Mahal untuk data besar, karena itu harus ditulis eksplisit.', mood: 'jelas', efek: 'percik', s: { ...S0, kartu: [s1('pindah'), s2(), { id: 's3', nama: 's3', tipe: 'String', isi: 'ptr · len 4 · cap 4', status: 'baru' }], blok: [{ id: 'h', isi: 'kopi', cap: 4 }, { id: 'hc', isi: 'kopi', cap: 4, status: 'salin' }], panah: [{ dari: 's2', ke: 'h', jenis: 'milik' }, { dari: 's3', ke: 'hc', jenis: 'milik' }] } },
    { baris: [5, 6], kata: 'Angka seperti `i32` hidup seluruhnya di stack dan bertrait **Copy**: `let m = n;` menyalin nilainya, keduanya tetap bisa dipakai.', mood: 'senang', s: { ...S0, kartu: [s1('pindah'), s2(), { id: 's3', nama: 's3', tipe: 'String', isi: 'ptr · len 4 · cap 4' }, { id: 'n', nama: 'n', tipe: 'i32', isi: '5' }], blok: [{ id: 'h', isi: 'kopi', cap: 4 }, { id: 'hc', isi: 'kopi', cap: 4 }], panah: [{ dari: 's2', ke: 'h', jenis: 'milik' }, { dari: 's3', ke: 'hc', jenis: 'milik' }] } },
    { baris: [7], kata: 'Semua yang masih valid bisa dicetak.', s: { ...S0, keluar: ['kopi kopi 5 5'], kartu: [s1('pindah'), s2('baca'), { id: 's3', nama: 's3', tipe: 'String', isi: 'ptr · len 4 · cap 4', status: 'baca' }, { id: 'n', nama: 'n, m', tipe: 'i32', isi: '5 (disalin)', status: 'baca' }], blok: [{ id: 'h', isi: 'kopi', cap: 4 }, { id: 'hc', isi: 'kopi', cap: 4 }], panah: [{ dari: 's2', ke: 'h', jenis: 'milik' }, { dari: 's3', ke: 'hc', jenis: 'milik' }] } },
    { baris: [8], kata: 'Akhir scope: setiap **pemilik** memanggil `drop` dan membebaskan blok heap-nya, tepat satu kali. `s1` sudah tidak memiliki apa-apa, jadi tidak ada yang dibebaskan dua kali.', mood: 'bangga', efek: 'sukses', s: { ...S0, keluar: ['kopi kopi 5 5'], kartu: [s1('pindah'), s2('drop'), { id: 's3', nama: 's3', tipe: 'String', isi: 'ptr · len 4 · cap 4', status: 'drop' }, { id: 'n', nama: 'n, m', tipe: 'i32', isi: '5', status: 'drop' }], blok: [{ id: 'h', isi: 'kopi', cap: 4, status: 'drop' }, { id: 'hc', isi: 'kopi', cap: 4, status: 'drop' }], panah: [] } },
  ],
};

const sP = (isi = 'ai', status?: StatusKartu): Kartu => ({ id: 's', nama: 's', tipe: 'String', isi: `ptr · len ${isi.length} · cap 4`, status });
const r = (id: string, status?: StatusKartu): Kartu => ({ id, nama: id, tipe: '&String', isi: 'ptr → s', status });
const SK_BORROW: Skenario<S> = {
  id: 'borrow', nama: '& dan &mut',
  kode: `let mut s = String::from("ai");
let r1 = &s;
let r2 = &s;
println!("{r1} {r2}");
let w = &mut s;
w.push('!');
println!("{r1}");`,
  langkah: [
    { baris: [1], kata: '`s` memiliki "ai" di heap.', s: { ...S0, kartu: [sP('ai', 'baru')], blok: [{ id: 'h', isi: 'ai', cap: 4, status: 'baru' }], panah: [{ dari: 's', ke: 'h', jenis: 'milik' }] } },
    { baris: [2, 3], kata: '`&s` adalah **pinjaman baca**. Boleh ada **banyak** pinjaman baca sekaligus, karena tidak ada yang mengubah data.', mood: 'senang', efek: 'percik', s: { ...S0, kartu: [sP('ai'), r('r1', 'baru'), r('r2', 'baru')], blok: [{ id: 'h', isi: 'ai', cap: 4 }], panah: [{ dari: 's', ke: 'h', jenis: 'milik' }, { dari: 'r1', ke: 's', jenis: 'baca' }, { dari: 'r2', ke: 's', jenis: 'baca' }] } },
    { baris: [4], kata: 'Keduanya membaca. Pemilik tetap `s`; pinjaman tidak pernah membebaskan memori.', s: { ...S0, keluar: ['ai ai'], kartu: [sP('ai'), r('r1', 'baca'), r('r2', 'baca')], blok: [{ id: 'h', isi: 'ai', cap: 4 }], panah: [{ dari: 's', ke: 'h', jenis: 'milik' }, { dari: 'r1', ke: 's', jenis: 'baca' }, { dari: 'r2', ke: 's', jenis: 'baca' }] } },
    { baris: [5], kata: '`&mut s` adalah **pinjaman tulis**. Aturannya: selama ada pinjaman tulis, **tidak boleh ada pinjaman lain**, baca maupun tulis.', mood: 'mikir', efek: 'percik', s: { ...S0, keluar: ['ai ai'], kartu: [sP('ai'), r('r1'), r('r2'), { id: 'w', nama: 'w', tipe: '&mut String', isi: 'ptr → s', status: 'baru' }], blok: [{ id: 'h', isi: 'ai', cap: 4 }], panah: [{ dari: 's', ke: 'h', jenis: 'milik' }, { dari: 'r1', ke: 's', jenis: 'baca' }, { dari: 'w', ke: 's', jenis: 'tulis' }] } },
    { baris: [6], kata: '`w.push(\'!\')` mengubah data lewat pinjaman tulis: "ai" menjadi "ai!".', mood: 'senang', s: { ...S0, keluar: ['ai ai'], kartu: [sP('ai!'), r('r1'), r('r2'), { id: 'w', nama: 'w', tipe: '&mut String', isi: 'ptr → s', status: 'ubah' }], blok: [{ id: 'h', isi: 'ai!', cap: 4, status: 'ubah' }], panah: [{ dari: 's', ke: 'h', jenis: 'milik' }, { dari: 'r1', ke: 's', jenis: 'baca' }, { dari: 'w', ke: 's', jenis: 'tulis' }] } },
    { baris: [5, 7], siapa: 'cek', vonis: 'tolak', mood: 'kaget', efek: 'tolak', kata: 'Masalahnya di baris 7: `r1` masih dipakai **setelah** `w` dibuat. Artinya pembaca dan penulis hidup bersamaan, padahal penulis bisa mengubah data yang sedang dibaca.', s: { ...S0, keluar: ['ai ai'], kartu: [sP('ai!'), r('r1', 'tolak'), r('r2'), { id: 'w', nama: 'w', tipe: '&mut String', isi: 'ptr → s', status: 'tolak' }], blok: [{ id: 'h', isi: 'ai!', cap: 4 }], panah: [{ dari: 's', ke: 'h', jenis: 'milik' }, { dari: 'r1', ke: 's', jenis: 'baca' }, { dari: 'w', ke: 's', jenis: 'tulis' }], error: { kode: 'E0502', teks: 'cannot borrow `s` as mutable because it is also borrowed as immutable' } } },
    { baris: [4], siapa: 'cek', vonis: 'ok', mood: 'jelas', efek: 'sukses', kata: 'Hapus baris 7 dan semuanya lolos: pinjaman hanya hidup sampai **pemakaian terakhirnya** (baris 4), jadi saat `w` dibuat, pinjaman baca sudah dikembalikan. Aturan emas: **banyak `&` ATAU satu `&mut`**.', s: { ...S0, keluar: ['ai ai'], kartu: [sP('ai!'), { id: 'w', nama: 'w', tipe: '&mut String', isi: 'ptr → s' }], blok: [{ id: 'h', isi: 'ai!', cap: 4 }], panah: [{ dari: 's', ke: 'h', jenis: 'milik' }, { dari: 'w', ke: 's', jenis: 'tulis' }] } },
  ],
};

export const DAFTAR = [SK_STRING, SK_MOVE, SK_BORROW];
