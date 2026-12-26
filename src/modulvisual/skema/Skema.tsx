/** Pemutar skema: beberapa gambar teknis berurutan, tiap gambar beberapa langkah, dengan penjelasan dan narasi suara per langkah. */
import '@fontsource-variable/google-sans-code';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { pilih, useBahasa } from '../../lib/bahasa';
import { tandaiEnglish } from '../../lib/terjemahKonten';
import { TeksKaya, cx } from '../../components/ui';
import { aturSuara, pemutar, rekaman, useSuaraNyala } from '../suara';
import { NASKAH, tampil } from './naskah';

export type Pilih = <T>(id: T, en: T) => T;
export type Gambar = { nama: string; lukis: (k: number) => ReactNode };
export type IsiSkema = (t: Pilih) => Gambar[];
const LAJU = [1, 1.25, 1.5, 0.75];

export function Skema({ isi, materi }: { isi: IsiSkema; materi: string }) {
  const bahasa = useBahasa();
  const gambar = useMemo(() => {
    const g = isi((a, b) => (bahasa === 'en' ? b : a)).map((x, a) => ({ ...x, langkah: NASKAH[materi]![a]!.map(([id, en]) => tampil(bahasa === 'en' ? en : id)) }));
    if (bahasa === 'en') tandaiEnglish(g.flatMap((x) => [x.nama, ...x.langkah]));
    return g;
  }, [isi, bahasa, materi]);
  const rata = useMemo(() => gambar.flatMap((g, a) => g.langkah.map((_, k) => [a, k] as const)), [gambar]);
  const [n, setN] = useState(0), [main, setMain] = useState(false), [laju, setLaju] = useState(1);
  const [a, k] = rata[n]!, g = gambar[a]!, kata = g.langkah[k]!, akhir = n === rata.length - 1;
  const wadah = useRef<HTMLElement>(null);
  const [lihat, setLihat] = useState(false), [mulai, setMulai] = useState(false);

  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setLihat(e!.isIntersecting), { threshold: 0.4 });
    o.observe(wadah.current!);
    return () => o.disconnect();
  }, []);
  const nyala = useSuaraNyala(), [gagal, setGagal] = useState(false), saya = useRef({}).current;
  const rek = (x: number) => (rata[x] ? rekaman(bahasa, `skema-${materi}-${rata[x][0]}-${rata[x][1]}`) : undefined);
  const bersuara = !!rek(0);
  const klip = nyala && !gagal ? rek(n) : undefined, lajuKini = useRef(laju);
  lajuKini.current = laju;
  const lanjut = useRef(() => {});
  lanjut.current = () => { if (akhir) setMain(false); else setN((x) => x + 1); };

  useEffect(() => {
    if (!main || !lihat) return;
    if (!klip) { const t = setTimeout(() => lanjut.current(), (1900 + kata.length * 55) / laju); return () => clearTimeout(t); }
    let t: ReturnType<typeof setTimeout> | undefined;
    if (!pemutar.lanjut(saya, klip)) pemutar.putar(saya, klip, lajuKini.current, (e) => { if (e === 'gagal') setGagal(true); else t = setTimeout(() => { pemutar.henti(saya); lanjut.current(); }, 500); });
    pemutar.siapkan(rek(n + 1));
    return () => { clearTimeout(t); pemutar.jeda(saya); };
  }, [main, lihat, n, klip, klip ? 0 : laju]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { pemutar.laju(saya, laju); }, [laju, saya]);
  useEffect(() => () => pemutar.henti(saya), [saya]);
  const ke = (x: number) => { setMulai(true); pemutar.henti(saya); setN(Math.max(0, Math.min(rata.length - 1, x))); };
  const putar = () => { setMulai(true); if (main) setMain(false); else { if (akhir && !pemutar.terjeda(saya)) setN(0); setMain(true); } };
  const kunci = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('button') && e.key === ' ') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); ke(n + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); ke(n - 1); } else if (e.key === ' ') { e.preventDefault(); putar(); }
  };
  const awal = (x: number) => rata.findIndex(([b]) => b === x);
  const tombol = 'grid size-11 place-items-center rounded-lg transition-colors hover:bg-[var(--sk-abu)] disabled:opacity-35';

  return (
    <section ref={wadah} tabIndex={0} onKeyDown={kunci} translate="no" aria-label={pilih('Skema animasi', 'Animated diagram')}
      className="skema not-prose notranslate overflow-hidden rounded-2xl border border-[var(--sk-garis)] bg-[var(--sk-kartu)] text-[var(--sk-tinta)] outline-none focus-visible:ring-2 focus-visible:ring-[#2c5cf0]">
      <header className="flex items-center gap-3 border-b border-[var(--sk-garis)] px-4 py-3">
        <h4 className="min-w-0 flex-1 text-[15px] font-bold leading-snug sm:text-base">{g.nama}</h4>
        <div className="flex shrink-0 gap-1">
          {gambar.map((x, i) => (
            <button key={i} type="button" onClick={() => ke(awal(i))} aria-current={i === a ? 'step' : undefined} aria-label={x.nama} title={x.nama}
              className={cx('grid size-8 place-items-center rounded-md border text-[13px] font-bold transition-colors', i === a ? 'border-[var(--sk-tepi-kuning)] bg-[#ffcf4d] text-[#1a2045]' : i < a ? 'border-[var(--sk-garis)] bg-[var(--sk-abu)]' : 'border-[var(--sk-garis)] text-[var(--sk-redup)] hover:border-[var(--sk-tinta)]')}>{i + 1}</button>
          ))}
        </div>
      </header>
      <div className="relative bg-[length:20px_20px] bg-[linear-gradient(var(--sk-kisi)_1px,transparent_1px),linear-gradient(90deg,var(--sk-kisi)_1px,transparent_1px)]">
        <svg key={a} viewBox="0 0 400 300" className="skema-masuk mx-auto block w-full max-w-[640px]" role="img" aria-label={g.nama}>{g.lukis(k)}</svg>
        {!mulai && (
          <button type="button" onClick={putar} className="group absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--sk-tirai)] outline-none">
            <span className="skema-denyut grid size-20 place-items-center rounded-full bg-[var(--sk-tombol)] text-white transition-colors group-hover:bg-[#2c5cf0] group-focus-visible:ring-4 group-focus-visible:ring-[#ffcf4d]"><Play className="ml-1 size-9 fill-current" /></span>
            <span className="rounded-md bg-[var(--sk-kartu)] px-3 py-1 text-base font-bold">{pilih('Klik Play untuk memulai', 'Click Play to start')}</span>
          </button>
        )}
      </div>
      <p className="min-h-[14.5rem] border-t border-[var(--sk-garis)] px-4 py-4 text-base leading-relaxed sm:min-h-[8.6rem] sm:px-5 [&_b]:!text-[var(--sk-tinta)] [&_strong]:!text-[var(--sk-tinta)] [&_code]:!bg-[var(--sk-abu)] [&_code]:!text-[var(--sk-kode)]" aria-live={main || klip ? 'off' : 'polite'}><TeksKaya teks={kata} /></p>
      <footer className="flex items-center gap-1 border-t border-[var(--sk-garis)] px-2 py-1.5">
        <button type="button" className={tombol} onClick={() => ke(n - 1)} disabled={n === 0} aria-label={pilih('Langkah sebelumnya', 'Previous step')}><ChevronLeft className="size-5" /></button>
        <button type="button" onClick={putar} className="grid size-11 place-items-center rounded-lg bg-[var(--sk-tombol)] text-white hover:bg-[#2c5cf0]" aria-label={main ? pilih('Jeda', 'Pause') : akhir ? pilih('Putar ulang', 'Replay') : pilih('Putar', 'Play')}>{main ? <Pause className="size-5 fill-current" /> : akhir ? <RotateCcw className="size-5" /> : <Play className="ml-0.5 size-5 fill-current" />}</button>
        <button type="button" className={tombol} onClick={() => ke(n + 1)} disabled={akhir} aria-label={pilih('Langkah berikutnya', 'Next step')}><ChevronRight className="size-5" /></button>
        <div className="mx-2 flex flex-1 gap-1.5" aria-hidden>{gambar.map((x, i) => <span key={i} className="h-1 overflow-hidden rounded-full bg-[var(--sk-garis)]" style={{ flex: x.langkah.length }}><span className="block h-full rounded-full bg-[#2c5cf0] transition-[width] duration-500" style={{ width: `${i < a ? 100 : i > a ? 0 : ((k + 1) / x.langkah.length) * 100}%` }} /></span>)}</div>
        <button type="button" onClick={() => setLaju((v) => LAJU[(LAJU.indexOf(v) + 1) % LAJU.length]!)} className="h-11 min-w-12 rounded-lg text-[13px] font-bold tabular-nums hover:bg-[var(--sk-abu)]" aria-label={pilih(`Kecepatan ${laju} kali`, `Speed ${laju} times`)}>{laju}×</button>
        {bersuara && <button type="button" className={tombol} onClick={() => { setGagal(false); pemutar.henti(saya); aturSuara(!nyala); }} aria-pressed={nyala} aria-label={pilih('Suara narator', 'Narrator voice')} title={nyala ? pilih('Matikan suara', 'Mute') : pilih('Nyalakan suara', 'Turn sound on')}>{nyala ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}</button>}
      </footer>
      {bersuara && <p className="border-t border-[var(--sk-garis)] px-4 py-2 text-xs text-[var(--sk-redup)]">{gagal ? pilih('Suaranya gagal dimuat, jadi langkahnya berjalan tanpa suara.', 'The audio could not load, so the steps play without sound.') : pilih('Suara narator dibuat dengan AI (elevenlabs.io).', 'The narrator voice is made with AI (elevenlabs.io).')}</p>}
    </section>
  );
}
