import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';

/**
 * Posisi gulir per pindah halaman: navigasi baru (klik tautan/tombol) selalu mulai dari atas,
 * sedangkan tombol Kembali/Maju browser memulihkan posisi terakhir halaman itu.
 * Tanpa ini SPA mewarisi posisi gulir halaman sebelumnya (mis. selesai kuis di bawah →
 * daftar kursus ikut terbuka di paling bawah).
 */
export function useGulirRute() {
  const lokasi = useLocation();
  const jenis = useNavigationType();
  const posisi = useRef(new Map<string, number>());
  const kunciLama = useRef(lokasi.key);

  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }, []);

  useLayoutEffect(() => {
    const simpan = () => posisi.current.set(kunciLama.current, window.scrollY);
    window.addEventListener('scroll', simpan, { passive: true });
    return () => window.removeEventListener('scroll', simpan);
  }, []);

  useLayoutEffect(() => {
    kunciLama.current = lokasi.key;
    const y = jenis === 'POP' ? posisi.current.get(lokasi.key) ?? 0 : 0;
    window.scrollTo({ top: y, left: 0, behavior: 'instant' as ScrollBehavior });
    // konten lazy (chunk) bisa membuat halaman memendek/memanjang sesaat setelah render
    const id = requestAnimationFrame(() => window.scrollTo({ top: y, left: 0, behavior: 'instant' as ScrollBehavior }));
    return () => cancelAnimationFrame(id);
  }, [lokasi.pathname]); // eslint-disable-line react-hooks/exhaustive-deps
}
