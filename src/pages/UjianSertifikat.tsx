/** Ujian akhir per bahasa: aturan, pengerjaan berbatas waktu, dan hasil. Penilaian sepenuhnya di server. */
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, Timer } from 'lucide-react';
import { ApiError, api } from '../lib/api';
import { pilih, useBahasa } from '../lib/bahasa';
import { useAkses } from '../lib/isi';
import { useSaya } from '../lib/hooks';
import { useUmpan } from '../components/umpan';
import { JudulHalaman, Tombol, cx } from '../components/ui';
import { MemuatIsi, Terkunci } from '../components/Terkunci';
import { MINIMAL_BENAR, TOPIK, UJIAN, UJIAN_BAHASA, type BahasaUjian, type Rincian, type StatusUjian, type Topik, type UjianBerjalan } from '../../shared/ujian.ts';

export function UjianSertifikat() {
  const { bahasa = '' } = useParams();
  return Object.hasOwn(UJIAN_BAHASA, bahasa) ? <Ujian key={bahasa} bahasa={bahasa as BahasaUjian} /> : <Navigate to="/modul" replace />;
}

function Ujian({ bahasa }: { bahasa: BahasaUjian }) {
  const uj = UJIAN_BAHASA[bahasa], output = UJIAN.total - uj.bongkar;
  useBahasa();
  const { beritahu, konfirmasi } = useUmpan();
  const qc = useQueryClient();
  const akses = useAkses(), nama = useSaya().data?.pengguna?.nama ?? '';
  const q = useQuery({ queryKey: ['ujian', bahasa], queryFn: () => api.get<StatusUjian>(`/ujian/${bahasa}`) });
  const [jalan, setJalan] = useState<UjianBerjalan | null>(null);
  const [proses, setProses] = useState(false);
  const d = q.data;
  if (!d) return <MemuatIsi galat={q.error} ulang={() => q.refetch()} />;
  if (jalan) return <Kerjakan u={jalan} selesai={(s) => { void qc.invalidateQueries({ queryKey: ['sertifikat-saya'] }); if (s) qc.setQueryData(['ujian', bahasa], s); else void q.refetch(); setJalan(null); window.scrollTo(0, 0); }} />;
  const mulai = async () => {
    if (!d.berjalan && !(await konfirmasi({ judul: pilih('Mulai ujian sekarang?', 'Start the exam now?'), pesan: pilih(`Waktunya ${UJIAN.menit} menit dan terus berjalan walau halaman ditutup. Nama di sertifikat: ${nama}.`, `You have ${UJIAN.menit} minutes and the clock keeps running even if you close the page. Name on the certificate: ${nama}.`), tombol: pilih('Mulai', 'Start') }))) return;
    setProses(true);
    try { setJalan(await api.post<UjianBerjalan>(`/ujian/${bahasa}/mulai`)); } catch (e) { beritahu('galat', (e as Error).message); void q.refetch(); }
    setProses(false);
  };
  const tunggu = d.bolehLagi > Date.now();
  return (
    <div translate="no">
      <Link to={`/modul?bahasa=${bahasa}`} className="mb-3 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-stone-600 hover:text-stone-900"><ArrowLeft className="size-4" />{pilih('Modul Belajar', 'Learning Modules')}</Link>
      <JudulHalaman judul={pilih(`Ujian akhir ${uj.nama}`, `${uj.nama} final exam`)} sub={pilih('Ujian yang dinilai di server, dengan sertifikat yang bisa diperiksa siapa pun.', 'An exam graded on the server, with a certificate anyone can check.')} />
      {d.sertifikat ? (
        <section className="kartu max-w-3xl p-6">
          <h2 className="text-xl font-extrabold">{pilih('Kamu lulus', 'You passed')}: {d.sertifikat.skor}/{d.sertifikat.total}</h2>
          <p className="mt-1 text-sm text-stone-600">{pilih('Kode sertifikat', 'Certificate code')}: <b className="font-mono">{d.sertifikat.kode}</b></p>
          <Hasil r={d.sertifikat.rincian} />
          <Link to={`/sertifikat/${d.sertifikat.kode}`} className="mt-5 inline-block"><Tombol besar ikon={<ExternalLink className="size-4" />}>{pilih('Buka sertifikat', 'Open the certificate')}</Tombol></Link>
        </section>
      ) : !akses.penuh && !d.berjalan ? <Terkunci butuh="pro" /> : (
        <>
          {d.terakhir && <section className="kartu mb-5 max-w-3xl p-6"><h2 className="text-lg font-extrabold">{pilih('Percobaan terakhir', 'Last attempt')}: {d.terakhir.skor}/{d.terakhir.total}</h2><p className="mt-1 text-sm text-stone-600">{pilih(`Batas lulus ${MINIMAL_BENAR} benar. Ulangi topik yang nilainya rendah.`, `You need ${MINIMAL_BENAR} correct to pass. Go over the topics with low scores.`)}</p><Hasil r={d.terakhir.rincian} /></section>}
          <section className="kartu max-w-3xl p-6">
            <h2 className="text-lg font-extrabold">{pilih('Aturannya', 'The rules')}</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-stone-700">
              <li>{pilih(`${output} soal: tulis output dari kode yang ditampilkan.`, `${output} questions: write the output of the code shown.`)}</li>
              {uj.bongkar > 0 && <li>{pilih(`${uj.bongkar} soal: temukan baris yang membuat angkanya salah, atau nyatakan kodenya benar.`, `${uj.bongkar} questions: find the line that makes the number wrong, or say the code is fine.`)}</li>}
              <li>{pilih(`Waktu ${UJIAN.menit} menit. Lulus dengan ${MINIMAL_BENAR} dari ${UJIAN.total} benar.`, `${UJIAN.menit} minutes. Pass with ${MINIMAL_BENAR} of ${UJIAN.total} correct.`)}</li>
              <li>{pilih('Jawaban tersimpan setiap kali kamu pindah soal.', 'Answers are saved each time you move to another question.')}</li>
              <li>{pilih(`Belum lulus? Coba lagi ${UJIAN.jedaJam} jam kemudian dengan soal lain.`, `Did not pass? Try again ${UJIAN.jedaJam} hours later with different questions.`)}</li>
              <li>{pilih('Kerjakan sendiri, tanpa menjalankan kodenya dan tanpa AI.', 'Work alone, without running the code and without AI.')}</li>
            </ul>
            <p className="mt-4 text-sm text-stone-600">{pilih('Nama di sertifikat', 'Name on the certificate')}: <b>{nama}</b>. {pilih('Ubah dulu di Pengaturan, tab Data progres, bila belum sesuai, karena setelah terbit tidak bisa diganti.', 'Change it in Settings, Progress data tab, first if needed, because it cannot be changed once issued.')}</p>
            {tunggu && !d.berjalan ? <p className="mt-4 text-sm font-semibold text-stone-700">{pilih('Bisa dicoba lagi', 'You can try again')} {new Date(d.bolehLagi).toLocaleString(pilih('id-ID', 'en-GB'), { dateStyle: 'medium', timeStyle: 'short' })}.</p>
              : <Tombol className="mt-4" besar memuat={proses} onClick={mulai}>{d.berjalan ? pilih('Lanjutkan ujian', 'Continue the exam') : pilih('Mulai ujian', 'Start the exam')}</Tombol>}
          </section>
        </>
      )}
    </div>
  );
}

function Hasil({ r }: { r: Rincian }) {
  return <dl className="mt-4 grid gap-2 sm:grid-cols-2">{(Object.keys(TOPIK) as Topik[]).filter((t) => r[t]).map((t) => <div key={t} className="flex items-center justify-between rounded-xl bg-stone-50 px-3 py-2 text-sm"><dt>{pilih(...TOPIK[t])}</dt><dd className="angka font-bold">{r[t]![0]}/{r[t]![1]}</dd></div>)}</dl>;
}

function Kerjakan({ u, selesai }: { u: UjianBerjalan; selesai: (s?: StatusUjian) => void }) {
  const { beritahu, konfirmasi } = useUmpan();
  const [n, setN] = useState(0), [jawab, setJawab] = useState(u.jawaban), [kirim, setKirim] = useState(false);
  const [geser] = useState(() => u.sekarang - Date.now());
  const [sisa, setSisa] = useState(u.batas - u.sekarang);
  const simpanan = useRef(u.jawaban), habis = useRef(false);
  const s = u.soal[n]!, terisi = (j: string | number | null | undefined) => j !== null && j !== undefined && j !== '';
  const simpan = async (i: number) => {
    const j = jawab[i] ?? null;
    if (simpanan.current[i] === j) return;
    await api.put(`/ujian/${u.id}/jawab`, { nomor: i, jawab: j });
    simpanan.current = simpanan.current.map((x, k) => (k === i ? j : x));
  };
  const galat = (e: unknown) => { if (e instanceof ApiError && e.status === 409) selesai(); else beritahu('galat', pilih('Jawaban belum tersimpan. Periksa koneksimu, lalu coba lagi.', 'Your answer was not saved. Check your connection and try again.')); };
  const pindah = (ke: number) => { simpan(n).catch(galat); setN(ke); window.scrollTo(0, 0); };
  const akhiri = async (otomatis = false) => {
    const kosong = jawab.filter((j) => !terisi(j)).length;
    if (!otomatis && !(await konfirmasi({ judul: pilih('Kumpulkan ujian?', 'Submit the exam?'), pesan: kosong ? pilih(`${kosong} soal belum dijawab.`, `${kosong} questions are unanswered.`) : pilih('Semua soal sudah dijawab.', 'Every question is answered.'), tombol: pilih('Kumpulkan', 'Submit') }))) return;
    setKirim(true);
    try { await simpan(n); selesai(await api.post<StatusUjian>(`/ujian/${u.id}/selesai`)); } catch (e) { galat(e); setKirim(false); }
  };
  useEffect(() => {
    const t = setInterval(() => {
      const x = u.batas - (Date.now() + geser); setSisa(x);
      if (x <= 0 && !habis.current) { habis.current = true; void akhiri(true); }
    }, 500);
    return () => clearInterval(t);
  });
  const mnt = Math.max(0, Math.floor(sisa / 60e3)), dtk = Math.max(0, Math.floor(sisa / 1000) % 60);
  const isi = (j: string | number | null) => setJawab((x) => x.map((y, k) => (k === n ? j : y)));
  return (
    <div translate="no" className="mx-auto max-w-3xl">
      <div className="kartu sticky top-16 z-10 flex items-center gap-3 px-4 py-3 lg:top-4">
        <b className="text-sm">{pilih('Soal', 'Question')} {n + 1}/{u.soal.length}</b>
        <span className={cx('angka ml-auto flex items-center gap-1.5 text-sm font-bold', sisa < 5 * 60e3 && 'text-rose-600')} role="timer"><Timer className="size-4" />{mnt}:{String(dtk).padStart(2, '0')}</span>
        <Tombol kecil memuat={kirim} onClick={() => akhiri()}>{pilih('Kumpulkan', 'Submit')}</Tombol>
      </div>
      <section className="kartu mt-4 p-5 sm:p-6">
        {s.jenis === 'output' ? <>
          <h2 className="text-lg font-extrabold">{s.topik === 'sql' ? pilih('Nilai apa yang dihasilkan kueri ini?', 'What value does this query return?') : pilih('Apa output kode ini?', 'What does this code print?')}</h2>
          {s.data && <pre className="mt-3 overflow-x-auto rounded-xl bg-stone-50 p-3 font-mono text-sm" tabIndex={0}>{s.data}</pre>}
          <pre className="permukaan-gelap mt-3 overflow-x-auto rounded-xl bg-arang-900 p-4 font-mono text-[14px] leading-relaxed text-stone-100" tabIndex={0}>{s.kode}</pre>
          <label htmlFor="jawab" className="mt-4 block text-sm font-bold">{pilih('Jawaban', 'Answer')}</label>
          <input id="jawab" key={n} className="mt-1 min-h-12 w-full rounded-xl border border-stone-300 bg-permukaan px-3 font-mono text-base" maxLength={200} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} value={String(jawab[n] ?? '')} onChange={(e) => isi(e.target.value)} onBlur={() => simpan(n).catch(galat)} onKeyDown={(e) => { if (e.key === 'Enter' && n < u.soal.length - 1) pindah(n + 1); }} />
          <p className="mt-1.5 text-sm text-stone-600">{pilih('Tulis persis seperti yang tampil di layar.', 'Write it exactly as it would appear on screen.')}</p>
        </> : <>
          <h2 className="text-lg font-extrabold">{pilih('Baris mana yang membuat hasilnya salah?', 'Which line makes the result wrong?')}</h2>
          <p className="mt-2 text-[15px] text-stone-700"><b>{pilih('Permintaan', 'Request')}:</b> {pilih(...s.minta)}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">{([['Data', s.data], [pilih('Hasil yang keluar', 'The output'), s.keluaran]] as const).map(([a, b]) => <div key={a} className="min-w-0"><h3 className="text-sm font-bold">{a}</h3><pre className="mt-1 overflow-x-auto rounded-xl bg-stone-50 p-3 font-mono text-sm" tabIndex={0}>{b}</pre></div>)}</div>
          <div className="permukaan-gelap mt-3 overflow-x-auto rounded-xl bg-arang-900 py-2" role="radiogroup" aria-label={pilih('Pilih satu baris', 'Pick one line')}>{s.kode.split('\n').map((x, k) => <button key={k} type="button" role="radio" aria-checked={jawab[n] === k + 1} onClick={() => isi(k + 1)} className={cx('grid min-h-10 w-full min-w-max grid-cols-[2.6rem_1fr] items-center pr-4 text-left font-mono text-[14px]', jawab[n] === k + 1 ? 'bg-amber-300 font-bold text-[#1a2045]' : 'text-stone-100 hover:bg-white/10')}><span className="text-center opacity-70">{k + 1}</span><span className="whitespace-pre">{x || ' '}</span></button>)}</div>
          <button type="button" aria-pressed={jawab[n] === 0} onClick={() => isi(0)} className={cx('mt-3 min-h-11 w-full rounded-xl border-2 px-4 text-sm font-bold', jawab[n] === 0 ? 'border-aksen-500 bg-aksen-50 text-aksen-700' : 'border-stone-200 text-stone-700')}>{pilih('Tidak ada yang salah', 'Nothing is wrong')}</button>
        </>}
        <div className="mt-5 flex justify-between"><Tombol varian="kedua" disabled={n === 0} ikon={<ChevronLeft className="size-4" />} onClick={() => pindah(n - 1)}>{pilih('Sebelumnya', 'Previous')}</Tombol><Tombol disabled={n === u.soal.length - 1} ikon={<ChevronRight className="size-4" />} onClick={() => pindah(n + 1)}>{pilih('Berikutnya', 'Next')}</Tombol></div>
      </section>
      <nav className="kartu mt-4 grid grid-cols-6 gap-2 p-4 sm:grid-cols-10" aria-label={pilih('Daftar soal', 'Question list')}>{u.soal.map((_, k) => <button key={k} type="button" onClick={() => pindah(k)} aria-current={k === n ? 'step' : undefined} aria-label={`${pilih('Soal', 'Question')} ${k + 1}, ${terisi(jawab[k]) ? pilih('terjawab', 'answered') : pilih('kosong', 'empty')}`} className={cx('angka min-h-10 rounded-lg border-2 text-sm font-bold', k === n ? 'border-aksen-600' : 'border-transparent', terisi(jawab[k]) ? 'bg-aksen-100 text-aksen-800' : 'bg-stone-100 text-stone-600')}>{k + 1}</button>)}</nav>
    </div>
  );
}
