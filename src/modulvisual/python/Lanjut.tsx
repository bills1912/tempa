/** Visual Python lanjutan: comprehension (ban berjalan dengan gerbang if + mesin ekspresi), penanganan error
 * (exception = bola berduri yang jatuh melewati tumpukan pemanggilan sampai ditangkap jaring try/except), olah teks
 * (kata terbang ke ember penghitung), dan class (cetak biru → objek, method, dataclass, property). */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { Bola, Gir, MONO, T, TerminalPy, warnaTipe } from './bersama';

type Barang = { nilai: string; pos: 'antre' | 'gerbang' | 'mesin' | 'keluar' | 'buang'; jadi?: string };
type Bingkai = { nama: string; st?: 'aktif' | 'meledak' | 'tangkap' | 'selesai'; jaring?: boolean };
type Obj = { nama: string; attr: { k: string; v: string; st?: 'baru' | 'ubah' | 'tolak' }[] };
type S = {
  sabuk?: { barang: Barang[]; syarat: string; ekspr: string; hasil: string[] };
  tumpukan?: { bingkai: Bingkai[]; bola?: number; finally?: boolean };
  ember?: { kata: { w: string; ke?: number }[]; isi: { k: string; n: number }[] };
  kelas?: { nama: string; field: string[]; objek: Obj[]; dataclass?: boolean; panggil?: { di: number; method: string; hasil: string } };
  out: string[];
};

const XANTRE = (k: number) => 40 + k * 34;
function Sabuk({ s }: { s: NonNullable<S['sabuk']> }) {
  const antre = s.barang.filter((b) => b.pos === 'antre');
  return (
    <g>
      {/* ban berjalan */}
      <rect x={30} y={270} width={500} height={24} rx={12} fill="#334155" />
      <motion.path d="M 40 282 H 520" stroke="#64748b" strokeWidth={4} strokeDasharray="10 14" animate={{ strokeDashoffset: [0, -48] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }} />
      {[50, 140, 230, 320, 410, 500].map((x) => <circle key={x} cx={x} cy={300} r={10} fill="#1e293b" stroke="#475569" strokeWidth={2} />)}
      {/* gerbang if */}
      <g transform="translate(230 150)">
        <rect x={-6} y={0} width={12} height={120} fill="#64748b" />
        <rect x={-70} y={-34} width={140} height={40} rx={14} fill="#0f172a" stroke="#fbbf24" strokeWidth={2} />
        <text textAnchor="middle" y={-9} fontSize={12.5} fontWeight={900} fill="#fde68a" fontFamily={MONO}>if {s.syarat}</text>
      </g>
      {/* mesin ekspresi */}
      <g transform="translate(380 170)">
        <rect x={-62} y={-30} width={124} height={96} rx={20} fill="#6d28d9" />
        <Gir x={-24} y={28} r={12} warna="#c4b5fd" laju={1.6} />
        <Gir x={22} y={28} r={12} warna="#a78bfa" laju={1.6} balik />
        <text textAnchor="middle" y={-8} fontSize={13} fontWeight={900} fill="#f5f3ff" fontFamily={MONO}>{s.ekspr}</text>
      </g>
      {/* tempat sampah */}
      <g transform="translate(230 380)">
        <rect x={-30} y={-14} width={60} height={46} rx={10} fill="#334155" />
        <rect x={-36} y={-20} width={72} height={10} rx={5} fill="#475569" />
        <text textAnchor="middle" y={50} fontSize={10} fontWeight={800} fill="#94a3b8">tidak lolos</text>
      </g>
      {s.barang.map((b, k) => {
        const ia = antre.indexOf(b);
        const pos = b.pos === 'antre' ? { x: XANTRE(ia), y: 252 } : b.pos === 'gerbang' ? { x: 230, y: 252 } : b.pos === 'mesin' ? { x: 380, y: 252 } : b.pos === 'buang' ? { x: 230, y: 372 } : { x: 600, y: 120 };
        if (b.pos === 'keluar') return null;
        return (
          <motion.g key={k} initial={false} animate={{ x: pos.x, y: pos.y, opacity: b.pos === 'buang' ? 0.4 : 1, scale: b.pos === 'buang' ? 0.7 : 1 }} transition={{ type: 'spring', stiffness: 70, damping: 13 }}>
            <Bola r={16} warna={warnaTipe(b.jadi ? 'int' : 'int')}><text textAnchor="middle" y={5} fontSize={12} fontWeight={900} fill="#15102a" fontFamily={MONO}>{b.jadi ?? b.nilai}</text></Bola>
          </motion.g>
        );
      })}
      {/* list hasil */}
      <g transform="translate(560 60)">
        <T x={0} y={-10} ukuran={11} warna="#93c5fd">list baru</T>
        <rect width={220} height={56} rx={16} fill="#0c1a3a" stroke="#60a5fa" />
        <text x={12} y={36} fontSize={20} fontWeight={900} fill="#60a5fa" fontFamily={MONO}>[</text>
        <AnimatePresence>
          {s.hasil.map((h, k) => (
            <motion.g key={k} initial={{ y: -40, opacity: 0, scale: 0.4 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }}>
              <g transform={`translate(${44 + k * 40} 28)`}><Bola r={16} warna="#60a5fa"><text textAnchor="middle" y={5} fontSize={12} fontWeight={900} fill="#15102a" fontFamily={MONO}>{h}</text></Bola></g>
            </motion.g>
          ))}
        </AnimatePresence>
        <text x={204} y={36} fontSize={20} fontWeight={900} fill="#60a5fa" fontFamily={MONO}>]</text>
      </g>
    </g>
  );
}

function Tumpukan({ t }: { t: NonNullable<S['tumpukan']> }) {
  const n = t.bingkai.length;
  const Y = (k: number) => 360 - k * 86;
  return (
    <g>
      <T x={40} y={40} ukuran={11} warna="#94a3b8">tumpukan pemanggilan (call stack)</T>
      {t.bingkai.map((b, k) => (
        <motion.g key={b.nama} initial={{ y: Y(k) - 80, opacity: 0 }} animate={{ y: Y(k), opacity: b.st === 'selesai' ? 0.35 : 1 }} transition={{ type: 'spring', stiffness: 120, damping: 15 }}>
          <g transform="translate(60 0)">
            <rect width={340} height={70} rx={16} fill={b.st === 'meledak' ? '#4c0519' : b.st === 'tangkap' ? '#052e16' : '#111735'} stroke={b.st === 'aktif' ? 'var(--a-300)' : b.st === 'meledak' ? '#f43f5e' : b.st === 'tangkap' ? '#22c55e' : '#ffffff22'} strokeWidth={b.st ? 2.5 : 1} />
            <text x={18} y={42} fontSize={15} fontWeight={900} fill="#e8ebf5" fontFamily={MONO}>{b.nama}</text>
            {b.jaring && (
              <g>
                <path d="M 0 70 Q 170 110 340 70" stroke="#22c55e" strokeWidth={2} fill="none" />
                {Array.from({ length: 9 }, (_, j) => <line key={j} x1={j * 42.5} y1={70} x2={170 + (j - 4) * 30} y2={92} stroke="#22c55e" strokeOpacity={0.6} />)}
                <text x={322} y={42} textAnchor="end" fontSize={11} fontWeight={900} fill="#4ade80" fontFamily={MONO}>try/except</text>
              </g>
            )}
          </g>
        </motion.g>
      ))}
      {t.bola !== undefined && (
        <motion.g initial={{ x: 230, y: Y(n - 1) - 40, opacity: 0 }} animate={{ x: 230, y: Y(t.bola) + 35, opacity: 1 }} transition={{ type: 'spring', stiffness: 50, damping: 9 }}>
          <motion.g animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
            {Array.from({ length: 10 }, (_, j) => <path key={j} d="M0 -26 L5 -14 L-5 -14 Z" fill="#fb7185" transform={`rotate(${j * 36})`} />)}
            <circle r={16} fill="#e11d48" />
          </motion.g>
          <text textAnchor="middle" y={4} fontSize={8.5} fontWeight={900} fill="#fff">Error</text>
        </motion.g>
      )}
      {t.finally && (
        <motion.g initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <rect x={420} y={60} width={120} height={36} rx={12} fill="#1e3a8a" stroke="#60a5fa" />
          <text x={480} y={83} textAnchor="middle" fontSize={12} fontWeight={900} fill="#bfdbfe" fontFamily={MONO}>finally ✓</text>
        </motion.g>
      )}
    </g>
  );
}

function Ember({ e }: { e: NonNullable<S['ember']> }) {
  const maks = Math.max(1, ...e.isi.map((x) => x.n));
  return (
    <g>
      {e.kata.map((w, k) => {
        const x0 = 40 + (k % 6) * 82, y0 = 60 + Math.floor(k / 6) * 40;
        const tuju = w.ke !== undefined ? { x: 60 + w.ke * 120, y: 300 } : { x: x0, y: y0 };
        return (
          <motion.g key={k} initial={false} animate={{ x: w.ke !== undefined ? [x0, (x0 + tuju.x) / 2, tuju.x] : x0, y: w.ke !== undefined ? [y0, 120, tuju.y] : y0, opacity: w.ke !== undefined ? [1, 1, 0] : 1 }} transition={{ duration: 1.2, delay: (k % 6) * 0.06 }}>
            <rect width={74} height={28} rx={10} fill="#1e293b" stroke="#34d399" strokeOpacity={0.6} />
            <text x={37} y={19} textAnchor="middle" fontSize={12} fontWeight={800} fill="#a7f3d0" fontFamily={MONO}>{w.w}</text>
          </motion.g>
        );
      })}
      {e.isi.map((b, k) => (
        <g key={b.k} transform={`translate(${60 + k * 120} 300)`}>
          <motion.rect x={0} width={80} rx={10} initial={false} animate={{ y: 100 - (b.n / maks) * 90, height: (b.n / maks) * 90 }} fill={['#34d399', '#60a5fa', '#f472b6', '#fbbf24'][k % 4]} opacity={0.85} />
          <path d="M -6 0 L 86 0 L 78 104 L 2 104 Z" fill="none" stroke="#94a3b8" strokeWidth={2.5} />
          <text x={40} y={124} textAnchor="middle" fontSize={12} fontWeight={900} fill="#e8ebf5" fontFamily={MONO}>{b.k}</text>
          <motion.text key={b.n} x={40} y={-8} textAnchor="middle" fontSize={16} fontWeight={900} fill="#fff" fontFamily={MONO} initial={{ scale: 1.6 }} animate={{ scale: 1 }}>{b.n}</motion.text>
        </g>
      ))}
    </g>
  );
}

function Kelas({ k }: { k: NonNullable<S['kelas']> }) {
  return (
    <g>
      {/* cetak biru */}
      <g transform="translate(40 50)">
        <rect width={190} height={170} rx={16} fill="#0c2a6b" stroke="#93c5fd" strokeDasharray="6 5" />
        <path d="M 0 40 H 190 M 0 80 H 190 M 0 120 H 190 M 47 0 V 170 M 95 0 V 170 M 142 0 V 170" stroke="#93c5fd" strokeOpacity={0.12} />
        <text x={16} y={30} fontSize={14} fontWeight={900} fill="#dbeafe" fontFamily={MONO}>{k.dataclass ? '@dataclass' : 'class'}</text>
        <text x={16} y={54} fontSize={16} fontWeight={900} fill="#fff" fontFamily={MONO}>{k.nama}</text>
        {k.field.map((f, j) => <text key={f} x={24} y={84 + j * 22} fontSize={12.5} fontWeight={700} fill="#bfdbfe" fontFamily={MONO}>{f}</text>)}
      </g>
      {k.objek.map((o, j) => (
        <motion.g key={o.nama} initial={{ x: 120, y: 120, opacity: 0, scale: 0.3 }} animate={{ x: 270 + j * 150, y: 60, opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 13 }}>
          <rect width={140} height={44 + o.attr.length * 34} rx={18} fill="#3b0764" stroke="#e879f9" strokeWidth={2} />
          <ellipse cx={28} cy={14} rx={16} ry={6} fill="#fff" opacity={0.15} />
          <text x={70} y={28} textAnchor="middle" fontSize={14} fontWeight={900} fill="#fae8ff" fontFamily={MONO}>{o.nama}</text>
          {o.attr.map((a, i) => (
            <motion.g key={a.k} initial={a.st === 'baru' ? { opacity: 0, x: 20 } : false} animate={{ opacity: 1, x: 0 }}>
              <rect x={10} y={40 + i * 34} width={120} height={28} rx={9} fill={a.st === 'tolak' ? '#7f1d1d' : a.st === 'ubah' ? '#713f12' : '#1e1240'} />
              <motion.text key={a.v} x={18} y={59 + i * 34} fontSize={11.5} fontWeight={800} fill="#f5d0fe" fontFamily={MONO} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{a.k}={a.v}</motion.text>
            </motion.g>
          ))}
        </motion.g>
      ))}
      {k.panggil && (
        <g transform={`translate(${270 + k.panggil.di * 150 + 70} 300)`}>
          <motion.g initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 12 }}>
            <rect x={-90} y={-20} width={180} height={40} rx={14} fill="#0f172a" stroke="#fde68a" strokeWidth={2} />
            <text textAnchor="middle" y={5} fontSize={12.5} fontWeight={900} fill="#fde68a" fontFamily={MONO}>.{k.panggil.method}</text>
            <text textAnchor="middle" y={44} fontSize={13} fontWeight={900} fill="#fff" fontFamily={MONO}>→ {k.panggil.hasil}</text>
          </motion.g>
        </g>
      )}
    </g>
  );
}

function Gambar({ s }: { s: S }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      {s.sabuk && <Sabuk s={s.sabuk} />}
      {s.tumpukan && <Tumpukan t={s.tumpukan} />}
      {s.ember && <Ember e={s.ember} />}
      {s.kelas && <Kelas k={s.kelas} />}
      <foreignObject x={560} y={s.sabuk ? 260 : 290} width={225} height={150}>
        <TerminalPy baris={s.out} />
      </foreignObject>
    </svg>
  );
}

function skKomprehensi(): Skenario<S> {
  const d = ['3', '8', '5', '12', '7', '4'];
  const genap = (v: string) => Number(v) % 2 === 0;
  const L: Langkah<S>[] = [];
  const b: Barang[] = d.map((v) => ({ nilai: v, pos: 'antre' }));
  const hasil: string[] = [];
  const snap = () => ({ barang: b.map((x) => ({ ...x })), syarat: 'x % 2 == 0', ekspr: 'x * x', hasil: [...hasil] });
  L.push({ baris: [2], kata: 'List comprehension = loop + filter + transformasi dalam satu ekspresi. Bacanya: "**x * x** untuk setiap **x** di data, **jika** x genap".', s: { sabuk: snap(), out: [] } });
  d.forEach((v, k) => {
    b[k]!.pos = 'gerbang';
    if (!genap(v)) {
      L.push({ baris: [2], kata: `${v} tiba di gerbang: ${v} % 2 == 0? Tidak → dibuang.`, mood: 'mikir', s: { sabuk: snap(), out: [] } });
      b[k]!.pos = 'buang';
      if (k === 0) L.push({ baris: [2], kata: 'Gerbang `if` menyaring **sebelum** ekspresi dihitung.', s: { sabuk: snap(), out: [] } });
    } else {
      b[k]!.pos = 'mesin'; b[k]!.jadi = String(Number(v) ** 2);
      L.push({ baris: [2], kata: `${v} lolos, mesin \`x * x\` mengubahnya jadi ${Number(v) ** 2}.`, efek: 'percik', s: { sabuk: snap(), out: [] } });
      b[k]!.pos = 'keluar'; hasil.push(String(Number(v) ** 2));
    }
  });
  L.push({ baris: [3], kata: 'Hasilnya list baru `[64, 144, 16]`. Bentuk yang sama berlaku untuk dict (`{k: v for ...}`) dan set (`{x for ...}`). Bila mulai panjang dan bersarang, kembali ke loop biasa agar mudah dibaca.', mood: 'bangga', efek: 'sukses', s: { sabuk: snap(), out: ['[64, 144, 16]'] } });
  return { id: 'comprehension', nama: 'comprehension', kode: `data = [3, 8, 5, 12, 7, 4]
kuadrat = [x * x for x in data if x % 2 == 0]
print(kuadrat)`, langkah: L };
}

function skError(): Skenario<S> {
  const B = (st: (Bingkai['st'])[], jaring = true): Bingkai[] => [{ nama: 'main()', st: st[0], jaring }, { nama: 'muat_data(path)', st: st[1] }, { nama: 'baca_angka("12a")', st: st[2] }];
  const L: Langkah<S>[] = [
    { baris: [9], kata: 'Setiap pemanggilan function menumpuk satu bingkai di **call stack**. `main` memanggil `muat_data`, yang memanggil `baca_angka`.', s: { tumpukan: { bingkai: B([undefined, undefined, 'aktif']) }, out: [] } },
    { baris: [2], kata: '`int("12a")` gagal: Python **melempar** `ValueError`, bola berduri muncul di bingkai paling atas.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { tumpukan: { bingkai: B([undefined, undefined, 'meledak']), bola: 2 }, out: [] } },
    { baris: [5], kata: '`baca_angka` tidak menangkapnya, jadi bingkainya ditinggal dan bola **jatuh** ke pemanggilnya.', mood: 'kaget', s: { tumpukan: { bingkai: B(['aktif', 'meledak', 'selesai']), bola: 1 }, out: [] } },
    { baris: [8, 10, 11], kata: '`muat_data` juga tidak menangkap. Bola terus jatuh sampai `main`, yang dipasangi **jaring** `try/except ValueError`.', efek: 'percik', s: { tumpukan: { bingkai: B(['tangkap', 'selesai', 'selesai']), bola: 0 }, out: ['data rusak: 12a'] } },
    { baris: [12, 13], kata: 'Blok `finally` selalu jalan, error atau tidak: tempat menutup file atau koneksi. Tangkap error yang **spesifik**; `except:` kosong menyembunyikan bug.', mood: 'bangga', efek: 'sukses', s: { tumpukan: { bingkai: B(['tangkap', 'selesai', 'selesai']), finally: true }, out: ['data rusak: 12a', 'selesai'] } },
  ];
  return { id: 'error', nama: 'error & try/except', kode: `def baca_angka(teks):
    return int(teks)

def muat_data(path):
    return baca_angka("12a")

def main():
    try:
        muat_data("data.txt")
    except ValueError:
        print("data rusak: 12a")
    finally:
        print("selesai")`, langkah: L };
}

function skTeks(): Skenario<S> {
  const kata = ['kopi', 'teh', 'kopi', 'susu', 'teh', 'kopi'];
  const k2i: Record<string, number> = { kopi: 0, teh: 1, susu: 2 };
  const L: Langkah<S>[] = [{ baris: [1, 2], kata: '`.lower().split()` memecah teks menjadi list kata.', s: { ember: { kata: kata.map((w) => ({ w })), isi: [{ k: 'kopi', n: 0 }, { k: 'teh', n: 0 }, { k: 'susu', n: 0 }] }, out: [] } }];
  const n = [0, 0, 0];
  kata.forEach((w, k) => {
    n[k2i[w]!]!++;
    if (k === 0 || k === 2 || k === 5) L.push({ baris: [4, 5], kata: k === 0 ? '`hitung[w] = hitung.get(w, 0) + 1`: setiap kata masuk ember-nya, ember bertambah satu.' : `"${w}" masuk lagi → ${n[k2i[w]!]}.`, efek: 'percik', s: { ember: { kata: kata.map((x, j) => ({ w: x, ke: j <= k ? k2i[x] : undefined })), isi: [{ k: 'kopi', n: n[0]! }, { k: 'teh', n: n[1]! }, { k: 'susu', n: n[2]! }] }, out: [] } });
  });
  L.push({ baris: [6], kata: '`sorted(..., key=..., reverse=True)` mengurutkan dari yang terbanyak. `collections.Counter` melakukan semua ini dalam satu baris: `Counter(kata).most_common()`.', mood: 'bangga', efek: 'sukses', s: { ember: { kata: kata.map((x) => ({ w: x, ke: k2i[x] })), isi: [{ k: 'kopi', n: 3 }, { k: 'teh', n: 2 }, { k: 'susu', n: 1 }] }, out: ["[('kopi', 3), ('teh', 2), ('susu', 1)]"] } });
  return { id: 'teks', nama: 'olah teks', kode: `teks = "Kopi teh kopi susu teh kopi"
kata = teks.lower().split()
hitung = {}
for w in kata:
    hitung[w] = hitung.get(w, 0) + 1
print(sorted(hitung.items(), key=lambda p: p[1], reverse=True))`, langkah: L };
}

function skKelas(): Skenario<S> {
  const f = ['nama: str', 'saldo: int = 0'];
  const L: Langkah<S>[] = [
    { baris: [1, 2, 3, 4, 5], kata: 'class = **cetak biru**. `@dataclass` membuat `__init__` dan `__repr__` otomatis dari daftar field.', s: { kelas: { nama: 'Rekening', field: f, objek: [], dataclass: true }, out: [] } },
    { baris: [12], kata: 'Memanggil `Rekening("Ani", 50)` mencetak **objek** baru dari cetak biru: punya atribut sendiri.', efek: 'percik', s: { kelas: { nama: 'Rekening', field: f, objek: [{ nama: 'a', attr: [{ k: 'nama', v: '"Ani"' }, { k: 'saldo', v: '50' }] }], dataclass: true }, out: [] } },
    { baris: [13], kata: 'Objek kedua dari cetak biru yang sama, datanya terpisah. `saldo` memakai default 0.', s: { kelas: { nama: 'Rekening', field: f, objek: [{ nama: 'a', attr: [{ k: 'nama', v: '"Ani"' }, { k: 'saldo', v: '50' }] }, { nama: 'b', attr: [{ k: 'nama', v: '"Budi"' }, { k: 'saldo', v: '0' }] }], dataclass: true }, out: [] } },
    { baris: [7, 8, 14], kata: '**Method** adalah function milik class. `self` adalah objek yang dipanggil: `a.setor(25)` mengubah saldo `a` saja.', efek: 'percik', s: { kelas: { nama: 'Rekening', field: f, objek: [{ nama: 'a', attr: [{ k: 'nama', v: '"Ani"' }, { k: 'saldo', v: '75', st: 'ubah' }] }, { nama: 'b', attr: [{ k: 'nama', v: '"Budi"' }, { k: 'saldo', v: '0' }] }], dataclass: true, panggil: { di: 0, method: 'setor(25)', hasil: 'saldo 75' } }, out: [] } },
    { baris: [9, 10, 15], kata: '`@property` membuat method dibaca seperti atribut (`a.kaya`, tanpa kurung). Cocok untuk nilai turunan atau validasi.', mood: 'mikir', s: { kelas: { nama: 'Rekening', field: f, objek: [{ nama: 'a', attr: [{ k: 'nama', v: '"Ani"' }, { k: 'saldo', v: '75' }] }, { nama: 'b', attr: [{ k: 'nama', v: '"Budi"' }, { k: 'saldo', v: '0' }] }], dataclass: true, panggil: { di: 0, method: 'kaya', hasil: 'False' } }, out: ['False'] } },
    { baris: [16], kata: '`print(b)` memakai `__repr__` buatan dataclass: rapi tanpa kita tulis sendiri.', mood: 'bangga', efek: 'sukses', s: { kelas: { nama: 'Rekening', field: f, objek: [{ nama: 'a', attr: [{ k: 'nama', v: '"Ani"' }, { k: 'saldo', v: '75' }] }, { nama: 'b', attr: [{ k: 'nama', v: '"Budi"' }, { k: 'saldo', v: '0' }] }], dataclass: true }, out: ['False', "Rekening(nama='Budi', saldo=0)"] } },
  ];
  return { id: 'class', nama: 'class & dataclass', kode: `from dataclasses import dataclass

@dataclass
class Rekening:
    nama: str
    saldo: int = 0

    def setor(self, jumlah):
        self.saldo += jumlah

    @property
    def kaya(self):
        return self.saldo > 1000

a = Rekening("Ani", 50)
b = Rekening("Budi")
a.setor(25)
print(a.kaya)
print(b)`, langkah: L.map((l, k) => ({ ...l, baris: [[3, 4, 5, 6], [15], [16], [8, 9, 17], [11, 12, 13, 18], [19]][k] })) };
}

const DAFTAR = [skKomprehensi(), skError(), skTeks(), skKelas()];

export default function Lanjut({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py judul="Python lanjutan dalam gambar" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
