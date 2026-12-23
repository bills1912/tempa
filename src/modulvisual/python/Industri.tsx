/** Visual voxel: praktik industri. Matriks yang harus cocok, kotak IoU dengan penggeser, foto udara sawit untuk NMS dan evaluasi, daftar siap produksi, balapan loop melawan NumPy. */
import type { Aktor } from '../voxel/mesin';
import { NADA, batang, bingkaiDeteksi, kura, papanGambar, pohonSuara, roket, sawit, ubin } from '../voxel/benda';
import { MON } from '../voxel/rangkai';
import { papanKartu, susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Industri';

const EN: Terjemah = {
  shape: { nama: 'shape bugs', kata: [
    'The most frequent bug in data code: **shapes that don\'t match**. `X` (4, 3) times `W` (4, 2)?',
    'Matrix multiplication needs columns of X = rows of W. 3 ≠ 4 → error.',
    'Print the `shape` at every step. Here W should be (3, 2): the weights were created with the dimensions the wrong way round.',
    'Now they match: the result is (4, 2). Add `assert X.shape[1] == W.shape[0]` so a bug like this fails fast with a clear message.'] },
  iou: { nama: 'IoU', kata: [
    '**IoU** (Intersection over Union) = the overlapping area ÷ the combined area of two boxes. **Move the prediction box** with the slider and watch the number change.',
    'IoU 1 = a perfect fit; 0 = not touching. When detection is evaluated, a prediction counts as correct if IoU ≥ 0.5 (a common threshold).',
    'Notice `max(0, ...)`: when the boxes don\'t overlap, the negative overlap width has to become 0.'] },
  nms: { nama: 'NMS', kata: [
    'A detector gives **many boxes** for the same object. NMS picks the single best one per object.',
    'Sort by score. Take the highest (0.92) → **keep** it.',
    'Throw away every box whose IoU with that box is > 0.5 (0.81 and 0.66): they point at the same tree.',
    'Repeat with the rest: 0.88 is kept, 0.52 is thrown away. 0.79 overlaps with nobody → kept.',
    '*Class-aware* NMS runs this **per class**, so overlapping boxes of different classes don\'t throw each other out.'] },
  produksi: { nama: 'production-ready code', kata: [
    'Notebook code runs on your laptop; **production** code has to run on someone else\'s machine, for months, without you.',
    '**Type hints** and docstrings: a clear contract for readers and checking tools.',
    '`logging` with levels (INFO, WARNING) can be configured and stored, `print` can\'t.',
    'Paths, thresholds and model names are not hard-coded.',
    'Errors are caught in the right place with a message people can act on.',
    'Automatic **tests** lock the behaviour: you can refactor with confidence.',
    'A command-line interface + README: other people can run it. The final project is ready to hand over!'] },
  evaluasi: { nama: 'evaluating detection', kata: [
    'The dashed green boxes = the **ground truth** (the answers), blue = the model\'s predictions after NMS.',
    'Match predictions (sorted by score) to the ground truth with IoU ≥ 0.5 that is **not used yet**: two predictions become **TP**.',
    'A prediction without a partner = **FP** (a false alarm, for example a bush mistaken for an oil palm).',
    'Ground truth that was not detected = **FN**. Precision = 2/3, recall = 2/3. mAP sums up precision-recall over many score thresholds.'] },
  efisiensi: { nama: 'efficiency', kata: [
    'Computing the IoU of 1000 × 1000 pairs of boxes with two Python loops: a turtle.',
    'The NumPy version uses broadcasting `(N, 1, 4)` vs `(1, M, 4)`: one expression for all pairs.',
    'Don\'t guess which part is slow: **measure** with a profiler. Optimize the top function first.'] },
};
const TANAH = (g: CanvasRenderingContext2D, w: number, h: number) => { g.fillStyle = '#8fbf6a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = ['#86b562', '#9bca76', '#a8b56a', '#7dab5b'][i % 4]!; g.fillRect((i * 97) % w, (i * 61) % h, 16, 16); } };
const isi = susun({
  judul: ['Lantai produksi', 'The production floor'], daftar: DAFTAR, en: EN,
  nama: { lebar: 'width', tinggi: 'height', irisan: 'inter', luas: 'area', 'tanpa max(0,…) → IoU negatif!': 'without max(0,…) → negative IoU!', urut: 'order', skor: 'score', simpan: 'keep', kotak: 'boxes', '6 kotak': '6 boxes', 'buang 2': 'drop 2', 'buang 1': 'drop 1', 'sisa 3 kotak ✓': '3 boxes left ✓', 'type hint & docstring': 'type hints & docstrings', 'logging, bukan print': 'logging, not print', 'config terpisah (YAML/env)': 'separate config (YAML/env)', 'tangani error dengan jelas': 'handle errors clearly', 'unit test (pytest)': 'unit tests (pytest)', hitung_pohon: 'count_trees', ambang: 'threshold', 'Hitung pohon sawit pada satu citra.': 'Count the oil palms in one image.', memproses: 'processing', muat_config: 'load_config', citra: 'image', baca_citra: 'read_image', 'citra tidak ditemukan': 'image not found', test_hitung_kosong: 'test_count_empty', CITRA_KOSONG: 'EMPTY_IMAGE', deteksi: 'detect', foto: 'photos', dipakai: 'used', cocok: 'match', hasil: 'result', iou_vektor: 'iou_vector', vektor: 'vector', muat_citra: 'load_image', gambar_kotak: 'draw_boxes' },
  tema: { shape: 'salju', iou: 'malam', nms: 'padang', produksi: 'gugur', evaluasi: 'hutan', efisiensi: 'gurun' },
  gambar: (s, { n, t, i, l }) => {
    const a: Aktor[] = [];
    if (s.bentuk) {
      const b = s.bentuk, S = 8.6, salah = b.cocok === undefined && i > 0;
      const mat = (id: string, [r, c]: [number, number], x: number, w: number, sorot: 'kolom' | 'baris' | null) => { for (let y = 0; y < r; y++) for (let k = 0; k < c; k++) { const so = sorot === 'kolom' ? y === 0 : sorot === 'baris' ? k === 0 : false; a.push({ id: `${id}${y}-${k}`, rupa: `${so}-${salah}`, buat: () => ubin(so ? String(sorot === 'kolom' ? k + 1 : y + 1) : '', so ? (salah ? NADA.merah : NADA.kuning) : w, { l: 8, t: 8, d: 5, huruf: 4.6 }), p: [x + k * S, 26 - y * S, so ? 4 : 1], masuk: 'jatuh', tunda: (y + k) * 0.05, h: 4 }); } a.push({ id: `${id}l`, rupa: `${r}${c}`, buat: () => ubin(`${id} (${r}, ${c})`, NADA.tinta, { l: 25, t: 7, huruf: 4.2 }), p: [x + ((c - 1) * S) / 2, 37, -2], masuk: 'muncul' }); };
      mat('X', b.a, -54, NADA.langit, 'kolom'); mat('W', b.b, -17, NADA.ungu, 'baris');
      a.push({ id: 'at', buat: () => ubin('@', NADA.jingga, { l: 9, t: 9, huruf: 6 }), p: [-27, 13, 2], masuk: 'muncul' });
      if (b.hasil) a.push({ id: 'sm', buat: () => ubin('=', NADA.jingga, { l: 7, t: 7, huruf: 5 }), p: [2, 14, 2], masuk: 'muncul' }), mat('Y', b.hasil, 13, NADA.hijau, null);
      return { aktor: a, mon: MON, ket: salah ? '3 ≠ 4' : b.cocok ? '3 = 3 ✓' : undefined };
    }
    if (s.iou) return { aktor: [], mon: MON, geser: { label: t('geser', 'shift'), min: 0, maks: 160, langkah: 4, awal: [24, 40, 160][i] ?? 24, buat: (g) => {
      const K = 0.185, G = [120, 120, 160, 160], P = [120 + g, 120 + g * 0.4, 160, 150], w = Math.max(0, Math.min(G[0]! + 160, P[0]! + 160) - Math.max(G[0]!, P[0]!)), h = Math.max(0, Math.min(G[1]! + 160, P[1]! + 150) - Math.max(G[1]!, P[1]!)), ir = w * h, iou = ir / (160 * 160 + 160 * 150 - ir);
      const kotak = (id: string, q: number[], warna: number, z: number, putus = false): Aktor => ({ id, buat: () => bingkaiDeteksi(q[2]! * K, q[3]! * K, warna, putus), p: [-56 + (q[0]! + q[2]! / 2 - 120) * K, 44 - (q[1]! + q[3]! - 120) * K, z], masuk: 'muncul' });
      const b = [kotak('gt', G, 0x5ff08a, 4, true), kotak('pred', P, 0x5fb4ff, 7)];
      if (w > 4 && h > 4) b.push({ id: 'iris', rupa: `${Math.round(w * K)}x${Math.round(h * K)}`, buat: () => ubin('', NADA.kuning, { l: Math.max(1, Math.round(w * K)), t: Math.max(1, Math.round(h * K)), d: 2 }), p: [-56 + (P[0]! + w / 2 - 120) * K, 44 - (P[1]! + h - 120) * K, 2], masuk: 'diam' });
      b.push(papanKartu('hasil', [23, 24, 0], { l: 28, judul: 'IoU', warna: iou >= 0.5 ? NADA.hijau : NADA.merah, huruf: 6, baris: [iou.toFixed(2)] }, { masuk: 'diam' }), { id: 'k1', buat: () => ubin(t('jawaban', 'truth'), 0x23804a, { l: 26, t: 6, huruf: 3.8 }), p: [23, 14, 0], masuk: 'muncul' }, { id: 'k2', buat: () => ubin(t('prediksi', 'prediction'), 0x1f6fc0, { l: 26, t: 6, huruf: 3.8 }), p: [23, 6, 0], masuk: 'muncul' });
      return { aktor: b, ket: iou >= 0.5 ? 'IoU ≥ 0.5 ✓' : 'IoU < 0.5' };
    } } };
    if (s.kotak) {
      const K = 0.172, X = (x: number) => -60 + (x - 40) * K, Y = (y: number) => 55 - (y - 85) * K, W: Record<string, number> = { tp: 0x4be08a, fp: 0xff5a5a, fn: 0xffc93a, buang: 0x98a1ba, simpan: 0x4be08a, aktif: 0xffc93a };
      a.push({ id: 'foto', buat: () => papanGambar(88, 50, 0x5b6586), p: [-16, 0, -8], masuk: 'jatuh', data: { kunci: 'tanah', lukis: TANAH } });
      [[130, 170], [330, 160], [231, 311]].forEach(([x, y], k) => a.push({ id: `sw${k}`, buat: () => sawit(9), p: [X(x!), Y(y!) - 12, -3], masuk: 'muncul', tunda: 0.2 + k * 0.1 }));
      if (s.kotak.gt) a.push({ id: 'semak', buat: () => pohonSuara(), p: [X(455), Y(322) - 8, -3], k: 0.5, masuk: 'muncul' });
      const buat = (id: string, q: { x: number; y: number; w: number; h: number; skor?: number; st?: string }, warna: number, z: number, putus: boolean, teks?: string, geser?: Partial<NonNullable<Aktor['label']>>): Aktor => ({ id, rupa: `${warna}`, buat: () => bingkaiDeteksi(q.w * K, q.h * K, warna, putus), p: [X(q.x + q.w / 2), Y(q.y + q.h), z], k: q.st === 'aktif' ? 1.06 : 1, masuk: 'muncul', tunda: 0.3, label: teks ? { teks, kode: true, warna: q.st === 'fp' ? '#b52a2c' : q.st === 'fn' ? '#b06f05' : q.st === 'tp' || q.st === 'simpan' ? '#23804a' : '#1f43bf', ...geser } : undefined });
      s.kotak.gt?.forEach((q, k) => a.push(buat(`g${k}`, q, q.st === 'fn' ? W.fn! : 0x4be08a, 4, true, q.st === 'fn' ? 'FN' : undefined)));
      s.kotak.daftar.forEach((q, k) => { if (q.st !== 'buang') a.push(buat(`k${k}`, q, W[q.st ?? ''] ?? 0x4f9dff, 6 + k * 0.6, false, `${q.st === 'tp' ? 'TP ' : q.st === 'fp' ? 'FP ' : ''}${q.skor}`, !s.kotak!.gt && (k === 1 || k === 4) ? { bawah: true, y: 0 } : k === 2 ? { y: q.h * K + 8 } : undefined)); });
      return { aktor: a, mon: MON, kam: { x: 0, y: 25, j: 142 } };
    }
    if (s.produksi) { const p = s.produksi; a.push(papanKartu('daftar', [-19, 1, 0], { l: 80, judul: t('siap produksi?', 'ready for production?'), warna: p.selesai === p.item.length ? NADA.hijau : NADA.ungu, huruf: 4.3, baris: p.item.map((q, k) => ({ t: n(q), cek: k < p.selesai ? true : null, latar: k < p.selesai ? '#d5f5e1' : undefined })) }, { masuk: 'diam' })); return { aktor: a, mon: MON }; }
    const q = s.lomba!;
    if (q.profil) { q.profil.forEach((p, k) => a.push({ id: `p${k}`, buat: () => batang({ w: 16, d: 10, warna: k ? NADA.langit : NADA.merah, maks: 40 }), p: [-48 + k * 27, 7, 0], masuk: 'diam', data: { h: Math.max(1, p.ms / 24), tunda: k * 0.2 }, label: { teks: `${p.ms} ms`, kode: true, warna: k ? '#1f43bf' : '#b52a2c', y: p.ms / 24 + 3 } }, { id: `pn${k}`, buat: () => ubin(n(p.f), NADA.tinta, { l: 26, t: 6, huruf: 3.6, d: 12 }), p: [-48 + k * 27, 0, 1], masuk: 'muncul' })); return { aktor: a, mon: MON, kam: { x: 0, y: 24, j: 142 } }; }
    ([['loop', 23, NADA.merah], ['numpy', 3, NADA.hijau]] as const).forEach(([id, y, w]) => a.push({ id: `jl-${id}`, buat: () => ubin('', NADA.abuTua, { l: 88, t: 2, d: 14 }), p: [-16, y, 0], masuk: 'muncul' }, { id: `nm-${id}`, buat: () => ubin(id === 'loop' ? 'for loop' : 'NumPy', w, { l: 24, t: 5, huruf: 3.6, d: 2 }), p: [-44, y - 2, 8], masuk: 'muncul' }, { id: `gr-${id}`, buat: () => bingkaiDeteksi(3, 15, 0xffd23f), p: [26, y + 2, 4], masuk: 'muncul' }));
    a.push({ id: 'kura', buat: kura, p: [q.loop ? -38 : -48, 25, 2], masuk: 'jatuh', h: 0.5, k: 0.9, label: q.loop ? { teks: '2.84 s', kode: true, warna: '#b52a2c' } : undefined }, { id: 'roket', buat: roket, p: [q.vektor ? 14 : -45, 6, 2], masuk: 'jatuh', h: 1, k: 0.9, label: q.vektor ? { teks: '0.031 s', kode: true, warna: '#23804a' } : undefined });
    void l;
    return { aktor: a, mon: MON };
  },
});
export default visual(isi);
