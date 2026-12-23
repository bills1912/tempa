/** Karakter 2D orisinal Tempa untuk panggung visual modul:
 * - Bara: murid pandai besi berbentuk bara api (pemandu, ekspresif).
 * - Pak Cek: burung hantu inspektur (borrow checker / compiler) dengan kaca pembesar dan stempel.
 * Semua digambar dengan SVG + motion; tidak memakai aset luar. */
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

export type Mood = 'senang' | 'mikir' | 'kaget' | 'sedih' | 'bangga' | 'jelas';
export type Siapa = 'bara' | 'cek' | 'sisik';

function useKedip() {
  const [kedip, setKedip] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const jadwal = () => { t = setTimeout(() => { setKedip(true); setTimeout(() => setKedip(false), 140); jadwal(); }, 2200 + Math.random() * 2600); };
    jadwal();
    return () => clearTimeout(t);
  }, []);
  return kedip;
}

function Mata({ x, y, kedip, mood, lihat }: { x: number; y: number; kedip: boolean; mood: Mood; lihat: number }) {
  const besar = mood === 'kaget' ? 7.5 : 6;
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.ellipse rx={besar} animate={{ ry: kedip ? 0.8 : mood === 'bangga' ? 3 : besar + 1 }} transition={{ duration: 0.08 }} fill="#1f1530" />
      {!kedip && mood !== 'bangga' && <motion.circle r={2.1} fill="#fff" animate={{ cx: 1.6 + lihat * 1.6, cy: -2.4 }} />}
      {mood === 'bangga' && <path d="M-6 1 Q0 -5 6 1" stroke="#1f1530" strokeWidth={2.6} fill="none" strokeLinecap="round" />}
    </g>
  );
}

const MULUT: Record<Mood, string> = {
  senang: 'M-9 0 Q0 10 9 0',
  bangga: 'M-11 -1 Q0 13 11 -1',
  jelas: 'M-8 2 Q0 8 8 2',
  mikir: 'M-6 3 Q2 1 7 4',
  kaget: 'M-4 3 Q0 -4 4 3 Q0 10 -4 3',
  sedih: 'M-8 6 Q0 -2 8 6',
};

/** Bara: tubuh bara api dengan celemek & palu kecil. `bicara` memicu animasi mulut. */
export function Bara({ mood = 'senang', bicara = 0, ukuran = 96 }: { mood?: Mood; bicara?: number; ukuran?: number }) {
  const kedip = useKedip();
  const lihat = mood === 'mikir' ? -1 : 0.4;
  return (
    <motion.svg viewBox="-60 -78 120 136" width={ukuran} height={ukuran * 1.13} className="overflow-visible" aria-hidden
      animate={mood === 'kaget' ? { y: [0, -10, 0] } : mood === 'sedih' ? { y: [0, 3, 0] } : { y: [0, -4, 0] }}
      transition={{ duration: mood === 'kaget' ? 0.45 : 2.4, repeat: mood === 'kaget' ? 0 : Infinity, ease: 'easeInOut' }}>
      <defs>
        <radialGradient id="bara-tubuh" cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffe3a6" />
          <stop offset="45%" stopColor="#ffa24a" />
          <stop offset="100%" stopColor="#e2481b" />
        </radialGradient>
        <linearGradient id="bara-api" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#ff7a3d" />
          <stop offset="100%" stopColor="#ffd66b" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={54} rx={30} ry={5} fill="#000" opacity={0.25} />
      {/* lidah api di kepala */}
      <motion.path d="M-14 -44 Q-20 -66 -4 -76 Q-8 -60 4 -58 Q2 -72 16 -70 Q10 -56 18 -44 Z" fill="url(#bara-api)"
        animate={{ scaleY: [1, 1.12, 0.96, 1], rotate: [0, 3, -2, 0] }} style={{ originX: '50%', originY: '100%' }}
        transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }} />
      {/* tubuh */}
      <path d="M0 -52 C30 -52 42 -24 40 4 C38 34 22 50 0 50 C-22 50 -38 34 -40 4 C-42 -24 -30 -52 0 -52 Z" fill="url(#bara-tubuh)" />
      <path d="M-26 -30 Q-30 -12 -24 0" stroke="#fff4dc" strokeWidth={4} strokeLinecap="round" opacity={0.55} fill="none" />
      {/* celemek */}
      <path d="M-20 12 L20 12 L24 46 Q0 54 -24 46 Z" fill="#5a3a26" />
      <path d="M-20 12 L-30 -8 M20 12 L30 -8" stroke="#5a3a26" strokeWidth={3} />
      <rect x={-7} y={22} width={14} height={10} rx={2} fill="#7a5238" />
      {/* pipi */}
      <circle cx={-22} cy={-2} r={6} fill="#ff6f61" opacity={0.45} />
      <circle cx={22} cy={-2} r={6} fill="#ff6f61" opacity={0.45} />
      <Mata x={-13} y={-14} kedip={kedip} mood={mood} lihat={lihat} />
      <Mata x={13} y={-14} kedip={kedip} mood={mood} lihat={lihat} />
      {mood === 'mikir' && <path d="M-20 -30 L-6 -27 M6 -27 L20 -31" stroke="#5c2a12" strokeWidth={2.4} strokeLinecap="round" />}
      {mood === 'sedih' && <path d="M-20 -27 L-6 -30 M6 -30 L20 -27" stroke="#5c2a12" strokeWidth={2.4} strokeLinecap="round" />}
      <g transform="translate(0 4)"><motion.g key={bicara} initial={{ scaleY: 1 }} animate={{ scaleY: [1, 0.4, 1, 0.5, 1] }} transition={{ duration: 0.6 }}>
        <path d={MULUT[mood]} fill={mood === 'kaget' ? '#5c1b0f' : 'none'} stroke="#5c1b0f" strokeWidth={2.6} strokeLinecap="round" />
      </motion.g></g>
      {/* tangan + palu */}
      <motion.g animate={mood === 'bangga' ? { rotate: [0, -25, 0] } : { rotate: [0, -6, 0] }} transition={{ duration: mood === 'bangga' ? 0.5 : 2.4, repeat: Infinity }} style={{ originX: '36px', originY: '8px' }}>
        <path d="M36 8 Q48 0 50 -12" stroke="#e2481b" strokeWidth={7} strokeLinecap="round" fill="none" />
        <rect x={44} y={-30} width={6} height={22} rx={2} fill="#8a5a3c" transform="rotate(18 47 -19)" />
        <rect x={38} y={-36} width={20} height={10} rx={2} fill="#8b93a7" transform="rotate(18 48 -31)" />
      </motion.g>
      <path d="M-36 8 Q-46 18 -44 26" stroke="#e2481b" strokeWidth={7} strokeLinecap="round" fill="none" />
      {mood === 'bangga' && [0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${[-44, 46, -30][i]} ${[-48, -56, -66][i]})`}><motion.path d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" fill="#ffe08a"
          initial={{ opacity: 0, scale: 0 }} animate={{ opacity: [0, 1, 0], scale: [0, 1.2, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.45 }} /></g>
      ))}
    </motion.svg>
  );
}

/** Pak Cek: burung hantu inspektur. `vonis` menampilkan stempel OK / DITOLAK. */
export function PakCek({ mood = 'mikir', vonis, bicara = 0, ukuran = 96 }: { mood?: Mood; vonis?: 'ok' | 'tolak'; bicara?: number; ukuran?: number }) {
  const kedip = useKedip();
  return (
    <motion.svg viewBox="-60 -78 120 136" width={ukuran} height={ukuran * 1.13} className="overflow-visible" aria-hidden
      animate={vonis === 'tolak' ? { x: [0, -6, 6, -4, 4, 0] } : { y: [0, -3, 0] }}
      transition={vonis === 'tolak' ? { duration: 0.5 } : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}>
      <defs>
        <linearGradient id="cek-bulu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8fa3c8" />
          <stop offset="100%" stopColor="#4c5d86" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={54} rx={30} ry={5} fill="#000" opacity={0.25} />
      {/* telinga */}
      <path d="M-34 -40 L-28 -70 L-12 -48 Z M34 -40 L28 -70 L12 -48 Z" fill="#4c5d86" />
      {/* tubuh */}
      <path d="M0 -56 C34 -56 44 -24 42 8 C40 38 22 52 0 52 C-22 52 -40 38 -42 8 C-44 -24 -34 -56 0 -56 Z" fill="url(#cek-bulu)" />
      <path d="M0 -2 C22 -2 28 18 24 36 C18 48 -18 48 -24 36 C-28 18 -22 -2 0 -2 Z" fill="#dfe6f3" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${-12 + i * 10} ${14 + (i % 2) * 8} q4 5 8 0`} stroke="#9fb0cf" strokeWidth={2} fill="none" />)}
      {/* topi inspektur */}
      <path d="M-30 -52 L30 -52 L24 -62 L-24 -62 Z" fill="#26304a" />
      <rect x={-34} y={-54} width={68} height={6} rx={3} fill="#1b2236" />
      <circle cx={0} cy={-58} r={3.5} fill="#ffd166" />
      {/* mata besar */}
      {[-16, 16].map((x) => (
        <g key={x} transform={`translate(${x} -24)`}>
          <circle r={14} fill="#fff8e6" stroke="#26304a" strokeWidth={3} />
          <motion.ellipse rx={6.5} animate={{ ry: kedip ? 0.8 : mood === 'kaget' ? 8 : 6.5 }} transition={{ duration: 0.08 }} fill="#1b2236" />
          {!kedip && <circle cx={2.5} cy={-2.5} r={2} fill="#fff" />}
        </g>
      ))}
      {(vonis === 'tolak' || mood === 'sedih') && <path d="M-30 -42 L-6 -36 M6 -36 L30 -42" stroke="#1b2236" strokeWidth={3.2} strokeLinecap="round" />}
      {/* paruh */}
      <motion.path key={bicara} d="M-6 -10 L6 -10 L0 0 Z" fill="#f0a73a" animate={{ scaleY: [1, 1.5, 1, 1.4, 1] }} transition={{ duration: 0.55 }} />
      {/* kaca pembesar */}
      <motion.g animate={{ rotate: [0, 8, -4, 0] }} transition={{ duration: 3, repeat: Infinity }} style={{ originX: '-40px', originY: '18px' }}>
        <path d="M-38 18 L-50 32" stroke="#6b4a2f" strokeWidth={6} strokeLinecap="round" />
        <circle cx={-32} cy={10} r={11} fill="#cfe8ff" fillOpacity={0.35} stroke="#ffd166" strokeWidth={3.5} />
      </motion.g>
      <AnimatePresence>
        {vonis && (
          <motion.g key={vonis} exit={{ opacity: 0 }} transform="translate(30 30)"><motion.g initial={{ scale: 2.6, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -12 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 16 }}>
            <rect x={-26} y={-11} width={52} height={22} rx={5} fill="none" stroke={vonis === 'ok' ? '#22c55e' : '#ef4444'} strokeWidth={3.2} />
            <text textAnchor="middle" y={5} fontSize={12} fontWeight={900} fill={vonis === 'ok' ? '#22c55e' : '#ef4444'} fontFamily="ui-sans-serif">{vonis === 'ok' ? 'LOLOS' : 'DITOLAK'}</text>
          </motion.g></motion.g>
        )}
      </AnimatePresence>
    </motion.svg>
  );
}

/** Sisik: ular kecil bulat berwarna toska dengan syal (pemandu modul Python). Orisinal, bukan logo Python. */
export function Sisik({ mood = 'senang', bicara = 0, ukuran = 96 }: { mood?: Mood; bicara?: number; ukuran?: number }) {
  const kedip = useKedip();
  const lihat = mood === 'mikir' ? -1 : 0.5;
  return (
    <motion.svg viewBox="-60 -78 120 136" width={ukuran} height={ukuran * 1.13} className="overflow-visible" aria-hidden
      animate={mood === 'kaget' ? { y: [0, -12, 0] } : { y: [0, -3, 0] }}
      transition={{ duration: mood === 'kaget' ? 0.45 : 2.2, repeat: mood === 'kaget' ? 0 : Infinity, ease: 'easeInOut' }}>
      <defs>
        <linearGradient id="sisik-badan" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5eead4" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
        <radialGradient id="sisik-kepala" cx="40%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#99f6e4" />
          <stop offset="55%" stopColor="#2dd4bf" />
          <stop offset="100%" stopColor="#0f766e" />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={54} rx={40} ry={5} fill="#000" opacity={0.25} />
      {/* gulungan badan */}
      <motion.path d="M-44 44 C-54 26 -30 14 -6 22 C22 30 46 22 42 40 C38 54 -36 56 -44 44 Z" fill="url(#sisik-badan)"
        animate={{ scaleX: [1, 1.04, 1] }} transition={{ duration: 2.2, repeat: Infinity }} style={{ originX: '50%', originY: '50%' }} />
      <path d="M-34 44 C-24 50 20 50 32 42" stroke="#ccfbf1" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.7} />
      {/* ekor bergoyang */}
      <motion.path d="M40 40 Q56 30 50 16" stroke="#0f766e" strokeWidth={8} strokeLinecap="round" fill="none"
        animate={{ d: ['M40 40 Q56 30 50 16', 'M40 40 Q60 36 58 22', 'M40 40 Q56 30 50 16'] }} transition={{ duration: 1.4, repeat: Infinity }} />
      {/* leher */}
      <path d="M-14 26 C-20 6 -10 -6 0 -10 C10 -6 18 6 12 26 Z" fill="url(#sisik-badan)" />
      <path d="M-6 24 C-8 10 -4 2 0 0" stroke="#ccfbf1" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.75} />
      {/* kepala */}
      <ellipse cx={0} cy={-30} rx={36} ry={30} fill="url(#sisik-kepala)" />
      <path d="M-24 -48 Q-12 -58 4 -56" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.45} fill="none" />
      {[-20, -6, 8].map((x, i) => <circle key={i} cx={x} cy={-52 + (i % 2) * 2} r={2.2} fill="#0f766e" opacity={0.4} />)}
      {/* syal warna aksen */}
      <path d="M-18 -4 Q0 6 18 -4 L16 6 Q0 14 -16 6 Z" fill="var(--a-400, #ff8a3d)" />
      <motion.path d="M10 4 L20 22 L12 22 Z" fill="var(--a-500, #e2481b)" animate={{ rotate: [0, 8, 0] }} transition={{ duration: 1.6, repeat: Infinity }} style={{ originX: '10px', originY: '4px' }} />
      <circle cx={-22} cy={-20} r={6} fill="#fb7185" opacity={0.4} />
      <circle cx={22} cy={-20} r={6} fill="#fb7185" opacity={0.4} />
      <Mata x={-12} y={-32} kedip={kedip} mood={mood} lihat={lihat} />
      <Mata x={12} y={-32} kedip={kedip} mood={mood} lihat={lihat} />
      {mood === 'mikir' && <path d="M-20 -46 L-6 -44 M6 -44 L20 -47" stroke="#134e4a" strokeWidth={2.4} strokeLinecap="round" />}
      <g transform="translate(0 -14)"><motion.g key={bicara} animate={{ scaleY: [1, 0.4, 1, 0.5, 1] }} transition={{ duration: 0.6 }}>
        <path d={MULUT[mood]} fill={mood === 'kaget' ? '#134e4a' : 'none'} stroke="#134e4a" strokeWidth={2.6} strokeLinecap="round" />
      </motion.g></g>
      {/* lidah bercabang saat senang/bangga */}
      {(mood === 'bangga' || mood === 'senang') && <motion.path d="M0 -8 L0 0 M0 0 L-3 4 M0 0 L3 4" stroke="#f43f5e" strokeWidth={1.8} strokeLinecap="round"
        animate={{ opacity: [0, 1, 0], y: [0, 3, 0] }} transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 1.4 }} />}
      {mood === 'bangga' && [0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${[-44, 46, -30][i]} ${[-56, -60, -70][i]})`}><motion.path d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" fill="#fde68a"
          initial={{ opacity: 0, scale: 0 }} animate={{ opacity: [0, 1, 0], scale: [0, 1.2, 0] }} transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.45 }} /></g>
      ))}
    </motion.svg>
  );
}
