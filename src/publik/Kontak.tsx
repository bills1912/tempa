import { pilih, useBahasa } from '../lib/bahasa';
import type { InfoSaya } from '../lib/types';
import { tautanKontak } from '../../shared/kontak.ts';
import { PEMILIK, USAHA } from '../../shared/paket.ts';
import { Publik } from './Publik';

export function TombolKontak({ info, pesan, className = 'tmb tmb-biru' }: { info?: InfoSaya; pesan: string; className?: string }) {
  useBahasa();
  const t = tautanKontak(info?.jual?.kontak ?? '', pesan);
  if (!t) return null;
  return <a className={className} href={t.url} target="_blank" rel="noopener noreferrer">{t.jenis === 'wa' ? pilih('Hubungi lewat WhatsApp', 'Contact us on WhatsApp') : pilih('Kirim email', 'Send an email')}</a>;
}
export function Kontak({ info }: { info: InfoSaya }) {
  useBahasa();
  const t = tautanKontak(info.jual?.kontak ?? ''), JUDUL = pilih('Hubungi kami', 'Contact us');
  return (
    <Publik info={info} judul={JUDUL}>
      <article className="dok">
        <h1>{JUDUL}</h1>
        <p>{pilih('Ada pertanyaan soal paket, pembayaran, refund, atau akunmu? Hubungi kami langsung.', 'Questions about plans, payments, refunds, or your account? Contact us directly.')}</p>
        <div className="panel kontak-kartu">
          <h2>{pilih('Penjual', 'Seller')}</h2><p><b>{info.jual?.penjual || USAHA}</b></p><p>{pilih('Pemilik Tempa. Penanggung jawab:', 'Owner of Tempa. Person in charge:')} {PEMILIK}</p>
          {t && <><h2>{t.jenis === 'wa' ? 'WhatsApp' : 'Email'}</h2><p className="kontak-nomor"><a href={t.url} target="_blank" rel="noopener noreferrer">{t.tampil}</a></p></>}
          <TombolKontak info={info} pesan={pilih('Halo, saya mau bertanya tentang Tempa.', 'Hello, I have a question about Tempa.')} />
        </div>
        <p>{pilih('Untuk pertanyaan pembayaran atau refund, sertakan nomor pesananmu. Jangan pernah mengirim kata sandi atau kode pemulihan.', 'For payment or refund questions, include your order number. Never send your password or recovery code.')}</p>
      </article>
    </Publik>
  );
}
