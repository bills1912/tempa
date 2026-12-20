/**
 * Kebun sawit prosedural untuk panggung visual RF-DETR: pola tanam segitiga 9 m,
 * pohon hilang/sisipan, kelas umur & kesehatan, dan citra satelit tiruan (tanah, rumput, crown berpelepah).
 * Deterministik terhadap `benih` agar setiap kunjungan menampilkan citra yang sama.
 */

export type Pohon = { id: number; x: number; y: number; r: number; umur: number; sehat: number };

export function acak(benih: number) {
  let a = benih >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type OpsiKebun = { jarak?: number; hilang?: number; sisipan?: number; muda?: number; sakit?: number; mati?: number; acakPosisi?: number };

/** Pohon dalam meter pada area lebar×tinggi (m). */
export function buatKebun(benih: number, lebar: number, tinggi: number, o: OpsiKebun = {}): Pohon[] {
  const r = acak(benih);
  const d = o.jarak ?? 9;
  const dy = d * Math.sin(Math.PI / 3);
  const pohon: Pohon[] = [];
  let id = 0;
  for (let baris = 0, y = dy / 2; y < tinggi + dy; baris++, y += dy) {
    for (let x = (baris % 2 ? d / 2 : 0) + d / 3; x < lebar + d; x += d) {
      if (r() < (o.hilang ?? 0.04)) continue;
      const j = o.acakPosisi ?? 0.5;
      const umurAcak = r();
      const umur = umurAcak < (o.muda ?? 0.12) ? Math.floor(r() * 2) : 2 + Math.floor(r() * 3);
      const s = r();
      const sehat = s < (o.mati ?? 0.03) ? 2 : s < (o.mati ?? 0.03) + (o.sakit ?? 0.08) ? 1 : 0;
      const jari = [1.4, 2.4, 3.6, 4.6, 5.1][umur] * (0.9 + r() * 0.2) * (sehat === 2 ? 0.75 : 1);
      pohon.push({ id: id++, x: x + (r() - 0.5) * j, y: y + (r() - 0.5) * j, r: jari, umur, sehat });
    }
  }
  const n = Math.round((o.sisipan ?? 0) * pohon.length);
  for (let k = 0; k < n; k++) {
    const a = pohon[Math.floor(r() * pohon.length)];
    pohon.push({ id: id++, x: a.x + d * 0.45, y: a.y + (r() - 0.5) * 2, r: 1.6, umur: 0, sehat: 0 });
  }
  return pohon.filter((p) => p.x > -p.r && p.y > -p.r && p.x < lebar + p.r && p.y < tinggi + p.r);
}

const WARNA_SEHAT = [[46, 122, 52], [150, 146, 54], [116, 98, 72]];

function gambarCrown(c: CanvasRenderingContext2D, p: Pohon, s: number, r: () => number) {
  const cx = p.x * s, cy = p.y * s, R = p.r * s;
  c.save();
  c.fillStyle = 'rgba(14,20,10,0.32)';
  c.beginPath();
  c.ellipse(cx + R * 0.18, cy + R * 0.2, R * 0.78, R * 0.7, 0, 0, Math.PI * 2);
  c.fill();
  const [rr, gg, bb] = WARNA_SEHAT[p.sehat];
  const jumlah = p.sehat === 2 ? 7 : p.umur < 2 ? 9 : 15;
  for (let k = 0; k < jumlah; k++) {
    const sudut = (k / jumlah) * Math.PI * 2 + r() * 0.35;
    const panjang = R * (0.78 + r() * 0.26);
    const lebar = R * (p.umur < 2 ? 0.32 : 0.24);
    const ujungX = cx + Math.cos(sudut) * panjang, ujungY = cy + Math.sin(sudut) * panjang;
    const g = c.createLinearGradient(cx, cy, ujungX, ujungY);
    const v = 0.85 + r() * 0.3;
    g.addColorStop(0, `rgb(${rr * 0.7 * v},${gg * 0.75 * v},${bb * 0.7 * v})`);
    g.addColorStop(0.55, `rgb(${rr * v},${gg * v},${bb * v})`);
    g.addColorStop(1, `rgb(${Math.min(255, rr * 1.25 * v)},${Math.min(255, gg * 1.15 * v)},${bb * v})`);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(cx, cy);
    const nx = -Math.sin(sudut) * lebar, ny = Math.cos(sudut) * lebar;
    c.quadraticCurveTo(cx + Math.cos(sudut) * panjang * 0.5 + nx, cy + Math.sin(sudut) * panjang * 0.5 + ny, ujungX, ujungY);
    c.quadraticCurveTo(cx + Math.cos(sudut) * panjang * 0.5 - nx, cy + Math.sin(sudut) * panjang * 0.5 - ny, cx, cy);
    c.fill();
  }
  c.fillStyle = `rgb(${rr * 0.55},${gg * 0.6},${bb * 0.5})`;
  c.beginPath();
  c.arc(cx, cy, R * 0.16, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

/** Citra satelit tiruan: piksel per meter `s`, ukuran kanvas lebar×tinggi piksel. */
export function lukisKebun(c: CanvasRenderingContext2D, pohon: Pohon[], s: number, lebar: number, tinggi: number, benih = 7) {
  const r = acak(benih * 31 + 5);
  c.fillStyle = 'rgb(118,104,74)';
  c.fillRect(0, 0, lebar, tinggi);
  const bercak = Math.round((lebar * tinggi) / 260);
  for (let k = 0; k < bercak; k++) {
    const x = r() * lebar, y = r() * tinggi, rad = 2 + r() * 9;
    const hijau = r();
    c.fillStyle = hijau < 0.55 ? `rgba(${92 + r() * 30},${118 + r() * 30},${62 + r() * 20},0.55)` : `rgba(${130 + r() * 30},${112 + r() * 20},${80 + r() * 20},0.5)`;
    c.beginPath();
    c.arc(x, y, rad, 0, Math.PI * 2);
    c.fill();
  }
  const img = c.getImageData(0, 0, lebar, tinggi);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * 22;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  c.putImageData(img, 0, 0);
  for (const p of pohon) gambarCrown(c, p, s, r);
}

const cacheCitra = new Map<string, string>();
/** URL data citra (dicache per parameter). */
export function citraKebun(pohon: Pohon[], s: number, lebar: number, tinggi: number, kunci: string): string {
  const k = `${kunci}|${s}|${lebar}|${tinggi}`;
  const ada = cacheCitra.get(k);
  if (ada) return ada;
  const kanvas = document.createElement('canvas');
  kanvas.width = lebar;
  kanvas.height = tinggi;
  const c = kanvas.getContext('2d')!;
  lukisKebun(c, pohon, s, lebar, tinggi);
  const url = kanvas.toDataURL('image/png');
  cacheCitra.set(k, url);
  return url;
}

/** Piksel RGB dari URL citra (untuk visual patch → vektor). */
export async function pikselCitra(url: string, lebar: number, tinggi: number): Promise<Uint8ClampedArray> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const kanvas = document.createElement('canvas');
  kanvas.width = lebar;
  kanvas.height = tinggi;
  const c = kanvas.getContext('2d')!;
  c.drawImage(img, 0, 0);
  return c.getImageData(0, 0, lebar, tinggi).data;
}

export const NAMA_UMUR = ['TBM1', 'TBM2-3', 'TM muda', 'TM dewasa', 'Tua'];
export const NAMA_SEHAT = ['Sehat', 'Menguning', 'Mati'];

/* ---------------- geometri kotak ---------------- */
export type Kotak = { cx: number; cy: number; w: number; h: number };
const keXyxy = (b: Kotak) => [b.cx - b.w / 2, b.cy - b.h / 2, b.cx + b.w / 2, b.cy + b.h / 2];
export function iou(a: Kotak, b: Kotak) {
  const [a1, a2, a3, a4] = keXyxy(a), [b1, b2, b3, b4] = keXyxy(b);
  const iw = Math.max(0, Math.min(a3, b3) - Math.max(a1, b1)), ih = Math.max(0, Math.min(a4, b4) - Math.max(a2, b2));
  const irisan = iw * ih, gabung = a.w * a.h + b.w * b.h - irisan;
  return { iou: irisan / gabung, gabung, tutup: (Math.max(a3, b3) - Math.min(a1, b1)) * (Math.max(a4, b4) - Math.min(a2, b2)), diag2: (Math.max(a3, b3) - Math.min(a1, b1)) ** 2 + (Math.max(a4, b4) - Math.min(a2, b2)) ** 2 };
}
export function giou(a: Kotak, b: Kotak) {
  const h = iou(a, b);
  return h.iou - (h.tutup - h.gabung) / h.tutup;
}
export function diou(a: Kotak, b: Kotak) {
  const h = iou(a, b);
  return h.iou - ((a.cx - b.cx) ** 2 + (a.cy - b.cy) ** 2) / h.diag2;
}
export function ciou(a: Kotak, b: Kotak) {
  const h = iou(a, b);
  const v = (4 / Math.PI ** 2) * (Math.atan(b.w / b.h) - Math.atan(a.w / a.h)) ** 2;
  const alfa = v / (1 - h.iou + v + 1e-9);
  return diou(a, b) - alfa * v;
}
export function nwd(a: Kotak, b: Kotak, C: number) {
  const w2 = (a.cx - b.cx) ** 2 + (a.cy - b.cy) ** 2 + ((a.w - b.w) / 2) ** 2 + ((a.h - b.h) / 2) ** 2;
  return Math.exp(-Math.sqrt(w2) / C);
}
export const l1 = (a: Kotak, b: Kotak) => Math.abs(a.cx - b.cx) + Math.abs(a.cy - b.cy) + Math.abs(a.w - b.w) + Math.abs(a.h - b.h);
export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

/* ---------------- Delaunay (Bowyer–Watson), cukup untuk ratusan titik ---------------- */
export function delaunay(titik: [number, number][]): [number, number, number][] {
  const xs = titik.map((t) => t[0]), ys = titik.map((t) => t[1]);
  const minX = Math.min(...xs), minY = Math.min(...ys), maxX = Math.max(...xs), maxY = Math.max(...ys);
  const d = Math.max(maxX - minX, maxY - minY) * 20;
  const p: [number, number][] = [...titik, [minX - d, minY - d], [minX + d * 2, minY - d], [minX - d, minY + d * 2]];
  const n = titik.length;
  let segitiga: [number, number, number][] = [[n, n + 1, n + 2]];
  const lingkar = (t: [number, number, number]) => {
    const [ax, ay] = p[t[0]], [bx, by] = p[t[1]], [cx, cy] = p[t[2]];
    const D = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    const ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / D;
    const uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / D;
    return [ux, uy, (ax - ux) ** 2 + (ay - uy) ** 2];
  };
  for (let i = 0; i < n; i++) {
    const [x, y] = p[i];
    const buruk = segitiga.filter((t) => { const [ux, uy, r2] = lingkar(t); return (x - ux) ** 2 + (y - uy) ** 2 < r2; });
    const sisi: [number, number][] = [];
    for (const t of buruk) for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]] as [number, number][]) {
      const k = sisi.findIndex(([c, e]) => (c === b && e === a) || (c === a && e === b));
      if (k >= 0) sisi.splice(k, 1); else sisi.push([a, b]);
    }
    segitiga = segitiga.filter((t) => !buruk.includes(t));
    for (const [a, b] of sisi) segitiga.push([a, b, i]);
  }
  return segitiga.filter((t) => t.every((v) => v < n));
}
