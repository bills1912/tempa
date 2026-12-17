/** Modul Belajar: materi + latihan bertes per bahasa, berjenjang Pemula sampai Industri. */
import { useMemo, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, BookOpen, CheckCircle2, ChevronDown, Circle, Clock, Hammer, ScrollText } from 'lucide-react';
import { ATURAN } from '../../shared/modul/pep8.ts';
import { KartuAturan } from '../components/Materi';
import { useBelajar } from '../lib/belajar';
import { BAHASA, type Bahasa, type Tantangan } from '../../shared/kurikulum/index.ts';
import { LEVEL, MODUL_PER_BAHASA, POIN_MODUL, type Level, type Modul as DataModul } from '../../shared/modul/index.ts';
import type { Progres } from '../../shared/progres.ts';
import { JudulHalaman, bertahap, cx, muncul, pegas } from '../components/ui';
import { LogoBahasa } from '../components/LogoBahasa';

const URUT_BAHASA: Bahasa[] = ['python', 'javascript', 'r', 'sql', 'sparql'];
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
  const tampil = levelDipilih ? daftar.filter((m) => m.level === levelDipilih) : daftar;

  return (
    <div>
      <JudulHalaman judul="Modul Belajar" sub="Jalur belajar terstruktur dari Pemula sampai level Industri. Setiap pelajaran berisi materi, contoh kode yang rapi sesuai PEP 8, lalu latihan yang dinilai otomatis." />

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
                <span className="block text-[11px] font-semibold text-stone-400">{n ? `${n} pelajaran` : 'Segera hadir'}</span>
              </span>
            </button>
          );
        })}
      </div>

      {!daftar.length ? (
        <motion.div key={bahasa} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="kartu flex flex-col items-center gap-3 px-6 py-14 text-center">
          <LogoBahasa bahasa={bahasa} className="size-14" />
          <h2 className="text-lg font-extrabold text-stone-900">Modul {BAHASA[bahasa]} segera hadir</h2>
          <p className="max-w-md text-sm text-stone-500">Jalur Pemula sampai Industri untuk {BAHASA[bahasa]} sedang disusun. Sementara itu, latihan {BAHASA[bahasa]} tersedia di Peta Skill.</p>
          <Link to="/peta" className="text-sm font-bold text-aksen-600">Buka Peta Skill →</Link>
        </motion.div>
      ) : (
        <motion.div key={bahasa} variants={bertahap(0.05)} initial="hidden" animate="show">
          <motion.div variants={muncul} className="permukaan-gelap relative mb-6 overflow-hidden rounded-[28px] bg-arang-900 p-6 text-white shadow-melayang sm:p-8">
            <motion.div className="absolute -right-20 -top-20 size-72 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--a-500)_50%,transparent),transparent)]" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 6, repeat: Infinity }} />
            <div className="relative flex flex-wrap items-center gap-5">
              <LogoBahasa bahasa={bahasa} className="size-16 rounded-2xl" />
              <div className="min-w-0 flex-1">
                <h2 className="font-judul text-[26px] font-extrabold leading-tight sm:text-[32px]">{BAHASA[bahasa]} untuk Data Science</h2>
                <p className="mt-1 text-sm text-stone-300">{daftar.length} modul · {semua.length} pelajaran · ±{Math.round(semua.reduce((s, c) => s + c.minutes, 0) / 60)} jam · EDA, machine learning, deep learning, kode produksi</p>
              </div>
            </div>
            <div className="relative mt-6 flex flex-wrap items-center gap-5">
              {lanjut && (
                <Link to={`/modul/${lanjut.id}`}>
                  <motion.span whileHover={{ x: 4 }} whileTap={{ scale: 0.96 }} transition={pegas} className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-b from-aksen-400 to-aksen-600 px-5 text-sm font-bold shadow-aksen">
                    {beres ? `Lanjutkan: ${lanjut.title}` : 'Mulai dari awal'} <ArrowRight className="size-4" />
                  </motion.span>
                </Link>
              )}
              <div className="min-w-48 flex-1">
                <div className="mb-1.5 flex justify-between text-xs font-semibold text-stone-300"><span>Pelajaran tuntas</span><span className="angka">{beres}/{semua.length}</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/15"><motion.div className="h-full rounded-full bg-gradient-to-r from-aksen-300 to-aksen-500" initial={{ width: 0 }} animate={{ width: `${(beres / semua.length) * 100}%` }} transition={{ duration: 0.9 }} /></div>
              </div>
            </div>
          </motion.div>

          {bahasa === 'python' && <motion.div variants={muncul}><KamusPep8 /></motion.div>}

          <motion.div variants={muncul} className="gulir-tipis mb-6 flex gap-2 overflow-x-auto pb-1">
            <ChipLevel aktif={!levelDipilih} onClick={() => atur('level', null)}>Semua level</ChipLevel>
            {LEVELS.map((l) => (
              <ChipLevel key={l} aktif={levelDipilih === l} onClick={() => atur('level', String(l))}>
                <span className="grid size-5 place-items-center rounded-md bg-aksen-100 text-[11px] font-extrabold text-aksen-700">{l}</span>{LEVEL[l].nama}
              </ChipLevel>
            ))}
          </motion.div>

          {LEVELS.filter((l) => tampil.some((m) => m.level === l)).map((l) => (
            <motion.section key={l} variants={muncul} className="mb-8">
              <div className="mb-3 flex items-baseline gap-3">
                <h3 className="text-lg font-extrabold text-stone-900">Level {l} · {LEVEL[l].nama}</h3>
                <span className="text-sm text-stone-500">{LEVEL[l].ringkas}</span>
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
  const tuntas = m.pelajaran.filter((c) => selesai(progres, c)).length;
  return (
    <div className="kartu flex flex-col p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-aksen-50 text-aksen-600"><BookOpen className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <h4 className="font-extrabold leading-snug text-stone-900">{m.judul}</h4>
          <p className="mt-0.5 text-sm text-stone-500">{m.ringkas}</p>
        </div>
        <span className="angka shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-xs font-bold text-stone-600">{tuntas}/{m.pelajaran.length}</span>
      </div>
      <ol className="mt-4 space-y-1">
        {m.pelajaran.map((c, i) => {
          const ok = selesai(progres, c);
          const skor = progres.terbaik[c.id]?.s;
          return (
            <li key={c.id}>
              <Link to={`/modul/${c.id}`} className="group flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-stone-50">
                {ok ? <CheckCircle2 className="size-[18px] shrink-0 text-emerald-500" /> : skor ? <Hammer className="size-[18px] shrink-0 text-amber-500" /> : <Circle className="size-[18px] shrink-0 text-stone-300" />}
                <span className="w-6 shrink-0 text-xs font-bold text-stone-400 angka">{m.level}.{i + 1}</span>
                <span className={cx('min-w-0 flex-1 truncate text-sm font-semibold', ok ? 'text-stone-500' : 'text-stone-800')}>{c.title}</span>
                <span className="hidden shrink-0 items-center gap-1 text-xs text-stone-400 sm:inline-flex"><Clock className="size-3" />{c.minutes}m</span>
                {skor !== undefined && <span className="angka shrink-0 text-xs font-semibold text-stone-500">{skor}/{POIN_MODUL[m.level]}</span>}
                <ArrowRight className="size-4 shrink-0 text-stone-300 transition-transform group-hover:translate-x-0.5 group-hover:text-aksen-500" />
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const urutNomor = (n?: string) => (n ?? '99').split('.').map((x) => x.padStart(3, '0')).join('.');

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
          <span className="block font-extrabold text-stone-900">Kamus aturan PEP 8</span>
          <span className="block text-sm text-stone-500">{pep.length} aturan PEP 8 + {lain.length} aturan linter/konvensi yang dipakai di materi dan pemeriksa lint. Nomor § = urutan bagian di daftar isi PEP 8.</span>
        </span>
        <ChevronDown className={cx('size-5 shrink-0 text-stone-400 transition-transform', buka && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {buka && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="space-y-2 border-t border-stone-100 p-4">
              {pep.map((a, i) => <KartuAturan key={i} a={a} />)}
              <div className="pt-2 text-xs font-bold uppercase tracking-wide text-stone-400">Di luar teks PEP 8 (linter & konvensi)</div>
              {lain.map((a, i) => <KartuAturan key={i} a={a} />)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
