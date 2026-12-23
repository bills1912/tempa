import * as THREE from 'three';
import { Voxel } from '../../mendarat/voxel/mesin';
import { W } from '../../mendarat/voxel/model';
import { FON, balok, lebarTeks, papanTeks, type Tipe } from './model';

/** Benda voxel umum untuk visual modul. Semua mengembalikan Group dengan `userData.tinggi`. */
type Data = Record<string, unknown>;
const bungkus = (o: THREE.Object3D, tinggi: number, lain: Data = {}) => { const r = new THREE.Group(); r.add(o); r.userData = { tinggi, ...lain }; return r; };
const campur = (a: number, b: number, u: number) => new THREE.Color(a).lerp(new THREE.Color(b), u).getHex();
const terang = (w: number) => { const c = new THREE.Color(w).convertLinearToSRGB(); return c.r * 0.3 + c.g * 0.59 + c.b * 0.11 > 0.6; };
export const tintaDi = (w: number) => (terang(w) ? '#1a2045' : '#ffffff');
const hex = (w: number) => `#${w.toString(16).padStart(6, '0')}`;
/** Nilai yang mengejar target dengan mulus; langsung tiba pada mode gambar diam. */
const pengejar = (awal: number, laju = 6) => { let v = awal, lalu = -1; return (target: number, t: number, s: number) => { const dt = lalu < 0 ? 0 : Math.min(0.05, t - lalu); lalu = t; v = s > 50 ? target : v + (target - v) * (1 - Math.exp(-dt * laju)); return v; }; };

export const NADA = { biru: 0x2c5cf0, toska: 0x16ab8f, kuning: 0xffb928, jingga: 0xff6f2c, ungu: 0x8d6bf0, merah: 0xe8413c, hijau: 0x35b46a, merahMuda: 0xf0609a, langit: 0x3fb2e6, abu: 0x98a1ba, abuTua: 0x5b6586, putih: 0xe9edf8, tinta: 0x1a2045, cokelat: 0xa7683c };

export function tipeDari(t: string): Tipe {
  if (/^['"]/.test(t)) return 'str';
  if (/^(True|False|true|false)$/.test(t)) return 'bool';
  if (/^(None|NaN|nan)$/.test(t)) return 'abu';
  if (/^-?\d[\d_]*$/.test(t)) return 'int';
  if (/^-?\d*\.\d+$/.test(t)) return 'float';
  return 'op';
}
export const nilai = (t: string, tipe: Tipe = tipeDari(t), o: { t?: number; huruf?: number; min?: number } = {}) => balok(t, tipe, { t: 10, huruf: 5.6, ...o });

/** Ubin tegak berisi teks, untuk matriks dan daftar. */
export function ubin(teks: string, warna: number, o: { l?: number; t?: number; d?: number; huruf?: number } = {}) {
  const l = o.l ?? 10, t = o.t ?? 9, d = o.d ?? 4, v = new Voxel(), x0 = -Math.floor(l / 2), tua = campur(warna, 0x10142e, 0.3), muda = campur(warna, 0xffffff, 0.35);
  v.kotak(x0, 0, 0, l, t, d, (x, y) => (y === 0 || x === x0 + l - 1 ? tua : y === t - 1 ? muda : warna));
  const m = v.bangun(0.03);
  if (teks) { const p = papanTeks(teks, o.huruf ?? 4.6, tintaDi(warna), l - 1.4); p.position.set(x0 + l / 2, t / 2, d + 0.08); m.add(p); }
  m.position.set(-(x0 + l / 2), 0, -d / 2);
  return bungkus(m, t);
}

function muka(l: number, t: number, px = 13) {
  const c = document.createElement('canvas'); c.width = Math.round(l * px); c.height = Math.round(t * px);
  const g = c.getContext('2d')!, tek = new THREE.CanvasTexture(c); tek.colorSpace = THREE.SRGBColorSpace; tek.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(l, t), new THREE.MeshBasicMaterial({ map: tek }));
  return { m, g, w: c.width, h: c.height, px, segar: () => { tek.needsUpdate = true; } };
}
const tulisPas = (g: CanvasRenderingContext2D, t: string, x: number, y: number, maks: number, f: number, rata: CanvasTextAlign = 'center') => { g.textAlign = rata; g.textBaseline = 'middle'; g.font = `700 ${f}px ${FON}`; const w = g.measureText(t).width; if (w > maks) g.font = `700 ${(f * maks) / w}px ${FON}`; g.fillText(t, x, y); };

/** Satu baris tabel; tiap sel dilukis di kanvas. `lubang` = kolom yang kosong (merah). */
export function barisTabel(isi: string[], lebar: number[], o: { warna?: number; kepala?: boolean; sorot?: number; lubang?: number[]; isian?: number[]; redup?: boolean; t?: number } = {}) {
  const t = o.t ?? 7, l = lebar.reduce((a, b) => a + b, 0), dasar = o.redup ? 0xb9c2d8 : o.kepala ? NADA.tinta : o.warna ?? 0xf3f6ff, v = new Voxel(), x0 = -Math.floor(l / 2);
  v.kotak(x0, 0, 0, l, t, 4, (_, y) => (y === 0 ? campur(dasar, 0x10142e, 0.35) : y === t - 1 ? campur(dasar, 0xffffff, 0.3) : dasar));
  const m = v.bangun(0.02), k = muka(l - 0.6, t - 1.2); let x = 0; const g = k.g;
  g.fillStyle = hex(dasar); g.fillRect(0, 0, k.w, k.h);
  lebar.forEach((lb, i) => {
    const w = (lb / l) * k.w, lub = o.lubang?.includes(i), isian = o.isian?.includes(i), wr = lub ? 0xe8413c : isian ? 0x35b46a : o.sorot === i ? (o.kepala ? 0xd98f12 : 0xffd766) : dasar;
    if (wr !== dasar) { g.fillStyle = hex(wr); g.fillRect(x + 3, 3, w - 6, k.h - 6); }
    if (i) { g.fillStyle = 'rgba(20,28,70,.2)'; g.fillRect(x - 1, 0, 2, k.h); }
    g.fillStyle = o.redup ? '#7d88a6' : tintaDi(wr); tulisPas(g, isi[i] ?? '', x + w / 2, k.h / 2 + 2, w - 12, k.h * 0.6); x += w;
  });
  k.segar(); k.m.position.set(x0 + l / 2, t / 2, 4.08); m.add(k.m);
  return bungkus(m, t);
}

export type BarisKartu = string | { t: string; w?: string; cek?: boolean | null; latar?: string };
export type IsiKartu = { l: number; judul?: string; baris: BarisKartu[]; warna?: number; huruf?: number; kaki?: boolean };
export const tinggiKartu = (o: IsiKartu) => Math.ceil((o.judul ? 8 : 2) + o.baris.length * (o.huruf ?? 4) * 1.75 + 2) + (o.kaki ? 8 : 0);
/** Papan bertuliskan beberapa baris, dengan judul berwarna; `cek` memberi kotak centang. */
export function kartu(o: IsiKartu) {
  const f = o.huruf ?? 4, kaki = o.kaki ? 8 : 0, t = tinggiKartu(o) - kaki, l = Math.round(o.l), wr = o.warna ?? NADA.biru, v = new Voxel(), x0 = -Math.floor(l / 2);
  v.kotak(x0 - 1, kaki, 0, l + 2, t, 3, (x, y) => (y === kaki + t - 1 || x === x0 - 1 ? campur(wr, 0xffffff, 0.3) : campur(wr, 0x10142e, 0.18)));
  if (kaki) v.kotak(x0 + 3, 0, 0, 2, kaki, 2, W.kayuTua).kotak(x0 + l - 5, 0, 0, 2, kaki, 2, W.kayuTua);
  const m = v.bangun(0.02), k = muka(l, t - 2), g = k.g, u = k.px;
  g.fillStyle = '#f6f8ff'; g.fillRect(0, 0, k.w, k.h);
  let y = 0;
  if (o.judul) { g.fillStyle = hex(wr); g.fillRect(0, 0, k.w, 7 * u); g.fillStyle = tintaDi(wr); tulisPas(g, o.judul, k.w / 2, 3.6 * u, k.w - 16, 4.4 * u); y = 7 * u; }
  const tb = (k.h - y) / Math.max(1, o.baris.length);
  o.baris.forEach((b0, i) => {
    const b = typeof b0 === 'string' ? { t: b0 } : b0, cy = y + tb * (i + 0.5); let x = 1.6 * u;
    if (b.latar) { g.fillStyle = b.latar; g.fillRect(0, y + tb * i + 2, k.w, tb - 4); }
    if (b.cek !== undefined) { const s = f * 0.95 * u; g.fillStyle = b.cek ? '#35b46a' : b.cek === null ? '#d7deee' : '#fff'; g.fillRect(x, cy - s / 2, s, s); g.strokeStyle = b.cek ? '#23804a' : '#8b96b6'; g.lineWidth = 4; g.strokeRect(x, cy - s / 2, s, s); if (b.cek) { g.strokeStyle = '#fff'; g.lineWidth = u * 0.7; g.beginPath(); g.moveTo(x + s * 0.2, cy); g.lineTo(x + s * 0.42, cy + s * 0.25); g.lineTo(x + s * 0.82, cy - s * 0.28); g.stroke(); } x += s + u; }
    g.fillStyle = b.w ?? '#1a2045'; tulisPas(g, b.t, x, cy + 1, k.w - x - u, f * u, 'left');
  });
  k.segar(); k.m.position.set(x0 + l / 2, kaki + t / 2, 3.08); m.add(k.m);
  return bungkus(m, t + kaki);
}

export type Lukis = (g: CanvasRenderingContext2D, w: number, h: number, u: number) => void;
/** Papan gambar di atas kuda-kuda. `data.lukis` digambar ulang dengan `u` 0..1 setiap `data.kunci` berganti. */
export function papanGambar(l: number, t: number, warna: number = W.kayu) {
  const v = new Voxel(), x0 = -Math.floor(l / 2), y0 = 6;
  v.kotak(x0 - 2, y0, 0, l + 4, t + 4, 3, (x, y) => ((x + y) % 7 === 0 ? campur(warna, 0x10142e, 0.2) : warna)).kotak(x0 + 3, 0, -1, 3, y0, 3, W.kayuTua).kotak(x0 + l - 6, 0, -1, 3, y0, 3, W.kayuTua);
  const m = v.bangun(0.04), k = muka(l, t, 12); k.m.position.set(x0 + l / 2, y0 + 2 + t / 2, 3.08); m.add(k.m);
  let cap = '';
  return bungkus(m, t + y0 + 4, { tik: (_t: number, s: number, d: Data) => {
    const u = Math.min(1, Math.max(0, (s - 0.35) / 1.1)), c = `${d.kunci as string}|${u.toFixed(3)}`; if (c === cap || !d.lukis) return; cap = c;
    k.g.save(); k.g.fillStyle = '#f7f9ff'; k.g.fillRect(0, 0, k.w, k.h); (d.lukis as Lukis)(k.g, k.w, k.h, u); k.g.restore(); k.segar();
  } });
}
/** Pembantu lukisan grafik. */
export const lukis = {
  garis(g: CanvasRenderingContext2D, p: [number, number][], warna: string, tebal: number, u = 1, putus?: number[]) { if (p.length < 2) return; g.strokeStyle = warna; g.lineWidth = tebal; g.lineJoin = 'round'; g.lineCap = 'round'; g.setLineDash(putus ?? []); g.beginPath(); const n = (p.length - 1) * u; g.moveTo(...p[0]!); for (let i = 1; i <= Math.ceil(n); i++) { const f = Math.min(1, n - i + 1), a = p[i - 1]!, b = p[i]!; g.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); } g.stroke(); g.setLineDash([]); },
  titik(g: CanvasRenderingContext2D, x: number, y: number, r: number, warna: string) { g.fillStyle = warna; g.fillRect(x - r, y - r, r * 2, r * 2); },
  teks(g: CanvasRenderingContext2D, t: string, x: number, y: number, f: number, warna = '#1a2045', rata: CanvasTextAlign = 'center') { g.fillStyle = warna; tulisPas(g, t, x, y, 9999, f, rata); },
};

/** Menara balok yang tumbuh ke `data.h` (boleh negatif = ke bawah). Warna dari `data.warna`. */
export function batang(o: { w?: number; d?: number; warna: number; maks?: number }) {
  const w = o.w ?? 7, d = o.d ?? 7, n = Math.ceil((o.maks ?? 46) / 2), g = new THREE.Group();
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(w, 1.96, d), new THREE.MeshLambertMaterial(), n), m4 = new THREE.Matrix4(), c = new THREE.Color();
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m);
  const tutup = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.8, d + 0.6), new THREE.MeshLambertMaterial()); tutup.castShadow = true; g.add(tutup);
  const kejar = pengejar(0), r = bungkus(g, 2); let wl = -1;
  r.userData.tik = (t: number, s: number, dt: Data) => {
    const h = kejar(s < ((dt.tunda as number) ?? 0) ? 0 : (dt.h as number) ?? 0, t, s), a = Math.abs(h), tanda = h < 0 ? -1 : 1, wr = (dt.warna as number) ?? o.warna;
    if (wr !== wl) { wl = wr; const c1 = new THREE.Color(wr), c2 = new THREE.Color(campur(wr, 0x10142e, 0.14)); for (let i = 0; i < n; i++) m.setColorAt(i, i % 2 ? c1 : c2); m.instanceColor!.needsUpdate = true; (tutup.material as THREE.MeshLambertMaterial).color.copy(c.setHex(campur(wr, 0xffffff, 0.35))); }
    for (let i = 0; i < n; i++) { const isi = Math.min(1, Math.max(0, (a - i * 2) / 2)); m.setMatrixAt(i, m4.makeScale(isi ? 1 : 0, isi || 0.0001, isi ? 1 : 0).setPosition(0, tanda * (i * 2 + isi), 0)); }
    m.instanceMatrix.needsUpdate = true; tutup.position.y = tanda * (a + 0.3); r.userData.tinggi = Math.max(1, h) + 1;
  };
  return r;
}

export function titik(warna: number, r = 2) {
  const v = new Voxel(), t = campur(warna, 0x10142e, 0.25), c = campur(warna, 0xffffff, 0.4);
  v.bola(0, r, 0, r, r, r, (x, y) => (y > r * 1.5 ? c : x > r * 0.4 || y < r * 0.5 ? t : warna));
  const m = v.bangun(0.02); m.position.set(-0.5, 0, -0.5); return bungkus(m, r * 2 + 1);
}
/** Penanda pusat: tiang dengan bintang menyala. */
export function tugu(warna: number, tinggi = 11) {
  const v = new Voxel();
  v.kotak(-3, 0, -3, 6, 1, 6, W.batuTua).kotak(-1, 1, -1, 2, tinggi - 4, 2, W.putih).kotak(-3, tinggi - 4, -1, 6, 4, 3, warna).kotak(-2, tinggi, -1, 4, 1, 2, campur(warna, 0xffffff, 0.5), true);
  return bungkus(v.bangun(0.03), tinggi + 1);
}
export function panah(warna = NADA.jingga, arah: 'bawah' | 'kanan' | 'kiri' | 'atas' = 'bawah') {
  const v = new Voxel(), P = ['..##..', '..##..', '..##..', '######', '.####.', '..##..']; v.gambar(P, -3, 0, -1, { '#': warna }); v.gambar(P, -3, 0, 0, { '#': campur(warna, 0xffffff, 0.25) });
  const m = v.bangun(0.02), p = new THREE.Group(); m.position.y = -3; p.add(m); p.position.y = 3; p.rotation.z = { bawah: 0, kanan: Math.PI / 2, kiri: -Math.PI / 2, atas: Math.PI }[arah]; return bungkus(p, 7);
}

const GIGI = ['..##.##..', '.#######.', '#########', '###...###', '.##...##.', '###...###', '#########', '.#######.', '..##.##..'];
export const slotPabrik = (n: number, k: number) => (k - (n - 1) / 2) * (n > 2 ? 17 : 20);
/** Pabrik function: papan nama, corong parameter di atap, roda gigi, dan lubang keluar di kanan. `data.jalan` memutar mesin. */
export function pabrik(nama: string, param: string[], biru = false, awalan = 'def') {
  const n = Math.max(1, param.length), l = Math.max(40, n * (n > 2 ? 17 : 20) + 8), x0 = -l / 2, v = new Voxel();
  const [a, b, c] = biru ? [0x8fb8ff, 0x6d9bf0, 0xd7e6ff] : [0x7d58d6, 0x5d3bb0, 0xa98bf0];
  v.kotak(x0 - 1, 0, -9, l + 2, 2, 18, W.batuTua).kotak(x0, 2, -8, l, 20, 16, (x, y, z) => (biru && ((x + 90) % 6 === 0 || y % 6 === 0) ? c : y === 2 || x === x0 + l - 1 ? b : y % 7 === 1 && z < 7 ? b : a)).kotak(x0 - 1, 22, -9, l + 2, 2, 18, biru ? c : W.tinta);
  if (!biru) { v.kotak(x0 + l - 10, 24, -8, 6, 12, 5, (_, y) => (y % 3 ? W.bata : W.bataTua)).kotak(x0 + l - 11, 36, -9, 8, 2, 7, W.batuTua); }
  v.lubang(x0 + l - 3, 3, -4, 3, 9, 9).kotak(x0 + l - 4, 3, -4, 1, 9, 9, 0x141a38).kotak(x0 + l, 2, -5, 5, 1, 11, W.kuning);
  const m = v.bangun(0.03);
  const judul = papanTeks(`${awalan} ${nama}()`, 5.2, '#ffffff', l - 14); judul.position.set(-2, 14.2, 8.1); m.add(judul);
  for (let k = 0; k < param.length; k++) {
    const x = slotPabrik(n, k) - 1, w = new Voxel(); w.kotak(-6, 24, -5, 12, 2, 10, W.baja).kotak(-7, 26, -6, 14, 2, 12, (i, _j, z) => (i === -7 || i === 6 || z === -6 || z === 5 ? W.kuning : 0x141a38));
    const q = w.bangun(0.02); q.position.x = x; const p = papanTeks(param[k]!, 4, '#ffe48a', 15); p.position.set(0, 21, 9.2); const alas = new Voxel(); alas.kotak(-7, 19, 8, 14, 5, 1, W.tinta); q.add(alas.bangun(0), p); m.add(q);
  }
  const roda = biru ? [] : [[x0 + 7, 7, 5], [x0 + 15, 6.4, -5]].map(([x, y, s]) => { const w = new Voxel(); w.gambar(GIGI, -4, -4, 0, { '#': W.kuning }); const o = w.bangun(0.02), p = new THREE.Group(); o.position.set(-0.5, -0.5, 0); p.add(o); p.position.set(x!, y!, 8); p.userData.s = s; m.add(p); return p; });
  const r = bungkus(m, 30) as THREE.Group; let sudut = 0, lalu = 0;
  Object.assign(r.userData, { lebar: l, tik: (t: number, _s: number, d: Data) => { const dt = Math.min(0.05, Math.max(0, t - lalu)); lalu = t; sudut += dt * (d.jalan ? 1 : 0.08); roda.forEach((p) => { p.rotation.z = sudut * (p.userData.s as number); }); m.scale.y = d.jalan ? 1 + Math.sin(t * 24) * 0.012 : 1; r.userData.asap = d.jalan ? [x0 + l - 7, 39, -5] : undefined; } });
  return r;
}

/** Timbangan: `data.miring` 1 = kiri turun, -1 = kanan turun. Piringan ada di x ±22. */
export function timbangan() {
  const v = new Voxel(); v.kotak(-10, 0, -5, 20, 2, 10, W.batuTua).kotak(-7, 2, -4, 14, 2, 8, W.batu).kotak(-2, 4, -2, 4, 24, 4, W.bajaMuda).kotak(-3, 27, -3, 6, 5, 6, W.kuning);
  const g = v.bangun(0.03), lengan = new THREE.Group(), lv = new Voxel(); lv.kotak(-24, -1, -1, 48, 2, 2, W.baja); lengan.add(lv.bangun(0.03)); lengan.position.set(0, 29, 3.5); g.add(lengan);
  const piring = [-22, 22].map((x) => { const p = new Voxel(); p.kotak(-10, -18, -5, 20, 2, 10, W.kuning).kotak(-10, -16, -5, 20, 1, 1, W.baraTua).kotak(-10, -16, 4, 20, 1, 1, W.baraTua); for (let i = 0; i < 16; i++) for (const s of [-1, 1]) p.isi(Math.round(s * (9 - i * 0.55)), -16 + i, 0, W.bajaMuda); const o = p.bangun(0.03), q = new THREE.Group(); q.add(o); q.position.x = x; lengan.add(q); return q; });
  const kejar = pengejar(0, 5);
  return bungkus(g, 34, { tik: (t: number, s: number, d: Data) => { const m = kejar((d.miring as number) ?? 0, t, s) * 0.16 + (s < 50 ? Math.sin(t * 1.6) * 0.01 : 0); lengan.rotation.z = m; piring.forEach((p) => { p.rotation.z = -m; }); } });
}
export const tinggiPiring = (sisi: -1 | 1, miring: number) => 13 + sisi * miring * 3.5;

export function koin(benar: boolean) {
  const [a, b, c] = benar ? [0x35b46a, 0x23804a, 0x9df0bd] : [0xe8413c, 0xb52a2c, 0xffa39c], v = new Voxel();
  v.bola(0, 9, 0, 9.4, 9.4, 1.5, (x, y) => (Math.hypot(x, y - 9) > 7.6 ? c : a)); v.bola(0, 9, -2, 9.4, 9.4, 1.5, b);
  const m = v.bangun(0.02), p = papanTeks(benar ? 'True' : 'False', 5, '#ffffff', 15); p.position.set(0.5, 9.5, 2.1); m.add(p); return bungkus(m, 20);
}

/** Pos pemeriksaan dengan lampu: null = belum, true = hijau, false = merah, 'mati' = tidak dihitung. */
export function pos(teks: string, st: boolean | null | 'mati', l = 26, tinggi = 14) {
  const w = st === true ? 0x37e08a : st === false ? 0xff5148 : 0x6f7b9c, v = new Voxel(), x0 = -Math.floor(l / 2), dasar = st === 'mati' ? 0x98a1ba : NADA.tinta;
  v.kotak(-2, 0, -1, 4, tinggi, 3, W.bajaMuda).kotak(-5, 0, -4, 10, 1, 8, W.batuTua).kotak(x0, tinggi, -1, l, 9, 3, (_, y) => (y === tinggi + 8 ? campur(dasar, 0xffffff, 0.3) : dasar));
  v.kotak(-4, tinggi + 9, -2, 8, 7, 5, W.baja); v.kotak(-2, tinggi + 10, 3, 4, 5, 1, w, st === true || st === false);
  const m = v.bangun(0.03), p = papanTeks(teks, 4.4, st === 'mati' ? '#e6ebf8' : '#ffffff', l - 2); p.position.set(x0 + l / 2, tinggi + 4.5, 2.1); m.add(p); return bungkus(m, tinggi + 16);
}
export function gerbangLogika(op: string, hasil?: boolean) {
  const a = hasil === undefined ? NADA.biru : hasil ? 0x35b46a : 0xe8413c, v = new Voxel();
  v.kotak(-12, 0, -7, 24, 22, 14, (x, y) => (y === 0 || x === 11 ? campur(a, 0x10142e, 0.3) : y === 21 ? campur(a, 0xffffff, 0.4) : a)).kotak(-14, 22, -8, 28, 2, 16, W.tinta).kotak(12, 8, -3, 8, 6, 6, W.bajaMuda);
  if (op !== 'not') v.kotak(-20, 14, -3, 8, 5, 6, W.bajaMuda).kotak(-20, 4, -3, 8, 5, 6, W.bajaMuda); else v.kotak(-20, 8, -3, 8, 6, 6, W.bajaMuda);
  const m = v.bangun(0.03), p = papanTeks(op, 9, '#ffffff', 21); p.position.set(0, 11.5, 7.1); m.add(p); return bungkus(m, 24);
}
export function kacaPembesar() {
  const v = new Voxel(); v.bola(0, 12, 0, 8, 8, 1, W.kuning); for (let x = -6; x <= 6; x++) for (let y = 6; y <= 18; y++) if (x * x + (y - 12) ** 2 <= 34) v.hapus(x, y, 0);
  for (let i = 0; i < 7; i++) v.kotak(5 + i, 5 - i, 0, 3, 2, 1, W.kayuTua); return bungkus(v.bangun(0.03), 21);
}

export function loker(kunci: string, isi: string, st?: string) {
  const w = st === 'cari' ? 0xffb928 : st === 'baru' ? 0x35b46a : st === 'ubah' ? 0xff6f2c : 0x3f63d8, v = new Voxel();
  v.kotak(-12, 0, -7, 24, 24, 12, (x, y) => (x === -12 || x === 11 || y === 0 || y === 23 ? campur(w, 0x10142e, 0.4) : w)).kotak(-10, 2, 5, 20, 12, 1, campur(w, 0xffffff, 0.75)).kotak(-10, 16, 5, 20, 6, 1, W.tinta).kotak(8, 9, 6, 1, 3, 1, W.kuning);
  const m = v.bangun(0.03), p = papanTeks(kunci, 4.4, '#ffe48a', 18), q = papanTeks(isi, 5, '#1a2045', 16); p.position.set(0, 19, 6.1); q.position.set(-0.5, 8, 6.2); m.add(p, q); return bungkus(m, 25);
}
/** Kotak kaca bersegel untuk tuple dan data immutable. */
export function kubah(l: number, warna = NADA.langit) {
  const v = new Voxel(), x0 = -Math.floor(l / 2); v.kotak(x0 - 2, 0, -9, l + 4, 3, 18, W.tinta).kotak(x0 - 2, 3, -9, l + 4, 1, 18, W.kuning).kotak(-4, 1, 9, 8, 6, 2, W.kuning).kotak(-1, 3, 11, 2, 2, 1, W.tinta).kotak(-3, 7, 9, 1, 3, 1, W.bajaTerang).kotak(2, 7, 9, 1, 3, 1, W.bajaTerang).kotak(-3, 10, 9, 6, 1, 1, W.bajaTerang);
  const m = v.bangun(0.03), k = new THREE.Mesh(new THREE.BoxGeometry(l + 2, 20, 16), new THREE.MeshLambertMaterial({ color: warna, transparent: true, opacity: 0.22, depthWrite: false })); k.position.set(x0 + l / 2, 14, 0); m.add(k);
  const t = new THREE.Mesh(new THREE.BoxGeometry(l + 3, 1.2, 17), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 })); t.position.set(x0 + l / 2, 24, 0); m.add(t); return bungkus(m, 25);
}
/** Lingkaran datar di lantai untuk himpunan. */
export function cakram(r: number, warna: number) {
  const v = new Voxel(); for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const j = Math.hypot(x, z * 1.7); if (j <= r) v.isi(x, 0, z, j > r - 2.4 ? campur(warna, 0x10142e, 0.2) : campur(warna, 0xffffff, 0.45)); } return bungkus(v.bangun(0.03), 1);
}
export function ember(warna: number) {
  const v = new Voxel(); for (let y = 0; y < 12; y++) { const r = 6 + (y >> 2); for (let x = -r; x < r; x++) for (let z = -r; z < r; z++) { const j = Math.hypot(x + 0.5, z + 0.5); if (j <= r && (j > r - 1.6 || y === 0)) v.isi(x, y, z, y > 9 ? campur(warna, 0xffffff, 0.4) : warna); } } return bungkus(v.bangun(0.03), 13);
}
/** Bingkai call stack. */
export function bingkai(nama: string, st?: string, l = 52) {
  const w = st === 'aktif' ? 0x2c5cf0 : st === 'meledak' ? 0xe8413c : st === 'tangkap' ? 0x35b46a : st === 'selesai' ? 0xb4bfda : 0x5b6fb8, v = new Voxel(), x0 = -l / 2;
  v.kotak(x0, 0, -7, l, 9, 14, (x, y) => (y === 0 || x === x0 + l - 1 ? campur(w, 0x10142e, 0.3) : y === 8 ? campur(w, 0xffffff, 0.35) : w)).kotak(x0 + 2, 3, 7, 3, 3, 1, W.kuning, st === 'aktif');
  const m = v.bangun(0.03), p = papanTeks(nama, 4.8, st === 'selesai' ? '#5d688a' : '#ffffff', l - 10); p.position.set(2, 4.6, 7.1); m.add(p); return bungkus(m, 9);
}
export function jaring(l = 44) {
  const v = new Voxel(), x0 = -l / 2; for (const x of [x0 - 2, x0 + l]) v.kotak(x, 0, 6, 2, 13, 2, W.kayuTua); for (let x = x0; x < x0 + l; x++) for (let z = -5; z < 8; z++) if ((x + 60) % 4 === 0 || (z + 20) % 4 === 0) v.isi(x, 11 - Math.round(Math.sin(((x - x0) / l) * Math.PI) * 4), z, 0xf6f8ff); return bungkus(v.bangun(0.02), 13);
}
export function bolaDuri() {
  const v = new Voxel(); v.bola(0, 6, 0, 5, 5, 5, (x, y) => (y > 8 ? 0xff8a80 : x > 2 ? 0xb52a2c : 0xe8413c)); for (const [x, y, z] of [[0, 12, 0], [0, 0, 0], [6, 6, 0], [-6, 6, 0], [0, 6, 6], [4, 10, 3], [-4, 10, 3], [4, 2, 3], [-4, 2, 3]] as const) v.kotak(x, y, z, 1, 1, 1, W.tinta); v.kotak(-3, 6, 5, 2, 2, 1, W.putih).kotak(2, 6, 5, 2, 2, 1, W.putih).isi(-2, 6, 6, W.tinta).isi(2, 6, 6, W.tinta);
  const m = v.bangun(0.03); return bungkus(m, 13, { tik: (t: number) => { m.position.y = Math.abs(Math.sin(t * 5)) * 1.2; } });
}
export function stasiun(nama: string, sub: string, st: 'diam' | 'aktif' | 'selesai' | 'bocor', l = 24) {
  const w = { diam: 0x98a1ba, aktif: 0xff6f2c, selesai: 0x35b46a, bocor: 0xe8413c }[st], v = new Voxel(), x0 = -l / 2;
  v.kotak(x0, 0, -7, l, 18, 13, (x, y) => (y === 0 || x === x0 + l - 1 ? campur(w, 0x10142e, 0.3) : (x + 60) % 6 === 0 ? campur(w, 0x10142e, 0.12) : w));
  for (let i = 0; i < 5; i++) v.kotak(x0 - 1 + i, 18 + i, -8, l + 2 - i * 2, 1, 15, i % 2 ? W.tinta : 0x2a3266);
  v.kotak(-3, 0, 6, 6, 7, 1, W.tinta).kotak(x0 + 1, 8, 6, l - 2, 9, 1, 0xf6f8ff);
  const m = v.bangun(0.03), p = papanTeks(nama, 4.2, '#1a2045', l - 3), q = papanTeks(sub, 2.9, '#5d688a', l - 3); p.position.set(0, 14, 7.1); q.position.set(0, 10, 7.1); m.add(p, q);
  return bungkus(m, 24, { asap: st === 'aktif' ? [0, 24, 0] : undefined, tik: (t: number) => { m.scale.y = st === 'aktif' ? 1 + Math.sin(t * 14) * 0.012 : 1; } });
}
/** Neuron: `data.nyala` 0..1 mencerahkan. */
export function neuron(warna: number, r = 4) {
  const o = titik(warna, r) as THREE.Group, cahaya = new THREE.Mesh(new THREE.BoxGeometry(r * 2.6, r * 2.6, r * 2.6), new THREE.MeshBasicMaterial({ color: warna, transparent: true, opacity: 0, depthWrite: false })); cahaya.position.y = r; o.add(cahaya);
  o.userData.tik = (t: number, s: number, d: Data) => { const m = (d.mulai as number) ?? 99, u = s > m && s < m + 0.7 ? Math.sin(((s - m) / 0.7) * Math.PI) : 0; (cahaya.material as THREE.MeshBasicMaterial).opacity = u * 0.5; cahaya.scale.setScalar(0.8 + u * 0.7); cahaya.rotation.set(t, t * 1.3, 0); }; return o;
}
export function robot() {
  const v = new Voxel(); v.kotak(-4, 0, -3, 3, 3, 6, W.tinta).kotak(2, 0, -3, 3, 3, 6, W.tinta).kotak(-5, 3, -4, 11, 8, 8, (_, y) => (y === 3 ? W.baja : W.bajaTerang)).kotak(-4, 12, -3, 9, 7, 7, W.bajaMuda).kotak(-3, 13, 4, 7, 5, 1, W.tinta).kotak(-2, 15, 5, 2, 2, 1, 0x6ff0dc, true).kotak(2, 15, 5, 2, 2, 1, 0x6ff0dc, true).kotak(0, 19, 0, 1, 4, 1, W.baja).kotak(-1, 23, -1, 3, 2, 3, W.bara, true).kotak(-7, 4, -1, 2, 6, 3, W.baja).kotak(6, 4, -1, 2, 6, 3, W.baja);
  const m = v.bangun(0.03); return bungkus(m, 25, { tik: (t: number) => { m.rotation.z = Math.sin(t * 6) * 0.04; m.position.y = Math.abs(Math.sin(t * 6)) * 0.6; } });
}
export function kura() {
  const v = new Voxel(); v.bola(0, 5, 0, 9, 7, 7, (x, _y, z) => ((x + z + 40) % 5 < 2 ? 0x3b7f45 : 0x57a862)).lubang(-10, -4, -8, 22, 7, 18).kotak(-9, 2, -7, 19, 2, 14, 0xcf9258).kotak(9, 3, -2, 6, 6, 5, 0x9fd07a).isi(14, 7, 2, W.tinta).isi(14, 7, -2, W.tinta); for (const x of [-6, 4]) for (const z of [-6, 4]) v.kotak(x, 0, z, 3, 2, 3, 0x9fd07a); return bungkus(v.bangun(0.04), 14);
}
export function roket() {
  const v = new Voxel(); v.kotak(-12, 3, -4, 22, 8, 8, (x, y) => (x < -8 ? W.bara : (y === 3 ? 0xc9d3ea : W.putih))).kotak(10, 4, -3, 3, 6, 6, W.bara).kotak(13, 5, -2, 2, 4, 4, W.bara).kotak(-12, 11, -1, 6, 4, 2, W.biru).kotak(-12, 0, -1, 6, 3, 2, W.biru).kotak(2, 6, 4, 4, 3, 1, W.airMuda).kotak(-16, 5, -2, 4, 4, 4, W.terang, true).kotak(-19, 6, -1, 3, 2, 2, W.kuning, true); return bungkus(v.bangun(0.02), 16, { asap: [-20, 7, 0] });
}
export function sawit(r = 11) {
  const v = new Voxel(); v.kotak(-1, 0, -1, 3, 7, 3, W.kayuTua); for (let a = 0; a < 10; a++) for (let i = 1; i < r; i++) { const x = Math.round(Math.cos((a / 10) * Math.PI * 2) * i), y = Math.round(Math.sin((a / 10) * Math.PI * 2) * i); v.isi(x, 12 + y, 2 - (i >> 2), i % 3 ? 0x3b9a55 : 0x63bd5c).isi(x + 1, 12 + y, 2 - (i >> 2), 0x2f8a4a); } v.bola(0, 12, 2, 3, 3, 2, 0xf0902c); return bungkus(v.bangun(0.05), r + 13);
}
/** Bingkai deteksi tegak; `putus` = kotak jawaban. Titik asal di kiri bawah tengah. */
export function bingkaiDeteksi(l: number, t: number, warna: number, putus = false) {
  const v = new Voxel(); l = Math.round(l); t = Math.round(t); const x0 = -Math.floor(l / 2), c = (i: number) => !putus || i % 5 < 3;
  for (let x = 0; x < l; x++) if (c(x)) v.kotak(x0 + x, 0, 0, 1, 1, 1, warna, true).kotak(x0 + x, t - 1, 0, 1, 1, 1, warna, true); for (let y = 0; y < t; y++) if (c(y)) v.kotak(x0, y, 0, 1, 1, 1, warna, true).kotak(x0 + l - 1, y, 0, 1, 1, 1, warna, true); return bungkus(v.bangun(0), t);
}
export function pohonSuara(suara?: number) {
  const v = new Voxel(), h = suara === undefined ? [0x63bd5c, 0x3b9a55] : suara ? [0xff8a6b, 0xe0573c] : [0x63bd5c, 0x3b9a55]; v.kotak(-2, 0, -2, 4, 9, 4, W.kayu).bola(0, 16, 0, 9, 9, 8, (x, y, z) => ((x * 3 + y * 5 + z) % 4 ? h[0]! : h[1]!)); return bungkus(v.bangun(0.06), 26);
}
/** Dataran tinggi rendah satu dimensi (lembah loss): `f(i)` = tinggi kolom ke-i. */
export function lembah(n: number, f: (i: number) => number, warna: [number, number, number] = [0x2f6fd0, 0x59b06a, 0xf0a04a]) {
  const v = new Voxel(); for (let i = 0; i < n; i++) { const h = Math.max(1, Math.round(f(i))); v.kotak(i, Math.max(0, h - 9), -7, 1, Math.min(9, h), 13, (_, y) => (y === h - 1 ? 0xffffff : y < 10 ? warna[0] : y < 24 ? warna[1] : warna[2])); if (h > 9) v.kotak(i, 0, -7, 1, h - 9, 1, warna[y3(h)]!); } const m = v.bangun(0.03); return bungkus(m, 40);
}
const y3 = (h: number) => (h < 18 ? 0 : h < 32 ? 1 : 2);
export function nampan(l: number, warna: number = W.kayu) {
  const v = new Voxel(), x0 = -Math.floor(l / 2); v.kotak(x0, 0, -6, l, 2, 12, warna).kotak(x0, 2, -6, l, 1, 1, campur(warna, 0x10142e, 0.3)).kotak(x0, 2, 5, l, 1, 1, campur(warna, 0x10142e, 0.3)); return bungkus(v.bangun(0.04), 3);
}
export function mahkota() {
  const v = new Voxel(); v.kotak(-5, 0, -3, 10, 3, 6, W.kuning); for (const x of [-5, -1, 3]) v.kotak(x, 3, -3, 2, 3, 2, W.kuning).kotak(x, 3, 1, 2, 3, 2, W.terang); v.kotak(-1, 1, 3, 2, 1, 1, W.merah); return bungkus(v.bangun(0.02), 7);
}
export function tangki(l = 22, t = 34) {
  const v = new Voxel(), x0 = -l / 2; v.kotak(x0 - 1, 0, -8, l + 2, 2, 16, W.tinta); for (const x of [x0 - 1, x0 + l]) v.kotak(x, 2, -8, 1, t, 1, W.bajaMuda).kotak(x, 2, 7, 1, t, 1, W.bajaMuda); v.kotak(x0 - 1, t + 2, -8, l + 2, 1, 16, W.bajaMuda).lubang(x0 + 1, t + 2, -6, l - 2, 1, 12);
  const m = v.bangun(0.03), air = new THREE.Mesh(new THREE.BoxGeometry(l - 1, 1, 14), new THREE.MeshLambertMaterial({ color: 0x3fb2e6 })), kaca = new THREE.Mesh(new THREE.BoxGeometry(l, t, 15), new THREE.MeshLambertMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.2, depthWrite: false })); kaca.position.y = 2 + t / 2; m.add(air, kaca); const kejar = pengejar(0, 4);
  return bungkus(m, t + 4, { tik: (w: number, s: number, d: Data) => { const h = Math.max(0.05, kejar(((d.isi as number) ?? 0) * (t - 2), w, s)); air.scale.y = h; air.position.y = 2 + h / 2; } });
}
export function perisai() {
  const v = new Voxel(), P = ['.#######.', '#########', '#########', '#########', '#########', '.#######.', '.#######.', '..#####..', '...###...', '....#....']; v.gambar(P, -4, 0, 0, { '#': W.biru }); v.gambar(P, -4, 0, 1, { '#': W.biruMuda }); v.gambar(['......#', '.....##', '#...##.', '##.##..', '.###...', '..#....'], -3, 3, 2, { '#': W.putih }, 'z', true); return bungkus(v.bangun(0.02), 11);
}
export { lebarTeks };
/** Keping peta tegak dari jalur poligon SVG (piksel); `tebal` menonjolkan nilainya. Titik asal di pojok kiri bawah peta. */
export function keping(d: string, warna: number, tebal: number, o: { x0: number; y1: number; skala: number }) {
  const p = [...d.matchAll(/(-?\d+) (-?\d+)/g)].map((m) => [(Number(m[1]) - o.x0) / o.skala, (o.y1 - Number(m[2])) / o.skala] as const), v = new Voxel(), tua = campur(warna, 0x10142e, 0.35), muda = campur(warna, 0xffffff, 0.22);
  const dalam = (x: number, y: number) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i]!, b = p[j]!; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) if (dalam(x + 0.5, y + 0.5)) { const tepi = !dalam(x + 1.5, y + 0.5) || !dalam(x - 0.5, y + 0.5) || !dalam(x + 0.5, y + 1.5) || !dalam(x + 0.5, y - 0.5); v.kotak(x, y, 0, 1, 1, tebal, tepi ? tua : (x + y) % 5 ? warna : muda); }
  return bungkus(v.bangun(0.03), Math.max(...ys));
}

/** Gembok kecil: terkunci untuk immutable, terbuka untuk `mut`. */
export function gembok(terbuka: boolean) {
  const v = new Voxel(), w = terbuka ? 0x35b46a : 0xffb928, y = terbuka ? 2 : 0; v.kotak(-4, 0, -2, 8, 6, 4, w).kotak(-1, 2, 2, 2, 2, 1, W.tinta).kotak(-3, 6 + y, -1, 1, 3, 2, W.bajaTerang).kotak(-3, 9 + y, -1, 6, 1, 2, W.bajaTerang); if (!terbuka) v.kotak(2, 6, -1, 1, 3, 2, W.bajaTerang); else v.kotak(2, 9, -1, 1, 1, 2, W.bajaTerang).kotak(-3, 6, -1, 1, 2, 2, W.bajaTerang); return bungkus(v.bangun(0.02), 12);
}
export function kapal() {
  const v = new Voxel(); for (let y = 0; y < 6; y++) v.kotak(-11 - y, y, -4, 22 + y * 2, 1, 9, y > 3 ? W.putih : y > 1 ? 0xe2481b : 0xb93512); v.kotak(-10, 6, -3, 10, 7, 7, W.putih).kotak(-8, 9, 4, 2, 2, 1, W.airMuda).kotak(-4, 9, 4, 2, 2, 1, W.airMuda).kotak(-7, 13, -1, 3, 5, 3, W.bara).kotak(-7, 16, -1, 3, 1, 3, W.tinta).kotak(6, 6, 0, 1, 10, 1, W.kayuTua).kotak(7, 12, 0, 6, 4, 1, W.kuning);
  const m = v.bangun(0.03); return bungkus(m, 13, { tik: (t: number) => { m.rotation.z = Math.sin(t * 1.6) * 0.03; } });
}
export function mobil(warna = 0x2c5cf0) {
  const v = new Voxel(); v.kotak(-12, 2, -6, 24, 6, 12, (_, y) => (y === 2 ? campur(warna, 0x10142e, 0.3) : warna)).kotak(-7, 8, -5, 13, 6, 10, (x, y) => (y === 13 ? campur(warna, 0xffffff, 0.3) : x === -7 || x === 5 || x === -1 ? warna : W.airMuda)).kotak(11, 4, -4, 1, 2, 2, W.terang, true).kotak(11, 4, 3, 1, 2, 2, W.terang, true); for (const x of [-9, 5]) for (const z of [-7, 4]) v.kotak(x, 0, z, 5, 5, 3, W.tinta).kotak(x + 2, 2, z === 4 ? 7 : z, 1, 1, 1, W.bajaTerang); return bungkus(v.bangun(0.03), 14);
}
export function lampuLalin(nyala: 0 | 1 | 2) {
  const v = new Voxel(); v.kotak(-5, 0, -4, 10, 2, 8, W.batuTua).kotak(-1, 2, -1, 3, 14, 3, W.baja).kotak(-6, 16, -4, 13, 34, 8, W.tinta); const w = [0xff4a42, 0xffc93a, 0x37e08a]; for (let i = 0; i < 3; i++) { const y = 40 - i * 11; for (let a = -4; a < 5; a++) for (let b = -4; b < 5; b++) if (a * a + b * b < 21) v.isi(a, y + b, 4, i === nyala ? w[i]! : 0x39436f, i === nyala); v.kotak(-5, y + 5, 4, 11, 1, 3, 0x2a3266); } return bungkus(v.bangun(0.02), 51);
}
export function kado(kosong: boolean, terbuka: boolean) {
  const a = kosong ? 0x98a1ba : 0xf0609a, b = kosong ? 0xc9d2e6 : 0xffd66b, v = new Voxel(); v.kotak(-12, 0, -9, 24, 16, 18, (x, y) => (x > -3 && x < 2 ? b : y === 0 ? campur(a, 0x10142e, 0.3) : a)).lubang(-10, 5, -7, 20, 11, 14); const m = v.bangun(0.03), t = new Voxel(); t.kotak(-13, 0, -10, 26, 5, 20, (x) => (x > -3 && x < 2 ? b : campur(a, 0xffffff, 0.15))); if (!kosong) t.kotak(-6, 5, -1, 5, 4, 2, b).kotak(1, 5, -1, 5, 4, 2, b); const o = t.bangun(0.03); if (terbuka) { o.position.set(-19, 7, -4); o.rotation.z = 0.9; } else o.position.y = 16; m.add(o); return bungkus(m, terbuka ? 17 : 26);
}
export function kunciEmas() {
  const v = new Voxel(); v.bola(0, 3, 0, 3, 3, 1, W.kuning).hapus(0, 3, 0).kotak(3, 3, 0, 7, 1, 1, W.kuning).kotak(7, 1, 0, 1, 2, 1, W.kuning).kotak(9, 1, 0, 1, 2, 1, W.kuning); return bungkus(v.bangun(0), 7);
}
export function brankas(nama: string, isi: string, terbuka: boolean) {
  const v = new Voxel(), w = terbuka ? 0x35b46a : 0xc98a1c; v.kotak(-14, 2, -9, 28, 28, 16, (x, y) => (x === -14 || x === 13 || y === 2 || y === 29 ? campur(w, 0x10142e, 0.35) : w)).kotak(-12, 0, -7, 4, 2, 12, W.tinta).kotak(8, 0, -7, 4, 2, 12, W.tinta).kotak(-11, 5, 7, 22, 14, 1, 0xf6f8ff).kotak(-11, 21, 7, 22, 6, 1, W.tinta); const m = v.bangun(0.03), p = papanTeks(isi, 9, '#1a2045', 20), q = papanTeks(nama, 4.2, '#ffe48a', 20); p.position.set(0, 12, 8.2); q.position.set(0, 24, 8.2); m.add(p, q); return bungkus(m, 31);
}
/** Bentuk dasar untuk visual trait: 0 lingkaran, 1 persegi, 2 segitiga (tebal, tegak). */
export function balokBentuk(k: number, warna: number) {
  const v = new Voxel(), g = campur(warna, 0x10142e, 0.3), c = campur(warna, 0xffffff, 0.35);
  for (let x = -7; x < 7; x++) for (let y = 0; y < 14; y++) { const j = Math.hypot(x + 0.5, y - 6.5), dalam = k === 0 ? j <= 7 : k === 1 ? true : Math.abs(x + 0.5) <= (14 - y) / 2, tepi = k === 0 ? j > 5.6 : k === 1 ? x === -7 || x === 6 || y === 0 || y === 13 : Math.abs(x + 0.5) > (14 - y) / 2 - 1.4 || y === 0; if (dalam) v.kotak(x, y, -3, 1, 1, 6, tepi ? g : (x + y) % 4 ? warna : c); }
  return bungkus(v.bangun(0.03), 15);
}
