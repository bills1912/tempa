/** Visual praktik industri: bug bentuk array (kepingan puzzle yang tidak pas), IoU interaktif (geser kotak
 * prediksi), Non-Maximum Suppression, kode siap produksi (kartu kode yang "naik kelas"), evaluasi deteksi
 * (pencocokan prediksi ke ground truth → TP/FP/FN) dan efisiensi (balapan loop vs vektor + profiler). */
import { useState } from 'react';
import { motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { MONO, T, TerminalPy } from './bersama';

type Kotak = { x: number; y: number; w: number; h: number; skor?: number; st?: 'tp' | 'fp' | 'fn' | 'buang' | 'simpan' | 'aktif' | 'gt' };
type S = {
  bentuk?: { a: [number, number]; b: [number, number]; cocok?: boolean; hasil?: [number, number] };
  iou?: boolean;
  kotak?: { daftar: Kotak[]; gt?: Kotak[]; judul?: string; sawit?: boolean };
  produksi?: { item: string[]; selesai: number };
  lomba?: { loop: number; vektor: number; profil?: { f: string; ms: number }[] };
  out: string[];
};

function Puzzle({ b }: { b: NonNullable<S['bentuk']> }) {
  const blok = (r: number, c: number, x: number, y: number, w: string, nama: string) => (
    <g transform={`translate(${x} ${y})`}>
      <text y={-10} fontSize={12} fontWeight={900} fill={w} fontFamily={MONO}>{nama} ({r}, {c})</text>
      {Array.from({ length: r * c }, (_, k) => <rect key={k} x={(k % c) * 22} y={Math.floor(k / c) * 22} width={20} height={20} rx={4} fill={w} opacity={0.85} />)}
    </g>
  );
  return (
    <g>
      {blok(b.a[0], b.a[1], 50, 110, '#38bdf8', 'X')}
      <text x={50 + b.a[1] * 22 + 20} y={160} fontSize={26} fontWeight={900} fill="#e2e8f0" fontFamily={MONO}>@</text>
      {blok(b.b[0], b.b[1], 50 + b.a[1] * 22 + 60, 110, '#f472b6', 'W')}
      <g transform={`translate(${50 + b.a[1] * 22 - 10} 340)`}>
        <motion.rect x={-40} y={-24} width={80} height={36} rx={10} initial={false} animate={{ fill: b.cocok ? '#14532d' : '#7f1d1d' }} />
        <text textAnchor="middle" y={0} fontSize={13} fontWeight={900} fill={b.cocok ? '#bbf7d0' : '#fecaca'} fontFamily={MONO}>{b.a[1]} {b.cocok ? '=' : '≠'} {b.b[0]}</text>
      </g>
      <line x1={50 + (b.a[1] - 0.5) * 22} y1={110 + b.a[0] * 22 + 6} x2={50 + b.a[1] * 22 - 10} y2={316} stroke="#38bdf8" strokeDasharray="4 4" />
      <line x1={50 + b.a[1] * 22 + 60 + 10} y1={110 + b.b[0] * 22 + 6} x2={50 + b.a[1] * 22 - 10} y2={316} stroke="#f472b6" strokeDasharray="4 4" />
      {b.hasil && <motion.g initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>{blok(b.hasil[0], b.hasil[1], 400, 110, '#a3e635', 'hasil')}</motion.g>}
    </g>
  );
}

function iouDari(a: Kotak, b: Kotak) {
  const ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const i = ix * iy;
  return i / (a.w * a.h + b.w * b.h - i);
}

function Iou() {
  const [geser, setGeser] = useState(40);
  const gt: Kotak = { x: 120, y: 120, w: 160, h: 160 };
  const pr: Kotak = { x: 120 + geser, y: 120 + geser * 0.4, w: 160, h: 150 };
  const ix = Math.max(gt.x, pr.x), iy = Math.max(gt.y, pr.y);
  const iw = Math.max(0, Math.min(gt.x + gt.w, pr.x + pr.w) - ix), ih = Math.max(0, Math.min(gt.y + gt.h, pr.y + pr.h) - iy);
  const v = iouDari(gt, pr);
  return (
    <g>
      <Sawit x={200} y={200} />
      <rect x={gt.x} y={gt.y} width={gt.w} height={gt.h} rx={6} fill="none" stroke="#22c55e" strokeWidth={3} />
      <T x={gt.x} y={gt.y - 8} ukuran={11} warna="#4ade80" mono>ground truth</T>
      <rect x={ix} y={iy} width={iw} height={ih} fill="#fde68a" opacity={0.35} />
      <rect x={pr.x} y={pr.y} width={pr.w} height={pr.h} rx={6} fill="none" stroke="#38bdf8" strokeWidth={3} strokeDasharray="8 5" />
      <T x={pr.x + pr.w} y={pr.y + pr.h + 18} kanan ukuran={11} warna="#7dd3fc" mono>prediksi</T>
      <g transform="translate(420 140)">
        <rect width={130} height={110} rx={16} fill="#0f172a" stroke={v >= 0.5 ? '#22c55e' : '#f43f5e'} strokeWidth={2.5} />
        <text x={65} y={30} textAnchor="middle" fontSize={11} fontWeight={900} fill="#94a3b8">irisan / gabungan</text>
        <text x={65} y={70} textAnchor="middle" fontSize={30} fontWeight={900} fill="#fff" fontFamily={MONO}>{v.toFixed(2)}</text>
        <text x={65} y={96} textAnchor="middle" fontSize={11} fontWeight={900} fill={v >= 0.5 ? '#4ade80' : '#fb7185'}>{v >= 0.5 ? 'TP (≥ 0.5)' : 'belum cukup'}</text>
      </g>
      <foreignObject x={60} y={350} width={480} height={50}>
        <label className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2 text-xs font-bold text-stone-200 ring-1 ring-white/10">
          <span className="whitespace-nowrap">geser prediksi</span>
          <input type="range" min={0} max={160} value={geser} onChange={(e) => setGeser(Number(e.target.value))} className="h-1.5 flex-1 accent-[var(--a-400)]" />
        </label>
      </foreignObject>
    </g>
  );
}

function Sawit({ x, y, r = 60 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={0.9}>
      {Array.from({ length: 10 }, (_, k) => <path key={k} d={`M0 0 Q ${r * 0.5} ${-r * 0.25} ${r} 0 Q ${r * 0.5} ${r * 0.12} 0 0`} fill={k % 2 ? '#15803d' : '#16a34a'} transform={`rotate(${k * 36})`} />)}
      <circle r={r * 0.16} fill="#713f12" />
    </g>
  );
}

function Kotak({ k, i }: { k: Kotak; i: number }) {
  const w = k.st === 'tp' || k.st === 'simpan' ? '#22c55e' : k.st === 'fp' ? '#f43f5e' : k.st === 'fn' ? '#f59e0b' : k.st === 'buang' ? '#475569' : k.st === 'aktif' ? '#fde68a' : k.st === 'gt' ? '#a3e635' : '#38bdf8';
  return (
    <motion.g initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: k.st === 'buang' ? 0.25 : 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
      <rect x={k.x} y={k.y} width={k.w} height={k.h} rx={5} fill={k.st === 'aktif' ? '#fde68a22' : 'none'} stroke={w} strokeWidth={k.st === 'aktif' ? 4 : 2.5} strokeDasharray={k.st === 'gt' || k.st === 'fn' ? '6 4' : undefined} />
      {k.skor !== undefined && <g><rect x={k.x} y={k.y - 18} width={38} height={16} rx={4} fill={w} /><text x={k.x + 19} y={k.y - 6} textAnchor="middle" fontSize={10} fontWeight={900} fill="#0b0e1c" fontFamily={MONO}>{k.skor.toFixed(2)}</text></g>}
      {k.st === 'buang' && <path d={`M ${k.x} ${k.y} L ${k.x + k.w} ${k.y + k.h}`} stroke="#94a3b8" strokeWidth={2} />}
      {(k.st === 'tp' || k.st === 'fp' || k.st === 'fn') && <text x={k.x + k.w - 4} y={k.y + k.h - 6} textAnchor="end" fontSize={11} fontWeight={900} fill={w} fontFamily={MONO}>{k.st.toUpperCase()}</text>}
    </motion.g>
  );
}

function Produksi({ p }: { p: NonNullable<S['produksi']> }) {
  return (
    <g>
      <g transform="translate(40 80)">
        <rect width={240} height={290} rx={18} fill="#0f172a" stroke="#ffffff1a" />
        {Array.from({ length: 9 }, (_, k) => <motion.rect key={k} x={18 + (k % 3) * 12} y={26 + k * 28} height={10} rx={5} initial={false} animate={{ width: 80 + ((k * 37) % 100), fill: k < p.selesai * 2 ? '#34d399' : '#475569' }} />)}
        <text x={120} y={278} textAnchor="middle" fontSize={11} fontWeight={900} fill={p.selesai >= p.item.length ? '#4ade80' : '#94a3b8'}>{p.selesai >= p.item.length ? 'siap produksi ✓' : 'kode notebook'}</text>
      </g>
      <g transform="translate(310 90)">
        {p.item.map((t, k) => (
          <motion.g key={t} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.06 }}>
            <g transform={`translate(0 ${k * 46})`}>
              <motion.rect width={230} height={38} rx={12} initial={false} animate={{ fill: k < p.selesai ? '#052e16' : '#111735' }} stroke={k < p.selesai ? '#22c55e' : '#ffffff22'} />
              <motion.circle cx={20} cy={19} r={10} initial={false} animate={{ fill: k < p.selesai ? '#22c55e' : '#334155', scale: k === p.selesai - 1 ? [1.5, 1] : 1 }} />
              {k < p.selesai && <text x={20} y={24} textAnchor="middle" fontSize={12} fontWeight={900} fill="#fff">✓</text>}
              <text x={40} y={24} fontSize={11.5} fontWeight={800} fill={k < p.selesai ? '#bbf7d0' : '#cbd5e1'} fontFamily={MONO}>{t}</text>
            </g>
          </motion.g>
        ))}
      </g>
    </g>
  );
}

function Lomba({ l }: { l: NonNullable<S['lomba']> }) {
  return (
    <g>
      {[['for loop Python', l.loop, '#f472b6'], ['NumPy vektor', l.vektor, '#22d3ee']].map(([n, v, w], k) => (
        <g key={n as string} transform={`translate(40 ${110 + k * 80})`}>
          <text y={-8} fontSize={12} fontWeight={900} fill={w as string} fontFamily={MONO}>{n as string}</text>
          <rect width={480} height={30} rx={15} fill="#1e293b" />
          <motion.rect height={30} rx={15} fill={w as string} initial={{ width: 0 }} animate={{ width: (v as number) * 480 }} transition={{ duration: k ? 0.4 : 3.2, ease: 'linear' }} />
          {(v as number) >= 1 && <motion.text x={488} y={21} fontSize={14} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: k ? 0.4 : 3.2 }}>{k ? '🏁' : '🐢'}</motion.text>}
        </g>
      ))}
      {l.profil && (
        <g transform="translate(40 290)">
          <text y={-8} fontSize={11.5} fontWeight={900} fill="#fde68a" fontFamily={MONO}>profiler: waktu per function</text>
          {l.profil.map((p, k) => (
            <g key={p.f} transform={`translate(0 ${k * 26})`}>
              <text x={0} y={14} fontSize={11} fontWeight={800} fill="#e2e8f0" fontFamily={MONO}>{p.f}</text>
              <motion.rect x={150} y={3} height={14} rx={5} fill={k === 0 ? '#f43f5e' : '#64748b'} initial={{ width: 0 }} animate={{ width: (p.ms / l.profil![0]!.ms) * 300 }} />
              <text x={156 + (p.ms / l.profil![0]!.ms) * 300} y={14} fontSize={10.5} fontWeight={900} fill="#fff" fontFamily={MONO}>{p.ms} ms</text>
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

function Gambar({ s }: { s: S }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      {s.bentuk && <Puzzle b={s.bentuk} />}
      {s.iou && <Iou />}
      {s.kotak && (
        <g>
          {s.kotak.judul && <T x={40} y={50} ukuran={12} warna="#fde68a">{s.kotak.judul}</T>}
          {s.kotak.sawit && [[130, 170], [330, 160], [230, 310]].map(([x, y]) => <Sawit key={x} x={x!} y={y!} r={58} />)}
          {s.kotak.gt?.map((k, i) => <Kotak key={`g${i}`} k={{ ...k, st: k.st ?? 'gt' }} i={i} />)}
          {s.kotak.daftar.map((k, i) => <Kotak key={i} k={k} i={i} />)}
        </g>
      )}
      {s.produksi && <Produksi p={s.produksi} />}
      {s.lomba && <Lomba l={s.lomba} />}
      <foreignObject x={560} y={290} width={225} height={150}>
        <TerminalPy baris={s.out} />
      </foreignObject>
    </svg>
  );
}

function skBentuk(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: 'Bug paling sering di kode data: **shape tidak cocok**. `X` (4, 3) dikali `W` (4, 2)?', s: { bentuk: { a: [4, 3], b: [4, 2] }, out: [] } },
    { baris: [3], kata: 'Perkalian matriks butuh kolom X = baris W. 3 ≠ 4 → error.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { bentuk: { a: [4, 3], b: [4, 2] }, out: ['ValueError: matmul: mismatch (n?,k),(k,m)', '  size 4 is different from 3'] } },
    { baris: [5], kata: 'Cetak `shape` di setiap langkah. Di sini W seharusnya (3, 2): bobot dibuat dengan urutan dimensi terbalik.', mood: 'mikir', s: { bentuk: { a: [4, 3], b: [3, 2], cocok: true }, out: ['X (4, 3)  W (3, 2)'] } },
    { baris: [6, 7], kata: 'Sekarang cocok: hasil (4, 2). Tambahkan `assert X.shape[1] == W.shape[0]` agar bug seperti ini gagal cepat dengan pesan jelas.', mood: 'bangga', efek: 'sukses', s: { bentuk: { a: [4, 3], b: [3, 2], cocok: true, hasil: [4, 2] }, out: ['X (4, 3)  W (3, 2)', '(4, 2)'] } },
  ];
  return { id: 'shape', nama: 'bug shape', kode: `X = np.ones((4, 3))
W = np.ones((4, 2))
X @ W  # ValueError

W = np.ones((3, 2))
assert X.shape[1] == W.shape[0], (X.shape, W.shape)
print((X @ W).shape)`, langkah: L };
}

function skIou(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2, 3, 4], kata: '**IoU** (Intersection over Union) = luas irisan ÷ luas gabungan dua kotak. **Geser kotak prediksi** dengan slider dan lihat angkanya berubah.', s: { iou: true, out: [] } },
    { baris: [5], kata: 'IoU 1 = tepat menempel; 0 = tidak bersentuhan. Dalam evaluasi deteksi, prediksi dihitung benar bila IoU ≥ 0.5 (ambang umum).', mood: 'mikir', s: { iou: true, out: ['iou(gt, pred) = 0.54'] } },
    { baris: [2, 3], kata: 'Perhatikan `max(0, ...)`: kalau kotak tidak beririsan, lebar irisan negatif harus dijadikan 0.', mood: 'jelas', siapa: 'cek', s: { iou: true, out: ['iou(gt, pred) = 0.54', 'tanpa max(0,…) → IoU negatif!'] } },
  ];
  return { id: 'iou', nama: 'IoU', kode: `def iou(a, b):
    lebar = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    tinggi = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    irisan = lebar * tinggi
    return irisan / (luas(a) + luas(b) - irisan)`, langkah: L };
}

function skNms(): Skenario<S> {
  const kot = (st: (Kotak['st'])[]): Kotak[] => [
    { x: 70, y: 110, w: 120, h: 118, skor: 0.92, st: st[0] }, { x: 82, y: 122, w: 118, h: 112, skor: 0.81, st: st[1] }, { x: 60, y: 100, w: 130, h: 126, skor: 0.66, st: st[2] },
    { x: 272, y: 102, w: 116, h: 116, skor: 0.88, st: st[3] }, { x: 286, y: 112, w: 112, h: 110, skor: 0.52, st: st[4] }, { x: 172, y: 252, w: 118, h: 118, skor: 0.79, st: st[5] },
  ];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Detektor mengeluarkan **banyak kotak** untuk objek yang sama. NMS memilih satu terbaik per objek.', s: { kotak: { daftar: kot([]), sawit: true }, out: ['6 kotak'] } },
    { baris: [1, 3], kata: 'Urutkan menurut skor. Ambil yang tertinggi (0.92) → **simpan**.', efek: 'percik', s: { kotak: { daftar: kot(['aktif']), sawit: true }, out: ['6 kotak'] } },
    { baris: [4], kata: 'Buang semua kotak yang IoU-nya dengan kotak itu > 0.5 (0.81 dan 0.66): mereka menunjuk pohon yang sama.', mood: 'kaget', s: { kotak: { daftar: kot(['simpan', 'buang', 'buang']), sawit: true }, out: ['6 kotak', 'buang 2'] } },
    { baris: [3, 4], kata: 'Ulangi dengan sisa: 0.88 disimpan, 0.52 dibuang. 0.79 tidak bertumpuk dengan siapa pun → disimpan.', efek: 'percik', s: { kotak: { daftar: kot(['simpan', 'buang', 'buang', 'simpan', 'buang', 'simpan']), sawit: true }, out: ['6 kotak', 'buang 2', 'buang 1', 'sisa 3 kotak ✓'] } },
    { baris: [2], kata: 'NMS *class-aware* menjalankan ini **per kelas**, agar kotak kelas berbeda yang bertumpuk tidak saling membuang.', mood: 'bangga', siapa: 'cek', vonis: 'ok', s: { kotak: { daftar: kot(['simpan', 'buang', 'buang', 'simpan', 'buang', 'simpan']), sawit: true }, out: ['6 kotak', 'buang 2', 'buang 1', 'sisa 3 kotak ✓'] } },
  ];
  return { id: 'nms', nama: 'NMS', kode: `urut = np.argsort(-skor)
simpan = []
while len(urut):
    i = urut[0]; simpan.append(i)
    urut = urut[1:][[iou(kotak[i], kotak[j]) <= 0.5 for j in urut[1:]]]`, langkah: L };
}

function skProduksi(): Skenario<S> {
  const item = ['type hint & docstring', 'logging, bukan print', 'config terpisah (YAML/env)', 'tangani error dengan jelas', 'unit test (pytest)', 'CLI argparse + README'];
  const L: Langkah<S>[] = [{ baris: [1], kata: 'Kode notebook jalan di laptopmu; kode **produksi** harus jalan di mesin orang lain, berbulan-bulan, tanpa kamu.', s: { produksi: { item, selesai: 0 }, out: [] } }];
  ['**Type hint** dan docstring: kontrak function jelas untuk pembaca dan alat cek.', '`logging` dengan level (INFO, WARNING) bisa diatur dan disimpan, `print` tidak.', 'Path, ambang, dan nama model tidak ditulis mati di kode.', 'Error ditangkap di tempat yang tepat dengan pesan yang bisa ditindaklanjuti.', '**Test** otomatis mengunci perilaku: refactor jadi berani.', 'Antarmuka baris perintah + README: orang lain bisa menjalankannya. Proyek akhir siap diserahkan!'].forEach((t, k) => L.push({ baris: [[1, 2], [3, 4], [5], [6, 7, 8, 9], [11, 12], [14, 15]][k], kata: t, efek: k === 5 ? 'sukses' : 'percik', mood: k === 5 ? 'bangga' : undefined, s: { produksi: { item, selesai: k + 1 }, out: k === 4 ? ['==== 12 passed in 0.4s ===='] : k === 5 ? ['==== 12 passed in 0.4s ====', '$ python deteksi.py --input foto/'] : [] } }));
  return { id: 'produksi', nama: 'kode siap produksi', kode: `def hitung_pohon(path: Path, ambang: float = 0.5) -> int:
    """Hitung pohon sawit pada satu citra."""
    log = logging.getLogger(__name__)
    log.info("memproses %s", path)
    cfg = muat_config("config.yaml")
    try:
        citra = baca_citra(path)
    except FileNotFoundError:
        log.error("citra tidak ditemukan: %s", path); raise
    ...
def test_hitung_kosong():
    assert hitung_pohon(CITRA_KOSONG) == 0

if __name__ == "__main__":
    main(argparse.ArgumentParser().parse_args())`, langkah: L };
}

function skEvaluasi(): Skenario<S> {
  const gt: Kotak[] = [{ x: 72, y: 112, w: 116, h: 116 }, { x: 272, y: 102, w: 116, h: 116 }, { x: 172, y: 252, w: 118, h: 118 }];
  const pred = (st: (Kotak['st'])[]): Kotak[] => [{ x: 80, y: 118, w: 112, h: 112, skor: 0.9, st: st[0] }, { x: 410, y: 280, w: 90, h: 80, skor: 0.7, st: st[1] }, { x: 268, y: 98, w: 124, h: 120, skor: 0.85, st: st[2] }];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Kotak hijau putus-putus = **ground truth** (jawaban), biru = prediksi model setelah NMS.', s: { kotak: { daftar: pred([]), gt, sawit: true }, out: [] } },
    { baris: [2, 3], kata: 'Cocokkan prediksi (urut skor) ke ground truth yang IoU ≥ 0.5 dan **belum dipakai**: dua prediksi menjadi **TP**.', efek: 'percik', s: { kotak: { daftar: pred(['tp', undefined, 'tp']), gt, sawit: true }, out: ['TP 2'] } },
    { baris: [4], kata: 'Prediksi tanpa pasangan = **FP** (alarm palsu, misal semak dikira sawit).', mood: 'kaget', s: { kotak: { daftar: pred(['tp', 'fp', 'tp']), gt, sawit: true }, out: ['TP 2', 'FP 1'] } },
    { baris: [5], kata: 'Ground truth yang tak terdeteksi = **FN**. Precision = 2/3, recall = 2/3. mAP merangkum precision-recall di berbagai ambang skor.', mood: 'bangga', efek: 'sukses', s: { kotak: { daftar: pred(['tp', 'fp', 'tp']), gt: gt.map((g, k) => (k === 2 ? { ...g, st: 'fn' as const } : g)), sawit: true }, out: ['TP 2', 'FP 1', 'FN 1', 'P 0.67  R 0.67'] } },
  ];
  return { id: 'evaluasi', nama: 'evaluasi deteksi', kode: `dipakai = set()
for p in sorted(pred, key=lambda p: -p.skor):
    cocok = max(gt, key=lambda g: iou(p, g))
    if iou(p, cocok) >= 0.5 and id(cocok) not in dipakai: tp += 1; dipakai.add(id(cocok))
    else: fp += 1
fn = len(gt) - tp`, langkah: L };
}

function skEfisiensi(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2, 3], kata: 'Menghitung IoU 1000 × 1000 pasangan kotak dengan dua loop Python: kura-kura.', s: { lomba: { loop: 0, vektor: 0 }, out: [] } },
    { baris: [1, 2, 3, 5], kata: 'Versi NumPy memakai broadcasting `(N, 1, 4)` vs `(1, M, 4)`: satu ekspresi untuk semua pasangan.', efek: 'percik', s: { lomba: { loop: 1, vektor: 1 }, out: ['loop   2.84 s', 'vektor 0.031 s  (92×)'] } },
    { baris: [7], kata: 'Jangan menebak bagian yang lambat: **ukur** dengan profiler. Optimalkan function teratas dulu.', mood: 'mikir', siapa: 'cek', s: { lomba: { loop: 1, vektor: 1, profil: [{ f: 'muat_citra', ms: 820 }, { f: 'nms', ms: 140 }, { f: 'gambar_kotak', ms: 35 }] }, out: ['loop   2.84 s', 'vektor 0.031 s  (92×)'] } },
  ];
  return { id: 'efisiensi', nama: 'efisiensi', kode: `for i in range(N):
    for j in range(M):
        hasil[i, j] = iou(a[i], b[j])

hasil = iou_vektor(a[:, None, :], b[None, :, :])

python -m cProfile -s cumtime deteksi.py`, langkah: L };
}

const DAFTAR = [skBentuk(), skIou(), skNms(), skProduksi(), skEvaluasi(), skEfisiensi()];

export default function Industri({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py judul="Lantai produksi data science" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
