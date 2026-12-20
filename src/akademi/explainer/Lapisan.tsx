/**
 * Tampilan "aliran data per lapisan" generik (gaya CNN Explainer): kolom-kolom peta aktivasi, garis antar-sel dengan
 * titik data yang terus mengalir, sorotan otomatis per tahap, popup info, dan klik untuk detail.
 * Dipakai oleh explainer YOLO26 dan visualizer model unggahan.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FileCode2, MousePointerClick, Pause, Play, X } from 'lucide-react';
import { cx } from '../../components/ui';
import { KodeSorot, TeksAkademi } from '../umum';
import type { InfoKolom } from './data';
import { PopupMelayang } from './Popup';

export type SelLapisan = { node: ReactNode; nama: string };
export type KolomLapisan = { info: InfoKolom; ukuran: number; sel: SelLapisan[] };

const TINGGI = 470;

export function Lapisan({ kolom, kendali, status, detail, catatan }: {
  kolom: KolomLapisan[];
  kendali?: ReactNode;
  status?: ReactNode;
  catatan?: ReactNode;
  detail?: (k: number, i: number, pindah: (k: number, i: number) => void) => ReactNode;
}) {
  const [tahap, setTahap] = useState(0);
  const [putar, setPutar] = useState(true);
  const [cepat, setCepat] = useState(1);
  const [hover, setHover] = useState<{ k: number; i: number } | null>(null);
  const [buka, setBuka] = useState<{ k: number; i: number } | null>(null);
  const sel = useRef(new Map<string, HTMLElement>());
  const jumlahKolom = kolom.length;
  useEffect(() => {
    if (!putar || hover || buka) return;
    const t = window.setTimeout(() => setTahap((x) => (x >= jumlahKolom + 1 ? 0 : x + 1)), (tahap >= jumlahKolom ? 2600 : 1400) / cepat);
    return () => clearTimeout(t);
  }, [putar, tahap, cepat, hover, buka, jumlahKolom]);

  const { posisi, lebar } = useMemo(() => {
    let x = 18;
    const posisi = kolom.map((k) => {
      const n = k.sel.length, s = k.ukuran, gap = n > 6 ? 6 : n > 3 ? 10 : 16;
      const total = n * s + (n - 1) * gap;
      const kol = Array.from({ length: n }, (_, i) => ({ x, y: (TINGGI - total) / 2 + 22 + i * (s + gap), s }));
      x += s + (n > 6 ? 46 : 56);
      return kol;
    });
    return { posisi, lebar: Math.max(900, x) };
  }, [kolom]);

  const tampil = (k: number) => !putar || tahap >= k;
  const aktifKolom = putar && tahap < jumlahKolom ? tahap : -1;
  const garis: ReactNode[] = [], titik: ReactNode[] = [];
  for (let k = 1; k < posisi.length; k++) {
    const kiri = posisi[k - 1], kanan = posisi[k];
    const terang = aktifKolom === k || (hover && (hover.k === k || hover.k === k - 1));
    const jalan = tampil(k);
    kiri.forEach((a, ia) => kanan.forEach((b, ib) => {
      const fokus = hover && ((hover.k === k && hover.i === ib) || (hover.k === k - 1 && hover.i === ia));
      const x1 = a.x + a.s, y1 = a.y + a.s / 2, x2 = b.x, y2 = b.y + b.s / 2;
      garis.push(<line key={`${k}-${ia}-${ib}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={fokus ? 'var(--a-500)' : terang ? 'var(--a-300)' : '#d6d3d1'} strokeOpacity={fokus ? 0.9 : terang ? 0.55 : jalan ? 0.35 : 0.12} strokeWidth={fokus ? 1.4 : 0.7} />);
      if (!jalan) return;
      const kencang = aktifKolom === k || !!fokus;
      const dur = (kencang ? 1.1 : 2.4) / cepat, nTitik = kencang ? 2 : 1;
      for (let j = 0; j < nTitik; j++) titik.push(
        <circle key={`t${k}-${ia}-${ib}-${j}`} r={kencang ? 2.8 : 2} fill="var(--a-500)" opacity={kencang ? 0.95 : 0.55}>
          <animateMotion dur={`${dur}s`} repeatCount="indefinite" begin={`${-(((ia * 7 + ib * 3) % 10) / 10) * dur - (j / nTitik) * dur}s`} path={`M${x1},${y1} L${x2},${y2}`} />
        </circle>,
      );
    }));
  }
  const infoHover = hover ? kolom[hover.k] : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {kendali}
        <div className="ml-auto flex items-center gap-2">
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => { if (!putar) setTahap(0); setPutar(!putar); }} className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl bg-stone-900 px-3.5 text-[13px] font-bold text-permukaan">
            {putar ? <><Pause className="size-4" /> Jeda aliran</> : <><Play className="size-4" /> Putar aliran</>}
          </motion.button>
          <button onClick={() => setCepat((c) => (c === 1 ? 2 : c === 2 ? 0.5 : 1))} className="angka h-9 rounded-xl bg-permukaan px-3 text-[12px] font-bold text-stone-500 ring-1 ring-stone-200">{cepat}×</button>
        </div>
      </div>
      {status && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl bg-permukaan px-4 py-2.5 text-[12.5px] ring-1 ring-stone-200/80">
          {status}
          <span className="flex items-center gap-1 text-stone-400"><MousePointerClick className="size-3.5" /> arahkan kursor untuk info, klik untuk detail</span>
        </div>
      )}
      <div className="gulir-gelap relative overflow-x-auto rounded-[24px] bg-permukaan ring-1 ring-stone-200/80">
        <div className="relative" style={{ width: lebar, height: TINGGI }} onMouseLeave={() => setHover(null)}>
          <svg width={lebar} height={TINGGI} className="absolute inset-0">{garis}{titik}</svg>
          {kolom.map((k, ki) => (
            <button key={k.info.id} onClick={() => setBuka({ k: ki, i: 0 })} className="absolute text-center" style={{ left: posisi[ki][0].x + posisi[ki][0].s / 2 - 46, top: 6, width: 92 }}>
              <div className={cx('text-[12px] font-extrabold leading-tight', aktifKolom === ki ? 'text-aksen-600' : 'text-stone-800')}>{k.info.judul}</div>
              <div className="text-[10px] leading-tight text-stone-400">{k.info.sub}</div>
            </button>
          ))}
          {posisi.map((kol, k) => kol.map((p, i) => (
            <motion.button key={`${k}-${i}`} ref={(el: HTMLButtonElement | null) => { if (el) sel.current.set(`${k}-${i}`, el); else sel.current.delete(`${k}-${i}`); }}
              className={cx('absolute overflow-hidden rounded-[4px] bg-stone-100 ring-offset-1', aktifKolom === k ? 'ring-2 ring-aksen-400' : hover?.k === k && hover.i === i ? 'ring-2 ring-aksen-500' : 'ring-1 ring-stone-300')}
              style={{ left: p.x, top: p.y, width: p.s, height: p.s }}
              animate={{ opacity: tampil(k) ? 1 : 0.12, scale: aktifKolom === k ? [1, 1.06, 1] : 1 }} transition={{ duration: 0.5 }}
              onMouseEnter={() => setHover({ k, i })} onFocus={() => setHover({ k, i })} onClick={() => setBuka({ k, i })} aria-label={`${kolom[k].info.judul} ${i}`}>
              {kolom[k].sel[i].node}
            </motion.button>
          )))}
        </div>
      </div>
      <AnimatePresence>
        {infoHover && hover && (
          <PopupMelayang key={`${hover.k}-${hover.i}`} jangkar={sel.current.get(`${hover.k}-${hover.i}`) ?? null} lebar={330}>
            <KartuInfo info={infoHover.info} nama={infoHover.sel[hover.i]?.nama ?? ''} />
            <div className="mt-1.5 text-[11px] font-semibold text-aksen-600">Klik untuk tampilan detail</div>
          </PopupMelayang>
        )}
      </AnimatePresence>
      {catatan ?? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {kolom.map((k, i) => (
            <button key={k.info.id} onClick={() => setBuka({ k: i, i: 0 })} className="rounded-2xl bg-permukaan p-4 text-left ring-1 ring-stone-200/80 transition hover:-translate-y-0.5 hover:ring-aksen-300">
              <div className="flex items-baseline gap-2"><span className="grid size-6 place-items-center rounded-lg bg-aksen-100 text-[11px] font-bold text-aksen-700">{i + 1}</span><span className="font-extrabold text-stone-900">{k.info.judul}</span><span className="ml-auto font-mono text-[11px] text-stone-400">{k.info.asli}</span></div>
              <TeksAkademi teks={k.info.teks} className="mt-2 text-[13px] text-stone-600" />
            </button>
          ))}
        </div>
      )}
      <AnimatePresence>
        {buka && (
          <motion.div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-stone-900/50 p-3 backdrop-blur-sm sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBuka(null)}>
            <motion.div className="relative w-full max-w-[1280px] rounded-[28px] bg-kanvas p-4 shadow-melayang sm:p-6" initial={{ y: 24, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 24, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setBuka(null)} className="absolute right-4 top-4 grid size-9 place-items-center rounded-xl bg-permukaan text-stone-500 ring-1 ring-stone-200 hover:text-stone-900" aria-label="Tutup"><X className="size-4" /></button>
              {detail ? detail(buka.k, buka.i, (k, i) => setBuka({ k, i })) : <DetailUmum kolom={kolom} k={buka.k} i={buka.i} pindah={(k, i) => setBuka({ k, i })} />}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function KartuInfo({ info, nama }: { info: InfoKolom; nama: string }) {
  return (
    <>
      <div className="text-[11px] font-bold uppercase tracking-wider text-aksen-600">{info.judul}</div>
      <div className="text-[14px] font-extrabold leading-snug text-stone-900">{nama}</div>
      <div className="mt-2 grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 font-mono text-[11.5px]">
        <span className="text-stone-400">mini</span><span className="text-stone-800">{info.mini}</span>
        <span className="text-stone-400">asli</span><span className="font-bold text-aksen-700">{info.asli}</span>
      </div>
      {info.berkas && <div className="mt-2 flex items-start gap-1 text-[11.5px] text-stone-500"><FileCode2 className="mt-0.5 size-3.5 shrink-0" /><span className="min-w-0 break-all"><span className="font-mono">{info.berkas}</span><br /><span className="font-mono font-bold text-stone-800">{info.fungsi}</span></span></div>}
      {info.kode && <KodeSorot kode={info.kode} bahasa="python" nomor={false} className="mt-2 !rounded-xl !py-2 !text-[11.5px] !leading-[1.6]" />}
      <TeksAkademi teks={info.teks} className="mt-2 text-[12.5px] text-stone-600" />
    </>
  );
}

/** Detail generik: semua peta kolom diperbesar + navigasi antarkolom + info lengkap. */
export function DetailUmum({ kolom, k, i, pindah, tambahan }: { kolom: KolomLapisan[]; k: number; i: number; pindah: (k: number, i: number) => void; tambahan?: ReactNode }) {
  const kol = kolom[k];
  const besar = kol.sel.length <= 1 ? 'grid-cols-1 max-w-[560px]' : kol.sel.length <= 4 ? 'grid-cols-2 max-w-[720px]' : 'grid-cols-4';
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5 pr-12">
        {kolom.map((c, j) => <button key={c.info.id} onClick={() => pindah(j, 0)} className={cx('rounded-lg px-2.5 py-1 text-[12px] font-bold', j === k ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-500 ring-1 ring-stone-200')}>{c.info.judul}</button>)}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <div className={cx('grid gap-3', besar)}>
            {kol.sel.map((s, j) => (
              <button key={j} onClick={() => pindah(k, j)} className={cx('rounded-2xl bg-permukaan p-2 text-left ring-1', j === i ? 'ring-2 ring-aksen-500' : 'ring-stone-200')}>
                <div className="aspect-square overflow-hidden rounded-xl [&>*]:size-full">{s.node}</div>
                <div className="mt-1.5 text-[11.5px] font-semibold leading-tight text-stone-600">{s.nama}</div>
              </button>
            ))}
          </div>
          {tambahan}
        </div>
        <div className="rounded-2xl bg-permukaan p-4 ring-1 ring-stone-200"><KartuInfo info={kol.info} nama={kol.sel[i]?.nama ?? ''} /></div>
      </div>
    </div>
  );
}
