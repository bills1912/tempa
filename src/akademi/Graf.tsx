/**
 * GRAF RDF — penggambar SVG untuk triple: IRI = kapsul berwarna, literal = kotak, blank node = lingkaran putus-putus.
 * Tata letak force-directed deterministik (dihitung dari SEMUA triple agar posisi stabil saat triple bertambah).
 * Simpul bisa digeser; triple/simpul bisa disorot; simpul bisa diklik (mode jelajah).
 */
import { useEffect, useMemo, useRef, useState, type PointerEvent as PE, type ReactNode } from 'react';
import { Maximize2, Minus, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { tampilTerm, type Triple } from '../../shared/rdf/model.ts';
import { cx } from '../components/ui';

import { bangunViz, tataLetak, type SimpulViz } from './tataLetak.ts';
export type { SimpulViz };

/** Titik potong garis dari pusat simpul ke arah (dx,dy) dengan tepi kotak/lingkaran simpul. */
function tepi(s: SimpulViz, dx: number, dy: number) {
  const m = Math.hypot(dx, dy) || 1;
  if (s.jenis === 'blank') return { x: (dx / m) * (s.w / 2 + 2), y: (dy / m) * (s.h / 2 + 2) };
  const hw = s.w / 2 + 3, hh = s.h / 2 + 3;
  const t = Math.min(hw / Math.abs(dx || 1e-9), hh / Math.abs(dy || 1e-9));
  return { x: dx * t, y: dy * t };
}

export type PropsGraf = {
  triples: Triple[];
  prefiks: Record<string, string>;
  /** kunci triple yang ditampilkan (bawaan: semua). Tata letak tetap dihitung dari semua triple. */
  terlihat?: Set<string>;
  sorotTriple?: Set<string>;
  sorotSimpul?: Set<string>;
  /** redupkan yang tidak disorot */
  redup?: boolean;
  className?: string;
  klikSimpul?: (s: SimpulViz) => void;
  /** gaya khusus per simpul (mode jelajah) */
  gayaSimpul?: (s: SimpulViz) => 'aktif' | 'bisa' | 'jejak' | undefined;
  kosong?: ReactNode;
  legenda?: boolean;
};

export function GrafRDF({ triples, prefiks, terlihat, sorotTriple, sorotSimpul, redup, className, klikSimpul, gayaSimpul, kosong, legenda = true }: PropsGraf) {
  const { simpul, sisi } = useMemo(() => bangunViz(triples, prefiks), [triples, prefiks]);
  const kunciLetak = useMemo(() => simpul.map((s) => s.id).join('|') + '#' + sisi.map((s) => s.dari + '>' + s.ke).join('|'), [simpul, sisi]);
  const letakAwal = useMemo(() => tataLetak(simpul, sisi), [kunciLetak]); // eslint-disable-line react-hooks/exhaustive-deps
  const [geser, setGeser] = useState<{ kunci: string; pos: Record<string, { x: number; y: number }> }>({ kunci: '', pos: {} });
  const posGeser = geser.kunci === kunciLetak ? geser.pos : {};
  const pos = (id: string) => posGeser[id] ?? letakAwal[id] ?? { x: 0, y: 0 };
  const svg = useRef<SVGSVGElement>(null);
  const tarik = useRef<{ id: string; dx: number; dy: number; gerak: boolean } | null>(null);
  const [kamera, setKamera] = useState({ s: 1, x: 0, y: 0 });
  const geserLatar = useRef<{ x: number; y: number; kx: number; ky: number } | null>(null);
  useEffect(() => { setKamera({ s: 1, x: 0, y: 0 }); }, [kunciLetak]);
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const roda = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setKamera((k) => ({ ...k, s: Math.min(4, Math.max(0.5, k.s * (e.deltaY < 0 ? 1.12 : 1 / 1.12))) }));
    };
    el.addEventListener('wheel', roda, { passive: false });
    return () => el.removeEventListener('wheel', roda);
  });

  const sisiTampil = terlihat ? sisi.filter((s) => terlihat.has(s.id)) : sisi;
  const idTampil = new Set(sisiTampil.flatMap((s) => [s.dari, s.ke]));
  const simpulTampil = simpul.filter((s) => idTampil.has(s.id));

  // viewBox dari tata letak SEMUA simpul → kamera tidak melompat saat triple bertambah
  const kotak = useMemo(() => {
    if (!simpul.length) return { x: -300, y: -200, w: 600, h: 400 };
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const s of simpul) { const p = letakAwal[s.id]; x0 = Math.min(x0, p.x - s.w / 2); x1 = Math.max(x1, p.x + s.w / 2); y0 = Math.min(y0, p.y - s.h / 2); y1 = Math.max(y1, p.y + s.h / 2); }
    const pad = 46;
    let w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2;
    const minW = 560, minH = 360;
    if (w < minW) { x0 -= (minW - w) / 2; w = minW; }
    if (h < minH) { y0 -= (minH - h) / 2; h = minH; }
    return { x: x0 - pad, y: y0 - pad, w, h };
  }, [simpul, letakAwal]);

  const keSvg = (e: PE) => {
    const m = svg.current?.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };
  const mulaiTarik = (e: PE, s: SimpulViz) => {
    const p = keSvg(e), q = pos(s.id);
    tarik.current = { id: s.id, dx: q.x - p.x, dy: q.y - p.y, gerak: false };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };
  const gerakTarik = (e: PE) => {
    const t = tarik.current;
    if (!t) return;
    const p = keSvg(e);
    t.gerak = true;
    setGeser((g) => ({ kunci: kunciLetak, pos: { ...(g.kunci === kunciLetak ? g.pos : {}), [t.id]: { x: p.x + t.dx, y: p.y + t.dy } } }));
  };
  const akhiriTarik = (s: SimpulViz) => {
    const t = tarik.current;
    tarik.current = null;
    if (t && !t.gerak && klikSimpul) klikSimpul(s);
  };

  const adaSorot = !!(sorotTriple?.size || sorotSimpul?.size);
  const simpulDisorot = (s: SimpulViz) => !!sorotSimpul && (sorotSimpul.has(s.id) || sorotSimpul.has(s.label) || sorotSimpul.has(tampilTerm(s.term, prefiks)));
  const simpulTerkait = new Set<string>();
  if (sorotTriple) for (const s of sisiTampil) if (sorotTriple.has(s.id)) { simpulTerkait.add(s.dari); simpulTerkait.add(s.ke); }

  if (!simpulTampil.length) return <div className={cx('grid place-items-center rounded-3xl text-sm text-stone-400', className)}>{kosong ?? 'Belum ada triple untuk digambar.'}</div>;

  return (
    <div className={cx('relative', className)}>
      <svg ref={svg} viewBox={`${kotak.x + kotak.w / 2 - kotak.w / 2 / kamera.s - kamera.x} ${kotak.y + kotak.h / 2 - kotak.h / 2 / kamera.s - kamera.y} ${kotak.w / kamera.s} ${kotak.h / kamera.s}`} className="size-full touch-none select-none" role="img" aria-label="Graf RDF"
        style={{ cursor: geserLatar.current ? 'grabbing' : undefined }}
        onPointerDown={(e) => { if (e.target === e.currentTarget) { geserLatar.current = { x: e.clientX, y: e.clientY, kx: kamera.x, ky: kamera.y }; e.currentTarget.setPointerCapture(e.pointerId); } }}
        onPointerMove={(e) => { const g = geserLatar.current; if (!g || !svg.current) return; const skala = (kotak.w / kamera.s) / svg.current.getBoundingClientRect().width; setKamera((k) => ({ ...k, x: g.kx + (e.clientX - g.x) * skala, y: g.ky + (e.clientY - g.y) * skala })); }}
        onPointerUp={() => { geserLatar.current = null; }}>
        <defs>
          <marker id="panah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="var(--n-400)" /></marker>
          <marker id="panah-sorot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="var(--a-500)" /></marker>
          <marker id="panah-inf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#a855f7" /></marker>
          <filter id="cahaya" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <AnimatePresence>
          {sisiTampil.map((s) => {
            const A = simpul.find((x) => x.id === s.dari)!, B = simpul.find((x) => x.id === s.ke)!;
            const pa = pos(A.id), pb = pos(B.id);
            const dx = pb.x - pa.x, dy = pb.y - pa.y;
            const m = Math.hypot(dx, dy) || 1;
            const nx = -dy / m, ny = dx / m;
            const arah = A.id < B.id ? 1 : -1;
            const lengkung = s.kembar > 1 ? (s.urut - (s.kembar - 1) / 2) * 46 * arah : 0;
            const cx_ = (pa.x + pb.x) / 2 + nx * lengkung, cy_ = (pa.y + pb.y) / 2 + ny * lengkung;
            const ta = tepi(A, cx_ - pa.x, cy_ - pa.y), tb = tepi(B, cx_ - pb.x, cy_ - pb.y);
            const x1 = pa.x + ta.x, y1 = pa.y + ta.y, x2 = pb.x + tb.x, y2 = pb.y + tb.y;
            const d = lengkung ? `M${x1} ${y1} Q${cx_} ${cy_} ${x2} ${y2}` : `M${x1} ${y1} L${x2} ${y2}`;
            const lx = lengkung ? 0.25 * x1 + 0.5 * cx_ + 0.25 * x2 : (x1 + x2) / 2, ly = lengkung ? 0.25 * y1 + 0.5 * cy_ + 0.25 * y2 : (y1 + y2) / 2;
            const sorot = sorotTriple?.has(s.id);
            const inf = s.triple.inferensi;
            const pudar = redup && adaSorot && !sorot;
            const lw = s.label.length * 6.4 + 12;
            return (
              <motion.g key={s.id} initial={{ opacity: 0 }} animate={{ opacity: pudar ? 0.18 : 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                <motion.path d={d} fill="none" stroke={sorot ? 'var(--a-500)' : inf ? '#a855f7' : 'var(--n-300)'} strokeWidth={sorot ? 3 : 1.6} strokeDasharray={inf ? '6 5' : undefined}
                  markerEnd={`url(#${sorot ? 'panah-sorot' : inf ? 'panah-inf' : 'panah'})`} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, ease: 'easeOut' }} />
                {sorot && <motion.circle r="4" fill="var(--a-400)" filter="url(#cahaya)"><animateMotion dur="1.4s" repeatCount="indefinite" path={d} /></motion.circle>}
                <g transform={`translate(${lx} ${ly})`}>
                  <rect x={-lw / 2} y={-10} width={lw} height={20} rx={6} fill="var(--kanvas)" stroke={sorot ? 'var(--a-300)' : 'transparent'} opacity={0.94} />
                  <text textAnchor="middle" dy="4" fontSize="11.5" fontFamily="var(--font-mono)" fontWeight={sorot ? 700 : 500} fill={sorot ? 'var(--a-700)' : inf ? '#9333ea' : 'var(--n-500)'}>{s.label}</text>
                </g>
              </motion.g>
            );
          })}
        </AnimatePresence>
        <AnimatePresence>
          {simpulTampil.map((s) => {
            const p = pos(s.id);
            const sorot = simpulDisorot(s) || simpulTerkait.has(s.id);
            const gaya = gayaSimpul?.(s);
            const pudar = redup && adaSorot && !sorot;
            const isi = s.jenis === 'iri' ? 'var(--a-500)' : s.jenis === 'lit' ? 'var(--n-100)' : 'var(--kanvas)';
            const teks = s.jenis === 'iri' ? '#fff' : s.jenis === 'lit' ? 'var(--n-700)' : 'var(--a-700)';
            const garis = gaya === 'aktif' ? '#10b981' : gaya === 'bisa' ? '#f59e0b' : sorot ? 'var(--a-700)' : s.jenis === 'lit' ? 'var(--n-300)' : s.jenis === 'blank' ? 'var(--a-400)' : 'var(--a-600)';
            return (
              <motion.g key={s.id} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: pudar ? 0.25 : 1, scale: 1 }} exit={{ opacity: 0, scale: 0.4 }} transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                style={{ x: p.x, y: p.y, cursor: klikSimpul ? 'pointer' : 'grab' }}
                onPointerDown={(e) => mulaiTarik(e, s)} onPointerMove={gerakTarik} onPointerUp={() => akhiriTarik(s)} onPointerCancel={() => { tarik.current = null; }}>
                {(sorot || gaya === 'aktif' || gaya === 'bisa') && (
                  <motion.rect x={-s.w / 2 - 7} y={-s.h / 2 - 7} width={s.w + 14} height={s.h + 14} rx={s.jenis === 'lit' ? 12 : (s.h + 14) / 2}
                    fill="none" stroke={gaya === 'aktif' ? '#10b981' : gaya === 'bisa' ? '#f59e0b' : 'var(--a-400)'} strokeWidth={2}
                    animate={{ opacity: [0.9, 0.25, 0.9] }} transition={{ duration: 1.6, repeat: Infinity }} />
                )}
                {s.jenis === 'blank'
                  ? <circle r={s.w / 2} fill={isi} stroke={garis} strokeWidth={2} strokeDasharray="5 4" />
                  : <rect x={-s.w / 2} y={-s.h / 2} width={s.w} height={s.h} rx={s.jenis === 'lit' ? 7 : s.h / 2} fill={gaya === 'jejak' ? '#10b981' : isi} stroke={garis} strokeWidth={sorot ? 2.5 : 1.5} />}
                <text textAnchor="middle" dy="4.5" fontSize="12.5" fontFamily="var(--font-mono)" fontWeight={600} fill={gaya === 'jejak' ? '#fff' : teks} style={{ pointerEvents: 'none' }}>{s.label}</text>
              </motion.g>
            );
          })}
        </AnimatePresence>
      </svg>
      {legenda && (
        <div className="pointer-events-none absolute bottom-2 left-3 flex flex-wrap gap-3 text-[11px] font-semibold text-stone-400">
          <span className="flex items-center gap-1.5"><i className="inline-block h-3 w-5 rounded-full bg-aksen-500" />IRI (sesuatu)</span>
          <span className="flex items-center gap-1.5"><i className="inline-block h-3 w-5 rounded-[3px] border border-stone-300 bg-stone-100" />literal (nilai)</span>
          <span className="flex items-center gap-1.5"><i className="inline-block size-3 rounded-full border-2 border-dashed border-aksen-400" />blank node</span>
          {triples.some((t) => t.inferensi) && <span className="flex items-center gap-1.5"><i className="inline-block h-0 w-5 border-t-2 border-dashed border-purple-500" />hasil inferensi</span>}
        </div>
      )}
      <div className="absolute right-3 top-2 flex items-center gap-1">
        <span className="pointer-events-none mr-1 hidden text-[11px] font-medium text-stone-400 sm:inline">geser simpul · Ctrl+scroll untuk zoom</span>
        {([[Plus, 'Perbesar', () => setKamera((k) => ({ ...k, s: Math.min(4, k.s * 1.25) }))], [Minus, 'Perkecil', () => setKamera((k) => ({ ...k, s: Math.max(0.5, k.s / 1.25) }))], [Maximize2, 'Pas ke layar', () => setKamera({ s: 1, x: 0, y: 0 })]] as const).map(([Ik, l, f]) => (
          <button key={l} onClick={f} title={l} aria-label={l} className="grid size-7 place-items-center rounded-lg border border-stone-200 bg-permukaan/90 text-stone-500 shadow-sm hover:text-stone-900"><Ik className="size-3.5" /></button>
        ))}
      </div>
    </div>
  );
}
