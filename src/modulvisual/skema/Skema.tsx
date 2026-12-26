/** Pemutar skema: beberapa gambar teknis berurutan, tiap gambar beberapa langkah, dengan satu kalimat penjelasan per langkah. */
import '@fontsource-variable/google-sans-code';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { pilih, useBahasa } from '../../lib/bahasa';
import { tandaiEnglish } from '../../lib/terjemahKonten';
import { TeksKaya, cx } from '../../components/ui';

export type Pilih = <T>(id: T, en: T) => T;
export type Gambar = { nama: string; langkah: string[]; lukis: (k: number) => ReactNode };
export type IsiSkema = (t: Pilih) => Gambar[];
const LAJU = [1, 1.5, 0.75];

export function Skema({ isi }: { isi: IsiSkema }) {
  const bahasa = useBahasa();
  const gambar = useMemo(() => {
    const g = isi((a, b) => (bahasa === 'en' ? b : a));
    if (bahasa === 'en') tandaiEnglish(g.flatMap((x) => [x.nama, ...x.langkah]));
    return g;
  }, [isi, bahasa]);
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
  useEffect(() => {
    if (!main || !lihat) return;
    if (akhir) { const t = setTimeout(() => setMain(false), 400); return () => clearTimeout(t); }
    const t = setTimeout(() => setN((x) => x + 1), (1900 + kata.length * 42) / laju);
    return () => clearTimeout(t);
  }, [main, lihat, n, akhir, laju, kata.length]);
  const ke = (x: number) => { setMulai(true); setMain(false); setN(Math.max(0, Math.min(rata.length - 1, x))); };
  const putar = () => { setMulai(true); if (main) setMain(false); else { if (akhir) setN(0); setMain(true); } };
  const kunci = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('button') && e.key === ' ') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); ke(n + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); ke(n - 1); } else if (e.key === ' ') { e.preventDefault(); putar(); }
  };
  const awal = (x: number) => rata.findIndex(([b]) => b === x);
  const tombol = 'grid size-11 place-items-center rounded-lg text-[#1a2045] transition-colors hover:bg-[#eef1f9] disabled:opacity-35';

  return (
    <section ref={wadah} tabIndex={0} onKeyDown={kunci} translate="no" aria-label={pilih('Skema animasi', 'Animated diagram')}
      className="not-prose notranslate overflow-hidden rounded-2xl border border-[#1a2045]/25 bg-white text-[#1a2045] outline-none focus-visible:ring-2 focus-visible:ring-[#2c5cf0]">
      <header className="flex items-center gap-3 border-b border-[#c9d1e8] px-4 py-3">
        <h4 className="min-w-0 flex-1 text-[15px] font-bold leading-snug text-[#1a2045] sm:text-base">{g.nama}</h4>
        <div className="flex shrink-0 gap-1">
          {gambar.map((x, i) => (
            <button key={i} type="button" onClick={() => ke(awal(i))} aria-current={i === a ? 'step' : undefined} aria-label={x.nama} title={x.nama}
              className={cx('grid size-8 place-items-center rounded-md border text-[13px] font-bold transition-colors', i === a ? 'border-[#1a2045] bg-[#ffcf4d] text-[#1a2045]' : i < a ? 'border-[#1a2045]/30 bg-[#eef1f9] text-[#1a2045]' : 'border-[#c9d1e8] bg-white text-[#5f6787] hover:border-[#1a2045]')}>{i + 1}</button>
          ))}
        </div>
      </header>
      <div className="relative bg-[length:20px_20px] bg-[linear-gradient(#eef1f9_1px,transparent_1px),linear-gradient(90deg,#eef1f9_1px,transparent_1px)]">
        <svg key={a} viewBox="0 0 400 300" className="skema-masuk mx-auto block w-full max-w-[640px]" role="img" aria-label={g.nama}>{g.lukis(k)}</svg>
        {!mulai && (
          <button type="button" onClick={putar} className="group absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/70 outline-none">
            <span className="skema-denyut grid size-20 place-items-center rounded-full bg-[#1a2045] text-white transition-colors group-hover:bg-[#2c5cf0] group-focus-visible:ring-4 group-focus-visible:ring-[#ffcf4d]"><Play className="ml-1 size-9 fill-current" /></span>
            <span className="rounded-md bg-white px-3 py-1 text-base font-bold text-[#1a2045]">{pilih('Klik Play untuk memulai', 'Click Play to start')}</span>
          </button>
        )}
      </div>
      <p className="min-h-[5.6rem] border-t border-[#c9d1e8] px-4 py-3 text-[15px] leading-relaxed text-[#1a2045] sm:min-h-[4.2rem] [&_b]:!text-[#1a2045] [&_strong]:!text-[#1a2045] [&_code]:!bg-[#eef1f9] [&_code]:!text-[#1f3fae]" aria-live={main ? 'off' : 'polite'}><TeksKaya teks={kata} /></p>
      <footer className="flex items-center gap-1 border-t border-[#c9d1e8] px-2 py-1.5">
        <button type="button" className={tombol} onClick={() => ke(n - 1)} disabled={n === 0} aria-label={pilih('Langkah sebelumnya', 'Previous step')}><ChevronLeft className="size-5" /></button>
        <button type="button" onClick={putar} className="grid size-11 place-items-center rounded-lg bg-[#1a2045] text-white hover:bg-[#2c5cf0]" aria-label={main ? pilih('Jeda', 'Pause') : akhir ? pilih('Putar ulang', 'Replay') : pilih('Putar', 'Play')}>{main ? <Pause className="size-5 fill-current" /> : akhir ? <RotateCcw className="size-5" /> : <Play className="ml-0.5 size-5 fill-current" />}</button>
        <button type="button" className={tombol} onClick={() => ke(n + 1)} disabled={akhir} aria-label={pilih('Langkah berikutnya', 'Next step')}><ChevronRight className="size-5" /></button>
        <div className="mx-2 flex flex-1 gap-1.5" aria-hidden>{gambar.map((x, i) => <span key={i} className="h-1 overflow-hidden rounded-full bg-[#dfe5f4]" style={{ flex: x.langkah.length }}><span className="block h-full rounded-full bg-[#2c5cf0] transition-[width] duration-500" style={{ width: `${i < a ? 100 : i > a ? 0 : ((k + 1) / x.langkah.length) * 100}%` }} /></span>)}</div>
        <button type="button" onClick={() => setLaju((v) => LAJU[(LAJU.indexOf(v) + 1) % LAJU.length]!)} className="h-11 min-w-12 rounded-lg text-[13px] font-bold tabular-nums hover:bg-[#eef1f9]" aria-label={pilih(`Kecepatan ${laju} kali`, `Speed ${laju} times`)}>{laju}×</button>
      </footer>
    </section>
  );
}
