import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router';
import { Compass, Lock } from 'lucide-react';
import { useFitur, useSaya } from './lib/hooks';
import { PenyediaBelajar, useBelajar } from './lib/belajar';
import { useUmpan } from './components/umpan';
import { PenyediaPerayaan } from './perayaan/Perayaan';
import { Tata } from './components/Tata';
import { Kosong, Tombol } from './components/ui';
import type { Pengguna } from './lib/types';
import { Masuk } from './pages/Masuk';
import { Beranda } from './pages/Beranda';
import { Peta } from './pages/Peta';
import { Logo } from './components/Logo';
import { buangSampul } from './lib/sampul';
const Tantangan = lazy(() => import('./pages/Tantangan').then((m) => ({ default: m.Tantangan })));
import { Penempatan } from './pages/Penempatan';
import { Skor } from './pages/Skor';
import { Pengingat } from './pages/Pengingat';
const Pengaturan = lazy(() => import('./pages/Pengaturan').then((m) => ({ default: m.Pengaturan })));
const Tim = lazy(() => import('./pages/Tim').then((m) => ({ default: m.Tim })));
import { Panduan } from './pages/Panduan';
import { tx, useBahasa } from './lib/bahasa';
import { terapkanBahasaDom, segarkanDom } from './lib/terjemahDom';
import { useStatusTerjemah } from './lib/terjemahKonten';
const Akademi = lazy(() => import('./pages/Akademi').then((m) => ({ default: m.Akademi })));
const Modul = lazy(() => import('./pages/Modul').then((m) => ({ default: m.Modul })));
const Pelajaran = lazy(() => import('./pages/Pelajaran').then((m) => ({ default: m.Pelajaran })));
const HalamanExplainer = lazy(() => import('./pages/Explainer').then((m) => ({ default: m.HalamanExplainer })));
const HalamanVisualizer = lazy(() => import('./pages/Explainer').then((m) => ({ default: m.HalamanVisualizer })));
const AlihEksplorasi = lazy(() => import('./pages/Explainer').then((m) => ({ default: m.AlihEksplorasi })));

const Bongkar = lazy(() => import('./publik/Bongkar').then((m) => ({ default: m.Bongkar })));
const Dokumen = lazy(() => import('./publik/Dokumen').then((m) => ({ default: m.Dokumen })));
const AturUlang = lazy(() => import('./publik/AturUlang').then((m) => ({ default: m.AturUlang })));
const UjianSertifikat = lazy(() => import('./pages/UjianSertifikat').then((m) => ({ default: m.UjianSertifikat })));
const Sertifikat = lazy(() => import('./publik/Sertifikat').then((m) => ({ default: m.Sertifikat })));
const Kontak = lazy(() => import('./publik/Kontak').then((m) => ({ default: m.Kontak })));
const Invoice = lazy(() => import('./publik/Invoice').then((m) => ({ default: m.Invoice })));
const Paket = lazy(() => import('./publik/Paket').then((m) => ({ default: m.Paket })));
const MenuSertifikat = lazy(() => import('./pages/Sertifikat').then((m) => ({ default: m.MenuSertifikat })));
const Langganan = lazy(() => import('./pages/Langganan').then((m) => ({ default: m.Langganan })));
const Mendarat = lazy(() => import('./mendarat/Mendarat').then((m) => ({ default: m.Mendarat })));

function LapisanBahasa() {
  const bahasa = useBahasa();
  const tahap = useStatusTerjemah().tahap;
  useEffect(() => { terapkanBahasaDom(bahasa); }, [bahasa]);
  useEffect(() => { if (tahap === 'siap') segarkanDom(); }, [tahap]);
  return null;
}

export default function App() {
  useBahasa();
  const { data, isLoading } = useSaya();
  const { beritahu } = useUmpan();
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
  if (!data.pengguna) return <><LapisanBahasa /><Masuk info={data} /></>;
  return (
    <PenyediaBelajar idPengguna={data.pengguna.id} beritahu={(p) => beritahu('info', p)}>
      <LapisanBahasa />
      <Isi pengguna={data.pengguna} />
    </PenyediaBelajar>
  );
}

/** Halaman fitur yang dimatikan dari Master Admin → pesan, bukan halaman kosong/galat */
function Fitur({ kode, children }: { kode: string; children: ReactNode }) {
  const aktif = useFitur();
  if (aktif(kode)) return <>{children}</>;
  return <Kosong ikon={<Lock className="size-7" />} judul={tx("Fitur ini sedang dinonaktifkan")} teks={tx("Pengelola aplikasi menonaktifkan fitur ini untuk akun Anda. Hubungi admin bila Anda memerlukannya.")}
    aksi={<Link to="/"><Tombol>{tx("Kembali ke Beranda")}</Tombol></Link>} />;
}

function Isi({ pengguna }: { pengguna: Pengguna }) {
  useBahasa();
  const { progres } = useBelajar();
  return (
    <PenyediaPerayaan pengaturan={progres.perayaan}>
      <Tata pengguna={pengguna}>
        <Suspense fallback={<div className="grid h-64 place-items-center"><Logo className="size-10" animate={{ rotate: [0, -14, 0] }} transition={{ repeat: Infinity, duration: 0.9 }} /></div>}>
        <Routes>
          <Route path="/" element={<Beranda pengguna={pengguna} />} />
          <Route path="/masuk" element={<Navigate to="/" replace />} />
          <Route path="/daftar" element={<Navigate to="/" replace />} />
          <Route path="/peta" element={<Fitur kode="peta"><Peta /></Fitur>} />
          <Route path="/tantangan/:id" element={<Fitur kode="peta"><Tantangan /></Fitur>} />
          <Route path="/modul" element={<Fitur kode="modul"><Modul /></Fitur>} />
          <Route path="/modul/:id" element={<Fitur kode="modul"><Tantangan /></Fitur>} />
          <Route path="/akademi" element={<Fitur kode="akademi"><Akademi /></Fitur>} />
          <Route path="/akademi/:id" element={<Fitur kode="akademi"><Pelajaran /></Fitur>} />
          <Route path="/visualizer" element={<Fitur kode="visualizer"><HalamanVisualizer /></Fitur>} />
          <Route path="/visualizer/:model" element={<Fitur kode="visualizer"><HalamanExplainer /></Fitur>} />
          <Route path="/eksplorasi/:model" element={<AlihEksplorasi />} />
          <Route path="/penempatan" element={<Fitur kode="penempatan"><Penempatan /></Fitur>} />
          <Route path="/skor" element={<Fitur kode="skor"><Skor /></Fitur>} />
          <Route path="/pengingat" element={<Fitur kode="pengingat"><Pengingat /></Fitur>} />
          <Route path="/pengaturan" element={<Pengaturan pengguna={pengguna} />} />
          {pengguna.peran !== 'pelajar' && <Route path="/tim" element={<Fitur kode="tim"><Tim /></Fitur>} />}
          <Route path="/ujian" element={<Navigate to="/modul" replace />} />
          <Route path="/ujian/:bahasa" element={<UjianSertifikat />} />
          <Route path="/sertifikat" element={<MenuSertifikat />} />
          <Route path="/langganan" element={<Langganan />} />
          <Route path="/panduan" element={<Panduan />} />
          <Route path="*" element={<Kosong ikon={<Compass className="size-7" />} judul={tx("Halaman tidak ditemukan")} aksi={<Link to="/"><Tombol>{tx("Kembali ke Beranda")}</Tombol></Link>} />} />
        </Routes>
        </Suspense>
      </Tata>
    </PenyediaPerayaan>
  );
}
