/** Mesin panggung visual modul: skenario langkah demi langkah dengan kode tersorot, narasi karakter,
 * kontrol putar/jeda/langkah/kecepatan, progres yang bisa diklik, efek (percikan, tolak, sukses), dan keyboard. */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Code2, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { warnaiRs } from '../lib/sorot';
import { tx } from '../lib/bahasa';
import { Konten, TeksKaya, cx } from '../components/ui';
import { Bara, PakCek, type Mood, type Siapa } from './Karakter';

export type Efek = 'percik' | 'tolak' | 'sukses';
export type Langkah<S> = { baris?: number[]; kata: string; siapa?: Siapa; mood?: Mood; vonis?: 'ok' | 'tolak'; efek?: Efek; s: S };
export type Skenario<S> = { id: string; nama: string; kode: string; langkah: Langkah<S>[] };
export type PropsGambar<S> = { s: S; i: number; langkah: Langkah<S>; sebelum?: S };

/** Percikan partikel kecil (dipakai untuk efek & oleh visual). */
export function Percikan({ x = 50, y = 50, warna = '#ffb067', jumlah = 18 }: { x?: number; y?: number; warna?: string; jumlah?: number }) {
  const titik = useMemo(() => Array.from({ length: jumlah }, (_, i) => {
    const a = (i / jumlah) * Math.PI * 2 + Math.random() * 0.4;
    const r = 40 + Math.random() * 70;
    return { dx: Math.cos(a) * r, dy: Math.sin(a) * r - 20, s: 3 + Math.random() * 5, d: Math.random() * 0.15 };
  }), [jumlah]);
  return (
    <div className="pointer-events-none absolute z-30" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden>
      {titik.map((t, i) => (
        <motion.span key={i} className="absolute rounded-full" style={{ width: t.s, height: t.s, background: warna, boxShadow: `0 0 10px ${warna}` }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }} animate={{ x: t.dx, y: t.dy + 30, opacity: 0, scale: 0.3 }} transition={{ duration: 0.9, delay: t.d, ease: 'easeOut' }} />
      ))}
    </div>
  );
}

function PanelKode({ kode, aktif }: { kode: string; aktif: number[] }) {
  const baris = kode.replace(/\n$/, '').split('\n');
  const pertama = aktif[0];
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (pertama === undefined || !ref.current) return;
    const el = ref.current.querySelector<HTMLElement>(`[data-baris="${pertama}"]`);
    if (el) ref.current.scrollTo({ top: Math.max(0, el.offsetTop - ref.current.clientHeight / 2 + 12), behavior: 'smooth' });
  }, [pertama]);
  return (
    <div ref={ref} translate="no" className="notranslate gulir-gelap relative max-h-72 overflow-auto rounded-2xl bg-black/35 py-2 font-mono text-[12.5px] leading-[1.75] text-[#eef0f4] ring-1 ring-white/10">
      {baris.map((b, i) => {
        const on = aktif.includes(i + 1);
        return (
          <div key={i} data-baris={i + 1} className="relative flex pr-3">
            {on && <motion.span layoutId={`sorot-${kode.length}`} className="absolute inset-0 bg-[var(--a-500)]/20 ring-1 ring-inset ring-[var(--a-400)]/40" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span className={cx('relative w-8 shrink-0 select-none pr-2 text-right', on ? 'text-[var(--a-300)]' : 'text-[#5b6372]')}>{on ? '▶' : i + 1}</span>
            <span className="relative whitespace-pre">{b ? warnaiRs(b) : ' '}</span>
          </div>
        );
      })}
    </div>
  );
}

const KECEPATAN = [0.5, 1, 1.5, 2];

export function PanggungLangkah<S>({ judul, sub, skenario, awal, kunci, Gambar, kontrol, rasio = 'aspect-[16/9]', latar }: {
  judul: string; sub?: string; skenario: Skenario<S>[]; awal?: string; kunci?: string;
  Gambar: (p: PropsGambar<S>) => ReactNode; kontrol?: ReactNode; rasio?: string; latar?: ReactNode;
}) {
  const [idSk, setIdSk] = useState(() => (awal && skenario.some((x) => x.id === awal) ? awal : skenario[0]!.id));
  const sk = skenario.find((x) => x.id === idSk) ?? skenario[0]!;
  const [i, setI] = useState(0);
  const [main, setMain] = useState(false);
  const [laju, setLaju] = useState(1);
  const [kodeBuka, setKodeBuka] = useState(true);
  const [efek, setEfek] = useState<{ jenis: Efek; n: number } | null>(null);
  const total = sk.langkah.length;
  const l = sk.langkah[Math.min(i, total - 1)]!;

  useEffect(() => { setI(0); setMain(false); }, [idSk, kunci]);
  useEffect(() => {
    if (l.efek) setEfek({ jenis: l.efek, n: Date.now() });
  }, [i, idSk, kunci]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!main) return;
    if (i >= total - 1) { setMain(false); return; }
    const t = setTimeout(() => setI((x) => Math.min(total - 1, x + 1)), Math.max(900, 1500 + l.kata.length * 22) / laju);
    return () => clearTimeout(t);
  }, [main, i, total, laju, l.kata.length]);

  const maju = useCallback(() => setI((x) => Math.min(total - 1, x + 1)), [total]);
  const mundur = useCallback(() => setI((x) => Math.max(0, x - 1)), []);
  const kunciTombol = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input,textarea,select')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); maju(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); mundur(); }
    else if (e.key === ' ') { e.preventDefault(); setMain((m) => (i >= total - 1 ? (setI(0), true) : !m)); }
  };
  const sebelum = i > 0 ? sk.langkah[i - 1]!.s : undefined;

  return (
    <section tabIndex={0} onKeyDown={kunciTombol} aria-label={judul}
      className="permukaan-gelap not-prose relative overflow-hidden rounded-[28px] bg-[#0d1020] text-[#e8ebf5] shadow-melayang outline-none ring-1 ring-white/10 focus-visible:ring-2 focus-visible:ring-[var(--a-400)]">
      <div className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-[var(--a-500)]/20 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-32 right-0 size-80 rounded-full bg-[#5b7cfa]/15 blur-3xl" aria-hidden />
      {/* kepala */}
      <div className="relative flex flex-wrap items-center gap-x-3 gap-y-2 px-4 pb-2 pt-4 sm:px-5">
        <span className="grid size-8 place-items-center rounded-xl bg-[var(--a-500)]/20 text-[var(--a-300)]"><Sparkles className="size-4" /></span>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--a-300)]">{tx('Visual interaktif')}</div>
          <h4 className="truncate text-[15px] font-extrabold text-white sm:text-base"><Konten teks={judul} /></h4>
        </div>
        {skenario.length > 1 && (
          <div className="flex w-full gap-1 overflow-x-auto rounded-full bg-white/5 p-1 ring-1 ring-white/10 sm:w-auto sm:max-w-full">
            {skenario.map((x) => (
              <button key={x.id} type="button" onClick={() => setIdSk(x.id)}
                className={cx('relative whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold transition-colors', x.id === sk.id ? 'text-[#0d1020]' : 'text-stone-300 hover:text-white')}>
                {x.id === sk.id && <motion.span layoutId={`sk-${judul}`} className="absolute inset-0 rounded-full bg-[var(--a-300)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <span className="relative"><Konten teks={x.nama} /></span>
              </button>
            ))}
          </div>
        )}
      </div>
      {sub && <p className="relative px-4 pb-2 text-[13px] text-stone-400 sm:px-5 [&_b]:!text-white"><TeksKaya teks={sub} /></p>}
      {kontrol && <div className="relative px-4 pb-2 sm:px-5">{kontrol}</div>}

      {/* panggung */}
      <div className="relative px-3 sm:px-5">
        <motion.div className={cx('relative w-full overflow-hidden rounded-3xl bg-gradient-to-b from-[#161a33] to-[#0b0e1c] ring-1 ring-white/10', rasio)}
          animate={efek?.jenis === 'tolak' ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }} transition={{ duration: 0.45 }} key={efek?.jenis === 'tolak' ? efek.n : 'diam'}>
          <svg className="absolute inset-0 size-full opacity-[0.07]" aria-hidden><defs><pattern id="grid-pg" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#fff" /></pattern></defs><rect width="100%" height="100%" fill="url(#grid-pg)" /></svg>
          {latar}
          <div className="absolute inset-0"><Gambar s={l.s} i={i} langkah={l} sebelum={sebelum} /></div>
          <AnimatePresence>
            {efek?.jenis === 'tolak' && <motion.div key={efek.n} className="pointer-events-none absolute inset-0 bg-rose-500/20" initial={{ opacity: 0.9 }} animate={{ opacity: 0 }} transition={{ duration: 0.8 }} />}
          </AnimatePresence>
          {efek && efek.jenis !== 'tolak' && <Percikan key={efek.n} x={50} y={42} warna={efek.jenis === 'sukses' ? '#7ef0b4' : '#ffb067'} jumlah={efek.jenis === 'sukses' ? 28 : 16} />}
        </motion.div>
      </div>

      {/* narasi */}
      <div className="relative flex items-end gap-2 px-3 pt-3 sm:gap-3 sm:px-5">
        <div className="shrink-0 -mb-1">
          {l.siapa === 'cek' ? <PakCek mood={l.mood ?? 'mikir'} vonis={l.vonis} bicara={i} ukuran={64} /> : <Bara mood={l.mood ?? 'senang'} bicara={i} ukuran={64} />}
        </div>
        <motion.div key={`${sk.id}-${i}`} initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.22 }}
            className={cx('relative mb-2 min-h-[56px] flex-1 rounded-2xl rounded-bl-sm px-4 py-2.5 text-[14px] leading-relaxed ring-1 [&_b]:!text-white',
              l.siapa === 'cek' ? (l.vonis === 'tolak' ? 'bg-rose-500/15 ring-rose-400/40' : l.vonis === 'ok' ? 'bg-emerald-500/15 ring-emerald-400/40' : 'bg-[#5b7cfa]/15 ring-[#7d97ff]/40') : 'bg-white/[0.07] ring-white/15')}>
            <div className="mb-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-stone-400">{l.siapa === 'cek' ? 'Pak Cek · compiler' : 'Bara'}</div>
            <TeksKaya teks={l.kata} />
          </motion.div>
      </div>

      {/* kontrol */}
      <div className="relative flex flex-wrap items-center gap-2 px-3 pb-3 pt-1 sm:px-5">
        <div className="flex items-center gap-1">
          <TombolBulat label={tx('Ulang dari awal')} onClick={() => { setI(0); setMain(false); }}><RotateCcw className="size-4" /></TombolBulat>
          <TombolBulat label={tx('Langkah sebelumnya')} onClick={mundur} mati={i === 0}><ChevronLeft className="size-5" /></TombolBulat>
          <motion.button type="button" whileTap={{ scale: 0.92 }} onClick={() => { if (i >= total - 1) { setI(0); setMain(true); } else setMain((m) => !m); }}
            aria-label={main ? tx('Jeda') : tx('Putar')} className="grid size-11 place-items-center rounded-full bg-[var(--a-400)] text-[#14101f] shadow-[0_0_24px_var(--a-500)]">
            {main ? <Pause className="size-5" /> : <Play className="ml-0.5 size-5" />}
          </motion.button>
          <TombolBulat label={tx('Langkah berikutnya')} onClick={maju} mati={i >= total - 1}><ChevronRight className="size-5" /></TombolBulat>
        </div>
        <div className="flex min-w-[140px] flex-1 items-center gap-1" role="group" aria-label={tx('Progres langkah')}>
          {sk.langkah.map((_, k) => (
            <button key={k} type="button" onClick={() => { setI(k); setMain(false); }} aria-label={`${tx('Langkah')} ${k + 1}`}
              className="group relative h-6 flex-1">
              <span className={cx('absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full transition-colors', k < i ? 'bg-[var(--a-400)]/70' : k === i ? 'bg-[var(--a-300)]' : 'bg-white/15 group-hover:bg-white/30')} />
            </button>
          ))}
        </div>
        <span className="angka text-xs font-bold text-stone-400">{i + 1}/{total}</span>
        <button type="button" onClick={() => setLaju((v) => KECEPATAN[(KECEPATAN.indexOf(v) + 1) % KECEPATAN.length]!)} className="rounded-full bg-white/5 px-2.5 py-1 text-xs font-bold text-stone-300 ring-1 ring-white/10 hover:text-white" aria-label={tx('Kecepatan')}>{laju}×</button>
        <button type="button" onClick={() => setKodeBuka((v) => !v)} className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ring-1', kodeBuka ? 'bg-white/10 text-white ring-white/20' : 'bg-white/5 text-stone-400 ring-white/10')}><Code2 className="size-3.5" />{tx('Kode')}</button>
      </div>
      <AnimatePresence initial={false}>
        {kodeBuka && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="relative overflow-hidden px-3 sm:px-5">
            <div className="pb-4"><PanelKode kode={sk.kode} aktif={l.baris ?? []} /></div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="relative -mt-2 px-5 pb-3 text-[11px] text-stone-500">{tx('Tips: klik panggung lalu pakai ← → untuk melangkah, spasi untuk putar/jeda.')}</div>
    </section>
  );
}

function TombolBulat({ children, onClick, label, mati }: { children: ReactNode; onClick: () => void; label: string; mati?: boolean }) {
  return (
    <motion.button type="button" whileTap={{ scale: 0.9 }} onClick={onClick} disabled={mati} aria-label={label} title={label}
      className="grid size-9 place-items-center rounded-full bg-white/5 text-stone-200 ring-1 ring-white/10 transition hover:bg-white/10 disabled:opacity-30">
      {children}
    </motion.button>
  );
}

/** Wadah panggung bebas (tanpa langkah) untuk visual yang dimanipulasi langsung. */
export function PanggungBebas({ judul, sub, children, kontrol, karakter }: { judul: string; sub?: string; children: ReactNode; kontrol?: ReactNode; karakter?: { siapa?: Siapa; mood?: Mood; kata: string; vonis?: 'ok' | 'tolak' } }) {
  return (
    <section className="permukaan-gelap relative overflow-hidden rounded-[28px] bg-[#0d1020] text-[#e8ebf5] shadow-melayang ring-1 ring-white/10">
      <div className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-[var(--a-500)]/20 blur-3xl" aria-hidden />
      <div className="relative flex items-center gap-3 px-4 pb-2 pt-4 sm:px-5">
        <span className="grid size-8 place-items-center rounded-xl bg-[var(--a-500)]/20 text-[var(--a-300)]"><Sparkles className="size-4" /></span>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--a-300)]">{tx('Visual interaktif')}</div>
          <h4 className="text-[15px] font-extrabold text-white sm:text-base"><Konten teks={judul} /></h4>
        </div>
      </div>
      {sub && <p className="relative px-4 pb-2 text-[13px] text-stone-400 sm:px-5 [&_b]:!text-white"><TeksKaya teks={sub} /></p>}
      {kontrol && <div className="relative px-4 pb-3 sm:px-5">{kontrol}</div>}
      <div className="relative px-3 sm:px-5">{children}</div>
      {karakter && (
        <div className="relative flex items-end gap-3 px-3 pb-4 pt-3 sm:px-5">
          <div className="shrink-0 -mb-1">{karakter.siapa === 'cek' ? <PakCek mood={karakter.mood ?? 'mikir'} vonis={karakter.vonis} ukuran={60} bicara={karakter.kata.length} /> : <Bara mood={karakter.mood ?? 'senang'} ukuran={60} bicara={karakter.kata.length} />}</div>
          <motion.div key={karakter.kata} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              className={cx('mb-2 flex-1 rounded-2xl rounded-bl-sm px-4 py-2.5 text-[14px] leading-relaxed ring-1 [&_b]:!text-white', karakter.vonis === 'tolak' ? 'bg-rose-500/15 ring-rose-400/40' : karakter.vonis === 'ok' ? 'bg-emerald-500/15 ring-emerald-400/40' : 'bg-white/[0.07] ring-white/15')}>
              <TeksKaya teks={karakter.kata} />
            </motion.div>
        </div>
      )}
    </section>
  );
}

/** Tombol kecil bergaya panggung. */
export function TombolPanggung({ children, onClick, aktif, mati, warna }: { children: ReactNode; onClick: () => void; aktif?: boolean; mati?: boolean; warna?: 'merah' | 'hijau' }) {
  return (
    <motion.button type="button" whileTap={{ scale: 0.94 }} whileHover={{ y: -1 }} onClick={onClick} disabled={mati}
      className={cx('rounded-xl px-3 py-1.5 text-xs font-bold ring-1 transition disabled:opacity-35',
        aktif ? 'bg-[var(--a-300)] text-[#14101f] ring-transparent' : warna === 'merah' ? 'bg-rose-500/15 text-rose-200 ring-rose-400/30 hover:bg-rose-500/25' : warna === 'hijau' ? 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/30 hover:bg-emerald-500/25' : 'bg-white/[0.06] text-stone-200 ring-white/15 hover:bg-white/10')}>
      {children}
    </motion.button>
  );
}

/** Penggeser bergaya panggung. */
export function Geser({ label, nilai, min, max, ubah, langkah = 1 }: { label: string; nilai: number; min: number; max: number; ubah: (v: number) => void; langkah?: number }) {
  return (
    <label className="flex items-center gap-2 text-xs font-bold text-stone-300">
      <span translate="no" className="notranslate font-mono text-[var(--a-300)]">{label}</span>
      <input type="range" min={min} max={max} step={langkah} value={nilai} onChange={(e) => ubah(Number(e.target.value))} className="h-1.5 w-28 cursor-pointer accent-[var(--a-400)] sm:w-36" />
      <span className="angka w-8 text-white">{nilai}</span>
    </label>
  );
}
