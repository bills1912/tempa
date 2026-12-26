/** Kerangka halaman publik (Bongkar Kode AI, dokumen, atur ulang sandi) bergaya sama dengan halaman depan. */
import '@fontsource/jersey-15';
import '@fontsource-variable/google-sans';
import '@fontsource-variable/google-sans-code';
import '../mendarat/mendarat.css';
import './publik.css';
import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router';
import { aturBahasa, pilih, useBahasa } from '../lib/bahasa';
import type { InfoSaya } from '../lib/types';
import { Logo } from '../components/Logo';
import { Kredit } from '../components/Kredit';

export function TautanDokumen() {
  useBahasa();
  return (
    <nav className="dok-tautan" aria-label={pilih('Dokumen', 'Documents')}>
      <Link to="/bongkar">{pilih('Bongkar Kode AI', 'Break the AI Code')}</Link>
      <Link to="/syarat">{pilih('Syarat layanan', 'Terms')}</Link>
      <Link to="/privasi">{pilih('Privasi', 'Privacy')}</Link>
      <Link to="/refund">Refund</Link>
      <Link to="/kontak">{pilih('Kontak', 'Contact')}</Link>
    </nav>
  );
}

export function Publik({ info, judul, children }: { info?: InfoSaya; judul: string; children: ReactNode }) {
  const bahasa = useBahasa();
  useEffect(() => { const t = document.title; document.title = `${judul} · Tempa`; return () => { document.title = t; }; }, [judul]);
  return (
    <div className="mendarat publik" translate="no" data-gerak="mati">
      <a className="lompat" href="#isi">{pilih('Lewati ke isi', 'Skip to content')}</a>
      <header className="atas">
        <Link to="/" className="atas-merek" aria-label="Tempa"><Logo className="atas-logo" /><span>Tempa</span></Link>
        <span />
        <div className="atas-alat">
          <button type="button" className="kotak" onClick={() => aturBahasa(bahasa === 'id' ? 'en' : 'id')} aria-label={bahasa === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'}>{bahasa === 'id' ? 'EN' : 'ID'}</button>
          <Link className="tmb tmb-kecil" to={info?.pengguna ? '/' : '/masuk'}>{info?.pengguna ? pilih('Ke aplikasi', 'Open the app') : pilih('Masuk', 'Sign in')}</Link>
        </div>
      </header>
      <main id="isi" className="publik-isi">{children}</main>
      <footer className="publik-kaki"><TautanDokumen /><Kredit /></footer>
    </div>
  );
}
