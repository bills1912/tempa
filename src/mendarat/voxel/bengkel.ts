import * as THREE from 'three';
import { Voxel, acak } from './mesin';
import { W, balokGlif, lampu, lori, pakCek, pohon, tempaan, tulis } from './model';

const FOV = 32;
const RASIO = 16 / 9;

function tanah() {
  const v = new Voxel();
  const a = acak(7);
  for (let x = -96; x < 100; x++) for (let z = -62; z < 64; z++) {
    const plaza = x > -20 && x < 62 && z > -30 && z < 27;
    const rel = z >= 29 && z <= 41;
    const h = a();
    if (rel) v.isi(x, -1, z, h > 0.5 ? 0x9aa5c0 : 0x8b97b5);
    else if (plaza) v.isi(x, -1, z, (x + 200) % 9 === 0 || (z + 200) % 9 === 0 ? W.batuTua : W.batu);
    else v.isi(x, -1, z, h > 0.82 ? W.rumputTua : W.rumput);
    if (!rel && !plaza && z < 42 && h > 0.985) v.isi(x, 0, z, W.rumputTua).isi(x, 1, z, [W.putih, W.kuning, 0xff8fb0][Math.floor(a() * 3)]);
  }
  for (let x = -96; x < 100; x += 5) v.kotak(x, 0, 30, 2, 1, 11, W.kayuTua);
  v.kotak(-96, 1, 32, 196, 1, 1, W.bajaTerang).kotak(-96, 1, 38, 196, 1, 1, W.bajaTerang);
  return v;
}

function gedung() {
  const v = new Voxel();
  const X = 8, L = 46, Z = -24, D = 24;
  v.kotak(X - 1, 0, Z - 1, L + 2, 2, D + 2, W.batuTua);
  v.kotak(X, 2, Z, L, 20, 2, (x, y) => (y % 5 === 1 || (x + (Math.floor(y / 5) % 2) * 5) % 10 === 0 ? 0xd9c3a0 : 0xf0dfc0));
  v.kotak(X, 2, Z, 2, 20, D, (_, y) => (y % 4 === 0 ? W.kayuTua : W.kayu)).kotak(X + L - 2, 2, Z, 2, 20, D, (_, y) => (y % 4 === 0 ? W.kayuTua : W.kayu));
  for (const x of [X, X + 22, X + L - 3]) v.kotak(x, 2, Z + D - 3, 3, 20, 3, W.kayuTua);
  v.kotak(X - 1, 20, Z + D - 3, L + 2, 3, 3, W.kayu);
  for (let i = 0; i < 15; i++) {
    const w = (x: number) => ((x + i * 2) % 7 === 0 ? W.biruTua : i % 3 === 0 ? W.biruMuda : W.biru);
    v.kotak(X - 4, 22 + i, Z - 4 + i, L + 8, 2, 2, w).kotak(X - 4, 22 + i, Z + D + 2 - i, L + 8, 2, 2, w);
  }
  v.kotak(X - 5, 37, Z + 10, L + 10, 2, 4, W.biruTua);
  for (const x of [X, X + L - 2]) for (let i = 0; i < 14; i++) v.kotak(x, 22 + i, Z - 2 + i, 2, 1, Math.max(1, D + 4 - i * 2), 0xf0dfc0);
  v.kotak(X + 1, 21, Z + D + 2, 25, 9, 2, W.tinta).kotak(X + 1, 21, Z + D + 3, 25, 1, 1, W.kuning).kotak(X + 1, 29, Z + D + 3, 25, 1, 1, W.kuning);
  tulis(v, 'TEMPA', X + 3, 23, Z + D + 4, W.kuning);

  v.kotak(X + 5, 2, Z + 2, 17, 15, 11, (x, y) => (y % 3 === 0 || (x + (Math.floor(y / 3) % 2) * 3) % 6 === 0 ? W.bataTua : W.bata));
  v.kotak(X + 7, 17, Z + 3, 13, 3, 8, W.bata);
  v.lubang(X + 9, 4, Z + 8, 9, 7, 5);
  v.kotak(X + 9, 4, Z + 7, 9, 7, 1, (x, y) => (y < 6 ? W.terang : y < 8 ? W.kuning : 0xff7a24), true);
  v.kotak(X + 9, 4, Z + 8, 9, 1, 4, 0xff7a24, true);
  v.kotak(X + 8, 11, Z + 12, 11, 1, 2, W.tinta);
  v.kotak(X + 9, 20, Z + 3, 9, 28, 8, (x, y) => (y % 3 === 0 || (x + (Math.floor(y / 3) % 2) * 3) % 6 === 0 ? W.bataTua : W.bata));
  v.kotak(X + 8, 46, Z + 2, 11, 3, 10, W.batuTua).kotak(X + 10, 49, Z + 4, 7, 1, 6, W.tinta);

  v.kotak(X + 27, 6, Z + 2, 15, 12, 1, W.tinta).kotak(X + 28, 7, Z + 3, 13, 10, 1, 0x2a3365);
  [[1, 5, W.biruMuda], [3, 7, W.kuning], [3, 4, W.toska], [5, 5, 0xff9a5a], [1, 3, W.putih]].forEach(([geser, p, w], i) => v.kotak(X + 28 + geser, 15 - i * 2, Z + 4, p, 1, 1, w, true));
  v.kotak(X + 27, 2, Z + 4, 15, 4, 6, W.kayuMuda);
  return v;
}

function perabot() {
  const v = new Voxel();
  v.kotak(-16, 0, 2, 13, 6, 9, W.kayu).lubang(-15, 2, 3, 11, 4, 7).kotak(-15, 2, 3, 11, 3, 7, (x, _, z) => ((x + z) % 5 === 0 ? W.airMuda : W.air));
  v.kotak(-16, 2, 2, 13, 1, 9, (x, y, z) => (x > -16 && x < -4 && z > 2 && z < 10 ? W.air : W.tinta));
  balokGlif(v, 43, 0, 8, W.toska, W.toskaTua, 'panah');
  balokGlif(v, 31, 0, 11, W.kuning, 0xd98f12, 'kurung', W.tinta);
  balokGlif(v, 38, 9, 8, W.bara, W.baraTua, 'pagar');
  balokGlif(v, -46, 0, 12, W.biru, W.biruTua, 'sama');
  balokGlif(v, -58, 0, 10, W.merah, 0xb52a2c, 'centang');
  balokGlif(v, -53, 9, 10, W.toska, W.toskaTua, 'kurung');
  v.kotak(58, 0, -4, 7, 9, 7, (_, y) => (y === 2 || y === 6 ? W.tinta : W.kayu));
  pohon(v, -74, -8, 13, 12, 3); pohon(v, -52, -26, 11, 10, 5, [0xf08a3c, 0xffb35a, 0xcf6428]); pohon(v, -34, -36, 14, 11, 9);
  pohon(v, 76, -14, 15, 13, 11); pohon(v, 68, -40, 16, 12, 13, [0xf08a3c, 0xffb35a, 0xcf6428]); pohon(v, -14, -46, 14, 11, 17); pohon(v, -90, -34, 14, 13, 21);
  for (const [x, z] of [[-28, 20], [-70, 18], [68, 18], [-24, -14]]) v.bola(x, 1, z, 4, 3, 3, (i, j) => ((i + j) % 3 ? W.daun : W.daunMuda));
  return v;
}

function bukit() {
  const v = new Voxel();
  const puncak = [[-52, 17, 15], [-34, 11, 13], [-8, 9, 14], [16, 13, 16], [40, 19, 17], [62, 11, 13]];
  for (let x = -80; x < 80; x++) {
    const t = Math.round(puncak.reduce((m, [c, h, r]) => Math.max(m, h * Math.max(0, 1 - Math.abs(x - c) / r)), 3 + Math.sin(x * 0.4)));
    v.kotak(x, 0, 0, 1, t, 1, (_, y) => (y > 13 ? 0xf3f7ff : y > 8 ? 0x9db7e6 : 0x8cc0b4));
  }
  return v;
}

function awan(b: number) {
  const v = new Voxel();
  const a = acak(b);
  v.kotak(0, 0, 0, 14, 2, 4, 0xffffff).kotak(2, 2, 0, 9, 2, 3, 0xffffff).kotak(4 + Math.floor(a() * 3), 4, 0, 4, 1, 2, 0xffffff);
  return v;
}

export type Panggung = { jalan: (hidup: boolean) => void; pukul: () => void; buang: () => void; gambar: (t: number) => void };

export function pasangBengkel(kanvas: HTMLCanvasElement, opsi: { siap?: () => void; lambat?: () => void; dpr?: number; manual?: boolean; posisi?: [number, number]; adegan?: (lebar: number) => number; hemat?: boolean } = {}): Panggung {
  const r = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: opsi.manual });
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  let dpr = opsi.dpr ?? Math.min(window.devicePixelRatio || 1, 1.5);
  const s = new THREE.Scene();
  s.fog = new THREE.Fog(0xd9e8ff, 170, 420);
  const kam = new THREE.PerspectiveCamera(FOV, RASIO, 10, 700);
  lampu(s, 100, opsi.hemat ? 1024 : 2048);

  s.add(tanah().bangun(0.035), gedung().bangun(), perabot().bangun());
  const b = bukit().bangun(0.02); b.scale.set(4, 4, 4); b.position.set(0, -2, -190); s.add(b);
  b.traverse((o) => { o.castShadow = false; });
  const hijau = new THREE.Mesh(new THREE.PlaneGeometry(900, 260), new THREE.MeshLambertMaterial({ color: 0x74c25c }));
  hijau.rotation.x = -Math.PI / 2; hijau.position.set(0, -1.2, -100); s.add(hijau);

  const kerja = tempaan(0.45); kerja.position.set(-9, 0, 15); s.add(kerja);
  const { tokoh, lengan } = kerja, kena = kerja.kena.clone().add(kerja.position);
  const cek = pakCek().bangun(); cek.position.set(43.5, 18, 12); cek.rotation.y = -0.35; s.add(cek);
  const kereta = lori().bangun(); kereta.position.set(-40, 0, 35.5); s.add(kereta);
  const langit = [[-120, 74, -150, 3.2, 1], [30, 86, -170, 3, 2], [110, 66, -150, 2.6, 3]].map(([x, y, z, k, n]) => {
    const g = awan(n).bangun(0); g.position.set(x, y, z); g.scale.setScalar(k); g.traverse((o) => { o.castShadow = false; }); s.add(g); return g;
  });

  const api = new THREE.PointLight(0xff8a2c, 420, 60, 1.6); api.position.set(21, 9, -6); s.add(api);
  const kilat = new THREE.PointLight(0xffa640, 0, 46, 1.6); kilat.position.set(kena.x, kena.y + 6, kena.z + 5); s.add(kilat);

  const N = 46;
  const geoKubus = new THREE.BoxGeometry(1, 1, 1);
  const percik = new THREE.InstancedMesh(geoKubus, new THREE.MeshBasicMaterial({ color: 0xffb928 }), N);
  percik.frustumCulled = false; s.add(percik);
  const p = Array.from({ length: N }, () => ({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, umur: 0 }));
  const A = 14;
  const asap = new THREE.InstancedMesh(geoKubus, new THREE.MeshLambertMaterial({ color: 0xf1f4ff }), A);
  asap.frustumCulled = false; s.add(asap);
  const m4 = new THREE.Matrix4();

  const [px, py] = opsi.posisi ?? [0.62, 0.7];
  const ukur = () => {
    const w = kanvas.clientWidth, h = kanvas.clientHeight;
    if (!w || !h) return;
    r.setPixelRatio(dpr);
    r.setSize(w, h, false);
    const penuhW = Math.max(w, (opsi.adegan ? opsi.adegan(w) : h) * RASIO), penuhH = penuhW / RASIO;
    kam.aspect = RASIO;
    kam.setViewOffset(penuhW, penuhH, (penuhW - w) * px, (penuhH - h) * py, w, h);
  };
  const amati = new ResizeObserver(() => { ukur(); gambar(waktu); });

  const tikus = { x: 0, y: 0, hx: 0, hy: 0 };
  const gerak = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    tikus.x = e.clientX / window.innerWidth - 0.5; tikus.y = e.clientY / window.innerHeight - 0.5; };

  const DAUR = 1.7;
  let waktu = 0, lalu = 0, fase = 0, terpukul = false, hidup = false, raf = 0, buang = false;
  const benih = acak(99);
  const semburkan = () => {
    kilat.intensity = 1400;
    for (const q of p) {
      const a = benih() * Math.PI * 2, k = 8 + benih() * 24;
      Object.assign(q, { x: kena.x + Math.cos(a) * 3.4, y: kena.y - 0.4, z: kena.z + Math.sin(a) * 3, vx: Math.cos(a) * k, vz: Math.sin(a) * k * 0.7, vy: 8 + benih() * 26, umur: 0.45 + benih() * 0.7 });
    }
  };
  const langkah = (dt: number) => {
    waktu += dt; fase += dt;
    if (fase >= DAUR) { fase -= DAUR; terpukul = false; }
    const f = fase / DAUR;
    const halus = (u: number) => (1 - Math.cos(Math.PI * u)) / 2;
    const sudut = f < 0.48 ? 0.4 + 0.55 * halus(f / 0.48) : f < 0.6 ? 0.95 * (1 - ((f - 0.48) / 0.12) ** 2) : f < 0.66 ? 0 : f < 0.72 ? 0.07 * Math.sin((f - 0.66) / 0.06 * Math.PI) : 0.4 * halus((f - 0.72) / 0.28);
    lengan.rotation.z = sudut;
    tokoh.position.y = f > 0.48 && f < 0.72 ? 0 : 0.35 * halus(f < 0.48 ? 1 - Math.abs(f / 0.24 - 1) : 0);
    if (f >= 0.6 && !terpukul) { terpukul = true; semburkan(); }
    kilat.intensity *= Math.exp(-dt * 9);
    api.intensity = 400 + 90 * Math.sin(waktu * 9) + 50 * Math.sin(waktu * 23);
    cek.rotation.y = -0.35 + 0.45 * Math.sin(waktu * 0.7) ** 3;
    kereta.position.x = -118 + ((waktu * 11 + 72) % 250);
    langit.forEach((g, i) => { g.position.x += dt * (1.2 + i * 0.5); if (g.position.x > 190) g.position.x = -210; });
    p.forEach((q, i) => {
      q.umur -= dt; q.vy -= 70 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      if (q.y < 0.3) { q.y = 0.3; q.vy *= -0.35; q.vx *= 0.6; q.vz *= 0.6; }
      const k = q.umur > 0 ? Math.min(1, q.umur * 2.4) * 0.85 : 0;
      m4.makeScale(k, k, k).setPosition(q.x, q.y, q.z); percik.setMatrixAt(i, m4);
    });
    percik.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < A; i++) {
      const u = (waktu * 0.13 + i / A) % 1, k = (1 + u * 4.2) * Math.min(1, u * 8) * (1 - u ** 4);
      m4.makeRotationY(i).scale(new THREE.Vector3(k, k, k)).setPosition(21.5 + u * u * 16 + Math.sin(i * 2.1) * u * 3, 50 + u * 26, -17 + Math.cos(i * 1.7) * 1.5); asap.setMatrixAt(i, m4);
    }
    asap.instanceMatrix.needsUpdate = true;
    const l = 1 - Math.exp(-dt * 3);
    tikus.hx += (tikus.x - tikus.hx) * l; tikus.hy += (tikus.y - tikus.hy) * l;
  };
  const gambar = (t: number) => {
    if (opsi.manual) while (waktu < t) langkah(1 / 60);
    kam.position.set(-9 + tikus.hx * 9, 29 - tikus.hy * 4, 130);
    kam.lookAt(-9 + tikus.hx * 2, 24, 0);
    r.render(s, kam);
  };
  let bingkai = 0, awalUkur = 0, turun = 0;
  const ulang = (kini: number) => {
    raf = 0;
    if (!hidup || buang) return;
    const dt = Math.min(0.05, (kini - lalu) / 1000 || 0.016);
    lalu = kini;
    langkah(dt); gambar(waktu);
    if (bingkai === 0) opsi.siap?.();
    bingkai++;
    if (bingkai === 6) awalUkur = kini;
    if (bingkai === 26 && turun < 2) {
      const rata = (kini - awalUkur) / 20;
      if (rata > 34) {
        turun++; bingkai = 1;
        if (turun === 1) { dpr = Math.min(dpr, 0.85); r.shadowMap.autoUpdate = false; ukur(); gambar(waktu); } else { hidup = false; opsi.lambat?.(); return; }
      }
    }
    raf = requestAnimationFrame(ulang);
  };
  ukur();
  if (!opsi.manual) { amati.observe(kanvas); window.addEventListener('pointermove', gerak, { passive: true }); }

  return {
    gambar,
    jalan: (v) => { hidup = v; if (v && !raf) { lalu = performance.now(); raf = requestAnimationFrame(ulang); } if (!v && raf) { cancelAnimationFrame(raf); raf = 0; } },
    pukul: () => { fase = DAUR * 0.48; terpukul = false; },
    buang: () => {
      buang = true; cancelAnimationFrame(raf); amati.disconnect(); window.removeEventListener('pointermove', gerak);
      s.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose?.(); });
      r.dispose();
    },
  };
}
