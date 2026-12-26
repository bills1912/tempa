/** Hitungan anonim tahap penjualan, paling banyak sekali per tab. */
import { useEffect } from 'react';
import { api } from './api';

export function useJejak(nama: 'depan' | 'paket' | 'terkunci' | 'langganan', hitung = true) {
  useEffect(() => {
    if (!hitung) return;
    try { if (sessionStorage.getItem(`jejak:${nama}`)) return; sessionStorage.setItem(`jejak:${nama}`, '1'); } catch { return; }
    void api.post('/publik/jejak', { nama }).catch(() => {});
  }, [nama, hitung]);
}
