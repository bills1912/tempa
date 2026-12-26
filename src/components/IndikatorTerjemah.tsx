/** Status terjemahan otomatis isi materi (hanya tampil saat antarmuka English). */
import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Languages, Loader2, X } from 'lucide-react';
import { aturBahasa, tx, useBahasa } from '../lib/bahasa';
import { didukung, siapkanPenerjemah, useStatusTerjemah } from '../lib/terjemahKonten';

export function IndikatorTerjemah() {
  const bahasa = useBahasa();
  const st = useStatusTerjemah();
  const [tutup, setTutup] = useState(false);
  useEffect(() => { if (bahasa === 'en' && st.mesin) void siapkanPenerjemah(); }, [bahasa, st.mesin]);
  useEffect(() => setTutup(false), [st.tahap]);
  if (bahasa !== 'en' || !st.mesin) return null;
  let isi: ReactNode = null;
  if (st.tahap === 'tidak-didukung' || !didukung()) {
    isi = <>
      <div className="font-bold text-stone-900">{tx('Isi materi belum bisa diterjemahkan di browser ini')}</div>
      <p className="mt-1 text-stone-600">{tx('Terjemahan otomatis isi materi memakai penerjemah bawaan Google Chrome versi desktop (138 atau lebih baru), berjalan di perangkatmu tanpa mengirim data. Di browser ini isi materi tetap berbahasa Indonesia; kamu bisa memakai fitur "Terjemahkan halaman" milik browser.')}</p>
      <button type="button" onClick={() => aturBahasa('id')} className="mt-2 text-xs font-bold text-aksen-700 underline">{tx('Kembali ke Bahasa Indonesia')}</button>
    </>;
  } else if (st.tahap === 'gagal') {
    isi = <>
      <div className="font-bold text-stone-900">{tx('Model terjemahan perlu diunduh')}</div>
      <p className="mt-1 text-stone-600">{tx('Chrome perlu izin untuk mengunduh model terjemahan Indonesia → English (sekali saja, lalu bekerja offline).')}</p>
      <button type="button" onClick={() => void siapkanPenerjemah(true)} className="mt-2 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-bold text-permukaan">{tx('Unduh model terjemahan')}</button>
    </>;
  } else if (st.tahap === 'mengunduh') {
    isi = <div className="flex items-center gap-2 font-semibold text-stone-800"><Loader2 className="size-4 animate-spin" />{tx('Mengunduh model terjemahan…')} {Math.round(st.progres * 100)}%</div>;
  } else if (st.antre > 0) {
    isi = <div className="flex items-center gap-2 font-semibold text-stone-800"><Loader2 className="size-4 animate-spin" />{tx('Menerjemahkan isi materi…')} <span className="angka text-stone-500">{st.antre}</span></div>;
  }
  // di luar bilah atas, karena efek blur di sana membuat posisi fixed ikut ke atas
  return createPortal(
    <AnimatePresence>
      {isi && !tutup && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} role="status"
          className="fixed bottom-4 left-4 right-4 z-40 flex sm:left-auto sm:max-w-sm gap-3 rounded-2xl border border-stone-200 bg-permukaan p-3.5 text-sm shadow-melayang">
          <Languages className="mt-0.5 size-4 shrink-0 text-aksen-600" />
          <div className="min-w-0 flex-1">{isi}</div>
          <button type="button" aria-label={tx('Tutup')} onClick={() => setTutup(true)} className="self-start rounded-md p-0.5 text-stone-400 hover:text-stone-700"><X className="size-4" /></button>
        </motion.div>
      )}
    </AnimatePresence>, document.body,
  );
}
