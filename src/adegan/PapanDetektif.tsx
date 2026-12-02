/**
 * Papan investigasi 3D (Detektif bab 3–4).
 * - transfer: rekening sebagai simpul, uang mengalir di busur; setelah query, rekening di hasil menyala merah.
 * - rantai: peta lokasi dengan pin; setelah query, benang merah mengikuti baris hasil & peti bergerak di sepanjangnya.
 * - jaringan (saga Benang Merah, SPARQL): simpul dari hasil kueri disematkan di papan, kolom 1 → kolom 2 dihubungkan benang merah.
 */
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { HasilJalan } from '../lib/runner';
import { teksturBeton, teksturKayu } from './tekstur';
import { Panggung, useWarna } from './Panggung';
import { HudPojok, HudTahap, Konfeti, damp, useDenyut } from './alat';
import { cx } from '../components/ui';

type T = { label: string; ok: boolean };

function Papan() {
  return (
    <group position={[0, 1.15, -0.6]}>
      <RoundedBox args={[4.4, 2.3, 0.08]} radius={0.04} castShadow><meshStandardMaterial {...teksturBeton('#b88a5a', [4, 2])} roughness={0.95} /></RoundedBox>
      <RoundedBox args={[4.55, 2.45, 0.05]} radius={0.04} position={[0, 0, -0.04]}><meshStandardMaterial {...teksturKayu('#5b4030', [2, 1])} roughness={0.6} /></RoundedBox>
    </group>
  );
}
function Kartu({ x, y, judul, sub, merah, sorot }: { x: number; y: number; judul: string; sub?: string; merah?: boolean; sorot?: boolean }) {
  const g = useRef<THREE.Group>(null!);
  useFrame((s, dt) => { g.current.position.z = damp(g.current.position.z, -0.53 + (merah ? 0.08 : 0), 4, dt); g.current.rotation.z = merah ? Math.sin(s.clock.elapsedTime * 6) * 0.04 : 0; });
  return (
    <group ref={g} position={[x, y, -0.53]}>
      <mesh><planeGeometry args={[0.72, 0.42]} /><meshStandardMaterial color={merah ? '#fecaca' : '#fffdf5'} emissive={merah ? '#ef4444' : sorot ? '#facc15' : '#000'} emissiveIntensity={merah ? 0.35 : sorot ? 0.25 : 0} /></mesh>
      <mesh position={[0, 0.18, 0.02]}><sphereGeometry args={[0.03, 10, 10]} /><meshStandardMaterial color="#dc2626" /></mesh>
      <Html position={[0, -0.02, 0.01]} center transform distanceFactor={2.3} zIndexRange={[5, 0]}>
        <div className="pointer-events-none w-[66px] text-center leading-tight"><div className={cx('font-mono text-[8px] font-black', merah ? 'text-rose-700' : 'text-stone-800')}>{judul}</div>{sub && <div className="text-[6px] font-semibold text-stone-500">{sub}</div>}{merah && <div className="text-[6px] font-black tracking-wider text-rose-600">MENCURIGAKAN</div>}</div>
      </Html>
    </group>
  );
}

export default function PapanDetektif({ mode, tahap, lulus, denyut, hasil }: { mode: string; tahap: T[]; lulus: boolean; denyut: number; hasil: HasilJalan | null }) {
  const w = useWarna();
  const dRef = useDenyut(denyut);
  const [pesta, setPesta] = useState(0);
  useEffect(() => { if (lulus) setPesta((x) => x + 1); }, [lulus]);
  const sel = useMemo(() => new Set((hasil?.table?.values ?? []).flat().filter((v): v is string => typeof v === 'string')), [hasil]);
  const baris = hasil?.table?.values ?? [];
  return (
    <Panggung hdri="apartment" kamera={[0, 1.3, 3.9]} target={[0, 1.1, -0.6]} label={`Adegan 3D papan investigasi: ${mode}`}
      hud={<><HudTahap judul={mode === 'transfer' ? 'Analisis transfer' : mode === 'jaringan' ? 'Benang merah koperasi' : 'Jejak peti P-17'} tahap={tahap} lulus={lulus} />{hasil?.table && <HudPojok>{baris.length} baris hasil query</HudPojok>}</>}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 5]} /><meshStandardMaterial {...teksturKayu(w.gelap ? '#3a2e26' : '#b89572', [5, 3])} roughness={0.6} /></mesh>
      <Papan />
      {mode === 'transfer' ? <Transfer sel={sel} denyut={dRef} p={tahap.filter((t) => t.ok).length / tahap.length} /> : mode === 'jaringan' ? <Jaringan baris={baris} lulus={lulus} p={tahap.filter((t) => t.ok).length / tahap.length} /> : <Rantai baris={baris} />}
      <Konfeti picu={pesta} asal={[0, 2, 0.4]} warna={['#ef4444', '#facc15', w.aksen, '#f8fafc']} />
    </Panggung>
  );
}

/* ---------- transfer ---------- */
const REK: Record<string, [number, number]> = { 'REK-A': [-1.4, 1.7], 'REK-B': [1.4, 1.7], 'REK-C': [-1.4, 0.6], 'REK-D': [1.4, 0.6], 'REK-X': [0, 1.95], 'REK-Y': [0, 1.15], 'REK-Z': [0, 0.4] };
const ARUS: [string, string][] = [['REK-A', 'REK-X'], ['REK-A', 'REK-Y'], ['REK-A', 'REK-Z'], ['REK-B', 'REK-X'], ['REK-B', 'REK-Y'], ['REK-C', 'REK-X'], ['REK-C', 'REK-Y'], ['REK-C', 'REK-Z'], ['REK-D', 'REK-X']];
function Transfer({ sel, denyut, p }: { sel: Set<string>; denyut: MutableRefObject<number>; p: number }) {
  const koin = useRef<THREE.Mesh[]>([]);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    koin.current.forEach((m, i) => {
      if (!m) return;
      const [a, b] = ARUS[i]!; const A = REK[a]!, B = REK[b]!;
      const f = (t * (0.25 + p * 0.4 + denyut.current) + i * 0.17) % 1;
      m.position.set(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, -0.48 + Math.sin(f * Math.PI) * 0.08);
    });
  });
  return (
    <group>
      {ARUS.map(([a, b]) => { const A = REK[a]!, B = REK[b]!; const merah = sel.has(a); return <Line key={a + b} points={[[A[0], A[1], -0.52], [B[0], B[1], -0.52]]} color={merah ? '#dc2626' : '#7c5a3c'} lineWidth={merah ? 3 : 1.5} />; })}
      {Object.entries(REK).map(([n, [x, y]]) => <Kartu key={n} x={x} y={y} judul={n} sub={n.endsWith('X') || n.endsWith('Y') || n.endsWith('Z') ? 'penerima' : 'pengirim'} merah={sel.has(n) && !/[XYZ]$/.test(n)} />)}
      {ARUS.map((_, i) => <mesh key={i} ref={(m) => { if (m) koin.current[i] = m; }} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 0.012, 14]} /><meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.2} /></mesh>)}
    </group>
  );
}

/* ---------- rantai peti ---------- */
const LOKASI: Record<string, [number, number]> = {
  'Gudang 17': [-1.6, 1.8], 'Pos Satpam Timur': [-0.5, 1.7], 'Truk BK 8123 XY': [0.6, 1.45], 'Gudang Transit Medan': [1.55, 1.0],
  'Ruko Belawan No. 8': [1.45, 0.35], 'Kantor Pusat': [-1.0, 0.75], 'Dok 3': [-1.6, 0.3], 'Dok 2': [0.1, 0.4],
};
function Rantai({ baris }: { baris: unknown[][] }) {
  const peti = useRef<THREE.Group>(null!);
  const langkah = baris.map((r) => [String(r[1] ?? ''), String(r[2] ?? '')] as [string, string]).filter(([a, b]) => LOKASI[a] && LOKASI[b]);
  const titik = langkah.length ? [langkah[0]![0], ...langkah.map((l) => l[1])] : [];
  const st = useRef({ k: 0, f: 0 });
  useEffect(() => { st.current = { k: 0, f: 0 }; }, [baris]);
  useFrame((_, dt) => {
    if (titik.length < 2) { const [x, y] = LOKASI['Gudang 17']!; peti.current.position.set(x, y - 0.32, -0.42); return; }
    const S = st.current; S.f += dt * 0.7;
    if (S.f >= 1) { S.f = 0; S.k = S.k + 1 >= titik.length - 1 ? (S.k + 1 >= titik.length + 1 ? 0 : S.k + 1) : S.k + 1; }
    const a = LOKASI[titik[Math.min(S.k, titik.length - 1)]!]!, b = LOKASI[titik[Math.min(S.k + 1, titik.length - 1)]!]!;
    peti.current.position.set(a[0] + (b[0] - a[0]) * S.f, a[1] + (b[1] - a[1]) * S.f - 0.32, -0.42);
  });
  const akhir = titik[titik.length - 1];
  return (
    <group>
      {Object.entries(LOKASI).map(([n, [x, y]]) => <Kartu key={n} x={x} y={y} judul={n.length > 14 ? n.slice(0, 14) + '…' : n} sub={titik.includes(n) ? `langkah ${titik.indexOf(n)}` : undefined} sorot={titik.includes(n)} merah={n === akhir && titik.length > 1} />)}
      {titik.length > 1 && <Line points={titik.map((n) => [LOKASI[n]![0], LOKASI[n]![1] + 0.18, -0.45] as [number, number, number])} color="#dc2626" lineWidth={3} />}
      <group ref={peti}><RoundedBox args={[0.18, 0.13, 0.12]} radius={0.02} castShadow><meshStandardMaterial color="#92400e" /></RoundedBox><Html position={[0, 0.15, 0]} center distanceFactor={4}><span className="pointer-events-none rounded bg-amber-400 px-1 text-[9px] font-black text-stone-900">P-17</span></Html></group>
    </group>
  );
}

/* ---------- jaringan (hasil SPARQL) ---------- */
/** Nilai sel hasil SPARQL → label kartu: buang tanda kutip literal & prefiks IRI; angka diabaikan. */
function label(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  let t = v.trim();
  const lit = /^"(.*)"(\^\^.*|@.*)?$/.exec(t);
  if (lit) t = lit[1]!;
  else if (/^[\w-]*:[^\s]+$/.test(t)) t = t.slice(t.indexOf(':') + 1);
  if (!t || /^-?\d+(\.\d+)?$/.test(t)) return null;
  return t.length > 16 ? t.slice(0, 15) + '…' : t;
}
function Jaringan({ baris, lulus, p }: { baris: unknown[][]; lulus: boolean; p: number }) {
  const { simpul, sisi, kiri } = useMemo(() => {
    const kiri = new Set<string>(), urut: string[] = [], sisi: [string, string][] = [];
    for (const r of baris.slice(0, 14)) {
      const a = label(r[0]), b = label(r[1]);
      if (a && !urut.includes(a)) urut.push(a);
      if (a) kiri.add(a);
      if (b && !urut.includes(b)) urut.push(b);
      if (a && b) sisi.push([a, b]);
    }
    return { simpul: urut.slice(0, 12), sisi, kiri };
  }, [baris]);
  // simpul ditata melingkar di papan; sebelum ada hasil, kartu "?" menunggu diisi
  const posisi = (i: number, n: number): [number, number] => {
    const sudut = -Math.PI / 2 + (i / Math.max(1, n)) * Math.PI * 2;
    return [Math.cos(sudut) * 1.55, 1.15 + Math.sin(sudut) * 0.78];
  };
  const kosong = simpul.length === 0;
  const daftar = kosong ? Array.from({ length: Math.max(3, Math.round(3 + p * 3)) }, (_, i) => `?${i}`) : simpul;
  const peta = new Map(daftar.map((n, i) => [n, posisi(i, daftar.length)] as const));
  return (
    <group>
      <Kartu x={0} y={1.15} judul="KAS KOPERASI" sub="Koperasi Tani Barumun" sorot />
      {sisi.map(([a, b], i) => { const A = peta.get(a), B = peta.get(b); return A && B ? <Line key={i} points={[[A[0], A[1] + 0.18, -0.45], [B[0], B[1] + 0.18, -0.45]]} color="#dc2626" lineWidth={2.5} /> : null; })}
      {!kosong && simpul.map((n) => { const [x, y] = peta.get(n)!; return <Line key={'k' + n} points={[[0, 1.33, -0.47], [x, y + 0.18, -0.47]]} color="#7c5a3c" lineWidth={1} dashed dashSize={0.05} gapSize={0.04} />; })}
      {daftar.map((n) => { const [x, y] = peta.get(n)!; return kosong ? <Kartu key={n} x={x} y={y} judul="?" sub="belum terungkap" /> : <Kartu key={n} x={x} y={y} judul={n} sub={kiri.has(n) ? 'temuan' : undefined} sorot={kiri.has(n)} merah={lulus && kiri.has(n)} />; })}
    </group>
  );
}
