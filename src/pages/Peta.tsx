import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Clock } from 'lucide-react';
import { useBelajar } from '../lib/belajar';
import { BAHASA, DAFTAR_TIER, JALUR, POIN, TANTANGAN, TIER, poinMaks, type Bahasa, type Jalur } from '../../shared/kurikulum/index.ts';
import { penguasaanJalur } from '../../shared/progres.ts';
import { JudulHalaman, LencanaTier, Segmen, cx, pegas } from '../components/ui';

export function Peta() {
  const { progres } = useBelajar();
  const [bahasa, setBahasa] = useState<'semua' | Bahasa>('semua');
  const mulai = progres.penempatan?.mulai ?? 1;
  const jalurAda = useMemo(() => (Object.keys(JALUR) as Jalur[]).filter((j) => TANTANGAN.some((c) => c.track === j && (bahasa === 'semua' || c.lang === bahasa))), [bahasa]);
  return (
    <div>
      <JudulHalaman judul="Peta skill" sub={`${TANTANGAN.length} tantangan bertier dengan kasus industri. Hijau = dikuasai (≥ 90%), oranye = sebagian, garis putus-putus = rekomendasi tier awalmu (Tier ${mulai}).`} />
      <div className="mb-6">
        <Segmen id="peta-bahasa" nilai={bahasa} ubah={setBahasa} opsi={[{ nilai: 'semua', label: 'Semua bahasa' }, ...(Object.keys(BAHASA) as Bahasa[]).map((l) => ({ nilai: l, label: BAHASA[l], jumlah: TANTANGAN.filter((c) => c.lang === l).length }))]} />
      </div>
      <div className="hidden grid-cols-[12rem_repeat(5,minmax(0,1fr))] gap-3 pb-3 lg:grid">
        <div />
        {DAFTAR_TIER.map((t) => (
          <div key={t} className="rounded-2xl bg-white/60 px-3 py-2.5">
            <div className="flex items-center gap-2"><LencanaTier tier={t} /><span className="text-sm font-extrabold text-stone-800">{TIER[t].nama}</span></div>
            <div className="mt-0.5 text-[11px] text-stone-500">{TIER[t].sub} · {POIN[t]} poin</div>
          </div>
        ))}
      </div>
      <motion.div layout className="space-y-3">
        <AnimatePresence initial={false}>
          {jalurAda.map((j) => (
            <motion.div key={j} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={pegas}
              className="grid gap-3 rounded-3xl border border-stone-200/70 bg-white/70 p-3 lg:grid-cols-[12rem_repeat(5,minmax(0,1fr))]">
              <div className="px-2 py-1.5">
                <div className="font-extrabold text-stone-800">{JALUR[j]}</div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-100"><motion.div className="h-full rounded-full bg-bara-500" initial={{ width: 0 }} animate={{ width: `${penguasaanJalur(progres, j) * 100}%` }} transition={pegas} /></div>
                <div className="mt-1 text-xs text-stone-500">{Math.round(penguasaanJalur(progres, j) * 100)}% dikuasai</div>
              </div>
              {DAFTAR_TIER.map((t) => {
                const daftar = TANTANGAN.filter((c) => c.track === j && c.tier === t && (bahasa === 'semua' || c.lang === bahasa));
                return (
                  <div key={t} className={cx('space-y-2', !daftar.length && 'hidden lg:block')}>
                    {daftar.map((c) => {
                      const b = progres.terbaik[c.id];
                      const kuasai = b && b.s >= 0.9 * poinMaks(c);
                      return (
                        <Link key={c.id} to={`/tantangan/${c.id}`}>
                          <motion.div layout whileHover={{ y: -3, boxShadow: '0 14px 30px -14px rgb(41 24 12 / 0.3)' }} whileTap={{ scale: 0.98 }} transition={pegas}
                            className={cx('relative mb-2 overflow-hidden rounded-2xl border bg-white p-3', kuasai ? 'border-emerald-300' : b ? 'border-bara-300' : 'border-stone-200', !b && c.tier === mulai && 'outline-2 outline-dashed outline-offset-1 outline-bara-400')}>
                            {b && <motion.span className={cx('absolute inset-y-0 left-0 w-1', kuasai ? 'bg-emerald-500' : 'bg-bara-500')} layoutId={undefined} />}
                            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-stone-400">
                              <span>{BAHASA[c.lang]} · <span className="lg:hidden">T{c.tier} · </span>{c.lang === 'javascript' && c.sim ? 'simulasi' : 'from scratch'}</span>
                              {kuasai ? <CheckCircle2 className="size-3.5 text-emerald-500" /> : <span className="flex items-center gap-1"><Clock className="size-3" />{c.minutes}m</span>}
                            </div>
                            <div className="mt-1 text-[13px] font-bold leading-snug text-stone-800">{c.title}</div>
                            {b && <div className="mt-1.5 text-[11px] font-semibold text-stone-500 angka">{b.s}/{poinMaks(c)} poin</div>}
                          </motion.div>
                        </Link>
                      );
                    })}
                  </div>
                );
              })}
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
