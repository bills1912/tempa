/**
 * Mesin mini YOLO26 di browser (bobot dirancang tangan, bukan bobot asli). Alur mengikuti yolo26.yaml:
 * stem stride 2/4 → P3 (/8) → P4 (/16) → P5 (/32) → SPPF → C2PSA → FPN top-down → PAN bottom-up
 * → Detect dua cabang (one2many & one2one, 3 skala) → kotak l,t,r,b → top-k tanpa NMS.
 */
import { N, type Kotak, type Peta } from './mesin';

export const DY = 8;
export const KANAL_YOLO = [
  { nama: 'Kehijauan (ExG)', arti: '2G − R − B' },
  { nama: 'Kecerahan', arti: 'rata-rata R, G, B' },
  { nama: 'Tepi horizontal', arti: 'gradien x (Sobel)' },
  { nama: 'Tepi vertikal', arti: 'gradien y (Sobel)' },
  { nama: 'Puncak crown', arti: 'kehijauan dikurangi sekelilingnya pada skala level ini' },
  { nama: 'Kekuningan', arti: 'R + G − 2B' },
  { nama: 'Tekstur pelepah', arti: 'besar gradien (garis pelepah)' },
  { nama: 'Tanah (R − G)', arti: 'tanah & daun kering' },
];
export const STRIDE = [8, 16, 32];
export const SKALA_NAMA = ['P3/8', 'P4/16', 'P5/32'];

export type LangkahC3k2 = { nama: string; peta: Peta[] };
export type Level = { sisi: number; peta: Peta[]; langkah?: LangkahC3k2[] };
export type Anchor = { id: number; skala: number; gx: number; gy: number; cx: number; cy: number; o2m: number; o2o: number; ltrb: [number, number, number, number]; kotak: Kotak };
export type HasilYolo = {
  halus: Peta; puncak: { px: number; py: number; pv: number }[]; atasP5: Level; turunP3: Level;
  rgb: [Peta, Peta, Peta];
  exg: Peta;
  stem: Level; p3: Level; p4: Level; p5: Level;
  sppf: Peta[]; c2psa: Level;
  fpnP4: Level; fpnP3: Level; panP4: Level; panP5: Level;
  o2m: Peta[]; o2o: Peta[]; ltrb: Peta[];
  anchor: Anchor[];
  topk: Anchor[];
  atensi: (token: number) => Float32Array;
};

const sig = (x: number) => 1 / (1 + Math.exp(-x));
const silu = (x: number) => x * sig(x);

export function kabur(m: Float32Array, s: number, r: number): Peta {
  const a = new Float32Array(s * s), b = new Float32Array(s * s);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { let t = 0, c = 0; for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < s) { t += m[y * s + xx]; c++; } } a[y * s + x] = t / c; }
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { let t = 0, c = 0; for (let k = -r; k <= r; k++) { const yy = y + k; if (yy >= 0 && yy < s) { t += a[yy * s + x]; c++; } } b[y * s + x] = t / c; }
  return b;
}
export function rataPool(m: Float32Array, s: number, f: number): Peta {
  const t = s / f, o = new Float32Array(t * t);
  for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) { let v = 0; for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) v += m[(y * f + j) * s + x * f + i]; o[y * t + x] = v / (f * f); }
  return o;
}
export function maksPool(m: Float32Array, s: number, k: number): Peta {
  const o = new Float32Array(s * s), r = k >> 1;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { let v = -Infinity; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const xx = x + i, yy = y + j; if (xx >= 0 && yy >= 0 && xx < s && yy < s) v = Math.max(v, m[yy * s + xx]); } o[y * s + x] = v; }
  return o;
}
export function naik(m: Float32Array, s: number): Peta {
  const t = s * 2, o = new Float32Array(t * t);
  for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) o[y * t + x] = m[(y >> 1) * s + (x >> 1)];
  return o;
}
function standar1(m: Float32Array): Peta {
  let r = 0; for (const v of m) r += v; r /= m.length;
  let d = 0; for (const v of m) d += (v - r) ** 2; d = Math.sqrt(d / m.length) || 1;
  return m.map((v) => (v - r) / d) as Peta;
}
const bn = (P: Float32Array[]) => P.map((m) => standar1(m));
const aktif = (P: Peta[]) => P.map((m) => m.map(silu) as Peta);

/** C3k2 mini: x + konteks lokal (blur jari-jari 1) lalu BN + SiLU. Kanal 4 dihitung ulang pada skala level. */
function c3k2(P: Float32Array[], s: number, exgLevel: Float32Array, rCincin: number): Level {
  const masuk = P.map((m) => new Float32Array(m) as Peta);
  const b1 = P.map((m, c) => {
    if (c === 4) { const cincin = kabur(exgLevel, s, rCincin); return exgLevel.map((v, i) => v - cincin[i]) as Peta; }
    const b = kabur(m, s, 1);
    return m.map((v, i) => v + 0.5 * (b[i] - v)) as Peta;
  });
  const b2 = b1.map((m, c) => { if (c === 4) return m; const b = kabur(m, s, 1); return m.map((v, i) => v + 0.25 * (b[i] - v)) as Peta; });
  const keluar = aktif(bn(b2));
  return { sisi: s, peta: keluar, langkah: [{ nama: 'masuk (cv1 → chunk)', peta: masuk }, { nama: 'Bottleneck 1 (3×3, residual)', peta: b1 }, { nama: 'Bottleneck 2 (3×3, residual)', peta: b2 }, { nama: 'concat → cv2 → BN → SiLU', peta: keluar }] };
}
function campur(a: Level, b: Level, wa: number): Level {
  return { sisi: a.sisi, peta: aktif(bn(a.peta.map((m, c) => m.map((v, i) => wa * v + (1 - wa) * b.peta[c][i]) as Peta))) };
}
const turun = (L: Level): Level => ({ sisi: L.sisi / 2, peta: L.peta.map((m) => rataPool(m, L.sisi, 2)) });
const keatas = (L: Level): Level => ({ sisi: L.sisi * 2, peta: L.peta.map((m) => naik(m, L.sisi)) });

export const AMBANG_HIJAU = 0.14;

export function jalankanYolo(data: Uint8ClampedArray, K: number): HasilYolo {
  const n = N * N;
  const r = new Float32Array(n), g = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) { r[i] = data[i * 4] / 255; g[i] = data[i * 4 + 1] / 255; b[i] = data[i * 4 + 2] / 255; }
  const exg = new Float32Array(n), dasar: Float32Array[] = Array.from({ length: DY }, () => new Float32Array(n));
  for (let i = 0; i < n; i++) exg[i] = 2 * g[i] - r[i] - b[i];
  const at = (m: Float32Array, x: number, y: number) => m[Math.max(0, Math.min(N - 1, y)) * N + Math.max(0, Math.min(N - 1, x))];
  const abu = new Float32Array(n); for (let i = 0; i < n; i++) abu[i] = (r[i] + g[i] + b[i]) / 3;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x;
    const gx = at(abu, x + 1, y - 1) + 2 * at(abu, x + 1, y) + at(abu, x + 1, y + 1) - at(abu, x - 1, y - 1) - 2 * at(abu, x - 1, y) - at(abu, x - 1, y + 1);
    const gy = at(abu, x - 1, y + 1) + 2 * at(abu, x, y + 1) + at(abu, x + 1, y + 1) - at(abu, x - 1, y - 1) - 2 * at(abu, x, y - 1) - at(abu, x + 1, y - 1);
    dasar[0][i] = exg[i]; dasar[1][i] = abu[i]; dasar[2][i] = gx; dasar[3][i] = gy; dasar[4][i] = exg[i];
    dasar[5][i] = r[i] + g[i] - 2 * b[i]; dasar[6][i] = Math.hypot(gx, gy); dasar[7][i] = r[i] - g[i];
  }
  const veg = new Float32Array(n);
  for (let i = 0; i < n; i++) veg[i] = Math.max(exg[i], 1.1 * (r[i] + g[i] - 2 * b[i] - 0.42));
  const halus = kabur(kabur(veg, N, 3), N, 3);
  const lembut = kabur(kabur(halus, N, 4), N, 4);
  const level = (f: number, rC: number): Level => {
    const s = N / f;
    return c3k2(dasar.map((m) => rataPool(m, N, f)), s, rataPool(halus, N, f), rC);
  };
  const stem = level(4, 3);
  const p3 = level(8, 2);
  const p4 = level(16, 1);
  const p5raw = level(32, 1);
  const s5 = p5raw.sisi;
  const pool1 = maksPool(p5raw.peta[0], s5, 3), pool2 = maksPool(pool1, s5, 3), pool3 = maksPool(pool2, s5, 3);
  const sppf = [p5raw.peta[0], pool1, pool2, pool3];
  const p5s: Level = { sisi: s5, peta: aktif(bn(p5raw.peta.map((m, c) => (c === 0 ? m.map((v, i) => v + 0.3 * (pool1[i] + pool2[i] + pool3[i])) as Peta : m)))) };
  const t = s5 * s5;
  const Z = bn(p5s.peta);
  const atensi = (tok: number) => {
    const a = new Float32Array(t); let maks = -Infinity;
    for (let j = 0; j < t; j++) { let d = 0, nq = 0, nk = 0; for (let c = 0; c < DY; c++) { d += Z[c][tok] * Z[c][j]; nq += Z[c][tok] ** 2; nk += Z[c][j] ** 2; } a[j] = 6 * d / Math.sqrt(nq * nk + 1e-9); maks = Math.max(maks, a[j]); }
    let s = 0; for (let j = 0; j < t; j++) { a[j] = Math.exp(a[j] - maks); s += a[j]; }
    for (let j = 0; j < t; j++) a[j] /= s;
    return a;
  };
  const c2psa: Level = { sisi: s5, peta: p5s.peta.map((m) => new Float32Array(m)) };
  for (let i = 0; i < t; i++) { const a = atensi(i); for (let c = 0; c < DY; c++) { let v = 0; for (let j = 0; j < t; j++) v += a[j] * p5s.peta[c][j]; c2psa.peta[c][i] = p5s.peta[c][i] + 0.5 * (v - p5s.peta[c][i]); } }
  const atasP5 = keatas(c2psa);
  const fpnP4 = campur(atasP5, p4, 0.35);
  fpnP4.peta[4] = p4.peta[4];
  const fpnP3 = campur(keatas(fpnP4), p3, 0.3);
  fpnP3.peta[4] = p3.peta[4];
  const turunP3 = turun(fpnP3);
  const panP4 = campur(turunP3, fpnP4, 0.5);
  const panP5 = campur(turun(panP4), c2psa, 0.5);
  panP5.peta[4] = p5raw.peta[4];
  const keluar = [fpnP3, panP4, panP5];

  /* Pusat crown = puncak lokal peta vegetasi halus (radius 12 px), mirip heatmap pusat ala CenterNet. */
  const puncak: { px: number; py: number; pv: number }[] = [];
  for (let y = 2; y < N - 2; y += 1) for (let x = 2; x < N - 2; x += 1) {
    const v = lembut[y * N + x];
    if (v < AMBANG_HIJAU) continue;
    let maks = true;
    for (let dy = -12; dy <= 12 && maks; dy++) for (let dx = -12; dx <= 12; dx++) { if ((dx || dy) && dx * dx + dy * dy <= 144 && at(lembut, x + dx, y + dy) > v) { maks = false; break; } }
    if (maks && !puncak.some((p) => Math.abs(p.px - x) + Math.abs(p.py - y) < 4)) puncak.push({ px: x, py: y, pv: at(halus, x, y) });
  }
  const puncakDekat = (cx: number, cy: number, r0: number) => {
    let best: { px: number; py: number; pv: number } | null = null, jd = Infinity;
    for (const p of puncak) { const d = Math.hypot(p.px - cx, p.py - cy); if (d <= r0 && d < jd) { jd = d; best = p; } }
    return best ?? { px: Math.round(cx), py: Math.round(cy), pv: 0 };
  };
  const jari = (px: number, py: number, pv: number) => {
    const batas = Math.max(AMBANG_HIJAU, 0.45 * pv);
    const r: number[] = [];
    for (let k = 0; k < 8; k++) {
      const sd = (k / 8) * Math.PI * 2, dx = Math.cos(sd), dy = Math.sin(sd);
      let d = 2, sebelum = pv;
      while (d < 34) { const v = at(halus, Math.round(px + dx * d), Math.round(py + dy * d)); if (v < batas || v > sebelum + 0.03) break; sebelum = Math.min(sebelum, v); d++; }
      r.push(d);
    }
    r.sort((x, y) => x - y);
    return r[4];
  };
  const anchor: Anchor[] = [];
  const o2m = keluar.map((L) => new Float32Array(L.sisi * L.sisi));
  const ltrbPeta = Array.from({ length: 4 }, () => new Float32Array(32 * 32));
  const kunciPuncak: string[] = [];
  keluar.forEach((L, s) => {
    const st = STRIDE[s];
    for (let gy = 0; gy < L.sisi; gy++) for (let gx = 0; gx < L.sisi; gx++) {
      const i = gy * L.sisi + gx, cx = (gx + 0.5) * st, cy = (gy + 0.5) * st;
      const { px, py, pv } = puncakDekat(cx, cy, Math.max(10, st * 0.75));
      const ada = pv > AMBANG_HIJAU * 1.3;
      const rr = ada ? jari(px, py, pv) : 0;
      const x1 = px - rr, y1 = py - rr, x2 = px + rr, y2 = py + rr;
      const ltrb: [number, number, number, number] = ada ? [cx - x1, cy - y1, x2 - cx, y2 - cy] : [0, 0, 0, 0];
      const ukuran = ada ? (x2 - x1 + y2 - y1) / 2 : 1;
      const cocok = Math.exp(-((Math.log2(ukuran / (st * 2.5))) ** 2) / 0.8);
      const pusat = ada ? Math.max(0, 1 - Math.hypot(px - cx, py - cy) / (0.45 * ukuran)) : 0;
      const bukti = 0.8 * Math.max(L.peta[0][i], L.peta[5][i]) + 0.6 * L.peta[4][i] - 0.2 * L.peta[7][i];
      const skor = ada ? sig(1.6 * bukti + 3.5 * pusat + 2.2 * cocok - 4.6) : sig(1.6 * bukti - 6);
      o2m[s][i] = skor;
      if (s === 0) for (let k = 0; k < 4; k++) ltrbPeta[k][i] = skor > 0.25 ? Math.max(0, ltrb[k]) : 0;
      kunciPuncak.push(ada ? `${px},${py}` : '');
      anchor.push({ id: anchor.length, skala: s, gx, gy, cx, cy, o2m: skor, o2o: 0, ltrb, kotak: { cx: (x1 + x2) / 2, cy: (y1 + y2) / 2, w: Math.max(4, x2 - x1), h: Math.max(4, y2 - y1) } });
    }
  });
  /* one2one terlatih ≈ satu anchor per crown: anchor terbaik untuk tiap puncak kehijauan (lintas skala). */
  const terbaik = new Map<string, Anchor>();
  anchor.forEach((a, k) => { const kk = kunciPuncak[k]; if (!kk) return; const b = terbaik.get(kk); if (!b || a.o2m > b.o2m) terbaik.set(kk, a); });
  const pemenang = new Set([...terbaik.values()].map((a) => a.id));
  for (const a of anchor) a.o2o = pemenang.has(a.id) ? a.o2m : a.o2m * 0.04;
  const o2o = keluar.map((L) => new Float32Array(L.sisi * L.sisi));
  for (const a of anchor) o2o[a.skala][a.gy * keluar[a.skala].sisi + a.gx] = a.o2o;
  const topk = [...anchor].sort((a, b) => b.o2o - a.o2o).slice(0, K);
  return { halus, puncak, atasP5, turunP3, rgb: [r, g, b], exg, stem, p3, p4, p5: p5raw, sppf, c2psa, fpnP4, fpnP3, panP4, panP5, o2m, o2o, ltrb: ltrbPeta, anchor, topk, atensi };
}
