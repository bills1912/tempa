import { NAMA_VARIAN } from '../../shared/paket.ts';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { ArrowRight, CalendarCheck, Flame, GraduationCap, Medal, Target, Timer } from 'lucide-react';
import { KURSUS, pelajaranKursus } from '../../shared/akademi/index.ts';
import { useBelajar } from '../lib/belajar';
import { BAHASA, BAHASA_KURIKULUM, JALUR, TANTANGAN, TIER, poinMaks } from '../../shared/kurikulum/index.ts';
import { MODUL_PER_BAHASA } from '../../shared/modul/index.ts';
import { hariBeruntun, latihanTuntas, menitMingguIni, ratingTempa, rekomendasi, statistikBahasa, sudahDikuasai } from '../../shared/progres.ts';
import { AngkaNaik, Bilah, Kartu, LencanaTier, bertahap, muncul, pegas, Konten } from '../components/ui';
import { KalenderAktivitas, TanggaTier } from '../components/Visual';
import type { Pengguna } from '../lib/types';
import { pilih, tx } from '../lib/bahasa';
import { useSaya } from '../lib/hooks';

export function Beranda({ pengguna }: { pengguna: Pengguna }) {
  const info = useSaya().data;
  const { progres } = useBelajar();
  const rek = rekomendasi(progres, 4);
  const modul1 = MODUL_PER_BAHASA('python').flatMap((m) => m.pelajaran);
  const pemula = !progres.penempatan && !Object.keys(progres.terbaik).some((id) => TANTANGAN.some((c) => c.id === id));
  const lanjut = (pemula && modul1.find((c) => { const t = progres.terbaik[c.id]; return !t || t.p < t.n; })) || rek[0];
  const rating = ratingTempa(progres);
  const stat = [
    { ikon: Flame, nilai: hariBeruntun(progres), label: tx("hari beruntun") },
    { ikon: Timer, nilai: menitMingguIni(progres), label: tx("menit ngoding · 7 hari") },
    { ikon: Target, nilai: TANTANGAN.filter((c) => sudahDikuasai(progres, c)).length, label: tx("tantangan dikuasai") },
    { ikon: Medal, nilai: latihanTuntas(progres), label: tx("latihan modul tuntas") },
  ];
  const jam = new Date().getHours();
  const pro = pengguna.langganan_sampai ?? 0, reg = pengguna.reguler_sampai ?? 0, sampai = Math.max(pro, reg), namaHabis = pilih(...NAMA_VARIAN[pro >= reg ? 'pro' : 'reguler']), selisih = Math.ceil((sampai - Date.now()) / 864e5);
  const sisaPro = info?.jual?.mode === 'buka' && sampai && selisih <= 7 && selisih > -14 ? selisih : null;
  const sapa = jam < 11 ? tx("Selamat pagi") : jam < 15 ? tx("Selamat siang") : jam < 19 ? tx("Selamat sore") : tx("Selamat malam");

  return (
    <motion.div variants={bertahap(0.07)} initial="hidden" animate="show">
      <motion.p variants={muncul} className="text-sm font-semibold text-aksen-600">{sapa}, {pengguna.nama.split(' ')[0]} 👋</motion.p>
      {info?.punyaKode === false && !pengguna.lewat && <Link translate="no" to="/pengaturan" className="mt-3 flex min-h-11 items-center rounded-2xl border border-stone-200 bg-permukaan px-4 py-2 text-sm font-semibold text-stone-700">{pilih('Buat kode pemulihan supaya kamu bisa mengganti kata sandi sendiri saat lupa.', 'Create a recovery code so you can change your password yourself if you forget it.')}</Link>}
      {sisaPro !== null && <Link translate="no" to="/langganan" className="mt-3 flex min-h-11 items-center rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-950">{sisaPro > 0 ? pilih(`Paket ${namaHabis} habis ${sisaPro} hari lagi. Perpanjang supaya materi tetap terbuka.`, `Your ${namaHabis} plan ends in ${sisaPro} days. Extend it to keep the lessons open.`) : pilih(`Paket ${namaHabis} sudah habis. Progresmu tetap tersimpan.`, `Your ${namaHabis} plan has ended. Your progress is still saved.`)}</Link>}
      <div className="mt-3 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <motion.div variants={muncul} whileHover={{ y: -3 }} transition={pegas} className="permukaan-gelap relative overflow-hidden rounded-[28px] bg-arang-900 p-7 text-white shadow-melayang">
          <motion.div className="absolute -right-16 -top-16 size-64 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--a-500)_55%,transparent),transparent)]" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 5, repeat: Infinity }} />
          <span className="relative text-sm font-semibold text-stone-300">{progres.percobaan.length ? tx("Lanjutkan dari sini") : tx("Mulai dari sini")}</span>
          {lanjut ? (
            <div className="relative">
              <h1 className="mt-2 text-[30px] font-extrabold leading-tight tracking-tight sm:text-[34px]">{lanjut.title}</h1>
              <div className="mt-3 flex flex-wrap gap-2">
                {[BAHASA[lanjut.lang], JALUR[lanjut.track], lanjut.mode === 'modul' ? `Level ${lanjut.tier}` : `Tier ${lanjut.tier} · ${tx(TIER[lanjut.tier].nama)}`, `±${lanjut.minutes} ${tx("menit")}`].map((t) => <span key={t} className="rounded-full border border-white/20 px-2.5 py-0.5 text-xs font-semibold text-stone-200">{t}</span>)}
              </div>
              <p className="mt-4 max-w-xl text-[15px] text-stone-300">{lanjut.kasus}</p>
              <Link to={`/${lanjut.mode === 'modul' ? 'modul' : 'tantangan'}/${lanjut.id}`}>
                <motion.span whileHover={{ x: 4 }} whileTap={{ scale: 0.96 }} transition={pegas} className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-b from-aksen-400 to-aksen-600 px-6 font-bold shadow-aksen">
                  {lanjut.mode === 'modul' ? tx("Buka pelajaran") : tx("Buka tantangan")} <ArrowRight className="size-4" />
                </motion.span>
              </Link>
            </div>
          ) : <h1 className="relative mt-2 text-3xl font-extrabold">{tx("Semua tantangan sudah dikuasai 🔥")}</h1>}
        </motion.div>

        <motion.div variants={muncul} className="kartu p-6">
          <div className="flex items-end gap-4">
            <div className="text-[64px] font-extrabold leading-none tracking-tight text-aksen-600"><AngkaNaik nilai={rating} /></div>
            <div className="pb-1.5"><div className="font-bold text-stone-800">Tempa Rating</div><div className="text-xs text-stone-500">{tx("Skor terbaik × kebugaran per bahasa — turun pelan bila jarang latihan.")}</div></div>
          </div>
          <div className="mt-6"><TanggaTier progres={progres} /></div>
        </motion.div>
      </div>

      <motion.div variants={muncul} className="mt-5">
        {KURSUS.map((k) => {
          const semua = pelajaranKursus(k);
          const beres = semua.filter((l) => progres.akademi[l.id]?.s).length;
          const lanjutL = semua.find((l) => !progres.akademi[l.id]?.s) ?? semua[0];
          return (
            <Link key={k.id} to={`/akademi/${lanjutL.id}`}>
              <motion.div whileHover={{ y: -3 }} transition={pegas} className="kartu flex flex-wrap items-center gap-4 p-5">
                <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-aksen-500 to-violet-600 text-white shadow-aksen"><GraduationCap className="size-6" /></span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-aksen-600">{tx("Akademi · kursus interaktif")}</div>
                  <div className="font-extrabold text-stone-900"><Konten teks={k.judul} /></div>
                  <div className="text-sm text-stone-500">{beres ? `${beres}/${semua.length} pelajaran selesai · berikutnya: ${lanjutL.judul}` : k.sub}</div>
                </div>
                <span className="inline-flex h-10 items-center gap-2 rounded-xl bg-stone-900 px-4 text-sm font-bold text-permukaan">{beres ? tx("Lanjutkan") : tx("Mulai")} <ArrowRight className="size-4" /></span>
              </motion.div>
            </Link>
          );
        })}
      </motion.div>

      <motion.div variants={bertahap(0.06)} className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stat.map((s) => (
          <motion.div key={s.label} variants={muncul}>
            <Kartu angkat className="flex items-center gap-4 p-5">
              <motion.span whileHover={{ rotate: -12, scale: 1.1 }} className="grid size-12 place-items-center rounded-2xl bg-aksen-50 text-aksen-600"><s.ikon className="size-6" /></motion.span>
              <div><div className="text-2xl font-extrabold text-stone-900"><AngkaNaik nilai={s.nilai} /></div><div className="text-xs font-medium text-stone-500">{s.label}</div></div>
            </Kartu>
          </motion.div>
        ))}
      </motion.div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <motion.div variants={muncul} className="kartu p-6">
          <h2 className="text-lg font-extrabold text-stone-900">{tx("Penguasaan per bahasa")}</h2>
          <p className="mt-0.5 text-xs text-stone-500">{tx("Arsiran = bagian yang \"berkarat\" karena lama tidak latihan (kebugaran meluruh setengah tiap 30 hari).")}</p>
          <div className="mt-5 space-y-4">
            {BAHASA_KURIKULUM.map((l) => {
              const s = statistikBahasa(progres, l);
              return (
                <div key={l} className="grid grid-cols-[7rem_1fr_3rem] items-center gap-3 text-sm">
                  <span className="font-semibold text-stone-700">{BAHASA[l]} <span className="text-xs font-medium text-stone-400">{s.tierCapai ? `T${s.tierCapai}` : '—'}</span></span>
                  <Bilah nilai={s.penguasaan} karat={s.penguasaan * (1 - s.kebugaran)} />
                  <span className="text-right font-bold text-stone-700 angka">{Math.round(s.penguasaan * 100)}%</span>
                </div>
              );
            })}
          </div>
          <h3 className="mt-7 flex items-center gap-2 text-sm font-bold text-stone-700"><CalendarCheck className="size-4 text-aksen-500" />{" "}{tx("Aktivitas 18 minggu")}</h3>
          <div className="mt-3"><KalenderAktivitas progres={progres} /></div>
        </motion.div>

        <motion.div variants={muncul} className="kartu p-6">
          <h2 className="text-lg font-extrabold text-stone-900">{tx("Berikutnya")}</h2>
          <p className="mt-0.5 text-xs text-stone-500">
            {progres.penempatan ? <>{tx("Rekomendasi tes penempatan: mulai dari")}{" "}<b>Tier {progres.penempatan.mulai} · {tx(TIER[progres.penempatan.mulai as 1].nama)}</b>.</> : <>{tx("Belum tahu mulai dari mana?")}{" "}<Link to="/penempatan" className="font-semibold text-aksen-600 underline">{tx("Ikuti tes penempatan")}</Link>{" "}{tx("(±8 menit).")}</>}
          </p>
          <motion.ul variants={bertahap(0.06)} className="mt-4 space-y-2.5">
            {rek.map((c) => (
              <motion.li key={c.id} variants={muncul}>
                <Link to={`/tantangan/${c.id}`}>
                  <motion.div whileHover={{ x: 4 }} transition={pegas} className="flex items-center gap-3 rounded-2xl border border-stone-200/80 p-3.5 transition-colors hover:bg-aksen-50">
                    <LencanaTier tier={c.tier} />
                    <div className="min-w-0 flex-1"><div className="truncate text-sm font-bold text-stone-800"><Konten teks={c.title} /></div><div className="text-xs text-stone-500">{BAHASA[c.lang]} · {tx(JALUR[c.track])}</div></div>
                    <span className="text-xs font-semibold text-stone-500 angka">{progres.terbaik[c.id] ? `${progres.terbaik[c.id]!.s}/${poinMaks(c)}` : `${poinMaks(c)} poin`}</span>
                    <ArrowRight className="size-4 text-stone-300" />
                  </motion.div>
                </Link>
              </motion.li>
            ))}
          </motion.ul>
          <div className="mt-5 flex items-center gap-4 rounded-2xl bg-kanvas p-3">
            <img src="/img/hero-canva.png" width={198} height={112} alt={tx("Ilustrasi bengkel tempa: palu, kode, mobil di lintasan, jaringan neural")} className="w-[132px] rounded-xl sm:w-[160px]" />
            <p className="text-xs text-stone-500"><b className="text-stone-700">{tx("Cara pakai:")}</b>{" "}{tx("kerjakan tanpa AI dulu, jalankan tes, lalu bandingkan dengan solusi referensi. Petunjuk −15% skor; membuka solusi memotong skor menjadi 30%.")}</p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
