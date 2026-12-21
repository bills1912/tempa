/** Renderer materi Modul Belajar: paragraf, subjudul, poin, blok kode Python bersorot, perbandingan PEP 8, tabel, catatan. */
import { Suspense, lazy, useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, Check, ExternalLink, Info, Play, X } from 'lucide-react';
import type { BlokMateri } from '../../shared/kurikulum/tipe.ts';
import { SEMUA_ATURAN, labelAturan, type Aturan } from '../../shared/modul/pep8.ts';
import { TeksKaya, cx, Konten } from './ui';
import { bisaDicoba, programContoh } from '../../shared/modul/rust-contoh.ts';
import { tx } from '../lib/bahasa';
import { warnaiPy, warnaiRs } from '../lib/sorot';

const ContohRust = lazy(() => import('./ContohRust'));
const VisualModul = lazy(() => import('../modulvisual'));

export function KodePython({ kode, judul, className, bahasa }: { kode: string; judul?: string; className?: string; bahasa?: string }) {
  const baris = kode.replace(/\n$/, '').split('\n');
  return (
    <div className={cx('permukaan-gelap overflow-hidden rounded-2xl bg-arang-900 ring-1 ring-arang-800', className)}>
      {judul && <div className="border-b border-white/10 px-4 py-2 text-xs font-semibold text-stone-400"><Konten teks={judul} /></div>}
      <div translate="no" className="notranslate gulir-gelap overflow-x-auto py-3 font-mono text-[13px] leading-[1.7] text-[#eef0f4]">
        {baris.map((b, i) => (
          <div key={i} className="flex pr-4">
            <span className="w-9 shrink-0 select-none pr-3 text-right text-[#5b6372]">{i + 1}</span>
            <span className="whitespace-pre">{b ? (bahasa === 'rust' ? warnaiRs(b) : warnaiPy(b)) : ' '}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LencanaAturan({ a, className }: { a: Aturan; className?: string }) {
  const pep = a.sumber === 'PEP 8';
  return <span className={cx('inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[11px] font-extrabold', pep ? 'bg-emerald-600 text-white' : 'bg-stone-200 text-stone-700', className)}>{labelAturan(a)}</span>;
}

export function KartuAturan({ a }: { a: Aturan }) {
  return (
    <div className="rounded-xl border border-emerald-100 bg-permukaan p-3 text-[13.5px]">
      <div className="flex flex-wrap items-center gap-1.5">
        <LencanaAturan a={a} />
        <a href={a.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-stone-800 hover:text-aksen-700">{a.bagian}<ExternalLink className="size-3 text-stone-400" /></a>
        {a.kode?.map((k) => <code key={k} className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-stone-600">{k}</code>)}
      </div>
      {a.kutipan && <blockquote className="mt-2 border-l-2 border-emerald-400 pl-2.5 italic text-stone-600" lang="en">“{a.kutipan}”</blockquote>}
      <p className="mt-1.5 text-stone-700"><TeksKaya teks={a.arti} /></p>
    </div>
  );
}

function BlokKode({ b, bahasa }: { b: Extract<BlokMateri, { t: 'kode' }>; bahasa?: string }) {
  const [buka, setBuka] = useState(false);
  const bisa = bahasa === 'rust' && bisaDicoba(b);
  return (
    <div>
      <div className="relative">
        <KodePython kode={b.kode} judul={b.judul} bahasa={bahasa} />
        {bisa && !buka && (
          <button type="button" onClick={() => setBuka(true)} className="absolute right-2 top-1.5 inline-flex items-center gap-1 rounded-lg bg-aksen-600 px-2.5 py-1 text-xs font-bold text-white shadow hover:bg-aksen-700">
            <Play className="size-3.5" />{" "}{tx("Jalankan")}{" "}</button>
        )}
      </div>
      {b.catatan && <p className="mt-1.5 px-1 text-[13px] text-stone-500"><TeksKaya teks={b.catatan} /></p>}
      {buka && <Suspense fallback={<div className="mt-2 text-xs text-stone-500">{tx("Memuat editor…")}</div>}><ContohRust awal={programContoh(b)} tutup={() => setBuka(false)} /></Suspense>}
    </div>
  );
}

function Blok({ b, bahasa }: { b: BlokMateri; bahasa?: string }) {
  switch (b.t) {
    case 'h': return <h3 className="pt-1 text-base font-extrabold text-stone-900"><Konten teks={b.teks} /></h3>;
    case 'p': return <p><TeksKaya teks={b.teks} /></p>;
    case 'poin': return <ul className="space-y-1.5">{b.item.map((x, i) => <li key={i} className="flex gap-2.5"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-aksen-500" /><span><TeksKaya teks={x} /></span></li>)}</ul>;
    case 'kode': return <BlokKode b={b} bahasa={bahasa} />;
    case 'pep8': return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5">
        <div className="mb-1.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-emerald-700"><span className="rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] text-white">{bahasa === 'rust' ? tx("Gaya Rust") : 'PEP 8'}</span>{" "}{tx("Gaya penulisan")}</div>
        <p className="text-[14px]"><TeksKaya teks={b.teks} /></p>
        {!!b.aturan?.length && <div className="mt-3 space-y-2">{b.aturan.map((id) => SEMUA_ATURAN[id] && <KartuAturan key={id} a={SEMUA_ATURAN[id]} />)}</div>}
        {(b.buruk || b.baik) && (
          <div className="mt-3 grid gap-2 lg:grid-cols-2">
            {b.buruk && <div><div className="mb-1 flex items-center gap-1 text-xs font-bold text-rose-600"><X className="size-3.5" />{" "}{tx("Hindari")}</div><KodePython kode={b.buruk} className="ring-rose-400/40" bahasa={bahasa} /></div>}
            {b.baik && <div><div className="mb-1 flex items-center gap-1 text-xs font-bold text-emerald-700"><Check className="size-3.5" />{" "}{tx("Lebih baik")}</div><KodePython kode={b.baik} className="ring-emerald-400/40" bahasa={bahasa} /></div>}
          </div>
        )}
      </div>
    );
    case 'tabel': return (
      <div className="overflow-x-auto rounded-2xl border border-stone-200">
        <table className="w-full text-left text-[13.5px]">
          <thead className="bg-stone-100/80"><tr>{b.kolom.map((k) => <th key={k} className="px-3 py-2 font-bold text-stone-600">{k}</th>)}</tr></thead>
          <tbody>{b.baris.map((r, i) => <tr key={i} className="border-t border-stone-100">{r.map((c, j) => <td key={j} className="px-3 py-2 align-top text-stone-700"><TeksKaya teks={c} /></td>)}</tr>)}</tbody>
        </table>
      </div>
    );
    case 'langkah': return (
      <ol className="space-y-2">{b.item.map((x, i) => (
        <li key={i} className="flex gap-3"><span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg bg-aksen-100 text-xs font-extrabold text-aksen-700">{i + 1}</span><span className="min-w-0 flex-1"><TeksKaya teks={x} /></span></li>
      ))}</ol>
    );
    case 'awas': return <div className="flex gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-[14px] text-amber-950"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" /><span><TeksKaya teks={b.teks} /></span></div>;
    case 'visual': return <Suspense fallback={<div className="grid h-72 place-items-center rounded-3xl bg-arang-900 text-sm text-stone-400 permukaan-gelap">{tx('Menyiapkan visual…')}</div>}><VisualModul id={b.id} skenario={b.skenario} /></Suspense>;
    case 'info': return <div className="flex gap-2.5 rounded-2xl bg-sky-50 p-3.5 text-[14px] text-sky-950"><Info className="mt-0.5 size-4 shrink-0 text-sky-600" /><span><TeksKaya teks={b.teks} /></span></div>;
  }
}

export function Materi({ blok, bahasa }: { blok: BlokMateri[]; bahasa?: string }) {
  return (
    <div className="space-y-4">
      {blok.map((b, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.3) }}><Blok b={b} bahasa={bahasa} /></motion.div>
      ))}
    </div>
  );
}
