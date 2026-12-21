/** Potongan grafis yang dipakai bersama visual Rust: kotak nilai, terminal output, label kode. */
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lock, LockOpen, Terminal } from 'lucide-react';
import { cx } from '../../components/ui';

export type StatusKotak = 'baru' | 'ubah' | 'baca' | 'tolak' | 'bayang' | 'pindah' | 'mati' | undefined;

const WARNA_STATUS: Record<string, string> = {
  baru: 'ring-[var(--a-300)] shadow-[0_0_28px_-4px_var(--a-400)]',
  ubah: 'ring-amber-300 shadow-[0_0_28px_-4px_#fbbf24]',
  baca: 'ring-sky-300 shadow-[0_0_28px_-4px_#38bdf8]',
  tolak: 'ring-rose-400 shadow-[0_0_30px_-2px_#f43f5e]',
  bayang: 'ring-white/10 opacity-40 saturate-0',
  pindah: 'ring-white/10 opacity-35 grayscale',
  mati: 'ring-white/10 opacity-30',
};

/** Kotak variable: peti kayu kecil dengan label nama, isi nilai, chip type, dan gembok (immutable) / gembok terbuka (mut). */
export function KotakNilai({ nama, nilai, tipe, mut, status, kecil, catatan }: { nama: string; nilai: ReactNode; tipe?: string; mut?: boolean; status?: StatusKotak; kecil?: boolean; catatan?: string }) {
  return (
    <motion.div layout initial={{ y: -70, opacity: 0, rotate: -6, scale: 0.8 }} animate={{ y: 0, opacity: 1, rotate: 0, scale: status === 'bayang' ? 0.9 : 1 }}
      exit={{ y: 90, opacity: 0, rotate: 14, transition: { duration: 0.55, ease: 'easeIn' } }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className={cx('relative flex flex-col items-center rounded-2xl bg-gradient-to-b from-[#7a5238] to-[#4b3122] p-1.5 ring-2 transition-[box-shadow,opacity,filter]', kecil ? 'w-[86px]' : 'w-[104px] sm:w-[118px]', WARNA_STATUS[status ?? ''] ?? 'ring-white/10')}>
      <div className="absolute -top-3 left-1/2 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-[#f6efe2] px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#3b2416] shadow" translate="no">
        {mut ? <LockOpen className="size-3 text-emerald-600" /> : <Lock className="size-3 text-stone-500" />}{mut && <span className="text-emerald-700">mut</span>}{nama}
      </div>
      <div className="mt-2 grid h-12 w-full place-items-center overflow-hidden rounded-xl bg-[#1b1220]/80 font-mono text-lg font-extrabold text-[#ffd08a] ring-1 ring-black/40 sm:h-14" translate="no">
        <AnimatePresence mode="popLayout">
          <motion.span key={String(nilai)} initial={{ y: 22, opacity: 0, rotateX: 80 }} animate={{ y: 0, opacity: 1, rotateX: 0 }} exit={{ y: -22, opacity: 0 }} className="max-w-full truncate px-1">{nilai}</motion.span>
        </AnimatePresence>
      </div>
      {tipe && <div className="mt-1 rounded-md bg-black/30 px-1.5 font-mono text-[10px] font-bold text-sky-200" translate="no">{tipe}</div>}
      {catatan && <div className="absolute -bottom-6 whitespace-nowrap text-[10px] font-bold text-stone-400">{catatan}</div>}
      {status === 'tolak' && <motion.div initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="absolute -right-3 -top-4 grid size-7 place-items-center rounded-full bg-rose-500 text-sm font-black text-white shadow-lg">✕</motion.div>}
    </motion.div>
  );
}

/** Terminal kecil: baris output yang tercetak muncul satu per satu. */
export function TerminalMini({ baris, className, judul = 'stdout' }: { baris: string[]; className?: string; judul?: string }) {
  return (
    <div className={cx('rounded-xl bg-black/70 p-2 font-mono text-[11px] text-emerald-200 ring-1 ring-white/10 backdrop-blur', className)} translate="no">
      <div className="mb-1 flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-stone-500"><Terminal className="size-3" />{judul}</div>
      <AnimatePresence initial={false}>
        {baris.length === 0 && <div className="text-stone-600">…</div>}
        {baris.map((b, i) => <motion.div key={i + b} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="whitespace-pre">{b}</motion.div>)}
      </AnimatePresence>
    </div>
  );
}

/** Label kode kecil di panggung. */
export function Kode({ children, className }: { children: ReactNode; className?: string }) {
  return <code translate="no" className={cx('notranslate rounded-md bg-black/40 px-1.5 py-0.5 font-mono text-[11px] text-[#ffd08a] ring-1 ring-white/10', className)}>{children}</code>;
}

/** Gelembung error compiler di panggung. */
export function GelembungError({ teks, kode }: { teks: string; kode?: string }) {
  return (
    <motion.div initial={{ scale: 0.6, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ type: 'spring', stiffness: 380, damping: 20 }}
      className="max-w-[92%] rounded-xl border border-rose-400/50 bg-[#2a0d16]/95 px-3 py-2 font-mono text-[11px] text-rose-100 shadow-[0_0_30px_-6px_#f43f5e]" translate="no">
      <span className="font-extrabold text-rose-400">error{kode ? `[${kode}]` : ''}</span>: {teks}
    </motion.div>
  );
}
