/** Lembar sertifikat: dipakai halaman publik dan pratinjau di menu Sertifikat. */
import '@fontsource/jersey-15';
import './publik.css';
import { pilih, useBahasa } from '../lib/bahasa';
import { Logo } from '../components/Logo';
import { TOPIK, type Topik } from '../../shared/ujian.ts';
import type { SertifikatPublik } from '../../shared/sertifikat.ts';

export function Lembar({ s, contoh = false }: { s: SertifikatPublik; contoh?: boolean }) {
  useBahasa();
  const modul = s.jenis === 'modul', bahasa = s.bahasa === 'rust' ? 'Rust' : 'Python';
  return (
    <article className={`srt srt-${s.bahasa}`} translate="no">
      <header><Logo className="atas-logo" /><b>Tempa</b><span className={contoh ? 'srt-contoh' : undefined}>{contoh ? pilih('Pratinjau', 'Preview') : s.kode}</span></header>
      <p className="srt-jenis">{modul ? pilih('Sertifikat penyelesaian modul', 'Certificate of module completion') : pilih('Sertifikat kelulusan ujian akhir', 'Final exam certificate')}</p>
      <p>{pilih('Diberikan kepada', 'Awarded to')}</p>
      <h1>{s.nama}</h1>
      {modul ? <>
        <p>{pilih(`atas selesainya modul ${bahasa}`, `for completing the ${bahasa} module`)}</p>
        <h2>{pilih(...s.judul)}</h2>
        <ul><li><span>{pilih('Latihan yang lulus', 'Exercises passed')}</span><b>{s.skor}/{s.total}</b></li><li><span>{pilih('Perkiraan waktu belajar', 'Estimated study time')}</span><b>{Math.max(1, Math.round(s.menit / 60))} {pilih('jam', 'hours')}</b></li></ul>
      </> : <>
        <p>{pilih(`atas kelulusan ujian akhir ${s.judul[0]} dengan nilai`, `for passing the ${s.judul[1]} final exam with a score of`)} <b>{s.skor}/{s.total}</b></p>
        <ul>{(Object.keys(TOPIK) as Topik[]).filter((t) => s.rincian[t]).map((t) => <li key={t}><span>{pilih(...TOPIK[t])}</span><b>{s.rincian[t]![0]}/{s.rincian[t]![1]}</b></li>)}</ul>
      </>}
      <footer>
        <span>{contoh ? pilih('Tanggal terbit', 'Issue date') : new Date(s.dibuat).toLocaleDateString(pilih('id-ID', 'en-GB'), { dateStyle: 'long' })}</span>
        <span>{modul ? pilih('Latihan diperiksa otomatis di browser peserta, tanpa ujian dan tanpa pengawas.', 'Exercises are checked automatically in the learner’s browser, without an exam or a proctor.') : pilih('Ujian online tanpa pengawas, dinilai di server Tempa.', 'Unproctored online exam, graded on the Tempa server.')}</span>
        <span>{location.host}/sertifikat/{s.kode}</span>
      </footer>
    </article>
  );
}
