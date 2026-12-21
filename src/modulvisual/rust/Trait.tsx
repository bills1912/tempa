/** Visual: trait sebagai kontrak (lencana `impl Bentuk`), generic + trait bound yang di-*monomorphize* compiler
 * menjadi salinan khusus per type (static dispatch), dan `Box<dyn Bentuk>` yang memanggil method lewat vtable. */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { TerminalMini } from './bersama';

type Bentuk = 'Lingkaran' | 'Persegi' | 'Segitiga';
const WARNA: Record<Bentuk, string> = { Lingkaran: '#38bdf8', Persegi: '#f472b6', Segitiga: '#a3e635' };
const LUAS: Record<Bentuk, string> = { Lingkaran: '12.57', Persegi: '9.00', Segitiga: '6.00' };
const RUMUS: Record<Bentuk, string> = { Lingkaran: 'PI * r * r', Persegi: 's * s', Segitiga: '0.5 * a * t' };

type S = { mode: 'generic' | 'dyn'; salinan: Bentuk[]; aktif?: Bentuk; tahap?: 'cek' | 'cap' | 'panggil' | 'vtable'; keluar: string[]; total?: string };

function Ikon({ b, ukuran = 26 }: { b: Bentuk; ukuran?: number }) {
  const w = WARNA[b];
  if (b === 'Lingkaran') return <circle r={ukuran} fill={w} fillOpacity={0.25} stroke={w} strokeWidth={3} />;
  if (b === 'Persegi') return <rect x={-ukuran} y={-ukuran} width={ukuran * 2} height={ukuran * 2} rx={5} fill={w} fillOpacity={0.25} stroke={w} strokeWidth={3} />;
  return <path d={`M0 ${-ukuran} L${ukuran} ${ukuran * 0.8} L${-ukuran} ${ukuran * 0.8} Z`} fill={w} fillOpacity={0.25} stroke={w} strokeWidth={3} />;
}

const URUT: Bentuk[] = ['Lingkaran', 'Persegi', 'Segitiga'];

function Gambar({ s }: { s: S }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      {/* kontrak trait */}
      <g transform="translate(20 20)">
        <rect width={250} height={86} rx={16} fill="#1e1b4b" stroke="#a78bfa" strokeWidth={2} />
        <text x={14} y={26} fill="#c4b5fd" fontSize={11} fontWeight={900} letterSpacing={2}>KONTRAK</text>
        <text x={14} y={50} fill="#ede9fe" fontSize={13} fontFamily="ui-monospace,monospace">trait Bentuk {'{'}</text>
        <text x={26} y={70} fill="#ede9fe" fontSize={13} fontFamily="ui-monospace,monospace">fn luas(&amp;self) -&gt; f64;</text>
      </g>
      {/* tipe yang mengimplementasikan */}
      {URUT.map((b, i) => (
        <g key={b} transform={`translate(${60 + i * 80} 170)`}>
          <motion.g animate={{ scale: s.aktif === b ? 1.25 : 1, y: s.aktif === b ? -6 : 0 }}><Ikon b={b} /></motion.g>
          <text y={52} textAnchor="middle" fill="#e2e8f0" fontSize={11} fontWeight={800} fontFamily="ui-monospace,monospace">{b}</text>
          <g transform="translate(18 -30)"><circle r={10} fill="#a78bfa" /><text textAnchor="middle" y={4} fontSize={11} fontWeight={900} fill="#1e1b4b">✓</text></g>
        </g>
      ))}
      <text x={20} y={250} fill="#94a3b8" fontSize={11}>✓ = punya <tspan fontFamily="ui-monospace,monospace" fill="#c4b5fd">impl Bentuk for …</tspan></text>

      {s.mode === 'generic' ? (
        <g>
          {/* mesin compiler */}
          <g transform="translate(300 40)">
            <rect width={200} height={120} rx={20} fill="#26304a" stroke={s.tahap === 'cap' ? 'var(--a-300)' : '#ffffff33'} strokeWidth={2.5} />
            <text x={100} y={30} textAnchor="middle" fill="#ffd08a" fontSize={12} fontWeight={900}>COMPILER</text>
            <text x={100} y={56} textAnchor="middle" fill="#e2e8f0" fontSize={12} fontFamily="ui-monospace,monospace">fn cetak&lt;T: Bentuk&gt;</text>
            <g transform="translate(100 88)"><motion.g animate={{ rotate: s.tahap === 'cap' ? [0, -20, 0] : 0 }} transition={{ duration: 0.5, repeat: s.tahap === 'cap' ? 2 : 0 }}>
              <rect x={-30} y={-10} width={60} height={22} rx={5} fill="#8b93a7" />
              <rect x={-6} y={-30} width={12} height={22} fill="#6b4a2f" />
            </motion.g></g>
          </g>
          {/* salinan hasil monomorphization */}
          <AnimatePresence>
            {s.salinan.map((b, i) => (
              <motion.g key={b} initial={{ opacity: 0, x: 400, y: 120 }} animate={{ opacity: 1, x: 540, y: 40 + i * 110 }} transition={{ type: 'spring', stiffness: 110, damping: 14 }}>
                <rect width={240} height={92} rx={14} fill="#141830" stroke={s.aktif === b ? WARNA[b] : '#ffffff22'} strokeWidth={s.aktif === b ? 3 : 1.5} />
                <text x={14} y={24} fill={WARNA[b]} fontSize={12} fontWeight={800} fontFamily="ui-monospace,monospace">cetak::&lt;{b}&gt;</text>
                <text x={14} y={48} fill="#94a3b8" fontSize={11} fontFamily="ui-monospace,monospace">langsung memanggil</text>
                <text x={14} y={68} fill="#e2e8f0" fontSize={11} fontFamily="ui-monospace,monospace">{b}::luas → {RUMUS[b]}</text>
              </motion.g>
            ))}
          </AnimatePresence>
          {s.aktif && s.tahap === 'panggil' && <motion.path key={s.aktif} d={`M${60 + URUT.indexOf(s.aktif) * 80} 200 C 300 330, 480 330, 540 ${86 + s.salinan.indexOf(s.aktif) * 110}`} stroke={WARNA[s.aktif]} strokeWidth={3} fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />}
        </g>
      ) : (
        <g>
          {/* Vec<Box<dyn Bentuk>> */}
          <text x={20} y={300} fill="var(--a-300)" fontSize={12} fontWeight={900} fontFamily="ui-monospace,monospace">daftar: Vec&lt;Box&lt;dyn Bentuk&gt;&gt;</text>
          {URUT.map((b, i) => (
            <g key={b} transform={`translate(${20 + i * 160} 314)`}>
              <rect width={150} height={58} rx={12} fill="#1b2040" stroke={s.aktif === b ? WARNA[b] : '#ffffff22'} strokeWidth={s.aktif === b ? 3 : 1.5} />
              <line x1={75} y1={6} x2={75} y2={52} stroke="#ffffff22" />
              <text x={12} y={24} fill="#94a3b8" fontSize={10} fontFamily="ui-monospace,monospace">data</text>
              <text x={12} y={44} fill={WARNA[b]} fontSize={11} fontWeight={800} fontFamily="ui-monospace,monospace">{b.slice(0, 6)}</text>
              <text x={86} y={24} fill="#94a3b8" fontSize={10} fontFamily="ui-monospace,monospace">vtable</text>
              <text x={86} y={44} fill="#fde68a" fontSize={11} fontWeight={800} fontFamily="ui-monospace,monospace">&amp;VT_{i + 1}</text>
            </g>
          ))}
          {/* vtable */}
          {URUT.map((b, i) => (
            <g key={b} transform={`translate(540 ${36 + i * 112})`}>
              <rect width={236} height={96} rx={14} fill="#141830" stroke={s.aktif === b && s.tahap === 'vtable' ? '#fde68a' : '#ffffff22'} strokeWidth={s.aktif === b && s.tahap === 'vtable' ? 3 : 1.5} />
              <text x={12} y={22} fill="#fde68a" fontSize={11} fontWeight={900} fontFamily="ui-monospace,monospace">VT_{i + 1} (vtable {b})</text>
              <text x={12} y={44} fill="#94a3b8" fontSize={10.5} fontFamily="ui-monospace,monospace">size, align, drop</text>
              <rect x={10} y={54} width={216} height={30} rx={8} fill={s.aktif === b && s.tahap === 'vtable' ? '#3b2a0c' : '#ffffff08'} />
              <text x={20} y={74} fill="#e2e8f0" fontSize={11} fontFamily="ui-monospace,monospace">luas → {RUMUS[b]}</text>
            </g>
          ))}
          {s.aktif && s.tahap === 'vtable' && <motion.path key={s.aktif} d={`M${20 + URUT.indexOf(s.aktif) * 160 + 112} 314 C ${400} ${250}, 470 ${110 + URUT.indexOf(s.aktif) * 112}, 540 ${105 + URUT.indexOf(s.aktif) * 112}`} stroke="#fde68a" strokeWidth={3} strokeDasharray="7 5" fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />}
        </g>
      )}
      <foreignObject x={300} y={190} width={220} height={100}><TerminalMini baris={s.keluar} /></foreignObject>
    </svg>
  );
}

function skGeneric(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '`trait Bentuk` adalah **kontrak**: setiap type yang ingin disebut Bentuk wajib punya `fn luas(&self) -> f64`. Tiga type sudah menandatanganinya lewat `impl`.', s: { mode: 'generic', salinan: [], keluar: [] } },
    { baris: [4], kata: '`fn cetak<T: Bentuk>(b: &T)` menerima **type apa pun** asalkan memenuhi kontrak. `T: Bentuk` disebut *trait bound*.', mood: 'jelas', s: { mode: 'generic', salinan: [], keluar: [] } },
  ];
  const panggil: Bentuk[] = ['Lingkaran', 'Persegi'];
  const sal: Bentuk[] = [];
  for (const b of panggil) {
    sal.push(b);
    L.push({ baris: [9 + panggil.indexOf(b)], kata: `Saat compile, pemanggilan \`cetak(&${b.toLowerCase()})\` membuat compiler **mencetak salinan khusus** \`cetak::<${b}>\`. Proses ini disebut *monomorphization*.`, mood: 'kaget', efek: 'percik', s: { mode: 'generic', salinan: [...sal], aktif: b, tahap: 'cap', keluar: [] } });
    L.push({ baris: [5], kata: `Saat program berjalan, salinan itu memanggil \`${b}::luas\` **langsung** (static dispatch): secepat function biasa.`, mood: 'senang', s: { mode: 'generic', salinan: [...sal], aktif: b, tahap: 'panggil', keluar: panggil.slice(0, sal.length).map((x) => `luas = ${LUAS[x]}`) } });
  }
  L.push({ baris: [4], kata: 'Konsekuensinya: kode tercepat, tetapi biner sedikit lebih besar (satu salinan per type), dan satu `Vec<T>` hanya bisa berisi **satu** type yang sama.', mood: 'bangga', efek: 'sukses', s: { mode: 'generic', salinan: [...sal], keluar: panggil.map((x) => `luas = ${LUAS[x]}`) } });
  return { id: 'generic', nama: 'generic & trait bound', kode: `trait Bentuk { fn luas(&self) -> f64; }
impl Bentuk for Lingkaran { fn luas(&self) -> f64 { PI * self.r * self.r } }

fn cetak<T: Bentuk>(b: &T) {
    println!("luas = {:.2}", b.luas());
}

fn main() {
    cetak(&Lingkaran { r: 2.0 });
    cetak(&Persegi { s: 3.0 });
}`, langkah: L };
}

function skDyn(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2, 3, 4, 5], kata: 'Ingin menyimpan bentuk **berbeda-beda** di satu Vec? Bungkus masing-masing dalam `Box<dyn Bentuk>`. Setiap elemen menjadi *fat pointer*: alamat data + alamat **vtable**.', s: { mode: 'dyn', salinan: [], keluar: [] } },
  ];
  let total = 0;
  const kel: string[] = [];
  for (const b of URUT) {
    L.push({ baris: [7, 8], kata: `Iterasi: element \`${b}\`. Compiler tidak tahu type aslinya saat compile, jadi \`b.luas()\` dicari lewat vtable.`, mood: 'mikir', s: { mode: 'dyn', salinan: [], aktif: b, keluar: [...kel] } });
    total += Number(LUAS[b]); kel.push(`${b}: ${LUAS[b]}`);
    L.push({ baris: [8], kata: `Ikuti pointer vtable → slot \`luas\` → jalankan \`${RUMUS[b]}\` = ${LUAS[b]}. Inilah *dynamic dispatch*: satu langkah lompatan ekstra saat runtime.`, mood: 'senang', efek: 'percik', s: { mode: 'dyn', salinan: [], aktif: b, tahap: 'vtable', keluar: [...kel] } });
  }
  L.push({ baris: [10], kata: `Total luas ${total.toFixed(2)}. Pilih \`dyn\` saat butuh koleksi campuran atau plugin; pilih generic saat type diketahui dan butuh kecepatan maksimum.`, mood: 'bangga', efek: 'sukses', s: { mode: 'dyn', salinan: [], keluar: [...kel, `total = ${total.toFixed(2)}`] } });
  return { id: 'dyn', nama: 'Box<dyn Trait> & vtable', kode: `let daftar: Vec<Box<dyn Bentuk>> = vec![
    Box::new(Lingkaran { r: 2.0 }),
    Box::new(Persegi { s: 3.0 }),
    Box::new(Segitiga { a: 4.0, t: 3.0 }),
];
let mut total = 0.0;
for b in &daftar {
    total += b.luas();
}
println!("total = {total:.2}");`, langkah: L };
}

export default function Trait({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> judul="Trait: satu kontrak, dua cara memanggil" skenario={[skGeneric(), skDyn()]} awal={skenario} Gambar={Gambar} />;
}
