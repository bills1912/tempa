/** Visual voxel: tabel pandas. Tiap baris adalah papan yang bisa berpindah, memudar, atau berganti warna. */
import type { Aktor } from '../voxel/mesin';
import { NADA, barisTabel, batang, titik, ubin } from '../voxel/benda';
import { susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Pandas';

const EN: Terjemah = {
  filter: { nama: 'select, filter, sort', kata: [
    'A DataFrame is a table with **named columns** and a row index. Each column is a Series with one type.',
    '`df["score"]` selects one column; `df[["name", "score"]]` selects several.',
    'A filter is a boolean mask over the rows: `df[df["score"] >= 80]`. Rows that are False fade out.',
    'Join two conditions with `&` and parentheses, or use `.query("score >= 80 and city == \'Medan\'")`.',
    '`sort_values("score", ascending=False)`: rows swap places, largest on top. `.loc[]` selects by label, `.iloc[]` by position.'] },
  groupby: { nama: 'groupby', kata: [
    '`groupby("city")` takes three steps: **split** (separate by city), **apply** (calculate), **combine** (merge into a summary table).',
    'Split: rows are coloured by city and gathered side by side.',
    '*Named aggregation*: every result column gets its own name and function: `avg=("score", "mean")`, `n=("name", "count")`.',
    'Combine: one row per group. 6 rows shrink to 3.',
    '`.reset_index()` turns `city` from an index back into a normal column, ready to merge or plot.'] },
  merge: { nama: 'merge', kata: [
    'The two tables share a column: `city`. That is the **key** that connects them.',
    '`merge(on="city")` looks for matching keys. Medan and Siantar have a match.',
    '`how="inner"` (the default) only keeps matching rows: Nias and Padang disappear.',
    '`how="left"` keeps every row on the left; those without a match get `NaN`. Always check the row count before and after a merge: duplicate keys can silently multiply rows.'] },
  missing: { nama: 'missing values', kata: [
    'Real-world data has holes. pandas marks them as `NaN` (*Not a Number*), shown in red.',
    '`isna().sum()` counts the holes per column: score 2, height 1.',
    'Option 1: `dropna()` throws away rows with holes. Easy, but 3 of the 5 rows are gone!',
    'Option 2: `fillna` with the column median (82). The median copes with outliers better than the mean.',
    'Also keep a **flag** saying the value was filled in (the `score_missing` column): sometimes "it was empty" is valuable information in itself.'] },
  waktu: { nama: 'time series', kata: [
    'Two weeks of daily sales. With dates as the index (`DatetimeIndex`), many time features open up.',
    '`resample("W").sum()` groups by week: the daily bars become weekly blocks.',
    '`rolling(7).mean()` = a 7-day moving average. The pink dots smooth out the weekend ups and downs, so the trend shows.'] },
  reshape: { nama: 'wide & long', kata: [
    'The **wide** shape: one row per city, years as columns. Easy for people to read.',
    '`melt` turns the year columns into rows: the **long** shape, one observation per row. Groupby and plotting libraries love it.',
    '`pivot` does the opposite: from long back to wide. Pick the shape your analysis needs.'] },
  str: { nama: '.str & regex', kata: [
    'A messy text column: extra spaces, mixed upper and lower case, different abbreviations.',
    '`.str.strip().str.lower()`: every `.str` method works on **all rows** at once.',
    '`.str.replace(r"\\s+", " ", regex=True)`: the regex `\\s+` = one or more spaces, replaced by a single one.',
    '`.str.extract(r"^(kota|kab\\.)\\s(.+)$")` splits the kind (kota = city, kab. = regency) and the name using regex groups.'] },
};
const WARNA: Record<string, number> = { '#1e3a8a': 0x7fa6ff, '#581c87': 0xc3a8ff, '#7c2d12': 0xffb98a };
const isi = susun({
  judul: ['Meja kerja pandas', 'The pandas workbench'], daftar: DAFTAR, en: EN,
  nama: { nama: 'name', kota: 'city', skor: 'score', hari: 'days', tinggi: 'high', ringkas: 'summary', ringkasan: 'summary', rata: 'avg', nilai: 'scores', wilayah: 'region', provinsi: 'province', kiri: 'left', bersih: 'clean', skor_hilang: 'score_missing', tanggal: 'date', jual: 'sales', mingguan: 'weekly', tren: 'trend', lebar: 'wide', panjang: 'long', tahun: 'year', kembali: 'back', bagian: 'parts', mentah: 'raw', jenis: 'kind', '3 baris': '3 rows', '2 baris': '2 rows', '2 baris tersisa': '2 rows left', 'skor diisi 82.0': 'score filled 82.0', '6 NaN di awal': '6 NaN at the start', 'lebar lagi': 'wide again', Budi: 'Ben', Doni: 'Don' },
  khusus: { missing: { tinggi: 'height' }, str: { kota: 'kota' }, reshape: { nilai: 'value', 'lebar (wide)': 'wide', 'panjang (long)': 'long' } },
  tema: { filter: 'padang', groupby: 'gugur', merge: 'salju', missing: 'senja', waktu: 'pantai', reshape: 'sakura', str: 'hutan' },
  gambar: (s, { n, i, sk }) => {
    const a: Aktor[] = [];
    if (s.grafik) {
      const g = s.grafik, x = (k: number) => -58 + k * 6.1;
      g.titik.forEach((v, k) => a.push({ id: `d${k}`, buat: () => batang({ w: 5, d: 5, warna: NADA.langit, maks: 40 }), p: [x(k), 0, 8], masuk: 'diam', k: 1, data: { h: v * (g.batang ? 0.4 : 1), warna: k % 7 > 4 ? NADA.biru : NADA.langit }, label: k % 6 === 0 ? { teks: String(v), kode: true, warna: '#1f43bf' } : undefined }));
      g.batang?.forEach((v, k) => a.push({ id: `m${k}`, buat: () => batang({ w: 38, d: 6, warna: NADA.kuning, maks: 46 }), p: [-39.7 + k * 42.7, 0, -4], masuk: 'diam', data: { h: v * 0.25, tunda: 0.4 }, label: { teks: String(v), kode: true, warna: '#b06f05' } }));
      g.rata?.forEach((v, k) => { if (!Number.isNaN(v)) a.push({ id: `r${k}`, buat: () => titik(NADA.merahMuda, 2), p: [x(k), v - 1, 14], masuk: 'muncul', tunda: 0.3 + k * 0.12 }); });
      return { aktor: a, ket: g.batang ? 'resample("W").sum()' : g.rata ? 'rolling(7).mean()' : undefined };
    }
    const bawah = s.tabel.some((q) => q.y > 200), T = bawah ? 5.6 : 6.8, jarak = T + 0.5;
    const pasang = new Map<string, number>(); s.garis?.forEach((g, k) => { pasang.set(`${g.a[0]}-${g.a[1]}`, [0x9cc0ff, 0xffd08a][k % 2]!); pasang.set(`${g.b[0]}-${g.b[1]}`, [0x9cc0ff, 0xffd08a][k % 2]!); });
    let lebarKanan = false;
    s.tabel.forEach((q) => {
      const lb = (q.lebar ?? q.kolom.map(() => 70)).map((v) => Math.max(8, Math.round(v * 0.178))), w = lb.reduce((x, y) => x + y, 0), cx = -62 + q.x * 0.17 + w / 2, atas = q.y > 200 ? 19.5 : bawah ? 49.5 : 44; if (cx + w / 2 > 22) lebarKanan = true;
      if (q.judul) a.push({ id: `${q.id}-j`, rupa: q.judul, buat: () => ubin(n(q.judul!), NADA.jingga, { l: Math.max(12, Math.ceil(n(q.judul!).length * 2.4) + 4), t: bawah ? 5 : 6, huruf: bawah ? 3.4 : 3.8, d: 3 }), p: [cx - w / 2 + Math.max(12, Math.ceil(n(q.judul).length * 2.4) + 4) / 2, atas + T + 0.5, 0], masuk: 'muncul' });
      a.push({ id: `${q.id}-k`, rupa: `${q.kolom.join()}-${q.sorotKolom}`, buat: () => barisTabel(q.kolom.map(n), lb, { kepala: true, sorot: q.sorotKolom, t: T }), p: [cx, atas, 2], masuk: 'muncul' });
      q.baris.forEach((b, k) => {
        const lub = b.sel.flatMap((v, j) => (v === 'NaN' ? [j] : [])), wr = b.warna ? WARNA[b.warna] : pasang.get(`${q.id}-${b.id}`) ?? (b.st === 'pilih' ? 0xffe48a : b.st === 'baru' ? 0xbdf0d0 : b.st === 'isi' && sk === 'str' ? 0xe2f5ea : undefined);
        a.push({ id: `${q.id}-${b.id}`, rupa: `${b.sel.join()}-${b.st}-${wr}-${q.sorotKolom}`, buat: () => barisTabel(b.sel.map(n), lb, { warna: wr, redup: b.st === 'redup', lubang: b.st === 'redup' ? [] : lub, isian: b.st === 'isi' && sk !== 'str' ? [1] : [], sorot: q.sorotKolom, t: T }), p: [cx + (b.st === 'pilih' ? 2 : 0), atas - (k + 1) * jarak, b.st === 'pilih' ? 6 : 2], masuk: b.st === 'baru' ? [cx, atas + 20, 20] : 'jatuh', tunda: k * 0.07, h: 0 });
      });
    });
    return { aktor: a, mon: lebarKanan ? { p: [56, 11, -15], k: 0.6 } : undefined, kam: { x: 0, y: bawah ? 28 : 25, j: 144 }, ket: sk === 'merge' && i >= 2 ? `how="${n(i === 2 ? 'inner' : 'left')}"` : undefined };
  },
  layar: { p: [51, 0, -15], k: 0.7 },
});
export default visual(isi);
