import { lazy, Suspense, useEffect } from 'react';
import { useLocation } from 'react-router';
import { useSaya } from './lib/hooks';
import { Logo } from './components/Logo';
import { buangSampul } from './lib/sampul';
import { useBahasa } from './lib/bahasa';
const Bongkar = lazy(() => import('./publik/Bongkar').then((m) => ({ default: m.Bongkar })));
const Dokumen = lazy(() => import('./publik/Dokumen').then((m) => ({ default: m.Dokumen })));
const AturUlang = lazy(() => import('./publik/AturUlang').then((m) => ({ default: m.AturUlang })));
const Sertifikat = lazy(() => import('./publik/Sertifikat').then((m) => ({ default: m.Sertifikat })));
const Kontak = lazy(() => import('./publik/Kontak').then((m) => ({ default: m.Kontak })));
const Invoice = lazy(() => import('./publik/Invoice').then((m) => ({ default: m.Invoice })));
const Paket = lazy(() => import('./publik/Paket').then((m) => ({ default: m.Paket })));
const muatDepan = () => import('./mendarat/Mendarat').then((m) => ({ default: m.Mendarat }));
const muatAplikasi = () => import('./Aplikasi').then((m) => ({ default: m.Aplikasi }));
const Mendarat = lazy(muatDepan);
const Aplikasi = lazy(muatAplikasi);
const Masuk = lazy(async () => {
  const [{ Masuk: Isi }, { LapisanBahasa }] = await Promise.all([import('./pages/Masuk'), import('./LapisanBahasa')]);
  return { default: (p: Parameters<typeof Isi>[0]) => <><LapisanBahasa /><Isi {...p} /></> };
});
// diunduh bersamaan dengan pemeriksaan sesi, tidak menunggu jawabannya
if (document.documentElement.hasAttribute('data-sampul')) void muatDepan().catch(() => {});
else { try { if (localStorage.getItem('tempa-sudah-masuk') === '1') void muatAplikasi().catch(() => {}); } catch { /* */ } }

export default function App() {
  useBahasa();
  const { data, isLoading } = useSaya();
  const lokasi = useLocation();
  const memuat = (
    <div className="grid min-h-dvh place-items-center">
      <Logo className="size-16" animate={{ rotate: [0, -14, 0], scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 1.1 }} />
    </div>
  );
  const kueri = new URLSearchParams(lokasi.search);
  const depan = Boolean(data) && !data?.pengguna && !data?.perluSetup && lokasi.pathname === '/' && !kueri.has('undangan') && !kueri.has('mulai');
  const sudahMasuk = data ? Boolean(data.pengguna) : null;
  useEffect(() => {
    if (sudahMasuk === null) return;
    try { if (sudahMasuk) localStorage.setItem('tempa-sudah-masuk', '1'); else localStorage.removeItem('tempa-sudah-masuk'); } catch { /* */ }
  }, [sudahMasuk]);
  useEffect(() => { if (!isLoading && !depan) buangSampul(); }, [isLoading, depan]);
  if (isLoading || !data) return memuat;
  const publik = lokasi.pathname.replace(/\/$/, '');
  const halaman = publik === '/bongkar' ? <Bongkar info={data} /> : publik === '/kontak' ? <Kontak info={data} /> : publik === '/paket/reguler' || publik === '/paket/pro' ? <Paket info={data} varian={publik.slice(7) as 'pro'} />
    : publik === '/paket/bulanan' || publik === '/paket/tahunan' ? <Paket info={data} varian="reguler" awal={publik === '/paket/tahunan' ? 12 : 1} />
    : publik.startsWith('/invoice/') ? <Invoice info={data} kode={publik.slice(9)} />
    : publik.startsWith('/sertifikat/') ? <Sertifikat info={data} kode={publik.slice(12)} /> : publik === '/atur-ulang' ? <AturUlang />
    : publik === '/syarat' || publik === '/privasi' || publik === '/refund' ? <Dokumen jenis={publik.slice(1) as 'syarat'} info={data} /> : null;
  if (halaman) return <Suspense fallback={memuat}>{halaman}</Suspense>;
  if (depan)
    return <Suspense fallback={memuat}><Mendarat info={data} /></Suspense>;
  if (!data.pengguna) return <Suspense fallback={memuat}><Masuk info={data} /></Suspense>;
  return <Suspense fallback={memuat}><Aplikasi pengguna={data.pengguna} /></Suspense>;
}
