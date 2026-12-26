/** Halaman Akademi: daftar kursus bercerita & peta bab/pelajaran dengan progres. */
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { ArrowRight, BookOpenCheck, CheckCircle2, ClipboardCheck, Clock, Sparkles, Lock } from 'lucide-react';
import { useAkses } from '../lib/isi';
import { useBelajar } from '../lib/belajar';
import { JENIS_SOAL, bacaSkorUji } from '../lib/uji';
import { KURSUS, pelajaranKursus, type Kursus, type Pelajaran } from '../../shared/akademi/index.ts';
import type { Progres } from '../../shared/progres.ts';
import { JudulHalaman, bertahap, cx, muncul, pegas, Konten } from '../components/ui';
import { AvatarPemeran, KonteksPemeran, PEMERAN } from '../akademi/umum';
import { tx } from '../lib/bahasa';

export const statusPelajaran = (p: Progres, l: Pelajaran) => {
  const x = p.akademi[l.id];
  return { selesai: !!x?.s, langkah: x?.l ?? 0, total: l.langkah.length };
};
export function lanjutanKursus(p: Progres, k: Kursus) {
  const semua = pelajaranKursus(k);
  return semua.find((l) => !p.akademi[l.id]?.s) ?? semua[0];
}

export function Akademi() {
  const { progres } = useBelajar();
  return (
    <div>
      <JudulHalaman judul={tx("Akademi")} sub={tx("Kursus bercerita dan interaktif untuk mempelajari konsep baru dari nol: lihat kode bekerja langkah demi langkah, lalu praktik langsung.")} />
      {KURSUS.map((k) => <KartuKursus key={k.id} k={k} progres={progres} />)}
    </div>
  );
}

function KartuKursus({ k, progres }: { k: Kursus; progres: Progres }) {
  const akses = useAkses();
  const semua = pelajaranKursus(k);
  const selesai = semua.filter((l) => progres.akademi[l.id]?.s).length;
  const menit = semua.reduce((s, l) => s + l.menit, 0);
  const lanjut = lanjutanKursus(progres, k);
  const mulai = !semua.some((l) => progres.akademi[l.id]?.l);
  let nomor = 0;
  return (
    <motion.div variants={bertahap(0.06)} initial="hidden" animate="show" className="mb-10">
      <motion.div variants={muncul} className="permukaan-gelap relative overflow-hidden rounded-[30px] bg-arang-900 p-7 text-white shadow-melayang sm:p-9">
        <motion.div className="absolute -right-24 -top-24 size-80 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--a-500)_55%,transparent),transparent)]" animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 6, repeat: Infinity }} />
        <GrafHias />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-aksen-200"><Sparkles className="size-3.5" />{" "}{tx("Kursus baru")}</span>
          <h2 className="mt-3 font-judul text-[32px] font-extrabold leading-tight tracking-tight sm:text-[40px]"><Konten teks={k.judul} /></h2>
          <p className="mt-1 text-[15px] font-semibold text-aksen-200"><Konten teks={k.sub} /></p>
          <p className="mt-4 text-[15px] leading-relaxed text-stone-300">{k.deskripsi}</p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-stone-200">
            {[`${semua.filter((l) => !l.uji).length} pelajaran`, `${semua.filter((l) => l.uji).length} uji bab`, `${k.bab.length} bab`, `±${Math.round(menit / 60)} jam`, ...[['latihan', tx("latihan kode")], ['walkthrough', 'walkthrough'], ['visual', tx("visual interaktif")], ['bedah', tx("bedah kode")]].map(([j, n]) => [semua.reduce((s, l) => s + l.langkah.filter((x) => x.jenis === j).length, 0), n] as const).filter(([c]) => c > 0).map(([c, n]) => `${c} ${n}`)].map((t) => <span key={t} className="rounded-full border border-white/20 px-2.5 py-0.5">{t}</span>)}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <Link to={`/akademi/${lanjut.id}`}>
              <motion.span whileHover={{ x: 4 }} whileTap={{ scale: 0.96 }} transition={pegas} className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-b from-aksen-400 to-aksen-600 px-6 font-bold shadow-aksen">
                {mulai ? tx("Mulai belajar") : selesai === semua.length ? tx("Ulangi dari awal") : `Lanjutkan: ${lanjut.judul}`} <ArrowRight className="size-4" />
              </motion.span>
            </Link>
            {k.jelajah && (
              <Link to={k.jelajah.ke}>
                <motion.span whileHover={{ x: 4 }} whileTap={{ scale: 0.96 }} transition={pegas} className="inline-flex h-12 items-center gap-2 rounded-xl bg-white/10 px-5 font-bold ring-1 ring-white/25"><Konten teks={k.jelajah.judul} /> <ArrowRight className="size-4" /></motion.span>
              </Link>
            )}
            <div className="min-w-48 flex-1">
              <div className="mb-1.5 flex justify-between text-xs font-semibold text-stone-300"><span>{tx("Progres kursus")}</span><span className="angka">{selesai}/{semua.length}</span></div>
              <div className="h-2.5 overflow-hidden rounded-full bg-white/15"><motion.div className="h-full rounded-full bg-gradient-to-r from-aksen-300 to-aksen-500" initial={{ width: 0 }} animate={{ width: `${(selesai / semua.length) * 100}%` }} transition={{ duration: 0.9 }} /></div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div variants={muncul} className="mt-5 grid grid-cols-1 gap-3 min-[480px]:grid-cols-3">
        {(['ratna', 'dika', 'kamu'] as const).map((s) => (
          <div key={s} className="flex min-w-0 items-center gap-3 rounded-2xl bg-permukaan p-3 shadow-lembut ring-1 ring-stone-200/70 min-[480px]:flex-col min-[480px]:text-center lg:flex-row lg:text-left">
            <KonteksPemeran.Provider value={k.pemeran}><AvatarPemeran siapa={s} className="size-12 sm:size-14" /></KonteksPemeran.Provider>
            <div className="min-w-0"><div className="truncate text-sm font-bold text-stone-800">{k.pemeran[s]?.nama ?? PEMERAN[s].nama}</div><div className="text-xs text-stone-500">{k.pemeran[s]?.peran ?? PEMERAN[s].peran}</div></div>
          </div>
        ))}
      </motion.div>

      <div className="mt-8 space-y-8">
        {k.bab.map((b, bi) => (
          <motion.section key={bi} variants={muncul}>
            <div className="mb-3 flex items-baseline gap-3">
              <span className="font-judul text-sm font-extrabold uppercase tracking-wider text-aksen-600">{tx("Bab")}{" "}{bi + 1}</span>
              <h3 className="text-xl font-extrabold text-stone-900"><Konten teks={b.judul} /></h3>
              <span className="hidden text-sm text-stone-500 sm:inline">· {b.sub}</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {b.pelajaran.map((l) => {
                if (!l.uji) nomor++;
                const st = statusPelajaran(progres, l);
                const skorUji = l.uji ? bacaSkorUji(l.id) : null;
                const jumlahSoal = l.langkah.filter((x) => JENIS_SOAL.has(x.jenis)).length;
                const berikut = l.id === lanjut.id && !st.selesai;
                return (
                  <Link key={l.id} to={`/akademi/${l.id}`}>
                    <motion.div whileHover={{ y: -4, boxShadow: '0 18px 40px -18px rgb(41 24 12 / 0.35)' }} whileTap={{ scale: 0.98 }} transition={pegas}
                      className={cx('relative h-full overflow-hidden rounded-3xl border p-5', l.uji ? 'border-dashed bg-gradient-to-br from-amber-50 to-permukaan' : 'bg-permukaan', st.selesai ? 'border-emerald-300' : berikut ? 'border-aksen-400 ring-2 ring-aksen-200' : l.uji ? 'border-amber-300' : 'border-stone-200/80')}>
                      <div className="flex items-start gap-3.5">
                        <span className={cx('grid size-11 shrink-0 place-items-center rounded-2xl font-judul text-lg font-extrabold', st.selesai ? 'bg-emerald-500 text-white' : berikut ? 'bg-aksen-600 text-white' : 'bg-stone-100 text-stone-500')}>
                          {st.selesai ? <CheckCircle2 className="size-5" /> : l.uji ? <ClipboardCheck className="size-5" /> : nomor}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start gap-2 font-bold leading-snug text-stone-900"><Konten teks={l.judul} />{!akses.pelajaran(l.id) && <Lock className="size-3.5 shrink-0 text-stone-500" aria-label={tx("Terkunci")} />}</div>
                          <p className="mt-1 line-clamp-2 text-[13px] text-stone-500"><Konten teks={l.ringkas} /></p>
                        </div>
                      </div>
                      <div className="mt-4 flex items-center gap-3 text-[11px] font-semibold text-stone-400">
                        <span className="flex items-center gap-1"><Clock className="size-3" />{l.menit}{" "}{tx("mnt")}</span>
                        <span className="flex items-center gap-1"><BookOpenCheck className="size-3" />{l.uji ? `${jumlahSoal} soal` : `${l.langkah.length} langkah`}</span>
                        {skorUji && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-800 angka">{tx("Skor")}{" "}{skorUji.skor}/{skorUji.total}</span>}
                        {berikut && <span className="ml-auto rounded-full bg-aksen-100 px-2 py-0.5 text-aksen-700">{tx("Berikutnya")}</span>}
                        {st.selesai && <span className="ml-auto rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-700">{tx("Selesai")}</span>}
                      </div>
                      {!st.selesai && st.langkah > 0 && <div className="absolute inset-x-0 bottom-0 h-1 bg-stone-100"><div className="h-full bg-aksen-500" style={{ width: `${(st.langkah / st.total) * 100}%` }} /></div>}
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          </motion.section>
        ))}
      </div>
    </motion.div>
  );
}

/** Hiasan graf kecil yang berdenyut di kartu kursus. */
function GrafHias() {
  const simpul = [[70, 40], [160, 90], [60, 150], [230, 30], [250, 140], [150, 190]];
  const sisi = [[0, 1], [1, 2], [1, 3], [1, 4], [4, 5], [2, 5], [3, 4]];
  return (
    <svg viewBox="0 0 300 220" className="pointer-events-none absolute -right-4 bottom-0 hidden h-64 opacity-60 md:block">
      {sisi.map(([a, b], i) => (
        <motion.line key={i} x1={simpul[a][0]} y1={simpul[a][1]} x2={simpul[b][0]} y2={simpul[b][1]} stroke="var(--a-400)" strokeWidth="1.6"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.3 + i * 0.12, duration: 0.6 }} />
      ))}
      {simpul.map(([x, y], i) => (
        <motion.circle key={i} cx={x} cy={y} r={i === 1 ? 13 : 9} fill={i === 1 ? 'var(--a-500)' : 'var(--a-300)'}
          initial={{ scale: 0 }} animate={{ scale: [1, 1.18, 1] }} transition={{ delay: i * 0.1, duration: 2.4, repeat: Infinity, repeatDelay: i * 0.3 }} />
      ))}
    </svg>
  );
}
