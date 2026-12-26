/** Invoice satu pesanan, bisa dicetak atau disimpan sebagai PDF. Hanya untuk pemilik pesanan dan admin. */
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { ApiError, api } from '../lib/api';
import { pilih, useBahasa } from '../lib/bahasa';
import type { InfoSaya } from '../lib/types';
import { Logo } from '../components/Logo';
import { tautanKontak } from '../../shared/kontak.ts';
import { PEMILIK, rupiah, type InvoicePesanan } from '../../shared/paket.ts';
import { Publik } from './Publik';

const METODE: Record<string, [string, string]> = {
  manual: ['Transfer manual', 'Manual transfer'], qris: ['QRIS', 'QRIS'], gopay: ['GoPay', 'GoPay'], shopeepay: ['ShopeePay', 'ShopeePay'],
  bank_transfer: ['Virtual account', 'Virtual account'], echannel: ['Mandiri Bill', 'Mandiri Bill'], permata: ['Virtual account', 'Virtual account'],
  credit_card: ['Kartu', 'Card'], cstore: ['Gerai ritel', 'Convenience store'], akulaku: ['Akulaku PayLater', 'Akulaku PayLater'], kredivo: ['Kredivo', 'Kredivo'],
};
const tanggal = (n: number) => new Date(n).toLocaleDateString(pilih('id-ID', 'en-GB'), { dateStyle: 'long' });

export function Invoice({ info, kode }: { info: InfoSaya; kode: string }) {
  useBahasa();
  const q = useQuery({ queryKey: ['invoice', kode], queryFn: () => api.get<InvoicePesanan>(`/bayar/pesanan/${encodeURIComponent(kode)}/invoice`), retry: false, enabled: Boolean(info.pengguna) });
  const v = q.data, t = tautanKontak(v?.kontak ?? '');
  const STATUS = { menunggu: pilih('Belum dibayar', 'Unpaid'), lunas: pilih('Lunas', 'Paid'), batal: pilih('Dibatalkan', 'Cancelled'), refund: pilih('Uang dikembalikan', 'Refunded') };
  return (
    <Publik info={info} judul={`Invoice ${kode}`}>
      {!info.pengguna && <div className="dok"><h1>Invoice</h1><p>{pilih('Masuk dulu untuk melihat invoice ini.', 'Sign in to see this invoice.')} <Link to="/langganan">{pilih('Masuk', 'Sign in')}</Link></p></div>}
      {q.error && <div className="dok"><h1>{q.error instanceof ApiError && q.error.status === 404 ? pilih('Invoice tidak ditemukan', 'Invoice not found') : pilih('Belum bisa dimuat', 'Could not load')}</h1><p>{pilih('Periksa nomor pesanannya, dan pastikan kamu masuk dengan akun yang membuat pesanan.', 'Check the order number, and make sure you are signed in with the account that placed the order.')}</p></div>}
      {v && <>
        <article className="inv">
          <header>
            <div><Logo className="atas-logo" /><span><b>{v.penjual}</b>{pilih('Penyedia Tempa', 'Provider of Tempa')}</span></div>
            <div><h1>Invoice</h1><span className="inv-kode">{v.kode}</span></div>
          </header>
          {v.uji && <p className="inv-uji">{pilih('Simulasi sandbox. Bukan bukti pembayaran.', 'Sandbox simulation. Not proof of payment.')}</p>}
          <dl>
            <div><dt>{pilih('Ditagihkan kepada', 'Billed to')}</dt><dd><b>{v.nama}</b>{v.email && <span>{v.email}</span>}<span>@{v.username}</span></dd></div>
            <div><dt>{pilih('Penjual', 'Seller')}</dt><dd><b>{v.penjual}</b><span>{PEMILIK}</span>{t && <span>{t.jenis === 'wa' ? `WhatsApp ${t.tampil}` : t.tampil}</span>}</dd></div>
            <div><dt>{pilih('Tanggal pesanan', 'Order date')}</dt><dd>{tanggal(v.dibuat)}</dd></div>
            <div><dt>Status</dt><dd><b className={`inv-${v.status}`}>{STATUS[v.status]}</b>{v.dibayar && <span>{pilih('Dibayar', 'Paid on')} {tanggal(v.dibayar)}{v.metode ? ` · ${METODE[v.metode] ? pilih(...METODE[v.metode]!) : v.metode.replaceAll('_', ' ')}` : ''}</span>}</dd></div>
          </dl>
          <table>
            <thead><tr><th scope="col">{pilih('Produk', 'Item')}</th><th scope="col">{pilih('Jumlah', 'Qty')}</th><th scope="col">{pilih('Harga', 'Price')}</th></tr></thead>
            <tbody><tr><td><b>{v.paket === 'bulanan' ? pilih('Tempa Pro bulanan', 'Tempa Pro monthly') : pilih('Tempa Pro tahunan', 'Tempa Pro yearly')}</b><span>{pilih(`Akses digital ${v.hari} hari, tidak diperpanjang otomatis`, `${v.hari} days of digital access, does not renew automatically`)}</span></td><td>1</td><td>{rupiah(v.jumlah + v.potongan)}</td></tr></tbody>
            <tfoot>{v.potongan > 0 && <tr className="inv-potong"><th scope="row" colSpan={2}>{pilih('Diskon', 'Discount')} {v.kodeDiskon}</th><td>−{rupiah(v.potongan)}</td></tr>}<tr><th scope="row" colSpan={2}>Total</th><td>{rupiah(v.jumlah)}</td></tr></tfoot>
          </table>
          <footer>{pilih('Invoice ini dibuat otomatis dan sah tanpa tanda tangan. Bukan faktur pajak.', 'This invoice is generated automatically and needs no signature. It is not a tax invoice.')}</footer>
        </article>
        <div className="bk-aksi srt-aksi">
          <button className="tmb tmb-biru" onClick={() => window.print()}>{pilih('Cetak atau simpan PDF', 'Print or save as PDF')}</button>
          <Link className="tmb" to="/langganan">{pilih('Kembali ke Langganan', 'Back to Subscription')}</Link>
        </div>
      </>}
    </Publik>
  );
}
