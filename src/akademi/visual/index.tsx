/** Langkah VISUAL: narasi + panggung interaktif besar (komponen dimuat lazy per kelompok). */
import { lazy, Suspense, useEffect, type ComponentType, type LazyExoticComponent } from 'react';
import { motion } from 'motion/react';
import { Hand, Maximize2, MonitorPlay } from 'lucide-react';
import { Link } from 'react-router';
import type { KomponenVisual, Langkah } from '../../../shared/akademi/tipe.ts';
import { JudulLangkah, Panggung } from '../Langkah';
import { TeksAkademi } from '../umum';

const ambil = <K extends string>(muat: () => Promise<Record<K, ComponentType>>, nama: K) => lazy(() => muat().then((m) => ({ default: m[nama] })));
const backbone = () => import('./Backbone');
const query = () => import('./Query');
const loss = () => import('./Loss');
const sawit = () => import('./Sawit');

const KOMPONEN: Record<KomponenVisual, LazyExoticComponent<ComponentType>> = {
  arsitektur: lazy(() => import('./Arsitektur')),
  patch: ambil(backbone, 'Patch'),
  atensi: ambil(backbone, 'Atensi'),
  tensor: ambil(backbone, 'Tensor'),
  kelaparan: ambil(query, 'Kelaparan'),
  deformable: ambil(query, 'Deformable'),
  grup: ambil(query, 'Grup'),
  hungarian: ambil(loss, 'Hungarian'),
  iabce: ambil(loss, 'IaBce'),
  kotak: ambil(loss, 'KotakLoss'),
  heatmap: ambil(loss, 'Heatmap'),
  multitask: ambil(sawit, 'MultiTask'),
  jarak: ambil(sawit, 'Jarak'),
  tiling: ambil(sawit, 'Tiling'),
  explainer: lazy(() => import('../explainer/Explainer').then((m) => ({ default: () => <div className="gulir-gelap h-full overflow-auto p-3"><m.default ringkas /></div> }))),
};

export function LangkahVisual({ data, selesai, tandai }: { data: Extract<Langkah, { jenis: 'visual' }>; selesai: boolean; tandai: () => void }) {
  useEffect(() => { if (!selesai) tandai(); }, [selesai, tandai]);
  const Isi = KOMPONEN[data.komponen];
  return (
    <div>
      <JudulLangkah ikon={<MonitorPlay className="size-4" />} label="Visual interaktif" judul={data.judul} />
      <div className="mb-4 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <TeksAkademi teks={data.pengantar} className="text-[15px] text-stone-600" />
        {data.tugas && (
          <div className="rounded-2xl bg-aksen-50/70 p-4 ring-1 ring-aksen-100">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-aksen-700"><Hand className="size-3.5" /> Coba ini</div>
            <ol className="space-y-1.5">
              {data.tugas.map((t, i) => (
                <motion.li key={i} initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.06 }} className="flex gap-2 text-[13.5px] text-stone-700">
                  <span className="grid size-5 shrink-0 place-items-center rounded-md bg-aksen-200 text-[11px] font-bold text-aksen-800">{i + 1}</span><TeksAkademi teks={t} />
                </motion.li>
              ))}
            </ol>
          </div>
        )}
      </div>
      <Panggung className="!h-[min(84vh,780px)] !min-h-[560px]">
        <Suspense fallback={<div className="grid size-full place-items-center text-sm text-stone-400">Menyiapkan panggung…</div>}>
          <Isi />
        </Suspense>
      </Panggung>
      {data.komponen === 'explainer' && <Link to="/eksplorasi/rfdetr" className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl bg-stone-900 px-4 text-sm font-bold text-permukaan">Buka layar penuh <Maximize2 className="size-4" /></Link>}
      {data.catatan && <TeksAkademi teks={data.catatan} className="mt-4 max-w-4xl text-[14px] text-stone-500" />}
    </div>
  );
}
