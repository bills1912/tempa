/** Mesin panggung visual modul: skenario langkah demi langkah dengan kode tersorot, narasi karakter,
 * kontrol putar/jeda/langkah/kecepatan, progres yang bisa diklik, efek (percikan, tolak, sukses), dan keyboard. */
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Code2, MousePointerClick, Pause, Play, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { warnaiPy, warnaiRs } from '../lib/sorot';
import { bahasaAktif, tx } from '../lib/bahasa';
import { aturSuara, pemutar, useSuaraNyala, type Rekaman } from './suara';
import { Konten, TeksKaya, cx } from '../components/ui';
import { Bara, PakCek, Sisik, type Mood, type Siapa } from './Karakter';

export type Efek = 'percik' | 'tolak' | 'sukses';
export type Langkah<S> = { baris?: number[]; kata: string; siapa?: Siapa; mood?: Mood; vonis?: 'ok' | 'tolak'; efek?: Efek; s: S };
export type Skenario<S> = { id: string; nama: string; kode: string; langkah: Langkah<S>[] };
export type PropsGambar<S> = { s: S; i: number; langkah: Langkah<S>; sebelum?: S; bicara?: () => { id: string; n: number } | null };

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

function PanelKode({ kode, aktif, py }: { kode: string; aktif: number[]; py?: boolean }) {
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
            <span className="relative whitespace-pre">{b ? (py ? warnaiPy(b) : warnaiRs(b)) : ' '}</span>
          </div>
        );
      })}
    </div>
  );
}

const KECEPATAN = [0.5, 1, 1.5, 2];
/** Transisi bawaan yang lembut untuk semua elemen panggung tanpa transisi khusus. */
export const HALUS = { type: 'spring' as const, stiffness: 70, damping: 17, mass: 0.9 };

/** Partikel bara halus yang melayang pelan di latar panggung (membuat panggung terasa hidup). */
function DebuBara() {
  const titik = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ x: (i * 37) % 100, d: 9 + (i % 5) * 2.2, s: 2 + (i % 3), t: (i * 0.73) % 6 })), []);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {titik.map((p, i) => (
        <motion.span key={i} className="absolute rounded-full bg-[var(--a-300)]" style={{ left: `${p.x}%`, bottom: -8, width: p.s, height: p.s, boxShadow: '0 0 8px var(--a-400)' }}
          animate={{ y: [0, -520], x: [0, i % 2 ? 18 : -18, 0], opacity: [0, 0.55, 0] }} transition={{ duration: p.d, repeat: Infinity, delay: p.t, ease: 'easeInOut' }} />
      ))}
    </div>
  );
}

/** Latar kosmos (gaya ilustrasi datar): bintang berkelip, planet & cincin melayang pelan. */
function LatarKosmos() {
  const bintang = useMemo(() => Array.from({ length: 46 }, (_, i) => ({ x: (i * 53.7) % 100, y: (i * 31.3) % 100, r: i % 7 === 0 ? 1.8 : 1, d: 1.6 + (i % 5) * 0.6 })), []);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,#2a2f6b_0%,transparent_55%),radial-gradient(ellipse_at_90%_100%,#173d4f_0%,transparent_55%)]" />
      <svg className="absolute inset-0 size-full">
        {bintang.map((b, i) => <motion.circle key={i} cx={`${b.x}%`} cy={`${b.y}%`} r={b.r} fill="#fff" animate={{ opacity: [0.15, 0.85, 0.15] }} transition={{ duration: b.d, repeat: Infinity, delay: (i % 9) * 0.3 }} />)}
      </svg>
      <motion.div className="absolute -right-10 top-6 size-28 rounded-full bg-gradient-to-br from-[#ffb38a] to-[#c2410c] opacity-25 shadow-[inset_-14px_-10px_0_rgba(0,0,0,.25)]" animate={{ y: [0, 10, 0], rotate: [0, 6, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div className="absolute -bottom-12 left-6 size-40 rounded-full bg-gradient-to-br from-[#7dd3fc] to-[#1e3a8a] opacity-20 shadow-[inset_-18px_-14px_0_rgba(0,0,0,.25)]" animate={{ y: [0, -12, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div className="absolute left-1/3 top-3 h-1.5 w-16 rounded-full bg-white/40 blur-[1px]" initial={{ x: -200, opacity: 0 }} animate={{ x: [ -200, 900], opacity: [0, 1, 0] }} transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 9, ease: 'easeIn' }} style={{ rotate: 18 }} />
    </div>
  );
}

/** Lapisan ajakan sebelum animasi dimulai: pratinjau buram + tombol Play besar yang berdenyut. */
function AjakanMulai({ mulai, judul, terang }: { mulai: () => void; judul: string; terang?: boolean }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.45 } }}
      className={cx('absolute inset-0 z-20 grid place-items-center', terang ? 'bg-[#0b1030]/50' : 'bg-[#0b0e1c]/55 backdrop-blur-[3px]')}>
      <div className="flex flex-col items-center gap-3 px-4 text-center">
        <button type="button" onClick={mulai} aria-label={tx('Putar animasi')} className="group relative grid size-20 place-items-center sm:size-24">
          {[0, 1, 2].map((k) => (
            <motion.span key={k} className="absolute inset-0 rounded-full border-2 border-[var(--a-300)]" animate={{ scale: [1, 1.9], opacity: [0.6, 0] }} transition={{ duration: 2.2, repeat: Infinity, delay: k * 0.7, ease: 'easeOut' }} />
          ))}
          <motion.span whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }} animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="relative grid size-full place-items-center rounded-full bg-gradient-to-br from-[var(--a-300)] to-[var(--a-500)] text-[#14101f] shadow-[0_0_50px_-6px_var(--a-400)]">
            <Play className="ml-1 size-9 fill-current sm:size-10" />
          </motion.span>
        </button>
        <div>
          <div className="text-base font-extrabold text-white sm:text-lg">{tx('Klik Play untuk memulai animasi')}</div>
          <div className="mt-0.5 text-xs text-stone-300 sm:text-sm"><Konten teks={judul} /></div>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-stone-200 ring-1 ring-white/15">
          <MousePointerClick className="size-3.5" />{tx('atau melangkah sendiri dengan tombol ‹ › di bawah')}
        </div>
      </div>
    </motion.div>
  );
}

export function PanggungLangkah<S>({ judul, sub, skenario, awal, kunci, Gambar, kontrol, rasio = 'aspect-[16/9]', latar, py, voxel: Potret, suara }: {
  judul: string; sub?: string; skenario: Skenario<S>[]; awal?: string; kunci?: string;
  Gambar: (p: PropsGambar<S>) => ReactNode; kontrol?: ReactNode; rasio?: string; latar?: ReactNode;
  /** Gaya voxel: Gambar = kanvas 3D penuh, narator memakai potret voxel (lihat voxel/Voxel.tsx). */
  voxel?: ComponentType<{ siapa: Siapa; mood: Mood; tolak?: boolean; cadangan: ReactNode; bicara?: () => { id: string; n: number } | null }>;
  /** Rekaman narasi per langkah; langkah otomatis menunggu narasi selesai. */
  suara?: (skenario: string, i: number) => Rekaman | undefined;
  /** Mode Python: latar kosmos, pewarnaan Python, pemandu Sisik, Pak Cek sebagai interpreter. */
  py?: boolean;
}) {
  const [idSk, setIdSk] = useState(() => (awal && skenario.some((x) => x.id === awal) ? awal : skenario[0]!.id));
  const sk = skenario.find((x) => x.id === idSk) ?? skenario[0]!;
  const [i, setI] = useState(0);
  const [main, setMain] = useState(false);
  const [laju, setLaju] = useState(1);
  const [kodeBuka, setKodeBuka] = useState(true);
  const [efek, setEfek] = useState<{ jenis: Efek; n: number } | null>(null);
  const [mulai, setMulai] = useState(false);
  const total = sk.langkah.length;
  const l = sk.langkah[Math.min(i, total - 1)]!;
  const nyala = useSuaraNyala(), saya = useRef({}).current;
  const [gagal, setGagal] = useState(false);
  const rek = nyala && !gagal ? suara?.(sk.id, Math.min(i, total - 1)) : undefined;
  const durasi = rek ? (rek.d * 1000) / laju + 600 : Math.max(2200, 2400 + l.kata.length * 30) / laju;
  const siapaRef = useRef<string>('sisik'); siapaRef.current = l.siapa ?? (py ? 'sisik' : 'bara');
  const bicara = useCallback(() => { const n = pemutar.mulut(saya); return n ? { id: siapaRef.current, n } : null; }, [saya]);
  const mainRef = useRef(main); mainRef.current = main;
  const usai = useRef(false), jeda = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lanjutkan = useCallback(() => { if (i >= total - 1) setMain(false); else setI(i + 1); }, [i, total]);

  useEffect(() => { setI(0); setMain(false); }, [idSk, kunci]);
  const kunciAwal = useRef(true);
  useEffect(() => { if (kunciAwal.current) { kunciAwal.current = false; return; } setMulai(true); }, [idSk, kunci]);
  useEffect(() => {
    if (l.efek) setEfek({ jenis: l.efek, n: Date.now() });
  }, [i, idSk, kunci]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    clearTimeout(jeda.current); usai.current = false;
    if (!mulai || !rek) { pemutar.henti(saya); return; }
    pemutar.putar(saya, rek, laju, (e) => {
      if (e === 'gagal') { setGagal(true); return; }
      usai.current = true;
      if (mainRef.current) jeda.current = setTimeout(lanjutkan, 600);
    });
    pemutar.siapkan(suara?.(sk.id, i + 1));
    return () => clearTimeout(jeda.current);
  }, [mulai, rek, sk.id, i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { pemutar.laju(saya, laju); }, [laju, saya]);
  useEffect(() => () => pemutar.henti(saya), [saya]);
  useEffect(() => {
    if (!main || rek) return;
    if (i >= total - 1) { setMain(false); return; }
    const t = setTimeout(() => setI((x) => Math.min(total - 1, x + 1)), durasi);
    return () => clearTimeout(t);
  }, [main, i, total, laju, l.kata.length, rek]); // eslint-disable-line react-hooks/exhaustive-deps
  const putar = () => {
    setMulai(true); setMain(true);
    if (rek && mulai && !usai.current && pemutar.lanjut(saya)) return;
    if (i >= total - 1) setI(0); else if (rek && usai.current) setI(i + 1);
  };
  const jedakan = () => { setMain(false); clearTimeout(jeda.current); pemutar.jeda(saya); };

  const maju = useCallback(() => { setMulai(true); setI((x) => Math.min(total - 1, x + 1)); }, [total]);
  const mundur = useCallback(() => { setMulai(true); setI((x) => Math.max(0, x - 1)); }, []);
  const kunciTombol = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input,textarea,select')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); maju(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); mundur(); }
    else if (e.key === ' ') { e.preventDefault(); if (main) jedakan(); else putar(); }
  };
  const sebelum = i > 0 ? sk.langkah[Math.min(i, total - 1) - 1]?.s : undefined;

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
          <div className={cx('flex w-full gap-1 overflow-x-auto rounded-full bg-white/5 p-1 ring-1 ring-white/10', skenario.length <= 3 && 'sm:w-auto sm:max-w-full')}>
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
        <motion.div data-mulai={mulai} className={cx('group/pg relative w-full overflow-hidden rounded-3xl ring-1 ring-white/10', Potret ? 'bg-[#a9cdf5]' : py ? 'bg-gradient-to-b from-[#121634] to-[#070a18]' : 'bg-gradient-to-b from-[#161a33] to-[#0b0e1c]', rasio)}
          animate={efek?.jenis === 'tolak' ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }} transition={{ duration: 0.45 }} key={efek?.jenis === 'tolak' ? efek.n : 'diam'}>
          {Potret ? null : py ? <LatarKosmos /> : <>
            <svg className="absolute inset-0 size-full opacity-[0.07]" aria-hidden><defs><pattern id="grid-pg" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#fff" /></pattern></defs><rect width="100%" height="100%" fill="url(#grid-pg)" /></svg>
            <DebuBara />
          </>}
          {latar}
          <MotionConfig transition={HALUS}>
            <motion.div className="absolute inset-0" animate={Potret ? undefined : { filter: mulai ? 'blur(0px)' : 'blur(1.5px)' }} transition={{ duration: 0.5 }}><Gambar s={l.s} i={i} langkah={l} sebelum={sebelum} bicara={bicara} /></motion.div>
          </MotionConfig>
          <AnimatePresence>{!mulai && <AjakanMulai mulai={putar} judul={sk.nama} terang={!!Potret} />}</AnimatePresence>
          {main && <motion.div key={`${sk.id}-${i}-${laju}`} className="absolute inset-x-0 bottom-0 z-10 h-[3px] origin-left bg-gradient-to-r from-[var(--a-400)] to-[var(--a-200)]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: durasi / 1000, ease: 'linear' }} />}
          <AnimatePresence>
            {efek?.jenis === 'tolak' && <motion.div key={efek.n} className="pointer-events-none absolute inset-0 bg-rose-500/20" initial={{ opacity: 0.9 }} animate={{ opacity: 0 }} transition={{ duration: 0.8 }} />}
          </AnimatePresence>
          {!Potret && efek && efek.jenis !== 'tolak' && <Percikan key={efek.n} x={50} y={42} warna={efek.jenis === 'sukses' ? '#7ef0b4' : '#ffb067'} jumlah={efek.jenis === 'sukses' ? 28 : 16} />}
        </motion.div>
      </div>

      {/* narasi */}
      <div className="relative flex items-end gap-2 px-3 pt-3 sm:gap-3 sm:px-5">
        <div className="shrink-0 -mb-1">
          {Potret ? <Potret siapa={l.siapa ?? (py ? 'sisik' : 'bara')} mood={l.mood ?? 'senang'} tolak={l.vonis === 'tolak'} bicara={suara ? bicara : undefined} cadangan={l.siapa === 'cek' ? <PakCek mood={l.mood ?? 'mikir'} vonis={l.vonis} bicara={i} ukuran={64} /> : py ? <Sisik mood={l.mood ?? 'senang'} bicara={i} ukuran={64} /> : <Bara mood={l.mood ?? 'senang'} bicara={i} ukuran={64} />} />
            : l.siapa === 'cek' ? <PakCek mood={l.mood ?? 'mikir'} vonis={l.vonis} bicara={i} ukuran={64} /> : py || l.siapa === 'sisik' ? <Sisik mood={l.mood ?? 'senang'} bicara={i} ukuran={64} /> : <Bara mood={l.mood ?? 'senang'} bicara={i} ukuran={64} />}
        </div>
        <motion.div key={`${sk.id}-${i}`} initial={{ opacity: 0, y: 10, clipPath: 'inset(0 100% 0 0 round 16px)' }} animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0% 0 0 round 16px)' }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className={cx('relative mb-2 min-h-[56px] flex-1 rounded-2xl rounded-bl-sm px-4 py-2.5 text-[14px] leading-relaxed ring-1 [&_b]:!text-white',
              l.siapa === 'cek' ? (l.vonis === 'tolak' ? 'bg-rose-500/15 ring-rose-400/40' : l.vonis === 'ok' ? 'bg-emerald-500/15 ring-emerald-400/40' : 'bg-[#5b7cfa]/15 ring-[#7d97ff]/40') : 'bg-white/[0.07] ring-white/15')}>
            <div className="mb-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-stone-400">{l.siapa === 'cek' ? `${Potret && bahasaAktif() === 'en' ? 'Mr.' : 'Pak'} Cek · ${py ? 'interpreter' : 'compiler'}` : py || l.siapa === 'sisik' ? 'Sisik' : 'Bara'}</div>
            <TeksKaya teks={l.kata} />
          </motion.div>
      </div>

      {/* kontrol */}
      <div className="relative flex flex-wrap items-center gap-2 px-3 pb-3 pt-1 sm:px-5">
        <div className="flex items-center gap-1">
          <TombolBulat label={tx('Ulang dari awal')} onClick={() => { setI(0); setMain(false); setMulai(false); }}><RotateCcw className="size-4" /></TombolBulat>
          <TombolBulat label={tx('Langkah sebelumnya')} onClick={mundur} mati={i === 0}><ChevronLeft className="size-5" /></TombolBulat>
          <div className="relative">
            <motion.button type="button" whileTap={{ scale: 0.92 }} onClick={() => (main ? jedakan() : putar())}
              aria-label={main ? tx('Jeda') : tx('Putar')} className="relative grid size-11 place-items-center rounded-full bg-[var(--a-400)] text-[#14101f] shadow-[0_0_24px_var(--a-500)]">
              {!mulai && <motion.span className="absolute inset-0 rounded-full border-2 border-[var(--a-300)]" animate={{ scale: [1, 1.7], opacity: [0.8, 0] }} transition={{ duration: 1.4, repeat: Infinity }} />}
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={main ? 'jeda' : 'putar'} initial={{ scale: 0.4, opacity: 0, rotate: -40 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.18 }}>
                  {main ? <Pause className="size-5 fill-current" /> : <Play className="ml-0.5 size-5 fill-current" />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
            <AnimatePresence>
              {!mulai && (
                <motion.div initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: [0, 5, 0] }} exit={{ opacity: 0 }} transition={{ x: { duration: 1.1, repeat: Infinity } }}
                  className="pointer-events-none absolute left-full top-1/2 z-10 ml-[3.25rem] -translate-y-1/2 whitespace-nowrap rounded-full bg-[var(--a-300)] px-2.5 py-1 text-[11px] font-extrabold text-[#14101f] shadow-lg">
                  ◂ {tx('Mulai di sini')}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <TombolBulat label={tx('Langkah berikutnya')} onClick={maju} mati={i >= total - 1}><ChevronRight className="size-5" /></TombolBulat>
        </div>
        <div className="flex min-w-[140px] flex-1 items-center gap-1" role="group" aria-label={tx('Progres langkah')}>
          {sk.langkah.map((_, k) => (
            <button key={k} type="button" onClick={() => { setMulai(true); setI(k); setMain(false); }} aria-label={`${tx('Langkah')} ${k + 1}`}
              className="group relative h-6 flex-1">
              <span className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-white/15 group-hover:bg-white/30"><motion.span className="absolute inset-y-0 left-0 rounded-full bg-[var(--a-300)]" initial={false} animate={{ width: k <= i ? '100%' : '0%', opacity: k < i ? 0.7 : 1 }} transition={{ duration: 0.5, ease: 'easeOut' }} /></span>
            </button>
          ))}
        </div>
        <span className="angka text-xs font-bold text-stone-400">{i + 1}/{total}</span>
        <button type="button" onClick={() => setLaju((v) => KECEPATAN[(KECEPATAN.indexOf(v) + 1) % KECEPATAN.length]!)} className="rounded-full bg-white/5 px-2.5 py-1 text-xs font-bold text-stone-300 ring-1 ring-white/10 hover:text-white" aria-label={tx('Kecepatan')}>{laju}×</button>
        {suara && <button type="button" onClick={() => { setGagal(false); aturSuara(!nyala); }} aria-pressed={nyala} aria-label={nyala ? tx('Matikan suara') : tx('Nyalakan suara')} title={nyala ? tx('Matikan suara') : tx('Nyalakan suara')} className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ring-1', nyala ? 'bg-white/10 text-white ring-white/20' : 'bg-white/5 text-stone-400 ring-white/10')}>{nyala ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}{tx('Suara')}</button>}
        <button type="button" onClick={() => setKodeBuka((v) => !v)} className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ring-1', kodeBuka ? 'bg-white/10 text-white ring-white/20' : 'bg-white/5 text-stone-400 ring-white/10')}><Code2 className="size-3.5" />{tx('Kode')}</button>
      </div>
      <AnimatePresence initial={false}>
        {kodeBuka && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="relative overflow-hidden px-3 sm:px-5">
            <div className="pb-4"><PanelKode kode={sk.kode} aktif={l.baris ?? []} py={py} /></div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="relative -mt-2 px-5 pb-3 text-[11px] text-stone-500">{tx('Tips: klik panggung lalu pakai ← → untuk melangkah, spasi untuk putar/jeda.')}{suara && <> {tx('Suara narator dibuat dengan AI (elevenlabs.io).')}</>}</div>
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
export function PanggungBebas({ judul, sub, children, kontrol, karakter, py, voxel: Potret }: { voxel?: ComponentType<{ siapa: Siapa; mood: Mood; tolak?: boolean; cadangan: ReactNode }>; judul: string; sub?: string; children: ReactNode; kontrol?: ReactNode; karakter?: { siapa?: Siapa; mood?: Mood; kata: string; vonis?: 'ok' | 'tolak' }; py?: boolean }) {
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
          <div className="shrink-0 -mb-1">{Potret ? <Potret siapa={karakter.siapa ?? (py ? 'sisik' : 'bara')} mood={karakter.mood ?? 'senang'} cadangan={<Bara mood={karakter.mood ?? 'senang'} ukuran={60} />} /> : karakter.siapa === 'cek' ? <PakCek mood={karakter.mood ?? 'mikir'} vonis={karakter.vonis} ukuran={60} bicara={karakter.kata.length} /> : py ? <Sisik mood={karakter.mood ?? 'senang'} ukuran={60} bicara={karakter.kata.length} /> : <Bara mood={karakter.mood ?? 'senang'} ukuran={60} bicara={karakter.kata.length} />}</div>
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
export function TombolPanggung({ children, onClick, aktif, mati, warna, sorot }: { children: ReactNode; onClick: () => void; aktif?: boolean; mati?: boolean; warna?: 'merah' | 'hijau'; sorot?: boolean }) {
  return (
    <motion.button type="button" whileTap={{ scale: 0.94 }} whileHover={{ y: -1 }} onClick={onClick} disabled={mati}
      className={cx('relative rounded-xl px-3 py-1.5 text-xs font-bold ring-1 transition disabled:opacity-35',
        aktif ? 'bg-[var(--a-300)] text-[#14101f] ring-transparent' : warna === 'merah' ? 'bg-rose-500/15 text-rose-200 ring-rose-400/30 hover:bg-rose-500/25' : warna === 'hijau' ? 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/30 hover:bg-emerald-500/25' : 'bg-white/[0.06] text-stone-200 ring-white/15 hover:bg-white/10')}>
      {sorot && <>
        <motion.span className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-emerald-300" animate={{ scale: [1, 1.25], opacity: [0.9, 0] }} transition={{ duration: 1.3, repeat: Infinity }} />
        <motion.span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-emerald-300 px-2 py-0.5 text-[10.5px] font-extrabold text-emerald-950 shadow" animate={{ y: [0, -3, 0] }} transition={{ duration: 1.1, repeat: Infinity }}>{tx('Mulai di sini')} ▾</motion.span>
      </>}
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
