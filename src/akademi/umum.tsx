/** Bagian bersama Akademi: teks kaya, blok kode bersorot, avatar pemeran, kontrol putar, tabel binding. */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { parseTurtle } from '../../shared/rdf/turtle.ts';
import { GalatRDF, Graf, tampilTerm } from '../../shared/rdf/model.ts';
import type { Baris } from '../../shared/rdf/sparql.ts';
import type { Pemeran } from '../../shared/akademi/tipe.ts';
import { cx, pegas } from '../components/ui';
import { useKonten } from '../lib/terjemahKonten';

/* ---------- teks: [[kode]] dan **tebal**, paragraf dipisah baris kosong ---------- */
function Sebaris({ teks: asli }: { teks: string }) {
  const teks = useKonten(asli);
  const bagian = teks.split(/(\[\[.+?\]\]|\*\*.+?\*\*)/g);
  return <>{bagian.map((b, i) => b.startsWith('[[') ? <code key={i} className="kode-inline whitespace-pre-wrap">{b.slice(2, -2)}</code>
    : b.startsWith('**') ? <strong key={i} className="font-bold text-stone-900">{b.slice(2, -2)}</strong> : <span key={i}>{b}</span>)}</>;
}
export function TeksAkademi({ teks, className }: { teks: string; className?: string }) {
  const paragraf = teks.trim().split(/\n\s*\n/);
  return (
    <div className={cx('space-y-3 leading-relaxed', className)}>
      {paragraf.map((p, i) => {
        const baris = p.split('\n');
        if (baris.every((b) => /^\s*[-•]\s/.test(b))) return <ul key={i} className="ml-1 space-y-1.5">{baris.map((b, k) => <li key={k} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-aksen-500" /><span><Sebaris teks={b.replace(/^\s*[-•]\s/, '')} /></span></li>)}</ul>;
        if (baris.length > 1 && baris.every((b) => /^\s*\|/.test(b))) {
          const isi = baris.filter((b) => !/^\s*\|[\s:|-]+\|\s*$/.test(b)).map((b) => b.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
          const [kepala, ...badan] = isi;
          return (
            <div key={i} className="overflow-x-auto rounded-2xl ring-1 ring-stone-200/80">
              <table className="w-full text-left text-[13.5px]">
                <thead className="bg-stone-100/80"><tr>{kepala.map((c, k) => <th key={k} className="px-3 py-2 font-bold text-stone-700"><Sebaris teks={c} /></th>)}</tr></thead>
                <tbody>{badan.map((r, k) => <tr key={k} className="border-t border-stone-100 bg-permukaan">{r.map((c, j) => <td key={j} className="px-3 py-2 align-top text-stone-600"><Sebaris teks={c} /></td>)}</tr>)}</tbody>
              </table>
            </div>
          );
        }
        if (baris.every((b) => /^\s*\d+\.\s/.test(b))) return <ol key={i} className="ml-1 space-y-1.5">{baris.map((b, k) => <li key={k} className="flex gap-2"><span className="grid size-5 shrink-0 place-items-center rounded-md bg-aksen-100 text-[11px] font-bold text-aksen-700">{k + 1}</span><span><Sebaris teks={b.replace(/^\s*\d+\.\s/, '')} /></span></li>)}</ol>;
        return <p key={i}><Sebaris teks={p.replace(/\n/g, ' ')} /></p>;
      })}
    </div>
  );
}

/* ---------- pewarnaan sintaks ringan (Turtle/SPARQL) ---------- */
const POLA = /("""[\s\S]*?"""|"(?:[^"\\\n]|\\.)*"(?:@[A-Za-z-]+|\^\^[\w:]+)?|'(?:[^'\\\n]|\\.)*')|(#[^\n]*)|(<[^\s<>"]*>)|([?$][A-Za-z_]\w*)|(@prefix|@base|\b(?:PREFIX|SELECT|DISTINCT|WHERE|FILTER|OPTIONAL|UNION|ORDER|BY|ASC|DESC|LIMIT|OFFSET|GROUP|HAVING|COUNT|SUM|AVG|MIN|MAX|AS|ASK|CONSTRUCT|INSERT|DELETE|DATA|BIND|VALUES|MINUS|NOT|EXISTS|IN|a)\b)|([A-Za-z_][\w-]*:[\w-]*|_:[\w-]+)|(\b\d+(?:\.\d+)?\b)/g;
export function warnai(baris: string): ReactNode[] {
  const out: ReactNode[] = [];
  let akhir = 0, k = 0;
  for (const m of baris.matchAll(POLA)) {
    if (m.index! > akhir) out.push(baris.slice(akhir, m.index));
    const [teks, str, kom, iri, v, kata, pn, angka] = m;
    const kelas = str ? 'text-[#a7d98a]' : kom ? 'italic text-[#7b8394]' : iri ? 'text-[#7cc7ff]' : v ? 'text-[#ffd08a]' : kata ? 'font-semibold text-[var(--a-300)]' : pn ? 'text-[#e7c6ff]' : angka ? 'text-[#f7c873]' : '';
    out.push(<span key={k++} className={kelas}>{teks}</span>);
    akhir = m.index! + teks.length;
  }
  if (akhir < baris.length) out.push(baris.slice(akhir));
  return out;
}

/* ---------- pewarnaan sintaks ringan (Python) ---------- */
const POLA_PY = /("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(#[^\n]*)|(\b(?:def|class|return|if|elif|else|for|in|while|import|from|as|with|not|and|or|is|None|True|False|lambda|yield|try|except|raise|pass|continue|break|self|super)\b)|(@\w+)|(\b[A-Za-z_]\w*(?=\())|(\b\d+(?:\.\d+)?(?:e-?\d+)?\b)/g;
export function warnaiPython(baris: string): ReactNode[] {
  const out: ReactNode[] = [];
  let akhir = 0, k = 0;
  for (const m of baris.matchAll(POLA_PY)) {
    if (m.index! > akhir) out.push(baris.slice(akhir, m.index));
    const [teks, str, kom, kata, dekor, fungsi, angka] = m;
    const kelas = str ? 'text-[#a7d98a]' : kom ? 'italic text-[#7b8394]' : kata ? 'font-semibold text-[var(--a-300)]' : dekor ? 'text-[#ffd08a]' : fungsi ? 'text-[#7cc7ff]' : angka ? 'text-[#f7c873]' : '';
    out.push(<span key={k++} className={kelas}>{teks}</span>);
    akhir = m.index! + teks.length;
  }
  if (akhir < baris.length) out.push(baris.slice(akhir));
  return out;
}

export function KodeSorot({ kode, aktif = [], redup = [], className, nomor = true, bahasa }: { kode: string; aktif?: number[]; redup?: number[]; className?: string; nomor?: boolean; bahasa?: 'python' | 'turtle' | 'sparql' | 'teks' }) {
  const baris = kode.replace(/\n$/, '').split('\n');
  const warna = bahasa === 'python' ? warnaiPython : bahasa === 'teks' ? (b: string) => [b] : warnai;
  return (
    <div className={cx('permukaan-gelap gulir-gelap overflow-auto rounded-[20px] bg-arang-900 py-3 font-mono text-[13.5px] leading-[1.75] text-[#eef0f4] shadow-melayang ring-1 ring-arang-800', className)}>
      {baris.map((b, i) => {
        const on = aktif.includes(i + 1);
        return (
          <div key={i} className={cx('relative flex pr-4 transition-opacity duration-300', redup.includes(i + 1) && 'opacity-35')}>
            {on && <motion.span layoutId="baris-aktif" transition={pegas} className="absolute inset-0 border-l-[3px] border-aksen-400 bg-[color-mix(in_oklab,var(--a-400)_20%,transparent)]" />}
            {nomor && <span className={cx('relative w-10 shrink-0 select-none pr-3 text-right', on ? 'text-aksen-300' : 'text-[#5b6372]')}>{i + 1}</span>}
            <span className="relative whitespace-pre-wrap break-words pl-1">{b ? warna(b) : ' '}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- pemeran ---------- */
export const PEMERAN: Record<Pemeran, { nama: string; peran: string; emoji: string; warna: string }> = {
  ratna: { nama: 'Bu Ratna', peran: 'Kepala Pustaka Lontar', emoji: '👩🏽‍🏫', warna: 'bg-amber-100 ring-amber-300' },
  dika: { nama: 'Dika', peran: 'Rekan magang', emoji: '🧑🏻‍💻', warna: 'bg-sky-100 ring-sky-300' },
  kamu: { nama: 'Kamu', peran: 'Petugas data baru', emoji: '🙂', warna: 'bg-aksen-100 ring-aksen-300' },
  narator: { nama: '', peran: '', emoji: '📖', warna: 'bg-stone-100 ring-stone-300' },
};

type DataPemeran = { nama: string; peran: string; emoji: string };
/** Label kartu langkah materi (per kursus). */
export const KonteksLabel = createContext('Catatan Bu Ratna');
/** Kursus dapat mengganti nama/peran pemeran (gambar tetap sama). */
export const KonteksPemeran = createContext<Partial<Record<Pemeran, DataPemeran>>>({});
export function usePemeran(siapa: Pemeran) {
  const ganti = useContext(KonteksPemeran);
  return { ...PEMERAN[siapa], ...ganti[siapa] };
}

/** Avatar 3D pemeran (grafis Canva di /img/pemeran). */
export function AvatarPemeran({ siapa, className }: { siapa: Pemeran; className?: string }) {
  const p = usePemeran(siapa);
  return (
    <span className={cx('relative block shrink-0 overflow-hidden rounded-2xl bg-stone-100 ring-2 ring-offset-2 ring-offset-[var(--permukaan)]', p.warna, className)} title={p.nama ? `${p.nama} — ${p.peran}` : undefined}>
      <img src={`/img/pemeran/${siapa}.webp`} alt={p.nama || 'Narator'} width={96} height={96} loading="lazy" decoding="async" className="size-full object-cover" draggable={false} />
    </span>
  );
}

export function Gelembung({ siapa, teks, baru }: { siapa: Pemeran; teks: string; baru?: boolean }) {
  const p = usePemeran(siapa);
  if (siapa === 'narator') return (
    <motion.div initial={baru ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={pegas} className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/60 px-4 py-3 text-[14.5px] italic text-stone-600">
      <TeksAkademi teks={teks} />
    </motion.div>
  );
  const kanan = siapa === 'kamu';
  return (
    <motion.div initial={baru ? { opacity: 0, y: 12, scale: 0.97 } : false} animate={{ opacity: 1, y: 0, scale: 1 }} transition={pegas} className={cx('flex items-end gap-2.5', kanan && 'flex-row-reverse')}>
      <motion.span initial={baru ? { scale: 0.6, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={pegas} className="shrink-0">
        <AvatarPemeran siapa={siapa} className="size-9 sm:size-11" />
      </motion.span>
      <div className={cx('min-w-0 max-w-[calc(100%-3rem)] rounded-[20px] sm:max-w-[85%] px-4 py-3 text-[15px] shadow-lembut', kanan ? 'rounded-br-md bg-aksen-600 text-white [&_strong]:text-white [&_.kode-inline]:bg-white/20 [&_.kode-inline]:text-white' : 'rounded-bl-md bg-permukaan text-stone-700 ring-1 ring-stone-200/70')}>
        {!kanan && <div className="mb-0.5 text-[11px] font-bold uppercase tracking-wider text-stone-400">{p.nama}</div>}
        <TeksAkademi teks={teks} />
      </div>
    </motion.div>
  );
}

/* ---------- kontrol putar langkah (gaya walkthrough) ---------- */
export function KontrolPutar({ i, n, ke, labelAkhir = 'Selesai' }: { i: number; n: number; ke: (i: number) => void; labelAkhir?: string }) {
  const [putar, setPutar] = useState(false);
  const [cepat, setCepat] = useState(1);
  useEffect(() => {
    if (!putar) return;
    if (i >= n - 1) { setPutar(false); return; }
    const t = window.setTimeout(() => ke(i + 1), 2600 / cepat);
    return () => clearTimeout(t);
  }, [putar, i, n, ke, cepat]);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button onClick={() => { setPutar(false); ke(0); }} className="grid size-10 place-items-center rounded-xl border border-stone-200 bg-permukaan text-stone-500 hover:text-stone-800" aria-label="Ulang dari awal"><RotateCcw className="size-4" /></button>
      <button disabled={i === 0} onClick={() => { setPutar(false); ke(i - 1); }} className="grid size-10 place-items-center rounded-xl border border-stone-200 bg-permukaan text-stone-600 hover:text-stone-900 disabled:opacity-40" aria-label="Langkah sebelumnya"><ChevronLeft className="size-5" /></button>
      <motion.button whileTap={{ scale: 0.95 }} onClick={() => { if (i >= n - 1) ke(0); setPutar((v) => !v); }} className="flex h-10 items-center gap-2 rounded-xl bg-stone-900 px-4 text-sm font-bold text-permukaan">
        {putar ? <><Pause className="size-4" /> Jeda</> : <><Play className="size-4" /> Putar otomatis</>}
      </motion.button>
      <motion.button whileTap={{ scale: 0.95 }} disabled={i >= n - 1} onClick={() => { setPutar(false); ke(i + 1); }} className="flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-b from-aksen-500 to-aksen-600 px-4 text-sm font-bold text-white shadow-aksen disabled:opacity-40">
        {i >= n - 1 ? labelAkhir : <>Langkah berikut <SkipForward className="size-4" /></>}
      </motion.button>
      <button onClick={() => setCepat((c) => (c === 1 ? 2 : c === 2 ? 0.5 : 1))} className="h-10 rounded-xl border border-stone-200 bg-permukaan px-3 text-xs font-bold text-stone-500 angka" title="Kecepatan putar otomatis">{cepat}×</button>
      <div className="ml-auto flex items-center gap-1">
        {Array.from({ length: n }, (_, k) => (
          <button key={k} onClick={() => { setPutar(false); ke(k); }} aria-label={`Langkah ${k + 1}`} className={cx('h-2 rounded-full transition-all', k === i ? 'w-6 bg-aksen-500' : k < i ? 'w-2 bg-aksen-300' : 'w-2 bg-stone-200')} />
        ))}
      </div>
    </div>
  );
}

/* ---------- tabel binding hasil SPARQL ---------- */
export function TabelBinding({ vars, baris, prefiks, sorotVar, maks = 50, kosong = 'Tidak ada baris.' }: { vars: string[]; baris: Baris[]; prefiks: Record<string, string>; sorotVar?: Set<string>; maks?: number; kosong?: string }) {
  if (!vars.length) return <div className="rounded-2xl bg-stone-50 px-4 py-3 text-sm text-stone-500">{baris.length} baris (belum ada variabel terikat).</div>;
  return (
    <div className="gulir-gelap max-h-full overflow-auto rounded-2xl border border-stone-200/80 bg-permukaan">
      <table className="w-full text-left text-[13px]">
        <thead className="sticky top-0 bg-stone-50">
          <tr>
            <th className="w-10 px-3 py-2 text-[11px] font-bold text-stone-400">#</th>
            {vars.map((v) => <th key={v} className={cx('px-3 py-2 font-mono text-[12.5px] font-bold', sorotVar?.has(v) ? 'text-aksen-700' : 'text-stone-600')}>?{v}</th>)}
          </tr>
        </thead>
        <tbody>
          {baris.slice(0, maks).map((b, i) => (
            <motion.tr key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 12) * 0.03 }} className="border-t border-stone-100">
              <td className="px-3 py-1.5 text-[11px] text-stone-400 angka">{i + 1}</td>
              {vars.map((v) => <td key={v} className={cx('px-3 py-1.5 font-mono', b[v] ? (sorotVar?.has(v) ? 'font-semibold text-aksen-700' : 'text-stone-700') : 'text-stone-300')}>{b[v] ? tampilTerm(b[v], prefiks) : '—'}</td>)}
            </motion.tr>
          ))}
        </tbody>
      </table>
      {!baris.length && <div className="px-4 py-6 text-center text-sm text-stone-400">{kosong}</div>}
      {baris.length > maks && <div className="border-t border-stone-100 px-4 py-2 text-xs text-stone-400">… dan {baris.length - maks} baris lain</div>}
    </div>
  );
}

/* ---------- parsing aman ---------- */
export type HasilParse = { graf: Graf; galat: GalatRDF | null };
export function parseAman(ttl: string): HasilParse {
  try { return { graf: parseTurtle(ttl).graf, galat: null }; }
  catch (e) { return { graf: new Graf(), galat: e instanceof GalatRDF ? e : new GalatRDF(String((e as Error).message ?? e), 1, 1) }; }
}
export function useTurtle(ttl: string) { return useMemo(() => parseAman(ttl), [ttl]); }

export function KotakGalat({ galat, jenis = 'Turtle' }: { galat: GalatRDF; jenis?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800 ring-1 ring-rose-200">
      <div className="text-xs font-bold uppercase tracking-wider text-rose-500">Galat {jenis} · baris {galat.baris}, kolom {galat.kolom}</div>
      <div className="mt-1">{galat.message}</div>
    </motion.div>
  );
}

export function Lencana({ children, warna = 'aksen' }: { children: ReactNode; warna?: 'aksen' | 'hijau' | 'ungu' | 'stone' }) {
  const g = { aksen: 'bg-aksen-100 text-aksen-700', hijau: 'bg-emerald-100 text-emerald-700', ungu: 'bg-purple-100 text-purple-700', stone: 'bg-stone-100 text-stone-600' }[warna];
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider', g)}>{children}</span>;
}
export { ChevronRight };
