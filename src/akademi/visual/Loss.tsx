/** Panggung visual training: Hungarian matching, IA-BCE, perbandingan loss kotak (IoU/GIoU/NWD), center-heatmap. */
import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { motion } from 'motion/react';
import { cx } from '../../components/ui';
import { buatKebun, citraKebun, ciou, diou, giou, iou, l1, nwd, type Kotak } from './kebun';
import { Angka, Geser, Kartu, Pilih, Tata, fmt } from './alat';

function useSeret(ukuran: number) {
  const svg = useRef<SVGSVGElement>(null);
  const titik = (e: PointerEvent) => {
    const m = svg.current?.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: Math.max(0, Math.min(ukuran, p.x)), y: Math.max(0, Math.min(ukuran, p.y)) };
  };
  return { svg, titik };
}

function Grafik({ seri, xLabel, yLabel, tanda, xMaks = 1, yMaks = 1, yMin = 0 }: { seri: { nama: string; warna: string; titik: [number, number][] }[]; xLabel: string; yLabel: string; tanda?: number; xMaks?: number; yMaks?: number; yMin?: number }) {
  const L = 300, T = 170, m = 30;
  const X = (x: number) => m + (x / xMaks) * (L - m - 8), Y = (y: number) => T - 22 - ((y - yMin) / (yMaks - yMin)) * (T - 34);
  return (
    <div>
      <svg viewBox={`0 0 ${L} ${T}`} className="w-full">
        <line x1={m} y1={T - 22} x2={L - 8} y2={T - 22} stroke="#a8a29e" strokeWidth={0.8} />
        <line x1={m} y1={10} x2={m} y2={T - 22} stroke="#a8a29e" strokeWidth={0.8} />
        {[0, 0.5, 1].map((f) => <text key={f} x={m - 4} y={Y(yMin + f * (yMaks - yMin)) + 3} textAnchor="end" className="fill-stone-400 text-[9px]">{(yMin + f * (yMaks - yMin)).toFixed(1)}</text>)}
        {[0, 0.5, 1].map((f) => <text key={f} x={X(f * xMaks)} y={T - 9} textAnchor="middle" className="fill-stone-400 text-[9px]">{(f * xMaks).toFixed(1)}</text>)}
        <text x={L - 8} y={T - 1} textAnchor="end" className="fill-stone-500 text-[9.5px] font-semibold">{xLabel}</text>
        <text x={m + 3} y={9} className="fill-stone-500 text-[9.5px] font-semibold">{yLabel}</text>
        {tanda !== undefined && <line x1={X(tanda)} y1={10} x2={X(tanda)} y2={T - 22} stroke="#f59e0b" strokeDasharray="3 3" />}
        {seri.map((s) => <polyline key={s.nama} points={s.titik.map(([x, y]) => `${X(x)},${Y(Math.max(yMin, Math.min(yMaks, y)))}`).join(' ')} fill="none" stroke={s.warna} strokeWidth={2} />)}
      </svg>
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] font-semibold text-stone-600">
        {seri.map((s) => <span key={s.nama} className="flex items-center gap-1"><span className="h-1 w-3 rounded" style={{ background: s.warna }} />{s.nama}</span>)}
      </div>
    </div>
  );
}

/* =========================== HUNGARIAN MATCHING =========================== */
const LUAS = 400;
const GT: Kotak[] = [{ cx: 110, cy: 120, w: 56, h: 56 }, { cx: 250, cy: 140, w: 52, h: 52 }, { cx: 180, cy: 280, w: 60, h: 60 }];
const fokal = (p: number) => 0.25 * (1 - p) ** 2 * -Math.log(p + 1e-8) - 0.75 * p ** 2 * -Math.log(1 - p + 1e-8);
function permutasi(n: number, k: number): number[][] {
  if (k === 0) return [[]];
  const out: number[][] = [];
  for (const sisa of permutasi(n, k - 1)) for (let i = 0; i < n; i++) if (!sisa.includes(i)) out.push([...sisa, i]);
  return out;
}
const SEMUA = permutasi(5, 3);

export function Hungarian() {
  const [pred, setPred] = useState([
    { cx: 128, cy: 112, w: 60, h: 54, p: 0.7 }, { cx: 236, cy: 170, w: 70, h: 64, p: 0.35 }, { cx: 300, cy: 90, w: 50, h: 50, p: 0.6 },
    { cx: 170, cy: 250, w: 62, h: 58, p: 0.5 }, { cx: 330, cy: 300, w: 48, h: 48, p: 0.2 },
  ]);
  const [pilih, setPilih] = useState(0);
  const [seret, setSeret] = useState<number | null>(null);
  const [w, setW] = useState({ cls: 2, l1: 5, giou: 2, nwd: 0 });
  const { svg, titik } = useSeret(LUAS);
  const bg = useMemo(() => {
    const pohon = GT.map((g, i) => ({ id: i, x: g.cx / 8, y: g.cy / 8, r: g.w / 16, umur: 3, sehat: 0 }));
    return citraKebun(pohon, 8, LUAS, LUAS, 'hung');
  }, []);
  const biaya = pred.map((q) => GT.map((g) => {
    const n = (b: Kotak) => ({ cx: b.cx / LUAS, cy: b.cy / LUAS, w: b.w / LUAS, h: b.h / LUAS });
    const c = { cls: fokal(q.p), l1: l1(n(q), n(g)), giou: -giou(q, g), nwd: 1 - nwd(n(q), n(g), 0.14) };
    return { ...c, total: w.cls * c.cls + w.l1 * c.l1 + w.giou * c.giou + w.nwd * c.nwd };
  }));
  const terbaik = SEMUA.reduce((a, b) => (b.reduce((s, q, j) => s + biaya[q][j].total, 0) < a.reduce((s, q, j) => s + biaya[q][j].total, 0) ? b : a));
  const totalTerbaik = terbaik.reduce((s, q, j) => s + biaya[q][j].total, 0);
  return (
    <Tata
      gambar={
        <div className="grid size-full place-items-center p-3">
          <svg ref={svg} viewBox={`0 0 ${LUAS} ${LUAS}`} className="aspect-square h-full max-h-full max-w-full touch-none rounded-xl"
            onPointerMove={(e) => { if (seret === null) return; const t = titik(e); setPred((ps) => ps.map((p, i) => (i === seret ? { ...p, cx: t.x, cy: t.y } : p))); }}
            onPointerUp={() => setSeret(null)} onPointerLeave={() => setSeret(null)}>
            <image href={bg} width={LUAS} height={LUAS} />
            {GT.map((g, j) => <g key={j}><rect x={g.cx - g.w / 2} y={g.cy - g.h / 2} width={g.w} height={g.h} fill="none" stroke="#4ade80" strokeWidth={2.5} /><text x={g.cx - g.w / 2 + 3} y={g.cy - g.h / 2 - 4} className="fill-emerald-300 text-[10px] font-bold">{['A', 'B', 'C'][j]}</text></g>)}
            {terbaik.map((q, j) => <motion.line key={j} animate={{ x1: pred[q].cx, y1: pred[q].cy, x2: GT[j].cx, y2: GT[j].cy }} stroke="#fde047" strokeWidth={2.5} strokeDasharray="5 4" />)}
            {pred.map((p, i) => {
              const cocok = terbaik.includes(i);
              return (
                <g key={i} onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); setSeret(i); setPilih(i); }} className="cursor-grab">
                  <rect x={p.cx - p.w / 2} y={p.cy - p.h / 2} width={p.w} height={p.h} fill={cocok ? 'rgba(249,115,22,0.18)' : 'rgba(148,163,184,0.12)'} stroke={cocok ? '#fb923c' : '#94a3b8'} strokeWidth={i === pilih ? 3 : 1.6} strokeDasharray={cocok ? undefined : '5 4'} />
                  <text x={p.cx + p.w / 2 - 3} y={p.cy + p.h / 2 - 4} textAnchor="end" className="fill-white text-[9px] font-bold">q{i} · {p.p.toFixed(2)}</text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      panel={<>
        <Kartu judul="Matriks cost (baris = query, kolom = pohon)">
          <table className="w-full text-center font-mono text-[12px]">
            <thead><tr className="text-stone-400"><th />{['A', 'B', 'C'].map((x) => <th key={x}>{x}</th>)}</tr></thead>
            <tbody>
              {biaya.map((b, i) => (
                <tr key={i} className={cx(i === pilih && 'bg-aksen-50')}>
                  <td className="text-left text-stone-400">q{i}</td>
                  {b.map((c, j) => <td key={j} className={cx('rounded px-1 py-0.5', terbaik[j] === i ? 'bg-amber-200 font-bold text-amber-900' : 'text-stone-600')}>{c.total.toFixed(2)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-2 text-[12px] text-stone-500">Total assignment terbaik: <b className="text-stone-800">{totalTerbaik.toFixed(2)}</b>. Query tanpa pasangan = <b>no-object</b>.</div>
        </Kartu>
        <Kartu judul={`Rincian q${pilih} ↔ ${['A', 'B', 'C'][terbaik.indexOf(pilih)] ?? 'A'}`}>
          {(() => { const j = Math.max(0, terbaik.indexOf(pilih)); const c = biaya[pilih][j]; return (
            <div className="grid grid-cols-2 gap-1 font-mono text-[12px]">
              <span className="text-stone-500">focal</span><span>{c.cls.toFixed(3)}</span>
              <span className="text-stone-500">L1</span><span>{c.l1.toFixed(3)}</span>
              <span className="text-stone-500">−GIoU</span><span>{c.giou.toFixed(3)}</span>
              <span className="text-stone-500">1−NWD</span><span>{c.nwd.toFixed(3)}</span>
            </div>); })()}
          <Geser label={`Skor q${pilih}`} nilai={pred[pilih].p} min={0.02} max={0.98} langkah={0.01} ubah={(v) => setPred((ps) => ps.map((p, i) => (i === pilih ? { ...p, p: v } : p)))} format={(v) => v.toFixed(2)} />
        </Kartu>
        <Kartu judul="Bobot cost">
          <div className="space-y-2">
            <Geser label="λ class" nilai={w.cls} min={0} max={5} langkah={0.5} ubah={(v) => setW({ ...w, cls: v })} />
            <Geser label="λ L1" nilai={w.l1} min={0} max={10} langkah={0.5} ubah={(v) => setW({ ...w, l1: v })} />
            <Geser label="λ GIoU" nilai={w.giou} min={0} max={5} langkah={0.5} ubah={(v) => setW({ ...w, giou: v })} />
            <Geser label="λ NWD (tambahan sawit)" nilai={w.nwd} min={0} max={5} langkah={0.5} ubah={(v) => setW({ ...w, nwd: v })} />
          </div>
        </Kartu>
        <p className="text-[12px] text-stone-500">Seret kotak abu/oranye. Garis kuning = pasangan dengan total cost minimum (dicari exhaustif di sini; RF-DETR memakai solver Hungarian di GPU).</p>
      </>}
    />
  );
}

/* =========================== IA-BCE =========================== */
export function IaBce() {
  const [p, setP] = useState(0.6);
  const [u, setU] = useState(0.45);
  const [a, setA] = useState(0.25);
  const t = Math.max(0.01, p ** a * u ** (1 - a));
  const bce = (q: number, y: number) => -(y * Math.log(q + 1e-8) + (1 - y) * Math.log(1 - q + 1e-8));
  const lt = bce(p, t), l1 = bce(p, 1);
  const kurvaT = Array.from({ length: 51 }, (_, i) => { const x = i / 50; return [x, Math.max(0.01, p ** a * x ** (1 - a))] as [number, number]; });
  const kurvaL = Array.from({ length: 49 }, (_, i) => { const q = (i + 1) / 50; return [q, bce(q, t)] as [number, number]; });
  const kurvaL1 = Array.from({ length: 49 }, (_, i) => { const q = (i + 1) / 50; return [q, bce(q, 1)] as [number, number]; });
  const minimum = Array.from({ length: 99 }, (_, i) => (i + 1) / 100).reduce((m, q) => (bce(q, t) < bce(m, t) ? q : m), 0.5);
  return (
    <Tata
      gambar={
        <div className="grid h-full content-start gap-3 overflow-y-auto bg-permukaan p-4 lg:grid-cols-2">
          <Kartu judul="Target t sebagai fungsi IoU (skor p tetap)"><Grafik seri={[{ nama: 'IA-BCE: t = p^α·u^(1−α)', warna: '#f97316', titik: kurvaT }, { nama: 'BCE/focal biasa: t = 1', warna: '#94a3b8', titik: [[0, 1], [1, 1]] }]} xLabel="IoU u" yLabel="target t" tanda={u} /></Kartu>
          <Kartu judul="Loss positif sebagai fungsi skor"><Grafik seri={[{ nama: `BCE(p, t=${t.toFixed(2)})`, warna: '#f97316', titik: kurvaL }, { nama: 'BCE(p, 1)', warna: '#94a3b8', titik: kurvaL1 }]} xLabel="skor p" yLabel="loss" tanda={p} yMaks={3} /></Kartu>
          <div className="lg:col-span-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Angka label="Target t" nilai={t.toFixed(3)} warna="aksen" />
            <Angka label="Loss IA-BCE" nilai={lt.toFixed(3)} />
            <Angka label="Loss BCE biasa" nilai={l1.toFixed(3)} />
            <Angka label="Skor optimal" nilai={minimum.toFixed(2)} kecil="loss minimum saat p = t" warna="hijau" />
          </div>
        </div>
      }
      panel={<>
        <Geser label="Skor query p = sigmoid(logit)" nilai={p} min={0.02} max={0.98} langkah={0.01} ubah={setP} format={(v) => v.toFixed(2)} />
        <Geser label="IoU kotak dengan pohon u" nilai={u} min={0} max={1} langkah={0.01} ubah={setU} format={(v) => v.toFixed(2)} />
        <Geser label="α (focal_alpha)" nilai={a} min={0.05} max={0.95} langkah={0.05} ubah={setA} format={(v) => v.toFixed(2)} />
        <Kartu judul="Bacaan">
          <p className="text-[13px] leading-relaxed text-stone-600">Dengan BCE biasa, query yang <b>di-match</b> dipaksa skor 1 walaupun kotaknya meleset (IoU rendah). Dengan IA-BCE, targetnya turun mengikuti IoU, sehingga <b>skor belajar mencerminkan kualitas kotak</b>. Untuk menghitung pohon, kotak buruk otomatis berskor rendah dan tersaring oleh threshold.</p>
        </Kartu>
        <Kartu judul="Bagian negatif">
          <p className="text-[13px] leading-relaxed text-stone-600">Query yang tidak di-match dihukum <code className="kode-inline">p² · BCE(p, 0)</code>: query yang sudah yakin "bukan pohon" (p kecil) hampir tidak menambah loss, seperti focal loss γ=2.</p>
          <div className="mt-1 font-mono text-[12px] text-stone-700">bobot negatif saat ini: {(p * p).toFixed(3)}</div>
        </Kartu>
      </>}
    />
  );
}

/* =========================== KOTAK: IoU vs GIoU vs NWD =========================== */
export function KotakLoss() {
  const L = 300;
  const [sisi, setSisi] = useState(20);
  const [d, setD] = useState({ x: 6, y: 2 });
  const [skala, setSkala] = useState(1);
  const [seret, setSeret] = useState(false);
  const { svg, titik } = useSeret(L);
  const zoom = 160 / sisi;
  const g: Kotak = { cx: 0, cy: 0, w: sisi, h: sisi };
  const p: Kotak = { cx: d.x, cy: d.y, w: sisi * skala, h: sisi * skala };
  const ke = (b: Kotak) => ({ x: L / 2 + (b.cx - b.w / 2) * zoom, y: L / 2 + (b.cy - b.h / 2) * zoom, w: b.w * zoom, h: b.h * zoom });
  const vIou = iou(p, g).iou, vG = giou(p, g), vD = diou(p, g), vC = ciou(p, g), vN = nwd(p, g, sisi);
  const geser = Array.from({ length: 61 }, (_, i) => (i / 60) * 2.5 * sisi);
  const kurva = (f: (o: number) => number) => geser.map((o) => [o / sisi, f(o)] as [number, number]);
  const offset = Math.hypot(d.x, d.y) / sisi;
  return (
    <Tata
      gambar={
        <div className="grid h-full gap-3 p-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid place-items-center">
            <svg ref={svg} viewBox={`0 0 ${L} ${L}`} className="aspect-square h-full max-h-full max-w-full touch-none rounded-xl bg-[#1d2a1c]"
              onPointerMove={(e) => { if (!seret) return; const t = titik(e); setD({ x: (t.x - L / 2) / zoom, y: (t.y - L / 2) / zoom }); }} onPointerUp={() => setSeret(false)} onPointerLeave={() => setSeret(false)}>
              {(() => { const r = ke(g); return <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="rgba(74,222,128,0.15)" stroke="#4ade80" strokeWidth={2} />; })()}
              {(() => { const r = ke(p); return <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="rgba(249,115,22,0.2)" stroke="#fb923c" strokeWidth={2.5} className="cursor-grab" onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); setSeret(true); }} />; })()}
              <line x1={L / 2} y1={L / 2} x2={L / 2 + d.x * zoom} y2={L / 2 + d.y * zoom} stroke="#fde047" strokeDasharray="4 3" />
              <text x={8} y={16} className="fill-stone-300 text-[9px]">crown {sisi} px · seret kotak oranye</text>
            </svg>
          </div>
          <div className="space-y-2 overflow-y-auto rounded-xl bg-permukaan p-3">
            <Grafik seri={[
              { nama: '1 − IoU', warna: '#94a3b8', titik: kurva((o) => 1 - iou({ ...g, cx: o }, g).iou) },
              { nama: '1 − GIoU', warna: '#60a5fa', titik: kurva((o) => 1 - giou({ ...g, cx: o }, g)) },
              { nama: '1 − NWD (C = sisi)', warna: '#f97316', titik: kurva((o) => 1 - nwd({ ...g, cx: o }, g, sisi)) },
            ]} xLabel="pergeseran / sisi crown" yLabel="loss" xMaks={2.5} yMaks={2} tanda={Math.min(2.5, offset)} />
            <p className="text-[12px] text-stone-500">Setelah kotak tidak overlap (geser &gt; 1 sisi), 1−IoU datar = <b>gradien nol</b>. GIoU masih naik tapi landai. NWD tetap halus.</p>
          </div>
        </div>
      }
      panel={<>
        <Geser label="Sisi crown (piksel input)" nilai={sisi} min={8} max={64} ubah={setSisi} satuan="px" />
        <Geser label="Skala kotak prediksi" nilai={skala} min={0.5} max={1.8} langkah={0.05} ubah={setSkala} format={(v) => v.toFixed(2)} />
        <button onClick={() => setD({ x: 0, y: 0 })} className="h-9 rounded-xl border border-stone-200 bg-permukaan text-[13px] font-bold text-stone-600">Kembalikan ke tengah</button>
        <div className="grid grid-cols-2 gap-2">
          <Angka label="IoU" nilai={vIou.toFixed(3)} />
          <Angka label="GIoU" nilai={vG.toFixed(3)} />
          <Angka label="DIoU" nilai={vD.toFixed(3)} />
          <Angka label="CIoU" nilai={vC.toFixed(3)} />
          <Angka label="NWD" nilai={vN.toFixed(3)} warna="aksen" />
          <Angka label="L1 (px)" nilai={fmt(l1(p, g), 1)} />
        </div>
        <Kartu judul="Untuk crown sawit">
          <p className="text-[13px] leading-relaxed text-stone-600">Geser 3 px pada crown 20 px sudah menurunkan IoU ke ±0,74. Pada crown 64 px, geser yang sama hampir tidak terasa. Karena itu NWD ditambahkan untuk objek kecil. Perhatikan juga: crown ≈ bujur sangkar, sehingga suku rasio aspek CIoU hampir selalu 0.</p>
        </Kartu>
      </>}
    />
  );
}

/* =========================== CENTER HEATMAP =========================== */
export function Heatmap() {
  const sisi = 256, stride = 16, n = sisi / stride, s = 5;
  const pohon = useMemo(() => buatKebun(61, sisi / s, sisi / s, { hilang: 0.08, muda: 0.3 }), []);
  const url = useMemo(() => citraKebun(pohon, s, sisi, sisi, 'heat'), [pohon]);
  const [faktor, setFaktor] = useState(3);
  const [tampil, setTampil] = useState<'citra' | 'campur' | 'peta'>('campur');
  const peta = useMemo(() => {
    const v = new Float32Array(n * n);
    for (const p of pohon) {
      const cx = Math.min(n - 1, Math.max(0, Math.floor((p.x * s) / stride))), cy = Math.min(n - 1, Math.max(0, Math.floor((p.y * s) / stride)));
      const sigma = Math.max(0.5, (p.r * s) / stride / faktor);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) v[y * n + x] = Math.max(v[y * n + x], Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * sigma * sigma)));
    }
    return v;
  }, [pohon, faktor]);
  const puncak = Array.from(peta).filter((x) => x >= 0.999).length;
  return (
    <Tata
      gambar={
        <div className="grid size-full place-items-center p-3">
          <div className="relative aspect-square h-full max-h-full max-w-full">
            {tampil !== 'peta' && <img src={url} alt="Kebun" className="absolute inset-0 size-full rounded-xl" draggable={false} />}
            <svg viewBox={`0 0 ${sisi} ${sisi}`} className="absolute inset-0 size-full">
              {tampil !== 'citra' && Array.from(peta, (v, i) => (
                <rect key={i} x={(i % n) * stride} y={Math.floor(i / n) * stride} width={stride} height={stride} fill={v >= 0.999 ? '#fde047' : `rgba(249,115,22,${Math.sqrt(v) * (tampil === 'peta' ? 1 : 0.8)})`} stroke="white" strokeOpacity={0.08} strokeWidth={0.4} />
              ))}
            </svg>
          </div>
        </div>
      }
      panel={<>
        <Pilih label="Tampilan" nilai={tampil} opsi={[{ nilai: 'citra', label: 'Citra' }, { nilai: 'campur', label: 'Campur' }, { nilai: 'peta', label: 'Target' }]} ubah={setTampil} />
        <Geser label="σ = jari-jari ÷ …" nilai={faktor} min={1.5} max={6} langkah={0.5} ubah={setFaktor} format={(v) => v.toFixed(1)} />
        <div className="grid grid-cols-2 gap-2">
          <Angka label="Grid fitur" nilai={`${n}×${n}`} kecil="stride 16 (P4)" />
          <Angka label="Sel puncak (y=1)" nilai={puncak} kecil={`${pohon.length} pohon`} warna="kuning" />
        </div>
        <Kartu judul="Target dan loss">
          <div className="font-mono text-[12px] leading-relaxed text-stone-700">y = max_k exp(−‖xy − c_k‖² / 2σ_k²)</div>
          <div className="mt-1 font-mono text-[12px] leading-relaxed text-stone-700">pos: (1−p)²·log p<br />neg: (1−y)⁴·p²·log(1−p)</div>
          <p className="mt-2 text-[12.5px] leading-relaxed text-stone-600">Sel kuning = pusat crown (positif). Sel di sekitar pusat hanya dihukum ringan karena faktor (1−y)⁴, sehingga model tidak dihukum keras karena "hampir benar". Head ini memaksa fitur projector menyandikan letak pusat crown, dan fitur yang sama dipakai untuk memilih top-K query.</p>
        </Kartu>
      </>}
    />
  );
}
