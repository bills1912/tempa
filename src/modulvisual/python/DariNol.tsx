/** Visual voxel: algoritma dari nol. Bola menuruni lembah loss, kurva sigmoid, jaringan neuron, kernel yang bergeser, lintasan SGD dan Adam, serta k-means. */
import type { Aktor, Tali } from '../voxel/mesin';
import { NADA, batang, bingkaiDeteksi, bolaDuri, lembah, lukis, neuron, nilai, papanGambar, perisai, titik, ubin } from '../voxel/benda';
import { MON, papanSebar } from '../voxel/rangkai';
import { papanKartu, susun, visual, type Terjemah } from '../voxel/susun';
import { CITRA, DAFTAR, DATA, KERNEL, LAPIS, loss } from './isi/DariNol';

const EN: Terjemah = {
  gd: { nama: 'gradient descent', kata: [
    'The model is `y = w·x`. The MSE loss forms a **valley**; our goal is to find the w at the bottom. We start from a guess, w = 0.2: the line is too flat.',
    'Calculate the **gradient** (the slope of the valley where the ball sits), then step the opposite way: `w -= lr * grad`. The red line gets steeper too.',
    'Step 2: closer to the bottom the slope gets smaller, so the steps get smaller too.', 'Step 3: closer to the bottom the slope gets smaller, so the steps get smaller too.', 'Step 4: closer to the bottom the slope gets smaller, so the steps get smaller too.',
    '`lr` (the learning rate) sets the step size. Too big: the ball jumps over the valley and explodes; too small: painfully slow.'] },
  sigmoid: { nama: 'a stable sigmoid', kata: [
    'The **sigmoid** squeezes any number into the range 0–1: logistic regression uses it to turn a score into a probability.',
    'z = 0 → 0.5 (undecided).', 'z = 3 → 0.953: fairly sure it\'s class 1.',
    'The problem: for z = −1000, `np.exp(-z)` = exp(1000) **overflows** to inf and a warning appears.',
    'The **stable** version: for negative z, use the form `exp(z) / (1 + exp(z))`, which never takes exp of a large positive number. Same result, no overflow.'] },
  mlp: { nama: 'MLP & backprop', kata: [
    'An **MLP**: layers of neurons connected to each other. Every line is one weight.',
    '**Forward pass**: the input flows forward layer by layer: `h = relu(X @ W1 + b1)` …until the output probability.',
    'Compare it with the label → **loss** (binary cross-entropy).',
    '**Backpropagation**: the loss gradient flows **backwards** (red) with the chain rule, telling every weight which way to move.',
    'The weights are updated, and this repeats thousands of times: the loss goes down. Check gradients against a small numeric difference to make sure backprop is right.'] },
  konv: { nama: 'convolution & pooling', kata: [
    '**Convolution**: a small 3×3 kernel slides over the image. At every position: multiply element by element, then add up → one number.',
    ...DAFTAR.find((d) => d.id === 'konv')!.langkah.slice(1, 6).map((l, k) => { const m = l.kata.match(/-?\d+/g) ?? []; return k === 0 ? `Top left position: the result is ${m[0]}. This kernel detects **vertical edges** (bright left, dark right = positive).` : k === 4 ? 'All positions done: a 3×3 feature map. One kernel = one pattern to look for; a CNN learns the kernel values by itself.' : `Slide → position ${m[0]}: ${m[1]}.`; }),
    '**Max pooling** takes the largest value in the window: the size shrinks, the strongest response stays.'] },
  adam: { nama: 'Adam & lr schedules', kata: [
    'A **stretched** loss valley: steep up and down, gentle left and right. The bottom is at the yellow dot.',
    'SGD (pink) bounces in a zigzag on the steep side and creeps along the gentle direction.',
    '**Adam** keeps an average of the gradients (*momentum* `m`) and an average of their squares (`v`), so every direction gets its own step size: a smooth path to the bottom.',
    '**Learning rate schedules**: lr is reduced step by step (step decay / cosine), so steps are large at first and fine at the end.'] },
  kmeans: { nama: 'K-Means from scratch', kata: [
    'K-Means from scratch. The points have no group yet.',
    '**k-means++**: the first center is random; the next ones are chosen with a probability proportional to the squared distance to the nearest center, so they tend to be **far apart**.',
    '**Lloyd** step 1: every point joins its nearest center.',
    'Step 2: each center moves to the average of its members. Repeat until nothing changes.'] },
};
const PT: [number, number][] = Array.from({ length: 36 }, (_, k) => { const c = [[150, 140], [380, 150], [260, 300]][k % 3]!, r = 6.5 * Math.sqrt(k + 1); return [c[0]! + Math.cos(k * 2.4) * r, c[1]! + Math.sin(k * 2.4) * r * 0.85]; });
const isi = susun({
  judul: ['Algoritma dari nol', 'Algorithms from scratch'], daftar: DAFTAR, en: EN,
  nama: { 'meledak': 'explodes', lambat: 'slow', sigmoid_naif: 'sigmoid_naive', stabil: 'stable', maju: 'forward', jendela: 'window', citra: 'image', pusat: 'centers', jarak: 'dist', baru: 'new', konvergen: 'converged' },
  tema: { gd: 'salju', sigmoid: 'padang', mlp: 'malam', konv: 'sakura', adam: 'senja', kmeans: 'gugur' },
  gambar: (s, { t, i }) => {
    const a: Aktor[] = [];
    if (s.gd) {
      const g = s.gd, N = 58, h = (w: number) => 3 + loss(w) * 0.82, x = (w: number) => -61 + (w / 4) * N;
      a.push({ id: 'lembah', buat: () => lembah(N, (k) => h((k / N) * 4)), p: [-61, 0, -2], masuk: 'muncul' });
      g.jejak.forEach((w, k) => a.push({ id: `j${k}`, buat: () => titik(NADA.abu, 1.4), p: [x(w), h(w) + 0.5, 0], masuk: 'muncul' }));
      a.push({ id: 'bola', buat: () => titik(NADA.jingga, 3.4), p: [x(g.w), h(g.w) + 0.5, 0], masuk: 'jatuh', h: 3, label: { teks: `w = ${g.w.toFixed(2)}`, kode: true, warna: '#c2450f' } });
      a.push({ id: 'plot', buat: () => papanGambar(32, 30), p: [18, 2, -2], masuk: 'jatuh', data: { kunci: `w${g.w}`, lukis: (c: CanvasRenderingContext2D, w: number, b: number) => { const q = (px: number, py: number): [number, number] => [18 + (px / 5.6) * (w - 30), b - 18 - (py / 11.5) * (b - 34)]; lukis.garis(c, [q(0, 0), q(0, 11.5)], '#b9c3dc', 3); lukis.garis(c, [q(0, 0), q(5.6, 0)], '#b9c3dc', 3); lukis.garis(c, [q(0, 0), q(5.4, 5.4 * g.w)], '#e8413c', 8); DATA.forEach(([px, py]) => lukis.titik(c, ...q(px, py), 9, '#2c5cf0')); } }, label: { teks: 'y = w·x', kode: true, warna: '#b52a2c' } });
      return { aktor: a, mon: MON, ket: `loss = ${loss(g.w).toFixed(2)}`, kam: { x: 0, y: 24, j: 142 } };
    }
    if (s.sig) {
      const z = s.sig.z, f = (v: number) => 1 / (1 + Math.exp(-v)), l = 84, tg = 40, P = { x: -18, y: 0, z: -4 }, X = (v: number) => P.x + (v / 8) * (l / 2 - 3), Y = (v: number) => P.y + 8 + tg * (0.12 + v * 0.76);
      a.push({ id: 'papan', buat: () => papanGambar(l, tg), p: [P.x, P.y, P.z], masuk: 'jatuh', data: { kunci: 'sig', lukis: (c: CanvasRenderingContext2D, w: number, b: number, u: number) => { const q = (v: number): [number, number] => [w / 2 + (v / 8) * (w / 2) * (39 / 42), b * (0.88 - f(v) * 0.76)]; [0.12, 0.5, 0.88].forEach((y, k) => { lukis.garis(c, [[0, b * y], [w, b * y]], '#d5dcee', 3, 1, [10, 8]); lukis.teks(c, ['1', '0.5', '0'][k]!, 24, b * y - 14, 24, '#5d688a'); }); lukis.garis(c, [[w / 2, 0], [w / 2, b]], '#d5dcee', 3); lukis.garis(c, Array.from({ length: 81 }, (_, k) => q(-8 + k * 0.2)), '#16ab8f', 9, u); } } });
      if (z !== undefined) a.push({ id: s.sig.meledak ? 'duri' : 'bola', buat: () => (s.sig!.meledak ? bolaDuri() : titik(NADA.jingga, 3)), p: [X(z), Y(f(z)) - 3, 3], masuk: 'jatuh', label: { teks: s.sig.meledak ? 'exp(1000) = inf' : s.sig.stabil ? 'z = -1000 → 0.0' : `z = ${z} → ${f(z).toFixed(3)}`, kode: true, warna: s.sig.meledak ? '#b52a2c' : '#c2450f' } });
      if (s.sig.stabil) a.push({ id: 'perisai', buat: perisai, p: [X(z!) + 17, 12, 6], k: 1.2, masuk: 'jatuh', tunda: 0.4 });
      return { aktor: a, mon: MON };
    }
    if (s.mlp) {
      const m = s.mlp, W = [NADA.langit, NADA.toska, NADA.toska, NADA.jingga], p = (c: number, r: number): [number, number, number] => [-54 + c * 24, 20 + (r - (LAPIS[c]! - 1) / 2) * 11.5, (r % 2) * 5], tali: Tali[] = [], mundur = m.arah === 'mundur';
      LAPIS.forEach((n, c) => { for (let r = 0; r < n; r++) { a.push({ id: `n${c}${r}`, buat: () => neuron(W[c]!, 3.6), p: p(c, r), masuk: 'jatuh', tunda: c * 0.12 + r * 0.04, data: m.arah === 'diam' ? {} : { mulai: 0.3 + (mundur ? 3 - c : c) * 0.5 } }); if (c < 3) for (let q = 0; q < LAPIS[c + 1]!; q++) tali.push({ id: `${c}${r}${q}${m.arah}`, dari: `n${c}${r}`, ke: `n${c + 1}${q}`, lurus: true, tipis: true, warna: mundur ? 0xff5a5a : m.arah === 'maju' ? 0x5ff0c8 : 0x7f92d8 }); } });
      ['X', 'h1', 'h2', 'p'].forEach((q, c) => a.push({ id: `l${c}`, buat: () => ubin(q, NADA.tinta, { l: 10, t: 6, huruf: 4 }), p: [-54 + c * 24, 47, -3], masuk: 'muncul' }));
      if (m.loss) a.push(papanKartu('loss', [22, 0, 2], { l: 20, judul: 'loss', warna: NADA.merah, baris: [m.loss], huruf: 5 }, { masuk: 'jatuh' }));
      return { aktor: a, tali, mon: MON, tag: m.arah === 'maju' ? 'forward' : mundur ? 'backward' : undefined };
    }
    if (s.konv) {
      const k = s.konv, L = 8, S = 8.6, br = Math.floor(k.pos / 3), kl = k.pos % 3;
      CITRA.forEach((b, r) => b.forEach((v, c) => { const di = k.pos >= 0 && r >= br && r < br + 3 && c >= kl && c < kl + 3; a.push({ id: `c${r}${c}`, buat: () => ubin(String(v), v ? NADA.kuning : 0x39477f, { l: L, t: L, huruf: 4.6 }), p: [-55 + c * S, 37 - r * S, di ? 4 : 0], masuk: 'muncul', tunda: (r + c) * 0.03 }); }));
      a.push({ id: 'jc', buat: () => ubin(t('citra', 'image'), NADA.tinta, { l: 20, t: 6, huruf: 4 }), p: [-38, 47.5, -1], masuk: 'muncul' }, { id: 'jk', buat: () => ubin('kernel', NADA.tinta, { l: 20, t: 6, huruf: 4 }), p: [-1, 47.5, -1], masuk: 'muncul' }, { id: 'jo', buat: () => ubin(k.pool ? 'max pooling' : 'feature map', NADA.tinta, { l: 26, t: 6, huruf: 3.8 }), rupa: `${k.pool}`, p: [25, 20, -1], masuk: 'muncul' });
      if (k.pos >= 0) a.push({ id: 'jendela', buat: () => bingkaiDeteksi(28, 28, 0xff6f2c), p: [-55 + (kl + 1) * S, 36 - (br + 2) * S - 1, 7], masuk: 'muncul' });
      KERNEL.forEach((b, r) => b.forEach((v, c) => a.push({ id: `k${r}${c}`, buat: () => ubin(String(v), v > 0 ? NADA.hijau : v < 0 ? NADA.merah : NADA.abu, { l: 7, t: 7, huruf: 4.2 }), p: [-8.6 + c * 7.6, 39 - r * 7.6, 2], masuk: 'muncul' })));
      const maks = Math.max(...k.peta.map((v) => v ?? -9));
      k.peta.forEach((v, j) => { const so = j === k.pos || (k.pool && v === maks && k.peta.indexOf(maks) === j); a.push({ id: `o${j}`, rupa: `${v}-${so}`, buat: () => ubin(v === null ? '' : String(v), v === null ? 0xb9c3dc : so ? NADA.jingga : NADA.ungu, { l: 7, t: 7, huruf: 4.2 }), p: [17.4 + (j % 3) * 7.6, 12.6 - Math.floor(j / 3) * 6.3 + (k.pool ? 0 : 0), so ? 6 : 2], k: so ? 1.15 : k.pool ? 0.85 : 1, masuk: 'muncul' }); });
      if (k.pool) a.push({ id: 'maks', buat: () => nilai(String(maks), 'khusus', { t: 12, huruf: 7 }), p: [-10, 2, 8], masuk: [18, 10, 6], h: 14, tunda: 0.6, label: { teks: 'max', kode: true, warna: '#b06f05' } });
      return { aktor: a, mon: { p: [57, 0, -15], k: 0.55 }, kam: { x: 0, y: 26, j: 142 } };
    }
    if (s.opt) {
      const n = Math.min(s.opt.langkah, 14), sgd: [number, number][] = [[-210, -70]], adam: [number, number][] = [[-210, -70]];
      for (let k = 0; k < 14; k++) { const [x, y] = sgd[k]!; sgd.push([x * 0.9 + 4, -y * 0.82]); const [ax, ay] = adam[k]!; adam.push([ax * 0.78, ay * 0.7]); }
      a.push({ id: 'papan', buat: () => papanGambar(66, 42), p: [-27, 0, -4], masuk: 'jatuh', data: { kunci: `o${n}`, lukis: (c: CanvasRenderingContext2D, w: number, b: number, u: number) => { const q = ([x, y]: [number, number]): [number, number] => [w / 2 + 40 + x * (w / 560), b / 2 + y * (b / 230)]; [1, 0.78, 0.56, 0.34, 0.14].forEach((r, k) => { c.fillStyle = ['#cfe0ff', '#a9c6fb', '#7fa8f4', '#557fe6', '#2f55c8'][k]!; c.beginPath(); c.ellipse(w / 2 + 40, b / 2, w * 0.52 * r, b * 0.46 * r, 0, 0, 7); c.fill(); }); if (n) { lukis.garis(c, sgd.slice(0, n + 1).map(q), '#ff5a9e', 6, u); if (n > 6) lukis.garis(c, adam.slice(0, n + 1).map(q), '#4be08a', 8, u); } lukis.titik(c, ...q([-210, -70]), 9, '#1a2045'); lukis.titik(c, w / 2 + 40, b / 2, 10, '#ffb928'); } } });
      a.push({ id: 'ls', buat: () => ubin('SGD', NADA.merahMuda, { l: 16, t: 7, huruf: 4.4 }), p: [16, 36, -2], masuk: 'muncul' }, { id: 'la', buat: () => ubin('Adam', NADA.hijau, { l: 18, t: 7, huruf: 4.4 }), p: [16, 27, -2], masuk: 'muncul' });
      if (s.opt.jadwal) [1, 0.5, 0.25].forEach((v, k) => a.push({ id: `lr${k}`, buat: () => batang({ w: 7, d: 7, warna: NADA.kuning, maks: 22 }), p: [11 + k * 9, 0, 6], masuk: 'diam', data: { h: v * 18, tunda: 0.3 + k * 0.3 }, label: k === 0 ? { teks: 'lr', kode: true, warna: '#b06f05' } : undefined }));
      return { aktor: a, mon: MON };
    }
    const k = s.km!, W = [NADA.langit, NADA.merahMuda, NADA.hijau], X = (x: number) => (x - 80) / 370, Y = (y: number) => 1 - (y - 80) / 285;
    const dekat = (p: [number, number]) => k.pusat.reduce((b, c, j) => ((p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 < (p[0] - k.pusat[b]![0]) ** 2 + (p[1] - k.pusat[b]![1]) ** 2 ? j : b), 0);
    a.push(...papanSebar({ titik: PT.map((p) => ({ x: X(p[0]), y: Y(p[1]), w: k.tahap >= 2 ? W[dekat(p)]! : NADA.abu })), pusat: k.pusat.map(([x, y], j) => ({ x: X(x), y: Y(y), w: W[j]! })) }));
    void i;
    return { aktor: a, mon: MON };
  },
});
export default visual(isi);
