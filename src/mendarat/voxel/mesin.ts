import * as THREE from 'three';

const SISI: { n: [number, number, number]; u: [number, number, number]; v: [number, number, number] }[] = [
  { n: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] },
  { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
  { n: [0, 1, 0], u: [0, 0, 1], v: [1, 0, 0] },
  { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
  { n: [0, 0, -1], u: [0, 1, 0], v: [1, 0, 0] },
];
const GELAP = [0.52, 0.7, 0.86, 1];
const kunci = (x: number, y: number, z: number) => ((x + 512) * 1024 + (y + 512)) * 1024 + (z + 512);

export const acak = (benih: number) => {
  let s = benih >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};

type Sel = { x: number; y: number; z: number; warna: number; nyala: boolean };

export class Voxel {
  sel = new Map<number, Sel>();
  isi(x: number, y: number, z: number, warna: number, nyala = false) {
    this.sel.set(kunci(x, y, z), { x, y, z, warna, nyala });
    return this;
  }
  hapus(x: number, y: number, z: number) { this.sel.delete(kunci(x, y, z)); return this; }
  ada(x: number, y: number, z: number) { return this.sel.has(kunci(x, y, z)); }
  kotak(x: number, y: number, z: number, l: number, t: number, d: number, warna: number | ((x: number, y: number, z: number) => number), nyala = false) {
    for (let i = x; i < x + l; i++) for (let j = y; j < y + t; j++) for (let k = z; k < z + d; k++) this.isi(i, j, k, typeof warna === 'number' ? warna : warna(i, j, k), nyala);
    return this;
  }
  lubang(x: number, y: number, z: number, l: number, t: number, d: number) {
    for (let i = x; i < x + l; i++) for (let j = y; j < y + t; j++) for (let k = z; k < z + d; k++) this.hapus(i, j, k);
    return this;
  }
  bola(cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, warna: number | ((x: number, y: number, z: number) => number)) {
    for (let i = Math.floor(cx - rx); i <= cx + rx; i++) for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let k = Math.floor(cz - rz); k <= cz + rz; k++) {
      if (((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 + ((k - cz) / rz) ** 2 <= 1) this.isi(i, j, k, typeof warna === 'number' ? warna : warna(i, j, k));
    }
    return this;
  }
  gambar(pola: string[], x: number, y: number, z: number, peta: Record<string, number>, arah: 'z' | 'x' = 'z', nyala = false) {
    pola.forEach((baris, r) => [...baris].forEach((h, c) => {
      if (peta[h] === undefined) return;
      const j = y + pola.length - 1 - r;
      if (arah === 'z') this.isi(x + c, j, z, peta[h], nyala); else this.isi(x, j, z - c, peta[h], nyala);
    }));
    return this;
  }
  bangun(goyang = 0.05, tanpaAlas = false) {
    const g = new THREE.Group();
    for (const nyala of [false, true]) {
      const pos: number[] = [], nor: number[] = [], kol: number[] = [], idx: number[] = [];
      const c = new THREE.Color();
      for (const s of this.sel.values()) {
        if (s.nyala !== nyala) continue;
        const h = Math.sin(s.x * 12.9898 + s.y * 78.233 + s.z * 37.719) * 43758.5453;
        const variasi = nyala ? 1 : 1 + (h - Math.floor(h) - 0.5) * 2 * goyang;
        c.setHex(s.warna);
        for (const { n, u, v } of SISI) {
          if (this.ada(s.x + n[0], s.y + n[1], s.z + n[2]) || (tanpaAlas && n[1] < 0 && s.y < 1)) continue;
          const awal = pos.length / 3;
          const ao: number[] = [];
          for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            pos.push(s.x + 0.5 + (n[0] + u[0] * a + v[0] * b) / 2, s.y + 0.5 + (n[1] + u[1] * a + v[1] * b) / 2, s.z + 0.5 + (n[2] + u[2] * a + v[2] * b) / 2);
            nor.push(...n);
            const px = s.x + n[0], py = s.y + n[1], pz = s.z + n[2];
            const s1 = this.ada(px + u[0] * a, py + u[1] * a, pz + u[2] * a) ? 1 : 0;
            const s2 = this.ada(px + v[0] * b, py + v[1] * b, pz + v[2] * b) ? 1 : 0;
            const sd = this.ada(px + u[0] * a + v[0] * b, py + u[1] * a + v[1] * b, pz + u[2] * a + v[2] * b) ? 1 : 0;
            const tingkat = s1 && s2 ? 0 : 3 - s1 - s2 - sd;
            ao.push(tingkat);
            const f = (nyala ? 1 : GELAP[tingkat]) * variasi;
            kol.push(c.r * f, c.g * f, c.b * f);
          }
          if (ao[0] + ao[2] > ao[1] + ao[3]) idx.push(awal, awal + 1, awal + 2, awal, awal + 2, awal + 3);
          else idx.push(awal + 1, awal + 2, awal + 3, awal + 1, awal + 3, awal);
        }
      }
      if (!idx.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(kol, 3));
      geo.setIndex(idx);
      const m = new THREE.Mesh(geo, nyala ? new THREE.MeshBasicMaterial({ vertexColors: true }) : new THREE.MeshLambertMaterial({ vertexColors: true }));
      m.castShadow = !nyala; m.receiveShadow = !nyala;
      g.add(m);
    }
    return g;
  }
}
