import * as THREE from 'three';
import { Voxel, acak } from '../../mendarat/voxel/mesin';
import { W, pohon } from '../../mendarat/voxel/model';

export type Tema = 'padang' | 'gugur' | 'salju' | 'pantai' | 'tambang' | 'gurun' | 'malam' | 'sakura' | 'hutan' | 'senja';
type Atur = {
  langit: [string, string]; kabut: number; rumput: [number, number]; bunga: number[]; lantai: [number, number]; pohon: number[][]; bukit: [number, number, number]; tinggi: number;
  matahari: number; kuat: number; sekitar: [number, number, number]; rel?: boolean; air?: boolean; jenis: 'pohon' | 'cemara' | 'kaktus' | 'batu'; malam?: boolean;
};
const HIJAU = [W.daun, W.daunMuda, W.daunTua], JINGGA = [0xf08a3c, 0xffb35a, 0xcf6428], KUNING = [0xf2b632, 0xffd766, 0xc98a1c], MERAH = [0xd9493a, 0xf2705a, 0xa8322a];
const PINUS = [0x2f7a5a, 0x3f9068, 0x226049], SAKURA = [0xf59ac0, 0xffc2da, 0xd9709c];
const BATU: [number, number] = [W.batu, W.batuTua];

export const TEMA: Record<Tema, Atur> = {
  padang: { langit: ['#5aa9ff', '#dff1ff'], kabut: 0xd7eaff, rumput: [W.rumput, W.rumputTua], bunga: [W.putih, W.kuning, 0xff8fb0], lantai: BATU, pohon: [HIJAU, HIJAU, JINGGA], bukit: [0x8cc0b4, 0x9db7e6, 0xf3f7ff], tinggi: 1, matahari: 0xfff0d6, kuat: 2.5, sekitar: [0xeaf2ff, 0x8b9a86, 2], jenis: 'pohon' },
  gugur: { langit: ['#7fb6ee', '#ffe9cf'], kabut: 0xffe6c9, rumput: [0xb5b04e, 0x98963f], bunga: [0xf08a3c, 0xd9493a, 0xffd766], lantai: [0xd9c3a0, 0xb99f78], pohon: [JINGGA, KUNING, MERAH], bukit: [0xc9a877, 0xd9b98a, 0xf3e4c8], tinggi: 0.9, matahari: 0xffdfb0, kuat: 2.6, sekitar: [0xfff1de, 0x9a8a6c, 1.9], jenis: 'pohon' },
  salju: { langit: ['#8fc4f2', '#f3faff'], kabut: 0xe8f4ff, rumput: [0xf4f9ff, 0xdfeaf8], bunga: [0xffffff], lantai: [0xc3cee4, 0xa7b5d2], pohon: [PINUS, PINUS, PINUS], bukit: [0x9fb6dc, 0xbfd2ee, 0xffffff], tinggi: 1.5, matahari: 0xfff6e8, kuat: 2.1, sekitar: [0xf2f8ff, 0xa8b8d4, 2], jenis: 'cemara' },
  pantai: { langit: ['#38a5f0', '#d5f4ff'], kabut: 0xd0efff, rumput: [0xf2dba4, 0xe5c988], bunga: [0xff8f6b, W.putih], lantai: [W.kayuMuda, 0xb9804a], pohon: [HIJAU, HIJAU, HIJAU], bukit: [0x7fc7a8, 0x8fd2b4, 0xbfe6d2], tinggi: 0.55, matahari: 0xfff3d2, kuat: 2.7, sekitar: [0xe6f7ff, 0xb8a67c, 2], air: true, jenis: 'pohon' },
  tambang: { langit: ['#86b4e0', '#f7e2cc'], kabut: 0xf1dcc6, rumput: [0xb98a62, 0xa1754f], bunga: [W.toska, 0x8f7bff], lantai: [0x8d94ad, 0x747c98], pohon: [HIJAU], bukit: [0x9c6b4a, 0xb98058, 0xd9a878], tinggi: 1.7, matahari: 0xffe9c8, kuat: 2.5, sekitar: [0xf4ecff, 0x8f7a68, 1.9], rel: true, jenis: 'batu' },
  gurun: { langit: ['#4fb0ea', '#ffeccb'], kabut: 0xffe7c4, rumput: [0xf0c47e, 0xe2ae66], bunga: [0xff7f7f, W.kuning], lantai: [0xe9d3ab, 0xd0b384], pohon: [HIJAU], bukit: [0xd98f58, 0xe6a870, 0xf4c896], tinggi: 1.1, matahari: 0xfff0cc, kuat: 2.7, sekitar: [0xfff4e0, 0xb08f60, 1.9], rel: true, jenis: 'kaktus' },
  malam: { langit: ['#0d1440', '#3d4fa8'], kabut: 0x33449a, rumput: [0x3f7a6a, 0x33665a], bunga: [0x9fb8ff, 0xffe48a], lantai: [0x7886b4, 0x5f6c9a], pohon: [PINUS, PINUS], bukit: [0x36488f, 0x4358a6, 0x8fa2e6], tinggi: 1.3, matahari: 0xe2e6ff, kuat: 2.3, sekitar: [0xc4d0ff, 0x6a78b0, 2.3], jenis: 'pohon', malam: true },
  sakura: { langit: ['#79b8ff', '#ffe9f3'], kabut: 0xfbe6f2, rumput: [0x86cb6c, 0x6db658], bunga: [0xffc2da, W.putih, 0xf59ac0], lantai: [0xf3e3d3, 0xdcc6b0], pohon: [SAKURA, SAKURA, HIJAU], bukit: [0xa9c9e8, 0xc2d6f2, 0xffffff], tinggi: 1.35, matahari: 0xfff1de, kuat: 2.4, sekitar: [0xfff2f8, 0x95a586, 2], jenis: 'pohon' },
  hutan: { langit: ['#63b7c9', '#e4f6dd'], kabut: 0xd3ecd2, rumput: [0x5cab54, 0x489447], bunga: [0xff6f61, W.putih], lantai: [0x9ccb74, 0x86b862], pohon: [HIJAU, PINUS, HIJAU], bukit: [0x5fa37e, 0x79b892, 0xb6dcc0], tinggi: 1, matahari: 0xfff4c8, kuat: 2.5, sekitar: [0xe9fbe6, 0x6c8a5c, 1.9], jenis: 'pohon' },
  senja: { langit: ['#5b62c4', '#ffb98a'], kabut: 0xf5b492, rumput: [0x7a9a58, 0x668547], bunga: [0xffb35a, 0xff8fb0], lantai: [0xc7b3b8, 0xa8929c], pohon: [JINGGA, HIJAU, MERAH], bukit: [0x8b6fa8, 0xb084ae, 0xf2b8b0], tinggi: 1.2, matahari: 0xffc48a, kuat: 2.6, sekitar: [0xffdcd2, 0x7c6a86, 1.8], jenis: 'pohon' },
};

function cemara(v: Voxel, x: number, z: number, t: number, nada: number[], salju: boolean) {
  v.kotak(x - 1, 0, z - 1, 3, 4, 3, W.kayuTua);
  for (let y = 0; y < t; y++) {
    const r = Math.max(0, Math.round((1 - y / t) * (t * 0.36)) - (y % 4 === 3 ? 1 : 0));
    for (let i = -r; i <= r; i++) for (let k = -r; k <= r; k++) if (Math.abs(i) + Math.abs(k) <= r * 1.5) v.isi(x + i, 4 + y, z + k, salju && y % 4 === 0 ? 0xffffff : nada[(i + k + y + 99) % 3]!);
  }
  v.isi(x, 4 + t, z, salju ? 0xffffff : nada[1]!);
}
function kaktus(v: Voxel, x: number, z: number, t: number) {
  const h = 0x4f9a55, g = 0x3b7f45;
  const c = (i: number, j: number) => ((i + j) % 3 ? h : g);
  v.kotak(x - 1, 0, z - 1, 3, t, 3, c).kotak(x - 6, t * 0.4 | 0, z - 1, 5, 3, 3, c).kotak(x - 6, t * 0.4 | 0, z - 1, 3, 7, 3, c).kotak(x + 2, t * 0.55 | 0, z - 1, 4, 3, 3, c).kotak(x + 4, t * 0.55 | 0, z - 1, 3, 6, 3, c).isi(x, t, z, 0xff8fb0);
}
function batuan(v: Voxel, x: number, z: number, r: number, permata: number) {
  v.bola(x, r * 0.3, z, r, r * 0.8, r * 0.8, (i, j) => ((i * 3 + j) % 5 ? 0x7d849e : 0x676e8a));
  v.kotak(x - 1, r, z + 1, 2, 4, 2, permata, true).kotak(x + 2, r - 1, z + 2, 1, 3, 1, permata, true).kotak(x - 3, r - 1, z + 2, 1, 2, 1, permata, true);
}

export type Dunia = { grup: THREE.Group; tik: (dt: number, t: number) => void };

export function dunia(tema: Tema): Dunia {
  const A = TEMA[tema];
  const grup = new THREE.Group();
  const a = acak(tema.length * 31 + tema.charCodeAt(0));
  const v = new Voxel();
  for (let x = -96; x < 96; x++) for (let z = -48; z < 40; z++) {
    if (A.air && z < -13) continue;
    const h = a();
    const rel = A.rel && z >= 18 && z <= 30;
    const lantai = Math.abs(x) < 63 - (Math.abs(z) % 3) && z > -13 && z < (A.rel ? 17 : 19);
    if (rel) v.isi(x, -1, z, h > 0.5 ? 0x9aa5c0 : 0x8b97b5);
    else if (lantai) v.isi(x, -1, z, A.air ? ((z + 60) % 4 === 0 ? A.lantai[1] : A.lantai[0]) : tema === 'hutan' ? (h > 0.7 ? A.lantai[1] : A.lantai[0]) : (x + 200) % 9 === 0 || (z + 200) % 9 === 0 ? A.lantai[1] : A.lantai[0]);
    else {
      v.isi(x, -1, z, h > 0.82 ? A.rumput[1] : A.rumput[0]);
      if (h > 0.978 && tema !== 'salju') v.isi(x, 0, z, A.rumput[1]).isi(x, 1, z, A.bunga[Math.floor(a() * A.bunga.length)]!);
      else if (h > 0.96 && tema === 'salju') v.isi(x, 0, z, 0xffffff);
    }
  }
  if (A.air) for (let x = -62; x < 63; x += 12) v.kotak(x, -5, -14, 2, 9, 2, W.kayuTua);
  if (A.rel) {
    for (let x = -96; x < 96; x += 5) v.kotak(x, 0, 19, 2, 1, 11, W.kayuTua);
    v.kotak(-96, 1, 21, 192, 1, 1, W.bajaTerang).kotak(-96, 1, 27, 192, 1, 1, W.bajaTerang);
  }
  const tempat: [number, number, number][] = [[-82, -20, 13], [-60, -34, 12], [-36, -40, 14], [-10, -42, 11], [18, -42, 13], [44, -38, 14], [66, -30, 12], [86, -18, 14], [-84, 10, 11], [84, 12, 10]];
  tempat.forEach(([x, z, t], k) => {
    const nada = A.pohon[k % A.pohon.length]!;
    if (A.air && z < -13) return;
    if (A.jenis === 'pohon') pohon(v, x, z, t, t * 0.85, k + 3, nada);
    else if (A.jenis === 'cemara') cemara(v, x, z, t * 2, nada, true);
    else if (A.jenis === 'kaktus') { if (k % 2) kaktus(v, x, z, t + 4); else v.bola(x, 1, z, 6, 4, 4, (i, j) => ((i + j) % 4 ? 0xc98a58 : 0xb0723f)); }
    else batuan(v, x, z, t * 0.7, k % 2 ? 0x6ff0dc : 0xb49bff);
  });
  if (A.air) for (const [x, z] of [[-78, -6], [80, -4], [-86, 22]] as const) {
    for (let j = 0; j < 20; j++) v.kotak(x + Math.round((j / 20) ** 2 * 5), j, z, 2, 1, 2, j % 4 ? W.kayu : W.kayuTua);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1]] as const) for (let k = 0; k < 9; k++) v.kotak(x + 5 + dx * k, 21 - Math.round((k / 5) ** 2), z + dz * k, 2, 1, 2, k % 3 ? W.daunMuda : W.daun);
  }
  const m = v.bangun(0.035, true);
  grup.add(m);

  const alas = new THREE.Mesh(new THREE.PlaneGeometry(1000, A.air ? 320 : 620), new THREE.MeshLambertMaterial({ color: A.air ? 0x3fb2e6 : A.rumput[0] }));
  alas.rotation.x = -Math.PI / 2; alas.position.set(0, A.air ? -4 : -1.3, A.air ? -120 : 0); grup.add(alas);
  if (A.air) {
    const dekat = new THREE.Mesh(new THREE.PlaneGeometry(1000, 160), new THREE.MeshLambertMaterial({ color: A.rumput[0] }));
    dekat.rotation.x = -Math.PI / 2; dekat.position.set(0, -1.3, 95); grup.add(dekat);
  }

  const b = new Voxel();
  const pk = Array.from({ length: 9 }, (_, k) => [-84 + k * 21 + a() * 8, (8 + a() * 10) * A.tinggi, 11 + a() * 8] as const);
  for (let x = -84; x < 84; x++) {
    const datar = tema === 'tambang' || tema === 'gurun';
    let t = pk.reduce((n, [c, h, r]) => Math.max(n, h * Math.min(datar ? 0.72 : 1, Math.max(0, 1.15 - Math.abs(x - c) / r))), 2 + Math.sin(x * 0.4));
    t = Math.max(1, Math.round(t));
    b.kotak(x, 0, 0, 1, t, 1, (_, y) => (datar ? A.bukit[(y >> 1) % 3]! : y > 12 * A.tinggi ? A.bukit[2] : y > 7 * A.tinggi ? A.bukit[1] : A.bukit[0]));
  }
  const bukit = b.bangun(0.02);
  bukit.scale.setScalar(4); bukit.position.set(0, -3, -190); bukit.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  grup.add(bukit);

  const awan = (A.malam ? [] : [[-105, 78, -150, 2.7], [-14, 92, -170, 2.3], [84, 74, -150, 3]]).map(([x, y, z, k], n) => {
    const w = new Voxel();
    w.kotak(0, 0, 0, 14, 2, 4, 0xffffff).kotak(2, 2, 0, 9, 2, 3, 0xffffff).kotak(4 + n, 4, 0, 4, 1, 2, 0xffffff);
    const g = w.bangun(0); g.position.set(x!, y!, z!); g.scale.setScalar(k!); g.traverse((o) => { o.castShadow = false; }); grup.add(g);
    return g;
  });
  if (A.malam) {
    const bt = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xe8eeff, fog: false }), 70);
    const m4 = new THREE.Matrix4();
    for (let k = 0; k < 70; k++) { const s = 0.5 + a() * 1.1; m4.makeScale(s, s, s).setPosition(-170 + a() * 340, 40 + a() * 90, -200); bt.setMatrixAt(k, m4); }
    const bl = new Voxel(); bl.bola(0, 0, 0, 5.4, 5.4, 1, (x, y) => ((x * 3 + y * 5) % 7 === 0 ? 0xe2d6a8 : 0xfff3c4));
    const bulan = bl.bangun(0); bulan.position.set(-88, 88, -190); bulan.scale.setScalar(2.2);
    bulan.traverse((o) => { o.castShadow = false; if (o instanceof THREE.Mesh) o.material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); });
    grup.add(bt, bulan);
  }
  return { grup, tik: (dt) => awan.forEach((g, i) => { g.position.x += dt * (1.1 + i * 0.5); if (g.position.x > 170) g.position.x = -190; }) };
}
