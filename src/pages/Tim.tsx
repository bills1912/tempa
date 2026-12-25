/** Pantauan progres tim (admin & mentor) — berguna saat Tempa dipakai di perusahaan/kelas. */
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { Flame, Search, Users } from 'lucide-react';
import { api } from '../lib/api';
import { BAHASA, BAHASA_KURIKULUM, type Bahasa } from '../../shared/kurikulum/index.ts';
import { AngkaNaik, Avatar, JudulHalaman, Kosong, Label, Masukan, bertahap, muncul } from '../components/ui';
import { fmt, relatif } from '../lib/format';
import { tx } from '../lib/bahasa';

type Anggota = { id: number; username: string; nama: string; peran: string; rating: number; dikuasai: number; total: number; latihan: number; totalLatihan: number; beruntun: number; menit7: number; tierSertifikat: number; terakhir: number | null; bahasa: Record<Bahasa, number> };

export function Tim() {
  const q = useQuery({ queryKey: ['tim'], queryFn: () => api.get<Anggota[]>('/tim') });
  const [cari, setCari] = useState('');
  const data = useMemo(() => (q.data ?? []).filter((a) => `${a.nama} ${a.username}`.toLowerCase().includes(cari.toLowerCase())).sort((a, b) => b.rating - a.rating), [q.data, cari]);
  const rata = data.length ? data.reduce((s, a) => s + a.rating, 0) / data.length : 0;
  return (
    <div>
      <JudulHalaman judul={tx("Tim")} sub={tx("Ringkasan kemampuan setiap anggota — rating, tantangan dikuasai, dan kebiasaan latihan 7 hari terakhir.")} aksi={<div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" /><Masukan className="pl-9" placeholder={tx("Cari anggota")} value={cari} onChange={(e) => setCari(e.target.value)} /></div>} />
      <div className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="kartu p-5"><div className="text-xs font-semibold text-stone-500">{tx("Anggota aktif")}</div><div className="text-3xl font-extrabold"><AngkaNaik nilai={data.length} /></div></div>
        <div className="kartu p-5"><div className="text-xs font-semibold text-stone-500">{tx("Rata-rata rating")}</div><div className="text-3xl font-extrabold text-aksen-600"><AngkaNaik nilai={rata} /></div></div>
        <div className="kartu p-5"><div className="text-xs font-semibold text-stone-500">{tx("Latihan minggu ini")}</div><div className="text-3xl font-extrabold"><AngkaNaik nilai={data.reduce((s, a) => s + a.menit7, 0)} /> <span className="text-sm text-stone-400">{tx("menit")}</span></div></div>
      </div>
      {!data.length && !q.isLoading ? <Kosong ikon={<Users className="size-7" />} judul={tx("Belum ada anggota")} teks={tx("Undang anggota dari Pengaturan → Undangan & pendaftaran.")} /> : (
        <motion.div variants={bertahap(0.04)} initial="hidden" animate="show" className="kartu overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-stone-500"><th className="px-5 py-3 font-semibold">#</th><th className="px-3 py-3 font-semibold">{tx("Anggota")}</th><th className="px-3 py-3 text-right font-semibold">Rating</th><th className="px-3 py-3 text-right font-semibold">{tx("Dikuasai")}</th>
              <th className="px-3 py-3 text-right font-semibold">{tx("Latihan modul")}</th>{BAHASA_KURIKULUM.map((l) => <th key={l} className="px-3 py-3 text-right font-semibold">{BAHASA[l]}</th>)}<th className="px-3 py-3 text-right font-semibold">{tx("7 hari")}</th><th className="px-5 py-3 font-semibold">{tx("Terakhir")}</th></tr></thead>
            <tbody>
              {data.map((a, i) => (
                <motion.tr key={a.id} variants={muncul} className="border-t border-stone-100 hover:bg-aksen-50/40">
                  <td className="px-5 py-3 font-bold text-stone-400">{i + 1}</td>
                  <td className="px-3 py-3"><div className="flex items-center gap-3"><Avatar nama={a.nama} /><div><div className="font-semibold">{a.nama}</div><div className="text-xs text-stone-400">@{a.username} · {a.peran}</div></div></div></td>
                  <td className="px-3 py-3 text-right font-extrabold text-aksen-600 angka">{fmt(a.rating)}</td>
                  <td className="px-3 py-3 text-right angka">{a.dikuasai}/{a.total}</td>
                  <td className="px-3 py-3 text-right angka">{a.latihan}/{a.totalLatihan}</td>
                  {BAHASA_KURIKULUM.map((l) => <td key={l} className="px-3 py-3 text-right angka">{a.bahasa[l]}%</td>)}
                  <td className="px-3 py-3 text-right angka">{a.menit7}m {a.beruntun > 1 && <Label warna="aksen"><Flame className="size-3" />{a.beruntun}</Label>}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-xs text-stone-500">{relatif(a.terakhir)}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}
    </div>
  );
}
