/** Halaman satu tantangan: tugas, konsep, standar, petunjuk, solusi; editor; hasil tes; replay simulasi; perayaan. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Check, Lightbulb, Lock, Play, RotateCcw, Terminal, X } from 'lucide-react';
import { useBelajar } from '../lib/belajar';
import { jalankan, panaskan, pesanMemuat, termuat, type HasilJalan } from '../lib/runner';
import { useUmpan } from '../components/umpan';
import { useRayakan } from '../perayaan/Perayaan';
import { BAHASA, JALUR, PER_ID, POIN, poinMaks, DAFTAR_TIER } from '../../shared/kurikulum/index.ts';
import { hitungSkor, statistikTier, type RincianSkor } from '../../shared/progres.ts';
import { Editor } from '../components/Editor';
import { ReplaySimulasi, VizHasil } from '../components/Visual';
import { AngkaNaik, Kosong, Label, LencanaTier, Tab, TeksKaya, Tombol, cx, pegas } from '../components/ui';
import { persen } from '../lib/format';

type TabNama = 'tugas' | 'konsep' | 'standar' | 'petunjuk' | 'solusi';
const kunciDraf = (id: string) => `tempa:draf:${id}`;

export function Tantangan() {
  const { id = '' } = useParams();
  const c = PER_ID.get(id);
  const { progres, ubah, tandaiAktif } = useBelajar();
  const { konfirmasi, beritahu } = useUmpan();
  const rayakan = useRayakan();
  const [tab, setTab] = useState<TabNama>('tugas');
  const [kode, setKode] = useState('');
  const [hasil, setHasil] = useState<HasilJalan | null>(null);
  const [rincian, setRincian] = useState<RincianSkor | null>(null);
  const [proses, setProses] = useState(false);
  const [status, setStatus] = useState('');
  const kodeRef = useRef(kode);
  kodeRef.current = kode;

  useEffect(() => {
    if (!c) return;
    let draf: string | null = null;
    try { draf = localStorage.getItem(kunciDraf(c.id)); } catch { /* */ }
    setKode(draf ?? c.starter); setHasil(null); setRincian(null); setTab('tugas'); setStatus('');
    panaskan(c.lang);
  }, [c]);

  const ubahKode = (v: string) => { setKode(v); tandaiAktif(); try { localStorage.setItem(kunciDraf(id), v.slice(0, 200000)); } catch { /* */ } };

  const jalankanTes = useCallback(async () => {
    if (!c || proses) return;
    setProses(true);
    const muat = (c.lang === 'python' || c.lang === 'sql' || c.lang === 'r') && !termuat[c.lang];
    setStatus(muat ? pesanMemuat(c.lang) + '…' : 'Menjalankan tes…');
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
    else if (!naik && lulusPenuh) beritahu('sukses', 'Semua tes lulus — skor terbaikmu tetap.');
    if (!tierSebelum && statistikTier(setelah, c.tier).sertifikat) rayakan({ jenis: 'tier', judul: c.title, tier: c.tier });
  }, [c, proses, progres, ubah, rayakan, beritahu]);

  if (!c) return <Kosong ikon={<X className="size-7" />} judul="Tantangan tidak ditemukan" aksi={<Link to="/peta"><Tombol>Ke peta skill</Tombol></Link>} />;
  const terbaik = progres.terbaik[c.id];
  const pernah = progres.percobaan.some((a) => a.id === c.id);
  const petunjuk = progres.petunjuk[c.id] ?? 0;

  return (
    <div>
      <Link to="/peta" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 hover:text-stone-800"><ArrowLeft className="size-4" /> Peta skill</Link>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2"><LencanaTier tier={c.tier} /><Label warna="bara">{BAHASA[c.lang]}</Label><Label>{JALUR[c.track]}</Label><Label>±{c.minutes} menit</Label></div>
          <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-stone-900 sm:text-[30px]">{c.title}</h1>
        </div>
        <div className="kartu px-4 py-2.5 text-right">
          <div className="text-xs font-semibold text-stone-400">Skor terbaik</div>
          <div className="text-xl font-extrabold text-stone-900"><AngkaNaik key={terbaik?.s ?? 0} nilai={terbaik?.s ?? 0} durasi={0.7} /><span className="text-sm font-semibold text-stone-400"> / {POIN[c.tier]}</span></div>
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="kartu p-5">
          <Tab id="tab-tantangan" nilai={tab} ubah={setTab} opsi={[
            { nilai: 'tugas', label: 'Tugas' }, { nilai: 'konsep', label: 'Konsep terkini' }, { nilai: 'standar', label: 'Standar industri' },
            { nilai: 'petunjuk', label: <span className="flex items-center gap-1">Petunjuk {petunjuk > 0 && <span className="rounded bg-amber-100 px-1 text-[10px] text-amber-800">{petunjuk}</span>}</span> },
            { nilai: 'solusi', label: 'Solusi' },
          ]} />
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }} className="pt-4 text-[15px] leading-relaxed text-stone-700">
              {tab === 'tugas' && (<>
                <p className="mb-4 rounded-2xl border-l-4 border-bara-500 bg-bara-50/70 px-4 py-3 font-medium text-stone-800"><TeksKaya teks={c.kasus} /></p>
                {c.brief.map((b, i) => <p key={i} className="mb-3"><TeksKaya teks={b} /></p>)}
                {!!c.forbid?.length && <p className="mt-2 text-xs text-stone-500">Mode from-scratch: import {c.forbid.map((f) => <code key={f} className="kode-inline mr-1">{f}</code>)} akan ditolak.</p>}
              </>)}
              {tab === 'konsep' && <ul className="space-y-2.5">{c.konsep.map((k, i) => <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="flex gap-2.5"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-bara-500" /><span><TeksKaya teks={k} /></span></motion.li>)}</ul>}
              {tab === 'standar' && (<>
                <p className="mb-3">Kriteria penerimaan seperti di proyek klien:</p>
                <ul className="space-y-2">{c.standar.map((s, i) => <li key={i} className="flex items-start gap-2"><Check className="mt-1 size-4 shrink-0 text-emerald-500" /><TeksKaya teks={s} /></li>)}</ul>
                <p className="mt-4 rounded-xl bg-stone-50 p-3 text-xs text-stone-500">Skor = {POIN[c.tier]} × (rasio tes lulus)² × faktor petunjuk × faktor kualitas kode (lint) × faktor solusi.</p>
              </>)}
              {tab === 'petunjuk' && (<>
                <p className="mb-3 text-sm text-stone-500">Setiap petunjuk mengurangi skor maksimum 15% (batas bawah 55%).</p>
                <div className="space-y-2.5">
                  <AnimatePresence>{c.hints.slice(0, petunjuk).map((h, i) => (
                    <motion.div key={i} initial={{ opacity: 0, height: 0, y: -6 }} animate={{ opacity: 1, height: 'auto', y: 0 }} className="flex gap-3 rounded-2xl bg-amber-50 p-3.5 text-sm">
                      <Lightbulb className="size-4 shrink-0 text-amber-500" /><span><b>Petunjuk {i + 1}.</b> <TeksKaya teks={h} /></span>
                    </motion.div>
                  ))}</AnimatePresence>
                </div>
                {petunjuk < c.hints.length ? <Tombol varian="lembut" className="mt-4" ikon={<Lightbulb className="size-4" />} onClick={() => ubah((p) => { p.petunjuk[c.id] = Math.min(c.hints.length, petunjuk + 1); })}>Buka petunjuk {petunjuk + 1} dari {c.hints.length}</Tombol>
                  : <p className="mt-3 text-sm text-stone-500">Semua petunjuk sudah dibuka.</p>}
              </>)}
              {tab === 'solusi' && (progres.solusiDibuka[c.id] ? (<>
                <p className="mb-3 text-sm text-stone-500">Solusi referensi — lolos semua tes{c.lang === 'python' ? ' dan lint' : ''}. Bandingkan desainnya dengan milikmu.</p>
                <pre className="gulir-gelap max-h-[480px] overflow-auto rounded-2xl bg-arang-900 p-4 font-mono text-[13px] leading-relaxed text-stone-100">{c.ref}</pre>
              </>) : (
                <div className="flex flex-col items-start gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl bg-stone-100 text-stone-500"><Lock className="size-5" /></span>
                  <p>Membuka solusi memotong skor tantangan ini menjadi 30%. Buka setelah lulus untuk membandingkan gaya, atau setelah benar-benar buntu.</p>
                  {pernah ? <Tombol varian="kedua" onClick={async () => { if (await konfirmasi({ judul: 'Buka solusi referensi?', pesan: 'Skor tantangan ini akan dikali 30% untuk percobaan berikutnya.', tombol: 'Ya, buka' })) ubah((p) => { p.solusiDibuka[c.id] = true; }); }}>Tampilkan solusi</Tombol>
                    : <p className="text-sm text-stone-500">Jalankan tes minimal sekali untuk membuka opsi ini.</p>}
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="space-y-4">
          <Editor nilai={kode} ubah={ubahKode} bahasa={c.lang} jalankan={jalankanTes} />
          <div className="flex flex-wrap items-center gap-3">
            <Tombol besar memuat={proses} onClick={jalankanTes} ikon={<Play className="size-4" />}>Jalankan tes</Tombol>
            <kbd className="rounded-md border border-stone-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-stone-500">Ctrl/⌘ + Enter</kbd>
            <div className="flex-1" />
            <Tombol varian="hantu" ikon={<RotateCcw className="size-4" />} onClick={async () => { if (await konfirmasi({ judul: 'Kembalikan ke kode awal?', pesan: 'Kode di editor akan diganti starter.', tombol: 'Reset', bahaya: true })) ubahKode(c.starter); }}>Reset</Tombol>
          </div>
          <AnimatePresence mode="wait">{status && <motion.p key={status} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-sm text-stone-500">{status}</motion.p>}</AnimatePresence>
          {c.sim && <ReplaySimulasi level={c.sim} runs={hasil?.runs} />}
          {hasil && <Hasil hasil={hasil} rincian={rincian} tier={c.tier} />}
        </div>
      </div>
      <p className="mt-8 text-center text-xs text-stone-400">Tier lain: {DAFTAR_TIER.map((t) => `T${t}`).join(' · ')} — lihat <Link to="/peta" className="font-semibold text-bara-600">Peta skill</Link></p>
    </div>
  );
}

function Hasil({ hasil, rincian, tier }: { hasil: HasilJalan; rincian: RincianSkor | null; tier: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={pegas} className="space-y-3">
      {rincian && (
        <div className="kartu flex items-center gap-5 p-5">
          <div className={cx('text-5xl font-extrabold', rincian.p === rincian.n ? 'text-emerald-600' : 'text-bara-600')}><AngkaNaik nilai={rincian.skor} durasi={0.8} /></div>
          <div className="min-w-0 flex-1">
            <div className="font-bold text-stone-800">{rincian.p} dari {rincian.n} tes lulus</div>
            <div className="text-xs text-stone-500">{POIN[tier as 1]} × ({rincian.p}/{rincian.n})² × {persen(rincian.fPetunjuk)} petunjuk × {persen(rincian.fKualitas)} kualitas{rincian.fSolusi < 1 && ' × 30% solusi'}</div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-100"><motion.div className={cx('h-full rounded-full', rincian.p === rincian.n ? 'bg-emerald-500' : 'bg-bara-500')} initial={{ width: 0 }} animate={{ width: `${rincian.lulus * 100}%` }} transition={pegas} /></div>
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
        <div className="kartu p-4"><div className="mb-2 text-sm font-bold text-stone-800">Catatan kualitas kode ({hasil.lint.length})</div>
          <ul className="space-y-1 font-mono text-xs text-stone-600">{hasil.lint.slice(0, 20).map((l, i) => <li key={i}>L{l.line} <b className="text-bara-700">{l.code}</b> {l.msg}</li>)}</ul></div>
      )}
      {hasil.table && (
        <div className="kartu overflow-x-auto p-2"><table className="w-full text-sm"><thead><tr>{hasil.table.columns.map((k) => <th key={k} className="px-3 py-2 text-left text-xs font-semibold text-stone-500">{k}</th>)}</tr></thead>
          <tbody>{hasil.table.values.map((row, i) => <tr key={i} className="border-t border-stone-100">{row.map((v, j) => <td key={j} className="px-3 py-1.5 angka">{v === null ? 'NULL' : String(v)}</td>)}</tr>)}</tbody></table></div>
      )}
      {hasil.viz != null && <VizHasil viz={hasil.viz} />}
      {hasil.stdout && <div className="overflow-hidden rounded-2xl bg-arang-900"><div className="flex items-center gap-2 border-b border-white/10 px-4 py-2 text-xs font-semibold text-stone-400"><Terminal className="size-3.5" /> Output</div><pre className="gulir-gelap max-h-60 overflow-auto whitespace-pre-wrap p-4 font-mono text-xs text-stone-200">{hasil.stdout}</pre></div>}
    </motion.div>
  );
}
