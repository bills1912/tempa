/** Visual pandas: DataFrame sebagai tabel yang barisnya bisa bergerak. Filter memudarkan baris, sort menukar posisi,
 * groupby menerbangkan baris ke kelompok berwarna lalu meringkasnya (split-apply-combine), merge menyambungkan baris
 * dengan key yang sama, missing value tampil sebagai lubang yang diisi, deret waktu di-resample, melt/pivot mengubah
 * bentuk lebar ↔ panjang, dan .str membersihkan teks. */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { DefPanah, MONO, T, TerminalPy } from './bersama';

type Baris = { id: string; sel: string[]; st?: 'pilih' | 'redup' | 'baru' | 'nan' | 'isi'; warna?: string };
type Tabel = { id: string; x: number; y: number; kolom: string[]; lebar?: number[]; baris: Baris[]; judul?: string; sorotKolom?: number };
type S = {
  tabel: Tabel[]; garis?: { a: [string, string]; b: [string, string] }[];
  grafik?: { titik: number[]; batang?: number[]; rata?: number[]; label: string[] };
  out: string[];
};

const TINGGI = 30;
function TabelDF({ t }: { t: Tabel }) {
  const lebar = t.lebar ?? t.kolom.map(() => 84);
  const total = lebar.reduce((a, b) => a + b, 0);
  const xs = lebar.map((_, k) => lebar.slice(0, k).reduce((a, b) => a + b, 0));
  return (
    <motion.g initial={{ x: t.x, y: t.y, opacity: 0 }} animate={{ x: t.x, y: t.y, opacity: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 15 }}>
      {t.judul && <text y={-12} fontSize={12} fontWeight={900} fill="#bef264" fontFamily={MONO}>{t.judul}</text>}
      <rect width={total} height={TINGGI} rx={10} fill="#365314" />
      {t.kolom.map((k, j) => (
        <g key={k}>
          {t.sorotKolom === j && <motion.rect x={xs[j]} y={0} width={lebar[j]} height={TINGGI * (t.baris.length + 1)} rx={8} fill="#fde68a" fillOpacity={0.1} stroke="#fde68a" strokeDasharray="5 4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />}
          <text x={xs[j]! + lebar[j]! / 2} y={20} textAnchor="middle" fontSize={11.5} fontWeight={900} fill="#ecfccb" fontFamily={MONO}>{k}</text>
        </g>
      ))}
      <AnimatePresence>
        {t.baris.map((b, r) => (
          <motion.g key={b.id} initial={{ x: -30, y: (r + 1) * TINGGI, opacity: 0 }} animate={{ x: b.st === 'pilih' ? 8 : 0, y: (r + 1) * TINGGI + 2, opacity: b.st === 'redup' ? 0.22 : 1 }} exit={{ x: 60, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 90, damping: 15 }}>
            <rect width={total} height={TINGGI - 3} rx={7} fill={b.warna ?? (b.st === 'pilih' ? '#3f6212' : b.st === 'baru' ? '#14532d' : '#141a38')} stroke={b.st === 'pilih' ? '#bef264' : '#ffffff12'} />
            {b.sel.map((v, j) => {
              const nan = v === 'NaN';
              return (
                <g key={j}>
                  {nan && <motion.rect x={xs[j]! + 6} y={4} width={lebar[j]! - 12} height={TINGGI - 11} rx={5} fill="none" stroke="#f43f5e" strokeDasharray="3 3" animate={{ opacity: [1, 0.4, 1] }} transition={{ duration: 1.2, repeat: Infinity }} />}
                  <motion.text key={v} x={xs[j]! + lebar[j]! / 2} y={18} textAnchor="middle" fontSize={11.5} fontWeight={800} fill={nan ? '#fb7185' : b.st === 'isi' && j === t.sorotKolom ? '#fde68a' : '#e2e8f0'} fontFamily={MONO} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{v}</motion.text>
                </g>
              );
            })}
          </motion.g>
        ))}
      </AnimatePresence>
    </motion.g>
  );
}

function posisiSel(ts: Tabel[], [tid, bid]: [string, string], kanan: boolean) {
  const t = ts.find((x) => x.id === tid)!;
  const r = t.baris.findIndex((b) => b.id === bid);
  const lebar = (t.lebar ?? t.kolom.map(() => 84)).reduce((a, b) => a + b, 0);
  return { x: t.x + (kanan ? lebar : 0), y: t.y + (r + 1) * TINGGI + 15 };
}

function Grafik({ g }: { g: NonNullable<S['grafik']> }) {
  const maks = Math.max(...g.titik, ...(g.batang ?? []));
  const X = (k: number, n: number) => 60 + (k / (n - 1)) * 460;
  const Y = (v: number) => 340 - (v / maks) * 220;
  const pathTitik = g.titik.map((v, k) => `${k ? 'L' : 'M'} ${X(k, g.titik.length)} ${Y(v)}`).join(' ');
  return (
    <g>
      <line x1={50} y1={340} x2={530} y2={340} stroke="#475569" />
      {g.batang?.map((v, k) => {
        const w = 460 / g.batang!.length;
        return <motion.rect key={k} x={60 + k * w + 6} width={w - 12} rx={8} fill="#84cc16" fillOpacity={0.35} stroke="#bef264" initial={{ y: 340, height: 0 }} animate={{ y: Y(v), height: 340 - Y(v) }} transition={{ delay: k * 0.12, type: 'spring', stiffness: 80, damping: 14 }} />;
      })}
      <motion.path d={pathTitik} stroke="#38bdf8" strokeWidth={2.5} fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} opacity={g.batang ? 0.4 : 1} />
      {g.titik.map((v, k) => <circle key={k} cx={X(k, g.titik.length)} cy={Y(v)} r={3.5} fill="#7dd3fc" opacity={g.batang ? 0.4 : 1} />)}
      {g.rata && <motion.path d={g.rata.map((v, k) => (Number.isNaN(v) ? '' : `${g.rata!.slice(0, k).some((x) => !Number.isNaN(x)) ? 'L' : 'M'} ${X(k, g.rata!.length)} ${Y(v)}`)).join(' ')} stroke="#f472b6" strokeWidth={4} fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4 }} />}
      {g.label.map((l, k) => <T key={k} x={60 + (k / (g.label.length - 1 || 1)) * 460} y={362} tengah ukuran={10} warna="#94a3b8" mono>{l}</T>)}
    </g>
  );
}

function Gambar({ s }: { s: S }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <DefPanah />
      {s.grafik && <Grafik g={s.grafik} />}
      {s.garis?.map((g, k) => {
        const a = posisiSel(s.tabel, g.a, true), b = posisiSel(s.tabel, g.b, false);
        return <motion.path key={k} d={`M ${a.x} ${a.y} C ${a.x + 40} ${a.y}, ${b.x - 40} ${b.y}, ${b.x} ${b.y}`} stroke="#fde68a" strokeWidth={2.5} fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: k * 0.12 }} />;
      })}
      {s.tabel.map((t) => <TabelDF key={t.id} t={t} />)}
      <foreignObject x={560} y={290} width={225} height={150}>
        <TerminalPy baris={s.out} />
      </foreignObject>
    </svg>
  );
}

const DATA: [string, string, string, string][] = [['Ani', 'Medan', '82', '3'], ['Budi', 'Siantar', '67', '1'], ['Cici', 'Medan', '91', '4'], ['Doni', 'Sibolga', '74', '2'], ['Eka', 'Siantar', '88', '5'], ['Fani', 'Sibolga', '59', '0']];
const KOL = ['nama', 'kota', 'skor', 'hari'];
const LBR = [76, 86, 62, 62];
const rows = (d = DATA, st?: (r: string[]) => Baris['st']): Baris[] => d.map((r) => ({ id: r[0], sel: [...r], st: st?.(r) }));
const T0 = (baris: Baris[], lain: Partial<Tabel> = {}): Tabel => ({ id: 'df', x: 40, y: 60, kolom: KOL, lebar: LBR, baris, judul: 'df', ...lain });

function skFilter(): Skenario<S> {
  const urut = [...DATA].sort((a, b) => Number(b[2]) - Number(a[2]));
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'DataFrame = tabel dengan **kolom bernama** dan index baris. Setiap kolom adalah Series dengan satu type.', s: { tabel: [T0(rows())], out: ['(6, 4)'] } },
    { baris: [2], kata: '`df["skor"]` memilih satu kolom; `df[["nama", "skor"]]` beberapa kolom.', s: { tabel: [T0(rows(), { sorotKolom: 2 })], out: ['(6, 4)'] } },
    { baris: [3], kata: 'Filter = boolean mask per baris: `df[df["skor"] >= 80]`. Baris yang False memudar.', efek: 'percik', s: { tabel: [T0(rows(DATA, (r) => (Number(r[2]) >= 80 ? 'pilih' : 'redup')))], out: ['(6, 4)', '3 baris'] } },
    { baris: [4], kata: 'Dua syarat digabung dengan `&` dan kurung, atau dengan `.query("skor >= 80 and kota == \'Medan\'")`.', mood: 'mikir', s: { tabel: [T0(rows(DATA, (r) => (Number(r[2]) >= 80 && r[1] === 'Medan' ? 'pilih' : 'redup')))], out: ['(6, 4)', '3 baris', '2 baris'] } },
    { baris: [5], kata: '`sort_values("skor", ascending=False)`: baris bertukar tempat, terbesar di atas. `.loc[]` memilih dengan label, `.iloc[]` dengan posisi.', mood: 'bangga', efek: 'sukses', s: { tabel: [T0(rows(urut), { sorotKolom: 2 })], out: ['(6, 4)', '3 baris', '2 baris', 'Cici Eka Ani'] } },
  ];
  return { id: 'filter', nama: 'seleksi, filter, sort', kode: `print(df.shape)
skor = df["skor"]
tinggi = df[df["skor"] >= 80]
medan = df[(df["skor"] >= 80) & (df["kota"] == "Medan")]
top = df.sort_values("skor", ascending=False)`, langkah: L };
}

function skGroupby(): Skenario<S> {
  const W: Record<string, string> = { Medan: '#1e3a8a', Siantar: '#581c87', Sibolga: '#7c2d12' };
  const perKota = ['Medan', 'Siantar', 'Sibolga'].flatMap((k) => DATA.filter((r) => r[1] === k));
  const L: Langkah<S>[] = [
    { baris: [1], kata: '`groupby("kota")` melakukan tiga langkah: **split** (pisah per kota), **apply** (hitung), **combine** (gabung jadi tabel ringkas).', s: { tabel: [T0(rows())], out: [] } },
    { baris: [1], kata: 'Split: baris diberi warna per kota lalu dikumpulkan berdampingan.', efek: 'percik', s: { tabel: [T0(perKota.map((r) => ({ id: r[0], sel: [...r], warna: W[r[1]] })))], out: [] } },
    { baris: [2, 3, 4], kata: '*Named aggregation*: setiap kolom hasil diberi nama dan fungsinya sendiri: `rata=("skor", "mean")`, `n=("nama", "count")`.', mood: 'mikir', s: { tabel: [T0(perKota.map((r) => ({ id: r[0], sel: [...r], warna: W[r[1]] })), { sorotKolom: 2 }), { id: 'g', x: 360, y: 60, kolom: ['kota', 'rata', 'n'], lebar: [86, 62, 40], judul: 'ringkas', baris: [] }], out: [] } },
    { baris: [2, 3, 4], kata: 'Combine: satu baris per kelompok. 6 baris menyusut menjadi 3.', efek: 'percik', s: { tabel: [T0(perKota.map((r) => ({ id: r[0], sel: [...r], warna: W[r[1]], st: 'redup' as const })), { sorotKolom: 2 }), { id: 'g', x: 360, y: 60, kolom: ['kota', 'rata', 'n'], lebar: [86, 62, 40], judul: 'ringkas', baris: [{ id: 'm', sel: ['Medan', '86.5', '2'], warna: W.Medan }, { id: 's', sel: ['Siantar', '77.5', '2'], warna: W.Siantar }, { id: 'b', sel: ['Sibolga', '66.5', '2'], warna: W.Sibolga }] }], out: ['kota     rata  n', 'Medan    86.5  2', 'Siantar  77.5  2', 'Sibolga  66.5  2'] } },
    { baris: [5], kata: '`.reset_index()` mengembalikan `kota` dari index menjadi kolom biasa, siap di-merge atau di-plot.', mood: 'bangga', efek: 'sukses', s: { tabel: [{ id: 'g', x: 360, y: 60, kolom: ['kota', 'rata', 'n'], lebar: [86, 62, 40], judul: 'ringkas', baris: [{ id: 'm', sel: ['Medan', '86.5', '2'], warna: W.Medan }, { id: 's', sel: ['Siantar', '77.5', '2'], warna: W.Siantar }, { id: 'b', sel: ['Sibolga', '66.5', '2'], warna: W.Sibolga }] }], out: ['kota     rata  n', 'Medan    86.5  2', 'Siantar  77.5  2', 'Sibolga  66.5  2'] } },
  ];
  return { id: 'groupby', nama: 'groupby', kode: `ringkas = df.groupby("kota").agg(
    rata=("skor", "mean"),
    n=("nama", "count"),
)
ringkas = ringkas.reset_index()`, langkah: L };
}

function skMerge(): Skenario<S> {
  const kiri: Tabel = { id: 'k', x: 30, y: 70, kolom: ['kota', 'skor'], lebar: [86, 56], judul: 'nilai', baris: [{ id: 'k1', sel: ['Medan', '82'] }, { id: 'k2', sel: ['Siantar', '67'] }, { id: 'k3', sel: ['Nias', '74'] }] };
  const kanan: Tabel = { id: 'r', x: 300, y: 70, kolom: ['kota', 'provinsi'], lebar: [86, 96], judul: 'wilayah', baris: [{ id: 'r1', sel: ['Siantar', 'Sumut'] }, { id: 'r2', sel: ['Medan', 'Sumut'] }, { id: 'r3', sel: ['Padang', 'Sumbar'] }] };
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Dua tabel punya kolom yang sama: `kota`. Itulah **key** untuk menyambungkan.', s: { tabel: [kiri, kanan], out: [] } },
    { baris: [1], kata: '`merge(on="kota")` mencari pasangan key yang sama. Medan dan Siantar punya pasangan.', efek: 'percik', s: { tabel: [kiri, kanan], garis: [{ a: ['k', 'k1'], b: ['r', 'r2'] }, { a: ['k', 'k2'], b: ['r', 'r1'] }], out: [] } },
    { baris: [1], kata: '`how="inner"` (bawaan) hanya menyimpan yang berpasangan: Nias dan Padang hilang.', mood: 'kaget', s: { tabel: [{ id: 'h', x: 40, y: 250, kolom: ['kota', 'skor', 'provinsi'], lebar: [86, 56, 96], judul: 'inner', baris: [{ id: 'h1', sel: ['Medan', '82', 'Sumut'], st: 'baru' }, { id: 'h2', sel: ['Siantar', '67', 'Sumut'], st: 'baru' }] }, kiri, kanan], out: ['2 baris'] } },
    { baris: [2, 3], kata: '`how="left"` menyimpan semua baris kiri; yang tak berpasangan diisi `NaN`. Selalu cek jumlah baris sebelum dan sesudah merge: key ganda bisa menggandakan baris diam-diam.', mood: 'mikir', siapa: 'cek', s: { tabel: [{ id: 'h', x: 40, y: 250, kolom: ['kota', 'skor', 'provinsi'], lebar: [86, 56, 96], judul: 'left', baris: [{ id: 'h1', sel: ['Medan', '82', 'Sumut'] }, { id: 'h2', sel: ['Siantar', '67', 'Sumut'] }, { id: 'h3', sel: ['Nias', '74', 'NaN'], st: 'nan' }] }, kiri, kanan], out: ['2 baris', '3 baris'] } },
  ];
  return { id: 'merge', nama: 'merge', kode: `inner = nilai.merge(wilayah, on="kota")
kiri = nilai.merge(wilayah, on="kota", how="left",
                   validate="many_to_one")`, langkah: L };
}

function skMissing(): Skenario<S> {
  const d: string[][] = [['Ani', '82', '160'], ['Budi', 'NaN', '172'], ['Cici', '91', 'NaN'], ['Doni', '74', '168'], ['Eka', 'NaN', '158']];
  const t = (baris: Baris[], sorot?: number): Tabel => ({ id: 'm', x: 40, y: 60, kolom: ['nama', 'skor', 'tinggi'], lebar: [80, 70, 70], baris, judul: 'df', sorotKolom: sorot });
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Data dunia nyata berlubang. pandas menandainya `NaN` (*Not a Number*). Lubang berkedip merah.', s: { tabel: [t(d.map((r) => ({ id: r[0]!, sel: r })))], out: [] } },
    { baris: [1], kata: '`isna().sum()` menghitung lubang per kolom: skor 2, tinggi 1.', s: { tabel: [t(d.map((r) => ({ id: r[0]!, sel: r })))], out: ['skor      2', 'tinggi    1'] } },
    { baris: [2], kata: 'Pilihan 1: `dropna()` membuang baris berlubang. Mudah, tetapi 3 dari 5 baris hilang!', mood: 'kaget', siapa: 'cek', s: { tabel: [t(d.map((r) => ({ id: r[0]!, sel: r, st: r.includes('NaN') ? 'redup' as const : undefined })))], out: ['skor      2', 'tinggi    1', '2 baris tersisa'] } },
    { baris: [3], kata: 'Pilihan 2: `fillna` dengan median kolom (82). Median lebih tahan outlier daripada mean.', efek: 'percik', s: { tabel: [t(d.map((r) => ({ id: r[0]!, sel: r.map((v, j) => (j === 1 && v === 'NaN' ? '82' : v)), st: r[1] === 'NaN' ? 'isi' as const : undefined })), 1)], out: ['skor      2', 'tinggi    1', '2 baris tersisa', 'skor diisi 82.0'] } },
    { baris: [4], kata: 'Simpan juga **penanda** bahwa nilai itu hasil isian (kolom `skor_hilang`): kadang "datanya kosong" itu sendiri informasi penting.', mood: 'bangga', efek: 'sukses', s: { tabel: [t(d.map((r) => ({ id: r[0]!, sel: r.map((v, j) => (j === 1 && v === 'NaN' ? '82' : v)), st: r[1] === 'NaN' ? 'isi' as const : undefined })), 1)], out: ['skor      2', 'tinggi    1', '2 baris tersisa', 'skor diisi 82.0'] } },
  ];
  return { id: 'missing', nama: 'missing value', kode: `print(df.isna().sum())
bersih = df.dropna()
df["skor_hilang"] = df["skor"].isna()
df["skor"] = df["skor"].fillna(df["skor"].median())`, langkah: L.map((l, k) => ({ ...l, baris: [[1], [1], [2], [4], [3]][k] })) };
}

function skWaktu(): Skenario<S> {
  const harian = [12, 15, 11, 18, 22, 30, 28, 14, 16, 13, 20, 25, 33, 31];
  const rata = harian.map((_, k) => (k < 6 ? Number.NaN : harian.slice(k - 6, k + 1).reduce((a, b) => a + b, 0) / 7));
  const lbl = ['1 Mar', '', '', '', '', '', '7', '', '', '', '', '', '', '14'];
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: 'Penjualan harian dua minggu. Index berupa tanggal (`DatetimeIndex`) membuka banyak fitur waktu.', s: { tabel: [], grafik: { titik: harian, label: lbl }, out: [] } },
    { baris: [3], kata: '`resample("W").sum()` mengelompokkan per minggu: titik harian menjadi batang mingguan.', efek: 'percik', s: { tabel: [], grafik: { titik: harian, label: lbl, batang: [136, 152] }, out: ['2025-03-02  136', '2025-03-09  152'] } },
    { baris: [4], kata: '`rolling(7).mean()` = rata-rata bergerak 7 hari. Garis merah muda menghaluskan naik-turun akhir pekan sehingga tren terlihat.', mood: 'bangga', efek: 'sukses', s: { tabel: [], grafik: { titik: harian, label: lbl, rata }, out: ['2025-03-02  136', '2025-03-09  152', 'rolling: 6 NaN di awal'] } },
  ];
  return { id: 'waktu', nama: 'deret waktu', kode: `df["tanggal"] = pd.to_datetime(df["tanggal"])
s = df.set_index("tanggal")["jual"]
mingguan = s.resample("W").sum()
tren = s.rolling(7).mean()`, langkah: L };
}

function skReshape(): Skenario<S> {
  const lebar: Tabel = { id: 'w', x: 30, y: 70, kolom: ['kota', '2023', '2024'], lebar: [86, 60, 60], judul: 'lebar (wide)', baris: [{ id: 'a', sel: ['Medan', '12', '15'] }, { id: 'b', sel: ['Nias', '7', '9'] }] };
  const panjang: Tabel = { id: 'l', x: 300, y: 70, kolom: ['kota', 'tahun', 'nilai'], lebar: [86, 60, 60], judul: 'panjang (long)', baris: [{ id: 'a1', sel: ['Medan', '2023', '12'] }, { id: 'b1', sel: ['Nias', '2023', '7'] }, { id: 'a2', sel: ['Medan', '2024', '15'] }, { id: 'b2', sel: ['Nias', '2024', '9'] }] };
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Bentuk **lebar**: satu baris per kota, tahun jadi kolom. Enak dibaca manusia.', s: { tabel: [lebar], out: [] } },
    { baris: [1], kata: '`melt` memutar kolom tahun menjadi baris: bentuk **panjang**, satu pengamatan per baris. Disukai groupby dan library plot.', efek: 'percik', s: { tabel: [lebar, panjang], out: ['(4, 3)'] } },
    { baris: [2], kata: '`pivot` melakukan kebalikannya: dari panjang kembali ke lebar. Pilih bentuk yang sesuai kebutuhan analisis.', mood: 'bangga', efek: 'sukses', s: { tabel: [panjang, { ...lebar, x: 30, y: 270, judul: 'pivot → lebar lagi' }], out: ['(4, 3)', '(2, 2)'] } },
  ];
  return { id: 'reshape', nama: 'lebar & panjang', kode: `panjang = lebar.melt(id_vars="kota", var_name="tahun", value_name="nilai")
kembali = panjang.pivot(index="kota", columns="tahun", values="nilai")`, langkah: L };
}

function skStr(): Skenario<S> {
  const kotor = ['  Kota MEDAN ', 'kab. nias', 'Kota  Sibolga', 'KAB. Tapanuli'];
  const t = (vals: string[], judul: string): Tabel => ({ id: 's', x: 40, y: 70, kolom: ['wilayah'], lebar: [260], judul, baris: vals.map((v, k) => ({ id: String(k), sel: [v], st: 'isi' as const })), sorotKolom: 0 });
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Kolom teks yang kotor: spasi berlebih, huruf besar-kecil campur, singkatan berbeda.', s: { tabel: [t(kotor, 'mentah')], out: [] } },
    { baris: [2], kata: '`.str.strip().str.lower()`: setiap method `.str` bekerja pada **semua baris** sekaligus.', efek: 'percik', s: { tabel: [t(['kota medan', 'kab. nias', 'kota  sibolga', 'kab. tapanuli'], '.str.strip().str.lower()')], out: [] } },
    { baris: [3], kata: '`.str.replace(r"\\s+", " ", regex=True)`: regex `\\s+` = satu atau lebih spasi, diganti satu spasi.', s: { tabel: [t(['kota medan', 'kab. nias', 'kota sibolga', 'kab. tapanuli'], 'regex \\s+ → " "')], out: [] } },
    { baris: [4], kata: '`.str.extract(r"^(kota|kab\\.)\\s(.+)$")` memecah jenis dan nama dengan grup regex.', mood: 'bangga', efek: 'sukses', s: { tabel: [{ id: 's2', x: 40, y: 70, kolom: ['jenis', 'nama'], lebar: [90, 170], judul: 'extract', baris: [['kota', 'medan'], ['kab.', 'nias'], ['kota', 'sibolga'], ['kab.', 'tapanuli']].map((r, k) => ({ id: String(k), sel: r, st: 'baru' as const })) }], out: ['jenis  nama', 'kota   medan', 'kab.   nias'] } },
  ];
  return { id: 'str', nama: '.str & regex', kode: `w = df["wilayah"]
w = w.str.strip().str.lower()
w = w.str.replace(r"\\s+", " ", regex=True)
bagian = w.str.extract(r"^(kota|kab\\.)\\s(.+)$")`, langkah: L };
}

const DAFTAR = [skFilter(), skGroupby(), skMerge(), skMissing(), skWaktu(), skReshape(), skStr()];

export default function Pandas({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py judul="Meja kerja pandas" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
