/**
 * Adegan 3D Bengkel Nusantara: mobil prosedural (warna badan = aksen tema) yang bereaksi terhadap
 * setiap ketikan dan hasil tes.
 *  - diagnosa : lampu hazard berkedip; komponen yang disebut di kode menyala; lulus → kap terbuka, busi aus disorot.
 *  - busi     : setiap langkah benar di LANGKAH diperagakan robot (kap, koil, busi lama/baru, kencangkan); lulus → mesin hidup.
 *  - pengapian: busi berkedip mengikuti URUTAN yang diketik; lulus → mesin berputar halus & cepat.
 *  - ecu      : mobil di atas dynamometer; ketikan memacu RPM; lulus → sapuan 1.000–4.000 rpm.
 */
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import { LANGKAH_BUSI } from '../../shared/kurikulum/cerita-bengkel.ts';
import { LantaiKilap, Panggung, useWarna } from './Panggung';
import { teksturBeton } from './tekstur';
import { cx } from '../components/ui';

export type ModeBengkel = 'diagnosa' | 'busi' | 'pengapian' | 'ecu';
type Props = { mode: ModeBengkel; kode: string; lulus: boolean; denyut: number };

/* ---------- membaca kode pengguna (tanpa mengeksekusi) ---------- */
const tanpaKomentar = (kode: string) => kode.split('\n').map((b) => b.replace(/#.*$/, '')).join('\n');
const string = (teks: string) => [...teks.matchAll(/["']([^"'\n]+)["']/g)].map((m) => m[1]!.trim().toLowerCase());

export function bacaLangkah(kode: string) {
  const blok = tanpaKomentar(kode).match(/LANGKAH\s*=\s*\[([\s\S]*?)\]/);
  const ditulis = blok ? string(blok[1]!) : [];
  let benar = 0;
  while (benar < ditulis.length && ditulis[benar] === LANGKAH_BUSI[benar]) benar++;
  return { ditulis, benar, salah: benar < ditulis.length ? benar : -1 };
}
const bacaKomponen = (kode: string) => new Set(string(tanpaKomentar(kode)).filter((s) => ['aki', 'busi', 'injektor'].includes(s)));
const bacaUrutan = (kode: string) => {
  const m = tanpaKomentar(kode).match(/URUTAN\s*=\s*\[([^\]]*)\]/);
  return m ? (m[1]!.match(/\d+/g) ?? []).map(Number).filter((n) => n >= 1 && n <= 4) : [];
};

const damp = THREE.MathUtils.damp;
const ZS = [0.39, 0.13, -0.13, -0.39]; // posisi z silinder 1..4 (silinder 1 paling dekat kamera)

/* ---------- geometri bodi mobil ---------- */
function siluet(titik: [number, number][], lengkung = true) {
  const sh = new THREE.Shape();
  sh.moveTo(...titik[0]!);
  for (const t of titik.slice(1)) sh.lineTo(...t);
  if (lengkung) {
    // sisi bawah dengan lengkung spakbor (roda di x = ±1.15, y = 0.36)
    sh.lineTo(1.84, 0.3); sh.lineTo(1.58, 0.3);
    sh.absarc(1.15, 0.36, 0.43, -0.14, Math.PI + 0.14, false);
    sh.lineTo(-0.72, 0.3);
    sh.absarc(-1.15, 0.36, 0.43, -0.14, Math.PI + 0.14, false);
    sh.lineTo(-1.82, 0.3);
  }
  sh.closePath();
  return sh;
}
function ekstrusi(sh: THREE.Shape, tebal: number, bevel = 0.03) {
  const g = new THREE.ExtrudeGeometry(sh, { depth: tebal, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 24 });
  g.translate(0, 0, -tebal / 2);
  g.computeVertexNormals();
  return g;
}
const PROFIL_ATAS: [number, number][] = [[-1.84, 0.62], [-1.8, 0.84], [-1.32, 0.9], [-1.06, 0.95], [-0.8, 1.38], [-0.62, 1.43], [0.06, 1.44], [0.22, 1.4], [0.62, 0.98], [1.2, 0.92], [1.78, 0.86], [1.88, 0.66]];
const GEO = (() => {
  const samping = siluet(PROFIL_ATAS);
  // jendela samping (lubang menembus panel), dipisah pilar B
  const j1 = new THREE.Path(); j1.moveTo(-0.95, 1.0); j1.lineTo(-0.74, 1.34); j1.lineTo(-0.36, 1.36); j1.lineTo(-0.36, 1.0); j1.closePath();
  const j2 = new THREE.Path(); j2.moveTo(-0.28, 1.0); j2.lineTo(-0.28, 1.36); j2.lineTo(0.12, 1.36); j2.lineTo(0.5, 1.0); j2.closePath();
  samping.holes.push(j1, j2);
  const inti = siluet([[-1.84, 0.62], [-1.8, 0.84], [-1.32, 0.9], [-1.06, 0.95], [0.62, 0.98], [0.62, 0.62], [1.86, 0.62]]);
  const kabin = new THREE.Shape(); kabin.moveTo(-1.04, 0.95); kabin.lineTo(-0.79, 1.37); kabin.lineTo(-0.6, 1.415); kabin.lineTo(0.05, 1.42); kabin.lineTo(0.2, 1.38); kabin.lineTo(0.6, 0.98); kabin.closePath();
  const atap = new THREE.Shape(); atap.moveTo(-0.72, 1.4); atap.lineTo(-0.6, 1.44); atap.lineTo(0.06, 1.45); atap.lineTo(0.16, 1.41); atap.lineTo(0.06, 1.42); atap.lineTo(-0.6, 1.415); atap.closePath();
  const kap = new THREE.Shape(); kap.moveTo(0, 0.02); kap.lineTo(0.58, -0.03); kap.lineTo(1.16, -0.1); kap.lineTo(1.16, -0.14); kap.lineTo(0.58, -0.07); kap.lineTo(0, -0.02); kap.closePath();
  return { samping: ekstrusi(samping, 0.06, 0.02), inti: ekstrusi(inti, 1.44), kabin: ekstrusi(kabin, 1.44, 0.02), atap: ekstrusi(atap, 1.5, 0.02), kap: ekstrusi(kap, 1.5, 0.02) };
})();

function BodiMobil({ warna, kaca }: { warna: string; kaca: string }) {
  const cat = <CatMobil warna={warna} />;
  return (
    <group>
      {[0.77, -0.77].map((z) => <mesh key={z} geometry={GEO.samping} position={[0, 0, z]} castShadow receiveShadow>{cat}</mesh>)}
      <mesh geometry={GEO.inti} castShadow receiveShadow>{cat}</mesh>
      <mesh geometry={GEO.kabin}><meshPhysicalMaterial color={kaca} metalness={0} roughness={0.02} clearcoat={1} clearcoatRoughness={0} ior={1.52} specularIntensity={1} transparent opacity={0.82} /></mesh>
      <mesh geometry={GEO.atap} castShadow>{cat}</mesh>
      {/* bemper & lis krom */}
      <RoundedBox args={[0.1, 0.12, 1.62]} radius={0.04} position={[1.9, 0.38, 0]}><meshStandardMaterial color="#2a2d33" roughness={0.6} /></RoundedBox>
      <RoundedBox args={[0.1, 0.12, 1.62]} radius={0.04} position={[-1.9, 0.38, 0]}><meshStandardMaterial color="#2a2d33" roughness={0.6} /></RoundedBox>
      {[0.8, -0.8].map((z) => <mesh key={z} position={[-0.2, 0.98, z]}><boxGeometry args={[1.6, 0.012, 0.012]} /><meshStandardMaterial color="#e5e9f0" metalness={1} roughness={0.1} /></mesh>)}
      {/* spion */}
      {[0.86, -0.86].map((z) => <RoundedBox key={z} args={[0.1, 0.07, 0.12]} radius={0.02} position={[0.45, 1.04, z]}>{cat}</RoundedBox>)}
    </group>
  );
}

/* ---------- busi ---------- */
function Busi({ kotor, warnaLogam }: { kotor?: boolean; warnaLogam: string }) {
  return (
    <group>
      <mesh position={[0, -0.07, 0]}><cylinderGeometry args={[0.022, 0.022, 0.1, 12]} /><meshStandardMaterial color={kotor ? '#3b3530' : warnaLogam} metalness={0.8} roughness={0.35} /></mesh>
      <mesh position={[0, 0.01, 0]}><cylinderGeometry args={[0.042, 0.042, 0.05, 6]} /><meshStandardMaterial color={kotor ? '#4a423b' : '#c9ced8'} metalness={0.9} roughness={0.25} /></mesh>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.028, 0.034, 0.13, 16]} /><meshStandardMaterial color={kotor ? '#8a7f74' : '#f4f1ea'} roughness={0.4} /></mesh>
      <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.012, 0.012, 0.04, 8]} /><meshStandardMaterial color="#9aa3b0" metalness={0.8} roughness={0.3} /></mesh>
    </group>
  );
}

/** Cat mobil metalik: lapisan dasar berbintik flake (normal map halus) + clearcoat licin di atasnya. */
const FLAKE = teksturBeton('#ffffff', [28, 28]);
const karet = { normalMap: teksturBeton('#808080', [10, 2]).normalMap, normalScale: new THREE.Vector2(0.6, 0.6) };
function CatMobil({ warna }: { warna: string }) {
  return (
    <meshPhysicalMaterial color={warna} metalness={0.6} roughness={0.42} normalMap={FLAKE.normalMap} normalScale={new THREE.Vector2(0.08, 0.08)}
      clearcoat={1} clearcoatRoughness={0.03} specularIntensity={1} />
  );
}

/* ---------- mobil ---------- */
function Mobil({ mode, kode, lulus, denyut, rpmRef, kilatRef }: Props & { rpmRef: MutableRefObject<number>; kilatRef: MutableRefObject<number> }) {
  const w = useWarna();
  const langkah = useMemo(() => bacaLangkah(kode), [kode]);
  const komponen = useMemo(() => bacaKomponen(kode), [kode]);
  const urutan = useMemo(() => bacaUrutan(kode), [kode]);
  const tahap = mode === 'busi' ? (lulus ? 8 : langkah.benar) : mode === 'pengapian' ? 1 : 0;

  const badan = useRef<THREE.Group>(null!);
  const kap = useRef<THREE.Group>(null!);
  const koil = useRef<THREE.Group>(null!);
  const busiLama = useRef<THREE.Group>(null!);
  const busiBaru = useRef<THREE.Group>(null!);
  const cincinCelah = useRef<THREE.Mesh>(null!);
  const roda = useRef<THREE.Group[]>([]);
  const lampu = useRef<THREE.MeshStandardMaterial[]>([]);
  const hazard = useRef<THREE.MeshStandardMaterial[]>([]);
  const asap = useRef<THREE.Mesh[]>([]);
  const percikan = useRef<THREE.Mesh[]>([]);
  const sorot = useRef<Record<string, THREE.MeshStandardMaterial>>({});
  const st = useRef({ putarBusi: 0, guncang: 0, waktuSalah: 0, langkahApi: 0, jedaApi: 0 });

  useEffect(() => { st.current.guncang = 1; }, [denyut]);
  useEffect(() => { if (langkah.salah >= 0) st.current.waktuSalah = 1; }, [langkah.salah, langkah.ditulis.length]);

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const S = st.current;
    S.guncang = damp(S.guncang, 0, 6, dt);
    S.waktuSalah = damp(S.waktuSalah, 0, 3, dt);
    const mesinHidup = lulus && (mode === 'busi' || mode === 'pengapian' || mode === 'ecu');

    // RPM (dipakai juga oleh HUD)
    let targetRpm = mode === 'ecu' ? 900 : mesinHidup ? 950 : 0;
    if (mode === 'ecu' && lulus) targetRpm = 2500 + 1500 * Math.sin(t * 0.9);
    if (mode === 'pengapian' && urutan.length) targetRpm = lulus ? 2400 : 700;
    rpmRef.current = damp(rpmRef.current, targetRpm + S.guncang * (mode === 'ecu' ? 2600 : 0), 3, dt);

    // guncangan badan: ketikan (batuk mesin) + mesin hidup (getar halus)
    const getar = S.guncang * 0.025 * (mode === 'diagnosa' ? 1.6 : 1) + (mesinHidup || (mode === 'ecu') ? 0.004 * Math.min(1, rpmRef.current / 1500) : 0);
    badan.current.position.y = Math.sin(t * 55) * getar;
    badan.current.rotation.x = Math.sin(t * 41) * getar * 0.6;

    // kap mesin
    const sudutKap = mode === 'busi' ? (tahap >= 1 && tahap < 8 ? 1.15 : 0) : mode === 'pengapian' ? 1.15 : mode === 'diagnosa' ? (lulus ? 1.15 : komponen.size ? 0.35 : 0) : 0;
    kap.current.rotation.z = damp(kap.current.rotation.z, sudutKap, 4, dt);

    // koil silinder 1
    const koilNaik = mode === 'busi' && tahap >= 2 && tahap < 7;
    koil.current.position.y = damp(koil.current.position.y, koilNaik ? 0.5 : 0, 5, dt);
    koil.current.position.x = damp(koil.current.position.x, koilNaik ? -0.25 : 0, 5, dt);
    koil.current.rotation.z = damp(koil.current.rotation.z, koilNaik ? 0.5 : 0, 5, dt);

    // busi lama keluar
    const lamaKeluar = mode === 'busi' && tahap >= 3;
    busiLama.current.position.y = damp(busiLama.current.position.y, lamaKeluar ? 0.75 : 0, 4, dt);
    busiLama.current.position.z = damp(busiLama.current.position.z, lamaKeluar ? 0.55 : 0, 3, dt);
    const sl = damp(busiLama.current.scale.x, lamaKeluar && busiLama.current.position.y > 0.6 ? 0.001 : 1, 4, dt);
    busiLama.current.scale.setScalar(sl);

    // busi baru: muncul (cek celah) → turun (pasang) → berputar (kencangkan)
    const baruTampil = mode === 'busi' && tahap >= 4;
    const baruTerpasang = mode === 'busi' && tahap >= 5;
    busiBaru.current.scale.setScalar(damp(busiBaru.current.scale.x, baruTampil ? 1 : 0.001, 6, dt));
    busiBaru.current.position.y = damp(busiBaru.current.position.y, baruTerpasang ? 0 : 0.55, 4, dt);
    if (mode === 'busi' && tahap >= 6 && S.putarBusi < Math.PI * 4) S.putarBusi += dt * 9;
    if (mode === 'busi' && tahap < 6) S.putarBusi = 0;
    busiBaru.current.rotation.y = S.putarBusi + (baruTampil && !baruTerpasang ? t * 1.5 : 0);
    cincinCelah.current.visible = baruTampil && !baruTerpasang;
    cincinCelah.current.rotation.z = t * 3;

    // lampu depan & hazard
    const nyala = mesinHidup ? 2.2 : 0.05;
    lampu.current.forEach((m) => { m.emissiveIntensity = damp(m.emissiveIntensity, nyala, 4, dt); });
    const kedip = mode === 'diagnosa' && !lulus ? (Math.sin(t * 7) > 0 ? 2.5 : 0.05) : 0.05;
    hazard.current.forEach((m) => { m.emissiveIntensity = kedip; });

    // roda (dynamometer)
    const putarRoda = mode === 'ecu' ? rpmRef.current / 600 : 0;
    roda.current.forEach((r) => { if (r) r.rotation.z -= putarRoda * dt * 6; });

    // asap knalpot
    asap.current.forEach((m, i) => {
      if (!m) return;
      const fase = ((t * (mesinHidup || mode === 'ecu' ? 0.9 + rpmRef.current / 4000 : 0) + i / asap.current.length) % 1);
      const aktif = mesinHidup || mode === 'ecu';
      m.position.set(-1.95 - fase * 0.9, 0.32 + fase * 0.35, -0.5 + Math.sin(i * 2.1) * 0.05);
      m.scale.setScalar(aktif ? 0.06 + fase * 0.22 : 0.001);
      (m.material as THREE.MeshStandardMaterial).opacity = aktif ? (1 - fase) * 0.35 : 0;
    });

    // percikan pengapian
    if (mode === 'pengapian' && urutan.length) {
      S.jedaApi -= dt;
      if (S.jedaApi <= 0) {
        S.jedaApi = lulus ? 0.11 : 0.42;
        S.langkahApi = (S.langkahApi + 1) % urutan.length;
        kilatRef.current = urutan[S.langkahApi]!;
        const p = percikan.current[urutan[S.langkahApi]! - 1];
        if (p) p.scale.setScalar(1);
      }
    }
    percikan.current.forEach((p) => { if (p) p.scale.setScalar(Math.max(0.001, damp(p.scale.x, 0, 9, dt))); });

    // sorotan komponen (diagnosa) & busi aus
    const denyar = 0.6 + 0.4 * Math.sin(t * 5);
    for (const [k, m] of Object.entries(sorot.current)) {
      const nama = k.replace(/[0-9.-]+$/, '');
      const aktif = mode === 'diagnosa' && (komponen.has(nama) || (lulus && nama === 'busi'));
      m.emissiveIntensity = damp(m.emissiveIntensity, aktif ? 1.6 * denyar : 0, 6, dt);
    }
    if (S.waktuSalah > 0.05) badan.current.position.x = Math.sin(t * 70) * 0.01 * S.waktuSalah;
    else badan.current.position.x = 0;
  });

  const warnaBadan = w.aksen;
  const kaca = w.gelap ? '#1c2533' : '#2b3647';
  const logam = '#b8bfca';
  const matSorot = (k: string, warna: string) => (
    <meshStandardMaterial ref={(m) => { if (m) sorot.current[k] = m; }} color={warna} emissive={k === 'busi' && lulus && mode === 'diagnosa' ? '#ef4444' : w.aksenMuda} emissiveIntensity={0} roughness={0.5} />
  );

  return (
    <group>
      {mode === 'ecu' && (
        <group>
          {[-1.15, -0.55].map((x) => (
            <mesh key={x} position={[x - 0.15, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.12, 1.9, 24]} /><meshStandardMaterial color="#5b6372" metalness={0.7} roughness={0.3} />
            </mesh>
          ))}
          <RoundedBox args={[1.4, 0.12, 2.2]} radius={0.04} position={[-0.85, 0.04, 0]} receiveShadow><meshStandardMaterial color={w.gelap ? '#2a2e37' : '#d5d9e2'} /></RoundedBox>
        </group>
      )}
      <group ref={badan} position={[0, mode === 'ecu' ? 0.12 : 0, 0]}>
        {/* bodi berlekuk dari siluet samping (ExtrudeGeometry): panel samping + inti + kaca kabin */}
        <BodiMobil warna={warnaBadan} kaca={kaca} />
        {/* gril & lampu */}
        <mesh position={[1.875, 0.58, 0]}><boxGeometry args={[0.02, 0.14, 0.8]} /><meshStandardMaterial color="#1f2430" roughness={0.6} /></mesh>
        {[0.6, -0.6].map((z, i) => (
          <mesh key={z} position={[1.86, 0.72, z]} rotation={[0, 0, -0.25]}><boxGeometry args={[0.04, 0.08, 0.34]} />
            <meshStandardMaterial ref={(m) => { if (m) lampu.current[i] = m; }} color="#f8fafc" emissive="#fff7d6" emissiveIntensity={0.05} />
          </mesh>
        ))}
        {[0.82, -0.82].map((z, i) => (
          <mesh key={z} position={[1.6, 0.72, z > 0 ? 0.805 : -0.805]}><boxGeometry args={[0.16, 0.05, 0.02]} />
            <meshStandardMaterial ref={(m) => { if (m) hazard.current[i] = m; }} color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.05} />
          </mesh>
        ))}
        {[0.6, -0.6].map((z) => (
          <mesh key={z} position={[-1.85, 0.74, z]}><boxGeometry args={[0.04, 0.09, 0.32]} /><meshStandardMaterial color="#b91c1c" emissive="#ef4444" emissiveIntensity={0.4} /></mesh>
        ))}
        {/* knalpot */}
        <mesh position={[-1.85, 0.32, -0.5]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.25, 12]} /><meshStandardMaterial color={logam} metalness={0.9} roughness={0.3} /></mesh>
        {/* roda */}
        {[[1.15, 0.78], [1.15, -0.78], [-1.15, 0.78], [-1.15, -0.78]].map(([x, z], i) => (
          <group key={i} position={[x!, 0.36, z!]} ref={(g) => { if (g) roda.current[i] = g; }}>
            <mesh castShadow><torusGeometry args={[0.265, 0.1, 24, 64]} /><meshPhysicalMaterial color="#16181c" {...karet} roughness={0.85} clearcoat={0.15} clearcoatRoughness={0.7} /></mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.16, 32]} /><meshStandardMaterial color="#2a2d33" metalness={0.6} roughness={0.4} /></mesh>
            {Array.from({ length: 5 }, (_, k) => <mesh key={k} position={[0, 0, z! > 0 ? 0.075 : -0.075]} rotation={[0, 0, (k / 5) * Math.PI * 2]}><boxGeometry args={[0.04, 0.34, 0.025]} /><meshStandardMaterial color="#e5e9f0" metalness={1} roughness={0.15} /></mesh>)}
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, z! > 0 ? 0.08 : -0.08]}><cylinderGeometry args={[0.05, 0.05, 0.03, 16]} /><meshStandardMaterial color="#e5e9f0" metalness={1} roughness={0.15} /></mesh>
          </group>
        ))}

        {/* ===== ruang mesin ===== */}
        <RoundedBox args={[0.95, 0.12, 1.15]} radius={0.03} position={[1.15, 0.66, 0]}><meshStandardMaterial color="#3a404c" metalness={0.6} roughness={0.45} /></RoundedBox>
        {/* aki */}
        <RoundedBox args={[0.3, 0.2, 0.24]} radius={0.03} position={[1.5, 0.72, -0.6]}>{matSorot('aki', '#1f2937')}</RoundedBox>
        <mesh position={[1.43, 0.84, -0.6]}><cylinderGeometry args={[0.025, 0.025, 0.04, 10]} /><meshStandardMaterial color="#ef4444" /></mesh>
        {/* injektor */}
        {ZS.map((z) => (
          <mesh key={'inj' + z} position={[0.8, 0.76, z]} rotation={[0, 0, 0.5]}><cylinderGeometry args={[0.025, 0.025, 0.14, 10]} />{matSorot('injektor' + z, '#64748b')}</mesh>
        ))}
        {/* koil & busi per silinder */}
        {ZS.map((z, i) => (
          <group key={z} position={[1.15, 0.71, z]}>
            <mesh position={[0, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 0.03, 16]} /><meshStandardMaterial color="#111827" /></mesh>
            {i === 0 ? (
              <>
                <group ref={busiLama}><group position={[0, 0.02, 0]}><Busi kotor warnaLogam={logam} /></group>
                  <mesh position={[0, 0.12, 0]} visible={mode === 'diagnosa'}><sphereGeometry args={[0.045, 12, 12]} />{matSorot('busi', '#3b3530')}</mesh>
                </group>
                <group ref={busiBaru} scale={0.001} position={[0, 0.55, 0]}><group position={[0, 0.02, 0]}><Busi warnaLogam={logam} /></group></group>
                <mesh ref={cincinCelah} position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.11, 0.008, 8, 40]} /><meshStandardMaterial color={w.aksenMuda} emissive={w.aksenMuda} emissiveIntensity={2} /></mesh>
                <group ref={koil}>
                  <mesh position={[0, 0.15, 0]} castShadow><cylinderGeometry args={[0.05, 0.05, 0.16, 16]} /><meshStandardMaterial color="#0f172a" roughness={0.5} /></mesh>
                  <RoundedBox args={[0.16, 0.05, 0.12]} radius={0.02} position={[0, 0.245, 0]}><meshStandardMaterial color={w.aksenTua} roughness={0.4} /></RoundedBox>
                </group>
              </>
            ) : (
              <group>
                <group position={[0, 0.02, 0]}><Busi warnaLogam={logam} /></group>
                <mesh position={[0, 0.15, 0]} castShadow><cylinderGeometry args={[0.05, 0.05, 0.16, 16]} /><meshStandardMaterial color="#0f172a" roughness={0.5} /></mesh>
                <RoundedBox args={[0.16, 0.05, 0.12]} radius={0.02} position={[0, 0.245, 0]}><meshStandardMaterial color={w.aksenTua} roughness={0.4} /></RoundedBox>
              </group>
            )}
            {/* percikan pengapian */}
            <mesh ref={(m) => { if (m) percikan.current[i] = m; }} position={[0, 0.36, 0]} scale={0.001}>
              <icosahedronGeometry args={[0.07, 1]} /><meshStandardMaterial color="#fff7ae" emissive="#ffd34d" emissiveIntensity={4} transparent opacity={0.9} />
            </mesh>
          </group>
        ))}
        {/* kap mesin (engsel di dekat kaca depan) */}
        <group ref={kap} position={[0.62, 0.96, 0]}>
          <mesh geometry={GEO.kap} castShadow><CatMobil warna={warnaBadan} /></mesh>
        </group>
      </group>
      {/* asap */}
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} ref={(m) => { if (m) asap.current[i] = m; }} scale={0.001}><sphereGeometry args={[1, 12, 12]} /><meshStandardMaterial color={w.gelap ? '#9aa3b2' : '#cbd2dc'} transparent opacity={0} depthWrite={false} /></mesh>
      ))}
      {/* lantai bengkel */}
      <LantaiKilap bulat ukuran={7.4} warna={w.gelap ? '#23262c' : '#b9bec7'} kekasaran={0.6} kuat={0.9} y={0.001} />
    </group>
  );
}

/* ---------- HUD ---------- */
function HudBusi({ kode, lulus }: { kode: string; lulus: boolean }) {
  const l = bacaLangkah(kode);
  return (
    <div className="pointer-events-none absolute left-2.5 top-2.5 w-40 rounded-2xl border border-stone-200/70 bg-permukaan/85 p-2 text-[10px] leading-tight shadow-lembut backdrop-blur">
      <div className="mb-1 font-bold text-stone-700">Prosedur MEKA-2</div>
      <ol className="space-y-[3px]">
        {LANGKAH_BUSI.map((s, i) => {
          const ok = lulus || i < l.benar; const salah = !lulus && i === l.salah;
          return (
            <li key={s} className={cx('flex items-center gap-1.5', ok ? 'text-stone-800' : salah ? 'text-rose-600' : 'text-stone-400')}>
              <span className={cx('grid size-3.5 shrink-0 place-items-center rounded-full', ok ? 'bg-emerald-500 text-white' : salah ? 'bg-rose-500 text-white' : 'border border-stone-300')}>
                {ok ? <Check className="size-2.5" strokeWidth={4} /> : salah ? <X className="size-2.5" strokeWidth={4} /> : null}
              </span>
              {salah ? <span>“{l.ditulis[i]}” belum tepat</span> : s}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Takometer({ rpmRef }: { rpmRef: MutableRefObject<number> }) {
  const jarum = useRef<HTMLDivElement>(null);
  const teks = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let id = 0;
    const loop = () => {
      const r = rpmRef.current;
      if (jarum.current) jarum.current.style.transform = `rotate(${-120 + Math.min(1, r / 6000) * 240}deg)`;
      if (teks.current) teks.current.textContent = Math.round(r / 10) * 10 + '';
      id = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(id);
  }, [rpmRef]);
  return (
    <div className="pointer-events-none absolute left-3 top-3 grid size-28 place-items-center rounded-full border border-stone-200/70 bg-permukaan/85 shadow-lembut backdrop-blur">
      {Array.from({ length: 7 }, (_, i) => (
        <span key={i} className={cx('absolute h-2 w-0.5 rounded-full', i >= 5 ? 'bg-rose-500' : 'bg-stone-400')} style={{ transform: `rotate(${-120 + i * 40}deg) translateY(-44px)` }} />
      ))}
      <div ref={jarum} className="absolute h-12 w-1 origin-bottom -translate-y-6 rounded-full bg-aksen-500" style={{ transform: 'rotate(-120deg)' }} />
      <span className="absolute size-3 rounded-full bg-stone-800" />
      <div className="absolute bottom-4 text-center leading-none"><span ref={teks} className="font-mono text-sm font-bold text-stone-800">0</span><div className="text-[9px] font-semibold text-stone-400">RPM</div></div>
    </div>
  );
}

function HudPengapian({ kode, kilatRef, lulus }: { kode: string; kilatRef: MutableRefObject<number>; lulus: boolean }) {
  const urutan = bacaUrutan(kode);
  const [aktif, setAktif] = useState(0);
  useEffect(() => { const id = setInterval(() => setAktif(kilatRef.current), 60); return () => clearInterval(id); }, [kilatRef]);
  return (
    <div className="pointer-events-none absolute left-3 top-3 rounded-2xl border border-stone-200/70 bg-permukaan/85 p-2.5 text-[11px] shadow-lembut backdrop-blur">
      <div className="mb-1 font-bold text-stone-700">Urutan pengapian</div>
      {urutan.length ? (
        <div className="flex items-center gap-1">
          {urutan.map((n, i) => (
            <span key={i} className="flex items-center gap-1">
              <span className={cx('grid size-6 place-items-center rounded-lg font-mono font-bold transition-colors', aktif === n ? 'bg-amber-400 text-stone-900' : 'bg-stone-100 text-stone-600')}>{n}</span>
              {i < urutan.length - 1 && <span className="text-stone-300">→</span>}
            </span>
          ))}
        </div>
      ) : <div className="text-stone-400">Ketik URUTAN = [ … ]</div>}
      {lulus && <div className="mt-1 font-semibold text-emerald-600">Mesin stabil ✓</div>}
    </div>
  );
}

function HudDiagnosa({ kode, lulus }: { kode: string; lulus: boolean }) {
  const k = bacaKomponen(kode);
  return (
    <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
      <div className="rounded-2xl border border-stone-200/70 bg-permukaan/85 px-2.5 py-2 text-[11px] shadow-lembut backdrop-blur">
        <div className="font-bold text-stone-700">Komponen disebut di kode</div>
        <div className="mt-1 flex gap-1">
          {['aki', 'busi', 'injektor'].map((n) => <span key={n} className={cx('rounded-full px-2 py-0.5 font-semibold', k.has(n) ? 'bg-aksen-500 text-white' : 'bg-stone-100 text-stone-400')}>{n}</span>)}
        </div>
      </div>
      <AnimatePresence>{lulus && <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-rose-500 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-lembut">Diagnosa: busi silinder 1 aus!</motion.div>}</AnimatePresence>
    </div>
  );
}

const KAMERA: Record<ModeBengkel, { kamera: [number, number, number]; target: [number, number, number] }> = {
  diagnosa: { kamera: [5.2, 2.8, 5.0], target: [0.2, 0.65, 0] },
  busi: { kamera: [4.4, 3.5, 4.2], target: [0.65, 0.7, 0.05] },
  pengapian: { kamera: [4.0, 3.6, 3.5], target: [0.8, 0.7, 0] },
  ecu: { kamera: [-4.2, 2.2, 5.4], target: [-0.1, 0.65, 0] },
};

export default function Bengkel(p: Props) {
  const rpmRef = useRef(0);
  const kilatRef = useRef(0);
  const k = KAMERA[p.mode];
  const hud = p.mode === 'busi' ? <HudBusi kode={p.kode} lulus={p.lulus} /> : p.mode === 'ecu' ? <Takometer rpmRef={rpmRef} /> : p.mode === 'pengapian' ? <HudPengapian kode={p.kode} kilatRef={kilatRef} lulus={p.lulus} /> : <HudDiagnosa kode={p.kode} lulus={p.lulus} />;
  return (
    <Panggung hdri="workshop" kamera={k.kamera} target={k.target} hud={hud} label={`Adegan 3D bengkel: ${p.mode}`}>
      <Mobil {...p} rpmRef={rpmRef} kilatRef={kilatRef} />
      {p.lulus && (p.mode === 'busi' || p.mode === 'pengapian') && <pointLight position={[2.6, 0.7, 0]} intensity={3} distance={4} color="#fff3c4" />}
    </Panggung>
  );
}
