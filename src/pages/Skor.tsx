import { Link } from 'react-router';
import { motion } from 'motion/react';
import { Award, CheckCircle2 } from 'lucide-react';
import { useBelajar } from '../lib/belajar';
import { BAHASA, BAHASA_KURIKULUM, DAFTAR_TIER, PER_ID, POIN, TIER } from '../../shared/kurikulum/index.ts';
import { ratingTempa, statistikBahasa, statistikTier } from '../../shared/progres.ts';
import { AngkaNaik, Bilah, JudulHalaman, LencanaTier, bertahap, cx, muncul, Konten } from '../components/ui';
import { fmt, waktu } from '../lib/format';
import { tx } from '../lib/bahasa';

export function Skor() {
  const { progres } = useBelajar();
  const riwayat = [...progres.percobaan].reverse();
  return (
    <motion.div variants={bertahap(0.06)} initial="hidden" animate="show">
      <JudulHalaman judul={tx("Skor & riwayat")} sub={<>{tx("Semua angka dihitung dari tes otomatis. Tempa Rating saat ini")}{" "}<b className="text-aksen-600"><AngkaNaik nilai={ratingTempa(progres)} /></b>.</>} />
      <div className="grid gap-5 lg:grid-cols-2">
        <motion.div variants={muncul} className="kartu p-6">
          <h2 className="mb-4 text-lg font-extrabold">{tx("Per bahasa")}</h2>
          <div className="space-y-4">
            {BAHASA_KURIKULUM.map((l) => {
              const s = statistikBahasa(progres, l);
              return (
                <div key={l}>
                  <div className="mb-1.5 flex items-center justify-between text-sm"><span className="font-bold text-stone-800">{BAHASA[l]} <span className="ml-1 text-xs font-semibold text-stone-400">{tx("Tier tercapai:")}{" "}{s.tierCapai || '—'}</span></span><span className="font-semibold text-stone-600 angka">{fmt(s.dapat)} / {fmt(s.maks)}</span></div>
                  <Bilah nilai={s.penguasaan} karat={s.penguasaan * (1 - s.kebugaran)} />
                  <div className="mt-1 text-xs text-stone-400">{tx("Kebugaran")}{" "}{s.kebugaran ? Math.round(s.kebugaran * 100) + '%' : '—'} · {Number.isFinite(s.hariLalu) ? `terakhir ${Math.floor(s.hariLalu)} hari lalu` : tx("belum pernah")}</div>
                </div>
              );
            })}
          </div>
        </motion.div>
        <motion.div variants={muncul} className="kartu p-6">
          <h2 className="mb-4 text-lg font-extrabold">{tx("Sertifikasi tier")}</h2>
          <div className="space-y-3">
            {DAFTAR_TIER.map((t, k) => {
              const s = statistikTier(progres, t);
              return (
                <motion.div key={t} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.05 }} className={cx('flex items-center gap-3 rounded-2xl border p-3', s.sertifikat ? 'border-aksen-300 bg-aksen-50' : 'border-stone-200')}>
                  <LencanaTier tier={t} />
                  <div className="min-w-0 flex-1"><div className="text-sm font-bold text-stone-800">{tx(TIER[t].nama)}</div><div className="mt-1"><Bilah nilai={s.rasio} tinggi="h-1.5" /></div></div>
                  <span className="w-12 text-right text-sm font-bold angka">{Math.round(s.rasio * 100)}%</span>
                  {s.sertifikat ? <Award className="size-5 text-aksen-500" /> : <span className="size-5" />}
                </motion.div>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-stone-500">{tx("Sertifikasi: ≥ 70% dari seluruh poin tier itu di semua bahasa.")}</p>
        </motion.div>
      </div>

      <motion.div variants={muncul} className="kartu mt-5 p-6">
        <h2 className="text-lg font-extrabold">{tx("Cara skor dihitung")}</h2>
        <ul className="mt-3 grid gap-2 text-sm text-stone-600 md:grid-cols-2">
          <li>{tx("• Poin dasar:")}{" "}{DAFTAR_TIER.map((t) => `T${t} ${POIN[t]}`).join(' · ')}.</li>
          <li>{tx("• Skor = poin × (rasio lulus)² × petunjuk (−15%/petunjuk, min 55%) × kualitas lint (−3%/catatan, maks −20%) × 30% bila solusi dibuka.")}</li>
          <li>{tx("• Penguasaan bahasa = Σ skor terbaik ÷ Σ poin maksimum. Tier tercapai = tier tertinggi yang semua di bawahnya ≥ 60%.")}</li>
          <li>{tx("• Kebugaran = 0,5^(hari sejak latihan ÷ 30), min 35%. Tempa Rating = Σ skor terbaik × kebugaran bahasanya.")}</li>
        </ul>
      </motion.div>

      <motion.div variants={muncul} className="kartu mt-5 overflow-hidden">
        <div className="flex items-baseline justify-between gap-3 px-6 pt-6">
          <h2 className="text-lg font-extrabold">{tx("Riwayat percobaan")}</h2>
          {riwayat.length > 0 && <span className="text-xs font-semibold text-stone-400">{riwayat.length}{" "}{tx("percobaan terakhir")}</span>}
        </div>
        {riwayat.length ? (
          <div className="relative mx-3 mb-3 mt-3 max-h-[420px] overflow-auto rounded-2xl border border-stone-100">
            <table className="w-full text-sm">
              <thead className="sticky top-0 z-10 bg-permukaan/95 backdrop-blur"><tr className="text-left text-xs text-stone-500 shadow-[0_1px_0_var(--color-stone-200)]"><th className="px-6 py-2 font-semibold">{tx("Waktu")}</th><th className="px-3 py-2 font-semibold">{tx("Tantangan")}</th><th className="px-3 py-2 text-right font-semibold">{tx("Tes")}</th><th className="px-6 py-2 text-right font-semibold">{tx("Skor")}</th></tr></thead>
              <tbody>
                {riwayat.map((a, k) => {
                  const c = PER_ID.get(a.id)!;
                  return (
                    <motion.tr key={`${a.id}${a.t}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(0.4, k * 0.02) }} className="border-t border-stone-100 first:border-t-0 hover:bg-aksen-50/40">
                      <td className="whitespace-nowrap px-6 py-2.5 text-stone-500">{waktu(a.t)}</td>
                      <td className="px-3 py-2.5"><Link to={c.mode === 'modul' ? `/modul/${c.id}` : `/tantangan/${c.id}`} className="font-semibold text-stone-800 hover:text-aksen-700"><Konten teks={c.title} /></Link> <span className="text-xs text-stone-400">{BAHASA[c.lang]}{c.mode === 'cerita' ? ' · Mode Cerita' : c.mode === 'modul' ? ' · Modul Belajar' : ''}</span></td>
                      <td className="px-3 py-2.5 text-right angka">{a.p === a.n ? <CheckCircle2 className="inline size-4 text-emerald-500" /> : `${a.p}/${a.n}`}</td>
                      <td className="px-6 py-2.5 text-right font-bold angka">{a.s}</td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : <p className="px-6 pb-6 pt-2 text-sm text-stone-500">{tx("Belum ada percobaan.")}{" "}<Link to="/peta" className="font-semibold text-aksen-600">{tx("Pilih tantangan pertama")}</Link>.</p>}
      </motion.div>
    </motion.div>
  );
}
