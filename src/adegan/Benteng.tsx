/**
 * Diorama Benteng Siber: kastel digital (warna aksen tema) dengan properti per misi.
 * Mode: caesar (roda sandi), gerbang (8 gembok aturan sandi), laju (ember token & paket permintaan),
 * penyusup (paket dari IP, penyerang diblokir perisai), inventori (barang ke peti), papan (podium peringkat).
 */
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { teksturBatu, teksturSikat } from './tekstur';
import { LantaiKilap, Panggung, useWarna } from './Panggung';
import { HudTahap, Karakter, Konfeti, damp, useDenyut } from './alat';
import { cx } from '../components/ui';

type T = { label: string; ok: boolean };

function Kastel({ gerbangBuka = 0 }: { gerbangBuka?: number }) {
  const w = useWarna();
  const pintuL = useRef<THREE.Group>(null!);
  const pintuR = useRef<THREE.Group>(null!);
  const tembok = w.gelap ? '#5b606b' : '#9a9690';
  useFrame((_, dt) => {
    pintuL.current.rotation.y = damp(pintuL.current.rotation.y, gerbangBuka * 1.4, 2.5, dt);
    pintuR.current.rotation.y = damp(pintuR.current.rotation.y, -gerbangBuka * 1.4, 2.5, dt);
  });
  return (
    <group position={[0, 0, -1.3]}>
      {[-1, 1].map((d) => <RoundedBox key={d} args={[1.6, 1.0, 0.35]} radius={0.04} position={[d * 1.25, 0.5, 0]} castShadow receiveShadow><meshStandardMaterial {...teksturBatu(tembok, [2, 1])} roughness={0.9} /></RoundedBox>)}
      {[-2.1, -0.45, 0.45, 2.1].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.75, 0]} castShadow><cylinderGeometry args={[0.24, 0.27, 1.5, 24]} /><meshStandardMaterial {...teksturBatu(tembok, [2, 1.5])} roughness={0.9} /></mesh>
          <mesh position={[0, 1.65, 0]} castShadow><coneGeometry args={[0.3, 0.4, 24]} /><meshPhysicalMaterial color={w.aksen} metalness={0.4} roughness={0.3} clearcoat={1} /></mesh>
          <mesh position={[0, 1.2, 0.25]}><boxGeometry args={[0.06, 0.12, 0.02]} /><meshStandardMaterial color={w.aksenMuda} emissive={w.aksenMuda} emissiveIntensity={1.4} /></mesh>
        </group>
      ))}
      <mesh position={[0, 1.15, 0]}><boxGeometry args={[0.9, 0.3, 0.3]} /><meshStandardMaterial {...teksturBatu(tembok, [1, 0.5])} roughness={0.9} /></mesh>
      <group ref={pintuL} position={[-0.4, 0, 0.12]}><RoundedBox args={[0.4, 0.95, 0.06]} radius={0.02} position={[0.2, 0.48, 0]}><meshStandardMaterial {...teksturSikat('#3b4352', [1, 2])} metalness={1} roughness={0.45} /></RoundedBox></group>
      <group ref={pintuR} position={[0.4, 0, 0.12]}><RoundedBox args={[0.4, 0.95, 0.06]} radius={0.02} position={[-0.2, 0.48, 0]}><meshStandardMaterial {...teksturSikat('#3b4352', [1, 2])} metalness={1} roughness={0.45} /></RoundedBox></group>
    </group>
  );
}

export default function Benteng({ mode, tahap, lulus, denyut }: { mode: string; tahap: T[]; lulus: boolean; denyut: number }) {
  const w = useWarna();
  const dRef = useDenyut(denyut);
  const p = lulus ? 1 : tahap.filter((t) => t.ok).length / tahap.length;
  const [pesta, setPesta] = useState(0);
  useEffect(() => { if (lulus) setPesta((x) => x + 1); }, [lulus]);
  const judul = { caesar: 'Mesin sandi Caesar', gerbang: '8 gembok gerbang', laju: 'Token bucket', penyusup: 'Pemburu penyusup', inventori: 'Laporan inventaris', papan: 'Papan peringkat' }[mode] ?? 'Kode';
  return (
    <Panggung hdri="warehouse" kamera={[0.4, 2.9, 5.4]} target={[0, 0.65, -0.4]} label={`Adegan 3D benteng siber: ${mode}`}
      hud={<HudTahap judul={judul} tahap={tahap} lulus={lulus} />}>
      <LantaiKilap bulat ukuran={8} warna={w.gelap ? '#16181d' : '#a9adb5'} kekasaran={0.6} kuat={0.8} />
      <GridLantai />
      <Kastel gerbangBuka={mode === 'gerbang' && lulus ? 1 : mode === 'inventori' && lulus ? 0.6 : 0} />
      {mode === 'caesar' && <Caesar p={p} lulus={lulus} denyut={dRef} />}
      {mode === 'gerbang' && <Gerbang tahap={tahap} lulus={lulus} />}
      {mode === 'laju' && <Laju lulus={lulus} p={p} />}
      {mode === 'penyusup' && <Penyusup lulus={lulus} p={p} denyut={dRef} />}
      {mode === 'inventori' && <Inventori tahap={tahap} lulus={lulus} />}
      {mode === 'papan' && <Podium lulus={lulus} p={p} />}
      <Konfeti picu={pesta} asal={[0, 2, 0]} warna={[w.aksen, '#facc15', '#22c55e', '#f8fafc']} />
    </Panggung>
  );
}

function GridLantai() {
  const w = useWarna();
  return <gridHelper args={[8, 32, w.aksenMuda, w.gelap ? '#262a33' : '#8f949d']} position={[0, 0.003, 0]} />;
}

/* ---------- roda sandi Caesar ---------- */
function teksturHuruf(warnaTeks: string, latar: string) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = latar; g.beginPath(); g.arc(256, 256, 256, 0, Math.PI * 2); g.fill();
  g.fillStyle = warnaTeks; g.font = 'bold 34px "JetBrains Mono Variable", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2 - Math.PI / 2; g.fillText(String.fromCharCode(65 + i), 256 + Math.cos(a) * 220, 256 + Math.sin(a) * 220); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function Caesar({ p, lulus, denyut }: { p: number; lulus: boolean; denyut: MutableRefObject<number> }) {
  const w = useWarna();
  const luar = useMemo(() => teksturHuruf('#f8fafc', '#1e293b'), []);
  const dalam = useMemo(() => teksturHuruf('#0f172a', '#fde68a'), []);
  const roda = useRef<THREE.Mesh>(null!);
  useFrame((s, dt) => {
    const target = -(3 / 26) * Math.PI * 2 * p + (lulus ? 0 : Math.sin(s.clock.elapsedTime * 20) * 0.02 * denyut.current);
    roda.current.rotation.z = damp(roda.current.rotation.z, target, 3, dt);
  });
  return (
    <group position={[0, 1.15, 0.2]}>
      <mesh><circleGeometry args={[0.85, 64]} /><meshStandardMaterial map={luar} /></mesh>
      <mesh ref={roda} position={[0, 0, 0.01]}><circleGeometry args={[0.66, 64]} /><meshStandardMaterial map={dalam} /></mesh>
      <mesh position={[0, 0, 0.02]}><circleGeometry args={[0.44, 48]} /><meshStandardMaterial color={w.aksen} /></mesh>
      <mesh position={[0, 0.8, 0.03]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.05, 0.1, 3]} /><meshStandardMaterial color="#ef4444" /></mesh>
      <Html position={[0, 0, 0.05]} center distanceFactor={4}><span className="pointer-events-none font-mono text-[18px] font-black text-white">−{Math.round(3 * p)}</span></Html>
      <Html position={[0, -1.05, 0]} center distanceFactor={4.5}>
        <div className={cx('pointer-events-none whitespace-nowrap rounded-lg px-2 py-1 font-mono text-[11px] font-bold transition-all', lulus ? 'bg-emerald-500 text-white' : 'bg-stone-900 text-amber-300')}>
          {lulus ? 'SERANGAN DATANG DARI GERBANG UTARA' : 'VHUDQJDQ GDWDQJ GDUL JHUEDQJ XWDUD'}
        </div>
      </Html>
    </group>
  );
}

/* ---------- 8 gembok ---------- */
function Gerbang({ tahap, lulus }: { tahap: T[]; lulus: boolean }) {
  return (
    <group position={[0, 0, -0.95]}>
      {tahap.map((t, i) => <Gembok key={t.label} x={-0.9 + (i % 4) * 0.6} y={0.3 + Math.floor(i / 4) * 0.42} ok={lulus || t.ok} label={t.label} buka={lulus} />)}
      {[-0.9, 0.9].map((x) => <Karakter key={x} baju="#334155" aksesori="topi" posisi={[x * 1.6, 0, 0.6]} skala={0.75} pose={lulus ? 'sorak' : 'diam'} />)}
    </group>
  );
}
function Gembok({ x, y, ok, label, buka }: { x: number; y: number; ok: boolean; label: string; buka: boolean }) {
  const g = useRef<THREE.Group>(null!);
  const kait = useRef<THREE.Mesh>(null!);
  useFrame((_, dt) => {
    kait.current.position.y = damp(kait.current.position.y, ok ? 0.1 : 0.07, 6, dt);
    g.current.position.y = damp(g.current.position.y, buka ? -0.6 : y, 3, dt);
    g.current.scale.setScalar(damp(g.current.scale.x, buka ? 0.001 : 1, 3, dt));
  });
  return (
    <group ref={g} position={[x, y, 0]}>
      <RoundedBox args={[0.14, 0.12, 0.05]} radius={0.02}><meshStandardMaterial color={ok ? '#22c55e' : '#94a3b8'} emissive={ok ? '#22c55e' : '#000'} emissiveIntensity={ok ? 0.6 : 0} metalness={0.6} /></RoundedBox>
      <mesh ref={kait} position={[0, 0.07, 0]}><torusGeometry args={[0.045, 0.012, 8, 16, Math.PI]} /><meshStandardMaterial color="#cbd5e1" metalness={0.9} /></mesh>
      <Html position={[0, -0.13, 0]} center distanceFactor={3.2}><span className={cx('pointer-events-none whitespace-nowrap rounded px-1 text-[8px] font-bold', ok ? 'bg-emerald-500 text-white' : 'bg-permukaan/80 text-stone-500')}>{label}</span></Html>
    </group>
  );
}

/* ---------- token bucket ---------- */
function Laju({ lulus, p }: { lulus: boolean; p: number }) {
  const w = useWarna();
  const [token, setToken] = useState(5);
  const tokenRef = useRef(5);
  const paket = useRef<THREE.Mesh[]>([]);
  const st = useRef(paket.current.map(() => 0));
  // isi ulang di interval; konsumsi dicatat di ref (useFrame) lalu disinkronkan ke tampilan tanpa setState per frame
  useEffect(() => {
    const isi = setInterval(() => { tokenRef.current = Math.min(5, tokenRef.current + 1); }, 1000);
    const sinkron = setInterval(() => setToken(tokenRef.current), 120);
    return () => { clearInterval(isi); clearInterval(sinkron); };
  }, []);
  useFrame((s, dt) => {
    paket.current.forEach((m, i) => {
      if (!m) return;
      st.current[i] = ((st.current[i] ?? i / 8) + dt * (0.35 + (lulus ? 0 : 0.15))) % 1;
      const f = st.current[i]!;
      const ditolak = lulus && i % 3 !== 0;
      const x = 2.6 - f * 2.6;
      m.position.set(ditolak && f > 0.8 ? 0.5 + (f - 0.8) * 3 : x, 0.5 + Math.sin(i * 1.7) * 0.25 + (ditolak && f > 0.8 ? (f - 0.8) * 2 : 0), 0.3 + (i % 3) * 0.12);
      (m.material as THREE.MeshStandardMaterial).color.set(ditolak && f > 0.8 ? '#ef4444' : w.aksenMuda);
      if (f < dt * 0.6 && !ditolak) tokenRef.current = Math.max(0, tokenRef.current - 1);
    });
  });
  return (
    <group>
      <group position={[-1.6, 0, 0.4]}>
        <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.36, 0.28, 0.7, 24, 1, true]} /><meshStandardMaterial color="#94a3b8" metalness={0.6} side={THREE.DoubleSide} transparent opacity={0.7} /></mesh>
        {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[((i % 3) - 1) * 0.16, 0.1 + Math.floor(i / 3) * 0.13, 0]} scale={i < token ? 1 : 0.001}><cylinderGeometry args={[0.07, 0.07, 0.03, 16]} /><meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.2} /></mesh>)}
        <Html position={[0, 0.95, 0]} center distanceFactor={5}><span className="pointer-events-none whitespace-nowrap rounded-full bg-stone-900 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">token {token}/5{p > 0 ? ' · +1/detik' : ''}</span></Html>
      </group>
      {lulus && <mesh position={[0.4, 0.6, 0.3]}><sphereGeometry args={[0.9, 32, 16, 0, Math.PI]} /><meshStandardMaterial color={w.aksenMuda} transparent opacity={0.18} side={THREE.DoubleSide} emissive={w.aksenMuda} emissiveIntensity={0.4} /></mesh>}
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} ref={(m) => { if (m) paket.current[i] = m; }}><boxGeometry args={[0.1, 0.1, 0.1]} /><meshStandardMaterial color={w.aksenMuda} emissive={w.aksenMuda} emissiveIntensity={0.6} /></mesh>)}
    </group>
  );
}

/* ---------- penyusup ---------- */
const IP = [{ ip: '10.0.0.5', jahat: true }, { ip: '172.16.4.2', jahat: false }, { ip: '8.8.4.4', jahat: false }, { ip: '9.9.9.9', jahat: false }];
function Penyusup({ lulus, p, denyut }: { lulus: boolean; p: number; denyut: MutableRefObject<number> }) {
  const w = useWarna();
  const radar = useRef<THREE.Mesh>(null!);
  const paket = useRef<THREE.Mesh[]>([]);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    radar.current.rotation.z = -t * (1 + p * 3);
    (radar.current.material as THREE.MeshBasicMaterial).opacity = 0.15 + p * 0.3 + denyut.current * 0.3;
    paket.current.forEach((m, i) => {
      if (!m) return;
      const src = i % 4; const f = (t * (IP[src]!.jahat ? 0.7 : 0.35) + i * 0.137) % 1;
      const x0 = -1.65 + src * 1.1, z0 = 1.4;
      const blok = lulus && IP[src]!.jahat && f > 0.55;
      m.position.set(x0 + (0 - x0) * Math.min(f, blok ? 0.55 : 1), 0.3 + Math.sin(f * Math.PI) * 0.5, z0 + (-0.9 - z0) * Math.min(f, blok ? 0.55 : 1));
      m.scale.setScalar(blok ? Math.max(0.001, 1 - (f - 0.55) * 3) : 1);
    });
  });
  return (
    <group>
      <mesh ref={radar} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -0.3]}><circleGeometry args={[1.3, 48, 0, Math.PI / 3]} /><meshBasicMaterial color={w.aksen} transparent opacity={0.2} depthWrite={false} /></mesh>
      {IP.map((x, i) => (
        <group key={x.ip} position={[-1.65 + i * 1.1, 0, 1.4]}>
          <mesh position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.12, 0.16, 0.5, 6]} /><meshStandardMaterial color={lulus && x.jahat ? '#ef4444' : '#64748b'} emissive={lulus && x.jahat ? '#ef4444' : '#000'} emissiveIntensity={lulus && x.jahat ? 0.8 : 0} /></mesh>
          <Html position={[0, 0.75, 0]} center distanceFactor={3.2}><span className={cx('pointer-events-none whitespace-nowrap rounded-full px-1.5 font-mono text-[9px] font-bold', lulus && x.jahat ? 'bg-rose-600 text-white' : 'bg-permukaan/90 text-stone-700')}>{x.ip}{lulus && x.jahat ? ' · DIBLOKIR' : ''}</span></Html>
        </group>
      ))}
      {lulus && <mesh position={[-1.1, 0.5, 0.8]} rotation={[0, 0.5, 0]}><planeGeometry args={[0.9, 0.9]} /><meshStandardMaterial color="#ef4444" transparent opacity={0.25} side={THREE.DoubleSide} emissive="#ef4444" emissiveIntensity={0.5} /></mesh>}
      {Array.from({ length: 16 }, (_, i) => <mesh key={i} ref={(m) => { if (m) paket.current[i] = m; }}><sphereGeometry args={[0.05, 10, 10]} /><meshStandardMaterial color={i % 4 === 0 ? '#f97316' : w.aksenMuda} emissive={i % 4 === 0 ? '#f97316' : w.aksenMuda} emissiveIntensity={1} /></mesh>)}
    </group>
  );
}

/* ---------- inventori ---------- */
const BARANG = [{ n: 'Firewall portabel', jenis: 'pertahanan', kg: 12, c: '#ef4444' }, { n: 'Kunci YubiKey', jenis: 'pertahanan', kg: 0.5, c: '#facc15' }, { n: 'Server cadangan', jenis: 'perangkat', kg: 30, c: '#64748b' }, { n: 'Honeypot', jenis: 'pertahanan', kg: 4, c: '#f59e0b' }];
function Inventori({ tahap, lulus }: { tahap: T[]; lulus: boolean }) {
  const saring = lulus || tahap[0]?.ok, nama = lulus || tahap[1]?.ok, timbang = lulus || tahap[2]?.ok;
  return (
    <group>
      <RoundedBox args={[2.6, 0.08, 0.7]} radius={0.02} position={[0, 0.55, 0.3]} castShadow><meshStandardMaterial color="#a0714f" /></RoundedBox>
      {[-1.2, 1.2].map((x) => <mesh key={x} position={[x, 0.27, 0.3]}><boxGeometry args={[0.06, 0.55, 0.6]} /><meshStandardMaterial color="#6b4a33" /></mesh>)}
      <group position={[0.6, 0, -0.55]}><RoundedBox args={[0.7, 0.4, 0.45]} radius={0.04} position={[0, 0.2, 0]} castShadow><meshStandardMaterial color="#92400e" /></RoundedBox><mesh position={[0, 0.41, 0]}><boxGeometry args={[0.72, 0.03, 0.47]} /><meshStandardMaterial color="#facc15" metalness={0.7} /></mesh></group>
      {BARANG.map((b, i) => <Barang key={b.n} i={i} b={b} sorot={!!saring && b.jenis === 'pertahanan'} tampilNama={!!nama && b.jenis === 'pertahanan'} kePeti={lulus && b.jenis === 'pertahanan'} />)}
      <group position={[-1.7, 0, 0.9]}>
        <RoundedBox args={[0.5, 0.1, 0.4]} radius={0.02} position={[0, 0.05, 0]}><meshStandardMaterial color="#cbd5e1" metalness={0.6} /></RoundedBox>
        <Html position={[0, 0.35, 0]} center distanceFactor={5}><span className={cx('pointer-events-none whitespace-nowrap rounded-lg px-2 py-0.5 font-mono text-[11px] font-bold', timbang ? 'bg-emerald-500 text-white' : 'bg-stone-800 text-stone-300')}>{timbang ? '46.5 kg' : '-- kg'}</span></Html>
      </group>
    </group>
  );
}
function Barang({ i, b, sorot, tampilNama, kePeti }: { i: number; b: (typeof BARANG)[number]; sorot: boolean; tampilNama: boolean; kePeti: boolean }) {
  const g = useRef<THREE.Group>(null!);
  const x0 = -0.9 + i * 0.6;
  useFrame((s, dt) => {
    g.current.position.x = damp(g.current.position.x, kePeti ? 0.6 + (i - 1.5) * 0.1 : x0, 2.5, dt);
    g.current.position.z = damp(g.current.position.z, kePeti ? -0.55 : 0.3, 2.5, dt);
    g.current.position.y = damp(g.current.position.y, kePeti ? 0.35 : 0.72 + (sorot ? 0.08 + Math.sin(s.clock.elapsedTime * 4 + i) * 0.03 : 0), 3, dt);
  });
  const ukuran = 0.12 + Math.min(b.kg, 30) / 100;
  return (
    <group ref={g} position={[x0, 0.72, 0.3]}>
      <RoundedBox args={[ukuran, ukuran, ukuran]} radius={0.02} castShadow><meshStandardMaterial color={b.c} emissive={sorot ? b.c : '#000'} emissiveIntensity={sorot ? 0.5 : 0} /></RoundedBox>
      {tampilNama && <Html position={[0, 0.28, 0]} center distanceFactor={5}><span className="pointer-events-none whitespace-nowrap rounded-full bg-aksen-500 px-1.5 text-[9px] font-bold text-white">{b.n}</span></Html>}
    </group>
  );
}

/* ---------- podium peringkat ---------- */
const REGU = [{ n: 'Badak', s: 1200, r: 1 }, { n: 'Anoa', s: 900, r: 2 }, { n: 'Cendrawasih', s: 900, r: 3 }, { n: 'Elang', s: 900, r: 3 }, { n: 'Komodo', s: 500, r: 5 }];
function Podium({ lulus, p }: { lulus: boolean; p: number }) {
  const w = useWarna();
  const acak = [3, 0, 4, 1, 2];
  return (
    <group position={[0, 0, 0.2]}>
      {REGU.map((r, i) => {
        const slot = lulus ? i : acak[i]!;
        return <Blok key={r.n} x={-1.6 + slot * 0.8} h={0.15 + (r.s / 1200) * 0.9 * Math.max(0.2, p)} warna={r.r === 1 ? '#facc15' : r.r <= 3 ? w.aksen : '#94a3b8'} label={`${lulus ? `#${r.r} ` : ''}${r.n}`} skor={r.s} lulus={lulus} />;
      })}
    </group>
  );
}
function Blok({ x, h, warna, label, skor, lulus }: { x: number; h: number; warna: string; label: string; skor: number; lulus: boolean }) {
  const g = useRef<THREE.Group>(null!);
  const m = useRef<THREE.Mesh>(null!);
  useFrame((_, dt) => { g.current.position.x = damp(g.current.position.x, x, 3, dt); const v = damp(m.current.scale.y, h, 3, dt); m.current.scale.y = v; m.current.position.y = v / 2; });
  return (
    <group ref={g} position={[x, 0, 0]}>
      <mesh ref={m} scale={[1, 0.1, 1]} castShadow><boxGeometry args={[0.6, 1, 0.5]} /><meshStandardMaterial color={warna} /></mesh>
      <Html position={[0, h + 0.22, 0]} center distanceFactor={3.2}><span className={cx('pointer-events-none whitespace-nowrap rounded-full px-1.5 text-[9px] font-bold', lulus ? 'bg-stone-900 text-white' : 'bg-permukaan/90 text-stone-600')}>{label} · {skor}</span></Html>
    </group>
  );
}
