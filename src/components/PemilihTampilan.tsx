/** Tombol bilah atas untuk mengganti mode (terang/gelap/sistem) dan palet warna aksen. */
import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Monitor, Moon, Palette, Sun } from 'lucide-react';
import { DAFTAR_TEMA, aturTampilan, useTampilan, type ModeTampilan } from '../lib/tema';
import { Mengambang, cx, pegas } from './ui';
import { tx } from '../lib/bahasa';

const MODE: { id: ModeTampilan; label: string; ikon: typeof Sun }[] = [
  { id: 'terang', label: 'Terang', ikon: Sun },
  { id: 'gelap', label: 'Gelap', ikon: Moon },
  { id: 'sistem', label: 'Sistem', ikon: Monitor },
];

export function PemilihTampilan() {
  const t = useTampilan();
  const [buka, setBuka] = useState(false);
  const jangkar = useRef<HTMLButtonElement>(null);
  return (
    <>
      <motion.button ref={jangkar} whileTap={{ scale: 0.92 }} onClick={() => setBuka((v) => !v)} aria-label={tx("Tampilan & tema")} aria-expanded={buka}
        className="relative grid size-10 place-items-center rounded-full border border-stone-200 bg-permukaan text-stone-600 transition-colors hover:border-stone-300 hover:text-stone-900">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={t.gelap ? 'g' : 't'} initial={{ rotate: -90, scale: 0.4, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 90, scale: 0.4, opacity: 0 }} transition={pegas}>
            {t.gelap ? <Moon className="size-[18px]" /> : <Sun className="size-[18px]" />}
          </motion.span>
        </AnimatePresence>
        <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-permukaan bg-aksen-500" />
      </motion.button>
      <Mengambang jangkar={jangkar} buka={buka} tutup={() => setBuka(false)} lebar={330}>
        <PanelTampilan />
      </Mengambang>
    </>
  );
}

/** Isi pemilih — dipakai juga di halaman Pengaturan. */
export function PanelTampilan({ besar }: { besar?: boolean }) {
  const t = useTampilan();
  return (
    <div>
      <div className="mb-2 text-xs font-bold uppercase tracking-wider text-stone-400">Mode</div>
      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-stone-100 p-1">
        {MODE.map((m) => (
          <button key={m.id} onClick={() => aturTampilan({ mode: m.id })} className={cx('relative flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold transition-colors', t.mode === m.id ? 'text-stone-900' : 'text-stone-500 hover:text-stone-800')}>
            {t.mode === m.id && <motion.span layoutId={besar ? 'mode-besar' : 'mode-kecil'} transition={pegas} className="absolute inset-0 rounded-xl bg-permukaan shadow-sm" />}
            <m.ikon className="relative size-4" /><span className="relative">{tx(m.label)}</span>
          </button>
        ))}
      </div>
      <div className="mb-2 mt-5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-400"><Palette className="size-3.5" />{" "}{tx("Palet warna")}</div>
      <div className={cx('grid gap-2', besar ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2')}>
        {DAFTAR_TEMA.map((p) => {
          const aktif = t.tema === p.id;
          return (
            <motion.button key={p.id} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} transition={pegas} onClick={() => aturTampilan({ tema: p.id })}
              className={cx('relative flex items-center gap-3 overflow-hidden rounded-2xl border p-2.5 text-left', aktif ? 'border-aksen-400 bg-aksen-50' : 'border-stone-200 hover:border-stone-300')}>
              <span className="relative size-9 shrink-0 overflow-hidden rounded-xl" style={{ background: `linear-gradient(135deg, ${p.warna[0]}, ${p.warna[1]} 55%, ${p.warna[2]})` }}>
                {aktif && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={pegas} className="absolute inset-0 grid place-items-center text-white"><Check className="size-4" strokeWidth={3} /></motion.span>}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-stone-800">{p.nama}</span>
                <span className="block truncate text-[11px] text-stone-500">{p.kesan}</span>
              </span>
            </motion.button>
          );
        })}
      </div>
      <p className="mt-4 text-[11px] leading-relaxed text-stone-400">{tx("Tersimpan di perangkat ini. Mode \"Sistem\" mengikuti pengaturan terang/gelap sistem operasi secara otomatis.")}</p>
    </div>
  );
}
