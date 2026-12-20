/**
 * Detail interaktif per tahap explainer YOLO26: letterbox, konvolusi stride 2 bergerak, C3k2 langkah demi langkah,
 * receptive field per stride, max-pool SPPF, attention C2PSA, upsample/concat FPN, downsample PAN,
 * label assignment TAL (+STAL) one2many vs one2one, regresi l-t-r-b (tanpa DFL), dan top-k tanpa NMS.
 */
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, FileCode2 } from 'lucide-react';
import { cx } from '../../components/ui';
import { KodeSorot, TeksAkademi } from '../umum';
import { N, type Kotak as KotakT } from './mesin';
import { GambarKotak, Peta, normalisasi, warnaSkema } from './Peta';
import { Kotak, TombolJalan, useJalan } from './Detail';
import { KOLOM_YOLO } from './yolo-data';
import { DY, KANAL_YOLO, SKALA_NAMA, STRIDE, rataPool, type Anchor, type HasilYolo, type Level } from './yolo-mesin';
import type { Citra } from './Explainer';

export type PropsDetailYolo = { kolom: number; indeks: number; hasil: HasilYolo; citra: Citra; ambang: number; setAmbang: (v: number) => void; K: number; setK: (v: number) => void; pindah: (k: number, i: number) => void };

const WARNA_SKALA = ['#f97316', '#a855f7', '#0ea5e9'];

function Kepala({ kolom, pindah }: { kolom: number; pindah: (k: number, i: number) => void }) {
  const info = KOLOM_YOLO[kolom];
  return (
    <div className="mb-4 pr-10">
      <div className="mb-3 flex gap-1 overflow-x-auto pb-1">
        {KOLOM_YOLO.map((k, i) => <button key={k.id} onClick={() => pindah(i, 0)} className={cx('whitespace-nowrap rounded-lg px-2.5 py-1 text-[12px] font-bold', i === kolom ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-500 ring-1 ring-stone-200 hover:text-stone-800')}>{i + 1}. {k.judul}</button>)}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <div className="flex items-center gap-2">
            <button disabled={kolom === 0} onClick={() => pindah(kolom - 1, 0)} className="grid size-8 place-items-center rounded-lg bg-permukaan ring-1 ring-stone-200 disabled:opacity-30"><ChevronLeft className="size-4" /></button>
            <h2 className="font-judul text-2xl font-extrabold text-stone-900">{info.judul}</h2>
            <button disabled={kolom === KOLOM_YOLO.length - 1} onClick={() => pindah(kolom + 1, 0)} className="grid size-8 place-items-center rounded-lg bg-permukaan ring-1 ring-stone-200 disabled:opacity-30"><ChevronRight className="size-4" /></button>
          </div>
          <TeksAkademi teks={info.teks} className="mt-2 text-[14px] text-stone-600" />
          <div className="mt-2 flex flex-wrap gap-x-4 font-mono text-[12px]"><span><span className="text-stone-400">mini </span>{info.mini}</span><span><span className="text-stone-400">YOLO26-L @640 </span><b className="text-aksen-700">{info.asli}</b></span></div>
        </div>
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-1 break-all text-[12px] text-stone-500"><FileCode2 className="size-3.5" /><span className="font-mono">ultralytics/{info.berkas}</span> · <span className="font-mono font-bold text-stone-700">{info.fungsi}</span></div>
          <KodeSorot kode={info.kode} bahasa="python" nomor={false} className="!rounded-xl !py-2 !text-[12.5px]" />
        </div>
      </div>
    </div>
  );
}

const GridN = ({ n, sisi = N, kuat = 0.2, warna = 'white' }: { n: number; sisi?: number; kuat?: number; warna?: string }) => (
  <>{Array.from({ length: n + 1 }, (_, i) => <g key={i}><line x1={(i * sisi) / n} y1={0} x2={(i * sisi) / n} y2={sisi} stroke={warna} strokeOpacity={kuat} strokeWidth={0.5} /><line x1={0} y1={(i * sisi) / n} x2={sisi} y2={(i * sisi) / n} stroke={warna} strokeOpacity={kuat} strokeWidth={0.5} /></g>)}</>
);

function PilihKanal({ k, set }: { k: number; set: (v: number) => void }) {
  return <div className="flex flex-wrap gap-1">{KANAL_YOLO.map((x, j) => <button key={x.nama} onClick={() => set(j)} className={cx('rounded-lg px-2 py-1 text-[11.5px] font-bold', j === k ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-500 ring-1 ring-stone-200')}>{j}. {x.nama}</button>)}</div>;
}

function pohonGt(citra: Citra) {
  return citra.pohon?.map((p) => ({ x: p.x * citra.s, y: p.y * citra.s, r: p.r * citra.s })).filter((g) => g.x > 0 && g.y > 0 && g.x < N && g.y < N) ?? null;
}
const iou = (a: KotakT, b: KotakT) => {
  const ix = Math.max(0, Math.min(a.cx + a.w / 2, b.cx + b.w / 2) - Math.max(a.cx - a.w / 2, b.cx - b.w / 2));
  const iy = Math.max(0, Math.min(a.cy + a.h / 2, b.cy + b.h / 2) - Math.max(a.cy - a.h / 2, b.cy - b.h / 2));
  const s = ix * iy; return s / (a.w * a.h + b.w * b.h - s + 1e-9);
};

export default function DetailYolo(p: PropsDetailYolo) {
  const k = p.kolom;
  const isi = k === 0 ? <DInput {...p} /> : k === 1 ? <DStem {...p} /> : k <= 4 ? <DLevel {...p} /> : k === 5 ? <DSppf {...p} /> : k === 6 ? <DC2psa {...p} /> : k === 7 ? <DFpn {...p} /> : k === 8 ? <DPan {...p} /> : k <= 10 ? <DTal {...p} /> : k === 11 ? <DLtrb {...p} /> : <DOutput {...p} />;
  return (
    <div>
      <Kepala kolom={k} pindah={p.pindah} />
      <AnimatePresence mode="wait"><motion.div key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{isi}</motion.div></AnimatePresence>
    </div>
  );
}

/* ================================ INPUT + LETTERBOX ================================ */
function DInput({ hasil, citra }: PropsDetailYolo) {
  const [titik, setTitik] = useState({ x: 128, y: 128 });
  const [rasio, setRasio] = useState(1.6);
  const i = Math.floor(titik.y) * N + Math.floor(titik.x);
  const v = [hasil.rgb[0][i], hasil.rgb[1][i], hasil.rgb[2][i]];
  const W0 = Math.round(1000 * Math.sqrt(rasio)), H0 = Math.round(1000 / Math.sqrt(rasio));
  const r = 640 / Math.max(W0, H0), w = Math.round(W0 * r), h = Math.round(H0 * r), dw = (640 - w) / 2, dh = (640 - h) / 2;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <Kotak judul="Arahkan kursor ke citra">
        <svg viewBox={`0 0 ${N} ${N}`} className="w-full cursor-crosshair rounded-xl" onMouseMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setTitik({ x: ((e.clientX - b.left) / b.width) * N, y: ((e.clientY - b.top) / b.height) * N }); }}>
          <image href={citra.url} width={N} height={N} />
          <GridN n={32} kuat={0.15} />
          <rect x={Math.floor(titik.x / 8) * 8} y={Math.floor(titik.y / 8) * 8} width={8} height={8} fill="none" stroke="#f97316" strokeWidth={1.2} />
          <circle cx={titik.x} cy={titik.y} r={3} fill="none" stroke="#fde047" strokeWidth={1.5} />
        </svg>
        <p className="mt-2 text-[12px] text-stone-500">Kotak oranye = sel P3 (8×8 piksel) tempat piksel ini jatuh. Satu sel P3 kelak memprediksi satu anchor.</p>
      </Kotak>
      <div className="space-y-3">
        <div className="grid grid-cols-4 gap-2">
          {(['merah', 'hijau', 'biru'] as const).map((s, c) => <Kotak key={s} judul={['R', 'G', 'B'][c]}><Peta data={hasil.rgb[c]} sisi={N} skema={s} className="w-full rounded-lg" /></Kotak>)}
          <Kotak judul="ExG 2G−R−B"><Peta data={hasil.exg} sisi={N} skema="beda" className="w-full rounded-lg" /></Kotak>
        </div>
        <Kotak judul={`Piksel (${Math.floor(titik.x)}, ${Math.floor(titik.y)}) · sel P3 (${Math.floor(titik.y / 8)}, ${Math.floor(titik.x / 8)})`}>
          <table className="w-full font-mono text-[13px]">
            <thead className="text-[11px] text-stone-400"><tr><th className="text-left">kanal</th><th>0–255</th><th>masuk YOLO (/255)</th><th>RF-DETR (mean/std)</th></tr></thead>
            <tbody>{v.map((x, c) => <tr key={c} className="border-t border-stone-100"><td className={['text-rose-600', 'text-emerald-600', 'text-sky-600'][c]}>{['R', 'G', 'B'][c]}</td><td className="text-center">{Math.round(x * 255)}</td><td className="text-center font-bold">{x.toFixed(3)}</td><td className="text-center text-stone-400">{((x - [0.485, 0.456, 0.406][c]) / [0.229, 0.224, 0.225][c]).toFixed(3)}</td></tr>)}</tbody>
          </table>
          <p className="mt-2 text-[12.5px] text-stone-500">YOLO hanya membagi 255; tidak ada normalisasi mean/std seperti RF-DETR. BatchNorm di setiap Conv yang menyesuaikan skala.</p>
        </Kotak>
        <Kotak judul="LetterBox: citra non-persegi masuk ke 640 × 640">
          <div className="grid items-center gap-3 sm:grid-cols-[180px_minmax(0,1fr)]">
            <svg viewBox="0 0 640 640" className="w-full rounded-lg bg-[#727272]">
              <motion.image href={citra.url} preserveAspectRatio="none" animate={{ x: dw, y: dh, width: w, height: h }} transition={{ type: 'spring', stiffness: 160, damping: 22 }} />
              <motion.rect fill="none" stroke="#fde047" strokeWidth={6} animate={{ x: dw, y: dh, width: w, height: h }} transition={{ type: 'spring', stiffness: 160, damping: 22 }} />
            </svg>
            <div>
              <label className="text-[12.5px] font-semibold text-stone-600">rasio lebar : tinggi citra asli <b className="font-mono">{rasio.toFixed(2)}</b></label>
              <input type="range" min={0.5} max={2.2} step={0.05} value={rasio} onChange={(e) => setRasio(Number(e.target.value))} className="w-full accent-[var(--a-500)]" />
              <div className="mt-1 font-mono text-[12px] leading-relaxed text-stone-700">asli {W0}×{H0} → r = 640 / {Math.max(W0, H0)} = {r.toFixed(3)}<br />resize {w}×{h} · padding abu (114) {Math.round(dw * 2)} × {Math.round(dh * 2)} px</div>
              <p className="mt-1 text-[12px] text-stone-500">Rasio aspek dijaga, sisanya diisi abu-abu. Kotak hasil prediksi dikembalikan ke koordinat asli dengan membalik r dan padding (scale_boxes).</p>
            </div>
          </div>
        </Kotak>
      </div>
    </div>
  );
}

/* ================================ STEM: Conv 3×3 stride 2 ================================ */
const KERNEL_STEM: { nama: string; k: number[][] }[] = (() => {
  const nol = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  const pusat = (v: number) => nol.map((_, i) => (i === 4 ? v : 0));
  const sx = [-1, 0, 1, -2, 0, 2, -1, 0, 1].map((v) => v / 4), sy = [-1, -2, -1, 0, 0, 0, 1, 2, 1].map((v) => v / 4);
  const rata = nol.map(() => 1 / 9);
  const cincin = nol.map((_, i) => (i === 4 ? 1 : -1 / 8));
  return [
    { nama: KANAL_YOLO[0].nama, k: [pusat(-1), pusat(2), pusat(-1)] },
    { nama: KANAL_YOLO[1].nama, k: [rata.map((v) => v / 3), rata.map((v) => v / 3), rata.map((v) => v / 3)] },
    { nama: KANAL_YOLO[2].nama, k: [sx.map((v) => v / 3), sx.map((v) => v / 3), sx.map((v) => v / 3)] },
    { nama: KANAL_YOLO[3].nama, k: [sy.map((v) => v / 3), sy.map((v) => v / 3), sy.map((v) => v / 3)] },
    { nama: KANAL_YOLO[4].nama, k: [cincin.map((v) => -v), cincin.map((v) => 2 * v), cincin.map((v) => -v)] },
    { nama: KANAL_YOLO[5].nama, k: [pusat(1), pusat(1), pusat(-2)] },
    { nama: KANAL_YOLO[6].nama, k: [sx.map((v, i) => (Math.abs(v) + Math.abs(sy[i])) / 3), sx.map((v, i) => (Math.abs(v) + Math.abs(sy[i])) / 3), sx.map((v, i) => (Math.abs(v) + Math.abs(sy[i])) / 3)] },
    { nama: KANAL_YOLO[7].nama, k: [pusat(1), pusat(-1), nol] },
  ];
})();

function DStem({ hasil, citra, indeks, pindah }: PropsDetailYolo) {
  const c = indeks % DY;
  const S = 64, O = 32;
  const kecil = useMemo(() => [0, 1, 2].map((ch) => rataPool(hasil.rgb[ch], N, 4)), [hasil]);
  const keluar = useMemo(() => {
    const o = new Float32Array(O * O);
    const kk = KERNEL_STEM[c].k;
    for (let y = 0; y < O; y++) for (let x = 0; x < O; x++) {
      let t = 0;
      for (let ch = 0; ch < 3; ch++) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        const yy = y * 2 + j - 1, xx = x * 2 + i - 1;
        if (yy >= 0 && xx >= 0 && yy < S && xx < S) t += kk[ch][j * 3 + i] * kecil[ch][yy * S + xx];
      }
      o[y * O + x] = t;
    }
    return o;
  }, [c, kecil]);
  const { i: pos, setI, putar, setPutar } = useJalan(O * O, 28, 0);
  const ox = pos % O, oy = Math.floor(pos / O);
  const isi = useMemo(() => Float32Array.from({ length: O * O }, (_, j) => (j <= pos ? 1 : 0)), [pos]);
  const sel = (ch: number, j: number, i: number) => { const yy = oy * 2 + j - 1, xx = ox * 2 + i - 1; return yy >= 0 && xx >= 0 && yy < S && xx < S ? kecil[ch][yy * S + xx] : 0; };
  const per = [0, 1, 2].map((ch) => { let t = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) t += KERNEL_STEM[c].k[ch][j * 3 + i] * sel(ch, j, i); return t; });
  const total = per[0] + per[1] + per[2];
  const sk = 256 / S;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <TombolJalan putar={putar} setPutar={setPutar} label="Geser kernel" />
        <PilihKanal k={c} set={(j) => pindah(1, j)} />
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1fr)]">
        <Kotak judul="Masuk 64×64 (diperkecil) · jendela 3×3, stride 2, padding 1">
          <svg viewBox={`0 0 ${N} ${N}`} className="w-full rounded-xl">
            <image href={citra.url} width={N} height={N} />
            <GridN n={S} kuat={0.12} />
            <motion.rect width={3 * sk} height={3 * sk} fill="rgba(249,115,22,0.18)" stroke="#f97316" strokeWidth={1.5} animate={{ x: (ox * 2 - 1) * sk, y: (oy * 2 - 1) * sk }} transition={{ type: 'spring', stiffness: 500, damping: 36 }} />
            <motion.circle r={2.2} fill="#fde047" animate={{ cx: (ox * 2 + 0.5) * sk, cy: (oy * 2 + 0.5) * sk }} transition={{ type: 'spring', stiffness: 500, damping: 36 }} />
          </svg>
          <p className="mt-2 text-[12px] text-stone-500">Jendela melompat 2 piksel setiap langkah, jadi keluaran berukuran separuhnya. Dua Conv seperti ini (lapis 0 dan 1) membuat resolusi /4.</p>
        </Kotak>
        <Kotak judul={`Jendela (${oy * 2 - 1}…${oy * 2 + 1}, ${ox * 2 - 1}…${ox * 2 + 1}) ⊙ kernel kanal ${c}`}>
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((ch) => (
              <div key={ch}>
                <div className={cx('mb-1 text-center text-[11px] font-bold', ['text-rose-600', 'text-emerald-600', 'text-sky-600'][ch])}>{['R', 'G', 'B'][ch]}</div>
                <div className="grid grid-cols-3 gap-0.5">
                  {Array.from({ length: 9 }, (_, q) => {
                    const j = Math.floor(q / 3), i = q % 3, v = sel(ch, j, i), w = KERNEL_STEM[c].k[ch][q];
                    return (
                      <motion.div key={`${pos}-${q}`} initial={{ scale: 0.7, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: q * 0.015 }} className="rounded-md p-0.5 text-center font-mono text-[9.5px] leading-tight ring-1 ring-stone-200" style={{ background: `rgba(${ch === 0 ? '244,63,94' : ch === 1 ? '16,185,129' : '14,165,233'},${0.12 + v * 0.6})` }}>
                        {v.toFixed(2)}<div className={cx('font-bold', w > 0 ? 'text-aksen-700' : w < 0 ? 'text-rose-700' : 'text-stone-300')}>{w === 0 ? '·' : (w > 0 ? '+' : '') + w.toFixed(2)}</div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-xl bg-stone-50 p-3 font-mono text-[12.5px]">
            <div className="text-stone-500">Σ (piksel × bobot) per kanal masuk</div>
            <div className="mt-1 grid grid-cols-3 gap-2"><span className="text-rose-600">R {per[0].toFixed(3)}</span><span className="text-emerald-600">G {per[1].toFixed(3)}</span><span className="text-sky-600">B {per[2].toFixed(3)}</span></div>
            <div className="mt-2 border-t border-stone-200 pt-2 text-[14px]">y[{c}, {oy}, {ox}] = <motion.b key={pos} initial={{ color: '#f97316', scale: 1.15 }} animate={{ color: '#1c1917', scale: 1 }} className="inline-block">{total.toFixed(4)}</motion.b> → BN → SiLU</div>
          </div>
          <p className="mt-2 text-[12.5px] text-stone-600"><b>{KERNEL_STEM[c].nama}</b>: {KANAL_YOLO[c].arti}. Angka kecil di bawah = bobot kernel. Model asli memiliki 64 kernel seperti ini (3·3·3 = 27 bobot + BN per kernel) di lapis 0, lalu 128 kernel 3×3×64 di lapis 1.</p>
        </Kotak>
        <Kotak judul="Keluaran 32×32 (terisi satu per satu)">
          <div className="relative">
            <Peta data={keluar} sisi={O} skema="beda" sorot={isi} className="w-full rounded-xl" />
            <svg viewBox={`0 0 ${O} ${O}`} className="absolute inset-0 size-full">
              {Array.from({ length: O * O }, (_, j) => <rect key={j} x={j % O} y={Math.floor(j / O)} width={1} height={1} fill="transparent" className="cursor-pointer" onClick={() => { setI(j); setPutar(false); }} />)}
              <motion.rect width={1} height={1} fill="none" stroke="#f97316" strokeWidth={0.15} animate={{ x: ox, y: oy }} transition={{ type: 'spring', stiffness: 500, damping: 36 }} />
            </svg>
          </div>
          <p className="mt-2 text-[12px] text-stone-500">Klik sel untuk melompat. Peta 64×64 di kolom Stem adalah hasil setelah dua lapis Conv dan C3k2 pertama (8 kanal dari 256 di model asli).</p>
        </Kotak>
      </div>
    </div>
  );
}

/* ================================ P3 / P4 / P5 : C3k2 + receptive field ================================ */
const RF_TEORI = [91, 187, 379];
function DLevel({ hasil, citra, kolom, indeks, pindah }: PropsDetailYolo) {
  const L: Level = kolom === 2 ? hasil.p3 : kolom === 3 ? hasil.p4 : hasil.p5;
  const sk = kolom - 2, st = [8, 16, 32][sk], n = L.sisi;
  const c = indeks % DY;
  const langkah = L.langkah ?? [];
  const { i: tahap, setI: setTahap, putar, setPutar } = useJalan(langkah.length, 1500, 0);
  const [selp, setSelp] = useState<number>(Math.floor(n / 2) * n + Math.floor(n / 2));
  const gt = pohonGt(citra);
  const rataR = gt?.length ? gt.reduce((s, g) => s + g.r, 0) / gt.length : 12;
  const sx = selp % n, sy = Math.floor(selp / n);
  const rf = RF_TEORI[sk] * (N / 640);
  const blok = ['cv1', 'chunk', 'm.0', 'm.1', 'concat', 'cv2'];
  const aktifBlok = [[0, 1], [2], [3], [4, 5]][tahap] ?? [];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <TombolJalan putar={putar} setPutar={setPutar} label="Jalankan C3k2" />
        <PilihKanal k={c} set={(j) => pindah(kolom, j)} />
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Kotak judul={`C3k2 di ${SKALA_NAMA[sk]} · kanal ${c}: ${KANAL_YOLO[c].nama}`}>
          <div className="mb-3 flex flex-wrap items-center gap-1">
            {blok.map((b, j) => (
              <span key={b} className="flex items-center gap-1">
                {j > 0 && <span className="text-stone-300">→</span>}
                <motion.span animate={{ scale: aktifBlok.includes(j) ? 1.08 : 1, backgroundColor: aktifBlok.includes(j) ? 'var(--a-600)' : 'rgba(120,113,108,0.12)', color: aktifBlok.includes(j) ? '#fff' : '#57534e' }} className="rounded-lg px-2 py-1 font-mono text-[11.5px] font-bold">{b}</motion.span>
              </span>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {langkah.map((lk, j) => (
              <button key={lk.nama} onClick={() => { setTahap(j); setPutar(false); }} className="text-left">
                <motion.div animate={{ opacity: j <= tahap ? 1 : 0.25, y: j === tahap ? -4 : 0 }} className={cx('overflow-hidden rounded-xl ring-1', j === tahap ? 'ring-2 ring-aksen-500' : 'ring-stone-200')}>
                  <Peta data={lk.peta[c]} sisi={n} skema="beda" className="w-full" />
                </motion.div>
                <div className={cx('mt-1 text-[11px] font-semibold leading-tight', j === tahap ? 'text-aksen-700' : 'text-stone-500')}>{lk.nama}</div>
              </button>
            ))}
          </div>
          <div className="mt-3 rounded-xl bg-stone-50 p-3 text-[12.5px] leading-relaxed text-stone-600">
            {[
              'cv1 (Conv 1×1) memproyeksikan kanal lalu dibagi dua dengan chunk(2): separuh lolos tanpa diubah (jalur CSP), separuh masuk rantai blok.',
              'Bottleneck pertama: dua Conv 3×3 + residual. Setiap sel menyerap konteks tetangga 3×3, receptive field bertambah.',
              'Bottleneck kedua menambah konteks lagi. Di skala l, blok di sini adalah C3k (CSP kecil berisi 2 Bottleneck).',
              'Semua cabang (yang lolos + keluaran tiap blok) di-concat lalu dipadatkan cv2 (Conv 1×1) + BatchNorm + SiLU.',
            ][tahap]}
            {c === 4 && <div className="mt-1 font-semibold text-aksen-700">Kanal "puncak crown" dihitung pada skala level ini: kehijauan dikurangi rata-rata sekelilingnya. Inilah alasan crown yang ukurannya cocok dengan stride menyala paling terang.</div>}
          </div>
        </Kotak>
        <div className="space-y-3">
          <Kotak judul={`Grid ${SKALA_NAMA[sk]}: ${n}×${n} sel · 1 sel = ${st}×${st} px (mini)`}>
            <svg viewBox={`0 0 ${N} ${N}`} className="w-full rounded-xl">
              <image href={citra.url} width={N} height={N} />
              <GridN n={n} kuat={0.35} />
              {Array.from({ length: n * n }, (_, j) => <rect key={j} x={(j % n) * st} y={Math.floor(j / n) * st} width={st} height={st} fill="transparent" className="cursor-pointer" onClick={() => setSelp(j)} />)}
              <motion.rect fill="rgba(253,224,71,0.12)" stroke="#fde047" strokeWidth={1.2} strokeDasharray="4 3" animate={{ x: (sx + 0.5) * st - rf / 2, y: (sy + 0.5) * st - rf / 2, width: rf, height: rf }} transition={{ type: 'spring', stiffness: 260, damping: 28 }} pointerEvents="none" />
              <motion.rect fill="rgba(249,115,22,0.35)" stroke="#f97316" strokeWidth={2} animate={{ x: sx * st, y: sy * st }} width={st} height={st} transition={{ type: 'spring', stiffness: 400, damping: 30 }} pointerEvents="none" />
            </svg>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center font-mono text-[12px]">
              <div className="rounded-xl bg-stone-50 p-2"><div className="text-[10.5px] text-stone-400">nilai sel</div><b>{L.peta[c][selp].toFixed(3)}</b></div>
              <div className="rounded-xl bg-stone-50 p-2"><div className="text-[10.5px] text-stone-400">crown rata-rata</div><b>{((2 * rataR) / st).toFixed(1)} sel</b></div>
              <div className="rounded-xl bg-stone-50 p-2"><div className="text-[10.5px] text-stone-400">RF teoretis</div><b>≈{RF_TEORI[sk]} px</b></div>
            </div>
            <p className="mt-2 text-[12px] text-stone-500">Klik sel. Oranye = area yang diwakili sel (stride). Kuning putus-putus = perkiraan receptive field teoretis YOLO26-L di level ini (diskalakan ke citra mini): sel melihat jauh lebih luas dari dirinya sendiri, sehingga bisa tahu bentuk crown utuh.</p>
          </Kotak>
        </div>
      </div>
    </div>
  );
}

/* ================================ SPPF: max-pool berulang ================================ */
function DSppf({ hasil, citra }: PropsDetailYolo) {
  const n = 8;
  const peta = hasil.sppf;
  const [tahap, setTahap] = useState(1);
  const { i: pos, setI, putar, setPutar } = useJalan(n * n, 260, 0);
  const x = pos % n, y = Math.floor(pos / n);
  const masuk = peta[tahap - 1], keluar = peta[tahap];
  const jendela: { v: number; j: number }[] = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < n && yy < n) jendela.push({ v: masuk[yy * n + xx], j: yy * n + xx }); }
  const maks = jendela.reduce((a, b) => (b.v > a.v ? b : a), jendela[0]);
  const isi = Float32Array.from({ length: n * n }, (_, j) => (j <= pos ? 1 : 0));
  const f = normalisasi(masuk, 'beda');
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <TombolJalan putar={putar} setPutar={setPutar} label="Geser max-pool" />
        {[1, 2, 3].map((t) => <button key={t} onClick={() => { setTahap(t); setI(0); }} className={cx('rounded-lg px-2.5 py-1 text-[12px] font-bold', t === tahap ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-500 ring-1 ring-stone-200')}>MaxPool ke-{t} (RF {1 + 2 * t * 2}×{1 + 2 * t * 2} asli)</button>)}
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <Kotak judul={`Masuk: ${tahap === 1 ? 'cv1(x)' : `MaxPool ke-${tahap - 1}`} · kanal kehijauan P5`}>
          <div className="relative">
            <div className="grid grid-cols-8 gap-0.5">
              {Array.from(masuk, (v, j) => {
                const di = jendela.some((w) => w.j === j);
                const [r, g, b] = warnaSkema(f(v), 'beda');
                return <motion.div key={j} animate={{ scale: maks.j === j ? 1.12 : 1 }} className={cx('grid aspect-square place-items-center rounded font-mono text-[9px] font-bold', di ? 'ring-2 ring-aksen-500' : '', maks.j === j && '!ring-yellow-400 ring-[3px]')} style={{ background: `rgb(${r},${g},${b})` }}>{v.toFixed(1)}</motion.div>;
              })}
            </div>
          </div>
          <p className="mt-2 text-[12px] text-stone-500">Jendela 3×3 (5×5 di model asli; peta mini hanya 8×8), stride 1, padding sama. Kuning = nilai terbesar di jendela, itulah yang diteruskan.</p>
        </Kotak>
        <Kotak judul="Satu langkah">
          <div className="flex flex-wrap gap-1">{jendela.map((w) => <motion.span key={`${pos}-${w.j}`} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={cx('rounded-md px-1.5 py-0.5 font-mono text-[12px]', w.j === maks.j ? 'bg-yellow-300 font-bold text-stone-900' : 'bg-stone-100 text-stone-600')}>{w.v.toFixed(2)}</motion.span>)}</div>
          <div className="mt-3 font-mono text-[14px]">max(…) = <motion.b key={pos} initial={{ scale: 1.2, color: '#f97316' }} animate={{ scale: 1, color: '#1c1917' }} className="inline-block">{maks.v.toFixed(3)}</motion.b></div>
          <div className="mt-4 grid grid-cols-4 gap-1.5">
            {peta.map((m, j) => <div key={j} className={cx('rounded-lg p-1 ring-1', j === tahap ? 'ring-2 ring-aksen-500' : 'ring-stone-200')}><Peta data={m} sisi={n} skema="beda" className="w-full rounded" /><div className="mt-0.5 text-center text-[10px] font-semibold text-stone-500">{j === 0 ? 'cv1(x)' : `pool ${j}`}</div></div>)}
          </div>
          <div className="mt-2 rounded-xl bg-stone-50 p-2.5 font-mono text-[11.5px] leading-relaxed text-stone-700">y = cv2(concat[x, p1, p2, p3]) + x<br />4 × 256 = 1024 kanal → 512</div>
          <p className="mt-2 text-[12px] text-stone-500">Tiga pool berurutan setara pool 5, 9, 13 sekaligus, tetapi lebih murah (itulah "Fast" di SPPF). Pohon "membengkak" sehingga sel di sela-sela crown ikut tahu ada pohon di dekatnya.</p>
        </Kotak>
        <Kotak judul={`Keluar: MaxPool ke-${tahap} (terisi bertahap)`}>
          <Peta data={keluar} sisi={n} skema="beda" sorot={isi} className="w-full rounded-xl" />
          <svg viewBox={`0 0 ${N} ${N}`} className="mt-3 w-full rounded-xl">
            <image href={citra.url} width={N} height={N} opacity={0.85} />
            <GridN n={8} kuat={0.4} />
            <motion.rect width={96} height={96} fill="rgba(249,115,22,0.15)" stroke="#f97316" strokeWidth={2} animate={{ x: (x - 1) * 32, y: (y - 1) * 32 }} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
          </svg>
          <p className="mt-1 text-[11.5px] text-stone-500">Jendela yang sama di atas citra: satu sel P5 = 32×32 px mini.</p>
        </Kotak>
      </div>
    </div>
  );
}

/* ================================ C2PSA: attention global ================================ */
function DC2psa({ hasil, citra }: PropsDetailYolo) {
  const n = 8, P = 32;
  const target = useMemo(() => {
    const crown = hasil.topk.filter((a) => a.o2o > 0.3).slice(0, 6).map((a) => Math.min(n - 1, Math.floor(a.kotak.cy / P)) * n + Math.min(n - 1, Math.floor(a.kotak.cx / P)));
    return [...new Set([...crown, 0, 63, 27])];
  }, [hasil]);
  const { i: u, putar, setPutar } = useJalan(target.length, 1600, 0);
  const [pilih, setPilih] = useState<number | null>(null);
  const [kanal, setKanal] = useState(0);
  const tok = pilih ?? target[u];
  const a = useMemo(() => hasil.atensi(tok), [hasil, tok]);
  const maks = Math.max(...Array.from(a));
  const top = Array.from(a).map((v, j) => ({ v, j })).sort((x, y) => y.v - x.v).slice(0, 5);
  const X = hasil.p5.peta[kanal];
  const campur = Array.from(a).reduce((s, w, j) => s + w * X[j], 0);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2"><TombolJalan putar={putar && pilih === null} setPutar={(v) => { setPilih(null); setPutar(v); }} label="Jelajah token" /><PilihKanal k={kanal} set={setKanal} /></div>
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Kotak judul={`Attention token (${Math.floor(tok / n)}, ${tok % n}) atas 64 token P5`}>
          <svg viewBox={`0 0 ${N} ${N}`} className="w-full rounded-xl">
            <image href={citra.url} width={N} height={N} />
            {Array.from(a, (w, j) => <rect key={j} x={(j % n) * P} y={Math.floor(j / n) * P} width={P} height={P} onClick={() => setPilih(j)} className="cursor-pointer" fill={`rgba(249,115,22,${0.05 + 0.8 * Math.sqrt(w / maks)})`} stroke="white" strokeOpacity={0.2} strokeWidth={0.6} />)}
            {top.map(({ j }) => <motion.line key={`${tok}-${j}`} x1={(tok % n + 0.5) * P} y1={(Math.floor(tok / n) + 0.5) * P} x2={(j % n + 0.5) * P} y2={(Math.floor(j / n) + 0.5) * P} stroke="#fde047" strokeWidth={1.6} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />)}
            <rect x={(tok % n) * P} y={Math.floor(tok / n) * P} width={P} height={P} fill="none" stroke="#fde047" strokeWidth={3} />
          </svg>
          <p className="mt-2 text-[12px] text-stone-500">Tidak ada window: semua sel P5 saling melihat (400 token di model asli @640). Klik sel untuk menjadikannya query. Garis kuning = 5 bobot terbesar.</p>
        </Kotak>
        <div className="space-y-3">
          <Kotak judul="Rumus Attention di PSABlock">
            <div className="font-mono text-[12.5px] leading-relaxed text-stone-800">q, k, v = split(qkv(x)) · 4 head<br />a = softmax(qᵀk / √32)<br />x ← x + proj(v·aᵀ + pe(v))<br />x ← x + ffn(x)</div>
            <p className="mt-2 text-[12.5px] text-stone-600">key_dim 32 (q dan k), head_dim 64 (v). <code className="kode-inline">pe</code> = DWConv 3×3 pada v sebagai positional encoding, karena attention sendiri buta posisi. Mesin mini: skor = 6·cos(fitur), satu head.</p>
          </Kotak>
          <Kotak judul="5 token yang paling diperhatikan">
            {top.map(({ v, j }) => (
              <div key={j} className="grid grid-cols-[72px_minmax(0,1fr)_56px] items-center gap-2 py-0.5 text-[12.5px]">
                <span className="font-mono text-stone-500">({Math.floor(j / n)}, {j % n})</span>
                <div className="h-3 overflow-hidden rounded bg-stone-100"><motion.div className="h-full bg-aksen-500" animate={{ width: `${(v / maks) * 100}%` }} /></div>
                <span className="text-right font-mono">{(v * 100).toFixed(1)}%</span>
              </div>
            ))}
          </Kotak>
          <Kotak judul={`Perubahan nilai kanal ${kanal}`}>
            <div className="grid grid-cols-3 gap-2 text-center font-mono text-[13px]">
              <div className="rounded-xl bg-stone-50 p-2"><div className="text-[10.5px] text-stone-400">x sebelum</div>{X[tok].toFixed(3)}</div>
              <div className="rounded-xl bg-stone-50 p-2"><div className="text-[10.5px] text-stone-400">Σ a·v</div>{campur.toFixed(3)}</div>
              <div className="rounded-xl bg-aksen-50 p-2 ring-1 ring-aksen-200"><div className="text-[10.5px] text-stone-400">x sesudah</div><b>{hasil.c2psa.peta[kanal][tok].toFixed(3)}</b></div>
            </div>
          </Kotak>
        </div>
      </div>
    </div>
  );
}

/* ================================ FPN top-down ================================ */
function TahapPeta({ judul, data, sisi, aktif, kecil }: { judul: string; data: Float32Array; sisi: number; aktif: boolean; kecil?: string }) {
  return (
    <motion.div animate={{ opacity: aktif ? 1 : 0.3, scale: aktif ? 1 : 0.95 }} className="text-center">
      <div className={cx('overflow-hidden rounded-xl ring-1', aktif ? 'ring-2 ring-aksen-500' : 'ring-stone-200')}><Peta data={data} sisi={sisi} skema="beda" className="w-full" /></div>
      <div className="mt-1 text-[11px] font-bold text-stone-700">{judul}</div>
      {kecil && <div className="font-mono text-[10px] text-stone-400">{kecil}</div>}
    </motion.div>
  );
}
const Panah = ({ aktif, label }: { aktif: boolean; label: string }) => (
  <div className="flex flex-col items-center justify-center">
    <motion.div animate={{ x: aktif ? [0, 6, 0] : 0, color: aktif ? 'var(--a-600)' : '#d6d3d1' }} transition={{ repeat: aktif ? Infinity : 0, duration: 0.9 }} className="text-2xl font-black">→</motion.div>
    <span className="text-center text-[10px] font-semibold text-stone-500">{label}</span>
  </div>
);

function DFpn({ hasil }: PropsDetailYolo) {
  const [kanal, setKanal] = useState(0);
  const { i: t, setI, putar, setPutar } = useJalan(6, 1500, 0);
  const [bobot, setBobot] = useState(0.35);
  const live = useMemo(() => hasil.atasP5.peta[kanal].map((v, i) => bobot * v + (1 - bobot) * hasil.p4.peta[kanal][i]) as Float32Array, [hasil, kanal, bobot]);
  const langkah = ['C2PSA keluar (P5)', 'Upsample ×2 (lapis 11)', 'Concat + P4 backbone (12)', 'C3k2 → P4 top-down (13)', 'Upsample + concat P3 (14–15)', 'C3k2 → P3 keluar (16)'];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <TombolJalan putar={putar} setPutar={setPutar} label="Jalankan top-down" />
        {langkah.map((l, j) => <button key={l} onClick={() => { setI(j); setPutar(false); }} className={cx('rounded-lg px-2 py-1 text-[11.5px] font-bold', j === t ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-500 ring-1 ring-stone-200')}>{j + 1}. {l}</button>)}
      </div>
      <PilihKanal k={kanal} set={setKanal} />
      <Kotak judul={langkah[t]}>
        <div className="grid grid-cols-[repeat(4,minmax(0,1fr)_32px)_minmax(0,1fr)] items-center gap-1">
          <TahapPeta judul="P5 · C2PSA" data={hasil.c2psa.peta[kanal]} sisi={8} aktif={t >= 0} kecil="8×8" />
          <Panah aktif={t === 1} label="×2" />
          <TahapPeta judul="Upsample" data={hasil.atasP5.peta[kanal]} sisi={16} aktif={t >= 1} kecil="16×16 (blok 2×2 kembar)" />
          <Panah aktif={t === 2 || t === 3} label="⊕ P4" />
          <TahapPeta judul="P4 top-down" data={hasil.fpnP4.peta[kanal]} sisi={16} aktif={t >= 3} kecil="lapis 13" />
          <Panah aktif={t === 4} label="×2 ⊕ P3" />
          <TahapPeta judul="P3 backbone" data={hasil.p3.peta[kanal]} sisi={32} aktif={t >= 4} kecil="lateral lapis 4" />
          <Panah aktif={t === 5} label="C3k2" />
          <TahapPeta judul="P3 keluar" data={hasil.fpnP3.peta[kanal]} sisi={32} aktif={t >= 5} kecil="lapis 16 → Detect" />
        </div>
        <div className="mt-3 rounded-xl bg-stone-50 p-3 text-[12.5px] text-stone-600">
          {[
            'Mulai dari peta paling semantik tapi paling kasar: 8×8 (20×20 di model asli).',
            'Upsample nearest: setiap sel disalin menjadi blok 2×2. Tidak ada parameter, tidak ada detail baru.',
            'Concat di dimensi kanal dengan P4 backbone (lapis 6): konteks "di sini ada kebun" + detail tepi dari resolusi lebih tinggi. 512 + 512 = 1.024 kanal.',
            'C3k2 memadukan keduanya menjadi 512 kanal. Hasilnya: peta 16×16 yang tahu konteks luas sekaligus bentuk lokal.',
            'Diulang sekali lagi ke resolusi P3 (lapis 14–15) dengan lateral dari lapis 4.',
            'P3 keluar (256 kanal, 80×80 asli) adalah peta utama untuk objek kecil seperti crown muda dan sisipan.',
          ][t]}
        </div>
      </Kotak>
      <Kotak judul="Coba sendiri: campuran top-down vs lateral (sebelum C3k2)">
        <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_200px]">
          <div>
            <input type="range" min={0} max={1} step={0.05} value={bobot} onChange={(e) => setBobot(Number(e.target.value))} className="w-full accent-[var(--a-500)]" />
            <div className="flex justify-between text-[11.5px] font-semibold text-stone-500"><span>hanya P4 backbone (detail)</span><span>hanya P5 dibesarkan (konteks)</span></div>
            <p className="mt-2 text-[12px] text-stone-500">Model asli tidak memakai bobot tetap: C3k2 sesudah concat belajar sendiri cara memadukan 1.024 kanal. Slider ini hanya membantu melihat apa yang disumbangkan tiap jalur.</p>
          </div>
          <Peta data={live} sisi={16} skema="beda" className="w-full rounded-xl" />
        </div>
      </Kotak>
    </div>
  );
}

/* ================================ PAN bottom-up ================================ */
function DPan({ hasil }: PropsDetailYolo) {
  const [kanal, setKanal] = useState(0);
  const { i: pos, putar, setPutar } = useJalan(16 * 16, 70, 0);
  const ox = pos % 16, oy = Math.floor(pos / 16);
  const isi = Float32Array.from({ length: 256 }, (_, j) => (j <= pos ? 1 : 0));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2"><TombolJalan putar={putar} setPutar={setPutar} label="Jalankan Conv s2" /><PilihKanal k={kanal} set={setKanal} /></div>
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <Kotak judul="P3 keluar 32×32 · Conv 3×3 stride 2 (lapis 17)">
          <div className="relative">
            <Peta data={hasil.fpnP3.peta[kanal]} sisi={32} skema="beda" className="w-full rounded-xl" />
            <svg viewBox="0 0 32 32" className="absolute inset-0 size-full"><motion.rect width={3} height={3} fill="rgba(249,115,22,0.25)" stroke="#f97316" strokeWidth={0.25} animate={{ x: ox * 2 - 1, y: oy * 2 - 1 }} transition={{ type: 'spring', stiffness: 500, damping: 36 }} /></svg>
          </div>
          <p className="mt-2 text-[12px] text-stone-500">Kebalikan dari upsample: jendela 3×3 melompat 2 sel, membawa detail lokasi P3 turun ke resolusi P4.</p>
        </Kotak>
        <Kotak judul="Hasil Conv s2 16×16 → concat P4 top-down (lapis 18)">
          <Peta data={hasil.turunP3.peta[kanal]} sisi={16} skema="beda" sorot={isi} className="w-full rounded-xl" />
          <div className="mt-2 grid grid-cols-2 gap-2">
            <TahapPeta judul="+ P4 top-down" data={hasil.fpnP4.peta[kanal]} sisi={16} aktif kecil="lapis 13" />
            <TahapPeta judul="= P4 keluar" data={hasil.panP4.peta[kanal]} sisi={16} aktif kecil="lapis 19 → Detect" />
          </div>
        </Kotak>
        <Kotak judul="Sekali lagi ke P5 (lapis 20–22)">
          <div className="grid grid-cols-2 gap-2">
            <TahapPeta judul="C2PSA (lateral)" data={hasil.c2psa.peta[kanal]} sisi={8} aktif kecil="lapis 10" />
            <TahapPeta judul="P5 keluar" data={hasil.panP5.peta[kanal]} sisi={8} aktif kecil="lapis 22 (C3k2 + attn)" />
          </div>
          <div className="mt-3 rounded-xl bg-stone-50 p-3 text-[12.5px] text-stone-600">FPN mengalirkan <b>makna</b> dari atas ke bawah; PAN mengalirkan <b>lokasi presisi</b> dari bawah ke atas. Hasilnya tiga peta (P3, P4, P5) yang sama-sama kaya makna dan lokasi, masing-masing untuk rentang ukuran objek berbeda. Lapis 22 memakai C3k2 dengan PSABlock, jadi P5 keluar sudah melewati attention dua kali.</div>
        </Kotak>
      </div>
    </div>
  );
}

/* ================================ TAL: one2many vs one2one ================================ */
function DTal({ hasil, citra, kolom, ambang }: PropsDetailYolo) {
  const o2o = kolom === 10;
  const target = useMemo(() => {
    const gt = pohonGt(citra);
    const det = hasil.topk.filter((a) => a.o2o >= 0.3).map((a) => a.kotak);
    if (!gt?.length) return det;
    /* Kotak target per pohon: crown yang tampak (deteksi terdekat ke pusat pohon), atau lingkaran pohon bila tidak terdeteksi. */
    return gt.map((g) => {
      const d = det.reduce<KotakT | null>((b, k) => (Math.hypot(k.cx - g.x, k.cy - g.y) < g.r && (!b || Math.hypot(k.cx - g.x, k.cy - g.y) < Math.hypot(b.cx - g.x, b.cy - g.y)) ? k : b), null);
      return d ? { cx: d.cx, cy: d.cy, w: (d.w + d.h) / 2, h: (d.w + d.h) / 2, ada: 1 } : { cx: g.x, cy: g.y, w: 1.4 * g.r, h: 1.4 * g.r, ada: 0 };
    });
  }, [hasil, citra]);
  const urut = useMemo(() => target.map((t, i) => ({ t, i, ada: 'ada' in t ? (t as { ada: number }).ada : 1 })).sort((a, b) => b.ada - a.ada || Math.hypot(a.t.cx - N / 2, a.t.cy - N / 2) - Math.hypot(b.t.cx - N / 2, b.t.cy - N / 2)).slice(0, 14), [target]);
  const { i: u, putar, setPutar } = useJalan(Math.max(1, urut.length), 2600, 0);
  const [pilih, setPilih] = useState<number | null>(null);
  const [stal, setStal] = useState(true);
  const [fase, setFase] = useState(0);
  const gtSel = target[pilih ?? urut[u]?.i ?? 0];
  useEffect(() => { setFase(0); const a = window.setTimeout(() => setFase(1), 700), b = window.setTimeout(() => setFase(2), 1500); return () => { clearTimeout(a); clearTimeout(b); }; }, [gtSel, o2o, stal]);
  const strideVal = 16 * (N / 640);
  const kotakPilih = gtSel ? { ...gtSel, w: stal ? Math.max(gtSel.w, strideVal) : gtSel.w, h: stal ? Math.max(gtSel.h, strideVal) : gtSel.h } : null;
  const kandidat = useMemo(() => {
    if (!gtSel || !kotakPilih) return [];
    return hasil.anchor.filter((a) => Math.abs(a.cx - kotakPilih.cx) <= kotakPilih.w / 2 && Math.abs(a.cy - kotakPilih.cy) <= kotakPilih.h / 2)
      .map((a) => { const io = iou(a.kotak, gtSel); return { a, io, m: Math.pow(Math.max(a.o2m, 1e-6), 0.5) * Math.pow(io, 6) }; })
      .sort((x, y) => y.m - x.m);
  }, [hasil, gtSel, kotakPilih]);
  const topk = o2o ? (fase >= 2 ? 1 : 7) : 10;
  const positif = kandidat.slice(0, topk).filter((x) => x.m > 0);
  const maksM = Math.max(1e-9, ...kandidat.map((x) => x.m));
  if (!gtSel || !kotakPilih) return <Kotak>Tidak ada pohon terdeteksi pada citra ini.</Kotak>;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <TombolJalan putar={putar && pilih === null} setPutar={(v) => { setPilih(null); setPutar(v); }} label="Jelajah pohon" />
        <button onClick={() => setStal(!stal)} className={cx('h-9 rounded-xl px-3 text-[12.5px] font-bold ring-1', stal ? 'bg-emerald-600 text-white ring-emerald-600' : 'bg-permukaan text-stone-600 ring-stone-200')}>STAL {stal ? 'aktif' : 'mati'}</button>
        <span className="text-[12.5px] text-stone-500">{o2o ? 'one2one: topk 7 → topk2 1' : 'one2many: topk 10'} · α 0,5 · β 6</span>
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Kotak judul={`Label assignment untuk satu pohon · ${positif.length} anchor positif`}>
          <svg viewBox={`0 0 ${N} ${N}`} className="w-full rounded-xl">
            <image href={citra.url} width={N} height={N} />
            {target.map((t, j) => <rect key={j} x={t.cx - t.w / 2} y={t.cy - t.h / 2} width={t.w} height={t.h} fill="transparent" stroke="white" strokeOpacity={0.35} strokeWidth={0.6} className="cursor-pointer" onClick={() => setPilih(j)} />)}
            <rect x={kotakPilih.cx - kotakPilih.w / 2} y={kotakPilih.cy - kotakPilih.h / 2} width={kotakPilih.w} height={kotakPilih.h} fill="rgba(255,255,255,0.08)" stroke="white" strokeWidth={1.5} strokeDasharray="4 3" />
            {kandidat.map(({ a }, j) => <motion.circle key={`${a.id}`} cx={a.cx} cy={a.cy} initial={{ r: 0 }} animate={{ r: fase >= 1 && j < topk ? 3.4 : 2 }} fill={fase >= 1 && j < topk ? WARNA_SKALA[a.skala] : 'rgba(255,255,255,0.6)'} stroke="#111" strokeWidth={0.4} />)}
            <AnimatePresence>{fase >= 1 && positif.map(({ a }) => <motion.rect key={`p${a.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} x={a.kotak.cx - a.kotak.w / 2} y={a.kotak.cy - a.kotak.h / 2} width={a.kotak.w} height={a.kotak.h} fill="none" stroke={WARNA_SKALA[a.skala]} strokeWidth={1.2} />)}</AnimatePresence>
          </svg>
          <p className="mt-2 text-[12px] text-stone-500">Putih putus-putus = kotak target (diperbesar ke ≥ 16 px @640 bila STAL aktif). Titik = anchor yang pusatnya di dalam kotak (kandidat). Berwarna = terpilih positif; warna = skala <b style={{ color: WARNA_SKALA[0] }}>P3</b> <b style={{ color: WARNA_SKALA[1] }}>P4</b> <b style={{ color: WARNA_SKALA[2] }}>P5</b>. Klik pohon lain.</p>
        </Kotak>
        <div className="space-y-3">
          <Kotak judul="Langkah TaskAlignedAssigner">
            {[
              ['Kandidat', `Anchor yang pusatnya di dalam kotak target: ${kandidat.length} anchor.${stal ? ' STAL: kotak < 16 px diperbesar sementara agar crown kecil tetap kebagian anchor.' : ''}`],
              ['Skor keselarasan', 't = s^0,5 · IoU^6. Pangkat 6 membuat ketepatan kotak sangat menentukan; skor kelas tinggi saja tidak cukup.'],
              [o2o ? 'Top-7 lalu top-1' : 'Top-10', o2o ? 'Ambil 7 terbaik, lalu sisakan SATU (topk2 = 1). Head one2one belajar memberi skor tinggi hanya pada anchor ini, sehingga inferensi tidak butuh NMS.' : 'Sepuluh anchor terbaik jadi positif. Banyak sinyal gradien, tetapi saat inferensi menghasilkan kotak bertumpuk.'],
            ].map(([j, t], k) => (
              <motion.div key={`${j}-${fase}`} initial={{ opacity: 0, x: 6 }} animate={{ opacity: k <= fase ? 1 : 0.35, x: 0 }} transition={{ delay: k * 0.2 }} className="mb-2 flex gap-2 text-[12.5px]">
                <span className="grid size-5 shrink-0 place-items-center rounded-md bg-aksen-100 text-[11px] font-bold text-aksen-700">{k + 1}</span>
                <span><b className="text-stone-800">{j}.</b> <span className="text-stone-600">{t}</span></span>
              </motion.div>
            ))}
          </Kotak>
          <Kotak judul="Kandidat diurutkan menurut t = s^0,5 · IoU^6">
            <div className="max-h-56 space-y-0.5 overflow-y-auto pr-1">
              {kandidat.slice(0, 16).map(({ a, io, m }, j) => (
                <motion.div layout key={a.id} className={cx('grid grid-cols-[60px_minmax(0,1fr)_132px] items-center gap-2 rounded px-1 text-[11.5px]', fase >= 1 && j < topk && 'bg-aksen-50')}>
                  <span className="font-mono font-bold" style={{ color: WARNA_SKALA[a.skala] }}>{SKALA_NAMA[a.skala].split('/')[0]} {a.gx},{a.gy}</span>
                  <div className="h-2.5 overflow-hidden rounded bg-stone-100"><motion.div className="h-full bg-aksen-500" initial={{ width: 0 }} animate={{ width: `${(m / maksM) * 100}%` }} /></div>
                  <span className="text-right font-mono text-stone-500">s {a.o2m.toFixed(2)} · IoU {io.toFixed(2)}</span>
                </motion.div>
              ))}
            </div>
          </Kotak>
          {o2o && <BandingRingkas hasil={hasil} citra={citra} ambang={ambang} />}
        </div>
      </div>
    </div>
  );
}

function BandingRingkas({ hasil, citra, ambang }: { hasil: HasilYolo; citra: Citra; ambang: number }) {
  const m = hasil.anchor.filter((a) => a.o2m >= ambang), o = hasil.anchor.filter((a) => a.o2o >= ambang);
  return (
    <Kotak judul={`Hasil di seluruh citra (conf ${ambang.toFixed(2)})`}>
      <div className="grid grid-cols-2 gap-2">
        {([['one2many', m], ['one2one', o]] as const).map(([j, d]) => <div key={j}><div className="mb-1 text-[11.5px] font-bold text-stone-600">{j} · {d.length}</div><GambarKotak url={citra.url} kotak={d.map((a) => ({ k: a.kotak, warna: WARNA_SKALA[a.skala] }))} className="w-full rounded-lg" tebal={1} /></div>)}
      </div>
    </Kotak>
  );
}

/* ================================ l, t, r, b ================================ */
function DLtrb({ hasil, citra }: PropsDetailYolo) {
  const daftar = useMemo(() => hasil.anchor.filter((a) => a.skala === 0 && a.o2m > 0.3).sort((a, b) => b.o2m - a.o2m).slice(0, 20), [hasil]);
  const { i: u, putar, setPutar } = useJalan(Math.max(1, daftar.length), 1800, 0);
  const [pilih, setPilih] = useState<Anchor | null>(null);
  const a = pilih ?? daftar[u];
  if (!a) return <Kotak>Tidak ada anchor positif di P3.</Kotak>;
  const [l, t, r, b] = a.ltrb;
  const st = STRIDE[a.skala];
  const panah = [{ x2: a.cx - l, y2: a.cy, n: 'l' }, { x2: a.cx, y2: a.cy - t, n: 't' }, { x2: a.cx + r, y2: a.cy, n: 'r' }, { x2: a.cx, y2: a.cy + b, n: 'b' }];
  const dfl = (v: number) => Array.from({ length: 16 }, (_, k) => Math.exp(-((k - v) ** 2) / 0.6));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2"><TombolJalan putar={putar && !pilih} setPutar={(v) => { setPilih(null); setPutar(v); }} label="Jelajah anchor" /><span className="text-[12.5px] text-stone-500">Klik sel P3 berwarna untuk memilih anchor.</span></div>
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <Kotak judul={`Anchor P3 (${a.gx}, ${a.gy}) · pusat (${a.cx}, ${a.cy}) px`}>
          <svg viewBox={`0 0 ${N} ${N}`} className="w-full rounded-xl">
            <image href={citra.url} width={N} height={N} />
            <GridN n={32} kuat={0.15} />
            {hasil.anchor.filter((x) => x.skala === 0 && x.o2m > 0.3).map((x) => <rect key={x.id} x={x.gx * 8} y={x.gy * 8} width={8} height={8} fill={`rgba(249,115,22,${x.o2m * 0.55})`} className="cursor-pointer" onClick={() => setPilih(x)} />)}
            <motion.rect key={`k${a.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} x={a.cx - l} y={a.cy - t} width={l + r} height={t + b} fill="none" stroke="#22c55e" strokeWidth={2} />
            {panah.map((p, k) => <motion.line key={`${a.id}-${p.n}`} x1={a.cx} y1={a.cy} x2={p.x2} y2={p.y2} stroke="#fde047" strokeWidth={2} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: k * 0.15, duration: 0.4 }} />)}
            {panah.map((p) => <text key={`t${p.n}`} x={(a.cx + p.x2) / 2 + (p.n === 't' || p.n === 'b' ? 4 : 0)} y={(a.cy + p.y2) / 2 - (p.n === 'l' || p.n === 'r' ? 3 : 0)} className="fill-yellow-200 text-[9px] font-bold">{p.n}</text>)}
            <circle cx={a.cx} cy={a.cy} r={2.5} fill="#fde047" stroke="#111" strokeWidth={0.5} />
          </svg>
        </Kotak>
        <div className="space-y-3">
          <Kotak judul="Empat jarak langsung (reg_max = 1)">
            <table className="w-full text-center font-mono text-[12.5px]">
              <thead className="text-[10.5px] text-stone-400"><tr><th /><th>keluaran head (÷ stride)</th><th>× stride {st}</th></tr></thead>
              <tbody>{(['l', 't', 'r', 'b'] as const).map((n, k) => <tr key={n} className="border-t border-stone-100"><td className="font-bold">{n}</td><td>{(a.ltrb[k] / st).toFixed(2)}</td><td className="font-bold">{a.ltrb[k].toFixed(1)} px</td></tr>)}</tbody>
            </table>
            <div className="mt-2 rounded-xl bg-stone-50 p-2.5 font-mono text-[12px] leading-relaxed text-stone-700">x1 = {a.cx} − {l.toFixed(1)} = {(a.cx - l).toFixed(1)}<br />y1 = {a.cy} − {t.toFixed(1)} = {(a.cy - t).toFixed(1)}<br />x2 = {a.cx} + {r.toFixed(1)} = {(a.cx + r).toFixed(1)}<br />y2 = {a.cy} + {b.toFixed(1)} = {(a.cy + b).toFixed(1)}</div>
          </Kotak>
          <Kotak judul="Mengapa DFL dibuang?">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="mb-1 text-[11.5px] font-bold text-stone-600">YOLOv8/11: DFL, 16 bin per sisi</div>
                <div className="flex h-16 items-end gap-0.5">{dfl(l / st).map((v, k) => <motion.div key={k} className="flex-1 rounded-t bg-stone-400" initial={{ height: 0 }} animate={{ height: `${v * 100}%` }} transition={{ delay: k * 0.02 }} />)}</div>
                <div className="mt-1 font-mono text-[10.5px] text-stone-400">l = Σ k·softmax(bin) · 64 kanal kotak</div>
              </div>
              <div>
                <div className="mb-1 text-[11.5px] font-bold text-aksen-700">YOLO26: satu angka per sisi</div>
                <div className="flex h-16 items-end"><motion.div className="w-8 rounded-t bg-aksen-500" initial={{ height: 0 }} animate={{ height: `${Math.min(100, (l / st / 6) * 100)}%` }} /><span className="ml-2 font-mono text-[12px] font-bold">{(l / st).toFixed(2)}</span></div>
                <div className="mt-1 font-mono text-[10.5px] text-stone-400">4 kanal kotak · loss L1</div>
              </div>
            </div>
            <p className="mt-2 text-[12px] text-stone-500">Tanpa DFL, head lebih ringan, ekspor (ONNX/TensorRT/edge) lebih sederhana, dan keluaran langsung bisa dipakai tanpa softmax per sisi. Ketepatan dijaga oleh loss CIoU + L1 dan assignment STAL.</p>
          </Kotak>
        </div>
      </div>
    </div>
  );
}

/* ================================ OUTPUT: top-k tanpa NMS ================================ */
function DOutput({ hasil, citra, ambang, setAmbang, K, setK }: PropsDetailYolo) {
  const [urut, setUrut] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setUrut(true), 900); return () => clearTimeout(t); }, []);
  const semua = useMemo(() => hasil.anchor.filter((a) => a.skala === 0).map((a) => ({ a, v: a.o2o })).concat(hasil.anchor.filter((a) => a.skala > 0).map((a) => ({ a, v: a.o2o }))), [hasil]);
  const terurut = useMemo(() => [...semua].sort((x, y) => y.v - x.v), [semua]);
  const tampil = (urut ? terurut : semua).slice(0, 160);
  const pilihan = new Set(hasil.topk.map((a) => a.id));
  const det = hasil.topk.filter((a) => a.o2o >= ambang);
  const gt = pohonGt(citra);
  const cocok = new Set<number>(), dipakai = new Set<number>();
  if (gt) det.forEach((d, i) => { let best = -1, bd = Infinity; gt.forEach((g, j) => { const dd = Math.hypot(g.x - d.kotak.cx, g.y - d.kotak.cy); if (!dipakai.has(j) && dd < bd) { bd = dd; best = j; } }); if (best >= 0 && bd < 0.6 * gt[best].r + 6) { cocok.add(i); dipakai.add(best); } });
  const tp = cocok.size, fp = det.length - tp, fn = gt ? gt.length - dipakai.size : 0;
  return (
    <div className="space-y-3">
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Kotak judul="Deteksi akhir">
          <GambarKotak url={citra.url} kotak={det.map((d, i) => ({ k: d.kotak, warna: !gt || cocok.has(i) ? '#22c55e' : '#ef4444' }))} className="w-full rounded-xl" tebal={2}>
            {gt && gt.map((g, j) => !dipakai.has(j) && <g key={j} stroke="#ef4444" strokeWidth={2.5}><line x1={g.x - 5} y1={g.y - 5} x2={g.x + 5} y2={g.y + 5} /><line x1={g.x + 5} y1={g.y - 5} x2={g.x - 5} y2={g.y + 5} /></g>)}
          </GambarKotak>
          {gt && <p className="mt-2 text-[12px] text-stone-500">Hijau = deteksi benar, merah = salah (FP), silang = pohon terlewat (FN).</p>}
        </Kotak>
        <div className="space-y-3">
          <Kotak judul={<span className="flex items-center justify-between"><span>Skor one2one 1.344 anchor (160 pertama) {urut ? '· diurutkan' : '· urutan anchor'}</span><button onClick={() => setUrut(!urut)} className="rounded-lg bg-stone-900 px-2.5 py-1 text-[11.5px] font-bold text-permukaan">{urut ? 'Kembalikan' : 'Urutkan'}</button></span>}>
            <div className="relative flex h-44 items-end gap-px">
              {tampil.map(({ a, v }, r) => <motion.div key={a.id} layout transition={{ type: 'spring', stiffness: 200, damping: 26 }} className={cx('flex-1 rounded-t-sm', pilihan.has(a.id) ? (v >= ambang ? 'bg-emerald-500' : 'bg-aksen-400') : 'bg-stone-300')} style={{ height: `${Math.max(1, v * 100)}%`, opacity: urut && r >= K ? 0.4 : 1 }} />)}
              <div className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-stone-800" style={{ bottom: `${ambang * 100}%` }}><span className="absolute -top-5 right-0 rounded bg-stone-800 px-1 font-mono text-[10px] text-white">conf {ambang.toFixed(2)}</span></div>
            </div>
            <p className="mt-2 text-[12px] text-stone-500">Model asli: 8.400 anchor (6.400 + 1.600 + 400) di 640 px. Karena one2one hanya menyalakan satu anchor per pohon, cukup ambil top-k lalu potong dengan conf. Tidak ada IoU antar-kotak yang dihitung.</p>
          </Kotak>
          <Kotak judul="Atur sendiri">
            <label className="text-[12.5px] font-semibold text-stone-600">max_det (top-k) <b className="font-mono">{K}</b></label>
            <input type="range" min={10} max={300} step={10} value={K} onChange={(e) => setK(Number(e.target.value))} className="w-full accent-[var(--a-500)]" />
            <label className="text-[12.5px] font-semibold text-stone-600">conf <b className="font-mono">{ambang.toFixed(2)}</b></label>
            <input type="range" min={0.1} max={0.9} step={0.05} value={ambang} onChange={(e) => setAmbang(Number(e.target.value))} className="w-full accent-[var(--a-500)]" />
            <div className="mt-2 grid grid-cols-4 gap-2 text-center">
              {[['deteksi', det.length, 'stone'], ['TP', tp, 'hijau'], ['FP', fp, 'merah'], ['FN', fn, 'merah']].map(([l, v, w]) => <div key={l as string} className={cx('rounded-xl p-2 ring-1', w === 'hijau' ? 'bg-emerald-50 ring-emerald-200' : w === 'merah' ? 'bg-rose-50 ring-rose-200' : 'bg-stone-50 ring-stone-200')}><div className="text-[10.5px] font-bold uppercase text-stone-400">{l}</div><div className="font-mono text-lg font-bold">{gt || l === 'deteksi' ? v : '—'}</div></div>)}
            </div>
            <p className="mt-2 text-[12px] text-stone-500">Untuk kebun sangat rapat, pastikan max_det lebih besar dari jumlah pohon per tile; kalau tidak, pohon ke-(max_det + 1) pasti hilang walau skornya tinggi.</p>
          </Kotak>
        </div>
      </div>
    </div>
  );
}

