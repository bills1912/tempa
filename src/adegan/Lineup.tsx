/**
 * Adegan 3D Detektif: ruang lineup berisi 6 pegawai (karakter 3D prosedural).
 *  - Setiap ketikan: berkas pemindai menyapu barisan; nama yang muncul di query diberi cincin cahaya.
 *  - Setelah query dijalankan: orang yang ada di hasil maju & tetap berwarna, sisanya mundur dan memudar.
 *  - Tepat satu orang tersisa: ia berjalan ke tengah di bawah sorot lampu (TERSANGKA / DALANG bila lulus).
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'motion/react';
import { ScanSearch } from 'lucide-react';
import type { HasilJalan } from '../lib/runner';
import { LantaiKilap, Panggung, useWarna } from './Panggung';
import { Tubuh, animasiRangka, rangkaKosong, type GayaRambut, type Rangka } from './alat';
import { teksturBeton } from './tekstur';
import { cx } from '../components/ui';

type Aksesori = 'helm' | 'topi' | 'dasi' | 'kacamata';
type Rambut = GayaRambut;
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
  const rangka = useRef<Rangka>(rangkaKosong());
  const cincin = useRef<THREE.Mesh>(null!);
  const materi = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const st = useRef({ pudar: 0, lompat: 0 });
  useEffect(() => { st.current.lompat = 1; }, [denyut]);
  const kumpul = (m: THREE.MeshPhysicalMaterial, warna: string) => { if (!materi.current.includes(m)) { m.userData.asli = new THREE.Color(warna); materi.current.push(m); } };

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
    g.position.y = ty + S.lompat * 0.05 * Math.abs(Math.sin(t * 18));
    animasiRangka(rangka.current, berjalan ? 'jalan' : 'diam', t + indeks, Math.min(dt, 0.05));
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, berjalan ? Math.sign(dx) * 0.5 : 0, 4, dt);
    // kepala menoleh ke arah berkas pemindai / kamera
    if (rangka.current.kepala) rangka.current.kepala.rotation.y = Math.sin(t * 0.7 + indeks * 1.3) * 0.18 + (disebut ? Math.sin(t * 3) * 0.1 : 0);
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
      <Tubuh baju={data.baju} kulit={data.kulit} rambut={data.rambut} gaya={data.gaya} aksesori={data.aksesori} tinggi={h * 0.94} rangka={rangka} kumpul={kumpul} />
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
      <mesh position={[0, 1.4, -1.25]} receiveShadow><planeGeometry args={[8.5, 2.9]} /><meshStandardMaterial {...teksturBeton('#f4f4f4', [4, 1.4])} color={w.gelap ? '#2a2e36' : '#f3f5f8'} roughness={0.9} /></mesh>
      {Array.from({ length: 11 }, (_, i) => (
        <mesh key={i} position={[0, 0.2 + i * 0.22, -1.24]}><planeGeometry args={[8.5, i % 5 === 0 ? 0.022 : 0.009]} /><meshBasicMaterial color={garis} /></mesh>
      ))}
      {/* lantai */}
      <LantaiKilap ukuran={10} warna={w.gelap ? '#1b1e24' : '#d8dce3'} kekasaran={0.55} kuat={0.8} />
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
    <Panggung hdri="lab" kamera={[0, 2.3, 8.4]} target={[0, 0.95, 0]} hud={hud} tinggi={320} label="Adegan 3D ruang lineup tersangka">
      <Ruang denyut={denyut} />
      <Sorot aktif={!!satu} />
      {PEGAWAI.map((p, i) => <Orang key={p.nama} data={p} indeks={i} status={status(p.nama)} disebut={disebut.has(p.nama)} dalang={final && lulus} denyut={denyut} />)}
    </Panggung>
  );
}
