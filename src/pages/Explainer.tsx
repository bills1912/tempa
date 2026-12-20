/** Halaman RF-DETR Explainer: eksplorasi interaktif alur deteksi sawit gaya CNN Explainer. */
import { lazy, Suspense } from 'react';
import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { JudulHalaman } from '../components/ui';

const Explainer = lazy(() => import('../akademi/explainer/Explainer'));

export function HalamanExplainer() {
  return (
    <div>
      <Link to="/akademi" className="-ml-2 mb-3 inline-flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-sm font-semibold text-stone-500 hover:bg-stone-100 hover:text-stone-800"><ArrowLeft className="size-4" /> Akademi</Link>
      <JudulHalaman judul="RF-DETR Explainer" sub="Lihat citra kebun sawit mengalir melewati setiap layer RF-DETR: dari piksel, patch, attention, projector, query, sampai kotak deteksi. Arahkan kursor ke peta mana pun untuk melihat fungsi kodenya, klik untuk membuka animasi detailnya." />
      <Suspense fallback={<div className="grid h-64 place-items-center text-sm text-stone-400">Menyiapkan explainer…</div>}>
        <Explainer />
      </Suspense>
    </div>
  );
}
