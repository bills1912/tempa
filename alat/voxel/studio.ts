import * as THREE from 'three';
import { pasangBengkel } from '../../src/mendarat/voxel/bengkel';
import { Voxel, acak } from '../../src/mendarat/voxel/mesin';
import { W, balokGlif, bara, lampu, lori, pakCek, tempaan } from '../../src/mendarat/voxel/model';

import { PEMANDANGAN, PULAU } from './pemandangan';
import { RUANG } from './ruang';

const kanvas = document.getElementById('k') as HTMLCanvasElement;
const grup = (...o: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...o); return g; };
const taruh = (o: THREE.Object3D, x: number, y: number, z: number, ry = 0, k = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(k); return o; };

function alas(v: Voxel, r = 15, atas = W.batu, tepi = W.batuTua) {
  v.kotak(-r, -3, -r, r * 2 + 1, 3, r * 2 + 1, (x, y, z) => (y < -1 ? W.tinta : Math.abs(x) === r || Math.abs(z) === r ? tepi : (x + z + 60) % 8 === 0 ? tepi : atas));
}
function bijih() {
  const v = new Voxel(); alas(v, 15, W.rumput, W.rumputTua);
  const a = acak(4);
  v.bola(-3, 5, -3, 9, 8, 8, () => (a() > 0.5 ? W.baja : 0x5c6896)).bola(6, 3, 3, 6, 5, 5, () => (a() > 0.5 ? W.bajaMuda : W.baja)).bola(-7, 2, 7, 4, 3, 3, W.baja);
  const urat = [...v.sel.values()].filter((s) => s.y >= 0);
  for (const s of urat) { const h = Math.sin(s.x * 0.9 + s.y * 0.7) + Math.sin(s.z * 0.8 - s.y * 0.5); if (h > 1.25) v.isi(s.x, s.y, s.z, h > 1.6 ? W.kuning : W.bara, true); }
  return v.bangun();
}
function gir() {
  const g = new Voxel(); alas(g);
  const buat = (v: Voxel, cx: number, cy: number, r: number, gigi: number, warna: number, tua: number, z: number) => {
    for (let x = -r - 3; x <= r + 3; x++) for (let y = -r - 3; y <= r + 3; y++) {
      const d = Math.hypot(x, y), s = Math.cos(Math.atan2(y, x) * gigi);
      if (d <= r || (d <= r + 2.6 && s > 0.15)) if (d > r * 0.32) for (let k = 0; k < 4; k++) v.isi(cx + x, cy + y, z + k, d > r * 0.55 && d < r * 0.72 ? tua : warna);
    }
  };
  buat(g, -3, 12, 9, 8, W.kuning, 0xd98f12, -1); buat(g, 10, 7, 4, 6, W.biru, W.biruTua, 3);
  g.kotak(-7, 0, -4, 9, 3, 10, W.baja).kotak(-4, 11, -5, 3, 3, 10, W.tinta).kotak(8, 0, 1, 5, 3, 7, W.baja).kotak(9, 6, 0, 3, 3, 8, W.tinta);
  return g.bangun(0.03);
}
function mobil() {
  const v = new Voxel(); alas(v, 16, 0x5d6791, 0x4a5480);
  for (let x = -14; x < 14; x += 6) v.kotak(x, 0, 11, 4, 1, 1, W.putih);
  v.kotak(-12, 3, -5, 25, 5, 11, (x, y) => (y === 3 ? W.biruTua : W.biru)).kotak(-7, 8, -4, 14, 5, 9, (x, y) => (y === 12 ? W.biru : W.tinta));
  v.kotak(-7, 8, -5, 1, 4, 11, W.biru).kotak(6, 8, -4, 1, 4, 9, W.airMuda).kotak(-1, 8, 5, 2, 4, 1, W.biru).kotak(-5, 9, 5, 3, 2, 1, W.airMuda).kotak(2, 9, 5, 3, 2, 1, W.airMuda);
  v.kotak(12, 5, -4, 2, 2, 3, W.terang, true).kotak(12, 5, 3, 2, 2, 3, W.terang, true).kotak(-13, 5, -4, 1, 2, 3, W.merah).kotak(-13, 5, 3, 1, 2, 3, W.merah);
  for (const x of [-9, 5]) for (const z of [-6, 5]) v.kotak(x, 0, z, 5, 5, 2, W.tinta).kotak(x + 1, 1, z + (z > 0 ? 2 : -1), 3, 3, 1, W.bajaTerang);
  v.kotak(-2, 13, -2, 5, 2, 5, W.tinta).kotak(-1, 15, -1, 3, 2, 3, W.toska, true).kotak(-1, 17, -1, 3, 1, 3, W.tinta);
  return v.bangun(0.03);
}
function lenganRobot() {
  const v = new Voxel(); alas(v);
  v.kotak(-14, 0, 6, 29, 4, 8, (x, y) => (y === 3 ? (x % 4 === 0 ? 0x2a3365 : W.tinta) : W.baja));
  balokGlif(v, 3, 4, 6, W.toska, W.toskaTua, 'centang');
  v.kotak(-11, 0, -10, 11, 3, 11, W.tinta).kotak(-9, 3, -8, 7, 4, 7, W.kuning).kotak(-8, 7, -6, 5, 13, 4, (_, y) => (y % 5 === 0 ? W.tinta : W.kuning));
  v.kotak(-9, 19, -7, 7, 5, 6, W.baja);
  const l = new Voxel();
  l.kotak(0, -2, -2, 17, 4, 4, (x) => (x % 6 === 0 ? W.tinta : W.bara)).kotak(16, -3, -3, 5, 6, 6, W.baja);
  const c = new Voxel(); c.kotak(-1, -5, -1, 3, 5, 3, W.tinta).kotak(-4, -6, -2, 9, 2, 5, W.bajaMuda).kotak(-4, -9, -1, 2, 3, 3, W.bajaTerang).kotak(3, -9, -1, 2, 3, 3, W.bajaTerang);
  const lg = l.bangun(0.03), cg = c.bangun(0.03);
  lg.position.set(-5, 22, -4); lg.rotation.set(0, -0.55, -0.02); cg.position.set(10, 20, 6);
  return grup(v.bangun(0.03), lg, cg);
}
function satelit() {
  const v = new Voxel();
  v.kotak(-5, -5, -5, 11, 11, 11, (x, y) => (y === 5 || y === -5 ? W.kuning : (x + y) % 4 === 0 ? 0xd98f12 : W.kuning)).kotak(-2, -2, 6, 5, 5, 2, W.tinta).kotak(-1, -1, 8, 3, 3, 1, W.airMuda, true);
  for (const s of [-1, 1]) {
    v.kotak(s > 0 ? 6 : -8, 0, 0, 3, 1, 1, W.bajaTerang);
    v.kotak(s > 0 ? 9 : -24, -5, 0, 16, 11, 1, (x, y) => (x % 4 === 0 || y % 4 === 0 ? W.bajaTerang : W.biru));
  }
  v.kotak(0, 6, 0, 1, 5, 1, W.bajaTerang).kotak(-4, 11, -2, 9, 1, 5, W.putih).kotak(-5, 12, -3, 11, 1, 7, W.putih).kotak(0, 12, 0, 1, 3, 1, W.bara);
  const g = v.bangun(0.03); g.rotation.set(0.25, -0.35, 0.22); g.position.set(0, 26, 0); g.scale.setScalar(0.78);
  const b = new Voxel(); const a = acak(2);
  b.bola(0, 0, 0, 15, 9, 13, (x, y, z) => { const h = Math.sin(x * 0.45 + 1) + Math.sin(z * 0.5) + Math.sin(y * 0.4); return h > 0.55 ? (a() > 0.3 ? W.rumput : W.daun) : a() > 0.2 ? W.biru : W.biruMuda; });
  for (const [x, z] of [[-6, 4], [5, 2], [0, -5]]) b.kotak(x, 9, z, 6, 1, 3, W.putih);
  const bg = b.bangun(0.02); bg.position.y = 2;
  return grup(g, bg);
}
function modul() {
  const v = new Voxel(); alas(v, 16);
  [[W.biru, W.biruTua], [W.toska, W.toskaTua], [W.bara, W.baraTua]].forEach(([w, t], i) => {
    const y = i * 5, x = -12 + [0, 2, 1][i];
    v.kotak(x, y, -9, 19, 5, 15, (_, j, z) => ((j === y || j === y + 4) ? w : z === 5 || z === -9 ? w : 0xfff6df)).kotak(x, y, -9, 2, 5, 15, t);
    v.kotak(x + 2, y + 1, 5, 17, 3, 1, 0xfff6df);
  });
  balokGlif(v, 5, 0, 7, W.kuning, 0xd98f12, 'sama', W.tinta);
  return grup(v.bangun(0.03), taruh(bara(0.25), -4, 15, -1, 0.25, 0.8));
}
function cerita() {
  const v = new Voxel(); alas(v, 16);
  for (let x = -15; x <= 15; x++) for (let z = -15; z <= 15; z++) v.isi(x, -1, z, (Math.floor((x + 40) / 5) + Math.floor((z + 40) / 5)) % 2 ? 0xdfe6f8 : W.batu);
  for (const [x, z] of [[-13, -13], [-7, -13], [-13, -7]]) v.kotak(x, 0, z, 5, 5, 5, (i, j, k) => (j % 4 === 0 || i === x || k === z + 4 ? W.kayuTua : W.kayuMuda));
  v.kotak(-13, 5, -13, 5, 5, 5, (i, j) => (j === 9 || j === 5 ? W.kayuTua : W.kayuMuda));
  v.kotak(-4, 1, -4, 11, 3, 10, W.tinta).kotak(-3, 4, -3, 9, 9, 8, W.putih).kotak(-3, 4, -3, 9, 2, 8, W.biru).kotak(-2, 8, 5, 7, 3, 1, W.tinta).kotak(-1, 9, 6, 2, 1, 1, W.airMuda, true).kotak(2, 9, 6, 2, 1, 1, W.airMuda, true);
  v.kotak(1, 13, 0, 1, 3, 1, W.baja).kotak(0, 16, -1, 3, 2, 3, W.bara).kotak(-6, 5, 0, 3, 3, 3, W.baja).kotak(6, 5, 0, 3, 3, 3, W.baja).kotak(-5, 4, 3, 1, 2, 5, W.baja).kotak(7, 4, 3, 1, 2, 5, W.baja);
  v.kotak(-4, 1, 7, 11, 5, 6, (i, j) => (i === 1 ? W.kuning : j === 1 || j === 5 ? W.kayuTua : W.kayu));
  v.kotak(-14, 0, 9, 6, 1, 6, W.toska).kotak(10, 0, -14, 5, 1, 5, W.bara);
  return v.bangun(0.03);
}
function akademi() {
  const v = new Voxel(); alas(v, 16, W.rumput, W.rumputTua);
  const T: [number, number, number, number][] = [[-10, 6, -4, W.biru], [2, 17, -8, W.bara], [11, 7, 0, W.kuning], [-3, 4, 9, W.toska], [-11, 19, -9, 0xb06cf5]];
  for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 1]]) {
    const p = T[i], q = T[j];
    for (let u = 0; u <= 1; u += 0.02) v.isi(Math.round(p[0] + (q[0] - p[0]) * u), Math.round(p[1] + (q[1] - p[1]) * u), Math.round(p[2] + (q[2] - p[2]) * u), W.tinta);
  }
  for (const [x, y, z, w] of T) v.bola(x, y, z, 3.6, 3.6, 3.6, w);
  for (const [x, y, z] of T.slice(0, 4)) if (y < 10) v.kotak(x, 0, z, 1, y - 2, 1, W.kayuTua);
  return grup(v.bangun(0.03), taruh(pakCek().bangun(), 9, 0, 10, -0.2, 0.85));
}
function visualizer() {
  const v = new Voxel(); alas(v, 16);
  const lapis = (z: number, n: number, y0: number, peta: number[]) => {
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) {
      const d = Math.hypot(x - n * 0.55, y - n * 0.5) / n + 0.12 * Math.sin(x * 1.7 + z) * Math.cos(y * 1.3);
      v.isi(x - Math.floor(n / 2), y + y0, z, peta[Math.min(3, Math.max(0, Math.floor(d * 7)))]);
    }
    v.kotak(-Math.floor(n / 2) - 1, y0 - 1, z, n + 2, 1, 1, W.tinta).kotak(-Math.floor(n / 2) - 1, y0 + n, z, n + 2, 1, 1, W.tinta).kotak(-Math.floor(n / 2) - 1, y0, z, 1, n, 1, W.tinta).kotak(Math.floor((n + 1) / 2), y0, z, 1, n, 1, W.tinta);
  };
  lapis(-13, 24, 1, [W.daunMuda, W.daun, W.rumput, W.kayuMuda]);
  lapis(-5, 18, 1, [W.terang, W.kuning, W.bara, W.biruTua]);
  lapis(3, 12, 1, [W.terang, W.bara, 0xb06cf5, W.biruTua]);
  lapis(10, 7, 1, [W.terang, W.toska, W.toskaTua, W.biruTua]);
  v.gambar(['#####', '#...#', '#...#', '#####'], -2, 2, 12, { '#': W.merah }, 'z', true);
  return v.bangun(0.03);
}

const DAFTAR: Record<string, () => THREE.Object3D> = {
  'tier-1': bijih, 'tier-2': gir, 'tier-3': mobil, 'tier-4': lenganRobot, 'tier-5': satelit, modul, cerita, akademi, visualizer,
  cek: () => taruh(pakCek().bangun(), 0, 0, 0, -0.45), lori: () => lori().bangun(), 'bara-angkat': () => tempaan(0.75), 'bara-pukul': () => tempaan(0),
  'balok': () => { const v = new Voxel(); balokGlif(v, -5, 0, -4, W.biru, W.biruTua, 'kurung'); return v.bangun(); },
};

Object.assign(DAFTAR, PULAU);

const q = new URLSearchParams(location.search);
const nama = q.get('n') ?? 'hero', w = Number(q.get('w') ?? 1600), h = Number(q.get('h') ?? 900);
kanvas.style.width = w + 'px'; kanvas.style.height = h + 'px';
if (nama.startsWith('hero')) pasangBengkel(kanvas, { manual: true, dpr: 1, ...(nama === 'hero-hp' ? { posisi: [0.6, 1] as [number, number], adegan: () => 640 } : {}) }).gambar(Number(q.get('t') ?? 1.12));
else if (nama in PEMANDANGAN) {
  gambarPemandangan(PEMANDANGAN[nama](), 200, 0.2);
} else if (nama in RUANG) {
  gambarPemandangan(RUANG[nama].buat(), RUANG[nama].lebar, 0.24);
  kanvas.dataset.kabut = RUANG[nama].kabut; kanvas.dataset.tebal = String(RUANG[nama].tebal);
} else {
  const r = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(w, h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const s = new THREE.Scene(); lampu(s, 45, 2048);
  const o = DAFTAR[nama](); s.add(o); s.updateMatrixWorld(true);
  const depan = /bara|lori/.test(nama);
  const kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 500);
  const arah = depan ? new THREE.Vector3(0, 0.22, 1) : new THREE.Vector3(0.62, 0.62, 1);
  kam.position.copy(arah.normalize().multiplyScalar(200)); kam.lookAt(0, 0, 0); kam.updateMatrixWorld(true);
  const kotak = new THREE.Box2(), t = new THREE.Vector3();
  const bidang = /bara/.test(nama) ? [[-8, -1.5], [30, 30]] : null;
  if (bidang) bidang.forEach(([x, y]) => kotak.expandByPoint(new THREE.Vector2(x, y)));
  else o.traverse((m) => { const g = (m as THREE.Mesh).geometry; if (!g) return; const a = g.attributes.position; for (let i = 0; i < a.count; i++) { t.fromBufferAttribute(a as THREE.BufferAttribute, i).applyMatrix4(m.matrixWorld).applyMatrix4(kam.matrixWorldInverse); kotak.expandByPoint(new THREE.Vector2(t.x, t.y)); } });
  const c = kotak.getCenter(new THREE.Vector2()), u = kotak.getSize(new THREE.Vector2());
  const k = Math.max(u.x / w, u.y / h) * 1.04;
  Object.assign(kam, { left: c.x - k * w / 2, right: c.x + k * w / 2, top: c.y + k * h / 2, bottom: c.y - k * h / 2 }); kam.updateProjectionMatrix();
  r.render(s, kam);
}
function gambarPemandangan(v: Voxel, lebar: number, t: number) {
  const r = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(w, h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const s = new THREE.Scene(), m = lampu(s, 125, 4096);
  m.position.set(-60, 130, 100);
  s.add(v.bangun(0.04));
  const u = lebar / w, k = new THREE.OrthographicCamera(-lebar / 2, lebar / 2, h * u, 0, 1, 700);
  const dasar = new THREE.Vector3(0, -7, 9);
  k.position.copy(dasar).add(new THREE.Vector3(0, Math.sin(t), Math.cos(t)).multiplyScalar(300)); k.lookAt(dasar);
  r.render(s, k);
}
document.title = 'siap';
