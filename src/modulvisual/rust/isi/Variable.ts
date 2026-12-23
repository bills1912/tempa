import type { Skenario } from '../../Panggung';

export type Kotak = { id: string; nama: string; nilai: string; tipe: string; mut?: boolean; lapis: number; status?: 'baru' | 'ubah' | 'baca' | 'tolak' | 'bayang' };
export type S = { kotak: Kotak[]; lapisDalam: boolean; keluar: string[]; error?: { teks: string; kode: string }; frame: boolean };

const kosong: S = { kotak: [], lapisDalam: false, keluar: [], frame: true };
function st(p: Partial<S>, kotak: Kotak[] = []): S { return { ...kosong, ...p, kotak }; }

const SKOR: Kotak = { id: 'skor', nama: 'skor', nilai: '10', tipe: 'i32', lapis: 0 };
const NYAWA: Kotak = { id: 'nyawa', nama: 'nyawa', nilai: '3', tipe: 'i32', mut: true, lapis: 0 };

const SK_MUT: Skenario<S> = {
  id: 'mut', nama: 'let & mut',
  kode: `fn main() {
    let skor = 10;
    let mut nyawa = 3;
    nyawa -= 1;
    println!("{skor} {nyawa}");
    skor = 20;
}`,
  langkah: [
    { baris: [1], kata: 'Program mulai dari `fn main`. Rust menyiapkan **stack frame**: rak kosong tempat semua variable milik `main` disimpan.', mood: 'senang', s: st({}) },
    { baris: [2], kata: '`let skor = 10;` membuat loker bernama `skor`. Type-nya disimpulkan otomatis menjadi `i32`. Perhatikan gemboknya: variable Rust **immutable** secara bawaan.', mood: 'jelas', efek: 'percik', s: st({}, [{ ...SKOR, status: 'baru' }]) },
    { baris: [3], kata: '`let mut nyawa = 3;` — kata `mut` membuka gembok. Loker ini boleh diisi ulang nanti.', mood: 'senang', efek: 'percik', s: st({}, [SKOR, { ...NYAWA, status: 'baru' }]) },
    { baris: [4], kata: '`nyawa -= 1;` adalah *compound assignment*: ambil isi lama (3), kurangi 1, simpan lagi ke loker yang sama. Isinya sekarang 2.', mood: 'mikir', s: st({}, [SKOR, { ...NYAWA, nilai: '2', status: 'ubah' }]) },
    { baris: [5], kata: '`println!` hanya **membaca** kedua loker lalu mencetak isinya ke terminal. Membaca tidak butuh `mut`.', mood: 'senang', s: st({ keluar: ['10 2'] }, [{ ...SKOR, status: 'baca' }, { ...NYAWA, nilai: '2', status: 'baca' }]) },
    { baris: [6], siapa: 'cek', vonis: 'tolak', mood: 'kaget', efek: 'tolak', kata: 'Berhenti! `skor` digembok (tidak `mut`), tetapi kodenya mencoba mengisi ulang. Program ini **ditolak saat compile**, jadi tidak pernah berjalan dengan bug ini.', s: st({ keluar: ['10 2'], error: { kode: 'E0384', teks: 'cannot assign twice to immutable variable `skor`' } }, [{ ...SKOR, status: 'tolak' }, { ...NYAWA, nilai: '2' }]) },
    { baris: [2], siapa: 'cek', mood: 'jelas', kata: 'Perbaikannya sesuai saran compiler: tulis `let mut skor = 10;` bila nilainya memang perlu berubah. Kalau tidak perlu berubah, biarkan immutable: lebih aman dibaca orang lain.', s: st({ keluar: ['10 2'] }, [{ ...SKOR, mut: true, status: 'baru' }, { ...NYAWA, nilai: '2' }]) },
    { baris: [7], kata: 'Di `}` penutup, scope `main` berakhir: semua loker di rak dibuang otomatis (*drop*). Tidak ada garbage collector yang perlu menunggu.', mood: 'bangga', efek: 'sukses', s: st({ keluar: ['10 2'], frame: false }) },
  ],
};

const X5: Kotak = { id: 'x1', nama: 'x', nilai: '5', tipe: 'i32', lapis: 0 };
const X10: Kotak = { id: 'x2', nama: 'x', nilai: '10', tipe: 'i32', lapis: 0 };
const XT: Kotak = { id: 'x3', nama: 'x', nilai: '"teks"', tipe: '&str', lapis: 1 };

const SK_BAYANG: Skenario<S> = {
  id: 'bayang', nama: 'shadowing & scope',
  kode: `fn main() {
    let x = 5;
    let x = x * 2;
    {
        let x = "teks";
        println!("{x}");
    }
    println!("{x}");
}`,
  langkah: [
    { baris: [2], kata: 'Loker `x` berisi 5 dibuat di rak `main`.', mood: 'senang', efek: 'percik', s: st({}, [{ ...X5, status: 'baru' }]) },
    { baris: [3], kata: '`let x = x * 2;` **bukan** mengubah loker lama. Ini loker **baru** yang juga bernama `x` (isinya 5 × 2 = 10). Loker lama tertutup bayangan: inilah *shadowing*.', mood: 'mikir', efek: 'percik', s: st({}, [{ ...X5, status: 'bayang' }, { ...X10, status: 'baru' }]) },
    { baris: [4], kata: 'Kurung kurawal `{` membuka **block** baru: rak kecil di atas rak `main`. Semua yang lahir di dalamnya hanya hidup sampai `}`.', mood: 'jelas', s: st({ lapisDalam: true }, [{ ...X5, status: 'bayang' }, X10]) },
    { baris: [5], kata: 'Di dalam block, `let x = "teks";` membayangi lagi, bahkan dengan **type berbeda** (`&str`). Shadowing boleh mengganti type; `mut` tidak boleh.', mood: 'kaget', efek: 'percik', s: st({ lapisDalam: true }, [{ ...X5, status: 'bayang' }, { ...X10, status: 'bayang' }, { ...XT, status: 'baru' }]) },
    { baris: [6], kata: '`println!` mencari `x` terdekat dari dalam ke luar, jadi yang tercetak `teks`.', mood: 'senang', s: st({ lapisDalam: true, keluar: ['teks'] }, [{ ...X5, status: 'bayang' }, { ...X10, status: 'bayang' }, { ...XT, status: 'baca' }]) },
    { baris: [7], kata: 'Block berakhir: loker `"teks"` jatuh dan dibuang. Bayangan terangkat, `x` bernilai 10 terlihat lagi.', mood: 'jelas', s: st({ keluar: ['teks'] }, [{ ...X5, status: 'bayang' }, X10]) },
    { baris: [8], kata: 'Maka `println!` kedua mencetak `10`. Loker `x` yang pertama (5) masih ada di memori sampai akhir `main`, hanya tidak bisa dipanggil lagi lewat nama.', mood: 'bangga', efek: 'sukses', s: st({ keluar: ['teks', '10'] }, [{ ...X5, status: 'bayang' }, { ...X10, status: 'baca' }]) },
    { baris: [9], kata: 'Akhir `main`: semua loker di-drop. Ringkasnya: shadowing = loker baru bernama sama; `mut` = loker yang sama diisi ulang.', mood: 'senang', s: st({ keluar: ['teks', '10'], frame: false }) },
  ],
};

export const DAFTAR = [SK_MUT, SK_BAYANG];
