/** Isi belajar diambil per bagian dari server; bundle web hanya memuat judul. */
import { useQuery } from '@tanstack/react-query';
import { api, ApiError } from './api';
import { useSaya } from './hooks';
import { pelajaranGratis, soalGratis } from '../../shared/paket.ts';
import type { Tantangan } from '../../shared/kurikulum/index.ts';

export function useIsi<T>(jalur: string | null) {
  const q = useQuery({
    queryKey: ['isi', jalur], queryFn: () => api.get<T>('/isi/' + jalur), enabled: !!jalur, staleTime: Infinity, gcTime: 30 * 60_000,
    retry: (n, e) => !(e instanceof ApiError && e.status < 500) && n < 2,
  });
  return { data: q.data, galat: q.error, terkunci: q.error instanceof ApiError && q.error.status === 402, ulang: q.refetch };
}
/** Untuk ikon kunci di daftar. Penegakan yang sebenarnya ada di server. */
export function useAkses() {
  const penuh = useSaya().data?.akses !== false;
  return { penuh, soal: (c: Tantangan) => penuh || soalGratis(c), pelajaran: (id: string) => penuh || pelajaranGratis(id) };
}
