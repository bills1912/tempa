/** Visual: kondisi. Timbangan untuk perbandingan (hasilnya koin True/False), gerbang logika dengan lampu untuk
 * and/or/not (short-circuit terlihat: gerbang kedua tidak dinyalakan), dan rel kereta untuk if/elif/else &
 * match/case: bola nilai berhenti di setiap pos pemeriksaan lalu belok ke cabang pertama yang True. */
import { motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { Bola, DefPanah, MONO, T, TerminalPy, warnaTipe } from './bersama';

type Timbang = { kiri: string; kanan: string; op: string; hasil?: boolean; miring: number };
type Lampu = { label: string; nilai?: boolean; lewat?: boolean };
type Gerbang = { op: 'and' | 'or' | 'not'; a: Lampu; b?: Lampu; hasil?: boolean };
type Cabang = { label: string; hasil?: boolean | null; tujuan: string };
type Rel = { cabang: Cabang[]; bola: { nilai: string; tipe: string }; di: number; masuk?: boolean; judul?: string };
type S = { timbang?: Timbang; gerbang?: Gerbang; rel?: Rel; out: string[]; daftar?: { isi: string[]; cari: string; ketemu?: number } };

function Koin({ v }: { v: boolean }) {
  return (
    <motion.g key={String(v)} initial={{ rotateY: 90, scale: 0.4 }} animate={{ rotateY: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>
      <circle r={34} fill={v ? '#22c55e' : '#f43f5e'} />
      <circle r={28} fill="none" stroke="#fff" strokeOpacity={0.4} strokeWidth={2} />
      <ellipse cx={-10} cy={-14} rx={10} ry={5} fill="#fff" opacity={0.35} />
      <text textAnchor="middle" y={6} fontSize={15} fontWeight={900} fill="#fff" fontFamily={MONO}>{v ? 'True' : 'False'}</text>
    </motion.g>
  );
}

function Timbangan({ t }: { t: Timbang }) {
  const sudut = t.miring * 12;
  return (
    <g transform="translate(270 250)">
      <path d="M-30 150 L30 150 L10 0 L-10 0 Z" fill="#475569" />
      <rect x={-60} y={146} width={120} height={14} rx={7} fill="#334155" />
      <motion.g initial={false} animate={{ rotate: sudut }} transition={{ type: 'spring', stiffness: 60, damping: 9 }}>
        <rect x={-190} y={-6} width={380} height={12} rx={6} fill="#94a3b8" />
        <circle r={12} fill="#cbd5e1" />
        {[-170, 170].map((x, k) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <motion.g initial={false} animate={{ rotate: -sudut }}>
              <line x1={0} y1={0} x2={-40} y2={60} stroke="#94a3b8" strokeWidth={2} />
              <line x1={0} y1={0} x2={40} y2={60} stroke="#94a3b8" strokeWidth={2} />
              <path d="M-52 60 Q0 86 52 60 Z" fill="#64748b" />
              <g transform="translate(0 32)"><Bola r={26} warna={warnaTipe(/"/.test(k ? t.kanan : t.kiri) ? 'str' : 'int')}><text textAnchor="middle" y={6} fontSize={15} fontWeight={900} fill="#15102a" fontFamily={MONO}>{k ? t.kanan : t.kiri}</text></Bola></g>
            </motion.g>
          </g>
        ))}
      </motion.g>
      <g transform="translate(0 -70)">
        <rect x={-44} y={-24} width={88} height={40} rx={14} fill="#1e1b4b" stroke="#a5b4fc" />
        <text textAnchor="middle" y={4} fontSize={20} fontWeight={900} fill="#e0e7ff" fontFamily={MONO}>{t.op}</text>
      </g>
      {t.hasil !== undefined && <g transform="translate(0 -150)"><Koin v={t.hasil} /></g>}
    </g>
  );
}

function LampuG({ l, x, y }: { l: Lampu; x: number; y: number }) {
  const w = l.nilai === undefined ? '#334155' : l.nilai ? '#22c55e' : '#f43f5e';
  return (
    <g transform={`translate(${x} ${y})`} opacity={l.lewat ? 0.4 : 1}>
      <rect x={-90} y={-24} width={180} height={48} rx={16} fill="#111735" stroke={l.lewat ? '#475569' : '#ffffff33'} strokeDasharray={l.lewat ? '5 5' : undefined} />
      <text x={-74} y={6} fontSize={13.5} fontWeight={800} fill="#e8ebf5" fontFamily={MONO}>{l.label}</text>
      <motion.circle cx={66} r={11} initial={false} animate={{ fill: w }} />
      {l.nilai !== undefined && <motion.circle cx={66} r={18} fill={w} initial={{ opacity: 0.6, scale: 0.5 }} animate={{ opacity: 0, scale: 1.6 }} transition={{ duration: 0.8 }} />}
      {l.lewat && <text x={0} y={42} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#fbbf24">tidak dihitung (short-circuit)</text>}
    </g>
  );
}

function GerbangLogika({ g }: { g: Gerbang }) {
  const w = g.hasil === undefined ? '#475569' : g.hasil ? '#22c55e' : '#f43f5e';
  return (
    <g>
      <LampuG l={g.a} x={150} y={g.b ? 150 : 225} />
      {g.b && <LampuG l={g.b} x={150} y={300} />}
      <path d={g.b ? 'M 240 150 C 290 150, 290 210, 330 215 M 240 300 C 290 300, 290 240, 330 235' : 'M 240 225 H 330'} stroke="#64748b" strokeWidth={4} fill="none" />
      <g transform="translate(330 175)">
        {g.op === 'not' ? <path d="M0 0 L0 100 L80 50 Z" fill="#312e81" stroke="#a5b4fc" strokeWidth={2} /> : g.op === 'and' ? <path d="M0 0 H40 A50 50 0 0 1 40 100 H0 Z" fill="#312e81" stroke="#a5b4fc" strokeWidth={2} /> : <path d="M0 0 Q60 0 100 50 Q60 100 0 100 Q30 50 0 0 Z" fill="#312e81" stroke="#a5b4fc" strokeWidth={2} />}
        {g.op === 'not' && <circle cx={88} cy={50} r={8} fill="#312e81" stroke="#a5b4fc" strokeWidth={2} />}
        <text x={g.op === 'not' ? 26 : 38} y={57} textAnchor="middle" fontSize={16} fontWeight={900} fill="#e0e7ff" fontFamily={MONO}>{g.op}</text>
      </g>
      <motion.path d="M 430 225 H 510" stroke={w} strokeWidth={6} fill="none" initial={false} animate={{ stroke: w }} />
      {g.hasil !== undefined && <motion.circle r={6} fill="#fff" initial={{ cx: 430, cy: 225, opacity: 1 }} animate={{ cx: 510, opacity: 0 }} transition={{ duration: 0.6, repeat: 2 }} />}
      <g transform="translate(470 120)">{g.hasil !== undefined && <Koin v={g.hasil} />}</g>
      {g.hasil !== undefined && <g transform="translate(470 225)"><Bola r={30} warna={w} glow><text textAnchor="middle" y={5} fontSize={12} fontWeight={900} fill="#fff" fontFamily={MONO}>hasil</text></Bola></g>}
    </g>
  );
}

const XCEK = (k: number, n: number) => 110 + k * (430 / Math.max(n, 1));
function RelKereta({ r }: { r: Rel }) {
  const n = r.cabang.length;
  const posisi = r.di < 0 ? { x: 40, y: 130 } : r.masuk ? { x: XCEK(r.di, n) + 30, y: 370 } : { x: XCEK(r.di, n), y: 130 };
  return (
    <g>
      {r.judul && <T x={40} y={60} ukuran={11} warna="#94a3b8">{r.judul}</T>}
      <path d={`M 30 130 H ${XCEK(n - 1, n) + 60}`} stroke="#3b4370" strokeWidth={14} strokeLinecap="round" />
      <path d={`M 30 130 H ${XCEK(n - 1, n) + 60}`} stroke="#94a3b8" strokeWidth={2} strokeDasharray="10 8" />
      {r.cabang.map((c, k) => {
        const x = XCEK(k, n);
        const aktif = r.masuk && r.di === k;
        const w = c.hasil === undefined || c.hasil === null ? '#64748b' : c.hasil ? '#22c55e' : '#f43f5e';
        return (
          <g key={k}>
            <motion.path d={`M ${x} 130 L ${x + 30} 370`} stroke={aktif ? '#fbbf24' : '#3b4370'} strokeWidth={12} strokeLinecap="round" initial={false} animate={{ stroke: aktif ? '#fbbf24' : '#3b4370' }} />
            <g transform={`translate(${x} 92)`}>
              <rect x={-50} y={-22} width={100} height={34} rx={11} fill="#111735" stroke={w} strokeWidth={c.hasil === undefined ? 1.2 : 2.5} />
              <text textAnchor="middle" y={0} fontSize={c.label.length > 12 ? 9.5 : 11} fontWeight={800} fill="#e8ebf5" fontFamily={MONO}>{c.label}</text>
              {c.hasil !== undefined && c.hasil !== null && <text x={46} y={-12} textAnchor="end" fontSize={10} fontWeight={900} fill={w}>{c.hasil ? '✓' : '✕'}</text>}
            </g>
            <g transform={`translate(${x + 30} 400)`}>
              <rect x={-50} y={-16} width={100} height={32} rx={10} fill={aktif ? '#78350f' : '#1e293b'} />
              <text textAnchor="middle" y={5} fontSize={11} fontWeight={800} fill={aktif ? '#fde68a' : '#94a3b8'} fontFamily={MONO}>{c.tujuan}</text>
            </g>
          </g>
        );
      })}
      <motion.g initial={false} animate={{ x: posisi.x, y: posisi.y }} transition={{ type: 'spring', stiffness: 60, damping: 13 }}>
        <motion.g animate={{ rotate: [0, 360] }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}>
          <Bola r={20} warna={warnaTipe(r.bola.tipe)} glow />
        </motion.g>
        <text textAnchor="middle" y={5} fontSize={12} fontWeight={900} fill="#15102a" fontFamily={MONO}>{r.bola.nilai}</text>
      </motion.g>
    </g>
  );
}

function Gambar({ s }: { s: S }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <DefPanah />
      {s.timbang && <Timbangan t={s.timbang} />}
      {s.gerbang && <GerbangLogika g={s.gerbang} />}
      {s.rel && <RelKereta r={s.rel} />}
      {s.daftar && (
        <g transform="translate(40 330)">
          {s.daftar.isi.map((v, k) => (
            <g key={k} transform={`translate(${k * 74} 0)`}>
              <motion.rect width={66} height={40} rx={12} initial={false} animate={{ fill: s.daftar!.ketemu === k ? '#15803d' : '#1e293b' }} stroke="#ffffff22" />
              <text x={33} y={26} textAnchor="middle" fontSize={13} fontWeight={800} fill="#e8ebf5" fontFamily={MONO}>{v}</text>
            </g>
          ))}
          <motion.g initial={{ x: -40 }} animate={{ x: s.daftar.ketemu !== undefined ? s.daftar.ketemu * 74 + 33 : s.daftar.isi.length * 74 + 20 }} transition={{ duration: 1.4, ease: 'easeInOut' }}>
            <circle cy={-22} r={14} fill="none" stroke="#fde68a" strokeWidth={4} />
            <line x1={10} y1={-12} x2={22} y2={2} stroke="#fde68a" strokeWidth={5} strokeLinecap="round" />
          </motion.g>
          <T x={0} y={60} ukuran={11} warna="#94a3b8">{`mencari ${s.daftar.cari} dengan in`}</T>
        </g>
      )}
      <foreignObject x={560} y={s.rel ? 150 : 280} width={225} height={140}>
        <TerminalPy baris={s.out} />
      </foreignObject>
    </svg>
  );
}

function skBanding(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Operator perbandingan menimbang dua nilai: `==`, `!=`, `<`, `>`, `<=`, `>=`. Hasilnya selalu **bool**.', s: { timbang: { kiri: '7', kanan: '5', op: '>', miring: 0 }, out: [] } },
    { baris: [1], kata: '`7 > 5` → timbangan miring ke kiri, koin jatuh: **True**.', efek: 'percik', s: { timbang: { kiri: '7', kanan: '5', op: '>', miring: 1, hasil: true }, out: ['True'] } },
    { baris: [2], kata: '`==` membandingkan **nilai**, bukan menyimpan. Satu `=` untuk assignment, dua `==` untuk bertanya "samakah?".', mood: 'mikir', s: { timbang: { kiri: '3', kanan: '3.0', op: '==', miring: 0, hasil: true }, out: ['True', 'True'] } },
    { baris: [3], kata: 'String dibandingkan per huruf (urutan kamus): `"apel" < "jeruk"` True karena a sebelum j. Huruf besar dan kecil dianggap berbeda.', s: { timbang: { kiri: '"apel"', kanan: '"jeruk"', op: '<', miring: -1, hasil: true }, out: ['True', 'True', 'True'] } },
    { baris: [4], kata: 'Python boleh **berantai**: `0 <= nilai <= 100` sama dengan `0 <= nilai and nilai <= 100`.', mood: 'bangga', efek: 'sukses', s: { timbang: { kiri: '0', kanan: '100', op: '≤ 85 ≤', miring: 0, hasil: true }, out: ['True', 'True', 'True', 'True'] } },
  ];
  return { id: 'banding', nama: 'perbandingan & bool', kode: `print(7 > 5)
print(3 == 3.0)
print("apel" < "jeruk")
print(0 <= 85 <= 100)`, langkah: L };
}

function skLogika(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '`and` True hanya bila **kedua** sisi True.', s: { gerbang: { op: 'and', a: { label: 'umur >= 17' }, b: { label: 'punya_sim' } }, out: [] } },
    { baris: [3], kata: 'Sisi kiri dicek: `umur >= 17` → True. Karena kiri True, kanan perlu dicek juga.', s: { gerbang: { op: 'and', a: { label: 'umur >= 17', nilai: true }, b: { label: 'punya_sim' } }, out: [] } },
    { baris: [3], kata: '`punya_sim` False → hasil `and` **False**.', efek: 'percik', s: { gerbang: { op: 'and', a: { label: 'umur >= 17', nilai: true }, b: { label: 'punya_sim', nilai: false }, hasil: false }, out: ['False'] } },
    { baris: [4], kata: '`or` cukup satu True. Di sini kiri sudah True, jadi **kanan tidak dihitung sama sekali** (short-circuit).', mood: 'kaget', efek: 'percik', s: { gerbang: { op: 'or', a: { label: 'hari == "Sabtu"', nilai: true }, b: { label: 'libur_nasional', lewat: true }, hasil: true }, out: ['False', 'True'] } },
    { baris: [5], kata: '`not` membalik: True jadi False, False jadi True.', s: { gerbang: { op: 'not', a: { label: 'hujan', nilai: false }, hasil: true }, out: ['False', 'True', 'True'] } },
    { baris: [6], kata: '`in` memeriksa keanggotaan: apakah `"kopi"` ada di daftar menu? Kaca pembesar menyisir dari kiri.', mood: 'bangga', efek: 'sukses', s: { gerbang: { op: 'not', a: { label: 'hujan', nilai: false }, hasil: true }, daftar: { isi: ['"teh"', '"susu"', '"kopi"', '"jus"'], cari: '"kopi"', ketemu: 2 }, out: ['False', 'True', 'True', 'True'] } },
  ];
  return { id: 'logika', nama: 'and, or, not, in', kode: `umur, punya_sim = 18, False
hari, hujan = "Sabtu", False
print(umur >= 17 and punya_sim)
print(hari == "Sabtu" or libur_nasional)  # kanan tidak dievaluasi
print(not hujan)
print("kopi" in ["teh", "susu", "kopi", "jus"])`, langkah: L };
}

function skIf(): Skenario<S> {
  const cab = (h: (boolean | null | undefined)[]): Cabang[] => [
    { label: 'nilai >= 85', hasil: h[0], tujuan: '"A"' }, { label: 'nilai >= 70', hasil: h[1], tujuan: '"B"' }, { label: 'nilai >= 55', hasil: h[2], tujuan: '"C"' }, { label: 'else', hasil: h[3], tujuan: '"D"' },
  ];
  const b = { nilai: '72', tipe: 'int' };
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Bola nilai 72 berangkat di rel. Setiap pos adalah satu kondisi: `if`, lalu `elif`, terakhir `else`.', s: { rel: { cabang: cab([]), bola: b, di: -1 }, out: [] } },
    { baris: [2], kata: 'Pos `if nilai >= 85`: 72 tidak memenuhi → False, bola lanjut lurus.', mood: 'mikir', s: { rel: { cabang: cab([false]), bola: b, di: 0 }, out: [] } },
    { baris: [4], kata: 'Pos `elif nilai >= 70`: **True!** Wesel berbelok.', efek: 'percik', s: { rel: { cabang: cab([false, true]), bola: b, di: 1 }, out: [] } },
    { baris: [5], kata: 'Bola masuk cabang B dan menjalankan body-nya. **Pos berikutnya tidak dicek sama sekali**: hanya satu cabang yang jalan.', mood: 'bangga', efek: 'sukses', s: { rel: { cabang: cab([false, true, null, null]), bola: b, di: 1, masuk: true }, out: ['B'] } },
    { baris: [8, 9], kata: 'Karena itu urutan penting: taruh syarat paling ketat di atas. Bila `>= 55` ditaruh pertama, nilai 90 pun akan dapat C. `else` menangkap semua sisanya.', mood: 'jelas', s: { rel: { cabang: cab([]), bola: { nilai: '40', tipe: 'int' }, di: 3, masuk: true }, out: ['B'] } },
  ];
  return { id: 'if', nama: 'if, elif, else', kode: `nilai = 72
if nilai >= 85:
    huruf = "A"
elif nilai >= 70:
    huruf = "B"
elif nilai >= 55:
    huruf = "C"
else:
    huruf = "D"
print(huruf)`, langkah: L };
}

function skEkspresi(): Skenario<S> {
  const cab = (h: (boolean | null | undefined)[]): Cabang[] => [
    { label: 'not data', hasil: h[0], tujuan: 'return 0' }, { label: 'min(data) < 0', hasil: h[1], tujuan: 'raise' }, { label: '(lanjut)', hasil: h[2], tujuan: 'hitung' },
  ];
  const L: Langkah<S>[] = [
    { baris: [1], kata: '*Conditional expression* memilih nilai dalam satu baris: `A if syarat else B`.', s: { timbang: { kiri: '8', kanan: '2', op: '% 2 ==', miring: 0, hasil: true }, out: [] } },
    { baris: [1, 2], kata: '`8 % 2 == 0` True → yang dipakai sisi kiri, `"genap"`.', efek: 'percik', s: { timbang: { kiri: '8', kanan: '0', op: '% 2 ==', miring: 0, hasil: true }, out: ['genap'] } },
    { baris: [4, 5, 6], kata: '**Guard clause**: kasus yang tidak valid ditolak di awal dengan `return` cepat. Kode utama tidak perlu bersarang dalam banyak `if`.', mood: 'mikir', s: { rel: { judul: 'guard clause: keluar lebih awal', cabang: cab([]), bola: { nilai: '[]', tipe: 'list' }, di: -1 }, out: ['genap'] } },
    { baris: [5, 6], kata: 'Data kosong? Langsung keluar lewat pintu pertama.', efek: 'percik', s: { rel: { judul: 'guard clause: keluar lebih awal', cabang: cab([true]), bola: { nilai: '[]', tipe: 'list' }, di: 0, masuk: true }, out: ['genap', '0'] } },
    { baris: [9], kata: 'Data normal melewati semua penjaga dan sampai di bagian utama. Struktur ini lebih **datar** dan mudah dibaca.', mood: 'bangga', efek: 'sukses', s: { rel: { judul: 'guard clause: keluar lebih awal', cabang: cab([false, false, true]), bola: { nilai: '[3,4]', tipe: 'list' }, di: 2, masuk: true }, out: ['genap', '0', '3.5'] } },
  ];
  return { id: 'ekspresi', nama: 'ekspresi & guard', kode: `jenis = "genap" if 8 % 2 == 0 else "ganjil"
print(jenis)

def rata(data):
    if not data:
        return 0
    if min(data) < 0:
        raise ValueError("ada angka negatif")
    return sum(data) / len(data)`, langkah: L };
}

function skMatch(): Skenario<S> {
  const cab = (h: (boolean | null | undefined)[]): Cabang[] => [
    { label: '"GET"', hasil: h[0], tujuan: 'ambil' }, { label: '"POST" | "PUT"', hasil: h[1], tujuan: 'simpan' }, { label: '"DELETE"', hasil: h[2], tujuan: 'hapus' }, { label: '_', hasil: h[3], tujuan: 'tidak dikenal' },
  ];
  const b = { nilai: '"PUT"', tipe: 'str' };
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '`match` mencocokkan satu nilai dengan beberapa **pattern** berurutan, seperti mesin sortir paket.', s: { rel: { cabang: cab([]), bola: b, di: -1 }, out: [] } },
    { baris: [3], kata: '`case "GET"` tidak cocok.', mood: 'mikir', s: { rel: { cabang: cab([false]), bola: b, di: 0 }, out: [] } },
    { baris: [5, 6], kata: '`case "POST" | "PUT"`: tanda `|` berarti "atau". `"PUT"` cocok!', efek: 'percik', s: { rel: { cabang: cab([false, true]), bola: b, di: 1, masuk: true }, out: ['simpan'] } },
    { baris: [9, 10], kata: '`case _` adalah wildcard: cocok dengan apa saja, jadi selalu ditaruh **paling akhir** sebagai cadangan.', mood: 'bangga', efek: 'sukses', s: { rel: { cabang: cab([false, false, false, true]), bola: { nilai: '"PATCH"', tipe: 'str' }, di: 3, masuk: true }, out: ['simpan', 'tidak dikenal'] } },
  ];
  return { id: 'match', nama: 'match / case', kode: `metode = "PUT"
match metode:
    case "GET":
        print("ambil")
    case "POST" | "PUT":
        print("simpan")
    case "DELETE":
        print("hapus")
    case _:
        print("tidak dikenal")`, langkah: L };
}

const DAFTAR = [skBanding(), skLogika(), skIf(), skEkspresi(), skMatch()];

export default function Kondisi({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py judul="Persimpangan keputusan" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
