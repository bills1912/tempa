/**
 * LATIHAN — ruang kerja besar: editor + graf hidup (Turtle) atau editor + hasil + jejak (SPARQL),
 * dengan daftar pemeriksaan, petunjuk bertahap, dan solusi.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Circle, Code2, Eye, FileCode2, Hammer, Lightbulb, Network, Play, Sparkles, Table2, Wand2 } from 'lucide-react';
import type { Langkah } from '../../shared/akademi/tipe.ts';
import { cekSparql, cekTurtle, grafLatihan, type HasilCekSparql } from '../../shared/akademi/cek.ts';
import { kunciTriple } from '../../shared/rdf/model.ts';
import { varTerlihat } from '../../shared/rdf/sparql.ts';
import { Editor } from '../components/Editor';
import { useUmpan } from '../components/umpan';
import { useRayakan } from '../perayaan/Perayaan';
import { cx } from '../components/ui';
import { GrafRDF } from './Graf';
import { JudulLangkah, Panggung } from './Langkah';
import { keteranganJejak, DaftarTriple } from './Walkthrough';
import { KodeSorot, KontrolPutar, KotakGalat, TabelBinding, TeksAkademi } from './umum';

type DataLatihan = Extract<Langkah, { jenis: 'latihan' }>;
const kunciDraf = (id: string) => `tempa:akademi:draf:${id}`;

export function LangkahLatihan({ data, selesai, tandai, idDraf }: { data: DataLatihan; selesai: boolean; tandai: () => void; idDraf: string }) {
  const [kode, setKode] = useState(() => { try { return localStorage.getItem(kunciDraf(idDraf)) ?? data.awal; } catch { return data.awal; } });
  const [petunjuk, setPetunjuk] = useState(0);
  const [lulus, setLulus] = useState(selesai);
  const { konfirmasi } = useUmpan();
  const rayakan = useRayakan();
  const ubah = (v: string) => { setKode(v); try { localStorage.setItem(kunciDraf(idDraf), v.slice(0, 50000)); } catch { /* */ } };
  const berhasil = useCallback(() => {
    if (!lulus) { setLulus(true); rayakan({ jenis: 'lulus', judul: data.judul }); }
    if (!selesai) tandai();
  }, [lulus, selesai, tandai, rayakan, data.judul]);
  const bukaSolusi = async () => {
    if (await konfirmasi({ judul: 'Lihat solusi?', pesan: 'Kode di editor akan diganti dengan solusi. Cobalah dulu sendiri — belajar paling melekat saat kamu berjuang sedikit.', tombol: 'Tampilkan solusi' })) ubah(data.solusi);
  };
  const kiriAtas = (
    <>
      <JudulLangkah ikon={<Hammer className="size-4" />} label={data.mode === 'turtle' ? 'Latihan · tulis data Turtle' : 'Latihan · tulis kueri SPARQL'} judul={data.judul} />
      <TeksAkademi teks={data.instruksi} className="text-[15px] text-stone-600" />
    </>
  );
  const bantuan = (
    <div className="mt-4 space-y-2">
      <AnimatePresence>
        {data.petunjuk.slice(0, petunjuk).map((p, i) => (
          <motion.div key={i} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex gap-2.5 overflow-hidden rounded-2xl bg-amber-50 p-3.5 text-[14px] text-amber-900 ring-1 ring-amber-200">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" /><TeksAkademi teks={p} />
          </motion.div>
        ))}
      </AnimatePresence>
      <div className="flex flex-wrap gap-2 pt-1">
        {petunjuk < data.petunjuk.length && <button onClick={() => setPetunjuk((p) => p + 1)} className="flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800"><Lightbulb className="size-3.5" /> Petunjuk {petunjuk + 1}/{data.petunjuk.length}</button>}
        <button onClick={bukaSolusi} className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-permukaan px-3 py-2 text-xs font-bold text-stone-500 hover:text-stone-800"><Eye className="size-3.5" /> Lihat solusi</button>
        {kode !== data.awal && <button onClick={() => ubah(data.awal)} className="rounded-xl px-3 py-2 text-xs font-bold text-stone-400 hover:text-stone-700">Kembalikan kode awal</button>}
      </div>
    </div>
  );
  return data.mode === 'turtle'
    ? <LatihanTurtle data={data} kode={kode} ubah={ubah} kiriAtas={kiriAtas} bantuan={bantuan} lulus={lulus} berhasil={berhasil} />
    : <LatihanSparql data={data} kode={kode} ubah={ubah} kiriAtas={kiriAtas} bantuan={bantuan} lulus={lulus} berhasil={berhasil} />;
}

function DaftarCek({ cek, lulus }: { cek: { pesan: string; ok: boolean }[]; lulus: boolean }) {
  return (
    <div className={cx('mt-5 rounded-2xl p-4 ring-1 transition-colors', lulus ? 'bg-emerald-50 ring-emerald-200' : 'bg-permukaan ring-stone-200/70')}>
      <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-500">
        <span>Pemeriksaan</span><span className="angka">{cek.filter((c) => c.ok).length}/{cek.length}</span>
      </div>
      <ul className="space-y-1.5">
        {cek.map((c, i) => (
          <motion.li key={i} layout className="flex items-start gap-2 text-[14px]">
            <motion.span key={String(c.ok)} initial={{ scale: 0.4 }} animate={{ scale: 1 }} className="mt-0.5">
              {c.ok ? <CheckCircle2 className="size-4 text-emerald-500" /> : <Circle className="size-4 text-stone-300" />}
            </motion.span>
            <span className={c.ok ? 'text-stone-700' : 'text-stone-500'}><TeksAkademi teks={c.pesan} /></span>
          </motion.li>
        ))}
      </ul>
      {lulus && <div className="mt-3 flex items-center gap-2 text-sm font-bold text-emerald-700"><Sparkles className="size-4" /> Latihan selesai — lanjutkan ke langkah berikutnya!</div>}
    </div>
  );
}

/* ============================== TURTLE ============================== */
function LatihanTurtle({ data, kode, ubah, kiriAtas, bantuan, lulus, berhasil }: {
  data: Extract<DataLatihan, { mode: 'turtle' }>; kode: string; ubah: (v: string) => void; kiriAtas: React.ReactNode; bantuan: React.ReactNode; lulus: boolean; berhasil: () => void;
}) {
  const [tunda, setTunda] = useState(kode);
  useEffect(() => { const t = window.setTimeout(() => setTunda(kode), 350); return () => clearTimeout(t); }, [kode]);
  const hasil = useMemo(() => cekTurtle(data, tunda), [data, tunda]);
  const semuaOk = !hasil.galat && hasil.hasil.every((c) => c.ok);
  const [diperiksa, setDiperiksa] = useState(false);
  const periksa = useCallback(() => { setDiperiksa(true); if (semuaOk) berhasil(); }, [semuaOk, berhasil]);
  const sebelum = useRef(0);
  const [baru, setBaru] = useState<Set<string>>(new Set());
  useEffect(() => {
    const k = hasil.graf.triples.map(kunciTriple);
    if (k.length > sebelum.current) setBaru(new Set(k.slice(sebelum.current)));
    sebelum.current = k.length;
    const t = window.setTimeout(() => setBaru(new Set()), 1400);
    return () => clearTimeout(t);
  }, [hasil.graf]);
  return (
    <div className="flex flex-col gap-5 xl:flex-row">
      <div className="min-w-0 xl:w-[30%] xl:shrink-0">
        {kiriAtas}
        <DaftarCek cek={hasil.hasil.map((c) => ({ ...c, ok: c.ok && !hasil.galat }))} lulus={lulus} />
        <motion.button whileTap={{ scale: 0.96 }} onClick={periksa} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-aksen-500 to-aksen-600 text-[15px] font-bold text-white shadow-aksen">
          <Wand2 className="size-4" /> Periksa latihan <kbd className="rounded bg-white/20 px-1.5 text-[10px]">Ctrl ↵</kbd>
        </motion.button>
        {diperiksa && !semuaOk && !lulus && <p className="mt-2 text-sm text-rose-600">{hasil.galat ? 'Perbaiki galat dulu (lihat kotak merah).' : 'Masih ada pemeriksaan yang belum hijau.'}</p>}
        {bantuan}
      </div>
      <div className="grid min-w-0 flex-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-600"><FileCode2 className="size-4 text-aksen-500" /> data.ttl</div>
          <Editor nilai={kode} ubah={ubah} bahasa="turtle" jalankan={periksa} tinggi="h-[min(70vh,680px)] min-h-[420px]" />
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-600"><Network className="size-4 text-aksen-500" /> Graf hidup <span className="ml-auto rounded-full bg-aksen-100 px-2.5 py-0.5 text-xs text-aksen-700 angka">{hasil.graf.ukuran} triple</span></div>
          <Panggung className="!h-[min(70vh,680px)] !min-h-[420px]">
            {hasil.galat && <div className="absolute inset-x-3 top-3 z-10"><KotakGalat galat={hasil.galat} /></div>}
            <div className={cx('flex h-full flex-col transition-opacity', hasil.galat && 'opacity-40')}>
              <GrafRDF triples={hasil.graf.triples} prefiks={hasil.graf.prefiks} sorotTriple={baru} className="min-h-0 flex-1" kosong="Mulai ketik Turtle di editor — graf akan tumbuh di sini secara langsung." />
              {hasil.graf.ukuran > 0 && <DaftarTriple triples={hasil.graf.triples} prefiks={hasil.graf.prefiks} judul="Semua triple (subjek · predikat · objek)" />}
            </div>
          </Panggung>
        </div>
      </div>
    </div>
  );
}

/* ============================== SPARQL ============================== */
function LatihanSparql({ data, kode, ubah, kiriAtas, bantuan, lulus, berhasil }: {
  data: Extract<DataLatihan, { mode: 'sparql' }>; kode: string; ubah: (v: string) => void; kiriAtas: React.ReactNode; bantuan: React.ReactNode; lulus: boolean; berhasil: () => void;
}) {
  const graf = useMemo(() => grafLatihan(data.data, data.inferensi), [data.data, data.inferensi]);
  const [hasil, setHasil] = useState<HasilCekSparql | null>(null);
  const [tab, setTab] = useState<'hasil' | 'langkah' | 'data'>('hasil');
  const [i, setI] = useState(0);
  const jalankan = useCallback(() => {
    const h = cekSparql(data, kode, graf);
    setHasil(h); setI(0);
    if (h.ok) berhasil();
  }, [data, kode, graf, berhasil]);
  const p = hasil?.pengguna;
  const jejak = p && p.jenis !== 'update' ? p.jejak : [];
  const j = jejak[i];
  const sorot = useMemo(() => {
    if (!p) return new Set<string>();
    if (p.jenis === 'update') return new Set(p.ditambah.map(kunciTriple));
    if (tab === 'langkah' && j) return new Set(j.triples.map(kunciTriple));
    return new Set(p.jejak.flatMap((x) => x.triples.map(kunciTriple)));
  }, [p, tab, j]);
  const grafTampil = p?.jenis === 'update' ? p.graf : graf;
  const cek = hasil?.cek ?? [{ pesan: 'Jalankan kuerimu untuk diperiksa', ok: false }];
  return (
    <div className="flex flex-col gap-5 xl:flex-row">
      <div className="min-w-0 xl:w-[30%] xl:shrink-0">
        {kiriAtas}
        <DaftarCek cek={cek} lulus={lulus} />
        {bantuan}
      </div>
      <div className="grid min-w-0 flex-1 gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-stone-600"><Code2 className="size-4 text-aksen-500" /> kueri.rq</div>
          <Editor nilai={kode} ubah={ubah} bahasa="sparql" jalankan={jalankan} tinggi="h-[min(42vh,420px)] min-h-[260px]" />
          <motion.button whileTap={{ scale: 0.96 }} onClick={jalankan} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-aksen-500 to-aksen-600 text-[15px] font-bold text-white shadow-aksen">
            <Play className="size-4" /> Jalankan & periksa <kbd className="rounded bg-white/20 px-1.5 text-[10px]">Ctrl ↵</kbd>
          </motion.button>
          {hasil?.galat && <KotakGalat galat={hasil.galat} jenis="SPARQL" />}
          <div className="min-h-[180px] flex-1">
            {p?.jenis === 'select' && (
              <div className="flex h-full max-h-[34vh] flex-col">
                <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500"><Table2 className="size-3.5" /> Hasilmu · {p.baris.length} baris
                  {hasil?.solusi?.jenis === 'select' && <span className="ml-auto normal-case text-stone-400">diharapkan {hasil.solusi.baris.length} baris</span>}</div>
                <TabelBinding vars={p.vars} baris={p.baris} prefiks={p.prefiks} />
              </div>
            )}
            {p?.jenis === 'ask' && <div className={cx('grid h-28 place-items-center rounded-2xl text-3xl font-extrabold', p.nilai ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600')}>{String(p.nilai)}</div>}
            {p?.jenis === 'update' && <div className="rounded-2xl bg-permukaan p-4 text-sm text-stone-600 ring-1 ring-stone-200/70"><b className="text-emerald-600">+{p.ditambah.length}</b> triple ditambah, <b className="text-rose-600">−{p.dihapus.length}</b> dihapus. Graf sekarang berisi {p.graf.ukuran} triple.</div>}
            {p?.jenis === 'construct' && <DaftarTriple triples={p.triples} prefiks={p.prefiks} judul={`${p.triples.length} triple terbentuk`} />}
            {!p && !hasil?.galat && <div className="grid h-full place-items-center rounded-2xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-400">Hasil kueri akan muncul di sini.</div>}
          </div>
        </div>
        <Panggung className="!h-[min(78vh,760px)]" judul={
          <div className="flex w-full items-center gap-1">
            {([['hasil', 'Graf'], ['langkah', 'Putar langkah'], ['data', 'Data Turtle']] as const).map(([k, l]) => (
              <button key={k} disabled={k === 'langkah' && !jejak.length} onClick={() => { setTab(k); setI(0); }}
                className={cx('rounded-lg px-3 py-1.5 text-xs font-bold transition disabled:opacity-35', tab === k ? 'bg-aksen-600 text-white' : 'text-stone-500 hover:bg-stone-100')}>{l}</button>
            ))}
            <span className="ml-auto text-xs font-semibold text-stone-400 angka">{grafTampil.ukuran} triple</span>
          </div>
        }>
          {tab === 'data' ? <div className="h-full overflow-auto p-4"><KodeSorot kode={data.data} className="!shadow-none" /></div> : (
            <div className="flex h-full flex-col">
              {tab === 'langkah' && j && (
                <div className="space-y-3 border-b border-stone-200/70 bg-permukaan/85 p-3">
                  <KontrolPutar i={i} n={jejak.length} ke={(k) => setI(Math.max(0, Math.min(jejak.length - 1, k)))} labelAkhir="Langkah terakhir" />
                  <div className="text-[14px] text-stone-700"><TeksAkademi teks={keteranganJejak(j, i === jejak.findIndex((x) => x.jenis === 'pola'))} /></div>
                </div>
              )}
              <GrafRDF triples={grafTampil.triples} prefiks={grafTampil.prefiks} sorotTriple={sorot} redup={sorot.size > 0} className="min-h-0 flex-1" />
              {tab === 'langkah' && j && (
                <div className="h-40 border-t border-stone-200/70 bg-permukaan/85 p-2">
                  <TabelBinding vars={[...new Set(j.contoh.flatMap((b) => Object.keys(b)))].filter(varTerlihat)} baris={j.contoh} prefiks={grafTampil.prefiks} maks={12} />
                </div>
              )}
            </div>
          )}
        </Panggung>
      </div>
    </div>
  );
}
