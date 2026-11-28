/**
 * Status belajar global: progres (tersinkron ke server), sesi fokus, pelacak menit ngoding, dan pengingat.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { api } from './api';
import { bersihkan, gabungkan, progresKosong, rekomendasi, tanggal, type Progres } from '../../shared/progres.ts';

type Ctx = {
  progres: Progres;
  siap: boolean;
  status: 'tersimpan' | 'menyimpan' | 'gagal';
  ubah: (fn: (p: Progres) => void) => void;
  ganti: (p: Progres) => void;
  fokus: { mulai: number | null; nyalakan: () => void; matikan: () => void };
  tandaiAktif: () => void;
};
const BelajarCtx = createContext<Ctx>(null!);
export const useBelajar = () => useContext(BelajarCtx);

const kunciLokal = (id: number) => `tempa:progres:${id}`;
const bacaLokal = (id: number) => { try { return bersihkan(JSON.parse(localStorage.getItem(kunciLokal(id)) ?? 'null')); } catch { return progresKosong(); } };
const simpanLokal = (id: number, p: Progres) => { try { localStorage.setItem(kunciLokal(id), JSON.stringify(p)); } catch { /* penuh */ } };

export function PenyediaBelajar({ idPengguna, children, beritahu }: { idPengguna: number; children: ReactNode; beritahu: (pesan: string) => void }) {
  const [progres, setProgres] = useState<Progres>(() => bacaLokal(idPengguna));
  const [siap, setSiap] = useState(false);
  const [status, setStatus] = useState<Ctx['status']>('tersimpan');
  const ref = useRef(progres);
  ref.current = progres;
  const timer = useRef<number>(0);
  const sibuk = useRef(false);
  const ulang = useRef(false);

  const kirim = useCallback(async () => {
    if (sibuk.current) { ulang.current = true; return; }
    sibuk.current = true;
    setStatus('menyimpan');
    try { await api.put('/progres', { progres: ref.current }); setStatus('tersimpan'); }
    catch { setStatus('gagal'); }
    finally {
      sibuk.current = false;
      if (ulang.current) { ulang.current = false; void kirim(); }
    }
  }, []);
  const jadwalkan = useCallback(() => { clearTimeout(timer.current); timer.current = window.setTimeout(kirim, 1200); }, [kirim]);

  // Muat dari server, gabungkan dengan salinan lokal (bila sempat offline)
  useEffect(() => {
    let batal = false;
    api.get<{ progres: unknown }>('/progres').then((d) => {
      if (batal) return;
      const g = gabungkan(bacaLokal(idPengguna), bersihkan(d.progres));
      setProgres(g); simpanLokal(idPengguna, g); setSiap(true);
      ref.current = g; jadwalkan();
    }).catch(() => setSiap(true));
    return () => { batal = true; };
  }, [idPengguna, jadwalkan]);

  const ubah = useCallback((fn: (p: Progres) => void) => {
    const salin = structuredClone(ref.current);
    fn(salin);
    salin.diubah = Date.now();
    ref.current = salin;
    setProgres(salin);
    simpanLokal(idPengguna, salin);
    jadwalkan();
  }, [idPengguna, jadwalkan]);
  const ganti = useCallback((p: Progres) => ubah((x) => Object.assign(x, p)), [ubah]);

  /* ---------- Sesi fokus & pelacak menit ---------- */
  const [mulaiFokus, setMulaiFokus] = useState<number | null>(null);
  const aktifTerakhir = useRef(0);
  const tandaiAktif = useCallback(() => { aktifTerakhir.current = Date.now(); }, []);
  useEffect(() => {
    const id = window.setInterval(() => {
      const ngoding = document.visibilityState === 'visible' && Date.now() - aktifTerakhir.current < 120_000;
      if (mulaiFokus || ngoding) ubah((p) => { const d = tanggal(); p.hari[d] = Math.min(1440, (p.hari[d] ?? 0) + 1); });
    }, 60_000);
    return () => clearInterval(id);
  }, [mulaiFokus, ubah]);

  /* ---------- Pengingat (selama tab terbuka) ---------- */
  useEffect(() => {
    const id = window.setInterval(() => {
      const r = ref.current.pengingat;
      if (!r.aktif) return;
      const kini = new Date();
      const jm = `${String(kini.getHours()).padStart(2, '0')}:${String(kini.getMinutes()).padStart(2, '0')}`;
      if (!r.hari.includes(kini.getDay()) || jm !== r.jam) return;
      try { if (localStorage.getItem('tempa:pengingat') === tanggal()) return; localStorage.setItem('tempa:pengingat', tanggal()); } catch { /* */ }
      const lanjut = rekomendasi(ref.current, 1)[0];
      const isi = `Sesi ${r.durasi} menit. ${lanjut ? 'Lanjut: ' + lanjut.title : 'Jaga kebugaran skill.'}`;
      beritahu('Waktunya ngoding! ' + isi);
      if ('Notification' in window && Notification.permission === 'granted') {
        try { new Notification('Tempa — waktunya ngoding', { body: isi, icon: '/img/icon-192.png', tag: 'tempa' }); } catch { /* */ }
      }
    }, 20_000);
    return () => clearInterval(id);
  }, [beritahu]);

  useEffect(() => {
    const prm = new URLSearchParams(location.search);
    if (prm.get('mulai') === '1') { setMulaiFokus(Date.now()); history.replaceState(null, '', location.pathname); }
  }, []);

  return (
    <BelajarCtx.Provider value={{
      progres, siap, status, ubah, ganti, tandaiAktif,
      fokus: { mulai: mulaiFokus, nyalakan: () => setMulaiFokus(Date.now()), matikan: () => setMulaiFokus(null) },
    }}>
      {children}
    </BelajarCtx.Provider>
  );
}
