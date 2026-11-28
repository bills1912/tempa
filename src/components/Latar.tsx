/**
 * Latar & ilustrasi beranimasi bertema bengkel tempa.
 * - LatarBara: bara api yang melayang naik (CSS, ringan, diam bila "kurangi gerakan").
 * - IlustrasiLandasan: palu memukul landasan, percikan memancar, kode berpendar (motion).
 */
import { motion, useReducedMotion } from 'motion/react';

const BARA = Array.from({ length: 22 }, (_, i) => ({
  kiri: (i * 37) % 100, ukuran: 3 + ((i * 7) % 5), durasi: 9 + ((i * 13) % 10), tunda: (i * 1.7) % 12, geser: ((i % 2 ? 1 : -1) * (20 + ((i * 11) % 50))),
}));

export function LatarBara() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="denyut-panas absolute -bottom-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_122_61/0.35),transparent)]" />
      <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(closest-side,rgb(255_203_168/0.5),transparent)]" />
      {BARA.map((b, i) => (
        <span key={i} className="bara absolute bottom-[-10px] rounded-full bg-gradient-to-t from-aksen-500 to-amber-300 shadow-[0_0_10px_rgb(247_90_23/0.8)]"
          style={{ left: `${b.kiri}%`, width: b.ukuran, height: b.ukuran, animationDuration: `${b.durasi}s`, animationDelay: `${b.tunda}s`, ['--geser' as string]: `${b.geser}px` }} />
      ))}
    </div>
  );
}

export function IlustrasiLandasan({ className }: { className?: string }) {
  const diam = useReducedMotion();
  const ulang = diam ? {} : { repeat: Infinity, repeatDelay: 0.9 };
  return (
    <svg viewBox="0 0 360 300" className={className} role="img" aria-label="Palu memukul landasan tempa, percikan api memancar">
      <defs>
        <linearGradient id="besi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a3a33" /><stop offset="1" stopColor="#17110e" /></linearGradient>
        <linearGradient id="panas" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ff7a3d" /><stop offset="0.5" stopColor="#ffd08a" /><stop offset="1" stopColor="#ff7a3d" /></linearGradient>
        <radialGradient id="cahaya"><stop offset="0" stopColor="#ffb37a" stopOpacity="0.8" /><stop offset="1" stopColor="#ffb37a" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="180" cy="270" rx="140" ry="14" fill="#2a1c15" opacity="0.12" />
      <motion.circle cx="172" cy="148" r="90" fill="url(#cahaya)" animate={diam ? undefined : { opacity: [0.3, 0.3, 1, 0.3], scale: [0.9, 0.9, 1.12, 0.9] }} transition={{ duration: 2, times: [0, 0.39, 0.43, 1], repeat: Infinity }} />
      {/* landasan */}
      <path d="M70 160h170l50-24v34l-50 18v14c0 14-14 24-30 24h-8l16 38H98l16-38h-10c-18 0-34-12-34-30z" fill="url(#besi)" />
      <path d="M70 160h170l50-24v6l-50 22H70z" fill="#6b5448" />
      {/* bilah panas yang ditempa */}
      <motion.rect x="128" y="146" width="96" height="14" rx="5" fill="url(#panas)" animate={diam ? undefined : { opacity: [0.8, 1, 0.8] }} transition={{ duration: 1.2, repeat: Infinity }} />
      {/* kode berpendar di bilah */}
      <motion.text x="176" y="157" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#5c1a06"
        animate={diam ? undefined : { opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.8, repeat: Infinity }}>def tempa():</motion.text>
      {/* palu — titik putar di genggaman (290,121). Sudut 0 = kepala mendarat rata di bilah.
          Siklus: ancang-ancang naik tinggi (lambat) → hantam cepat → pantul kecil → kembali. */}
      <g className={diam ? 'palu-diam' : 'palu-ayun'}>
        <rect x="168" y="116" width="126" height="10" rx="5" fill="#8a5a3c" />
        <rect x="282" y="114" width="16" height="14" rx="5" fill="#6d4630" />
        <rect x="152" y="96" width="34" height="50" rx="6" fill="#2d2420" />
        <rect x="155" y="100" width="9" height="42" rx="3" fill="#4a3a33" />
        <rect x="152" y="141" width="34" height="5" rx="2" fill="#1d1714" />
      </g>
      {/* percikan */}
      {Array.from({ length: 12 }, (_, i) => {
        const sudut = (-160 + i * 12) * (Math.PI / 180);
        const jarak = 60 + (i % 4) * 18;
        return (
          <motion.circle key={i} cx="169" cy="146" r={2 + (i % 3)} fill={i % 2 ? '#ffd08a' : '#ff7a3d'}
            initial={{ opacity: 0 }}
            animate={diam ? { opacity: 0 } : { cx: [169, 169 + Math.cos(sudut) * jarak], cy: [146, 146 + Math.sin(sudut) * jarak + 30], opacity: [0, 1, 0] }}
            transition={{ duration: 0.9, delay: 0.81, ease: 'easeOut', ...ulang, repeatDelay: 1.1 }} />
        );
      })}
    </svg>
  );
}
