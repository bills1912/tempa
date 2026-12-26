/** Status paket, pembelian, dan riwayat pesanan pengguna. */
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, CreditCard, MessageCircle, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import { pilih, useBahasa } from '../lib/bahasa';
import { useUmpan } from '../components/umpan';
import { JudulHalaman, Label, Tombol, cx } from '../components/ui';
import { MemuatIsi } from '../components/Terkunci';
import { bayarSnap } from '../lib/snap';
import { tautanKontak } from '../../shared/kontak.ts';
import { PAKET, rupiah, type InfoJual, type KodePaket } from '../../shared/paket.ts';

type Pesanan = { kode: string; paket: KodePaket; jumlah: number; status: 'menunggu' | 'lunas' | 'batal' | 'refund'; gerbang: string; tautan: string | null; token: string | null; dibuat: number; dibayar: number | null };
type Saya = InfoJual & { akses: boolean; sampai: number | null; otomatis: boolean; uji: boolean; snap: { url: string; kunci: string } | null; instruksi: string; pesanan: Pesanan[] };
const tanggal = (n: number) => new Date(n).toLocaleDateString(pilih('id-ID', 'en-GB'), { dateStyle: 'long' });

export function Langganan() {
  useBahasa();
  const { beritahu } = useUmpan();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['langganan'], queryFn: () => api.get<Saya>('/bayar/saya') });
  const [kueri, setKueri] = useSearchParams();
  const dipilih: KodePaket | null = kueri.get('paket') === 'bulanan' ? 'bulanan' : kueri.get('paket') === 'tahunan' ? 'tahunan' : null;
  const [paket, setPaket] = useState<KodePaket>(dipilih ?? 'tahunan');
  const [setuju, setSetuju] = useState(false), [proses, setProses] = useState(''), [macet, setMacet] = useState<Pesanan | null>(null);
  const d = q.data, lanjut = kueri.get('bayar'), sudah = useRef(false);
  useEffect(() => {
    const p = d?.pesanan.find((x) => x.kode === lanjut && x.status === 'menunggu' && x.token);
    if (p && !sudah.current) { sudah.current = true; void bukaBayar(p); }
  });
  if (!d) return <MemuatIsi galat={q.error} ulang={() => q.refetch()} />;
  const aktif = (d.sampai ?? 0) > Date.now();
  const nama = (k: KodePaket) => (k === 'bulanan' ? pilih('Pro bulanan', 'Pro monthly') : pilih('Pro tahunan', 'Pro yearly'));
  const tagihan = d.pesanan.find((p) => p.status === 'menunggu' && p.gerbang === 'manual');
  const wa = tagihan && tautanKontak(d.kontak, pilih(`Halo, saya mau membayar pesanan Tempa.\nNomor pesanan: ${tagihan.kode}\nPaket: ${nama(tagihan.paket)}\nTotal: ${rupiah(tagihan.jumlah)}`, `Hello, I would like to pay for my Tempa order.\nOrder number: ${tagihan.kode}\nPlan: ${nama(tagihan.paket)}\nTotal: ${rupiah(tagihan.jumlah)}`));
  const STATUS = { menunggu: ['aksen', pilih('Menunggu pembayaran', 'Awaiting payment')], lunas: ['hijau', pilih('Lunas', 'Paid')], batal: ['merah', pilih('Batal', 'Cancelled')], refund: ['biru', 'Refund'] } as const;
  async function bukaBayar(p: Pesanan, snap = d?.snap) {
    setMacet(null);
    try {
      if (!snap || !p.token) throw new Error('jendela bayar belum siap');
      const h = await bayarSnap(snap, p.token);
      if (h === 'gagal') beritahu('galat', pilih('Pembayaran gagal. Coba lagi atau pilih metode lain.', 'The payment failed. Try again or choose another method.'));
      else if (h !== 'ditutup') await periksa(p.kode);
      await q.refetch();
    } catch (e) {
      console.warn('[bayar]', (e as Error).message);
      // tab lama masih memakai aturan keamanan lama, jadi muat ulang sekali lalu buka lagi
      if (kueri.get('bayar') !== p.kode) location.assign(`/langganan?bayar=${p.kode}`);
      else setMacet(p);
    }
  }
  const pesan = async () => {
    setProses('pesan');
    try {
      const p = await api.post<Pesanan>('/bayar/pesan', { paket, setuju });
      const baru = await q.refetch();
      if (p.tautan) await bukaBayar(p, baru.data?.snap);
      else beritahu('sukses', pilih('Pesanan dibuat. Ikuti cara bayarnya di bawah.', 'Order created. Follow the payment steps below.'));
    } catch (e) { beritahu('galat', (e as Error).message); }
    setProses('');
  };
  async function periksa(kode: string) {
    setProses(kode);
    try {
      const p = await api.post<Pesanan>(`/bayar/pesanan/${kode}/periksa`);
      beritahu(p.status === 'lunas' ? 'sukses' : 'info', p.status === 'lunas' ? pilih('Pembayaran diterima. Paket Pro aktif.', 'Payment received. Your Pro plan is active.') : pilih('Pembayaran belum kami terima.', 'We have not received the payment yet.'));
      await q.refetch(); await qc.invalidateQueries({ queryKey: ['saya'] }); qc.removeQueries({ queryKey: ['isi'] });
    } catch (e) { beritahu('galat', (e as Error).message); }
    setProses('');
  }
  return (
    <div translate="no">
      <JudulHalaman judul={pilih('Langganan', 'Subscription')} sub={pilih('Paket yang aktif, pembayaran, dan riwayat pesananmu.', 'Your active plan, payments, and order history.')} />
      <section className="kartu max-w-3xl p-6">
        <h2 className="text-lg font-extrabold">{aktif ? pilih('Paket Pro aktif', 'Pro plan active') : d.akses ? pilih('Semua isi terbuka untuk akunmu', 'All content is open for your account') : pilih('Paket gratis', 'Free plan')}</h2>
        <p className="mt-1 text-sm text-stone-600">{aktif ? pilih(`Berlaku sampai ${tanggal(d.sampai!)}. Tidak diperpanjang otomatis.`, `Valid until ${tanggal(d.sampai!)}. It does not renew automatically.`)
          : d.mode !== 'buka' ? pilih('Penjualan belum dibuka. Selama itu kamu bisa memakai seluruh isi Tempa.', 'Sales have not opened. Until then you can use everything in Tempa.')
          : d.akses ? pilih('Peranmu memberi akses penuh tanpa paket berbayar.', 'Your role gives you full access without a paid plan.')
          : pilih('Kamu bisa membuka modul pertama, bab pertama tiap cerita, dan semua tantangan Tier 1.', 'You can open the first module, the first chapter of each story, and every Tier 1 challenge.')}</p>
      </section>

      {d.mode === 'buka' && (
        <section className="kartu mt-5 max-w-3xl p-6">
          <h2 className="text-lg font-extrabold">{aktif ? pilih('Perpanjang', 'Extend') : dipilih ? pilih('Paket yang kamu pilih', 'Your chosen plan') : pilih('Pilih paket', 'Choose a plan')}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={pilih('Paket', 'Plan')}>
            {(dipilih ? [dipilih] : (['tahunan', 'bulanan'] as KodePaket[])).map((k) => (
              <button key={k} type="button" role="radio" aria-checked={paket === k} onClick={() => setPaket(k)} className={cx('rounded-2xl border-2 p-4 text-left', paket === k ? 'border-aksen-500 bg-aksen-50' : 'border-stone-200 hover:border-stone-300')}>
                <span className="flex items-center justify-between font-bold">{nama(k)}{paket === k && <Check className="size-4 text-aksen-600" />}</span>
                <span className="angka mt-1 block text-2xl font-extrabold text-stone-900">{rupiah(d.harga[k])}</span>
                <span className="text-sm text-stone-600">{pilih(`untuk ${PAKET[k].hari} hari`, `for ${PAKET[k].hari} days`)}</span>
              </button>
            ))}
          </div>
          {dipilih && <button type="button" className="mt-2 min-h-11 text-sm font-semibold text-stone-600 underline" onClick={() => setKueri({}, { replace: true })}>{pilih('Ganti paket', 'Change plan')}</button>}
          <dl className="mt-4 flex items-center justify-between border-y border-stone-200 py-3"><dt className="text-sm font-semibold text-stone-600">Total</dt><dd className="angka text-xl font-extrabold text-stone-900">{rupiah(d.harga[paket])}</dd></dl>
          <label className="mt-4 flex items-start gap-3 text-sm text-stone-700"><input type="checkbox" className="mt-0.5 size-5 accent-aksen-600" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} /><span>{pilih('Saya setuju dengan ', 'I agree to the ')}<Link className="font-semibold underline" to="/syarat">{pilih('syarat layanan', 'terms of service')}</Link>{pilih(' dan ', ' and the ')}<Link className="font-semibold underline" to="/refund">{pilih('kebijakan refund', 'refund policy')}</Link>.</span></label>
          {d.uji && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{pilih('Mode uji Midtrans (sandbox), hanya terlihat oleh admin. Jangan bayar dengan uang sungguhan, pakai simulator Midtrans. Pembeli lain memesan lewat WhatsApp.', 'Midtrans test mode (sandbox), visible to admins only. Do not pay with real money, use the Midtrans simulator. Other buyers order on WhatsApp.')}</p>}
          <Tombol className="mt-4" besar disabled={!setuju} memuat={proses === 'pesan'} onClick={pesan}>{d.otomatis ? pilih(`Bayar ${rupiah(d.harga[paket])}`, `Pay ${rupiah(d.harga[paket])}`) : pilih('Buat pesanan', 'Place order')}</Tombol>
        </section>
      )}

      {macet && (
        <section className="kartu mt-5 max-w-3xl p-6" role="alert">
          <h2 className="text-lg font-extrabold">{pilih('Jendela pembayaran tidak bisa dimuat', 'The payment window could not load')}</h2>
          <p className="mt-2 text-sm text-stone-700">{pilih('Pesananmu sudah tersimpan. Biasanya ini karena pemblokir iklan atau koneksi. Matikan pemblokir iklan untuk Tempa, lalu coba lagi.', 'Your order is saved. This is usually caused by an ad blocker or the connection. Turn off the ad blocker for Tempa, then try again.')}</p>
          <div className="mt-4 flex flex-wrap items-center gap-4"><Tombol onClick={() => bukaBayar(macet)}>{pilih('Coba lagi', 'Try again')}</Tombol>{macet.tautan && <a className="min-h-11 content-center text-sm font-semibold underline" href={macet.tautan}>{pilih('Bayar di halaman Midtrans', 'Pay on the Midtrans page')}</a>}</div>
        </section>
      )}

      {d.instruksi && <section className="kartu mt-5 max-w-3xl p-6"><h2 className="text-lg font-extrabold">{pilih('Cara bayar', 'How to pay')}</h2><p className="mt-2 whitespace-pre-line text-sm text-stone-700">{d.instruksi}</p><p className="mt-3 text-sm text-stone-600">{pilih('Sebutkan nomor pesanan saat membayar. Paket aktif setelah admin mencocokkan pembayaranmu.', 'Mention your order number when paying. Your plan starts once an admin has matched the payment.')}</p>{wa && <a className="mt-4 inline-block" href={wa.url} target="_blank" rel="noopener noreferrer"><Tombol ikon={<MessageCircle className="size-4" />}>{wa.jenis === 'wa' ? pilih('Kirim lewat WhatsApp', 'Send on WhatsApp') : pilih('Kirim lewat email', 'Send by email')}</Tombol></a>}</section>}

      {d.pesanan.length > 0 && (
        <section className="kartu mt-5 max-w-3xl p-6">
          <h2 className="text-lg font-extrabold">{pilih('Riwayat pesanan', 'Order history')}</h2>
          <ul className="mt-3 space-y-2">{d.pesanan.map((p) => (
            <li key={p.kode} className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 p-3 text-sm">
              <div className="min-w-48 flex-1"><div className="font-semibold">{nama(p.paket)} · {rupiah(p.jumlah)}</div><div className="text-xs text-stone-500"><span className="font-mono">{p.kode}</span> · {tanggal(p.dibuat)}</div></div>
              <Label warna={STATUS[p.status][0]}>{STATUS[p.status][1]}</Label>
              <Link className="min-h-9 content-center px-1 text-sm font-semibold underline" to={`/invoice/${p.kode}`}>Invoice</Link>
              {p.status === 'menunggu' && p.tautan && <Tombol kecil ikon={<CreditCard className="size-3.5" />} onClick={() => bukaBayar(p)}>{pilih('Lanjut bayar', 'Continue to pay')}</Tombol>}
              {p.status === 'menunggu' && p.tautan && <Tombol kecil varian="kedua" memuat={proses === p.kode} ikon={<RefreshCw className="size-3.5" />} onClick={() => periksa(p.kode)}>{pilih('Periksa', 'Check')}</Tombol>}
            </li>
          ))}</ul>
        </section>
      )}
    </div>
  );
}
