import type { Skenario } from '../../Panggung';

type Batang = { nama: string; dari: number; sampai: number; warna: string; label: string; pakai?: number };
type SL = { jenis: 'lifetime'; kode: string[]; baris?: number; batang: Batang[]; pinjam?: [string, string]; pinjamDi?: number; bahaya?: number; error?: { kode: string; teks: string }; ok?: boolean };
type SR = { jenis: 'rc'; pemilik: string[]; hitung: number; bebas?: boolean; refcell?: string };
export type S = SL | SR;

const KODE_SALAH = ['let r;', '{', '    let x = 5;', '    r = &x;', '}', 'println!("{r}");'];
const KODE_BENAR = ['let x = 5;', 'let r;', '{', '    r = &x;', '}', 'println!("{r}");'];
const KODE_PANJANG = ['let a = String::from("kapal");', '{', '    let b = String::from("ikan");', '    let p = terpanjang(&a, &b);', '    println!("{p}");', '}'];

const SK_LIFE: Skenario<S> = {
  id: 'lifetime', nama: "lifetime 'a",
  kode: `${KODE_SALAH.join('\n')}

fn terpanjang<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}`,
  langkah: [
    { baris: [1], kata: 'Setiap variable punya **lifetime**: rentang baris tempat ia hidup. Batang di kanan menggambarkan rentang itu.', s: { jenis: 'lifetime', kode: KODE_SALAH, baris: 1, batang: [{ nama: 'r', dari: 1, sampai: 6, warna: '#38bdf8', label: "r : 'a" }] } },
    { baris: [3], kata: '`x` lahir di dalam block, jadi batangnya pendek: baris 3 sampai 5.', mood: 'jelas', s: { jenis: 'lifetime', kode: KODE_SALAH, baris: 3, batang: [{ nama: 'r', dari: 1, sampai: 6, warna: '#38bdf8', label: "r : 'a" }, { nama: 'x', dari: 3, sampai: 5, warna: '#fbbf24', label: "x : 'b" }] } },
    { baris: [4], kata: '`r = &x` meminjam `x`. Tali biru: `r` menunjuk ke data milik `x`.', mood: 'mikir', s: { jenis: 'lifetime', kode: KODE_SALAH, baris: 4, batang: [{ nama: 'r', dari: 1, sampai: 6, warna: '#38bdf8', label: "r : 'a" }, { nama: 'x', dari: 3, sampai: 5, warna: '#fbbf24', label: "x : 'b" }], pinjam: ['r', 'x'] } },
    { baris: [5, 6], siapa: 'cek', vonis: 'tolak', mood: 'kaget', efek: 'tolak', kata: 'Di baris 5, `x` mati dan memorinya dibuang. Baris 6 masih memakai `r`: reference **menggantung** ke memori yang sudah tidak ada. Borrow checker membandingkan batang dan menolak.', s: { jenis: 'lifetime', kode: KODE_SALAH, baris: 6, bahaya: 6, batang: [{ nama: 'r', dari: 1, sampai: 6, warna: '#38bdf8', label: "r : 'a", pakai: 6 }, { nama: 'x', dari: 3, sampai: 5, warna: '#fbbf24', label: "x : 'b" }], pinjam: ['r', 'x'], error: { kode: 'E0597', teks: '`x` does not live long enough' } } },
    { baris: [1], siapa: 'cek', vonis: 'ok', mood: 'jelas', efek: 'sukses', kata: 'Perbaikan: buat `x` lebih dulu di luar block. Sekarang batang `x` membungkus seluruh pemakaian `r`. Aturannya: **reference tidak boleh hidup lebih lama dari pemiliknya**.', s: { jenis: 'lifetime', kode: KODE_BENAR, baris: 6, ok: true, batang: [{ nama: 'r', dari: 2, sampai: 6, warna: '#38bdf8', label: "r : 'a", pakai: 6 }, { nama: 'x', dari: 1, sampai: 6, warna: '#fbbf24', label: "x : 'b" }], pinjam: ['r', 'x'] } },
    { baris: [8, 9], kata: "Di signature function, compiler perlu tahu reference mana yang dikembalikan. `<'a>` berkata: hasilnya hidup **selama yang terpendek** dari kedua argumen.", mood: 'mikir', s: { jenis: 'lifetime', kode: KODE_PANJANG, baris: 4, batang: [{ nama: 'a', dari: 1, sampai: 6, warna: '#fbbf24', label: 'a' }, { nama: 'b', dari: 3, sampai: 6, warna: '#f472b6', label: 'b' }, { nama: 'p', dari: 4, sampai: 5, warna: '#38bdf8', label: "p : 'a", pakai: 5 }] } },
    { baris: [8], kata: "`p` dipakai di baris 5, masih di dalam batang `b` (yang terpendek), jadi lolos. Lifetime **tidak mengubah** berapa lama data hidup; ia hanya label agar compiler bisa memeriksa.", mood: 'bangga', efek: 'sukses', s: { jenis: 'lifetime', kode: KODE_PANJANG, baris: 5, ok: true, batang: [{ nama: 'a', dari: 1, sampai: 6, warna: '#fbbf24', label: 'a' }, { nama: 'b', dari: 3, sampai: 6, warna: '#f472b6', label: 'b' }, { nama: 'p', dari: 4, sampai: 5, warna: '#38bdf8', label: "p : 'a", pakai: 5 }] } },
  ],
};

const SK_RC: Skenario<S> = {
  id: 'rc', nama: 'Rc & RefCell',
  kode: `let a = Rc::new(RefCell::new(Kapal::new("Sinar")));
let b = Rc::clone(&a);
{
    let c = Rc::clone(&a);
    c.borrow_mut().muatan += 5;
}
drop(b);
} // a di-drop`,
  langkah: [
    { baris: [1], kata: 'Kadang satu data perlu **banyak pemilik** (misalnya node graf). `Rc::new` menaruh data di heap bersama penghitung pemilik.', efek: 'percik', s: { jenis: 'rc', pemilik: ['a'], hitung: 1 } },
    { baris: [2], kata: '`Rc::clone(&a)` **tidak** menyalin kapal. Ia hanya membuat pointer baru dan menaikkan hitungan menjadi 2.', mood: 'jelas', s: { jenis: 'rc', pemilik: ['a', 'b'], hitung: 2 } },
    { baris: [4], kata: 'Pemilik ketiga `c` lahir di dalam block: hitungan 3.', s: { jenis: 'rc', pemilik: ['a', 'b', 'c'], hitung: 3 } },
    { baris: [5], kata: '`Rc` hanya memberi akses baca. Untuk mengubah isi bersama, data dibungkus `RefCell`: `borrow_mut()` memeriksa aturan pinjam **saat runtime** (panic bila ada pinjaman lain yang aktif).', mood: 'mikir', efek: 'percik', s: { jenis: 'rc', pemilik: ['a', 'b', 'c'], hitung: 3, refcell: '5t' } },
    { baris: [6], kata: 'Block selesai, `c` di-drop: hitungan turun ke 2. Kapal tetap hidup karena masih ada pemilik.', s: { jenis: 'rc', pemilik: ['a', 'b'], hitung: 2, refcell: '5t' } },
    { baris: [7], kata: '`drop(b)` melepas satu lagi: tersisa 1.', s: { jenis: 'rc', pemilik: ['a'], hitung: 1, refcell: '5t' } },
    { baris: [8], kata: 'Pemilik terakhir pergi: hitungan 0, **barulah** memori kapal dibebaskan. Untuk banyak thread, pakai `Arc` (atomic) dan `Mutex`.', mood: 'bangga', efek: 'sukses', s: { jenis: 'rc', pemilik: [], hitung: 0, bebas: true } },
  ],
};

export const DAFTAR = [SK_LIFE, SK_RC];
