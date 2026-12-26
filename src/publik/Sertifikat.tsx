/** Halaman sertifikat yang bisa diperiksa siapa pun dan dicetak. */
import { useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { ApiError, api } from '../lib/api';
import { pilih, useBahasa } from '../lib/bahasa';
import type { InfoSaya } from '../lib/types';
import type { SertifikatPublik } from '../../shared/sertifikat.ts';
import { Lembar } from './Lembar';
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
        <Lembar s={s} />
        <div className="bk-aksi srt-aksi">
          <button className="tmb tmb-biru" onClick={() => window.print()}>{pilih('Cetak atau simpan PDF', 'Print or save as PDF')}</button>
          <button className="tmb" onClick={async () => { try { await navigator.clipboard.writeText(alamat); setSalin(true); } catch { /* */ } }}>{salin ? pilih('Tersalin', 'Copied') : pilih('Salin tautan', 'Copy link')}</button>
          {info.pengguna && <Link className="tmb" to="/sertifikat">{pilih('Semua sertifikatku', 'All my certificates')}</Link>}
        </div>
      </>}
    </Publik>
  );
}
