/** Halaman Explainer model deteksi: RF-DETR, YOLO26, dan visualizer model unggahan pengguna. */
import { lazy, Suspense } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { JudulHalaman, cx } from '../components/ui';

const ExplainerRf = lazy(() => import('../akademi/explainer/Explainer'));
const ExplainerYolo = lazy(() => import('../akademi/explainer/ExplainerYolo'));
const VisualizerModel = lazy(() => import('../akademi/explainer/VisualizerModel'));

const MODEL = {
  rfdetr: { label: 'RF-DETR', judul: 'RF-DETR Explainer', sub: 'Lihat citra kebun sawit mengalir melewati setiap layer RF-DETR: dari piksel, patch, attention, projector, query, sampai kotak deteksi. Arahkan kursor ke peta mana pun untuk melihat fungsi kodenya, klik untuk membuka animasi detailnya.' },
  yolo26: { label: 'YOLO26', judul: 'YOLO26 Explainer', sub: 'Ikuti citra kebun melewati backbone, SPPF, C2PSA, neck FPN-PAN, sampai head end-to-end YOLO26 (one2many vs one2one, tanpa NMS). Tab Arsitektur memuat graf modul YOLO26-L asli lengkap dengan loss.' },
  'model-saya': { label: 'Model saya', judul: 'Visualizer model Anda', sub: 'Unggah paket dari model RF-DETR atau YOLO26 hasil training Anda sendiri: arsitektur asli, peta aktivasi asli, dan hasil evaluasi lengkap (mAP, kurva P-R, F1, confusion matrix, galat hitung pohon).' },
} as const;
type Kunci = keyof typeof MODEL;

export function HalamanExplainer() {
  const { model } = useParams();
  const k: Kunci = model && model in MODEL ? (model as Kunci) : 'rfdetr';
  const m = MODEL[k];
  return (
    <div>
      <Link to="/akademi" className="-ml-2 mb-3 inline-flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-sm font-semibold text-stone-500 hover:bg-stone-100 hover:text-stone-800"><ArrowLeft className="size-4" /> Akademi</Link>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {(Object.keys(MODEL) as Kunci[]).map((x) => (
          <Link key={x} to={`/eksplorasi/${x}`} className={cx('rounded-xl px-3.5 py-2 text-[13px] font-extrabold', x === k ? 'bg-stone-900 text-permukaan' : 'bg-permukaan text-stone-600 ring-1 ring-stone-200 hover:ring-aksen-300')}>{MODEL[x].label}</Link>
        ))}
      </div>
      <JudulHalaman judul={m.judul} sub={m.sub} />
      <Suspense fallback={<div className="grid h-64 place-items-center text-sm text-stone-400">Menyiapkan…</div>}>
        {k === 'rfdetr' ? <ExplainerRf /> : k === 'yolo26' ? <ExplainerYolo /> : <VisualizerModel />}
      </Suspense>
    </div>
  );
}
