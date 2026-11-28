/**
 * Adegan 3D Detektif: ruang lineup berisi 6 pegawai (karakter 3D prosedural).
 *  - Setiap ketikan: berkas pemindai menyapu barisan; nama yang muncul di query diberi cincin cahaya.
 *  - Setelah query dijalankan: orang yang ada di hasil maju & tetap berwarna, sisanya mundur dan memudar.
 *  - Tepat satu orang tersisa: ia berjalan ke tengah di bawah sorot lampu (TERSANGKA / DALANG bila lulus).
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'motion/react';
import { ScanSearch } from 'lucide-react';
import type { HasilJalan } from '../lib/runner';
import { Panggung, useWarna } from './Panggung';
import { cx } from '../components/ui';

type Aksesori = 'helm' | 'topi' | 'dasi' | 'kacamata';
type Rambut = 'pendek' | 'panjang' | 'sanggul' | 'cepak';
const PEGAWAI: { nama: string; divisi: string; baju: string; kulit: string; rambut: string; gaya: Rambut; aksesori: Aksesori; tinggi: number }[] = [
  { nama: 'Andi', divisi: 'Gudang', baju: '#f59e0b', kulit: '#d9a77c', rambut: '#1f1b18', gaya: 'pendek', aksesori: 'helm', tinggi: 1.02 },
  { nama: 'Butet', divisi: 'Keuangan', baju: '#e11d48', kulit: '#c68b5e', rambut: '#2b1d16', gaya: 'panjang', aksesori: 'dasi', tinggi: 0.95 },
  { nama: 'Citra', divisi: 'Gudang', baju: '#10b981', kulit: '#e0b48c', rambut: '#3a2418', gaya: 'sanggul', aksesori: 'helm', tinggi: 0.93 },
  { nama: 'Dodi', divisi: 'Keamanan', baju: '#334155', kulit: '#a8714b', rambut: '#111111', gaya: 'cepak', aksesori: 'topi', tinggi: 1.06 },
  { nama: 'Erna', divisi: 'Gudang', baju: '#8b5cf6', kulit: '#d6a074', rambut: '#4a2c1d', gaya: 'panjang', aksesori: 'helm', tinggi: 0.96 },
  { nama: 'Fajar', divisi: 'IT', baju: '#0ea5e9', kulit: '#c99366', rambut: '#1b1410', gaya: 'pendek', aksesori: 'kacamata', tinggi: 1.0 },
];
const JARAK = 1.05;
const xAwal = (i: number) => (i - (PEGAWAI.length - 1) / 2) * JARAK;
const ABU = new THREE.Color('#8b93a3');

type Status = 'netral' | 'masuk' | 'keluar' | 'tersangka';

function Orang({ data, indeks, status, disebut, dalang, denyut }: { data: (typeof PEGAWAI)[number]; indeks: number; status: Status; disebut: boolean; dalang: boolean; denyut: number }) {
  const w = useWarna();
  const grup = useRef<THREE.Group>(null!);
  const kepala = useRef<THREE.Group>(null!);
  const cincin = useRef<THREE.Mesh>(null!);
  const materi = useRef<THREE.MeshStandardMaterial[]>([]);
  const st = useRef({ pudar: 0, lompat: 0 });
  useEffect(() => { st.current.lompat = 1; }, [denyut]);

  const mat = (warna: string, ekstra?: Partial<THREE.MeshStandardMaterialParameters>) => (
    <meshStandardMaterial ref={(m) => { if (m && !materi.current.includes(m)) { m.userData.asli = new THREE.Color(warna); materi.current.push(m); } }} color={warna} roughness={0.55} transparent {...ekstra} />
  );

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const S = st.current;
    S.lompat = THREE.MathUtils.damp(S.lompat, 0, 5, dt);
    const tx = status === 'tersangka' ? 0 : xAwal(indeks);
    const tz = status === 'tersangka' ? 1.1 : status === 'masuk' ? 0.55 : status === 'keluar' ? -0.45 : 0;
    const ty = status === 'keluar' ? -0.04 : 0;
    const g = grup.current;
    const dx = tx - g.position.x;
    g.position.x = THREE.MathUtils.damp(g.position.x, tx, 2.2, dt);
    g.position.z = THREE.MathUtils.damp(g.position.z, tz, 2.6, dt);
    const berjalan = Math.abs(dx) > 0.05 || Math.abs(tz - g.position.z) > 0.05;
    g.position.y = ty + (berjalan ? Math.abs(Math.sin(t * 10)) * 0.05 : Math.sin(t * 2 + indeks) * 0.008) + S.lompat * 0.06 * Math.abs(Math.sin(t * 18));
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, berjalan ? Math.sign(dx) * 0.5 : 0, 4, dt);
    // kepala menoleh ke arah berkas pemindai / kamera
    kepala.current.rotation.y = Math.sin(t * 0.7 + indeks * 1.3) * 0.18 + (disebut ? Math.sin(t * 3) * 0.1 : 0);
    // memudar & keabuan saat tersaring keluar
    const targetPudar = status === 'keluar' ? 1 : 0;
    S.pudar = THREE.MathUtils.damp(S.pudar, targetPudar, 3, dt);
    for (const m of materi.current) {
      m.opacity = 1 - S.pudar * 0.72;
      m.color.copy(m.userData.asli as THREE.Color).lerp(ABU, S.pudar * 0.85);
    }
    cincin.current.visible = disebut || status === 'tersangka';
    const skala = 1 + Math.sin(t * 4) * 0.06;
    cincin.current.scale.set(skala, skala, skala);
  });

  const h = data.tinggi;
  return (
    <group ref={grup} position={[xAwal(indeks), 0, 0]}>
      <mesh ref={cincin} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[0.32, 0.4, 48]} />
        <meshStandardMaterial color={status === 'tersangka' ? '#f43f5e' : w.aksen} emissive={status === 'tersangka' ? '#f43f5e' : w.aksen} emissiveIntensity={1.6} transparent opacity={0.9} />
      </mesh>
      <group scale={[1, h, 1]}>
        {/* kaki & sepatu */}
        {[-0.1, 0.1].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.36, 0]} castShadow><capsuleGeometry args={[0.085, 0.5, 6, 12]} />{mat('#2b3240')}</mesh>
            <RoundedBox args={[0.15, 0.08, 0.24]} radius={0.03} position={[x, 0.05, 0.04]}>{mat('#15181e')}</RoundedBox>
          </group>
        ))}
        {/* badan & lengan */}
        <mesh position={[0, 0.95, 0]} castShadow><capsuleGeometry args={[0.21, 0.36, 8, 16]} />{mat(data.baju)}</mesh>
        {[-0.29, 0.29].map((x) => (
          <group key={x} position={[x, 1.12, 0]} rotation={[0, 0, x > 0 ? 0.12 : -0.12]}>
            <mesh position={[0, -0.22, 0]} castShadow><capsuleGeometry args={[0.065, 0.36, 6, 12]} />{mat(data.baju)}</mesh>
            <mesh position={[0, -0.46, 0]}><sphereGeometry args={[0.06, 12, 12]} />{mat(data.kulit)}</mesh>
          </group>
        ))}
        {data.aksesori === 'dasi' && <mesh position={[0, 1.0, 0.205]}><boxGeometry args={[0.06, 0.26, 0.02]} />{mat('#1e293b')}</mesh>}
      </group>
      {/* kepala (tidak ikut skala tinggi agar proporsional) */}
      <group ref={kepala} position={[0, 1.18 * h + 0.24, 0]}>
        <mesh castShadow><sphereGeometry args={[0.17, 24, 24]} />{mat(data.kulit)}</mesh>
        {[-0.06, 0.06].map((x) => <mesh key={x} position={[x, 0.02, 0.155]}><sphereGeometry args={[0.018, 8, 8]} />{mat('#111827')}</mesh>)}
        <mesh position={[0, -0.06, 0.155]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.035, 0.008, 6, 16, Math.PI]} />{mat('#7c2d12')}</mesh>
        {/* rambut */}
        {data.gaya !== 'cepak' && <mesh position={[0, 0.06, -0.01]} scale={[1.05, 0.75, 1.05]}><sphereGeometry args={[0.172, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />{mat(data.rambut)}</mesh>}
        {data.gaya === 'cepak' && <mesh position={[0, 0.05, -0.005]} scale={[1.02, 0.62, 1.02]}><sphereGeometry args={[0.172, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />{mat(data.rambut)}</mesh>}
        {data.gaya === 'panjang' && <RoundedBox args={[0.34, 0.36, 0.12]} radius={0.05} position={[0, -0.1, -0.1]}>{mat(data.rambut)}</RoundedBox>}
        {data.gaya === 'sanggul' && <mesh position={[0, 0.12, -0.15]}><sphereGeometry args={[0.08, 16, 16]} />{mat(data.rambut)}</mesh>}
        {/* aksesori kepala */}
        {data.aksesori === 'helm' && (
          <group position={[0, 0.07, 0]}>
            <mesh><sphereGeometry args={[0.19, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />{mat('#facc15', { roughness: 0.35 })}</mesh>
            <mesh position={[0, 0, 0.04]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.17, 0.25, 32, 1, -Math.PI * 0.15, Math.PI * 1.3]} />{mat('#eab308', { side: THREE.DoubleSide })}</mesh>
          </group>
        )}
        {data.aksesori === 'topi' && (
          <group position={[0, 0.1, 0]}>
            <mesh><cylinderGeometry args={[0.17, 0.18, 0.12, 24]} />{mat('#1e293b')}</mesh>
            <mesh position={[0, -0.05, 0.14]}><boxGeometry args={[0.26, 0.02, 0.14]} />{mat('#0f172a')}</mesh>
            <mesh position={[0, 0.0, 0.175]}><boxGeometry args={[0.06, 0.05, 0.01]} />{mat('#facc15', { metalness: 0.8 })}</mesh>
          </group>
        )}
        {data.aksesori === 'kacamata' && (
          <group position={[0, 0.02, 0.16]}>
            {[-0.06, 0.06].map((x) => <mesh key={x} position={[x, 0, 0]}><torusGeometry args={[0.04, 0.008, 8, 24]} />{mat('#0f172a')}</mesh>)}
            <mesh><boxGeometry args={[0.04, 0.008, 0.008]} />{mat('#0f172a')}</mesh>
          </group>
        )}
      </group>
      {/* label nama */}
      <Html position={[0, -0.05, 0.4]} center distanceFactor={4.2} zIndexRange={[10, 0]}>
        <div className={cx('pointer-events-none select-none whitespace-nowrap rounded-full px-2 py-0.5 text-center text-[12px] font-bold shadow-lembut transition-all duration-500',
          status === 'tersangka' ? 'bg-rose-600 text-white' : status === 'keluar' ? 'bg-permukaan/60 text-stone-400' : disebut ? 'bg-aksen-500 text-white' : 'bg-permukaan/90 text-stone-700')}>
          {data.nama}{status !== 'keluar' && <span className="ml-1 text-[10px] font-medium opacity-70">{data.divisi}</span>}
        </div>
        {status === 'tersangka' && (
          <div className="mt-1 text-center"><span className="inline-block -rotate-3 rounded-md border-2 border-rose-600 bg-permukaan/90 px-2 py-0.5 text-[11px] font-black tracking-widest text-rose-600">{dalang ? 'DALANG TERUNGKAP' : 'TERSANGKA'}</span></div>
        )}
      </Html>
    </group>
  );
}

function Ruang({ denyut }: { denyut: number }) {
  const w = useWarna();
  const pindai = useRef<THREE.Mesh>(null!);
  const st = useRef({ x: 99 });
  useEffect(() => { st.current.x = -3.6; }, [denyut]);
  useFrame((_, dt) => {
    if (st.current.x < 3.6) st.current.x += dt * 9;
    pindai.current.position.x = st.current.x;
    pindai.current.visible = st.current.x < 3.6;
  });
  const garis = w.gelap ? '#2f3440' : '#cfd5df';
  return (
    <group>
      {/* dinding tinggi badan */}
      <mesh position={[0, 1.4, -1.25]} receiveShadow><planeGeometry args={[8.5, 2.9]} /><meshStandardMaterial color={w.gelap ? '#181b21' : '#f3f5f8'} /></mesh>
      {Array.from({ length: 11 }, (_, i) => (
        <mesh key={i} position={[0, 0.2 + i * 0.22, -1.24]}><planeGeometry args={[8.5, i % 5 === 0 ? 0.022 : 0.009]} /><meshBasicMaterial color={garis} /></mesh>
      ))}
      {/* lantai */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[9, 5]} /><meshStandardMaterial color={w.gelap ? '#14161b' : '#e9ecf1'} /></mesh>
      {/* berkas pemindai */}
      <mesh ref={pindai} position={[99, 1.15, 0.2]}><planeGeometry args={[0.07, 2.4]} /><meshBasicMaterial color={w.aksen} transparent opacity={0.55} depthWrite={false} /></mesh>
    </group>
  );
}

function Sorot({ aktif }: { aktif: boolean }) {
  const kerucut = useRef<THREE.Mesh>(null!);
  const lampu = useRef<THREE.SpotLight>(null!);
  const target = useMemo(() => { const o = new THREE.Object3D(); o.position.set(0, 0, 1.1); return o; }, []);
  useFrame((_, dt) => {
    const m = kerucut.current.material as THREE.MeshBasicMaterial;
    m.opacity = THREE.MathUtils.damp(m.opacity, aktif ? 0.16 : 0, 3, dt);
    lampu.current.intensity = THREE.MathUtils.damp(lampu.current.intensity, aktif ? 40 : 0, 3, dt);
  });
  return (
    <group>
      <primitive object={target} />
      <spotLight ref={lampu} position={[0, 4.2, 1.6]} angle={0.42} penumbra={0.5} intensity={0} distance={9} color="#fff1d6" castShadow target={target} />
      <mesh ref={kerucut} position={[0, 2.1, 1.25]} rotation={[0.08, 0, 0]}>
        <coneGeometry args={[0.85, 4.2, 40, 1, true]} /><meshBasicMaterial color="#fff4d6" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

export default function Lineup({ kode, hasil, lulus, denyut, final }: { kode: string; hasil: HasilJalan | null; lulus: boolean; denyut: number; final: boolean }) {
  const disebut = useMemo(() => new Set(PEGAWAI.filter((p) => new RegExp(`\\b${p.nama}\\b`, 'i').test(kode)).map((p) => p.nama)), [kode]);
  const ditemukan = useMemo(() => {
    if (!hasil?.table) return null;
    const set = new Set<string>();
    for (const baris of hasil.table.values) for (const sel of baris) if (typeof sel === 'string' && PEGAWAI.some((p) => p.nama === sel)) set.add(sel);
    return set;
  }, [hasil]);
  const status = (nama: string): Status => {
    if (!ditemukan) return 'netral';
    if (!ditemukan.has(nama)) return 'keluar';
    return ditemukan.size === 1 ? 'tersangka' : 'masuk';
  };
  const satu = ditemukan?.size === 1;
  const hud = (
    <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
      <div className="flex items-center gap-1.5 rounded-2xl border border-stone-200/70 bg-permukaan/85 px-2.5 py-1.5 text-[11px] font-bold text-stone-700 shadow-lembut backdrop-blur">
        <ScanSearch className="size-3.5 text-aksen-500" /> Ruang lineup · {PEGAWAI.length} pegawai
      </div>
      <AnimatePresence mode="wait">
        {ditemukan && (
          <motion.div key={ditemukan.size + String(lulus)} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className={cx('rounded-xl px-2.5 py-1.5 text-[11px] font-bold shadow-lembut', satu ? 'bg-rose-600 text-white' : 'bg-stone-900 text-permukaan')}>
            {ditemukan.size === 0 ? 'Hasil query: tidak ada pegawai' : satu ? `Hanya ${[...ditemukan][0]} yang tersisa!` : `Hasil query: ${ditemukan.size} orang tersisa`}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
  return (
    <Panggung kamera={[0, 2.3, 8.4]} target={[0, 0.95, 0]} hud={hud} tinggi={320} label="Adegan 3D ruang lineup tersangka">
      <Ruang denyut={denyut} />
      <Sorot aktif={!!satu} />
      {PEGAWAI.map((p, i) => <Orang key={p.nama} data={p} indeks={i} status={status(p.nama)} disebut={disebut.has(p.nama)} dalang={final && lulus} denyut={denyut} />)}
    </Panggung>
  );
}
