/** Visual: function sebagai pabrik kecil. `def` menggambar cetak biru (belum jalan), pemanggilan mengisi slot
 * parameter (posisi / keyword / default), roda gigi berputar, dan `return` mengirim bola hasil kembali ke pemanggil.
 * Skenario lain: komposisi (dua pabrik bersambung pipa) dan scope (gelembung variable lokal yang pecah). */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { Bola, DefPanah, Gir, MONO, T, TerminalPy, warnaTipe } from './bersama';

type Param = { nama: string; isi?: string; tipe?: string; cara?: 'posisi' | 'nama' | 'default' };
type Mesin = { nama: string; params: Param[]; status: 'biru' | 'siap' | 'jalan' | 'selesai'; keluar?: { nilai: string; tipe: string }; lokal?: { nama: string; nilai: string }[]; pecah?: boolean };
type S = { mesin: Mesin[]; hasil?: { nama: string; nilai: string; tipe: string }; global?: { nama: string; nilai: string; sorot?: boolean }[]; out: string[]; catatan?: string };

function Pabrik({ m, x, lebar }: { m: Mesin; x: number; lebar: number }) {
  const biru = m.status === 'biru';
  const jalan = m.status === 'jalan';
  const w = lebar, h = 150, y = 150;
  const warna = biru ? '#1d4ed8' : '#7c3aed';
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* cerobong + asap */}
      <rect x={w - 60} y={-46} width={26} height={50} rx={6} fill={biru ? 'none' : '#5b21b6'} stroke={biru ? '#93c5fd' : 'none'} strokeDasharray={biru ? '5 4' : undefined} />
      {jalan && [0, 1, 2].map((k) => (
        <motion.circle key={k} cx={w - 47} r={9} fill="#e9d5ff" initial={{ cy: -50, opacity: 0.8, scale: 0.6 }} animate={{ cy: -120, opacity: 0, scale: 1.8 }} transition={{ duration: 1.6, repeat: Infinity, delay: k * 0.5 }} />
      ))}
      <motion.rect width={w} height={h} rx={26} initial={false} animate={{ fill: biru ? 'rgba(29,78,216,0.12)' : '#4c1d95' }} stroke={biru ? '#93c5fd' : '#a78bfa'} strokeWidth={2} strokeDasharray={biru ? '7 6' : undefined} />
      {biru && <path d={`M 0 ${h / 2} H ${w} M ${w / 2} 0 V ${h}`} stroke="#93c5fd" strokeOpacity={0.15} />}
      <rect width={w} height={34} rx={26} fill={warna} opacity={biru ? 0.25 : 0.9} />
      <text x={w / 2} y={23} textAnchor="middle" fontSize={14} fontWeight={900} fill="#f5f3ff" fontFamily={MONO}>def {m.nama}()</text>
      {/* slot parameter */}
      {m.params.map((p, k) => {
        const sx = 16 + k * ((w - 32) / Math.max(m.params.length, 1));
        const sw = (w - 32) / Math.max(m.params.length, 1) - 8;
        return (
          <g key={p.nama} transform={`translate(${sx} 46)`}>
            <rect width={sw} height={44} rx={12} fill="#1e1240" stroke={p.cara === 'nama' ? '#f472b6' : p.cara === 'default' ? '#94a3b8' : '#a78bfa'} strokeDasharray={p.isi ? undefined : '4 4'} />
            <text x={sw / 2} y={-5} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#c4b5fd" fontFamily={MONO}>{p.nama}</text>
            <AnimatePresence>
              {p.isi && (
                <motion.g key={p.isi} initial={{ y: -90, opacity: 0, scale: 0.6 }} animate={{ y: 0, opacity: p.cara === 'default' ? 0.75 : 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 170, damping: 13 }}>
                  <rect x={6} y={8} width={sw - 12} height={28} rx={14} fill={warnaTipe(p.tipe ?? 'int')} />
                  <text x={sw / 2} y={27} textAnchor="middle" fontSize={13} fontWeight={900} fill="#15102a" fontFamily={MONO}>{p.isi}</text>
                </motion.g>
              )}
            </AnimatePresence>
            {p.cara && p.isi && <text x={sw / 2} y={58} textAnchor="middle" fontSize={9} fontWeight={800} fill={p.cara === 'nama' ? '#f9a8d4' : p.cara === 'default' ? '#cbd5e1' : '#c4b5fd'}>{p.cara === 'nama' ? 'keyword' : p.cara === 'default' ? 'default' : 'posisi'}</text>}
          </g>
        );
      })}
      {!biru && (
        <g transform={`translate(${w / 2 - 40} 120)`}>
          <Gir x={0} y={0} r={10} warna="#a78bfa" laju={jalan ? 0.8 : 10} />
          <Gir x={26} y={4} r={8} gigi={7} warna="#c4b5fd" laju={jalan ? 0.6 : 8} balik />
          <Gir x={52} y={0} r={10} warna="#8b5cf6" laju={jalan ? 0.9 : 12} />
          <Gir x={78} y={4} r={8} gigi={7} warna="#c4b5fd" laju={jalan ? 0.7 : 9} balik />
        </g>
      )}
      {biru && <text x={w / 2} y={128} textAnchor="middle" fontSize={11} fontWeight={800} fill="#93c5fd">cetak biru: belum dijalankan</text>}
      {/* gelembung scope lokal */}
      <AnimatePresence>
        {m.lokal && !m.pecah && (
          <motion.g key="lokal" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.6, opacity: 0, transition: { duration: 0.5 } }} style={{ originX: `${w / 2}px`, originY: '-60px' }}>
            <ellipse cx={w / 2} cy={-62} rx={w / 2 - 6} ry={34} fill="#22d3ee" fillOpacity={0.1} stroke="#67e8f9" strokeDasharray="3 5" />
            <text x={w / 2} y={-86} textAnchor="middle" fontSize={9.5} fontWeight={800} fill="#67e8f9">scope lokal</text>
            {m.lokal.map((v, k) => <text key={v.nama} x={w / 2 + (k - (m.lokal!.length - 1) / 2) * 90} y={-56} textAnchor="middle" fontSize={12.5} fontWeight={800} fill="#ecfeff" fontFamily={MONO}>{v.nama}={v.nilai}</text>)}
          </motion.g>
        )}
      </AnimatePresence>
      {m.pecah && [0, 1, 2, 3, 4, 5].map((k) => (
        <motion.circle key={k} r={4} fill="#67e8f9" initial={{ cx: w / 2, cy: -62, opacity: 1 }} animate={{ cx: w / 2 + Math.cos(k) * 90, cy: -62 + Math.sin(k) * 50, opacity: 0 }} transition={{ duration: 0.8 }} />
      ))}
      {/* bola hasil */}
      <AnimatePresence>
        {m.keluar && (
          <motion.g key={m.keluar.nilai} initial={{ x: w / 2, y: h - 10, scale: 0 }} animate={{ x: [w / 2, w / 2, w / 2 + 10], y: [h - 10, h + 40, h + 60], scale: [0, 1.2, 1] }} transition={{ duration: 0.9 }}>
            <Bola r={24} warna={warnaTipe(m.keluar.tipe)} glow><text textAnchor="middle" y={5} fontSize={13} fontWeight={900} fill="#15102a" fontFamily={MONO}>{m.keluar.nilai}</text></Bola>
            <text textAnchor="middle" y={42} fontSize={10} fontWeight={900} fill="#fde68a">return</text>
          </motion.g>
        )}
      </AnimatePresence>
    </g>
  );
}

function Gambar({ s }: { s: S }) {
  const dua = s.mesin.length > 1;
  const lebar = dua ? 210 : 300;
  const xs = dua ? [40, 300] : [140];
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <DefPanah />
      {dua && <motion.path d="M 250 340 C 270 400, 300 400, 300 300" stroke="#a78bfa" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6} />}
      {dua && <motion.path d="M 250 340 C 270 400, 300 400, 300 300" stroke="#f5f3ff" strokeWidth={3} strokeDasharray="2 12" fill="none" strokeLinecap="round" animate={{ strokeDashoffset: [0, -28] }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />}
      {s.mesin.map((m, k) => <Pabrik key={m.nama} m={m} x={xs[k]!} lebar={lebar} />)}
      {s.global && (
        <g transform="translate(560 40)">
          <rect width={220} height={30 + s.global.length * 30} rx={14} fill="#0f172a" stroke="#fbbf24" strokeOpacity={0.5} />
          <text x={14} y={20} fontSize={10.5} fontWeight={900} fill="#fbbf24">scope global</text>
          {s.global.map((g, k) => (
            <motion.text key={g.nama + g.nilai} x={14} y={46 + k * 30} fontSize={14} fontWeight={800} fill={g.sorot ? '#fde68a' : '#e8ebf5'} fontFamily={MONO} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{g.nama} = {g.nilai}</motion.text>
          ))}
        </g>
      )}
      {s.hasil && (
        <g transform="translate(560 200)">
          <rect width={220} height={52} rx={14} fill="#111735" stroke={warnaTipe(s.hasil.tipe)} />
          <text x={14} y={32} fontSize={15} fontWeight={900} fill="#e8ebf5" fontFamily={MONO}>{s.hasil.nama} =</text>
          <motion.g key={s.hasil.nilai} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }} style={{ originX: '163px', originY: '26px' }}>
            <rect x={120} y={12} width={86} height={28} rx={14} fill={warnaTipe(s.hasil.tipe)} />
            <text x={163} y={31} textAnchor="middle" fontSize={14} fontWeight={900} fill="#15102a" fontFamily={MONO}>{s.hasil.nilai}</text>
          </motion.g>
        </g>
      )}
      {s.catatan && <T x={400} y={430} tengah ukuran={12} warna="#fde68a">{s.catatan}</T>}
      <foreignObject x={560} y={280} width={225} height={140}>
        <TerminalPy baris={s.out} />
      </foreignObject>
    </svg>
  );
}

const M = (nama: string, params: Param[], status: Mesin['status'], lain: Partial<Mesin> = {}): Mesin => ({ nama, params, status, ...lain });

function skDef(): Skenario<S> {
  const p = (isi?: string): Param[] => [{ nama: 'nama', isi, tipe: 'str', cara: isi ? 'posisi' : undefined }];
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '`def` **hanya membuat** function: Python menyimpan cetak birunya dengan nama `sapa`. Belum ada yang dicetak.', mood: 'mikir', s: { mesin: [M('sapa', p(), 'biru')], out: [] } },
    { baris: [4], kata: 'Memanggil `sapa("Ani")`: pabrik dibangun dari cetak biru, dan `"Ani"` masuk ke slot parameter `nama`.', efek: 'percik', s: { mesin: [M('sapa', p('"Ani"'), 'siap')], out: [] } },
    { baris: [2], kata: 'Body function dijalankan: roda gigi berputar, `print` mencetak sapaan.', s: { mesin: [M('sapa', p('"Ani"'), 'jalan')], out: ['Halo, Ani!'] } },
    { baris: [5], kata: 'Satu cetak biru bisa dipakai berkali-kali dengan isi berbeda. Itulah gunanya function: **tulis sekali, pakai berulang**.', mood: 'bangga', efek: 'sukses', s: { mesin: [M('sapa', p('"Budi"'), 'jalan')], out: ['Halo, Ani!', 'Halo, Budi!'] } },
  ];
  return { id: 'def', nama: 'def & memanggil', kode: `def sapa(nama):
    print(f"Halo, {nama}!")

sapa("Ani")
sapa("Budi")`, langkah: L };
}

function skParam(): Skenario<S> {
  const ps = (a?: Partial<Param>, b?: Partial<Param>, c?: Partial<Param>): Param[] => [{ nama: 'harga', ...a }, { nama: 'jumlah', ...b }, { nama: 'diskon', ...c }];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Tiga parameter. `diskon=0` punya **nilai default**: boleh tidak diisi saat memanggil.', s: { mesin: [M('total', ps(undefined, undefined, { isi: '0', tipe: 'int', cara: 'default' }), 'siap')], out: [] } },
    { baris: [4], kata: 'Argumen **posisi** mengisi slot berurutan: `5000` ke `harga`, `3` ke `jumlah`. `diskon` tetap 0.', efek: 'percik', s: { mesin: [M('total', ps({ isi: '5000', tipe: 'int', cara: 'posisi' }, { isi: '3', tipe: 'int', cara: 'posisi' }, { isi: '0', tipe: 'int', cara: 'default' }), 'jalan')], out: ['15000'] } },
    { baris: [5], kata: 'Argumen **keyword** ditulis dengan nama, jadi urutannya bebas: `jumlah=2` langsung ke slot `jumlah`.', mood: 'kaget', efek: 'percik', s: { mesin: [M('total', ps({ isi: '5000', tipe: 'int', cara: 'nama' }, { isi: '2', tipe: 'int', cara: 'nama' }, { isi: '1000', tipe: 'int', cara: 'nama' }), 'jalan')], out: ['15000', '9000'] } },
    { baris: [6], kata: 'Aturannya: argumen posisi harus **sebelum** keyword. `total(harga=5000, 2)` ditolak sebagai SyntaxError.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { mesin: [M('total', ps(), 'siap')], out: ['15000', '9000'], catatan: 'positional argument follows keyword argument' } },
    { baris: [1], kata: 'Jangan pakai list/dict sebagai default (`def f(x=[])`): objeknya dibuat sekali dan dipakai bersama semua panggilan. Pakai `None` lalu buat di dalam.', mood: 'mikir', s: { mesin: [M('total', ps(undefined, undefined, { isi: '0', tipe: 'int', cara: 'default' }), 'siap')], out: ['15000', '9000'] } },
  ];
  return { id: 'param', nama: 'parameter & default', kode: `def total(harga, jumlah, diskon=0):
    return harga * jumlah - diskon

print(total(5000, 3))
print(total(jumlah=2, harga=5000, diskon=1000))
# total(harga=5000, 2)  -> SyntaxError`, langkah: L };
}

function skReturn(): Skenario<S> {
  const p = (a?: string): Param[] => [{ nama: 'sisi', isi: a, tipe: 'int', cara: a ? 'posisi' : undefined }];
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '`return` mengirim nilai **kembali** ke tempat function dipanggil, lalu function langsung selesai.', s: { mesin: [M('luas', p(), 'siap')], out: [] } },
    { baris: [4], kata: '`luas(4)`: slot `sisi` diisi 4, body menghitung `4 * 4`.', s: { mesin: [M('luas', p('4'), 'jalan')], out: [] } },
    { baris: [4], kata: 'Bola hasil 16 keluar lewat `return`, lalu ditangkap label `kamar`.', mood: 'bangga', efek: 'percik', s: { mesin: [M('luas', p('4'), 'selesai', { keluar: { nilai: '16', tipe: 'int' } })], hasil: { nama: 'kamar', nilai: '16', tipe: 'int' }, out: [] } },
    { baris: [5], kata: 'Karena hasilnya nilai, ia bisa dipakai lagi dalam ekspresi: `kamar * 2`.', s: { mesin: [M('luas', p('4'), 'selesai')], hasil: { nama: 'kamar', nilai: '16', tipe: 'int' }, out: ['32'] } },
    { baris: [7, 8, 10], kata: 'Bandingkan dengan function yang hanya `print`: teksnya tampil, tetapi yang dikembalikan **`None`**. Hasilnya tidak bisa dihitung lagi.', mood: 'kaget', siapa: 'cek', vonis: 'tolak', s: { mesin: [M('cetak_luas', p('4'), 'selesai', { keluar: { nilai: 'None', tipe: 'None' } })], hasil: { nama: 'x', nilai: 'None', tipe: 'None' }, out: ['32', '16'] } },
  ];
  return { id: 'return', nama: 'return vs print', kode: `def luas(sisi):
    return sisi * sisi

kamar = luas(4)
print(kamar * 2)

def cetak_luas(sisi):
    print(sisi * sisi)

x = cetak_luas(4)  # x adalah None`, langkah: L };
}

function skKomposisi(): Skenario<S> {
  const a = (isi?: string): Param[] => [{ nama: 'c', isi, tipe: 'float', cara: isi ? 'posisi' : undefined }];
  const b = (isi?: string): Param[] => [{ nama: 'f', isi, tipe: 'float', cara: isi ? 'posisi' : undefined }];
  const L: Langkah<S>[] = [
    { baris: [1, 5], kata: 'Dua function kecil, masing-masing satu tugas. Function yang baik **pendek dan fokus**.', s: { mesin: [M('ke_f', a(), 'siap'), M('bulatkan', b(), 'siap')], out: [] } },
    { baris: [9], kata: '`bulatkan(ke_f(36.6))` dibaca dari **dalam ke luar**: `ke_f` dijalankan dulu.', efek: 'percik', s: { mesin: [M('ke_f', a('36.6'), 'jalan'), M('bulatkan', b(), 'siap')], out: [] } },
    { baris: [9], kata: 'Hasil `ke_f` (97.88) mengalir lewat pipa menjadi argumen `bulatkan`.', mood: 'kaget', s: { mesin: [M('ke_f', a('36.6'), 'selesai', { keluar: { nilai: '97.88', tipe: 'float' } }), M('bulatkan', b('97.88'), 'jalan')], out: [] } },
    { baris: [6, 9], kata: 'Hasil akhir 98. *Docstring* (teks tiga kutip di baris pertama body) menjelaskan apa yang dilakukan function: muncul di `help(ke_f)`.', mood: 'bangga', efek: 'sukses', s: { mesin: [M('ke_f', a('36.6'), 'selesai'), M('bulatkan', b('97.88'), 'selesai', { keluar: { nilai: '98', tipe: 'int' } })], out: ['98'] } },
  ];
  return { id: 'komposisi', nama: 'komposisi & docstring', kode: `def ke_f(c):
    """Celsius ke Fahrenheit."""
    return c * 9 / 5 + 32

def bulatkan(f):
    """Bulatkan ke derajat terdekat."""
    return round(f)

print(bulatkan(ke_f(36.6)))`, langkah: L };
}

function skScope(): Skenario<S> {
  const p = (isi?: string): Param[] => [{ nama: 'angka', isi, tipe: 'list', cara: isi ? 'posisi' : undefined }];
  const L: Langkah<S>[] = [
    { baris: [1], kata: '`batas = 10` dibuat di luar function: **scope global**, bisa dibaca dari mana saja.', s: { mesin: [M('cek', p(), 'siap')], global: [{ nama: 'batas', nilai: '10' }], out: [] } },
    { baris: [8], kata: 'Saat dipanggil, function mendapat **gelembung scope lokal** sendiri.', efek: 'percik', s: { mesin: [M('cek', p('[4,9,14]'), 'jalan', { lokal: [] })], global: [{ nama: 'batas', nilai: '10' }], out: [] } },
    { baris: [4, 5], kata: '`kecil` dan `lewat` lahir di dalam gelembung. `batas` dibaca dari global karena tidak ada di lokal.', mood: 'mikir', s: { mesin: [M('cek', p('[4,9,14]'), 'jalan', { lokal: [{ nama: 'kecil', nilai: '4' }, { nama: 'lewat', nilai: '4' }] })], global: [{ nama: 'batas', nilai: '10', sorot: true }], out: [] } },
    { baris: [6, 8], kata: '`return kecil, lewat` mengembalikan **dua nilai** sekaligus (sebuah tuple), lalu dibongkar ke `a, b`.', efek: 'percik', s: { mesin: [M('cek', p('[4,9,14]'), 'selesai', { lokal: [{ nama: 'kecil', nilai: '4' }, { nama: 'lewat', nilai: '4' }], keluar: { nilai: '(4, 4)', tipe: 'tuple' } })], global: [{ nama: 'batas', nilai: '10' }, { nama: 'a', nilai: '4' }, { nama: 'b', nilai: '4' }], out: [] } },
    { baris: [9, 10], kata: 'Function selesai → gelembung **pecah**. `kecil` sudah tidak ada: mengaksesnya dari luar memberi `NameError`.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { mesin: [M('cek', p('[4,9,14]'), 'selesai', { lokal: [], pecah: true })], global: [{ nama: 'batas', nilai: '10' }, { nama: 'a', nilai: '4' }, { nama: 'b', nilai: '4' }], out: ['4 4', "NameError: name 'kecil' is not defined"] } },
  ];
  return { id: 'scope', nama: 'banyak nilai & scope', kode: `batas = 10

def cek(angka):
    kecil = min(angka)
    lewat = max(angka) - batas
    return kecil, lewat

a, b = cek([4, 9, 14])
print(a, b)
print(kecil)  # NameError`, langkah: L };
}

const DAFTAR = [skDef(), skParam(), skReturn(), skKomposisi(), skScope()];

export default function Fungsi({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py judul="Pabrik function" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
