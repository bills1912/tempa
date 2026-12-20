/**
 * Explainer ARSITEKTUR: graf modul RF-DETR Large yang bisa di-drill-down (LWDETR → decoder → layer → MSDeformAttn, dst.).
 * Titik data mengalir di setiap sisi, sorotan otomatis mengikuti urutan forward, popup berisi kode & bentuk tensor.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, FileCode2, Layers, MousePointerClick, Pause, Play } from 'lucide-react';
import { cx } from '../../components/ui';
import { KodeSorot, TeksAkademi } from '../umum';
import { GRAF as GRAF_RFDETR, type Graf, type JenisSimpul, type Simpul } from './arsitektur-data';
import { PopupMelayang } from './Popup';

const W0 = 130, H0 = 64;
const ukuran = (s: Simpul) => ({ w: s.w ?? W0, h: s.h ?? H0 });
const angka = (n: number) => (n >= 1e6 ? `${(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 2 })} jt` : n >= 1e3 ? `${(n / 1e3).toLocaleString('id-ID', { maximumFractionDigits: 1 })} rb` : String(n));

const GAYA: Record<JenisSimpul, { kotak: string; teks: string; titik: string }> = {
  data: { kotak: 'bg-sky-50 ring-sky-300', teks: 'text-sky-900', titik: '#0ea5e9' },
  modul: { kotak: 'bg-permukaan ring-stone-300', teks: 'text-stone-900', titik: 'var(--a-500)' },
  op: { kotak: 'bg-stone-100 ring-stone-300 border-dashed', teks: 'text-stone-700', titik: '#78716c' },
  param: { kotak: 'bg-amber-50 ring-amber-300', teks: 'text-amber-900', titik: '#f59e0b' },
  latih: { kotak: 'bg-violet-50 ring-violet-300', teks: 'text-violet-900', titik: '#8b5cf6' },
  sawit: { kotak: 'bg-emerald-50 ring-emerald-400', teks: 'text-emerald-900', titik: '#10b981' },
};

function jalur(a: Simpul, b: Simpul, gaya?: 'atas' | 'bawah') {
  const A = ukuran(a), B = ukuran(b);
  if (gaya === 'bawah') {
    const x1 = a.x + A.w / 2, x2 = b.x + B.w / 2, y1 = a.y + A.h, y2 = b.y + B.h, dasar = Math.max(y1, y2) + 46;
    return { d: `M${x1},${y1} C${x1},${dasar} ${x2},${dasar} ${x2},${y2}`, lx: (x1 + x2) / 2, ly: dasar - 8 };
  }
  if (gaya === 'atas') {
    const x1 = a.x + A.w / 2, x2 = b.x + B.w / 2, y1 = a.y, y2 = b.y, puncak = Math.min(y1, y2) - 46;
    return { d: `M${x1},${y1} C${x1},${puncak} ${x2},${puncak} ${x2},${y2}`, lx: (x1 + x2) / 2, ly: puncak + 14 };
  }
  const ax = a.x + A.w, ay = a.y + A.h / 2, bx = b.x, by = b.y + B.h / 2;
  if (b.x >= a.x + A.w - 8) { const m = (ax + bx) / 2; return { d: `M${ax},${ay} C${m},${ay} ${m},${by} ${bx},${by}`, lx: m, ly: (ay + by) / 2 }; }
  if (b.y > a.y + A.h - 4) { const x1 = a.x + A.w / 2, y1 = a.y + A.h, x2 = b.x + B.w / 2, y2 = b.y, m = (y1 + y2) / 2; return { d: `M${x1},${y1} C${x1},${m} ${x2},${m} ${x2},${y2}`, lx: (x1 + x2) / 2, ly: m }; }
  if (b.y + B.h < a.y + 4) { const x1 = a.x + A.w / 2, y1 = a.y, x2 = b.x + B.w / 2, y2 = b.y + B.h, m = (y1 + y2) / 2; return { d: `M${x1},${y1} C${x1},${m} ${x2},${m} ${x2},${y2}`, lx: (x1 + x2) / 2, ly: m }; }
  const x1 = a.x, y1 = a.y + A.h / 2, x2 = b.x + B.w, y2 = b.y + B.h / 2, m = (x1 + x2) / 2;
  return { d: `M${x1},${y1} C${m},${y1} ${m},${y2} ${x2},${y2}`, lx: m, ly: (y1 + y2) / 2 };
}

export default function ArsitekturModel({ graf: GRAF = GRAF_RFDETR, akar = 'utama' }: { graf?: Record<string, Graf>; akar?: string }) {
  const [tumpuk, setTumpuk] = useState<string[]>([akar]);
  useEffect(() => setTumpuk([akar]), [akar]);
  const adaLatih = GRAF[akar].simpul.some((s) => s.jenis === 'latih');
  const [latih, setLatih] = useState(true);
  const [sawit, setSawit] = useState(false);
  const [putar, setPutar] = useState(true);
  const [k, setK] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const [pin, setPin] = useState<string | null>(null);
  const elemen = useRef(new Map<string, HTMLElement>());
  const g = GRAF[tumpuk[tumpuk.length - 1]] ?? GRAF[akar];
  const tampak = (s: Simpul) => s.jenis !== 'sawit' || sawit;
  const simpul = g.simpul.filter(tampak);
  const per = useMemo(() => new Map(g.simpul.map((s) => [s.id, s])), [g]);
  const redup = (s: Simpul) => g.id === akar && !latih && s.jenis === 'latih';
  const urutan = g.urutan.filter((id) => { const s = per.get(id); return s && tampak(s) && !redup(s); });
  useEffect(() => { setK(0); setPin(null); }, [g.id]);
  useEffect(() => {
    if (!putar || hover || pin) return;
    const t = window.setTimeout(() => setK((x) => (x + 1) % (urutan.length + 2)), k >= urutan.length ? 1800 : 1250);
    return () => clearTimeout(t);
  }, [putar, k, urutan.length, hover, pin]);
  const aktif = putar && !hover && !pin && k < urutan.length ? urutan[k] : null;
  const sudah = new Set(putar && !hover && !pin ? urutan.slice(0, k + 1) : urutan);
  const fokus = pin ?? hover;
  const sisi = g.sisi.filter(([a, b]) => per.get(a) && per.get(b) && tampak(per.get(a)!) && tampak(per.get(b)!));
  const masuk = () => { const s = per.get(fokus ?? ''); if (s?.rinci) { setTumpuk((t) => [...t, s.rinci!]); setHover(null); } };
  const infoS = fokus ? per.get(fokus) : null;
  const total = simpul.reduce((a, s) => a + (s.param ?? 0), 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-permukaan px-2 py-1.5 ring-1 ring-stone-200/80">
          <Layers className="ml-1 size-4 text-stone-400" />
          {tumpuk.map((id, i) => (
            <span key={id + i} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="size-3.5 text-stone-300" />}
              <button onClick={() => setTumpuk((t) => t.slice(0, i + 1))} className={cx('rounded-lg px-2 py-1 text-[12.5px] font-bold', i === tumpuk.length - 1 ? 'bg-aksen-600 text-white' : 'text-stone-500 hover:bg-stone-100')}>{GRAF[id].judul}</button>
            </span>
          ))}
        </div>
        {(
          <>
            {g.id === akar && adaLatih && <button onClick={() => setLatih(!latih)} className={cx('h-9 rounded-xl px-3 text-[12.5px] font-bold ring-1', latih ? 'bg-violet-600 text-white ring-violet-600' : 'bg-permukaan text-stone-600 ring-stone-200')}>{latih ? 'Mode: training (matcher & loss aktif)' : 'Mode: inferensi · klik untuk training'}</button>}
            {g.simpul.some((x) => x.jenis === 'sawit') && <button onClick={() => setSawit(!sawit)} className={cx('h-9 rounded-xl px-3 text-[12.5px] font-bold ring-1', sawit ? 'bg-emerald-600 text-white ring-emerald-600' : 'bg-permukaan text-stone-600 ring-stone-200')}>{sawit ? 'Modifikasi sawit: tampil' : 'Tampilkan modifikasi sawit'}</button>}
          </>
        )}
        <button onClick={() => { if (!putar) setK(0); setPutar(!putar); }} className="ml-auto flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl bg-stone-900 px-3.5 text-[13px] font-bold text-permukaan">
          {putar ? <><Pause className="size-4" /> Jeda aliran</> : <><Play className="size-4" /> Putar aliran</>}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl bg-permukaan px-4 py-2 text-[12px] ring-1 ring-stone-200/80">
        <span className="font-semibold text-stone-700">{g.sub}</span>
        {total > 0 && <span className="text-stone-500">parameter tampak: <b className="font-mono text-stone-800">{total.toLocaleString('id-ID')}</b></span>}
        <span className="ml-auto flex flex-wrap gap-2">
          {(['data', 'modul', 'op', 'param', 'latih', 'sawit'] as JenisSimpul[]).map((j) => <span key={j} className={cx('rounded-md px-1.5 py-0.5 text-[11px] font-bold ring-1', GAYA[j].kotak, GAYA[j].teks)}>{{ data: 'tensor', modul: 'modul (parameter)', op: 'operasi', param: 'parameter belajar', latih: 'training / global', sawit: 'tambahan sawit' }[j]}</span>)}
        </span>
        <span className="flex items-center gap-1 text-stone-400"><MousePointerClick className="size-3.5" /> arahkan untuk info · klik modul ber-ikon ⤵ untuk masuk</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={g.id} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} transition={{ duration: 0.25 }}
          className="gulir-gelap relative overflow-x-auto rounded-[24px] bg-permukaan ring-1 ring-stone-200/80">
          <div className="relative" style={{ width: g.lebar, height: g.tinggi }} onMouseLeave={() => setHover(null)}>
            <svg width={g.lebar} height={g.tinggi} className="absolute inset-0">
              <defs><marker id="panah-graf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#a8a29e" /></marker></defs>
              {g.kelompok?.map((kl) => (
                <g key={kl.label}>
                  <rect x={kl.x} y={kl.y} width={kl.w} height={kl.h} rx={18} fill={kl.jenis === 'latih' ? 'rgba(139,92,246,0.05)' : 'rgba(120,113,108,0.05)'} stroke={kl.jenis === 'latih' ? '#c4b5fd' : '#e7e5e4'} strokeDasharray="6 5" opacity={kl.jenis === 'latih' && !latih ? 0.45 : 1} />
                  <text x={kl.x + 14} y={kl.y + 18} className="fill-stone-400 text-[11.5px] font-bold">{kl.label}</text>
                </g>
              ))}
              {sisi.map(([a, b, lbl, gaya], i) => {
                const A = per.get(a)!, B = per.get(b)!;
                const { d, lx, ly } = jalur(A, B, gaya);
                const mati = redup(A) || redup(B);
                const terang = aktif === b || fokus === a || fokus === b;
                const hidup = !mati && sudah.has(a);
                const warna = GAYA[A.jenis ?? 'modul'].titik;
                return (
                  <g key={a + b + i} opacity={mati ? 0.3 : 1}>
                    <path d={d} fill="none" stroke={terang ? 'var(--a-400)' : '#d6d3d1'} strokeWidth={terang ? 2.2 : 1.3} markerEnd="url(#panah-graf)" strokeDasharray={A.jenis === 'latih' || B.jenis === 'latih' || B.jenis === 'sawit' ? '5 4' : undefined} />
                    {lbl && <text x={lx} y={ly - 5} textAnchor="middle" className="fill-stone-400 text-[10px] font-semibold">{lbl}</text>}
                    {hidup && [0, 1, 2].map((n) => (
                      <circle key={n} r={terang ? 3.4 : 2.6} fill={warna} opacity={terang ? 0.95 : 0.65}>
                        <animateMotion dur={terang ? '1.1s' : '2.2s'} repeatCount="indefinite" begin={`${-(n / 3) * (terang ? 1.1 : 2.2) - (i % 5) * 0.13}s`} path={d} />
                      </circle>
                    ))}
                  </g>
                );
              })}
            </svg>
            {simpul.map((s) => {
              const { w, h } = ukuran(s);
              const gy = GAYA[s.jenis ?? 'modul'];
              const on = aktif === s.id || fokus === s.id;
              return (
                <motion.button key={s.id} ref={(el: HTMLButtonElement | null) => { if (el) elemen.current.set(s.id, el); else elemen.current.delete(s.id); }} style={{ left: s.x, top: s.y, width: w, height: h }}
                  className={cx('absolute flex flex-col items-center justify-center rounded-2xl px-2 text-center ring-1', gy.kotak, on && 'ring-2 !ring-aksen-500 shadow-melayang')}
                  animate={{ opacity: redup(s) ? 0.35 : sudah.has(s.id) || !putar ? 1 : 0.45, scale: aktif === s.id ? [1, 1.07, 1] : 1 }} transition={{ duration: 0.5 }}
                  onMouseEnter={() => setHover(s.id)} onFocus={() => setHover(s.id)}
                  onClick={() => (s.rinci ? (setTumpuk((t) => [...t, s.rinci!]), setHover(null)) : setPin((p) => (p === s.id ? null : s.id)))}>
                  <span className={cx('text-[12.5px] font-extrabold leading-tight', gy.teks)}>{s.label}{s.rinci && <span className="ml-1 text-aksen-500">⤵</span>}</span>
                  {s.sub && <span className="mt-0.5 text-[10.5px] leading-tight text-stone-500">{s.sub}</span>}
                  {s.param ? <span className="absolute -bottom-2 right-2 rounded-md bg-stone-800 px-1.5 font-mono text-[9.5px] font-bold text-white">{angka(s.param)}</span> : null}
                  <AnimatePresence>
                    {aktif === s.id && (s.keluar || s.latih) && (
                      <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-aksen-600 px-1.5 font-mono text-[10px] font-bold text-white">
                        {latih && s.latih ? s.latih : s.keluar}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        {infoS && (
          <PopupMelayang key={infoS.id + g.id} jangkar={elemen.current.get(infoS.id) ?? null} interaktif={!!pin}>
            <div className="text-[11px] font-bold uppercase tracking-wider text-aksen-600">{infoS.kelas ?? (infoS.jenis === 'data' ? 'tensor' : 'operasi')}</div>
            <div className="text-[15px] font-extrabold text-stone-900">{infoS.label}</div>
            {infoS.path && <div className="mt-0.5 flex items-start gap-1 break-all font-mono text-[11px] text-stone-500"><FileCode2 className="mt-0.5 size-3 shrink-0" />{infoS.path}</div>}
            <div className="mt-2 grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 font-mono text-[11.5px]">
              {infoS.param !== undefined && <><span className="text-stone-400">param</span><span className="font-bold text-stone-800">{infoS.param.toLocaleString('id-ID')}</span></>}
              {infoS.masuk && <><span className="text-stone-400">masuk</span><span className="text-stone-800">{infoS.masuk}</span></>}
              {infoS.keluar && <><span className="text-stone-400">keluar</span><span className="font-bold text-aksen-700">{infoS.keluar}</span></>}
              {infoS.latih && <><span className="text-stone-400">training</span><span className="text-violet-700">{infoS.latih}</span></>}
            </div>
            {infoS.rumus && <div className="mt-2 space-y-1 rounded-xl bg-aksen-50 px-3 py-2 font-mono text-[11.5px] leading-relaxed text-aksen-900 ring-1 ring-aksen-100">{infoS.rumus.map((r) => <div key={r}>{r}</div>)}</div>}
            {infoS.kode && <KodeSorot kode={infoS.kode} bahasa="python" nomor={false} className="mt-2 !rounded-xl !py-2 !text-[11.5px] !leading-[1.6]" />}
            <TeksAkademi teks={infoS.teks} className="mt-2 text-[12.5px] text-stone-600" />
            {infoS.rinci ? <button onClick={masuk} className="mt-2 text-[12px] font-bold text-aksen-600">Klik modul untuk masuk ke dalamnya ⤵</button> : pin ? <button onClick={() => setPin(null)} className="mt-2 text-[11px] font-semibold text-stone-400">Tutup popup ✕</button> : <div className="mt-2 text-[11px] text-stone-400">Klik untuk menahan popup.</div>}
          </PopupMelayang>
        )}
      </AnimatePresence>
    </div>
  );
}
