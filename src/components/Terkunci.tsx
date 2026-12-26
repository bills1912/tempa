import { Link } from 'react-router';
import { CloudOff, Loader2, Lock } from 'lucide-react';
import { pilih, useBahasa } from '../lib/bahasa';
import { useJejak } from '../lib/jejak';
import { Tombol } from './ui';
import { NAMA_VARIAN, type Varian } from '../../shared/paket.ts';

export function Terkunci({ butuh }: { butuh: Varian }) {
  useBahasa(); useJejak('terkunci');
  const nama = pilih(...NAMA_VARIAN[butuh]);
  return (
    <div translate="no" className="kartu mx-auto flex max-w-xl flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-aksen-50 text-aksen-600"><Lock className="size-6" /></span>
      <h2 className="text-xl font-extrabold text-stone-900">{pilih(`Bagian ini termasuk paket ${nama}`, `This part is in the ${nama} plan`)}</h2>
      <p className="text-sm text-stone-600">{butuh === 'reguler' ? pilih('Modul pertama, bab pertama tiap cerita, dan semua tantangan Tier 1 tetap gratis.', 'The first module, the first chapter of each story, and every Tier 1 challenge stay free.') : pilih('Pro membuka semua isi Reguler, ditambah Tier 4 dan 5, Akademi, semua visualizer, dan ujian akhir. Sisa hari Regulermu tidak hangus bila pindah ke Pro.', 'Pro opens everything in Regular, plus Tiers 4 and 5, the Academy, every visualizer, and the final exams. Your remaining Regular days are kept if you move to Pro.')}</p>
      <Link to={`/langganan?paket=${butuh}-1`}><Tombol>{pilih(`Lihat paket ${nama}`, `See the ${nama} plan`)}</Tombol></Link>
    </div>
  );
}
export function MemuatIsi({ galat, ulang }: { galat?: Error | null; ulang: () => void }) {
  useBahasa();
  return (
    <div translate="no" className="grid min-h-64 place-items-center text-center text-sm text-stone-600" role="status">
      {galat ? <div className="space-y-3"><CloudOff className="mx-auto size-6" /><p>{pilih('Isinya belum bisa dimuat. Periksa koneksimu.', 'The content could not load. Check your connection.')}</p><Tombol varian="kedua" onClick={ulang}>{pilih('Coba lagi', 'Try again')}</Tombol></div>
        : <Loader2 className="size-6 animate-spin text-aksen-500" aria-label={pilih('Memuat', 'Loading')} />}
    </div>
  );
}
