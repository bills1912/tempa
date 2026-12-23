/** Visual voxel: satu proyek analisis dari pertanyaan sampai kesimpulan; pijakan bernomor di depan menunjukkan tahapnya. */
import type { Aktor } from '../voxel/mesin';
import { NADA, batang, mahkota, panah, ubin } from '../voxel/benda';
import { MON, kotakMatriks } from '../voxel/rangkai';
import { papanKartu, susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Alur';

const EN: Terjemah = {
  tanya: { nama: 'ask, gather, assess', kata: [
    'An analysis always starts from a **business question** that is specific and can be answered with data, not from "just process the data".',
    '**Gathering**: collect data from several sources: lab results, well locations, field officers\' notes.',
    'The sources are joined with `merge` on `well_id`.',
    '**Assessing**: check the quality before touching anything: `info()`, `isna().sum()`, `duplicated().sum()`, `describe()`. Write down every problem.'] },
  bersih: { nama: 'cleaning', kata: [
    '**Cleaning** works through the list of problems from the assessing step one by one, and each step is checked again.',
    'Duplicates removed: 3276 → 3228 rows.',
    'Empty ph values are filled with the **median**. Later the median is computed from the training data only (see the split step) so nothing leaks; here it is for illustration.',
    'Impossible values become NaN first and are filled afterwards. Don\'t let 9999 ruin the average.',
    'The date column is converted so it can be handled as time. All problems solved!'] },
  eda: { nama: 'EDA', kata: [
    '**EDA** answers: how does safe water differ from unsafe water? Start with the distribution of one feature per class.',
    'Safe water gathers in the middle of the ph range (6.5–8.5); unsafe water spreads to the ends. That is a hint about which features matter.',
    'Check the **class balance** too (39% safe) and the correlation between features. Write every finding as a sentence of insight, not just a chart.'] },
  split: { nama: 'split without leakage', kata: [
    'Before training, the data is divided. All the data is one block.',
    'Divided **once, at the start**: 60% training, 20% validation (to choose the model and threshold), 20% test (opened once, at the end). Use `stratify`.',
    'The imputer and scaler are `fit` **on the training data only**, then used to `transform` val and test. That is preprocessing without *data leakage*.'] },
  latih: { nama: 'training & tuning', kata: [
    'Always start with a silly **baseline**: guess the majority class. Its recall is 0 for safe wells. Any model has to beat it.',
    'Logistic regression: 0.42. Not bad, but the feature relationships turn out not to be linear.',
    'A random forest catches non-linear patterns (remember ph "middle vs ends"): 0.61.',
    '**Tuning** `max_depth`, `min_samples_leaf` and `class_weight` with GridSearchCV raises it to 0.68. Everything is scored with CV on the training data.'] },
  evaluasi: { nama: 'evaluation & conclusion', kata: [
    'The best model is **retrained** on training + val, then the test data is opened **once**.',
    'Recall 0.68: out of 252 safe wells, 171 were recognized. FP 96 = unsafe wells called safe. For drinking water, **FP is dangerous**!',
    'The conclusion has to answer the original question, be honest about its limits, and give an action.'] },
};
const TAHAP: [string, string][] = [['Tanya', 'Ask'], ['Gather', 'Gather'], ['Assess', 'Assess'], ['Clean', 'Clean'], ['EDA', 'EDA'], ['Split', 'Split'], ['Train', 'Train'], ['Evaluasi', 'Evaluate']];
const isi = susun({
  judul: ['Alur analisis data', 'A data analysis from start to end'], daftar: DAFTAR, en: EN,
  nama: { 'Pertanyaan: sumur mana yang airnya layak diminum?': 'Question: which wells have water that is safe to drink?', 'Sumur mana yang airnya layak diminum?': 'Which wells have water that is safe to drink?', sumur: 'wells', petugas: 'officers', id_sumur: 'well_id', 'ph: 491 nilai hilang': 'ph: 491 values missing', '48 baris duplikat': '48 duplicate rows', 'sulfat max 9999 (tidak mungkin)': 'sulfate max 9999 (impossible)', 'tanggal masih bertipe object': 'date still has type object', 'ph hilang → median per sumber': 'ph missing → median per source', 'sulfat 9999 → NaN lalu isi median': 'sulfate 9999 → NaN, then median', sulfat: 'sulfate', tanggal: 'date', layak: 'safe', 'ph ekstrem → sering tidak layak': 'extreme ph → often unsafe', korelasi: 'correlation', baris: 'rows', semua: 'all', latih: 'train', uji: 'test', X_uji: 'X_test', y_uji: 'y_test', X_lat: 'X_tr', y_lat: 'y_tr', pra: 'prep', 'fit() hanya di latih ✓': 'fit() on train only ✓', 'Kesimpulan menjawab pertanyaan bisnis + batasan + tindakan': 'The conclusion answers the business question + limits + action', 'feature terpenting: ph, sulfat': 'top features: ph, sulfate', 'Model membantu menyaring,': 'The model helps to screen,', 'tetapi belum cukup aman': 'but is not safe enough', 'untuk keputusan akhir.': 'for a final decision.', 'Tindakan: uji lab ulang untuk': 'Action: lab-test again the', 'sumur yang diprediksi layak.': 'wells predicted safe.' },
  tema: { tanya: 'padang', bersih: 'pantai', eda: 'sakura', split: 'salju', latih: 'gugur', evaluasi: 'hutan' },
  gambar: (s, { n, t }) => {
    const a: Aktor[] = TAHAP.map((q, k): Aktor => ({ id: `th${k}`, rupa: `${k === s.tahap}-${k < s.tahap}`, buat: () => ubin(k < s.tahap ? '✓' : `${k + 1}`, k === s.tahap ? NADA.jingga : k < s.tahap ? NADA.hijau : 0x9aa5c9, { l: 7, t: 6, huruf: 4, d: 5 }), p: [-46 + k * 9.6, k === s.tahap ? 1 : 0, 30], k: k === s.tahap ? 1.15 : 0.85, masuk: 'diam', label: k === s.tahap ? { teks: t(q[0], q[1]), warna: '#c2450f', bawah: true, y: 0 } : undefined }));
    if (s.tanya) {
      const q = s.tanya, g = !!q.sumber;
      a.push(papanKartu('tanya', [-20, g ? 34 : 18, -2], { l: 78, judul: t('Pertanyaan', 'Question'), warna: NADA.ungu, huruf: 4.4, baris: [n(q.pertanyaan)] }, { apung: 0.4 }));
      q.sumber?.forEach((f, k) => a.push(papanKartu(`f${k}`, q.gabung ? [-52 + k * 12, 9, k * 2 - 4] : [-48 + k * 28, 9, 2], { l: 25, judul: n(f), warna: [NADA.biru, NADA.toska, NADA.kuning][k], huruf: 3.2, baris: [n('id_sumur'), [t('hasil lab', 'lab results'), t('lokasi', 'location'), t('catatan', 'notes')][k]!] }, { k: q.gabung ? 0.8 : 1, masuk: 'jatuh', tunda: k * 0.2 })));
      if (q.gabung) a.push({ id: 'pn', buat: () => panah(NADA.jingga, 'kanan'), p: [-9, 15, 4], masuk: 'muncul', tunda: 0.8 }, papanKartu('df', [14, 8, 2], { l: 34, judul: 'df', warna: NADA.jingga, huruf: 3.8, baris: ['(3276, 11)', n('merge(on="id_sumur")')] }, { masuk: 'jatuh', tunda: 1 }));
      return { aktor: a, mon: MON };
    }
    if (s.masalah) { a.push(papanKartu('masalah', [-19, 9, 0], { l: 80, judul: s.tahap === 3 ? t('daftar masalah, dibereskan satu per satu', 'the problem list, solved one by one') : t('daftar masalah', 'the problem list'), warna: s.tahap === 3 ? NADA.toska : NADA.merah, huruf: 4.4, baris: s.masalah.map((m) => ({ t: n(m.t), cek: s.tahap === 3 ? (m.beres ? true : null) : false, latar: m.beres ? '#d5f5e1' : undefined })) }, { masuk: 'diam' })); return { aktor: a, mon: MON }; }
    if (s.hist) {
      const h = s.hist;
      h.layak.forEach((v, k) => a.push({ id: `l${k}`, buat: () => batang({ w: 5, d: 6, warna: NADA.toska, maks: 34 }), p: [-57 + k * 12, 0, 0], masuk: 'diam', data: { h: v * 1.35, tunda: k * 0.08 } }, { id: `t${k}`, buat: () => batang({ w: 5, d: 6, warna: NADA.merah, maks: 34 }), p: [-51.5 + k * 12, 0, 0], masuk: 'diam', data: { h: h.tidak[k]! * 1.35, tunda: k * 0.08 }, label: { teks: `ph ${[3, 4.5, 6, 7, 8, 9.5, 11][k]}`, kode: true, bawah: true, y: 0, warna: '#1a2045' } }));
      a.push({ id: 'kl', buat: () => ubin(n('layak'), NADA.toska, { l: 18, t: 6, huruf: 3.8 }), p: [-49, 39, -2], masuk: 'muncul' }, { id: 'kt', buat: () => ubin(t('tidak layak', 'unsafe'), NADA.merah, { l: 28, t: 6, huruf: 3.8 }), p: [-24, 39, -2], masuk: 'muncul' });
      return { aktor: a, mon: MON, tag: h.insight ? n(h.insight) : undefined };
    }
    if (s.potong) {
      const W: Record<string, number> = { semua: NADA.ungu, latih: NADA.langit, val: NADA.kuning, uji: NADA.merahMuda }; let x = -58;
      s.potong.bagian.forEach((b, k) => { const l = Math.round(b.p * 0.8), sela = s.potong!.bagian.length > 1 ? 3 : 0; a.push({ id: `b-${b.nama}`, buat: () => ubin(`${n(b.nama)} ${b.p}%`, W[b.nama]!, { l, t: 18, huruf: Math.min(6, l / 6), d: 12 }), p: [x + l / 2, 4, 2], masuk: k || sela ? [-18, 4, 2] : 'jatuh', h: 6 }); x += l + sela; });
      if (s.potong.fit) a.push({ id: 'pf', buat: () => panah(NADA.hijau), p: [-34, 25, 6], masuk: 'jatuh' }, papanKartu('fit', [-34, 35, 0], { l: 46, baris: [n(s.potong.fit)], huruf: 4, warna: NADA.hijau }, { masuk: 'jatuh', tunda: 0.3 }), papanKartu('tr', [14, 26, 0], { l: 38, baris: [t('val, uji: transform saja', 'val, test: transform only')], huruf: 3.4, warna: NADA.kuning }, { masuk: 'jatuh', tunda: 0.8 }));
      return { aktor: a, mon: MON };
    }
    if (s.lomba) {
      const q = s.lomba;
      q.model.forEach((m, k) => a.push({ id: `m${k}`, buat: () => batang({ w: 14, d: 10, warna: NADA.langit, maks: 36 }), p: [-50 + k * 22, 7, -4], masuk: 'diam', data: { h: k < q.tampil ? Math.max(0.8, q.skor[k]! * 44) : 0, warna: q.terbaik === k ? NADA.kuning : k ? NADA.langit : NADA.abu }, label: k < q.tampil ? { teks: q.skor[k]!.toFixed(2), kode: true, warna: '#1f43bf', y: q.skor[k]! * 44 + (q.terbaik === k ? 12 : 3) } : undefined }, { id: `n${k}`, buat: () => ubin(['Dummy', 'LogReg', 'RF', 'RF+tuning'][k]!, k < q.tampil ? NADA.tinta : 0x9aa5c9, { l: 21, t: 6, huruf: 3.6, d: 12 }), rupa: `${k < q.tampil}`, p: [-50 + k * 22, 0, -3], masuk: 'muncul' }));
      if (q.terbaik !== undefined) a.push({ id: 'mahkota', buat: mahkota, p: [-50 + q.terbaik * 22, 8 + q.skor[q.terbaik]! * 44, -4], masuk: 'jatuh', tunda: 0.8 });
      return { aktor: a, mon: MON, tag: 'recall' };
    }
    const k = s.akhir!;
    a.push(...kotakMatriks(k, 4, s.out.length === 2 ? 'FP' : undefined, -47, 25, 22));
    if (k.kesimpulan) a.push(papanKartu('ks', [13, 9, 0], { l: 45, judul: t('Kesimpulan', 'Conclusion'), warna: NADA.hijau, huruf: 3.6, baris: k.kesimpulan.split('|').map(n) }, { masuk: 'jatuh' }));
    return { aktor: a, mon: MON };
  },
});
export default visual(isi);
