/** Isi belajar diambil per bagian dari server; bundle web hanya memuat judul. */
import { useQuery } from '@tanstack/react-query';
import { api, ApiError } from './api';
import { useSaya } from './hooks';
import { tambahEnglish } from './terjemahKonten';
import { butuhPelajaran, butuhSoal, butuhVisualizer, type Varian } from '../../shared/paket.ts';
import type { Tantangan } from '../../shared/kurikulum/index.ts';

export function useIsi<T>(jalur: string | null) {
  const q = useQuery({
    queryKey: ['isi', jalur], queryFn: async () => {
      const r = await api.get<T & { en?: Record<string, string>; enLengkap?: boolean; isi?: T }>('/isi/' + jalur);
      if (r.en) tambahEnglish(r.en);
      return (r.isi ?? r) as T & { enLengkap?: boolean };
    }, enabled: !!jalur, staleTime: Infinity, gcTime: 30 * 60_000,
    retry: (n, e) => !(e instanceof ApiError && e.status < 500) && n < 2,
  });
  const terkunci = q.error instanceof ApiError && q.error.status === 402;
  return { data: q.data, galat: q.error, terkunci, butuh: (terkunci && /paket Pro/.test(q.error!.message) ? 'pro' : 'reguler') as Varian, ulang: q.refetch };
}
/** Untuk ikon kunci di daftar. Penegakan yang sebenarnya ada di server. */
export function useAkses() {
  const tingkat = useSaya().data?.tingkat ?? 2;
  return { penuh: tingkat >= 2, soal: (c: Tantangan) => tingkat >= butuhSoal(c), pelajaran: (id: string) => tingkat >= butuhPelajaran(id), visualizer: (k: string) => tingkat >= butuhVisualizer(k) };
}
