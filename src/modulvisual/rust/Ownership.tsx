/** Visual: ownership & borrowing — stack (pemilik) vs heap (data String), panah kepemilikan, move, clone, Copy,
 * drop di akhir scope, pinjaman & (kacamata baca) dan &mut (pena tulis), serta error E0382 / E0502. */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Skenario } from '../Panggung';
import { GelembungError, TerminalMini } from './bersama';

type StatusKartu = 'baru' | 'pindah' | 'baca' | 'ubah' | 'tolak' | 'drop' | undefined;
type Kartu = { id: string; nama: string; tipe: string; isi: string; status?: StatusKartu };
type Blok = { id: string; isi: string; cap: number; status?: 'baru' | 'salin' | 'ubah' | 'drop' };
type Panah = { dari: string; ke: string; jenis: 'milik' | 'baca' | 'tulis' };
type S = { kartu: Kartu[]; blok: Blok[]; panah: Panah[]; statis?: string; error?: { kode: string; teks: string }; keluar: string[] };

const KX = 30, KW = 270, KH = 74, BX = 470;
const ky = (k: number) => 64 + k * 88;
const by = (k: number) => 80 + k * 120;

function warnaKartu(s?: StatusKartu) {
  return s === 'baru' ? 'var(--a-300)' : s === 'baca' ? '#38bdf8' : s === 'ubah' ? '#fbbf24' : s === 'tolak' ? '#f43f5e' : '#ffffff2a';
}

function Gambar({ s }: { s: S }) {
  const posKartu = new Map(s.kartu.map((k, i) => [k.id, i]));
  const posBlok = new Map(s.blok.map((b, i) => [b.id, i]));
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <defs>
        <marker id="ujung-milik" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#ffd08a" /></marker>
        <marker id="ujung-baca" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#38bdf8" /></marker>
        <marker id="ujung-tulis" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="#fbbf24" /></marker>
      </defs>
      {/* zona */}
      <rect x={14} y={20} width={312} height={418} rx={20} fill="#ffffff06" stroke="#ffffff1f" strokeDasharray="6 6" />
      <text x={30} y={46} fill="var(--a-300)" fontSize={13} fontWeight={900} letterSpacing={2}>STACK</text>
      <text x={110} y={46} fill="#6b7493" fontSize={11}>ukuran tetap · cepat · milik scope</text>
      <rect x={440} y={20} width={346} height={418} rx={20} fill="#ffffff06" stroke="#ffffff1f" strokeDasharray="6 6" />
      <text x={456} y={46} fill="#c4b5fd" fontSize={13} fontWeight={900} letterSpacing={2}>HEAP</text>
      <text x={520} y={46} fill="#6b7493" fontSize={11}>ukuran bisa tumbuh · dialokasi saat runtime</text>
      {s.statis && (
        <g transform="translate(456 360)">
          <rect width={314} height={60} rx={14} fill="#1a2a1f" stroke="#4ade80" strokeOpacity={0.5} />
          <text x={12} y={20} fill="#86efac" fontSize={11} fontWeight={800}>DATA READ-ONLY (di dalam program)</text>
          <text x={12} y={44} fill="#dcfce7" fontSize={16} fontWeight={800} fontFamily="ui-monospace,monospace">{s.statis}</text>
        </g>
      )}
      {/* panah */}
      {s.panah.map((p) => {
        const i = posKartu.get(p.dari);
        if (i === undefined) return null;
        const y1 = ky(i) + KH / 2;
        let d: string;
        if (p.jenis === 'milik') {
          const j = posBlok.get(p.ke); if (j === undefined) return null;
          const y2 = by(j) + 34;
          d = `M${KX + KW} ${y1} C ${KX + KW + 90} ${y1}, ${BX - 90} ${y2}, ${BX - 4} ${y2}`;
        } else if (p.ke === 'statis') {
          d = `M${KX + KW} ${y1} C ${KX + KW + 100} ${y1}, ${BX - 80} 390, ${BX + 10} 390`;
        } else {
          const j = posKartu.get(p.ke); if (j === undefined) return null;
          const y2 = ky(j) + KH / 2;
          d = `M${KX + 4} ${y1} C ${KX - 40} ${y1}, ${KX - 40} ${y2}, ${KX + 2} ${y2}`;
        }
        const w = p.jenis === 'milik' ? '#ffd08a' : p.jenis === 'baca' ? '#38bdf8' : '#fbbf24';
        return <motion.path key={`${p.dari}-${p.ke}`} d={d} stroke={w} strokeWidth={3} fill="none" markerEnd={`url(#ujung-${p.jenis})`} strokeDasharray={p.jenis === 'milik' ? undefined : '7 5'}
          initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 1.1, ease: [0.45, 0, 0.25, 1] }} />;
      })}
      {/* kartu stack */}
      <AnimatePresence>
        {s.kartu.map((k, i) => (
          <motion.g key={k.id} initial={{ opacity: 0, x: -40 }} animate={{ opacity: k.status === 'pindah' || k.status === 'drop' ? 0.35 : 1, x: 0, y: ky(i) }} exit={{ opacity: 0, x: -60 }} transition={{ type: 'spring', stiffness: 95, damping: 18 }}>
            <rect x={KX} width={KW} height={KH} rx={14} fill="#1b2040" stroke={warnaKartu(k.status)} strokeWidth={k.status ? 3 : 1.5} />
            <text x={KX + 14} y={26} fill="#f6efe2" fontSize={15} fontWeight={900} fontFamily="ui-monospace,monospace">{k.nama}</text>
            <text x={KX + KW - 14} y={26} textAnchor="end" fill="#7dd3fc" fontSize={12} fontWeight={700} fontFamily="ui-monospace,monospace">{k.tipe}</text>
            <text x={KX + 14} y={54} fill="#ffd08a" fontSize={13} fontFamily="ui-monospace,monospace">{k.isi}</text>
            {k.tipe.startsWith('&') && (
              <g transform={`translate(${KX + KW - 34} 46)`}>
                {k.tipe.startsWith('&mut') ? <path d="M-8 8 L6 -6 L10 -2 L-4 12 Z M-10 10 L-8 14 L-4 12" fill="#fbbf24" /> : <g fill="none" stroke="#38bdf8" strokeWidth={2.2}><circle cx={-7} cy={2} r={6} /><circle cx={9} cy={2} r={6} /><path d="M-1 2 h4" /></g>}
              </g>
            )}
            {k.status === 'pindah' && <g transform={`translate(${KX + KW / 2} ${KH / 2}) rotate(-10)`}><rect x={-54} y={-15} width={108} height={30} rx={6} fill="none" stroke="#f43f5e" strokeWidth={3} /><text textAnchor="middle" y={6} fill="#f43f5e" fontSize={15} fontWeight={900}>MOVED</text></g>}
            {k.status === 'drop' && <g transform={`translate(${KX + KW / 2} ${KH / 2}) rotate(-8)`}><text textAnchor="middle" y={6} fill="#94a3b8" fontSize={16} fontWeight={900}>drop()</text></g>}
          </motion.g>
        ))}
      </AnimatePresence>
      {/* blok heap */}
      <AnimatePresence>
        {s.blok.map((b, j) => {
          const huruf = [...b.isi];
          const w = 22;
          return (
            <motion.g key={b.id} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: b.status === 'drop' ? 0.25 : 1, scale: 1, y: by(j) }} exit={{ opacity: 0, y: by(j) + 60, transition: { duration: 0.6 } }} transition={{ type: 'spring', stiffness: 95, damping: 16 }}>
              <text x={BX + 4} y={-6} fill="#a78bfa" fontSize={11} fontWeight={800} fontFamily="ui-monospace,monospace">alokasi {b.cap} byte</text>
              {Array.from({ length: b.cap }, (_, k) => (
                <g key={k}>
                  <rect x={BX + k * (w + 4)} y={12} width={w} height={44} rx={6} fill={k < huruf.length ? (b.status === 'ubah' && k >= huruf.length - 1 ? '#6d4a12' : '#2a1f4a') : '#15182c'} stroke={b.status === 'baru' || b.status === 'salin' ? '#c4b5fd' : '#ffffff22'} strokeWidth={1.5} />
                  {k < huruf.length && <text x={BX + k * (w + 4) + w / 2} y={40} textAnchor="middle" fill="#ede9fe" fontSize={14} fontWeight={800} fontFamily="ui-monospace,monospace">{huruf[k] === ' ' ? '␣' : huruf[k]}</text>}
                </g>
              ))}
              {b.status === 'drop' && <text x={BX + 40} y={44} fill="#f87171" fontSize={16} fontWeight={900}>dibebaskan</text>}
            </motion.g>
          );
        })}
      </AnimatePresence>
      <AnimatePresence>{s.error && <foreignObject x={448} y={200} width={340} height={90}><div className="flex justify-center"><GelembungError kode={s.error.kode} teks={s.error.teks} /></div></foreignObject>}</AnimatePresence>
      {s.keluar.length > 0 && <foreignObject x={596} y={296} width={186} height={100}><TerminalMini baris={s.keluar} /></foreignObject>}
    </svg>
  );
}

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
    { baris: [2, 3], kata: '`&s` adalah **pinjaman baca** (kacamata). Boleh ada **banyak** pinjaman baca sekaligus, karena tidak ada yang mengubah data.', mood: 'senang', efek: 'percik', s: { ...S0, kartu: [sP('ai'), r('r1', 'baru'), r('r2', 'baru')], blok: [{ id: 'h', isi: 'ai', cap: 4 }], panah: [{ dari: 's', ke: 'h', jenis: 'milik' }, { dari: 'r1', ke: 's', jenis: 'baca' }, { dari: 'r2', ke: 's', jenis: 'baca' }] } },
    { baris: [4], kata: 'Keduanya membaca. Pemilik tetap `s`; pinjaman tidak pernah membebaskan memori.', s: { ...S0, keluar: ['ai ai'], kartu: [sP('ai'), r('r1', 'baca'), r('r2', 'baca')], blok: [{ id: 'h', isi: 'ai', cap: 4 }], panah: [{ dari: 's', ke: 'h', jenis: 'milik' }, { dari: 'r1', ke: 's', jenis: 'baca' }, { dari: 'r2', ke: 's', jenis: 'baca' }] } },
    { baris: [5], kata: '`&mut s` adalah **pinjaman tulis** (pena). Aturannya: selama ada pinjaman tulis, **tidak boleh ada pinjaman lain**, baca maupun tulis.', mood: 'mikir', efek: 'percik', s: { ...S0, keluar: ['ai ai'], kartu: [sP('ai'), r('r1'), r('r2'), { id: 'w', nama: 'w', tipe: '&mut String', isi: 'ptr → s', status: 'baru' }], blok: [{ id: 'h', isi: 'ai', cap: 4 }], panah: [{ dari: 's', ke: 'h', jenis: 'milik' }, { dari: 'r1', ke: 's', jenis: 'baca' }, { dari: 'w', ke: 's', jenis: 'tulis' }] } },
    { baris: [6], kata: '`w.push(\'!\')` mengubah data lewat pena: "ai" menjadi "ai!".', mood: 'senang', s: { ...S0, keluar: ['ai ai'], kartu: [sP('ai!'), r('r1'), r('r2'), { id: 'w', nama: 'w', tipe: '&mut String', isi: 'ptr → s', status: 'ubah' }], blok: [{ id: 'h', isi: 'ai!', cap: 4, status: 'ubah' }], panah: [{ dari: 's', ke: 'h', jenis: 'milik' }, { dari: 'r1', ke: 's', jenis: 'baca' }, { dari: 'w', ke: 's', jenis: 'tulis' }] } },
    { baris: [5, 7], siapa: 'cek', vonis: 'tolak', mood: 'kaget', efek: 'tolak', kata: 'Masalahnya di baris 7: `r1` masih dipakai **setelah** `w` dibuat. Artinya kacamata dan pena hidup bersamaan, padahal pena bisa mengubah data yang sedang dibaca.', s: { ...S0, keluar: ['ai ai'], kartu: [sP('ai!'), r('r1', 'tolak'), r('r2'), { id: 'w', nama: 'w', tipe: '&mut String', isi: 'ptr → s', status: 'tolak' }], blok: [{ id: 'h', isi: 'ai!', cap: 4 }], panah: [{ dari: 's', ke: 'h', jenis: 'milik' }, { dari: 'r1', ke: 's', jenis: 'baca' }, { dari: 'w', ke: 's', jenis: 'tulis' }], error: { kode: 'E0502', teks: 'cannot borrow `s` as mutable because it is also borrowed as immutable' } } },
    { baris: [4], siapa: 'cek', vonis: 'ok', mood: 'jelas', efek: 'sukses', kata: 'Hapus baris 7 dan semuanya lolos: pinjaman hanya hidup sampai **pemakaian terakhirnya** (baris 4), jadi saat `w` dibuat, kacamata sudah dikembalikan. Aturan emas: **banyak `&` ATAU satu `&mut`**.', s: { ...S0, keluar: ['ai ai'], kartu: [sP('ai!'), { id: 'w', nama: 'w', tipe: '&mut String', isi: 'ptr → s' }], blok: [{ id: 'h', isi: 'ai!', cap: 4 }], panah: [{ dari: 's', ke: 'h', jenis: 'milik' }, { dari: 'w', ke: 's', jenis: 'tulis' }] } },
  ],
};

export default function Ownership({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> judul="Ownership & borrowing: siapa memegang data?" skenario={[SK_STRING, SK_MOVE, SK_BORROW]} awal={skenario} Gambar={Gambar} />;
}
