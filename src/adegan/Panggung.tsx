/** Wrapper bersama adegan 3D: kanvas WebGL transparan, cahaya, kontrol orbit terbatas, fallback tanpa WebGL. */
import { Suspense, useMemo, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import { Move3d } from 'lucide-react';
import { useTampilan, warnaKanvas } from '../lib/tema';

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

export function Panggung({ children, kamera, target, hud, tinggi = 300, label }: {
  children: ReactNode; kamera: [number, number, number]; target: [number, number, number]; hud?: ReactNode; tinggi?: number; label: string;
}) {
  const w = useWarna();
  if (!dukungWebGL()) {
    return <div className="kartu grid place-items-center p-6 text-center text-sm text-stone-500" style={{ height: tinggi }}>Perangkat/browser ini tidak mendukung WebGL, jadi adegan 3D tidak bisa ditampilkan. Misi tetap bisa dikerjakan seperti biasa.</div>;
  }
  return (
    <div role="img" aria-label={label} className="kartu relative overflow-hidden" style={{ height: tinggi, background: `radial-gradient(120% 90% at 50% 0%, color-mix(in oklab, var(--a-200) 45%, var(--permukaan)) 0%, var(--permukaan) 70%)` }}>
      <Canvas shadows dpr={[1, 1.75]} camera={{ position: kamera, fov: 38 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={w.gelap ? 0.55 : 0.75} />
        <hemisphereLight args={[w.gelap ? '#9fb2ff' : '#ffffff', w.gelap ? '#0b0d11' : '#d9dde6', 0.55]} />
        <directionalLight position={[4, 6, 3]} intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} />
        <directionalLight position={[-4, 3, -2]} intensity={0.35} color={w.aksenMuda} />
        <Suspense fallback={null}>{children}</Suspense>
        <ContactShadows position={[0, 0.001, 0]} opacity={w.gelap ? 0.6 : 0.35} scale={12} blur={2.4} far={3} />
        <OrbitControls target={target} enablePan={false} enableZoom={false} minPolarAngle={0.5} maxPolarAngle={1.45} rotateSpeed={0.6} />
      </Canvas>
      {hud}
      <span className="pointer-events-none absolute bottom-2.5 right-3 flex items-center gap-1 rounded-full bg-permukaan/80 px-2 py-0.5 text-[10px] font-semibold text-stone-500 backdrop-blur"><Move3d className="size-3" /> seret untuk memutar</span>
    </div>
  );
}
