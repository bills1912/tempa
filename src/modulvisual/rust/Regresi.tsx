/** Visual interaktif: regresi linear least squares. Seret titik, klik area kosong untuk menambah, klik kanan
 * untuk menghapus. Garis, residual, β₀, β₁, r, dan R² dihitung ulang langsung seperti kode Rust di modul. */
import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { motion } from 'motion/react';
import { PanggungBebas, TombolPanggung } from '../Panggung';
import { warnaiRs } from '../../lib/sorot';

type T = { x: number; y: number };
const AWAL: T[] = [{ x: 1, y: 2.1 }, { x: 2, y: 2.9 }, { x: 3, y: 4.2 }, { x: 4, y: 4.8 }, { x: 5, y: 6.1 }, { x: 6, y: 6.6 }, { x: 7, y: 8.2 }];
const L = 700, Tg = 360, P = 50, MAXX = 8, MAXY = 10;
const sx = (x: number) => P + (x / MAXX) * (L - 2 * P);
const sy = (y: number) => Tg - P + 10 - (y / MAXY) * (Tg - 2 * P);

function hitung(t: T[]) {
  const n = t.length;
  if (n < 2) return null;
  const mx = t.reduce((a, b) => a + b.x, 0) / n, my = t.reduce((a, b) => a + b.y, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (const p of t) { sxy += (p.x - mx) * (p.y - my); sxx += (p.x - mx) ** 2; syy += (p.y - my) ** 2; }
  if (sxx === 0) return null;
  const b1 = sxy / sxx, b0 = my - b1 * mx;
  const r = syy === 0 ? 0 : sxy / Math.sqrt(sxx * syy);
  const sse = t.reduce((a, p) => a + (p.y - (b0 + b1 * p.x)) ** 2, 0);
  return { mx, my, b1, b0, r, r2: syy === 0 ? 1 : 1 - sse / syy, sse };
}

export default function Regresi() {
  const [titik, setTitik] = useState<T[]>(AWAL);
  const [residual, setResidual] = useState(true);
  const [tarik, setTarik] = useState<number | null>(null);
  const [pernah, setPernah] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const h = useMemo(() => hitung(titik), [titik]);
  const keData = (e: PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * L, py = ((e.clientY - r.top) / r.height) * Tg;
    return { x: Math.max(0, Math.min(MAXX, ((px - P) / (L - 2 * P)) * MAXX)), y: Math.max(0, Math.min(MAXY, ((Tg - P + 10 - py) / (Tg - 2 * P)) * MAXY)) };
  };
  const pesan = !h ? { kata: 'Butuh minimal dua titik dengan x berbeda untuk menarik garis.', mood: 'mikir' as const }
    : Math.abs(h.r) > 0.95 ? { kata: `Titik hampir segaris: r = ${h.r.toFixed(3)}, R² = ${h.r2.toFixed(3)}. Garis menjelaskan ${(h.r2 * 100).toFixed(1)}% variasi y. Coba seret satu titik jauh ke atas: satu outlier saja bisa memutar garis!`, mood: 'bangga' as const }
    : Math.abs(h.r) < 0.3 ? { kata: `Hubungan lemah (r = ${h.r.toFixed(2)}). Garis least squares tetap bisa dihitung, tetapi R² ${h.r2.toFixed(2)} menunjukkan x hampir tidak menjelaskan y.`, mood: 'sedih' as const }
    : { kata: `Garis dipilih agar **jumlah kuadrat residual** (garis merah) sekecil mungkin: SSE = ${h.sse.toFixed(2)}. Kemiringan β₁ = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)².`, mood: 'jelas' as const };
  const kode = h ? `let (mx, my) = (${h.mx.toFixed(2)}, ${h.my.toFixed(2)}); // rata-rata
let b1 = sxy / sxx; // ${h.b1.toFixed(3)}
let b0 = my - b1 * mx; // ${h.b0.toFixed(3)}
let prediksi = |x: f64| b0 + b1 * x; // prediksi(9.0) = ${(h.b0 + h.b1 * 9).toFixed(2)}` : '// tambah titik dulu';
  return (
    <PanggungBebas judul="Regresi linear: seret titik, lihat garis menyesuaikan" karakter={pesan}
      kontrol={<div className="flex flex-wrap gap-2"><TombolPanggung aktif={residual} onClick={() => setResidual((v) => !v)}>residual</TombolPanggung><TombolPanggung onClick={() => setTitik(AWAL)}>data awal</TombolPanggung><TombolPanggung onClick={() => setTitik(Array.from({ length: 12 }, () => ({ x: Math.random() * 7.5 + 0.2, y: Math.random() * 9 + 0.3 })))}>acak</TombolPanggung><TombolPanggung warna="merah" onClick={() => setTitik([])}>kosongkan</TombolPanggung></div>}>
      <div className="grid gap-3 lg:grid-cols-[1fr_230px]">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-b from-[#161a33] to-[#0b0e1c] ring-1 ring-white/10">
          <svg ref={svg} viewBox={`0 0 ${L} ${Tg}`} className="w-full touch-none select-none" style={{ cursor: tarik !== null ? 'grabbing' : 'crosshair' }}
            onPointerDown={(e) => { if ((e.target as Element).tagName === 'circle' || e.button !== 0) return; setTitik((t) => [...t, keData(e)]); }}
            onPointerMove={(e) => { if (tarik === null) return; const d = keData(e); setTitik((t) => t.map((p, i) => (i === tarik ? d : p))); }}
            onPointerUp={() => setTarik(null)} onPointerLeave={() => setTarik(null)} onContextMenu={(e) => e.preventDefault()}>
            {Array.from({ length: MAXX + 1 }, (_, i) => <g key={`x${i}`}><line x1={sx(i)} x2={sx(i)} y1={sy(0)} y2={sy(MAXY)} stroke="#ffffff10" /><text x={sx(i)} y={sy(0) + 18} textAnchor="middle" fill="#64748b" fontSize={11}>{i}</text></g>)}
            {Array.from({ length: MAXY / 2 + 1 }, (_, i) => <g key={`y${i}`}><line x1={sx(0)} x2={sx(MAXX)} y1={sy(i * 2)} y2={sy(i * 2)} stroke="#ffffff10" /><text x={sx(0) - 10} y={sy(i * 2) + 4} textAnchor="end" fill="#64748b" fontSize={11}>{i * 2}</text></g>)}
            {h && (
              <>
                <line x1={sx(h.mx)} x2={sx(h.mx)} y1={sy(0)} y2={sy(MAXY)} stroke="#a78bfa" strokeDasharray="4 5" opacity={0.6} />
                <line x1={sx(0)} x2={sx(MAXX)} y1={sy(h.my)} y2={sy(h.my)} stroke="#a78bfa" strokeDasharray="4 5" opacity={0.6} />
                <text x={sx(h.mx) + 4} y={sy(MAXY) + 12} fill="#c4b5fd" fontSize={11}>x̄</text>
                <text x={sx(MAXX) - 14} y={sy(h.my) - 6} fill="#c4b5fd" fontSize={11}>ȳ</text>
                {residual && titik.map((p, i) => <line key={`r${i}`} x1={sx(p.x)} x2={sx(p.x)} y1={sy(p.y)} y2={sy(h.b0 + h.b1 * p.x)} stroke="#f43f5e" strokeWidth={2} opacity={0.75} />)}
                <motion.line initial={false} animate={{ x1: sx(0), y1: sy(h.b0), x2: sx(MAXX), y2: sy(h.b0 + h.b1 * MAXX) }} transition={{ type: 'spring', stiffness: 140, damping: 26 }} stroke="var(--a-300)" strokeWidth={3.5} />
              </>
            )}
            {!pernah && titik[3] && (
              <g transform={`translate(${sx(titik[3].x)} ${sy(titik[3].y)})`} pointerEvents="none">
                <motion.circle r={10} fill="none" stroke="#7ef0b4" strokeWidth={2.5} animate={{ r: [10, 30], opacity: [0.9, 0] }} transition={{ duration: 1.3, repeat: Infinity }} />
                <motion.g animate={{ y: [0, -6, 0] }} transition={{ duration: 1.1, repeat: Infinity }}>
                  <rect x={-58} y={-52} width={116} height={24} rx={12} fill="#7ef0b4" />
                  <text y={-35} textAnchor="middle" fontSize={12} fontWeight={800} fill="#052e1c">seret titik ini ↕</text>
                </motion.g>
              </g>
            )}
            {titik.map((p, i) => (
              <motion.circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={tarik === i ? 11 : 8} fill="#ffd08a" stroke="#fff" strokeWidth={2} style={{ cursor: 'grab' }}
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                onPointerDown={(e) => { e.stopPropagation(); setPernah(true); if (e.button === 2) { setTitik((t) => t.filter((_, k) => k !== i)); return; } (e.target as Element).setPointerCapture?.(e.pointerId); setTarik(i); }} />
            ))}
          </svg>
          <div className="px-4 pb-3 text-[11px] text-stone-500">Seret titik · klik area kosong untuk menambah · klik kanan untuk menghapus</div>
        </div>
        <div className="space-y-2">
          {[['β₁ (kemiringan)', h?.b1.toFixed(3)], ['β₀ (intercept)', h?.b0.toFixed(3)], ['r (korelasi)', h?.r.toFixed(3)], ['R²', h?.r2.toFixed(3)], ['n titik', String(titik.length)]].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between rounded-xl bg-white/[0.05] px-3 py-2 ring-1 ring-white/10">
              <span className="text-xs text-stone-400">{k}</span>
              <motion.span key={v} initial={{ color: '#fde68a' }} animate={{ color: '#ffffff' }} className="font-mono text-sm font-black" translate="no">{v ?? '—'}</motion.span>
            </div>
          ))}
          <div className="h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full bg-emerald-400" animate={{ width: `${Math.max(0, (h?.r2 ?? 0) * 100)}%` }} /></div>
        </div>
      </div>
      <pre translate="no" className="notranslate mt-3 overflow-x-auto rounded-2xl bg-black/35 p-3 font-mono text-[12.5px] leading-relaxed text-[#eef0f4] ring-1 ring-white/10">{kode.split('\n').map((b, i) => <div key={i}>{warnaiRs(b)}</div>)}</pre>
    </PanggungBebas>
  );
}
