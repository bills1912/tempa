/** Kontrol bersama untuk panggung visual RF-DETR: slider, chip angka, tombol putar, kartu info. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { cx } from '../../components/ui';

export function Geser({ label, nilai, min, max, langkah = 1, ubah, satuan, format }: { label: string; nilai: number; min: number; max: number; langkah?: number; ubah: (v: number) => void; satuan?: string; format?: (v: number) => string }) {
  return (
    <label className="block min-w-0">
      <div className="mb-1 flex items-baseline justify-between gap-2 text-[12.5px] font-semibold text-stone-600">
        <span className="truncate">{label}</span>
        <span className="angka shrink-0 rounded-md bg-stone-100 px-1.5 py-0.5 font-mono text-[12px] text-stone-800">{format ? format(nilai) : nilai}{satuan ? ` ${satuan}` : ''}</span>
      </div>
      <input type="range" min={min} max={max} step={langkah} value={nilai} onChange={(e) => ubah(Number(e.target.value))} className="w-full accent-[var(--a-500)]" />
    </label>
  );
}

export function Pilih<T extends string | number>({ label, nilai, opsi, ubah }: { label?: string; nilai: T; opsi: { nilai: T; label: string }[]; ubah: (v: T) => void }) {
  return (
    <div className="min-w-0">
      {label && <div className="mb-1 text-[12.5px] font-semibold text-stone-600">{label}</div>}
      <div className="flex flex-wrap gap-1 rounded-xl bg-stone-100 p-1">
        {opsi.map((o) => (
          <button key={String(o.nilai)} onClick={() => ubah(o.nilai)} className={cx('relative rounded-lg px-2.5 py-1 text-[12.5px] font-bold transition-colors', nilai === o.nilai ? 'text-white' : 'text-stone-500 hover:text-stone-800')}>
            {nilai === o.nilai && <motion.span layoutId={`pilih-${label ?? opsi.map((x) => x.label).join()}`} className="absolute inset-0 rounded-lg bg-aksen-600" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
            <span className="relative">{o.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Angka({ label, nilai, warna = 'stone', kecil }: { label: string; nilai: ReactNode; warna?: 'stone' | 'aksen' | 'hijau' | 'merah' | 'kuning'; kecil?: string }) {
  const w = { stone: 'bg-permukaan ring-stone-200/80', aksen: 'bg-aksen-50 ring-aksen-200', hijau: 'bg-emerald-50 ring-emerald-200', merah: 'bg-rose-50 ring-rose-200', kuning: 'bg-amber-50 ring-amber-200' }[warna];
  return (
    <div className={cx('min-w-0 rounded-2xl px-3 py-2 ring-1', w)}>
      <div className="truncate text-[11px] font-bold uppercase tracking-wider text-stone-400">{label}</div>
      <div className="angka truncate font-mono text-[17px] font-bold text-stone-900">{nilai}</div>
      {kecil && <div className="truncate text-[11.5px] text-stone-500">{kecil}</div>}
    </div>
  );
}

/** Pemutar animasi: memanggil `langkah()` setiap interval selama diputar. */
export function usePutar(langkah: () => void, jeda = 600) {
  const [putar, setPutar] = useState(false);
  const fn = useRef(langkah);
  fn.current = langkah;
  useEffect(() => {
    if (!putar) return;
    const t = window.setInterval(() => fn.current(), jeda);
    return () => clearInterval(t);
  }, [putar, jeda]);
  return { putar, setPutar };
}

export function TombolPutar({ putar, setPutar, ulang, label = 'Putar' }: { putar: boolean; setPutar: (v: boolean) => void; ulang?: () => void; label?: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <motion.button whileTap={{ scale: 0.95 }} onClick={() => setPutar(!putar)} className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl bg-stone-900 px-3.5 text-[13px] font-bold text-permukaan">
        {putar ? <><Pause className="size-3.5" /> Jeda</> : <><Play className="size-3.5" /> {label}</>}
      </motion.button>
      {ulang && <button onClick={() => { setPutar(false); ulang(); }} className="grid size-9 place-items-center rounded-xl border border-stone-200 bg-permukaan text-stone-500 hover:text-stone-800" aria-label="Ulang"><RotateCcw className="size-3.5" /></button>}
    </div>
  );
}

export function Kartu({ judul, children, className }: { judul?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cx('rounded-2xl bg-permukaan p-3.5 ring-1 ring-stone-200/80', className)}>
      {judul && <div className="mb-2 text-[11.5px] font-bold uppercase tracking-wider text-stone-400">{judul}</div>}
      {children}
    </div>
  );
}

/** Kerangka panggung visual: area gambar besar + panel kontrol di samping. */
export function Tata({ gambar, panel, bawah }: { gambar: ReactNode; panel: ReactNode; bawah?: ReactNode }) {
  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-3 xl:flex-row">
      <div className="flex min-h-[300px] min-w-0 flex-1 flex-col gap-3">
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-arang-900">{gambar}</div>
        {bawah}
      </div>
      <div className="gulir-gelap flex min-w-0 flex-col gap-3 overflow-y-auto xl:w-[300px] xl:shrink-0">{panel}</div>
    </div>
  );
}

export const fmt = (v: number, d = 2) => (Math.abs(v) >= 1e6 ? (v / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt' : Math.abs(v) >= 1e4 ? Math.round(v).toLocaleString('id-ID') : v.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d }));
