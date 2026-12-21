/** Visual EDA: profil dataset sebagai kartu kolom, winsorizing (titik ekstrem ditarik ke pagar persentil),
 * heatmap korelasi + scatter, transformasi log & one-hot encoding, agregasi per wilayah (peta choropleth),
 * binning dan uji statistik (dua distribusi + p-value lewat permutasi). */
import { motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { MONO, T, TerminalPy } from './bersama';

type Kolom = { nama: string; tipe: string; hilang: number; unik: number; ringkas: string; st?: 'buruk' | 'baik' };
type S = {
  profil?: Kolom[];
  titik?: { v: number[]; batas?: [number, number]; potong?: boolean; skala?: 'log' };
  heat?: { nama: string[]; r: number[][]; sorot?: [number, number] };
  sebar?: { xy: [number, number][]; r: string };
  onehot?: { nilai: string[]; pecah: boolean };
  peta?: { wilayah: { n: string; v?: number; d: string }[]; judul: string };
  bin?: { v: number[]; tepi: number[]; label: string[]; masuk: boolean };
  uji?: { a: number[]; b: number[]; acak?: boolean; p?: string; beda?: number };
  out: string[];
};

function Profil({ k }: { k: Kolom[] }) {
  return (
    <g transform="translate(30 50)">
      {k.map((c, j) => (
        <motion.g key={c.nama} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: j * 0.08 }}>
          <g transform={`translate(${(j % 4) * 130} ${Math.floor(j / 4) * 160})`}>
            <rect width={120} height={148} rx={16} fill="#111735" stroke={c.st === 'buruk' ? '#f43f5e' : c.st === 'baik' ? '#22c55e' : '#ffffff22'} strokeWidth={c.st ? 2.5 : 1} />
            <text x={12} y={24} fontSize={13} fontWeight={900} fill="#fff" fontFamily={MONO}>{c.nama}</text>
            <rect x={12} y={32} width={c.tipe.length * 7.5 + 12} height={18} rx={9} fill="#1e3a8a" />
            <text x={18} y={45} fontSize={10.5} fontWeight={800} fill="#bfdbfe" fontFamily={MONO}>{c.tipe}</text>
            <text x={12} y={72} fontSize={10} fontWeight={700} fill="#94a3b8">hilang</text>
            <rect x={12} y={77} width={96} height={8} rx={4} fill="#1e293b" />
            <motion.rect x={12} y={77} height={8} rx={4} fill={c.hilang > 20 ? '#f43f5e' : c.hilang > 0 ? '#fbbf24' : '#22c55e'} initial={{ width: 0 }} animate={{ width: Math.max(3, c.hilang * 0.96) }} transition={{ delay: 0.3 + j * 0.08 }} />
            <text x={108} y={72} textAnchor="end" fontSize={10} fontWeight={900} fill="#e2e8f0" fontFamily={MONO}>{c.hilang}%</text>
            <text x={12} y={106} fontSize={10} fontWeight={700} fill="#94a3b8">unik <tspan fontWeight={900} fill="#e2e8f0" fontFamily={MONO}>{c.unik}</tspan></text>
            <text x={12} y={130} fontSize={10.5} fontWeight={800} fill="#a7f3d0" fontFamily={MONO}>{c.ringkas}</text>
          </g>
        </motion.g>
      ))}
    </g>
  );
}

function Titik({ t }: { t: NonNullable<S['titik']> }) {
  const tr = (v: number) => (t.skala === 'log' ? Math.log10(v) : v);
  const vs = t.v.map(tr);
  const min = Math.min(...vs), max = Math.max(...vs);
  const X = (v: number) => 50 + ((tr(v) - min) / (max - min || 1)) * 460;
  const bin = new Map<number, number>();
  return (
    <g>
      <line x1={40} y1={330} x2={520} y2={330} stroke="#475569" strokeWidth={2} />
      {t.v.map((v, k) => {
        const vv = t.potong && t.batas ? Math.min(Math.max(v, t.batas[0]), t.batas[1]) : v;
        const kunci = Math.round(X(vv) / 14);
        const n = bin.get(kunci) ?? 0; bin.set(kunci, n + 1);
        const ditarik = t.potong && vv !== v;
        return (
          <motion.circle key={k} r={6} initial={false} animate={{ cx: X(vv), cy: 318 - n * 13, fill: ditarik ? '#fbbf24' : '#22d3ee' }} transition={{ type: 'spring', stiffness: 60, damping: 12, delay: ditarik ? 0.3 : 0 }} stroke="#0b0e1c" strokeWidth={1.2} />
        );
      })}
      {t.batas && t.batas.map((b, k) => (
        <motion.g key={k} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <line x1={X(b)} y1={120} x2={X(b)} y2={340} stroke="#f59e0b" strokeWidth={3} strokeDasharray="6 5" />
          <text x={X(b)} y={110} textAnchor="middle" fontSize={11} fontWeight={900} fill="#fbbf24" fontFamily={MONO}>{k ? 'p99' : 'p1'} = {b}</text>
        </motion.g>
      ))}
      <T x={40} y={360} ukuran={10} warna="#94a3b8">{t.skala === 'log' ? 'skala log10' : 'nilai asli'}</T>
    </g>
  );
}

function Heat({ h }: { h: NonNullable<S['heat']> }) {
  const uk = 54;
  return (
    <g transform="translate(84 70)">
      {h.nama.map((n, j) => (
        <g key={n}>
          <text x={-10} y={j * uk + uk / 2 + 4} textAnchor="end" fontSize={11} fontWeight={800} fill="#cbd5e1" fontFamily={MONO}>{n}</text>
          <text x={j * uk + uk / 2} y={-8} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#cbd5e1" fontFamily={MONO}>{n.slice(0, 6)}</text>
        </g>
      ))}
      {h.r.map((baris, i) => baris.map((v, j) => {
        const on = h.sorot && ((h.sorot[0] === i && h.sorot[1] === j) || (h.sorot[0] === j && h.sorot[1] === i));
        return (
          <motion.g key={`${i}-${j}`} initial={{ scale: 0 }} animate={{ scale: on ? 1.08 : 1 }} transition={{ delay: (i + j) * 0.04 }} style={{ originX: `${j * uk + uk / 2}px`, originY: `${i * uk + uk / 2}px` }}>
            <rect x={j * uk} y={i * uk} width={uk - 4} height={uk - 4} rx={8} fill={v >= 0 ? `rgba(244,63,94,${Math.abs(v)})` : `rgba(59,130,246,${Math.abs(v)})`} stroke={on ? '#fde68a' : '#ffffff14'} strokeWidth={on ? 3 : 1} />
            <text x={j * uk + uk / 2 - 2} y={i * uk + uk / 2 + 3} textAnchor="middle" fontSize={12} fontWeight={900} fill="#fff" fontFamily={MONO}>{v.toFixed(2)}</text>
          </motion.g>
        );
      }))}
    </g>
  );
}

function Sebar({ s }: { s: NonNullable<S['sebar']> }) {
  return (
    <g transform="translate(330 70)">
      <rect width={200} height={200} rx={14} fill="#0f172a" stroke="#ffffff1a" />
      {s.xy.map(([x, y], k) => <motion.circle key={k} r={4.5} fill="#f472b6" initial={{ cx: 100, cy: 100, opacity: 0 }} animate={{ cx: 10 + x * 180, cy: 190 - y * 180, opacity: 0.85 }} transition={{ delay: k * 0.01 }} />)}
      <text x={100} y={222} textAnchor="middle" fontSize={11} fontWeight={900} fill="#f9a8d4" fontFamily={MONO}>r = {s.r}</text>
    </g>
  );
}

function OneHot({ o }: { o: NonNullable<S['onehot']> }) {
  const kat = [...new Set(o.nilai)];
  return (
    <g transform="translate(40 80)">
      <text y={-38} fontSize={12} fontWeight={900} fill="#bef264" fontFamily={MONO}>{o.pecah ? 'pd.get_dummies(df["jenis"])' : 'jenis'}</text>
      {o.nilai.map((v, r) => (
        <g key={r} transform={`translate(0 ${r * 36})`}>
          <rect width={110} height={30} rx={8} fill="#141a38" opacity={o.pecah ? 0.35 : 1} />
          <text x={55} y={20} textAnchor="middle" fontSize={12} fontWeight={800} fill="#e2e8f0" fontFamily={MONO}>{v}</text>
          {o.pecah && kat.map((k, j) => (
            <motion.g key={k} initial={{ x: 0, opacity: 0 }} animate={{ x: 130 + j * 96, opacity: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 13, delay: r * 0.05 + j * 0.08 }}>
              <rect width={88} height={30} rx={8} fill={k === v ? '#15803d' : '#1e293b'} />
              <text x={44} y={20} textAnchor="middle" fontSize={13} fontWeight={900} fill={k === v ? '#dcfce7' : '#64748b'} fontFamily={MONO}>{k === v ? 1 : 0}</text>
            </motion.g>
          ))}
        </g>
      ))}
      {o.pecah && kat.map((k, j) => <text key={k} x={130 + j * 96 + 44} y={-14} textAnchor="middle" fontSize={11} fontWeight={900} fill="#86efac" fontFamily={MONO}>{k}</text>)}
    </g>
  );
}

function Peta({ p }: { p: NonNullable<S['peta']> }) {
  const vals = p.wilayah.map((w) => w.v).filter((v): v is number => v !== undefined);
  const min = Math.min(...vals), max = Math.max(...vals);
  const warna = (v?: number) => (v === undefined ? '#1e293b' : `hsl(${25 - ((v - min) / (max - min || 1)) * 25} 85% ${62 - ((v - min) / (max - min || 1)) * 28}%)`);
  return (
    <g>
      <T x={40} y={46} ukuran={12} warna="#fde68a">{p.judul}</T>
      <ellipse cx={270} cy={240} rx={240} ry={170} fill="#0c4a6e" opacity={0.35} />
      {p.wilayah.map((w, k) => (
        <motion.g key={w.n} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: k * 0.07 }}>
          <motion.path d={w.d} initial={false} animate={{ fill: warna(w.v) }} stroke="#0b0e1c" strokeWidth={3} strokeLinejoin="round" transition={{ duration: 0.8, delay: k * 0.1 }} />
        </motion.g>
      ))}
      {p.wilayah.map((w) => {
        const m = w.d.match(/M\s*([\d.]+)\s+([\d.]+)/);
        const cx = Number(m?.[1] ?? 0) + 46, cy = Number(m?.[2] ?? 0) + 36;
        return (
          <g key={`l-${w.n}`}>
            <text x={cx} y={cy} textAnchor="middle" fontSize={11} fontWeight={900} fill="#0b0e1c">{w.n}</text>
            {w.v !== undefined && <motion.text key={w.v} x={cx} y={cy + 16} textAnchor="middle" fontSize={12} fontWeight={900} fill="#0b0e1c" fontFamily={MONO} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{w.v}%</motion.text>}
          </g>
        );
      })}
    </g>
  );
}

function Bin({ b }: { b: NonNullable<S['bin']> }) {
  const min = b.tepi[0]!, max = b.tepi[b.tepi.length - 1]!;
  const X = (v: number) => 50 + ((v - min) / (max - min)) * 460;
  const isi = b.label.map(() => 0);
  return (
    <g>
      {b.label.map((l, k) => (
        <g key={l}>
          <rect x={X(b.tepi[k]!) + 3} y={250} width={X(b.tepi[k + 1]!) - X(b.tepi[k]!) - 6} height={90} rx={12} fill="#1e293b" stroke={['#38bdf8', '#a3e635', '#fbbf24', '#f43f5e'][k % 4]} strokeWidth={2} />
          <text x={(X(b.tepi[k]!) + X(b.tepi[k + 1]!)) / 2} y={366} textAnchor="middle" fontSize={11.5} fontWeight={900} fill="#e2e8f0">{l}</text>
          <text x={X(b.tepi[k]!)} y={386} textAnchor="middle" fontSize={10} fontWeight={800} fill="#94a3b8" fontFamily={MONO}>{b.tepi[k]}</text>
        </g>
      ))}
      <text x={X(max)} y={386} textAnchor="middle" fontSize={10} fontWeight={800} fill="#94a3b8" fontFamily={MONO}>{max}</text>
      {b.v.map((v, k) => {
        const bin = b.tepi.findIndex((t, j) => j < b.tepi.length - 1 && v >= t && v < b.tepi[j + 1]!);
        const n = isi[bin]!++;
        return (
          <motion.g key={k} initial={false} animate={b.masuk ? { x: X(v), y: 330 - n * 16 } : { x: 60 + (k % 12) * 40, y: 90 + Math.floor(k / 12) * 40 }} transition={{ type: 'spring', stiffness: 70, damping: 12, delay: b.masuk ? k * 0.04 : 0 }}>
            <circle r={13} fill={['#38bdf8', '#a3e635', '#fbbf24', '#f43f5e'][bin % 4]} />
            <text textAnchor="middle" y={4} fontSize={10} fontWeight={900} fill="#0b0e1c" fontFamily={MONO}>{v}</text>
          </motion.g>
        );
      })}
    </g>
  );
}

function Uji({ u }: { u: NonNullable<S['uji']> }) {
  const X = (v: number) => 60 + ((v - 40) / 60) * 440;
  const semua = [...u.a, ...u.b];
  const urut = u.acak ? [...semua].sort((p, q) => ((p * 7919) % 13) - ((q * 7919) % 13)) : semua;
  const rata = (xs: number[]) => xs.reduce((p, c) => p + c, 0) / xs.length;
  return (
    <g>
      {['kelas A', 'kelas B'].map((n, g) => (
        <g key={n}>
          <rect x={40} y={90 + g * 130} width={490} height={100} rx={16} fill="#0f172a" stroke={g ? '#f472b6' : '#38bdf8'} strokeOpacity={0.5} />
          <text x={52} y={110 + g * 130} fontSize={11} fontWeight={900} fill={g ? '#f9a8d4' : '#7dd3fc'}>{u.acak ? `acak ${g + 1}` : n}</text>
        </g>
      ))}
      {urut.map((v, k) => {
        const g = k < u.a.length ? 0 : 1;
        return <motion.circle key={`${v}-${semua.indexOf(v)}-${k}`} r={7} initial={false} animate={{ cx: X(v), cy: 140 + g * 130 + ((k * 37) % 30) - 15, fill: semua.indexOf(v) < u.a.length ? '#38bdf8' : '#f472b6' }} transition={{ type: 'spring', stiffness: 60, damping: 11, delay: (k % 10) * 0.03 }} />;
      })}
      {!u.acak && [u.a, u.b].map((xs, g) => (
        <motion.line key={g} x1={X(rata(xs))} x2={X(rata(xs))} y1={95 + g * 130} y2={185 + g * 130} stroke="#fde68a" strokeWidth={3} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
      ))}
      {u.beda !== undefined && <T x={540} y={190} ukuran={12} warna="#fde68a" mono>Δ = {u.beda}</T>}
      {u.p && <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}><rect x={330} y={380} width={200} height={40} rx={14} fill="#14532d" stroke="#4ade80" /><text x={430} y={406} textAnchor="middle" fontSize={15} fontWeight={900} fill="#dcfce7" fontFamily={MONO}>p = {u.p}</text></motion.g>}
    </g>
  );
}

function Gambar({ s }: { s: S }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      {s.profil && <Profil k={s.profil} />}
      {s.titik && <Titik t={s.titik} />}
      {s.heat && <Heat h={s.heat} />}
      {s.sebar && <Sebar s={s.sebar} />}
      {s.onehot && <OneHot o={s.onehot} />}
      {s.peta && <Peta p={s.peta} />}
      {s.bin && <Bin b={s.bin} />}
      {s.uji && <Uji u={s.uji} />}
      <foreignObject x={560} y={s.profil ? 20 : 290} width={225} height={150}>
        <TerminalPy baris={s.out} />
      </foreignObject>
    </svg>
  );
}

function skProfil(): Skenario<S> {
  const k: Kolom[] = [
    { nama: 'id', tipe: 'int64', hilang: 0, unik: 500, ringkas: '1 … 500' }, { nama: 'umur', tipe: 'float64', hilang: 4, unik: 61, ringkas: '17 … 240' },
    { nama: 'kota', tipe: 'object', hilang: 0, unik: 9, ringkas: 'Medan (31%)' }, { nama: 'gaji', tipe: 'object', hilang: 12, unik: 410, ringkas: '"4.500.000"' },
    { nama: 'tgl', tipe: 'object', hilang: 0, unik: 365, ringkas: '"2024-01-03"' }, { nama: 'catatan', tipe: 'object', hilang: 78, unik: 52, ringkas: '…' },
  ];
  const L: Langkah<S>[] = [
    { baris: [1, 2, 3, 4, 5, 6], kata: 'Langkah pertama EDA: **profil** satu tabel per kolom (type, persen hilang, jumlah unik, contoh nilai). Satu pandangan, banyak masalah terlihat.', s: { profil: k, out: [] } },
    { baris: [3], kata: '`umur` maksimum 240: mustahil. Tandai untuk dicek.', mood: 'kaget', siapa: 'cek', s: { profil: k.map((c) => (c.nama === 'umur' ? { ...c, st: 'buruk' } : c)), out: ['umur max 240?'] } },
    { baris: [2], kata: '`gaji` dan `tgl` bertipe `object` (teks), padahal seharusnya angka dan tanggal. Perlu dibersihkan dan dikonversi.', mood: 'mikir', s: { profil: k.map((c) => (c.nama === 'gaji' || c.nama === 'tgl' ? { ...c, st: 'buruk' } : c)), out: ['umur max 240?', 'gaji, tgl salah type'] } },
    { baris: [4], kata: '`catatan` hilang 78%: hampir tidak berguna untuk model. `id` unik 100%: bukan feature, hanya penanda.', mood: 'jelas', s: { profil: k.map((c) => (c.nama === 'catatan' || c.nama === 'id' ? { ...c, st: 'buruk' } : c.nama === 'kota' ? { ...c, st: 'baik' } : c)), out: ['umur max 240?', 'gaji, tgl salah type', 'buang: id, catatan'] } },
  ];
  return { id: 'profil', nama: 'profil dataset', kode: `profil = pd.DataFrame({
    "tipe": df.dtypes.astype(str),
    "hilang_%": df.isna().mean().mul(100).round(1),
    "unik": df.nunique(),
    "contoh": df.iloc[0],
})`, langkah: L };
}

function skWinsor(): Skenario<S> {
  const v = [12, 15, 17, 18, 18, 20, 21, 22, 22, 23, 24, 25, 26, 27, 29, 31, 33, 2, 58, 64];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Distribusi dengan beberapa nilai ekstrem di kedua ujung. Menghapusnya membuang baris; **winsorizing** memotongnya ke batas.', s: { titik: { v }, out: [] } },
    { baris: [1], kata: 'Batas = persentil ke-1 dan ke-99 (di contoh ini dibulatkan 10 dan 40).', mood: 'mikir', s: { titik: { v, batas: [10, 40] }, out: ['p1=10 p99=40'] } },
    { baris: [2], kata: '`clip(bawah, atas)`: titik di luar pagar **ditarik** ke pagar. Jumlah baris tetap, pengaruh ekstrem melemah.', efek: 'percik', s: { titik: { v, batas: [10, 40], potong: true }, out: ['p1=10 p99=40', '3 nilai dipotong'] } },
    { baris: [3], kata: 'Hitung batas dari data **latih** saja lalu terapkan ke data uji: kalau dihitung dari semua data, informasi uji bocor ke model.', mood: 'jelas', siapa: 'cek', s: { titik: { v, batas: [10, 40], potong: true }, out: ['p1=10 p99=40', '3 nilai dipotong'] } },
  ];
  return { id: 'winsor', nama: 'winsorizing', kode: `bawah, atas = latih["x"].quantile([0.01, 0.99])
latih["x"] = latih["x"].clip(bawah, atas)
uji["x"] = uji["x"].clip(bawah, atas)`, langkah: L };
}

function skKorelasi(): Skenario<S> {
  const nama = ['luas', 'kamar', 'umur', 'harga'];
  const r = [[1, 0.92, -0.1, 0.81], [0.92, 1, -0.05, 0.76], [-0.1, -0.05, 1, -0.38], [0.81, 0.76, -0.38, 1]];
  const xy = (k: number): [number, number][] => Array.from({ length: 40 }, (_, i) => { const x = ((i * 37) % 40) / 40; const e = (((i * 53) % 17) / 17 - 0.5) * (1 - k); return [x, Math.min(1, Math.max(0, x * k + 0.5 * (1 - k) + e))]; });
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Matriks korelasi Pearson: merah = naik bersama, biru = berlawanan, pucat = hampir tak berhubungan.', s: { heat: { nama, r }, out: [] } },
    { baris: [2], kata: '`luas` dan `harga` r = 0.81: feature yang kuat untuk target. Scatter-nya rapat mengikuti garis.', efek: 'percik', s: { heat: { nama, r, sorot: [0, 3] }, sebar: { xy: xy(0.85), r: '0.81' }, out: ['luas     0.81', 'kamar    0.76', 'umur    -0.38'] } },
    { baris: [3], kata: '`luas` dan `kamar` r = 0.92: dua feature hampir **redundan** (membawa informasi yang sama). Untuk model linear, cukup pakai salah satu.', mood: 'mikir', s: { heat: { nama, r, sorot: [0, 1] }, sebar: { xy: xy(0.95), r: '0.92' }, out: ['luas     0.81', 'kamar    0.76', 'umur    -0.38', 'redundan: luas~kamar'] } },
    { baris: [1], kata: 'Ingat: r hanya mengukur hubungan **garis lurus**, dan korelasi bukan sebab-akibat. Selalu lihat scatter-nya juga.', mood: 'jelas', siapa: 'cek', s: { heat: { nama, r, sorot: [2, 3] }, sebar: { xy: xy(0.4), r: '-0.38' }, out: ['luas     0.81', 'kamar    0.76', 'umur    -0.38', 'redundan: luas~kamar'] } },
  ];
  return { id: 'korelasi', nama: 'korelasi & redundansi', kode: `r = df[["luas", "kamar", "umur", "harga"]].corr()
print(r["harga"].drop("harga").sort_values(ascending=False))
redundan = (r.abs() > 0.9) & (r.abs() < 1)`, langkah: L };
}

function skEncoding(): Skenario<S> {
  const gaji = [3, 4, 4, 5, 5, 6, 6, 7, 8, 9, 11, 14, 20, 35, 80];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Pendapatan biasanya **condong kanan**: banyak yang kecil, sedikit yang sangat besar. Titik-titik menumpuk di kiri.', s: { titik: { v: gaji }, out: ['skew = 2.64'] } },
    { baris: [1], kata: '`np.log1p` menarik ujung panjang ke dalam: distribusi jadi lebih simetris, cocok untuk model linear.', efek: 'percik', s: { titik: { v: gaji, skala: 'log' }, out: ['skew = 2.64', 'skew log = 1.25'] } },
    { baris: [2], kata: 'Kolom kategori tidak bisa langsung dihitung model.', mood: 'mikir', s: { onehot: { nilai: ['mobil', 'motor', 'bus', 'motor', 'mobil'], pecah: false }, out: ['skew = 2.64', 'skew log = 1.25'] } },
    { baris: [2], kata: '**One-hot encoding**: setiap kategori jadi kolom 0/1 sendiri. Tidak ada urutan palsu seperti "bus=1 < mobil=2".', mood: 'bangga', efek: 'sukses', s: { onehot: { nilai: ['mobil', 'motor', 'bus', 'motor', 'mobil'], pecah: true }, out: ['skew = 2.64', 'skew log = 1.25', '3 kolom baru'] } },
  ];
  return { id: 'encoding', nama: 'transformasi & encoding', kode: `df["log_gaji"] = np.log1p(df["gaji"])
dummy = pd.get_dummies(df["jenis"], prefix="jenis")`, langkah: L };
}

const WIL = [
  { n: 'A', d: 'M 70 110 L 200 95 L 230 180 L 150 230 L 80 200 Z' }, { n: 'B', d: 'M 200 95 L 330 110 L 350 190 L 230 180 Z' },
  { n: 'C', d: 'M 330 110 L 470 140 L 460 240 L 350 190 Z' }, { n: 'D', d: 'M 150 230 L 230 180 L 350 190 L 330 300 L 190 320 Z' },
  { n: 'E', d: 'M 350 190 L 460 240 L 440 360 L 330 300 Z' },
];
function skWilayah(): Skenario<S> {
  const v = [14.2, 9.8, 21.5, 17.1, 26.3];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Data rumah tangga ribuan baris, masing-masing punya kode wilayah. Peta masih kosong.', s: { peta: { wilayah: WIL, judul: 'persentase miskin per kecamatan' }, out: [] } },
    { baris: [1, 2, 3, 4], kata: '`groupby("kecamatan")` + `agg(miskin=("miskin", "mean"))`: ribuan baris diringkas menjadi satu angka per wilayah, lalu peta diwarnai (*poverty mapping*).', efek: 'percik', s: { peta: { wilayah: WIL.map((w, k) => ({ ...w, v: v[k] })), judul: 'persentase miskin per kecamatan' }, out: ['E  26.3', 'C  21.5', 'D  17.1'] } },
    { baris: [5], kata: 'Selalu sertakan **jumlah sampel** per wilayah: persentase dari 8 rumah tangga jauh lebih tidak pasti daripada dari 800.', mood: 'mikir', siapa: 'cek', s: { peta: { wilayah: WIL.map((w, k) => ({ ...w, v: v[k] })), judul: 'persentase miskin per kecamatan' }, out: ['E  26.3  n=812', 'C  21.5  n=640', 'D  17.1  n=8 (!)'] } },
  ];
  return { id: 'wilayah', nama: 'agregasi per wilayah', kode: `peta = (df.groupby("kecamatan")
          .agg(miskin=("miskin", "mean"), n=("miskin", "size"))
          .mul({"miskin": 100, "n": 1})
          .sort_values("miskin", ascending=False))
peta = peta[peta["n"] >= 30]`, langkah: L };
}

function skUji(): Skenario<S> {
  const v = [5, 9, 14, 18, 23, 27, 31, 36, 41, 44, 48, 52, 57, 63, 68, 72, 77, 85, 91, 96];
  const a = [62, 68, 71, 74, 66, 79, 70, 73, 65, 77], b = [71, 82, 76, 88, 79, 84, 75, 90, 81, 86];
  const L: Langkah<S>[] = [
    { baris: [1], kata: '**Binning**: angka kontinu dikelompokkan ke rentang. Umur 20 orang masih berupa titik lepas.', s: { bin: { v, tepi: [0, 25, 50, 75, 100], label: ['anak-muda', 'dewasa', 'paruh baya', 'lansia'], masuk: false }, out: [] } },
    { baris: [1], kata: '`pd.cut` memasukkan setiap titik ke rentangnya. Hasilnya kolom kategori yang mudah diringkas.', efek: 'percik', s: { bin: { v, tepi: [0, 25, 50, 75, 100], label: ['anak-muda', 'dewasa', 'paruh baya', 'lansia'], masuk: true }, out: ['dewasa      6', 'paruh baya  5'] } },
    { baris: [3], kata: '**Uji statistik**: skor kelas B rata-rata 10.7 poin lebih tinggi. Kebetulan atau sungguhan?', mood: 'mikir', s: { uji: { a, b, beda: 10.7 }, out: [] } },
    { baris: [4, 5], kata: 'Uji permutasi: label kelas **diacak** ribuan kali. Seberapa sering selisih acak sebesar 10.7 muncul?', mood: 'kaget', s: { uji: { a, b, acak: true, beda: 1.4 }, out: ['acak: Δ=1.4', 'acak: Δ=-2.0', 'acak: Δ=0.6'] } },
    { baris: [6], kata: 'Hampir tidak pernah: p ≈ 0.0006. Selisihnya sulit dijelaskan oleh kebetulan. p kecil bukan berarti efeknya **besar**: laporkan juga ukuran selisihnya.', mood: 'bangga', efek: 'sukses', s: { uji: { a, b, beda: 10.7, p: '0.0006' }, out: ['t = -4.17', 'p = 0.0006'] } },
  ];
  return { id: 'uji', nama: 'binning & uji statistik', kode: `df["kelompok"] = pd.cut(df["umur"], bins=[0, 25, 50, 75, 100])

selisih = b.mean() - a.mean()
semua = np.concatenate([a, b])
acak = [rng.permutation(semua) for _ in range(5000)]
p = np.mean([abs(x[10:].mean() - x[:10].mean()) >= selisih for x in acak])`, langkah: L };
}

const DAFTAR = [skProfil(), skWinsor(), skKorelasi(), skEncoding(), skWilayah(), skUji()];

export default function Eda({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py judul="Detektif data (EDA)" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
