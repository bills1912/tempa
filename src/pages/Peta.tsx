import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, CheckCircle2, Clock, Layers, Lock } from 'lucide-react';
import { useAkses } from '../lib/isi';
import { useBelajar } from '../lib/belajar';
import { BAHASA, BAHASA_KURIKULUM, DAFTAR_TIER, JALUR, POIN, TANTANGAN, TIER, poinMaks, type Bahasa, type Jalur } from '../../shared/kurikulum/index.ts';
import { penguasaanJalur } from '../../shared/progres.ts';
import { JudulHalaman, LencanaTier, Segmen, cx, pegas, Konten } from '../components/ui';
import { PetaCerita } from './PetaCerita';
import { KISAH } from '../../shared/kurikulum/index.ts';
import { tx } from '../lib/bahasa';

export function Peta() {
  const [param, setParam] = useSearchParams();
  const mode = param.get('mode') === 'cerita' ? 'cerita' : 'tier';
  const ganti = (m: 'tier' | 'cerita') => setParam(m === 'cerita' ? { mode: 'cerita' } : {}, { replace: true });
  return (
    <div>
      <JudulHalaman judul={tx("Peta skill")} sub={mode === 'tier'
        ? `${TANTANGAN.length} tantangan bertier dengan kasus industri.`
        : `Mode Cerita: ${KISAH.length} misi bergaya game dan soal cerita, dari Advanced-Easy sampai Very Hard.`} />
      <div className="mb-6 inline-flex gap-1 rounded-2xl border border-stone-200 bg-permukaan p-1.5 shadow-lembut">
        {([['tier', tx("Kurikulum bertier"), Layers, TANTANGAN.length], ['cerita', tx("Mode Cerita"), BookOpen, KISAH.length]] as const).map(([id, label, Ikon, n]) => (
          <button key={id} onClick={() => ganti(id)} className={cx('relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors', mode === id ? 'text-white' : 'text-stone-600 hover:text-stone-900')}>
            {mode === id && <motion.span layoutId="peta-mode" transition={pegas} className="absolute inset-0 rounded-xl bg-gradient-to-b from-aksen-500 to-aksen-600 shadow-aksen" />}
            <Ikon className="relative size-4" /><span className="relative">{label}</span>
            <span className={cx('relative rounded-md px-1.5 text-[11px] angka', mode === id ? 'bg-white/20' : 'bg-stone-100 text-stone-500')}>{n}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={mode} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
          {mode === 'tier' ? <PetaTier /> : <PetaCerita />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function PetaTier() {
  const { progres } = useBelajar();
  const akses = useAkses();
  const [bahasa, setBahasa] = useState<'semua' | Bahasa>('semua');
  const mulai = progres.penempatan?.mulai ?? 1;
  const jalurAda = useMemo(() => (Object.keys(JALUR) as Jalur[]).filter((j) => TANTANGAN.some((c) => c.track === j && (bahasa === 'semua' || c.lang === bahasa))), [bahasa]);
  return (
    <div>
      <p className="mb-4 text-sm text-stone-500">{tx("Hijau = dikuasai (≥ 90%), berwarna = sebagian, garis putus-putus = rekomendasi tier awalmu (Tier")}{" "}{mulai}).</p>
      <div className="mb-6">
        <Segmen id="peta-bahasa" nilai={bahasa} ubah={setBahasa} opsi={[{ nilai: 'semua', label: tx("Semua bahasa") }, ...BAHASA_KURIKULUM.map((l) => ({ nilai: l, label: BAHASA[l], jumlah: TANTANGAN.filter((c) => c.lang === l).length }))]} />
      </div>
      <div className="hidden grid-cols-[12rem_repeat(5,minmax(0,1fr))] gap-3 pb-3 lg:grid">
        <div />
        {DAFTAR_TIER.map((t) => (
          <div key={t} className="rounded-2xl bg-permukaan/60 px-3 py-2.5">
            <div className="flex items-center gap-2"><LencanaTier tier={t} /><span className="text-sm font-extrabold text-stone-800">{tx(TIER[t].nama)}</span></div>
            <div className="mt-0.5 text-[11px] text-stone-500">{TIER[t].sub} · {POIN[t]}{" "}{tx("poin")}</div>
          </div>
        ))}
      </div>
      <motion.div layout className="space-y-3">
        <AnimatePresence initial={false}>
          {jalurAda.map((j) => (
            <motion.div key={j} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={pegas}
              className="grid gap-3 rounded-3xl border border-stone-200/70 bg-permukaan/70 p-3 lg:grid-cols-[12rem_repeat(5,minmax(0,1fr))]">
              <div className="px-2 py-1.5">
                <div className="font-extrabold text-stone-800">{tx(JALUR[j])}</div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-100"><motion.div className="h-full rounded-full bg-aksen-500" initial={{ width: 0 }} animate={{ width: `${penguasaanJalur(progres, j) * 100}%` }} transition={pegas} /></div>
                <div className="mt-1 text-xs text-stone-500">{Math.round(penguasaanJalur(progres, j) * 100)}{tx("% dikuasai")}</div>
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
                            className={cx('relative mb-2 overflow-hidden rounded-2xl border bg-permukaan p-3', kuasai ? 'border-emerald-300' : b ? 'border-aksen-300' : 'border-stone-200', !b && c.tier === mulai && 'outline-2 outline-dashed outline-offset-1 outline-aksen-400')}>
                            {b && <motion.span className={cx('absolute inset-y-0 left-0 w-1', kuasai ? 'bg-emerald-500' : 'bg-aksen-500')} layoutId={undefined} />}
                            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-stone-400">
                              <span>{BAHASA[c.lang]} · <span className="lg:hidden">T{c.tier} · </span>{c.lang === 'javascript' && c.sim ? 'simulasi' : 'from scratch'}</span>
                              {!akses.soal(c) ? <Lock className="size-3.5 text-stone-500" aria-label={tx("Terkunci")} /> : kuasai ? <CheckCircle2 className="size-3.5 text-emerald-500" /> : <span className="flex items-center gap-1"><Clock className="size-3" />{c.minutes}m</span>}
                            </div>
                            <div className="mt-1 text-[13px] font-bold leading-snug text-stone-800"><Konten teks={c.title} /></div>
                            {b && <div className="mt-1.5 text-[11px] font-semibold text-stone-500 angka">{b.s}/{poinMaks(c)}{" "}{tx("poin")}</div>}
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
