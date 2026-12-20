/**
 * BEDAH KODE — potongan kode Python (mis. source RF-DETR) dibaca baris demi baris:
 * baris aktif disorot di kiri, panel kanan menampilkan tensor yang lahir/berubah di langkah itu beserta bentuknya.
 */
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Boxes, FileCode2, Microscope } from 'lucide-react';
import type { Langkah } from '../../shared/akademi/tipe.ts';
import { JudulLangkah, Panggung } from './Langkah';
import { KodeSorot, KontrolPutar, TeksAkademi } from './umum';

type DataBedah = Extract<Langkah, { jenis: 'bedah' }>;

/** Bentuk tensor seperti "B×256×44×44" digambar sebagai deret kotak dimensi. */
function BentukTensor({ bentuk }: { bentuk: string }) {
  const dim = bentuk.split(/[×x]/).map((d) => d.trim()).filter(Boolean);
  return (
    <div className="flex flex-wrap items-center gap-1">
      {dim.map((d, i) => (
        <motion.span key={i + d} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: i * 0.06 }}
          className="rounded-lg bg-aksen-100 px-2 py-0.5 font-mono text-[12.5px] font-bold text-aksen-800 ring-1 ring-aksen-200">{d}</motion.span>
      ))}
    </div>
  );
}

export function LangkahBedah({ data, selesai, tandai }: { data: DataBedah; selesai: boolean; tandai: () => void }) {
  const [i, setI] = useState(0);
  const n = data.langkah.length;
  const ke = useCallback((k: number) => setI(Math.max(0, Math.min(n - 1, k))), [n]);
  useEffect(() => { if (i === n - 1 && !selesai) tandai(); }, [i, n, selesai, tandai]);
  const l = data.langkah[i];
  const nBaris = data.kode.split('\n').length;
  const batas = Math.max(0, ...data.langkah.slice(0, i + 1).flatMap((x) => x.baris));
  const redup = Array.from({ length: nBaris }, (_, k) => k + 1).filter((b) => b > batas && !l.baris.includes(b));
  const semuaTensor = data.langkah.slice(0, i + 1).flatMap((x, k) => (x.tensor ?? []).map((t) => ({ ...t, baru: k === i })));
  const unik = new Map<string, (typeof semuaTensor)[number]>();
  for (const t of semuaTensor) unik.set(t.nama, t);
  return (
    <div>
      <JudulLangkah ikon={<Microscope className="size-4" />} label="Bedah kode · baris demi baris" judul={data.judul} />
      <TeksAkademi teks={data.pengantar} className="mb-3 max-w-4xl text-[15px] text-stone-600" />
      <div className="mb-4 flex items-center gap-2 text-xs font-semibold text-stone-500"><FileCode2 className="size-3.5" />{data.sumber}</div>
      <div className="mb-4"><KontrolPutar i={i} n={n} ke={ke} /></div>
      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="flex min-w-0 flex-col gap-4 lg:w-[54%] lg:shrink-0">
          <KodeSorot kode={data.kode} aktif={l.baris} redup={redup} bahasa="python" className="max-h-[58vh]" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}
              className="relative rounded-[22px] bg-permukaan p-5 text-[15px] text-stone-700 shadow-lembut ring-1 ring-stone-200/70">
              <div className="absolute -top-3 left-5 rounded-full bg-aksen-600 px-2.5 py-0.5 text-[11px] font-bold text-white angka">Langkah {i + 1} / {n} · baris {l.baris.join(', ')}</div>
              <TeksAkademi teks={l.teks} />
            </motion.div>
          </AnimatePresence>
          <Panggung className="!h-auto !min-h-[220px]" judul={<><Boxes className="size-4 text-aksen-500" /> Tensor yang sudah ada <span className="ml-auto rounded-full bg-aksen-100 px-2.5 py-0.5 text-xs text-aksen-700 angka">{unik.size}</span></>}>
            <div className="space-y-2.5 p-4">
              {unik.size === 0 && <div className="py-6 text-center text-sm text-stone-400">Belum ada tensor di langkah ini.</div>}
              {[...unik.values()].map((t) => (
                <motion.div key={t.nama} layout initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}
                  className={t.baru ? 'rounded-2xl bg-aksen-50/80 p-3 ring-2 ring-aksen-300' : 'rounded-2xl bg-permukaan p-3 ring-1 ring-stone-200/80'}>
                  <div className="mb-1.5 flex items-center gap-2">
                    <code className="font-mono text-[13.5px] font-bold text-stone-800">{t.nama}</code>
                    {t.baru && <span className="rounded-full bg-aksen-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">baru</span>}
                  </div>
                  <BentukTensor bentuk={t.bentuk} />
                  {t.arti && <div className="mt-1.5 text-[13px] text-stone-500"><TeksAkademi teks={t.arti} /></div>}
                </motion.div>
              ))}
            </div>
          </Panggung>
        </div>
      </div>
    </div>
  );
}
