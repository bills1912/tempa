/** Bongkar Kode AI: kode berjalan tanpa error, tetapi angkanya mungkin salah. Pengguna menunjuk barisnya sebelum melihat jawaban. */
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { ApiError, api } from '../lib/api';
import { pilih, useBahasa } from '../lib/bahasa';
import type { InfoSaya } from '../lib/types';
import type { Dua, KunciBongkar, SoalBongkar } from '../../shared/bongkar.ts';
import { Publik } from './Publik';
import { Tunggu } from './Tunggu';

type Jawab = { baris: number; benar: boolean };
type Hasil = KunciBongkar & { benar: boolean };
const KUNCI = 'tempa-bongkar';
const baca = (): Record<string, Jawab> => { try { return JSON.parse(localStorage.getItem(KUNCI) ?? '{}'); } catch { return {}; } };
const d = (x: Dua) => pilih(x[0], x[1]);

type Peta = Record<string, Jawab>;
export function Bongkar({ info }: { info: InfoSaya }) {
  useBahasa();
  const [kueri, setKueri] = useSearchParams();
  const pro = Boolean(info.pengguna) && kueri.get('set') === 'pro';
  const dasar = useQuery({ queryKey: ['bongkar'], queryFn: () => api.get<SoalBongkar[]>('/publik/bongkar'), staleTime: Infinity, enabled: !pro });
  const isiPro = useQuery({ queryKey: ['bongkar-pro'], queryFn: () => api.get<{ soal: SoalBongkar[]; jawab: Peta }>('/isi/bongkar'), refetchOnWindowFocus: false, enabled: pro, retry: false });
  const q = pro ? isiPro : dasar;
  const terkunci = q.error instanceof ApiError && q.error.status === 402;
  const JUDUL = pilih('Bongkar Kode AI', 'Break the AI Code');
  return (
    <Publik info={info} judul={JUDUL}>
      <div className="bk-kepala">
        <h1>{JUDUL}</h1>
        <p>{pilih('Kode di bawah berjalan tanpa error. Angkanya belum tentu benar. Tunjuk baris yang salah, atau katakan kodenya sudah benar, sebelum melihat jawabannya.', 'The code below runs without errors. That does not mean the number is right. Point at the wrong line, or say the code is fine, before you see the answer.')}</p>
        {info.pengguna && <div className="bk-set" role="group" aria-label={pilih('Kumpulan soal', 'Problem set')}>{([[false, pilih('10 soal dasar', '10 basic problems')], [true, pilih('20 soal Pro', '20 Pro problems')]] as const).map(([v, t]) => <button key={t} type="button" className="tmb tmb-kecil" aria-pressed={pro === v} onClick={() => setKueri(v ? { set: 'pro' } : {}, { replace: true })}>{t}</button>)}</div>}
      </div>
      {terkunci ? <div className="panel" style={{ padding: 24 }}><p>{pilih('20 soal lanjutan ini termasuk paket Pro.', 'These 20 advanced problems are part of the Pro plan.')}</p><p style={{ marginTop: 16 }}><Link className="tmb tmb-biru" to="/langganan?paket=pro-1">{pilih('Lihat paket Pro', 'See the Pro plan')}</Link></p></div>
        : q.error ? <p className="pesan pesan-galat" role="alert">{pilih('Soalnya belum bisa dimuat. ', 'The problems could not load. ')}<button className="taut" onClick={() => q.refetch()}>{pilih('Coba lagi', 'Try again')}</button></p>
        : pro ? isiPro.data && <Permainan key="pro" info={info} soal={isiPro.data.soal} awal={isiPro.data.jawab} pro />
        : dasar.data && <Permainan key="dasar" info={info} soal={dasar.data} awal={baca()} />}
      <p style={{ marginTop: 34, fontSize: 15 }}>{pilih('Contoh kode disusun untuk latihan ini dan meniru kesalahan yang umum pada kode buatan AI. Semua angkanya berasal dari kode yang benar-benar dijalankan.', 'The code samples were written for this exercise and mimic mistakes common in AI-generated code. Every number comes from code that was actually run.')}</p>
    </Publik>
  );
}

function Permainan({ info, soal, awal, pro }: { info: InfoSaya; soal: SoalBongkar[]; awal: Peta; pro?: boolean }) {
  const [jawab, setJawab] = useState(awal);
  const [i, setI] = useState<number | null>(null);
  const [baris, setBaris] = useState<number | null>(null);
  const [hasil, setHasil] = useState<Hasil | null>(null);
  const [galat, setGalat] = useState(''), [proses, setProses] = useState(false), [salin, setSalin] = useState(false);
  const atas = useRef<HTMLDivElement>(null), putusan = useRef<HTMLDivElement>(null);
  const kini = i ?? Math.max(0, soal.findIndex((s) => !jawab[s.id]));
  const tamat = soal.length > 0 && soal.every((s) => jawab[s.id]) && i === null;
  const s = soal[kini];
  useEffect(() => { if (hasil) putusan.current?.focus(); }, [hasil]);
  const kirim = async (b: number) => {
    if (!s) return;
    setProses(true); setGalat('');
    try {
      const h = await api.post<Hasil>(`/${pro ? 'isi' : 'publik'}/bongkar/${s.id}`, { baris: b });
      setBaris(b); setHasil(h); setI(kini);
      const baru = { ...jawab, [s.id]: { baris: b, benar: h.benar } };
      setJawab(baru); if (!pro) try { localStorage.setItem(KUNCI, JSON.stringify(baru)); } catch { /* */ }
    } catch (e) { setGalat((e as Error).message); } finally { setProses(false); }
  };
  const lanjut = () => { setHasil(null); setBaris(null); setI(soal.findIndex((x) => !jawab[x.id]) < 0 ? null : soal.findIndex((x) => !jawab[x.id])); atas.current?.scrollIntoView(); };
  const skor = soal.filter((x) => jawab[x.id]?.benar).length;
  const ulang = () => { setJawab({}); setHasil(null); setBaris(null); setI(0); if (!pro) try { localStorage.removeItem(KUNCI); } catch { /* */ } };
  return (
    <div ref={atas} className="bk-main">
      {soal.length > 0 && <div className="bk-maju" role="img" aria-label={pilih(`${soal.filter((x) => jawab[x.id]).length} dari ${soal.length} soal dijawab`, `${soal.filter((x) => jawab[x.id]).length} of ${soal.length} problems answered`)}>{soal.map((x, k) => <i key={x.id} data-k={jawab[x.id] ? (jawab[x.id].benar ? 'benar' : 'salah') : k === kini && !tamat ? 'kini' : ''} />)}</div>}

      {tamat ? (
        <section>
          <div className="panel" style={{ padding: 24 }}>
            <p className="bk-hasil">{skor}/{soal.length}</p>
            <p style={{ maxWidth: '40em', marginTop: 14 }}>{skor >= soal.length * 0.9 ? pilih('Matamu tajam. Kesalahan yang diam-diam lolos jarang bisa mengecohmu.', 'You have a sharp eye. Silent mistakes rarely get past you.') : skor >= soal.length * 0.6 ? pilih('Lumayan. Beberapa kesalahan masih lolos, dan di pekerjaan nyata tidak ada error yang akan memberi tahu.', 'Not bad. A few mistakes still slipped through, and at work no error would have told you.') : pilih('Banyak kesalahan yang lolos. Ini wajar kalau sehari-hari kodenya ditulis AI, dan bisa dilatih lagi.', 'Many mistakes slipped through. That is normal when AI writes your code every day, and you can train it back.')}</p>
            <div className="bk-aksi">
              <button className="tmb tmb-bara" onClick={async () => { try { await navigator.clipboard.writeText(pilih(`Saya menangkap ${skor} dari ${soal.length} kode AI yang angkanya mencurigakan. Kamu berapa? ${location.origin}/bongkar`, `I judged ${skor} of ${soal.length} suspicious AI code samples correctly. How about you? ${location.origin}/bongkar`)); setSalin(true); } catch { /* */ } }}>{salin ? pilih('Tersalin', 'Copied') : pilih('Salin hasil untuk dibagikan', 'Copy result to share')}</button>
              <button className="tmb" onClick={ulang}>{pilih('Ulangi dari awal', 'Start over')}</button>
              {info.pengguna && !pro && <Link className="tmb tmb-biru" to="/bongkar?set=pro">{pilih('Lanjut ke 20 soal Pro', 'Go on to the 20 Pro problems')}</Link>}
              {info.pengguna && pro && <Link className="tmb tmb-biru" to="/ujian/python">{pilih('Ambil ujian sertifikat', 'Take the certificate exam')}</Link>}
              {info.pengguna && <Link className="tmb" to="/">{pilih('Ke aplikasi', 'Open the app')}</Link>}
            </div>
          </div>
          {!info.pengguna && info.jual?.mode === 'tunggu' && <Tunggu asal="bongkar" turnstile={info.turnstile} />}
          {!info.pengguna && info.jual?.mode === 'buka' && <p style={{ marginTop: 24 }}><Link className="tmb tmb-biru" to="/daftar">{pilih('Buat akun gratis', 'Create a free account')}</Link></p>}
        </section>
      ) : s && (
        <div className="bk">
          <section className="panel">
            <p>{pilih(`Soal ${kini + 1} dari ${soal.length}`, `Problem ${kini + 1} of ${soal.length}`)}</p>
            <h2>{d(s.judul)}</h2>
            <h3>{pilih('Permintaan ke AI', 'What the AI was asked')}</h3><p>{d(s.minta)}</p>
            <h3>Data</h3><pre tabIndex={0}>{s.data}</pre>
            <h3>{pilih('Hasil yang keluar', 'The output')}</h3><pre tabIndex={0}>{s.keluaran}</pre>
          </section>
          <section>
            <div className="bk-kode" tabIndex={hasil ? 0 : undefined} role="group" aria-label={pilih('Kode, pilih satu baris', 'Code, pick one line')}>
              {s.kode.split('\n').map((x, k) => {
                const n = k + 1, st = hasil ? (hasil.baris.includes(n) ? 'benar' : baris === n ? 'salah' : '') : baris === n ? 'pilih' : '';
                return <button key={n} type="button" disabled={!!hasil || proses} aria-pressed={baris === n} data-k={st} onClick={() => setBaris(n)}><span>{n}</span><span>{x || ' '}</span></button>;
              })}
            </div>
            {!hasil ? (
              <div className="bk-aksi">
                <button className="tmb tmb-bara" disabled={!baris || proses} onClick={() => baris && kirim(baris)}>{baris ? pilih(`Baris ${baris} salah`, `Line ${baris} is wrong`) : pilih('Pilih satu baris', 'Pick a line')}</button>
                <button className="tmb" disabled={proses} onClick={() => kirim(0)}>{pilih('Kodenya sudah benar', 'The code is correct')}</button>
              </div>
            ) : (
              <div className="panel" ref={putusan} tabIndex={-1} style={{ marginTop: 18 }}>
                <h2>{hasil.benar ? pilih('Tepat', 'Correct') : hasil.baris.length ? pilih(`Lolos dari matamu: baris ${hasil.baris.join(', ')}`, `You missed it: line ${hasil.baris.join(', ')}`) : pilih('Kodenya ternyata benar', 'The code was actually fine')}</h2>
                <p style={{ marginTop: 8 }}>{d(hasil.sebab)}</p>
                {hasil.baris.length > 0 && <>
                  <div className="bk-banding"><div><h3>{pilih('Hasil kode AI', 'AI output')}</h3><pre tabIndex={0}>{s.keluaran}</pre></div><div><h3>{pilih('Seharusnya', 'Should be')}</h3><pre tabIndex={0}>{hasil.seharusnya}</pre></div></div>
                  <h3>{pilih('Perbaikannya', 'The fix')}</h3><pre tabIndex={0}>{hasil.betul}</pre>
                </>}
                <h3>{pilih('Cara menangkapnya lain kali', 'How to catch it next time')}</h3><p>{d(hasil.cek)}</p>
                <div className="bk-aksi"><button className="tmb tmb-biru" onClick={lanjut}>{soal.filter((x) => jawab[x.id]).length >= soal.length ? pilih('Lihat hasil', 'See your result') : pilih('Soal berikutnya', 'Next problem')}</button></div>
              </div>
            )}
            {galat && <p className="pesan pesan-galat" role="alert">{galat}</p>}
          </section>
        </div>
      )}
    </div>
  );
}
