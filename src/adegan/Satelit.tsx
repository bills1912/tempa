/**
 * Diorama Misi Satelit: satelit Garuda-1 melayang di atas medan petak (data dari misi).
 * Ketikan = berkas pindai satelit; tahap kode membuka lapisan analisis; lulus = hasil analisis ditampilkan 3D.
 * Mode: ndvi, awan, zona, pulau, banjir.
 */
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { LantaiKilap, Panggung, useWarna } from './Panggung';
import { teksturRiak } from './tekstur';
import { HudPojok, HudTahap, Konfeti, damp, useDenyut } from './alat';

type T = { label: string; ok: boolean };
const S = 0.42;

function SatelitModel({ denyut }: { denyut: MutableRefObject<number> }) {
  const w = useWarna();
  const g = useRef<THREE.Group>(null!);
  const sinar = useRef<THREE.Mesh>(null!);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    g.current.position.set(Math.sin(t * 0.35) * 0.9, 2.3 + Math.sin(t * 0.8) * 0.06, Math.cos(t * 0.35) * 0.4 - 0.2);
    g.current.rotation.y = t * 0.2;
    const m = sinar.current.material as THREE.MeshBasicMaterial;
    m.opacity = 0.05 + denyut.current * 0.35;
  });
  return (
    <group ref={g}>
      <RoundedBox args={[0.3, 0.26, 0.3]} radius={0.04} castShadow><meshStandardMaterial color="#e5e7eb" metalness={0.7} roughness={0.25} /></RoundedBox>
      {[-1, 1].map((d) => (
        <group key={d} position={[d * 0.42, 0, 0]}>
          <mesh rotation={[0, 0, 0]}><boxGeometry args={[0.5, 0.02, 0.22]} /><meshStandardMaterial color="#1d4ed8" metalness={0.6} roughness={0.2} emissive="#1e40af" emissiveIntensity={0.3} /></mesh>
          <mesh position={[-d * 0.16, 0, 0]}><boxGeometry args={[0.04, 0.02, 0.02]} /><meshStandardMaterial color="#94a3b8" /></mesh>
        </group>
      ))}
      <mesh position={[0, -0.16, 0]}><cylinderGeometry args={[0.05, 0.08, 0.06, 16]} /><meshStandardMaterial color={w.aksen} /></mesh>
      <mesh ref={sinar} position={[0, -1.25, 0]}><coneGeometry args={[0.9, 2.2, 32, 1, true]} /><meshBasicMaterial color={w.aksenMuda} transparent opacity={0.05} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} /></mesh>
    </group>
  );
}

/** Petak medan dengan warna & tinggi animasi. */
function Petak({ x, z, warna, tinggi, terang = 0 }: { x: number; z: number; warna: string; tinggi: number; terang?: number }) {
  const m = useRef<THREE.Mesh>(null!);
  const mat = useRef<THREE.MeshStandardMaterial>(null!);
  const c = useMemo(() => new THREE.Color(), []);
  useFrame((_, dt) => {
    const h = damp(m.current.scale.y, tinggi, 4, dt); m.current.scale.y = h; m.current.position.y = h / 2;
    mat.current.color.lerp(c.set(warna), Math.min(1, dt * 4));
    mat.current.emissiveIntensity = damp(mat.current.emissiveIntensity, terang, 4, dt);
  });
  return <mesh ref={m} position={[x, 0.05, z]} scale={[1, 0.1, 1]} castShadow receiveShadow><boxGeometry args={[S * 0.96, 1, S * 0.96]} /><meshStandardMaterial ref={mat} color={warna} emissive="#f43f5e" emissiveIntensity={0} roughness={0.8} /></mesh>;
}

const xy = (r: number, c: number, R: number, C: number) => [(c - (C - 1) / 2) * S, (r - (R - 1) / 2) * S] as const;

export default function Satelit({ mode, tahap, lulus, denyut }: { mode: string; tahap: T[]; lulus: boolean; denyut: number }) {
  const w = useWarna();
  const dRef = useDenyut(denyut);
  const okN = tahap.filter((t) => t.ok).length;
  const p = lulus ? 1 : okN / tahap.length;
  const [pesta, setPesta] = useState(0);
  useEffect(() => { if (lulus) setPesta((x) => x + 1); }, [lulus]);
  const judul = { ndvi: 'Pengolah NDVI', awan: 'Masker awan', zona: 'Statistik zona', pulau: 'Penghitung pulau', banjir: 'Deteksi banjir' }[mode] ?? 'Analisis';
  const pojok = { ndvi: lulus ? 'Peta NDVI selesai — pohon tumbuh di vegetasi rapat' : `Lapisan NDVI ${Math.round(p * 100)}%`, awan: lulus ? '75% citra tertutup awan' : 'Citra Garuda-1 · musim hujan', zona: lulus ? 'Rata-rata NDVI per kelas' : 'Kabupaten — 3 kelas lahan', pulau: lulus ? '5 pulau · terbesar 5 piksel' : 'Masker daratan 1/0', banjir: lulus ? '3 genangan baru terdeteksi' : 'Sebelum vs sesudah hujan' }[mode];
  return (
    <Panggung hdri="sky" kamera={[0.3, 4.3, 5.0]} target={[0, 0.35, 0]} label={`Adegan 3D satelit: ${mode}`}
      hud={<><HudTahap judul={judul} tahap={tahap} lulus={lulus} /><HudPojok>{pojok}</HudPojok></>}>
      <LantaiKilap bulat ukuran={5.4} warna={w.gelap ? '#14161b' : '#d5d9e0'} kekasaran={0.7} kuat={0.6} />
      <SatelitModel denyut={dRef} />
      {mode === 'ndvi' && <Ndvi p={p} lulus={lulus} />}
      {mode === 'awan' && <Awan tahap={tahap} lulus={lulus} />}
      {mode === 'zona' && <Zona lulus={lulus} p={p} />}
      {mode === 'pulau' && <Pulau lulus={lulus} p={p} />}
      {mode === 'banjir' && <Banjir lulus={lulus} p={p} />}
      <Konfeti picu={pesta} asal={[0, 2, 0]} warna={[w.aksen, '#22c55e', '#38bdf8', '#facc15']} />
    </Panggung>
  );
}

/* ---------- NDVI ---------- */
const acak = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function warnaNdvi(v: number) { return v < 0 ? '#3b82f6' : v < 0.2 ? '#d6b48a' : v < 0.5 ? '#a3e635' : '#15803d'; }
function Ndvi({ p, lulus }: { p: number; lulus: boolean }) {
  const N = 8;
  const nilai = useMemo(() => Array.from({ length: N * N }, (_, i) => { const r = Math.floor(i / N), c = i % N; const d = Math.hypot(r - 2, c - 6); return d < 1.6 ? -0.4 : Math.min(0.9, (Math.sin(r * 0.9) + Math.cos(c * 0.7)) * 0.3 + 0.35 + (acak(i) - 0.5) * 0.3); }), []);
  return (
    <group>
      {nilai.map((v, i) => {
        const r = Math.floor(i / N), c = i % N; const [x, z] = xy(r, c, N, N);
        const terbuka = lulus || acak(i + 9) < p;
        return (
          <group key={i}>
            <Petak x={x} z={z} warna={terbuka ? warnaNdvi(v) : '#9ca3af'} tinggi={terbuka ? (v < 0 ? 0.05 : 0.1 + Math.max(0, v) * 0.25) : 0.08} />
            {lulus && v >= 0.5 && <Pohon x={x} z={z} h={0.1 + v * 0.25} />}
          </group>
        );
      })}
    </group>
  );
}
function Pohon({ x, z, h }: { x: number; z: number; h: number }) {
  const g = useRef<THREE.Group>(null!);
  useFrame((_, dt) => { g.current.scale.setScalar(damp(g.current.scale.x, 1, 3, dt)); });
  return <group ref={g} position={[x, h, z]} scale={0.001}><mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.015, 0.015, 0.1, 6]} /><meshStandardMaterial color="#78350f" /></mesh><mesh position={[0, 0.16, 0]} castShadow><coneGeometry args={[0.09, 0.2, 8]} /><meshStandardMaterial color="#166534" /></mesh></group>;
}

/* ---------- Awan ---------- */
const CITRA = [[10, 10, 10, 10, 10], [10, 90, 10, 10, 10], [10, 10, 10, 10, 95], [10, 10, 10, 10, 10]];
function Awan({ tahap, lulus }: { tahap: T[]; lulus: boolean }) {
  const R = 4, C = 5;
  const awal = (r: number, c: number) => (CITRA[r]?.[c] ?? 0) > 80;
  const dilasi = (r: number, c: number) => [-1, 0, 1].some((dr) => [-1, 0, 1].some((dc) => awal(r + dr, c + dc)));
  const t1 = lulus || tahap[0]?.ok, t2 = lulus || tahap[1]?.ok;
  return (
    <group scale={1.4}>
      {CITRA.flatMap((b, r) => b.map((_, c) => {
        const [x, z] = xy(r, c, R, C);
        const kena = t2 ? dilasi(r, c) : t1 ? awal(r, c) : false;
        return <Petak key={`${r}${c}`} x={x} z={z} warna={kena ? '#fda4af' : (r + c) % 3 ? '#86efac' : '#4ade80'} tinggi={0.08} terang={kena ? 0.25 : 0} />;
      }))}
      {[[1, 1], [2, 4]].map(([r, c]) => { const [x, z] = xy(r!, c!, R, C); return <AwanPuff key={`${r}${c}`} x={x} z={z} />; })}
    </group>
  );
}
function AwanPuff({ x, z }: { x: number; z: number }) {
  const g = useRef<THREE.Group>(null!);
  useFrame((s) => { g.current.position.y = 0.55 + Math.sin(s.clock.elapsedTime + x) * 0.04; });
  return <group ref={g} position={[x, 0.55, z]}>{[[0, 0, 0, 0.16], [0.13, -0.02, 0.04, 0.12], [-0.12, -0.03, -0.03, 0.12], [0.03, 0.06, -0.06, 0.11]].map(([a, b, c, r], i) => <mesh key={i} position={[a!, b!, c!]} castShadow><sphereGeometry args={[r!, 16, 16]} /><meshStandardMaterial color="#f8fafc" roughness={1} /></mesh>)}</group>;
}

/* ---------- Zona ---------- */
const KELAS = [['sawah', 'sawah', 'sawit'], ['hutan', null, 'sawit'], ['hutan', 'hutan', 'sawah']];
const WARNA_KELAS: Record<string, string> = { sawah: '#bef264', sawit: '#4d7c0f', hutan: '#166534' };
const RATA: Record<string, number> = { hutan: 0.82, sawah: 0.383, sawit: 0.61 };
function Zona({ lulus, p }: { lulus: boolean; p: number }) {
  return (
    <group scale={1.6}>
      {KELAS.flatMap((b, r) => b.map((k, c) => { const [x, z] = xy(r, c, 3, 3); return <Petak key={`${r}${c}`} x={x} z={z} warna={k ? WARNA_KELAS[k]! : '#6b7280'} tinggi={0.08 + (k && p > 0.4 ? 0.04 : 0)} />; }))}
      {Object.entries(RATA).map(([k, v], i) => <Pilar key={k} x={-0.5 + i * 0.5} z={0.95} h={lulus ? v * 0.55 : 0.001} warna={WARNA_KELAS[k]!} label={`${k} ${v}`} tampil={lulus} />)}
    </group>
  );
}
function Pilar({ x, z, h, warna, label, tampil }: { x: number; z: number; h: number; warna: string; label: string; tampil: boolean }) {
  const m = useRef<THREE.Mesh>(null!);
  useFrame((_, dt) => { const v = damp(m.current.scale.y, Math.max(0.001, h), 3, dt); m.current.scale.y = v; m.current.position.y = v / 2; });
  return <group position={[x, 0, z]}><mesh ref={m} scale={[1, 0.001, 1]} castShadow><boxGeometry args={[0.22, 1, 0.22]} /><meshStandardMaterial color={warna} /></mesh>{tampil && <Html position={[0, h + 0.12, 0]} center distanceFactor={3}><span className="pointer-events-none whitespace-nowrap rounded-full bg-permukaan/90 px-1.5 text-[10px] font-bold text-stone-700">{label}</span></Html>}</group>;
}

/* ---------- Pulau ---------- */
const MASKER = [[1, 1, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [0, 0, 1, 1, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 0, 0, 0, 1]];
function labelPulau() {
  const lab: number[][] = MASKER.map((b) => b.map(() => -1)); const luas: number[] = [];
  MASKER.forEach((b, r) => b.forEach((v, c) => {
    if (v !== 1 || lab[r]![c]! >= 0) return;
    const id = luas.length; luas.push(0); const st = [[r, c]]; lab[r]![c] = id;
    while (st.length) { const [y, x] = st.pop()!; luas[id]!++; for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ny = y! + dy!, nx = x! + dx!; if (MASKER[ny]?.[nx] === 1 && lab[ny]![nx]! < 0) { lab[ny]![nx] = id; st.push([ny, nx]); } } }
  }));
  return { lab, luas };
}
const WARNA_PULAU = ['#f59e0b', '#22c55e', '#e11d48', '#06b6d4', '#a855f7'];
function Pulau({ lulus, p }: { lulus: boolean; p: number }) {
  const { lab, luas } = useMemo(labelPulau, []);
  const laut = useRef<THREE.Mesh>(null!);
  useFrame((s) => { laut.current.position.y = 0.03 + Math.sin(s.clock.elapsedTime * 1.5) * 0.008; });
  return (
    <group scale={1.4}>
      <mesh ref={laut} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}><planeGeometry args={[6 * S + 0.3, 5 * S + 0.3]} /><meshPhysicalMaterial color="#0b7fb3" normalMap={teksturRiak([4, 3]).normalMap} normalScale={new THREE.Vector2(0.3, 0.3)} transparent opacity={0.85} roughness={0.08} clearcoat={1} clearcoatRoughness={0.05} /></mesh>
      {MASKER.flatMap((b, r) => b.map((v, c) => {
        if (!v) return null; const [x, z] = xy(r, c, 5, 6); const id = lab[r]![c]!;
        return <Petak key={`${r}${c}`} x={x} z={z} warna={lulus ? WARNA_PULAU[id % 5]! : p > 0.3 ? '#d6b48a' : '#a3a3a3'} tinggi={lulus ? 0.12 + luas[id]! * 0.05 : 0.1} />;
      }))}
      {lulus && luas.map((L, id) => {
        const sel = MASKER.flatMap((b, r) => b.map((_, c) => [r, c] as const)).filter(([r, c]) => lab[r]![c] === id);
        const r = sel.reduce((s, x) => s + x[0], 0) / sel.length, c = sel.reduce((s, x) => s + x[1], 0) / sel.length; const [x, z] = xy(r, c, 5, 6);
        return <Html key={id} position={[x, 0.5 + L * 0.05, z]} center distanceFactor={5}><span className="pointer-events-none rounded-full px-1.5 text-[10px] font-bold text-white" style={{ background: WARNA_PULAU[id % 5] }}>{L} px</span></Html>;
      })}
    </group>
  );
}

/* ---------- Banjir ---------- */
const SEBELUM = [[0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0]];
const SESUDAH = [[0, 0, 0, 0, 0, 1, 0], [0, 1, 1, 1, 0, 0, 1], [0, 1, 1, 0, 1, 0, 0], [0, 0, 0, 0, 1, 0, 0], [1, 0, 0, 0, 0, 0, 0]];
const KOTAK = [{ k: [1, 3, 3, 4], luas: 3 }, { k: [0, 5, 1, 6], luas: 2 }, { k: [4, 0, 4, 0], luas: 1 }];
function Banjir({ lulus, p }: { lulus: boolean; p: number }) {
  return (
    <group scale={1.3}>
      {SESUDAH.flatMap((b, r) => b.map((v, c) => {
        const [x, z] = xy(r, c, 5, 7);
        const lama = SEBELUM[r]![c] === 1, baru = v === 1 && !lama;
        return <Petak key={`${r}${c}`} x={x} z={z} warna={lama ? '#2563eb' : baru && p > 0.15 ? '#38bdf8' : '#84cc16'} tinggi={lama ? 0.06 : baru ? 0.06 + p * 0.1 : 0.12} terang={baru && lulus ? 0.15 : 0} />;
      }))}
      {lulus && KOTAK.map(({ k, luas }, i) => {
        const [r0, c0, r1, c1] = k as [number, number, number, number];
        const [x0, z0] = xy(r0, c0, 5, 7), [x1, z1] = xy(r1, c1, 5, 7);
        const lebar = x1 - x0 + S, dalam = z1 - z0 + S;
        return (
          <group key={i} position={[(x0 + x1) / 2, 0.28, (z0 + z1) / 2]}>
            <lineSegments><edgesGeometry args={[new THREE.BoxGeometry(lebar, 0.3, dalam)]} /><lineBasicMaterial color="#f43f5e" /></lineSegments>
            <Html position={[0, 0.3, 0]} center distanceFactor={5}><span className="pointer-events-none rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">{luas} px</span></Html>
          </group>
        );
      })}
    </group>
  );
}
