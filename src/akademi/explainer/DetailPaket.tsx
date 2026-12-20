/**
 * Detail interaktif untuk visualizer model unggahan (data ASLI dari paket .tempa.json):
 * input (nilai piksel, anotasi, pra-proses), peta fitur (overlay citra, sel ↔ area piksel, histogram, putar kanal),
 * peta skor (ambang, puncak lokal, one2many vs one2one), decoder per layer (RF-DETR), dan output vs anotasi.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, FileCode2 } from 'lucide-react';
import { cx } from '../../components/ui';
import { KodeSorot, TeksAkademi } from '../umum';
import { Peta, normalisasi, warnaSkema } from './Peta';
import { Kotak, TombolJalan, useJalan } from './Detail';
import type { KolomLapisan } from './Lapisan';
import { bentukTeks, type JejakPaket, type KotakN, type Paket, type PetaPaket, type TahapPaket } from './paket';

export type JenisKolomPaket = { jenis: 'input' } | { jenis: 'peta'; tahap: TahapPaket } | { jenis: 'skor'; tahap: TahapPaket } | { jenis: 'dekoder' } | { jenis: 'output' };
type Props = { p: Paket; jj: JejakPaket; kolom: KolomLapisan[]; jenis: JenisKolomPaket[]; k: number; i: number; pindah: (k: number, i: number) => void; ambang: number; setAmbang: (v: number) => void };

function Kepala({ kolom, k, pindah }: { kolom: KolomLapisan[]; k: number; pindah: (k: number, i: number) => void }) {
  const info = kolom[k].info;
  return (
    <div className="mb-4 pr-10">
      <div className="mb-3 flex gap-1 overflow-x-auto pb-1">
        {kolom.map((c, j) => <button key={c.info.id + j} onClick={() => pindah(j, 0)} className={cx('whitespace-nowrap rounded-lg px-2.5 py-1 text-[12px] font-bold', j === k ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-500 ring-1 ring-stone-200 hover:text-stone-800')}>{j + 1}. {c.info.judul}</button>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <div className="flex items-center gap-2">
            <button disabled={k === 0} onClick={() => pindah(k - 1, 0)} className="grid size-8 place-items-center rounded-lg bg-permukaan ring-1 ring-stone-200 disabled:opacity-30"><ChevronLeft className="size-4" /></button>
            <h2 className="font-judul text-2xl font-extrabold text-stone-900">{info.judul}</h2>
            <button disabled={k === kolom.length - 1} onClick={() => pindah(k + 1, 0)} className="grid size-8 place-items-center rounded-lg bg-permukaan ring-1 ring-stone-200 disabled:opacity-30"><ChevronRight className="size-4" /></button>
            <span className="text-[12.5px] text-stone-400">{info.sub}</span>
          </div>
          <TeksAkademi teks={info.teks} className="mt-2 text-[14px] text-stone-600" />
          <div className="mt-2 flex flex-wrap gap-x-4 font-mono text-[12px]"><span><span className="text-stone-400">ditampilkan </span>{info.mini}</span><span><span className="text-stone-400">tensor asli </span><b className="text-aksen-700">{info.asli}</b></span></div>
        </div>
        <div>
          {info.berkas && <div className="mb-1 flex flex-wrap items-center gap-1 break-all text-[12px] text-stone-500"><FileCode2 className="size-3.5" /><span className="font-mono">{info.berkas}</span>{info.fungsi && <> · <span className="font-mono font-bold text-stone-700">{info.fungsi}</span></>}</div>}
          {info.kode && <KodeSorot kode={info.kode} bahasa="python" nomor={false} className="!rounded-xl !py-2 !text-[12.5px]" />}
        </div>
      </div>
    </div>
  );
}

export default function DetailPaket(pr: Props) {
  const j = pr.jenis[pr.k];
  const isi = j.jenis === 'input' ? <DInput {...pr} /> : j.jenis === 'peta' ? <DPeta {...pr} tahap={j.tahap} /> : j.jenis === 'skor' ? <DSkor {...pr} tahap={j.tahap} /> : j.jenis === 'dekoder' ? <DDekoder {...pr} /> : <DOutput {...pr} />;
  return (
    <div>
      <Kepala kolom={pr.kolom} k={pr.k} pindah={pr.pindah} />
      <AnimatePresence mode="wait"><motion.div key={pr.k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{isi}</motion.div></AnimatePresence>
    </div>
  );
}

/* ----------------------------------------------------------------- utilitas */
function usePiksel(url: string) {
  const [data, setData] = useState<{ d: Uint8ClampedArray; w: number; h: number } | null>(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const x = c.getContext('2d'); if (!x) return;
      x.drawImage(img, 0, 0); setData({ d: x.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height });
    };
    img.src = url;
  }, [url]);
  return data;
}
const Persegi = ({ k, w, h, warna, putus, tebal = 2, opacity = 1 }: { k: KotakN; w: number; h: number; warna: string; putus?: boolean; tebal?: number; opacity?: number }) => (
  <rect x={k[0] * w} y={k[1] * h} width={(k[2] - k[0]) * w} height={(k[3] - k[1]) * h} fill="none" stroke={warna} strokeWidth={tebal} strokeDasharray={putus ? '4 3' : undefined} vectorEffect="non-scaling-stroke" opacity={opacity} />
);
function iouN(a: KotakN, b: KotakN) {
  const ix = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])), iy = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const s = ix * iy; return s / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - s + 1e-12);
}
function cocokkan(pred: { k: KotakN; skor: number }[], gt: { k: KotakN }[]) {
  const pakai = new Set<number>();
  const hasil = [...pred].sort((a, b) => b.skor - a.skor).map((p) => {
    let j = -1, best = 0.5;
    gt.forEach((g, gi) => { if (!pakai.has(gi)) { const v = iouN(p.k, g.k); if (v >= best) { best = v; j = gi; } } });
    if (j >= 0) pakai.add(j);
    return { ...p, tp: j >= 0, iou: j >= 0 ? best : 0 };
  });
  return { pred: hasil, fn: gt.filter((_, i) => !pakai.has(i)) };
}

/** Peta di atas citra: cell-wise heatmap dengan opasitas, bisa disorot. */
function Overlay({ jj, m, alfa, skema, sorot, onSel, ambang, children }: { jj: JejakPaket; m: PetaPaket; alfa: number; skema: 'beda' | 'urut'; sorot?: number | null; onSel?: (j: number) => void; ambang?: number; children?: React.ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d'); if (!c) return;
    const img = c.createImageData(m.w, m.h);
    const f = normalisasi(m.data, skema);
    for (let q = 0; q < m.w * m.h; q++) {
      const [r, g, b] = warnaSkema(f(m.data[q]), skema);
      const lolos = ambang === undefined || m.data[q] >= ambang;
      img.data[q * 4] = r; img.data[q * 4 + 1] = g; img.data[q * 4 + 2] = b; img.data[q * 4 + 3] = lolos ? 255 : 40;
    }
    c.putImageData(img, 0, 0);
  }, [m, skema, ambang]);
  const sx = jj.w / m.w, sy = jj.h / m.h;
  return (
    <div className="relative overflow-hidden rounded-xl">
      <img src={jj.citra} alt="" className="block w-full" />
      <canvas ref={ref} width={m.w} height={m.h} className="absolute inset-0 size-full" style={{ opacity: alfa, imageRendering: 'pixelated' }} />
      <svg viewBox={`0 0 ${jj.w} ${jj.h}`} className="absolute inset-0 size-full" onMouseLeave={() => onSel?.(-1)}>
        {onSel && <rect width={jj.w} height={jj.h} fill="transparent" onMouseMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); const x = Math.floor(((e.clientX - b.left) / b.width) * m.w), y = Math.floor(((e.clientY - b.top) / b.height) * m.h); onSel(Math.min(m.h - 1, y) * m.w + Math.min(m.w - 1, x)); }} />}
        {sorot !== undefined && sorot !== null && sorot >= 0 && <motion.rect animate={{ x: (sorot % m.w) * sx, y: Math.floor(sorot / m.w) * sy }} transition={{ type: 'spring', stiffness: 500, damping: 36 }} width={sx} height={sy} fill="none" stroke="#fde047" strokeWidth={2} vectorEffect="non-scaling-stroke" pointerEvents="none" />}
        {children}
      </svg>
    </div>
  );
}

function Histogram({ m, ambang }: { m: PetaPaket; ambang?: number }) {
  const B = 28;
  const { bin, maks } = useMemo(() => {
    const bin = new Array(B).fill(0);
    for (const v of m.data) bin[Math.min(B - 1, Math.floor(((v - m.min) / (m.max - m.min + 1e-12)) * B))]++;
    return { bin, maks: Math.max(...bin) };
  }, [m]);
  return (
    <div>
      <div className="relative flex h-24 items-end gap-px">
        {bin.map((v, j) => <motion.div key={`${m.nama}-${j}`} initial={{ height: 0 }} animate={{ height: `${(v / maks) * 100}%` }} transition={{ delay: j * 0.012 }} className={cx('flex-1 rounded-t-sm', m.min + ((j + 0.5) / B) * (m.max - m.min) >= 0 ? 'bg-aksen-400' : 'bg-sky-400')} />)}
        {ambang !== undefined && <div className="absolute inset-y-0 border-l-2 border-dashed border-stone-800" style={{ left: `${((ambang - m.min) / (m.max - m.min + 1e-12)) * 100}%` }} />}
      </div>
      <div className="mt-1 flex justify-between font-mono text-[10.5px] text-stone-400"><span>{m.min.toPrecision(3)}</span><span>{m.max.toPrecision(3)}</span></div>
    </div>
  );
}

/* ----------------------------------------------------------------- INPUT */
function DInput({ p, jj }: Props) {
  const px = usePiksel(jj.citra);
  const [t, setT] = useState({ x: 0.5, y: 0.5 });
  const [gt, setGt] = useState(true);
  const v = px ? (() => { const x = Math.floor(t.x * px.w), y = Math.floor(t.y * px.h), o = (y * px.w + x) * 4; return [px.d[o], px.d[o + 1], px.d[o + 2]]; })() : [0, 0, 0];
  const yolo = p.model.jenis === 'yolo';
  const sz = p.model.imgsz ?? (yolo ? 640 : 704);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Kotak judul={<span className="flex items-center justify-between"><span>{jj.berkas} · {jj.w}×{jj.h} px · {jj.gt.length} anotasi</span><button onClick={() => setGt(!gt)} className="rounded-lg bg-stone-900 px-2 py-0.5 text-[11px] font-bold text-permukaan">{gt ? 'Sembunyikan' : 'Tampilkan'} anotasi</button></span>}>
        <div className="relative cursor-crosshair overflow-hidden rounded-xl" onMouseMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setT({ x: Math.min(0.999, (e.clientX - b.left) / b.width), y: Math.min(0.999, (e.clientY - b.top) / b.height) }); }}>
          <img src={jj.citra} alt="" className="block w-full" />
          <svg viewBox={`0 0 ${jj.w} ${jj.h}`} className="absolute inset-0 size-full">
            <AnimatePresence>{gt && jj.gt.map((g, j) => <motion.g key={j} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: j * 0.01 }}><Persegi k={g.k} w={jj.w} h={jj.h} warna="#ffffff" putus tebal={1.2} /></motion.g>)}</AnimatePresence>
            <circle cx={t.x * jj.w} cy={t.y * jj.h} r={Math.max(3, jj.w / 100)} fill="none" stroke="#fde047" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </Kotak>
      <div className="space-y-3">
        <Kotak judul={`Piksel (${Math.floor(t.x * jj.w)}, ${Math.floor(t.y * jj.h)})`}>
          <table className="w-full font-mono text-[13px]">
            <thead className="text-[11px] text-stone-400"><tr><th className="text-left">kanal</th><th>0–255</th><th>/255</th>{!yolo && <th>(x − mean)/std</th>}</tr></thead>
            <tbody>{v.map((x, c) => <tr key={c} className="border-t border-stone-100"><td className={['text-rose-600', 'text-emerald-600', 'text-sky-600'][c]}>{['R', 'G', 'B'][c]}</td><td className="text-center">{x}</td><td className="text-center font-bold">{(x / 255).toFixed(3)}</td>{!yolo && <td className="text-center font-bold">{((x / 255 - [0.485, 0.456, 0.406][c]) / [0.229, 0.224, 0.225][c]).toFixed(3)}</td>}</tr>)}</tbody>
          </table>
          <div className="mt-2 flex h-4 overflow-hidden rounded">{v.map((x, c) => <motion.div key={c} animate={{ flex: x + 1 }} className={['bg-rose-500', 'bg-emerald-500', 'bg-sky-500'][c]} />)}</div>
        </Kotak>
        <Kotak judul="Pra-proses yang dijalankan model Anda">
          {(yolo ? [['LetterBox', `sisi panjang → ${sz} px, rasio dijaga, sisa diisi abu-abu 114`], ['/255', 'tanpa mean/std'], ['BCHW', `B×3×${sz}×${sz}`]] : [['Resize', `ke ${sz}×${sz} (persegi, kelipatan patch 16)`], ['Normalisasi', 'mean (0,485 0,456 0,406), std (0,229 0,224 0,225) ImageNet'], ['NestedTensor', 'tensor + mask padding']]).map(([a, b], j) => (
            <motion.div key={a} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: j * 0.25 }} className="mb-2 flex gap-2 text-[12.5px]"><span className="grid size-5 shrink-0 place-items-center rounded-md bg-aksen-100 text-[11px] font-bold text-aksen-700">{j + 1}</span><span><b className="text-stone-800">{a}.</b> <span className="text-stone-600">{b}</span></span></motion.div>
          ))}
        </Kotak>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- PETA FITUR */
function DPeta({ jj, tahap, i, pindah, k }: Props & { tahap: TahapPaket }) {
  const n = tahap.peta.length;
  const { i: kn, setI: setKn, putar, setPutar } = useJalan(n, 1600, i, false);
  useEffect(() => setKn(i), [i, setKn]);
  const m = tahap.peta[kn] ?? tahap.peta[0];
  const [alfa, setAlfa] = useState(0.65);
  const [sel, setSel] = useState<number>(-1);
  const stride = m ? Math.round(jj.w / m.w) : 0;
  const rata = m ? m.data.reduce((s, v) => s + v, 0) / m.data.length : 0;
  const aktif = m ? m.data.filter((v) => v > 0).length / m.data.length : 0;
  if (!m) return <Kotak>Tahap ini tidak berisi peta.</Kotak>;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <TombolJalan putar={putar} setPutar={setPutar} label="Putar semua kanal" />
        {tahap.peta.map((x, j) => <button key={j} onClick={() => { pindah(k, j); setKn(j); setPutar(false); }} className={cx('rounded-lg px-2 py-1 text-[11.5px] font-bold', j === kn ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-500 ring-1 ring-stone-200')}>{x.nama}</button>)}
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <Kotak judul={`${m.nama} di atas citra · arahkan kursor`}>
          <AnimatePresence mode="wait"><motion.div key={kn} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <Overlay jj={jj} m={m} alfa={alfa} skema="beda" sorot={sel} onSel={setSel} />
          </motion.div></AnimatePresence>
          <label className="mt-2 flex items-center gap-2 text-[12.5px] font-semibold text-stone-600">opasitas peta<input type="range" min={0} max={1} step={0.05} value={alfa} onChange={(e) => setAlfa(Number(e.target.value))} className="flex-1 accent-[var(--a-500)]" /></label>
          <p className="mt-1 text-[12px] text-stone-500">Geser opasitas untuk melihat bagian citra mana yang membuat kanal ini menyala. Kotak kuning = area piksel yang diwakili satu sel (≈ {stride}×{stride} px di citra ini).</p>
        </Kotak>
        <div className="space-y-3">
          <Kotak judul="Sel di bawah kursor">
            <div className="grid grid-cols-3 gap-2 text-center font-mono text-[12.5px]">
              <div className="rounded-xl bg-stone-50 p-2"><div className="text-[10.5px] text-stone-400">sel (baris, kolom)</div>{sel >= 0 ? `${Math.floor(sel / m.w)}, ${sel % m.w}` : '–'}</div>
              <div className="rounded-xl bg-aksen-50 p-2 ring-1 ring-aksen-200"><div className="text-[10.5px] text-stone-400">aktivasi</div><motion.b key={sel} initial={{ scale: 1.15 }} animate={{ scale: 1 }} className="inline-block">{sel >= 0 ? m.data[sel].toPrecision(4) : '–'}</motion.b></div>
              <div className="rounded-xl bg-stone-50 p-2"><div className="text-[10.5px] text-stone-400">grid</div>{m.w}×{m.h}</div>
            </div>
          </Kotak>
          <Kotak judul="Sebaran nilai kanal ini">
            <Histogram m={m} />
            <div className="mt-2 grid grid-cols-3 gap-2 text-center font-mono text-[12px]">
              <div className="rounded-lg bg-stone-50 p-1.5"><div className="text-[10px] text-stone-400">rata-rata</div>{rata.toPrecision(3)}</div>
              <div className="rounded-lg bg-stone-50 p-1.5"><div className="text-[10px] text-stone-400">sel &gt; 0</div>{(aktif * 100).toFixed(0)}%</div>
              <div className="rounded-lg bg-stone-50 p-1.5"><div className="text-[10px] text-stone-400">rentang</div>{(m.max - m.min).toPrecision(3)}</div>
            </div>
          </Kotak>
          <Kotak judul={`Semua kanal yang direkam · tensor asli ${bentukTeks(tahap.bentuk)}`}>
            <div className="grid grid-cols-4 gap-1.5">
              {tahap.peta.map((x, j) => <button key={j} onClick={() => { setKn(j); setPutar(false); }} className={cx('overflow-hidden rounded-lg ring-1', j === kn ? 'ring-2 ring-aksen-500' : 'ring-stone-200')}><Peta data={x.data} sisi={x.w} tinggi={x.h} skema="beda" className="block w-full" /></button>)}
            </div>
            <p className="mt-2 text-[11.5px] text-stone-500">Dipilih {n} kanal dengan variasi spasial terbesar dari tensor asli (kanal yang paling "bercerita"). Peta diringkas maks 64 sel per sisi.</p>
          </Kotak>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- PETA SKOR */
function puncakLokal(m: PetaPaket, ambang: number) {
  const out: number[] = [];
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const v = m.data[y * m.w + x]; if (v < ambang) continue;
    let maks = true;
    for (let dy = -1; dy <= 1 && maks; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if ((dx || dy) && xx >= 0 && yy >= 0 && xx < m.w && yy < m.h && m.data[yy * m.w + xx] > v) { maks = false; break; } }
    if (maks) out.push(y * m.w + x);
  }
  return out;
}

function DSkor({ jj, tahap, i, pindah, k, jenis, ambang, setAmbang }: Props & { tahap: TahapPaket }) {
  const terkuat = useMemo(() => tahap.peta.reduce((b, m, j) => (m.max > tahap.peta[b].max ? j : b), 0), [tahap]);
  const [kn, setKn] = useState(i || terkuat);
  useEffect(() => setKn(i || terkuat), [i, terkuat]);
  const perSkala = tahap.peta.map((m) => ({ nama: m.nama, n: m.data.filter((v) => v >= ambang).length, p: puncakLokal(m, ambang).length, maks: m.max }));
  const m = tahap.peta[kn] ?? tahap.peta[0];
  const [alfa, setAlfa] = useState(0.7);
  const [sel, setSel] = useState(-1);
  const pasangan = useMemo(() => {
    const id = tahap.id === 'one2one' ? 'one2many' : tahap.id === 'one2many' ? 'one2one' : null;
    if (!id) return null;
    const j = jenis.findIndex((x) => x.jenis === 'skor' && x.tahap.id === id);
    return j >= 0 ? { j, t: (jenis[j] as { tahap: TahapPaket }).tahap } : null;
  }, [jenis, tahap]);
  if (!m) return <Kotak>Tahap ini tidak berisi peta.</Kotak>;
  const puncak = puncakLokal(m, ambang);
  const lolos = m.data.filter((v) => v >= ambang).length;
  const sx = jj.w / m.w, sy = jj.h / m.h;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {tahap.peta.map((x, j) => <button key={j} onClick={() => { setKn(j); pindah(k, j); }} className={cx('rounded-lg px-2.5 py-1 text-[12px] font-bold', j === kn ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-500 ring-1 ring-stone-200')}>{x.nama}</button>)}
        {pasangan && <button onClick={() => pindah(pasangan.j, kn)} className="ml-auto rounded-lg bg-stone-900 px-3 py-1 text-[12px] font-bold text-permukaan">Bandingkan dengan {pasangan.t.judul} →</button>}
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <Kotak judul={`${m.nama} · sel ≥ ambang terang, lainnya redup`}>
          <Overlay jj={jj} m={m} alfa={alfa} skema="urut" sorot={sel} onSel={setSel} ambang={ambang}>
            {puncak.map((q, j) => <motion.circle key={`${q}-${ambang}`} initial={{ r: 0 }} animate={{ r: Math.max(sx, sy) * 0.35 }} transition={{ delay: Math.min(1, j * 0.01) }} cx={(q % m.w + 0.5) * sx} cy={(Math.floor(q / m.w) + 0.5) * sy} fill="none" stroke="#22c55e" strokeWidth={2} vectorEffect="non-scaling-stroke" pointerEvents="none" />)}
            {jj.gt.map((g, j) => <Persegi key={j} k={g.k} w={jj.w} h={jj.h} warna="#ffffff" putus tebal={0.8} opacity={0.5} />)}
          </Overlay>
          <label className="mt-2 flex items-center gap-2 text-[12.5px] font-semibold text-stone-600">ambang<input type="range" min={0.05} max={0.95} step={0.05} value={ambang} onChange={(e) => setAmbang(Number(e.target.value))} className="flex-1 accent-[var(--a-500)]" /><span className="w-10 font-mono">{ambang.toFixed(2)}</span></label>
          <label className="mt-1 flex items-center gap-2 text-[12.5px] font-semibold text-stone-600">opasitas<input type="range" min={0} max={1} step={0.05} value={alfa} onChange={(e) => setAlfa(Number(e.target.value))} className="flex-1 accent-[var(--a-500)]" /></label>
        </Kotak>
        <div className="space-y-3">
          <Kotak judul="Hitungan pada ambang ini">
            <div className="grid grid-cols-3 gap-2 text-center">
              {[['sel ≥ ambang', lolos], ['puncak lokal 3×3', puncak.length], ['anotasi', jj.gt.length]].map(([l, v]) => <div key={l as string} className="rounded-xl bg-stone-50 p-2 ring-1 ring-stone-200"><div className="text-[10.5px] font-bold uppercase text-stone-400">{l}</div><motion.div key={String(v)} initial={{ scale: 1.2 }} animate={{ scale: 1 }} className="font-mono text-lg font-bold">{v}</motion.div></div>)}
            </div>
            <p className="mt-2 text-[12px] text-stone-500">
              {tahap.id === 'one2many' ? 'Cabang one2many dilatih dengan banyak positif per objek, jadi jumlah sel ≥ ambang biasanya jauh di atas jumlah pohon. Cabang ini hanya dipakai saat training.' : tahap.id === 'one2one' ? 'Cabang one2one dilatih dengan satu positif per objek: jumlah puncak sebaiknya mendekati jumlah anotasi. Inilah yang membuat YOLO26 tidak butuh NMS.' : 'Skor proposal two-stage: setiap token memory diberi skor "ada objek", lalu top-K tertinggi menjadi query decoder. Pohon tanpa sel terang di sini tidak akan pernah terdeteksi.'}
            </p>
          </Kotak>
          {perSkala.length > 1 && (
            <Kotak judul="Per skala (total puncak = kandidat deteksi)">
              {perSkala.map((x, j) => (
                <button key={x.nama} onClick={() => setKn(j)} className={cx('grid w-full grid-cols-[minmax(0,1fr)_70px_70px_60px] items-center gap-2 rounded-lg px-2 py-1 text-left text-[12px]', j === kn && 'bg-aksen-50 ring-1 ring-aksen-200')}>
                  <span className="font-semibold text-stone-700">{x.nama}</span><span className="font-mono">≥ {x.n}</span><span className="font-mono text-emerald-700">puncak {x.p}</span><span className="text-right font-mono text-stone-400">maks {x.maks.toFixed(2)}</span>
                </button>
              ))}
              <div className="mt-1 border-t border-stone-100 pt-1 text-right font-mono text-[12.5px] font-bold">total puncak {perSkala.reduce((s2, x) => s2 + x.p, 0)} · anotasi {jj.gt.length}</div>
              <p className="mt-1 text-[11.5px] text-stone-500">Setiap pohon "dipegang" skala yang ukurannya paling cocok: crown kecil di stride 8, crown besar di stride 16/32. Karena itu satu skala bisa tampak sepi.</p>
            </Kotak>
          )}
          <Kotak judul="Sebaran skor + ambang"><Histogram m={m} ambang={ambang} /></Kotak>
          <Kotak judul="Sel di bawah kursor">
            <div className="font-mono text-[13px]">{sel >= 0 ? <>sel ({Math.floor(sel / m.w)}, {sel % m.w}) · skor <b className={m.data[sel] >= ambang ? 'text-emerald-600' : 'text-stone-500'}>{m.data[sel].toFixed(3)}</b> · stride ≈ {Math.round(sx)} px</> : 'arahkan kursor ke citra'}</div>
          </Kotak>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- DECODER (RF-DETR) */
function DDekoder({ jj, ambang, setAmbang }: Props) {
  const dek = jj.dekoder ?? [];
  const { i: l, setI, putar, setPutar } = useJalan(Math.max(1, dek.length), 1700, 0);
  const d = dek[l];
  const hitung = dek.map((x) => x.skor.filter((s) => s >= ambang).length);
  const maks = Math.max(1, ...hitung, jj.gt.length);
  if (!d) return <Kotak>Paket ini tidak berisi kotak per layer decoder.</Kotak>;
  const urut = [...d.skor].map((s, j) => ({ s, j })).sort((a, b) => b.s - a.s);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <TombolJalan putar={putar} setPutar={setPutar} label="Jalankan layer" />
        {dek.map((x, j) => <button key={j} onClick={() => { setI(j); setPutar(false); }} className={cx('rounded-lg px-2.5 py-1 text-[12px] font-bold', j === l ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-500 ring-1 ring-stone-200')}>Layer {x.lapis}</button>)}
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <Kotak judul={`Top-60 query di layer ${d.lapis} · hijau = skor ≥ ${ambang.toFixed(2)}`}>
          <div className="relative overflow-hidden rounded-xl">
            <img src={jj.citra} alt="" className="block w-full" />
            <svg viewBox={`0 0 ${jj.w} ${jj.h}`} className="absolute inset-0 size-full">
              {jj.gt.map((g, j) => <Persegi key={`g${j}`} k={g.k} w={jj.w} h={jj.h} warna="#ffffff" putus tebal={0.8} opacity={0.6} />)}
              <AnimatePresence>
                {d.kotak.map((kk, j) => <motion.rect key={`${l}-${j}`} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 0.35 + 0.65 * d.skor[j] }} exit={{ opacity: 0 }} transition={{ delay: j * 0.008 }} x={kk[0] * jj.w} y={kk[1] * jj.h} width={(kk[2] - kk[0]) * jj.w} height={(kk[3] - kk[1]) * jj.h} fill="none" stroke={d.skor[j] >= ambang ? '#22c55e' : '#f97316'} strokeWidth={1.4} vectorEffect="non-scaling-stroke" style={{ transformOrigin: 'center', transformBox: 'fill-box' }} />)}
              </AnimatePresence>
            </svg>
          </div>
          <label className="mt-2 flex items-center gap-2 text-[12.5px] font-semibold text-stone-600">conf<input type="range" min={0.05} max={0.95} step={0.05} value={ambang} onChange={(e) => setAmbang(Number(e.target.value))} className="flex-1 accent-[var(--a-500)]" /><span className="w-10 font-mono">{ambang.toFixed(2)}</span></label>
        </Kotak>
        <div className="space-y-3">
          <Kotak judul="Query ≥ conf per layer (vs jumlah anotasi)">
            <div className="flex h-36 items-end gap-3">
              {hitung.map((h, j) => <button key={j} onClick={() => { setI(j); setPutar(false); }} className="flex flex-1 flex-col items-center justify-end gap-1"><span className="font-mono text-[12px] font-bold">{h}</span><motion.div animate={{ height: `${(h / maks) * 100}%` }} className={cx('w-full rounded-t-lg', j === l ? 'bg-aksen-500' : 'bg-stone-300')} style={{ minHeight: 4 }} /><span className="text-[11px] font-semibold text-stone-500">L{dek[j].lapis}</span></button>)}
              <div className="flex flex-1 flex-col items-center justify-end gap-1"><span className="font-mono text-[12px] font-bold">{jj.gt.length}</span><div className="w-full rounded-t-lg bg-white ring-2 ring-dashed ring-stone-400" style={{ height: `${(jj.gt.length / maks) * 100}%` }} /><span className="text-[11px] font-semibold text-stone-500">anotasi</span></div>
            </div>
            <p className="mt-2 text-[12px] text-stone-500">Setiap layer decoder diawasi langsung (aux loss), jadi semuanya bisa memprediksi kotak. Di RF-DETR reference box sama untuk semua layer; yang berubah adalah embedding query sehingga skor & kotak makin tajam.</p>
          </Kotak>
          <Kotak judul={`Skor 15 query teratas layer ${d.lapis}`}>
            {urut.slice(0, 15).map(({ s, j }) => (
              <div key={j} className="grid grid-cols-[36px_minmax(0,1fr)_44px] items-center gap-2 text-[12px]">
                <span className="font-mono text-stone-500">#{j}</span>
                <div className="relative h-3 rounded bg-stone-100"><motion.div className={cx('h-full rounded', s >= ambang ? 'bg-emerald-500' : 'bg-stone-400')} animate={{ width: `${s * 100}%` }} /><div className="absolute inset-y-0 w-px bg-stone-800" style={{ left: `${ambang * 100}%` }} /></div>
                <span className="text-right font-mono">{s.toFixed(2)}</span>
              </div>
            ))}
          </Kotak>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- OUTPUT */
function DOutput({ p, jj, ambang, setAmbang }: Props) {
  const det = jj.deteksi.filter((d) => d.skor >= ambang);
  const m = useMemo(() => cocokkan(det, jj.gt), [det, jj.gt]);
  const [lapis, setLapis] = useState({ tp: true, fp: true, fn: true });
  const [sorot, setSorot] = useState<number | null>(null);
  const tp = m.pred.filter((x) => x.tp).length, fp = m.pred.length - tp, fn = m.fn.length;
  const skorSemua = jj.deteksi.map((d) => d.skor);
  const bin = Array.from({ length: 20 }, (_, j) => skorSemua.filter((s) => s >= j / 20 && s < (j + 1) / 20 + (j === 19 ? 0.01 : 0)).length);
  const maksBin = Math.max(1, ...bin);
  return (
    <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <Kotak judul={`Deteksi vs anotasi (IoU ≥ 0,5) · ${p.evaluasi.mode || 'predict'}`}>
        <div className="relative overflow-hidden rounded-xl">
          <img src={jj.citra} alt="" className="block w-full" />
          <svg viewBox={`0 0 ${jj.w} ${jj.h}`} className="absolute inset-0 size-full">
            {lapis.fn && m.fn.map((g, j) => <motion.g key={`n${j}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}><Persegi k={g.k} w={jj.w} h={jj.h} warna="#f97316" putus /></motion.g>)}
            {m.pred.map((d, j) => ((d.tp && lapis.tp) || (!d.tp && lapis.fp)) && <motion.g key={j} initial={{ opacity: 0 }} animate={{ opacity: sorot === null || sorot === j ? 1 : 0.25 }} onMouseEnter={() => setSorot(j)} onMouseLeave={() => setSorot(null)}><Persegi k={d.k} w={jj.w} h={jj.h} warna={d.tp ? '#22c55e' : '#ef4444'} tebal={sorot === j ? 3.5 : 2} /></motion.g>)}
          </svg>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">{(['tp', 'fp', 'fn'] as const).map((x) => <button key={x} onClick={() => setLapis((l) => ({ ...l, [x]: !l[x] }))} className={cx('rounded-lg px-2.5 py-1 text-[12px] font-bold ring-1', lapis[x] ? 'bg-stone-900 text-white ring-stone-900' : 'bg-permukaan text-stone-500 ring-stone-200')}>{x.toUpperCase()} {x === 'tp' ? tp : x === 'fp' ? fp : fn}</button>)}</div>
        {sorot !== null && m.pred[sorot] && <div className="mt-2 font-mono text-[12.5px]">deteksi #{sorot}: skor {m.pred[sorot].skor.toFixed(3)} · {m.pred[sorot].tp ? `IoU ${m.pred[sorot].iou.toFixed(3)} dengan anotasi` : 'tidak cocok dengan anotasi mana pun'}</div>}
      </Kotak>
      <div className="space-y-3">
        <Kotak judul="Ambang confidence">
          <input type="range" min={0.05} max={0.95} step={0.05} value={ambang} onChange={(e) => setAmbang(Number(e.target.value))} className="w-full accent-[var(--a-500)]" />
          <div className="mt-2 grid grid-cols-4 gap-2 text-center">
            {[['deteksi', det.length, 'stone'], ['TP', tp, 'hijau'], ['FP', fp, 'merah'], ['FN', fn, 'merah']].map(([l, v, w]) => <div key={l as string} className={cx('rounded-xl p-2 ring-1', w === 'hijau' ? 'bg-emerald-50 ring-emerald-200' : w === 'merah' ? 'bg-rose-50 ring-rose-200' : 'bg-stone-50 ring-stone-200')}><div className="text-[10.5px] font-bold uppercase text-stone-400">{l}</div><motion.div key={String(v)} initial={{ scale: 1.15 }} animate={{ scale: 1 }} className="font-mono text-lg font-bold">{v}</motion.div></div>)}
          </div>
          <div className="mt-2 font-mono text-[12.5px] text-stone-700">presisi {(tp / Math.max(det.length, 1)).toFixed(3)} · recall {(tp / Math.max(jj.gt.length, 1)).toFixed(3)} · F1 {(2 * tp / Math.max(det.length + jj.gt.length, 1)).toFixed(3)}</div>
          <p className="mt-1 text-[12px] text-stone-500">Ambang terbaik dari seluruh data validasi (puncak F1): <b className="font-mono">{p.evaluasi.kurva_f1.conf_terbaik.toFixed(2)}</b>.</p>
        </Kotak>
        <Kotak judul="Sebaran skor semua deteksi di citra ini">
          <div className="relative flex h-28 items-end gap-0.5">
            {bin.map((v, j) => <motion.div key={j} initial={{ height: 0 }} animate={{ height: `${(v / maksBin) * 100}%` }} transition={{ delay: j * 0.02 }} className={cx('flex-1 rounded-t-sm', (j + 0.5) / 20 >= ambang ? 'bg-emerald-500' : 'bg-stone-300')} />)}
            <div className="absolute inset-y-0 border-l-2 border-dashed border-stone-800" style={{ left: `${ambang * 100}%` }} />
          </div>
          <div className="mt-1 flex justify-between font-mono text-[10.5px] text-stone-400"><span>0</span><span>skor</span><span>1</span></div>
          <p className="mt-2 text-[12px] text-stone-500">Model yang baik memisahkan dua gundukan: skor tinggi untuk pohon, rendah untuk sisanya. Banyak skor di tengah = model ragu, ambang jadi sensitif.</p>
        </Kotak>
      </div>
    </div>
  );
}
