/** Toggle bahasa antarmuka ID / EN (bilah atas, halaman masuk, dan Pengaturan → Tampilan). */
import { motion } from 'motion/react';
import { Languages } from 'lucide-react';
import { aturBahasa, tx, useBahasa, type KodeBahasa } from '../lib/bahasa';
import { cx, pegas } from './ui';
import { siapkanPenerjemah } from '../lib/terjemahKonten';

function pilihBahasa(k: KodeBahasa) {
  aturBahasa(k);
  if (k === 'en') void siapkanPenerjemah(true);
}

const PILIHAN: { kode: KodeBahasa; label: string; nama: string }[] = [
  { kode: 'id', label: 'ID', nama: 'Bahasa Indonesia' },
  { kode: 'en', label: 'EN', nama: 'English' },
];

export function PemilihBahasa({ className }: { className?: string }) {
  const bahasa = useBahasa();
  return (
    <div translate="no" role="radiogroup" aria-label={tx('Bahasa antarmuka')} title={tx('Ganti bahasa')}
      className={cx('relative flex h-10 shrink-0 items-center gap-0.5 rounded-full border border-stone-200 bg-permukaan p-1 text-xs font-extrabold', className)}>
      <Languages className="ml-1.5 mr-0.5 hidden size-4 text-stone-400 sm:block" aria-hidden />
      {PILIHAN.map((p) => (
        <button key={p.kode} type="button" role="radio" aria-checked={bahasa === p.kode} aria-label={p.nama} onClick={() => pilihBahasa(p.kode)}
          className={cx('relative h-8 rounded-full px-2.5 transition-colors', bahasa === p.kode ? 'text-permukaan' : 'text-stone-500 hover:text-stone-800')}>
          {bahasa === p.kode && <motion.span layoutId="pil-bahasa" transition={pegas} className="absolute inset-0 rounded-full bg-stone-900" />}
          <span className="relative">{p.label}</span>
        </button>
      ))}
    </div>
  );
}

/** Versi besar untuk halaman Pengaturan. */
export function PanelBahasa() {
  const bahasa = useBahasa();
  return (
    <div>
      <div className="mb-2 text-sm font-bold text-stone-700">{tx('Bahasa antarmuka')}</div>
      <div className="grid max-w-md grid-cols-2 gap-2">
        {PILIHAN.map((p) => (
          <button key={p.kode} type="button" onClick={() => pilihBahasa(p.kode)} aria-pressed={bahasa === p.kode}
            className={cx('rounded-2xl border px-4 py-3 text-left transition', bahasa === p.kode ? 'border-aksen-400 bg-aksen-50 ring-2 ring-aksen-200' : 'border-stone-200 bg-permukaan hover:border-stone-300')}>
            <div className="text-sm font-extrabold text-stone-900" translate="no">{p.nama}</div>
            <div className="text-xs text-stone-500">{p.label}</div>
          </button>
        ))}
      </div>
      <p className="mt-2 max-w-xl text-xs text-stone-500">{tx('Menu, tombol, dan pengaturan mengikuti bahasa ini. Isi materi, soal, dan cerita tetap berbahasa Indonesia.')}</p>
    </div>
  );
}
