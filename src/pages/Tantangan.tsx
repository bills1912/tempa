/** Halaman satu tantangan: tugas, konsep, standar, petunjuk, solusi; editor; hasil tes; replay simulasi; perayaan. */
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Lightbulb, Lock, Play, RotateCcw, Sparkles, Terminal, X } from 'lucide-react';
import { useBelajar } from '../lib/belajar';
import { jalankan, panaskan, pesanMemuat, termuat, type HasilJalan } from '../lib/runner';
import { useUmpan } from '../components/umpan';
import { useRayakan } from '../perayaan/Perayaan';
import { BAHASA, JALUR, KISAH, PER_ID, SAGA, bintang, poinMaks, DAFTAR_TIER, type Tantangan as DataTantangan } from '../../shared/kurikulum/index.ts';
import { Bintang, GAYA, LencanaKesulitan } from './PetaCerita';
import { IkonSaga, latarSaga } from '../components/IkonSaga';

const Adegan = lazy(() => import('../adegan'));
import { hitungSkor, statistikTier, type RincianSkor } from '../../shared/progres.ts';
import { Editor } from '../components/Editor';
import { DataGraf } from '../components/DataGraf';
import { Materi } from '../components/Materi';
import { LEVEL, MODUL_PER_ID, pelajaranBerikut } from '../../shared/modul/index.ts';
import { ATURAN_PER_KODE, labelAturan, type Aturan } from '../../shared/modul/pep8.ts';
import { ReplaySimulasi, VizHasil } from '../components/Visual';
import { AngkaNaik, Kosong, Label, LencanaTier, Tab, TeksKaya, Tombol, cx, pegas, Konten } from '../components/ui';
import { persen } from '../lib/format';
import { bahasaAktif, pilih, tx } from '../lib/bahasa';
import { useIsi } from '../lib/isi';
import { MemuatIsi, Terkunci } from '../components/Terkunci';

type TabNama = 'materi' | 'tugas' | 'konsep' | 'standar' | 'petunjuk' | 'solusi';
const kunciDraf = (id: string) => `tempa:draf:${id}`;

export function Tantangan() {
  const { id = '' } = useParams();
  const ada = PER_ID.has(id);
  const { data, galat, terkunci, butuh, ulang } = useIsi<DataTantangan>(ada ? `soal/${id}` : null);
  if (terkunci) return <Terkunci butuh={butuh} />;
  if (ada && !data) return <MemuatIsi galat={galat} ulang={ulang} />;
  return <Isi key={id} id={id} c={data} />;
}

function Solusi({ id }: { id: string }) {
  const { data, galat, ulang } = useIsi<{ ref: string }>(`soal/${id}/solusi`);
  if (!data) return <MemuatIsi galat={galat} ulang={ulang} />;
  return <pre className="permukaan-gelap gulir-gelap max-h-[480px] overflow-auto rounded-2xl bg-arang-900 p-4 font-mono text-[13px] leading-relaxed text-stone-100">{data.ref}</pre>;
}

function Isi({ id, c }: { id: string; c: DataTantangan | undefined }) {
  const [cari] = useSearchParams();
  const mintaMateri = cari.get('tab') === 'materi';
  const { progres, ubah, tandaiAktif } = useBelajar();
  const { konfirmasi, beritahu } = useUmpan();
  const rayakan = useRayakan();
  const [tab, setTab] = useState<TabNama>('tugas');
  const [kode, setKode] = useState('');
  const [hasil, setHasil] = useState<HasilJalan | null>(null);
  const [rincian, setRincian] = useState<RincianSkor | null>(null);
  const [proses, setProses] = useState(false);
  const [status, setStatus] = useState('');
  const [denyut, setDenyut] = useState(0);
  const kodeRef = useRef(kode);
  kodeRef.current = kode;

  useEffect(() => {
    if (!c) return;
    let draf: string | null = null;
    try { draf = localStorage.getItem(kunciDraf(c.id)); } catch { /* */ }
    setKode(draf ?? c.starter); setHasil(null); setRincian(null); setTab(c.mode === 'modul' && (!c.modul?.materi || c.modul.materi.task === 1 || c.modul.materi.sendiri || mintaMateri) ? 'materi' : 'tugas'); setStatus('');
    panaskan(c.lang);
  }, [c]);

  const ubahKode = (v: string) => { setKode(v); setDenyut((d) => d + 1); tandaiAktif(); try { localStorage.setItem(kunciDraf(id), v.slice(0, 200000)); } catch { /* */ } };

  const jalankanTes = useCallback(async () => {
    if (!c || proses) return;
    setProses(true);
    const muat = (c.lang === 'python' || c.lang === 'sql' || c.lang === 'r') && !termuat[c.lang];
    setStatus(muat ? pesanMemuat(c.lang) + '…' : tx("Menjalankan tes…"));
    const t0 = performance.now();
    const h = await jalankan(c, kodeRef.current);
    setProses(false);
    setStatus(`Selesai dalam ${((performance.now() - t0) / 1000).toFixed(1)} detik.`);
    setHasil(h);
    if (!h.tests.length) { setRincian(null); return; }
    const r = hitungSkor(c, h.tests, h.lint?.length ?? 0, progres);
    setRincian(r);
    const sebelum = progres.terbaik[c.id];
    const tierSebelum = statistikTier(progres, c.tier).sertifikat;
    const naik = !sebelum || r.skor > sebelum.s;
    const lulusPenuh = r.p === r.n;
    const pertamaLulus = lulusPenuh && (!sebelum || sebelum.p < sebelum.n);
    ubah((p) => {
      p.percobaan.push({ id: c.id, t: Date.now(), s: r.skor, p: r.p, n: r.n });
      if (p.percobaan.length > 400) p.percobaan = p.percobaan.slice(-400);
      if (naik) p.terbaik[c.id] = { s: r.skor, p: r.p, n: r.n, at: Date.now() };
    });
    // Perayaan
    const setelah = { ...progres, terbaik: { ...progres.terbaik, ...(naik ? { [c.id]: { s: r.skor, p: r.p, n: r.n, at: Date.now() } } : {}) } };
    if (lulusPenuh && (pertamaLulus || naik)) rayakan({ jenis: 'lulus', judul: c.title, skor: r.skor, maks: poinMaks(c), tier: c.tier });
    else if (naik && r.skor > 0 && progres.perayaan.rekor) rayakan({ jenis: 'rekor', judul: c.title, skor: r.skor, sebelumnya: sebelum?.s ?? 0 });
    else if (!naik && lulusPenuh) beritahu('sukses', tx("Semua tes lulus — skor terbaikmu tetap."));
    const mdlIni = c.mode === 'modul' && c.modul ? MODUL_PER_ID.get(c.modul.id) : undefined;
    if (pertamaLulus && mdlIni?.pelajaran.every((x) => { const t = setelah.terbaik[x.id]; return !!t && t.n > 0 && t.p === t.n; })) beritahu('sukses', pilih('Modul selesai. Ambil sertifikatnya di menu Sertifikat.', 'Module finished. Get your certificate from the Certificates menu.'));
    if (c.mode !== 'cerita' && c.mode !== 'modul' && !tierSebelum && statistikTier(setelah, c.tier).sertifikat) rayakan({ jenis: 'tier', judul: c.title, tier: c.tier });
  }, [c, proses, progres, ubah, rayakan, beritahu]);

  if (!c) return <Kosong ikon={<X className="size-7" />} judul={tx("Tantangan tidak ditemukan")} aksi={<Link to="/peta"><Tombol>{tx("Ke peta skill")}</Tombol></Link>} />;
  const terbaik = progres.terbaik[c.id];
  const pernah = progres.percobaan.some((a) => a.id === c.id);
  const petunjuk = progres.petunjuk[c.id] ?? 0;
  const cerita = c.mode === 'cerita' && c.cerita ? c.cerita : null;
  const saga = cerita ? SAGA.find((s) => s.id === cerita.kisah) : undefined;
  const babBerikut = cerita ? KISAH.filter((k) => k.cerita?.kisah === cerita.kisah && k.cerita.bab > cerita.bab).sort((a, b) => a.cerita!.bab - b.cerita!.bab)[0] : undefined;
  const lulusSemua = !!rincian && rincian.n > 0 && rincian.p === rincian.n;
  const mdl = c.mode === 'modul' && c.modul ? MODUL_PER_ID.get(c.modul.id) : undefined;
  const berikut = mdl ? pelajaranBerikut(c.id) : undefined;
  const modeBaca = !!mdl && tab === 'materi';
  const keLatihan = () => { setTab('tugas'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const kembali = cerita ? { ke: '/peta?mode=cerita', label: tx("Mode Cerita") } : mdl ? { ke: `/modul?bahasa=${c.lang}`, label: tx("Modul Belajar") } : { ke: '/peta', label: tx("Peta skill") };

  return (
    <div>
      <Link to={kembali.ke} className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 hover:text-stone-800"><ArrowLeft className="size-4" /> {kembali.label}</Link>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          {cerita && c.kesulitan ? (
            <div className="mb-2 flex flex-wrap items-center gap-2"><LencanaKesulitan k={c.kesulitan} /><Label warna="aksen"><IkonSaga id={cerita.kisah} className="size-4" /><Konten teks={saga?.judul} />{" "}{tx("· Bab")}{" "}{cerita.bab}</Label><Label>{BAHASA[c.lang]}</Label><Label>{GAYA[cerita.gaya].label}</Label><Label>±{c.minutes}{" "}{tx("menit")}</Label></div>
          ) : mdl ? (
            c.modul?.materi ? (<>
              <div className="mb-2 flex flex-wrap items-center gap-2"><Label warna="aksen">Level {mdl.level} · {tx(LEVEL[mdl.level].nama)}</Label><Label><Konten teks={mdl.judul} /></Label><Label>{tx("Materi")}{" "}{c.modul.materi.urut}: <Konten teks={c.modul.materi.judul} /></Label>{c.modul?.tugas && <Label warna="biru">{tx("Tugas modul")}</Label>}<Label>±{c.minutes}{" "}{tx("menit")}</Label></div>
              <LangkahTask mdl={mdl} c={c} />
            </>) : (
            <div className="mb-2 flex flex-wrap items-center gap-2"><Label warna="aksen">Level {mdl.level} · {tx(LEVEL[mdl.level].nama)}</Label><Label><Konten teks={mdl.judul} /> · {c.modul!.urut}/{mdl.pelajaran.length}</Label>{c.modul?.tugas && <Label warna="biru">{tx("Tugas modul")}</Label>}<Label>{BAHASA[c.lang]}</Label><Label>±{c.minutes}{" "}{tx("menit")}</Label></div>
            )
          ) : (
            <div className="mb-2 flex flex-wrap items-center gap-2"><LencanaTier tier={c.tier} /><Label warna="aksen">{BAHASA[c.lang]}</Label><Label>{tx(JALUR[c.track])}</Label><Label>±{c.minutes}{" "}{tx("menit")}</Label></div>
          )}
          <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-stone-900 sm:text-[30px]"><Konten teks={c.title} /></h1>
        </div>
        <div className="kartu px-4 py-2.5 text-right">
          <div className="text-xs font-semibold text-stone-400">{tx("Skor terbaik")}</div>
          <div className="text-xl font-extrabold text-stone-900"><AngkaNaik key={terbaik?.s ?? 0} nilai={terbaik?.s ?? 0} durasi={0.7} /><span className="text-sm font-semibold text-stone-400"> / {poinMaks(c)}</span></div>
          {cerita && <div className="mt-1 flex justify-end"><Bintang n={bintang(terbaik?.s, poinMaks(c))} /></div>}
        </div>
      </div>

      <div className={modeBaca ? 'w-full' : 'grid items-start gap-6 xl:grid-cols-[0.9fr_1.1fr]'}>
        <div className="min-w-0 space-y-4">
        {c.mode === 'cerita' && (
          <Suspense fallback={<div className="kartu grid h-[300px] place-items-center text-sm text-stone-400">{tx("Menyiapkan adegan 3D…")}</div>}>
            <Adegan jenis={c.adegan} lang={c.lang} kode={kode} hasil={hasil} lulus={lulusSemua || (!hasil && denyut === 0 && (terbaik?.s ?? 0) >= poinMaks(c))} denyut={denyut} idMisi={c.id} />
          </Suspense>
        )}
        <div className={cx('kartu', modeBaca ? 'p-5 sm:p-8' : 'p-5')}>
          <Tab id="tab-tantangan" nilai={tab} ubah={setTab} opsi={[
            ...(mdl ? [{ nilai: 'materi' as const, label: tx("Materi") }] : []),
            { nilai: 'tugas', label: cerita ? tx("Cerita & misi") : mdl ? tx("Latihan") : tx("Tugas") },
            ...(c.konsep.length ? [{ nilai: 'konsep' as const, label: cerita ? tx("Konsep") : tx("Konsep terkini") }] : []),
            { nilai: 'standar', label: cerita ? tx("Kriteria") : mdl ? tx("Kriteria") : tx("Standar industri") },
            { nilai: 'petunjuk', label: <span className="flex items-center gap-1">{tx("Petunjuk")}{" "}{petunjuk > 0 && <span className="rounded bg-amber-100 px-1 text-[10px] text-amber-800">{petunjuk}</span>}</span> },
            { nilai: 'solusi', label: tx("Solusi") },
          ]} />
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }} className={cx('pt-4 leading-relaxed text-stone-700', modeBaca ? 'mx-auto max-w-4xl text-[16px]' : 'text-[15px]')}>
              {bahasaAktif() === 'en' && (c as { enLengkap?: boolean }).enLengkap === false && <p translate="no" className="mb-5 rounded-2xl bg-stone-100 px-4 py-2.5 text-sm text-stone-600">Our own English version of this lesson is still being written. Until then, your browser translates it automatically, so some sentences may read oddly.</p>}
              {tab === 'materi' && c.materi && (<>
                <p className="mb-6 flex items-center gap-2 rounded-2xl bg-stone-50 px-4 py-2.5 text-sm text-stone-500"><BookOpen className="size-4 shrink-0 text-aksen-500" />{tx("Mode baca: fokus pada materi. Editor kode dan instruksi latihan muncul di tab")}{" "}<b className="text-stone-700">{tx("Latihan")}</b>.</p>
                <Materi blok={c.materi} bahasa={c.lang} />
                <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-aksen-100 bg-aksen-50/60 p-4">
                  <div><div className="font-bold text-stone-900">{tx("Selesai membaca?")}</div><div className="text-sm text-stone-600">{tx("Lanjutkan ke latihan untuk mempraktikkan materi ini.")}</div></div>
                  <Tombol ikon={<ArrowRight className="size-4" />} onClick={keLatihan}>{tx("Lanjut ke latihan")}</Tombol>
                </div>
              </>)}
              {tab === 'tugas' && cerita && <PanelCerita c={c} />}
              {tab === 'tugas' && !cerita && (<>
                <p className="mb-4 rounded-2xl border-l-4 border-aksen-500 bg-aksen-50/70 px-4 py-3 font-medium text-stone-800"><TeksKaya teks={c.kasus} /></p>
                {c.brief.map((b, i) => <p key={i} className="mb-3"><TeksKaya teks={b} /></p>)}
                {!!c.forbid?.length && <p className="mt-2 text-xs text-stone-500">{c.lang === 'rust' ? tx("Latihan ini tidak boleh memakai:") : tx("Mode from-scratch: import")} {c.forbid.map((f) => <code key={f} className="kode-inline mr-1">{f}</code>)}{c.lang === 'rust' ? '' : ' akan ditolak.'}</p>}
                {!!c.panduan?.length && (
                  <div className="mt-6 border-t border-stone-100 pt-5">
                    <h3 className="mb-3 flex items-center gap-2 text-base font-extrabold text-stone-900"><span className="grid size-7 place-items-center rounded-lg bg-aksen-100 text-aksen-700"><Lightbulb className="size-4" /></span>{tx("Panduan langkah demi langkah")}</h3>
                    <Materi blok={c.panduan} bahasa={c.lang} />
                  </div>
                )}
              </>)}
              {tab === 'konsep' && <ul className="space-y-2.5">{c.konsep.map((k, i) => <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="flex gap-2.5"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-aksen-500" /><span><TeksKaya teks={k} /></span></motion.li>)}</ul>}
              {tab === 'standar' && (<>
                <p className="mb-3">{tx("Kriteria penerimaan seperti di proyek klien:")}</p>
                <ul className="space-y-2">{c.standar.map((s, i) => <li key={i} className="flex items-start gap-2"><Check className="mt-1 size-4 shrink-0 text-emerald-500" /><TeksKaya teks={s} /></li>)}</ul>
                <p className="mt-4 rounded-xl bg-stone-50 p-3 text-xs text-stone-500">{tx("Skor =")}{" "}{poinMaks(c)}{" "}{tx("× (rasio tes lulus)² × faktor petunjuk × faktor kualitas kode (lint) × faktor solusi.")}{cerita && ' Bintang: ≥ 50% skor = ★, ≥ 80% = ★★, skor penuh = ★★★.'}</p>
              </>)}
              {tab === 'petunjuk' && (<>
                <p className="mb-3 text-sm text-stone-500">{tx("Setiap petunjuk mengurangi skor maksimum 15% (batas bawah 55%).")}</p>
                <div className="space-y-2.5">
                  <AnimatePresence>{c.hints.slice(0, petunjuk).map((h, i) => (
                    <motion.div key={i} initial={{ opacity: 0, height: 0, y: -6 }} animate={{ opacity: 1, height: 'auto', y: 0 }} className="flex gap-3 rounded-2xl bg-amber-50 p-3.5 text-sm">
                      <Lightbulb className="size-4 shrink-0 text-amber-500" /><span><b>{tx("Petunjuk")}{" "}{i + 1}.</b> <TeksKaya teks={h} /></span>
                    </motion.div>
                  ))}</AnimatePresence>
                </div>
                {petunjuk < c.hints.length ? <Tombol varian="lembut" className="mt-4" ikon={<Lightbulb className="size-4" />} onClick={() => ubah((p) => { p.petunjuk[c.id] = Math.min(c.hints.length, petunjuk + 1); })}>{tx("Buka petunjuk")}{" "}{petunjuk + 1}{" "}{tx("dari")}{" "}{c.hints.length}</Tombol>
                  : <p className="mt-3 text-sm text-stone-500">{tx("Semua petunjuk sudah dibuka.")}</p>}
              </>)}
              {tab === 'solusi' && (progres.solusiDibuka[c.id] ? (<>
                <p className="mb-3 text-sm text-stone-500">{tx("Solusi referensi — lolos semua tes")}{c.lang === 'python' ? ' dan lint' : ''}{tx(". Bandingkan desainnya dengan milikmu.")}</p>
                <Solusi id={c.id} />
              </>) : (
                <div className="flex flex-col items-start gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl bg-stone-100 text-stone-500"><Lock className="size-5" /></span>
                  <p>{tx("Membuka solusi memotong skor tantangan ini menjadi 30%. Buka setelah lulus untuk membandingkan gaya, atau setelah benar-benar buntu.")}</p>
                  {pernah ? <Tombol varian="kedua" onClick={async () => { if (await konfirmasi({ judul: tx("Buka solusi referensi?"), pesan: tx("Skor tantangan ini akan dikali 30% untuk percobaan berikutnya."), tombol: tx("Ya, buka") })) ubah((p) => { p.solusiDibuka[c.id] = true; }); }}>{tx("Tampilkan solusi")}</Tombol>
                    : <p className="text-sm text-stone-500">{tx("Jalankan tes minimal sekali untuk membuka opsi ini.")}</p>}
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
        {c.lang === 'sparql' && c.setup && <DataGraf ttl={c.setup} inferensi={c.inferensi} />}
        </div>

        {!modeBaca && <div className="space-y-4">
          <Editor nilai={kode} ubah={ubahKode} bahasa={c.lang} jalankan={jalankanTes} />
          <div className="flex flex-wrap items-center gap-3">
            <Tombol besar memuat={proses} onClick={jalankanTes} ikon={<Play className="size-4" />}>{tx("Jalankan tes")}</Tombol>
            <kbd className="rounded-md border border-stone-200 bg-permukaan px-1.5 py-0.5 font-mono text-[11px] text-stone-500">Ctrl/⌘ + Enter</kbd>
            <div className="flex-1" />
            <Tombol varian="hantu" ikon={<RotateCcw className="size-4" />} onClick={async () => { if (await konfirmasi({ judul: tx("Kembalikan ke kode awal?"), pesan: tx("Kode di editor akan diganti starter."), tombol: 'Reset', bahaya: true })) ubahKode(c.starter); }}>Reset</Tombol>
          </div>
          <AnimatePresence mode="wait">{status && <motion.p key={status} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-sm text-stone-500">{status}</motion.p>}</AnimatePresence>
          {c.sim && <ReplaySimulasi level={c.sim} runs={hasil?.runs} />}
          <AnimatePresence>
            {cerita && lulusSemua && (
              <motion.div initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={pegas}
                className="relative overflow-hidden rounded-3xl p-5 text-white shadow-melayang" style={latarSaga(cerita.kisah)}>
                <IkonSaga id={cerita.kisah} mengambang className="pointer-events-none absolute -right-2 -top-2 size-24 opacity-80" />
                <div className="relative flex items-center gap-2 pr-20 text-sm font-bold text-white/85">{tx("Bab")}{" "}{cerita.bab}{" "}{tx("selesai!")}<span className="ml-auto"><Bintang n={bintang(rincian?.skor, poinMaks(c))} besar /></span></div>
                <p className="relative mt-2 pr-16 text-[15px] leading-relaxed">{cerita.penutup.split(/\n\s*\n/).map((p, i) => <span key={i} className="mb-2 block last:mb-0">{p}</span>)}</p>
                {babBerikut ? (
                  <Link to={`/tantangan/${babBerikut.id}`}><motion.span whileHover={{ x: 4 }} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2 text-sm font-bold backdrop-blur">{tx("Lanjut Bab")}{" "}{babBerikut.cerita!.bab}: {babBerikut.title} <ArrowRight className="size-4" /></motion.span></Link>
                ) : <p className="mt-3 text-sm font-bold">🎉 Saga <Konten teks={saga?.judul} />{" "}{tx("tamat!")}</p>}
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {mdl && lulusSemua && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={pegas} className="kartu flex flex-wrap items-center gap-3 border-emerald-200 bg-emerald-50/60 p-4">
                <span className="grid size-10 place-items-center rounded-2xl bg-emerald-500 text-white"><Check className="size-5" strokeWidth={3} /></span>
                <div className="min-w-0 flex-1"><div className="font-bold text-stone-900">{c.modul?.materi ? `Task ${c.modul.materi.task} selesai!` : tx("Pelajaran selesai!")}</div><div className="text-sm text-stone-600">{berikut ? <>{tx("Berikutnya:")}{" "}{berikut.modul?.materi && berikut.modul.materi.id !== c.modul?.materi?.id ? `materi baru, ${berikut.modul.materi.judul}` : berikut.title}</> : tx("Kamu menuntaskan seluruh jalur modul bahasa ini.")}</div></div>
                {berikut ? <Link to={`/modul/${berikut.id}`}><Tombol ikon={<ArrowRight className="size-4" />}>{tx("Lanjut")}</Tombol></Link> : <Link to={kembali.ke}><Tombol varian="kedua">{tx("Kembali ke modul")}</Tombol></Link>}
              </motion.div>
            )}
          </AnimatePresence>
          {hasil && <Hasil hasil={hasil} rincian={rincian} maks={poinMaks(c)} rapikan={ubahKode} />}
        </div>}
      </div>
      {mdl ? (
        <p className="mt-8 text-center text-xs text-stone-400">{berikut ? <>{tx("Pelajaran berikutnya:")}{" "}<Link to={`/modul/${berikut.id}`} className="font-semibold text-aksen-600"><Konten teks={berikut.title} /></Link> · </> : null}<Link to={kembali.ke} className="font-semibold text-aksen-600">{tx("Semua modul")}{" "}{BAHASA[c.lang]}</Link></p>
      ) : cerita ? (
        <p className="mt-8 text-center text-xs text-stone-400">{babBerikut ? <>{tx("Bab berikutnya:")}{" "}<Link to={`/tantangan/${babBerikut.id}`} className="font-semibold text-aksen-600">{babBerikut.title}</Link> · </> : null}<Link to="/peta?mode=cerita" className="font-semibold text-aksen-600">{tx("Semua saga Mode Cerita")}</Link></p>
      ) : (
        <p className="mt-8 text-center text-xs text-stone-400">{tx("Tier lain:")}{" "}{DAFTAR_TIER.map((t) => `T${t}`).join(' · ')}{" "}{tx("— lihat")}{" "}<Link to="/peta" className="font-semibold text-aksen-600">{tx("Peta skill")}</Link></p>
      )}
    </div>
  );
}

function Hasil({ hasil, rincian, maks, rapikan }: { hasil: HasilJalan; rincian: RincianSkor | null; maks: number; rapikan?: (kode: string) => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={pegas} className="space-y-3">
      {rincian && (
        <div className="kartu flex items-center gap-5 p-5">
          <div className={cx('text-5xl font-extrabold', rincian.p === rincian.n ? 'text-emerald-600' : 'text-aksen-600')}><AngkaNaik nilai={rincian.skor} durasi={0.8} /></div>
          <div className="min-w-0 flex-1">
            <div className="font-bold text-stone-800">{rincian.p}{" "}{tx("dari")}{" "}{rincian.n}{" "}{tx("tes lulus")}</div>
            <div className="text-xs text-stone-500">{maks} × ({rincian.p}/{rincian.n})² × {persen(rincian.fPetunjuk)}{" "}{tx("petunjuk ×")}{" "}{persen(rincian.fKualitas)}{" "}{tx("kualitas")}{rincian.fSolusi < 1 && ' × 30% solusi'}</div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-100"><motion.div className={cx('h-full rounded-full', rincian.p === rincian.n ? 'bg-emerald-500' : 'bg-aksen-500')} initial={{ width: 0 }} animate={{ width: `${rincian.lulus * 100}%` }} transition={pegas} /></div>
          </div>
        </div>
      )}
      {hasil.tests.length > 0 && (
        <motion.ul initial="h" animate="s" variants={{ h: {}, s: { transition: { staggerChildren: 0.05 } } }} className="space-y-1.5">
          {hasil.tests.map((t, i) => (
            <motion.li key={i} variants={{ h: { opacity: 0, x: -10 }, s: { opacity: 1, x: 0 } }} className={cx('rounded-2xl border px-3.5 py-2.5', t.ok ? 'border-emerald-100 bg-emerald-50/60' : 'border-rose-100 bg-rose-50/60')}>
              <div className="flex items-center gap-2.5 text-sm">
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...pegas, delay: 0.1 + i * 0.05 }} className={cx('grid size-5 shrink-0 place-items-center rounded-full text-white', t.ok ? 'bg-emerald-500' : 'bg-rose-500')}>{t.ok ? <Check className="size-3" strokeWidth={3} /> : <X className="size-3" strokeWidth={3} />}</motion.span>
                <span className="flex-1 font-semibold text-stone-800">{t.name}</span>
                {typeof t.ms === 'number' && t.ms > 0 && <span className="text-xs text-stone-400 angka">{t.ms} ms</span>}
              </div>
              {t.msg && <pre className="ml-7 mt-1 whitespace-pre-wrap break-words font-mono text-xs text-stone-600">{t.msg}</pre>}
            </motion.li>
          ))}
        </motion.ul>
      )}
      {hasil.error && <motion.pre initial={{ x: -6 }} animate={{ x: [0, -6, 6, -3, 0] }} className="whitespace-pre-wrap break-words rounded-2xl border border-rose-200 bg-rose-50 p-3.5 font-mono text-xs text-rose-800">{hasil.error}</motion.pre>}
      {!!hasil.lint?.length && (
        <div className="kartu p-4"><div className="mb-2 text-sm font-bold text-stone-800">{tx("Catatan kualitas kode (")}{hasil.lint.length})</div>
          <ul className="space-y-1 font-mono text-xs text-stone-600">{hasil.lint.slice(0, 20).map((l, i) => {
            const a = ATURAN_PER_KODE[l.code] ?? (l.code.startsWith('clippy::') ? { url: `https://rust-lang.github.io/rust-clippy/master/index.html#${l.code.slice(8)}`, sumber: 'Clippy', bagian: '' } as Aturan : undefined);
            return <li key={i} className="flex flex-wrap items-center gap-x-1.5">L{l.line} <b className="text-aksen-700">{l.code}</b> {l.msg}{a && <a href={a.url} target="_blank" rel="noreferrer" className="font-sans font-semibold text-emerald-700 hover:underline">· {labelAturan(a)} {a.sumber === 'PEP 8' ? a.bagian.split(' › ').pop() : ''}</a>}</li>;
          })}</ul>
          {hasil.rapi && rapikan && <div className="mt-3"><Tombol varian="lembut" ikon={<Sparkles className="size-4" />} onClick={() => rapikan(hasil.rapi!)}>{tx("Rapikan dengan rustfmt")}</Tombol></div>}
        </div>
      )}
      {hasil.table && (
        <div className="kartu overflow-x-auto p-2"><table className="w-full text-sm"><thead><tr>{hasil.table.columns.map((k) => <th key={k} className="px-3 py-2 text-left text-xs font-semibold text-stone-500">{k}</th>)}</tr></thead>
          <tbody>{hasil.table.values.map((row, i) => <tr key={i} className="border-t border-stone-100">{row.map((v, j) => <td key={j} className="px-3 py-1.5 angka">{v === null ? 'NULL' : String(v)}</td>)}</tr>)}</tbody></table></div>
      )}
      {hasil.viz != null && <VizHasil viz={hasil.viz} />}
      {hasil.stdout && <div className="permukaan-gelap overflow-hidden rounded-2xl bg-arang-900"><div className="flex items-center gap-2 border-b border-white/10 px-4 py-2 text-xs font-semibold text-stone-400"><Terminal className="size-3.5" /> Output</div><pre className="gulir-gelap max-h-60 overflow-auto whitespace-pre-wrap p-4 font-mono text-xs text-stone-200">{hasil.stdout}</pre></div>}
    </motion.div>
  );
}

/** Panel narasi Mode Cerita: tokoh, pembuka (muncul bertahap), lalu misi. */
function PanelCerita({ c }: { c: DataTantangan }) {
  const cerita = c.cerita!;
  const saga = SAGA.find((s) => s.id === cerita.kisah);
  const paragraf = cerita.pembuka.split(/\n\s*\n/);
  return (
    <div>
      <div className="flex gap-3">
        <motion.span initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={pegas}
          className="grid size-12 shrink-0 place-items-center rounded-2xl p-1.5 shadow-lembut" style={latarSaga(cerita.kisah)}><IkonSaga id={cerita.kisah} className="size-full" /></motion.span>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-extrabold text-stone-900">{saga?.tokoh} <span className="font-medium text-stone-400">· {saga?.peran}</span></div>
          <div className="mt-1.5 space-y-2">
            {paragraf.map((p, i) => (
              <motion.p key={i} initial={{ opacity: 0, y: 6, filter: 'blur(3px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.15 + i * 0.35, duration: 0.45 }}
                className="rounded-2xl rounded-tl-md bg-stone-100 px-4 py-2.5 text-[15px] leading-relaxed text-stone-700"><TeksKaya teks={p} /></motion.p>
            ))}
          </div>
        </div>
      </div>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + paragraf.length * 0.35 }} className="mt-5">
        <div className="mb-2 text-xs font-bold uppercase tracking-wider text-aksen-600">{tx("Misimu")}</div>
        <p className="mb-3 rounded-2xl border-l-4 border-aksen-500 bg-aksen-50/70 px-4 py-3 font-medium text-stone-800"><TeksKaya teks={c.kasus} /></p>
        <ol className="space-y-2.5">
          {c.brief.map((b, i) => (
            <li key={i} className="flex gap-3"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-aksen-100 text-xs font-extrabold text-aksen-700">{i + 1}</span><span className="pt-0.5"><TeksKaya teks={b} /></span></li>
          ))}
        </ol>
        {c.lang === 'sql' && <p className="mt-3 text-xs text-stone-500">{tx("Hasil query-mu dibandingkan dengan hasil query referensi (kolom & baris).")}</p>}
        {c.lang === 'rust' && <p className="mt-3 text-xs text-stone-500">{tx("Kode Rust dikompilasi dan dijalankan di")}{" "}<a href="https://play.rust-lang.org" target="_blank" rel="noreferrer" className="font-semibold text-aksen-600">Rust Playground</a>{" "}{tx("resmi (stable, edisi 2021), lalu diperiksa Clippy dan rustfmt. Jangan menulis data pribadi di kode. Tidak perlu menulis")}{" "}<code className="kode-inline">fn main</code>{tx(": Tempa menyediakannya untuk menjalankan tes.")}</p>}
        {c.lang === 'sparql' && <p className="mt-3 text-xs text-stone-500">{tx("Hasil kueri SPARQL-mu dibandingkan dengan hasil kueri referensi (jumlah kolom, isi baris")}{/\bORDER\s+BY\b/i.test(c.ref) ? tx(", dan urutan") : ''}{tx("). Nama variabel bebas.")}</p>}
      </motion.div>
    </div>
  );
}

function LangkahTask({ mdl, c }: { mdl: { pelajaran: DataTantangan[] }; c: DataTantangan }) {
  const { progres } = useBelajar();
  const info = c.modul!.materi!;
  const task = mdl.pelajaran.filter((x) => x.modul?.materi?.id === info.id);
  return (
    <div className="mb-3 flex flex-wrap items-center gap-1.5">
      {task.map((x, k) => {
        const t = progres.terbaik[x.id];
        const skor = t?.s;
        const ok = !!t && t.n > 0 && t.p === t.n;
        return (
          <Link key={x.id} to={`/modul/${x.id}`} title={x.title}
            className={cx('angka rounded-lg px-2.5 py-1 text-xs font-bold transition-colors', x.id === c.id ? 'bg-aksen-600 text-white' : ok ? 'bg-emerald-100 text-emerald-700' : skor !== undefined ? 'bg-amber-100 text-amber-700' : 'bg-stone-100 text-stone-500 hover:bg-stone-200')}>
            Task {k + 1}
          </Link>
        );
      })}
    </div>
  );
}
