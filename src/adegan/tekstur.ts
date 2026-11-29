/**
 * Set tekstur PBR prosedural (dibuat di kanvas, tanpa file/unduhan): kayu, beton, ubin, logam sikat, kain.
 * Setiap fungsi mengembalikan { map, normalMap, roughnessMap, normalScale } — sebarkan langsung ke material:
 *   <meshStandardMaterial {...teksturKayu('#a0714f')} roughness={0.7} />
 * Normal map diturunkan dari peta tinggi (Sobel), roughness map dari variasi permukaan yang sama,
 * sehingga serat, pori, dan nat benar-benar menangkap cahaya HDRI. Dicache per jenis+warna+ulang.
 */
import * as THREE from 'three';

export type SetPBR = {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  normalScale: THREE.Vector2;
};

const cache = new Map<string, SetPBR>();

function acak(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/** Noise nilai multi-oktaf yang bisa di-tile (untuk pori beton, serat kain, dsb). */
function fbm(n: number, seed: number, oktaf = 5, dasar = 4) {
  const r = acak(seed);
  const hasil = new Float32Array(n * n);
  let amp = 1, total = 0;
  for (let o = 0; o < oktaf; o++) {
    const g = dasar << o;
    const kisi = new Float32Array(g * g).map(() => r());
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const fx = (x / n) * g, fy = (y / n) * g;
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const tx = fx - x0, ty = fy - y0;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const a = kisi[(y0 % g) * g + (x0 % g)], b = kisi[(y0 % g) * g + ((x0 + 1) % g)];
      const c = kisi[((y0 + 1) % g) * g + (x0 % g)], d = kisi[((y0 + 1) % g) * g + ((x0 + 1) % g)];
      hasil[y * n + x] += (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy) * amp;
    }
    total += amp; amp *= 0.5;
  }
  for (let i = 0; i < hasil.length; i++) hasil[i] /= total;
  return hasil;
}

function kanvas(n: number) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  return c;
}

function jadiTekstur(c: HTMLCanvasElement, ulang: [number, number], warna: boolean) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...ulang);
  t.anisotropy = 8;
  t.colorSpace = warna ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

/** Normal map tangent-space dari peta tinggi 0..1 (Sobel, tile-able). */
function normalDari(tinggi: Float32Array, n: number, kuat: number) {
  const c = kanvas(n);
  const g = c.getContext('2d')!;
  const img = g.createImageData(n, n);
  const h = (x: number, y: number) => tinggi[((y + n) % n) * n + ((x + n) % n)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = (h(x + 1, y - 1) + 2 * h(x + 1, y) + h(x + 1, y + 1)) - (h(x - 1, y - 1) + 2 * h(x - 1, y) + h(x - 1, y + 1));
    const dy = (h(x - 1, y + 1) + 2 * h(x, y + 1) + h(x + 1, y + 1)) - (h(x - 1, y - 1) + 2 * h(x, y - 1) + h(x + 1, y - 1));
    let nx = -dx * kuat, ny = dy * kuat, nz = 1;
    const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    const i = (y * n + x) * 4;
    img.data[i] = (nx * 0.5 + 0.5) * 255; img.data[i + 1] = (ny * 0.5 + 0.5) * 255; img.data[i + 2] = (nz * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

/** Roughness map (kanal hijau dipakai three.js); nilai 0..1 dikalikan dengan prop `roughness` material. */
function kasarDari(nilai: Float32Array, n: number) {
  const c = kanvas(n);
  const g = c.getContext('2d')!;
  const img = g.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = Math.max(0, Math.min(1, nilai[i])) * 255; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0);
  return c;
}

/** Bangun set PBR: `isi` mengisi albedo (RGB 0..1), tinggi (0..1), dan kekasaran (0..1) per piksel. */
function buatSet(kunci: string, n: number, ulang: [number, number], kuatNormal: number, skalaNormal: number,
  isi: (albedo: Float32Array, tinggi: Float32Array, kasar: Float32Array) => void): SetPBR {
  const k = `${kunci}|${ulang}`;
  const ada = cache.get(k);
  if (ada) return ada;
  const albedo = new Float32Array(n * n * 3), tinggi = new Float32Array(n * n), kasar = new Float32Array(n * n).fill(1);
  isi(albedo, tinggi, kasar);
  const c = kanvas(n);
  const g = c.getContext('2d')!;
  const img = g.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    img.data[i * 4] = Math.min(255, albedo[i * 3] * 255); img.data[i * 4 + 1] = Math.min(255, albedo[i * 3 + 1] * 255);
    img.data[i * 4 + 2] = Math.min(255, albedo[i * 3 + 2] * 255); img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const set: SetPBR = {
    map: jadiTekstur(c, ulang, true),
    normalMap: jadiTekstur(normalDari(tinggi, n, kuatNormal), ulang, false),
    roughnessMap: jadiTekstur(kasarDari(kasar, n), ulang, false),
    normalScale: new THREE.Vector2(skalaNormal, skalaNormal),
  };
  cache.set(k, set);
  return set;
}

// gunakan nilai sRGB kanvas (bukan linear) agar warna yang ditulis tetap sama dengan warna tema
const srgb = (hex: string) => { const c = new THREE.Color(hex).convertLinearToSRGB(); return [c.r, c.g, c.b] as const; };

/** Kayu papan: serat memanjang bergelombang, mata kayu, sambungan papan beralur. */
export function teksturKayu(dasar = '#a0714f', ulang: [number, number] = [2, 1]) {
  const n = 512;
  return buatSet(`kayu${dasar}`, n, ulang, 2.2, 0.55, (alb, tin, kas) => {
    const [cr, cg, cb] = srgb(dasar);
    const r = acak(7);
    const halus = fbm(n, 11, 4, 2);
    const mata = Array.from({ length: 7 }, () => ({ x: r() * n, y: r() * n, s: 0.6 + r() * 0.8 }));
    const papan = n / 4;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x;
      const idx = Math.floor(x / papan);
      let lengkung = 0;
      for (const m of mata) { const dx = (x - m.x) / (40 * m.s), dy = (y - m.y) / (10 * m.s); lengkung += Math.exp(-(dx * dx + dy * dy)) * 14; }
      const serat = Math.sin((y + lengkung + idx * 37) * 0.22 + Math.sin(x * 0.012 + idx) * 3 + halus[i] * 6);
      const cincin = 0.5 + 0.5 * serat;
      const nada = 0.78 + cincin * 0.16 + (halus[i] - 0.5) * 0.18 + (idx % 2 ? 0.04 : -0.02);
      const tepi = Math.min(x % papan, papan - (x % papan));
      const alur = tepi < 2 ? 0.25 : 1;
      alb[i * 3] = cr * nada * alur; alb[i * 3 + 1] = cg * nada * alur; alb[i * 3 + 2] = cb * nada * alur;
      tin[i] = cincin * 0.35 + halus[i] * 0.25 + (tepi < 2 ? -0.6 : 0);
      kas[i] = 0.72 + (1 - cincin) * 0.22 + (tepi < 2 ? 0.06 : 0);
    }
  });
}

/** Beton/semen: pori multi-oktaf, bercak, lubang udara kecil. */
export function teksturBeton(dasar = '#c9ccd2', ulang: [number, number] = [3, 3]) {
  const n = 512;
  return buatSet(`beton${dasar}`, n, ulang, 3.2, 0.45, (alb, tin, kas) => {
    const [cr, cg, cb] = srgb(dasar);
    const r = acak(13);
    const kasarNoise = fbm(n, 17, 6, 4), bercak = fbm(n, 23, 3, 2);
    for (let i = 0; i < n * n; i++) {
      const pori = r() < 0.006 ? -0.5 : 0;
      const v = 0.86 + (kasarNoise[i] - 0.5) * 0.22 + (bercak[i] - 0.5) * 0.16 + pori * 0.4 + (r() - 0.5) * 0.04;
      alb[i * 3] = cr * v; alb[i * 3 + 1] = cg * v; alb[i * 3 + 2] = cb * v;
      tin[i] = kasarNoise[i] * 0.6 + pori;
      kas[i] = 0.82 + (bercak[i] - 0.5) * 0.3;
    }
  });
}

/** Pasangan batu benteng: blok berselang-seling dengan nat dalam, tiap blok bernada & berpori berbeda. */
export function teksturBatu(dasar = '#8d929b', ulang: [number, number] = [2, 1]) {
  const n = 512;
  return buatSet(`batu${dasar}`, n, ulang, 3.6, 0.85, (alb, tin, kas) => {
    const [cr, cg, cb] = srgb(dasar);
    const r = acak(97);
    const pori = fbm(n, 101, 6, 4), bercak = fbm(n, 103, 3, 2);
    const barisN = 4, kolomN = 3, tb = n / barisN, lb = n / kolomN;
    const nada = Array.from({ length: barisN * kolomN * 2 }, () => 0.78 + r() * 0.3);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x;
      const br = Math.floor(y / tb);
      const geser = (br % 2) * lb / 2;
      const xx = (x + geser) % n;
      const kl = Math.floor(xx / lb);
      const dx = Math.min(xx % lb, lb - (xx % lb)), dy = Math.min(y % tb, tb - (y % tb));
      const d = Math.min(dx, dy);
      const nat = d < 4;
      const tepi = Math.min(1, Math.max(0, (d - 4) / 10)); // bevel blok
      const v = nat ? 0.55 + (pori[i] - 0.5) * 0.2 : nada[br * kolomN + kl]! * (0.9 + (pori[i] - 0.5) * 0.25 + (bercak[i] - 0.5) * 0.2);
      alb[i * 3] = cr * v; alb[i * 3 + 1] = cg * v; alb[i * 3 + 2] = cb * v * 1.02;
      tin[i] = nat ? 0 : 0.35 + tepi * 0.4 + pori[i] * 0.25;
      kas[i] = nat ? 1 : 0.78 + (bercak[i] - 0.5) * 0.25;
    }
  });
}

/** Ubin keramik mengilap dengan nat cekung (nat kasar, keramik licin). */
export function teksturUbin(dasar = '#e7e9ee', nat = '#c4c9d2', ulang: [number, number] = [6, 6]) {
  const n = 256;
  return buatSet(`ubin${dasar}${nat}`, n, ulang, 4, 0.6, (alb, tin, kas) => {
    const [cr, cg, cb] = srgb(dasar), [nr, ng, nb] = srgb(nat);
    const noise = fbm(n, 31, 4, 4);
    const lebarNat = 5;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x;
      const d = Math.min(x, n - 1 - x, y, n - 1 - y);
      const diNat = d < lebarNat / 2;
      const bevel = Math.min(1, (d - lebarNat / 2) / 4);
      if (diNat) {
        const v = 0.9 + (noise[i] - 0.5) * 0.25;
        alb[i * 3] = nr * v; alb[i * 3 + 1] = ng * v; alb[i * 3 + 2] = nb * v;
        tin[i] = 0; kas[i] = 1;
      } else {
        const v = 0.96 + (noise[i] - 0.5) * 0.06;
        alb[i * 3] = cr * v; alb[i * 3 + 1] = cg * v; alb[i * 3 + 2] = cb * v;
        tin[i] = 0.6 + bevel * 0.4 + (noise[i] - 0.5) * 0.02;
        kas[i] = 0.35 + (noise[i] - 0.5) * 0.15;
      }
    }
  });
}

/** Logam sikat: goresan horizontal anisotropik halus. */
export function teksturSikat(dasar = '#c7ccd6', ulang: [number, number] = [1, 1]) {
  const n = 256;
  return buatSet(`sikat${dasar}`, n, ulang, 1.2, 0.25, (alb, tin, kas) => {
    const [cr, cg, cb] = srgb(dasar);
    const r = acak(41);
    const baris = new Float32Array(n).map(() => r());
    const noise = fbm(n, 43, 3, 2);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x;
      const gores = baris[y] * 0.7 + baris[(y + 1) % n] * 0.3;
      const v = 0.92 + (gores - 0.5) * 0.12 + (noise[i] - 0.5) * 0.05;
      alb[i * 3] = cr * v; alb[i * 3 + 1] = cg * v; alb[i * 3 + 2] = cb * v;
      tin[i] = gores;
      kas[i] = 0.75 + (gores - 0.5) * 0.4 + (noise[i] - 0.5) * 0.2;
    }
  });
}

/** Kain tenun (baju, celemek, kain meja): anyaman silang + serat halus. */
export function teksturKain(dasar = '#64748b', ulang: [number, number] = [6, 6]) {
  const n = 128;
  return buatSet(`kain${dasar}`, n, ulang, 2.4, 0.5, (alb, tin, kas) => {
    const [cr, cg, cb] = srgb(dasar);
    const serat = fbm(n, 59, 3, 8);
    const p = 8;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x;
      const lusi = Math.sin((x % p) / p * Math.PI), pakan = Math.sin((y % p) / p * Math.PI);
      const atas = ((Math.floor(x / p) + Math.floor(y / p)) % 2) ? lusi : pakan;
      const v = 0.86 + atas * 0.12 + (serat[i] - 0.5) * 0.12;
      alb[i * 3] = cr * v; alb[i * 3 + 1] = cg * v; alb[i * 3 + 2] = cb * v;
      tin[i] = atas * 0.8 + serat[i] * 0.2;
      kas[i] = 0.9 + (1 - atas) * 0.1;
    }
  });
}

/** Kulit: variasi pori sangat halus (normal lemah), kekasaran sedikit bervariasi. */
export function teksturKulit(dasar = '#d6a77a') {
  const n = 128;
  return buatSet(`kulit${dasar}`, n, [2, 2], 1.4, 0.18, (alb, tin, kas) => {
    const [cr, cg, cb] = srgb(dasar);
    const pori = fbm(n, 67, 5, 8), bercak = fbm(n, 71, 2, 2);
    for (let i = 0; i < n * n; i++) {
      const v = 0.97 + (bercak[i] - 0.5) * 0.08;
      alb[i * 3] = cr * v * 1.01; alb[i * 3 + 1] = cg * v; alb[i * 3 + 2] = cb * v;
      tin[i] = pori[i];
      kas[i] = 0.55 + (pori[i] - 0.5) * 0.25;
    }
  });
}

/** Air/riak: hanya normal map berlapis (untuk laut & banjir) — map polos. */
export function teksturRiak(ulang: [number, number] = [4, 4]) {
  const n = 256;
  return buatSet('riak', n, ulang, 2.6, 0.35, (alb, tin, kas) => {
    const a = fbm(n, 83, 5, 3);
    for (let i = 0; i < n * n; i++) { alb[i * 3] = alb[i * 3 + 1] = alb[i * 3 + 2] = 1; tin[i] = a[i]; kas[i] = 0.25 + a[i] * 0.2; }
  });
}

/** Kompatibilitas: peta kekasaran saja. */
export function petaKasar(ulang: [number, number] = [3, 3]) {
  return teksturBeton('#808080', ulang).roughnessMap;
}

