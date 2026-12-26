/** Halaman produk tiap varian: isi, harga per lama langganan, cara menerima, dan tombol pesan. */
import { Link, useSearchParams } from 'react-router';
import { pilih, useBahasa } from '../lib/bahasa';
import { isiVarian } from '../lib/isiPaket';
import type { InfoSaya } from '../lib/types';
import { NAMA_VARIAN, PAKET, USAHA, hematPersen, rupiah, type Periode, type Varian } from '../../shared/paket.ts';
import { useJejak } from '../lib/jejak';
import { TombolKontak } from './Kontak';
import { Publik } from './Publik';
import { TabPeriode } from './TabPeriode';
import { Tunggu } from './Tunggu';

export function Paket({ info, varian, awal = 1 }: { info: InfoSaya; varian: Varian; awal?: Periode }) {
  useBahasa(); useJejak('paket', info.pengguna?.peran !== 'admin');
  const [kueri, setKueri] = useSearchParams();
  const minta = Number(kueri.get('bulan')), bulan: Periode = minta === 1 || minta === 6 || minta === 12 ? minta : awal;
  const j = info.jual, kode = `${varian}-${bulan}` as const, nama = `Tempa ${pilih(...NAMA_VARIAN[varian])}`, lain: Varian = varian === 'pro' ? 'reguler' : 'pro', namaLain = pilih(...NAMA_VARIAN[lain]);
  const harga = j?.harga ?? (Object.fromEntries(Object.entries(PAKET).map(([k, x]) => [k, x.harga])) as NonNullable<typeof j>['harga']), { hari } = PAKET[kode], hemat = hematPersen(harga, varian, bulan);
  return (
    <Publik info={info} judul={nama}>
      <div className="produk">
        <section>
          <h1>{nama}</h1>
          <p>{varian === 'reguler' ? pilih('Belajar dari nol sampai bisa menulis dan memeriksa kode sendiri, lengkap dengan visualizer model deteksi objek.', 'Learn from zero until you can write and check code yourself, with object detection visualizers included.') : pilih('Semua isi Tempa, untuk kamu yang mengejar standar kerja industri dan ingin membuktikannya lewat ujian.', 'Everything in Tempa, for people aiming at industry standards who want to prove it with an exam.')}</p>
          <h2>{pilih('Yang kamu dapat', 'What you get')}</h2>
          <ul>{isiVarian(varian).map(([a, b]) => <li key={a}><b>{a}.</b> {b}</li>)}</ul>
          <p><Link className="produk-lain" to={`/paket/${lain}?bulan=${bulan}`}>{pilih(`Bandingkan dengan ${namaLain}, ${rupiah(harga[`${lain}-${bulan}`])}`, `Compare with ${namaLain}, ${rupiah(harga[`${lain}-${bulan}`])}`)}</Link></p>
        </section>
        <aside className="panel">
          <TabPeriode nilai={bulan} ubah={(b) => setKueri({ bulan: String(b) }, { replace: true })} harga={harga} />
          <p className="harga-angka">{rupiah(harga[kode])}</p>
          <p>{pilih(`Sekali bayar untuk ${hari} hari.`, `One payment for ${hari} days.`)}{hemat > 0 && pilih(` Hemat ${hemat}% dibanding membayar bulanan ${bulan} kali.`, ` ${hemat}% less than paying monthly ${bulan} times.`)} {pilih('Tidak diperpanjang otomatis.', 'It does not renew automatically.')}</p>
          {j?.mode === 'buka' ? <Link className="tmb tmb-biru" to={`/langganan?paket=${kode}`}>{pilih('Pesan sekarang', 'Order now')}</Link> : <p><b>{pilih('Penjualan belum dibuka.', 'Sales are not open yet.')}</b></p>}
          <TombolKontak info={info} className="tmb" pesan={pilih(`Halo, saya mau bertanya tentang ${nama}.`, `Hello, I have a question about ${nama}.`)} />
          <h2>{pilih('Penjual', 'Seller')}</h2>
          <p>{j?.penjual || USAHA}</p>
          <h2>{pilih('Cara menerima', 'How you receive it')}</h2>
          <p>{pilih('Produk digital, tidak ada barang yang dikirim. Akses terbuka di akunmu setelah pembayaran diterima.', 'A digital product, nothing is shipped. Access opens in your account once the payment is received.')}</p>
          <h2>Refund</h2>
          <p>{pilih('Uang kembali penuh dalam 7 hari sejak pembayaran pertama. ', 'Full refund within 7 days of your first payment. ')}<Link to="/refund">{pilih('Kebijakan refund', 'Refund policy')}</Link> · <Link to="/syarat">{pilih('Syarat layanan', 'Terms')}</Link></p>
        </aside>
      </div>
      {j?.mode === 'tunggu' && <Tunggu asal="depan" turnstile={info.turnstile} />}
    </Publik>
  );
}
