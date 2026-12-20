/**
 * Mesin mini yang meniru alur forward RF-DETR di browser (skala kecil, bobot dirancang tangan, bukan bobot asli):
 * citra 256 px → patch embed 16×16 (8 kanal) → 12 blok ViT (window 2×2, global di blok 3, 6, 9) → tap 3/6/9/12
 * → projector (4 kanal) → encoder two-stage (skor + proposal) → top-K → 4 layer decoder (self-attn + deformable) → PostProcess.
 */

export const N = 256;
export const P = 16;
export const T = N / P;
export const D = 8;
export const W = 2;
export const BLOK_GLOBAL = new Set([3, 6, 9]);
export const TAP = [3, 6, 9, 12];

export const KANAL = [
  { nama: 'Kehijauan (ExG)', arti: '2G − R − B: tinggi di pelepah hijau' },
  { nama: 'Kecerahan', arti: 'rata-rata R, G, B' },
  { nama: 'Tepi horizontal', arti: 'kiri gelap → kanan terang' },
  { nama: 'Tepi vertikal', arti: 'atas gelap → bawah terang' },
  { nama: 'Pusat vs cincin', arti: 'kehijauan di tengah patch dikurangi pinggirnya' },
  { nama: 'Kekuningan', arti: 'R + G − 2B: daun menguning' },
  { nama: 'Diagonal', arti: 'pola pelepah miring' },
  { nama: 'Tanah (R − G)', arti: 'tanah & daun kering' },
];
export const KANAL_PROYEKTOR = [
  { nama: 'Bukti crown', arti: 'kehijauan + bentuk radial dari semua tap' },
  { nama: 'Stres daun', arti: 'kekuningan − kehijauan (blok 12)' },
  { nama: 'Pusat lokal', arti: 'pusat vs cincin dari blok 3 (detail halus)' },
  { nama: 'Latar / tanah', arti: 'tanah − kehijauan (blok 12)' },
];

/** Bobot konvolusi 1×1 projector: [indeks tap, kanal, bobot] per kanal keluaran (lalu SiLU). */
export const BOBOT_PROYEKTOR: [number, number, number][][] = [
  [0, 1, 2, 3].flatMap((t) => [[t, 0, 0.25], [t, 4, 0.175], [t, 5, 0.075], [t, 7, -0.125]] as [number, number, number][]),
  [[3, 5, 1], [3, 0, -1]],
  [[0, 4, 1]],
  [[3, 7, 1], [3, 0, -1]],
];
export const LOGIT_ENCODER = { p0: 1.6, p2: 0.9, puncak: 3, bias: -3 };

export type Peta = Float32Array<ArrayBuffer>;
export type Kotak = { cx: number; cy: number; w: number; h: number };
export type Kueri = { id: number; token: number; kotak: Kotak; skor: number; logit: number };
export type Sampel = { x: number; y: number; nilai: number; bobot: number };
export type LayerDekoder = { kueri: Kueri[]; sampel: Sampel[][]; tekan: number[][] };
export type Hasil = {
  rgb: [Peta, Peta, Peta];
  exg: Peta;
  kernel: Float32Array[];
  embed: Peta[];
  blok: Peta[][];
  atensi: (blok: number, token: number) => Float32Array;
  proyektor: Peta[];
  skorEnc: Peta;
  proposal: Kotak[];
  topk: Kueri[];
  dekoder: LayerDekoder[];
  keluaran: Kueri[];
};

const sig = (x: number) => 1 / (1 + Math.exp(-x));
const silu = (x: number) => x * sig(x);

/** Kernel 16×16×3 kanal ke-c (urutan [ky][kx][ch]). */
export function buatKernel(c: number): Float32Array {
  const k = new Float32Array(P * P * 3);
  const m = (P - 1) / 2;
  let luasPusat = 0, luasCincin = 0;
  for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const r = Math.hypot(x - m, y - m); if (r < 4) luasPusat++; else if (r < 7.5) luasCincin++; }
  for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) for (let ch = 0; ch < 3; ch++) {
    const i = (y * P + x) * 3 + ch;
    const exg = [-1, 2, -1][ch];
    const abu = 1 / 3;
    const r = Math.hypot(x - m, y - m);
    switch (c) {
      case 0: k[i] = exg / (P * P); break;
      case 1: k[i] = abu / (P * P); break;
      case 2: k[i] = (x < 8 ? -1 : 1) * abu * 2 / (P * P); break;
      case 3: k[i] = (y < 8 ? -1 : 1) * abu * 2 / (P * P); break;
      case 4: k[i] = exg * (r < 4 ? 1 / luasPusat : r < 7.5 ? -1 / luasCincin : 0); break;
      case 5: k[i] = [1, 1, -2][ch] / (P * P); break;
      case 6: k[i] = (x + y < P - 1 ? -1 : 1) * Math.max(0, 1 - Math.abs(x - y) / 6) * abu * 4 / (P * P); break;
      case 7: k[i] = [1, -1, 0][ch] / (P * P); break;
    }
  }
  return k;
}

function bacaRGB(data: Uint8ClampedArray): [Peta, Peta, Peta] {
  const r = new Float32Array(N * N), g = new Float32Array(N * N), b = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) { r[i] = data[i * 4] / 255; g[i] = data[i * 4 + 1] / 255; b[i] = data[i * 4 + 2] / 255; }
  return [r, g, b];
}

export function nilaiPatch(rgb: [Peta, Peta, Peta], kernel: Float32Array, tx: number, ty: number) {
  let s = 0;
  for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) {
    const p = (ty * P + y) * N + tx * P + x;
    const i = (y * P + x) * 3;
    s += kernel[i] * rgb[0][p] + kernel[i + 1] * rgb[1][p] + kernel[i + 2] * rgb[2][p];
  }
  return s;
}

function standar(peta: Peta[]): Peta[] {
  return peta.map((m) => {
    let r = 0; for (const v of m) r += v; r /= m.length;
    let s = 0; for (const v of m) s += (v - r) ** 2; s = Math.sqrt(s / m.length) || 1;
    return m.map((v) => (v - r) / s) as Peta;
  });
}

const satuWindow = (a: number, b: number) => {
  const s = T / W;
  return Math.floor((a % T) / s) === Math.floor((b % T) / s) && Math.floor(Math.floor(a / T) / s) === Math.floor(Math.floor(b / T) / s);
};

/** Bobot attention satu token di blok tertentu (softmax(q·k/√d), dimask per window bila blok windowed). */
function hitungAtensi(Z: Peta[], token: number, global: boolean, tau = 8) {
  const n = T * T;
  const a = new Float32Array(n);
  let maks = -Infinity;
  for (let j = 0; j < n; j++) {
    if (!global && !satuWindow(token, j)) { a[j] = -Infinity; continue; }
    let d = 0, nq = 0, nk = 0;
    for (let c = 0; c < D; c++) { d += Z[c][token] * Z[c][j]; nq += Z[c][token] ** 2; nk += Z[c][j] ** 2; }
    a[j] = (d / Math.sqrt(nq * nk + 1e-9)) * tau;
    if (a[j] > maks) maks = a[j];
  }
  let jml = 0;
  for (let j = 0; j < n; j++) { a[j] = a[j] === -Infinity ? 0 : Math.exp(a[j] - maks); jml += a[j]; }
  for (let j = 0; j < n; j++) a[j] /= jml;
  return a;
}

export const ALFA = 0.35;
function blokViT(X: Peta[], global: boolean, alfa = ALFA): Peta[] {
  const Z = standar(X);
  const n = T * T;
  const Y = X.map((m) => new Float32Array(m));
  for (let i = 0; i < n; i++) {
    const a = hitungAtensi(Z, i, global);
    for (let c = 0; c < D; c++) {
      let v = 0; for (let j = 0; j < n; j++) if (a[j]) v += a[j] * X[c][j];
      Y[c][i] = X[c][i] + alfa * (v - X[c][i]);
    }
  }
  return Y;
}

function bilinear(m: Peta, x: number, y: number) {
  const xx = Math.max(0, Math.min(N - 1.001, x)), yy = Math.max(0, Math.min(N - 1.001, y));
  const x0 = Math.floor(xx), y0 = Math.floor(yy), fx = xx - x0, fy = yy - y0;
  const v = (a: number, b: number) => m[b * N + a];
  return v(x0, y0) * (1 - fx) * (1 - fy) + v(x0 + 1, y0) * fx * (1 - fy) + v(x0, y0 + 1) * (1 - fx) * fy + v(x0 + 1, y0 + 1) * fx * fy;
}

export function iou(a: Kotak, b: Kotak) {
  const ix = Math.max(0, Math.min(a.cx + a.w / 2, b.cx + b.w / 2) - Math.max(a.cx - a.w / 2, b.cx - b.w / 2));
  const iy = Math.max(0, Math.min(a.cy + a.h / 2, b.cy + b.h / 2) - Math.max(a.cy - a.h / 2, b.cy - b.h / 2));
  const s = ix * iy;
  return s / (a.w * a.h + b.w * b.h - s);
}

/** Jari-jari crown dari profil radial kehijauan di 8 arah. */
function jariJari(exg: Peta, cx: number, cy: number, ambang: number) {
  const pusat = bilinear(exg, cx, cy);
  const batas = Math.max(ambang, 0.45 * pusat);
  const r: number[] = [];
  for (let k = 0; k < 8; k++) {
    const s = (k / 8) * Math.PI * 2;
    let d = 2;
    while (d < 30 && bilinear(exg, cx + Math.cos(s) * d, cy + Math.sin(s) * d) > batas) d += 1;
    r.push(d);
  }
  r.sort((a, b) => a - b);
  return r[3];
}

/** Box blur terpisah (horizontal lalu vertikal) dengan jari-jari r. */
function kabur(m: Peta, r: number): Peta {
  const a = new Float32Array(N * N), b = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0, c = 0; for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < N) { s += m[y * N + xx]; c++; } } a[y * N + x] = s / c; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = 0, c = 0; for (let k = -r; k <= r; k++) { const yy = y + k; if (yy >= 0 && yy < N) { s += a[yy * N + x]; c++; } } b[y * N + x] = s / c; }
  return b;
}

export { silu, sig, bilinear, standar };
export const AMBANG_EXG = 0.16;
export const ARAH = [[1, 0], [0, 1], [-1, 0], [0, -1]];

export function jalankan(data: Uint8ClampedArray, K: number): Hasil {
  const rgb = bacaRGB(data);
  const exg = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) exg[i] = (2 * rgb[1][i] - rgb[0][i] - rgb[2][i]);
  const halus = kabur(kabur(exg, 3), 3);
  const kernel = Array.from({ length: D }, (_, c) => buatKernel(c));
  const embed = kernel.map((k) => {
    const m = new Float32Array(T * T);
    for (let ty = 0; ty < T; ty++) for (let tx = 0; tx < T; tx++) m[ty * T + tx] = nilaiPatch(rgb, k, tx, ty);
    return m;
  });
  const blok: Peta[][] = [embed];
  let X = embed;
  for (let b = 0; b < 12; b++) { X = blokViT(X, BLOK_GLOBAL.has(b)); blok.push(X); }
  const Zcache = new Map<number, Peta[]>();
  const atensi = (b: number, token: number) => {
    if (!Zcache.has(b)) Zcache.set(b, standar(blok[b]));
    return hitungAtensi(Zcache.get(b)!, token, BLOK_GLOBAL.has(b));
  };
  const tap = TAP.map((t) => standar(blok[t]));
  const n = T * T;
  const proyektor = BOBOT_PROYEKTOR.map((bobot) => {
    const m = new Float32Array(n);
    for (let i = 0; i < n; i++) { let v = 0; for (const [t, c, w] of bobot) v += w * tap[t][c][i]; m[i] = silu(v); }
    return m;
  });
  const skorEnc = new Float32Array(n);
  const puncak = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = i % T, y = Math.floor(i / T);
    let maks = true;
    for (let dy = -1; dy <= 1 && maks; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if ((dx || dy) && xx >= 0 && yy >= 0 && xx < T && yy < T && proyektor[0][yy * T + xx] > proyektor[0][i]) { maks = false; break; }
    }
    puncak[i] = maks ? 1 : 0;
  }
  for (let i = 0; i < n; i++) skorEnc[i] = sig(LOGIT_ENCODER.p0 * proyektor[0][i] + LOGIT_ENCODER.p2 * proyektor[2][i] + LOGIT_ENCODER.puncak * puncak[i] + LOGIT_ENCODER.bias);
  const proposal: Kotak[] = Array.from({ length: n }, (_, i) => {
    const cx0 = ((i % T) + 0.5) * P, cy0 = (Math.floor(i / T) + 0.5) * P;
    let sx = 0, sy = 0, sw = 0;
    for (let y = -P; y <= P; y += 2) for (let x = -P; x <= P; x += 2) { const v = Math.max(0, bilinear(exg, cx0 + x, cy0 + y) - AMBANG_EXG); sx += v * x; sy += v * y; sw += v; }
    const cx = sw > 0 ? cx0 + (sx / sw) * 0.6 : cx0, cy = sw > 0 ? cy0 + (sy / sw) * 0.6 : cy0;
    const s = 0.05 * N * Math.exp(Math.min(1, sw / 60));
    return { cx, cy, w: s, h: s };
  });
  const urut = Array.from({ length: n }, (_, i) => i).sort((a, b) => skorEnc[b] - skorEnc[a]).slice(0, K);
  const topk: Kueri[] = urut.map((t, id) => ({ id, token: t, kotak: { ...proposal[t] }, skor: skorEnc[t], logit: Math.log(skorEnc[t] / (1 - skorEnc[t])) }));
  const dekoder: LayerDekoder[] = [];
  let Q = topk.map((q) => ({ ...q, kotak: { ...q.kotak } }));
  for (let l = 0; l < 4; l++) {
    const tekan = Q.map((a) => Q.map((b) => (a.id !== b.id && b.skor > a.skor && (iou(a.kotak, b.kotak) > 0.25 || Math.hypot(a.kotak.cx - b.kotak.cx, a.kotak.cy - b.kotak.cy) < 0.5 * Math.max(a.kotak.w, b.kotak.w)) ? 1 : 0)));
    const sampel: Sampel[][] = [];
    const baru = Q.map((q, qi) => {
      const k = q.kotak, ref = topk[qi].kotak;
      const titik = ARAH.flatMap(([dx, dy]) => [1, 2].map((d) => ({ x: k.cx + (dx * d * ref.w) / 4, y: k.cy + (dy * d * ref.h) / 4 })));
      const nilai = titik.map((t) => bilinear(exg, t.x, t.y));
      const e = nilai.map((v) => Math.exp(6 * v));
      const jml = e.reduce((a, b) => a + b, 0);
      const s = titik.map((t, j) => ({ ...t, nilai: nilai[j], bobot: e[j] / jml }));
      sampel.push(s);
      const gx = s.reduce((a, t) => a + t.bobot * (t.x - k.cx), 0), gy = s.reduce((a, t) => a + t.bobot * (t.y - k.cy), 0);
      const cx = k.cx + 0.7 * gx, cy = k.cy + 0.7 * gy;
      const r = jariJari(halus, cx, cy, AMBANG_EXG * 0.75);
      const ukuran = k.w + 0.6 * (2 * r - k.w);
      const rata = nilai.reduce((a, b) => a + b, 0) / nilai.length;
      const ditekan = tekan[qi].some(Boolean);
      const logit = 0.5 * q.logit + 7 * (rata - AMBANG_EXG) + (r > 5 ? 0.6 : -1) - (ditekan ? 3 : 0);
      return { ...q, kotak: { cx, cy, w: ukuran, h: ukuran }, logit, skor: sig(logit) };
    });
    dekoder.push({ kueri: baru, sampel, tekan });
    Q = baru;
  }
  const keluaran = [...Q].sort((a, b) => b.skor - a.skor);
  return { rgb, exg, kernel, embed, blok, atensi, proyektor, skorEnc, proposal, topk, dekoder, keluaran };
}
