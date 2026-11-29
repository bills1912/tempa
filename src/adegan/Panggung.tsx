/**
 * Wrapper bersama adegan 3D.
 * Kualitas "tinggi": pencahayaan studio prosedural (Environment + Lightformer, tanpa unduhan), bayangan lembut,
 * post-processing (ambient occlusion N8AO, bloom untuk lampu/api, vignette, SMAA), kabut atmosfer.
 * Kualitas "hemat": tanpa post-processing & bayangan real-time. Turun otomatis bila FPS rendah.
 */
import { Suspense, createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, AdaptiveEvents, ContactShadows, Environment, Lightformer, MeshReflectorMaterial, OrbitControls, PerformanceMonitor, SoftShadows } from '@react-three/drei';
import { Bloom, BrightnessContrast, EffectComposer, HueSaturation, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { Gauge, Move3d } from 'lucide-react';
import { useTampilan, warnaKanvas } from '../lib/tema';
import { cx } from '../components/ui';
import { teksturBeton } from './tekstur';

let _webgl: boolean | null = null;
export function dukungWebGL() {
  if (_webgl !== null) return _webgl;
  try {
    const c = document.createElement('canvas');
    _webgl = !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { _webgl = false; }
  return _webgl;
}

/** Warna tema terkini (hex) untuk material three.js; berubah saat tema/mode diganti. */
export function useWarna() {
  const t = useTampilan();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => warnaKanvas(), [t.tema, t.gelap]);
}

type Kualitas = 'tinggi' | 'hemat';
const KualitasCtx = createContext<Kualitas>('tinggi');
export const useKualitas = () => useContext(KualitasCtx);

/** Lantai mengilap dengan pantulan nyata (kualitas tinggi) atau lantai biasa (hemat). */
export function LantaiKilap({ ukuran = 9, warna, bulat, kekasaran = 0.75, kuat = 0.6, y = 0 }: { ukuran?: number; warna: string; bulat?: boolean; kekasaran?: number; kuat?: number; y?: number }) {
  const q = useKualitas();
  // lantai epoksi/beton poles: pori & bercak (normal+roughness) memecah pantulan agar tidak seperti cermin plastik
  const ulang = Math.max(2, Math.round(ukuran / 2.2));
  const beton = teksturBeton('#ededed', [ulang, ulang]);
  const pbr = useMemo(() => ({ ...beton, normalScale: new THREE.Vector2(0.12, 0.12) }), [beton]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
      {bulat ? <circleGeometry args={[ukuran / 2, 96]} /> : <planeGeometry args={[ukuran, ukuran]} />}
      {q === 'tinggi'
        ? <MeshReflectorMaterial {...pbr} color={warna} blur={[400, 120]} resolution={512} mixBlur={1} mixStrength={kuat} roughness={kekasaran} depthScale={1.1} minDepthThreshold={0.4} maxDepthThreshold={1.3} metalness={0.25} mirror={0} />
        : <meshStandardMaterial {...pbr} color={warna} roughness={0.8} />}
    </mesh>
  );
}
const KUNCI = 'tempa:grafis';
function kualitasAwal(): Kualitas {
  try { const v = localStorage.getItem(KUNCI); if (v === 'tinggi' || v === 'hemat') return v; } catch { /* */ }
  return (navigator.hardwareConcurrency ?? 8) <= 2 ? 'hemat' : 'tinggi';
}

function pilihanManual() { try { return localStorage.getItem(KUNCI) !== null; } catch { return false; } }

export type Hdri = 'workshop' | 'warehouse' | 'apartment' | 'sky' | 'sunset' | 'lab' | 'studio';

function Studio({ gelap, aksen, hdri }: { gelap: boolean; aksen: string; hdri: Hdri }) {
  // IBL: HDRI CC0 (pmndrs/assets) di-host sendiri di /public/hdri + softbox Lightformer sebagai pantulan kunci.
  return (
    <Environment files={`/hdri/${hdri}.exr`} resolution={256} environmentIntensity={gelap ? 0.5 : 0.62}>
      <Lightformer form="rect" intensity={1.4} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 6, 1]} />
      <Lightformer form="rect" intensity={2} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
      <Lightformer form="rect" intensity={1.4} position={[6, 2, -2]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} />
      <Lightformer form="ring" intensity={1.2} color={aksen} position={[0, 2, -6]} scale={3} />
    </Environment>
  );
}

export function Panggung({ children, kamera, target, hud, tinggi = 300, label, kabut = [14, 34], hdri = 'studio', fov = 34 }: {
  children: ReactNode; kamera: [number, number, number]; target: [number, number, number]; hud?: ReactNode; tinggi?: number; label: string; kabut?: [number, number]; hdri?: Hdri; fov?: number;
}) {
  const w = useWarna();
  const [kualitas, setKualitas] = useState<Kualitas>(kualitasAwal);
  const tinggiQ = kualitas === 'tinggi';
  const ganti = (k: Kualitas) => { setKualitas(k); try { localStorage.setItem(KUNCI, k); } catch { /* */ } };
  // Warna latar = permukaan dengan sedikit rona aksen (dipakai juga untuk kabut agar menyatu).
  const latar = useMemo(() => '#' + new THREE.Color(w.permukaan).lerp(new THREE.Color(w.aksenMuda), w.gelap ? 0.05 : 0.08).multiplyScalar(w.gelap ? 1 : 0.94).getHexString(), [w]);

  if (!dukungWebGL()) {
    return <div className="kartu grid place-items-center p-6 text-center text-sm text-stone-500" style={{ height: tinggi }}>Perangkat/browser ini tidak mendukung WebGL, jadi adegan 3D tidak bisa ditampilkan. Misi tetap bisa dikerjakan seperti biasa.</div>;
  }
  return (
    <div role="img" aria-label={label} className="kartu relative overflow-hidden" style={{ height: tinggi, background: latar }}>
      {/* Satu tone mapping saja: AgX lewat post-processing (renderer NoToneMapping), atau AgX di renderer saat mode hemat. */}
      <Canvas key={kualitas} shadows={tinggiQ} dpr={[1, tinggiQ ? 1.75 : 1.25]} camera={{ position: kamera, fov, near: 0.1, far: 60 }}
        gl={{ antialias: !tinggiQ, alpha: false, powerPreference: 'high-performance', outputColorSpace: THREE.SRGBColorSpace, toneMapping: tinggiQ ? THREE.NoToneMapping : THREE.AgXToneMapping, toneMappingExposure: 1 }}>
        <color attach="background" args={[latar]} />
        <fog attach="fog" args={[latar, kabut[0], kabut[1]]} />
        <PerformanceMonitor onDecline={() => { if (!pilihanManual()) setKualitas('hemat'); }} flipflops={2} />
        <AdaptiveDpr pixelated={false} />
        <AdaptiveEvents />
        {tinggiQ && <SoftShadows size={22} samples={12} focus={0.6} />}
        <Suspense fallback={null}><Studio gelap={w.gelap} aksen={w.aksenMuda} hdri={hdri} /></Suspense>
        {!tinggiQ && <hemisphereLight args={[w.gelap ? '#9fb2ff' : '#ffffff', w.gelap ? '#0b0d11' : '#cfd5df', 0.5]} />}
        {/* satu cahaya kunci pembentuk bayangan, searah bagian paling terang lingkungan */}
        <directionalLight position={[4.5, 8, 3.5]} intensity={w.gelap ? 1.9 : 2.4} color="#fff1dc" castShadow={tinggiQ}
          shadow-mapSize={[2048, 2048]} shadow-bias={-0.0001} shadow-normalBias={0.02}>
          <orthographicCamera attach="shadow-camera" args={[-6, 6, 6, -6, 0.5, 25]} />
        </directionalLight>
        <directionalLight position={[-5, 3, -4]} intensity={0.45} color={w.aksenMuda} />
        <KualitasCtx.Provider value={kualitas}><Suspense fallback={null}>{children}</Suspense></KualitasCtx.Provider>
        <ContactShadows position={[0, 0.002, 0]} opacity={w.gelap ? 0.65 : 0.45} scale={14} blur={2.6} far={3.5} resolution={512} />
        <OrbitControls makeDefault target={target} enablePan={false} enableZoom={false} enableDamping dampingFactor={0.06} minPolarAngle={0.45} maxPolarAngle={Math.PI / 2 - 0.08} rotateSpeed={0.5} />
        {tinggiQ && (
          // urutan sesuai skill: AO → bloom → tone mapping → vignette → AA
          <EffectComposer multisampling={0} enableNormalPass={false}>
            <N8AO aoRadius={0.5} intensity={w.gelap ? 2.2 : 2} distanceFalloff={1} halfRes quality="high" />
            <Bloom mipmapBlur luminanceThreshold={0.9} luminanceSmoothing={0.15} intensity={0.45} radius={0.7} />
            <ToneMapping mode={ToneMappingMode.AGX} />
            {/* AgX cenderung datar: sedikit kontras & saturasi agar material tetap 'hidup' */}
            <BrightnessContrast brightness={0} contrast={0.1} />
            <HueSaturation saturation={0.12} />
            <Vignette offset={0.3} darkness={w.gelap ? 0.5 : 0.35} />
            <SMAA />
          </EffectComposer>
        )}
      </Canvas>
      {hud}
      <div className="pointer-events-none absolute bottom-2.5 right-3 flex items-center gap-1.5">
        <button onClick={() => ganti(tinggiQ ? 'hemat' : 'tinggi')} title="Kualitas grafis" className={cx('pointer-events-auto flex items-center gap-1 rounded-full bg-permukaan/80 px-2 py-0.5 text-[10px] font-semibold backdrop-blur transition-colors hover:text-stone-900', tinggiQ ? 'text-aksen-600' : 'text-stone-500')}>
          <Gauge className="size-3" /> Grafis: {tinggiQ ? 'Tinggi' : 'Hemat'}
        </button>
        <span className="flex items-center gap-1 rounded-full bg-permukaan/80 px-2 py-0.5 text-[10px] font-semibold text-stone-500 backdrop-blur"><Move3d className="size-3" /> seret</span>
      </div>
    </div>
  );
}
