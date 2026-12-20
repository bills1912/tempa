/** Tampilan detail explainer per tahap: animasi operasi (patch conv, attention, projector, top-K, decoder, PostProcess). */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, FileCode2, Pause, Play } from 'lucide-react';
import { cx } from '../../components/ui';
import { KodeSorot, TeksAkademi } from '../umum';
import { KOLOM } from './data';
import { ALFA, AMBANG_EXG, BLOK_GLOBAL, BOBOT_PROYEKTOR, D, KANAL, KANAL_PROYEKTOR, LOGIT_ENCODER, N, P, T, TAP, iou, standar } from './mesin';
import { GambarKotak, Peta, normalisasi, warnaSkema } from './Peta';
import type { PropsDetail } from './Explainer';

export function useJalan(n: number, jeda: number, awal = 0, mulai = true) {
  const [i, setI] = useState(awal);
  const [putar, setPutar] = useState(mulai);
  useEffect(() => {
    if (!putar) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % n), jeda);
    return () => clearInterval(t);
  }, [putar, n, jeda]);
  return { i, setI, putar, setPutar };
}

export function TombolJalan({ putar, setPutar, label }: { putar: boolean; setPutar: (v: boolean) => void; label: string }) {
  return (
    <button onClick={() => setPutar(!putar)} className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl bg-stone-900 px-3.5 text-[13px] font-bold text-permukaan">
      {putar ? <><Pause className="size-4" /> Jeda</> : <><Play className="size-4" /> {label}</>}
    </button>
  );
}

export function Kotak({ judul, children, className }: { judul?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cx('rounded-2xl bg-permukaan p-3.5 ring-1 ring-stone-200/80', className)}>
      {judul && <div className="mb-2 text-[11.5px] font-bold uppercase tracking-wider text-stone-400">{judul}</div>}
      {children}
    </div>
  );
}

function Kepala({ kolom, pindah }: { kolom: number; pindah: (k: number, i: number) => void }) {
  const info = KOLOM[kolom];
  return (
    <div className="mb-4 pr-10">
      <div className="mb-3 flex gap-1 overflow-x-auto pb-1">
        {KOLOM.map((k, i) => (
          <button key={k.id} onClick={() => pindah(i, 0)} className={cx('whitespace-nowrap rounded-lg px-2.5 py-1 text-[12px] font-bold', i === kolom ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-500 ring-1 ring-stone-200 hover:text-stone-800')}>{i + 1}. {k.judul}</button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <div className="flex items-center gap-2">
            <button disabled={kolom === 0} onClick={() => pindah(kolom - 1, 0)} className="grid size-8 place-items-center rounded-lg bg-permukaan ring-1 ring-stone-200 disabled:opacity-30"><ChevronLeft className="size-4" /></button>
            <h2 className="font-judul text-2xl font-extrabold text-stone-900">{info.judul}</h2>
            <button disabled={kolom === KOLOM.length - 1} onClick={() => pindah(kolom + 1, 0)} className="grid size-8 place-items-center rounded-lg bg-permukaan ring-1 ring-stone-200 disabled:opacity-30"><ChevronRight className="size-4" /></button>
          </div>
          <TeksAkademi teks={info.teks} className="mt-2 text-[14px] text-stone-600" />
          <div className="mt-2 flex flex-wrap gap-x-4 font-mono text-[12px]"><span><span className="text-stone-400">mini </span>{info.mini}</span><span><span className="text-stone-400">model asli </span><b className="text-aksen-700">{info.asli}</b></span></div>
        </div>
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-1 break-all text-[12px] text-stone-500"><FileCode2 className="size-3.5" /><span className="font-mono">src/rfdetr/{info.berkas}</span> · <span className="font-mono font-bold text-stone-700">{info.fungsi}</span></div>
          <KodeSorot kode={info.kode} bahasa="python" nomor={false} className="!rounded-xl !py-2 !text-[12.5px]" />
        </div>
      </div>
    </div>
  );
}

const Grid = ({ n = T, sisi = N, kuat = 0.18 }: { n?: number; sisi?: number; kuat?: number }) => (
  <>{Array.from({ length: n + 1 }, (_, i) => <g key={i}><line x1={(i * sisi) / n} y1={0} x2={(i * sisi) / n} y2={sisi} stroke="white" strokeOpacity={kuat} strokeWidth={0.5} /><line x1={0} y1={(i * sisi) / n} x2={sisi} y2={(i * sisi) / n} stroke="white" strokeOpacity={kuat} strokeWidth={0.5} /></g>)}</>
);

export default function Detail(p: PropsDetail) {
  const isi = p.kolom === 0 ? <DetailInput {...p} /> : p.kolom === 1 ? <DetailPatch {...p} /> : p.kolom <= 5 ? <DetailBlok {...p} /> : p.kolom === 6 ? <DetailProyektor {...p} /> : p.kolom === 7 ? <DetailEncoder {...p} /> : p.kolom <= 9 ? <DetailDekoder {...p} /> : <DetailOutput {...p} />;
  return (
    <div>
      <Kepala kolom={p.kolom} pindah={p.pindah} />
      <AnimatePresence mode="wait"><motion.div key={p.kolom} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{isi}</motion.div></AnimatePresence>
    </div>
  );
}

/* =========================== INPUT =========================== */
function DetailInput({ hasil, citra }: PropsDetail) {
  const [titik, setTitik] = useState<{ x: number; y: number } | null>({ x: 128, y: 128 });
  const i = titik ? Math.floor(titik.y) * N + Math.floor(titik.x) : 0;
  const v = [hasil.rgb[0][i], hasil.rgb[1][i], hasil.rgb[2][i]];
  const mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <Kotak judul="Arahkan kursor ke citra">
        <svg viewBox={`0 0 ${N} ${N}`} className="w-full cursor-crosshair rounded-xl" onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setTitik({ x: ((e.clientX - r.left) / r.width) * N, y: ((e.clientY - r.top) / r.height) * N }); }}>
          <image href={citra.url} width={N} height={N} />
          <Grid kuat={0.25} />
          {titik && <circle cx={titik.x} cy={titik.y} r={3} fill="none" stroke="#fde047" strokeWidth={1.5} />}
        </svg>
      </Kotak>
      <div className="space-y-3">
        <div className="grid grid-cols-4 gap-2">
          {(['merah', 'hijau', 'biru'] as const).map((s, c) => <Kotak key={s} judul={['R', 'G', 'B'][c]}><Peta data={hasil.rgb[c]} sisi={N} skema={s} className="w-full rounded-lg" /></Kotak>)}
          <Kotak judul="ExG 2G−R−B"><Peta data={hasil.exg} sisi={N} skema="beda" className="w-full rounded-lg" /></Kotak>
        </div>
        <Kotak judul={`Piksel (${Math.floor(titik?.x ?? 0)}, ${Math.floor(titik?.y ?? 0)}) · patch (${Math.floor((titik?.y ?? 0) / P)}, ${Math.floor((titik?.x ?? 0) / P)})`}>
          <table className="w-full font-mono text-[13px]">
            <thead className="text-[11px] text-stone-400"><tr><th className="text-left">kanal</th><th>0–255</th><th>/255</th><th>(x − mean) / std</th></tr></thead>
            <tbody>{v.map((x, c) => <tr key={c} className="border-t border-stone-100"><td className={['text-rose-600', 'text-emerald-600', 'text-sky-600'][c]}>{['R', 'G', 'B'][c]}</td><td className="text-center">{Math.round(x * 255)}</td><td className="text-center">{x.toFixed(3)}</td><td className="text-center font-bold">{((x - mean[c]) / std[c]).toFixed(3)}</td></tr>)}</tbody>
          </table>
          <p className="mt-2 text-[12.5px] text-stone-500">Kolom terakhir adalah nilai yang benar-benar masuk ke DINOv2 (mean/std ImageNet). Mesin mini di sini memakai nilai /255 agar kernel mudah dibaca. Kehijauan piksel ini: <b className="font-mono">{hasil.exg[i].toFixed(3)}</b> (batas crown di mesin mini {AMBANG_EXG}).</p>
        </Kotak>
      </div>
    </div>
  );
}

/* =========================== PATCH EMBED (konvolusi bergerak) =========================== */
function DetailPatch({ hasil, citra, indeks, pindah }: PropsDetail) {
  const c = indeks;
  const { i: pos, setI, putar, setPutar } = useJalan(T * T, 140, 0);
  const tx = pos % T, ty = Math.floor(pos / T);
  const k = hasil.kernel[c];
  const sebagian = useMemo(() => Float32Array.from({ length: T * T }, (_, j) => (j <= pos ? 1 : 0)), [pos]);
  const zoom = useRef<HTMLCanvasElement>(null);
  const kali = useRef<HTMLCanvasElement>(null);
  const { per, total } = useMemo(() => {
    const per = [0, 0, 0];
    const kanvas = new Float32Array(P * P);
    for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) {
      const pp = (ty * P + y) * N + tx * P + x;
      for (let ch = 0; ch < 3; ch++) { const v = k[(y * P + x) * 3 + ch] * hasil.rgb[ch][pp]; per[ch] += v; kanvas[y * P + x] += v; }
    }
    return { per, total: per[0] + per[1] + per[2], kanvas };
  }, [k, tx, ty, hasil]);
  useEffect(() => {
    const ctx = zoom.current?.getContext('2d');
    if (ctx) {
      const img = ctx.createImageData(P, P);
      for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const pp = (ty * P + y) * N + tx * P + x, o = (y * P + x) * 4; img.data[o] = hasil.rgb[0][pp] * 255; img.data[o + 1] = hasil.rgb[1][pp] * 255; img.data[o + 2] = hasil.rgb[2][pp] * 255; img.data[o + 3] = 255; }
      ctx.putImageData(img, 0, 0);
    }
    const ctx2 = kali.current?.getContext('2d');
    if (ctx2) {
      const img = ctx2.createImageData(P, P);
      const v = new Float32Array(P * P);
      for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const pp = (ty * P + y) * N + tx * P + x; for (let ch = 0; ch < 3; ch++) v[y * P + x] += k[(y * P + x) * 3 + ch] * hasil.rgb[ch][pp]; }
      const f = normalisasi(v, 'beda');
      for (let j = 0; j < P * P; j++) { const [r, g, b] = warnaSkema(f(v[j]), 'beda'); img.data[j * 4] = r; img.data[j * 4 + 1] = g; img.data[j * 4 + 2] = b; img.data[j * 4 + 3] = 255; }
      ctx2.putImageData(img, 0, 0);
    }
  }, [tx, ty, hasil, k]);
  const kernelCh = (ch: number) => Float32Array.from({ length: P * P }, (_, j) => k[j * 3 + ch]);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <TombolJalan putar={putar} setPutar={setPutar} label="Geser kernel" />
        <span className="text-[12.5px] font-semibold text-stone-500">Kanal keluaran:</span>
        {KANAL.map((x, j) => <button key={x.nama} onClick={() => pindah(1, j)} className={cx('rounded-lg px-2 py-1 text-[12px] font-bold', j === c ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-500 ring-1 ring-stone-200')}>{j}. {x.nama}</button>)}
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1fr)]">
        <Kotak judul="Input 256×256 · jendela 16×16 stride 16">
          <svg viewBox={`0 0 ${N} ${N}`} className="w-full rounded-xl">
            <image href={citra.url} width={N} height={N} />
            <Grid />
            <motion.rect width={P} height={P} fill="rgba(249,115,22,0.15)" stroke="#f97316" strokeWidth={2} animate={{ x: tx * P, y: ty * P }} transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
          </svg>
        </Kotak>
        <Kotak judul={`Patch (${ty}, ${tx}) ⊙ kernel kanal ${c}`}>
          <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5 text-center">
            <div><canvas ref={zoom} width={P} height={P} className="w-full rounded-md" style={{ imageRendering: 'pixelated' }} /><div className="mt-1 text-[11px] text-stone-500">piksel</div></div>
            <div className="font-bold text-stone-400">⊙</div>
            <div className="grid grid-cols-3 gap-0.5">{[0, 1, 2].map((ch) => <Peta key={ch} data={kernelCh(ch)} sisi={P} skema="mentah" className="w-full rounded-sm ring-1 ring-stone-200" />)}<div className="col-span-3 mt-1 text-[11px] text-stone-500">kernel R · G · B</div></div>
            <div className="font-bold text-stone-400">=</div>
            <div><canvas ref={kali} width={P} height={P} className="w-full rounded-md" style={{ imageRendering: 'pixelated' }} /><div className="mt-1 text-[11px] text-stone-500">hasil kali</div></div>
          </div>
          <div className="mt-3 rounded-xl bg-stone-50 p-3 font-mono text-[12.5px]">
            <div className="text-stone-500">Σ (kernel × piksel) per kanal</div>
            <div className="mt-1 grid grid-cols-3 gap-2"><span className="text-rose-600">R: {per[0].toFixed(4)}</span><span className="text-emerald-600">G: {per[1].toFixed(4)}</span><span className="text-sky-600">B: {per[2].toFixed(4)}</span></div>
            <div className="mt-2 border-t border-stone-200 pt-2 text-[14px]">token[{c}, {ty}, {tx}] = <motion.b key={pos} initial={{ color: '#f97316', scale: 1.15 }} animate={{ color: '#1c1917', scale: 1 }} className="inline-block">{total.toFixed(4)}</motion.b></div>
          </div>
          <p className="mt-2 text-[12.5px] leading-relaxed text-stone-600"><b>{KANAL[c].nama}:</b> {KANAL[c].arti}. Konvolusi 16×16 stride 16 = setiap patch dikali kernel yang sama lalu dijumlah: 16·16·3 = 768 perkalian per nilai.</p>
        </Kotak>
        <Kotak judul="Keluaran 16×16 token (terisi satu per satu)">
          <div className="relative">
            <Peta data={hasil.embed[c]} sisi={T} skema="beda" sorot={sebagian} className="w-full rounded-xl" />
            <svg viewBox={`0 0 ${T} ${T}`} className="absolute inset-0 size-full">
              {Array.from({ length: T * T }, (_, j) => <rect key={j} x={j % T} y={Math.floor(j / T)} width={1} height={1} fill="transparent" className="cursor-pointer" onClick={() => { setI(j); setPutar(false); }} />)}
              <motion.rect width={1} height={1} fill="none" stroke="#f97316" strokeWidth={0.12} animate={{ x: tx, y: ty }} transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
            </svg>
          </div>
          <p className="mt-2 text-[12px] text-stone-500">Klik sel mana pun untuk melompat. Model asli menghitung 384 peta seperti ini sekaligus pada grid 44×44, lalu menambahkan position embedding.</p>
        </Kotak>
      </div>
    </div>
  );
}

/* =========================== BLOK ViT (attention) =========================== */
function DetailBlok({ hasil, citra, kolom }: PropsDetail) {
  const [blok, setBlok] = useState(TAP[kolom - 2] - 1);
  const [kanal, setKanal] = useState(0);
  const target = useMemo(() => hasil.topk.slice(0, 6).map((q) => q.token).concat([0, T * T - 1, T * 7 + 8]), [hasil]);
  const { i: urutan, putar, setPutar } = useJalan(target.length, 1500, 0);
  const [pilih, setPilih] = useState<number | null>(null);
  const token = pilih ?? target[urutan];
  const global = BLOK_GLOBAL.has(blok);
  const a = useMemo(() => hasil.atensi(blok, token), [hasil, blok, token]);
  const maks = Math.max(...Array.from(a));
  const top = Array.from(a).map((v, j) => ({ v, j })).sort((x, y) => y.v - x.v).slice(0, 5);
  const X = hasil.blok[blok][kanal];
  const campur = Array.from(a).reduce((s, w, j) => s + w * X[j], 0);
  const Z = useMemo(() => standar(hasil.blok[blok]), [hasil, blok]);
  return (
    <div className="space-y-3">
      <div className="flex gap-1 overflow-x-auto rounded-2xl bg-permukaan p-2 ring-1 ring-stone-200/80">
        {Array.from({ length: 12 }, (_, b) => (
          <button key={b} onClick={() => setBlok(b)} className={cx('flex min-w-[64px] flex-1 flex-col items-center rounded-xl px-1 py-1.5 text-[11px] font-bold', b === blok ? 'bg-aksen-600 text-white' : BLOK_GLOBAL.has(b) ? 'bg-violet-100 text-violet-700' : 'bg-stone-100 text-stone-500')}>
            <span>blok {b}</span><span className="text-[10px] opacity-80">{BLOK_GLOBAL.has(b) ? 'global' : 'window'}{TAP.includes(b + 1) ? ' · tap' : ''}</span>
          </button>
        ))}
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Kotak judul={<span className="flex items-center justify-between gap-2"><span>Attention token ({Math.floor(token / T)}, {token % T}) di blok {blok}</span><TombolJalan putar={putar && pilih === null} setPutar={(v) => { setPilih(null); setPutar(v); }} label="Jelajah token" /></span>}>
          <svg viewBox={`0 0 ${N} ${N}`} className="w-full rounded-xl">
            <image href={citra.url} width={N} height={N} />
            {Array.from(a, (w, j) => (
              <rect key={j} x={(j % T) * P} y={Math.floor(j / T) * P} width={P} height={P} onClick={() => setPilih(j)} className="cursor-pointer"
                fill={w > 0 ? `rgba(249,115,22,${0.08 + 0.8 * Math.sqrt(w / maks)})` : 'rgba(15,17,24,0.66)'} stroke="white" strokeOpacity={0.1} strokeWidth={0.5} />
            ))}
            <line x1={N / 2} y1={0} x2={N / 2} y2={N} stroke="white" strokeWidth={global ? 0.8 : 2.5} strokeDasharray={global ? '4 4' : undefined} />
            <line x1={0} y1={N / 2} x2={N} y2={N / 2} stroke="white" strokeWidth={global ? 0.8 : 2.5} strokeDasharray={global ? '4 4' : undefined} />
            {top.map(({ j }) => <motion.line key={j} x1={(token % T + 0.5) * P} y1={(Math.floor(token / T) + 0.5) * P} x2={(j % T + 0.5) * P} y2={(Math.floor(j / T) + 0.5) * P} stroke="#fde047" strokeWidth={1.2} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />)}
            <rect x={(token % T) * P} y={Math.floor(token / T) * P} width={P} height={P} fill="none" stroke="#fde047" strokeWidth={2.5} />
          </svg>
          <p className="mt-2 text-[12px] text-stone-500">Klik token untuk menjadikannya query. Gelap = di luar window (tidak terlihat sama sekali di blok windowed). Garis kuning = 5 bobot terbesar.</p>
        </Kotak>
        <div className="space-y-3">
          <Kotak judul="Rumus di blok ini">
            <div className="font-mono text-[13px] leading-relaxed text-stone-800">a_ij = softmax_j( τ · cos(q_i, k_j) ){global ? '' : '   j ∈ window(i)'}<br />x_i ← x_i + α · (Σ_j a_ij · v_j − x_i)</div>
            <p className="mt-2 text-[12.5px] text-stone-600">Mesin mini: q = k = fitur token yang distandarkan, skor = τ·cos dengan τ = 8 (versi ternormalisasi dari q·k/√d), v = fitur token, α = {ALFA}. Model asli memakai q·k/√d dengan proyeksi Q/K/V terlatih, 6 head × 64 dimensi, LayerNorm, dan MLP setelah attention.</p>
          </Kotak>
          <Kotak judul="5 token yang paling diperhatikan">
            {top.map(({ v, j }) => {
              let dot = 0, nq = 0, nk = 0; for (let c = 0; c < D; c++) { dot += Z[c][token] * Z[c][j]; nq += Z[c][token] ** 2; nk += Z[c][j] ** 2; }
              return (
                <div key={j} className="grid grid-cols-[86px_minmax(0,1fr)_64px] items-center gap-2 py-0.5 text-[12.5px]">
                  <span className="font-mono text-stone-500">({Math.floor(j / T)}, {j % T})</span>
                  <div className="h-3 overflow-hidden rounded bg-stone-100"><motion.div className="h-full bg-aksen-500" animate={{ width: `${(v / maks) * 100}%` }} /></div>
                  <span className="text-right font-mono">{(v * 100).toFixed(1)}%</span>
                  <span className="col-span-3 -mt-0.5 font-mono text-[10.5px] text-stone-400">cos(q, k) = {(dot / Math.sqrt(nq * nk + 1e-9)).toFixed(3)} · skor = 8 × cos</span>
                </div>
              );
            })}
          </Kotak>
          <Kotak judul="Perubahan nilai token">
            <div className="mb-2 flex flex-wrap gap-1">{KANAL.map((x, c) => <button key={x.nama} onClick={() => setKanal(c)} className={cx('rounded-md px-1.5 py-0.5 text-[11px] font-bold', c === kanal ? 'bg-aksen-600 text-white' : 'bg-stone-100 text-stone-500')}>{c}</button>)}</div>
            <div className="grid grid-cols-3 gap-2 text-center font-mono text-[13px]">
              <div className="rounded-xl bg-stone-50 p-2"><div className="text-[10.5px] text-stone-400">x_i sebelum</div>{X[token].toFixed(4)}</div>
              <div className="rounded-xl bg-stone-50 p-2"><div className="text-[10.5px] text-stone-400">Σ a·v</div>{campur.toFixed(4)}</div>
              <div className="rounded-xl bg-aksen-50 p-2 ring-1 ring-aksen-200"><div className="text-[10.5px] text-stone-400">x_i sesudah</div><b>{hasil.blok[blok + 1][kanal][token].toFixed(4)}</b></div>
            </div>
            <p className="mt-2 text-[12px] text-stone-500">Kanal {kanal}: {KANAL[kanal].nama}. Token crown menarik nilai dari crown lain yang mirip, sehingga fiturnya makin konsisten dan tanah makin terpisah.</p>
          </Kotak>
        </div>
      </div>
    </div>
  );
}

/* =========================== PROJECTOR =========================== */
function DetailProyektor({ hasil, indeks, pindah }: PropsDetail) {
  const o = indeks;
  const bobot = BOBOT_PROYEKTOR[o];
  const tap = useMemo(() => TAP.map((t) => standar(hasil.blok[t])), [hasil]);
  const pakai = (t: number, c: number) => bobot.find(([a, b]) => a === t && b === c)?.[2];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">{KANAL_PROYEKTOR.map((x, j) => <button key={x.nama} onClick={() => pindah(6, j)} className={cx('rounded-lg px-2.5 py-1 text-[12px] font-bold', j === o ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-500 ring-1 ring-stone-200')}>P4 kanal {j}: {x.nama}</button>)}</div>
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Kotak judul="concat 4 tap × 8 kanal = 32 kanal (model asli 4 × 384 = 1.536)">
          <div className="grid grid-cols-[48px_repeat(8,minmax(0,1fr))] gap-1.5">
            <div />{KANAL.map((_, c) => <div key={c} className="text-center text-[10.5px] font-bold text-stone-400">k{c}</div>)}
            {TAP.map((t, ti) => [
              <div key={`l${t}`} className="self-center text-[11px] font-bold text-stone-500">blok {t}</div>,
              ...KANAL.map((_, c) => {
                const w = pakai(ti, c);
                return (
                  <motion.div key={`${t}-${c}`} animate={{ opacity: w === undefined ? 0.25 : 1, scale: w === undefined ? 0.94 : 1 }} className={cx('relative rounded-md', w !== undefined && 'ring-2 ring-aksen-400')}>
                    <Peta data={tap[ti][c]} sisi={T} skema="beda" className="w-full rounded-md" />
                    {w !== undefined && <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded bg-aksen-600 px-1 font-mono text-[9.5px] font-bold text-white">{w > 0 ? '+' : ''}{w}</span>}
                  </motion.div>
                );
              }),
            ])}
          </div>
        </Kotak>
        <div className="space-y-3">
          <Kotak judul="Konvolusi 1×1 + SiLU">
            <div className="font-mono text-[12.5px] leading-relaxed text-stone-800">P{o} = SiLU( Σ w · z(tap, kanal) )</div>
            <svg viewBox="0 0 200 70" className="mt-2 h-24 w-full" preserveAspectRatio="none">
              <line x1={0} y1={50} x2={200} y2={50} stroke="#d6d3d1" />
              <line x1={100} y1={0} x2={100} y2={70} stroke="#d6d3d1" />
              <polyline fill="none" stroke="var(--a-500)" strokeWidth={2} points={Array.from({ length: 81 }, (_, i) => { const x = (i - 40) / 8; return `${100 + x * 20},${50 - (x / (1 + Math.exp(-x))) * 9}`; }).join(' ')} />
              <text x={4} y={12} className="fill-stone-400 text-[9px]">SiLU(x) = x·σ(x)</text>
            </svg>
            <p className="mt-1 text-[12.5px] text-stone-600">{KANAL_PROYEKTOR[o].arti}. Z = peta yang distandarkan. Di model asli bagian ini adalah blok C2f (beberapa konvolusi + SiLU) yang memadatkan 1.536 kanal menjadi 256, ditutup LayerNorm.</p>
          </Kotak>
          <Kotak judul={`Keluaran P4 kanal ${o}`}><Peta data={hasil.proyektor[o]} sisi={T} skema="beda" className="mx-auto w-full max-w-[280px] rounded-xl" /></Kotak>
        </div>
      </div>
    </div>
  );
}

/* =========================== ENCODER + TOP-K =========================== */
function DetailEncoder({ hasil, citra }: PropsDetail) {
  const [urut, setUrut] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setUrut(true), 900); return () => clearTimeout(t); }, []);
  const K = hasil.topk.length;
  const daftar = Array.from(hasil.skorEnc, (v, j) => ({ v, j }));
  const terurut = [...daftar].sort((a, b) => b.v - a.v);
  const tampil = urut ? terurut : daftar;
  const pilihan = new Set(hasil.topk.map((q) => q.token));
  return (
    <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <Kotak judul="Skor tiap proposal + K proposal terpilih">
        <GambarKotak url={citra.url} kotak={hasil.topk.map((q) => ({ k: q.kotak }))} className="w-full rounded-xl" tebal={1.5}>
          {Array.from(hasil.skorEnc, (v, j) => <rect key={j} x={(j % T) * P} y={Math.floor(j / T) * P} width={P} height={P} fill={`rgba(249,115,22,${v * 0.6})`} pointerEvents="none" />)}
        </GambarKotak>
        <div className="mt-2 font-mono text-[12.5px] text-stone-700">logit = {LOGIT_ENCODER.p0}·P0 + {LOGIT_ENCODER.p2}·P2 + {LOGIT_ENCODER.puncak}·[P0 puncak lokal 3×3] {LOGIT_ENCODER.bias}<br />skor = sigmoid(logit) · anchor awal 0,05 × 256 = 12,8 px</div>
      </Kotak>
      <Kotak judul={<span className="flex items-center justify-between"><span>256 skor token {urut ? '(diurutkan)' : '(urutan token)'}</span><button onClick={() => setUrut(!urut)} className="rounded-lg bg-stone-900 px-2.5 py-1 text-[11.5px] font-bold text-permukaan">{urut ? 'Kembalikan' : 'Urutkan'}</button></span>}>
        <div className="flex h-56 items-end gap-px">
          {tampil.map(({ v, j }, r) => (
            <motion.div key={j} layout transition={{ type: 'spring', stiffness: 200, damping: 26 }} className={cx('flex-1 rounded-t-sm', pilihan.has(j) ? 'bg-aksen-500' : 'bg-stone-300')} style={{ height: `${v * 100}%`, opacity: urut && r >= K ? 0.5 : 1 }} />
          ))}
        </div>
        {urut && <div className="relative mt-1 h-5 text-[11.5px] font-bold text-aksen-700"><span className="absolute" style={{ left: `${(K / 256) * 100}%` }}>↑ K = {K}</span></div>}
        <p className="mt-2 text-[12.5px] text-stone-600">Batang oranye = proposal yang lolos menjadi query. Perhatikan banyak proposal tetangga di crown yang sama ikut lolos; itu sebabnya decoder perlu self-attention untuk menekan duplikat. Jika pohon lebih banyak dari K, sebagian pohon tidak pernah punya query (query starvation).</p>
      </Kotak>
    </div>
  );
}

/* =========================== DECODER =========================== */
function DetailDekoder({ hasil, citra, ambang, kolom, indeks }: PropsDetail) {
  const awal = kolom === 9 ? indeks + 1 : 0;
  const { i: lapis, setI: setLapis, putar, setPutar } = useJalan(5, 1600, awal, true);
  const [q, setQ] = useState(0);
  const urutQ = useMemo(() => [...hasil.dekoder[3].kueri].sort((a, b) => b.skor - a.skor), [hasil]);
  const keadaan = (l: number) => (l === 0 ? hasil.topk : hasil.dekoder[l - 1].kueri);
  const kini = keadaan(lapis);
  const sebelum = keadaan(Math.max(0, lapis - 1));
  const qq = kini.find((x) => x.id === q)!;
  const ref = hasil.topk.find((x) => x.id === q)!;
  const sampel = lapis > 0 ? hasil.dekoder[lapis - 1].sampel[sebelum.findIndex((x) => x.id === q)] : [];
  const penekan = lapis > 0 ? hasil.dekoder[lapis - 1].tekan[sebelum.findIndex((x) => x.id === q)].map((v, j) => (v ? sebelum[j] : null)).filter(Boolean) : [];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <TombolJalan putar={putar} setPutar={setPutar} label="Jalankan layer" />
        {['Top-K (ref awal)', 'Layer 1', 'Layer 2', 'Layer 3', 'Layer 4'].map((x, l) => <button key={x} onClick={() => { setLapis(l); setPutar(false); }} className={cx('rounded-lg px-2.5 py-1 text-[12px] font-bold', l === lapis ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-500 ring-1 ring-stone-200')}>{x}</button>)}
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Kotak judul={`Semua query (oranye) · query #${q} disorot`}>
          <GambarKotak url={citra.url} kotak={kini.map((x) => ({ k: x.kotak, skor: x.skor, warna: x.skor >= ambang ? '#22c55e' : '#f97316' }))} className="w-full rounded-xl" tebal={1.2}>
            {penekan.map((x) => x && <line key={x.id} x1={x.kotak.cx} y1={x.kotak.cy} x2={ref.kotak.cx} y2={ref.kotak.cy} stroke="#a855f7" strokeWidth={2} strokeDasharray="3 2" />)}
            {lapis > 0 && <rect x={ref.kotak.cx - ref.kotak.w / 2} y={ref.kotak.cy - ref.kotak.h / 2} width={ref.kotak.w} height={ref.kotak.h} fill="none" stroke="white" strokeWidth={1.2} strokeDasharray="3 3" />}
            {sampel.map((s, j) => <g key={j}><line x1={ref.kotak.cx} y1={ref.kotak.cy} x2={s.x} y2={s.y} stroke="#fde047" strokeOpacity={0.6} /><motion.circle initial={{ r: 0 }} animate={{ r: 1.5 + s.bobot * 14 }} cx={s.x} cy={s.y} fill={s.nilai > AMBANG_EXG ? '#22c55e' : '#94a3b8'} stroke="white" strokeWidth={0.8} /></g>)}
            <motion.rect animate={{ x: qq.kotak.cx - qq.kotak.w / 2, y: qq.kotak.cy - qq.kotak.h / 2, width: qq.kotak.w, height: qq.kotak.h }} transition={{ type: 'spring', stiffness: 140, damping: 20 }} fill="none" stroke="#fde047" strokeWidth={2.5} />
            {lapis > 0 && <motion.line x1={ref.kotak.cx} y1={ref.kotak.cy} animate={{ x2: qq.kotak.cx, y2: qq.kotak.cy }} stroke="#fde047" strokeWidth={2} />}
          </GambarKotak>
          <p className="mt-2 text-[12px] text-stone-500">Putih putus-putus = reference box dari top-K, sama untuk keempat layer (lite_refpoint_refine). Lingkaran = 8 titik sampel deformable; offset-nya diprediksi dari embedding query sehingga ikut bergeser ke crown, sebarannya diskalakan ukuran reference (ukuran = bobot, hijau = di atas crown). Kuning = kotak yang diprediksi layer ini relatif terhadap reference. Garis ungu = query lain berskor lebih tinggi yang menekan query ini lewat self-attention.</p>
        </Kotak>
        <div className="space-y-3">
          <Kotak judul="Tiga langkah di setiap layer">
            {[
              ['Self-attention antar-query', penekan.length ? `Query ini bertumpuk dengan ${penekan.length} query lebih kuat → logit dikurangi.` : 'Tidak ada query lebih kuat yang menumpuk → tidak ditekan.'],
              ['Deformable cross-attention', `8 titik di p = ref_xy + Δ·ref_wh/(2·n_points); fitur diambil bilinear, dibobot softmax.`],
              ['FFN + bbox_embed', 'Embedding query diperbarui; bbox_embed memprediksi delta terhadap reference yang sama, jadi kotak layer ini mendekati crown tanpa mengubah reference.'],
            ].map(([j, t], k) => (
              <motion.div key={j} initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: lapis > 0 ? k * 0.35 : 0 }} className="mb-2 flex gap-2 text-[12.5px]">
                <span className="grid size-5 shrink-0 place-items-center rounded-md bg-aksen-100 text-[11px] font-bold text-aksen-700">{k + 1}</span>
                <span><b className="text-stone-800">{j}.</b> <span className="text-stone-600">{t}</span></span>
              </motion.div>
            ))}
          </Kotak>
          <Kotak judul={`Jejak query #${q}`}>
            <table className="w-full text-center font-mono text-[12px]">
              <thead className="text-[10.5px] text-stone-400"><tr><th className="text-left">tahap</th><th>cx</th><th>cy</th><th>w</th><th>skor</th></tr></thead>
              <tbody>{[0, 1, 2, 3, 4].map((l) => { const x = keadaan(l).find((y) => y.id === q)!; return <tr key={l} className={cx('border-t border-stone-100', l === lapis && 'bg-aksen-50 font-bold')}><td className="text-left">{l === 0 ? 'ref' : `L${l}`}</td><td>{x.kotak.cx.toFixed(1)}</td><td>{x.kotak.cy.toFixed(1)}</td><td>{x.kotak.w.toFixed(1)}</td><td className={x.skor >= ambang ? 'text-emerald-600' : 'text-orange-600'}>{x.skor.toFixed(2)}</td></tr>; })}</tbody>
            </table>
          </Kotak>
          <Kotak judul="Pilih query (urut skor akhir)">
            <div className="flex max-h-28 flex-wrap gap-1 overflow-y-auto">
              {urutQ.map((x) => <button key={x.id} onClick={() => setQ(x.id)} className={cx('rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold', x.id === q ? 'bg-aksen-600 text-white' : x.skor >= ambang ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-500')}>#{x.id} {x.skor.toFixed(2)}</button>)}
            </div>
          </Kotak>
        </div>
      </div>
    </div>
  );
}

/* =========================== OUTPUT =========================== */
function DetailOutput({ hasil, citra, ambang, setAmbang }: PropsDetail) {
  const det = hasil.keluaran.filter((q) => q.skor >= ambang);
  const gt = citra.pohon?.map((p) => ({ x: p.x * citra.s, y: p.y * citra.s, r: p.r * citra.s })).filter((g) => g.x > 0 && g.y > 0 && g.x < N && g.y < N) ?? null;
  const cocok = new Set<number>(), dipakai = new Set<number>();
  if (gt) det.forEach((d, i) => { let best = -1, bd = Infinity; gt.forEach((g, j) => { const dd = Math.hypot(g.x - d.kotak.cx, g.y - d.kotak.cy); if (!dipakai.has(j) && dd < bd) { bd = dd; best = j; } }); if (best >= 0 && bd < 0.6 * gt[best].r + 6) { cocok.add(i); dipakai.add(best); } });
  const tp = cocok.size, fp = det.length - tp, fn = gt ? gt.length - dipakai.size : 0;
  return (
    <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <Kotak judul="Deteksi akhir">
        <GambarKotak url={citra.url} kotak={det.map((d, i) => ({ k: d.kotak, warna: !gt || cocok.has(i) ? '#22c55e' : '#ef4444' }))} className="w-full rounded-xl" tebal={2}>
          {gt && gt.map((g, j) => !dipakai.has(j) && <g key={j} stroke="#ef4444" strokeWidth={2.5}><line x1={g.x - 5} y1={g.y - 5} x2={g.x + 5} y2={g.y + 5} /><line x1={g.x + 5} y1={g.y - 5} x2={g.x - 5} y2={g.y + 5} /></g>)}
        </GambarKotak>
        {gt && <p className="mt-2 text-[12px] text-stone-500">Hijau = deteksi benar, merah = salah (FP), silang merah = pohon terlewat (FN). Pencocokan berdasarkan jarak pusat, seperti evaluasi di notebook.</p>}
      </Kotak>
      <div className="space-y-3">
        <Kotak judul="Threshold skor">
          <input type="range" min={0.1} max={0.9} step={0.05} value={ambang} onChange={(e) => setAmbang(Number(e.target.value))} className="w-full accent-[var(--a-500)]" />
          <div className="mt-2 grid grid-cols-4 gap-2 text-center">
            {[['deteksi', det.length, 'stone'], ['TP', tp, 'hijau'], ['FP', fp, 'merah'], ['FN', fn, 'merah']].map(([l, v, w]) => <div key={l as string} className={cx('rounded-xl p-2 ring-1', w === 'hijau' ? 'bg-emerald-50 ring-emerald-200' : w === 'merah' ? 'bg-rose-50 ring-rose-200' : 'bg-stone-50 ring-stone-200')}><div className="text-[10.5px] font-bold uppercase text-stone-400">{l}</div><div className="font-mono text-lg font-bold">{gt || l === 'deteksi' ? v : '—'}</div></div>)}
          </div>
          {gt && <div className="mt-2 font-mono text-[12.5px] text-stone-700">presisi {(tp / Math.max(det.length, 1)).toFixed(2)} · recall {(tp / Math.max(gt.length, 1)).toFixed(2)} · pohon {gt.length}</div>}
        </Kotak>
        <Kotak judul="Skor 15 query teratas">
          {hasil.keluaran.slice(0, 15).map((q) => (
            <div key={q.id} className="grid grid-cols-[48px_minmax(0,1fr)_44px] items-center gap-2 text-[12px]">
              <span className="font-mono text-stone-500">#{q.id}</span>
              <div className="relative h-3 rounded bg-stone-100"><div className={cx('h-full rounded', q.skor >= ambang ? 'bg-emerald-500' : 'bg-stone-400')} style={{ width: `${q.skor * 100}%` }} /><div className="absolute inset-y-0 w-px bg-stone-800" style={{ left: `${ambang * 100}%` }} /></div>
              <span className="text-right font-mono">{q.skor.toFixed(2)}</span>
            </div>
          ))}
          <p className="mt-2 text-[12px] text-stone-500">Query yang ditekan decoder (duplikat) berakhir di bawah threshold, sehingga tidak perlu NMS. Di model asli, threshold terbaik dipilih dari F1 maksimum pada data validasi.</p>
        </Kotak>
        <Kotak judul="Iou dua deteksi teratas"><span className="font-mono text-[12.5px]">{det.length > 1 ? iou(det[0].kotak, det[1].kotak).toFixed(3) : '—'}</span><span className="ml-2 text-[12px] text-stone-500">(mendekati 0 = tidak ada duplikat)</span></Kotak>
      </div>
    </div>
  );
}
