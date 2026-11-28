/** Visual: replay simulasi Autopilot, visualisasi hasil (box/titik), tangga tier, dan kalender aktivitas. */
import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { SimRun } from '../lib/runner';
import { BAHASA, DAFTAR_TIER, TANTANGAN, poinMaks, type Bahasa } from '../../shared/kurikulum/index.ts';
import { aktivitasHarian, statistikBahasa, tanggal, type Progres } from '../../shared/progres.ts';
import { Segmen, cx, pegas } from './ui';

type Sim = {
  W: number; H: number; CHARGERS: [number, number][]; RAY_ANGLES: number[];
  LEVELS: Record<number, { name: string; laps: number; width: number; battery: boolean; seeds: number[] }>;
  buildTrack: (lv: number) => { pts: [number, number][]; N: number };
  obstaclePos: (o: SimRun['obstacles'][number], t: number) => [number, number];
};
declare global { interface Window { TempaSim: Sim } }

function siapkanKanvas(cv: HTMLCanvasElement) {
  const r = cv.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  cv.width = Math.max(1, r.width * dpr); cv.height = Math.max(1, r.height * dpr);
  const ctx = cv.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: r.width, h: r.height };
}

export function ReplaySimulasi({ level, runs }: { level: number; runs?: SimRun[] }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [main, setMain] = useState(true);
  const [laju, setLaju] = useState(1);
  const posisi = useRef(0);
  const run = runs?.[0];
  useEffect(() => { posisi.current = 0; setMain(true); }, [runs]);
  useEffect(() => {
    const S = window.TempaSim;
    if (!cv.current || !S) return;
    const L = S.LEVELS[level]!;
    const tr = S.buildTrack(level);
    const frames = run?.frames ?? [];
    let raf = 0;
    const gambar = () => {
      const { ctx, w, h } = siapkanKanvas(cv.current!);
      const s = Math.min(w / S.W, h / S.H), ox = (w - S.W * s) / 2, oy = (h - S.H * s) / 2;
      const P = (x: number, y: number) => [ox + x * s, oy + y * s] as const;
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath(); tr.pts.forEach((p, k) => { const [x, y] = P(p[0], p[1]); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.closePath();
      ctx.strokeStyle = '#efe4da'; ctx.lineWidth = L.width * s; ctx.stroke();
      ctx.strokeStyle = '#c9b6a8'; ctx.lineWidth = 1; ctx.setLineDash([6, 8]); ctx.stroke(); ctx.setLineDash([]);
      if (L.battery) S.CHARGERS.forEach(([a, b]) => {
        ctx.beginPath();
        for (let k = Math.floor(a * tr.N); k <= Math.ceil(b * tr.N); k++) { const p = tr.pts[k % tr.N]!; const [x, y] = P(p[0], p[1]); if (k === Math.floor(a * tr.N)) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
        ctx.strokeStyle = 'rgb(34 163 122 / 0.35)'; ctx.lineWidth = L.width * s * 0.9; ctx.stroke();
      });
      const [sx, sy] = P(tr.pts[0]![0], tr.pts[0]![1]);
      ctx.fillStyle = '#241a16'; ctx.fillRect(sx - 2, sy - (L.width * s) / 2, 4, L.width * s);
      const i = Math.min(Math.floor(posisi.current), Math.max(0, frames.length - 1));
      const f = frames[i];
      const t = (i * 2) / 30;
      run?.obstacles.forEach((o) => { const [x, y] = S.obstaclePos(o, t); const [px, py] = P(x, y); ctx.fillStyle = '#241a16'; ctx.beginPath(); ctx.arc(px, py, o.r * s, 0, 7); ctx.fill(); });
      if (f) {
        const [x, y] = P(f[0]!, f[1]!);
        const rays = f[5] as unknown as number[];
        ctx.strokeStyle = 'rgb(247 90 23 / 0.35)'; ctx.lineWidth = 1;
        S.RAY_ANGLES.forEach((a, k) => { const d = Math.max(0, rays[k] ?? 0); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(f[2]! + a) * d * s, y + Math.sin(f[2]! + a) * d * s); ctx.stroke(); });
        ctx.save(); ctx.translate(x, y); ctx.rotate(f[2]!);
        ctx.fillStyle = '#f75a17'; ctx.beginPath(); ctx.roundRect(-15 * s, -8 * s, 30 * s, 16 * s, 4 * s); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillRect(5 * s, -5 * s, 6 * s, 10 * s);
        ctx.restore();
        ctx.fillStyle = '#241a16'; ctx.font = '600 13px "Plus Jakarta Sans Variable", sans-serif';
        ctx.fillText(`t ${t.toFixed(1)} s · v ${Math.round(f[3]!)} px/s${f[4]! >= 0 ? ` · baterai ${f[4]!.toFixed(0)}%` : ''}`, 14, 22);
      } else {
        ctx.fillStyle = '#8a776b'; ctx.font = '500 13px "Plus Jakarta Sans Variable", sans-serif';
        ctx.fillText(`Level ${level}: ${L.name} · ${L.laps} lap · ${L.seeds.length} skenario — jalankan tes untuk melihat replay`, 14, 22);
      }
      if (main && frames.length) { posisi.current += laju; if (posisi.current >= frames.length) { posisi.current = frames.length - 1; setMain(false); } }
      raf = requestAnimationFrame(gambar);
    };
    raf = requestAnimationFrame(gambar);
    return () => cancelAnimationFrame(raf);
  }, [level, run, main, laju]);
  return (
    <div className="kartu overflow-hidden p-3">
      <div className="relative h-[340px] overflow-hidden rounded-2xl bg-[#faf3ec]"><canvas ref={cv} className="absolute inset-0 size-full" /></div>
      {runs && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <motion.button whileTap={{ scale: 0.92 }} onClick={() => setMain((m) => !m)} className="grid size-9 place-items-center rounded-xl bg-arang-900 text-white" aria-label={main ? 'Jeda' : 'Putar'}>{main ? <Pause className="size-4" /> : <Play className="size-4" />}</motion.button>
          <motion.button whileTap={{ scale: 0.92 }} onClick={() => { posisi.current = 0; setMain(true); }} className="grid size-9 place-items-center rounded-xl border border-stone-200 bg-white" aria-label="Ulang"><RotateCcw className="size-4" /></motion.button>
          <Segmen id="laju" kecil nilai={laju} ubah={setLaju} opsi={[1, 2, 4].map((n) => ({ nilai: n, label: `${n}×` }))} />
          <span className="text-xs text-stone-500">{runs.map((r) => `seed ${r.seed}: ${r.finished ? `selesai ${r.time}s` : `${r.crashReason || 'tidak selesai'} @${r.time}s`}`).join(' · ')}</span>
        </div>
      )}
    </div>
  );
}

export function VizHasil({ viz }: { viz: unknown }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!cv.current || !viz || typeof viz !== 'object') return;
    const v = viz as { type?: string; w?: number; h?: number; boxes?: unknown[]; points?: unknown[]; centers?: unknown[] };
    const gambar = () => {
      const { ctx, w, h } = siapkanKanvas(cv.current!);
      ctx.font = '12px "Plus Jakarta Sans Variable", sans-serif';
      if (v.type === 'boxes' && Array.isArray(v.boxes)) {
        const W = Number(v.w) || 300, H = Number(v.h) || 200, s = Math.min((w - 20) / W, (h - 30) / H);
        v.boxes.slice(0, 400).forEach((b) => {
          if (!Array.isArray(b)) return;
          const [x1, y1, x2, y2, sc] = b.slice(0, 5).map(Number) as number[];
          const dipakai = b[5] === true;
          ctx.strokeStyle = dipakai ? '#f75a17' : '#a8968a'; ctx.lineWidth = dipakai ? 3 : 1.5; ctx.setLineDash(dipakai ? [] : [5, 4]);
          ctx.strokeRect(10 + x1! * s, 10 + y1! * s, (x2! - x1!) * s, (y2! - y1!) * s);
          ctx.fillStyle = dipakai ? '#e0400c' : '#8a776b';
          ctx.fillText(`${dipakai ? 'dipakai ' : ''}${Number.isFinite(sc) ? sc!.toFixed(2) : ''}`, 12 + x1! * s, dipakai ? 6 + y1! * s : 24 + y2! * s);
        });
        ctx.setLineDash([]); ctx.fillStyle = '#241a16'; ctx.fillText('Garis tebal = dipertahankan NMS · putus-putus = disupresi', 10, h - 8);
      } else if (v.type === 'points' && Array.isArray(v.points)) {
        const pts = v.points.filter(Array.isArray).slice(0, 5000) as number[][];
        const xs = pts.map((p) => Number(p[0])), ys = pts.map((p) => Number(p[1]));
        const [a, b, c, d] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
        const sx = (x: number) => 20 + ((x - a) / (b - a || 1)) * (w - 40), sy = (y: number) => h - 20 - ((y - c) / (d - c || 1)) * (h - 40);
        const pal = ['#f75a17', '#241a16', '#3b82f6', '#22a37a', '#a855f7', '#eab308'];
        pts.forEach((p) => { ctx.fillStyle = pal[Math.abs(Math.round(Number(p[2]) || 0)) % pal.length]!; ctx.beginPath(); ctx.arc(sx(Number(p[0])), sy(Number(p[1])), 3.4, 0, 7); ctx.fill(); });
        (Array.isArray(v.centers) ? v.centers : []).slice(0, 20).forEach((k) => {
          if (!Array.isArray(k)) return;
          const x = sx(Number(k[0])), y = sy(Number(k[1]));
          ctx.strokeStyle = '#17110e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x + 8, y + 8); ctx.moveTo(x + 8, y - 8); ctx.lineTo(x - 8, y + 8); ctx.stroke();
        });
      }
    };
    gambar();
    const ro = new ResizeObserver(gambar);
    ro.observe(cv.current);
    return () => ro.disconnect();
  }, [viz]);
  return <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative h-[320px] overflow-hidden rounded-2xl bg-[#faf3ec]"><canvas ref={cv} className="absolute inset-0 size-full" /></motion.div>;
}

/** Tangga tier per bahasa — anak tangga terisi bertahap dengan animasi pegas. */
export function TanggaTier({ progres }: { progres: Progres }) {
  const daftar = Object.keys(BAHASA) as Bahasa[];
  return (
    <div className="grid grid-cols-4 gap-3">
      {daftar.map((l, kol) => {
        const st = statistikBahasa(progres, l);
        return (
          <div key={l} className="flex flex-col items-center">
            <div className="flex w-full flex-col-reverse gap-1.5">
              {DAFTAR_TIER.map((t) => {
                const tl = TANTANGAN.filter((c) => c.lang === l && c.tier === t);
                const maks = tl.reduce((s, c) => s + poinMaks(c), 0);
                const dapat = tl.reduce((s, c) => s + (progres.terbaik[c.id]?.s ?? 0), 0);
                const r = maks ? dapat / maks : 0;
                return (
                  <div key={t} className={cx('relative h-8 overflow-hidden rounded-lg', maks ? 'bg-stone-100' : 'border border-dashed border-stone-200')} style={{ marginInline: (t - 1) * 3 }}>
                    {maks > 0 && <span className="absolute left-2 text-[11px] font-extrabold leading-8 text-stone-400">T{t}</span>}
                    {maks > 0 && (
                      <motion.div className="absolute inset-y-0 left-0 overflow-hidden rounded-lg bg-gradient-to-r from-bara-400 to-bara-600" initial={{ width: 0 }} animate={{ width: `${r * 100}%` }} transition={{ ...pegas, delay: 0.15 + kol * 0.08 + t * 0.05 }}>
                        {/* Salinan label putih yang terpotong lebar isian: bagian yang tertutup oranye selalu terbaca. */}
                        <span aria-hidden className="absolute left-2 whitespace-nowrap text-[11px] font-extrabold leading-8 text-white">T{t}</span>
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-2 h-[3px] w-full rounded-full bg-arang-900" />
            <div className="mt-2 text-sm font-bold text-stone-800">{BAHASA[l]}</div>
            <div className="text-xs text-stone-400">{Math.round(st.penguasaan * 100)}%</div>
          </div>
        );
      })}
    </div>
  );
}

export function KalenderAktivitas({ progres, minggu = 18 }: { progres: Progres; minggu?: number }) {
  const akt = aktivitasHarian(progres);
  const mulai = new Date(Date.now() - (7 * minggu - 1) * 864e5);
  mulai.setDate(mulai.getDate() - mulai.getDay());
  const hari: { d: string; v: number }[] = [];
  for (let d = new Date(mulai); d <= new Date(); d = new Date(d.getTime() + 864e5)) hari.push({ d: tanggal(d), v: akt[tanggal(d)] ?? 0 });
  const warna = (v: number) => (v === 0 ? 'bg-stone-100' : v < 15 ? 'bg-bara-200' : v < 30 ? 'bg-bara-300' : v < 60 ? 'bg-bara-500' : 'bg-bara-700');
  return (
    <div className="grid grid-flow-col grid-rows-7 gap-[3px] overflow-x-auto pb-1">
      {hari.map((h, i) => (
        <motion.span key={h.d} title={`${h.d}: ${h.v} menit`} className={cx('block size-[13px] rounded-[4px]', warna(h.v))}
          initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: Math.min(0.8, i * 0.004) }} />
      ))}
    </div>
  );
}
