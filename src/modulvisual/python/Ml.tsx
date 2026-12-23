/** Visual voxel: machine learning. Split, confusion matrix, pipeline stasiun, K-fold, k-means, regularisasi dan ambang dengan penggeser, serta hutan yang memberi suara. */
import type { Aktor } from '../voxel/mesin';
import { NADA, batang, lukis, nampan, nilai, papanGambar, pohonSuara, titik, tugu, ubin } from '../voxel/benda';
import { MON, jalurStasiun, kotakMatriks, papanSebar } from '../voxel/rangkai';
import { papanKartu, susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Ml';

const EN: Terjemah = {
  split: { nama: 'stratified split', kata: [
    '30 patients, only 6 of them positive (red). A model has to be tested on data it has **never seen** during training.',
    'A plain random split can be unlucky: the test data happens to have almost no positive patients, so the score misleads you.',
    '`stratify=y` keeps the **class proportions** in train and test almost equal (here 1 of the 6 test rows is positive, as close to 20% as possible).'] },
  metrik: { nama: 'classification metrics', kata: [
    'A confusion matrix breaks 200 predictions into four boxes.', '**TP** 40 correctly detected, **FN** 10 missed.', '**FP** 15 false alarms, **TN** 135 correctly rejected.',
    'Accuracy 87.5% sounds good, but **recall** = TP/(TP+FN) = 0.80 and **precision** = TP/(TP+FP) = 0.73. For a disease, FN is usually the most costly: look at recall.'] },
  pipeline: { nama: 'Pipeline', kata: [
    'A `Pipeline` strings preprocessing steps and the model together into **one object**. Data flows from station to station.',
    '`ColumnTransformer` sends numeric columns to the scaler...', '...and category columns to one-hot, then the results are joined.',
    'The model comes last. One `fit` trains everything; one `predict` applies **exactly the same** steps to new data.',
    'The biggest win: during cross-validation, preprocessing is `fit` again **inside** every fold. No leakage.'] },
  cv: { nama: 'K-fold & GridSearch', kata: [
    '`StratifiedKFold(5)` divides the training data into 5 folds with the class proportions kept.',
    'Round 1: the pink fold is for validation, the other four are for training.',
    'Round 2: the validation fold moves on. Every row gets its turn exactly once.', 'Round 3: the validation fold moves on. Every row gets its turn exactly once.',
    'Round 4: the validation fold moves on. Every row gets its turn exactly once.', 'Round 5: the validation fold moves on. Every row gets its turn exactly once.',
    '`GridSearchCV` repeats all of this for **every combination** of hyperparameters and picks the best average. 4 values of C × 5 folds = 20 training runs.'] },
  kmeans: { nama: 'unsupervised (k-means)', kata: [
    '**Unsupervised**: there are no labels. K-Means looks for k groups just from how close the points are.',
    'Three centers are placed (k-means++ spreads them far apart).',
    'Every point joins its nearest center, then every center moves to the average of its members. Repeat until nothing moves.',
    'Feature scale matters (it\'s all distances!), so standardize first. To choose k, compare the *silhouette score* for a few values of k.'] },
  regularisasi: { nama: 'regularization', kata: [
    'Regularization punishes large coefficients so the model doesn\'t *overfit*. **Move alpha** below the picture and watch the towers shrink.',
    '**Ridge** (L2) shrinks every coefficient **towards** zero, but rarely exactly to zero.',
    '**Lasso** (L1) cuts small coefficients to **exactly zero**: it selects features at the same time. Try a large alpha.',
    'For regression, report **MAE** (average error, in the original units) and **R²**. Standardize the features before regularizing, because the penalty depends on scale.'] },
  forest: { nama: 'random forest', kata: [
    'Imbalanced data: only 2% is fraud. A lazy model can always guess "safe" and still be 98% accurate.',
    'A **random forest**: many decision trees, each trained on a different random sample of rows and features.',
    'Every tree casts a vote for one transaction…',
    '…and the majority wins: 3 out of 5 say fraud. The trees\' mistakes cover for each other. `class_weight="balanced"` makes the rare class weigh more.'] },
  importance: { nama: 'permutation importance', kata: [
    '**Permutation importance**: shuffle one column of the test data, then measure how far the model\'s score drops.',
    'The `income` column is shuffled: the score plunges by 0.142. The model depends on it heavily.', '`age` is shuffled: down 0.061.', '`city` is shuffled: down 0.018.',
    '`row_id` is shuffled: the score barely changes. This feature is useless (good, because it is supposed to be).'] },
  ambang: { nama: 'thresholds & ROC-AUC', kata: [
    'A model gives a **probability score**, not a plain 0/1. The 0.5 threshold is only a default. **Move the threshold** below the picture.',
    'Low threshold → recall goes up (fewer missed), but precision goes down (more false alarms). The yellow dot on the ROC curve moves too.',
    '**ROC-AUC** sums up all thresholds at once: the chance that the model scores a random positive higher than a random negative. 0.5 = guessing, 1.0 = perfect.',
    'Choose the threshold from the real **cost of mistakes**, and choose it on validation data, not on test data.'] },
  bocor: { nama: 'transformers & no leaks', kata: [
    '**Data leakage**: the scaler is `fit` on all the data **before** the split. The mean and spread of the test data have already been "peeked at".',
    'As a result the validation score is too optimistic, and it crashes in production.',
    'A custom transformer (`fit` + `transform`, inheriting `BaseEstimator, TransformerMixin`) fits into a Pipeline. The Pipeline makes sure `fit` only sees that fold\'s training data.',
    'Now the validation score is honest and close to real-world performance.'] },
};
const KOEF = [3.2, -2.4, 1.8, 0.9, -0.6, 0.3];
const NEG = [0.05, 0.1, 0.15, 0.2, 0.22, 0.28, 0.3, 0.35, 0.4, 0.45, 0.52, 0.58, 0.62], POS = [0.32, 0.48, 0.55, 0.6, 0.66, 0.7, 0.75, 0.8, 0.86, 0.92];
const bagian = (v: number[], t: number) => v.filter((x) => x >= t).length / v.length;
const ROC = Array.from({ length: 101 }, (_, k) => k / 100).map((t): [number, number] => [bagian(NEG, t), bagian(POS, t)]).reverse();
const isi = susun({
  judul: ['Bengkel machine learning', 'The machine learning workshop'], daftar: DAFTAR, en: EN,
  nama: { positif: 'positive', 'isi NaN': 'fill NaN', numerik: 'numeric', kategori: 'category', pra: 'prep', kol_num: 'num_cols', kol_kat: 'cat_cols', kat: 'cat', skor: 'score', pusat: 'centers', 'ridge: 6 feature aktif': 'ridge: 6 active features', 'lasso: 3 feature aktif': 'lasso: 3 active features', pendapatan: 'income', umur: 'age', kota: 'city', id_baris: 'row_id', 'skor asli': 'base score', hasil: 'result', urut: 'ranked', ambang: 'threshold', 'ambang dipilih': 'threshold chosen', 'SEMUA data': 'ALL data', 'terlalu bagus': 'too good', 'dulu!': 'first!', 'fit di train': 'fit on train', jujur: 'honest', 'salah: praproses sebelum split': 'wrong: preprocessing before the split', 'benar: split dulu, fit di train saja': 'right: split first, fit on train only', BOCOR: 'LEAK', Rasio: 'Ratio', rasio: 'ratio', utang: 'debt', gaji: 'salary' },
  tema: { split: 'padang', metrik: 'salju', pipeline: 'pantai', cv: 'sakura', kmeans: 'malam', regularisasi: 'gugur', forest: ['gugur', 'hutan', 'hutan', 'hutan'], importance: 'senja', ambang: 'salju', bocor: ['senja', 'senja', 'padang', 'padang'] },
  gambar: (s, { n, t, i, l }) => {
    const a: Aktor[] = [];
    if (s.bola) {
      const { kelas, bagi, tingkat } = s.bola, uji = bagi ? (tingkat ? [0, 6, 12, 18, 24, 29] : [1, 7, 13, 19, 22, 28]) : []; let kt = 0, ku = 0;
      for (let r = 0; r < 3; r++) { a.push({ id: `rak${r}`, buat: () => nampan(bagi ? 58 : 84, 0xb8834f), rupa: `${bagi}`, p: [bagi ? -30 : -18, r * 12, 0], masuk: 'muncul' }); if (bagi) a.push({ id: `ru${r}`, buat: () => nampan(20, 0x5b6586), p: [16, r * 12, 0], masuk: 'muncul' }); }
      kelas.forEach((q, k) => { const u = uji.includes(k), j = u ? ku++ : kt++, kol = bagi ? (u ? 2 : 8) : 10; a.push({ id: `o${k}`, buat: () => titik(q ? NADA.merah : NADA.langit, 3), p: [u ? 11 + (j % kol) * 10 : (bagi ? -55 : -54) + (j % kol) * (bagi ? 7.1 : 8), 3 + (2 - Math.floor(j / kol)) * 12, 0], masuk: 'jatuh', tunda: k * 0.03, h: 14 }); });
      if (bagi) a.push({ id: 'lt', buat: () => ubin('train', NADA.biru, { l: 22, t: 7 }), p: [-30, 37, -2], masuk: 'muncul' }, { id: 'lu', buat: () => ubin('test', NADA.jingga, { l: 18, t: 7 }), p: [16, 37, -2], masuk: 'muncul', label: { teks: `${uji.filter((k) => kelas[k]).length} / 6 ${n('positif')}`, warna: tingkat ? '#23804a' : '#b52a2c' } });
      return { aktor: a, mon: MON };
    }
    if (s.cm) { a.push(...kotakMatriks(s.cm, s.cm.tampil, i === 3 ? 'FN' : undefined, -42, 24, 27)); if (i === 3) a.push(papanKartu('rm', [19, 8, 0], { l: 35, judul: 'recall / precision', warna: NADA.hijau, huruf: 3.4, baris: ['40 / (40 + 10) = 0.80', '40 / (40 + 15) = 0.73'] }, { masuk: 'jatuh' })); return { aktor: a, mon: MON }; }
    if (s.pipa) {
      const p = s.pipa; a.push(...jalurStasiun(p.stasiun.map((q) => ({ nama: n(q.nama), sub: q.sub && n(q.sub) })), p.di, p.bocor));
      if (p.judul) a.push(papanKartu('jd', [-16, 35, -4], { l: 84, baris: [n(p.judul)], huruf: 4.2, warna: p.bocor ? NADA.merah : NADA.hijau }, { apung: 0.4 }));
      return { aktor: a, mon: MON, ket: p.bocor && p.di === 3 ? '0.93 → 0.71' : undefined };
    }
    if (s.fold) {
      const f = s.fold;
      for (let r = 0; r <= Math.max(0, f.aktif); r++) { for (let c = 0; c < f.k; c++) { const v = f.aktif >= 0 && c === r; a.push({ id: `f${r}${c}`, rupa: `${v}`, buat: () => ubin(v ? 'val' : 'train', v ? NADA.merahMuda : NADA.langit, { l: 14, t: 8, huruf: 3.6 }), p: [-54 + c * 14.8, 40 - r * 9.6, v ? 5 : 1], k: r === f.aktif || f.aktif < 0 ? 1 : 0.94, masuk: r ? 'jatuh' : 'muncul', tunda: c * 0.08 }); } const sk = f.skor[r]; if (f.aktif >= 0 && sk != null) a.push({ id: `sk${r}`, buat: () => nilai(sk.toFixed(2), 'float', { t: 7, huruf: 4.4 }), p: [23, 40 - r * 9.6, 2], masuk: 'jatuh', tunda: 0.6 }); }
      return { aktor: a, mon: MON };
    }
    if (s.klaster) { const q = s.klaster, W = [NADA.langit, NADA.merahMuda, NADA.hijau], X = (x: number) => (x - 40) / 360, Y = (y: number) => 1 - (y - 45) / 270; a.push(...papanSebar({ titik: q.titik.map(([x, y, c]) => ({ x: X(x), y: Y(y), w: q.tahap >= 2 ? W[c]! : NADA.abu })), pusat: q.pusat?.map(([x, y], k) => ({ x: X(x), y: Y(y), w: W[k]! })) })); return { aktor: a, mon: MON }; }
    if (s.koef) return { aktor: [], mon: MON, geser: { label: 'alpha', min: 0, maks: 10, langkah: 0.5, awal: [1, 3, 5, 1][i] ?? 1, buat: (v) => {
      const b: Aktor[] = [], isiK = [KOEF.map((c) => c / (1 + v * 0.4)), KOEF.map((c) => Math.sign(c) * Math.max(0, Math.abs(c) - v * 0.35))];
      isiK.forEach((k, g) => { const x0 = -57 + g * 46; b.push({ id: `alas${g}`, buat: () => ubin('', NADA.abuTua, { l: 42, t: 1, d: 10 }), p: [x0 + 17, 19, 2], masuk: 'muncul' }, { id: `nm${g}`, buat: () => ubin(g ? 'Lasso (L1)' : 'Ridge (L2)', g ? NADA.ungu : NADA.biru, { l: 32, t: 7, huruf: 4.4 }), p: [x0 + 17, 46, -3], masuk: 'muncul' }); k.forEach((c, j) => b.push({ id: `k${g}${j}`, buat: () => batang({ w: 5, d: 6, warna: NADA.toska, maks: 28 }), p: [x0 + j * 6.8, c < 0 ? 19 : 20, 2], masuk: 'diam', data: { h: c * 6.6, warna: c < 0 ? NADA.merahMuda : NADA.toska }, label: Math.abs(c) < 0.005 ? { teks: '0', kode: true, warna: '#b06f05', y: 4 } : undefined })); });
      return { aktor: b, ket: `lasso: ${isiK[1]!.filter((c) => c !== 0).length} / 6 ${t('feature aktif', 'active features')}` };
    } } };
    if (s.hutan) { const h = s.hutan; h.suara.forEach((v, k) => { const buka = h.tampil > 0; a.push({ id: `ph${k}`, rupa: `${buka}`, buat: () => pohonSuara(buka ? v : undefined), p: [-52 + k * 19, 0, k % 2 ? -4 : 6], masuk: 'jatuh', tunda: k * 0.12, label: buka ? { teks: v ? t('penipuan', 'fraud') : t('aman', 'safe'), warna: v ? '#b52a2c' : '#23804a', t: 0.3 + k * 0.25 } : undefined }); }); if (h.tampil > 5) a.push(papanKartu('my', [-14, 42, -6], { l: 64, baris: [t('3 dari 5: penipuan', '3 out of 5: fraud')], huruf: 5, warna: NADA.merah }, { masuk: 'jatuh' })); return { aktor: a, mon: MON }; }
    if (s.penting) {
      const p = s.penting;
      p.nama.forEach((q, k) => { const buka = k <= (p.acak ?? -1), x = -49 + k * 22; a.push({ id: `nm${k}`, rupa: `${k === p.acak}`, buat: () => ubin(n(q), k === p.acak ? NADA.jingga : NADA.tinta, { l: 21, t: 6, huruf: 3.6, d: 10 }), p: [x, 0, 8], masuk: 'muncul' }, { id: `t${k}`, buat: () => batang({ w: 12, d: 8, warna: NADA.merah, maks: 30 }), p: [x, 7, 6], masuk: 'diam', data: { h: buka ? Math.max(0.6, p.turun[k]! * 190) : 0, warna: k === 3 ? NADA.abu : NADA.merah, tunda: 0.8 }, label: buka ? { teks: `-${p.turun[k]}`, kode: true, warna: '#b52a2c', y: p.turun[k]! * 190 + 3, t: 1 } : undefined }); [0, 1, 2].forEach((j) => { const u = k === p.acak ? [2, 0, 1][j]! : j; a.push({ id: `v${k}${j}`, buat: () => nilai(String([[7, 3, 9], [24, 51, 38], [1, 3, 2], [101, 102, 103]][k]![j]), k === 3 ? 'abu' : 'int', { t: 6, huruf: 3.6 }), p: [x - 6.5 + u * 6.8, 44 + (k === p.acak ? [3, 0, 5][j]! : 0), 0], k: 0.8, masuk: 'jatuh', h: 8 }); }); });
      return { aktor: a, mon: MON, tag: p.acak !== undefined && p.acak >= 0 ? t(`mengacak ${p.nama[p.acak]}`, `shuffling ${n(p.nama[p.acak]!)}`) : undefined };
    }
    void l;
    return { aktor: [], mon: { p: [59, 0, -16], k: 0.5 }, geser: { label: 'threshold', min: 0, maks: 1, langkah: 0.01, awal: [0.5, 0.3, 0.5, 0.42][i] ?? 0.5, fmt: (v) => v.toFixed(2), buat: (v) => {
      const x = (q: number) => -60 + q * 56, tp = POS.filter((q) => q >= v).length, fp = NEG.filter((q) => q >= v).length, b: Aktor[] = [];
      ([['p', POS, 26, NADA.hijau, NADA.kuning], ['n', NEG, 2, NADA.merah, NADA.abu]] as const).forEach(([id, d, y, ya, tidak]) => { b.push({ id: `alas${id}`, buat: () => ubin('', NADA.abuTua, { l: 62, t: 1, d: 9 }), p: [-32, y - 1, 2], masuk: 'muncul' }, { id: `lb${id}`, buat: () => ubin(id === 'p' ? t('positif asli', 'truly positive') : t('negatif asli', 'truly negative'), id === 'p' ? 0x23804a : NADA.abuTua, { l: 32, t: 5, huruf: 3.4, d: 2 }), p: [-15, y + 13, -5], masuk: 'muncul' }); d.forEach((q, k) => b.push({ id: `${id}${k}`, rupa: `${q >= v}`, buat: () => titik(q >= v ? ya : tidak, 2), p: [x(q), y + (k % 2) * 4.6, 3], masuk: 'diam' })); });
      b.push({ id: 'pagar', buat: () => tugu(NADA.jingga, 46), p: [x(v), 0, 9], masuk: 'jatuh', label: { teks: v.toFixed(2), kode: true, warna: '#c2450f' } });
      b.push({ id: 'roc', buat: () => papanGambar(30, 30), p: [20, 2, 0], masuk: 'jatuh', label: { teks: 'ROC, AUC 0.91', kode: true, warna: '#5d3bb0' }, data: { kunci: `roc${v}`, lukis: (g: CanvasRenderingContext2D, w: number, h: number) => { const P = 26, q = ([fx, ty]: [number, number]): [number, number] => [P + fx * (w - P - 10), h - P - ty * (h - P - 10)]; lukis.garis(g, [q([0, 0]), q([1, 1])], '#b9c3dc', 3, 1, [8, 8]); lukis.garis(g, [q([0, 0]), ...ROC.map(q)], '#8d6bf0', 7); const z = q([fp / NEG.length, tp / POS.length]); lukis.titik(g, z[0], z[1], 14, '#1a2045'); lukis.titik(g, z[0], z[1], 10, '#ffb928'); lukis.teks(g, 'FPR', w / 2, h - 12, 18); lukis.teks(g, 'TPR', 24, 16, 16); } } });
      return { aktor: b, ket: `precision ${(tp + fp ? tp / (tp + fp) : 1).toFixed(2)}, recall ${(tp / POS.length).toFixed(2)}` };
    } } };
  },
});
export default visual(isi);
