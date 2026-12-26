/** Menu Visualizer Model: beranda pilihan + halaman RF-DETR, YOLO26, dan visualizer model unggahan pengguna. */
import { lazy, Suspense } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Boxes, FileUp, Lock, ScanSearch } from 'lucide-react';
import { JudulHalaman, cx, pegas, Konten } from '../components/ui';
import { pilih, tx } from '../lib/bahasa';
import { useAkses } from '../lib/isi';
import { Terkunci } from '../components/Terkunci';
import { NAMA_VARIAN, butuhVisualizer } from '../../shared/paket.ts';

const ExplainerRf = lazy(() => import('../akademi/explainer/Explainer'));
const ExplainerYolo = lazy(() => import('../akademi/explainer/ExplainerYolo'));
const VisualizerModel = lazy(() => import('../akademi/explainer/VisualizerModel'));

const MODEL = {
  rfdetr: {
    label: 'RF-DETR', ikon: ScanSearch, judul: 'RF-DETR Explainer', label2: 'Transformer · DINOv2 + deformable decoder',
    sub: 'Lihat citra kebun sawit mengalir melewati setiap layer RF-DETR: dari piksel, patch, attention, projector, query, sampai kotak deteksi. Arahkan kursor ke peta mana pun untuk melihat fungsi kodenya, klik untuk membuka animasi detailnya.',
    ringkas: 'Patch embedding, 12 blok ViT window/global, projector, two-stage top-K, 4 layer decoder deformable, plus graf modul RF-DETR Large dan loss-nya.',
  },
  yolo26: {
    label: 'YOLO26', ikon: Boxes, judul: 'YOLO26 Explainer', label2: 'CNN · end-to-end tanpa NMS',
    sub: 'Ikuti citra kebun melewati backbone, SPPF, C2PSA, neck FPN-PAN, sampai head end-to-end YOLO26 (one2many vs one2one, tanpa NMS). Tab Arsitektur memuat graf modul YOLO26-L asli lengkap dengan loss.',
    ringkas: 'Stem, P3/P4/P5, SPPF, C2PSA, FPN-PAN, Detect one2many vs one2one, plus graf YOLO26-L dengan TAL/STAL, E2ELoss, dan MuSGD.',
  },
  'model-saya': {
    label: 'Model saya', ikon: FileUp, judul: 'Visualizer model Anda', label2: 'Unggah paket .tempa.json',
    sub: 'Unggah paket dari model RF-DETR atau YOLO26 hasil training Anda sendiri: arsitektur asli, peta aktivasi asli, dan hasil evaluasi lengkap (mAP, kurva P-R, F1, confusion matrix, galat hitung pohon).',
    ringkas: 'Model RF-DETR atau YOLO26 hasil training Anda: arsitektur & aktivasi asli, mAP, kurva P-R dan F1, confusion matrix, galat hitung pohon.',
  },
} as const;
type Kunci = keyof typeof MODEL;

const varianModel = (k: Kunci) => (butuhVisualizer(k) === 2 ? 'pro' as const : 'reguler' as const);

export function HalamanVisualizer() {
  const akses = useAkses();
  return (
    <div>
      <JudulHalaman judul={tx("Visualizer Model")} sub={tx("Bedah model deteksi objek secara interaktif: lihat data mengalir dari piksel sampai kotak deteksi, buka arsitekturnya modul demi modul, atau unggah model Anda sendiri untuk melihat isi dan hasil evaluasinya.")} />
      <div className="grid gap-4 md:grid-cols-3">
        {(Object.keys(MODEL) as Kunci[]).map((k, i) => {
          const m = MODEL[k];
          const Ikon = m.ikon;
          return (
            <motion.div key={k} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...pegas, delay: i * 0.06 }}>
              <Link to={`/visualizer/${k}`} className={cx('group flex h-full flex-col rounded-[26px] p-6 ring-1 transition hover:-translate-y-1', k === 'model-saya' ? 'permukaan-gelap bg-stone-900 text-white ring-stone-900' : 'bg-permukaan ring-stone-200/80 hover:ring-aksen-300')}>
                <div className={cx('grid size-12 place-items-center rounded-2xl', k === 'model-saya' ? 'bg-white/10' : 'bg-aksen-100 text-aksen-700')}><Ikon className="size-6" /></div>
                <div className="mt-4 text-[22px] font-extrabold"><Konten teks={m.judul} /></div>
                <div className={cx('text-[12.5px] font-bold uppercase tracking-wider', k === 'model-saya' ? 'text-white/60' : 'text-aksen-600')}>{m.label2}</div>
                <p className={cx('mt-3 flex-1 text-[14px] leading-relaxed', k === 'model-saya' ? 'text-white/75' : 'text-stone-600')}><Konten teks={m.ringkas} /></p>
                <span className="mt-5 inline-flex items-center gap-2 text-[14px] font-bold">{akses.visualizer(k) ? <>{tx("Buka")}{" "}<ArrowRight className="size-4 transition group-hover:translate-x-1" /></> : <span translate="no" className="inline-flex items-center gap-2"><Lock className="size-4" />{pilih('Paket', 'Plan:')} {pilih(...NAMA_VARIAN[varianModel(k)])}</span>}</span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export function HalamanExplainer() {
  const akses = useAkses();
  const { model } = useParams();
  const k: Kunci = model && model in MODEL ? (model as Kunci) : 'rfdetr';
  const m = MODEL[k];
  return (
    <div>
      <Link to="/visualizer" className="-ml-2 mb-3 inline-flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-sm font-semibold text-stone-500 hover:bg-stone-100 hover:text-stone-800"><ArrowLeft className="size-4" />{" "}{tx("Visualizer Model")}</Link>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {(Object.keys(MODEL) as Kunci[]).map((x) => (
          <Link key={x} to={`/visualizer/${x}`} className={cx('rounded-xl px-3.5 py-2 text-[13px] font-extrabold', x === k ? 'bg-stone-900 text-permukaan' : 'bg-permukaan text-stone-600 ring-1 ring-stone-200 hover:ring-aksen-300')}>{MODEL[x].label}</Link>
        ))}
      </div>
      <JudulHalaman judul={m.judul} sub={m.sub} />
      {!akses.visualizer(k) ? <Terkunci butuh={varianModel(k)} /> : <Suspense fallback={<div className="grid h-64 place-items-center text-sm text-stone-400">{tx("Menyiapkan…")}</div>}>
        {k === 'rfdetr' ? <ExplainerRf /> : k === 'yolo26' ? <ExplainerYolo /> : <VisualizerModel />}
      </Suspense>}
    </div>
  );
}

/** Tautan lama /eksplorasi/:model dialihkan ke menu Visualizer. */
export function AlihEksplorasi() {
  const { model } = useParams();
  return <Navigate to={`/visualizer/${model ?? ''}`} replace />;
}
