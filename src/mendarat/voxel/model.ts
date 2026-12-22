import * as THREE from 'three';
import { Voxel, acak } from './mesin';

export const W = {
  tinta: 0x1a2045, baja: 0x4a5684, bajaMuda: 0x7f8dbb, bajaTerang: 0xb4c0e2, putih: 0xf6f8ff,
  biru: 0x2c5cf0, biruTua: 0x1f43bf, biruMuda: 0x6f97ff, bara: 0xff6420, baraTua: 0xd93f12, kuning: 0xffb928, terang: 0xffe48a,
  toska: 0x16ab8f, toskaTua: 0x0c7f70, rumput: 0x74c25c, rumputTua: 0x58a94a, daun: 0x3b9a55, daunMuda: 0x63bd5c, daunTua: 0x27784b,
  kayu: 0xa7683c, kayuTua: 0x7a4527, kayuMuda: 0xcf9258, bata: 0xc4543a, bataTua: 0x9c3b2b, batu: 0xc6cde0, batuTua: 0xa3adc9,
  merah: 0xe8413c, air: 0x49b8ea, airMuda: 0x8bdcf7,
};
const HURUF: Record<string, string[]> = {
  T: ['###', '.#.', '.#.', '.#.', '.#.'], E: ['###', '#..', '##.', '#..', '###'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  P: ['###', '#.#', '###', '#..', '#..'], A: ['.#.', '#.#', '###', '#.#', '#.#'],
};
export const GLIF: Record<string, string[]> = {
  kurung: ['..##.##..', '..#...#..', '.##...##.', '..#...#..', '..##.##..'],
  panah: ['..#...#..', '.#.....#.', '#.......#', '.#.....#.', '..#...#..'],
  pagar: ['...#.#...', '..#####..', '...#.#...', '..#####..', '...#.#...'],
  centang: ['.......#.', '......#..', '.#...#...', '..#.#....', '...#.....'],
  sama: ['.........', '..#####..', '.........', '..#####..', '.........'],
};

export function tulis(v: Voxel, teks: string, x: number, y: number, z: number, warna: number, nyala = false) {
  let c = x;
  for (const h of teks) { const p = HURUF[h]; v.gambar(p, c, y, z, { '#': warna }, 'z', nyala); c += p[0].length + 1; }
  return c - x - 1;
}

export function balokGlif(v: Voxel, x: number, y: number, z: number, warna: number, tua: number, glif: string, tinta = W.putih) {
  v.kotak(x, y, z, 11, 9, 9, (i, j) => (j === y || i === x + 10 ? tua : warna));
  v.gambar(GLIF[glif], x + 1, y + 2, z + 8, { '#': tinta });
}

export function baraBadan(polos = false) {
  const v = new Voxel();
  const kulit = (_: number, y: number) => (y < 5 ? W.baraTua : y < 9 ? 0xf4521a : y < 13 ? W.bara : 0xff8431);
  v.kotak(-4, 0, -2, 3, 2, 4, W.tinta).kotak(2, 0, -2, 3, 2, 4, W.tinta);
  v.kotak(-5, 2, -4, 11, 12, 8, kulit);
  for (const [x, z] of [[-5, -4], [5, -4], [-5, 3], [5, 3]]) { for (let y = 2; y < 14; y++) v.hapus(x, y, z); }
  v.kotak(-4, 14, -3, 9, 2, 6, 0xff9a3d);
  v.kotak(-3, 16, -2, 6, 2, 4, W.kuning).kotak(-1, 18, -1, 4, 2, 3, W.kuning).kotak(1, 20, 0, 2, 2, 1, W.terang).kotak(-3, 18, -1, 1, 1, 1, W.kuning);
  v.kotak(-4, 2, 4, 9, 5, 1, W.kayuTua).kotak(-2, 3, 5, 5, 2, 1, W.kayu);
  v.kotak(-4, 8, 4, 1, 2, 1, W.kayuTua).kotak(4, 8, 4, 1, 2, 1, W.kayuTua);
  if (polos) return v;
  v.kotak(-3, 11, 4, 2, 3, 1, W.tinta).kotak(2, 11, 4, 2, 3, 1, W.tinta);
  v.isi(-3, 13, 4, W.putih).isi(2, 13, 4, W.putih);
  v.kotak(-1, 8, 4, 3, 1, 1, W.tinta).isi(-2, 9, 4, W.tinta).isi(2, 9, 4, W.tinta);
  v.kotak(-7, 5, -1, 2, 5, 3, W.baraTua);
  return v;
}
export function baraLengan() {
  const v = new Voxel();
  for (let i = 0; i < 4; i++) v.kotak(i - 1, i - 1, -1, 3, 3, 3, i < 3 ? W.bara : W.baraTua);
  v.kotak(1, 4, 0, 13, 1, 1, W.kayuMuda);
  v.kotak(11, 1, -2, 5, 7, 5, W.baja).kotak(11, 1, -2, 5, 1, 5, W.bajaTerang).kotak(11, 7, -2, 5, 1, 5, W.bajaTerang);
  return v;
}
export function bara(ayun: number, arah = -0.2, badan: THREE.Object3D = baraBadan().bangun()) {
  const g = new THREE.Group();
  g.add(badan);
  const l = baraLengan().bangun();
  l.position.set(6, 7, 1);
  l.rotation.order = 'YXZ';
  l.rotation.set(0, arah, ayun);
  g.add(l);
  g.userData.lengan = l;
  return g;
}

const SKALA = 1.12, HADAP = 0.42, ARAH = -0.3, TENGAH_KEPALA = 13.5, TELAPAK = 1, ATAS_LOGAM = 10;
export function tempaan(ayun: number, badan?: THREE.Object3D) {
  const g = new THREE.Group();
  const tokoh = bara(ayun, ARAH - HADAP, badan);
  const bahu = new THREE.Vector3(6, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), HADAP).multiplyScalar(SKALA);
  tokoh.scale.setScalar(SKALA); tokoh.rotation.y = HADAP;
  const lengan = tokoh.userData.lengan as THREE.Group;
  lengan.position.y = ATAS_LOGAM / SKALA - TELAPAK;
  const jarak = TENGAH_KEPALA * SKALA;
  const kena = new THREE.Vector3(bahu.x + Math.cos(ARAH) * jarak, ATAS_LOGAM, bahu.z - Math.sin(ARAH) * jarak);
  const alas = landasan().bangun();
  alas.rotation.y = 0.1;
  alas.position.copy(kena).setY(0).sub(new THREE.Vector3(1, 0, 0.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.1));
  g.add(tokoh, alas);
  return Object.assign(g, { tokoh, lengan, kena });
}

export function landasan() {
  const v = new Voxel();
  v.kotak(-4, 0, -4, 9, 2, 9, (x, y, z) => (Math.abs(x) + Math.abs(z) > 6 || y === 1 ? W.kayu : W.kayuTua));
  v.kotak(-4, 2, -3, 9, 1, 7, W.tinta).kotak(-2, 3, -2, 5, 2, 5, W.baja).kotak(-6, 5, -3, 13, 3, 7, (_, y) => (y === 7 ? W.bajaTerang : W.baja));
  v.kotak(7, 6, -1, 3, 2, 3, W.bajaMuda).kotak(10, 7, 0, 1, 1, 1, W.bajaTerang);
  v.kotak(-3, 8, -1, 8, 2, 3, (x) => (x > 2 ? 0xff7a24 : x > 0 ? W.kuning : W.terang), true);
  return v;
}

export function pakCek(polos = false) {
  const v = new Voxel();
  const bulu = 0x6f7fb8, tua = 0x4b598f;
  v.kotak(-4, 1, -3, 9, 11, 7, (_, y) => (y < 4 ? tua : bulu));
  for (const x of [-4, 4]) for (const z of [-3, 3]) for (let y = 1; y < 12; y++) v.hapus(x, y, z);
  v.kotak(-2, 2, 3, 5, 5, 1, 0xdfe6fb).isi(-1, 5, 4, bulu).isi(1, 4, 4, bulu);
  v.kotak(-5, 3, -2, 1, 6, 5, tua).kotak(5, 3, -2, 1, 6, 5, tua);
  v.kotak(-4, 8, 3, 4, 4, 1, W.kuning).kotak(1, 8, 3, 4, 4, 1, W.kuning);
  if (!polos) v.kotak(-3, 9, 4, 2, 2, 1, W.tinta).kotak(2, 9, 4, 2, 2, 1, W.tinta).isi(-3, 10, 4, W.putih).isi(2, 10, 4, W.putih);
  v.kotak(0, 7, 4, 1, 2, 1, W.bara);
  v.kotak(-4, 12, -3, 9, 1, 7, W.tinta).kotak(-5, 12, 3, 11, 1, 2, W.tinta).kotak(-3, 13, -2, 7, 2, 5, W.biruTua).isi(0, 13, 3, W.kuning);
  v.kotak(-3, 0, 1, 2, 1, 3, W.bara).kotak(2, 0, 1, 2, 1, 3, W.bara);
  return v;
}

export function pohon(v: Voxel, x: number, z: number, t: number, r: number, benih: number, nada = [W.daun, W.daunMuda, W.daunTua]) {
  const a = acak(benih);
  v.kotak(x - 1, 0, z - 1, 3, t, 3, W.kayuTua);
  for (const [dx, dy, dz, s] of [[0, 0, 0, 1], [-r * 0.6, -r * 0.35, r * 0.3, 0.68], [r * 0.65, -r * 0.25, 0, 0.7], [0, r * 0.55, -1, 0.66]]) {
    v.bola(x + dx, t + r * 0.7 + dy, z + dz, r * s, r * s * 0.82, r * s, (_, y) => { const h = a(); return y > t + r * 0.95 ? (h > 0.35 ? nada[1] : nada[0]) : h > 0.72 ? nada[2] : nada[0]; });
  }
}

export function lori(isi = true) {
  const v = new Voxel();
  v.kotak(-7, 3, -4, 15, 1, 9, W.tinta);
  v.kotak(-8, 4, -5, 17, 6, 11, (x, y) => (y === 9 ? W.bajaTerang : x % 5 === 0 ? W.biruTua : W.biru));
  v.lubang(-7, 5, -4, 15, 5, 9);
  if (isi) v.kotak(-6, 5, -3, 6, 5, 7, W.kuning, true).kotak(1, 5, -3, 6, 4, 7, 0xff7a24, true).kotak(-3, 10, -2, 6, 2, 4, W.terang, true);
  for (const x of [-6, 4]) for (const z of [-5, 5]) v.kotak(x, 1, z, 4, 4, 1, W.tinta).kotak(x + 1, 2, z + (z > 0 ? 0 : 0), 2, 2, 1, W.bajaTerang);
  return v;
}

export const lampu = (s: THREE.Scene, jangkau: number, resolusi: number) => {
  s.add(new THREE.HemisphereLight(0xeaf2ff, 0x8b9a86, 2.0));
  const m = new THREE.DirectionalLight(0xfff0d6, 2.5);
  m.position.set(-70, 110, 90);
  m.castShadow = true;
  m.shadow.mapSize.set(resolusi, resolusi);
  Object.assign(m.shadow.camera, { left: -jangkau, right: jangkau, top: jangkau, bottom: -jangkau, near: 10, far: 400 });
  m.shadow.bias = -0.0006; m.shadow.normalBias = 0.35; m.shadow.radius = 2;
  s.add(m, m.target);
  return m;
};
