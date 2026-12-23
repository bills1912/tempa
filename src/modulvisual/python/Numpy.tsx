/** Visual voxel: array NumPy sebagai dinding ubin; vektorisasi mengubah semuanya serentak, loop dikerjakan robot satu per satu. */
import type { Aktor } from '../voxel/mesin';
import { NADA, bingkaiDeteksi, panah, robot, titik, tugu, ubin } from '../voxel/benda';
import { susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Numpy';

const EN: Terjemah = {
  vektor: { nama: 'arrays & vectorization', kata: [
    'A NumPy array is a grid of numbers with **one type** and a fixed `shape`. Here: 2 rows × 6 columns.',
    'The Python loop way: a robot visits the cells **one by one**. For millions of cells, that is slow.',
    'The robot is still walking… and every step costs Python interpreter time.',
    '**Vectorization**: `prices * 2` is handed to C code inside NumPy, and every cell is calculated **at once**. Usually tens to hundreds of times faster.',
    'Operations between arrays are element by element too: `a + b`, `a > 10`, `np.sqrt(a)`. Write array expressions, not loops.'] },
  mask: { nama: 'boolean masks', kata: [
    '`prices > 15` doesn\'t give one True/False, but a **bool array** of the same shape: a stencil.',
    'Lay the stencil on top: `prices[mask]` picks only the True cells, and the result is one-dimensional.',
    'Combine conditions with `&` (and), `|` (or), `~` (not), always with parentheses: `(prices > 10) & (prices < 20)`.',
    'A mask can also **change** values: `prices[prices > 25] = 25` caps the big ones. `.sum()` on a mask counts how many are True.'] },
  iqr: { nama: 'IQR outliers', kata: [
    'Waiting times in minutes. See anything odd? Let\'s check with the **IQR** rule, which isn\'t thrown off by the outliers themselves.',
    '`np.percentile` gives Q1 (25%) and Q3 (75%). The purple frame holds the middle half of the data; its width is IQR = Q3 − Q1 = 8.',
    'Fences go up 1.5 × IQR outside the frame: 46 − 12 = 34 and 54 + 12 = 66.',
    'Points outside the fences are marked as outliers with a boolean mask: 12 and 95. Don\'t delete them right away: check whether they are typos or real events.'] },
  broadcast: { nama: 'broadcasting', kata: [
    'Scores of 4 students × 3 exams (shape `(4, 3)`) and a weight per exam (shape `(3,)`). The shapes differ.',
    '**Broadcasting**: NumPy stretches the weight vector over every row **without copying data** (dimensions are matched from the right).',
    'Then everything is multiplied element by element.',
    'The rule: two dimensions match when they are **equal** or one of them is **1**. `(4, 3)` with `(4,)` fails; turn it into `(4, 1)` first with `[:, None]`.'] },
  sumbu: { nama: 'aggregating per axis', kata: [
    'Sales of 3 shops (rows) × 3 days (columns).',
    '`axis=0` collapses the **rows**: every column is summed downwards → total per day.',
    '`axis=1` collapses the **columns**: every row is summed sideways → total per shop. Remember: the axis you name is the one that **disappears**.',
    '**Safe division**: dividing by 0 gives `inf`/`nan` and a warning. `np.divide(a, b, out=..., where=b != 0)` only divides where the denominator isn\'t zero.'] },
  citra: { nama: 'satellite images', kata: [
    'A satellite image is a **3D array**: (band, height, width). Each band is one grid of reflected light.',
    'Healthy plants reflect a lot of **NIR** and little **red**. NDVI = (NIR − Red) / (NIR + Red), calculated for all pixels at once.',
    'The pixels in the bottom right corner are 0 in both bands (no data). Safe division turns them into 0 instead of `nan`.',
    'Dark green = dense vegetation, brown = soil or water. The mask `ndvi > 0.4` followed by `.mean()` gives the share of vegetation cover.'] },
};
const X = (x: number) => -63 + x * 0.175, Y = (y: number) => 57 - y * 0.158;
const hijau = (v: number) => (v > 0.55 ? 0x1f8a4c : v > 0.4 ? 0x4fb35f : v > 0.1 ? 0xc9c46a : 0xb98a58);
const isi = susun({
  judul: ['Dunia array NumPy', 'The world of NumPy arrays'], daftar: DAFTAR, en: EN,
  nama: { harga: 'prices', hasil: 'result', lambat: 'slow', cepat: 'fast', vektor: 'vector', diubah: 'changed', 'dipotong 25': 'capped at 25', bawah: 'low', atas: 'high', batas: 'fences', nilai: 'scores', bobot: 'weights', berbobot: 'weighted', direntangkan: 'stretched', jual: 'sales', aman: 'safe', pembilang: 'numerator', penyebut: 'denominator', 'hasil aman (0 bila penyebut 0)': 'safe result (0, not nan)', citra: 'image', tinggi: 'height', lebar: 'width', vegetasi: 'vegetation' },
  tema: { vektor: 'padang', mask: 'malam', iqr: 'sakura', broadcast: 'pantai', sumbu: 'gugur', citra: 'hutan' },
  gambar: (s, { n, t, i }) => {
    const a: Aktor[] = [];
    if (s.kotak) {
      const q = s.kotak, x = (v: number) => -57 + ((v - 10) / 88) * 84, hit: Record<number, number> = {};
      q.nilai.forEach((v, k) => { const g = Math.round(v / 4), u = (hit[g] = (hit[g] ?? -1) + 1), luar = q.tampil >= 3 && (v < q.bawah || v > q.atas); a.push({ id: `t${k}`, rupa: `${luar}`, buat: () => titik(luar ? NADA.merah : NADA.langit, 2.6), p: [x(v), u * 6 + (luar ? 6 : 0), 8], k: luar ? 1.4 : 1, masuk: 'jatuh', tunda: k * 0.06, label: luar || v === 50 ? { teks: String(v), kode: true, warna: luar ? '#b52a2c' : '#1f43bf' } : undefined }); });
      if (q.tampil >= 1) a.push({ id: 'iqr', buat: () => bingkaiDeteksi(x(q.q3) - x(q.q1) + 7, 26, 0x9a6bff), p: [(x(q.q1) + x(q.q3)) / 2, 0, 12], masuk: 'muncul', label: { teks: 'IQR = 8', kode: true, warna: '#5d3bb0' } });
      if (q.tampil >= 2) ([['bawah', q.bawah], ['atas', q.atas]] as const).forEach(([id, v]) => a.push({ id, buat: () => tugu(NADA.merah, 24), p: [x(v), 0, 6], masuk: 'jatuh', label: { teks: String(v), kode: true, warna: '#b52a2c' } }));
      return { aktor: a, mon: { p: [56, 11, -15], k: 0.6 }, kam: { x: 0, y: 22, j: 142 } };
    }
    const atas = new Map<string, number>(), kolom: { x: number; y: number }[] = [];
    [...s.mat].sort((p, q) => p.y - q.y).forEach((m) => { const L = Math.max(6, Math.round((m.uk ?? 44) * 0.172)), k = kolom.find((z) => Math.abs(z.x - m.x) < 60), y = k ? k.y - 10.5 : Y(m.y); atas.set(m.id, y); const dasar = y - m.data.length * (L + 0.7); if (k) k.y = dasar; else kolom.push({ x: m.x, y: dasar }); });
    const naik = Math.max(0, 1 - Math.min(...kolom.map((k) => k.y)));
    s.mat.forEach((m) => {
      const uk = (m.uk ?? 44) * 0.172, L = Math.max(6, Math.round(uk)), step = L + 0.7, dasar = m.warna ? parseInt(m.warna.slice(1), 16) : NADA.biru, x0 = X(m.x) + L / 2, y0 = atas.get(m.id)! + naik - L, samping = s.panah?.some((d) => d.includes('V')) && m !== s.mat[0];
      if (m.label) a.push({ id: `j-${m.id}`, rupa: m.label, buat: () => ubin(n(m.label!), NADA.tinta, { l: Math.max(20, Math.ceil(n(m.label!).length * 2.5) + 4), t: 7, huruf: 4, d: 3 }), p: [x0 - L / 2 + (samping ? m.data[0]!.length * step + 2 : 0) + Math.max(20, Math.ceil(n(m.label).length * 2.5) + 4) / 2, samping ? y0 + 1 : y0 + L + 1.5, 0], masuk: 'muncul' });
      m.data.forEach((b, r) => b.forEach((v, c) => {
        const num = typeof v === 'number' ? v : NaN, so = m.sorot?.[r]?.[c], re = m.redup?.[r]?.[c], tk = typeof v === 'string' ? v : Number.isInteger(v) ? String(v) : v.toFixed(Math.abs(v) < 1 ? 1 : 0).replace(/^-(0\.0)$/, '$1');
        const w = re ? 0xaab4cf : m.mode === 'ndvi' ? hijau(num) : m.mode === 'band' ? (num > 60 ? dasar : num > 25 ? (m.id === 'nir' ? 0xf78ba0 : 0xfdbf93) : 0xf3dede) : typeof v === 'string' ? (v === 'T' ? NADA.hijau : NADA.merah) : so ? NADA.jingga : dasar, d = m.mode ? 2 + Math.round(Math.max(0, m.mode === 'ndvi' ? num * 9 : num / 12)) : 4;
        a.push({ id: `${m.id}-${r}-${c}`, rupa: `${tk}-${w}-${L}`, buat: () => ubin(tk, w, { l: L, t: L, huruf: L * 0.5, d }), p: [x0 + c * step, y0 - r * step, so && !m.mode ? 5 : 2], k: re ? 0.8 : so && m.mode === 'ndvi' ? 1.1 : 1, masuk: 'muncul', tunda: s.serentak ? 0 : (r + c) * 0.04 });
      }));
    });
    if (s.robot) { const m = s.mat[0]!, L = Math.round((m.uk ?? 44) * 0.172), k = s.robot.n - 1; a.push({ id: 'robot', buat: robot, p: [X(m.x) + L / 2 + (k % 6) * (L + 0.7), Y(m.y) + naik - L - Math.floor(k / 6) * (L + 0.7) - 4, 14], k: 0.62, masuk: 'diam', label: { teks: `${s.robot.n}/${s.robot.total}`, kode: true, warna: '#c2450f' } }); }
    s.panah?.forEach((d, k) => { const [, px, py, arah] = /M (\d+) (\d+) ([HV])/.exec(d)!; a.push({ id: `p${k}`, rupa: arah, buat: () => panah(NADA.jingga, arah === 'H' ? 'kanan' : 'bawah'), p: [X(Number(px)) + (arah === 'H' ? 4 : 0), arah === 'V' ? atas.get(s.mat[1]!.id)! + naik + 2 : Y(Number(py)) + naik - 5, 7], masuk: 'muncul', tunda: 0.3 + k * 0.15, k: 0.9, apung: 0.4 }); });
    return { aktor: a, kam: { x: 0, y: 26, j: 144 }, ket: s.teks ? '(nir - red) / (nir + red)' : s.serentak ? t('semua sel serentak', 'all cells at once') : undefined, efek: s.serentak ? [{ t: 0.1, p: [-40, 34, 10], n: 40 }, { t: 0.2, p: [-10, 26, 10], n: 40 }] : i === 0 ? [] : undefined };
  },
  layar: { p: [51, 0, -15], k: 0.7 },
});
export default visual(isi);
