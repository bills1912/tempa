/** Plugin Vite: file isi di shared/ masuk ke bundle web tanpa soal, tes, solusi, materi, dan kunci ujian.
 *  Yang tersisa hanya data katalog (judul, tier, menit, urutan). Isi lengkap diambil dari /api/isi/*. */
import { pathToFileURL } from 'node:url';
import type { Plugin } from 'vite';

const FILE = /\/shared\/(kurikulum|modul|akademi)\/(.+)\.ts$/;
const UTUH = new Set(['index', 'tipe', 'pep8', 'rust-contoh', 'cek', 'bantu']);
const SOAL = ['id', 'lang', 'track', 'tier', 'minutes', 'title', 'kasus', 'mode', 'kesulitan', 'adegan', 'modul', 'sim', 'viz', 'inferensi'];
type O = Record<string, unknown>;
const objek = (x: unknown): x is O => !!x && typeof x === 'object' && !Array.isArray(x);
const pilih = (o: O, k: string[]) => Object.fromEntries(k.filter((x) => o[x] !== undefined).map((x) => [x, o[x]]));

export function ringkas(x: unknown): unknown {
  if (Array.isArray(x)) return x.map(ringkas);
  if (!objek(x)) return typeof x === 'function' ? undefined : x;
  if ('starter' in x && 'ref' in x) {
    const c = x.cerita as O | undefined;
    return { ...pilih(x, SOAL), ...(c ? { cerita: { ...pilih(c, ['kisah', 'bab', 'gaya']), pembuka: '', penutup: '' } } : {}), brief: [], konsep: [], standar: [], hints: [], starter: '', ref: '' };
  }
  if (Array.isArray(x.langkah) && 'ringkas' in x && 'menit' in x) return { ...x, langkah: (x.langkah as O[]).map((l) => pilih(l, ['jenis', 'judul'])) };
  if ('opts' in x && 'ans' in x) return { tier: x.tier, track: x.track };
  if (Array.isArray(x.pelajaran) && Array.isArray(x.ujian)) return { ...(ringkas({ ...x, ujian: undefined }) as O), ujian: x.ujian.map(() => ({})) };
  return Object.fromEntries(Object.entries(x).filter(([, v]) => typeof v !== 'function').map(([k, v]) => [k, ringkas(v)]));
}
const blokMateri = (x: unknown) => objek(x) && Object.values(x).length > 0 && Object.values(x).every((v) => (Array.isArray(v) && v.every((b) => objek(b) && 't' in b)) || (objek(v) && ('awal' in v || 'panduan' in v)));

export const isiRingkas = (): Plugin => ({
  name: 'tempa-isi-ringkas', enforce: 'pre',
  async load(id) {
    if (id.split('?')[0]!.endsWith('/src/mendarat/katalog.ts')) {
      const isi = (await import(pathToFileURL(id.split('?')[0]!).href)) as O;
      return Object.entries(isi).map(([k, v]) => `export const ${k} = ${JSON.stringify(v)};`).join('\n');
    }
    const m = id.split('?')[0]!.match(FILE);
    if (!m || UTUH.has(m[2]!)) return null;
    const isi = (await import(pathToFileURL(id.split('?')[0]!).href)) as O;
    return Object.entries(isi).filter(([, v]) => typeof v !== 'function')
      .map(([k, v]) => { const j = JSON.stringify(blokMateri(v) ? {} : ringkas(v)); return k === 'default' ? `export default ${j};` : `export const ${k} = ${j};`; }).join('\n');
  },
});
