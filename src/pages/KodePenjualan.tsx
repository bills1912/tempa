/** Admin: corong penjualan 30 hari, serta kode akses (lisensi tim) dan kode diskon. */
import { useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Copy, Plus } from 'lucide-react';
import { api } from '../lib/api';
import { pilih, useBahasa } from '../lib/bahasa';
import { useUmpan } from '../components/umpan';
import { Kolom, Label, Masukan, Segmen, Tombol } from '../components/ui';
import { NAMA_VARIAN, VARIAN, type Varian } from '../../shared/paket.ts';
import { rupiah } from '../../shared/paket.ts';

export type Corong = Record<'depan' | 'paket' | 'terkunci' | 'langganan' | 'pesan' | 'lunas' | 'pendapatan', number>;
type Kode = { kode: string; jenis: 'diskon' | 'akses'; nilai: number; varian: Varian; kuota: number; terpakai: number; sampai: number | null; organisasi: string | null; catatan: string | null; aktif: number };

export function CorongPenjualan({ c }: { c: Corong }) {
  useBahasa();
  const tahap: [string, number][] = [[pilih('Membuka halaman depan', 'Opened the landing page'), c.depan], [pilih('Membuka halaman paket', 'Opened a plan page'), c.paket], [pilih('Membuka halaman Langganan', 'Opened the Subscription page'), c.langganan], [pilih('Membuat pesanan', 'Placed an order'), c.pesan], [pilih('Membayar', 'Paid'), c.lunas]];
  const maks = Math.max(1, ...tahap.map((t) => t[1]));
  return (
    <section className="kartu p-6 lg:col-span-2">
      <div className="flex flex-wrap items-baseline justify-between gap-3"><h3 className="text-lg font-extrabold">{pilih('Dari pengunjung ke pembeli, 30 hari', 'From visitor to buyer, 30 days')}</h3><p className="text-sm text-stone-600">{pilih('Pendapatan', 'Revenue')} <b className="angka text-lg text-stone-900">{rupiah(c.pendapatan)}</b></p></div>
      <ol className="mt-4 space-y-3">{tahap.map(([l, n]) => (
        <li key={l} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 text-sm sm:grid-cols-[210px_minmax(0,1fr)_56px]">
          <span className="font-semibold text-stone-800">{l}</span><span className="angka text-right font-bold text-stone-900 sm:order-3">{n}</span>
          <span className="col-span-2 h-2.5 overflow-hidden rounded-full bg-stone-100 sm:order-2 sm:col-span-1"><span className="block h-full rounded-full bg-aksen-500" style={{ width: `${(n / maks) * 100}%` }} /></span>
        </li>
      ))}</ol>
      <p className="mt-4 text-sm text-stone-600">{pilih(`Bertemu materi terkunci: ${c.terkunci} kali. Tiga tahap pertama dihitung per kunjungan tanpa identitas, dua terakhir per orang. Pesanan uji sandbox tidak dihitung.`, `Reached locked content: ${c.terkunci} times. The first three steps count visits without identity, the last two count people. Sandbox test orders are left out.`)}</p>
    </section>
  );
}

export function KodePenjualan() {
  useBahasa();
  const { beritahu } = useUmpan();
  const q = useQuery({ queryKey: ['admin-kode'], queryFn: () => api.get<Kode[]>('/admin/kode') });
  const awal = { kode: '', nilai: '', kuota: '', sampai: '', organisasi: '', catatan: '' };
  const [jenis, setJenis] = useState<'akses' | 'diskon'>('akses'), [varian, setVarian] = useState<Varian>('pro'), [f, setF] = useState(awal), [proses, setProses] = useState(false);
  const akses = jenis === 'akses';
  const salin = async (teks: string) => { try { await navigator.clipboard.writeText(teks); beritahu('sukses', pilih('Disalin.', 'Copied.')); } catch { beritahu('info', teks); } };
  const buat = async (e: FormEvent) => {
    e.preventDefault(); setProses(true);
    try { const r = await api.post<{ kode: string }>('/admin/kode', { jenis, varian, ...f }); setF(awal); await q.refetch(); beritahu('sukses', pilih(`Kode ${r.kode} siap dipakai.`, `Code ${r.kode} is ready.`)); } catch (x) { beritahu('galat', (x as Error).message); }
    setProses(false);
  };
  const atur = async (k: Kode) => { try { await api.put(`/admin/kode/${k.kode}`, { aktif: !k.aktif }); await q.refetch(); } catch (x) { beritahu('galat', (x as Error).message); } };
  const isi = (k: keyof typeof awal) => ({ value: f[k], onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: k === 'nilai' || k === 'kuota' ? e.target.value.replace(/\D/g, '') : e.target.value }) });
  return (
    <section className="kartu p-6 lg:col-span-2">
      <h3 className="text-lg font-extrabold">{pilih('Kode akses dan diskon', 'Access and discount codes')}</h3>
      <p className="mt-1 max-w-2xl text-sm text-stone-600">{pilih('Kode akses untuk kampus, kantor, atau komunitas: mereka membayar ke kamu, lalu anggotanya memasukkan kode dan paketnya langsung aktif. Kode diskon dipakai pembeli saat memesan.', 'Access codes are for campuses, offices, or communities: they pay you, their members enter the code, and the plan starts right away. Buyers use discount codes when ordering.')}</p>
      <form onSubmit={buat} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-3"><Segmen id="jenis-kode" nilai={jenis} ubah={(x: 'akses' | 'diskon') => { setJenis(x); setF(awal); }} opsi={[{ nilai: 'akses', label: pilih('Kode akses tim', 'Team access code') }, { nilai: 'diskon', label: pilih('Kode diskon', 'Discount code') }]} /></div>
        {!akses && <Kolom label={pilih('Kode', 'Code')} petunjuk={pilih('Contoh: AWALTAHUN', 'Example: NEWYEAR')}><Masukan required maxLength={24} {...isi('kode')} /></Kolom>}
        {akses && <div className="sm:col-span-2 lg:col-span-3"><Segmen id="varian-kode" nilai={varian} ubah={(x: Varian) => setVarian(x)} opsi={VARIAN.map((v) => ({ nilai: v, label: pilih(...NAMA_VARIAN[v]) }))} /></div>}
        <Kolom label={akses ? pilih('Masa akses (hari)', 'Access length (days)') : pilih('Diskon (%)', 'Discount (%)')}><Masukan required inputMode="numeric" maxLength={4} {...isi('nilai')} /></Kolom>
        <Kolom label={akses ? pilih('Jumlah orang', 'Number of people') : pilih('Maksimal pembeli', 'Maximum buyers')}><Masukan required inputMode="numeric" maxLength={4} {...isi('kuota')} /></Kolom>
        <Kolom label={pilih('Berlaku sampai (boleh kosong)', 'Valid until (optional)')}><Masukan type="date" {...isi('sampai')} /></Kolom>
        {akses && <Kolom label={pilih('Nama tim (boleh kosong)', 'Team name (optional)')} petunjuk={pilih('Mentor dengan nama tim yang sama bisa melihat progres anggotanya.', 'A mentor with the same team name can see the members’ progress.')}><Masukan maxLength={80} {...isi('organisasi')} /></Kolom>}
        <Kolom label={pilih('Catatan untukmu (boleh kosong)', 'Note to yourself (optional)')}><Masukan maxLength={120} {...isi('catatan')} /></Kolom>
        <div className="sm:col-span-2 lg:col-span-3"><Tombol type="submit" memuat={proses} ikon={<Plus className="size-4" />}>{pilih('Buat kode', 'Create code')}</Tombol></div>
      </form>
      {q.data?.length === 0 && <p className="mt-5 text-sm text-stone-600">{pilih('Belum ada kode.', 'No codes yet.')}</p>}
      <ul className="mt-5 space-y-2">{q.data?.map((k) => (
        <li key={k.kode} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-stone-200 p-3 text-sm">
          <div className="min-w-52 flex-1"><div className="font-mono font-bold text-stone-900">{k.kode}</div><div className="text-xs text-stone-600">{k.jenis === 'akses' ? pilih(`${NAMA_VARIAN[k.varian][0]} ${k.nilai} hari`, `${NAMA_VARIAN[k.varian][1]} for ${k.nilai} days`) : pilih(`Diskon ${k.nilai}%`, `${k.nilai}% off`)} · {pilih(`dipakai ${k.terpakai} dari ${k.kuota}`, `used ${k.terpakai} of ${k.kuota}`)}{k.organisasi && ` · ${k.organisasi}`}{k.sampai && ` · ${pilih('sampai', 'until')} ${new Date(k.sampai).toLocaleDateString(pilih('id-ID', 'en-GB'), { dateStyle: 'medium' })}`}{k.catatan && ` · ${k.catatan}`}</div></div>
          {!k.aktif && <Label warna="merah">{pilih('Dimatikan', 'Off')}</Label>}
          <Tombol kecil varian="kedua" ikon={<Copy className="size-3.5" />} onClick={() => salin(`${location.origin}/langganan?kode=${k.kode}`)}>{pilih('Salin tautan', 'Copy link')}</Tombol>
          <Tombol kecil varian="hantu" onClick={() => atur(k)}>{k.aktif ? pilih('Matikan', 'Turn off') : pilih('Nyalakan', 'Turn on')}</Tombol>
        </li>
      ))}</ul>
    </section>
  );
}
