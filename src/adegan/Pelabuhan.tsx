/**
 * Diorama Pelabuhan Pesisir: laut bergelombang, dermaga, kapal nelayan.
 * Mode: timbang (tumpukan peti), pasang (tiang pasang surut), sandar (dermaga), lelang (pembeli & peti),
 * gelombang (jendela geser), rute (kapal berlayar antar pulau).
 */
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { teksturKayu, teksturRiak } from './tekstur';
import { Panggung, useWarna } from './Panggung';
import { HudTahap, Karakter, Konfeti, damp, useDenyut } from './alat';
import { cx } from '../components/ui';

type T = { label: string; ok: boolean };

function Laut({ denyut }: { denyut: MutableRefObject<number> }) {
  // Gelombang Gerstner berlapis (vertex) + riak normal map yang digulir dua arah (detail halus permukaan).
  const geo = useMemo(() => new THREE.PlaneGeometry(9, 6, 72, 48), []);
  const asal = useMemo(() => Float32Array.from(geo.attributes.position!.array), [geo]);
  const riak = useMemo(() => { const r = teksturRiak([3, 2]); const n = r.normalMap.clone(); n.needsUpdate = true; return { ...r, normalMap: n }; }, []);
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime; const pos = geo.attributes.position!; const arr = pos.array as Float32Array;
    const d = denyut.current;
    for (let i = 0; i < pos.count; i++) {
      const x = asal[i * 3]!, y = asal[i * 3 + 1]!;
      arr[i * 3 + 2] = Math.sin(x * 1.3 + y * 0.4 + t * 1.2) * 0.032 + Math.sin(x * 2.7 - y * 1.9 + t * 1.9) * 0.014
        + Math.cos(y * 2.3 + t * 0.9) * 0.02 + d * 0.035 * Math.sin(x * 4 + t * 8);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
    riak.normalMap.offset.x += dt * 0.018; riak.normalMap.offset.y += dt * 0.011;
  });
  return (
    <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.5]} receiveShadow>
      <meshPhysicalMaterial color="#0a5c73" normalMap={riak.normalMap} normalScale={riak.normalScale} roughness={0.08} metalness={0}
        clearcoat={1} clearcoatRoughness={0.04} ior={1.33} specularIntensity={1} sheen={0.25} sheenColor="#7dd3fc" transparent opacity={0.93} />
    </mesh>
  );
}

export function Kapal({ warna = '#f8fafc', aksen = '#ef4444', skala = 1 }: { warna?: string; aksen?: string; skala?: number }) {
  return (
    <group scale={skala}>
      <RoundedBox args={[0.7, 0.16, 0.26]} radius={0.06} position={[0, 0.08, 0]} castShadow><meshStandardMaterial {...teksturKayu('#f2f2f2', [1, 0.5])} color={warna} roughness={0.55} /></RoundedBox>
      <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.72, 0.04, 0.27]} /><meshStandardMaterial color={aksen} /></mesh>
      <RoundedBox args={[0.22, 0.14, 0.18]} radius={0.03} position={[-0.1, 0.23, 0]}><meshStandardMaterial color="#e2e8f0" /></RoundedBox>
      <mesh position={[0.12, 0.32, 0]}><cylinderGeometry args={[0.01, 0.01, 0.35, 6]} /><meshStandardMaterial color="#64748b" /></mesh>
    </group>
  );
}
function Dermaga() {
  return (
    <group>
      <RoundedBox args={[6.5, 0.12, 1.3]} radius={0.03} position={[0, 0.2, -1.55]} receiveShadow castShadow><meshStandardMaterial {...teksturKayu('#9a6b48', [5, 1])} roughness={0.85} /></RoundedBox>
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-3 + i * 0.86, 0.08, -0.92]}><cylinderGeometry args={[0.05, 0.05, 0.35, 10]} /><meshStandardMaterial {...teksturKayu('#6b4a33', [0.5, 1])} roughness={0.9} /></mesh>)}
    </group>
  );
}

export default function Pelabuhan({ mode, tahap, lulus, denyut }: { mode: string; tahap: T[]; lulus: boolean; denyut: number }) {
  const w = useWarna();
  const dRef = useDenyut(denyut);
  const p = lulus ? 1 : tahap.filter((t) => t.ok).length / tahap.length;
  const [pesta, setPesta] = useState(0);
  useEffect(() => { if (lulus) setPesta((x) => x + 1); }, [lulus]);
  const judul = { timbang: 'Rekap timbangan', pasang: 'Jendela pasang', sandar: 'Jadwal dermaga', lelang: 'Juru lelang', gelombang: 'Deque monoton', rute: 'Dijkstra' }[mode] ?? 'Kode';
  return (
    <Panggung hdri="sunset" kamera={mode === 'rute' ? [0, 4.4, 3.6] : [0.3, 3.6, 5.6]} target={mode === 'rute' ? [0, 0, 0.2] : [0, 0.45, -0.7]} label={`Adegan 3D pelabuhan: ${mode}`}
      hud={<HudTahap judul={judul} tahap={tahap} lulus={lulus} />}>
      <Laut denyut={dRef} />
      {mode !== 'rute' && <Dermaga />}
      {mode === 'timbang' && <Timbang p={p} lulus={lulus} />}
      {mode === 'pasang' && <Pasang lulus={lulus} p={p} />}
      {mode === 'sandar' && <Sandar lulus={lulus} p={p} />}
      {mode === 'lelang' && <Lelang lulus={lulus} p={p} />}
      {mode === 'gelombang' && <Gelombang lulus={lulus} denyut={denyut} />}
      {mode === 'rute' && <Rute lulus={lulus} p={p} />}
      <Konfeti picu={pesta} asal={[0, 1.8, -1]} warna={[w.aksen, '#facc15', '#22c55e', '#f8fafc']} />
    </Panggung>
  );
}

/* ---------- timbang ---------- */
const TANGKAPAN = [{ n: 'tongkol', kg: 20.5, c: '#60a5fa' }, { n: 'cakalang', kg: 15.1, c: '#f97316' }, { n: 'kakap', kg: 7.5, c: '#f43f5e' }];
function Timbang({ p, lulus }: { p: number; lulus: boolean }) {
  return (
    <group position={[0, 0.26, -1.55]}>
      {TANGKAPAN.map((t, i) => {
        const n = Math.round((t.kg / 4) * p);
        return (
          <group key={t.n} position={[-1.2 + i * 1.2, 0, 0]}>
            <RoundedBox args={[0.7, 0.06, 0.6]} radius={0.02} position={[0, 0.03, 0]}><meshStandardMaterial color="#94a3b8" metalness={0.6} /></RoundedBox>
            {Array.from({ length: 6 }, (_, k) => <Peti key={k} y={0.1 + k * 0.17} tampil={k < n} warna={t.c} />)}
            <Html position={[0, 1.25, 0]} center distanceFactor={5}><span className={cx('pointer-events-none whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold', lulus ? 'bg-amber-400 text-stone-900' : 'bg-permukaan/90 text-stone-700')}>{lulus ? `#${i + 1} ` : ''}{t.n} {p > 0.3 ? `${t.kg} kg` : ''}</span></Html>
          </group>
        );
      })}
    </group>
  );
}
function Peti({ y, tampil, warna }: { y: number; tampil: boolean; warna: string }) {
  const g = useRef<THREE.Group>(null!);
  useFrame((_, dt) => { g.current.scale.setScalar(damp(g.current.scale.x, tampil ? 1 : 0.001, 6, dt)); g.current.position.y = damp(g.current.position.y, tampil ? y : y + 0.6, 6, dt); });
  return <group ref={g} position={[0, y + 0.6, 0]} scale={0.001}><RoundedBox args={[0.5, 0.15, 0.36]} radius={0.02} castShadow><meshStandardMaterial color="#e2e8f0" /></RoundedBox><mesh position={[0, 0.06, 0]}><boxGeometry args={[0.42, 0.04, 0.28]} /><meshStandardMaterial color={warna} /></mesh></group>;
}

/* ---------- pasang surut ---------- */
const TINGGI = [180, 210, 240, 250, 230, 190, 150, 205, 220, 160];
function Pasang({ lulus, p }: { lulus: boolean; p: number }) {
  const air = useRef<THREE.Mesh>(null!);
  const kapal = useRef<THREE.Group>(null!);
  const [jam, setJam] = useState(0);
  useEffect(() => { const id = setInterval(() => setJam((j) => (j + 1) % TINGGI.length), 900); return () => clearInterval(id); }, []);
  const aman = TINGGI[jam]! >= 200;
  useFrame((_, dt) => {
    air.current.position.y = damp(air.current.position.y, (TINGGI[jam]! - 150) / 100 * 0.6 + 0.02, 2, dt);
    const masuk = lulus && aman && jam >= 1 && jam <= 4;
    kapal.current.position.x = damp(kapal.current.position.x, masuk ? 0.6 : 2.6, 1.2, dt);
    kapal.current.position.y = air.current.position.y + 0.03;
  });
  return (
    <group>
      <group position={[-1.6, 0, 0.2]}>
        <mesh position={[0, 0.65, 0]}><boxGeometry args={[0.08, 1.3, 0.08]} /><meshStandardMaterial color="#f8fafc" /></mesh>
        {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0.06, 0.1 + i * 0.24, 0]}><boxGeometry args={[0.05, 0.015, 0.09]} /><meshStandardMaterial color={i === 2 ? '#ef4444' : '#334155'} /></mesh>)}
        <Html position={[0.35, 0.36 + 0.6 * 0.5, 0]} center distanceFactor={5}><span className="pointer-events-none whitespace-nowrap rounded bg-rose-500 px-1 text-[9px] font-bold text-white">200 cm</span></Html>
      </group>
      <mesh ref={air} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0.5]}><planeGeometry args={[9, 3]} /><meshPhysicalMaterial color="#0c6d86" normalMap={teksturRiak([3, 1]).normalMap} roughness={0.06} clearcoat={1} clearcoatRoughness={0.04} transparent opacity={0.55} /></mesh>
      <group ref={kapal} position={[2.6, 0.2, 0.3]} rotation={[0, Math.PI, 0]}><Kapal skala={1.6} warna="#f1f5f9" aksen="#1d4ed8" /></group>
      <Html position={[1.4, 1.5, -0.5]} center distanceFactor={5}><div className={cx('pointer-events-none whitespace-nowrap rounded-lg px-2 py-1 text-[10px] font-bold', aman ? 'bg-emerald-500 text-white' : 'bg-stone-800 text-stone-100')}>jam {jam} · {TINGGI[jam]} cm {aman ? '· AMAN' : ''}{p > 0 && !lulus ? '' : ''}</div></Html>
    </group>
  );
}

/* ---------- sandar ---------- */
const JADWAL_SANDAR = [[600, 660], [630, 720], [720, 780], [800, 840], [810, 900], [820, 830], [950, 960]];
function Sandar({ lulus, p }: { lulus: boolean; p: number }) {
  const [t, setT] = useState(590);
  useEffect(() => { if (!lulus) return; const id = setInterval(() => setT((x) => (x >= 970 ? 590 : x + 5)), 60); return () => clearInterval(id); }, [lulus]);
  const dermagaUntuk = useMemo(() => { const bebas = [0, 0, 0]; return JADWAL_SANDAR.map(([m, s]) => { const d = bebas.findIndex((b) => b <= m!); bebas[d] = s!; return d; }); }, []);
  return (
    <group>
      {[0, 1, 2].map((d) => <group key={d} position={[-1.2 + d * 1.2, 0, -0.75]}><RoundedBox args={[0.18, 0.1, 0.9]} radius={0.02} position={[0.42, 0.18, 0.3]}><meshStandardMaterial color="#a0714f" /></RoundedBox><mesh position={[0.42, 0.45, -0.1]}><sphereGeometry args={[0.05, 10, 10]} /><meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={p * 2} /></mesh></group>)}
      {JADWAL_SANDAR.map(([m, s], i) => {
        const sandar = lulus && t >= m! && t < s!;
        const x = sandar ? -0.78 + dermagaUntuk[i]! * 1.2 : 1.2 + (i % 4) * 0.55;
        const z = sandar ? -0.55 : 0.55 + Math.floor(i / 4) * 0.55;
        return <KapalBergerak key={i} x={x} z={z} warna={['#f8fafc', '#fde68a', '#bae6fd', '#fecaca', '#bbf7d0', '#e9d5ff', '#fed7aa'][i]!} />;
      })}
      <Html position={[0, 1.3, -1.4]} center distanceFactor={5}><div className="pointer-events-none rounded-lg bg-stone-900 px-2 py-1 font-mono text-[10px] font-bold text-amber-300">{lulus ? `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')} · 3 dermaga cukup` : 'kapal menunggu jadwal'}</div></Html>
    </group>
  );
}
function KapalBergerak({ x, z, warna }: { x: number; z: number; warna: string }) {
  const g = useRef<THREE.Group>(null!);
  useFrame((s, dt) => { g.current.position.x = damp(g.current.position.x, x, 2, dt); g.current.position.z = damp(g.current.position.z, z, 2, dt); g.current.position.y = 0.03 + Math.sin(s.clock.elapsedTime * 1.5 + x) * 0.025; });
  return <group ref={g} position={[x, 0.03, z]} rotation={[0, Math.PI / 2, 0]}><Kapal warna={warna} skala={0.8} /></group>;
}

/* ---------- lelang ---------- */
const PEMBELI = [{ n: 'Bu Rina', h: '35rb', ambil: 3, baju: '#e11d48' }, { n: 'Koperasi', h: '32rb', ambil: 4, baju: '#0ea5e9' }, { n: 'Pak Udin', h: '32rb', ambil: 3, baju: '#f59e0b' }, { n: 'Pak Lubis', h: '28rb', ambil: 0, baju: '#64748b' }];
function Lelang({ lulus, p }: { lulus: boolean; p: number }) {
  const tujuan: number[] = []; PEMBELI.forEach((b, i) => { for (let k = 0; k < b.ambil; k++) tujuan.push(i); });
  return (
    <group>
      {PEMBELI.map((b, i) => (
        <group key={b.n} position={[-1.5 + i * 1.0, 0.26, -1.75]}>
          <Karakter baju={b.baju} skala={0.75} pose={lulus && b.ambil ? 'sorak' : p > 0 ? 'kerja' : 'diam'} />
          <Html position={[0, 1.5, 0]} center distanceFactor={4}><div className={cx('pointer-events-none whitespace-nowrap rounded-lg px-1.5 py-0.5 text-center text-[10px] font-bold leading-tight', lulus && b.ambil ? 'bg-emerald-500 text-white' : lulus ? 'bg-stone-300 text-stone-600' : 'bg-permukaan/90 text-stone-700')}>{b.n}<br />{lulus ? `${b.ambil * 10} kg` : `${b.h}/kg`}</div></Html>
        </group>
      ))}
      {tujuan.map((pb, k) => <PetiLelang key={k} k={k} tujuan={lulus ? pb : -1} />)}
    </group>
  );
}
function PetiLelang({ k, tujuan }: { k: number; tujuan: number }) {
  const g = useRef<THREE.Group>(null!);
  const x0 = -0.5 + (k % 5) * 0.28, y0 = 0.3 + Math.floor(k / 5) * 0.17;
  useFrame((_, dt) => {
    const tx = tujuan < 0 ? x0 : -1.5 + tujuan * 1.0 + ((k % 2) - 0.5) * 0.25, tz = tujuan < 0 ? -1.15 : -1.35;
    g.current.position.x = damp(g.current.position.x, tx, 2 + k * 0.1, dt); g.current.position.z = damp(g.current.position.z, tz, 2, dt);
  });
  return <group ref={g} position={[x0, y0, -1.15]}><RoundedBox args={[0.24, 0.15, 0.2]} radius={0.02} castShadow><meshStandardMaterial color="#e2e8f0" /></RoundedBox><mesh position={[0, 0.06, 0]}><boxGeometry args={[0.2, 0.04, 0.16]} /><meshStandardMaterial color="#60a5fa" /></mesh></group>;
}

/* ---------- gelombang (jendela geser) ---------- */
const G = [1.2, 2.5, 0.8, 0.9, 1.1, 3.0, 0.7, 0.6, 1.0, 2.2];
function Gelombang({ lulus, denyut }: { lulus: boolean; denyut: number }) {
  const w = useWarna();
  const bingkai = useRef<THREE.Group>(null!);
  const kapal = useRef<THREE.Group>(null!);
  const [awal, setAwal] = useState(0);
  useEffect(() => { if (!lulus) setAwal((a) => (a + 1) % 8); }, [denyut, lulus]);
  useEffect(() => { if (lulus) setAwal(6); }, [lulus]);
  useFrame((s, dt) => {
    bingkai.current.position.x = damp(bingkai.current.position.x, -2.25 + (awal + 1) * 0.5, 5, dt);
    kapal.current.position.z = damp(kapal.current.position.z, lulus ? 2.2 : 0.9, 0.8, dt);
    kapal.current.position.y = 0.05 + Math.sin(s.clock.elapsedTime * 2) * 0.03;
  });
  const maks = Math.max(...G.slice(awal, awal + 3));
  return (
    <group position={[0, 0, 0.2]}>
      {G.map((h, i) => <mesh key={i} position={[-2.25 + i * 0.5, h * 0.18, 0]} castShadow><boxGeometry args={[0.36, h * 0.36, 0.36]} /><meshStandardMaterial color={i >= awal && i < awal + 3 ? (lulus ? '#22c55e' : w.aksenMuda) : '#7dd3fc'} transparent opacity={0.85} /></mesh>)}
      <group ref={bingkai}><lineSegments position={[0, 0.65, 0]}><edgesGeometry args={[new THREE.BoxGeometry(1.5, 1.3, 0.5)]} /><lineBasicMaterial color={lulus ? '#22c55e' : w.aksen} /></lineSegments>
        <Html position={[0, 1.45, 0]} center distanceFactor={5}><span className={cx('pointer-events-none whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold text-white', lulus ? 'bg-emerald-500' : 'bg-stone-800')}>jam {awal}–{awal + 2} · maks {maks} m{lulus ? ' · BERANGKAT!' : ''}</span></Html>
      </group>
      <group ref={kapal} position={[0.9, 0.05, 0.9]} rotation={[0, -Math.PI / 2, 0]}><Kapal skala={1.1} aksen={w.aksen} /></group>
    </group>
  );
}

/* ---------- rute antar pulau ---------- */
const PULAU: Record<string, [number, number]> = { Sibolga: [1.8, 1.0], Mursala: [0.9, 0.35], Nias: [-0.6, 0.5], 'Pulau Banyak': [-0.9, -0.8], Simeulue: [-2.0, -0.4] };
const JALUR: [string, string, number][] = [['Sibolga', 'Nias', 70], ['Sibolga', 'Mursala', 20], ['Mursala', 'Nias', 45], ['Nias', 'Pulau Banyak', 60], ['Mursala', 'Pulau Banyak', 120], ['Nias', 'Simeulue', 90], ['Pulau Banyak', 'Simeulue', 30]];
const RUTE = ['Sibolga', 'Mursala', 'Nias', 'Simeulue'];
function Rute({ lulus, p }: { lulus: boolean; p: number }) {
  const w = useWarna();
  const kapal = useRef<THREE.Group>(null!);
  const st = useRef({ k: 0, f: 0 });
  useFrame((_, dt) => {
    const S = st.current;
    if (!lulus) { const [x, z] = PULAU.Sibolga; kapal.current.position.set(x + 0.25, 0.08, z + 0.2); S.k = 0; S.f = 0; return; }
    S.f += dt * 0.6; if (S.f >= 1) { S.f = 0; S.k = (S.k + 1) % (RUTE.length - 1 + 1); }
    const a = PULAU[RUTE[Math.min(S.k, RUTE.length - 1)]!]!, b = PULAU[RUTE[Math.min(S.k + 1, RUTE.length - 1)]!]!;
    kapal.current.position.set(a[0] + (b[0] - a[0]) * S.f, 0.08, a[1] + (b[1] - a[1]) * S.f);
    kapal.current.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]) - Math.PI / 2;
  });
  const diRute = (a: string, b: string) => RUTE.some((x, i) => (x === a && RUTE[i + 1] === b) || (x === b && RUTE[i + 1] === a));
  return (
    <group>
      {Object.entries(PULAU).map(([n, [x, z]]) => (
        <group key={n} position={[x, 0, z]}>
          <mesh position={[0, 0.06, 0]} castShadow><cylinderGeometry args={[0.22, 0.3, 0.14, 20]} /><meshStandardMaterial color="#d6b48a" /></mesh>
          <mesh position={[0, 0.17, 0]}><coneGeometry args={[0.16, 0.18, 12]} /><meshStandardMaterial color="#16a34a" /></mesh>
          <Html position={[0, 0.45, 0]} center distanceFactor={5}><span className={cx('pointer-events-none whitespace-nowrap rounded-full px-1.5 text-[10px] font-bold', lulus && RUTE.includes(n) ? 'bg-amber-400 text-stone-900' : 'bg-permukaan/90 text-stone-700')}>{n}</span></Html>
        </group>
      ))}
      {JALUR.map(([a, b, biaya]) => {
        const A = PULAU[a]!, B = PULAU[b]!; const aktif = lulus && diRute(a, b);
        const pts: [number, number, number][] = [[A[0], 0.1, A[1]], [B[0], 0.1, B[1]]];
        return (
          <group key={a + b}>
            <Line points={pts} color={aktif ? '#f59e0b' : p > 0 ? w.aksenMuda : '#94a3b8'} lineWidth={aktif ? 4 : 2} dashed={!aktif} dashSize={0.08} gapSize={0.05} />
            <Html position={[(A[0] + B[0]) / 2, 0.15, (A[1] + B[1]) / 2]} center distanceFactor={6}><span className={cx('pointer-events-none rounded px-1 text-[9px] font-bold', aktif ? 'bg-amber-400 text-stone-900' : 'bg-stone-800/70 text-stone-100')}>{biaya}</span></Html>
          </group>
        );
      })}
      <group ref={kapal}><Kapal skala={0.7} aksen={w.aksen} /></group>
      {lulus && <HtmlKecil teks="Rute termurah: biaya 155" />}
    </group>
  );
}
function HtmlKecil({ teks }: { teks: string }) {
  return <Html position={[0.5, 0.9, 1.5]} center distanceFactor={5}><span className="pointer-events-none whitespace-nowrap rounded-full bg-emerald-500 px-2 py-0.5 text-[11px] font-bold text-white">{teks}</span></Html>;
}
