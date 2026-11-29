/** Bagian bersama adegan 3D: karakter, konfeti, denyut ketikan, HUD checklist tahap kode. */
import { useEffect, useMemo, useRef, type MutableRefObject, type ReactNode } from 'react';
import { teksturKain, teksturKulit } from './tekstur';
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

/* ---------- karakter manusia (proporsi realistis, PBR kulit & kain) ---------- */
export type Pose = 'diam' | 'sorak' | 'kerja' | 'jalan';
export type GayaRambut = 'pendek' | 'panjang' | 'sanggul' | 'cepak';
export type Aksesori = 'helm' | 'topi' | 'kacamata' | 'topi-koki' | 'dasi';

/** Titik sendi yang dianimasikan (dimutasi langsung di useFrame, tanpa setState). */
export type Rangka = {
  badan: THREE.Group | null; kepala: THREE.Group | null; mata: THREE.Group | null;
  bahuKiri: THREE.Group | null; bahuKanan: THREE.Group | null; sikuKiri: THREE.Group | null; sikuKanan: THREE.Group | null;
  pahaKiri: THREE.Group | null; pahaKanan: THREE.Group | null; lututKiri: THREE.Group | null; lututKanan: THREE.Group | null;
};
export const rangkaKosong = (): Rangka => ({ badan: null, kepala: null, mata: null, bahuKiri: null, bahuKanan: null, sikuKiri: null, sikuKanan: null, pahaKiri: null, pahaKanan: null, lututKiri: null, lututKanan: null });

// Geometri dibagi semua karakter (dibuat sekali per modul, tidak per render/frame).
const GEO = (() => {
  const torso = new THREE.LatheGeometry([
    [0, 0], [0.148, 0], [0.16, 0.05], [0.146, 0.15], [0.152, 0.24], [0.182, 0.36], [0.196, 0.44], [0.18, 0.5], [0.12, 0.535], [0.05, 0.55], [0, 0.55],
  ].map(([x, y]) => new THREE.Vector2(x, y)), 40);
  const tungkai = (r1: number, r2: number, p: number) => { const g = new THREE.CylinderGeometry(r1, r2, p, 24, 1); return g; };
  return {
    torso,
    pinggul: new THREE.CapsuleGeometry(0.11, 0.1, 8, 24).rotateZ(Math.PI / 2),
    paha: tungkai(0.082, 0.064, 0.4), betis: tungkai(0.062, 0.046, 0.38), lutut: new THREE.SphereGeometry(0.064, 20, 14),
    lenganAtas: tungkai(0.056, 0.048, 0.29), lenganBawah: tungkai(0.046, 0.036, 0.26), sendi: new THREE.SphereGeometry(0.049, 16, 12),
    bahu: new THREE.SphereGeometry(0.074, 24, 16), tangan: new THREE.CapsuleGeometry(0.034, 0.05, 6, 14), jempol: new THREE.CapsuleGeometry(0.013, 0.03, 4, 8),
    leher: new THREE.CylinderGeometry(0.048, 0.056, 0.12, 20), kepala: new THREE.SphereGeometry(0.15, 48, 36),
    telinga: new THREE.SphereGeometry(0.03, 12, 10), hidung: new THREE.CapsuleGeometry(0.016, 0.03, 4, 10),
    putihMata: new THREE.SphereGeometry(0.021, 16, 12), iris: new THREE.SphereGeometry(0.0115, 12, 10),
    alis: new THREE.CapsuleGeometry(0.006, 0.035, 4, 8).rotateZ(Math.PI / 2), bibir: new THREE.TorusGeometry(0.03, 0.007, 8, 20, Math.PI),
    kubah: new THREE.SphereGeometry(0.158, 40, 24, 0, Math.PI * 2, 0, Math.PI / 1.85),
  };
})();

type BahanJenis = 'kain' | 'kulit' | 'karet' | 'plastik' | 'logam' | 'rambut';
function Bahan({ warna, jenis, kumpul, ekstra }: { warna: string; jenis: BahanJenis; kumpul?: (m: THREE.MeshPhysicalMaterial, warna: string) => void; ekstra?: Partial<THREE.MeshPhysicalMaterialParameters> }) {
  const pbr = jenis === 'kain' ? teksturKain('#ffffff', [5, 5]) : jenis === 'kulit' ? teksturKulit('#ffffff') : null;
  const sifat: Partial<THREE.MeshPhysicalMaterialParameters> = {
    kain: { roughness: 0.92, sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color('#ffffff').lerp(new THREE.Color(warna), 0.5) },
    // kulit: sheen kemerahan murah sebagai pengganti subsurface scattering
    kulit: { roughness: 0.58, sheen: 0.35, sheenRoughness: 0.4, sheenColor: new THREE.Color('#ff9a7a'), clearcoat: 0.08, clearcoatRoughness: 0.6 },
    karet: { roughness: 0.6, clearcoat: 0.4, clearcoatRoughness: 0.35 },
    plastik: { roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.15 },
    logam: { roughness: 0.28, metalness: 1 },
    rambut: { roughness: 0.48, sheen: 0.8, sheenRoughness: 0.3, sheenColor: new THREE.Color('#8a6a55'), anisotropy: 0.6 },
  }[jenis];
  return (
    <meshPhysicalMaterial ref={(m) => { if (m && kumpul) kumpul(m, warna); }} color={warna} {...(pbr ?? {})} {...sifat} transparent={!!kumpul} {...ekstra} />
  );
}

/** Tubuh manusia bersendi. Posisi kaki di y=0, tinggi ±1.69 × `tinggi`. */
export function Tubuh({ baju, celana = '#2b3240', sepatu = '#16181d', kulit = '#d6a074', rambut = '#1f1b18', gaya = 'pendek', aksesori, celemek, tinggi = 1, rangka, kumpul }: {
  baju: string; celana?: string; sepatu?: string; kulit?: string; rambut?: string; gaya?: GayaRambut; aksesori?: Aksesori; celemek?: string; tinggi?: number;
  rangka: MutableRefObject<Rangka>; kumpul?: (m: THREE.MeshPhysicalMaterial, warna: string) => void;
}) {
  const R = rangka.current;
  const B = (warna: string, jenis: BahanJenis, ekstra?: Partial<THREE.MeshPhysicalMaterialParameters>) => <Bahan warna={warna} jenis={jenis} kumpul={kumpul} ekstra={ekstra} />;
  const kaki = (sisi: -1 | 1) => (
    <group ref={(g) => { if (sisi < 0) R.pahaKiri = g; else R.pahaKanan = g; }} position={[sisi * 0.092, 0.83, 0]}>
      <mesh geometry={GEO.paha} position={[0, -0.2, 0]} castShadow>{B(celana, 'kain')}</mesh>
      <group ref={(g) => { if (sisi < 0) R.lututKiri = g; else R.lututKanan = g; }} position={[0, -0.4, 0]}>
        <mesh geometry={GEO.lutut} scale={[1, 0.8, 1]}>{B(celana, 'kain')}</mesh>
        <mesh geometry={GEO.betis} position={[0, -0.19, 0]} castShadow>{B(celana, 'kain')}</mesh>
        <RoundedBox args={[0.11, 0.075, 0.25]} radius={0.032} smoothness={4} position={[0, -0.395, 0.045]} castShadow>{B(sepatu, 'karet')}</RoundedBox>
        <mesh position={[0, -0.425, 0.045]}><boxGeometry args={[0.112, 0.016, 0.252]} />{B('#e7e5e4', 'karet')}</mesh>
      </group>
    </group>
  );
  const lengan = (sisi: -1 | 1) => (
    <group ref={(g) => { if (sisi < 0) R.bahuKiri = g; else R.bahuKanan = g; }} position={[sisi * 0.212, 1.3, 0]}>
      <mesh geometry={GEO.lenganAtas} position={[0, -0.15, 0]} castShadow>{B(baju, 'kain')}</mesh>
      <group ref={(g) => { if (sisi < 0) R.sikuKiri = g; else R.sikuKanan = g; }} position={[0, -0.3, 0]}>
        <mesh geometry={GEO.sendi}>{B(kulit, 'kulit')}</mesh>
        <mesh geometry={GEO.lenganBawah} position={[0, -0.13, 0]} castShadow>{B(kulit, 'kulit')}</mesh>
        <mesh geometry={GEO.tangan} position={[0, -0.3, 0.005]} scale={[1, 1, 0.75]} castShadow>{B(kulit, 'kulit')}</mesh>
        <mesh geometry={GEO.jempol} position={[sisi * -0.028, -0.275, 0.022]} rotation={[0.3, 0, sisi * 0.5]}>{B(kulit, 'kulit')}</mesh>
      </group>
    </group>
  );
  return (
    <group scale={tinggi}>
      <group ref={(g) => { R.badan = g; }}>
        {kaki(-1)}{kaki(1)}
        <mesh geometry={GEO.pinggul} position={[0, 0.86, 0]} scale={[1, 1, 0.78]} castShadow>{B(celana, 'kain')}</mesh>
        <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.153, 0.155, 0.035, 32]} />{B('#1c1917', 'karet')}</mesh>
        <mesh position={[0, 0.905, 0.147]}><boxGeometry args={[0.045, 0.03, 0.012]} />{B('#d4d4d8', 'logam')}</mesh>
        <mesh geometry={GEO.torso} position={[0, 0.88, 0]} scale={[1, 1, 0.64]} castShadow receiveShadow>{B(baju, 'kain')}</mesh>
        {/* kerah */}
        <mesh position={[0, 1.415, 0.006]} rotation={[0.25, 0, 0]}><torusGeometry args={[0.062, 0.014, 8, 28]} />{B(baju, 'kain')}</mesh>
        {[-1, 1].map((x) => <mesh key={x} geometry={GEO.bahu} position={[x * 0.188, 1.3, 0]} scale={[1, 0.86, 0.9]} castShadow>{B(baju, 'kain')}</mesh>)}
        {lengan(-1)}{lengan(1)}
        {celemek && (
          <group position={[0, 0.98, 0.128]}>
            <RoundedBox args={[0.3, 0.5, 0.018]} radius={0.008} smoothness={3} castShadow>{B(celemek, 'kain')}</RoundedBox>
            <mesh position={[0, -0.08, 0.012]}><boxGeometry args={[0.16, 0.1, 0.008]} />{B(celemek, 'kain', { color: new THREE.Color(celemek).multiplyScalar(0.85) })}</mesh>
            {[-1, 1].map((x) => <mesh key={x} position={[x * 0.09, 0.32, -0.03]} rotation={[0.25, 0, x * -0.2]}><boxGeometry args={[0.022, 0.2, 0.008]} />{B(celemek, 'kain')}</mesh>)}
          </group>
        )}
        {aksesori === 'dasi' && (
          <group position={[0, 1.26, 0.124]} rotation={[-0.12, 0, 0]}>
            <mesh position={[0, 0.1, 0]}><boxGeometry args={[0.04, 0.035, 0.02]} />{B('#1e293b', 'kain')}</mesh>
            <mesh position={[0, -0.05, 0]} scale={[1, 1, 0.3]}><coneGeometry args={[0.035, 0.26, 4, 1]} />{B('#1e293b', 'kain')}</mesh>
          </group>
        )}
        <mesh geometry={GEO.leher} position={[0, 1.45, -0.005]}>{B(kulit, 'kulit')}</mesh>
        <group ref={(g) => { R.kepala = g; }} position={[0, 1.6, 0]}>
          <mesh geometry={GEO.kepala} scale={[0.9, 1.06, 0.98]} castShadow>{B(kulit, 'kulit')}</mesh>
          {/* rahang lembut */}
          <mesh position={[0, -0.075, 0.03]} scale={[0.75, 0.55, 0.8]}><sphereGeometry args={[0.12, 28, 20]} />{B(kulit, 'kulit')}</mesh>
          {[-1, 1].map((x) => <mesh key={x} geometry={GEO.telinga} position={[x * 0.134, 0, -0.005]} scale={[0.45, 1, 0.75]}>{B(kulit, 'kulit')}</mesh>)}
          <mesh geometry={GEO.hidung} position={[0, -0.012, 0.146]} rotation={[0.25, 0, 0]}>{B(kulit, 'kulit')}</mesh>
          <group ref={(g) => { R.mata = g; }} position={[0, 0.022, 0.123]}>
            {[-1, 1].map((x) => (
              <group key={x} position={[x * 0.048, 0, 0]}>
                <mesh geometry={GEO.putihMata}><meshPhysicalMaterial color="#f5f3ef" roughness={0.15} clearcoat={1} /></mesh>
                <mesh geometry={GEO.iris} position={[0, 0, 0.014]}><meshPhysicalMaterial color="#2a1a12" roughness={0.1} clearcoat={1} clearcoatRoughness={0.02} /></mesh>
              </group>
            ))}
          </group>
          {[-1, 1].map((x) => <mesh key={x} geometry={GEO.alis} position={[x * 0.05, 0.062, 0.135]} rotation={[0, 0, x * -0.12]}>{B(rambut, 'rambut')}</mesh>)}
          <mesh geometry={GEO.bibir} position={[0, -0.072, 0.128]} rotation={[0.2, 0, Math.PI]} scale={[0.9, 0.55, 1]}>{B('#9a4a3c', 'kulit')}</mesh>
          {/* rambut */}
          {gaya !== 'cepak' && <mesh geometry={GEO.kubah} position={[0, 0.02, -0.008]} scale={[0.95, 1.12, 1.04]} rotation={[-0.25, 0, 0]} castShadow>{B(rambut, 'rambut')}</mesh>}
          {gaya === 'cepak' && <mesh geometry={GEO.kubah} position={[0, 0.025, -0.005]} scale={[0.92, 1.0, 1.0]} rotation={[-0.3, 0, 0]}>{B(rambut, 'rambut')}</mesh>}
          {gaya === 'panjang' && <RoundedBox args={[0.29, 0.34, 0.1]} radius={0.045} smoothness={4} position={[0, -0.1, -0.095]} castShadow>{B(rambut, 'rambut')}</RoundedBox>}
          {gaya === 'sanggul' && <mesh position={[0, 0.1, -0.15]}><sphereGeometry args={[0.072, 24, 18]} />{B(rambut, 'rambut')}</mesh>}
          {aksesori === 'helm' && (
            <group position={[0, 0.05, -0.005]}>
              <mesh scale={[0.98, 1, 1.05]} castShadow><sphereGeometry args={[0.172, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />{B('#facc15', 'plastik')}</mesh>
              <mesh position={[0, 0.09, 0]} scale={[0.22, 0.6, 1.08]}><sphereGeometry args={[0.172, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />{B('#eab308', 'plastik')}</mesh>
              <mesh position={[0, 0.002, 0.05]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.165, 0.235, 40, 1, -Math.PI * 0.12, Math.PI * 1.24]} />{B('#eab308', 'plastik', { side: THREE.DoubleSide })}</mesh>
            </group>
          )}
          {aksesori === 'topi' && (
            <group position={[0, 0.09, 0]}>
              <mesh castShadow><cylinderGeometry args={[0.152, 0.16, 0.11, 32]} />{B('#1e293b', 'kain')}</mesh>
              <mesh position={[0, -0.045, 0.13]} rotation={[0.12, 0, 0]}><boxGeometry args={[0.24, 0.014, 0.12]} />{B('#0f172a', 'karet')}</mesh>
              <mesh position={[0, 0.0, 0.156]}><boxGeometry args={[0.05, 0.045, 0.008]} />{B('#facc15', 'logam')}</mesh>
            </group>
          )}
          {aksesori === 'topi-koki' && (
            <group position={[0, 0.12, 0]}>
              <mesh castShadow><cylinderGeometry args={[0.142, 0.15, 0.12, 32]} />{B('#f8fafc', 'kain')}</mesh>
              <mesh position={[0, 0.1, 0]} scale={[1, 0.75, 1]}><sphereGeometry args={[0.165, 24, 18]} />{B('#f8fafc', 'kain')}</mesh>
            </group>
          )}
          {aksesori === 'kacamata' && (
            <group position={[0, 0.022, 0.142]}>
              {[-1, 1].map((x) => (
                <group key={x} position={[x * 0.048, 0, 0]}>
                  <mesh><torusGeometry args={[0.032, 0.0055, 10, 32]} />{B('#0f172a', 'plastik')}</mesh>
                  <mesh><circleGeometry args={[0.031, 24]} /><meshPhysicalMaterial transmission={1} roughness={0.02} thickness={0.01} ior={1.5} transparent opacity={0.25} color="#dbeafe" /></mesh>
                </group>
              ))}
              <mesh><boxGeometry args={[0.03, 0.006, 0.006]} />{B('#0f172a', 'plastik')}</mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
}

/** Animasi sendi bersama (dipanggil di useFrame). Semua transisi diredam (damp) agar halus antar-pose. */
export function animasiRangka(R: Rangka, pose: Pose, t: number, dt: number, kecepatan = 1) {
  const k = 9;
  const jalan = pose === 'jalan', sorak = pose === 'sorak', kerja = pose === 'kerja';
  const ayun = Math.sin(t * 8.5 * kecepatan);
  const nap = Math.sin(t * 1.6) * 0.5 + 0.5; // napas
  if (R.badan) {
    R.badan.position.y = damp(R.badan.position.y, jalan ? Math.abs(Math.cos(t * 8.5 * kecepatan)) * 0.025 : sorak ? Math.abs(Math.sin(t * 7)) * 0.14 : 0, 14, dt);
    R.badan.rotation.y = damp(R.badan.rotation.y, jalan ? ayun * 0.06 : 0, k, dt);
    R.badan.scale.y = 1 + (jalan || sorak ? 0 : nap * 0.006);
  }
  if (R.pahaKiri && R.pahaKanan && R.lututKiri && R.lututKanan) {
    R.pahaKiri.rotation.x = damp(R.pahaKiri.rotation.x, jalan ? ayun * 0.5 : sorak ? -0.15 : 0, k, dt);
    R.pahaKanan.rotation.x = damp(R.pahaKanan.rotation.x, jalan ? -ayun * 0.5 : sorak ? -0.15 : 0, k, dt);
    R.lututKiri.rotation.x = damp(R.lututKiri.rotation.x, jalan ? Math.max(0, -ayun) * 0.75 : sorak ? 0.3 : 0.02, k, dt);
    R.lututKanan.rotation.x = damp(R.lututKanan.rotation.x, jalan ? Math.max(0, ayun) * 0.75 : sorak ? 0.3 : 0.02, k, dt);
  }
  if (R.bahuKiri && R.bahuKanan && R.sikuKiri && R.sikuKanan) {
    R.bahuKiri.rotation.z = damp(R.bahuKiri.rotation.z, sorak ? -2.7 + Math.sin(t * 7) * 0.15 : -0.07, k, dt);
    R.bahuKanan.rotation.z = damp(R.bahuKanan.rotation.z, sorak ? 2.7 - Math.sin(t * 7) * 0.15 : 0.07, k, dt);
    R.bahuKiri.rotation.x = damp(R.bahuKiri.rotation.x, jalan ? -ayun * 0.42 : kerja ? -0.35 : Math.sin(t * 1.3) * 0.02, k, dt);
    R.bahuKanan.rotation.x = damp(R.bahuKanan.rotation.x, jalan ? ayun * 0.42 : kerja ? -0.75 + Math.sin(t * 5.5) * 0.18 : Math.sin(t * 1.3 + 1) * 0.02, k, dt);
    R.sikuKiri.rotation.x = damp(R.sikuKiri.rotation.x, jalan ? -0.3 : kerja ? -1.1 : sorak ? -0.2 : -0.12, k, dt);
    R.sikuKanan.rotation.x = damp(R.sikuKanan.rotation.x, jalan ? -0.3 : kerja ? -0.9 + Math.sin(t * 5.5 + 0.6) * 0.25 : sorak ? -0.2 : -0.12, k, dt);
  }
  if (R.kepala) {
    R.kepala.rotation.x = damp(R.kepala.rotation.x, kerja ? 0.28 : sorak ? -0.18 : 0, 6, dt);
  }
  if (R.mata) {
    // berkedip ±setiap 3,7 detik
    const f = (t % 3.7) / 3.7;
    R.mata.scale.y = f > 0.965 ? 0.12 : 1;
  }
}

export function Karakter({ baju, kulit = '#d6a074', rambut = '#1f1b18', aksesori, pose = 'diam', poseRef, skala = 1, posisi = [0, 0, 0], rotasiY = 0, celemek, gaya }: {
  baju: string; kulit?: string; rambut?: string; aksesori?: Aksesori; pose?: Pose; poseRef?: MutableRefObject<Pose>; skala?: number; posisi?: [number, number, number]; rotasiY?: number; celemek?: string; gaya?: GayaRambut;
}) {
  const rangka = useRef<Rangka>(rangkaKosong());
  const fase = useMemo(() => Math.random() * 10, []);
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime + fase;
    const R = rangka.current;
    animasiRangka(R, poseRef?.current ?? pose, t, Math.min(dt, 0.05));
    if (R.kepala && (poseRef?.current ?? pose) === 'diam') R.kepala.rotation.y = Math.sin(t * 0.5) * 0.15;
  });
  return (
    <group position={posisi} rotation={[0, rotasiY, 0]} scale={skala * 0.95}>
      <Tubuh baju={baju} kulit={kulit} rambut={rambut} aksesori={aksesori} celemek={celemek} gaya={gaya} rangka={rangka} />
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
