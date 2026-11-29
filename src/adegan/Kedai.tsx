/**
 * Diorama Kedai Kopi Senja: konter, mesin espresso beruap, barista, pelanggan, kasir.
 * Progres kode = barista bekerja (mesin menyala, uap, cangkir terisi). Lulus = kopi diantar, pelanggan bersorak.
 * Properti per misi: struk (kertas tercetak), grafik (diagram jam sibuk), promo (papan diskon), antrean (dua barista),
 * stok (toples bahan), paket (menu ke nampan).
 */
import { useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { teksturBeton, teksturKayu, teksturSikat, teksturUbin } from './tekstur';
import { Panggung, useWarna } from './Panggung';
import { HudPojok, HudTahap, Karakter, Konfeti, damp, useDenyut, type Pose } from './alat';
import { cx } from '../components/ui';

type T = { label: string; ok: boolean };
const KAYU = '#a0714f';

function Uap({ kuat, x = 0, y = 1.25, z = 0 }: { kuat: number; x?: number; y?: number; z?: number }) {
  const ref = useRef<THREE.Mesh[]>([]);
  useFrame((s) => {
    ref.current.forEach((m, i) => {
      if (!m) return;
      const f = (s.clock.elapsedTime * 0.6 + i / 6) % 1;
      m.position.set(x + Math.sin(f * 6 + i) * 0.05, y + f * 0.6, z);
      m.scale.setScalar((0.03 + f * 0.08) * (kuat > 0.02 ? 1 : 0.001));
      (m.material as THREE.MeshStandardMaterial).opacity = (1 - f) * 0.45 * Math.min(1, kuat);
    });
  });
  return <>{Array.from({ length: 6 }, (_, i) => <mesh key={i} ref={(m) => { if (m) ref.current[i] = m; }}><sphereGeometry args={[1, 10, 10]} /><meshStandardMaterial color="#f8fafc" transparent opacity={0} depthWrite={false} /></mesh>)}</>;
}

function Cangkir({ isi, posisi, warna = '#f8fafc' }: { isi: number; posisi: [number, number, number]; warna?: string }) {
  const kopi = useRef<THREE.Mesh>(null!);
  useFrame((_, dt) => { const s = damp(kopi.current.scale.y, Math.max(0.01, isi), 3, dt); kopi.current.scale.y = s; kopi.current.position.y = 0.01 + 0.055 * s; });
  return (
    <group position={posisi}>
      <mesh position={[0, 0.07, 0]} castShadow><cylinderGeometry args={[0.07, 0.055, 0.14, 20, 1, true]} /><meshPhysicalMaterial color={warna} side={THREE.DoubleSide} roughness={0.15} clearcoat={1} /></mesh>
      <mesh position={[0, 0.003, 0]}><cylinderGeometry args={[0.055, 0.055, 0.006, 20]} /><meshStandardMaterial color={warna} /></mesh>
      <mesh ref={kopi} position={[0, 0.01, 0]}><cylinderGeometry args={[0.064, 0.055, 0.11, 20]} /><meshStandardMaterial color="#5b3a24" roughness={0.3} /></mesh>
      <mesh position={[0.085, 0.075, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.03, 0.01, 8, 16]} /><meshStandardMaterial color={warna} /></mesh>
    </group>
  );
}

function MesinEspresso({ nyala, denyut }: { nyala: number; denyut: MutableRefObject<number> }) {
  const w = useWarna();
  const lampu = useRef<THREE.MeshStandardMaterial>(null!);
  useFrame((s) => { lampu.current.emissiveIntensity = 0.2 + nyala * 2 + denyut.current * 2 + Math.sin(s.clock.elapsedTime * 5) * 0.2 * nyala; });
  return (
    <group position={[-0.75, 0.95, -0.15]}>
      <RoundedBox args={[0.6, 0.5, 0.42]} radius={0.06} position={[0, 0.25, 0]} castShadow><meshStandardMaterial {...teksturSikat('#d4d8df')} metalness={1} roughness={0.22} /></RoundedBox>
      <RoundedBox args={[0.62, 0.08, 0.44]} radius={0.03} position={[0, 0.52, 0]}><meshStandardMaterial color={w.aksen} /></RoundedBox>
      <mesh position={[0, 0.3, 0.215]}><circleGeometry args={[0.06, 24]} /><meshStandardMaterial ref={lampu} color={w.aksenMuda} emissive={w.aksenMuda} emissiveIntensity={0.2} /></mesh>
      <mesh position={[0, 0.1, 0.18]}><cylinderGeometry args={[0.04, 0.05, 0.06, 16]} /><meshStandardMaterial color="#1f2937" metalness={0.6} /></mesh>
      <Uap kuat={nyala + denyut.current} x={0.18} y={0.6} z={0.05} />
    </group>
  );
}

function Kasir({ layar, warnaLayar }: { layar: string; warnaLayar?: string }) {
  return (
    <group position={[0.75, 0.95, 0.05]}>
      <RoundedBox args={[0.42, 0.14, 0.32]} radius={0.03} position={[0, 0.07, 0]} castShadow><meshStandardMaterial color="#334155" /></RoundedBox>
      <group position={[0, 0.3, -0.06]} rotation={[-0.35, 0, 0]}>
        <RoundedBox args={[0.38, 0.24, 0.03]} radius={0.02}><meshStandardMaterial color="#0f172a" /></RoundedBox>
        <Html position={[0, 0, 0.02]} center transform distanceFactor={1.2} zIndexRange={[5, 0]}>
          <div className={cx('w-[150px] rounded px-2 py-1 text-center font-mono text-[15px] font-bold', warnaLayar ?? 'text-emerald-300')}>{layar}</div>
        </Html>
      </group>
    </group>
  );
}

function Konter() {
  return (
    <group>
      <RoundedBox args={[3.2, 0.95, 0.75]} radius={0.05} position={[0, 0.475, 0]} castShadow receiveShadow><meshStandardMaterial {...teksturKayu(KAYU, [3, 1])} roughness={0.7} /></RoundedBox>
      <RoundedBox args={[3.3, 0.06, 0.85]} radius={0.02} position={[0, 0.97, 0]} receiveShadow><meshPhysicalMaterial {...teksturBeton('#ece6dc', [2, 1])} roughness={0.25} clearcoat={0.6} clearcoatRoughness={0.2} /></RoundedBox>
    </group>
  );
}

export default function Kedai({ mode, tahap, lulus, denyut }: { mode: string; tahap: T[]; lulus: boolean; denyut: number }) {
  const w = useWarna();
  const dRef = useDenyut(denyut);
  const okN = tahap.filter((t) => t.ok).length;
  const p = lulus ? 1 : okN / tahap.length;
  const [sorak, setSorak] = useState(0);
  useEffect(() => { if (lulus) setSorak((x) => x + 1); }, [lulus]);

  const pelanggan = useMemo(() => [
    { baju: '#0ea5e9', kulit: '#c99366', rambut: '#1b1410' },
    { baju: '#f43f5e', kulit: '#e0b48c', rambut: '#3a2418' },
    { baju: '#84cc16', kulit: '#a8714b', rambut: '#111111' },
  ], []);
  const layarStruk = tahap[1]?.ok || lulus ? 'Rp50.000' : tahap[0]?.ok ? '50,000' : '50000';

  return (
    <Panggung hdri="apartment" kamera={[0.2, 3.3, 5.9]} target={[0, 0.85, -0.25]} label={`Adegan 3D kedai kopi: ${mode}`}
      hud={<><HudTahap judul={{ struk: 'Program kasir', grafik: 'Analisis jam sibuk', promo: 'Mesin promo', antrean: 'Penjadwal barista', stok: 'Stok bahan', paket: 'Paket hemat' }[mode] ?? 'Kode'} tahap={tahap} lulus={lulus} />
        {mode === 'promo' && <HudPojok>{lulus ? 'Bayar Rp42.800 (hemat 7.200)' : 'Subtotal Rp50.000'}</HudPojok>}
        {mode === 'paket' && <HudPojok>Anggaran Rp40.000 {lulus ? '· terpakai 40.000 ✓' : ''}</HudPojok>}
      </>}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[9, 7]} /><meshStandardMaterial {...teksturUbin(w.gelap ? '#2b2724' : '#efe7dc', w.gelap ? '#1a1715' : '#cfc3b3', [9, 7])} roughness={0.55} /></mesh>
      <mesh position={[0, 1.6, -1.2]} receiveShadow><planeGeometry args={[9, 3.2]} /><meshStandardMaterial {...teksturKayu(w.gelap ? '#3a2e26' : '#d9c3a5', [6, 2])} roughness={0.8} /></mesh>
      <Konter />
      <MesinEspresso nyala={p} denyut={dRef} />
      <Kasir layar={mode === 'struk' ? layarStruk : mode === 'promo' ? (lulus ? 'Rp42.800' : 'Rp50.000') : mode === 'paket' ? (lulus ? 'Rp40.000' : 'Rp0') : 'KEDAI SENJA'} warnaLayar={mode === 'struk' && !tahap[1]?.ok && !lulus ? 'text-amber-300' : undefined} />
      {/* barista */}
      {mode === 'antrean' ? (
        <Antrean lulus={lulus} p={p} />
      ) : (
        <Karakter baju="#334155" celemek={w.aksen} kulit="#d9a77c" rambut="#2b1d16" aksesori="topi-koki" pose={p > 0 && !lulus ? 'kerja' : lulus ? 'sorak' : 'diam'} posisi={[-0.2, 0, -0.75]} />
      )}
      {mode !== 'antrean' && pelanggan.map((c, i) => <Karakter key={i} {...c} pose={lulus && i === 0 ? 'sorak' : 'diam'} posisi={[1.75 + i * 0.55, 0, 0.75 + i * 0.35]} rotasiY={-Math.PI / 2 - 0.5} skala={0.9} />)}
      {/* cangkir yang disajikan */}
      {mode !== 'stok' && mode !== 'paket' && <Sajian lulus={lulus}><Cangkir isi={p} posisi={[0.1, 1.0, 0]} /></Sajian>}
      {mode === 'struk' && <Struk p={p} />}
      {mode === 'grafik' && <Grafik p={p} lulus={lulus} />}
      {mode === 'promo' && <Promo tahap={tahap} lulus={lulus} />}
      {mode === 'stok' && <Stok lulus={lulus} p={p} />}
      {mode === 'paket' && <Paket lulus={lulus} p={p} />}
      <Konfeti picu={sorak} asal={[0.3, 1.8, 0.6]} warna={[w.aksen, '#facc15', '#f59e0b', '#22c55e']} />
    </Panggung>
  );
}

function Sajian({ lulus, children }: { lulus: boolean; children: ReactNode }) {
  const g = useRef<THREE.Group>(null!);
  useFrame((_, dt) => { g.current.position.z = damp(g.current.position.z, lulus ? 0.3 : 0, 2.5, dt); });
  return <group ref={g}>{children}</group>;
}

/* ---------- struk ---------- */
function Struk({ p }: { p: number }) {
  const kertas = useRef<THREE.Mesh>(null!);
  useFrame((_, dt) => { const L = damp(kertas.current.scale.y, 0.05 + p * 0.95, 2.5, dt); kertas.current.scale.y = L; kertas.current.position.y = 1.1 + 0.25 * L; });
  const baris = ['2 x kopi susu', '1 x roti bakar', p >= 0.99 ? 'TOTAL Rp50.000' : p > 0.3 ? 'TOTAL 50000' : ''];
  return (
    <group position={[0.75, 0, 0.15]}>
      <mesh ref={kertas} position={[0, 1.1, 0.02]}><planeGeometry args={[0.24, 0.5]} /><meshStandardMaterial color="#fffdf7" side={THREE.DoubleSide} /></mesh>
      <Html position={[0.3, 1.45, 0.05]} center distanceFactor={4} zIndexRange={[5, 0]}>
        <div className="pointer-events-none w-28 rounded bg-[#fffdf7] p-1.5 font-mono text-[9px] leading-tight text-stone-800 shadow" style={{ opacity: p > 0.05 ? 1 : 0, transition: 'opacity .4s' }}>
          <div className="mb-0.5 border-b border-dashed border-stone-400 text-center font-bold">KEDAI SENJA</div>
          {baris.filter(Boolean).map((b, i) => <div key={i} className={cx(i === 2 && 'mt-0.5 border-t border-dashed border-stone-400 font-bold', i === 2 && p >= 0.99 && 'text-emerald-700')}>{b}</div>)}
        </div>
      </Html>
    </group>
  );
}

/* ---------- grafik jam sibuk ---------- */
const JAM = [7, 8, 10, 12, 14, 16, 18, 20];
const PESAN = [2, 1, 1, 2, 1, 3, 1, 1];
function Grafik({ p, lulus }: { p: number; lulus: boolean }) {
  const w = useWarna();
  const bar = useRef<THREE.Mesh[]>([]);
  useFrame((s, dt) => {
    bar.current.forEach((m, i) => {
      if (!m) return;
      const h = Math.max(0.02, PESAN[i]! * 0.22 * p);
      m.scale.y = damp(m.scale.y, h, 3, dt); m.position.y = m.scale.y / 2;
      (m.material as THREE.MeshStandardMaterial).emissiveIntensity = lulus && JAM[i] === 16 ? 0.8 + Math.sin(s.clock.elapsedTime * 5) * 0.4 : 0;
    });
  });
  return (
    <group position={[0.2, 1.3, -1.15]}>
      <RoundedBox args={[2.4, 1.0, 0.04]} radius={0.03} position={[0, 0.42, -0.03]}><meshStandardMaterial color="#1f2937" /></RoundedBox>
      <group position={[-1.0, 0.0, 0]}>
        {JAM.map((j, i) => (
          <group key={j} position={[i * 0.28, 0, 0.02]}>
            <mesh ref={(m) => { if (m) bar.current[i] = m; }} scale={[1, 0.02, 1]}><boxGeometry args={[0.18, 1, 0.06]} /><meshStandardMaterial color={j === 16 && lulus ? '#f59e0b' : w.aksen} emissive="#f59e0b" emissiveIntensity={0} /></mesh>
            <Html position={[0, -0.06, 0.05]} center distanceFactor={3.5} zIndexRange={[5, 0]}><span className="pointer-events-none font-mono text-[9px] font-bold text-stone-200">{j}</span></Html>
          </group>
        ))}
      </group>
      {lulus && <Html position={[0.38, 0.85, 0.05]} center distanceFactor={4}><span className="whitespace-nowrap rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-stone-900">Jam 16 tersibuk!</span></Html>}
    </group>
  );
}

/* ---------- promo ---------- */
function Promo({ tahap, lulus }: { tahap: T[]; lulus: boolean }) {
  const papan = [{ teks: 'Member 10%', i: 1 }, { teks: 'Happy Hour 20%', i: 2 }, { teks: 'Maks Rp25rb', i: 4 }];
  return (
    <group>
      {papan.map((b, k) => {
        const aktif = lulus || tahap[b.i]?.ok;
        return (
          <group key={b.teks} position={[-1.1 + k * 1.0, 1.0, 0.3]} scale={1.5}>
            <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.012, 0.012, 0.3, 8]} /><meshStandardMaterial color="#64748b" /></mesh>
            <RoundedBox args={[0.5, 0.22, 0.03]} radius={0.03} position={[0, 0.38, 0]}><meshStandardMaterial color={aktif ? '#f59e0b' : '#e2e8f0'} emissive={aktif ? '#f59e0b' : '#000'} emissiveIntensity={aktif ? 0.5 : 0} /></RoundedBox>
            <Html position={[0, 0.38, 0.03]} center transform distanceFactor={1.3} zIndexRange={[5, 0]}><span className={cx('pointer-events-none whitespace-nowrap text-[14px] font-black', aktif ? 'text-stone-900' : 'text-stone-400')}>{b.teks}</span></Html>
          </group>
        );
      })}
    </group>
  );
}

/* ---------- antrean dua barista ---------- */
const JADWAL = [['A', 0, 0, 5], ['B', 1, 1, 4], ['C', 1, 4, 8], ['D', 0, 5, 7], ['E', 0, 9, 10]] as const;
const WARNA_ANTRE = ['#0ea5e9', '#f43f5e', '#84cc16', '#a855f7', '#f59e0b'];
function Antrean({ lulus, p }: { lulus: boolean; p: number }) {
  const w = useWarna();
  const [menit, setMenit] = useState(0);
  useEffect(() => {
    if (!lulus) { setMenit(0); return; }
    const id = setInterval(() => setMenit((m) => (m >= 12 ? 0 : m + 0.25)), 90);
    return () => clearInterval(id);
  }, [lulus]);
  return (
    <group>
      {[0, 1].map((b) => <Karakter key={b} baju="#334155" celemek={w.aksen} kulit={b ? '#c68b5e' : '#d9a77c'} aksesori="topi-koki" pose={lulus && JADWAL.some(([, bb, m, s]) => bb === b && menit >= m && menit < s) ? 'kerja' : p > 0 ? 'kerja' : 'diam'} posisi={[b ? 0.45 : -0.45, 0, -0.75]} />)}
      {JADWAL.map(([id, b, m, s], i) => {
        const tahapP = !lulus ? 'antre' : menit < m ? 'antre' : menit < s ? 'dilayani' : 'selesai';
        const urutAntre = JADWAL.filter(([, , mm], j) => j < i && (!lulus || menit < mm)).length;
        const x = tahapP === 'dilayani' ? (b ? 0.45 : -0.45) : tahapP === 'selesai' ? -2.4 : 1.7 + urutAntre * 0.38;
        const z = tahapP === 'dilayani' ? 0.7 : tahapP === 'selesai' ? 1.2 : 0.9 + urutAntre * 0.12;
        return <Pelanggan key={id} id={id} warna={WARNA_ANTRE[i]!} x={x} z={z} dilayani={tahapP === 'dilayani'} selesai={tahapP === 'selesai'} />;
      })}
      <Html position={[1.9, 2.0, -1.1]} center distanceFactor={5}><div className="pointer-events-none rounded-lg bg-stone-900 px-2 py-1 font-mono text-[10px] font-bold text-amber-300">menit {menit.toFixed(0)}</div></Html>
    </group>
  );
}
function Pelanggan({ id, warna, x, z, dilayani, selesai }: { id: string; warna: string; x: number; z: number; dilayani: boolean; selesai: boolean }) {
  const g = useRef<THREE.Group>(null!);
  const pose = useRef<Pose>('diam');
  const arah = useRef(Math.PI);
  useFrame((_, dt) => {
    const dx = x - g.current.position.x, dz = z - g.current.position.z;
    g.current.position.x = damp(g.current.position.x, x, 2.4, dt); g.current.position.z = damp(g.current.position.z, z, 2.4, dt);
    const jalan = Math.abs(dx) + Math.abs(dz) > 0.06;
    pose.current = jalan ? 'jalan' : selesai ? 'sorak' : 'diam';
    // menghadap arah langkah, kembali menghadap konter saat berhenti
    const tuju = jalan ? Math.atan2(dx, dz) : Math.PI;
    let beda = tuju - arah.current; beda = Math.atan2(Math.sin(beda), Math.cos(beda));
    arah.current += beda * Math.min(1, dt * 6);
    g.current.rotation.y = arah.current - Math.PI;
  });
  return (
    <group ref={g} position={[x, 0, z]}>
      <Karakter baju={warna} poseRef={pose} rotasiY={Math.PI} skala={0.85} />
      <Html position={[0, 1.75, 0]} center distanceFactor={5}><span className={cx('pointer-events-none rounded-full px-1.5 text-[10px] font-bold', dilayani ? 'bg-amber-400 text-stone-900' : 'bg-permukaan/90 text-stone-700')}>{id}</span></Html>
    </group>
  );
}

/* ---------- stok bahan ---------- */
const TOPLES = [{ n: 'kopi', maks: 40, awal: 40, akhir: 4, warna: '#5b3a24' }, { n: 'susu', maks: 300, awal: 300, akhir: 30, warna: '#f8fafc' }, { n: 'gula', maks: 15, awal: 15, akhir: 5, warna: '#fef9c3' }, { n: 'matcha', maks: 14, awal: 4, akhir: 9, warna: '#65a30d' }];
const KEJADIAN_STOK: { teks: string; ok: boolean; ubah: Record<string, number> }[] = [
  { teks: 'kopi susu', ok: true, ubah: { kopi: -18, susu: -120, gula: -10 } }, { teks: 'kopi susu', ok: false, ubah: {} },
  { teks: 'americano', ok: true, ubah: { kopi: -18 } }, { teks: 'matcha latte', ok: false, ubah: {} },
  { teks: '+ matcha 10', ok: true, ubah: { matcha: 10 } }, { teks: 'matcha latte', ok: true, ubah: { matcha: -5, susu: -150 } },
  { teks: 'es teh', ok: false, ubah: {} }, { teks: 'americano', ok: false, ubah: {} },
];
function Stok({ lulus, p }: { lulus: boolean; p: number }) {
  const [k, setK] = useState(-1);
  useEffect(() => {
    if (!lulus) { setK(-1); return; }
    let i = -1; const id = setInterval(() => { i = i >= KEJADIAN_STOK.length + 2 ? -1 : i + 1; setK(i); }, 750);
    return () => clearInterval(id);
  }, [lulus]);
  const level: Record<string, number> = Object.fromEntries(TOPLES.map((t) => [t.n, t.awal]));
  KEJADIAN_STOK.slice(0, Math.max(0, k + 1)).forEach((e) => { for (const [b, d] of Object.entries(e.ubah)) level[b]! += d; });
  const ev = KEJADIAN_STOK[k];
  return (
    <group>
      {TOPLES.map((t, i) => <Toples key={t.n} x={-1.2 + i * 0.5} isi={level[t.n]! / t.maks} warna={t.warna} label={t.n} goyang={p} />)}
      {ev && <Html position={[0.85, 1.75, 0]} center distanceFactor={5}><span className={cx('pointer-events-none whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold text-white', ev.ok ? 'bg-emerald-500' : 'bg-rose-500')}>{ev.ok ? '✓' : '✕ ditolak:'} {ev.teks}</span></Html>}
    </group>
  );
}
function Toples({ x, isi, warna, label, goyang }: { x: number; isi: number; warna: string; label: string; goyang: number }) {
  const m = useRef<THREE.Mesh>(null!);
  const g = useRef<THREE.Group>(null!);
  useFrame((s, dt) => { const v = damp(m.current.scale.y, Math.max(0.01, isi), 3, dt); m.current.scale.y = v; m.current.position.y = 0.02 + 0.15 * v; g.current.rotation.z = Math.sin(s.clock.elapsedTime * 3 + x * 5) * 0.03 * goyang; });
  return (
    <group ref={g} position={[x, 1.0, -0.1]}>
      <mesh ref={m} position={[0, 0.17, 0]}><cylinderGeometry args={[0.13, 0.13, 0.3, 20]} /><meshStandardMaterial color={warna} /></mesh>
      <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.15, 0.15, 0.34, 20]} /><meshStandardMaterial color="#e0f2fe" transparent opacity={0.25} roughness={0.05} /></mesh>
      <mesh position={[0, 0.36, 0]}><cylinderGeometry args={[0.155, 0.155, 0.04, 20]} /><meshStandardMaterial color="#a16207" /></mesh>
      <Html position={[0, -0.05, 0.18]} center distanceFactor={4}><span className="pointer-events-none rounded bg-permukaan/90 px-1 text-[9px] font-bold text-stone-700">{label}</span></Html>
    </group>
  );
}

/* ---------- paket hemat ---------- */
const MENU_PAKET = [{ n: 'kopi susu', pilih: true, c: '#5b3a24' }, { n: 'americano', pilih: false, c: '#1f1309' }, { n: 'roti bakar', pilih: false, c: '#d97706' }, { n: 'pisang goreng', pilih: false, c: '#facc15' }, { n: 'matcha', pilih: true, c: '#65a30d' }];
function Paket({ lulus, p }: { lulus: boolean; p: number }) {
  return (
    <group>
      <RoundedBox args={[0.9, 0.03, 0.5]} radius={0.02} position={[0.3, 1.01, 0.15]}><meshStandardMaterial color="#334155" /></RoundedBox>
      {MENU_PAKET.map((m, i) => <ItemMenu key={m.n} i={i} nama={m.n} warna={m.c} keNampan={lulus && m.pilih} sorot={!lulus && p > 0 && Math.floor(p * 10) % MENU_PAKET.length === i} slot={MENU_PAKET.filter((x) => x.pilih).indexOf(m)} />)}
    </group>
  );
}
function ItemMenu({ i, nama, warna, keNampan, sorot, slot }: { i: number; nama: string; warna: string; keNampan: boolean; sorot: boolean; slot: number }) {
  const g = useRef<THREE.Group>(null!);
  const asal = useMemo(() => new THREE.Vector3(-1.4 + i * 0.42, 1.0, -0.25), [i]);
  const tuju = useMemo(() => new THREE.Vector3(0.1 + slot * 0.35, 1.03, 0.15), [slot]);
  useFrame((s, dt) => {
    const t = keNampan ? tuju : asal;
    g.current.position.x = damp(g.current.position.x, t.x, 3, dt); g.current.position.z = damp(g.current.position.z, t.z, 3, dt);
    g.current.position.y = t.y + (sorot ? 0.06 + Math.sin(s.clock.elapsedTime * 8) * 0.02 : 0);
  });
  return (
    <group ref={g} position={asal.toArray()}>
      <Cangkir isi={0.9} posisi={[0, 0, 0]} warna={nama.includes('roti') || nama.includes('pisang') ? '#f1f5f9' : '#f8fafc'} />
      {(nama.includes('roti') || nama.includes('pisang')) && <mesh position={[0, 0.16, 0]}><boxGeometry args={[0.12, 0.05, 0.08]} /><meshStandardMaterial color={warna} /></mesh>}
      <Html position={[0, 0.3, 0]} center distanceFactor={4.5}><span className={cx('pointer-events-none whitespace-nowrap rounded-full px-1.5 text-[9px] font-bold', keNampan ? 'bg-emerald-500 text-white' : 'bg-permukaan/90 text-stone-600')}>{nama}</span></Html>
    </group>
  );
}
