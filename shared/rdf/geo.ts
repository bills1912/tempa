/**
 * Subset GeoSPARQL untuk mesin SPARQL Akademi (murni fungsi, tanpa dependensi).
 *
 * Geometri ditulis sebagai literal geo:wktLiteral, urutan koordinat CRS84: "POINT(bujur lintang)".
 * Didukung: POINT, LINESTRING, POLYGON (cincin luar), boleh diawali IRI CRS "<…CRS84> POINT(…)".
 *
 * Fungsi (prefiks geof: <http://www.opengis.net/def/function/geosparql/>):
 *   geof:distance(a, b [, uom])  → jarak terdekat (default meter; uom:metre / uom:kilometre)
 *   geof:area(a [, uom])         → luas poligon (m², atau uom:hectare / uom:squareKilometre)
 *   geof:sfWithin(a, b)          → a seluruhnya di dalam b
 *   geof:sfContains(a, b)        → b seluruhnya di dalam a
 *   geof:sfIntersects(a, b)      → a dan b bersinggungan/berpotongan
 *   geof:sfDisjoint(a, b)        → kebalikan sfIntersects
 *
 * Perhitungan memakai proyeksi ekuirektangular lokal (akurat untuk skala kabupaten) dan
 * haversine untuk jarak titik–titik. Cukup untuk belajar; triplestore sungguhan memakai pustaka GIS.
 */

export const GEO = 'http://www.opengis.net/ont/geosparql#';
export const GEOF = 'http://www.opengis.net/def/function/geosparql/';
export const UOM = 'http://www.opengis.net/def/uom/OGC/1.0/';
export const WKT = GEO + 'wktLiteral';

export type Geometri =
  | { jenis: 'titik'; k: [number, number][] }
  | { jenis: 'garis'; k: [number, number][] }
  | { jenis: 'poligon'; k: [number, number][] };

const angka = /-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?/g;

function pasangan(teks: string): [number, number][] {
  return teks.split(',').map((p) => {
    const n = p.trim().match(angka);
    if (!n || n.length < 2) throw new Error('koordinat WKT tidak sah');
    return [Number(n[0]), Number(n[1])] as [number, number];
  });
}

/** Urai WKT; melempar Error bila bukan geometri yang didukung. */
export function uraiWKT(teks: string): Geometri {
  const s = teks.trim().replace(/^<[^>]*>\s*/, '');
  let m = /^POINT\s*\(\s*([^)]+)\)\s*$/i.exec(s);
  if (m) return { jenis: 'titik', k: pasangan(m[1]) };
  m = /^LINESTRING\s*\(\s*([^)]+)\)\s*$/i.exec(s);
  if (m) return { jenis: 'garis', k: pasangan(m[1]) };
  m = /^POLYGON\s*\(\s*\(\s*([^)]+)\)/i.exec(s);
  if (m) {
    const k = pasangan(m[1]);
    const [a, b] = [k[0], k[k.length - 1]];
    if (a[0] !== b[0] || a[1] !== b[1]) k.push([a[0], a[1]]);
    if (k.length < 4) throw new Error('poligon butuh minimal 3 titik');
    return { jenis: 'poligon', k };
  }
  throw new Error('WKT tidak dikenali (pakai POINT, LINESTRING, atau POLYGON)');
}

/* ---------- proyeksi lokal (derajat → meter) ---------- */
const R = 6371008.8;
type XY = [number, number];
function proyektor(...gs: Geometri[]) {
  const lat0 = gs.flatMap((g) => g.k.map((p) => p[1])).reduce((a, b, _, arr) => a + b / arr.length, 0);
  const kx = (Math.PI / 180) * R * Math.cos((lat0 * Math.PI) / 180), ky = (Math.PI / 180) * R;
  return (p: [number, number]): XY => [p[0] * kx, p[1] * ky];
}

function haversine(a: [number, number], b: [number, number]) {
  const r = Math.PI / 180;
  const dLat = (b[1] - a[1]) * r, dLon = (b[0] - a[0]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function segmen(g: Geometri, pr: (p: [number, number]) => XY): [XY, XY][] {
  if (g.jenis === 'titik') return [];
  const p = g.k.map(pr);
  return p.slice(1).map((b, i) => [p[i], b]);
}

function dalamPoligon(t: XY, poli: XY[]): boolean {
  let dalam = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const [xi, yi] = poli[i], [xj, yj] = poli[j];
    if ((yi > t[1]) !== (yj > t[1]) && t[0] < ((xj - xi) * (t[1] - yi)) / (yj - yi) + xi) dalam = !dalam;
  }
  return dalam;
}

function jarakTitikSegmen(p: XY, [a, b]: [XY, XY]) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

function silang([a, b]: [XY, XY], [c, d]: [XY, XY]) {
  const o = (p: XY, q: XY, r: XY) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
}

const EPS = 0.01; // 1 cm dianggap bersentuhan

/** Titik p di dalam atau tepat di tepi geometri g. */
function mencakupTitik(g: Geometri, p: XY, pr: (p: [number, number]) => XY): boolean {
  if (g.jenis === 'poligon') {
    const poli = g.k.map(pr);
    return dalamPoligon(p, poli) || segmen(g, pr).some((s) => jarakTitikSegmen(p, s) < EPS);
  }
  if (g.jenis === 'garis') return segmen(g, pr).some((s) => jarakTitikSegmen(p, s) < EPS);
  return g.k.some((q) => Math.hypot(pr(q)[0] - p[0], pr(q)[1] - p[1]) < EPS);
}

export function sfIntersects(a: Geometri, b: Geometri): boolean {
  const pr = proyektor(a, b);
  if (a.k.some((p) => mencakupTitik(b, pr(p), pr))) return true;
  if (b.k.some((p) => mencakupTitik(a, pr(p), pr))) return true;
  const sa = segmen(a, pr), sb = segmen(b, pr);
  return sa.some((x) => sb.some((y) => silang(x, y)));
}

export function sfWithin(a: Geometri, b: Geometri): boolean {
  const pr = proyektor(a, b);
  if (!a.k.every((p) => mencakupTitik(b, pr(p), pr))) return false;
  if (b.jenis !== 'poligon') return true;
  // tepi a tidak boleh menembus keluar b
  const sa = segmen(a, pr), sb = segmen(b, pr);
  return !sa.some((x) => sb.some((y) => silang(x, y) && jarakTitikSegmen(x[0], y) > EPS && jarakTitikSegmen(x[1], y) > EPS));
}

/** Jarak terdekat antar-geometri dalam meter (0 bila berpotongan). */
export function jarak(a: Geometri, b: Geometri): number {
  if (a.jenis === 'titik' && b.jenis === 'titik') return haversine(a.k[0], b.k[0]);
  if (sfIntersects(a, b)) return 0;
  const pr = proyektor(a, b);
  let min = Infinity;
  const titikA = a.k.map(pr), titikB = b.k.map(pr), sa = segmen(a, pr), sb = segmen(b, pr);
  for (const p of titikA) { for (const s of sb) min = Math.min(min, jarakTitikSegmen(p, s)); for (const q of titikB) min = Math.min(min, Math.hypot(p[0] - q[0], p[1] - q[1])); }
  for (const p of titikB) for (const s of sa) min = Math.min(min, jarakTitikSegmen(p, s));
  return min;
}

/** Luas poligon dalam m² (shoelace pada proyeksi lokal). */
export function luas(g: Geometri): number {
  if (g.jenis !== 'poligon') return 0;
  const p = g.k.map(proyektor(g));
  let s = 0;
  for (let i = 0; i < p.length - 1; i++) s += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1];
  return Math.abs(s) / 2;
}

/** Faktor konversi dari meter (panjang) atau m² (luas) ke satuan uom. */
export function satuan(uom: string | undefined, dimensi: 1 | 2): number {
  if (!uom) return 1;
  const n = uom.startsWith(UOM) ? uom.slice(UOM.length) : uom;
  const tabel: Record<string, number> = dimensi === 1
    ? { metre: 1, meter: 1, kilometre: 1e-3, kilometer: 1e-3 }
    : { squareMetre: 1, metre: 1, hectare: 1e-4, squareKilometre: 1e-6 };
  const f = tabel[n];
  if (f === undefined) throw new Error('satuan tidak dikenal: ' + n);
  return f;
}
