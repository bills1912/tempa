import * as THREE from 'three';
import { Voxel } from '../../mendarat/voxel/mesin';
import { W, baraBadan, baraLengan, pakCek, tempaan } from '../../mendarat/voxel/model';
import type { Mood, Siapa } from '../Karakter';

export type Tipe = 'str' | 'int' | 'float' | 'bool' | 'op' | 'teks' | 'emas' | 'merah' | 'abu' | 'khusus';
export const WARNA: Record<Tipe, [number, number, number]> = {
  str: [0x16ab8f, 0x0c7f70, 0x5fdcc4], int: [0xffb928, 0xd98f12, 0xffe48a], float: [0xff6f2c, 0xcf4a14, 0xffa877], bool: [0x8d6bf0, 0x6545c4, 0xc3b0ff],
  op: [0x2c5cf0, 0x1f43bf, 0x7f9fff], teks: [0xe9edf8, 0xb4c0e2, 0xffffff], emas: [0xffcf3f, 0xc98a0a, 0xfff2a8], merah: [0xe8413c, 0xb52a2c, 0xff8a80], abu: [0x98a1ba, 0x747d99, 0xc6cde0], khusus: [0xffcf3f, 0xd98f12, 0xfff2a8],
};
const TINTA_GELAP = new Set<Tipe>(['int', 'teks', 'emas', 'khusus']);
export const FON = "'Google Sans Code Variable', 'JetBrains Mono Variable', ui-monospace, monospace";

let ukurCtx: CanvasRenderingContext2D | null = null;
export function lebarTeks(teks: string, tinggi: number) {
  ukurCtx ??= document.createElement('canvas').getContext('2d')!;
  ukurCtx.font = `700 100px ${FON}`;
  return (ukurCtx.measureText(teks).width / 100) * tinggi;
}
export function papanTeks(teks: string, tinggi: number, warna: string, maks = 999) {
  const px = 112;
  const w = Math.ceil(lebarTeks(teks, px)) + 12, h = Math.ceil(px * 1.36);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  g.font = `700 ${px}px ${FON}`; g.fillStyle = warna; g.textBaseline = 'middle'; g.textAlign = 'center';
  g.fillText(teks, w / 2, h / 2 + px * 0.03);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const k = Math.min(1, maks / ((w / px) * tinggi));
  return new THREE.Mesh(new THREE.PlaneGeometry((w / px) * tinggi * k, (h / px) * tinggi * k), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
}

/** Balok nilai: bentuk berbeda per type supaya terbaca tanpa mengandalkan warna saja. */
export function balok(teks: string, tipe: Tipe, o: { t?: number; huruf?: number; min?: number } = {}) {
  const t = o.t ?? 11, huruf = o.huruf ?? 6, d = Math.max(6, t - 2);
  const l = Math.max(o.min ?? t, Math.ceil(lebarTeks(teks, huruf)) + 4);
  const x0 = -Math.floor(l / 2);
  const [w, g, c] = WARNA[tipe];
  const v = new Voxel();
  v.kotak(x0, 0, 0, l, t, d, (x, y) => (y === 0 || x === x0 + l - 1 ? g : y === t - 1 ? c : w));
  if (tipe === 'str') { for (const x of [x0, x0 + l - 1]) for (const y of [0, t - 1]) for (let z = 0; z < d; z++) v.hapus(x, y, z); v.kotak(x0 + 1, t, 2, l - 2, 1, 1, c).kotak(x0 + 1, t, d - 3, l - 2, 1, 1, c); }
  if (tipe === 'int') for (let x = x0 + 2; x < x0 + l - 2; x += 5) v.kotak(x, t, 2, 3, 1, d - 4, c);
  if (tipe === 'float') for (let x = x0; x < x0 + l; x++) { const n = Math.round(1 + Math.sin(x * 0.9)); if (n) v.kotak(x, t, 1, 1, n, d - 2, n > 1 ? c : w); }
  if (tipe === 'bool') v.kotak(x0 + 2, t, 2, l - 4, 1, d - 4, c).kotak(x0 + 4, t + 1, 3, Math.max(1, l - 8), 1, Math.max(1, d - 6), c);
  const m = v.bangun(0.03);
  const p = papanTeks(teks, huruf, TINTA_GELAP.has(tipe) ? '#1a2045' : '#ffffff', l - 1.5);
  p.position.set(x0 + l / 2, t / 2 + (tipe === 'str' ? 0.2 : 0), d + 0.08);
  m.add(p);
  m.position.set(-(x0 + l / 2), 0, -d / 2);
  const r = new THREE.Group(); r.add(m); r.userData.tinggi = t + 2; r.userData.lebar = l;
  return r;
}

type Wajah = Record<Mood, THREE.Object3D>;
const MOOD: Mood[] = ['senang', 'mikir', 'kaget', 'sedih', 'bangga', 'jelas'];
const T = W.tinta, P = W.putih;
const RUPA: Record<Mood, string[]> = {
  senang: ['.PT...PT.', '.TT...TT.', '.TT...TT.', '.........', '..T...T..', '...TTT...', '.........'],
  mikir: ['TTT......', '.....TTT.', '.TP...TP.', '.TT...TT.', '.........', '...TTT...', '.........'],
  kaget: ['PPP...PPP', 'PTP...PTP', 'PPP...PPP', '.........', '...TTT...', '...TMT...', '...TTT...'],
  sedih: ['..T...T..', '.T.....T.', '.PT...PT.', '.TT...TT.', '...TTT...', '..T...T..', '.B.......'],
  bangga: ['.T.....T.', 'T.T...T.T', '.........', '..TTTTT..', '..TMMMT..', '...TMT...', '.........'],
  jelas: ['.PT......', '.TT...TTT', '.TT......', '.........', '..T...T..', '...TTTT..', '.........'],
};
const PETA = { T, P, M: 0xff5a6e, B: 0x6cc8ff };
const BUKA = [['.........', '..TTTTT..', '...TTT...'], ['..TTTTT..', '..TMMMT..', '...TTT...'], ['..TTTTT..', '..TMMMT..', '..TMMMT..', '...TTT...']];
function wajah(x: number, y: number, z: number): THREE.Group & { userData: { ganti: (m: Mood) => void; mulut: (n: number) => void } } {
  const g = new THREE.Group();
  const mata = {} as Wajah, bibir = {} as Wajah;
  const buat = (pola: string[], dy: number) => { const v = new Voxel(); v.gambar(pola, x, y + dy, z, PETA, 'z', true); const o = v.bangun(0); o.visible = false; g.add(o); return o; };
  for (const m of MOOD) { const b = m === 'bangga' ? 3 : 4; mata[m] = buat(RUPA[m].slice(0, b), 7 - b); bibir[m] = buat(RUPA[m].slice(b), 0); }
  const buka = BUKA.map((p) => buat(p, p.length > 3 ? -1 : 0));
  let kini: Mood = 'senang', n = 0;
  const pasang = () => { MOOD.forEach((m) => { mata[m].visible = m === kini; bibir[m].visible = m === kini && n === 0; }); buka.forEach((o, i) => { o.visible = n === i + 1; }); };
  pasang();
  g.userData.ganti = (m: Mood) => { kini = m; pasang(); };
  g.userData.mulut = (v: number) => { if (v !== n) { n = v; pasang(); } };
  return g as never;
}

export type Tokoh = THREE.Group & { userData: { tinggi: number; mood: (m: Mood) => void; mulut: (n: number) => void; tik: (t: number, sejak: number, d: Record<string, unknown>) => void } };
const denyut = (u: number) => (u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0);

/** Gerak tubuh bersama: napas, lompat girang, kaget, miring berpikir, lesu. */
function gerakTubuh(g: THREE.Object3D, m: Mood, t: number, s: number, fase: number) {
  const napas = Math.sin(t * 2.6 + fase) * 0.018;
  let y = 0, sy = 1 + napas, rz = 0, ry = 0;
  if (m === 'bangga') { const u = (s * 1.7) % 1, n = s < 2.6 ? 1 : 0; y = n * denyut(u) * 6; sy += n * (u < 0.12 || u > 0.92 ? -0.1 : 0.05); ry = n * Math.sin(s * 5) * 0.12; }
  if (m === 'kaget') { y = denyut(s / 0.45) * 5; rz = s < 1.1 ? Math.sin(s * 42) * 0.03 * (1.1 - s) : 0; }
  if (m === 'mikir') { rz = 0.07 + Math.sin(t * 1.3 + fase) * 0.04; ry = Math.sin(t * 0.8 + fase) * 0.25; }
  if (m === 'sedih') { sy -= 0.07; rz = Math.sin(t * 1.1) * 0.02; }
  if (m === 'jelas') { ry = Math.sin(t * 1.5) * 0.18; y = Math.abs(Math.sin(t * 2.2)) * 0.8; }
  g.position.y = y; g.scale.set(1 - (sy - 1) * 0.5, sy, 1 - (sy - 1) * 0.5); g.rotation.set(0, ry, rz);
}
function jadiTokoh(badan: THREE.Object3D, muka: THREE.Group, tinggi: number, fase: number, lain?: (t: number, s: number, m: Mood, d: Record<string, unknown>) => void): Tokoh {
  const luar = new THREE.Group(), dalam = new THREE.Group();
  dalam.add(badan, muka); luar.add(dalam);
  let m: Mood = 'senang', ucap = 0, halusUcap = 0;
  Object.assign(luar.userData, { dalam, tinggi, mood: (n: Mood) => { m = n; muka.userData.ganti(n); }, mulut: (n: number) => { ucap = n; muka.userData.mulut?.(n); }, tik: (t: number, s: number, d: Record<string, unknown>) => {
    gerakTubuh(dalam, m, t, s, fase);
    halusUcap += (ucap - halusUcap) * 0.35; dalam.scale.y *= 1 + halusUcap * 0.012; dalam.rotation.x = halusUcap * 0.018;
    muka.scale.y = m !== 'bangga' && (t + fase) % 3.7 < 0.12 ? 0.2 : 1;
    muka.position.y = (1 - muka.scale.y) * (tinggi * 0.6);
    lain?.(t, s, m, d);
  } });
  return luar as never;
}

export function sisik() {
  const v = new Voxel();
  const h = 0x23b79a, g = 0x128570, c = 0x9af0d8;
  const belang = (x: number, _y: number, z: number) => ((x + z + 40) % 6 < 2 ? g : h);
  const cincin = (y: number, r: number, t: number) => { for (let j = 0; j < t; j++) for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (x * x + z * z <= r * r + r * 0.6 - (j === t - 1 ? r : 0)) v.isi(x, y + j, z, z > r - 2 && Math.abs(x) < 3 ? c : belang(x, 0, z)); };
  cincin(0, 7, 3); cincin(3, 5, 3);
  v.kotak(-2, 6, -2, 5, 4, 4, (x, _, z) => (z === 1 && Math.abs(x) < 2 ? c : h));
  v.kotak(-3, 8, -3, 7, 2, 6, W.bara).kotak(-3, 8, -3, 7, 1, 6, W.baraTua).kotak(2, 4, 3, 2, 5, 1, W.bara).kotak(2, 4, 3, 2, 1, 1, W.kuning);
  v.kotak(-5, 10, -4, 11, 9, 8, (_, y) => (y < 12 ? c : y > 17 ? 0x3fd4b4 : h));
  for (const x of [-5, 5]) for (const z of [-4, 3]) for (let y = 10; y < 19; y++) v.hapus(x, y, z);
  for (const x of [-5, 5]) for (let z = -4; z < 4; z++) v.hapus(x, 18, z);
  v.kotak(-2, 19, -2, 5, 1, 4, g).kotak(8, 0, -2, 4, 2, 2, h).kotak(12, 0, -2, 2, 3, 2, g);
  const lidah = new Voxel(); lidah.kotak(0, 0, 0, 1, 1, 3, W.merah).isi(-1, 0, 3, W.merah).isi(1, 0, 3, W.merah);
  const b = new THREE.Group(), l = lidah.bangun(0); l.position.set(0, 10.6, 4); b.add(v.bangun(), l);
  return jadiTokoh(b, wajah(-4, 11, 4), 22, 0.4, (t, _s, m) => { const u = (t * 0.6) % 1; l.scale.z = m === 'senang' && u < 0.18 ? denyut(u / 0.18) : 0.001; });
}

export function cek() {
  const b = pakCek(true).bangun();
  const g = new THREE.Group();
  const pupil = (dx: number, dy: number, alis: string) => {
    const v = new Voxel();
    for (const x of [-3, 2]) { v.kotak(x + dx, 9 + dy, 4, 2, 2, 1, T, true).isi(x + dx, 10 + dy, 4, P, true); }
    if (alis === 'turun') v.kotak(-4, 11, 4, 3, 1, 1, T, true).isi(-1, 10, 4, T, true).kotak(2, 11, 4, 3, 1, 1, T, true).isi(1, 10, 4, T, true);
    if (alis === 'naik') v.kotak(-4, 12, 5, 3, 1, 1, T, true).kotak(2, 12, 5, 3, 1, 1, T, true);
    if (alis === 'tutup') v.kotak(-4, 8, 4, 4, 3, 1, W.kuning, true).kotak(-4, 10, 5, 4, 1, 1, T, true).kotak(1, 10, 5, 4, 1, 1, T, true);
    return v.bangun(0);
  };
  const w: Wajah = { senang: pupil(0, 0, ''), mikir: pupil(1, 0, ''), kaget: pupil(0, -1, 'naik'), sedih: pupil(0, -1, ''), bangga: pupil(0, 0, 'naik'), jelas: pupil(0, 0, '') };
  const marah = pupil(0, -1, 'turun'); marah.visible = false; g.add(marah);
  for (const m of MOOD) { w[m].visible = m === 'senang'; g.add(w[m]); }
  const pv = new Voxel(); pv.kotak(0, 6, 4, 1, 1, 1, W.baraTua); const paruh = pv.bangun(0), lv = new Voxel(); lv.kotak(0, 6, 4, 1, 1, 1, 0x7a1f1f); const rongga = lv.bangun(0); rongga.scale.z = 0.98; paruh.visible = rongga.visible = false; g.add(paruh, rongga);
  g.userData.mulut = (n: number) => { paruh.visible = n > 0; rongga.visible = n > 1; paruh.position.y = n > 1 ? -(n - 1) * 0.7 : 0; };
  let tolak = false;
  g.userData.ganti = (n: Mood) => { MOOD.forEach((m) => { w[m].visible = !tolak && m === n; }); marah.visible = tolak; };
  const r = jadiTokoh(b, g, 15, 1.7);
  r.userData.tolak = (x: boolean) => { tolak = x; };
  return r;
}

export function bara() {
  const badan = new THREE.Group(), muka = wajah(-4, 8, 4);
  badan.add(baraBadan(true).bangun());
  const l = new THREE.Group(), lm = baraLengan().bangun(); l.position.set(6, 7, 1); l.rotation.order = 'YXZ'; l.add(lm); badan.add(l);
  return jadiTokoh(badan, muka, 22, 2.6, (_t, s, m, d) => {
    const pukul = (d.pukul as number[] | undefined) ?? [];
    l.rotation.y = -0.35;
    l.rotation.z = m === 'bangga' ? 1 + Math.sin(s * 9) * 0.2 : ayunan(s, pukul);
  });
}
function ayunan(s: number, pukul: number[]) {
  for (const p of pukul) {
    if (s > p - 0.5 && s <= p - 0.12) return 0.4 + 0.65 * (1 - Math.cos(((s - p + 0.5) / 0.38) * Math.PI)) / 2;
    if (s > p - 0.12 && s <= p) return 1.05 * (1 - ((s - p + 0.12) / 0.12) ** 2);
    if (s > p && s < p + 0.12) return 0;
    if (s >= p + 0.12 && s < p + 0.5) return 0.4 * (1 - Math.cos(((s - p - 0.12) / 0.38) * Math.PI)) / 2;
  }
  return 0.4;
}

/** Bara di depan landasan (pose pukul dihitung `tempaan`), titik kena ada di `userData.kena`. */
export function penempa() {
  const muka = wajah(-4, 8, 4), badan = new THREE.Group();
  badan.add(baraBadan(true).bangun(), muka);
  const k = tempaan(0.4, badan);
  let m: Mood = 'senang';
  k.userData = { tinggi: 24, kena: k.kena, mood: (n: Mood) => { m = n; muka.userData.ganti(n); }, tik: (t: number, s: number, d: Record<string, unknown>) => {
    const p = (d.pukul as number[] | undefined) ?? [];
    const sibuk = p.some((x) => s < x + 0.6);
    k.lengan.rotation.z = sibuk ? ayunan(s, p) : m === 'bangga' ? 0.9 + Math.sin(t * 7) * 0.15 : 0.4;
    k.tokoh.position.y = !sibuk && m === 'bangga' ? Math.abs(Math.sin(t * 5)) * 2 : 0;
    muka.scale.y = m !== 'bangga' && t % 4.1 < 0.12 ? 0.2 : 1; muka.position.y = (1 - muka.scale.y) * 12;
  } };
  return k;
}

const RODA = ['..##.##..', '.#######.', '#########', '###...###', '.##...##.', '###...###', '#########', '.#######.', '..##.##..'];
/** Mesin `print()`: corong di kiri, roda gigi berputar, piston, cerobong. `data.kerja` = [mulai, selesai] detik. */
export function mesinCetak(tulisan = 'print()') {
  const v = new Voxel();
  v.kotak(-15, 0, -8, 30, 2, 16, W.batuTua);
  v.kotak(-14, 2, -7, 28, 21, 14, (x, y) => (y === 2 || y === 22 || x === -14 || x === 13 ? W.biruTua : (y - 2) % 7 === 0 ? 0x2852d8 : W.biru));
  v.kotak(-15, 23, -8, 30, 2, 16, W.tinta).kotak(-13, 25, -6, 26, 1, 12, W.bajaMuda);
  v.lubang(-15, 5, -5, 5, 13, 10); v.kotak(-15, 4, -6, 2, 1, 12, W.kuning).kotak(-15, 18, -6, 2, 1, 12, W.kuning).kotak(-10, 5, -5, 1, 13, 10, 0x101632);
  v.lubang(10, 6, -5, 5, 5, 10); v.kotak(13, 5, -6, 3, 1, 12, W.kuning).kotak(9, 6, -5, 1, 5, 10, 0x101632);
  v.kotak(-8, 14, 7, 17, 7, 1, W.tinta).kotak(-9, 13, 7, 19, 1, 2, W.kuning).kotak(-9, 21, 7, 19, 1, 2, W.kuning);
  v.kotak(6, 26, -4, 5, 9, 5, (_, y) => (y % 3 ? W.bata : W.bataTua)).kotak(5, 35, -5, 7, 2, 7, W.batuTua);
  const g = v.bangun(0.03);
  const nama = papanTeks(tulisan, 5.4, '#ffd766', 16); nama.position.set(0.5, 17.5, 8.1); g.add(nama);
  const roda = [[-3.5, 7, 1], [5, 6.5, -1]].map(([x, y, a]) => { const r = new Voxel(); r.gambar(RODA, 0, 0, 0, { '#': W.bajaTerang }); const m = r.bangun(0.03), w = new THREE.Group(); m.position.set(-4.5, -4.5, 0); w.add(m); w.position.set(x!, y!, 7.2); w.scale.setScalar(a! > 0 ? 0.95 : 0.75); g.add(w); return [w, a!] as const; });
  const pv = new Voxel(); pv.kotak(-3, 0, -3, 6, 2, 6, W.bara).kotak(-1, -7, -1, 2, 7, 2, W.bajaTerang); const piston = pv.bangun(0); piston.position.set(-5, 33, 0); g.add(piston);
  const lv = new Voxel(); lv.kotak(0, 0, 0, 2, 2, 2, 0x6ff0a8, true); const lampu = lv.bangun(0); lampu.position.set(-13, 26, 4); g.add(lampu);
  const luar = new THREE.Group(); luar.add(g);
  luar.userData = { tinggi: 40, tik: (t: number, s: number, d: Record<string, unknown>) => {
    const k = d.kerja as [number, number] | undefined, on = !!k && s > k[0] && s < k[1];
    roda.forEach(([w, a]) => { w.rotation.z = a * (t * 0.5 + (k ? Math.min(Math.max(0, s - k[0]), k[1] - k[0]) * 7 : 0)); });
    piston.position.y = on ? 31 + Math.abs(Math.sin(s * 11)) * 5 : 33 + Math.sin(t * 1.6) * 0.5;
    g.scale.set(on ? 1 + Math.sin(s * 26) * 0.012 : 1, on ? 1 + Math.sin(s * 22) * 0.028 : 1, 1);
    lampu.visible = on ? (s * 8) % 1 < 0.6 : t % 1.6 < 0.9;
  } };
  return luar;
}

/** Ban berjalan sepanjang sumbu x. */
export function ban(l: number) {
  const v = new Voxel(), x0 = -l / 2;
  v.kotak(x0, 3, -7, l, 1, 14, W.tinta).kotak(x0, 3, 7, l, 2, 1, W.kuning).kotak(x0, 3, -8, l, 2, 1, W.kuning);
  for (let x = x0 + 2; x < x0 + l; x += 10) v.kotak(x, 0, -6, 2, 3, 2, W.baja).kotak(x, 0, 4, 2, 3, 2, W.baja);
  const g = v.bangun(0.03), n = Math.floor(l / 5);
  const bilah = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 0.3, 13), new THREE.MeshLambertMaterial({ color: W.baja }), n);
  const m = new THREE.Matrix4(); bilah.frustumCulled = false; g.add(bilah);
  let geser = 0, lalu = 0;
  const r = new THREE.Group(); r.add(g);
  r.userData = { tinggi: 5, tik: (t: number, s: number, d: Record<string, unknown>) => {
    const k = d.kerja as [number, number] | undefined; geser += Math.min(0.05, Math.max(0, t - lalu)) * (k && s > k[0] && s < k[1] ? 26 : 4); lalu = t;
    for (let i = 0; i < n; i++) bilah.setMatrixAt(i, m.makeTranslation(x0 + ((i * 5 + geser) % (n * 5)), 4.1, 0));
    bilah.instanceMatrix.needsUpdate = true;
  } };
  return r;
}

export type Potong = { t: string; j?: 'sep' | 'end' };
export type BarisLayar = string | Potong[];
/** Monitor voxel: isi digambar ke kanvas, baris terakhir diketik setelah `tunda` detik. */
export function layar(l = 44, t = 30, perintah = 'python main.py') {
  const v = new Voxel(), x0 = -l / 2;
  v.kotak(x0 - 2, 8, -3, l + 4, t + 4, 5, (x, y) => (y > t + 10 || x < x0 - 1 ? W.bajaTerang : W.bajaMuda)).lubang(x0, 10, 1, l, t, 1).kotak(x0, 10, 0, l, t, 1, 0x0d1230);
  v.kotak(-9, 0, -5, 18, 2, 9, W.baja).kotak(-3, 2, -2, 6, 6, 3, W.bajaMuda).kotak(x0 + l - 2, 9, 2, 2, 1, 1, 0x6ff0a8, true);
  v.kotak(x0 + 4, t + 12, -1, 1, 6, 1, W.baja).isi(x0 + 4, t + 18, -1, W.merah, true);
  const g = v.bangun(0.03);
  const c = document.createElement('canvas'); c.width = 660; c.height = Math.round((660 * t) / l);
  const x = c.getContext('2d')!;
  const tek = new THREE.CanvasTexture(c); tek.colorSpace = THREE.SRGBColorSpace; tek.anisotropy = 4;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(l, t), new THREE.MeshBasicMaterial({ map: tek })); p.position.set(0, 10 + t / 2, 1.1); g.add(p);
  let baris: BarisLayar[] = [], lama = 0, tunda = 0, cap = '';
  const panjang = (b: BarisLayar) => (typeof b === 'string' ? b.length : b.length);
  const gambar = (n: number, kursor: boolean) => {
    const terlihat = baris.slice(0, lama + (n >= 0 ? 1 : 0));
    const maks = Math.max(14, ...baris.map((b) => (typeof b === 'string' ? b : b.map((q) => q.t).join('') + '    ').length));
    const F = Math.min(58, (c.width - 50) / maks / 0.6), T1 = Math.min(74, (c.height - 74) / Math.max(4, baris.length + 0.4));
    x.fillStyle = '#0d1230'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#1b2350'; x.fillRect(0, 0, c.width, 50); ['#ff6b6b', '#ffcf3f', '#4fe0a0'].forEach((w, i) => { x.fillStyle = w; x.fillRect(20 + i * 30, 17, 16, 16); });
    x.font = `600 25px ${FON}`; x.fillStyle = '#93a4e8'; x.textBaseline = 'middle'; x.fillText(perintah, 128, 27);
    x.font = `700 ${F}px ${FON}`;
    let kx = 24, ky = 50 + T1 * 0.62;
    terlihat.forEach((b, i) => {
      const y = 50 + T1 * (i + 0.62), akhir = i === lama; kx = 24; ky = y;
      if (typeof b === 'string') { const s = akhir ? b.slice(0, n) : b; x.fillStyle = '#b6ffe0'; x.fillText(s, kx, y); kx += x.measureText(s).width; }
      else (akhir ? b.slice(0, n) : b).forEach((q) => {
        const w = x.measureText(q.t).width;
        if (q.j) { x.fillStyle = q.j === 'sep' ? '#ffb928' : '#4d7dff'; x.fillRect(kx + 3, y - F * 0.56, w + 12, F * 1.12); x.fillStyle = q.j === 'sep' ? '#1a2045' : '#fff'; x.fillText(q.t, kx + 9, y); kx += w + 18; } else { x.fillStyle = '#b6ffe0'; x.fillText(q.t, kx, y); kx += w; }
      });
    });
    if (terlihat.length && n >= panjang(baris[baris.length - 1]!) || n < 0) { if (terlihat.length) { ky += T1; } kx = 24; }
    if (kursor && ky < c.height - 8) { x.fillStyle = '#4fe0a0'; x.fillRect(kx + 3, ky - F * 0.45, F * 0.45, F * 0.9); }
    tek.needsUpdate = true;
  };
  const r = new THREE.Group(); r.add(g);
  r.userData = { tinggi: t + 14,
    atur: (d: { baris: BarisLayar[]; tunda?: number }) => { lama = d.baris.length > baris.length ? d.baris.length - 1 : d.baris.length; baris = d.baris; tunda = d.tunda ?? 0.3; cap = ''; },
    tik: (t2: number, s: number) => {
      const b = baris[lama], n = !b ? -1 : s < tunda ? -1 : Math.min(panjang(b), Math.floor((s - tunda) * (typeof b === 'string' ? 26 : 7)) + 1);
      const k = t2 % 1 < 0.55, baru = `${n}|${k}|${lama}`; if (baru === cap) return; cap = baru; gambar(n, k);
    } };
  return r;
}

export function kristal(sisa = false) {
  const v = new Voxel(), [a, b, c] = sisa ? [0xff4f6e, 0xc9264a, 0xffb0bd] : [0x7c5cff, 0x4f31c4, 0xcfc2ff];
  [[1, 1], [2, 1], [3, 2], [3, 2], [3, 2], [2, 1]].forEach(([l, d], y) => v.kotak(-l!, y, -d!, l! * 2, 1, d! * 2, (x) => (y >= 4 ? c! : x < -1 ? a! : x < 1 ? c! : x < 2 ? a! : b!)));
  const g = v.bangun(0.04), r = new THREE.Group(); r.add(g); r.userData.tinggi = 7; return r;
}

export const TEMAN: [number, number, number][] = [[0x4d86ff, 0x2f5fd0, 0xbcd0ff], [0xff7fae, 0xd9558a, 0xffd3e2], [0x57c96a, 0x3a9d4d, 0xc9f2c8], [0xa883ff, 0x7d58d6, 0xe0d2ff], [0xffa04d, 0xd97a28, 0xffdcb8]];
/** Lima teman kecil dengan telinga berbeda-beda. */
export function teman(k: number) {
  const [a, b, c] = TEMAN[k % 5]!, v = new Voxel();
  v.kotak(-4, 1, -3, 9, 10, 7, (_, y) => (y < 3 ? b : a));
  for (const x of [-4, 4]) for (const z of [-3, 3]) for (let y = 1; y < 11; y++) v.hapus(x, y, z);
  v.kotak(-3, 0, -1, 2, 1, 4, b).kotak(2, 0, -1, 2, 1, 4, b).kotak(-2, 2, 4, 5, 3, 1, c);
  if (k === 0) v.kotak(-4, 11, 0, 2, 5, 2, a).kotak(3, 11, 0, 2, 5, 2, a).kotak(-4, 12, 2, 1, 3, 1, c).kotak(4, 12, 2, 1, 3, 1, c);
  if (k === 1) v.kotak(-4, 11, 0, 3, 1, 2, a).isi(-4, 12, 0, a).kotak(2, 11, 0, 3, 1, 2, a).isi(4, 12, 0, a);
  if (k === 2) v.kotak(0, 11, 0, 1, 3, 1, b).kotak(-1, 14, 0, 3, 2, 1, W.kuning);
  if (k === 3) v.kotak(-4, 11, 0, 2, 2, 2, W.kuning).kotak(3, 11, 0, 2, 2, 2, W.kuning).kotak(0, 11, 0, 1, 2, 2, W.kuning);
  if (k === 4) for (let i = -3; i < 5; i += 2) v.kotak(i, 11, 0, 1, 2 + (i & 2), 1, b);
  return jadiTokoh(v.bangun(), wajah(-4, 5, 4), 17, k * 1.3);
}

/** Papan nama: penanda di atas, tali diurus panggung. */
export function papanNama(teks: string, k: number, konstan = false) {
  const [w, g, c] = konstan ? WARNA.emas : ([WARNA.op, [0xe0457f, 0xab2a5c, 0xff9cc0], [0x7d58d6, 0x5d3bb0, 0xc3a8ff], [0x0f9bb8, 0x0a7088, 0x7fe0f2]] as const)[k % 4]!;
  const l = Math.ceil(lebarTeks(teks, 5.6)) + 6 + (konstan ? 6 : 0), x0 = -Math.floor(l / 2), v = new Voxel();
  v.kotak(x0, 0, 0, l, 9, 3, (x, y) => (y === 0 || x === x0 + l - 1 ? g : y === 8 ? c : w)).kotak(x0 + 2, 9, 1, 2, 2, 1, W.bajaTerang).kotak(x0 + l - 4, 9, 1, 2, 2, 1, W.bajaTerang).kotak(-1, -1, 1, 2, 1, 1, W.tinta);
  for (const x of [x0, x0 + l - 1]) for (const y of [0, 8]) for (let z = 0; z < 3; z++) v.hapus(x, y, z);
  if (konstan) v.kotak(x0 + 2, 2, 3, 4, 3, 1, W.tinta).isi(x0 + 2, 5, 3, W.tinta).isi(x0 + 5, 5, 3, W.tinta).kotak(x0 + 2, 6, 3, 4, 1, 1, W.tinta);
  const m = v.bangun(0.03), p = papanTeks(teks, 5.6, konstan ? '#1a2045' : '#ffffff'); p.position.set(x0 + l / 2 + (konstan ? 3 : 0), 4.6, 3.1); m.add(p); m.position.x = -(x0 + l / 2);
  const bv = new Voxel(); for (const s of [-1, 1]) bv.bola(s * (l / 2 - 4), 17, 1, 4, 4.6, 4, (x, y) => (y > 18 && x * s < s * s * (l / 2 - 4) ? c : w)).kotak(Math.round(s * (l / 2 - 4)), 10, 1, 1, 3, 1, W.putih);
  const r = new THREE.Group(); r.add(m, bv.bangun(0.03)); r.userData = { tinggi: 23, papan: true }; return r;
}

export function alas(l = 18, tinggi = 4) {
  const v = new Voxel(), x0 = -Math.floor(l / 2);
  v.kotak(x0 - 1, 0, -7, l + 2, 1, 14, W.batuTua).kotak(x0, 1, -6, l, tinggi - 2, 12, W.batu).kotak(x0 - 1, tinggi - 1, -7, l + 2, 1, 14, W.putih);
  const r = new THREE.Group(); r.add(v.bangun(0.03)); r.userData.tinggi = tinggi; return r;
}

export function loriKosong() {
  const v = new Voxel();
  v.kotak(-10, 3, -6, 21, 1, 12, W.tinta).kotak(-11, 4, -7, 23, 7, 14, (x, y) => (y === 10 ? W.bajaTerang : (x + 11) % 6 === 0 ? 0xa8322a : W.merah)).lubang(-10, 5, -6, 21, 6, 12);
  const g = v.bangun(0.03), roda: THREE.Object3D[] = [];
  for (const x of [-7, 7]) for (const z of [-6.5, 5.5]) { const w = new Voxel(); w.kotak(-2, -2, 0, 4, 4, 1, W.tinta).kotak(-1, -1, z > 0 ? 1 : -1, 2, 2, 1, W.bajaTerang); const m = w.bangun(0); m.position.set(x + 0.5, 2.8, z); g.add(m); roda.push(m); }
  const r = new THREE.Group(); r.add(g); let x = 0; r.userData = { tinggi: 13, tik: () => { const d = r.position.x - x; x = r.position.x; roda.forEach((m) => { m.rotation.z -= d / 2.2; }); } }; return r;
}

export function lokomotif() {
  const v = new Voxel();
  v.kotak(-11, 3, -6, 23, 2, 12, W.tinta).kotak(-10, 5, -6, 9, 14, 12, W.biru).lubang(-8, 12, 5, 5, 5, 1).kotak(-8, 12, 4, 5, 5, 1, W.airMuda).kotak(-11, 19, -7, 11, 2, 14, W.biruTua);
  v.kotak(-1, 5, -5, 12, 9, 10, (x) => (x % 4 === 0 ? W.kuning : W.biru)).kotak(11, 7, -3, 1, 5, 6, W.tinta).kotak(6, 14, -2, 4, 6, 4, W.tinta).kotak(5, 20, -3, 6, 2, 6, W.bara).kotak(12, 9, -1, 1, 2, 2, W.terang, true).kotak(11, 1, -6, 3, 4, 12, W.merah);
  const g = v.bangun(0.03), roda: THREE.Object3D[] = [];
  for (const x of [-7, 0, 7]) for (const z of [-6.5, 5.5]) { const w = new Voxel(); w.kotak(-2, -2, 0, 5, 5, 1, W.tinta).kotak(-1, -1, z > 0 ? 1 : -1, 3, 1, 1, W.merah); const m = w.bangun(0); m.position.set(x, 2.8, z); g.add(m); roda.push(m); }
  const r = new THREE.Group(); r.add(g); let x = 0; r.userData = { tinggi: 24, asap: [8, 23, 0], tik: (t: number) => { const d = r.position.x - x; x = r.position.x; roda.forEach((m) => { m.rotation.z -= d / 2.4; }); g.position.y = Math.abs(Math.sin(t * 6)) * 0.25; } }; return r;
}
export function gerbong(teks: string, jenis: 'slot' | 'teks', l: number) {
  const v = new Voxel(), x0 = -Math.floor(l / 2), slot = jenis === 'slot';
  v.kotak(x0, 3, -6, l, 2, 12, W.tinta).kotak(x0 - 2, 3, -1, 2, 1, 2, W.baja).kotak(x0 + l, 3, -1, 2, 1, 2, W.baja);
  if (slot) v.kotak(x0, 5, -6, l, 6, 12, (x, y) => (y === 10 ? W.kuning : (x - x0) % 5 === 0 ? W.kayuTua : W.kayu)).lubang(x0 + 1, 6, -5, l - 2, 5, 10);
  else v.kotak(x0, 5, -6, l, 12, 12, (_, y) => (y === 16 ? W.putih : 0xdfe6fb)).kotak(x0 - 1, 17, -7, l + 2, 1, 14, W.bajaMuda);
  const g = v.bangun(0.03);
  const p = papanTeks(teks, slot ? 4.2 : 5.6, slot ? '#ffe48a' : '#1a2045', l - 2); p.position.set(x0 + l / 2, slot ? 7.6 : 11, 6.1); g.add(p);
  const roda: THREE.Object3D[] = [];
  for (const x of [x0 + 4, x0 + l - 4]) for (const z of [-6.5, 5.5]) { const w = new Voxel(); w.kotak(-2, -2, 0, 4, 4, 1, W.tinta).kotak(-1, -1, z > 0 ? 1 : -1, 2, 2, 1, W.bajaTerang); const m = w.bangun(0); m.position.set(x, 2.8, z); g.add(m); roda.push(m); }
  const r = new THREE.Group(); r.add(g); let x = 0; r.userData = { tinggi: slot ? 12 : 19, tik: () => { const d = r.position.x - x; x = r.position.x; roda.forEach((m) => { m.rotation.z -= d / 2.2; }); } }; return r;
}

/** Gerbang konversi type: tirai voxel berkedip, merah saat menolak (`data.tolak` = detik mulai menolak). */
export function gerbang(teks: string) {
  const v = new Voxel();
  const batu = (x: number, y: number) => ((x * 7 + y * 3 + 90) % 5 ? 0x8f9bc6 : 0x7582b2);
  v.kotak(-20, 0, -5, 8, 32, 10, batu).kotak(12, 0, -5, 8, 32, 10, batu).kotak(-20, 28, -5, 40, 9, 10, batu).kotak(-22, 37, -6, 44, 2, 12, 0x5f6c9a);
  for (let x = -22; x < 22; x += 8) v.kotak(x, 39, -6, 4, 4, 12, 0x5f6c9a);
  v.kotak(-12, 28, 5, 24, 9, 1, W.tinta).kotak(-13, 27, 5, 26, 1, 2, W.kuning).kotak(-13, 37, 5, 26, 1, 2, W.kuning);
  for (const x of [-17, 15]) v.kotak(x, 18, 5, 2, 5, 2, W.kayuTua).kotak(x, 23, 5, 2, 3, 2, W.kuning, true).isi(x, 26, 5, W.bara, true);
  const g = v.bangun(0.04), p = papanTeks(teks, 6, '#ffd766', 22); p.position.set(0, 32.5, 6.1); g.add(p);
  const n = 12 * 14, tirai = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 1.6, 0.6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.8 }), n), m = new THREE.Matrix4(), c = new THREE.Color(); tirai.frustumCulled = false; g.add(tirai);
  const r = new THREE.Group(); r.add(g); r.userData = { tinggi: 44, tik: (t: number, s: number, d: Record<string, unknown>) => {
    const tolak = d.tolak !== undefined && s > (d.tolak as number);
    for (let i = 0; i < n; i++) { const x = i % 12, y = (i / 12) | 0, h = 0.5 + 0.5 * Math.sin(x * 0.9 + y * 0.7 - t * 3.4 + Math.sin(y + t)), k = 0.35 + h * 0.7; tirai.setMatrixAt(i, m.makeScale(k, k, 1).setPosition(-11 + x * 2, 1 + y * 2, 0)); tirai.setColorAt(i, c.setHSL(tolak ? 0.99 : 0.48 + h * 0.13, 0.9, 0.5 + h * 0.22)); }
    tirai.instanceMatrix.needsUpdate = true; if (tirai.instanceColor) tirai.instanceColor.needsUpdate = true;
    g.position.x = tolak && s < (d.tolak as number) + 0.6 ? Math.sin(s * 60) * 0.7 : 0;
  } };
  return r;
}

export type StatusBaris = 'diam' | 'baca' | 'jalan' | 'lewat';
/** Papan satu baris kode, berubah rupa menurut status interpreter. */
export function papanKode(teks: string, st: StatusBaris, l = 64) {
  const kom = teks.startsWith('#'), v = new Voxel(), x0 = -l / 2;
  const [w, g, c] = st === 'jalan' ? [0x1fae7a, 0x137f58, 0x7df0b8] : st === 'lewat' ? [0xb9c4dc, 0x98a5c4, 0xe3eaf7] : kom ? [0x7c88ad, 0x606b90, 0xa9b4d6] : [0x33407c, 0x232d5c, 0x5768b4];
  v.kotak(x0, 0, 0, l, 8, 4, (x, y) => (y === 0 || x === x0 + l - 1 ? g : y === 7 ? c : w)).kotak(x0 - 3, 1, 1, 3, 6, 2, st === 'jalan' ? 0x6ff0a8 : st === 'lewat' ? 0xd7deee : W.kuning, st === 'jalan');
  const m = v.bangun(0.03), i = teks.indexOf('#');
  const t1 = i > 0 ? teks.slice(0, i) : teks, h = 4.4, maks = i > 0 ? 999 : l - 6, p = papanTeks(t1, h, kom ? (st === 'lewat' ? '#6d7899' : '#dbe2f7') : '#ffffff', maks);
  p.position.set(x0 + 4 + Math.min(maks, lebarTeks(t1, h)) / 2, 4, 4.1); m.add(p);
  if (i > 0) { const q = papanTeks(teks.slice(i), h, st === 'jalan' ? '#a9e8cc' : '#a9b4d6'); q.position.set(x0 + 4 + lebarTeks(t1, h) + lebarTeks(teks.slice(i), h) / 2, 4, 4.1); m.add(q); }
  const r = new THREE.Group(); r.add(m); r.userData.tinggi = 8; return r;
}

export function palu() {
  const v = new Voxel();
  v.kotak(-6, 0, -4, 12, 8, 8, (_, y) => (y < 2 || y > 5 ? W.bajaTerang : W.baja)).kotak(-1, 8, -1, 3, 14, 3, W.kayuMuda).kotak(-1, 20, -1, 3, 3, 3, W.bara);
  const r = new THREE.Group(); r.add(v.bangun(0.03)); r.userData.tinggi = 23; return r;
}
export function tangga(tinggi: number) {
  const v = new Voxel();
  v.kotak(-6, 0, -3, 2, tinggi, 2, W.kayuTua).kotak(5, 0, -3, 2, tinggi, 2, W.kayuTua);
  for (let y = 3; y < tinggi; y += 4) v.kotak(-4, y, -3, 9, 1, 2, W.kayuMuda);
  const r = new THREE.Group(); r.add(v.bangun(0.03)); r.userData.tinggi = tinggi; return r;
}
export function rak(l: number, tinggi: number) {
  const v = new Voxel(), x0 = -Math.floor(l / 2);
  v.kotak(x0, tinggi - 2, -5, l, 2, 10, (x) => ((x - x0) % 6 ? W.kayuMuda : W.kayu));
  for (const x of [x0 + 2, x0 + l - 4]) v.kotak(x, 0, -4, 2, tinggi - 2, 8, W.kayuTua);
  const r = new THREE.Group(); r.add(v.bangun(0.03)); r.userData.tinggi = tinggi; return r;
}
export function keranjang() {
  const v = new Voxel();
  v.kotak(-9, 0, -5, 18, 5, 10, (x, y) => ((x + y + 20) % 3 ? W.kayuMuda : W.kayu)).lubang(-8, 1, -4, 16, 4, 8).kotak(-9, 5, -5, 18, 1, 1, W.kayuTua).kotak(-9, 5, 4, 18, 1, 1, W.kayuTua);
  const r = new THREE.Group(); r.add(v.bangun(0.03)); r.userData.tinggi = 7; return r;
}
export function tungku() {
  const v = new Voxel(), bata = (x: number, y: number) => (y % 3 === 0 || (x + 60 + (Math.floor(y / 3) % 2) * 3) % 6 === 0 ? W.bataTua : W.bata);
  v.kotak(-14, 0, -7, 28, 22, 12, bata).kotak(-10, 22, -6, 20, 4, 9, bata).kotak(-6, 26, -5, 12, 20, 8, bata).kotak(-7, 46, -6, 14, 3, 10, W.batuTua).lubang(-8, 3, 0, 16, 11, 5).kotak(-9, 14, 5, 18, 2, 1, W.tinta);
  v.kotak(-8, 3, -1, 16, 11, 1, (_, y) => (y < 6 ? W.terang : y < 9 ? W.kuning : 0xff7a24), true).kotak(-8, 3, 0, 16, 1, 4, 0xff7a24, true);
  const r = new THREE.Group(); r.add(v.bangun()); r.userData = { tinggi: 50, asap: [0, 50, -1] }; return r;
}
export function pohonBesar() {
  const v = new Voxel();
  v.kotak(-4, 0, -4, 9, 34, 8, (x, y) => ((x * 3 + y) % 5 ? 0x8a5530 : 0x74431f)).kotak(-7, 0, -5, 15, 3, 10, 0x74431f);
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) v.kotak(s * (4 + i), 26 + Math.round(i * 0.35), -2, 3, 4, 4, 0x8a5530);
  for (const [x, y, z, a] of [[0, 56, -4, 22], [-30, 48, -4, 17], [30, 48, -4, 17], [-15, 62, -6, 16], [16, 62, -6, 16]] as const) v.bola(x, y, z, a, a * 0.62, a * 0.6, (i, j, k) => { const n = Math.sin(i * 12.98 + j * 78.2 + k * 37.7) * 43758; return j > y + 3 ? (n - Math.floor(n) > 0.4 ? W.daunMuda : W.daun) : n - Math.floor(n) > 0.7 ? W.daunTua : W.daun; });
  const r = new THREE.Group(); r.add(v.bangun()); r.userData.tinggi = 70; return r;
}

export const TOKOH: Record<Siapa, () => Tokoh> = { bara, cek, sisik } as never;
