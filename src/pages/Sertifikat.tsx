/** Menu Sertifikat: galeri sertifikat yang sudah dan belum diperoleh. Ujian akhirnya ada di halaman Modul tiap bahasa. */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Award, Eye, Lock } from 'lucide-react';
import { api } from '../lib/api';
import { pilih, useBahasa } from '../lib/bahasa';
import { useBelajar } from '../lib/belajar';
import { useAkses } from '../lib/isi';
import { useSaya } from '../lib/hooks';
import { useUmpan } from '../components/umpan';
import { Jendela, JudulHalaman, Tombol, cx } from '../components/ui';
import { LogoBahasa } from '../components/LogoBahasa';
import { MemuatIsi } from '../components/Terkunci';
import { Lembar } from '../publik/Lembar';
import { MODUL_PER_BAHASA } from '../../shared/modul/index.ts';
import { UJIAN, UJIAN_BAHASA, type BahasaUjian } from '../../shared/ujian.ts';
import { JUDUL_MODUL_EN, type SertifikatPublik, type SertifikatSaya } from '../../shared/sertifikat.ts';

type Butir = { id: string; jenis: 'ujian' | 'modul'; bahasa: BahasaUjian; judul: [string, string]; menit: number; lulus: number; total: number; kode?: string; terkunci: boolean; ke: string };
type Saring = 'semua' | 'sudah' | 'belum';

export function MenuSertifikat() {
  useBahasa();
  const { progres } = useBelajar(), akses = useAkses(), qc = useQueryClient(), ke = useNavigate();
  const { beritahu, konfirmasi } = useUmpan();
  const nama = useSaya().data?.pengguna?.nama ?? '';
  const q = useQuery({ queryKey: ['sertifikat-saya'], queryFn: () => api.get<SertifikatSaya>('/sertifikat-saya') });
  const [saring, setSaring] = useState<Saring>('semua'), [lihat, setLihat] = useState<Butir | null>(null), [proses, setProses] = useState('');
  if (!q.data) return <MemuatIsi galat={q.error} ulang={() => q.refetch()} />;
  const punya = new Map(q.data.daftar.map((x) => [`${x.jenis}:${x.acuan}`, x.kode]));
  const daftar = (b: BahasaUjian): Butir[] => [
    { id: b, jenis: 'ujian', bahasa: b, judul: [UJIAN_BAHASA[b].nama, UJIAN_BAHASA[b].nama], menit: 0, lulus: 0, total: UJIAN.total, kode: punya.get(`ujian:${b}`), terkunci: !akses.penuh, ke: `/modul?bahasa=${b}` },
    ...MODUL_PER_BAHASA(b).map((m): Butir => {
      const lulus = (id: string) => { const t = progres.terbaik[id]; return !!t && t.n > 0 && t.p === t.n; };
      const lanjut = m.pelajaran.find((c) => !lulus(c.id)) ?? m.pelajaran[0]!, judul = m.judul.replaceAll('`', '');
      return { id: m.id, jenis: 'modul', bahasa: b, judul: [judul, JUDUL_MODUL_EN[m.id] ?? judul], menit: m.pelajaran.reduce((n, c) => n + c.minutes, 0), lulus: m.pelajaran.filter((c) => lulus(c.id)).length, total: m.pelajaran.length, kode: punya.get(`modul:${m.id}`), terkunci: !akses.soal(m.pelajaran[0]!), ke: `/modul/${lanjut.id}` };
    }),
  ];
  const semua = { python: daftar('python'), rust: daftar('rust') }, rata = [...semua.python, ...semua.rust];
  const sudah = rata.filter((x) => x.kode).length;
  const ambil = async (x: Butir) => {
    if (!(await konfirmasi({ judul: pilih('Ambil sertifikat ini?', 'Get this certificate?'), pesan: pilih(`Nama yang tercetak: ${nama}. Setelah terbit, namanya tidak bisa diganti. Ubah dulu di Pengaturan, tab Data progres, bila belum sesuai.`, `Name to be printed: ${nama}. It cannot be changed once issued. Change it first in Settings, Progress data tab, if needed.`), tombol: pilih('Ambil sertifikat', 'Get certificate') }))) return;
    setProses(x.id);
    try { const s = await api.post<SertifikatPublik>(`/sertifikat-saya/modul/${x.id}`); await qc.invalidateQueries({ queryKey: ['sertifikat-saya'] }); ke(`/sertifikat/${s.kode}`); } catch (e) { beritahu('galat', (e as Error).message); }
    setProses('');
  };
  const contoh = (x: Butir): SertifikatPublik => ({ kode: 'TMP-XXXXX-XXXXX', jenis: x.jenis, bahasa: x.bahasa, judul: x.judul, nama, skor: x.total, total: x.total, menit: x.menit, rincian: {}, dibuat: 0 });
  return (
    <div translate="no">
      <JudulHalaman judul={pilih('Sertifikat', 'Certificates')} sub={pilih('Selesaikan semua latihan sebuah modul untuk mendapat sertifikatnya. Tiap bahasa punya satu sertifikat ujian akhir.', 'Finish every exercise in a module to get its certificate. Each language has one final exam certificate.')} />
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <p className="mr-3 text-sm font-semibold text-stone-700"><b className="angka text-2xl font-extrabold text-stone-900">{sudah}</b> {pilih(`dari ${rata.length} sudah diperoleh`, `of ${rata.length} earned`)}</p>
        {([['semua', pilih('Semua', 'All')], ['sudah', pilih('Sudah diperoleh', 'Earned')], ['belum', pilih('Belum diperoleh', 'Not yet earned')]] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={saring === k} onClick={() => setSaring(k)} className={cx('min-h-11 rounded-full border px-4 text-sm font-semibold', saring === k ? 'border-aksen-500 bg-aksen-50 text-aksen-800' : 'border-stone-200 bg-permukaan text-stone-700')}>{l}</button>)}
      </div>
      {saring === 'sudah' && !sudah && <p className="kartu max-w-2xl p-6 text-[15px] text-stone-700">{pilih('Belum ada sertifikat. Modul Python pertama gratis dan bisa langsung kamu kerjakan.', 'No certificates yet. The first Python module is free and ready to start.')} <Link className="font-semibold underline" to="/modul">{pilih('Buka Modul Belajar', 'Open Learning Modules')}</Link></p>}
      {(['python', 'rust'] as const).map((b) => {
        const tampil = semua[b].filter((x) => saring === 'semua' || (saring === 'sudah') === Boolean(x.kode));
        return tampil.length > 0 && (
          <section key={b} className="mb-10">
            <h2 className="mb-4 flex items-center gap-3 text-lg font-extrabold text-stone-900"><LogoBahasa bahasa={b} className="size-8" />{b === 'rust' ? 'Rust' : 'Python'}<span className="angka text-sm font-semibold text-stone-600">{semua[b].filter((x) => x.kode).length}/{semua[b].length}</span></h2>
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{tampil.map((x) => {
              const siap = x.jenis === 'modul' && !x.kode && x.lulus === x.total;
              return (
                <li key={x.jenis + x.id} className="kartu flex flex-col overflow-hidden">
                  <button type="button" onClick={() => (x.kode ? ke(`/sertifikat/${x.kode}`) : setLihat(x))} aria-label={`${x.kode ? pilih('Buka sertifikat', 'Open certificate') : pilih('Pratinjau sertifikat', 'Preview certificate')}: ${pilih(...x.judul)}`} className="srt-meja">
                    <span aria-hidden className={cx('srt-mini', `srt-${x.bahasa}`, !x.kode && !siap && 'srt-belum')}>
                      <span>{x.jenis === 'ujian' ? pilih('Ujian akhir', 'Final exam') : pilih('Modul', 'Module')} {x.bahasa === 'rust' ? 'Rust' : 'Python'}</span><b>{nama}</b><i>{pilih(...x.judul)}</i>
                      <em>{x.kode || siap ? <Award /> : <Lock />}</em>
                    </span>
                  </button>
                  <div className="flex flex-1 flex-col p-4">
                    <span className="text-xs font-semibold text-stone-600">{x.jenis === 'ujian' ? pilih('Ujian akhir', 'Final exam') : pilih('Modul', 'Module')}{x.terkunci && !x.kode ? ` · ${x.jenis === 'ujian' ? 'Pro' : pilih('Reguler', 'Regular')}` : ''}</span>
                    <h3 className="mt-0.5 font-extrabold leading-snug text-stone-900">{pilih(...x.judul)}</h3>
                    {x.jenis === 'modul' && !x.kode && <div className="mt-3"><div className="flex justify-between text-xs font-semibold text-stone-600"><span>{pilih('Latihan lulus', 'Exercises passed')}</span><span className="angka">{x.lulus}/{x.total}</span></div><div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-100"><div className="h-full rounded-full bg-aksen-500" style={{ width: `${(x.lulus / x.total) * 100}%` }} /></div></div>}
                    {x.jenis === 'ujian' && !x.kode && <p className="mt-2 text-sm text-stone-600">{pilih('Didapat setelah lulus ujian akhir di halaman Modul Belajar.', 'Earned by passing the final exam on the Learning Modules page.')}</p>}
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-4">
                      {x.kode ? <Link to={`/sertifikat/${x.kode}`}><Tombol kecil ikon={<Award className="size-3.5" />}>{pilih('Buka sertifikat', 'Open certificate')}</Tombol></Link>
                        : siap ? <Tombol kecil memuat={proses === x.id} ikon={<Award className="size-3.5" />} onClick={() => ambil(x)}>{pilih('Ambil sertifikat', 'Get certificate')}</Tombol>
                        : <Link to={x.ke}><Tombol kecil varian="kedua" ikon={<ArrowRight className="size-3.5" />}>{x.jenis === 'ujian' ? pilih('Buka modul', 'Open modules') : x.lulus ? pilih('Lanjutkan', 'Continue') : pilih('Mulai belajar', 'Start learning')}</Tombol></Link>}
                      {!x.kode && <button type="button" onClick={() => setLihat(x)} className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-stone-700 underline"><Eye className="size-4" />{pilih('Pratinjau', 'Preview')}</button>}
                    </div>
                  </div>
                </li>
              );
            })}</ul>
          </section>
        );
      })}
      <Jendela buka={!!lihat} tutup={() => setLihat(null)} judul={<span translate="no">{pilih('Pratinjau sertifikat', 'Certificate preview')}</span>} lebar="max-w-4xl">{lihat && <Lembar s={contoh(lihat)} contoh />}</Jendela>
    </div>
  );
}
