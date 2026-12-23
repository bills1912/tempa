import * as THREE from 'three';
import { TOKOH } from './model';
import type { Mood, Siapa } from '../Karakter';

const simpan = new Map<string, string>();
let gagal = false;
const kunci = (s: Siapa, m: Mood, tolak: boolean, n = 0) => `${s}-${tolak ? 'tolak' : m}-${n}`;

/** Potret tokoh per ekspresi, dirender sekali dari model yang sama dengan panggung. */
export function siapkanPotret(siapa: Siapa[]) {
  const perlu = siapa.filter((s) => !simpan.has(kunci(s, 'senang', false)));
  if (gagal || !perlu.length) return;
  try {
    const c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setSize(144, 144, false);
    const s = new THREE.Scene(), kam = new THREE.PerspectiveCamera(26, 1, 1, 200);
    s.add(new THREE.HemisphereLight(0xffffff, 0x8890b0, 2.2)); const m = new THREE.DirectionalLight(0xfff0d6, 2.4); m.position.set(-20, 40, 50); s.add(m);
    for (const n of perlu) {
      const t = TOKOH[n](), h = t.userData.tinggi; t.rotation.y = 0.32; s.add(t);
      kam.position.set(0, h * 0.62, h * 2.35); kam.lookAt(n === 'bara' ? 1.5 : 0.5, h * 0.48, 0);
      for (const [x, tolak] of [...(['senang', 'mikir', 'kaget', 'sedih', 'bangga', 'jelas'] as Mood[]).map((q) => [q, false] as const), ['sedih', true] as const]) {
        (t.userData as unknown as { tolak?: (b: boolean) => void }).tolak?.(tolak); t.userData.mood(x); t.userData.tik(1, 9, {});
        for (const b of [0, 1, 2, 3]) { t.userData.mulut(b); r.render(s, kam); simpan.set(kunci(n, x, tolak, b), c.toDataURL('image/png')); }
        t.userData.mulut(0);
      }
      s.remove(t);
    }
    r.dispose(); r.forceContextLoss();
  } catch { gagal = true; }
}
export const potret = (s: Siapa, m: Mood, tolak = false, n = 0) => simpan.get(kunci(s, m, tolak && s === 'cek', n));
