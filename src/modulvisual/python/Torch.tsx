/** Visual voxel: PyTorch. Tensor sebagai tumpukan kubus, graf autograd, layer sebagai stasiun, lima langkah training melingkar, nampan mini-batch. */
import type { Aktor, Tali } from '../voxel/mesin';
import { NADA, batang, lukis, nampan, papanGambar, titik, ubin } from '../voxel/benda';
import { MON, jalurStasiun } from '../voxel/rangkai';
import { susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR, LANGKAH_LOOP } from './isi/Torch';

const EN: Terjemah = {
  tensor: { nama: 'tensors', kata: [
    'A **tensor** = PyTorch\'s multidimensional array (much like NumPy) that can run on a GPU and record gradients. Here the shape is `(4, 3)`: 4 samples, 3 features.',
    'A batch of RGB images has more dimensions: `(batch, channel, height, width)`. The stack of colours = channels.',
    '`x[:, 0]` takes the first column of every row (the yellow cubes).',
    '`view` / `reshape` rearranges the same cubes: 12 elements become `(2, 6)`. The number of elements has to stay the same.',
    'The model and the data have to be on the **same device** with matching dtypes (`float32`). The most common beginner errors: shape, dtype or device don\'t match.'] },
  autograd: { nama: 'autograd', kata: [
    '`requires_grad=True` makes PyTorch **record** every operation in a computation graph.',
    'Forward: values flow ahead: 2 × 3 = 6, + 1 = 7, loss = (7 − 10)² = 9.',
    '`loss.backward()`: gradients flow **backwards** through the chain rule. dloss/dw = 2(7 − 10) × x = −12.',
    'Update inside `torch.no_grad()` (don\'t record it), then **zero** the gradients: PyTorch **adds up** gradients every time `backward` is called.'] },
  modul: { nama: 'nn.Module', kata: [
    '`nn.Module` is the container for a model. Layers are registered in `__init__`; here through `nn.Sequential`.',
    '`forward` runs when you call `model(x)`: the data passes the layers one by one. `Linear(8, 16)` = `x @ W.T + b`.',
    'ReLU cuts negative values to 0: the source of non-linearity.',
    'Dropout switches off a random 20% of the neurons **only during** `model.train()`; it is inactive in `model.eval()`.',
    'The last Linear gives 1 number (a logit).',
    'All weights are registered automatically in `model.parameters()`: 8×16+16 + 16×1+1 = **161** parameters, ready to hand to the optimizer.'] },
  loop: { nama: 'the training loop', kata: [
    '**1. Forward**: the model makes a prediction.', '**2. Loss**: how wrong the prediction is.', '**3. zero_grad**: clear the gradients left from the previous step (remember: gradients pile up).',
    '**4. backward**: calculate the gradients of all parameters.', '**5. step**: the optimizer updates the weights. One round is complete.',
    'The circle runs for every batch, every epoch. The loss curve goes down: the model is learning. These five steps come in the **same order** in almost every PyTorch project.',
    'Evaluate with `model.eval()` and `torch.no_grad()`: Dropout/BatchNorm switch mode and no graph is recorded.'] },
  loader: { nama: 'DataLoader & classification', kata: [
    '`TensorDataset` wraps (X, y) pairs per sample: 16 numbered samples.',
    '`DataLoader(batch_size=4, shuffle=True)`: every epoch the order is **shuffled**, then divided into trays of 4.',
    'Mini-batches make training fit into memory, and their gradients are a bit "noisy" (which actually helps to escape narrow valleys).',
    'Multi-class classification: the output = one **logit** per class. `CrossEntropyLoss` already contains the softmax; to read probabilities use `softmax`, class = `argmax`.'] },
};
const KOCOK = [6, 11, 2, 14, 9, 0, 13, 4, 15, 7, 1, 10, 3, 12, 5, 8];
const isi = susun({
  judul: ['PyTorch bekerja', 'PyTorch at work'], daftar: DAFTAR, en: EN,
  nama: { kolom0: 'col0', Jaringan: 'Network', kelas: 'label', kucing: 'cat', parameter: 'parameters' },
  tema: { tensor: 'pantai', autograd: 'malam', modul: 'gugur', loop: 'padang', loader: 'sakura' },
  gambar: (s, { n, t, l }) => {
    const a: Aktor[] = [];
    if (s.kubus) {
      const q = s.kubus, W = q.tumpuk > 1 ? [NADA.merah, NADA.hijau, NADA.biru] : [NADA.langit], L = 10, S = 10.8, x0 = -22 - ((q.kolom - 1) * S) / 2 - (q.tumpuk - 1) * 5;
      for (let z = q.tumpuk - 1; z >= 0; z--) for (let r = 0; r < q.baris; r++) for (let c = 0; c < q.kolom; c++) { const k = r * q.kolom + c, so = q.sorot?.(r, c); a.push({ id: `${z}-${k}`, rupa: `${so}-${W[z]}`, buat: () => ubin('', so ? NADA.kuning : W[z]!, { l: L, t: L - 1, d: 10 }), p: [x0 + c * S + z * 14, (q.baris - 1 - r) * S + z * 6, (so ? 7 : 0) - z * 13], masuk: 'jatuh', tunda: k * 0.04 + z * 0.2, h: 6 }); }
      return { aktor: a, mon: MON, ket: n(q.label) };
    }
    if (s.graf) {
      const g = s.graf, tali: Tali[] = [], mundur = g.arah === 'mundur', X = (x: number) => -52 + (x - 80) * 0.18, Y = (y: number) => 41 - (y - 140) * 0.2;
      g.simpul.forEach((q) => { const daun = !q.dari, w = q.id === 'loss' ? NADA.merah : daun ? (q.id === 'x' ? NADA.langit : NADA.toska) : NADA.jingga;
        a.push({ id: q.id, buat: () => ubin(q.label, w, { l: q.id === 'loss' ? 16 : 12, t: 11, huruf: q.label.length > 1 ? 5 : 7, d: 7 }), p: [X(q.x), Y(q.y), 0], masuk: 'jatuh', label: q.nilai ? { teks: q.nilai, kode: true, warna: '#1f43bf', t: g.arah === 'maju' ? (q.x - 80) / 260 : 0 } : undefined });
        if (q.grad) a.push({ id: `g-${q.id}`, buat: () => ubin(`grad ${q.grad}`, NADA.merah, { l: 22, t: 6, huruf: 3.8 }), p: [X(q.x) + (q.id === 'w' ? 0 : 19), Y(q.y) - (q.id === 'w' ? 8 : 0), 3], masuk: 'muncul', tunda: 1 });
        q.dari?.forEach((d) => tali.push({ id: `${d}-${q.id}-${g.arah}`, dari: mundur ? q.id : d, ke: mundur ? d : q.id, lurus: true, warna: mundur ? 0xff5a5a : g.arah === 'maju' ? 0x5ff0c8 : 0x8fa2e8 })); });
      return { aktor: a, tali, mon: MON, tag: g.arah === 'maju' ? 'forward' : mundur ? 'backward' : undefined };
    }
    if (s.modul) { const m = s.modul; return { aktor: jalurStasiun(m.lapis.map((q) => ({ nama: q.nama, sub: q.param })), m.total ? 4 : m.aktif, false, m.total ? 'y' : 'x'), mon: MON, ket: m.total && n(m.total) }; }
    if (s.roda) {
      const r = s.roda, akt = r.langkah % 5, POS = [[-28, 44], [-12, 29], [-12, 9], [-44, 9], [-44, 29]] as const, px = (k: number, f = 1) => -28 + (POS[k]![0] + 28) * f, py = (k: number, f = 1) => 22 + (POS[k]![1] - 22) * f, tali: Tali[] = [];
      LANGKAH_LOOP.forEach((q, k) => { a.push({ id: `r${k}`, rupa: `${k === akt}`, buat: () => ubin(`${k + 1} ${q}`, k === akt ? NADA.jingga : NADA.biru, { l: 30, t: 8, huruf: 3, d: 5 }), p: [px(k), py(k), k === akt ? 4 : 0], k: 1, masuk: 'jatuh', tunda: k * 0.12 }); tali.push({ id: `rt${k}`, dari: `r${k}`, ke: `r${(k + 1) % 5}`, lurus: true, warna: 0xffd23f }); });
      a.push({ id: 'bola', buat: () => titik(NADA.kuning, 3), p: [px(akt, 0.42), py(akt, 0.42), 9], masuk: 'jatuh', h: 2 });
      a.push({ id: 'kurva', buat: () => papanGambar(26, 26), p: [22, 2, -3], masuk: 'jatuh', data: { kunci: `k${r.loss.length}`, lukis: (c: CanvasRenderingContext2D, w: number, b: number, u: number) => { const q = (v: number, k: number): [number, number] => [24 + (k / 9) * (w - 44), b - 24 - v * (b - 60)]; lukis.garis(c, [[24, 20], [24, b - 24], [w - 14, b - 24]], '#b9c3dc', 4); lukis.garis(c, r.loss.map(q), '#e8413c', 8, u); r.loss.forEach((v, k) => { if (k / r.loss.length <= u) lukis.titik(c, ...q(v, k), 7, '#1a2045'); }); } }, label: { teks: 'loss', kode: true, warna: '#b52a2c' } });
      return { aktor: a, tali, mon: MON, tag: l.siapa === 'cek' ? 'model.eval()' : undefined };
    }
    const d = s.loader!, urut = d.kocok ? KOCOK : Array.from({ length: 16 }, (_, k) => k), x = (b: number) => -44 + (b % 2) * 41;
    if (d.tampil) for (let b = 0; b < 4; b++) a.push({ id: `np${b}`, buat: () => nampan(38, b < d.tampil ? 0xb8834f : 0x9aa5c9), rupa: `${b < d.tampil}`, p: [x(b), b < 2 ? 20 : 2, 2], masuk: 'jatuh', tunda: b * 0.1, label: { teks: `batch ${b + 1}`, kode: true, warna: '#7a4a1c', bawah: true, y: 0 } });
    urut.forEach((v, k) => { const b = k >> 2, isi = b < d.tampil; a.push({ id: `s${v}`, buat: () => ubin(String(v), [NADA.langit, NADA.toska, NADA.kuning, NADA.merahMuda][v >> 2]!, { l: 8, t: 8, huruf: 4.4, d: 7 }), p: !d.tampil ? [-54 + (k % 8) * 10, 24 - (k >> 3) * 12, 2] : isi ? [x(b) - 13.5 + (k % 4) * 9, (b < 2 ? 20 : 2) + 3, 2] : [-54 + (k - d.tampil * 4) * 9.4, 44, 0], k: 1, masuk: 'jatuh', tunda: k * 0.05, h: 8 }); });
    if (d.softmax) d.softmax.forEach((v, k) => a.push({ id: `sm${k}`, buat: () => batang({ w: 6, d: 6, warna: k ? NADA.abu : NADA.hijau, maks: 32 }), p: [21 + k * 8, 0, 6], masuk: 'diam', data: { h: v * 38, tunda: k * 0.2 }, label: { teks: `${[t('kucing', 'cat'), t('anjing', 'dog'), t('burung', 'bird')][k]} ${v}`, warna: k ? '#5b6586' : '#23804a', y: v * 38 + 3 + k * 1 } }));
    return { aktor: a, mon: MON, ket: d.softmax ? 'argmax → 0' : undefined };
  },
});
export default visual(isi);
