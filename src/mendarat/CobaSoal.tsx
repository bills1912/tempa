import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { pilih, useBahasa } from '../lib/bahasa';
import { jalankan as jalankanKode, type HasilJalan } from '../lib/runner';
import type { Tantangan } from '../../shared/kurikulum/index.ts';
import { TANTANGAN } from './katalog.ts';

const Editor = lazy(() => import('../components/Editor').then((m) => ({ default: m.Editor })));

const AWAL = `function rataSuhu(data) {
  var total = 0;
  for (const suhu of data) {
    total += suhu;
  }
  return total / data.length;
}
`;
const TES = `
test('1', () => assertClose(rataSuhu([30, 32, 34]), 32));
test('2', () => assertClose(rataSuhu([30, null, 34]), 32));
test('3', () => assertClose(rataSuhu([0, null, 10, null]), 5));
test('4', () => assertEq(rataSuhu([]), null));
test('5', () => assertEq(rataSuhu([null, null]), null));
`;

export function CobaSoal({ lanjut }: { lanjut: { ke: string; label: string } }) {
  useBahasa();
  const [kode, setKode] = useState(AWAL);
  const [hasil, setHasil] = useState<HasilJalan | null>(null);
  const [proses, setProses] = useState(false);
  const [petunjuk, setPetunjuk] = useState(0);
  const [dekat, setDekat] = useState(false);
  const kotak = useRef<HTMLDivElement>(null);
  const periksa = useRef<HTMLDivElement>(null);
  const kodeKini = useRef(kode);
  kodeKini.current = kode;

  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setDekat(true); o.disconnect(); } }, { rootMargin: '600px' });
    o.observe(kotak.current!);
    return () => o.disconnect();
  }, []);

  const jalankan = useCallback(async () => {
    setProses(true);
    setHasil(await jalankanKode({ lang: 'javascript', tests: TES } as Tantangan, kodeKini.current));
    setProses(false);
    if (matchMedia('(max-width: 1023px)').matches) periksa.current?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, []);

  const NAMA = [
    pilih('Rata-rata [30, 32, 34] adalah 32', 'The average of [30, 32, 34] is 32'),
    pilih('Bacaan null dilewati', 'null readings are skipped'),
    pilih('Suhu 0 tetap dihitung', 'A reading of 0 still counts'),
    pilih('Data kosong menghasilkan null', 'Empty data returns null'),
    pilih('Semua sensor mati menghasilkan null', 'All sensors down returns null'),
  ];
  const PETUNJUK = [
    pilih('null + angka dihitung sebagai 0 di JavaScript, jadi totalnya tetap jalan tetapi pembaginya salah.', 'In JavaScript null + a number counts as 0, so the total still works but the divisor is wrong.'),
    pilih('Hitung sendiri berapa bacaan yang bukan null, lalu bagi dengan jumlah itu. Kalau jumlahnya 0, kembalikan null.', 'Count the readings that are not null and divide by that count. If the count is 0, return null.'),
  ];
  const lolos = hasil?.tests.filter((t) => t.ok).length ?? 0;
  const semua = !!hasil && !hasil.error && lolos === NAMA.length;
  const lint = hasil?.lint?.[0];
  const ucapan = proses ? pilih('Sebentar, saya periksa.', 'One moment, checking.')
    : !hasil ? pilih('Jalankan dulu tesnya. Lihat bagian mana yang gagal, baru perbaiki.', 'Run the tests first. See what fails, then fix it.')
    : hasil.error ? pilih('Kodenya belum bisa dijalankan. Baca pesan error di bawah.', 'The code cannot run yet. Read the error below.')
    : semua ? (lint ? pilih('Semua tes lolos. Satu catatan: ganti var dengan let.', 'All tests pass. One note: replace var with let.') : pilih('Semua tes lolos dan kodenya rapi.', 'All tests pass and the code is clean.'))
    : pilih(`${lolos} dari ${NAMA.length} tes lolos. Sensor yang mati belum tertangani.`, `${lolos} of ${NAMA.length} tests pass. Dead sensors are not handled yet.`);

  return (
    <div ref={kotak} className="coba">
      <div className="coba-kerja">
        <div className="coba-soal">
          <h3>{pilih('Rata-rata suhu sensor', 'Average sensor temperature')}</h3>
          <p>{pilih('Sensor yang mati mengirim ', 'A dead sensor sends ')}<code>null</code>{pilih('. Fungsi ini harus menghitung rata-rata dari sensor yang hidup saja.', '. This function should average only the sensors that are alive.')}</p>
        </div>
        <div className="coba-editor">
          {dekat ? (
            <Suspense fallback={<pre>{AWAL}</pre>}>
              <Editor nilai={kode} ubah={setKode} bahasa="javascript" jalankan={jalankan} tinggi="h-[286px]" />
            </Suspense>
          ) : <pre>{AWAL}</pre>}
        </div>
        <div className="coba-aksi">
          <button type="button" className="tmb tmb-bara" onClick={jalankan} disabled={proses}>{pilih('Jalankan tes', 'Run tests')}</button>
          {petunjuk < PETUNJUK.length && <button type="button" className="tmb" onClick={() => setPetunjuk(petunjuk + 1)}>{petunjuk ? pilih('Petunjuk berikutnya', 'Next hint') : pilih('Minta petunjuk', 'Get a hint')}</button>}
          {kode !== AWAL && <button type="button" className="taut" onClick={() => { setKode(AWAL); setHasil(null); }}>{pilih('Ulangi dari awal', 'Start over')}</button>}
        </div>
        {petunjuk > 0 && <ol className="coba-petunjuk">{PETUNJUK.slice(0, petunjuk).map((p) => <li key={p}>{p}</li>)}</ol>}
      </div>
      <div ref={periksa} className="coba-periksa">
        <div className="cek">
          <img src="/img/mendarat/cek.webp" alt="" width={150} height={175} loading="lazy" />
          {hasil && !proses && <span key={String(semua) + lolos} className={semua ? 'cap cap-lolos' : 'cap cap-tolak'}>{semua ? pilih('LOLOS', 'PASSED') : pilih('DITOLAK', 'REJECTED')}</span>}
          <p className="cek-ucap" role="status">{ucapan}</p>
        </div>
        {hasil?.error ? <pre className="coba-error">{hasil.error}</pre> : (
          <ul className="tes">
            {NAMA.map((n, i) => {
              const t = hasil?.tests[i];
              return <li key={i} data-hasil={!t || proses ? 'belum' : t.ok ? 'lolos' : 'gagal'}><i aria-hidden /><span>{n}</span><b>{!t || proses ? '' : t.ok ? pilih('lolos', 'pass') : pilih('gagal', 'fail')}</b></li>;
            })}
          </ul>
        )}
        {semua && <Link className="tmb tmb-biru" to={lanjut.ke}>{pilih(`Lanjut ke ${TANTANGAN.length} tantangan`, `Continue to ${TANTANGAN.length} challenges`)}</Link>}
      </div>
    </div>
  );
}
