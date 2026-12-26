/** Halaman produk untuk tiap paket: isi, harga, cara menerima, dan tombol pesan. */
import { Link } from 'react-router';
import { pilih, useBahasa } from '../lib/bahasa';
import type { InfoSaya } from '../lib/types';
import { PAKET, USAHA, rupiah, type KodePaket } from '../../shared/paket.ts';
import { useJejak } from '../lib/jejak';
import { TombolKontak } from './Kontak';
import { Publik } from './Publik';
import { Tunggu } from './Tunggu';

const isiPro = (): [string, string][] => [
  [pilih('Semua modul Python', 'Every Python module'), pilih('Dari Pemula sampai Industri: dasar, NumPy, pandas, scikit-learn, dan PyTorch.', 'Beginner to Industry: basics, NumPy, pandas, scikit-learn, and PyTorch.')],
  [pilih('Semua tantangan dan bab cerita', 'All challenges and story chapters'), pilih('Tulis kodenya sendiri, lalu diuji langsung di browser.', 'Write the code yourself and have it tested right in the browser.')],
  [pilih('30 soal Bongkar Kode AI', '30 Break the AI Code problems'), pilih('Latihan menemukan kesalahan yang lolos tanpa error di Python dan SQL.', 'Practice finding Python and SQL mistakes that raise no error.')],
  [pilih('Sertifikat', 'Certificates'), pilih('Satu untuk tiap modul yang selesai, ditambah ujian akhir Python & Data dan Rust. Kodenya bisa diperiksa siapa pun.', 'One for each module you finish, plus final exams for Python & Data and Rust. Anyone can check the code.')],
  [pilih('Akademi', 'Academy'), pilih('Kursus graph database dan RF-DETR.', 'Courses on graph databases and RF-DETR.')],
  [pilih('Modul Rust', 'Rust modules'), pilih('Bonus untuk yang ingin belajar bahasa kedua.', 'A bonus if you want a second language.')],
];

export function Paket({ info, kode }: { info: InfoSaya; kode: KodePaket }) {
  useBahasa(); useJejak('paket', info.pengguna?.peran !== 'admin');
  const j = info.jual, nama = kode === 'bulanan' ? pilih('Tempa Pro bulanan', 'Tempa Pro monthly') : pilih('Tempa Pro tahunan', 'Tempa Pro yearly');
  const lain: KodePaket = kode === 'bulanan' ? 'tahunan' : 'bulanan', harga = j?.harga[kode] ?? PAKET[kode].harga, hari = PAKET[kode].hari;
  return (
    <Publik info={info} judul={nama}>
      <div className="produk">
        <section>
          <h1>{nama}</h1>
          <p>{pilih(`Akses penuh ke latihan coding Tempa selama ${hari} hari. Untuk kamu yang bekerja dibantu AI dan ingin tetap bisa menulis serta memeriksa kodenya sendiri.`, `Full access to Tempa coding practice for ${hari} days. For people who work with AI and still want to write and check code themselves.`)}</p>
          <h2>{pilih('Yang kamu dapat', 'What you get')}</h2>
          <ul>{isiPro().map(([a, b]) => <li key={a}><b>{a}.</b> {b}</li>)}</ul>
        </section>
        <aside className="panel">
          <p className="harga-angka">{rupiah(harga)}</p>
          <p>{pilih(`Sekali bayar untuk ${hari} hari. Tidak diperpanjang otomatis.`, `One payment for ${hari} days. It does not renew automatically.`)}</p>
          {j?.mode === 'buka' ? <Link className="tmb tmb-biru" to={`/langganan?paket=${kode}`}>{pilih('Pesan sekarang', 'Order now')}</Link> : <p><b>{pilih('Penjualan belum dibuka.', 'Sales are not open yet.')}</b></p>}
          <TombolKontak info={info} className="tmb" pesan={pilih(`Halo, saya mau bertanya tentang ${nama}.`, `Hello, I have a question about ${nama}.`)} />
          <h2>{pilih('Penjual', 'Seller')}</h2>
          <p>{j?.penjual || USAHA}</p>
          <h2>{pilih('Cara menerima', 'How you receive it')}</h2>
          <p>{pilih('Produk digital, tidak ada barang yang dikirim. Akses terbuka di akunmu setelah pembayaran diterima.', 'A digital product, nothing is shipped. Access opens in your account once the payment is received.')}</p>
          <h2>Refund</h2>
          <p>{pilih('Uang kembali penuh dalam 7 hari sejak pembayaran pertama. ', 'Full refund within 7 days of your first payment. ')}<Link to="/refund">{pilih('Kebijakan refund', 'Refund policy')}</Link> · <Link to="/syarat">{pilih('Syarat layanan', 'Terms')}</Link></p>
          <p><Link to={`/paket/${lain}`}>{lain === 'tahunan' ? pilih('Lihat paket tahunan', 'See the yearly plan') : pilih('Lihat paket bulanan', 'See the monthly plan')}</Link></p>
        </aside>
      </div>
      {j?.mode === 'tunggu' && <Tunggu asal="depan" turnstile={info.turnstile} />}
    </Publik>
  );
}
