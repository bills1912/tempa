/** Admin: mode penjualan, harga, identitas penjual, pesanan, daftar tunggu, dan cadangan. */
import { Link } from 'react-router';
import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Circle, Download, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { pilih, useBahasa } from '../lib/bahasa';
import { useUmpan } from '../components/umpan';
import { Kolom, Label, Masukan, Segmen, Tombol } from '../components/ui';
import { CorongPenjualan, KodePenjualan, type Corong } from './KodePenjualan';
import { MemuatIsi } from '../components/Terkunci';
import { DAFTAR_PAKET, NAMA_PERIODE, NAMA_VARIAN, PAKET, namaPaket, rupiah, type InfoJual, type KodePaket, type ModeJual } from '../../shared/paket.ts';

type Baris = { kode: string; username: string; paket: string; jumlah: number; status: string; gerbang: string; metode: string | null; dibuat: number; oleh: string | null };
type Isi = InfoJual & { corong: Corong;
  instruksi: string; syarat: { kunci: string; beres: boolean; wajib: boolean }[];
  cadangan: string[]; luar: { beres: boolean; terakhir: string | null };
  pesanan: Baris[]; tunggu: { id: number; email: string; asal: string | null; dibuat: number }[]; kejadian: { nama: string; jumlah: number }[];
};
const SYARAT: Record<string, [string, string]> = {
  kontak: ['Kontak pelanggan diisi', 'Customer contact filled in'], penjual: ['Nama penjual diisi', 'Seller name filled in'],
  bayar: ['Cara bayar tersedia: kunci Midtrans di Railway atau instruksi manual', 'Payment available: Midtrans key in Railway or manual instructions'],
  daftar: ['Pendaftaran tidak lagi khusus undangan', 'Sign-up is no longer invite-only'],
  email: ['Email server aktif (RESEND_API_KEY) untuk mengirim bukti bayar', 'Server email active (RESEND_API_KEY) for sending receipts'],
  produksi: ['Midtrans memakai mode produksi', 'Midtrans in production mode'], cadangan: ['Cadangan database tersalin ke luar server', 'Database backup copied off the server'],
};
const jam = (n: number) => new Date(n).toLocaleString(pilih('id-ID', 'en-GB'), { dateStyle: 'medium', timeStyle: 'short' });

export function Penjualan() {
  useBahasa();
  const q = useQuery({ queryKey: ['admin-jual'], queryFn: () => api.get<Isi>('/admin/penjualan') });
  if (!q.data) return <MemuatIsi galat={q.error} ulang={() => q.refetch()} />;
  return <Panel d={q.data} segarkan={() => q.refetch()} />;
}

function Panel({ d, segarkan }: { d: Isi; segarkan: () => Promise<unknown> }) {
  const { beritahu, konfirmasi } = useUmpan();
  const qc = useQueryClient();
  const [f, setF] = useState({ harga: Object.fromEntries(DAFTAR_PAKET.map((k) => [k, String(d.harga[k])])) as Record<KodePaket, string>, kontak: d.kontak, penjual: d.penjual, instruksi: d.instruksi });
  const jalan = async (kerja: () => Promise<unknown>, pesan = pilih('Disimpan.', 'Saved.')) => { try { await kerja(); await segarkan(); void qc.invalidateQueries({ queryKey: ['saya'] }); beritahu('sukses', pesan); } catch (e) { beritahu('galat', (e as Error).message); } };
  const simpan = (e: FormEvent) => { e.preventDefault(); void jalan(() => api.put('/admin/penjualan', { ...f, harga: Object.fromEntries(DAFTAR_PAKET.map((k) => [k, Number(f.harga[k])])) })); };
  const mode = async (m: ModeJual) => {
    if (m === 'buka' && !(await konfirmasi({ judul: pilih('Buka penjualan?', 'Open sales?'), pesan: pilih('Isi berbayar langsung terkunci bagi akun pelajar yang belum berlangganan, termasuk akun lama.', 'Paid content is locked right away for learner accounts without a plan, including existing ones.'), tombol: pilih('Buka', 'Open') }))) return;
    await jalan(() => api.put('/admin/penjualan', { mode: m }));
  };
  const aksi = async (p: Baris, a: 'lunas' | 'batal' | 'refund', label: string) => { if (await konfirmasi({ judul: `${label}: ${p.kode}?`, pesan: a === 'refund' ? pilih('Ini mencabut masa aktifnya saja. Uangnya tetap harus kamu kembalikan sendiri lewat Midtrans atau transfer.', 'This only removes the active time. You still have to return the money yourself through Midtrans or a transfer.') : `${p.username} · ${rupiah(p.jumlah)}`, tombol: label, bahaya: a !== 'lunas' })) await jalan(() => api.post(`/admin/pesanan/${p.kode}/${a}`)); };
  const unduhTunggu = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['email,asal,tanggal\n' + d.tunggu.map((t) => `${t.email},${t.asal ?? ''},${new Date(t.dibuat).toISOString()}`).join('\n')], { type: 'text/csv' })); a.download = 'tempa-daftar-tunggu.csv'; a.click(); };
  const bongkar = new Map<string, { benar: number; salah: number }>();
  for (const k of d.kejadian) { const [x, id, h] = k.nama.split(':'); if (x === 'bongkar' && id) { const b = bongkar.get(id) ?? { benar: 0, salah: 0 }; b[h === 'benar' ? 'benar' : 'salah'] += k.jumlah; bongkar.set(id, b); } }
  return (
    <div translate="no" className="grid items-start gap-5 lg:grid-cols-2">
      <section className="kartu p-6">
        <h3 className="text-lg font-extrabold">{pilih('Mode penjualan', 'Sales mode')}</h3>
        <div className="mt-4"><Segmen id="mode-jual" nilai={d.mode} ubah={mode} opsi={[{ nilai: 'tutup', label: pilih('Tanpa harga', 'No pricing') }, { nilai: 'tunggu', label: pilih('Daftar tunggu', 'Waitlist') }, { nilai: 'buka', label: pilih('Dibuka', 'Open') }]} /></div>
        <ul className="mt-5 space-y-2 text-sm">{d.syarat.map((s) => <li key={s.kunci} className="flex items-start gap-2">{s.beres ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" /> : <Circle className="mt-0.5 size-4 shrink-0 text-stone-400" />}<span className="text-stone-700">{pilih(...SYARAT[s.kunci]!)} {s.wajib && <b className="text-xs text-stone-500">({pilih('wajib', 'required')})</b>}</span></li>)}</ul>
      </section>
      <form className="kartu space-y-3 p-6" onSubmit={simpan}>
        <h3 className="text-lg font-extrabold">{pilih('Harga dan identitas', 'Prices and identity')}</h3>
        <div className="grid grid-cols-2 gap-3">
          {([1, 6, 12] as const).flatMap((b) => (['reguler', 'pro'] as const).map((v) => { const k = `${v}-${b}` as const; return <Kolom key={k} label={`${pilih(...NAMA_VARIAN[v])}, ${pilih(...NAMA_PERIODE[PAKET[k].bulan])} (Rp)`}><Masukan inputMode="numeric" value={f.harga[k]} onChange={(e) => setF({ ...f, harga: { ...f.harga, [k]: e.target.value.replace(/\D/g, '') } })} /></Kolom>; }))}
        </div>
        <Kolom label={pilih('Nama penjual', 'Seller name')} petunjuk={pilih('Tampil di syarat, privasi, dan refund.', 'Shown in the terms, privacy, and refund pages.')}><Masukan maxLength={120} value={f.penjual} onChange={(e) => setF({ ...f, penjual: e.target.value })} /></Kolom>
        <Kolom label={pilih('Kontak pelanggan', 'Customer contact')} petunjuk={pilih('Nomor WhatsApp atau email. Tampil untuk umum.', 'WhatsApp number or email. Visible to everyone.')}><Masukan maxLength={160} value={f.kontak} onChange={(e) => setF({ ...f, kontak: e.target.value })} /></Kolom>
        <Kolom label={pilih('Instruksi bayar manual', 'Manual payment instructions')} petunjuk={pilih('Dipakai selama Midtrans belum aktif.', 'Used while Midtrans is not active.')}><textarea className="min-h-24 w-full rounded-xl border border-stone-200 bg-permukaan p-3 text-sm" maxLength={1500} value={f.instruksi} onChange={(e) => setF({ ...f, instruksi: e.target.value })} /></Kolom>
        <Tombol type="submit">{pilih('Simpan', 'Save')}</Tombol>
      </form>
      <CorongPenjualan c={d.corong} />
      <KodePenjualan />
      <section className="kartu p-6 lg:col-span-2">
        <h3 className="text-lg font-extrabold">{pilih('Pesanan', 'Orders')}</h3>
        {!d.pesanan.length && <p className="mt-2 text-sm text-stone-500">{pilih('Belum ada pesanan.', 'No orders yet.')}</p>}
        <ul className="mt-3 space-y-2">{d.pesanan.map((p) => (
          <li key={p.kode} className="flex flex-wrap items-center gap-2 rounded-2xl border border-stone-200 p-3 text-sm">
            <div className="min-w-52 flex-1"><div className="font-semibold">@{p.username} · {rupiah(p.jumlah)}</div><div className="text-xs text-stone-500"><span className="font-mono">{p.kode}</span> · {pilih(...namaPaket(p.paket))} · {p.gerbang === 'sandbox' ? pilih('uji sandbox', 'sandbox test') : p.metode ?? p.gerbang} · {jam(p.dibuat)}</div></div>
            <Label warna={p.status === 'lunas' ? 'hijau' : p.status === 'menunggu' ? 'aksen' : 'merah'}>{p.status}</Label>
            <Link className="min-h-9 content-center px-1 font-semibold underline" to={`/invoice/${p.kode}`}>Invoice</Link>
            {p.status === 'menunggu' && <><Tombol kecil onClick={() => aksi(p, 'lunas', pilih('Tandai lunas', 'Mark as paid'))}>{pilih('Tandai lunas', 'Mark as paid')}</Tombol><Tombol kecil varian="hantu" onClick={() => aksi(p, 'batal', pilih('Batalkan', 'Cancel order'))}>{pilih('Batalkan', 'Cancel order')}</Tombol></>}
            {p.status === 'lunas' && <Tombol kecil varian="hantu" onClick={() => aksi(p, 'refund', 'Refund')}>Refund</Tombol>}
          </li>
        ))}</ul>
      </section>
      <section className="kartu p-6">
        <div className="flex items-center justify-between gap-3"><h3 className="text-lg font-extrabold">{pilih('Daftar tunggu', 'Waitlist')} ({d.tunggu.length})</h3>{d.tunggu.length > 0 && <Tombol kecil varian="kedua" ikon={<Download className="size-3.5" />} onClick={unduhTunggu}>CSV</Tombol>}</div>
        {!d.tunggu.length && <p className="mt-2 text-sm text-stone-500">{pilih('Belum ada yang mendaftar.', 'Nobody has signed up yet.')}</p>}
        <ul className="mt-3 max-h-80 space-y-1 overflow-auto">{d.tunggu.map((t) => <li key={t.id} className="flex items-center gap-2 text-sm"><span className="min-w-0 flex-1 truncate">{t.email}</span><span className="text-xs text-stone-500">{t.asal}</span><button className="rounded-lg p-2 text-stone-500 hover:bg-rose-50 hover:text-rose-600" aria-label={pilih(`Hapus ${t.email}`, `Remove ${t.email}`)} onClick={async () => { if (await konfirmasi({ judul: pilih('Hapus dari daftar tunggu?', 'Remove from the waitlist?'), pesan: t.email, tombol: pilih('Hapus', 'Remove'), bahaya: true })) await jalan(() => api.del(`/admin/tunggu/${t.id}`)); }}><Trash2 className="size-4" /></button></li>)}</ul>
      </section>
      <section className="kartu p-6">
        <h3 className="text-lg font-extrabold">{pilih('30 hari terakhir', 'Last 30 days')}</h3>
        <dl className="mt-3 space-y-1 text-sm">{d.kejadian.filter((k) => !k.nama.startsWith('bongkar:')).map((k) => <div key={k.nama} className="flex justify-between"><dt>{k.nama}</dt><dd className="angka font-bold">{k.jumlah}</dd></div>)}
          {[...bongkar].map(([id, b]) => <div key={id} className="flex justify-between"><dt>{pilih('Bongkar', 'Break')}: {id}</dt><dd className="angka">{pilih(`${b.benar} tepat dari ${b.benar + b.salah}`, `${b.benar} right of ${b.benar + b.salah}`)}</dd></div>)}</dl>
        <h3 className="mt-6 text-lg font-extrabold">{pilih('Cadangan database', 'Database backup')}</h3>
        <p className="mt-1 text-sm text-stone-600">{pilih(`${d.cadangan.length} salinan harian di server.`, `${d.cadangan.length} daily copies on the server.`)} {d.luar.beres ? pilih('Salinan di luar server aman.', 'Off-server copy is fine.') : pilih('Belum ada salinan di luar server.', 'There is no off-server copy yet.')}</p>
        <a className="mt-3 inline-block" href="/api/admin/cadangan"><Tombol kecil varian="kedua" ikon={<Download className="size-3.5" />}>{pilih('Unduh database sekarang', 'Download database now')}</Tombol></a>
      </section>
    </div>
  );
}
