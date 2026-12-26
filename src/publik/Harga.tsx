import { Link } from 'react-router';
import { pilih, useBahasa } from '../lib/bahasa';
import type { InfoSaya } from '../lib/types';
import { rupiah, type KodePaket } from '../../shared/paket.ts';
import { Tunggu } from './Tunggu';
import './publik.css';

export function Harga({ info }: { info: InfoSaya }) {
  useBahasa();
  const j = info.jual;
  if (!j || j.mode === 'tutup') return null;
  const buka = j.mode === 'buka';
  const hemat = Math.round((1 - j.harga.tahunan / (j.harga.bulanan * 12)) * 100);
  const PRO = [pilih('Semua modul Python, dari Pemula sampai Industri', 'Every Python module, Beginner to Industry'), pilih('Semua tantangan bertier dan bab cerita', 'All tiered challenges and story chapters'), pilih('Akademi: graph database dan RF-DETR', 'Academy: graph databases and RF-DETR'), pilih('30 soal Bongkar Kode AI', '30 Break the AI Code problems'), pilih('Ujian Python & Data dengan sertifikat yang bisa diperiksa', 'Python & Data exam with a verifiable certificate'), pilih('Modul Rust sebagai bonus', 'Rust modules as a bonus')];
  const aksi = (paket: KodePaket, label: string) => (buka ? <Link className="tmb tmb-biru" to={`/paket/${paket}`}>{label}</Link> : <a className="tmb" href="#tunggu">{pilih('Ikut daftar tunggu', 'Join the waitlist')}</a>);
  return (
    <>
      <ul className="harga">
        <li className="panel">
          <h3>{pilih('Gratis', 'Free')}</h3>
          <p className="harga-angka">Rp0</p><p>{pilih('tanpa batas waktu', 'no time limit')}</p>
          <ul><li>{pilih('Modul pertama Python dan Rust', 'The first Python and Rust modules')}</li><li>{pilih('Bab pertama di setiap cerita', 'The first chapter of every story')}</li><li>{pilih('Semua tantangan Tier 1', 'Every Tier 1 challenge')}</li><li>{pilih('10 soal Bongkar Kode AI', '10 Break the AI Code problems')}</li></ul>
          <Link className="tmb" to="/bongkar">{pilih('Coba tanpa akun', 'Try without an account')}</Link>
        </li>
        <li className="panel">
          <h3>{pilih('Pro bulanan', 'Pro monthly')}</h3>
          <p className="harga-angka">{rupiah(j.harga.bulanan)}</p><p>{pilih('untuk 30 hari', 'for 30 days')}</p>
          <ul>{PRO.map((x) => <li key={x}>{x}</li>)}</ul>{aksi('bulanan', pilih('Pilih bulanan', 'Choose monthly'))}
        </li>
        <li className="panel harga-utama">
          <h3>{pilih('Pro tahunan', 'Pro yearly')}</h3>
          <p className="harga-angka">{rupiah(j.harga.tahunan)}</p><p>{pilih('untuk 365 hari', 'for 365 days')}{hemat > 0 && pilih(`, hemat ${hemat}% dibanding 12 kali bulanan`, `, ${hemat}% less than 12 monthly payments`)}</p>
          <ul>{PRO.map((x) => <li key={x}>{x}</li>)}</ul>{aksi('tahunan', pilih('Pilih tahunan', 'Choose yearly'))}
        </li>
      </ul>
      <p style={{ marginTop: 18 }}>{pilih('Tidak ada perpanjangan otomatis. Uang kembali penuh dalam 7 hari sejak pembayaran pertama. ', 'No automatic renewal. Full refund within 7 days of your first payment. ')}<Link to="/refund" style={{ textDecoration: 'underline' }}>{pilih('Baca kebijakan refund', 'Read the refund policy')}</Link>.{' '}<Link to="/kontak" style={{ textDecoration: 'underline' }}>{pilih('Ada pertanyaan? Hubungi kami', 'Questions? Contact us')}</Link>.{!buka && pilih(' Harga di atas adalah rencana harga perkenalan dan bisa berubah sebelum dibuka.', ' The prices above are the planned introductory prices and may change before launch.')}</p>
      {!buka && <div id="tunggu"><Tunggu asal="depan" turnstile={info.turnstile} /></div>}
    </>
  );
}
