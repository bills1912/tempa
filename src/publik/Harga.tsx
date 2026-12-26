import { useState } from 'react';
import { Link } from 'react-router';
import { pilih, useBahasa } from '../lib/bahasa';
import { isiVarian } from '../lib/isiPaket';
import type { InfoSaya } from '../lib/types';
import { NAMA_VARIAN, PAKET, VARIAN, rupiah, type Periode } from '../../shared/paket.ts';
import { TabPeriode } from './TabPeriode';
import { Tunggu } from './Tunggu';
import './publik.css';

export function Harga({ info }: { info: InfoSaya }) {
  useBahasa();
  const [bulan, setBulan] = useState<Periode>(1);
  const j = info.jual;
  if (!j || j.mode === 'tutup') return null;
  const buka = j.mode === 'buka';
  return (
    <>
      <TabPeriode nilai={bulan} ubah={setBulan} harga={j.harga} />
      <ul className="harga">
        <li className="panel">
          <h3>{pilih('Gratis', 'Free')}</h3>
          <p className="harga-angka">Rp0</p><p>{pilih('tanpa batas waktu', 'no time limit')}</p>
          <ul><li>{pilih('Modul pertama Python dan Rust', 'The first Python and Rust modules')}</li><li>{pilih('Bab pertama di setiap cerita', 'The first chapter of every story')}</li><li>{pilih('Semua tantangan Tier 1', 'Every Tier 1 challenge')}</li><li>{pilih('10 soal Bongkar Kode AI', '10 Break the AI Code problems')}</li></ul>
          <Link className="tmb" to="/bongkar">{pilih('Coba tanpa akun', 'Try without an account')}</Link>
        </li>
        {VARIAN.map((v) => {
          const kode = `${v}-${bulan}` as const, nama = pilih(...NAMA_VARIAN[v]);
          return (
            <li key={v} className={v === 'pro' ? 'panel harga-utama' : 'panel'}>
              <h3>{nama}</h3>
              <p className="harga-angka">{rupiah(j.harga[kode])}</p>
              <p>{pilih(`untuk ${PAKET[kode].hari} hari`, `for ${PAKET[kode].hari} days`)}{bulan > 1 && pilih(`, setara ${rupiah(Math.round(j.harga[kode] / bulan))} per bulan`, `, about ${rupiah(Math.round(j.harga[kode] / bulan))} a month`)}</p>
              <ul>{isiVarian(v).map(([x]) => <li key={x}>{x}</li>)}</ul>
              {buka ? <Link className="tmb tmb-biru" to={`/paket/${v}?bulan=${bulan}`}>{pilih(`Pilih ${nama}`, `Choose ${nama}`)}</Link> : <a className="tmb" href="#tunggu">{pilih('Ikut daftar tunggu', 'Join the waitlist')}</a>}
            </li>
          );
        })}
      </ul>
      <p style={{ marginTop: 18 }}>{pilih('Tidak ada perpanjangan otomatis. Uang kembali penuh dalam 7 hari sejak pembayaran pertama. ', 'No automatic renewal. Full refund within 7 days of your first payment. ')}<Link to="/refund" style={{ textDecoration: 'underline' }}>{pilih('Baca kebijakan refund', 'Read the refund policy')}</Link>.{' '}<Link to="/kontak" style={{ textDecoration: 'underline' }}>{pilih('Ada pertanyaan? Hubungi kami', 'Questions? Contact us')}</Link>.{!buka && pilih(' Harga di atas adalah rencana harga perkenalan dan bisa berubah sebelum dibuka.', ' The prices above are the planned introductory prices and may change before launch.')}</p>
      {!buka && <div id="tunggu"><Tunggu asal="depan" turnstile={info.turnstile} /></div>}
    </>
  );
}
