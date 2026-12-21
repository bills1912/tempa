/** Komponen langkah pelajaran: cerita berjalan, materi, rakit triple, kuis, isi celah, jelajah graf. */
import { useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, BookMarked, Check, Footprints, Lightbulb, MousePointerClick, RotateCcw, Sparkles, TriangleAlert, X } from 'lucide-react';
import type { Langkah, Panggung as DataPanggung } from '../../shared/akademi/tipe.ts';
import { kunciTriple, tampilTerm } from '../../shared/rdf/model.ts';
import { cx } from '../components/ui';
import { GrafRDF } from './Graf';
import { Gelembung, KodeSorot, KonteksLabel, KotakGalat, TeksAkademi, useTurtle, warnai, warnaiPython } from './umum';
import { Konten } from '../components/ui';

export type PropsLangkah<J extends Langkah['jenis']> = { data: Extract<Langkah, { jenis: J }>; selesai: boolean; tandai: () => void; /** dipanggil saat jawaban salah (dipakai skor Uji Bab) */ salah?: () => void };

/** Tata letak dua kolom: narasi (kiri) + panggung interaktif besar (kanan). */
export function DuaKolom({ kiri, kanan, lebarKiri = 'lg:w-[36%]' }: { kiri: ReactNode; kanan: ReactNode; lebarKiri?: string }) {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-stretch">
      <div className={cx('min-w-0 lg:shrink-0', lebarKiri)}>{kiri}</div>
      <div className="min-w-0 flex-1">{kanan}</div>
    </div>
  );
}
export function Panggung({ children, className, judul }: { children: ReactNode; className?: string; judul?: ReactNode }) {
  return (
    <div className={cx('relative flex h-[min(74vh,720px)] min-h-[460px] flex-col overflow-hidden rounded-[28px] border border-stone-200/80 bg-[radial-gradient(circle_at_1px_1px,var(--n-200)_1px,transparent_0)] bg-[length:22px_22px] bg-kanvas shadow-lembut', className)}>
      {judul && <div className="flex items-center gap-2 border-b border-stone-200/70 bg-permukaan/80 px-5 py-3 text-sm font-bold text-stone-700 backdrop-blur">{judul}</div>}
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  );
}
export function JudulLangkah({ ikon, label, judul }: { ikon: ReactNode; label: string; judul?: string }) {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-aksen-600">{ikon}{label}</div>
      {judul && <h2 className="mt-1.5 font-judul text-[26px] font-extrabold leading-tight tracking-tight text-stone-900"><Konten teks={judul} /></h2>}
    </div>
  );
}

/* ============================== CERITA ============================== */
export function LangkahCerita({ data, selesai, tandai }: PropsLangkah<'cerita'>) {
  const [n, setN] = useState(selesai ? data.dialog.length : 1);
  const bawah = useRef<HTMLDivElement>(null);
  const habis = n >= data.dialog.length;
  useEffect(() => { if (habis && !selesai) tandai(); }, [habis, selesai, tandai]);
  useEffect(() => { bawah.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [n]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.key === 'Enter' || e.key === ' ') && !habis && !(e.target as HTMLElement).closest('input,textarea,.cm-editor,button')) { e.preventDefault(); setN((x) => x + 1); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [habis]);
  const terlihat = data.dialog.slice(0, n);
  let tampil: number | undefined;
  let sorot: string[] | undefined;
  for (const u of terlihat) { if (u.tampil !== undefined) tampil = u.tampil; if (u.sorot) sorot = u.sorot; }
  if (terlihat[terlihat.length - 1]?.sorot === undefined && terlihat.length > 1) sorot = terlihat[terlihat.length - 1].sorot;

  const dialog = (
    <div>
      {data.judul && <JudulLangkah ikon={<BookMarked className="size-4" />} label="Cerita" judul={data.judul} />}
      <div className={cx('space-y-3.5', data.panggung && 'gulir-gelap -mx-1 max-h-[min(66vh,640px)] overflow-y-auto px-1.5 py-1')}>
        {terlihat.map((u, i) => <Gelembung key={i} siapa={u.siapa} teks={u.teks} baru={i === n - 1 && !selesai} />)}
        <div ref={bawah} />
      </div>
      <AnimatePresence>
        {!habis && (
          <motion.button initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} whileHover={{ x: 3 }} whileTap={{ scale: 0.97 }} onClick={() => setN((x) => x + 1)}
            className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-stone-900 px-5 text-sm font-bold text-permukaan">
            Lanjut cerita <ArrowRight className="size-4" /><kbd className="rounded bg-white/15 px-1.5 text-[10px]">Enter</kbd>
          </motion.button>
        )}
      </AnimatePresence>
      <div className="mt-3 text-xs text-stone-400 angka">{Math.min(n, data.dialog.length)} / {data.dialog.length}</div>
    </div>
  );
  if (!data.panggung) return <div className="mx-auto max-w-3xl">{dialog}</div>;
  return <DuaKolom kiri={dialog} kanan={<PanggungCerita p={data.panggung} tampil={tampil} sorot={sorot} />} lebarKiri="lg:w-[40%]" />;
}

function PanggungCerita({ p, tampil, sorot }: { p: DataPanggung; tampil?: number; sorot?: string[] }) {
  if (p.jenis === 'tabel') return <Panggung judul={p.judul ?? 'Tabel'}><div className="p-5"><TabelSederhana kolom={p.kolom} baris={p.baris} sorot={p.sorotBaris} /></div></Panggung>;
  if (p.jenis === 'banding') return (
    <Panggung judul="Tabel vs graf — data yang sama">
      <div className="grid h-full grid-rows-[auto_1fr] gap-0 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:grid-rows-1">
        <div className="overflow-auto border-b border-stone-200/70 p-4 lg:border-b-0 lg:border-r"><TabelSederhana kolom={p.kolom} baris={p.baris} /></div>
        <GrafCerita ttl={p.ttl} tampil={tampil} sorot={sorot} />
      </div>
    </Panggung>
  );
  return <Panggung><GrafCerita ttl={p.ttl} tampil={tampil} sorot={sorot} /></Panggung>;
}
function GrafCerita({ ttl, tampil, sorot }: { ttl: string; tampil?: number; sorot?: string[] }) {
  const { graf, galat } = useTurtle(ttl);
  const terlihat = useMemo(() => tampil === undefined ? undefined : new Set(graf.triples.filter((t) => (t.baris ?? 0) <= tampil).map(kunciTriple)), [graf, tampil]);
  const baruSaja = useMemo(() => tampil === undefined ? undefined : new Set(graf.triples.filter((t) => t.baris === tampil).map(kunciTriple)), [graf, tampil]);
  if (galat) return <div className="p-5"><KotakGalat galat={galat} /></div>;
  return <GrafRDF triples={graf.triples} prefiks={graf.prefiks} terlihat={terlihat} sorotSimpul={sorot ? new Set(sorot) : undefined} sorotTriple={sorot ? undefined : baruSaja} className="size-full" kosong="Graf masih kosong — lanjutkan cerita…" />;
}
export function TabelSederhana({ kolom, baris, sorot }: { kolom: string[]; baris: string[][]; sorot?: number[] }) {
  return (
    <table className="w-full overflow-hidden rounded-2xl bg-permukaan text-left text-[13.5px] shadow-lembut">
      <thead className="bg-stone-100/80"><tr>{kolom.map((k) => <th key={k} className="px-3 py-2 font-bold text-stone-600">{k}</th>)}</tr></thead>
      <tbody>{baris.map((r, i) => (
        <tr key={i} className={cx('border-t border-stone-100', sorot?.includes(i) && 'bg-aksen-50')}>
          {r.map((c, k) => <td key={k} className={cx('px-3 py-2', c === '' || c === '—' ? 'text-stone-300' : 'text-stone-700')}>{c || '—'}</td>)}
        </tr>
      ))}</tbody>
    </table>
  );
}

/* ============================== MATERI ============================== */
export function LangkahMateri({ data, selesai, tandai }: PropsLangkah<'materi'>) {
  const label = useContext(KonteksLabel);
  useEffect(() => { if (!selesai) tandai(); }, [selesai, tandai]);
  const isi = (
    <div className="kartu relative overflow-hidden p-6 sm:p-7">
      <div className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-aksen-400 to-aksen-600" />
      <JudulLangkah ikon={<Lightbulb className="size-4" />} label={label} judul={data.judul} />
      <TeksAkademi teks={data.isi} className="text-[15.5px] text-stone-700" />
      {data.poin && (
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {data.poin.map((p, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06 }} className="flex gap-2.5 rounded-2xl bg-aksen-50/70 p-3.5 text-[14px] text-stone-700 ring-1 ring-aksen-100">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-aksen-500" /><TeksAkademi teks={p} />
            </motion.div>
          ))}
        </div>
      )}
      {data.rumus && (
        <div className="mt-5 space-y-2.5">
          {data.rumus.map((r, i) => (
            <div key={i} className="permukaan-gelap overflow-x-auto rounded-2xl bg-arang-900 px-5 py-4 ring-1 ring-arang-800">
              <div className="whitespace-pre font-mono text-[15.5px] leading-relaxed text-[#eef0f4]">{r.r}</div>
              <div className="mt-2 text-[13px] leading-relaxed text-stone-400"><TeksAkademi teks={r.arti} /></div>
            </div>
          ))}
        </div>
      )}
      {data.kode && <div className="mt-5"><KodeSorot kode={data.kode.teks} bahasa={data.kode.bahasa} /></div>}
      {data.awas && (
        <div className="mt-5 flex gap-3 rounded-2xl bg-amber-50 p-4 text-[14px] text-amber-900 ring-1 ring-amber-200">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-600" /><TeksAkademi teks={data.awas} />
        </div>
      )}
    </div>
  );
  if (!data.ttl) return <div className="mx-auto max-w-4xl">{isi}</div>;
  return <DuaKolom kiri={isi} kanan={<Panggung judul="Gambarnya"><GrafCerita ttl={data.ttl} /></Panggung>} lebarKiri="lg:w-[46%]" />;
}

/* ============================== KUIS ============================== */
export function LangkahKuis({ data, selesai, tandai, salah: catatSalah }: PropsLangkah<'kuis'>) {
  const [pilih, setPilih] = useState<number | null>(selesai ? data.jawaban : null);
  const [salah, setSalah] = useState<number[]>([]);
  const benar = pilih === data.jawaban;
  const jawab = (i: number) => {
    if (benar) return;
    setPilih(i);
    if (i === data.jawaban) tandai(); else { setSalah((s) => [...s, i]); catatSalah?.(); }
  };
  return (
    <div className="mx-auto max-w-3xl">
      <JudulLangkah ikon={<MousePointerClick className="size-4" />} label="Cek pemahaman" />
      <div className="kartu p-6 sm:p-7">
        <div className="text-[19px] font-bold leading-snug text-stone-900"><TeksAkademi teks={data.pertanyaan} /></div>
        {data.kode && <div className="mt-4"><KodeSorot kode={data.kode} /></div>}
        <div className="mt-5 space-y-2.5">
          {data.opsi.map((o, i) => {
            const dipilih = pilih === i;
            const tandaSalah = salah.includes(i);
            const tandaBenar = benar && i === data.jawaban;
            return (
              <motion.button key={i} onClick={() => jawab(i)} disabled={benar || tandaSalah} whileHover={!benar && !tandaSalah ? { x: 4 } : undefined} whileTap={{ scale: 0.99 }}
                animate={tandaSalah && dipilih ? { x: [0, -8, 8, -5, 5, 0] } : {}} transition={{ duration: 0.4 }}
                className={cx('flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-[15px] transition-colors',
                  tandaBenar ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : tandaSalah ? 'border-rose-200 bg-rose-50/60 text-rose-400 line-through' : 'border-stone-200 bg-permukaan text-stone-700 hover:border-aksen-300')}>
                <span className={cx('grid size-7 shrink-0 place-items-center rounded-lg text-xs font-extrabold', tandaBenar ? 'bg-emerald-500 text-white' : tandaSalah ? 'bg-rose-200 text-rose-600' : 'bg-stone-100 text-stone-500')}>
                  {tandaBenar ? <Check className="size-4" /> : tandaSalah ? <X className="size-4" /> : String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1"><TeksAkademi teks={o} /></span>
              </motion.button>
            );
          })}
        </div>
        <AnimatePresence>
          {pilih !== null && (
            <motion.div key={benar ? 'b' : 's' + pilih} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cx('mt-5 rounded-2xl p-4 text-[14.5px]', benar ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200' : 'bg-amber-50 text-amber-900 ring-1 ring-amber-200')}>
              <div className="mb-1 font-bold">{benar ? '🎉 Tepat sekali!' : '🤔 Belum tepat — coba pilih jawaban lain.'}</div>
              {benar ? <TeksAkademi teks={data.penjelasan} /> : <span>Pikirkan lagi kata kunci di pertanyaan. Kamu bisa mencoba sampai benar.</span>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ============================== RAKIT TRIPLE ============================== */
export function LangkahRakit({ data, selesai, tandai, salah }: PropsLangkah<'rakit'>) {
  const [pilih, setPilih] = useState<[string | null, string | null, string | null]>(selesai ? data.jawaban : [null, null, null]);
  const [status, setStatus] = useState<'diam' | 'benar' | 'salah'>(selesai ? 'benar' : 'diam');
  const lengkap = pilih.every(Boolean);
  const prefiksTtl = data.ttl ?? '@prefix ex: <http://lontar.desa/> .\n@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .\n@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .\n@prefix foaf: <http://xmlns.com/foaf/0.1/> .\n@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .';
  const ttl = lengkap ? `${prefiksTtl}\n${pilih[0]} ${pilih[1]} ${pilih[2]} .` : '';
  const { graf, galat } = useTurtle(ttl);
  const periksa = () => {
    const ok = pilih.every((x, i) => x === data.jawaban[i]);
    setStatus(ok ? 'benar' : 'salah');
    if (ok) tandai(); else salah?.();
  };
  const kolom = (judul: string, warna: string, daftar: string[], k: 0 | 1 | 2) => (
    <div>
      <div className={cx('mb-2 text-xs font-extrabold uppercase tracking-wider', warna)}>{judul}</div>
      <div className="flex flex-wrap gap-2">
        {daftar.map((x) => (
          <motion.button key={x} layout whileTap={{ scale: 0.94 }} onClick={() => { if (status === 'benar') return; const p = [...pilih] as typeof pilih; p[k] = p[k] === x ? null : x; setPilih(p); setStatus('diam'); }}
            className={cx('rounded-xl border-2 px-3 py-2 font-mono text-[13px] font-semibold transition-colors', pilih[k] === x ? 'border-aksen-500 bg-aksen-500 text-white shadow-aksen' : 'border-stone-200 bg-permukaan text-stone-700 hover:border-aksen-300')}>{x}</motion.button>
        ))}
      </div>
    </div>
  );
  return (
    <DuaKolom lebarKiri="lg:w-[42%]" kiri={
      <div>
        <JudulLangkah ikon={<Footprints className="size-4" />} label="Rakit triple" judul={data.judul} />
        <TeksAkademi teks={data.instruksi} className="text-[15px] text-stone-600" />
        <div className="mt-4 rounded-2xl bg-stone-900 px-5 py-4 text-[17px] font-semibold text-white permukaan-gelap">“{data.kalimat}”</div>
        <div className="mt-5 space-y-4">
          {kolom('1 · Subjek — siapa/apa yang dibicarakan', 'text-sky-600', data.subjek, 0)}
          {kolom('2 · Predikat — hubungannya', 'text-aksen-600', data.predikat, 1)}
          {kolom('3 · Objek — nilai atau sesuatu yang dituju', 'text-emerald-600', data.objek, 2)}
        </div>
        <div className="mt-5 flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.96 }} disabled={!lengkap || status === 'benar'} onClick={periksa} className="h-11 rounded-xl bg-gradient-to-b from-aksen-500 to-aksen-600 px-5 text-sm font-bold text-white shadow-aksen disabled:opacity-40">Periksa triple</motion.button>
          {status !== 'benar' && lengkap && <button onClick={() => { setPilih([null, null, null]); setStatus('diam'); }} className="flex items-center gap-1.5 text-sm font-semibold text-stone-500"><RotateCcw className="size-3.5" /> Ulang</button>}
        </div>
        <AnimatePresence>
          {status !== 'diam' && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={cx('mt-4 rounded-2xl p-4 text-[14.5px]', status === 'benar' ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200' : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200')}>
              {status === 'benar' ? <><div className="mb-1 font-bold">🎉 Triple-mu benar!</div><TeksAkademi teks={data.penjelasan} /></> : <>Belum pas. Bagian yang salah: <b>{pilih.map((x, i) => (x !== data.jawaban[i] ? ['subjek', 'predikat', 'objek'][i] : null)).filter(Boolean).join(', ')}</b>. Baca lagi kalimatnya: siapa yang dibicarakan, apa hubungannya, dan apa nilainya?</>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    } kanan={
      <Panggung judul={<><span className="font-mono text-[13px] text-stone-500">{lengkap ? `${pilih[0]}  ${pilih[1]}  ${pilih[2]} .` : 'Pilih subjek, predikat, dan objek…'}</span></>}>
        {lengkap && !galat ? <GrafRDF triples={graf.triples} prefiks={graf.prefiks} sorotTriple={status === 'benar' ? new Set(graf.triples.map(kunciTriple)) : undefined} className="size-full" />
          : <div className="grid h-full place-items-center p-8 text-center">
              <div className="flex items-center gap-3 font-mono text-sm">
                {['subjek', 'predikat', 'objek'].map((x, i) => (
                  <motion.span key={x} animate={{ scale: pilih[i] ? 1 : [1, 1.06, 1] }} transition={{ repeat: pilih[i] ? 0 : Infinity, duration: 1.6, delay: i * 0.3 }}
                    className={cx('rounded-2xl border-2 border-dashed px-4 py-3', pilih[i] ? 'border-aksen-400 bg-aksen-50 text-aksen-800' : 'border-stone-300 text-stone-400')}>{pilih[i] ?? x}</motion.span>
                ))}
              </div>
            </div>}
      </Panggung>
    } />
  );
}

/* ============================== ISI CELAH ============================== */
export function LangkahCelah({ data, selesai, tandai, salah }: PropsLangkah<'celah'>) {
  const jumlah = data.jawaban.length;
  const [isi, setIsi] = useState<(string | null)[]>(selesai ? data.jawaban : Array(jumlah).fill(null));
  const [aktif, setAktif] = useState(0);
  const [status, setStatus] = useState<'diam' | 'benar' | 'salah'>(selesai ? 'benar' : 'diam');
  const kodeTerisi = data.kode.replace(/⟦(\d+)⟧/g, (_, k) => isi[Number(k)] ?? '____');
  const isiCelah = (x: string) => {
    if (status === 'benar') return;
    const b = [...isi]; b[aktif] = x; setIsi(b); setStatus('diam');
    const kosong = b.findIndex((v) => v === null);
    if (kosong >= 0) setAktif(kosong);
  };
  const periksa = () => { const ok = isi.every((x, i) => x === data.jawaban[i]); setStatus(ok ? 'benar' : 'salah'); if (ok) tandai(); else salah?.(); };
  const bagian = data.kode.split(/(⟦\d+⟧)/g);
  return (
    <DuaKolom lebarKiri="lg:w-[38%]" kiri={
      <div>
        <JudulLangkah ikon={<MousePointerClick className="size-4" />} label="Isi bagian yang kosong" judul={data.judul} />
        <TeksAkademi teks={data.instruksi} className="text-[15px] text-stone-600" />
        <div className="mt-5 text-xs font-bold uppercase tracking-wider text-stone-400">Pilihan kepingan</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {data.pilihan.map((x, i) => (
            <motion.button key={x + i} whileTap={{ scale: 0.92 }} whileHover={{ y: -2 }} onClick={() => isiCelah(x)} className="rounded-xl border-2 border-stone-200 bg-permukaan px-3 py-2 font-mono text-[13px] font-semibold text-stone-700 hover:border-aksen-400">{x}</motion.button>
          ))}
        </div>
        <div className="mt-5 flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.96 }} disabled={isi.some((x) => x === null) || status === 'benar'} onClick={periksa} className="h-11 rounded-xl bg-gradient-to-b from-aksen-500 to-aksen-600 px-5 text-sm font-bold text-white shadow-aksen disabled:opacity-40">Periksa</motion.button>
          {status !== 'benar' && <button onClick={() => { setIsi(Array(jumlah).fill(null)); setAktif(0); setStatus('diam'); }} className="flex items-center gap-1.5 text-sm font-semibold text-stone-500"><RotateCcw className="size-3.5" /> Kosongkan</button>}
        </div>
        <AnimatePresence>
          {status !== 'diam' && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={cx('mt-4 rounded-2xl p-4 text-[14.5px]', status === 'benar' ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200' : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200')}>
              {status === 'benar' ? <><div className="mb-1 font-bold">🎉 Lengkap dan benar!</div><TeksAkademi teks={data.penjelasan} /></> : <>Masih ada {isi.filter((x, i) => x !== data.jawaban[i]).length} celah yang belum tepat (ditandai merah). Klik celahnya untuk mengganti.</>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    } kanan={
      <Panggung judul="Kode">
        <div className="permukaan-gelap gulir-gelap h-full overflow-auto bg-arang-900 p-5 font-mono text-[14.5px] leading-[2.1] text-[#eef0f4]">
          <pre className="whitespace-pre-wrap">
            {bagian.map((b, i) => {
              const m = /^⟦(\d+)⟧$/.exec(b);
              if (!m) return <span key={i}>{data.bahasa === 'python' ? warnaiPython(b) : warnai(b)}</span>;
              const k = Number(m[1]);
              const salah = status === 'salah' && isi[k] !== data.jawaban[k];
              return (
                <motion.button key={i} layout onClick={() => { setAktif(k); if (status !== 'benar') { const c = [...isi]; c[k] = null; setIsi(c); setStatus('diam'); } }}
                  className={cx('mx-0.5 inline-flex min-w-[64px] justify-center rounded-lg border-2 px-2 align-middle leading-7',
                    isi[k] ? (salah ? 'border-rose-400 bg-rose-500/20 text-rose-200' : status === 'benar' ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-aksen-400 bg-aksen-500/25 text-white') : aktif === k ? 'animate-pulse border-dashed border-aksen-300 text-aksen-300' : 'border-dashed border-[#5b6372] text-[#5b6372]')}>
                  {isi[k] ?? '____'}
                </motion.button>
              );
            })}
          </pre>
          <TampilanCelahGraf kode={kodeTerisi} siap={!isi.some((x) => x === null)} />
        </div>
      </Panggung>
    } />
  );
}
function TampilanCelahGraf({ kode, siap }: { kode: string; siap: boolean }) {
  const turtle = /@prefix|^\s*\S+:\S*\s+\S+/m.test(kode) && !/SELECT|ASK|WHERE/i.test(kode);
  const { graf, galat } = useTurtle(siap && turtle ? kode : '');
  if (!siap || !turtle) return null;
  return (
    <div className="mt-5 h-72 overflow-hidden rounded-2xl bg-kanvas">
      {galat ? <div className="p-3"><KotakGalat galat={galat} /></div> : <GrafRDF triples={graf.triples} prefiks={graf.prefiks} className="size-full" legenda={false} />}
    </div>
  );
}

/* ============================== JELAJAH GRAF ============================== */
export function LangkahJelajah({ data, selesai, tandai }: PropsLangkah<'jelajah'>) {
  const { graf } = useTurtle(data.ttl);
  const label = (x: Parameters<typeof tampilTerm>[0]) => tampilTerm(x, graf.prefiks);
  const [jalur, setJalur] = useState<string[]>([data.mulai]);
  const kini = jalur[jalur.length - 1];
  const sampai = kini === data.tujuan;
  useEffect(() => { if (sampai && !selesai) tandai(); }, [sampai, selesai, tandai]);
  const keluar = graf.triples.filter((t) => label(t.s) === kini && t.o.t !== 'lit');
  const tetangga = new Set(keluar.map((t) => label(t.o)));
  const sorotTriple = new Set<string>();
  for (let i = 1; i < jalur.length; i++) for (const t of graf.triples) if (label(t.s) === jalur[i - 1] && label(t.o) === jalur[i]) { sorotTriple.add(kunciTriple(t)); break; }
  return (
    <DuaKolom lebarKiri="lg:w-[34%]" kiri={
      <div>
        <JudulLangkah ikon={<Footprints className="size-4" />} label="Jelajahi graf" judul={data.judul} />
        <TeksAkademi teks={data.instruksi} className="text-[15px] text-stone-600" />
        <div className="mt-5 rounded-2xl bg-permukaan p-4 ring-1 ring-stone-200/70">
          <div className="text-xs font-bold uppercase tracking-wider text-stone-400">Jejak langkahmu</div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[13px]">
            {jalur.map((j, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {i > 0 && <ArrowRight className="size-3.5 text-stone-400" />}
                <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} className={cx('rounded-lg px-2 py-1', j === data.tujuan ? 'bg-emerald-500 text-white' : 'bg-aksen-100 text-aksen-800')}>{j}</motion.span>
              </span>
            ))}
          </div>
          <div className="mt-3 text-sm text-stone-500">
            {sampai ? null : tetangga.size ? <>Simpul berkedip <b className="text-amber-600">kuning</b> bisa dituju dari <code className="kode-inline">{kini}</code>. Ikuti arah panah!</> : <>Buntu — tidak ada panah keluar dari <code className="kode-inline">{kini}</code>. Mundur satu langkah.</>}
          </div>
          <div className="mt-3 flex gap-2">
            <button disabled={jalur.length < 2 || sampai} onClick={() => setJalur((j) => j.slice(0, -1))} className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-bold text-stone-600 disabled:opacity-40">↶ Mundur</button>
            <button disabled={sampai && selesai && false} onClick={() => setJalur([data.mulai])} className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-bold text-stone-600">Mulai ulang</button>
          </div>
        </div>
        <AnimatePresence>
          {sampai && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-2xl bg-emerald-50 p-4 text-[14.5px] text-emerald-900 ring-1 ring-emerald-200">
              <div className="mb-1 font-bold">🎉 Sampai di {data.tujuan} dalam {jalur.length - 1} lompatan!</div>
              <TeksAkademi teks={data.penjelasan} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    } kanan={
      <Panggung judul={<>Klik simpul tetangga untuk melompat · posisi sekarang: <code className="kode-inline">{kini}</code></>}>
        <GrafRDF triples={graf.triples} prefiks={graf.prefiks} sorotTriple={sorotTriple} className="size-full"
          gayaSimpul={(s) => { const l = label(s.term); return l === kini ? 'aktif' : jalur.includes(l) ? 'jejak' : !sampai && tetangga.has(l) && s.jenis !== 'lit' ? 'bisa' : undefined; }}
          klikSimpul={(s) => { const l = label(s.term); if (!sampai && tetangga.has(l)) setJalur((j) => [...j, l]); }} />
      </Panggung>
    } />
  );
}
