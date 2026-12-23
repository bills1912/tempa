import '@fontsource-variable/google-sans-code';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import { tx, useBahasa, type KodeBahasa } from '../../lib/bahasa';
import { tandaiEnglish } from '../../lib/terjemahKonten';
import { Konten, cx } from '../../components/ui';
import { PanggungLangkah, type PropsGambar, type Skenario } from '../Panggung';
import type { Siapa } from '../Karakter';
import { rekaman } from '../suara';
import { potret, siapkanPotret } from './potret';
import { pasangPanggung, type Adegan, type PanggungVoxel } from './mesin';
import { cek, sisik } from './model';

/** Penggeser interaktif: `buat(v)` menghitung ulang adegan. */
export type Geser = { label: string; min: number; maks: number; langkah: number; awal: number; fmt?: (v: number) => string; buat: (v: number) => Partial<S> };
export type S = Adegan & { geser?: Geser; ket?: string; tag?: string; sisik?: [number, number, number, number?] | false; cek?: [number, number, number, number?] };

function Gambar({ s: s0, langkah, bicara }: PropsGambar<S>) {
  const g = s0.geser, [vg, setVg] = useState<number | null>(null), kunciG = g ? `${g.min}|${g.maks}|${g.langkah}` : '';
  useEffect(() => setVg(null), [kunciG]);
  const v = vg ?? g?.awal ?? 0, s = useMemo<S>(() => (g ? { ...s0, ...g.buat(v) } : s0), [s0, g, v]);
  const bahasa = useBahasa();
  const kanvas = useRef<HTMLCanvasElement>(null), alat = useRef<PanggungVoxel | null>(null), tampak = useRef(true), label = useRef(new Map<string, HTMLElement>());
  const [siap, setSiap] = useState(false), [gagal, setGagal] = useState(false);
  const adegan = useMemo<Adegan>(() => {
    const m = langkah.mood ?? 'senang', aktor = [...s.aktor];
    if (s.sisik) aktor.push({ id: 'sisik', buat: sisik, p: [s.sisik[0], s.sisik[1], s.sisik[2]], k: 0.78, r: s.sisik[3] ?? 0, mood: langkah.siapa === 'cek' ? (langkah.vonis === 'tolak' ? 'kaget' : 'senang') : m });
    if (s.cek) aktor.push({ id: 'cek', buat: cek, p: [s.cek[0], s.cek[1], s.cek[2]], k: 0.95, r: s.cek[3] ?? 0, mood: langkah.siapa === 'cek' ? m : 'senang', tolak: langkah.vonis === 'tolak' });
    return { ...s, aktor: aktor.map((a) => ({ ...a, rupa: `${bahasa}:${a.rupa ?? a.id}` })) };
  }, [s, langkah, bahasa]);
  const kini = useRef(adegan); kini.current = adegan;
  const ucap = useRef(bicara); ucap.current = bicara;

  useEffect(() => {
    let batal = false;
    const el = kanvas.current!;
    const atur = () => alat.current?.jalan(tampak.current && !document.hidden);
    const mulai = () => {
      if (batal) return;
      try { alat.current = pasangPanggung(el, { tenang: matchMedia('(prefers-reduced-motion: reduce)').matches, label: label.current, bicara: () => ucap.current?.() ?? null, siap: () => setSiap(true) }); alat.current.atur(kini.current, true); atur(); } catch { setGagal(true); }
    };
    void Promise.race([document.fonts.load("700 40px 'Google Sans Code Variable'"), new Promise((r) => setTimeout(r, 1500))]).catch(() => {}).then(mulai);
    const o = new IntersectionObserver(([e]) => { tampak.current = e!.isIntersecting; atur(); }, { rootMargin: '80px' });
    o.observe(el); document.addEventListener('visibilitychange', atur);
    return () => { batal = true; o.disconnect(); document.removeEventListener('visibilitychange', atur); alat.current?.buang(); alat.current = null; };
  }, []);
  const pertama = useRef(true), bahasaLalu = useRef(bahasa);
  useEffect(() => { if (pertama.current) { pertama.current = false; return; } alat.current?.atur(adegan, bahasaLalu.current !== bahasa); bahasaLalu.current = bahasa; }, [adegan, bahasa]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#a9cdf5]">
      <canvas ref={kanvas} className={cx('absolute inset-0 size-full transition-opacity duration-500', siap ? 'opacity-100' : 'opacity-0')} aria-hidden />
      {gagal && <div className="absolute inset-0 grid place-items-center px-8 text-center text-sm font-bold text-[#1a2045]">{tx('Browser ini tidak mendukung WebGL, jadi adegan 3D tidak tampil. Penjelasan dan kode di bawah tetap bisa diikuti.')}</div>}
      <div className="pointer-events-none absolute inset-0 transition-opacity duration-300 group-data-[mulai=false]/pg:opacity-0">
        {adegan.aktor.filter((a) => a.label).map((a) => (
          <div key={a.id} ref={(el) => { if (el) label.current.set(a.id, el); else label.current.delete(a.id); }}
            translate={a.label!.kode ? 'no' : undefined}
            className={cx('absolute left-0 top-0 whitespace-nowrap rounded-md border-b-[3px] px-1.5 py-0.5 text-[10px] font-bold leading-tight text-white opacity-0 sm:px-2 sm:text-[13px]', a.label!.kode && 'notranslate font-mono')}
            style={{ background: a.label!.warna ?? '#1a2045', borderColor: `color-mix(in srgb, ${a.label!.warna ?? '#1a2045'} 70%, #000)` }}>{a.label!.kode ? a.label!.teks : <Konten teks={a.label!.teks} />}</div>
        ))}
        {g && (
          <label className="pointer-events-auto absolute inset-x-3 top-3 mx-auto flex max-w-md items-center gap-3 rounded-lg border-b-4 border-[#0b1030] bg-[#1a2045] px-3 py-2 text-xs font-bold text-white sm:text-sm">
            <span className="whitespace-nowrap"><Konten teks={g.label} /></span>
            <input type="range" min={g.min} max={g.maks} step={g.langkah} value={v} onChange={(e) => setVg(Number(e.target.value))} className="h-1.5 min-w-0 flex-1 accent-[var(--a-400)]" />
            <span translate="no" className="notranslate w-12 text-right font-mono text-[#ffe48a]">{(g.fmt ?? String)(v)}</span>
          </label>
        )}
        <AnimatePresence>
          {s.tag && (
            <motion.div key={s.tag} initial={{ y: -50, rotate: -6, opacity: 0 }} animate={{ y: 0, rotate: -1.5, opacity: 1 }} exit={{ y: -40, opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.5 }}
              className="absolute left-3 top-3 flex items-center gap-1.5 rounded-lg border-b-4 border-[#a93408] bg-[#e8501a] px-3 py-1.5 text-xs font-extrabold text-white sm:text-base"><Check className="size-4" strokeWidth={4} /><Konten teks={s.tag} /></motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence mode="wait">
          {s.ket && (
            <motion.div key={s.ket} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
              className="absolute inset-x-0 bottom-2.5 flex justify-center px-3 sm:bottom-4"><span className="rounded-lg border-b-4 border-[#0b1030] bg-[#1a2045] px-3 py-1 text-center text-xs font-bold text-white sm:px-4 sm:py-1.5 sm:text-base"><Konten teks={s.ket} /></span></motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Potret narator dari model voxel; `cadangan` (tokoh 2D) tampil sampai potret siap atau bila WebGL tidak ada. */
export function PotretVoxel({ siapa, mood, tolak, cadangan, bicara }: { bicara?: () => { n: number } | null; siapa: Siapa; mood: Parameters<typeof potret>[1]; tolak?: boolean; cadangan: React.ReactNode }) {
  const [, setN] = useState(0);
  useEffect(() => { const t = setTimeout(() => { siapkanPotret(['sisik', 'cek']); setN((n) => n + 1); }, 500); return () => clearTimeout(t); }, []);
  const src = potret(siapa, mood, tolak);
  const img = useRef<HTMLImageElement>(null), ada = !!src;
  useEffect(() => {
    if (!ada || !bicara) return;
    let raf = 0, lalu = 0;
    const tik = () => { raf = requestAnimationFrame(tik); const n = bicara()?.n ?? 0; if (n === lalu || !img.current) return; lalu = n; const g = potret(siapa, mood, tolak, n); if (g) img.current.src = g; };
    raf = requestAnimationFrame(tik);
    return () => cancelAnimationFrame(raf);
  }, [ada, bicara, siapa, mood, tolak]);
  if (!src) return cadangan;
  return <motion.img ref={img} key={`${siapa}-${mood}-${tolak}`} src={src} alt="" width={72} height={72} className="size-16 sm:size-[72px]" initial={{ y: -8, scaleY: 1.12 }} animate={{ y: 0, scaleY: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 13 }} style={{ originY: 1 }} />;
}

export type Pilih = <T>(id: T, en: T) => T;
/** Buat skenario dua bahasa: `bangun(t)` dipanggil sekali per bahasa dengan `t(indonesia, english)`. */
export function duaBahasa(bangun: (t: Pilih) => { judul: string; skenario: Skenario<S>[] }) {
  const id = bangun((a) => a), en = bangun((_, b) => b);
  tandaiEnglish([en.judul, ...en.skenario.flatMap((k) => [k.nama, ...k.langkah.flatMap((l) => [l.kata, l.s.ket, l.s.tag, l.s.geser?.label, ...l.s.aktor.map((a) => a.label?.teks)])])]);
  return { id, en } satisfies Record<KodeBahasa, unknown>;
}

export function VisualVoxel({ isi, suara, awal, py = true }: { py?: boolean; isi: ReturnType<typeof duaBahasa>; suara?: string; awal?: string }) {
  const bahasa = useBahasa(), { judul, skenario } = isi[bahasa];
  return <PanggungLangkah<S> py={py} voxel={PotretVoxel} suara={suara ? (sk, i) => rekaman(bahasa, `${suara}-${sk}-${i}`) : undefined} rasio="aspect-[5/4] sm:aspect-[16/9]" judul={judul} skenario={skenario} awal={awal} Gambar={Gambar} />;
}
