/** Modul Belajar: materi + latihan bertes per bahasa, berjenjang Pemula sampai Industri. */
import { useMemo, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Award, BookOpen, CheckCircle2, ChevronDown, Circle, Clock, Hammer, ScrollText, Trophy, Lock } from 'lucide-react';
import { ATURAN, ATURAN_RUST } from '../../shared/modul/pep8.ts';
import { UjianModul, skorUjian } from '../components/UjianModul';
import { KartuAturan } from '../components/Materi';
import { useBelajar } from '../lib/belajar';
import { BAHASA, type Bahasa, type Tantangan } from '../../shared/kurikulum/index.ts';
import { LEVEL, MODUL_PER_BAHASA, POIN_MODUL, ringkasLevel, type Level, type Modul as DataModul } from '../../shared/modul/index.ts';
import type { Progres } from '../../shared/progres.ts';
import { JudulHalaman, Tombol, bertahap, cx, muncul, pegas, Konten } from '../components/ui';
import { LogoBahasa } from '../components/LogoBahasa';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { pilih, tx } from '../lib/bahasa';
import { MINIMAL_BENAR, UJIAN, UJIAN_BAHASA, type BahasaUjian } from '../../shared/ujian.ts';
import type { SertifikatSaya } from '../../shared/sertifikat.ts';
import { useAkses } from '../lib/isi';

const URUT_BAHASA: Bahasa[] = ['python', 'rust', 'javascript', 'r', 'sql', 'sparql'];
const JUDUL: Partial<Record<Bahasa, { judul: string; isi: string }>> = {
  python: { judul: 'Python untuk Data Science', isi: 'EDA, machine learning, deep learning, kode produksi' },
  rust: { judul: 'Rust dari Nol', isi: 'dasar, ownership, tipe & trait, koleksi, konkurensi, lalu penerapan data & web' },
};
const LEVELS: Level[] = [1, 2, 3, 4, 5];

const selesai = (p: Progres, c: Tantangan) => { const t = p.terbaik[c.id]; return !!t && t.n > 0 && t.p === t.n; };

export function Modul() {
  const { progres } = useBelajar();
  const [cari, setCari] = useSearchParams();
  const bahasa = (URUT_BAHASA.includes(cari.get('bahasa') as Bahasa) ? cari.get('bahasa') : 'python') as Bahasa;
  const levelDipilih = Number(cari.get('level')) as Level | 0;
  const atur = (kunci: string, nilai: string | null) => {
    const baru = new URLSearchParams(cari);
    if (nilai === null) baru.delete(kunci); else baru.set(kunci, nilai);
    if (kunci === 'bahasa') baru.delete('level');
    setCari(baru, { replace: true });
  };

  const daftar = useMemo(() => MODUL_PER_BAHASA(bahasa), [bahasa]);
  const semua = daftar.flatMap((m) => m.pelajaran);
  const beres = semua.filter((c) => selesai(progres, c)).length;
  const lanjut = semua.find((c) => !selesai(progres, c));
  const ujianTotal = daftar.reduce((n, m) => n + (m.ujian?.length ?? 0), 0);
  const tampil = levelDipilih ? daftar.filter((m) => m.level === levelDipilih) : daftar;

  return (
    <div>
      <JudulHalaman judul={tx("Modul Belajar")} sub={tx("Jalur belajar terstruktur dari Pemula sampai level Industri. Setiap pelajaran berisi materi, contoh kode yang rapi sesuai standar gaya bahasanya, lalu latihan yang dinilai otomatis. Setiap modul ditutup tugas dan kuis.")} />

      <div role="tablist" className="gulir-tipis -mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-1">
        {URUT_BAHASA.map((b) => {
          const n = MODUL_PER_BAHASA(b).reduce((s, m) => s + m.pelajaran.length, 0);
          const aktif = b === bahasa;
          return (
            <button key={b} role="tab" type="button" aria-selected={aktif} onClick={() => atur('bahasa', b)}
              className={cx('relative flex shrink-0 items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left transition-colors', aktif ? 'border-transparent text-stone-900' : 'border-stone-200 bg-permukaan text-stone-600 hover:border-stone-300')}>
              {aktif && <motion.span layoutId="tab-bahasa-modul" transition={pegas} className="absolute inset-0 rounded-2xl bg-permukaan shadow-lembut ring-2 ring-aksen-400" />}
              <LogoBahasa bahasa={b} className="relative size-8" />
              <span className="relative">
                <span className="block text-sm font-bold">{BAHASA[b]}</span>
                <span className="block text-[11px] font-semibold text-stone-400">{n ? `${n} latihan` : tx("Segera hadir")}</span>
              </span>
            </button>
          );
        })}
      </div>

      {!daftar.length ? (
        <motion.div key={bahasa} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="kartu flex flex-col items-center gap-3 px-6 py-14 text-center">
          <LogoBahasa bahasa={bahasa} className="size-14" />
          <h2 className="text-lg font-extrabold text-stone-900">Modul {BAHASA[bahasa]}{" "}{tx("segera hadir")}</h2>
          <p className="max-w-md text-sm text-stone-500">{tx("Jalur Pemula sampai Industri untuk")}{" "}{BAHASA[bahasa]}{" "}{tx("sedang disusun. Sementara itu, latihan")}{" "}{BAHASA[bahasa]}{" "}{tx("tersedia di Peta Skill.")}</p>
          <Link to="/peta" className="text-sm font-bold text-aksen-600">{tx("Buka Peta Skill →")}</Link>
        </motion.div>
      ) : (
        <motion.div key={bahasa} variants={bertahap(0.05)} initial="hidden" animate="show">
          <motion.div variants={muncul} className="permukaan-gelap relative mb-6 overflow-hidden rounded-[28px] bg-arang-900 p-6 text-white shadow-melayang sm:p-8">
            <motion.div className="absolute -right-20 -top-20 size-72 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--a-500)_50%,transparent),transparent)]" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 6, repeat: Infinity }} />
            <div className="relative flex flex-wrap items-center gap-5">
              <LogoBahasa bahasa={bahasa} className="size-16 rounded-2xl" />
              <div className="min-w-0 flex-1">
                <h2 className="font-judul text-[26px] font-extrabold leading-tight sm:text-[32px]">{JUDUL[bahasa]?.judul ?? BAHASA[bahasa]}</h2>
                <p className="mt-1 text-sm text-stone-300">{daftar.length}{" "}{tx("modul ·")}{" "}{daftar.reduce((s, m) => s + (m.materiList?.length ?? m.pelajaran.length), 0)}{" "}{tx("materi ·")}{" "}{semua.length}{" "}{tx("latihan · ±")}{Math.round(semua.reduce((s, c) => s + c.minutes, 0) / 60)}{" "}{tx("jam")}{" "}{ujianTotal ? ` · ${ujianTotal} soal kuis` : ''} · {JUDUL[bahasa]?.isi}</p>
              </div>
            </div>
            <div className="relative mt-6 flex flex-wrap items-center gap-5">
              {lanjut && (
                <Link to={`/modul/${lanjut.id}`}>
                  <motion.span whileHover={{ x: 4 }} whileTap={{ scale: 0.96 }} transition={pegas} className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-b from-aksen-400 to-aksen-600 px-5 text-sm font-bold shadow-aksen">
                    {beres ? `Lanjutkan: ${lanjut.title}` : tx("Mulai dari awal")} <ArrowRight className="size-4" />
                  </motion.span>
                </Link>
              )}
              <div className="min-w-48 flex-1">
                <div className="mb-1.5 flex justify-between text-xs font-semibold text-stone-300"><span>{tx("Pelajaran tuntas")}</span><span className="angka">{beres}/{semua.length}</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/15"><motion.div className="h-full rounded-full bg-gradient-to-r from-aksen-300 to-aksen-500" initial={{ width: 0 }} animate={{ width: `${(beres / semua.length) * 100}%` }} transition={{ duration: 0.9 }} /></div>
              </div>
            </div>
          </motion.div>

          {bahasa === 'python' && <motion.div variants={muncul}><KamusPep8 /></motion.div>}
          {bahasa === 'rust' && <motion.div variants={muncul}><KamusRust /></motion.div>}
          {(bahasa === 'python' || bahasa === 'rust') && <motion.div variants={muncul}><KartuUjianAkhir bahasa={bahasa} /></motion.div>}

          <motion.div variants={muncul} className="gulir-tipis mb-6 flex gap-2 overflow-x-auto pb-1">
            <ChipLevel aktif={!levelDipilih} onClick={() => atur('level', null)}>{tx("Semua level")}</ChipLevel>
            {LEVELS.map((l) => (
              <ChipLevel key={l} aktif={levelDipilih === l} onClick={() => atur('level', String(l))}>
                <span className="grid size-5 place-items-center rounded-md bg-aksen-100 text-[11px] font-extrabold text-aksen-700">{l}</span>{tx(LEVEL[l].nama)}
              </ChipLevel>
            ))}
          </motion.div>

          {LEVELS.filter((l) => tampil.some((m) => m.level === l)).map((l) => (
            <motion.section key={l} variants={muncul} className="mb-8">
              <div className="mb-3 flex items-baseline gap-3">
                <h3 className="text-lg font-extrabold text-stone-900">Level {l} · {tx(LEVEL[l].nama)}</h3>
                <span className="text-sm text-stone-500">{ringkasLevel(bahasa, l)}</span>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                {tampil.filter((m) => m.level === l).map((m) => <KartuModul key={m.id} m={m} progres={progres} />)}
              </div>
            </motion.section>
          ))}
        </motion.div>
      )}
    </div>
  );
}

function ChipLevel({ aktif, onClick, children }: { aktif: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={aktif}
      className={cx('inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors', aktif ? 'border-aksen-500 bg-aksen-50 text-aksen-800' : 'border-stone-200 bg-permukaan text-stone-600 hover:border-stone-300')}>
      {children}
    </button>
  );
}

function KartuModul({ m, progres }: { m: DataModul; progres: Progres }) {
  const akses = useAkses();
  const tuntas = m.pelajaran.filter((c) => selesai(progres, c)).length;
  return (
    <div className="kartu flex flex-col p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-aksen-50 text-aksen-600"><BookOpen className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <h4 className="font-extrabold leading-snug text-stone-900"><Konten teks={m.judul} /></h4>
          <p className="mt-0.5 text-sm text-stone-500"><Konten teks={m.ringkas} /></p>
        </div>
        <span className="angka shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-xs font-bold text-stone-600">{tuntas}/{m.pelajaran.length}</span>
      </div>
      {tuntas === m.pelajaran.length && <Link translate="no" to="/sertifikat" className="mt-4 flex min-h-11 items-center gap-3 rounded-2xl bg-emerald-50 px-3 text-sm font-bold text-emerald-900"><Award className="size-5" />{pilih('Modul selesai. Lihat sertifikatnya', 'Module finished. See the certificate')}</Link>}
      {!!m.ujian?.length && <TombolUjian m={m} />}
      {m.materiList ? <DaftarMateri m={m} progres={progres} /> : <ol className="mt-4 space-y-1">
        {m.pelajaran.map((c, i) => {
          const ok = selesai(progres, c);
          const skor = progres.terbaik[c.id]?.s;
          return (
            <li key={c.id}>
              <Link to={`/modul/${c.id}`} className="group flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-stone-50">
                {ok ? <CheckCircle2 className="size-[18px] shrink-0 text-emerald-500" /> : skor ? <Hammer className="size-[18px] shrink-0 text-amber-500" /> : <Circle className="size-[18px] shrink-0 text-stone-300" />}
                <span className="w-6 shrink-0 text-xs font-bold text-stone-400 angka">{m.level}.{i + 1}</span>
                <span className={cx('min-w-0 flex-1 truncate text-sm font-semibold', ok ? 'text-stone-500' : 'text-stone-800')}><Konten teks={c.title} /></span>
                {c.modul?.tugas && <span className="shrink-0 rounded-md bg-violet-100 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-violet-700">{tx("Tugas")}</span>}
                <span className="hidden shrink-0 items-center gap-1 text-xs text-stone-400 sm:inline-flex"><Clock className="size-3" />{c.minutes}m</span>
                {skor !== undefined && <span className="angka shrink-0 text-xs font-semibold text-stone-500">{skor}/{POIN_MODUL[m.level]}</span>}
                {!akses.soal(c) && <Lock className="size-3.5 shrink-0 text-stone-500" aria-label={tx("Terkunci")} />}
                <ArrowRight className="size-4 shrink-0 text-stone-300 transition-transform group-hover:translate-x-0.5 group-hover:text-aksen-500" />
              </Link>
            </li>
          );
        })}
      </ol>}
    </div>
  );
}

function DaftarMateri({ m, progres }: { m: DataModul; progres: Progres }) {
  const akses = useAkses();
  const perId = new Map(m.pelajaran.map((c) => [c.id, c]));
  return (
    <ol className="mt-4 space-y-2">
      {m.materiList!.map((mt, i) => {
        const task = mt.task.map((id) => perId.get(id)!).filter(Boolean);
        const ok = task.filter((c) => selesai(progres, c)).length;
        const tugas = task.some((c) => c.modul?.tugas);
        return (
          <li key={mt.id} className="rounded-2xl border border-stone-200/80 px-2 py-2">
            <Link to={`/modul/${task[0].id}`} className="group flex items-center gap-3 rounded-xl px-1 py-1 transition-colors hover:bg-stone-50">
              {ok === task.length ? <CheckCircle2 className="size-[18px] shrink-0 text-emerald-500" /> : ok ? <Hammer className="size-[18px] shrink-0 text-amber-500" /> : <Circle className="size-[18px] shrink-0 text-stone-300" />}
              <span className="w-7 shrink-0 text-xs font-bold text-stone-400 angka">{m.level}.{i + 1}</span>
              <span className="min-w-0 flex-1"><span className={cx('block truncate text-sm font-semibold', ok === task.length ? 'text-stone-500' : 'text-stone-800')}><Konten teks={mt.judul} /></span></span>
              {tugas && <span className="shrink-0 rounded-md bg-violet-100 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-violet-700">{tx("Tugas")}</span>}
              <span className="angka shrink-0 text-xs font-semibold text-stone-500">{ok}/{task.length}</span>
              {!akses.soal(task[0]) && <Lock className="size-3.5 shrink-0 text-stone-500" aria-label={tx("Terkunci")} />}
              <ArrowRight className="size-4 shrink-0 text-stone-300 transition-transform group-hover:translate-x-0.5 group-hover:text-aksen-500" />
            </Link>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 pl-[3.1rem]">
              <Link to={`/modul/${task[0].id}?tab=materi`} className="inline-flex items-center gap-1 rounded-lg bg-aksen-50 px-2 py-1 text-[11px] font-bold text-aksen-700 hover:bg-aksen-100"><BookOpen className="size-3" />{tx("Materi")}</Link>
              {task.map((c, k) => (
                <Link key={c.id} to={`/modul/${c.id}`} title={c.title}
                  className={cx('angka grid h-6 min-w-7 place-items-center rounded-lg px-1.5 text-[11px] font-bold transition-colors', selesai(progres, c) ? 'bg-emerald-100 text-emerald-700' : progres.terbaik[c.id] ? 'bg-amber-100 text-amber-700' : 'bg-stone-100 text-stone-500 hover:bg-stone-200')}>
                  Task {k + 1}
                </Link>
              ))}
              <span className="ml-auto hidden items-center gap-1 text-[11px] text-stone-400 sm:inline-flex"><Clock className="size-3" />{mt.menit}m</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const urutNomor = (n?: string) => (n ?? '99').split('.').map((x) => x.padStart(3, '0')).join('.');

function TombolUjian({ m }: { m: DataModul }) {
  const [buka, setBuka] = useState(false);
  const [skor, setSkor] = useState(() => skorUjian(m.id));
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className="mt-4 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 px-3 py-2.5 text-left transition hover:border-amber-300">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-600"><Trophy className="size-4" /></span>
        <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-stone-800">{tx("Kuis modul ·")}{" "}{m.ujian!.length}{" "}{tx("soal")}</span><span className="block text-xs text-stone-500">{tx("Pilihan ganda, lulus bila ≥ 80% benar")}</span></span>
        {skor ? <span className={cx('angka rounded-full px-2 py-0.5 text-xs font-bold', skor.skor / skor.total >= 0.8 ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-100 text-stone-600')}>{skor.skor}/{skor.total}</span> : <ArrowRight className="size-4 text-stone-400" />}
      </button>
      <UjianModul id={m.id} judul={`Kuis: ${m.judul}`} bahasa={m.bahasa} buka={buka} tutup={() => { setBuka(false); setSkor(skorUjian(m.id)); }} />
    </>
  );
}

function KartuUjianAkhir({ bahasa }: { bahasa: BahasaUjian }) {
  const kode = useQuery({ queryKey: ['sertifikat-saya'], queryFn: () => api.get<SertifikatSaya>('/sertifikat-saya') }).data?.daftar.find((x) => x.jenis === 'ujian' && x.acuan === bahasa)?.kode;
  const { nama } = UJIAN_BAHASA[bahasa];
  return (
    <div translate="no" className="kartu mb-6 flex flex-wrap items-center gap-4 p-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white"><Trophy className="size-5" /></span>
      <div className="min-w-56 flex-1">
        <div className="font-extrabold text-stone-900">{pilih(`Ujian akhir ${nama}`, `${nama} final exam`)}</div>
        <div className="text-sm text-stone-600">{kode ? pilih('Kamu sudah lulus ujian ini.', 'You have passed this exam.') : pilih(`${UJIAN.total} soal, ${UJIAN.menit} menit, dinilai di server. Lulus dengan ${MINIMAL_BENAR} benar dan dapatkan sertifikatnya.`, `${UJIAN.total} questions, ${UJIAN.menit} minutes, graded on the server. Get ${MINIMAL_BENAR} right to pass and earn the certificate.`)}</div>
      </div>
      <Link to={kode ? `/sertifikat/${kode}` : `/ujian/${bahasa}`}><Tombol ikon={<Trophy className="size-4" />}>{kode ? pilih('Buka sertifikat', 'Open certificate') : pilih('Buka ujian akhir', 'Open the final exam')}</Tombol></Link>
    </div>
  );
}

function KamusRust() {
  const [buka, setBuka] = useState(false);
  const daftar = Object.values(ATURAN_RUST);
  return (
    <div className="kartu mb-6 overflow-hidden">
      <button type="button" onClick={() => setBuka(!buka)} aria-expanded={buka} className="flex w-full items-center gap-3 p-4 text-left">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-600"><ScrollText className="size-5" /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-extrabold text-stone-900">{tx("Kamus gaya penulisan Rust")}</span>
          <span className="block text-sm text-stone-500">{tx("Rust Style Guide resmi, peringatan compiler, dan lint Clippy yang dipakai di materi dan pemeriksa kode. Setiap catatan di hasil tes menautkan ke aturannya.")}</span>
        </span>
        <ChevronDown className={cx('size-5 shrink-0 text-stone-400 transition-transform', buka && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {buka && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="space-y-2 border-t border-stone-100 p-4">{daftar.map((a, i) => <KartuAturan key={i} a={a} />)}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function KamusPep8() {
  const [buka, setBuka] = useState(false);
  const daftar = Object.values(ATURAN);
  const pep = daftar.filter((a) => a.sumber === 'PEP 8').sort((a, b) => urutNomor(a.nomor).localeCompare(urutNomor(b.nomor)));
  const lain = daftar.filter((a) => a.sumber !== 'PEP 8');
  return (
    <div className="kartu mb-6 overflow-hidden">
      <button type="button" onClick={() => setBuka(!buka)} aria-expanded={buka} className="flex w-full items-center gap-3 p-4 text-left">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-600"><ScrollText className="size-5" /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-extrabold text-stone-900">{tx("Kamus aturan PEP 8")}</span>
          <span className="block text-sm text-stone-500">{pep.length}{" "}{tx("aturan PEP 8 +")}{" "}{lain.length}{" "}{tx("aturan linter/konvensi yang dipakai di materi dan pemeriksa lint. Nomor § = urutan bagian di daftar isi PEP 8.")}</span>
        </span>
        <ChevronDown className={cx('size-5 shrink-0 text-stone-400 transition-transform', buka && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {buka && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="space-y-2 border-t border-stone-100 p-4">
              {pep.map((a, i) => <KartuAturan key={i} a={a} />)}
              <div className="pt-2 text-xs font-bold uppercase tracking-wide text-stone-400">{tx("Di luar teks PEP 8 (linter & konvensi)")}</div>
              {lain.map((a, i) => <KartuAturan key={i} a={a} />)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
