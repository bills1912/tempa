import { Voxel, acak } from '../../src/mendarat/voxel/mesin';
import { GLIF, W } from '../../src/mendarat/voxel/model';

const R = 74, T = 96;
type Cat = (x: number, y: number) => number;
function ruang(lantai: Cat, dinding: Cat) {
  const v = new Voxel();
  for (let x = -R; x < R; x++) for (let z = -20; z < 12; z++) for (let y = z === 11 ? -9 : -1; y < 0; y++) v.isi(x, y, z, lantai(x, z));
  for (let x = -R; x < R; x++) for (let y = 0; y < T; y++) v.isi(x, y, -21, dinding(x, y));
  return v;
}
function jendela(v: Voxel, x: number, y: number, l: number, t: number, langit = 0xbfe0ff, bingkai = W.kayuTua) {
  v.lubang(x, y, -21, l, t, 1).kotak(x, y, -22, l, t, 1, (i, j) => (j - y < t * 0.3 + 2 * Math.sin(i * 0.5) ? W.daunMuda : langit), true);
  v.kotak(x - 1, y - 1, -20, l + 2, 1, 2, bingkai).kotak(x - 1, y + t, -20, l + 2, 1, 1, bingkai).kotak(x - 1, y, -20, 1, t, 1, bingkai).kotak(x + l, y, -20, 1, t, 1, bingkai).kotak(x + Math.floor(l / 2), y, -20, 1, t, 1, bingkai).kotak(x, y + Math.floor(t / 2), -20, l, 1, 1, bingkai);
}
function gantung(v: Voxel, x: number, y: number, w: number) { v.kotak(x, y + 5, -10, 1, T - y - 5, 1, W.tinta).kotak(x - 4, y + 3, -14, 9, 2, 9, w).kotak(x - 2, y, -12, 5, 3, 5, W.terang, true); }
function rak(v: Voxel, x: number, y: number, l: number, isi: (v: Voxel, x: number, y: number) => void, w = W.kayuTua) { v.kotak(x, y, -20, l, 1, 7, w); isi(v, x, y + 1); }
function buku(benih: number, l: number) {
  return (v: Voxel, x: number, y: number) => { const a = acak(benih), W2 = [W.biru, W.bara, W.toska, W.kuning, 0xf4efe2, W.merah, 0x7a5fd0]; for (let i = 0; i < l - 2;) { const t = 2 + Math.floor(a() * 2), h = 7 + Math.floor(a() * 4), c = W2[Math.floor(a() * 7)]; if (a() > 0.1) v.kotak(x + i, y, -19, t, h, 5, (_, j) => (j === y + h - 2 ? W.putih : c)); i += t; } };
}
function peti(v: Voxel, x: number, y: number, z: number, s: number) { v.kotak(x, y, z, s, s, s, (i, j) => (i === x || i === x + s - 1 || j === y || j === y + s - 1 || i - x === j - y ? W.kayuTua : W.kayuMuda)); }
const bata = (a: number, b: number): Cat => (x, y) => (y % 5 === 0 || (x + 200 + (Math.floor(y / 5) % 2) * 5) % 10 === 0 ? b : a);
const papan = (a: number, b: number): Cat => (x) => ((x + 200) % 8 === 0 ? b : a);

function tambang() {
  const a = acak(3);
  const v = ruang((x, z) => ((x * 7 + z * 13) % 11 < 2 ? 0x59638f : 0x6b76a3), () => (a() > 0.7 ? 0x5a6492 : 0x66719f));
  for (let x = -R; x < R; x++) for (let y = 0; y < T; y++) { const h = Math.sin(x * 0.1 + y * 0.42 + Math.sin(x * 0.17) * 2) + Math.sin(y * 0.07 - x * 0.11 + 1); const d = Math.floor(2 + 2 * Math.sin(x * 0.3) * Math.cos(y * 0.23)); for (let k = 0; k < d; k++) v.isi(x, y, -20 + k, a() > 0.7 ? 0x5a6492 : 0x707ba9); if (h > 1.66) v.isi(x, y, -20 + d, h > 1.86 ? W.terang : W.kuning, true); }
  for (const x of [-46, 38]) v.kotak(x, 0, -14, 5, T, 5, (_, y) => (y % 9 === 0 ? W.kayuTua : W.kayu)); v.kotak(-52, 62, -14, 104, 6, 5, (x) => ((x + 200) % 13 === 0 ? W.kayuTua : W.kayu));
  for (const x of [-30, 28]) v.kotak(x, 52, -11, 1, 10, 1, W.tinta).kotak(x - 2, 45, -13, 5, 7, 5, W.kuning, true).kotak(x - 3, 52, -14, 7, 1, 7, W.tinta);
  for (const [x, r] of [[-38, 6], [44, 7], [-54, 8], [60, 6]]) v.bola(x, 1, 0, r, r * 0.8, r, () => (a() > 0.85 ? W.bara : a() > 0.5 ? 0x7c87b2 : W.baja));
  return v;
}
function bengkel(tungku = false) {
  const v = ruang((x, z) => ((x + 200) % 12 === 0 || (z + 40) % 12 === 0 ? 0xc9b08a : 0xdcc6a0), bata(0xe9b98c, 0xd79f70));
  jendela(v, -40, 46, 22, 24); jendela(v, 20, 46, 22, 24);
  v.kotak(-64, 34, -20, 128, 3, 3, W.kayuTua);
  for (let i = 0; i < 9; i++) { const x = -58 + i * 14; v.kotak(x, 32, -18, 1, 3, 2, W.tinta); if (i % 3 === 0) v.kotak(x, 16, -18, 1, 16, 1, W.kayuMuda).kotak(x - 3, 14, -19, 7, 5, 3, W.baja); else if (i % 3 === 1) v.kotak(x - 1, 14, -18, 1, 18, 1, W.bajaMuda).kotak(x + 1, 14, -18, 1, 18, 1, W.bajaMuda).kotak(x - 2, 12, -18, 5, 3, 1, W.baja); else for (let p = 0; p < 40; p++) { const s = p / 40 * Math.PI * 2; v.isi(x + Math.round(Math.cos(s) * 5), 24 + Math.round(Math.sin(s) * 5), -18, W.bajaMuda); } }
  if (tungku) v.kotak(-66, 0, -20, 26, 30, 14, (x, y) => (y % 4 === 0 || (x + 100 + (Math.floor(y / 4) % 2) * 4) % 8 === 0 ? W.bataTua : W.bata)).kotak(-60, 5, -6, 14, 12, 1, (_, y) => (y < 9 ? W.terang : y < 13 ? W.kuning : W.bara), true).kotak(-58, 30, -18, 10, T - 30, 9, (_, y) => (y % 4 === 0 ? W.bataTua : W.bata));
  else { v.kotak(-66, 0, -20, 26, 10, 12, W.kayu); peti(v, 46, 0, -14, 12); peti(v, 58, 0, -10, 10); }
  gantung(v, 0, 74, W.toska);
  return v;
}
function kota() {
  const v = ruang((x, z) => (z < -6 ? 0xb9c4e2 : z > -2 && z < 1 && (x + 200) % 12 < 6 ? W.putih : 0x67729f), () => 0xc6dcff); const a = acak(9);
  for (let x = -R; x < R;) { const l = 13 + Math.floor(a() * 8), t = 34 + Math.floor(a() * 20 + Math.abs(x + 8) * 0.55), w = [W.biru, 0xeef2ff, W.bara, W.toska, W.kuning, 0x6d5ad8][Math.floor(a() * 6)]; v.kotak(x, 0, -20, l, t, 6, w).kotak(x - 1, t, -20, l + 2, 2, 7, W.tinta); for (let y = 5; y < t - 5; y += 8) for (let i = x + 2; i < x + l - 2; i += 4) { const n = a() > 0.4; v.kotak(i, y, -14, 2, 4, 1, n ? W.terang : 0x2a3365, n); } x += l + 1; }
  v.kotak(-22, 78, -20, 16, 3, 3, 0xffffff).kotak(-18, 81, -20, 9, 3, 3, 0xffffff).kotak(14, 84, -20, 18, 3, 3, 0xffffff);
  for (const x of [-56, 52]) v.kotak(x, 0, -8, 1, 26, 1, W.tinta).kotak(x - 3, 25, -8, 7, 1, 1, W.tinta).kotak(x - 4, 21, -9, 3, 4, 3, W.terang, true).kotak(x + 2, 21, -9, 3, 4, 3, W.terang, true);
  return v;
}
function pabrik() {
  const v = ruang((x, z) => ((x + z + 200) % 16 < 8 && z > 7 ? W.kuning : z > 7 ? W.tinta : (x + 200) % 14 === 0 ? 0x9db8bd : 0xb3cbcf), (x, y) => ((x + 200) % 6 === 0 ? 0x8fbdb9 : y < 14 ? 0x5fa39d : 0xa5d0cb));
  for (const x of [-56, -14, 28]) jendela(v, x, 50, 28, 20, 0xd8f0ff, W.tinta);
  v.kotak(-R, 40, -18, R * 2, 4, 4, (x) => ((x + 200) % 20 < 2 ? W.tinta : W.bara)).kotak(-R, 32, -18, R * 2, 3, 3, (x) => ((x + 200) % 16 < 2 ? W.tinta : W.biru));
  for (const x of [-40, 42]) v.kotak(x, 0, -17, 4, 40, 4, (_, y) => (y % 12 < 2 ? W.tinta : W.bara)).kotak(x - 2, 18, -15, 8, 8, 3, W.putih).kotak(x + 1, 21, -12, 1, 4, 1, W.merah);
  v.kotak(-66, 0, -18, 18, 22, 9, W.baja).kotak(-63, 11, -9, 12, 7, 1, W.tinta).kotak(-62, 15, -8, 7, 1, 1, W.toska, true).kotak(-62, 13, -8, 4, 1, 1, W.kuning, true); [W.merah, W.kuning, W.toska].forEach((w, i) => v.kotak(-62 + i * 4, 5, -9, 2, 2, 1, w, true));
  peti(v, 54, 0, -14, 13); peti(v, 56, 13, -14, 9); gantung(v, -24, 76, W.bara); gantung(v, 24, 76, W.bara);
  return v;
}
function orbit() {
  const v = new Voxel(), a = acak(17), b = [0x141a45, 0x1b2358, 0x26307a, 0x3a3f9c];
  for (let x = -R; x < R; x++) for (let y = -14; y < T + 8; y++) { const n = Math.sin(x * 0.07 + y * 0.06) + Math.sin(y * 0.11 - x * 0.04 + 2) + (a() - 0.5) * 0.35; v.isi(x, y, -21, b[Math.max(0, Math.min(3, Math.floor((n + 0.9) * 1.15)))], true); }
  for (let i = 0; i < 150; i++) { const s = a() > 0.85 ? 2 : 1; v.kotak(Math.floor(a() * 140 - 70), Math.floor(a() * 108 - 10), -20, s, s, 1, [0xffffff, 0xcfdcff, W.terang, 0xff9d6b][Math.floor(a() * 4)], true); }
  v.bola(-36, 74, -16, 9, 9, 6, (x, y) => ((x * 5 + y * 3) % 13 < 3 ? 0xaeb8d6 : 0xdfe5f7)); v.bola(38, 20, -16, 7, 7, 5, (_, y) => (y % 4 < 2 ? 0xe08a4a : 0xf0ab6a)); for (let i = -13; i <= 13; i++) v.kotak(38 + i, 20 + Math.round(i * 0.32), -10, 1, 1, 2, 0xffd9a0);
  v.bola(-40, 16, -16, 4, 4, 3, 0x57c7b4); for (let i = 0; i < 12; i++) v.kotak(28 + i, 84 + i, -19, 2, 1, 1, i > 9 ? 0xffffff : 0x9db6ff, true);
  return v;
}
function gudang() {
  const v = ruang((x, z) => ((x + 200) % 14 === 0 || (z + 40) % 14 === 0 ? 0xb3c4ea : 0xc9d6f4), papan(0xa9c0f2, 0x92acea)); const a = acak(5);
  for (const X of [-68, -22, 24]) { for (const x of [X, X + 41]) v.kotak(x, 0, -19, 2, 58, 9, W.biruTua); for (let k = 0; k < 4; k++) { const y = 1 + k * 15; v.kotak(X, y, -19, 43, 2, 9, W.bara); for (let x = X + 3; x < X + 34;) { const s = 7 + Math.floor(a() * 4); if (a() > 0.18) peti(v, x, y + 2, -17, s); x += s + 1; } } }
  return v;
}
function perpustakaan() {
  const v = ruang(papan(0xe0a878, 0xc98d5c), papan(0xf6c7a6, 0xeab28c));
  for (const X of [-70, 28]) { v.kotak(X - 1, 0, -20, 2, 60, 8, W.kayuTua).kotak(X + 41, 0, -20, 2, 60, 8, W.kayuTua); for (let k = 0; k < 5; k++) rak(v, X, k * 13, 42, buku(k * 7 + X + 90, 42)); }
  jendela(v, -18, 24, 36, 28); v.kotak(-22, 53, -19, 44, 3, 3, W.biru).kotak(-22, 22, -19, 5, 31, 2, W.biru).kotak(17, 22, -19, 5, 31, 2, W.biru); gantung(v, -40, 66, W.toska); gantung(v, 42, 66, W.toska);
  return v;
}
function kelas() {
  const v = ruang(papan(0xa8d8b0, 0x8fc79a), (x, y) => (y < 16 ? 0x7cc7b8 : (x + y + 400) % 24 === 0 ? 0xc2ebe1 : 0xb2e3d8));
  v.kotak(-34, 20, -20, 68, 34, 2, W.kayuTua).kotak(-32, 22, -18, 64, 30, 1, 0x1f5a50);
  const s: [number, number][] = [[-22, 30], [-6, 44], [10, 32], [24, 44]]; for (const [i, j] of [[0, 1], [1, 2], [2, 3], [0, 2]]) for (let u = 0; u <= 1; u += 0.02) v.isi(Math.round(s[i][0] + (s[j][0] - s[i][0]) * u), Math.round(s[i][1] + (s[j][1] - s[i][1]) * u), -17, 0xe9fff8); s.forEach(([x, y], i) => v.bola(x, y, -17, 3, 3, 1, [W.kuning, W.bara, 0x8fb0ff, 0xffffff][i]));
  rak(v, -70, 20, 30, buku(4, 30)); rak(v, -70, 36, 30, buku(8, 30)); rak(v, 42, 20, 28, buku(12, 28)); rak(v, 42, 36, 28, buku(16, 28));
  for (const x of [-60, 56]) { v.kotak(x - 3, 0, -12, 7, 6, 7, W.bara).bola(x, 12, -9, 6, 7, 5, (i, j) => ((i + j) % 3 ? W.daun : W.daunMuda)); }
  return v;
}
function lab() {
  const v = ruang((x, z) => ((x + 200) % 10 === 0 || (z + 40) % 10 === 0 ? 0xe5bd66 : 0xf6d384), papan(0xffe2a0, 0xf6cf7c)); const a = acak(21);
  for (const [X, Y, l, t, g] of [[-68, 26, 34, 24, 'panah'], [-28, 34, 26, 18, 'kurung'], [6, 34, 26, 18, 'sama'], [38, 26, 32, 24, 'centang']] as const) {
    v.kotak(X, Y, -20, l, t, 3, W.tinta).kotak(X + 2, Y + 2, -17, l - 4, t - 4, 1, 0x2a3365);
    if (g === 'panah') for (let x = 0; x < l - 6; x++) { const h = 2 + Math.floor(5 + 5 * Math.sin(x * 0.4) + a() * 3); v.kotak(X + 3 + x, Y + 3, -16, 1, h, 1, x % 3 ? W.toska : W.airMuda, true); }
    else if (g === 'centang') for (let x = 0; x < 9; x++) for (let y = 0; y < 6; y++) v.kotak(X + 3 + x * 3, Y + 3 + y * 3, -16, 3, 3, 1, [0x3a3f9c, W.biru, 0xb06cf5, W.bara, W.kuning][Math.max(0, Math.min(4, Math.floor(5.2 - Math.hypot(x - 5, y - 3) + a())))], true);
    else v.gambar(GLIF[g], X + 8, Y + 7, -16, { '#': W.kuning }, 'z', true);
  }
  v.kotak(-70, 0, -20, 44, 14, 11, (_, y) => (y === 13 ? W.putih : 0x8fa3d6)).kotak(28, 0, -20, 44, 14, 11, (_, y) => (y === 13 ? W.putih : 0x8fa3d6));
  for (const [x, w] of [[-62, W.toska], [-52, W.bara], [40, W.biru], [56, 0xb06cf5]]) v.kotak(x, 14, -14, 5, 6, 5, w).kotak(x + 1, 20, -13, 3, 4, 3, 0xe8f2ff);
  return v;
}
export const RUANG: Record<string, { buat: () => Voxel; lebar: number; kabut: string; tebal: number }> = {
  'kotak-1': { buat: tambang, lebar: 104, kabut: '#dfe5f8', tebal: 0.34 }, 'kotak-2': { buat: () => bengkel(), lebar: 104, kabut: '#fff3de', tebal: 0.4 }, 'kotak-3': { buat: kota, lebar: 104, kabut: '#e4eeff', tebal: 0.5 },
  'kotak-4': { buat: pabrik, lebar: 104, kabut: '#e4f7f3', tebal: 0.42 }, 'kotak-5': { buat: orbit, lebar: 104, kabut: '#141a45', tebal: 0 },
  'kotak-cerita': { buat: gudang, lebar: 144, kabut: '#dde8ff', tebal: 0.45 }, 'kotak-modul': { buat: perpustakaan, lebar: 144, kabut: '#ffeadd', tebal: 0.42 }, 'kotak-akademi': { buat: kelas, lebar: 144, kabut: '#dcf5ee', tebal: 0.4 },
  'kotak-visualizer': { buat: lab, lebar: 144, kabut: '#fff2cf', tebal: 0.4 }, 'kotak-gim': { buat: () => bengkel(true), lebar: 130, kabut: '#fff0dc', tebal: 0.34 },
};
