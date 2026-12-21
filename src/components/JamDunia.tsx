/**
 * Jam real-time di bilah atas, per zona waktu, lengkap dengan negara & benderanya.
 * Klik untuk membuka jam dunia: pilih zona utama, cari kota/negara, dan sematkan beberapa jam.
 * Disimpan per perangkat (localStorage).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Globe2, MapPin, Pin, PinOff, Search } from 'lucide-react';
import { getTimezone } from 'countries-and-timezones';
import { polyfillCountryFlagEmojis } from 'country-flag-emoji-polyfill';
import { useDetik, useSimpanLokal } from '../lib/hooks';
import { Mengambang, cx, pegas } from './ui';
import { tx } from '../lib/bahasa';

// Windows tidak punya emoji bendera — muat font bendera lokal hanya bila perlu.
polyfillCountryFlagEmojis('Twemoji Country Flags', '/fonts/TwemojiCountryFlags.woff2');

const ZONA_PERANGKAT = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const SEMUA_ZONA: string[] = (() => {
  try { return (Intl as unknown as { supportedValuesOf(k: string): string[] }).supportedValuesOf('timeZone'); } catch { return [ZONA_PERANGKAT, 'UTC']; }
})();
const namaNegara = (() => { try { return new Intl.DisplayNames(['id'], { type: 'region' }); } catch { return null; } })();

export type InfoZona = { zona: string; kota: string; kode: string | null; negara: string; bendera: string };
const cache = new Map<string, InfoZona>();
export function infoZona(zona: string): InfoZona {
  const ada = cache.get(zona); if (ada) return ada;
  const tz = getTimezone(zona);
  const kode = tz?.countries?.[0] ?? null;
  const kota = (zona.split('/').pop() || zona).replace(/_/g, ' ');
  const negara = kode ? (namaNegara?.of(kode) ?? kode) : zona.startsWith('Etc/') || zona === 'UTC' ? tx("Waktu universal") : '—';
  const bendera = kode ? String.fromCodePoint(...[...kode.toUpperCase()].map((h) => 0x1f1e6 + h.charCodeAt(0) - 65)) : '🌐';
  const info = { zona, kota, kode, negara, bendera };
  cache.set(zona, info);
  return info;
}

const fmt = (zona: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('id-ID', { timeZone: zona, ...o });
function bagianWaktu(zona: string, t: number) {
  const jam = fmt(zona, { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(t).replace(/\./g, ':');
  const singkat = fmt(zona, { timeZoneName: 'short' }).formatToParts(t).find((p) => p.type === 'timeZoneName')?.value ?? '';
  const offsetMenit = selisihMenit(zona, t);
  const utc = `UTC${offsetMenit >= 0 ? '+' : '−'}${Math.floor(Math.abs(offsetMenit) / 60)}${Math.abs(offsetMenit) % 60 ? ':' + String(Math.abs(offsetMenit) % 60).padStart(2, '0') : ''}`;
  const tanggal = fmt(zona, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(t);
  const jamAngka = Number(fmt(zona, { hour: 'numeric', hourCycle: 'h23' }).format(t));
  return { jam, singkat: /^(GMT|UTC)/.test(singkat) ? '' : singkat, utc, tanggal, offsetMenit, siang: jamAngka >= 6 && jamAngka < 18 };
}
function selisihMenit(zona: string, t: number) {
  const p = Object.fromEntries(fmt(zona, { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(t).map((x) => [x.type, x.value]));
  const lokal = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
  return Math.round((lokal - Math.floor(t / 60000) * 60000) / 60000);
}

type Simpan = { utama: string | null; sematan: string[] };

export function JamDunia() {
  const [s, setS] = useSimpanLokal<Simpan>('tempa:jam', { utama: null, sematan: ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura', 'Europe/London'] });
  const utama = s.utama && SEMUA_ZONA.includes(s.utama) ? s.utama : ZONA_PERANGKAT;
  const t = useDetik(true);
  const [buka, setBuka] = useState(false);
  const jangkar = useRef<HTMLButtonElement>(null);
  const info = infoZona(utama);
  const w = bagianWaktu(utama, t);
  const [jj, mm, dd] = w.jam.split(':');
  return (
    <>
      <motion.button ref={jangkar} whileTap={{ scale: 0.97 }} onClick={() => setBuka((v) => !v)} aria-label={`Jam ${info.kota}, ${info.negara}. Buka jam dunia`} aria-expanded={buka}
        className="group flex h-10 items-center gap-2.5 rounded-full border border-stone-200 bg-permukaan pl-2 pr-3.5 transition-colors hover:border-stone-300">
        <span className="bendera grid size-7 place-items-center rounded-full bg-stone-100 text-[15px] leading-none">{info.bendera}</span>
        <span className="font-mono text-sm font-semibold tracking-tight text-stone-800 angka">
          {jj}<Kedip />{mm}<span className="text-stone-400"><Kedip />{dd}</span>
        </span>
        <span className="hidden text-left leading-tight md:block">
          <span className="block max-w-[9rem] truncate text-[11px] font-bold text-stone-700">{info.kota}</span>
          <span className="block text-[10px] font-medium text-stone-400">{w.singkat || w.utc}</span>
        </span>
      </motion.button>
      <Mengambang jangkar={jangkar} buka={buka} tutup={() => setBuka(false)} rata="kiri" lebar={380} className="p-0">
        <PanelJam utama={utama} t={t} s={s} setS={setS} />
      </Mengambang>
    </>
  );
}

function Kedip() {
  return <motion.span animate={{ opacity: [1, 0.25, 1] }} transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}>:</motion.span>;
}

function PanelJam({ utama, t, s, setS }: { utama: string; t: number; s: Simpan; setS: (f: Simpan | ((v: Simpan) => Simpan)) => void }) {
  const [q, setQ] = useState('');
  const info = infoZona(utama);
  const w = bagianWaktu(utama, t);
  const hasil = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return [];
    return SEMUA_ZONA.map(infoZona).filter((z) => [z.zona, z.kota, z.negara, z.kode ?? ''].join(' ').toLowerCase().includes(k)).slice(0, 30);
  }, [q]);
  const pilihUtama = (z: string | null) => { setS((v) => ({ ...v, utama: z })); setQ(''); };
  const sematkan = (z: string) => setS((v) => ({ ...v, sematan: v.sematan.includes(z) ? v.sematan.filter((x) => x !== z) : [...v.sematan, z].slice(-8) }));
  useEffect(() => { /* fokus input saat panel terbuka */ }, []);

  return (
    <div>
      {/* Jam utama */}
      <div className="relative overflow-hidden rounded-t-3xl bg-gradient-to-br from-aksen-500 to-aksen-700 p-5 text-white">
        <motion.div aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-white/10" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 6, repeat: Infinity }} />
        <div className="relative flex items-center gap-2 text-sm font-semibold text-white/85">
          <span className="bendera text-lg leading-none">{info.bendera}</span>{info.negara} · {info.kota}
          {utama === ZONA_PERANGKAT && <span className="ml-auto flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px]"><MapPin className="size-3" />{tx("Perangkat")}</span>}
        </div>
        <div className="relative mt-1 font-mono text-[44px] font-bold leading-none tracking-tight angka">{w.jam}</div>
        <div className="relative mt-2 text-sm text-white/85">{w.tanggal}</div>
        <div className="relative mt-1 text-xs font-semibold text-white/70">{[w.singkat, w.utc, utama].filter(Boolean).join(' · ')}</div>
      </div>

      <div className="p-4">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={tx("Cari kota, negara, atau zona (mis. Tokyo, Jerman)…")} className="input !py-2 pl-9 text-sm" />
        </label>

        <AnimatePresence mode="wait" initial={false}>
          {q.trim() ? (
            <motion.ul key="cari" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 max-h-72 space-y-0.5 overflow-y-auto">
              {hasil.map((z) => <BarisZona key={z.zona} z={z.zona} t={t} acuan={w.offsetMenit} aktif={z.zona === utama} tersemat={s.sematan.includes(z.zona)} pilih={() => pilihUtama(z.zona)} sematkan={() => sematkan(z.zona)} />)}
              {!hasil.length && <li className="py-6 text-center text-sm text-stone-400">{tx("Zona tidak ditemukan.")}</li>}
            </motion.ul>
          ) : (
            <motion.div key="semat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="mb-1.5 mt-4 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-400">
                <span>{tx("Jam tersemat")}</span>
                {utama !== ZONA_PERANGKAT && <button onClick={() => pilihUtama(null)} className="flex items-center gap-1 normal-case tracking-normal text-aksen-600 hover:underline"><MapPin className="size-3" />{tx("Pakai zona perangkat")}</button>}
              </div>
              <ul className="space-y-0.5">
                {s.sematan.map((z) => <BarisZona key={z} z={z} t={t} acuan={w.offsetMenit} aktif={z === utama} tersemat pilih={() => pilihUtama(z)} sematkan={() => sematkan(z)} />)}
                {!s.sematan.length && <li className="py-5 text-center text-sm text-stone-400">{tx("Cari kota lalu tekan ikon pin untuk menyematkan.")}</li>}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function BarisZona({ z, t, acuan, aktif, tersemat, pilih, sematkan }: { z: string; t: number; acuan: number; aktif: boolean; tersemat: boolean; pilih: () => void; sematkan: () => void }) {
  if (!SEMUA_ZONA.includes(z)) return null;
  const i = infoZona(z);
  const w = bagianWaktu(z, t);
  const beda = (w.offsetMenit - acuan) / 60;
  return (
    <li className={cx('group flex items-center gap-2 rounded-2xl px-2 py-1.5 transition-colors', aktif ? 'bg-aksen-50' : 'hover:bg-stone-50')}>
      <button onClick={pilih} className="flex min-w-0 flex-1 items-center gap-3 text-left" title={tx("Jadikan jam utama")}>
        <span className="bendera grid size-8 shrink-0 place-items-center rounded-full bg-stone-100 text-base leading-none">{i.bendera}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-stone-800">{i.kota}</span>
          <span className="block truncate text-[11px] text-stone-500">{i.negara} · {w.singkat || w.utc}</span>
        </span>
        <span className="text-right">
          <span className="block font-mono text-sm font-semibold text-stone-800 angka">{w.jam.slice(0, 5)} <span className="text-[10px]">{w.siang ? '☀︎' : '☾'}</span></span>
          <span className={cx('block text-[10px] font-semibold angka', beda === 0 ? 'text-stone-400' : 'text-aksen-600')}>{beda === 0 ? 'sama' : `${beda > 0 ? '+' : '−'}${Math.abs(beda)} jam`}</span>
        </span>
      </button>
      <motion.button whileTap={{ scale: 0.85 }} transition={pegas} onClick={sematkan} aria-label={tersemat ? tx("Lepas sematan") : tx("Sematkan")}
        className={cx('grid size-7 shrink-0 place-items-center rounded-lg transition', tersemat ? 'text-aksen-500 hover:bg-aksen-100' : 'text-stone-300 hover:bg-stone-100 hover:text-stone-600')}>
        {tersemat ? <PinOff className="size-3.5" /> : <Pin className="size-3.5" />}
      </motion.button>
    </li>
  );
}

export { Globe2 };
