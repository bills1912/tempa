/** Daftar visual interaktif modul (dimuat lazy dari blok materi `{ t: 'visual', id }`). */
import { Suspense, lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { tx } from '../lib/bahasa';

type PropsVisual = { skenario?: string };
const v = (f: () => Promise<{ default: ComponentType<PropsVisual> }>) => lazy(f);

export const VISUAL: Record<string, LazyExoticComponent<ComponentType<PropsVisual>>> = {
  'rs-variable': v(() => import('./rust/Variable')),
  'rs-fungsi': v(() => import('./rust/Fungsi')),
  'rs-kondisi': v(() => import('./rust/Kondisi')),
  'rs-loop': v(() => import('./rust/Loop')),
  'rs-array': v(() => import('./rust/ArrayMemori')),
  'rs-ownership': v(() => import('./rust/Ownership')),
  'rs-enum': v(() => import('./rust/EnumMesin')),
  'rs-option': v(() => import('./rust/OptionResult')),
  'rs-vec': v(() => import('./rust/VecHashMap')),
  'rs-iterator': v(() => import('./rust/Iterator')),
  'rs-trait': v(() => import('./rust/Trait')),
  'rs-lifetime': v(() => import('./rust/Lifetime')),
  'rs-konkurensi': v(() => import('./rust/Konkurensi')),
  'rs-regresi': v(() => import('./rust/Regresi')),
  'rs-web': v(() => import('./rust/Web')),
  'py-langkah': v(() => import('./skema/Langkah')),
  'py-cetak': v(() => import('./python/Cetak')),
  'py-nama': v(() => import('./python/Nama')),
  'py-operator': v(() => import('./python/Operator')),
  'py-fungsi': v(() => import('./python/Fungsi')),
  'py-kondisi': v(() => import('./python/Kondisi')),
  'py-loop': v(() => import('./python/Loop')),
  'py-koleksi': v(() => import('./python/Koleksi')),
  'py-lanjut': v(() => import('./python/Lanjut')),
  'py-numpy': v(() => import('./python/Numpy')),
  'py-pandas': v(() => import('./python/Pandas')),
  'py-eda': v(() => import('./python/Eda')),
  'py-ml': v(() => import('./python/Ml')),
  'py-alur': v(() => import('./python/Alur')),
  'py-dari-nol': v(() => import('./python/DariNol')),
  'py-torch': v(() => import('./python/Torch')),
  'py-industri': v(() => import('./python/Industri')),
};

export default function VisualModul({ id, skenario }: { id: string; skenario?: string }) {
  const K = VISUAL[id];
  if (!K) return null;
  return (
    <Suspense fallback={<div className="permukaan-gelap grid h-72 place-items-center rounded-3xl bg-[#0d1020] text-sm text-stone-400">{tx('Menyiapkan visual…')}</div>}>
      <K skenario={skenario} />
    </Suspense>
  );
}
