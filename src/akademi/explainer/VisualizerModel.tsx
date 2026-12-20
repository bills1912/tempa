/**
 * Visualizer model unggahan: pengguna mengunggah paket .tempa.json (dibuat tempa_visual.py dari model RF-DETR / YOLO26
 * miliknya). Berkas hanya dibaca di browser. Tab: Evaluasi, Aliran data (peta aktivasi asli), Arsitektur (pohon modul asli).
 */
import { lazy, Suspense, useMemo, useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, RotateCcw, Download, FileUp, Loader2, Sparkles } from 'lucide-react';
import { cx } from '../../components/ui';
import { KodeSorot } from '../umum';
import { Peta } from './Peta';
import { Lapisan, type KolomLapisan } from './Lapisan';
import type { InfoKolom } from './data';
import { KOLOM } from './data';
import { KOLOM_YOLO } from './yolo-data';
import { bacaBerkas, bacaPaket, bentukTeks, type ContohPaket, type JejakPaket, type KotakN, type Paket } from './paket';
import { grafDariPaket } from './paket-graf';
import type { JenisKolomPaket } from './DetailPaket';

const ArsitekturModel = lazy(() => import('./ArsitekturModel'));
const DetailPaket = lazy(() => import('./DetailPaket'));
const CONTOH = '/contoh/yolo26n-sawit.tempa.json';
const pct = (v: number | null | undefined, d = 1) => (v === null || v === undefined ? '–' : `${(v * 100).toFixed(d)}%`);

export default function VisualizerModel() {
  const [paket, setPaket] = useState<Paket | null>(null);
  const [galat, setGalat] = useState('');
  const [muat, setMuat] = useState(false);
  const [tab, setTab] = useState<'evaluasi' | 'aliran' | 'arsitektur'>('evaluasi');
  const [seret, setSeret] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const buka = async (f: () => Promise<Paket>) => {
    setMuat(true); setGalat('');
    try { setPaket(await f()); setTab('evaluasi'); } catch (e) { setGalat(e instanceof Error ? e.message : String(e)); } finally { setMuat(false); }
  };
  const bukaBerkas = (f?: File) => f && buka(() => bacaBerkas(f));

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setSeret(true); }} onDragLeave={() => setSeret(false)}
        onDrop={(e) => { e.preventDefault(); setSeret(false); bukaBerkas(e.dataTransfer.files[0]); }}
        className={cx('flex flex-wrap items-center gap-3 rounded-[22px] border-2 border-dashed px-5 py-4 transition-colors', seret ? 'border-aksen-400 bg-aksen-50' : 'border-stone-200 bg-permukaan')}>
        <FileUp className="size-7 text-aksen-500" />
        <div className="min-w-0 flex-1">
          <div className="font-extrabold text-stone-900">{paket ? paket.model.nama : 'Unggah paket model (.tempa.json)'}</div>
          <div className="text-[12.5px] text-stone-500">{paket ? `${paket.model.pustaka} · ${paket.model.param.toLocaleString('id-ID')} parameter · ${paket.model.kelas.length} kelas · dibuat ${paket.dibuat}` : 'Seret berkas ke sini. Berkas hanya dibaca di browser Anda, tidak dikirim ke server Tempa.'}</div>
        </div>
        <button onClick={() => input.current?.click()} className="h-10 rounded-xl bg-aksen-600 px-4 text-[13px] font-bold text-white">{paket ? 'Ganti paket' : 'Pilih berkas'}</button>
        {paket && <button onClick={() => { setPaket(null); setGalat(''); setTab('evaluasi'); if (input.current) input.current.value = ''; window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="flex h-10 items-center gap-1.5 rounded-xl bg-permukaan px-4 text-[13px] font-bold text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50"><RotateCcw className="size-4" /> Reset model</button>}
        <button onClick={() => buka(async () => { const r = await fetch(CONTOH); if (!r.ok) throw new Error('Contoh tidak dapat dimuat.'); return bacaPaket(await r.text()); })} className="flex h-10 items-center gap-1.5 rounded-xl bg-permukaan px-4 text-[13px] font-bold text-stone-700 ring-1 ring-stone-200"><Sparkles className="size-4" /> Coba contoh YOLO26n</button>
        <input ref={input} type="file" accept=".json,.gz,application/json" className="hidden" onChange={(e) => { bukaBerkas(e.target.files?.[0]); e.target.value = ''; }} />
      </div>
      {muat && <div className="flex items-center gap-2 text-sm text-stone-500"><Loader2 className="size-4 animate-spin" /> Membaca paket…</div>}
      {galat && <div className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-[13px] text-red-800 ring-1 ring-red-200"><AlertTriangle className="mt-0.5 size-4 shrink-0" />{galat}</div>}
      {paket ? (
        <>
          {paket.peringatan.map((p) => <div key={p} className="rounded-xl bg-amber-50 px-3 py-2 text-[12.5px] text-amber-900 ring-1 ring-amber-200">{p}</div>)}
          <div className="inline-flex rounded-2xl bg-stone-100 p-1 ring-1 ring-stone-200/80">
            {([['evaluasi', 'Hasil evaluasi'], ['aliran', 'Aliran data (aktivasi asli)'], ['arsitektur', 'Arsitektur (modul asli)']] as const).map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)} className={cx('h-9 rounded-xl px-4 text-[13px] font-bold', tab === id ? 'bg-permukaan text-aksen-700 shadow-sm ring-1 ring-stone-200' : 'text-stone-500 hover:text-stone-800')}>{label}</button>
            ))}
          </div>
          {tab === 'evaluasi' && <TabEvaluasi p={paket} />}
          {tab === 'aliran' && <TabAliran p={paket} />}
          {tab === 'arsitektur' && <TabArsitektur p={paket} />}
        </>
      ) : <Petunjuk />}
    </div>
  );
}

/* ------------------------------------------------------------------ petunjuk */
function Petunjuk() {
  const kode = `# 1. Unduh skrip ekspor (sekali saja)
!wget -q ${typeof window !== 'undefined' ? window.location.origin : ''}/unduh/tempa_visual.py
from tempa_visual import ekspor

# 2a. YOLO26 (Ultralytics)
from ultralytics import YOLO
model = YOLO("runs/detect/train/weights/best.pt")
ekspor(model, data="/content/dataset/data.yaml", keluaran="yolo26_sawit.tempa.json")

# 2b. RF-DETR
from rfdetr import RFDETRLarge
model = RFDETRLarge(pretrain_weights="output/checkpoint_best_total.pth")
ekspor(model, data="/content/dataset/valid", keluaran="rfdetr_sawit.tempa.json",
       riwayat="output/metrics.csv", maks_det=300)

# 3. Unduh berkas .tempa.json lalu unggah di halaman ini
from google.colab import files; files.download("rfdetr_sawit.tempa.json")`;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="rounded-[22px] bg-permukaan p-5 ring-1 ring-stone-200/80">
        <div className="mb-2 flex items-center gap-2"><span className="font-extrabold text-stone-900">Cara membuat paket dari Colab</span>
          <a href="/unduh/tempa_visual.py" download className="ml-auto flex h-9 items-center gap-1.5 rounded-xl bg-stone-900 px-3 text-[12.5px] font-bold text-permukaan"><Download className="size-4" /> tempa_visual.py</a></div>
        <KodeSorot kode={kode} bahasa="python" nomor={false} className="!rounded-xl !text-[12px]" />
      </div>
      <div className="space-y-2 rounded-[22px] bg-permukaan p-5 text-[13px] leading-relaxed text-stone-600 ring-1 ring-stone-200/80">
        <div className="font-extrabold text-stone-900">Apa yang ada di paket</div>
        <p><b>Arsitektur asli:</b> seluruh pohon modul (kelas, jumlah parameter, bentuk tensor masuk & keluar) direkam dengan forward hook. Untuk YOLO, panah antar-lapis memakai indeks <code className="kode-inline">from</code> asli dari yaml.</p>
        <p><b>Aliran data asli:</b> peta aktivasi tahap-tahap penting untuk beberapa citra validasi (8 kanal dengan variasi terbesar per tahap), skor one2many/one2one (YOLO26) atau skor proposal & kotak tiap layer decoder (RF-DETR).</p>
        <p><b>Evaluasi:</b> mAP@[.50:.95], mAP50, mAP75, AP per ukuran objek (aturan COCOeval, sudah dicocokkan dengan pycocotools), kurva P-R, kurva F1/P/R terhadap confidence, confusion matrix, galat hitung pohon per citra, dan contoh citra terbaik & terburuk.</p>
        <p><b>Riwayat training</b> dari <code className="kode-inline">results.csv</code> (Ultralytics, otomatis) atau <code className="kode-inline">metrics.csv</code> RF-DETR (isi argumen <code className="kode-inline">riwayat</code>).</p>
        <p className="text-stone-500">Data validasi: folder COCO (berisi <code className="kode-inline">_annotations.coco.json</code>) atau format YOLO (<code className="kode-inline">data.yaml</code> atau folder images/labels).</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ evaluasi */
function Kartu({ judul, nilai, kecil, warna = 'stone' }: { judul: string; nilai: string; kecil?: string; warna?: 'stone' | 'aksen' | 'hijau' | 'oranye' }) {
  const w = { stone: 'text-stone-900', aksen: 'text-aksen-700', hijau: 'text-emerald-700', oranye: 'text-orange-600' }[warna];
  return (
    <div className="rounded-2xl bg-permukaan px-4 py-3 ring-1 ring-stone-200/80">
      <div className="text-[11.5px] font-bold uppercase tracking-wider text-stone-400">{judul}</div>
      <div className={cx('angka text-[24px] font-extrabold leading-tight', w)}>{nilai}</div>
      {kecil && <div className="text-[11.5px] text-stone-500">{kecil}</div>}
    </div>
  );
}

type Seri = { nama: string; x: number[]; y: number[]; warna: string };
function Garis({ seri, xLabel, yLabel, tanda, yMaks, xMaks }: { seri: Seri[]; xLabel: string; yLabel: string; tanda?: { x: number; label: string }; yMaks?: number; xMaks?: number }) {
  const W = 420, H = 250, L = 44, B = 34, T = 14, R = 14;
  const semuaY = seri.flatMap((s) => s.y), semuaX = seri.flatMap((s) => s.x);
  const y1 = yMaks ?? Math.max(1e-9, ...semuaY), x0 = Math.min(0, ...semuaX), x1 = xMaks ?? Math.max(1e-9, ...semuaX);
  const px = (x: number) => L + ((x - x0) / (x1 - x0 || 1)) * (W - L - R), py = (y: number) => H - B - (y / y1) * (H - B - T);
  const [hov, setHov] = useState<number | null>(null);
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" onMouseLeave={() => setHov(null)}
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const x = x0 + (((e.clientX - r.left) / r.width) * W - L) / (W - L - R) * (x1 - x0); const s0 = seri[0]; if (!s0) return; let b = 0; s0.x.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(s0.x[b] - x)) b = i; }); setHov(b); }}>
        {[0, 0.25, 0.5, 0.75, 1].map((f) => <g key={f}><line x1={L} x2={W - R} y1={py(f * y1)} y2={py(f * y1)} stroke="#e7e5e4" /><text x={L - 6} y={py(f * y1) + 4} textAnchor="end" className="fill-stone-400 text-[10px]">{+(f * y1).toPrecision(2)}</text></g>)}
        {[0, 0.25, 0.5, 0.75, 1].map((f) => <text key={f} x={px(x0 + f * (x1 - x0))} y={H - B + 14} textAnchor="middle" className="fill-stone-400 text-[10px]">{+(x0 + f * (x1 - x0)).toPrecision(2)}</text>)}
        <text x={(L + W - R) / 2} y={H - 4} textAnchor="middle" className="fill-stone-500 text-[11px] font-semibold">{xLabel}</text>
        <text x={12} y={(T + H - B) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(T + H - B) / 2})`} className="fill-stone-500 text-[11px] font-semibold">{yLabel}</text>
        {tanda && <g><line x1={px(tanda.x)} x2={px(tanda.x)} y1={T} y2={H - B} stroke="#a8a29e" strokeDasharray="4 3" /><text x={px(tanda.x) + 4} y={T + 10} className="fill-stone-500 text-[10px] font-bold">{tanda.label}</text></g>}
        {seri.map((s) => <polyline key={s.nama} fill="none" stroke={s.warna} strokeWidth={2} points={s.x.map((x, i) => `${px(x)},${py(s.y[i])}`).join(' ')} />)}
        {hov !== null && seri[0] && <line x1={px(seri[0].x[hov])} x2={px(seri[0].x[hov])} y1={T} y2={H - B} stroke="var(--a-400)" />}
      </svg>
      <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11.5px]">
        {seri.map((s) => <span key={s.nama} className="flex items-center gap-1"><span className="h-1 w-3 rounded" style={{ background: s.warna }} />{s.nama}{hov !== null && s.y[hov] !== undefined && <b className="angka font-mono">{s.y[hov].toFixed(3)}</b>}</span>)}
        {hov !== null && seri[0] && <span className="text-stone-400">{xLabel} = {seri[0].x[hov].toFixed(2)}</span>}
      </div>
    </div>
  );
}

const WARNA = ['#2563eb', '#f97316', '#16a34a', '#a855f7', '#dc2626', '#0891b2', '#ca8a04', '#db2777'];

function Panel({ judul, sub, children, className }: { judul: string; sub?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cx('rounded-[22px] bg-permukaan p-4 ring-1 ring-stone-200/80', className)}>
      <div className="font-extrabold text-stone-900">{judul}</div>
      {sub && <div className="mb-2 text-[12px] text-stone-500">{sub}</div>}
      {children}
    </div>
  );
}

function TabEvaluasi({ p }: { p: Paket }) {
  const e = p.evaluasi, m = e.metrik, f = e.kurva_f1;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Kartu judul="mAP50-95" nilai={pct(m.map)} warna="aksen" kecil="rata-rata IoU 0,50–0,95" />
        <Kartu judul="mAP50" nilai={pct(m.map50)} kecil={`mAP75 ${pct(m.map75)}`} />
        <Kartu judul="F1 terbaik" nilai={pct(f.f1_terbaik)} warna="hijau" kecil={`pada conf ${f.conf_terbaik.toFixed(2)}`} />
        <Kartu judul="Presisi · Recall" nilai={`${pct(f.presisi_terbaik, 0)} · ${pct(f.recall_terbaik, 0)}`} kecil="pada conf terbaik, IoU 0,5" />
        <Kartu judul="Galat hitung" nilai={e.hitung.mae.toFixed(2)} warna="oranye" kecil={`pohon/citra (MAPE ${pct(e.hitung.mape)})`} />
        <Kartu judul="Data validasi" nilai={e.jumlah_citra.toLocaleString('id-ID')} kecil={`${e.jumlah_objek.toLocaleString('id-ID')} objek · total prediksi ${e.hitung.total_pred.toLocaleString('id-ID')}`} />
      </div>
      {e.banding && <Banding p={p} />}
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel judul="Kurva Presisi-Recall" sub="IoU 0,5, interpolasi 101 titik (COCO). Luas di bawah kurva = AP50.">
          <Garis seri={e.kurva_pr.slice(0, 8).map((k, i) => ({ nama: k.kelas, x: k.recall, y: k.presisi, warna: WARNA[i % 8] }))} xLabel="recall" yLabel="presisi" yMaks={1} xMaks={1} />
        </Panel>
        <Panel judul="F1, presisi, recall vs confidence" sub="Pilih ambang conf untuk deployment di puncak F1.">
          <Garis seri={[{ nama: 'F1', x: f.conf, y: f.f1, warna: '#16a34a' }, { nama: 'presisi', x: f.conf, y: f.presisi, warna: '#2563eb' }, { nama: 'recall', x: f.conf, y: f.recall, warna: '#f97316' }]} xLabel="confidence" yLabel="nilai" yMaks={1} xMaks={1} tanda={{ x: f.conf_terbaik, label: `conf ${f.conf_terbaik.toFixed(2)}` }} />
        </Panel>
        <Panel judul="AP per ukuran objek" sub="Luas kotak target: kecil < 32², sedang < 96², besar ≥ 96² piksel.">
          <div className="space-y-2 pt-2">
            {([['kecil', m.kecil], ['sedang', m.sedang], ['besar', m.besar], ['AR (recall rata-rata)', m.ar]] as const).map(([n, v]) => (
              <div key={n}><div className="flex justify-between text-[12.5px]"><span className="font-semibold text-stone-600">{n}</span><span className="angka font-mono font-bold text-stone-900">{v === null ? 'tidak ada objek' : pct(v)}</span></div>
                <div className="mt-1 h-2.5 rounded-full bg-stone-100"><div className="h-full rounded-full bg-aksen-500" style={{ width: `${(v ?? 0) * 100}%` }} /></div></div>
            ))}
            <p className="pt-1 text-[11.5px] text-stone-400">AP dihitung dengan maksimal {e.maks_det} deteksi per citra.</p>
          </div>
        </Panel>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Konfusi p={p} />
        <SebarHitung p={p} />
        <Panel judul="Per kelas">
          <div className="overflow-x-auto"><table className="w-full text-[12.5px]"><thead><tr className="text-left text-stone-400"><th className="py-1">kelas</th><th>objek</th><th>mAP</th><th>AP50</th><th>AP75</th></tr></thead>
            <tbody>{e.per_kelas.map((k) => <tr key={k.kelas} className="border-t border-stone-100"><td className="py-1.5 font-semibold text-stone-800">{k.kelas}</td><td className="angka font-mono">{k.jumlah}</td><td className="angka font-mono font-bold">{pct(k.map)}</td><td className="angka font-mono">{pct(k.map50)}</td><td className="angka font-mono">{pct(k.map75)}</td></tr>)}</tbody></table></div>
        </Panel>
      </div>
      <Contoh p={p} />
      {p.riwayat && p.riwayat.length > 1 && <Riwayat r={p.riwayat} />}
    </div>
  );
}

function Banding({ p }: { p: Paket }) {
  const e = p.evaluasi, b = e.banding!;
  const baris: [string, number | null, number | null, boolean][] = [
    ['mAP50-95', e.metrik.map, b.metrik.map, true], ['mAP50', e.metrik.map50, b.metrik.map50, true], ['mAP75', e.metrik.map75, b.metrik.map75, true],
    ['F1 terbaik', e.kurva_f1.f1_terbaik, b.f1_terbaik, true], ['galat hitung (pohon/citra)', e.hitung.mae, b.mae, false],
  ];
  return (
    <Panel judul="Dua cara inferensi YOLO26" sub={`Kiri: ${e.mode}. Kanan: ${b.mode}. Ultralytics memakai head one2many + NMS bila nms tidak diisi; head one2one (end-to-end) baru dipakai dengan predict(nms=False) atau saat ekspor end-to-end.`}>
      <div className="grid gap-2 sm:grid-cols-5">
        {baris.map(([n, a, c, persen]) => {
          const lebih = a !== null && c !== null && (persen ? c > a : c < a);
          return (
            <div key={n} className="rounded-2xl bg-stone-50 p-3 ring-1 ring-stone-200">
              <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">{n}</div>
              <div className="mt-1 grid grid-cols-2 gap-2 font-mono">
                <div><div className="text-[10px] text-stone-400">NMS</div><div className="text-[17px] font-bold text-stone-900">{persen ? pct(a) : a?.toFixed(2)}</div></div>
                <div><div className="text-[10px] text-stone-400">tanpa NMS</div><div className={cx('text-[17px] font-bold', lebih ? 'text-emerald-700' : 'text-orange-600')}>{persen ? pct(c) : c?.toFixed(2)}</div></div>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded bg-stone-200"><motion.div initial={{ width: 0 }} animate={{ width: `${persen ? (c ?? 0) * 100 : Math.max(0, 100 - (c ?? 0) * 10)}%` }} className={cx('h-full', lebih ? 'bg-emerald-500' : 'bg-orange-500')} /></div>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-[12px] text-stone-500">Bila head one2one jauh tertinggal, biasanya training belum cukup lama: bobot loss one2one baru dominan di akhir (E2ELoss: one2many 0,8 → 0,1). Latih lebih banyak epoch sebelum deploy tanpa NMS.</p>
    </Panel>
  );
}

function Konfusi({ p }: { p: Paket }) {
  const k = p.evaluasi.konfusi;
  const maks = Math.max(1, ...k.nilai.flat());
  return (
    <Panel judul="Confusion matrix" sub={`conf ${k.conf.toFixed(2)}, IoU ≥ 0,5. Baris = target, kolom = prediksi. "latar" = tidak ada pasangan.`}>
      <div className="overflow-x-auto">
        <table className="text-[12px]"><thead><tr><th />{k.label.map((l) => <th key={l} className="px-1 pb-1 font-semibold text-stone-500">{l}</th>)}</tr></thead>
          <tbody>{k.nilai.map((b, i) => <tr key={i}><th className="pr-2 text-right font-semibold text-stone-500">{k.label[i]}</th>{b.map((v, j) => <td key={j} className="size-14 rounded text-center font-mono font-bold" style={{ background: i === j && i < k.label.length - 1 ? `rgba(22,163,74,${0.12 + 0.6 * v / maks})` : `rgba(239,68,68,${v ? 0.1 + 0.55 * v / maks : 0.03})` }}>{v}</td>)}</tr>)}</tbody></table>
      </div>
      <p className="mt-2 text-[11.5px] text-stone-500">Untuk satu kelas: kiri-atas = benar terdeteksi, kanan-atas = pohon terlewat (FN), kiri-bawah = deteksi palsu (FP).</p>
    </Panel>
  );
}

function SebarHitung({ p }: { p: Paket }) {
  const d = p.evaluasi.hitung.per_citra;
  const maks = Math.max(1, ...d.flatMap((x) => [x.gt, x.pred]));
  const S = 240, L = 34, B = 26;
  const s = (v: number) => (v / maks) * (S - L - 8);
  return (
    <Panel judul="Jumlah pohon: target vs prediksi" sub={`per citra pada conf ${p.evaluasi.kurva_f1.conf_terbaik.toFixed(2)} · total ${p.evaluasi.hitung.total_gt} vs ${p.evaluasi.hitung.total_pred}`}>
      <svg viewBox={`0 0 ${S} ${S}`} className="mx-auto w-full max-w-[300px]">
        <line x1={L} y1={S - B} x2={L + s(maks)} y2={S - B - s(maks)} stroke="#a8a29e" strokeDasharray="4 3" />
        <line x1={L} y1={S - B} x2={S - 4} y2={S - B} stroke="#d6d3d1" /><line x1={L} y1={8} x2={L} y2={S - B} stroke="#d6d3d1" />
        <text x={(S + L) / 2} y={S - 6} textAnchor="middle" className="fill-stone-500 text-[10px]">target (anotasi)</text>
        <text x={10} y={(S - B) / 2} transform={`rotate(-90 10 ${(S - B) / 2})`} textAnchor="middle" className="fill-stone-500 text-[10px]">prediksi</text>
        <text x={L - 4} y={12} textAnchor="end" className="fill-stone-400 text-[9px]">{maks}</text>
        {d.slice(0, 3000).map((x, i) => <circle key={i} cx={L + s(x.gt)} cy={S - B - s(x.pred)} r={3} fill="var(--a-500)" opacity={0.55}><title>{`${x.berkas}: target ${x.gt}, prediksi ${x.pred}`}</title></circle>)}
      </svg>
      <p className="text-[11.5px] text-stone-500">Titik di bawah garis = model menghitung kurang; di atas = kelebihan.</p>
    </Panel>
  );
}

function GambarN({ url, w, h, children, className }: { url: string; w: number; h: number; children?: ReactNode; className?: string }) {
  return <svg viewBox={`0 0 ${w} ${h}`} className={className}><image href={url} width={w} height={h} preserveAspectRatio="none" />{children}</svg>;
}
const Persegi = ({ k, w, h, warna, putus, tebal = 2 }: { k: KotakN; w: number; h: number; warna: string; putus?: boolean; tebal?: number }) => (
  <rect x={k[0] * w} y={k[1] * h} width={(k[2] - k[0]) * w} height={(k[3] - k[1]) * h} fill="none" stroke={warna} strokeWidth={tebal} strokeDasharray={putus ? '4 3' : undefined} vectorEffect="non-scaling-stroke" />
);

function iouN(a: KotakN, b: KotakN) {
  const ix = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])), iy = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const s = ix * iy; return s / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - s + 1e-12);
}
function cocokkan(c: ContohPaket) {
  const pakai = new Set<number>();
  const pred = [...c.pred].sort((a, b) => b.skor - a.skor).map((p) => {
    let j = -1, terbaik = 0.5;
    c.gt.forEach((g, gi) => { if (!pakai.has(gi)) { const v = iouN(p.k, g.k); if (v >= terbaik) { terbaik = v; j = gi; } } });
    if (j >= 0) pakai.add(j);
    return { ...p, tp: j >= 0 };
  });
  return { pred, fn: c.gt.filter((_, i) => !pakai.has(i)) };
}

function Contoh({ p }: { p: Paket }) {
  const [i, setI] = useState(0);
  const [lapis, setLapis] = useState({ tp: true, fp: true, fn: true });
  const c = p.evaluasi.contoh[i];
  const m = useMemo(() => (c ? cocokkan(c) : null), [c]);
  if (!c || !m) return null;
  return (
    <Panel judul="Contoh citra validasi" sub="Tiga terburuk dan tiga terbaik menurut F1 per citra (conf terbaik). Hijau = benar (TP), merah = deteksi palsu (FP), oranye putus-putus = pohon terlewat (FN).">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <GambarN url={c.citra} w={c.w} h={c.h} className="mx-auto w-full max-w-[640px] rounded-xl">
          {lapis.fn && m.fn.map((g, j) => <Persegi key={`n${j}`} k={g.k} w={c.w} h={c.h} warna="#f97316" putus />)}
          {m.pred.map((d, j) => ((d.tp && lapis.tp) || (!d.tp && lapis.fp)) && <Persegi key={j} k={d.k} w={c.w} h={c.h} warna={d.tp ? '#22c55e' : '#ef4444'} />)}
        </GambarN>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1.5">
            {p.evaluasi.contoh.map((x, j) => (
              <button key={j} onClick={() => setI(j)} className={cx('overflow-hidden rounded-xl text-left ring-1', j === i ? 'ring-2 ring-aksen-500' : 'ring-stone-200')}>
                <img src={x.citra} alt={x.berkas} className="aspect-square w-full object-cover" />
                <div className="px-1.5 py-1 text-[10.5px] font-semibold text-stone-600">F1 {pct(x.f1, 0)} · {x.berkas.slice(0, 16)}</div>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['tp', 'fp', 'fn'] as const).map((k) => <button key={k} onClick={() => setLapis((l) => ({ ...l, [k]: !l[k] }))} className={cx('rounded-lg px-2.5 py-1 text-[12px] font-bold ring-1', lapis[k] ? 'bg-stone-900 text-white ring-stone-900' : 'bg-permukaan text-stone-500 ring-stone-200')}>{k.toUpperCase()} {k === 'tp' ? c.tp : k === 'fp' ? c.fp : c.fn}</button>)}
          </div>
          <div className="text-[12.5px] text-stone-600">{c.berkas} · target {c.gt.length} · prediksi {c.pred.length} · F1 {pct(c.f1)}</div>
        </div>
      </div>
    </Panel>
  );
}

function Riwayat({ r }: { r: Record<string, number>[] }) {
  const kunci = useMemo(() => [...new Set(r.flatMap((x) => Object.keys(x)))].filter((k) => k !== 'epoch' && k !== 'step' && k !== 'time' && !k.startsWith('lr')), [r]);
  const loss = kunci.filter((k) => /loss/i.test(k));
  const metrik = kunci.filter((k) => /map|precision|recall|f1|mar/i.test(k));
  const [pilihL, setPilihL] = useState<string[]>(() => loss.slice(0, 4));
  const [pilihM, setPilihM] = useState<string[]>(() => metrik.filter((k) => !/ema/i.test(k)).slice(0, 4));
  const seri = (ks: string[]) => ks.map((k, i) => { const t = r.filter((x) => x[k] !== undefined); return { nama: k, x: t.map((x) => x.epoch), y: t.map((x) => x[k]), warna: WARNA[i % 8] }; });
  const Pilih = ({ semua, pilih, ubah }: { semua: string[]; pilih: string[]; ubah: (v: string[]) => void }) => (
    <div className="mb-2 flex max-h-24 flex-wrap gap-1 overflow-y-auto">{semua.map((k) => <button key={k} onClick={() => ubah(pilih.includes(k) ? pilih.filter((x) => x !== k) : [...pilih, k].slice(-8))} className={cx('rounded-md px-1.5 py-0.5 font-mono text-[10.5px] ring-1', pilih.includes(k) ? 'bg-aksen-600 text-white ring-aksen-600' : 'bg-permukaan text-stone-500 ring-stone-200')}>{k}</button>)}</div>
  );
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel judul="Riwayat training · loss" sub={`${r.length} epoch`}><Pilih semua={loss} pilih={pilihL} ubah={setPilihL} /><Garis seri={seri(pilihL)} xLabel="epoch" yLabel="loss" /></Panel>
      <Panel judul="Riwayat training · metrik validasi"><Pilih semua={metrik} pilih={pilihM} ubah={setPilihM} /><Garis seri={seri(pilihM)} xLabel="epoch" yLabel="nilai" /></Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ aliran data */
const INFO_YOLO: Record<string, InfoKolom> = { l2: KOLOM_YOLO[1], l4: KOLOM_YOLO[2], l6: KOLOM_YOLO[3], l8: KOLOM_YOLO[4], l9: KOLOM_YOLO[5], l10: KOLOM_YOLO[6], l13: KOLOM_YOLO[7], l16: KOLOM_YOLO[7], l19: KOLOM_YOLO[8], l22: KOLOM_YOLO[8], one2many: KOLOM_YOLO[9], one2one: KOLOM_YOLO[10] };
const INFO_RF: Record<string, InfoKolom> = { tap0: KOLOM[2], tap1: KOLOM[3], tap2: KOLOM[4], tap3: KOLOM[5], proj: KOLOM[6], enc: KOLOM[7] };

function TabAliran({ p }: { p: Paket }) {
  const [j, setJ] = useState(0);
  const [ambang, setAmbang] = useState(() => Math.max(0.05, p.evaluasi.kurva_f1.conf_terbaik));
  const jejak = p.jejak[j];
  const { kolom, jenis } = useMemo(() => (jejak ? kolomJejak(p, jejak, ambang) : { kolom: [], jenis: [] }), [p, jejak, ambang]);
  if (!jejak) return <div className="rounded-2xl bg-permukaan p-6 text-sm text-stone-500 ring-1 ring-stone-200">Paket ini tidak berisi jejak aktivasi.</div>;
  const det = jejak.deteksi.filter((d) => d.skor >= ambang).length;
  return (
    <Lapisan
      key={j}
      kolom={kolom}
      detail={(k, i, pindah) => <Suspense fallback={<div className="grid h-64 place-items-center text-sm text-stone-400">Memuat…</div>}><DetailPaket p={p} jj={jejak} kolom={kolom} jenis={jenis} k={k} i={i} pindah={pindah} ambang={ambang} setAmbang={setAmbang} /></Suspense>}
      kendali={p.jejak.map((x, i) => (
        <button key={i} onClick={() => setJ(i)} className={cx('flex h-9 items-center gap-1.5 rounded-xl px-2 text-[12.5px] font-bold', i === j ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-600 ring-1 ring-stone-200')}>
          <img src={x.citra} alt="" className="size-6 rounded-md object-cover" />{x.berkas.slice(0, 18)}
        </button>
      ))}
      status={<>
        <label className="flex items-center gap-2 font-semibold text-stone-600">conf<input type="range" min={0.05} max={0.95} step={0.05} value={ambang} onChange={(e) => setAmbang(Number(e.target.value))} className="w-28 accent-[var(--a-500)]" /><span className="angka w-9 font-mono text-stone-900">{ambang.toFixed(2)}</span></label>
        <span className="font-semibold text-stone-600">target <b className="font-mono text-stone-900">{jejak.gt.length}</b> · deteksi <b className="font-mono text-emerald-700">{det}</b></span>
        <span className="text-stone-500">Peta = aktivasi ASLI model Anda (8 kanal paling bervariasi per tahap).</span>
      </>}
    />
  );
}

function kolomJejak(p: Paket, jj: JejakPaket, ambang: number): { kolom: KolomLapisan[]; jenis: JenisKolomPaket[] } {
  const jenis: JenisKolomPaket[] = [{ jenis: 'input' }];
  const cls = 'size-full rounded-[3px]';
  const infoDasar = p.model.jenis === 'yolo' ? INFO_YOLO : INFO_RF;
  const kol: KolomLapisan[] = [{
    info: { id: 'input', judul: 'Input', sub: `${jj.w}×${jj.h}`, mini: `${jj.w}×${jj.h}`, asli: `B×3×${p.model.imgsz ?? '?'}²`, berkas: '', fungsi: '', kode: '', teks: 'Citra validasi yang dijalankan melalui model Anda saat paket dibuat.' },
    ukuran: 96, sel: [{ node: <img src={jj.citra} alt="" className={cx(cls, 'object-cover')} />, nama: jj.berkas }],
  }];
  for (const t of jj.tahap) {
    const dasar = infoDasar[t.id];
    jenis.push(/skor|one2|enc/i.test(t.id + t.judul) ? { jenis: 'skor', tahap: t } : { jenis: 'peta', tahap: t });
    const n = t.peta.length;
    kol.push({
      info: { id: t.id, judul: t.judul, sub: t.sub, mini: `${n} peta ${t.peta[0]?.w ?? 0}×${t.peta[0]?.h ?? 0} (diringkas)`, asli: bentukTeks(t.bentuk), berkas: t.modul, fungsi: dasar?.fungsi ?? '', kode: dasar?.kode ?? '', teks: t.teks || dasar?.teks || '' },
      ukuran: n > 6 ? 34 : n > 3 ? 50 : n > 1 ? 64 : 96,
      sel: t.peta.map((m) => ({ node: <Peta data={m.data} sisi={m.w} tinggi={m.h} skema={/skor|one2|enc/i.test(t.id + t.judul) ? 'urut' : 'beda'} className={cls} />, nama: `${m.nama} · min ${m.min.toPrecision(3)}, maks ${m.max.toPrecision(3)}` })),
    });
  }
  if (jj.dekoder?.length) {
    jenis.push({ jenis: 'dekoder' });
    kol.push({
      info: { ...KOLOM[9], asli: `${jj.dekoder.length} layer · top-60 query`, mini: 'kotak per layer', teks: 'Kotak 60 query berskor tertinggi di setiap layer decoder model Anda (aux_outputs + layer terakhir). Hijau = skor ≥ conf.' },
      ukuran: 68,
      sel: jj.dekoder.map((d) => ({ node: <GambarN url={jj.citra} w={jj.w} h={jj.h} className={cls}>{d.kotak.map((k, i) => <Persegi key={i} k={k} w={jj.w} h={jj.h} warna={d.skor[i] >= ambang ? '#22c55e' : '#f97316'} tebal={1.2} />)}</GambarN>, nama: `Decoder layer ${d.lapis}` })),
    });
  }
  const det = jj.deteksi.filter((d) => d.skor >= ambang);
  jenis.push({ jenis: 'output' });
  kol.push({
    info: { id: 'out', judul: 'Output', sub: p.evaluasi.mode || (p.model.jenis === 'yolo' ? 'predict' : 'PostProcess'), mini: `${det.length} kotak`, asli: p.model.jenis === 'yolo' ? 'B×300×6' : 'scores, labels, boxes', berkas: '', fungsi: '', kode: '', teks: 'Deteksi akhir (hijau) dan kotak anotasi (putus-putus putih).' },
    ukuran: 150,
    sel: [{ node: <GambarN url={jj.citra} w={jj.w} h={jj.h} className={cls}>{jj.gt.map((g, i) => <Persegi key={`g${i}`} k={g.k} w={jj.w} h={jj.h} warna="#ffffff" putus tebal={1} />)}{det.map((d, i) => <Persegi key={i} k={d.k} w={jj.w} h={jj.h} warna="#22c55e" tebal={1.6} />)}</GambarN>, nama: `${det.length} deteksi · ${jj.gt.length} target` }],
  });
  return { kolom: kol, jenis };
}

/* ------------------------------------------------------------------ arsitektur */
function TabArsitektur({ p }: { p: Paket }) {
  const { graf, akar } = useMemo(() => grafDariPaket(p), [p]);
  if (!graf[akar]) return <div className="rounded-2xl bg-permukaan p-6 text-sm text-stone-500 ring-1 ring-stone-200">Paket ini tidak berisi arsitektur.</div>;
  return <Suspense fallback={<div className="grid h-64 place-items-center text-sm text-stone-400">Memuat…</div>}><ArsitekturModel graf={graf} akar={akar} /></Suspense>;
}
