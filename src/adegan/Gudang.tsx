/**
 * Diorama Robot Gudang: peta misi dibangun 3D (dinding, koin, api, kunci, pintu, bendera tujuan).
 * - Setiap ketikan: BOT-7 melompat kecil & antena berkedip; tiap tahap kode baru → BOT-7 berputar senang.
 * - Setelah tes dijalankan: BOT-7 berjalan mengikuti jalur viz dari tesmu, memungut koin, membuka pintu.
 */
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { easing } from 'maath';
import type { HasilJalan } from '../lib/runner';
import { teksturBeton } from './tekstur';
import { Panggung, useWarna } from './Panggung';
import { HudPojok, HudTahap, Konfeti, damp, useDenyut } from './alat';

const PETA: Record<string, string[]> = {
  'rg-1': ['#######', '#S...##', '####.##', '#G...##', '#######'],
  'rg-2': ['########', '#S.$#..#', '#.#.#$.#', '#..$..G#', '########'],
  'rg-3': ['#####', '#S..#', '#...#', '#..G#', '#####'],
  'rg-4': ['##########', '#S...#...#', '#.##.#.#.#', '#.#....#.#', '#.#.####.#', '#...^..G.#', '##########'],
  'rg-5': ['###########', '#S..#....K#', '#.#.#.###.#', '#.#...#...#', '#.#####.###', '#...D...#G#', '###.#####.#', '#.......D.#', '###########'],
  'rg-6': ['###########', '#S..$...#$#', '#.###.#.#.#', '#$..#.#...#', '###.#.###.#', '#$....^.$.#', '#.#####.###', '#...$.....#', '###########'],
};
const U = 0.5;

function Robot({ arahRef, denyutRef, senang }: { arahRef: MutableRefObject<number>; denyutRef: MutableRefObject<number>; senang: number }) {
  const w = useWarna();
  const g = useRef<THREE.Group>(null!);
  const antena = useRef<THREE.MeshStandardMaterial>(null!);
  const putar = useRef(0);
  const hadap = useRef(arahRef.current);
  useEffect(() => { if (senang) putar.current = Math.PI * 2; }, [senang]);
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const d = denyutRef.current;
    g.current.position.y = Math.abs(Math.sin(t * 16)) * 0.08 * d + Math.sin(t * 3) * 0.01;
    putar.current = damp(putar.current, 0, 4, dt);
    // belok halus lewat sudut terpendek
    let beda = arahRef.current - hadap.current;
    beda = Math.atan2(Math.sin(beda), Math.cos(beda));
    hadap.current += beda * Math.min(1, dt * 9);
    g.current.rotation.y = hadap.current + putar.current;
    g.current.rotation.z = Math.sin(t * 22) * 0.015 * Math.min(1, Math.abs(beda) * 4);
    antena.current.emissiveIntensity = 0.8 + d * 4 + Math.sin(t * 6) * 0.3;
  });
  return (
    <group ref={g}>
      <RoundedBox args={[0.34, 0.24, 0.3]} radius={0.06} position={[0, 0.2, 0]} castShadow><meshPhysicalMaterial color={w.aksen} metalness={0.5} roughness={0.3} clearcoat={1} clearcoatRoughness={0.1} /></RoundedBox>
      <RoundedBox args={[0.26, 0.17, 0.22]} radius={0.05} position={[0, 0.41, 0]} castShadow><meshStandardMaterial color="#e5e9f0" metalness={0.4} roughness={0.3} /></RoundedBox>
      {[-0.06, 0.06].map((x) => <mesh key={x} position={[x, 0.42, 0.112]}><sphereGeometry args={[0.026, 12, 12]} /><meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2} /></mesh>)}
      <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.008, 0.008, 0.1, 6]} /><meshStandardMaterial color="#94a3b8" /></mesh>
      <mesh position={[0, 0.61, 0]}><sphereGeometry args={[0.025, 12, 12]} /><meshStandardMaterial ref={antena} color="#f43f5e" emissive="#f43f5e" emissiveIntensity={1} /></mesh>
      {[-0.18, 0.18].map((x) => <mesh key={x} position={[x, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 0.05, 16]} /><meshStandardMaterial color="#1f2430" /></mesh>)}
    </group>
  );
}

export default function Gudang({ mode, tahap, lulus, denyut, hasil }: { mode: string; tahap: { label: string; ok: boolean }[]; lulus: boolean; denyut: number; hasil: HasilJalan | null }) {
  const w = useWarna();
  const viz = hasil?.viz as { type?: string; peta?: string[]; jalur?: number[][]; berhasil?: boolean } | undefined;
  const peta = viz?.type === 'grid' && Array.isArray(viz.peta) ? viz.peta : PETA[mode] ?? PETA['rg-1']!;
  const baris = peta.length, kolom = Math.max(...peta.map((b) => b.length));
  const pos = (r: number, c: number) => new THREE.Vector3((c - (kolom - 1) / 2) * U, 0, (r - (baris - 1) / 2) * U);
  const sel = useMemo(() => peta.flatMap((b, r) => [...b].map((ch, c) => ({ ch, r, c }))), [peta]);
  const awal = sel.find((s) => s.ch === 'S') ?? { r: 1, c: 1 };
  const jalur = useMemo(() => (viz?.type === 'grid' && Array.isArray(viz.jalur) ? viz.jalur.filter((p) => Array.isArray(p) && p.length >= 2).slice(0, 400) : []), [viz]);
  const lompat = mode === 'rg-3';
  const denyutRef = useDenyut(denyut);
  const okN = tahap.filter((t) => t.ok).length;
  const [senang, setSenang] = useState(0);
  const sebelum = useRef(okN);
  useEffect(() => { if (okN > sebelum.current) setSenang((x) => x + 1); sebelum.current = okN; }, [okN]);

  const [terpungut, setTerpungut] = useState<Set<string>>(new Set());
  const [punyaKunci, setPunyaKunci] = useState(false);
  const [tiba, setTiba] = useState(0);
  const [lampu, setLampu] = useState<string[]>([]);
  const [langkahKe, setLangkahKe] = useState(0);
  useEffect(() => { setTerpungut(new Set()); setPunyaKunci(false); setLampu([]); setLangkahKe(0); }, [jalur]);
  const injak = (r: number, c: number, i: number) => {
    const k = `${r},${c}`; const ch = peta[r]?.[c];
    if (ch === '$') setTerpungut((s) => (s.has(k) ? s : new Set(s).add(k)));
    if (ch === 'K') setPunyaKunci(true);
    if (lompat) setLampu((l) => (l.includes(k) ? l : [...l, k]));
    setLangkahKe(i + 1);
    if (i + 1 >= jalur.length && viz?.berhasil) setTiba((x) => x + 1);
  };

  const dinding = w.gelap ? '#3a3f4a' : '#cdd2db';
  const lantai = w.gelap ? '#1b1e24' : '#f1f3f6';
  const ukuran = Math.max(kolom, baris) * U;
  const kamera: [number, number, number] = [ukuran * 0.12, ukuran * 1.05, ukuran * 0.95];
  const koinTersisa = sel.filter((s) => s.ch === '$' && !terpungut.has(`${s.r},${s.c}`)).length;

  return (
    <Panggung hdri="warehouse" kamera={kamera} target={[0, 0, 0.1]} label="Adegan 3D gudang robot BOT-7"
      hud={<>
        <HudTahap judul={mode === 'rg-1' || mode === 'rg-2' ? 'Modul BOT-7' : 'Algoritma BOT-7'} tahap={tahap} lulus={lulus} />
        <HudPojok>{jalur.length ? (viz?.berhasil && langkahKe >= jalur.length ? '✓ BOT-7 tiba di tujuan' : `Langkah ${Math.min(langkahKe, jalur.length)}/${jalur.length}`) : 'Jalankan tes → BOT-7 bergerak'}{sel.some((s) => s.ch === '$') ? ` · 🪙 ${koinTersisa}` : ''}</HudPojok>
      </>}>
      <group>
        <mesh position={[0, -0.03, 0]} receiveShadow><boxGeometry args={[kolom * U + 0.3, 0.06, baris * U + 0.3]} /><meshStandardMaterial {...teksturBeton(w.gelap ? '#202329' : '#d5d9e0', [3, 3])} roughness={0.9} /></mesh>
        {sel.map(({ ch, r, c }) => {
          const p = pos(r, c);
          const k = `${r},${c}`;
          if (ch === '#') return <RoundedBox key={k} args={[U * 0.98, 0.26, U * 0.98]} radius={0.04} position={[p.x, 0.13, p.z]} castShadow receiveShadow><meshStandardMaterial {...teksturBeton(dinding, [1, 1])} roughness={0.75} /></RoundedBox>;
          return (
            <group key={k} position={[p.x, 0, p.z]}>
              <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[U * 0.94, U * 0.94]} /><meshStandardMaterial color={ch === 'S' ? w.aksenMuda : lantai} roughness={0.55} metalness={0.05} /></mesh>
              {ch === '$' && !terpungut.has(k) && <Koin />}
              {ch === '^' && <Api />}
              {ch === 'K' && !punyaKunci && <Kunci />}
              {ch === 'D' && <Pintu terbuka={punyaKunci} />}
              {ch === 'G' && <Bendera naik={tiba > 0} warna={w.aksen} />}
              {lampu.includes(k) && <LampuRambu />}
            </group>
          );
        })}
        <RobotJalan jalur={jalur as [number, number][]} pos={pos} awal={awal} lompat={lompat} injak={injak} denyutRef={denyutRef} senang={senang} />
        <Konfeti picu={tiba} asal={[0, 1.2, 0]} warna={[w.aksen, '#facc15', '#22c55e', '#f43f5e']} />
      </group>
    </Panggung>
  );
}

function RobotJalan({ jalur, pos, awal, lompat, injak, denyutRef, senang }: { jalur: [number, number][]; pos: (r: number, c: number) => THREE.Vector3; awal: { r: number; c: number }; lompat: boolean; injak: (r: number, c: number, i: number) => void; denyutRef: MutableRefObject<number>; senang: number }) {
  const robot = useRef<THREE.Group>(null!);
  const arahRef = useRef(0);
  const st = useRef({ jarak: 0, i: 0 });
  // Lintasan halus Catmull-Rom (centripetal) melewati setiap sel jalur; jarak kumulatif poligon untuk memicu injak().
  const lintas = useMemo(() => {
    if (!jalur.length) return null;
    const titik = jalur.map(([r, c]) => pos(r, c));
    const kum: number[] = [0];
    for (let i = 1; i < titik.length; i++) kum.push(kum[i - 1]! + titik[i]!.distanceTo(titik[i - 1]!));
    const unik = titik.filter((p, i) => i === 0 || p.distanceTo(titik[i - 1]!) > 1e-4);
    const kurva = unik.length > 1 ? new THREE.CatmullRomCurve3(unik, false, 'centripetal', 0.5) : null;
    return { titik, kum, total: kum[kum.length - 1]!, kurva, panjang: kurva?.getLength() ?? 0 };
  }, [jalur]); // eslint-disable-line react-hooks/exhaustive-deps
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), t: new THREE.Vector3() }), []);
  const posAwal = useMemo(() => pos(awal.r, awal.c), [awal.r, awal.c, jalur]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { st.current = { jarak: 0, i: 0 }; const p0 = pos(awal.r, awal.c); robot.current?.position.copy(p0); }, [jalur]); // eslint-disable-line react-hooks/exhaustive-deps
  useFrame((_, dt) => {
    const R = robot.current;
    const S = st.current;
    if (!lintas) { easing.damp3(R.position, posAwal, 0.2, dt); return; }
    if (S.i >= lintas.titik.length) return;
    const laju = (lompat ? 2.2 : lintas.titik.length > 60 ? 6 : 3.2);
    S.jarak = Math.min(lintas.total, S.jarak + laju * Math.min(dt, 0.05));
    if (lintas.kurva && lintas.total > 0) {
      const u = S.jarak / lintas.total;
      lintas.kurva.getPointAt(u, tmp.p);
      lintas.kurva.getTangentAt(Math.min(u, 0.999), tmp.t);
      R.position.copy(tmp.p);
      // lompat: busur kecil di setiap langkah
      if (lompat) R.position.y = Math.abs(Math.sin((S.jarak / U) * Math.PI)) * 0.12;
      if (tmp.t.lengthSq() > 1e-6) arahRef.current = Math.atan2(tmp.t.x, tmp.t.z);
    }
    while (S.i < lintas.titik.length && lintas.kum[S.i]! <= S.jarak + 1e-4) { const [r, c] = jalur[S.i]!; injak(r, c, S.i); S.i++; }
  });
  return <group ref={robot} position={pos(awal.r, awal.c)}><Robot arahRef={arahRef} denyutRef={denyutRef} senang={senang} /></group>;
}

function Koin() {
  const m = useRef<THREE.Mesh>(null!);
  useFrame((s) => { m.current.rotation.y = s.clock.elapsedTime * 3; m.current.position.y = 0.2 + Math.sin(s.clock.elapsedTime * 3) * 0.03; });
  return <mesh ref={m} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.1, 0.03, 24]} /><meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.2} emissive="#f59e0b" emissiveIntensity={0.25} /></mesh>;
}
function Api() {
  const m = useRef<THREE.Mesh>(null!);
  useFrame((s) => { const t = s.clock.elapsedTime; m.current.scale.set(1 + Math.sin(t * 13) * 0.1, 1 + Math.sin(t * 17) * 0.2, 1 + Math.cos(t * 11) * 0.1); });
  return <group><mesh ref={m} position={[0, 0.16, 0]}><coneGeometry args={[0.13, 0.32, 12]} /><meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={2.2} transparent opacity={0.9} /></mesh><pointLight position={[0, 0.3, 0]} color="#fb923c" intensity={1.2} distance={1.2} /></group>;
}
function Kunci() {
  const g = useRef<THREE.Group>(null!);
  useFrame((s) => { g.current.rotation.y = s.clock.elapsedTime * 2; });
  return <group ref={g} position={[0, 0.22, 0]}><mesh><torusGeometry args={[0.06, 0.018, 8, 20]} /><meshStandardMaterial color="#facc15" metalness={0.9} roughness={0.2} /></mesh><mesh position={[0, -0.12, 0]}><boxGeometry args={[0.025, 0.14, 0.025]} /><meshStandardMaterial color="#facc15" metalness={0.9} roughness={0.2} /></mesh></group>;
}
function Pintu({ terbuka }: { terbuka: boolean }) {
  const g = useRef<THREE.Group>(null!);
  useFrame((_, dt) => { g.current.position.y = damp(g.current.position.y, terbuka ? -0.38 : 0, 4, dt); });
  return <group ref={g}><RoundedBox args={[U * 0.9, 0.4, 0.1]} radius={0.03} position={[0, 0.2, 0]}><meshStandardMaterial color="#8b5cf6" metalness={0.3} roughness={0.4} /></RoundedBox></group>;
}
function Bendera({ naik, warna }: { naik: boolean; warna: string }) {
  const kain = useRef<THREE.Mesh>(null!);
  useFrame((s, dt) => { kain.current.position.y = damp(kain.current.position.y, naik ? 0.62 : 0.3, 3, dt); kain.current.rotation.y = Math.sin(s.clock.elapsedTime * 4) * 0.2; });
  return <group><mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.012, 0.012, 0.7, 8]} /><meshStandardMaterial color="#94a3b8" /></mesh><mesh ref={kain} position={[0.09, 0.3, 0]}><boxGeometry args={[0.18, 0.12, 0.01]} /><meshStandardMaterial color={naik ? '#22c55e' : warna} emissive={naik ? '#22c55e' : '#000'} emissiveIntensity={naik ? 0.6 : 0} /></mesh>{naik && <Html position={[0, 0.85, 0]} center><span className="whitespace-nowrap rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow">Tiba!</span></Html>}</group>;
}
function LampuRambu() {
  const g = useRef<THREE.Group>(null!);
  useFrame((_, dt) => { g.current.scale.setScalar(damp(g.current.scale.x, 1, 6, dt)); });
  return <group ref={g} scale={0.001}><mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.015, 0.015, 0.5, 8]} /><meshStandardMaterial color="#475569" /></mesh><mesh position={[0, 0.52, 0]}><sphereGeometry args={[0.05, 12, 12]} /><meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={2.5} /></mesh></group>;
}
