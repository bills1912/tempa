/**
 * Status belajar global: progres (tersinkron ke server), sesi fokus, pelacak menit ngoding, dan pengingat.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { api } from './api';
import { bersihkan, gabungkan, progresKosong, rekomendasi, tanggal, type Progres } from '../../shared/progres.ts';
import { tx } from './bahasa';

type Ctx = {
  progres: Progres;
  siap: boolean;
  status: 'tersimpan' | 'menyimpan' | 'gagal';
  ubah: (fn: (p: Progres) => void) => void;
  ganti: (p: Progres) => void;
  fokus: {
    /** waktu mulai sesi (null = tidak ada sesi) */
    mulai: number | null;
    /** sedang dijeda karena tab/aplikasi lain sedang dibuka */
    dijeda: boolean;
    /** durasi fokus bersih (ms) pada waktu `kini`, jeda tidak dihitung */
    berjalan: (kini: number) => number;
    nyalakan: () => void;
    matikan: () => void;
  };
  tandaiAktif: () => void;
};
const BelajarCtx = createContext<Ctx>(null!);
export const useBelajar = () => useContext(BelajarCtx);

const kunciLokal = (id: number) => `tempa:progres:${id}`;

/** Sesi fokus disimpan lokal agar bertahan saat halaman dimuat ulang. */
type SesiFokus = { mulai: number; jedaTotal: number; jedaSejak: number | null };
const kunciFokus = (id: number) => `tempa:fokus:${id}`;
const bacaFokus = (id: number): SesiFokus | null => {
  try {
    const v = JSON.parse(localStorage.getItem(kunciFokus(id)) ?? 'null');
    return v && typeof v.mulai === 'number' && typeof v.jedaTotal === 'number' ? { mulai: v.mulai, jedaTotal: v.jedaTotal, jedaSejak: typeof v.jedaSejak === 'number' ? v.jedaSejak : null } : null;
  } catch { return null; }
};
const simpanFokus = (id: number, s: SesiFokus | null) => { try { if (s) localStorage.setItem(kunciFokus(id), JSON.stringify(s)); else localStorage.removeItem(kunciFokus(id)); } catch { /* */ } };
const menit = (ms: number) => Math.max(1, Math.round(ms / 60_000));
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
  const [sesi, setSesiState] = useState<SesiFokus | null>(() => bacaFokus(idPengguna));
  const sesiRef = useRef(sesi);
  const setSesi = useCallback((s: SesiFokus | null) => { sesiRef.current = s; setSesiState(s); simpanFokus(idPengguna, s); }, [idPengguna]);
  const mulaiFokus = sesi && !sesi.jedaSejak ? sesi.mulai : null; // untuk pelacak menit: hanya saat berjalan
  const berjalan = useCallback((kini: number) => {
    const s = sesiRef.current;
    if (!s) return 0;
    return Math.max(0, (s.jedaSejak ?? kini) - s.mulai - s.jedaTotal);
  }, []);
  const jeda = useCallback(() => {
    const s = sesiRef.current;
    if (s && !s.jedaSejak) setSesi({ ...s, jedaSejak: Date.now() });
  }, [setSesi]);
  const lanjutkan = useCallback(() => {
    const s = sesiRef.current;
    if (!s?.jedaSejak) return;
    const lama = Date.now() - s.jedaSejak;
    setSesi({ ...s, jedaTotal: s.jedaTotal + lama, jedaSejak: null });
    if (lama > 3000) beritahu(`Sesi fokus dilanjutkan (dijeda ${lama >= 60_000 ? menit(lama) + ' menit' : Math.round(lama / 1000) + ' detik'}).`);
  }, [setSesi, beritahu]);

  // Konfirmasi "niat keluar": kursor meninggalkan halaman ke arah bilah tab/alamat browser (desktop).
  // Browser tidak mengizinkan situs menahan perpindahan tab, jadi konfirmasi muncul SEBELUM kursor sampai di tab.
  const [tanyaPindah, setTanyaPindah] = useState(false);
  const izinPindah = useRef(0);
  useEffect(() => {
    const keluar = (e: MouseEvent) => {
      if (!sesiRef.current || sesiRef.current.jedaSejak || e.relatedTarget || e.clientY > 8) return;
      if (Date.now() < izinPindah.current) return;
      setTanyaPindah(true);
    };
    // memilih "pindah" lalu ternyata tetap di Tempa: lanjutkan lagi begitu kursor kembali ke halaman
    const masuk = () => { if (document.visibilityState === 'visible' && document.hasFocus()) lanjutkan(); };
    document.documentElement.addEventListener('mouseleave', keluar);
    document.documentElement.addEventListener('mouseenter', masuk);
    return () => { document.documentElement.removeEventListener('mouseleave', keluar); document.documentElement.removeEventListener('mouseenter', masuk); };
  }, [lanjutkan]);
  useEffect(() => { if (!sesi) setTanyaPindah(false); }, [sesi]);

  // Jeda otomatis saat pindah tab/aplikasi atau halaman ditutup; lanjut otomatis saat kembali.
  useEffect(() => {
    const cekTampil = () => {
      if (!sesiRef.current) return;
      const tampil = document.visibilityState === 'visible' && document.hasFocus();
      if (tampil) lanjutkan(); else jeda();
    };
    const blur = () => {
      // fokus berpindah ke iframe milik halaman ini (mis. sandbox R) bukan berarti pindah aplikasi
      window.setTimeout(() => { if (document.activeElement?.tagName === 'IFRAME' && document.visibilityState === 'visible') return; cekTampil(); }, 0);
    };
    const tinggal = (e: BeforeUnloadEvent) => {
      if (!sesiRef.current) return;
      jeda();
      // minta konfirmasi browser saat menutup/memuat ulang/meninggalkan Tempa di tengah sesi
      e.preventDefault();
      e.returnValue = '';
    };
    // Konfirmasi sebelum membuka tab/halaman lain dari dalam Tempa selama sesi fokus
    const klikTautan = (e: MouseEvent) => {
      if (!sesiRef.current || e.defaultPrevented) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      const tabBaru = a.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1;
      let luar = false;
      try { luar = new URL(a.href, location.href).origin !== location.origin; } catch { /* */ }
      if (!tabBaru && !luar) return;
      if (!window.confirm('Kamu sedang dalam sesi fokus.\n\nYakin ingin membuka tab/halaman lain? Waktu fokus akan dijeda selama kamu pergi dan lanjut otomatis saat kembali ke Tempa.')) {
        e.preventDefault(); e.stopPropagation();
      }
    };
    document.addEventListener('click', klikTautan, true);
    document.addEventListener('auxclick', klikTautan, true);
    document.addEventListener('visibilitychange', cekTampil);
    window.addEventListener('focus', cekTampil);
    window.addEventListener('blur', blur);
    window.addEventListener('pagehide', jeda);
    window.addEventListener('pageshow', cekTampil);
    window.addEventListener('beforeunload', tinggal);
    cekTampil(); // setelah muat ulang: sesi yang terjeda langsung dilanjutkan bila halaman tampil
    return () => {
      document.removeEventListener('click', klikTautan, true);
      document.removeEventListener('auxclick', klikTautan, true);
      document.removeEventListener('visibilitychange', cekTampil);
      window.removeEventListener('focus', cekTampil);
      window.removeEventListener('blur', blur);
      window.removeEventListener('pagehide', jeda);
      window.removeEventListener('pageshow', cekTampil);
      window.removeEventListener('beforeunload', tinggal);
    };
  }, [jeda, lanjutkan]);

  // Selesai otomatis saat target durasi tercapai
  useEffect(() => {
    if (!sesi || sesi.jedaSejak) return;
    const sisa = ref.current.pengingat.durasi * 60_000 - berjalan(Date.now());
    const id = window.setTimeout(() => {
      setSesi(null);
      beritahu(`Sesi fokus ${ref.current.pengingat.durasi} menit selesai. Kerja bagus! 🎉`);
      if ('Notification' in window && Notification.permission === 'granted') {
        try { new Notification(tx("Tempa — sesi fokus selesai"), { body: tx("Saatnya istirahat sejenak."), icon: '/img/icon-192.png', tag: 'tempa-fokus' }); } catch { /* */ }
      }
    }, Math.max(0, sisa));
    return () => clearTimeout(id);
  }, [sesi, berjalan, setSesi, beritahu, progres.pengingat.durasi]);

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
      const isi = `Sesi ${r.durasi} menit. ${lanjut ? 'Lanjut: ' + lanjut.title : tx("Jaga kebugaran skill.")}`;
      beritahu('Waktunya ngoding! ' + isi);
      if ('Notification' in window && Notification.permission === 'granted') {
        try { new Notification(tx("Tempa — waktunya ngoding"), { body: isi, icon: '/img/icon-192.png', tag: 'tempa' }); } catch { /* */ }
      }
    }, 20_000);
    return () => clearInterval(id);
  }, [beritahu]);

  useEffect(() => {
    const prm = new URLSearchParams(location.search);
    if (prm.get('mulai') === '1') { if (!sesiRef.current) setSesi({ mulai: Date.now(), jedaTotal: 0, jedaSejak: null }); history.replaceState(null, '', location.pathname); }
  }, []);

  return (
    <BelajarCtx.Provider value={{
      progres, siap, status, ubah, ganti, tandaiAktif,
      fokus: { mulai: sesi?.mulai ?? null, dijeda: Boolean(sesi?.jedaSejak), berjalan, nyalakan: () => setSesi({ mulai: Date.now(), jedaTotal: 0, jedaSejak: null }), matikan: () => setSesi(null) },
    }}>
      {children}
      {tanyaPindah && sesi && (
        <div className="fixed inset-0 z-[90] grid place-items-start justify-center bg-black/35 px-4 pt-24 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-labelledby="judul-pindah">
          <div className="w-full max-w-md rounded-3xl bg-permukaan p-6 shadow-2xl ring-1 ring-stone-200">
            <div className="text-xs font-bold uppercase tracking-wider text-aksen-600">{tx("Sesi fokus berjalan")}</div>
            <h2 id="judul-pindah" className="mt-1 text-xl font-extrabold text-stone-900">{tx("Yakin ingin pindah tab?")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">{tx("Kamu sedang dalam sesi fokus. Kalau pindah tab atau aplikasi, waktu fokus akan")}{" "}<b>{tx("dijeda")}</b>{" "}{tx("dan otomatis lanjut saat kamu kembali ke Tempa.")}</p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button autoFocus onClick={() => setTanyaPindah(false)} className="rounded-xl bg-gradient-to-b from-aksen-500 to-aksen-600 px-4 py-2.5 text-sm font-bold text-white shadow-aksen">{tx("Tetap fokus")}</button>
              <button onClick={() => { izinPindah.current = Date.now() + 60_000; setTanyaPindah(false); jeda(); }} className="rounded-xl border border-stone-200 bg-permukaan px-4 py-2.5 text-sm font-bold text-stone-600 hover:bg-stone-50">{tx("Ya, pindah (jeda sesi)")}</button>
            </div>
          </div>
        </div>
      )}
    </BelajarCtx.Provider>
  );
}
