/** Visual voxel interaktif: regresi linear least squares. Seret titik di papan, klik area kosong untuk menambah, klik kanan untuk menghapus. */
import { useMemo, useState } from 'react';
import { PanggungBebas, TombolPanggung } from '../Panggung';
import { warnaiRs } from '../../lib/sorot';
import type { Aktor } from '../voxel/mesin';
import { NADA, lukis, papanGambar, titik as bola, type Lukis } from '../voxel/benda';
import { PanggungAdegan, PotretVoxel, usePilih, type S } from '../voxel/Voxel';

type T = { x: number; y: number };
const AWAL: T[] = [{ x: 1, y: 2.1 }, { x: 2, y: 2.9 }, { x: 3, y: 4.2 }, { x: 4, y: 4.8 }, { x: 5, y: 6.1 }, { x: 6, y: 6.6 }, { x: 7, y: 8.2 }];
const MAXX = 8, MAXY = 10, LB = 92, TB = 46, PX = -12, Z = 2;
const wx = (x: number) => PX + (x / MAXX - 0.5) * (LB - 12), wy = (y: number) => 13 + (y / MAXY) * (TB - 9);
const jepit = (v: number, m: number) => Math.max(0, Math.min(m, v));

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
  const p = usePilih(), [titik, setTitik] = useState<T[]>(AWAL), [residual, setResidual] = useState(true), [tarik, setTarik] = useState<number | null>(null), [pernah, setPernah] = useState(false);
  const h = useMemo(() => hitung(titik), [titik]);
  const pesan = !h ? { kata: p('Butuh minimal dua titik dengan x berbeda untuk menarik garis.', 'You need at least two points with a different x to draw a line.'), mood: 'mikir' as const }
    : Math.abs(h.r) > 0.95 ? { kata: p(`Titik hampir segaris: r = ${h.r.toFixed(3)}, R² = ${h.r2.toFixed(3)}. Garis menjelaskan ${(h.r2 * 100).toFixed(1)}% variasi y. Coba seret satu titik jauh ke atas: satu outlier saja bisa memutar garis!`, `The points are almost on a line: r = ${h.r.toFixed(3)}, R² = ${h.r2.toFixed(3)}. The line explains ${(h.r2 * 100).toFixed(1)}% of the variation in y. Drag one point far up: a single outlier can turn the line!`), mood: 'bangga' as const }
    : Math.abs(h.r) < 0.3 ? { kata: p(`Hubungan lemah (r = ${h.r.toFixed(2)}). Garis least squares tetap bisa dihitung, tetapi R² ${h.r2.toFixed(2)} menunjukkan x hampir tidak menjelaskan y.`, `A weak relationship (r = ${h.r.toFixed(2)}). The least squares line can still be calculated, but R² ${h.r2.toFixed(2)} shows that x hardly explains y.`), mood: 'sedih' as const }
    : { kata: p(`Garis dipilih agar **jumlah kuadrat residual** (garis merah) sekecil mungkin: SSE = ${h.sse.toFixed(2)}. Kemiringan β₁ = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)².`, `The line is chosen to make the **sum of squared residuals** (the red lines) as small as possible: SSE = ${h.sse.toFixed(2)}. The slope β₁ = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)².`), mood: 'jelas' as const };
  const kode = h ? `let (mx, my) = (${h.mx.toFixed(2)}, ${h.my.toFixed(2)}); // ${p('rata-rata', 'means')}
let b1 = sxy / sxx; // ${h.b1.toFixed(3)}
let b0 = my - b1 * mx; // ${h.b0.toFixed(3)}
let ${p('prediksi', 'predict')} = |x: f64| b0 + b1 * x; // ${p('prediksi', 'predict')}(9.0) = ${(h.b0 + h.b1 * 9).toFixed(2)}` : p('// tambah titik dulu', '// add some points first');
  const adegan = useMemo<S>(() => {
    const gambar: Lukis = (g, w, t) => {
      const q = (x: number, y: number): [number, number] => [((wx(x) - (PX - LB / 2)) / LB) * w, t - ((wy(y) + 1.5 - 8) / TB) * t];
      for (let i = 0; i <= MAXX; i++) { lukis.garis(g, [q(i, 0), q(i, MAXY)], '#e1e6f4', 2); if (i) lukis.teks(g, String(i), q(i, 0)[0], q(i, 0)[1] + 20, 20, '#5d688a'); }
      for (let i = 0; i <= MAXY; i += 2) { lukis.garis(g, [q(0, i), q(MAXX, i)], '#e1e6f4', 2); lukis.teks(g, String(i), q(0, i)[0] - 22, q(0, i)[1], 20, '#5d688a'); }
      if (!h) return;
      lukis.garis(g, [q(h.mx, 0), q(h.mx, MAXY)], '#a98bf0', 3, 1, [8, 8]); lukis.garis(g, [q(0, h.my), q(MAXX, h.my)], '#a98bf0', 3, 1, [8, 8]);
      if (residual) titik.forEach((a) => lukis.garis(g, [q(a.x, a.y), q(a.x, h.b0 + h.b1 * a.x)], '#e8413c', 5));
      lukis.garis(g, [q(0, h.b0), q(MAXX, h.b0 + h.b1 * MAXX)], '#ff6f2c', 8);
    };
    const a: Aktor[] = [{ id: 'papan', buat: () => papanGambar(LB, TB), p: [PX, 0, -4], masuk: 'diam', data: { kunci: JSON.stringify([titik, residual]), lukis: gambar } }];
    titik.forEach((q, i) => a.push({ id: `t${i}`, rupa: `${tarik === i}`, buat: () => bola(tarik === i ? NADA.jingga : NADA.biru, 2), p: [wx(q.x), wy(q.y) - 0.5, Z], k: tarik === i ? 1.3 : 1, masuk: 'jatuh', tunda: i * 0.05, seret: tarik === i, h: 3, label: !pernah && i === 3 ? { teks: p('seret titik ini', 'drag this point'), warna: '#23804a' } : undefined }));
    return { tema: 'padang', kam: { x: 0, y: 25, j: 140 }, aktor: a, bara: [56, 0, 14, -0.5] };
  }, [titik, residual, tarik, pernah, h, p('a', 'b')]); // eslint-disable-line react-hooks/exhaustive-deps
  const keData = (x: number, y: number): T => ({ x: jepit(((x - PX) / (LB - 12) + 0.5) * MAXX, MAXX), y: jepit(((y - 14.5) / (TB - 9)) * MAXY, MAXY) });
  const tunjuk = {
    z: Z,
    turun: (x: number, y: number, kanan: boolean) => { let d = -1, j = 6; titik.forEach((q, i) => { const e = Math.hypot(wx(q.x) - x, wy(q.y) + 1.5 - y); if (e < j) { j = e; d = i; } }); if (d >= 0) { setPernah(true); if (kanan) setTitik((t) => t.filter((_, k) => k !== d)); else setTarik(d); } else if (!kanan && Math.abs(x - PX) < LB / 2 && y > 10 && y < 8 + TB && titik.length < 30) setTitik((t) => [...t, keData(x, y)]); },
    geser: (x: number, y: number) => { if (tarik !== null) setTitik((t) => t.map((q, i) => (i === tarik ? keData(x, y) : q))); },
    naik: () => setTarik(null),
  };
  return (
    <PanggungBebas voxel={PotretVoxel} judul={p('Regresi linear: seret titik, lihat garis menyesuaikan', 'Linear regression: drag a point and watch the line adjust')} karakter={pesan}
      kontrol={<div className="flex flex-wrap gap-2"><TombolPanggung aktif={residual} onClick={() => setResidual((v) => !v)}>residual</TombolPanggung><TombolPanggung onClick={() => setTitik(AWAL)}>{p('data awal', 'original data')}</TombolPanggung><TombolPanggung onClick={() => setTitik(Array.from({ length: 12 }, () => ({ x: Math.random() * 7.5 + 0.2, y: Math.random() * 9 + 0.3 })))}>{p('acak', 'random')}</TombolPanggung><TombolPanggung mati={!titik.length} onClick={() => setTitik((t) => t.slice(0, -1))}>{p('hapus satu', 'remove one')}</TombolPanggung><TombolPanggung warna="merah" onClick={() => setTitik([])}>{p('kosongkan', 'clear')}</TombolPanggung></div>}>
      <PanggungAdegan adegan={adegan} mood={pesan.mood} tunjuk={tunjuk} />
      <p className="pt-2 text-[11px] text-stone-400">{p('Seret titik · klik papan kosong untuk menambah · klik kanan untuk menghapus', 'Drag a point · click an empty spot to add · right-click to delete')}</p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {[[p('β₁ (kemiringan)', 'β₁ (slope)'), h?.b1.toFixed(3)], ['β₀ (intercept)', h?.b0.toFixed(3)], [p('r (korelasi)', 'r (correlation)'), h?.r.toFixed(3)], ['R²', h?.r2.toFixed(3)], [p('n titik', 'n points'), String(titik.length)]].map(([k, v]) => <div key={k} className="rounded-xl bg-white/[0.05] px-3 py-2 ring-1 ring-white/10"><div className="text-[11px] text-stone-400">{k}</div><div className="font-mono text-sm font-black text-white" translate="no">{v ?? '-'}</div></div>)}
      </div>
      <pre translate="no" className="notranslate mt-3 overflow-x-auto rounded-2xl bg-black/35 p-3 font-mono text-[12.5px] leading-relaxed text-[#eef0f4] ring-1 ring-white/10">{kode.split('\n').map((b, i) => <div key={i}>{warnaiRs(b)}</div>)}</pre>
    </PanggungBebas>
  );
}
