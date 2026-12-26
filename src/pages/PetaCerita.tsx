/** Mode Cerita: peta misi per saga (jalur quest), filter tingkat kesulitan, bintang per misi. */
import { useMemo } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, Clock, Gamepad2, Puzzle, Star, Swords, Wrench, Lock } from 'lucide-react';
import { useAkses } from '../lib/isi';
import { useBelajar } from '../lib/belajar';
import { useSimpanLokal } from '../lib/hooks';
import { BAHASA, KESULITAN, KISAH, SAGA, bintang, poinMaks, type GayaKisah, type Kesulitan } from '../../shared/kurikulum/index.ts';
import { Segmen, cx, pegas, Konten } from '../components/ui';
import { IkonSaga, latarSaga } from '../components/IkonSaga';
import { tx } from '../lib/bahasa';

export const WARNA_KESULITAN: Record<Kesulitan, string> = {
  1: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  2: 'bg-sky-50 text-sky-700 border-sky-200',
  3: 'bg-amber-50 text-amber-800 border-amber-200',
  4: 'bg-rose-50 text-rose-700 border-rose-200',
};
export const GAYA: Record<GayaKisah, { label: string; ikon: typeof Puzzle }> = {
  lanjutkan: { label: 'Lanjutkan kode', ikon: Wrench },
  'teka-teki': { label: 'Teka-teki', ikon: Puzzle },
  game: { label: 'Game papan', ikon: Gamepad2 },
  debug: { label: 'Perbaiki bug', ikon: Swords },
};

export function LencanaKesulitan({ k, className }: { k: Kesulitan; className?: string }) {
  return <span className={cx('inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold', WARNA_KESULITAN[k], className)}>{tx(KESULITAN[k].nama)}</span>;
}

export function Bintang({ n, besar }: { n: number; besar?: boolean }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${n} dari 3 bintang`}>
      {[0, 1, 2].map((i) => (
        <motion.span key={i} initial={false} animate={{ scale: i < n ? [1, 1.25, 1] : 1 }} transition={{ delay: i * 0.08 }}>
          <Star className={cx(besar ? 'size-5' : 'size-3.5', i < n ? 'fill-amber-400 text-amber-400' : 'text-stone-300')} />
        </motion.span>
      ))}
    </span>
  );
}

export function PetaCerita() {
  const { progres } = useBelajar();
  const akses = useAkses();
  const [filter, setFilter] = useSimpanLokal<'semua' | Kesulitan>('tempa:cerita-filter', 'semua');
  const total = useMemo(() => {
    const dapat = KISAH.reduce((s, c) => s + bintang(progres.terbaik[c.id]?.s, poinMaks(c)), 0);
    return { dapat, maks: KISAH.length * 3, selesai: KISAH.filter((c) => (progres.terbaik[c.id]?.s ?? 0) >= poinMaks(c) * 0.5).length };
  }, [progres.terbaik]);

  return (
    <div>
      <div className="mb-6 grid gap-4 lg:grid-cols-[1fr_auto]">
        <div className="kartu relative overflow-hidden p-5">
          <div aria-hidden className="absolute -right-10 -top-14 size-48 rounded-full bg-aksen-100 blur-2xl" />
          <div className="relative flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-aksen-400 to-aksen-600 text-white shadow-aksen"><BookOpen className="size-6" /></span>
            <div>
              <h2 className="text-lg font-extrabold text-stone-900">{tx("Belajar lewat cerita & game")}</h2>
              <p className="mt-1 max-w-2xl text-sm text-stone-600">
                {KISAH.length}{" "}{tx("misi dalam")}{" "}{SAGA.length}{" "}{tx("saga. Mulai dari")}{" "}<b>Advanced-Easy</b>{" "}{tx("— cukup lengkapi beberapa baris kode di tengah cerita — lalu naik pelan-pelan sampai teka-teki")}{" "}<b>Very Hard</b>{tx(". Modul ini terpisah dari kurikulum bertier dan tidak memengaruhi Tempa Rating.")}{" "}</p>
            </div>
          </div>
        </div>
        <div className="kartu flex items-center gap-5 px-6 py-4">
          <div>
            <div className="text-xs font-semibold text-stone-400">{tx("Bintang terkumpul")}</div>
            <div className="mt-0.5 flex items-baseline gap-1.5"><Star className="size-5 self-center fill-amber-400 text-amber-400" /><span className="text-3xl font-extrabold text-stone-900 angka">{total.dapat}</span><span className="text-sm font-semibold text-stone-400">/ {total.maks}</span></div>
          </div>
          <div className="h-10 w-px bg-stone-200" />
          <div>
            <div className="text-xs font-semibold text-stone-400">{tx("Misi selesai")}</div>
            <div className="mt-0.5 text-3xl font-extrabold text-stone-900 angka">{total.selesai}<span className="text-sm font-semibold text-stone-400"> / {KISAH.length}</span></div>
          </div>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Segmen id="filter-kesulitan" nilai={filter} ubah={setFilter} opsi={[
          { nilai: 'semua' as const, label: tx("Semua tingkat"), jumlah: KISAH.length },
          ...([1, 2, 3, 4] as Kesulitan[]).map((k) => ({ nilai: k, label: tx(KESULITAN[k].nama), jumlah: KISAH.filter((c) => c.kesulitan === k).length })),
        ]} />
        <AnimatePresence mode="wait">
          {filter !== 'semua' && <motion.span key={filter} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="text-sm text-stone-500">{tx(KESULITAN[filter].sub)}</motion.span>}
        </AnimatePresence>
      </div>

      <motion.div layout className="grid gap-5 xl:grid-cols-2">
        {SAGA.map((saga, si) => {
          const misi = KISAH.filter((c) => c.cerita?.kisah === saga.id).sort((a, b) => a.cerita!.bab - b.cerita!.bab);
          const tampil = misi.filter((c) => filter === 'semua' || c.kesulitan === filter);
          if (!tampil.length) return null;
          const bDapat = misi.reduce((s, c) => s + bintang(progres.terbaik[c.id]?.s, poinMaks(c)), 0);
          const berikut = misi.find((c) => bintang(progres.terbaik[c.id]?.s, poinMaks(c)) === 0);
          return (
            <motion.section key={saga.id} layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...pegas, delay: si * 0.05 }} className="kartu overflow-hidden">
              <div className="relative overflow-hidden p-5 text-white" style={latarSaga(saga.id)}>
                <IkonSaga id={saga.id} mengambang className="pointer-events-none absolute -right-3 -top-3 size-28 opacity-90 sm:size-32" />
                <div className="relative flex items-center gap-3 pr-24">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-white/30 bg-white/15 p-1.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.35)] backdrop-blur-md"><IkonSaga id={saga.id} className="size-full" /></span>
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-extrabold"><Konten teks={saga.judul} /></h3>
                    <div className="text-xs font-semibold text-white/80">{tx("bersama")}{" "}{saga.tokoh} · {saga.peran}</div>
                  </div>
                </div>
                <p className="relative mt-3 pr-20 text-sm text-white/90"><Konten teks={saga.ringkas} /></p>
                <div className="relative mt-3 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25"><motion.div className="h-full rounded-full bg-white" initial={{ width: 0 }} animate={{ width: `${(bDapat / (misi.length * 3)) * 100}%` }} transition={pegas} /></div>
                  <span className="flex items-center gap-1 text-xs font-bold angka"><Star className="size-3.5 fill-white" />{bDapat}/{misi.length * 3}</span>
                </div>
              </div>
              <ol className="relative p-4">
                {tampil.map((c, i) => {
                  const b = bintang(progres.terbaik[c.id]?.s, poinMaks(c));
                  const G = GAYA[c.cerita!.gaya];
                  const rekom = berikut?.id === c.id;
                  return (
                    <li key={c.id} className="relative pl-12">
                      {i < tampil.length - 1 && <span aria-hidden className={cx('absolute left-[19px] top-10 h-[calc(100%-24px)] w-0.5 rounded-full', b ? 'bg-aksen-300' : 'bg-stone-200')} />}
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...pegas, delay: 0.1 + i * 0.04 }}
                        className={cx('absolute left-0 top-2 grid size-10 place-items-center rounded-full border-2 text-sm font-extrabold', b === 3 ? 'border-amber-300 bg-amber-50 text-amber-600' : b ? 'border-aksen-300 bg-aksen-50 text-aksen-700' : rekom ? 'border-aksen-500 bg-permukaan text-aksen-600' : 'border-stone-200 bg-permukaan text-stone-400')}>
                        {rekom && <motion.span aria-hidden className="absolute inset-0 rounded-full border-2 border-aksen-400" animate={{ scale: [1, 1.35], opacity: [0.8, 0] }} transition={{ duration: 1.6, repeat: Infinity }} />}
                        {c.cerita!.bab}
                      </motion.span>
                      <Link to={`/tantangan/${c.id}`}>
                        <motion.div whileHover={{ x: 4 }} whileTap={{ scale: 0.99 }} transition={pegas} className={cx('mb-2 rounded-2xl border p-3 transition-colors hover:bg-stone-50', rekom ? 'border-aksen-300' : 'border-transparent')}>
                          <div className="flex flex-wrap items-center gap-2">
                            <LencanaKesulitan k={c.kesulitan!} />
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500"><G.ikon className="size-3.5" />{G.label}</span>
                            <span className="text-[11px] font-semibold text-stone-400">{BAHASA[c.lang]} · <Clock className="inline size-3" /> {c.minutes}m</span>
                            {!akses.soal(c) && <Lock className="size-3.5 shrink-0 text-stone-500" aria-label={tx("Terkunci")} />}
                            {rekom && <span className="rounded-full bg-aksen-500 px-2 py-0.5 text-[10px] font-bold text-white">{tx("Berikutnya")}</span>}
                          </div>
                          <div className="mt-1 flex items-start gap-3"><span className="flex-1 font-bold leading-snug text-stone-800"><Konten teks={c.title} /></span><span className="pt-0.5"><Bintang n={b} /></span></div>
                        </motion.div>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </motion.section>
          );
        })}
      </motion.div>
    </div>
  );
}
