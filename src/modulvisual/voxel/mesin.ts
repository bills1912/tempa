import * as THREE from 'three';
import { lampu } from '../../mendarat/voxel/model';
import { acak } from '../../mendarat/voxel/mesin';
import { TEMA, dunia, type Dunia, type Tema } from './dunia';
import type { Mood } from '../Karakter';

export type V3 = [number, number, number];
/** Satu gerakan: mulai detik `t` selama `d`, menuju `p`/`k`/`r`, `h` = tinggi lompatan. */
export type Gerak = { t: number; d?: number; p?: V3; k?: number; r?: number; h?: number };
export type LabelAktor = { teks: string; warna?: string; kode?: boolean; y?: number; t?: number; bawah?: boolean };
export type Aktor = {
  id: string; rupa?: string; buat: () => THREE.Object3D; p: V3; k?: number; r?: number;
  masuk?: 'jatuh' | 'muncul' | 'diam' | V3; tunda?: number; jalur?: Gerak[]; h?: number; apung?: number;
  label?: LabelAktor; mood?: Mood; tolak?: boolean; data?: Record<string, unknown>;
  /** Pindah seketika, untuk benda yang sedang diseret. */
  seret?: boolean;
};
export type Tali = { id: string; dari: string; ke: string; warna: number; lurus?: boolean; tipis?: boolean };
export type EfekAdegan = { t: number; p: V3; jenis?: 'percik' | 'debu' | 'pesta'; warna?: number[]; n?: number };
export type Adegan = { tema: Tema; kam: { x: number; y: number; j: number }; aktor: Aktor[]; tali?: Tali[]; efek?: EfekAdegan[] };

type Segmen = { t0: number; t1: number; a: number[]; b: number[]; h: number; jatuh?: boolean };
type Hidup = { a: Aktor; o: THREE.Object3D; seg: Segmen[]; kini: number[]; pergi?: number };
type Data = { tinggi?: number; atur?: (d: unknown) => void; tik?: (t: number, s: number, d: Record<string, unknown>) => void; mood?: (m: Mood) => void; mulut?: (n: number) => void; tolak?: (x: boolean) => void; asap?: V3; papan?: boolean };
const HALUS = (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
const PANTUL = (u: number) => { const n = 7.5625, d = 2.75; return u < 1 / d ? n * u * u : u < 2 / d ? n * (u -= 1.5 / d) * u + 0.75 : u < 2.5 / d ? n * (u -= 2.25 / d) * u + 0.9375 : n * (u -= 2.625 / d) * u + 0.984375; };
const LEWAT = (u: number) => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;
const FOV = 30, RASIO = 16 / 9, KUBUS = new THREE.BoxGeometry(1, 1, 1);

export type PanggungVoxel = { atur: (a: Adegan, langsung?: boolean) => void; jalan: (hidup: boolean) => void; buang: () => void; keBidang: (nx: number, ny: number, z: number) => [number, number] };

export function pasangPanggung(kanvas: HTMLCanvasElement, opsi: { siap?: () => void; tenang?: boolean; bicara?: () => { id: string; n: number } | null; label?: Map<string, HTMLElement> } = {}): PanggungVoxel {
  const r = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const kecil = matchMedia('(max-width: 767px)').matches;
  let dpr = Math.min(window.devicePixelRatio || 1, 1.5), diam = !!opsi.tenang;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const s = new THREE.Scene(), kam = new THREE.PerspectiveCamera(FOV, RASIO, 10, 700);
  const fog = new THREE.Fog(0xffffff, 190, 430); s.fog = fog;
  const sinar = lampu(s, 88, kecil ? 1024 : 2048);
  const langit = s.children.find((o) => o instanceof THREE.HemisphereLight) as THREE.HemisphereLight;
  const kilat = new THREE.PointLight(0xffb060, 0, 60, 1.5); s.add(kilat);

  const label = opsi.label ?? new Map<string, HTMLElement>();
  const isi = new Map<string, Hidup>(), dunia2 = new Map<Tema, Dunia>();
  const tali = new Map<string, { m: THREE.InstancedMesh; a: THREE.Vector3; b: THREE.Vector3; k: number; d: Tali; mati?: boolean }>();
  let adegan: Adegan | null = null, tema: Tema | null = null, waktu = 1, sejak = 0, efek: EfekAdegan[] = [];
  const target = { x: 0, y: 24, j: 140 }, k2 = { x: 0, y: 24, j: 150 };

  const N = 150, partikel = new THREE.InstancedMesh(KUBUS, new THREE.MeshLambertMaterial(), N);
  partikel.frustumCulled = false; partikel.setColorAt(0, new THREE.Color()); s.add(partikel);
  const p = Array.from({ length: N }, () => ({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, u: 0, k: 1, g: 60 }));
  let ip = 0; const q = acak(5), m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), kw = new THREE.Color(), kw4 = new THREE.Quaternion(), eul = new THREE.Euler();
  const sembur = (e: EfekAdegan) => {
    const j = e.jenis ?? 'percik', warna = e.warna ?? (j === 'debu' ? [0xffffff, 0xe3e8f4] : j === 'pesta' ? [0xffb928, 0xff6420, 0x16ab8f, 0x2c5cf0, 0xff8fb0] : [0xffb928, 0xffe48a, 0xff7a24]);
    for (let i = 0; i < (e.n ?? (j === 'pesta' ? 60 : j === 'debu' ? 12 : 26)); i++) {
      const a = q() * Math.PI * 2, l = j === 'debu' ? 5 + q() * 7 : 8 + q() * 22, t = p[ip]!;
      Object.assign(t, { x: e.p[0], y: e.p[1], z: e.p[2], vx: Math.cos(a) * l, vz: Math.sin(a) * l * 0.6, vy: j === 'debu' ? 2 + q() * 5 : 14 + q() * (j === 'pesta' ? 42 : 24), u: j === 'pesta' ? 1.4 + q() * 1.1 : 0.5 + q() * 0.6, k: j === 'debu' ? 1.8 : 0.8 + q() * 0.6, g: j === 'debu' ? 4 : 60 });
      partikel.setColorAt(ip, kw.setHex(warna[Math.floor(q() * warna.length)]!)); ip = (ip + 1) % N;
    }
    partikel.instanceColor!.needsUpdate = true;
    if (j === 'percik') { kilat.position.set(e.p[0], e.p[1] + 5, e.p[2] + 6); kilat.intensity = 900; }
  };

  const buangObj = (o: THREE.Object3D) => o.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh) return; if (m.geometry !== KUBUS) m.geometry.dispose(); const mt = m.material as THREE.MeshBasicMaterial; mt.map?.dispose(); mt.dispose(); });
  const rupa = (a: Aktor) => a.rupa ?? a.id;
  const nilai = (h: Hidup) => {
    let v = h.seg[0]?.a ?? h.kini, y = 0;
    for (const g of h.seg) {
      if (sejak < g.t0) break;
      const u = Math.min(1, (sejak - g.t0) / (g.t1 - g.t0)), e = g.jatuh ? PANTUL(u) : HALUS(u);
      v = g.a.map((x, i) => x + (g.b[i]! - x) * (i === 3 && g.b[3]! > x ? Math.max(0, LEWAT(u)) : e));
      y = Math.sin(Math.PI * u) * g.h;
    }
    h.kini = v; return y;
  };

  const temaBaru = (n: Tema) => {
    if (n === tema) return; tema = n;
    if (!dunia2.has(n)) { const d = dunia(n); dunia2.set(n, d); s.add(d.grup); }
    dunia2.forEach((d, k) => { d.grup.visible = k === n; });
    const A = TEMA[n]; fog.color.setHex(A.kabut); sinar.color.setHex(A.matahari); sinar.intensity = A.kuat;
    langit.color.setHex(A.sekitar[0]); langit.groundColor.setHex(A.sekitar[1]); langit.intensity = A.sekitar[2];
    kanvas.style.background = `linear-gradient(${A.langit[0]}, ${A.langit[1]} 62%)`;
  };

  const atur = (baru: Adegan, langsung = false) => {
    const ganti = baru.tema !== tema;
    temaBaru(baru.tema);
    const ada = new Set(baru.aktor.map((a) => a.id));
    for (const [id, h] of isi) if (!ada.has(id)) { if (ganti || langsung || diam) { s.remove(h.o); buangObj(h.o); isi.delete(id); } else h.pergi ??= waktu; }
    sejak = langsung || diam ? 60 : 0; efek = langsung || diam ? [] : [...(baru.efek ?? [])];
    for (const a of baru.aktor) {
      let h = isi.get(a.id);
      const akhir = [...a.p, a.k ?? 1, a.r ?? 0], muncul = !h || h.pergi !== undefined;
      if (h && (rupa(h.a) !== rupa(a) || h.pergi !== undefined)) { s.remove(h.o); buangObj(h.o); const o = a.buat(); s.add(o); h = { a, o, seg: [], kini: h.kini }; isi.set(a.id, h); }
      if (!h) { const o = a.buat(); s.add(o); h = { a, o, seg: [], kini: akhir }; isi.set(a.id, h); }
      h.a = a; h.seg = [];
      let dari = h.kini, t = a.tunda ?? 0;
      if (muncul) {
        const m = a.masuk ?? 'muncul';
        if (m === 'diam' || (ganti && m === 'muncul' && !a.tunda)) dari = akhir;
        else if (m === 'jatuh') { h.seg.push({ t0: t, t1: t + 0.85, a: [a.p[0], a.p[1] + 62, a.p[2], a.k ?? 1, a.r ?? 0], b: akhir, h: 0, jatuh: true }); t += 0.85; dari = akhir; }
        else if (m === 'muncul') { h.seg.push({ t0: t, t1: t + 0.5, a: [...a.p, 0, a.r ?? 0], b: akhir, h: 3 }); t += 0.5; dari = akhir; }
        else { h.seg.push({ t0: t, t1: t + 1.3, a: [...m, a.k ?? 1, a.r ?? 0], b: akhir, h: a.h ?? 0 }); dari = akhir; }
      } else if (!a.jalur && !a.seret) {
        const jauh = Math.hypot(...akhir.slice(0, 3).map((x, i) => x - dari[i]!));
        if (jauh > 0.05 || akhir[3] !== dari[3] || akhir[4] !== dari[4]) h.seg.push({ t0: t, t1: t + Math.min(1.1, 0.45 + jauh * 0.012), a: dari, b: akhir, h: a.h ?? (jauh > 4 ? Math.min(14, jauh * 0.25) : 0) });
      }
      for (const g of a.jalur ?? []) { const b = [...(g.p ?? dari.slice(0, 3)), g.k ?? dari[3]!, g.r ?? dari[4]!]; h.seg.push({ t0: g.t, t1: g.t + (g.d ?? 0.6), a: dari, b, h: g.h ?? 0 }); dari = b; }
      if (!h.seg.length) h.kini = akhir;
      const d = h.o.userData as Data;
      d.tolak?.(!!a.tolak); d.mood?.(a.mood ?? 'senang'); d.atur?.(a.data);
      nilai(h); pasang(h, 0);
    }
    const tb = new Set((baru.tali ?? []).map((x) => x.id));
    for (const [id, x] of tali) if (!tb.has(id)) { s.remove(x.m); x.m.dispose(); (x.m.material as THREE.Material).dispose(); tali.delete(id); }
    for (const d of baru.tali ?? []) {
      const x = tali.get(d.id);
      if (x) x.d = d;
      else { const m = new THREE.InstancedMesh(KUBUS, new THREE.MeshLambertMaterial({ color: d.warna }), 26); m.frustumCulled = false; m.castShadow = true; s.add(m); tali.set(d.id, { m, a: new THREE.Vector3(), b: new THREE.Vector3(), k: langsung || diam ? 1 : 0, d }); }
    }
    adegan = baru; Object.assign(target, baru.kam);
    if (ganti || langsung || diam) Object.assign(k2, baru.kam);
    if (diam) { langkah(0.001); tali.forEach((x) => { x.k = 1; }); langkah(0.001); gambar(); }
  };

  const pasang = (h: Hidup, y: number) => {
    const [x, y0, z, k, ry] = h.kini as [number, number, number, number, number];
    const fase = h.a.id.length * 1.7 + (h.a.id.charCodeAt(h.a.id.length - 1) % 7), ap = h.a.apung ?? 0;
    h.o.position.set(x, y0 + y + (ap && !diam ? Math.sin(waktu * 1.8 + fase) * ap : 0), z);
    const pg = h.pergi === undefined ? 1 : Math.max(0, 1 - (waktu - h.pergi) / 0.28), kk = Math.max(0.0001, k * pg);
    h.o.scale.setScalar(kk); h.o.visible = kk > 0.01;
    h.o.rotation.set(0, ry, ap && !diam ? Math.sin(waktu * 1.3 + fase) * 0.035 : 0);
  };
  const puncak = (id: string, bawah: boolean, ke: THREE.Vector3) => { const h = isi.get(id); if (!h) return false; const t = (h.o.userData as Data).tinggi ?? 8; ke.copy(h.o.position); if (!bawah) ke.y += t * h.o.scale.y; ke.z += bawah ? 1.5 * h.o.scale.y : 0; return h.o.visible; };

  let asapT = 0, pembicara = '';
  const langkah = (dt: number) => {
    waktu += dt; sejak += dt;
    const bc = opsi.bicara?.() ?? null;
    if (pembicara && bc?.id !== pembicara) (isi.get(pembicara)?.o.userData as Data | undefined)?.mulut?.(0);
    pembicara = bc?.id ?? ''; if (bc) (isi.get(bc.id)?.o.userData as Data | undefined)?.mulut?.(bc.n);
    efek = efek.filter((e) => { if (sejak < e.t) return true; sembur(e); return false; });
    asapT += dt; const ngebul = asapT > 0.32; if (ngebul) asapT = 0;
    for (const [id, h] of isi) {
      if (h.pergi !== undefined && waktu - h.pergi > 0.3) { s.remove(h.o); buangObj(h.o); isi.delete(id); continue; }
      const y = nilai(h); pasang(h, y);
      const d = h.o.userData as Data; d.tik?.(waktu, sejak, h.a.data ?? {});
      if (ngebul && d.asap && h.o.visible && !diam) { const t = p[ip]!; const [ax, ay, az] = d.asap, k = h.o.scale.y; Object.assign(t, { x: h.o.position.x + ax * k, y: h.o.position.y + ay * k, z: h.o.position.z + az * k, vx: 3, vz: 0, vy: 9, u: 1.7, k: 2.4, g: 0 }); partikel.setColorAt(ip, kw.setHex(0xf4f6ff)); partikel.instanceColor!.needsUpdate = true; ip = (ip + 1) % N; }
    }
    const A = new THREE.Vector3(), B = new THREE.Vector3();
    for (const x of tali.values()) {
      const ok = puncak(x.d.dari, true, A) && puncak(x.d.ke, false, B);
      x.m.visible = ok; if (!ok) { x.k = 0; continue; }
      if (x.k === 0) x.b.copy(A); x.a.copy(A); x.b.lerp(B, diam ? 1 : 1 - Math.exp(-dt * 7)); x.k = 1;
      const l = x.a.distanceTo(x.b), n = Math.min(26, Math.max(2, Math.round(l / 1.5)));
      for (let i = 0; i < 26; i++) { const u = i / (n - 1), lk = i < n ? (x.d.tipis ? 0.8 : x.d.lurus ? 1.3 : i === n - 1 ? 2 : 0.75) : 0; v3.lerpVectors(x.a, x.b, Math.min(1, u)); if (!x.d.lurus) { v3.x += Math.sin(u * Math.PI) * Math.sin(waktu * 1.4 + x.d.id.length) * 1.1; } x.m.setMatrixAt(i, m4.makeScale(lk, x.d.lurus ? lk : lk * 1.3, lk).setPosition(v3)); }
      x.m.instanceMatrix.needsUpdate = true;
    }
    p.forEach((t, i) => {
      t.u -= dt; t.vy -= t.g * dt; t.x += t.vx * dt; t.y += t.vy * dt; t.z += t.vz * dt;
      if (t.y < 0.4 && t.u > 0) { t.y = 0.4; t.vy *= -0.35; t.vx *= 0.6; t.vz *= 0.6; }
      const k = t.u > 0 ? Math.min(1, t.u * 2.2) * t.k : 0;
      partikel.setMatrixAt(i, m4.compose(v3.set(t.x, t.y, t.z), kw4.setFromEuler(eul.set(t.g ? t.u * 5 : 0, i, 0)), new THREE.Vector3(k, k, k)));
    });
    partikel.instanceMatrix.needsUpdate = true;
    kilat.intensity *= Math.exp(-dt * 7);
    if (tema) dunia2.get(tema)!.tik(dt, waktu);
    const l = 1 - Math.exp(-dt * 3.2);
    k2.x += (target.x - k2.x) * l; k2.y += (target.y - k2.y) * l; k2.j += (target.j - k2.j) * l;
    tikus.hx += (tikus.x - tikus.hx) * l; tikus.hy += (tikus.y - tikus.hy) * l;
  };

  const tikus = { x: 0, y: 0, hx: 0, hy: 0 };
  const gerak = (e: PointerEvent) => { if (e.pointerType === 'touch') return; const k = kanvas.getBoundingClientRect(); tikus.x = (e.clientX - k.left) / k.width - 0.5; tikus.y = (e.clientY - k.top) / k.height - 0.5; };
  const lepas = () => { tikus.x = 0; tikus.y = 0; };
  let W = 0, H = 0;
  const gambar = () => {
    if (!W || !adegan) return;
    kam.position.set(k2.x + tikus.hx * 14, k2.y + k2.j * 0.12 - tikus.hy * 7, k2.j); kam.lookAt(k2.x + tikus.hx * 2, k2.y, 0);
    r.render(s, kam);
    for (const a of adegan.aktor) {
      if (!a.label) continue; const el = label.get(a.id), h = isi.get(a.id); if (!el || !h) continue;
      v3.copy(h.o.position); v3.y += (a.label.y ?? (h.o.userData as Data).tinggi ?? 8) * h.o.scale.y + (a.label.bawah ? 0 : 1.5); v3.project(kam);
      const w2 = el.offsetWidth / 2 + 6, x = Math.min(W - w2, Math.max(w2, ((v3.x + 1) / 2) * W)), y = Math.max(a.label.bawah ? 0 : el.offsetHeight + 4, ((1 - v3.y) / 2) * H);
      const op = h.o.visible && sejak >= (a.label.t ?? 0) ? Math.min(1, h.o.scale.y * 1.4) : 0;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, ${a.label.bawah ? 0 : -100}%)`; el.style.opacity = String(op);
    }
  };
  const ukur = () => {
    W = kanvas.clientWidth; H = kanvas.clientHeight; if (!W || !H) return;
    r.setPixelRatio(dpr); r.setSize(W, H, false); kam.aspect = W / H;
    kam.fov = kam.aspect < RASIO ? (2 * Math.atan((Math.tan((FOV * Math.PI) / 360) * RASIO) / kam.aspect) * 180) / Math.PI : FOV;
    kam.updateProjectionMatrix(); gambar();
  };
  const amati = new ResizeObserver(ukur); amati.observe(kanvas);
  kanvas.parentElement?.addEventListener('pointermove', gerak, { passive: true }); kanvas.parentElement?.addEventListener('pointerleave', lepas);

  let hidup = false, raf = 0, lalu = 0, bingkai = 0, awalUkur = 0, turun = 0, mati = false;
  const ulang = (kini: number) => {
    raf = 0; if (!hidup || mati || diam) return;
    const dt = Math.min(0.05, (kini - lalu) / 1000 || 0.016); lalu = kini;
    langkah(dt); gambar();
    if (++bingkai === 8) awalUkur = kini;
    if (bingkai === 32 && turun < 2) { const rata = (kini - awalUkur) / 24; if (rata > 36) { turun++; bingkai = 1; if (turun === 1) { dpr = Math.min(dpr, 0.8); r.shadowMap.enabled = !kecil; s.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m) m.needsUpdate = true; }); ukur(); } else if (rata > 90) { diam = true; if (adegan) atur(adegan, true); return; } } }
    raf = requestAnimationFrame(ulang);
  };
  ukur();
  return {
    keBidang(nx, ny, z) { const v = new THREE.Vector3(nx, ny, 0.5).unproject(kam), t = (z - kam.position.z) / (v.z - kam.position.z); return [kam.position.x + (v.x - kam.position.x) * t, kam.position.y + (v.y - kam.position.y) * t]; },
    atur: (a, l) => { atur(a, l); if (!bingkai) { gambar(); opsi.siap?.(); } },
    jalan: (v) => { hidup = v; if (v && !raf) { lalu = performance.now(); raf = requestAnimationFrame(ulang); } if (!v && raf) { cancelAnimationFrame(raf); raf = 0; } },
    buang: () => { mati = true; cancelAnimationFrame(raf); amati.disconnect(); kanvas.parentElement?.removeEventListener('pointermove', gerak); kanvas.parentElement?.removeEventListener('pointerleave', lepas); buangObj(s); r.dispose(); r.forceContextLoss(); },
  };
}
