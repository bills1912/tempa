/** Visual: variable sebagai kotak di rak stack frame — let, mut, compound assignment, error E0384, shadowing, dan scope. */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { GelembungError, KotakNilai, TerminalMini, type StatusKotak } from './bersama';

type Kotak = { id: string; nama: string; nilai: string; tipe: string; mut?: boolean; lapis: number; status?: StatusKotak };
type S = { kotak: Kotak[]; lapisDalam: boolean; keluar: string[]; error?: { teks: string; kode: string }; frame: boolean };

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
    { baris: [2], kata: '`let skor = 10;` membuat kotak bernama `skor`. Type-nya disimpulkan otomatis menjadi `i32`. Perhatikan gemboknya: variable Rust **immutable** secara bawaan.', mood: 'jelas', efek: 'percik', s: st({}, [{ ...SKOR, status: 'baru' }]) },
    { baris: [3], kata: '`let mut nyawa = 3;` — kata `mut` membuka gembok. Kotak ini boleh diisi ulang nanti.', mood: 'senang', efek: 'percik', s: st({}, [SKOR, { ...NYAWA, status: 'baru' }]) },
    { baris: [4], kata: '`nyawa -= 1;` adalah *compound assignment*: ambil isi lama (3), kurangi 1, simpan lagi ke kotak yang sama. Isinya sekarang 2.', mood: 'mikir', s: st({}, [SKOR, { ...NYAWA, nilai: '2', status: 'ubah' }]) },
    { baris: [5], kata: '`println!` hanya **membaca** kedua kotak lalu mencetak isinya ke terminal. Membaca tidak butuh `mut`.', mood: 'senang', s: st({ keluar: ['10 2'] }, [{ ...SKOR, status: 'baca' }, { ...NYAWA, nilai: '2', status: 'baca' }]) },
    { baris: [6], siapa: 'cek', vonis: 'tolak', mood: 'kaget', efek: 'tolak', kata: 'Berhenti! `skor` digembok (tidak `mut`), tetapi kodenya mencoba mengisi ulang. Program ini **ditolak saat compile**, jadi tidak pernah berjalan dengan bug ini.', s: st({ keluar: ['10 2'], error: { kode: 'E0384', teks: 'cannot assign twice to immutable variable `skor`' } }, [{ ...SKOR, status: 'tolak' }, { ...NYAWA, nilai: '2' }]) },
    { baris: [2], siapa: 'cek', mood: 'jelas', kata: 'Perbaikannya sesuai saran compiler: tulis `let mut skor = 10;` bila nilainya memang perlu berubah. Kalau tidak perlu berubah, biarkan immutable: lebih aman dibaca orang lain.', s: st({ keluar: ['10 2'] }, [{ ...SKOR, mut: true, status: 'baru' }, { ...NYAWA, nilai: '2' }]) },
    { baris: [7], kata: 'Di `}` penutup, scope `main` berakhir: semua kotak di rak dibuang otomatis (*drop*). Tidak ada garbage collector yang perlu menunggu.', mood: 'bangga', efek: 'sukses', s: st({ keluar: ['10 2'], frame: false }) },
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
    { baris: [2], kata: 'Kotak `x` berisi 5 dibuat di rak `main`.', mood: 'senang', efek: 'percik', s: st({}, [{ ...X5, status: 'baru' }]) },
    { baris: [3], kata: '`let x = x * 2;` **bukan** mengubah kotak lama. Ini kotak **baru** yang juga bernama `x` (isinya 5 × 2 = 10). Kotak lama tertutup bayangan: inilah *shadowing*.', mood: 'mikir', efek: 'percik', s: st({}, [{ ...X5, status: 'bayang' }, { ...X10, status: 'baru' }]) },
    { baris: [4], kata: 'Kurung kurawal `{` membuka **block** baru: rak kecil di atas rak `main`. Semua yang lahir di dalamnya hanya hidup sampai `}`.', mood: 'jelas', s: st({ lapisDalam: true }, [{ ...X5, status: 'bayang' }, X10]) },
    { baris: [5], kata: 'Di dalam block, `let x = "teks";` membayangi lagi, bahkan dengan **type berbeda** (`&str`). Shadowing boleh mengganti type; `mut` tidak boleh.', mood: 'kaget', efek: 'percik', s: st({ lapisDalam: true }, [{ ...X5, status: 'bayang' }, { ...X10, status: 'bayang' }, { ...XT, status: 'baru' }]) },
    { baris: [6], kata: '`println!` mencari `x` terdekat dari dalam ke luar, jadi yang tercetak `teks`.', mood: 'senang', s: st({ lapisDalam: true, keluar: ['teks'] }, [{ ...X5, status: 'bayang' }, { ...X10, status: 'bayang' }, { ...XT, status: 'baca' }]) },
    { baris: [7], kata: 'Block berakhir: kotak `"teks"` jatuh dan dibuang. Bayangan terangkat, `x` bernilai 10 terlihat lagi.', mood: 'jelas', s: st({ keluar: ['teks'] }, [{ ...X5, status: 'bayang' }, X10]) },
    { baris: [8], kata: 'Maka `println!` kedua mencetak `10`. Kotak `x` yang pertama (5) masih ada di memori sampai akhir `main`, hanya tidak bisa dipanggil lagi lewat nama.', mood: 'bangga', efek: 'sukses', s: st({ keluar: ['teks', '10'] }, [{ ...X5, status: 'bayang' }, { ...X10, status: 'baca' }]) },
    { baris: [9], kata: 'Akhir `main`: semua kotak di-drop. Ringkasnya: shadowing = kotak baru bernama sama; `mut` = kotak yang sama diisi ulang.', mood: 'senang', s: st({ keluar: ['teks', '10'], frame: false }) },
  ],
};

function Rak({ judul, kotak, dalam }: { judul: string; kotak: Kotak[]; dalam?: boolean }) {
  return (
    <motion.div layout initial={{ opacity: 0, y: -24, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 40, scale: 0.9 }}
      className={`relative rounded-2xl border-2 border-dashed px-3 pb-3 pt-6 ${dalam ? 'border-sky-300/50 bg-sky-400/[0.06]' : 'border-[var(--a-300)]/40 bg-white/[0.03]'}`}>
      <span className={`absolute -top-3 left-3 rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${dalam ? 'bg-sky-300 text-[#0b2030]' : 'bg-[var(--a-300)] text-[#1b1220]'}`} translate="no">{judul}</span>
      <div className="flex min-h-[92px] flex-wrap items-end gap-x-3 gap-y-5 sm:min-h-[104px]">
        <AnimatePresence mode="popLayout">
          {kotak.map((k) => <KotakNilai key={k.id} nama={k.nama} nilai={k.nilai} tipe={k.tipe} mut={k.mut} status={k.status} catatan={k.status === 'bayang' ? 'tertutup bayangan' : undefined} />)}
        </AnimatePresence>
        {kotak.length === 0 && <span className="self-center text-xs text-stone-500">rak kosong</span>}
      </div>
      <div className="absolute inset-x-2 bottom-1 h-1.5 rounded-full bg-gradient-to-r from-[#6b4a2f] via-[#8a5a3c] to-[#6b4a2f]" />
    </motion.div>
  );
}

function Gambar({ s }: { s: S }) {
  const luar = s.kotak.filter((k) => k.lapis === 0);
  const dalam = s.kotak.filter((k) => k.lapis === 1);
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-3 pt-16 sm:p-5 sm:pt-16">
      <AnimatePresence>
        {s.error && <motion.div key="err" className="absolute inset-x-3 top-3 flex justify-center"><GelembungError kode={s.error.kode} teks={s.error.teks} /></motion.div>}
      </AnimatePresence>
      <AnimatePresence mode="popLayout">
        {s.lapisDalam && <Rak key="dalam" judul="{ block }" kotak={dalam} dalam />}
      </AnimatePresence>
      <AnimatePresence mode="popLayout">
        {s.frame ? <Rak key="main" judul="stack frame: main" kotak={luar} /> : (
          <motion.div key="selesai" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="grid h-28 place-items-center rounded-2xl border-2 border-dashed border-white/10 text-sm text-stone-400">
            frame <span className="font-mono">main</span> sudah dibersihkan ✨
          </motion.div>
        )}
      </AnimatePresence>
      <TerminalMini baris={s.keluar} className="absolute right-3 top-3 w-32 sm:w-40" />
    </div>
  );
}

export default function Variable({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> judul="Variable sebagai kotak di rak memori" skenario={[SK_MUT, SK_BAYANG]} awal={skenario} Gambar={Gambar} rasio="aspect-[3/4] sm:aspect-[16/9]" />;
}

export type { Langkah };
