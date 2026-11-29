/**
 * Tekstur prosedural (dibuat di kanvas, tanpa file/unduhan): kayu, beton, aspal, logam sikat.
 * Dicache per jenis+warna agar tidak dibuat ulang setiap render.
 */
import * as THREE from 'three';

const cache = new Map<string, THREE.CanvasTexture>();

function acak(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function buat(kunci: string, ukuran: number, gambar: (g: CanvasRenderingContext2D, n: number) => void, ulang: [number, number] = [1, 1], warna = true) {
  const ada = cache.get(kunci);
  if (ada) return ada;
  const c = document.createElement('canvas');
  c.width = c.height = ukuran;
  gambar(c.getContext('2d')!, ukuran);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...ulang);
  t.anisotropy = 8;
  if (warna) t.colorSpace = THREE.SRGBColorSpace;
  cache.set(kunci, t);
  return t;
}

/** Serat kayu: garis memanjang bergelombang dengan variasi nada. */
export function teksturKayu(dasar = '#a0714f', ulang: [number, number] = [2, 1]) {
  return buat(`kayu${dasar}${ulang}`, 512, (g, n) => {
    const r = acak(7);
    const c = new THREE.Color(dasar);
    g.fillStyle = dasar; g.fillRect(0, 0, n, n);
    for (let y = 0; y < n; y += 2) {
      const gelap = 0.82 + Math.sin(y * 0.09 + Math.sin(y * 0.013) * 6) * 0.1 + r() * 0.06;
      g.fillStyle = `rgb(${(c.r * 255 * gelap) | 0},${(c.g * 255 * gelap) | 0},${(c.b * 255 * gelap) | 0})`;
      g.fillRect(0, y, n, 2);
    }
    for (let i = 0; i < 6; i++) { // mata kayu
      const x = r() * n, y = r() * n;
      for (let k = 6; k > 0; k--) { g.strokeStyle = `rgba(60,35,20,${0.06 * k})`; g.beginPath(); g.ellipse(x, y, 18 + k * 7, 4 + k * 2, 0, 0, Math.PI * 2); g.stroke(); }
    }
    for (let x = 0; x < n; x += n / 4) { g.fillStyle = 'rgba(40,25,15,0.35)'; g.fillRect(x, 0, 2, n); } // sambungan papan
  }, ulang);
}

/** Beton/semen: noise halus + bintik. */
export function teksturBeton(dasar = '#c9ccd2', ulang: [number, number] = [3, 3]) {
  return buat(`beton${dasar}${ulang}`, 256, (g, n) => {
    const r = acak(13);
    const c = new THREE.Color(dasar);
    const img = g.createImageData(n, n);
    for (let i = 0; i < n * n; i++) {
      const v = 0.9 + r() * 0.14 - (r() < 0.01 ? 0.25 : 0);
      img.data[i * 4] = c.r * 255 * v; img.data[i * 4 + 1] = c.g * 255 * v; img.data[i * 4 + 2] = c.b * 255 * v; img.data[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }, ulang);
}

/** Peta kekasaran (grayscale) untuk variasi kilap permukaan. */
export function petaKasar(ulang: [number, number] = [3, 3]) {
  return buat(`kasar${ulang}`, 256, (g, n) => {
    const r = acak(29);
    const img = g.createImageData(n, n);
    for (let i = 0; i < n * n; i++) { const v = 150 + r() * 90; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
    g.putImageData(img, 0, 0);
  }, ulang, false);
}

/** Logam sikat: garis horizontal halus. */
export function teksturSikat(dasar = '#c7ccd6') {
  return buat(`sikat${dasar}`, 256, (g, n) => {
    const r = acak(41);
    g.fillStyle = dasar; g.fillRect(0, 0, n, n);
    for (let y = 0; y < n; y++) { g.fillStyle = `rgba(255,255,255,${r() * 0.12})`; g.fillRect(0, y, n, 1); g.fillStyle = `rgba(0,0,0,${r() * 0.06})`; g.fillRect(0, y, n, 1); }
  });
}

/** Ubin lantai dengan nat. */
export function teksturUbin(dasar = '#e7e9ee', nat = '#c4c9d2', ulang: [number, number] = [6, 6]) {
  return buat(`ubin${dasar}${nat}${ulang}`, 256, (g, n) => {
    const r = acak(53);
    g.fillStyle = nat; g.fillRect(0, 0, n, n);
    const c = new THREE.Color(dasar);
    const v = 0.95 + r() * 0.05;
    g.fillStyle = `rgb(${(c.r * 255 * v) | 0},${(c.g * 255 * v) | 0},${(c.b * 255 * v) | 0})`;
    g.fillRect(3, 3, n - 6, n - 6);
  }, ulang);
}
