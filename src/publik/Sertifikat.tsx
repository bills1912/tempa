/** Halaman sertifikat yang bisa diperiksa siapa pun dan dicetak. */
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ApiError, api } from '../lib/api';
import { pilih, useBahasa } from '../lib/bahasa';
import type { InfoSaya } from '../lib/types';
import { Logo } from '../components/Logo';
import { TOPIK, UJIAN, type SertifikatPublik, type Topik } from '../../shared/ujian.ts';
import { Publik } from './Publik';

export function Sertifikat({ info, kode }: { info: InfoSaya; kode: string }) {
  useBahasa();
  const q = useQuery({ queryKey: ['sertifikat', kode], queryFn: () => api.get<SertifikatPublik>(`/publik/sertifikat/${encodeURIComponent(kode)}`), retry: false, staleTime: Infinity });
  const [salin, setSalin] = useState(false);
  const s = q.data, alamat = `${location.origin}/sertifikat/${s?.kode ?? ''}`;
  const JUDUL = pilih('Sertifikat', 'Certificate');
  return (
    <Publik info={info} judul={s ? `${JUDUL} ${s.nama}` : JUDUL}>
      {q.error && <div className="dok"><h1>{q.error instanceof ApiError && q.error.status === 404 ? pilih('Sertifikat tidak ditemukan', 'Certificate not found') : pilih('Belum bisa dimuat', 'Could not load')}</h1><p>{pilih(`Tidak ada sertifikat Tempa dengan kode ${kode}. Periksa lagi penulisannya.`, `There is no Tempa certificate with the code ${kode}. Check the spelling.`)}</p></div>}
      {s && <>
        <p className="pesan pesan-beres srt-sah" role="status">{pilih('Sertifikat ini asli dan tercatat di Tempa.', 'This certificate is genuine and on record at Tempa.')}</p>
        <article className="srt">
          <header><Logo className="atas-logo" /><b>Tempa</b><span>{s.kode}</span></header>
          <p>{pilih('Diberikan kepada', 'Awarded to')}</p>
          <h1>{s.nama}</h1>
          <p>{pilih(`atas kelulusan ujian ${UJIAN.nama} dengan nilai`, `for passing the ${UJIAN.nama} exam with a score of`)} <b>{s.skor}/{s.total}</b></p>
          <ul>{(Object.keys(TOPIK) as Topik[]).filter((t) => s.rincian[t]).map((t) => <li key={t}><span>{pilih(...TOPIK[t])}</span><b>{s.rincian[t]![0]}/{s.rincian[t]![1]}</b></li>)}</ul>
          <footer><span>{new Date(s.dibuat).toLocaleDateString(pilih('id-ID', 'en-GB'), { dateStyle: 'long' })}</span><span>{pilih('Ujian online tanpa pengawas, dinilai di server Tempa.', 'Unproctored online exam, graded on the Tempa server.')}</span><span>{alamat.replace(/^https?:\/\//, '')}</span></footer>
        </article>
        <div className="bk-aksi srt-aksi">
          <button className="tmb tmb-biru" onClick={() => window.print()}>{pilih('Cetak atau simpan PDF', 'Print or save as PDF')}</button>
          <button className="tmb" onClick={async () => { try { await navigator.clipboard.writeText(alamat); setSalin(true); } catch { /* */ } }}>{salin ? pilih('Tersalin', 'Copied') : pilih('Salin tautan', 'Copy link')}</button>
        </div>
      </>}
    </Publik>
  );
}
