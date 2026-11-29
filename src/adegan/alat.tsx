/** Bagian bersama adegan 3D: karakter, konfeti, denyut ketikan, HUD checklist tahap kode. */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { Check } from 'lucide-react';
import { cx } from '../components/ui';

export const damp = THREE.MathUtils.damp;

/** Nilai 1 → 0 yang dipicu setiap ketikan (dibaca di useFrame). */
export function useDenyut(denyut: number) {
  // Sengaja tanpa useFrame agar bisa dipakai di luar <Canvas>.
  const r = useRef(0);
  useEffect(() => {
    if (!denyut) return;
    r.current = 1;
    let id = 0, akhir = performance.now();
    const loop = (t: number) => { r.current = damp(r.current, 0, 5, (t - akhir) / 1000); akhir = t; if (r.current > 0.01) id = requestAnimationFrame(loop); else r.current = 0; };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [denyut]);
  return r;
}

/* ---------- karakter sederhana ---------- */
export type Pose = 'diam' | 'sorak' | 'kerja' | 'jalan';
export function Karakter({ baju, kulit = '#d6a074', rambut = '#1f1b18', aksesori, pose = 'diam', skala = 1, posisi = [0, 0, 0], rotasiY = 0, celemek }: {
  baju: string; kulit?: string; rambut?: string; aksesori?: 'helm' | 'topi' | 'kacamata' | 'topi-koki'; pose?: Pose; skala?: number; posisi?: [number, number, number]; rotasiY?: number; celemek?: string;
}) {
  const g = useRef<THREE.Group>(null!);
  const tanganKiri = useRef<THREE.Group>(null!);
  const tanganKanan = useRef<THREE.Group>(null!);
  const fase = useMemo(() => Math.random() * 10, []);
  useFrame((s) => {
    const t = s.clock.elapsedTime + fase;
    const sorak = pose === 'sorak';
    g.current.position.y = posisi[1] + (sorak ? Math.abs(Math.sin(t * 8)) * 0.18 : pose === 'jalan' ? Math.abs(Math.sin(t * 10)) * 0.04 : Math.sin(t * 2) * 0.006);
    tanganKiri.current.rotation.z = sorak ? 2.6 + Math.sin(t * 8) * 0.2 : pose === 'jalan' ? Math.sin(t * 10) * 0.3 : -0.12;
    tanganKanan.current.rotation.z = sorak ? -2.6 - Math.sin(t * 8) * 0.2 : pose === 'kerja' ? -1.2 + Math.sin(t * 6) * 0.35 : pose === 'jalan' ? -Math.sin(t * 10) * 0.3 : 0.12;
    tanganKanan.current.rotation.x = pose === 'kerja' ? -0.8 : 0;
  });
  return (
    <group ref={g} position={posisi} rotation={[0, rotasiY, 0]} scale={skala}>
      {[-0.1, 0.1].map((x) => <mesh key={x} position={[x, 0.36, 0]} castShadow><capsuleGeometry args={[0.085, 0.5, 10, 24]} /><meshStandardMaterial color="#2b3240" /></mesh>)}
      <mesh position={[0, 0.95, 0]} castShadow><capsuleGeometry args={[0.21, 0.36, 12, 32]} /><meshPhysicalMaterial color={baju} roughness={0.75} sheen={1} sheenRoughness={0.6} sheenColor="#ffffff" /></mesh>
      {celemek && <RoundedBox args={[0.3, 0.42, 0.04]} radius={0.02} position={[0, 0.85, 0.2]}><meshStandardMaterial color={celemek} /></RoundedBox>}
      <group ref={tanganKiri} position={[-0.29, 1.12, 0]}><mesh position={[0, -0.22, 0]} castShadow><capsuleGeometry args={[0.065, 0.36, 10, 20]} /><meshStandardMaterial color={baju} /></mesh><mesh position={[0, -0.46, 0]}><sphereGeometry args={[0.06, 12, 12]} /><meshStandardMaterial color={kulit} /></mesh></group>
      <group ref={tanganKanan} position={[0.29, 1.12, 0]}><mesh position={[0, -0.22, 0]} castShadow><capsuleGeometry args={[0.065, 0.36, 10, 20]} /><meshStandardMaterial color={baju} /></mesh><mesh position={[0, -0.46, 0]}><sphereGeometry args={[0.06, 12, 12]} /><meshStandardMaterial color={kulit} /></mesh></group>
      <group position={[0, 1.44, 0]}>
        <mesh castShadow><sphereGeometry args={[0.17, 40, 40]} /><meshStandardMaterial color={kulit} /></mesh>
        {[-0.06, 0.06].map((x) => <mesh key={x} position={[x, 0.02, 0.155]}><sphereGeometry args={[0.018, 8, 8]} /><meshStandardMaterial color="#111827" /></mesh>)}
        <mesh position={[0, -0.06, 0.155]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.035, 0.008, 6, 16, Math.PI]} /><meshStandardMaterial color="#7c2d12" /></mesh>
        <mesh position={[0, 0.06, -0.01]} scale={[1.05, 0.75, 1.05]}><sphereGeometry args={[0.172, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={rambut} /></mesh>
        {aksesori === 'helm' && <mesh position={[0, 0.07, 0]}><sphereGeometry args={[0.19, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#facc15" roughness={0.35} /></mesh>}
        {aksesori === 'topi' && <group position={[0, 0.1, 0]}><mesh><cylinderGeometry args={[0.17, 0.18, 0.12, 24]} /><meshStandardMaterial color="#1e293b" /></mesh><mesh position={[0, -0.05, 0.14]}><boxGeometry args={[0.26, 0.02, 0.14]} /><meshStandardMaterial color="#0f172a" /></mesh></group>}
        {aksesori === 'topi-koki' && <group position={[0, 0.16, 0]}><mesh><cylinderGeometry args={[0.15, 0.16, 0.14, 24]} /><meshStandardMaterial color="#f8fafc" /></mesh><mesh position={[0, 0.1, 0]}><sphereGeometry args={[0.17, 16, 16]} /><meshStandardMaterial color="#f8fafc" /></mesh></group>}
        {aksesori === 'kacamata' && <group position={[0, 0.02, 0.16]}>{[-0.06, 0.06].map((x) => <mesh key={x} position={[x, 0, 0]}><torusGeometry args={[0.04, 0.008, 8, 24]} /><meshStandardMaterial color="#0f172a" /></mesh>)}</group>}
      </group>
    </group>
  );
}

/* ---------- konfeti 3D ---------- */
export function Konfeti({ picu, asal = [0, 1.5, 0], warna }: { picu: unknown; asal?: [number, number, number]; warna: string[] }) {
  const N = 60;
  const ref = useRef<THREE.InstancedMesh>(null!);
  const data = useMemo(() => Array.from({ length: N }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), hidup: 0 })), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => {
    if (!picu) return;
    data.forEach((d) => {
      d.p.set(...asal);
      d.v.set((Math.random() - 0.5) * 4, 3 + Math.random() * 3, (Math.random() - 0.5) * 4);
      d.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      d.hidup = 2.2;
    });
  }, [picu]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) ref.current.setColorAt(i, c.set(warna[i % warna.length]!));
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [warna]);
  useFrame((_, dt) => {
    data.forEach((d, i) => {
      if (d.hidup > 0) {
        d.hidup -= dt; d.v.y -= 7 * dt; d.p.addScaledVector(d.v, dt); d.r.x += dt * 6; d.r.y += dt * 4;
        if (d.p.y < 0.02) { d.p.y = 0.02; d.v.set(0, 0, 0); }
      }
      dummy.position.copy(d.p); dummy.rotation.copy(d.r); dummy.scale.setScalar(d.hidup > 0 ? 1 : 0.0001); dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[undefined, undefined, N]}><planeGeometry args={[0.07, 0.11]} /><meshStandardMaterial side={THREE.DoubleSide} /></instancedMesh>;
}

/* ---------- HUD checklist tahap kode ---------- */
export function HudTahap({ judul, tahap, lulus, ekstra }: { judul: string; tahap: { label: string; ok: boolean }[]; lulus: boolean; ekstra?: ReactNode }) {
  const n = tahap.filter((t) => t.ok).length;
  return (
    <div className="pointer-events-none absolute left-2.5 top-2.5 flex max-w-[48%] flex-col gap-1.5">
      <div className="rounded-2xl border border-stone-200/70 bg-permukaan/85 p-2 text-[10px] leading-tight shadow-lembut backdrop-blur">
        <div className="mb-1 flex items-center justify-between gap-2 font-bold text-stone-700"><span>{judul}</span><span className="font-mono text-stone-400">{lulus ? tahap.length : n}/{tahap.length}</span></div>
        <ol className="space-y-[3px]">
          {tahap.map((t) => {
            const ok = lulus || t.ok;
            return (
              <li key={t.label} className={cx('flex items-center gap-1.5 transition-colors', ok ? 'text-stone-800' : 'text-stone-400')}>
                <span className={cx('grid size-3.5 shrink-0 place-items-center rounded-full transition-all', ok ? 'scale-110 bg-emerald-500 text-white' : 'border border-stone-300')}>{ok && <Check className="size-2.5" strokeWidth={4} />}</span>
                {t.label}
              </li>
            );
          })}
        </ol>
      </div>
      {ekstra}
    </div>
  );
}

/** Label kecil mengambang (DOM) untuk HUD kanan atas. */
export function HudPojok({ children }: { children: ReactNode }) {
  return <div className="pointer-events-none absolute right-2.5 top-2.5 rounded-2xl border border-stone-200/70 bg-permukaan/85 px-2.5 py-1.5 text-[11px] font-semibold text-stone-700 shadow-lembut backdrop-blur">{children}</div>;
}
