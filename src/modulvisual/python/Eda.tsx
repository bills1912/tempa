/** Visual voxel: eksplorasi data. Profil kolom, titik yang dijepit pagar, matriks korelasi, one-hot, peta timbul, binning dan uji permutasi. */
import * as THREE from 'three';
import type { Aktor } from '../voxel/mesin';
import { NADA, ember, keping, papanGambar, titik, tugu, ubin } from '../voxel/benda';
import { MON, lukis, tabel } from '../voxel/rangkai';
import { susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Eda';

const EN: Terjemah = {
  profil: { nama: 'profiling a dataset', kata: [
    'The first step of EDA: **profile** the table, one row per column (type, percent missing, number of unique values, an example). One look, and many problems show up.',
    'The maximum `age` is 240: impossible. Mark it for checking.',
    '`salary` and `date` have the type `object` (text), but they should be a number and a date. They need cleaning and converting.',
    '`notes` is 78% missing: almost useless for a model. `id` is 100% unique: not a feature, just a label.'] },
  winsor: { nama: 'winsorizing', kata: [
    'A distribution with a few extreme values at both ends. Deleting them throws rows away; **winsorizing** cuts them back to a limit.',
    'The limits are the 1st and 99th percentiles (rounded to 10 and 40 in this example).',
    '`clip(low, high)`: points outside the fences are **pulled** back to the fence. The row count stays, and the extremes lose their pull.',
    'Compute the limits from the **training** data only, then apply them to the test data: if you use all the data, test information leaks into the model.'] },
  korelasi: { nama: 'correlation & redundancy', kata: [
    'A Pearson correlation matrix: red = rise together, blue = opposite, pale = almost unrelated.',
    '`area` and `price` r = 0.81: a strong feature for the target. The scatter hugs a line.',
    '`area` and `rooms` r = 0.92: two almost **redundant** features (they carry the same information). For a linear model, one of them is enough.',
    'Remember: r only measures **straight-line** relationships, and correlation isn\'t causation. Always look at the scatter too.'] },
  encoding: { nama: 'transforms & encoding', kata: [
    'Income is usually **right-skewed**: many small values, a few very large ones. The dots pile up on the left.',
    '`np.log1p` pulls the long tail in: the distribution becomes more symmetric, which suits linear models.',
    'A model can\'t calculate with a category column directly.',
    '**One-hot encoding**: every category becomes its own 0/1 column. No fake order like "bus=1 < car=2".'] },
  wilayah: { nama: 'aggregating by region', kata: [
    'Thousands of rows of household data, each with a region code. The map is still empty.',
    '`groupby("district")` + `agg(poor=("poor", "mean"))`: thousands of rows are summed up into one number per region, and then the map gets its colours (*poverty mapping*).',
    'Always include the **sample size** per region: a percentage from 8 households is far less certain than one from 800.'] },
  uji: { nama: 'binning & statistical tests', kata: [
    '**Binning**: continuous numbers are grouped into ranges. The ages of 20 people are still loose dots.',
    '`pd.cut` drops every dot into its range. The result is a category column that is easy to summarize.',
    '**Statistical test**: class B scores 10.7 points higher on average. Chance, or real?',
    'A permutation test: the class labels are **shuffled** thousands of times. How often does a random gap reach 10.7?',
    'Almost never: p ≈ 0.0006. Chance can hardly explain the gap. A small p doesn\'t mean a **big** effect: report the size of the gap too.'] },
};
const warnaR = (r: number) => new THREE.Color(0xeef1fb).lerp(new THREE.Color(r > 0 ? 0xe8413c : 0x2c5cf0), Math.min(1, Math.abs(r))).getHex();
const warnaPeta = (v?: number) => (v === undefined ? 0xb9c3dc : v > 24 ? 0xc22f2f : v > 20 ? 0xe8613c : v > 16 ? 0xf59a4a : v > 12 ? 0xf8c46a : 0xfbe3a2);
const isi = susun({
  judul: ['Eksplorasi data', 'Exploring data'], daftar: DAFTAR, en: EN,
  nama: { profil: 'profile', tipe: 'dtype', 'hilang_%': 'missing_%', unik: 'unique', contoh: 'example', umur: 'age', kota: 'city', gaji: 'salary', tgl: 'date', catatan: 'notes', 'gaji, tgl salah type': 'salary, date wrong type', buang: 'drop', bawah: 'low', atas: 'high', latih: 'train', uji: 'test', '3 nilai dipotong': '3 values clipped', luas: 'area', kamar: 'rooms', harga: 'price', redundan: 'redundant', log_gaji: 'log_salary', jenis: 'kind', mobil: 'car', motor: 'motorbike', '3 kolom baru': '3 new columns', peta: 'map_df', kecamatan: 'district', miskin: 'poor', kelompok: 'group', selisih: 'gap', semua: 'pooled', acak: 'shuffled', 'anak-muda': 'youth', dewasa: 'adult', 'paruh baya': 'middle', lansia: 'senior' },
  tema: { profil: 'padang', winsor: 'gugur', korelasi: 'salju', encoding: 'pantai', wilayah: 'hutan', uji: ['sakura', 'sakura', 'malam'] },
  gambar: (s, { n, t, i, sk }) => {
    const a: Aktor[] = [];
    if (s.profil) {
      a.push(...tabel('p', [t('kolom', 'column'), n('tipe'), t('hilang', 'missing'), n('unik'), n('contoh')], s.profil.map((k) => ({ id: k.nama, isi: [n(k.nama), k.tipe, `${k.hilang}%`, String(k.unik), k.ringkas], warna: k.st === 'buruk' ? 0xffb3a3 : k.st === 'baik' ? 0xbdf0d0 : undefined })), [16, 17, 16, 14, 26], [-16, 43, 2]));
      return { aktor: a, mon: MON };
    }
    if (s.titik) {
      const q = s.titik, log = q.skala === 'log', f = (v: number) => (log ? Math.log1p(v) : v), maks = f(Math.max(...q.v)), min = log ? f(Math.min(...q.v)) : 0, x = (v: number) => -57 + ((f(v) - min) / (maks - min)) * 82, hit: Record<number, number> = {};
      q.v.forEach((v, k) => { const w = q.batas && q.potong ? Math.min(q.batas[1], Math.max(q.batas[0], v)) : v, g = Math.round(x(w) / 5), u = (hit[g] = (hit[g] ?? -1) + 1), luar = !!q.batas && (v < q.batas[0] || v > q.batas[1]); a.push({ id: `t${k}`, rupa: `${luar}`, buat: () => titik(luar ? NADA.merah : NADA.langit, 2.4), p: [g * 5, u * 5.2, 9], masuk: 'jatuh', tunda: k * 0.05, h: q.potong ? 14 : 4, label: luar || v === 80 || v === 35 ? { teks: String(w), kode: true, warna: luar ? '#b52a2c' : '#1f43bf' } : undefined }); });
      q.batas?.forEach((v, k) => a.push({ id: `b${k}`, buat: () => tugu(NADA.jingga, 30), p: [x(v), 0, 2], masuk: 'jatuh', label: { teks: `p${k ? 99 : 1} = ${v}`, kode: true, warna: '#c2450f' } }));
      return { aktor: a, mon: MON, kam: { x: 0, y: 22, j: 142 }, ket: log ? n('np.log1p(gaji)') : sk === 'winsor' && q.potong ? 'clip(10, 40)' : undefined };
    }
    if (s.heat) {
      const h = s.heat;
      h.nama.forEach((q, k) => a.push({ id: `r${k}`, buat: () => ubin(n(q), NADA.tinta, { l: 17, t: 9, huruf: 4.2, d: 3 }), p: [-54, 32 - k * 10.6, 0], masuk: 'muncul' }, { id: `c${k}`, buat: () => ubin(n(q), NADA.tinta, { l: 11, t: 5, huruf: 3, d: 3 }), p: [-39 + k * 11.6, 43, 0], masuk: 'muncul' }));
      h.r.forEach((b, r) => b.forEach((v, c) => { const so = h.sorot && ((h.sorot[0] === r && h.sorot[1] === c) || (h.sorot[0] === c && h.sorot[1] === r)); a.push({ id: `h${r}${c}`, buat: () => ubin(v === 1 ? '1' : v.toFixed(2), warnaR(v), { l: 11, t: 10, huruf: 4 }), p: [-39 + c * 11.6, 32 - r * 10.6, so ? 8 : 1], k: so ? 1.12 : 1, masuk: 'muncul', tunda: (r + c) * 0.05 }); }));
      if (s.sebar) { const e = s.sebar, turun = e.r.startsWith('-'); a.push({ id: 'sebar', buat: () => papanGambar(26, 26), p: [22, 0, 0], masuk: 'jatuh', data: { kunci: e.r, lukis: (g: CanvasRenderingContext2D, w: number, b: number, u: number) => { lukis.garis(g, [[12, turun ? 20 : b - 20], [w - 12, turun ? b - 20 : 20]], '#ff6f2c', 5, u); e.xy.slice(0, Math.ceil(e.xy.length * u)).forEach(([px, py]) => lukis.titik(g, 12 + px * (w - 24), turun ? 16 + py * (b - 32) : b - 16 - py * (b - 32), 5, '#2c5cf0')); } }, label: { teks: `r = ${e.r}`, kode: true, warna: turun ? '#1f43bf' : '#b52a2c' } }); }
      return { aktor: a, mon: MON };
    }
    if (s.onehot) {
      const q = s.onehot, kat = [...new Set(q.nilai)];
      a.push(...tabel('j', [n('jenis')], q.nilai.map((v, k) => ({ id: `${k}`, isi: [n(v)] })), [24], [-46, 40, 2], { t: 6.6 }));
      if (q.pecah) kat.forEach((c, j) => a.push(...tabel(`o${j}`, [n(c)], q.nilai.map((v, k) => ({ id: `${k}`, isi: [v === c ? '1' : '0'], warna: v === c ? 0xffe48a : undefined })), [20], [-20 + j * 21.5, 40, 2], { t: 6.6 }).map((x): Aktor => ({ ...x, masuk: [-46, x.p[1], 6], tunda: j * 0.2 }))));
      return { aktor: a, mon: MON, ket: q.pecah ? n('pd.get_dummies(df["jenis"])') : undefined };
    }
    if (s.peta) {
      const o = { x0: 60, y1: 370, skala: 5.2 };
      s.peta.wilayah.forEach((w, k) => { const ang = [...w.d.matchAll(/(\d+) (\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]), cx = ang.reduce((z, q) => z + q[0]!, 0) / ang.length, cy = ang.reduce((z, q) => z + q[1]!, 0) / ang.length;
        a.push({ id: w.n, rupa: `${w.v}`, buat: () => keping(w.d, warnaPeta(w.v), w.v ? 3 + Math.round(w.v / 3) : 3, o), p: [-60, 1, 0], masuk: 'muncul', tunda: k * 0.15 });
        a.push({ id: `n${w.n}`, rupa: `${w.v}`, buat: () => ubin(w.v ? `${w.n} ${w.v}` : w.n, 0xf6f8ff, { l: w.v ? 17 : 8, t: 6, huruf: 4, d: 2 }), p: [-60 + (cx - o.x0) / o.skala, (o.y1 - cy) / o.skala - 2, w.v ? 5 + w.v / 3 : 5], masuk: 'muncul', tunda: 0.4 + k * 0.15 }); });
      return { aktor: a, mon: MON, ket: t('persentase miskin per kecamatan', 'percent poor per district') };
    }
    if (s.bin) {
      const b = s.bin, W = [NADA.langit, NADA.toska, NADA.kuning, NADA.merahMuda], x = (k: number) => -48 + k * 23.5, hit = [0, 0, 0, 0];
      b.label.forEach((q, k) => a.push({ id: `e${k}`, buat: () => ember(W[k]!), p: [x(k), 0, 2], k: 1.05, masuk: 'jatuh', tunda: k * 0.1, label: { teks: `${n(q)} (${b.tepi[k]}, ${b.tepi[k + 1]}]`, kode: true, warna: '#1a2045', bawah: true, y: 0 } }));
      b.v.forEach((v, k) => { const e = Math.min(3, b.tepi.findIndex((q, j) => v > q && v <= b.tepi[j + 1]!)), u = hit[e]!++; a.push({ id: `v${k}`, rupa: `${b.masuk}`, buat: () => titik(b.masuk ? W[e]! : NADA.abu, 2.2), p: b.masuk ? [x(e) - 4 + (u % 2) * 8, 15 + (u >> 1) * 5.4, 4] : [-57 + v * 0.8, 46 + (k % 2) * 6, 4], masuk: b.masuk ? 'diam' : 'jatuh', tunda: k * 0.03, h: 6 }); });
      return { aktor: a, mon: MON };
    }
    const u = s.uji!, x = (v: number) => -58 + ((v - 60) / 32) * 84;
    ([['a', u.a, NADA.langit, 26], ['b', u.b, NADA.merahMuda, 0]] as const).forEach(([id, v, w, y]) => {
      a.push({ id: `alas${id}`, buat: () => ubin('', 0x8a94b8, { l: 88, t: 2, d: 9 }), p: [-16, y, 2], masuk: 'muncul' }, { id: `l${id}`, buat: () => ubin(id === 'a' ? t('kelas A', 'class A') : t('kelas B', 'class B'), w, { l: 20, t: 6, huruf: 4 }), p: [-50, y + 16, -2], masuk: 'muncul' });
      v.forEach((q, k) => { const tukar = u.acak && (k * 7 + (id === 'a' ? 0 : 3)) % 2 === 0; a.push({ id: `${id}${k}`, buat: () => titik(w, 2.4), p: [x(q), (tukar ? 26 - y : y) + 2, 5 + (k % 2) * 3], masuk: 'jatuh', tunda: k * 0.05, h: 8 }); });
      const rata = v.reduce((p, q) => p + q, 0) / v.length; if (!u.acak) a.push({ id: `m${id}`, buat: () => tugu(w, 15), p: [x(rata), y + 2, -1], masuk: 'jatuh', label: { teks: rata.toFixed(1), kode: true, warna: id === 'a' ? '#1672a3' : '#c0307a' } });
    });
    return { aktor: a, mon: MON, ket: `Δ = ${u.beda}${u.p ? `, p = ${u.p}` : ''}`, tag: u.acak ? t('label diacak', 'labels shuffled') : i === 4 ? 'p < 0.05' : undefined };
  },
});
export default visual(isi);
