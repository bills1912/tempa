import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { api } from './api';
import type { InfoSaya } from './types';

export const useSaya = () => useQuery({ queryKey: ['saya'], queryFn: () => api.get<InfoSaya>('/auth/saya'), staleTime: 60_000, refetchOnReconnect: false });
/** fitur(kode) → false bila fitur itu dimatikan dari Master Admin untuk akun ini */
export function useFitur() {
  const mati = useSaya().data?.fiturNonaktif ?? [];
  return (kode?: string) => !kode || !mati.includes(kode);
}

/** Nilai yang ikut berubah tiap detik (untuk jam / timer). */
export function useDetik(aktif = true) {
  const [t, setT] = useState(Date.now());
  useEffect(() => {
    if (!aktif) return;
    const id = setInterval(() => setT(Date.now()), 1000);
    return () => clearInterval(id);
  }, [aktif]);
  return t;
}

export function useSimpanLokal<T>(kunci: string, awal: T) {
  const [v, setV] = useState<T>(() => { try { const s = localStorage.getItem(kunci); return s ? (JSON.parse(s) as T) : awal; } catch { return awal; } });
  useEffect(() => { try { localStorage.setItem(kunci, JSON.stringify(v)); } catch { /* */ } }, [kunci, v]);
  return [v, setV] as const;
}
