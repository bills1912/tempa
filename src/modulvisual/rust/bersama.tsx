/** Potongan grafis yang dipakai bersama visual Rust: kotak nilai, terminal output, label kode. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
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
      exit={{ y: 90, opacity: 0, rotate: 14, transition: { duration: 0.55, ease: 'easeIn' } }} transition={{ type: 'spring', stiffness: 140, damping: 18 }}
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

/** Satu baris output yang diketik karakter demi karakter. */
function BarisKetik({ teks, ketik: ketikAwal, kursor }: { teks: string; ketik: boolean; kursor: boolean }) {
  const [ketik] = useState(ketikAwal);
  const [n, setN] = useState(ketik ? 0 : teks.length);
  useEffect(() => {
    if (!ketik) { setN(teks.length); return; }
    setN(0);
    let k = 0;
    const t = setInterval(() => { k += 1; setN(k); if (k >= teks.length) clearInterval(t); }, Math.max(14, Math.min(40, 600 / Math.max(teks.length, 1))));
    return () => clearInterval(t);
  }, [teks, ketik]);
  const selesai = n >= teks.length;
  return (
    <motion.div initial={ketik ? { opacity: 0, x: -6 } : false} animate={{ opacity: 1, x: 0 }} className="whitespace-pre">
      {teks.slice(0, n)}
      {(kursor || !selesai) && <motion.span className="ml-px inline-block h-[1.05em] w-[0.55em] translate-y-[2px] bg-emerald-300" animate={{ opacity: [1, 1, 0, 0] }} transition={{ duration: 0.9, repeat: Infinity, times: [0, 0.5, 0.51, 1] }} />}
    </motion.div>
  );
}

/** Terminal kecil: output program diketik satu per satu, lengkap dengan kursor dan lampu status. */
export function TerminalMini({ baris, className, judul = 'stdout', perintah = '$ cargo run', tinggiMaks }: { baris: string[]; className?: string; judul?: string; perintah?: string; tinggiMaks?: number }) {
  const sebelum = useRef(baris.length);
  const [sibuk, setSibuk] = useState(false);
  const baru = baris.length > sebelum.current ? sebelum.current : baris.length;
  useEffect(() => {
    if (baris.length > sebelum.current) {
      setSibuk(true);
      const t = setTimeout(() => setSibuk(false), 900);
      sebelum.current = baris.length;
      return () => clearTimeout(t);
    }
    sebelum.current = baris.length;
  }, [baris.length]);
  return (
    <div className={cx('overflow-hidden rounded-xl bg-[#05070d]/90 font-mono text-[11px] text-emerald-200 shadow-[0_10px_30px_-12px_rgba(0,0,0,.8)] ring-1 ring-white/10 backdrop-blur', className)} translate="no">
      <div className="flex items-center gap-1.5 border-b border-white/10 bg-white/[0.04] px-2 py-1">
        <span className="size-2 rounded-full bg-[#ff5f57]" /><span className="size-2 rounded-full bg-[#febc2e]" /><span className="size-2 rounded-full bg-[#28c840]" />
        <span className="ml-1 flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-stone-500"><Terminal className="size-3" />{judul}</span>
        <motion.span className={cx('ml-auto size-1.5 rounded-full', sibuk ? 'bg-emerald-400' : 'bg-stone-600')} animate={sibuk ? { opacity: [1, 0.3, 1] } : { opacity: 1 }} transition={{ duration: 0.5, repeat: sibuk ? Infinity : 0 }} />
      </div>
      <div className="flex flex-col justify-end space-y-0.5 overflow-hidden p-2" style={tinggiMaks ? { maxHeight: tinggiMaks } : undefined}>
        <div className="text-stone-500">{perintah}</div>
        {baris.map((b, i) => <BarisKetik key={i} teks={b} ketik={i >= baru} kursor={i === baris.length - 1} />)}
        {baris.length === 0 && <BarisKetik teks="" ketik={false} kursor />}
      </div>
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
    <motion.div initial={{ scale: 0.6, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ type: 'spring', stiffness: 220, damping: 20 }}
      className="max-w-[92%] rounded-xl border border-rose-400/50 bg-[#2a0d16]/95 px-3 py-2 font-mono text-[11px] text-rose-100 shadow-[0_0_30px_-6px_#f43f5e]" translate="no">
      <span className="font-extrabold text-rose-400">error{kode ? `[${kode}]` : ''}</span>: {teks}
    </motion.div>
  );
}

type Titik = { x: number; y: number };
/** Lintasan halus menuju titik baru: lewat sudut (seperti mengikuti jalan) atau busur (dilempar).
 * Mengembalikan props `animate` + `transition` untuk motion.g; aman dipanggil ulang dengan tujuan yang sama. */
export function useLintasan(tujuan: Titik, gaya: 'jalan' | 'busur' = 'jalan', durasi = 1.1) {
  const simpan = useRef<{ kunci: string; dari: Titik; hasil: { animate: Record<string, number | number[]>; transition: object } } | null>(null);
  const kunci = `${tujuan.x}|${tujuan.y}`;
  if (simpan.current?.kunci === kunci) return simpan.current.hasil;
  const dari = simpan.current ? { x: Number(simpan.current.kunci.split('|')[0]), y: Number(simpan.current.kunci.split('|')[1]) } : tujuan;
  let animate: Record<string, number | number[]>;
  if (!simpan.current || (dari.x === tujuan.x && dari.y === tujuan.y)) animate = { x: tujuan.x, y: tujuan.y };
  else if (gaya === 'busur') {
    const puncak = Math.min(dari.y, tujuan.y) - Math.max(50, Math.abs(tujuan.x - dari.x) * 0.25);
    animate = { x: [dari.x, (dari.x + tujuan.x) / 2, tujuan.x], y: [dari.y, puncak, tujuan.y] };
  } else if (dari.x === tujuan.x || dari.y === tujuan.y) animate = { x: [dari.x, tujuan.x], y: [dari.y, tujuan.y] };
  else {
    const sudut = Math.abs(tujuan.y - dari.y) > Math.abs(tujuan.x - dari.x) && dari.y < tujuan.y && tujuan.x > dari.x && dari.y < 60 ? { x: tujuan.x, y: dari.y } : { x: dari.x, y: tujuan.y };
    animate = { x: [dari.x, sudut.x, tujuan.x], y: [dari.y, sudut.y, tujuan.y] };
  }
  const hasil = { animate, transition: { duration: simpan.current ? durasi : 0, ease: [0.45, 0, 0.25, 1] } };
  simpan.current = { kunci, dari, hasil };
  return hasil;
}
