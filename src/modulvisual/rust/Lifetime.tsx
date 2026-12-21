/** Visual: lifetime sebagai batang waktu di samping baris kode (reference tidak boleh hidup lebih lama dari
 * pemiliknya, E0597) dan Rc sebagai objek bersama dengan penghitung pemilik (strong_count) sampai di-drop. */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Skenario } from '../Panggung';
import { GelembungError } from './bersama';

type Batang = { nama: string; dari: number; sampai: number; warna: string; label: string; pakai?: number };
type SL = { jenis: 'lifetime'; kode: string[]; baris?: number; batang: Batang[]; pinjam?: [string, string]; pinjamDi?: number; bahaya?: number; error?: { kode: string; teks: string }; ok?: boolean };
type SR = { jenis: 'rc'; pemilik: string[]; hitung: number; bebas?: boolean; refcell?: string };
type S = SL | SR;

function GambarLifetime({ s }: { s: SL }) {
  const y = (i: number) => 56 + (i - 1) * 46;
  const kol = (k: number) => 470 + k * 120;
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <defs><marker id="ujung-lt" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#38bdf8" /></marker></defs>
      <text x={30} y={30} fill="#94a3b8" fontSize={11} fontWeight={800}>WAKTU ↓ (urutan baris)</text>
      {s.kode.map((t, i) => (
        <g key={i}>
          <rect x={24} y={y(i + 1) - 18} width={400} height={36} rx={8} fill={s.baris === i + 1 ? '#1d2445' : 'transparent'} stroke={s.baris === i + 1 ? 'var(--a-300)' : 'transparent'} />
          <text x={36} y={y(i + 1) + 5} fill="#5b6372" fontSize={11} fontFamily="ui-monospace,monospace">{i + 1}</text>
          <text x={60} y={y(i + 1) + 5} fill="#e2e8f0" fontSize={13} fontFamily="ui-monospace,monospace" style={{ whiteSpace: 'pre' }}>{t}</text>
        </g>
      ))}
      {s.batang.map((b, k) => (
        <g key={b.nama}>
          <text x={kol(k)} y={30} textAnchor="middle" fill={b.warna} fontSize={13} fontWeight={900} fontFamily="ui-monospace,monospace">{b.label}</text>
          <motion.rect x={kol(k) - 14} width={28} rx={14} fill={b.warna} fillOpacity={0.3} stroke={b.warna} strokeWidth={2}
            initial={{ y: y(b.dari) - 16, height: 0 }} animate={{ y: y(b.dari) - 16, height: y(b.sampai) - y(b.dari) + 32 }} transition={{ duration: 0.8, ease: 'easeOut' }} />
          {b.pakai && <circle cx={kol(k)} cy={y(b.pakai)} r={9} fill={b.pakai > b.sampai ? '#f43f5e' : b.warna} stroke="#fff" strokeWidth={2} />}
        </g>
      ))}
      {s.pinjam && (() => {
        const a = s.batang.findIndex((b) => b.nama === s.pinjam![0]);
        const b = s.batang.findIndex((x) => x.nama === s.pinjam![1]);
        const yy = y(s.pinjamDi ?? 4);
        return <motion.path d={`M${kol(a) + 14} ${yy} C ${kol(a) + 50} ${yy - 30}, ${kol(b) - 50} ${yy - 30}, ${kol(b) - 14} ${yy}`} markerEnd="url(#ujung-lt)" stroke="#38bdf8" strokeWidth={2.5} strokeDasharray="6 5" fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />;
      })()}
      {s.bahaya && <motion.rect x={440} y={y(s.bahaya) - 18} width={340} height={36} rx={8} fill="#f43f5e" initial={{ opacity: 0 }} animate={{ opacity: [0.1, 0.35, 0.1] }} transition={{ duration: 1, repeat: Infinity }} />}
      {s.ok && <motion.text x={620} y={420} textAnchor="middle" fill="#4ade80" fontSize={15} fontWeight={900} initial={{ scale: 0 }} animate={{ scale: 1 }}>reference selalu di dalam batang pemilik ✓</motion.text>}
      <AnimatePresence>{s.error && <foreignObject x={440} y={360} width={350} height={80}><div className="flex justify-center"><GelembungError kode={s.error.kode} teks={s.error.teks} /></div></foreignObject>}</AnimatePresence>
    </svg>
  );
}

function GambarRc({ s }: { s: SR }) {
  const posisi = (i: number, n: number) => ({ x: 400 + Math.cos(Math.PI * (0.15 + (0.7 * i) / Math.max(n - 1, 1))) * -260, y: 360 - Math.sin(Math.PI * (0.15 + (0.7 * i) / Math.max(n - 1, 1))) * 60 });
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <text x={400} y={34} textAnchor="middle" fill="#c4b5fd" fontSize={12} fontWeight={900} letterSpacing={2}>HEAP · Rc&lt;Kapal&gt;</text>
      <AnimatePresence>
        {!s.bebas && (
          <motion.g key="obj" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.2, opacity: 0, rotate: 30, transition: { duration: 0.8 } }}>
            <g transform="translate(400 150)">
              <rect x={-110} y={-70} width={220} height={140} rx={22} fill="#2e1065" stroke="#a78bfa" strokeWidth={3} />
              <text y={-38} textAnchor="middle" fill="#ddd6fe" fontSize={12} fontWeight={800}>strong_count</text>
              <motion.text key={s.hitung} y={18} textAnchor="middle" fill="#fff" fontSize={56} fontWeight={900} fontFamily="ui-monospace,monospace" initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{s.hitung}</motion.text>
              <text y={52} textAnchor="middle" fill="#c4b5fd" fontSize={13} fontFamily="ui-monospace,monospace">Kapal "Sinar"{s.refcell ? ` · muatan ${s.refcell}` : ''}</text>
            </g>
          </motion.g>
        )}
      </AnimatePresence>
      {s.bebas && <motion.text x={400} y={160} textAnchor="middle" fill="#f87171" fontSize={20} fontWeight={900} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}>count = 0 → memori dibebaskan</motion.text>}
      <AnimatePresence>
        {s.pemilik.map((p, i) => {
          const q = posisi(i, s.pemilik.length);
          return (
            <motion.g key={p} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 60, transition: { duration: 0.5 } }}>
              <motion.path d={`M${q.x} ${q.y - 26} Q ${(q.x + 400) / 2} ${q.y - 120}, 400 220`} stroke="#a78bfa" strokeWidth={2.5} fill="none" strokeDasharray="6 4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
              <rect x={q.x - 48} y={q.y - 26} width={96} height={52} rx={14} fill="#1b2040" stroke="#a78bfa" strokeWidth={2} />
              <text x={q.x} y={q.y - 4} textAnchor="middle" fill="#f6efe2" fontSize={15} fontWeight={900} fontFamily="ui-monospace,monospace">{p}</text>
              <text x={q.x} y={q.y + 15} textAnchor="middle" fill="#94a3b8" fontSize={10} fontFamily="ui-monospace,monospace">Rc (pointer)</text>
            </motion.g>
          );
        })}
      </AnimatePresence>
    </svg>
  );
}

function Gambar({ s }: { s: S }) {
  return s.jenis === 'lifetime' ? <GambarLifetime s={s} /> : <GambarRc s={s} />;
}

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
    { baris: [4], kata: '`r = &x` meminjam `x`. Panah biru: `r` menunjuk ke data milik `x`.', mood: 'mikir', s: { jenis: 'lifetime', kode: KODE_SALAH, baris: 4, batang: [{ nama: 'r', dari: 1, sampai: 6, warna: '#38bdf8', label: "r : 'a" }, { nama: 'x', dari: 3, sampai: 5, warna: '#fbbf24', label: "x : 'b" }], pinjam: ['r', 'x'] } },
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

export default function Lifetime({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> judul="Lifetime & smart pointer: berapa lama data hidup?" skenario={[SK_LIFE, SK_RC]} awal={skenario} Gambar={Gambar} />;
}
