import * as THREE from 'three';
import { Voxel, acak } from '../../src/mendarat/voxel/mesin';
import { GLIF, W, balokGlif, landasan, pakCek, pohon } from '../../src/mendarat/voxel/model';

const campur = (a: number, b: number, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
type Nada = number[];

function lahan(v: Voxel, atas: Nada, tanah: Nada, benih: number, dalam = 34, depan = 9) {
  const a = acak(benih);
  for (let x = -104; x < 104; x++) for (let z = -dalam; z < depan; z++) {
    v.isi(x, -1, z, atas[a() > 0.82 ? 1 : 0]);
    if (z === depan - 1) for (let y = -9; y < -1; y++) v.isi(x, y, z, y > -3 && a() > 0.45 ? atas[1] : tanah[a() > 0.75 ? 1 : 0]);
  }
}
function bunga(v: Voxel, n: number, benih: number, warna: Nada, daun = W.rumputTua) {
  const a = acak(benih);
  for (let i = 0; i < n; i++) { const x = Math.floor(a() * 206 - 103), z = Math.floor(a() * 34 - 28); if (v.ada(x, 0, z)) continue; v.isi(x, 0, z, daun).isi(x, 1, z, warna[Math.floor(a() * warna.length)]); }
}
function bukit(v: Voxel, puncak: [number, number, number][], warna: (y: number, puncak: number) => number, dasar = 6, benih = 1) {
  for (let x = -104; x < 104; x++) {
    const t = Math.round(puncak.reduce((m, [c, h, r]) => Math.max(m, h * Math.max(0, 1 - Math.abs(x - c) / r)), dasar + 2 * Math.sin(x * 0.13 + benih)));
    v.kotak(x, -9, -30, 1, t + 9, 3, (_, y) => warna(y, t));
  }
}
function cemara(v: Voxel, x: number, z: number, t: number, nada: Nada, salju = false) {
  v.kotak(x, 0, z, 2, 4, 2, W.kayuTua);
  for (let y = 3; y < t; y++) {
    const r = Math.max(0.6, (1 - (y - 3) / (t - 3)) * t * 0.3 * ((y % 5) / 10 + 0.62));
    for (let i = -Math.ceil(r); i <= r; i++) for (let k = -Math.ceil(r); k <= r; k++) if (Math.hypot(i, k) <= r) v.isi(x + i, y, z + k, salju && (y % 5 === 0 || y > t - 4) ? 0xf4f8ff : nada[(i + k + y) % 3 === 0 ? 1 : 0]);
  }
}
function rumah(v: Voxel, x: number, z: number, l: number, t: number, d: number, dinding: number, atap: Nada, cerobong = true) {
  v.kotak(x, 0, z, l, t, d, (i, y, k) => (y === 0 || i === x || i === x + l - 1 ? W.kayuTua : y % 4 === 0 ? campur(dinding, 0, 0.1) : (k, dinding)));
  const n = Math.ceil(d / 2) + 1;
  for (let i = 0; i < n; i++) v.kotak(x - 2, t + i, z - 1 + i, l + 4, 1, d + 2 - i * 2, (a) => atap[(a + i * 2) % 6 === 0 ? 1 : 0]);
  v.kotak(x + Math.floor(l / 2) - 2, 0, z + d, 4, 7, 1, W.kayu);
  for (const i of [x + 3, x + l - 6]) v.kotak(i, 4, z + d - 1, 3, 4, 1, W.terang, true).kotak(i + 1, 4, z + d, 1, 4, 1, W.kayuTua);
  if (cerobong) v.kotak(x + 2, t, z + 2, 4, n + 5, 4, (a, y) => ((a + y) % 3 ? W.bata : W.bataTua));
}
function gir(v: Voxel, cx: number, cy: number, z: number, r: number, gigi: number, a: number, b: number) {
  for (let x = -r - 3; x <= r + 3; x++) for (let y = -r - 3; y <= r + 3; y++) {
    const d = Math.hypot(x, y);
    if (d > r * 0.28 && (d <= r || (d <= r + 2.7 && Math.cos(Math.atan2(y, x) * gigi) > 0.1))) v.kotak(cx + x, cy + y, z, 1, 1, 3, d > r * 0.55 && d < r * 0.74 ? b : a);
  }
}
function kincir(v: Voxel, x: number, z: number, t: number, badan: number, atap: number) {
  for (let y = 0; y < t; y++) { const r = Math.round(6 - (y / t) * 2.4); v.kotak(x - r, y, z - r, r * 2 + 1, 1, r * 2 + 1, y % 6 === 0 ? campur(badan, 0, 0.12) : badan); }
  for (let i = 0; i < 5; i++) v.kotak(x - 4 + i, t + i, z - 4 + i, 9 - i * 2, 1, 9 - i * 2, atap);
  v.kotak(x - 1, t - 3, z + 5, 3, 3, 3, W.tinta);
  for (let i = 2; i < 17; i++) for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const px = x + dx * Math.round(i * 0.75), py = t - 2 + dy * Math.round(i * 0.75);
    v.isi(px, py, z + 7, W.kayuTua); if (i > 5) v.kotak(dx > 0 ? px + 1 : px - 3, py, z + 7, 3, 1, 1, (a) => ((a + i) % 3 ? 0xfff6df : W.kayuMuda));
  }
}
function lentera(v: Voxel, x: number, z: number, t = 12) { v.kotak(x, 0, z, 1, t, 1, W.tinta).kotak(x, t, z, 4, 1, 1, W.tinta).kotak(x + 2, t - 4, z - 1, 3, 3, 3, W.kuning, true).kotak(x + 2, t - 1, z - 1, 3, 1, 3, W.tinta); }
function peti(v: Voxel, x: number, y: number, z: number, l: number, t: number, d: number, w: number) { v.kotak(x, y, z, l, t, d, (i, j) => (j === y || j === y + t - 1 ? campur(w, 0, 0.3) : (i - x) % 2 ? w : campur(w, 0, 0.12))); }

function padang() {
  const v = new Voxel(); lahan(v, [W.rumput, W.rumputTua], [0xa56a3e, 0x8a5430], 3);
  const oranye = [0xf08a3c, 0xffb35a, 0xcf6428];
  for (const [x, z, t, r, n] of [[-94, -20, 14, 12, 0], [-74, -26, 12, 10, 1], [-50, -26, 9, 8, 0], [92, -18, 15, 12, 0], [70, -26, 12, 10, 1], [26, -28, 9, 8, 0], [0, -28, 8, 7, 0]] as const) pohon(v, x, z, t, r, x + 200, n ? oranye : undefined);
  rumah(v, -46, -20, 20, 11, 12, 0xf0dfc0, [W.biru, W.biruTua]);
  balokGlif(v, -82, 0, -4, W.biru, W.biruTua, 'kurung'); balokGlif(v, -70, 0, -6, W.kuning, 0xd98f12, 'sama', W.tinta); balokGlif(v, -76, 9, -5, W.merah, 0xb52a2c, 'centang');
  balokGlif(v, 44, 0, -8, W.toska, W.toskaTua, 'panah'); balokGlif(v, 78, 0, -2, W.bara, W.baraTua, 'pagar');
  for (let x = 4; x < 40; x += 6) v.kotak(x, 0, -6, 1, 5, 1, W.kayu); v.kotak(4, 3, -6, 31, 1, 1, W.kayuMuda);
  lentera(v, -18, -4); lentera(v, 60, -4);
  bunga(v, 150, 8, [W.putih, W.kuning, 0xff8fb0]);
  return v;
}
function hutan() {
  const v = new Voxel(); lahan(v, [0x5fae7a, 0x4a9668], [0x7a5a4a, 0x654738], 5);
  const n = [0x2f8f6b, 0x45a97c], a = acak(12);
  for (let x = -100; x < 104; x += 11 + Math.floor(a() * 7)) cemara(v, x, -26 + Math.floor(a() * 7), 22 + Math.floor(a() * 20) + (Math.abs(x) > 60 ? 8 : -4), n);
  for (const x of [-92, 88, 66, -64]) cemara(v, x, -9, 26, [0x3aa078, 0x59bb8c]);
  rumah(v, 30, -16, 18, 9, 10, 0xb87b4c, [W.bara, W.baraTua]);
  for (const [i, y] of [[0, 0], [4, 0], [8, 0], [2, 3], [6, 3], [4, 6]]) v.kotak(-44 + i, y, -8, 3, 3, 14, (x, j, z) => (z === 5 ? W.kayuMuda : (x + j) % 3 ? W.kayuTua : W.kayu));
  v.kotak(-14, 0, -4, 7, 1, 7, W.batuTua).kotak(-12, 1, -2, 3, 5, 3, 0xff7a24, true).kotak(-11, 6, -1, 1, 3, 1, W.terang, true);
  v.kotak(-24, 0, -3, 6, 3, 5, W.kayu).kotak(-4, 0, -3, 6, 3, 5, W.kayu);
  lentera(v, 56, -3); bunga(v, 90, 4, [0xffd2e0, W.putih, 0xff6a5a], 0x3f8a5c);
  return v;
}
function pelabuhan() {
  const v = new Voxel(); const a = acak(6);
  for (let x = -104; x < 104; x++) for (let z = -34; z < 9; z++) {
    const pasir = x < -46 + Math.sin(z * 0.3) * 4, dermaga = !pasir && z > -6;
    v.isi(x, dermaga || pasir ? -1 : -4, z, pasir ? (a() > 0.8 ? 0xe8c98a : 0xf3dba2) : dermaga ? (x % 7 === 0 ? W.kayuTua : W.kayuMuda) : a() > 0.85 ? W.airMuda : W.air);
    if (z === 8) for (let y = -9; y < -1; y++) v.isi(x, y, z, pasir ? 0xd9b878 : x % 14 < 3 ? W.kayuTua : 0x2f86bd);
    if (!dermaga && !pasir && z === -6) v.kotak(x, -3, z, 1, 2, 1, W.air);
  }
  for (const [x, z, t] of [[-92, -20, 24], [-76, -8, 19], [-60, -24, 22]]) {
    for (let y = 0; y < t; y++) v.kotak(x + Math.floor((y * y) / 90), y, z, 2, 1, 2, y % 3 ? W.kayu : W.kayuTua);
    const px = x + Math.floor((t * t) / 90);
    for (let k = 0; k < 7; k++) for (let i = 0; i < 11; i++) { const s = (k / 7) * Math.PI * 2; v.kotak(px + Math.round(Math.cos(s) * i), t + 2 - Math.round((i * i) / 14), z + Math.round(Math.sin(s) * i), 2, 1, 2, i % 3 ? W.daun : W.daunMuda); }
  }
  for (let y = 0; y < 34; y++) { const r = Math.round(6 - y / 12); v.kotak(86 - r, y, -20 - r, r * 2, 1, r * 2, Math.floor(y / 6) % 2 ? W.putih : W.merah); }
  v.kotak(82, 34, -24, 8, 1, 8, W.tinta).kotak(84, 35, -22, 4, 4, 4, W.terang, true).kotak(82, 39, -24, 8, 2, 8, W.biruTua);
  const kapal = (x: number, z: number, w: number) => { for (let i = 0; i < 6; i++) v.kotak(x - i, -4 + i, z, 34 + i * 2, 1, 11, i > 3 ? W.putih : w); peti(v, x + 2, 2, z + 1, 9, 5, 9, W.bara); peti(v, x + 12, 2, z + 1, 9, 5, 9, W.toska); peti(v, x + 6, 7, z + 1, 9, 5, 9, W.kuning); v.kotak(x + 24, 2, z + 2, 9, 8, 7, W.putih).kotak(x + 25, 6, z + 8, 7, 2, 2, W.tinta).kotak(x + 27, 10, z + 4, 3, 5, 3, W.merah); };
  kapal(-28, -24, W.biru); kapal(34, -30, W.merah);
  peti(v, -30, 0, -4, 14, 6, 7, W.biru); peti(v, -14, 0, -4, 14, 6, 7, W.bara); peti(v, -24, 6, -4, 14, 6, 7, W.kuning);
  v.kotak(30, 0, -4, 3, 30, 3, W.kuning).kotak(44, 0, -4, 3, 30, 3, W.kuning).kotak(18, 29, -4, 40, 3, 3, (x) => (x % 6 === 0 ? W.tinta : W.kuning)).kotak(24, 14, -3, 1, 15, 1, W.tinta); peti(v, 19, 8, -5, 12, 6, 6, W.toska);
  lentera(v, 66, 2); lentera(v, 2, 2);
  return v;
}
function karat() {
  const v = new Voxel(); lahan(v, [0xd9a05b, 0xc4863f], [0x8c4f33, 0x733c27], 9);
  const nada = [[0xe0662a, 0xf08a3c, 0xb8461c], [0xf0a63c, 0xffc566, 0xd17f1f], [0xc8432c, 0xe05c3a, 0x9c2f20]];
  [[-94, -20, 15, 12], [-70, -26, 12, 10], [94, -20, 15, 12], [66, -27, 13, 10], [-20, -28, 10, 8], [24, -28, 9, 8]].forEach(([x, z, t, r], i) => pohon(v, x, z, t, r, i + 40, nada[i % 3]));
  const k = [0xa8552e, 0x7c3a20];
  gir(v, -48, 10, -8, 13, 10, k[0], k[1]); gir(v, 82, 6, -2, 8, 8, 0xb8643a, k[1]);
  v.kotak(34, 0, -14, 22, 9, 12, (x, y) => ((x * 3 + y * 5) % 7 < 2 ? k[1] : k[0])).kotak(36, 9, -13, 9, 8, 10, (x, y) => ((x + y) % 5 ? 0x8d6a5c : k[0])).kotak(38, 11, -3, 5, 4, 1, 0x3b2b36).kotak(50, 9, -10, 3, 12, 3, k[1]);
  for (const x of [33, 41, 49]) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (Math.hypot(i, j) < 4.4) v.kotak(x + 3 + i, 3 + j, -2, 1, 1, 2, Math.hypot(i, j) < 1.6 ? k[0] : 0x4a3440);
  v.kotak(-14, 0, -4, 16, 2, 3, k[0]).kotak(-8, 2, -4, 2, 12, 3, k[1]).kotak(-12, 13, -5, 10, 4, 5, k[0]);
  bunga(v, 130, 14, [0xe0662a, 0xf0a63c, 0xc8432c], 0xb8743a);
  return v;
}
function gunung() {
  const v = new Voxel(); lahan(v, [0xf2f7ff, 0xdbe6fb], [0x8595bd, 0x7180aa], 11);
  const n = [0x2c7f7a, 0x3c9a90]; const a = acak(31);
  for (let x = -100; x < 104; x += 13 + Math.floor(a() * 8)) cemara(v, x, -25 + Math.floor(a() * 6), 20 + Math.floor(a() * 18) + (Math.abs(x) > 60 ? 8 : -5), n, true);
  rumah(v, -58, -14, 20, 9, 11, 0xa9683f, [0xf4f8ff, 0xdbe6fb]); lentera(v, -30, -2);
  v.bola(38, 5, -4, 6, 6, 6, 0xffffff).bola(38, 14, -4, 4.6, 4.6, 4.6, 0xffffff).kotak(36, 15, 0, 1, 1, 2, W.tinta).kotak(40, 15, 0, 1, 1, 2, W.tinta).kotak(38, 13, 0, 1, 1, 4, W.bara).kotak(35, 18, -7, 7, 1, 7, W.biru).kotak(36, 19, -6, 5, 4, 5, W.biru);
  v.kotak(66, 0, -8, 12, 3, 10, 0x9fd8f5).kotak(68, 3, -6, 8, 7, 6, 0xbfe8fb).kotak(70, 10, -5, 4, 4, 4, 0xe3f6ff);
  return v;
}

function tambang() {
  const v = new Voxel(); lahan(v, [0xa9b1cb, 0x959fbe], [0x5a6592, 0x4b5580], 21);
  const a = acak(22);
  for (let x = -104; x < 104; x++) for (let z = -34; z < -4; z++) {
    const d = Math.abs(x) + Math.sin(z * 0.5) * 2 - (z + 34) * 0.55;
    const t = d < 46 ? 0 : Math.min(66, Math.floor((d - 38) / 9) * 11 + Math.floor(3 * Math.sin(x * 0.7 + z)));
    if (t <= 0) continue;
    for (let y = Math.max(0, t - 14); y < t; y++) { const h = Math.sin(x * 0.42 + y * 0.5) + Math.sin(z * 0.6 - y * 0.33); const urat = h > 1.55; v.isi(x, y, z, urat ? (h > 1.8 ? W.kuning : W.bara) : y === t - 1 ? 0xb9c1da : a() > 0.7 ? 0x6d78a4 : 0x7c87b2, urat); }
  }
  for (const x of [-52, 50]) { v.kotak(x, 0, -4, 2, 26, 2, W.kayu).kotak(x + 14, 0, -4, 2, 26, 2, W.kayu); for (const y of [8, 17, 25]) v.kotak(x - 2, y, -5, 20, 1, 5, W.kayuMuda); for (let y = 1; y < 25; y += 2) v.kotak(x + 6, y, -2, 4, 1, 1, W.kayuTua); }
  v.kotak(-30, 0, -12, 12, 11, 4, W.kayuTua).kotak(-28, 0, -9, 8, 9, 2, W.tinta);
  v.kotak(18, 0, -14, 3, 34, 3, W.kayu).kotak(6, 33, -14, 26, 3, 3, W.kayuTua).kotak(8, 14, -13, 1, 19, 1, W.tinta).kotak(5, 8, -15, 7, 6, 5, W.baja).kotak(6, 13, -14, 5, 2, 3, W.kuning, true);
  for (const [x, z, r] of [[-70, 2, 4], [-10, -4, 3], [36, 2, 4], [78, 1, 5], [-88, 3, 3]]) v.bola(x, 1, z, r, r * 0.8, r, () => (a() > 0.86 ? W.bara : a() > 0.5 ? 0x6d78a4 : W.baja));
  lentera(v, -40, 2); lentera(v, 66, 3); lentera(v, 0, -8, 10);
  return v;
}
function desa() {
  const v = new Voxel(); lahan(v, [0x9fc76a, 0x86b254], [0xa56a3e, 0x8a5430], 23);
  kincir(v, -84, -18, 38, 0xf3e3c6, W.bara); kincir(v, 88, -22, 44, 0xf3e3c6, W.biru);
  rumah(v, -66, -16, 22, 13, 13, 0xf0dfc0, [W.bara, W.baraTua]); rumah(v, 50, -18, 24, 14, 14, 0xf0dfc0, [W.toska, W.toskaTua]); rumah(v, -28, -26, 18, 10, 10, 0xe6cfa4, [W.biru, W.biruTua]); rumah(v, 14, -28, 20, 11, 10, 0xe6cfa4, [W.kuning, 0xd98f12]);
  gir(v, -36, 11, -4, 9, 8, W.kuning, 0xd98f12); gir(v, 41, 9, -4, 7, 8, W.bara, W.baraTua); v.kotak(-38, 0, -4, 5, 3, 3, W.baja).kotak(39, 0, -4, 5, 3, 3, W.baja);
  pohon(v, 100, -6, 10, 8, 2); pohon(v, -100, -6, 11, 9, 7, [0xf08a3c, 0xffb35a, 0xcf6428]); lentera(v, -10, 0); lentera(v, 74, 0); bunga(v, 120, 24, [W.putih, W.kuning, W.bara]);
  return v;
}
function kota() {
  const v = new Voxel(); lahan(v, [0xaab6d6, 0x9aa7ca], [0x4a5684, 0x3d4876], 25);
  const a = acak(26);
  const gedung = (x: number, z: number, l: number, t: number, w: number) => { v.kotak(x, 0, z, l, t, 12, (i, y) => (y % 7 === 6 ? campur(w, 0, 0.16) : w)); for (let y = 3; y < t - 3; y += 7) for (let i = x + 2; i < x + l - 2; i += 4) { const n = a() > 0.45; v.kotak(i, y, z + 11, 2, 3, 1, n ? W.terang : 0x2a3365, n); } v.kotak(x - 1, t, z - 1, l + 2, 2, 14, W.tinta); };
  gedung(-102, -24, 18, 66, W.biru); gedung(-82, -28, 16, 48, 0xeef2ff); gedung(-64, -24, 16, 34, W.bara); gedung(-46, -30, 14, 24, W.toska);
  gedung(84, -24, 18, 72, 0x5a49c9); gedung(66, -28, 16, 50, W.kuning); gedung(48, -24, 16, 36, 0xeef2ff); gedung(30, -30, 16, 26, W.biru); gedung(-28, -32, 24, 15, 0xdfe6f8); gedung(0, -32, 26, 19, 0xf0dfc0);
  v.kotak(92, 74, -18, 2, 14, 2, W.tinta).kotak(92, 88, -18, 2, 2, 2, W.merah, true); v.kotak(-60, 36, -14, 14, 9, 1, W.tinta).gambar(GLIF.kurung, -58, 38, -13, { '#': W.kuning }, 'z', true);
  for (let x = -104; x < 104; x++) for (let z = -8; z < 8; z++) v.isi(x, -1, z, z === 0 && x % 10 < 5 ? W.putih : 0x4d588a);
  const mobil = (x: number, z: number, w: number) => { v.kotak(x, 2, z, 19, 4, 6, w).kotak(x + 4, 6, z, 10, 4, 6, (i, y) => (y === 9 ? w : W.tinta)).kotak(x + 18, 3, z + 1, 1, 2, 1, W.terang, true).kotak(x + 18, 3, z + 4, 1, 2, 1, W.terang, true); for (const i of [2, 13]) v.kotak(x + i, 0, z + 5, 4, 4, 2, W.tinta); };
  mobil(-78, 1, W.merah); mobil(-20, 1, W.kuning); mobil(56, 1, W.biru); mobil(20, -7, W.toska);
  v.kotak(-50, 0, -10, 1, 16, 1, W.tinta).kotak(-51, 12, -10, 3, 8, 2, W.tinta).kotak(-50, 18, -8, 1, 1, 1, W.merah, true).kotak(-50, 16, -8, 1, 1, 1, W.kuning, true).kotak(-50, 14, -8, 1, 1, 1, W.toska, true);
  pohon(v, -36, -14, 7, 6, 3); pohon(v, 44, -12, 7, 6, 8);
  return v;
}
function pabrik() {
  const v = new Voxel(); lahan(v, [0xb7c9cf, 0xa3b8c0], [0x3f6670, 0x33545e], 27);
  const sil = (x: number, z: number, t: number, w: number) => { for (let y = 0; y < t; y++) for (let i = -7; i <= 7; i++) for (let k = -7; k <= 7; k++) { const d = Math.hypot(i, k); if (d <= 7.3 && d > 5.6) v.isi(x + i, y, z + k, y % 12 === 0 ? W.tinta : w); } v.bola(x, t, z, 7, 4, 7, campur(w, 0xffffff, 0.3)); };
  sil(-94, -20, 46, 0xe9f0ff); sil(-78, -26, 36, W.toska);
  v.kotak(-68, 0, -28, 34, 20, 14, (x, y) => (y % 6 === 0 ? 0x9fb0c8 : x % 9 === 0 ? 0xb8c6dc : 0xd3deee)); for (let i = 0; i < 4; i++) { v.kotak(-68 + i * 9, 20, -28, 2, 8, 14, W.tinta); for (let k = 0; k < 7; k++) v.kotak(-66 + i * 9, 20, -28, 7 - k, 1, 14, W.biru); }
  for (const x of [-60, -48]) v.kotak(x, 20, -22, 5, 30, 5, (_, y) => (Math.floor(y / 5) % 2 ? W.putih : W.merah));
  for (const x of [58, 94]) v.kotak(x, 0, -10, 4, 58, 4, (_, y) => (y % 8 < 2 ? W.tinta : W.kuning)); v.kotak(44, 56, -10, 60, 5, 4, (x) => (x % 8 < 2 ? W.tinta : W.kuning)).kotak(76, 32, -8, 1, 24, 1, W.tinta); peti(v, 68, 24, -11, 18, 8, 8, W.bara);
  [[62, 0, W.biru], [80, 0, W.toska], [70, 8, W.kuning]].forEach(([x, y, w]) => peti(v, x, y, -22, 18, 8, 8, w));
  peti(v, 28, 0, -24, 18, 8, 8, W.merah); peti(v, 30, 8, -24, 18, 8, 8, 0x5a49c9);
  v.kotak(-30, 0, -4, 58, 5, 7, (x, y) => (y === 4 ? (x % 4 ? W.tinta : 0x3b4573) : W.baja)); balokGlif(v, -24, 5, -6, W.toska, W.toskaTua, 'centang'); balokGlif(v, 10, 5, -6, W.toska, W.toskaTua, 'centang');
  v.kotak(-46, 0, -8, 12, 4, 10, W.tinta).kotak(-43, 4, -6, 5, 20, 5, (_, y) => (y % 6 === 0 ? W.tinta : W.bara)).kotak(-44, 23, -7, 7, 6, 7, W.baja).kotak(-38, 24, -5, 18, 4, 4, W.bara).kotak(-22, 18, -5, 4, 9, 4, W.baja);
  lentera(v, 48, 3, 16); lentera(v, -88, 2, 16);
  return v;
}
function orbit() {
  const v = new Voxel(); const a = acak(28);
  for (let x = -104; x < 104; x++) for (let z = -20; z < 9; z++) {
    const t = Math.round(24 * Math.sqrt(Math.max(0, 1 - (x / 125) ** 2)) - 10 - ((z + 6) / 15) ** 2 * 6);
    const h = Math.sin(x * 0.11 + 1.3) + Math.sin(z * 0.33 + x * 0.05) + Math.sin(x * 0.043);
    for (let y = -9; y < t; y++) if (z > 5 || y > t - 9) v.isi(x, y, z, y < t - 4 ? W.biruTua : h > 0.6 ? (a() > 0.3 ? W.rumput : W.daun) : a() > 0.25 ? W.biru : W.biruMuda);
    if (Math.sin(x * 0.17) + Math.cos(z * 0.4 + x * 0.09) > 1.55) v.isi(x, t + 3, z, 0xffffff);
  }
  const X = -76, Y = 56;
  v.kotak(X - 6, Y, -6, 13, 12, 12, (x, y) => ((x + y) % 5 ? W.kuning : 0xd98f12)).kotak(X - 2, Y + 3, 6, 5, 5, 2, W.tinta).kotak(X - 1, Y + 4, 8, 3, 3, 1, W.airMuda, true).kotak(X, Y + 12, 0, 1, 6, 1, W.bajaTerang).kotak(X - 4, Y + 18, -3, 9, 2, 7, W.putih);
  for (const s of [-1, 1]) { v.kotak(s > 0 ? X + 7 : X - 8, Y + 5, 0, 2, 2, 1, W.bajaTerang); v.kotak(s > 0 ? X + 9 : X - 24, Y, 0, 16, 12, 1, (x, y) => (x % 4 === 0 || y % 4 === 0 ? W.bajaTerang : W.biru)); }
  const R = 78;
  for (let y = 0; y < 34; y++) { const r = y > 24 ? Math.max(1, Math.round(6 - (y - 24) * 0.55)) : 6; v.kotak(R - r, 44 + y, -r, r * 2, 1, r * 2, y > 24 ? W.bara : y % 10 === 0 ? W.biru : 0xf4f7ff); }
  v.kotak(R - 2, 60, 6, 4, 5, 1, W.airMuda, true).kotak(R - 11, 44, -1, 5, 10, 2, W.bara).kotak(R + 6, 44, -1, 5, 10, 2, W.bara).kotak(R - 3, 41, -3, 6, 3, 6, W.tinta).kotak(R - 2, 34, -2, 4, 7, 4, W.kuning, true).kotak(R - 1, 28, -1, 2, 6, 2, 0xff7a24, true);
  return v;
}

const jauh = (langit: number, p: [number, number, number][], w: Nada, dasar = 8, salju = 999) => () => { const v = new Voxel(); bukit(v, p, (y, t) => campur(y > salju && y > t - 9 ? 0xffffff : y > t - 5 ? w[1] : w[0], langit, 0.42), dasar); return v; };

export const PEMANDANGAN: Record<string, () => Voxel> = {
  padang, hutan, pelabuhan, karat, gunung, tambang, desa, kota, pabrik, orbit,
  'padang-jauh': jauh(0xdcebff, [[-84, 46, 44], [-40, 28, 32], [12, 24, 40], [58, 34, 36], [98, 50, 40]], [0x7fb58c, 0x98c99a], 12),
  'hutan-jauh': jauh(0xd8f0ea, [[-96, 50, 46], [-52, 34, 30], [0, 26, 44], [46, 36, 34], [92, 48, 42]], [0x3d8f80, 0x5aa895], 14),
  'pelabuhan-jauh': jauh(0xd4eefb, [[-98, 40, 40], [-60, 24, 30], [60, 20, 34], [100, 30, 34]], [0x5a9fb0, 0x86c0a8], 6),
  'karat-jauh': jauh(0xffe6cf, [[-90, 44, 42], [-40, 30, 36], [20, 26, 40], [70, 40, 38]], [0xc0745a, 0xd9946a], 12),
  'gunung-jauh': jauh(0xdfe8ff, [[-88, 58, 46], [-44, 40, 34], [4, 32, 38], [50, 46, 38], [96, 60, 42]], [0x7288c4, 0x8fa3d6], 14, 22),
  'tambang-jauh': jauh(0xdde4f5, [[-92, 88, 52], [-46, 58, 38], [6, 44, 40], [48, 62, 36], [96, 92, 50]], [0x7c87b2, 0x98a3c8], 24, 50),
  'desa-jauh': jauh(0xffeed2, [[-90, 62, 52], [-34, 40, 44], [30, 36, 46], [84, 66, 50]], [0xc9a062, 0xdcbb7c], 22),
  'kota-jauh': () => { const v = new Voxel(), a = acak(55); for (let x = -104; x < 104;) { const l = 8 + Math.floor(a() * 9), t = 24 + Math.floor(a() * 26) + Math.abs(x) * 0.42; const w = campur([0x5b76c9, 0x7f93d8, 0x6a63c4][Math.floor(a() * 3)], 0xd3e4ff, 0.55); v.kotak(x, -9, -30, l, Math.floor(t) + 9, 3, (i, y) => ((i - x) % 3 === 1 && y % 5 === 2 ? campur(w, 0xffffff, 0.4) : w)); x += l + (a() > 0.6 ? 2 : 0); } return v; },
  'pabrik-jauh': () => { const v = new Voxel(), a = acak(56); for (let x = -104; x < 104;) { const c = a() > 0.62, l = c ? 5 : 16 + Math.floor(a() * 10), t = c ? 52 + Math.floor(a() * 30) : 20 + Math.floor(a() * 18); const w = campur(c ? 0x4d8f95 : 0x69a9a6, 0xd2efe9, 0.5); v.kotak(x, -9, -30, l, t + 9, 3, (_, y) => (c && y > t - 6 ? campur(w, 0xffffff, 0.4) : w)); x += l + 3; } return v; },
  'orbit-jauh': () => { const v = new Voxel(), a = acak(57); for (let i = 0; i < 340; i++) { const s = a() > 0.88 ? 2 : 1; v.kotak(Math.floor(a() * 206 - 103), Math.floor(a() * 156 - 4), -30, s, s, 1, [0xffffff, 0xcfdcff, W.terang][Math.floor(a() * 3)], true); } v.bola(18, 74, -30, 11, 11, 3, (x, y) => ((x * 7 + y * 3) % 11 < 2 ? 0xb9c1da : 0xdfe5f7)); v.bola(-28, 62, -30, 7, 7, 3, 0xe08a4a); for (let i = -12; i <= 12; i++) v.kotak(-28 + i, 62 + Math.round(i * 0.3), -26, 1, 1, 1, 0xffd9a0); return v; },
};

function pulau(benih: number, r = 13) {
  const v = new Voxel(), a = acak(benih);
  for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) {
    const d = Math.hypot(x, z) + Math.sin(x * 0.8 + benih) + Math.cos(z * 0.9); if (d > r) continue;
    const t = Math.round((1 - d / r) * 15 + a() * 3) + 2;
    for (let y = -t; y < 0; y++) v.isi(x, y, z, y === -1 ? (a() > 0.8 ? W.rumputTua : W.rumput) : y > -4 ? 0xa56a3e : a() > 0.7 ? 0x6d78a4 : 0x7c87b2);
  }
  return v;
}
const di = (o: THREE.Object3D, x: number, y: number, z: number, ry = 0, k = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(k); return o; };
export const PULAU: Record<string, () => THREE.Object3D> = {
  awan: () => { const v = new Voxel(); v.kotak(0, 0, 0, 30, 4, 9, 0xffffff).kotak(4, 4, 1, 20, 4, 7, 0xffffff).kotak(8, 8, 2, 9, 3, 5, 0xffffff); return v.bangun(0); },
  'pulau-1': () => { const v = pulau(3); pohon(v, -4, -4, 9, 8, 6); balokGlif(v, 0, 0, 0, W.kuning, 0xd98f12, 'kurung', W.tinta); return v.bangun(); },
  'pulau-2': () => { const g = new THREE.Group(), v = pulau(5); for (let y = 0; y < 26; y++) for (let x = 5; x < 9; x++) v.isi(x, -2 - y, 13 - Math.min(3, Math.floor(y / 5)), y % 4 === x % 4 ? W.airMuda : W.air); pohon(v, 6, -6, 8, 6, 9, [0xf08a3c, 0xffb35a, 0xcf6428]); g.add(v.bangun(), di(landasan().bangun(), -3, 0, 2, 0.2, 0.9)); return g; },
  'pulau-3': () => { const g = new THREE.Group(), v = pulau(8); balokGlif(v, -9, 0, -7, W.toska, W.toskaTua, 'centang'); cemara(v, 7, -5, 16, [0x2f8f6b, 0x45a97c]); g.add(v.bangun(), di(pakCek().bangun(), 2, 0, 5, 0.3, 0.75)); return g; },
};
