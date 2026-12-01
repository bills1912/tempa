/**
 * PERAYAAN — animasi saat tantangan selesai.
 *
 * Pakai dari komponen mana pun:
 *   const rayakan = useRayakan();
 *   rayakan({ jenis: 'lulus', judul: 'IoU & NMS', skor: 350, maks: 350, tier: 3 });
 *
 * Jenis: 'lulus' (semua tes lulus), 'rekor' (skor terbaik naik), 'tier' (tier tersertifikasi).
 * Perayaan diantrikan (tampil satu per satu). Gaya, intensitas, dan suara diambil dari pengaturan pengguna,
 * atau bisa ditimpa per panggilan lewat `pengaturan`. Ubah tampilan di konfigurasi.ts.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Award, Flame, Sparkles, TrendingUp } from 'lucide-react';
import { AngkaNaik, LencanaTier, pegas } from '../components/ui';
import { DURASI_MS, GAYA, SKALA_INTENSITAS, TEKS, acak, type JenisPerayaan } from './konfigurasi';
import { luncurkan } from './partikel';
import { denting, kemenangan } from './suara';
import { PERAYAAN_BAWAAN, type PengaturanPerayaan } from '../../shared/progres.ts';
import { TIER } from '../../shared/kurikulum/index.ts';

export type Acara = {
  jenis: JenisPerayaan;
  judul: string;
  skor?: number;
  maks?: number;
  tier?: number;
  /** skor sebelumnya (untuk 'rekor') */
  sebelumnya?: number;
  pengaturan?: Partial<PengaturanPerayaan>;
};
type Ctx = { rayakan: (a: Acara) => void };
const PerayaanCtx = createContext<Ctx>({ rayakan: () => {} });
export const useRayakan = () => useContext(PerayaanCtx).rayakan;

export function PenyediaPerayaan({ pengaturan, children }: { pengaturan: PengaturanPerayaan; children: ReactNode }) {
  const [antrean, setAntrean] = useState<(Acara & { id: number })[]>([]);
  const id = useRef(0);
  const rayakan = useCallback((a: Acara) => {
    const p = { ...PERAYAAN_BAWAAN, ...pengaturan, ...a.pengaturan };
    if (!p.aktif && !a.pengaturan) return;
    setAntrean((q) => [...q, { ...a, pengaturan: p, id: ++id.current }]);
  }, [pengaturan]);
  const kini = antrean[0];
  const selesai = useCallback(() => setAntrean((q) => q.slice(1)), []);
  return (
    <PerayaanCtx.Provider value={{ rayakan }}>
      {children}
      <AnimatePresence mode="wait">{kini && <Panggung key={kini.id} acara={kini} selesai={selesai} />}</AnimatePresence>
    </PerayaanCtx.Provider>
  );
}

function Panggung({ acara, selesai }: { acara: Acara; selesai: () => void }) {
  const p = { ...PERAYAAN_BAWAAN, ...acara.pengaturan } as PengaturanPerayaan;
  const gaya = GAYA[p.gaya];
  const kurangiGerak = useReducedMotion();
  const kanvas = useRef<HTMLCanvasElement>(null);
  const kartu = useRef<HTMLDivElement>(null);
  const [teks] = useState(() => acak(TEKS[acara.jenis]));
  const skala = SKALA_INTENSITAS[p.intensitas];
  const durasi = DURASI_MS[acara.jenis] * (p.intensitas === 3 ? 1.25 : p.intensitas === 1 ? 0.8 : 1);

  useEffect(() => {
    const t = setTimeout(selesai, durasi);
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter') selesai(); };
    window.addEventListener('keydown', h);
    return () => { clearTimeout(t); window.removeEventListener('keydown', h); };
  }, [durasi, selesai]);

  // Partikel & suara dipicu tepat saat palu menghantam (≈0.42 dtk) agar terasa sinkron
  useEffect(() => {
    let henti = () => {};
    const t = setTimeout(() => {
      if (p.suara) { denting(p.intensitas / 2); if (acara.jenis !== 'rekor') kemenangan(p.intensitas / 2); }
      if (kurangiGerak || !kanvas.current) return;
      const jumlah = Math.round(gaya.partikel * skala * (acara.jenis === 'rekor' ? 0.4 : acara.jenis === 'tier' ? 1.4 : 1));
      const r = kanvas.current.getBoundingClientRect();
      const k = kartu.current?.getBoundingClientRect();
      henti = luncurkan(acara.jenis === 'tier' && gaya.efek !== 'tidak-ada' ? 'kembang-api' : gaya.efek, {
        canvas: kanvas.current, warna: gaya.warna, jumlah,
        // percikan memancar dari landasan di kartu (bukan dari tengah layar)
        asal: acara.jenis === 'rekor' ? { x: r.width / 2, y: 90 } : k ? { x: k.left + k.width / 2 - r.left, y: k.top + 95 - r.top } : { x: r.width / 2, y: r.height / 2 - 120 },
      });
    }, acara.jenis === 'rekor' ? 120 : 420);
    return () => { clearTimeout(t); henti(); };
  }, [acara.jenis, gaya, kurangiGerak, p.intensitas, p.suara, skala]);

  if (acara.jenis === 'rekor') {
    return (
      <motion.div className="pointer-events-none fixed inset-0 z-[80]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <canvas ref={kanvas} className="absolute inset-0 size-full" />
        <motion.button onClick={selesai} initial={{ y: -80, scale: 0.9 }} animate={{ y: 0, scale: 1 }} exit={{ y: -60, opacity: 0 }} transition={pegas}
          className="permukaan-gelap pointer-events-auto absolute left-1/2 top-5 flex -translate-x-1/2 items-center gap-3 rounded-2xl bg-arang-900 py-3 pl-3 pr-5 text-left text-white shadow-melayang">
          <motion.span initial={{ rotate: -40, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ ...pegas, delay: 0.1 }} className="grid size-10 place-items-center rounded-xl bg-aksen-500"><TrendingUp className="size-5" /></motion.span>
          <span>
            <span className="block text-sm font-extrabold">{teks}</span>
            <span className="block text-xs text-stone-300">{acara.judul}: {acara.sebelumnya ?? 0} → <AngkaNaik nilai={acara.skor ?? 0} durasi={0.8} className="font-bold text-aksen-300" /> poin</span>
          </span>
        </motion.button>
      </motion.div>
    );
  }

  const tier = acara.jenis === 'tier';
  return (
    <motion.div className="fixed inset-0 z-[80] grid cursor-pointer place-items-center p-4" onClick={selesai} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.25 } }}
      role="dialog" aria-live="assertive" aria-label={teks}>
      <motion.div className="permukaan-gelap absolute inset-0 bg-arang-900/55 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
      <motion.div ref={kartu} initial={{ scale: 0.7, y: 40, rotate: -2 }} animate={{ scale: 1, y: 0, rotate: 0 }} exit={{ scale: 0.9, y: 20, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="relative w-full max-w-sm overflow-hidden rounded-[28px] bg-permukaan p-7 text-center shadow-melayang">
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-aksen-100 to-transparent" />
        <div className="relative mx-auto mb-3 grid size-28 place-items-center">
          {tier ? <Medali /> : <PaluLandasan />}
        </div>
        <motion.h2 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, ...pegas }} className="relative text-2xl font-extrabold tracking-tight text-stone-900">{teks}</motion.h2>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.62 }} className="relative mt-1 text-sm text-stone-500">
          {tier ? `Tier ${acara.tier} · ${TIER[(acara.tier ?? 1) as 1].nama} — ≥ 70% poin tier ini sudah kamu kuasai.` : acara.judul}
        </motion.p>
        {!tier && acara.skor !== undefined && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.7, ...pegas }} className="relative mt-5 flex items-center justify-center gap-3">
            {acara.tier && <LencanaTier tier={acara.tier} />}
            <span className="text-4xl font-extrabold text-aksen-600">+<AngkaNaik nilai={acara.skor ?? 0} durasi={1} /></span>
            <span className="text-sm font-semibold text-stone-400">/ {acara.maks} poin</span>
          </motion.div>
        )}
        <motion.div className="relative mt-5 h-1 overflow-hidden rounded-full bg-stone-100">
          <motion.div className="h-full bg-gradient-to-r from-aksen-400 to-aksen-600" initial={{ width: '100%' }} animate={{ width: 0 }} transition={{ duration: durasi / 1000, ease: 'linear' }} />
        </motion.div>
        <p className="relative mt-2 text-xs text-stone-400">Klik di mana saja untuk lanjut</p>
      </motion.div>
      {/* kanvas di DEPAN kartu agar percikan terlihat melintas di atasnya */}
      <canvas ref={kanvas} className="pointer-events-none absolute inset-0 z-10 size-full" />
    </motion.div>
  );
}

/** Palu menghantam landasan sekali, landasan berpendar saat dihantam. */
function PaluLandasan() {
  return (
    <svg viewBox="0 0 120 120" className="size-28 overflow-visible">
      <motion.circle cx="60" cy="70" r="40" fill="#ffb37a" initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: [0, 0.7, 0], scale: [0.4, 1.3, 1.6] }} transition={{ delay: 0.4, duration: 0.8 }} />
      <path d="M18 72h56l16-8v12l-16 6v5c0 5-4 8-10 8h-3l5 13H34l5-13h-4c-6 0-11-4-11-10z" fill="#241a16" />
      <motion.rect x="38" y="66" width="34" height="6" rx="2.5" fill="#ff7a3d" animate={{ fill: ['#ff7a3d', '#ffe2b0', '#ff7a3d'] }} transition={{ delay: 0.42, duration: 0.6 }} />
      <motion.g style={{ originX: '100px', originY: '40px' }} initial={{ rotate: -55 }} animate={{ rotate: [-55, 8, -6, 0] }} transition={{ duration: 0.75, times: [0, 0.55, 0.75, 1], ease: 'easeIn' }}>
        <rect x="56" y="34" width="50" height="6" rx="3" fill="#a86a43" transform="rotate(-10 81 37)" />
        <rect x="46" y="24" width="18" height="26" rx="4" fill="#3a2d27" transform="rotate(-10 55 37)" />
      </motion.g>
      <motion.g initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5, ...pegas }} style={{ originX: '96px', originY: '20px' }}>
        <circle cx="96" cy="20" r="11" fill="#22a37a" />
        <motion.path d="M90 20l4 4 8-8" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.62, duration: 0.3 }} />
      </motion.g>
    </svg>
  );
}

/** Medali berputar 3D untuk sertifikasi tier. */
function Medali() {
  return (
    <motion.div className="relative grid size-28 place-items-center" initial={{ rotateY: 180, scale: 0.3 }} animate={{ rotateY: [180, -20, 0], scale: [0.3, 1.1, 1] }} transition={{ duration: 1.1, ease: 'easeOut' }} style={{ perspective: 600 }}>
      <motion.div className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#ffd08a,#ff7a3d,#f75a17,#ffd08a)]" animate={{ rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }} />
      <div className="absolute inset-2 rounded-full bg-gradient-to-br from-amber-200 via-aksen-300 to-aksen-600 shadow-inner" />
      <Award className="relative size-12 text-white drop-shadow" />
      <motion.span className="absolute -right-1 top-1 text-amber-300" animate={{ scale: [0.6, 1.2, 0.6], rotate: [0, 20, 0] }} transition={{ duration: 1.6, repeat: Infinity }}><Sparkles className="size-6" /></motion.span>
      <motion.span className="absolute -left-2 bottom-2 text-aksen-400" animate={{ scale: [1, 0.6, 1] }} transition={{ duration: 1.3, repeat: Infinity }}><Flame className="size-5" /></motion.span>
    </motion.div>
  );
}
