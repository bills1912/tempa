/** Aplikasi setelah masuk. Dipisah dari App.tsx supaya halaman depan tidak ikut mengunduh katalog dan halaman-halamannya. */
import { lazy, Suspense, type ReactNode } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router';
import { Compass, Lock } from 'lucide-react';
import { useFitur } from './lib/hooks';
import { PenyediaBelajar, useBelajar } from './lib/belajar';
import { useUmpan } from './components/umpan';
import { PenyediaPerayaan } from './perayaan/Perayaan';
import { Tata } from './components/Tata';
import { Kosong, Tombol } from './components/ui';
import type { Pengguna } from './lib/types';
import { Beranda } from './pages/Beranda';
import { Peta } from './pages/Peta';
import { Penempatan } from './pages/Penempatan';
import { Skor } from './pages/Skor';
import { Pengingat } from './pages/Pengingat';
import { Panduan } from './pages/Panduan';
import { Logo } from './components/Logo';
import { tx, useBahasa } from './lib/bahasa';
import { LapisanBahasa } from './LapisanBahasa';
const Tantangan = lazy(() => import('./pages/Tantangan').then((m) => ({ default: m.Tantangan })));
const Pengaturan = lazy(() => import('./pages/Pengaturan').then((m) => ({ default: m.Pengaturan })));
const Tim = lazy(() => import('./pages/Tim').then((m) => ({ default: m.Tim })));
const Akademi = lazy(() => import('./pages/Akademi').then((m) => ({ default: m.Akademi })));
const Modul = lazy(() => import('./pages/Modul').then((m) => ({ default: m.Modul })));
const Pelajaran = lazy(() => import('./pages/Pelajaran').then((m) => ({ default: m.Pelajaran })));
const HalamanExplainer = lazy(() => import('./pages/Explainer').then((m) => ({ default: m.HalamanExplainer })));
const HalamanVisualizer = lazy(() => import('./pages/Explainer').then((m) => ({ default: m.HalamanVisualizer })));
const AlihEksplorasi = lazy(() => import('./pages/Explainer').then((m) => ({ default: m.AlihEksplorasi })));
const UjianSertifikat = lazy(() => import('./pages/UjianSertifikat').then((m) => ({ default: m.UjianSertifikat })));
const MenuSertifikat = lazy(() => import('./pages/Sertifikat').then((m) => ({ default: m.MenuSertifikat })));
const Langganan = lazy(() => import('./pages/Langganan').then((m) => ({ default: m.Langganan })));

export function Aplikasi({ pengguna }: { pengguna: Pengguna }) {
  const { beritahu } = useUmpan();
  return (
    <PenyediaBelajar idPengguna={pengguna.id} beritahu={(p) => beritahu('info', p)}>
      <LapisanBahasa />
      <Isi pengguna={pengguna} />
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
