import { useState } from 'react';
import { Link } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Medal, X } from 'lucide-react';
import { useBelajar } from '../lib/belajar';
import { JALUR, TIER, type Jalur, type Soal } from '../../shared/kurikulum/index.ts';
import { rekomendasi, type Penempatan as HasilPenempatan } from '../../shared/progres.ts';
import { JudulHalaman, LencanaTier, Tombol, cx, pegas } from '../components/ui';
import { useRayakan } from '../perayaan/Perayaan';
import { tx } from '../lib/bahasa';
import { useIsi } from '../lib/isi';
import { MemuatIsi } from '../components/Terkunci';

function acakUrut(n: number, benih: number) {
  let a = benih >>> 0;
  const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const o = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j]!, o[i]!]; }
  return o;
}

export function Penempatan() {
  const { data, galat, ulang } = useIsi<Soal[]>('penempatan');
  return data ? <Tes SOAL_PENEMPATAN={data} /> : <MemuatIsi galat={galat} ulang={ulang} />;
}

function Tes({ SOAL_PENEMPATAN }: { SOAL_PENEMPATAN: Soal[] }) {
  const { progres, ubah } = useBelajar();
  const rayakan = useRayakan();
  const [i, setI] = useState<number | null>(null);
  const [jawab, setJawab] = useState<Record<number, number>>({});
  const total = SOAL_PENEMPATAN.length;

  const selesai = () => {
    const perTier: HasilPenempatan['perTier'] = {}, perJalur: HasilPenempatan['perJalur'] = {};
    SOAL_PENEMPATAN.forEach((q, k) => {
      const ok = jawab[k] === q.ans ? 1 : 0;
      const t = (perTier[q.tier] ??= [0, 0]); t[0] += ok; t[1]++;
      const j = (perJalur[q.track] ??= [0, 0]); j[0] += ok; j[1]++;
    });
    let lulus = 0;
    for (let t = 1; t <= 5; t++) { const [c, n] = perTier[t] ?? [0, 0]; if (n && c / n >= 0.66) lulus = t; else break; }
    const mulai = Math.min(5, lulus + 1);
    ubah((p) => { p.penempatan = { at: Date.now(), mulai, perTier, perJalur }; });
    setI(null);
    rayakan({ jenis: 'rekor', judul: tx("Tes penempatan"), skor: Object.values(perTier).reduce((s, [c]) => s + c, 0), sebelumnya: 0, pengaturan: { gaya: 'konfeti', intensitas: 1 } });
  };

  if (i === null) {
    const p = progres.penempatan;
    const pertama = p ? rekomendasi(progres, 1)[0] : undefined;
    return (
      <div>
        <JudulHalaman judul={tx("Tes penempatan")} sub={`${total} soal dari Tier 1 sampai 5 — memetakan posisimu yang sebenarnya, terutama setelah lama tidak ngoding from scratch. Jawab tanpa mencari di internet.`} />
        {p ? (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="kartu overflow-hidden">
            <div className="flex flex-wrap items-center gap-5 bg-gradient-to-r from-arang-900 to-arang-800 p-6 text-white">
              <motion.span initial={{ rotate: -30, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={pegas} className="grid size-16 place-items-center rounded-2xl bg-aksen-500"><Medal className="size-8" /></motion.span>
              <div className="flex-1"><div className="text-sm text-stone-300">{tx("Rekomendasi titik mulai")}</div><div className="text-3xl font-extrabold">Tier {p.mulai} · {tx(TIER[p.mulai as 1].nama)}</div></div>
              {pertama && <Link to={`/tantangan/${pertama.id}`}><Tombol besar ikon={<ArrowRight className="size-4" />}>{tx("Mulai:")}{" "}{pertama.title}</Tombol></Link>}
            </div>
            <div className="grid gap-6 p-6 md:grid-cols-2">
              <TabelHasil judul={tx("Per tier")} baris={Object.entries(p.perTier).map(([t, v]) => [<span key={t} className="flex items-center gap-2"><LencanaTier tier={Number(t)} /> {tx(TIER[Number(t) as 1].nama)}</span>, v])} />
              <TabelHasil judul={tx("Per bidang")} baris={Object.entries(p.perJalur).map(([j, v]) => [tx(JALUR[j as Jalur]), v])} />
            </div>
          </motion.div>
        ) : null}
        <Tombol besar className="mt-6" onClick={() => { setJawab({}); setI(0); }}>{p ? tx("Ulangi tes") : tx("Mulai tes")}</Tombol>
      </div>
    );
  }

  const q = SOAL_PENEMPATAN[i]!;
  const urut = acakUrut(q.opts.length, i * 9973 + 17);
  const dijawab = jawab[i] !== undefined;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-2 flex items-center justify-between text-sm font-semibold text-stone-500"><span>{tx("Soal")}{" "}{i + 1}{" "}{tx("dari")}{" "}{total}</span><span className="flex items-center gap-2"><LencanaTier tier={q.tier} /> {tx(JALUR[q.track])}</span></div>
      <div className="mb-6 h-2 overflow-hidden rounded-full bg-stone-200"><motion.div className="h-full rounded-full bg-gradient-to-r from-aksen-400 to-aksen-600" animate={{ width: `${((i + (dijawab ? 1 : 0)) / total) * 100}%` }} transition={pegas} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={pegas} className="kartu p-6">
          <h2 className="text-xl font-extrabold text-stone-900">{q.q}</h2>
          {q.code && <pre className="permukaan-gelap mt-4 overflow-x-auto rounded-2xl bg-arang-900 p-4 font-mono text-[13px] text-stone-100">{q.code}</pre>}
          <div className="mt-5 space-y-2.5">
            {urut.map((oi) => {
              const benar = oi === q.ans, dipilih = jawab[i] === oi;
              return (
                <motion.button key={oi} disabled={dijawab} onClick={() => setJawab({ ...jawab, [i]: oi })} whileHover={dijawab ? undefined : { x: 4 }} whileTap={dijawab ? undefined : { scale: 0.98 }} transition={pegas}
                  animate={dijawab && dipilih && !benar ? { x: [0, -8, 8, -4, 0] } : undefined}
                  className={cx('flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[15px] font-medium transition-colors',
                    !dijawab ? 'border-stone-200 bg-permukaan hover:border-aksen-300' : benar ? 'border-emerald-400 bg-emerald-50' : dipilih ? 'border-rose-400 bg-rose-50' : 'border-stone-100 bg-stone-50 text-stone-400')}>
                  <span className="flex-1">{q.opts[oi]}</span>
                  {dijawab && benar && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={pegas} className="grid size-6 place-items-center rounded-full bg-emerald-500 text-white"><Check className="size-4" /></motion.span>}
                  {dijawab && dipilih && !benar && <span className="grid size-6 place-items-center rounded-full bg-rose-500 text-white"><X className="size-4" /></span>}
                </motion.button>
              );
            })}
          </div>
          <AnimatePresence>
            {dijawab && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden">
                <p className="mt-5 rounded-2xl border-l-4 border-aksen-500 bg-aksen-50/70 p-4 text-sm text-stone-700">{q.why}</p>
                <Tombol besar className="mt-4" ikon={<ArrowRight className="size-4" />} onClick={() => (i + 1 < total ? setI(i + 1) : selesai())}>{i + 1 < total ? tx("Soal berikutnya") : tx("Lihat hasil")}</Tombol>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function TabelHasil({ judul, baris }: { judul: string; baris: [React.ReactNode, [number, number]][] }) {
  return (
    <div>
      <div className="mb-2 text-sm font-bold text-stone-700">{judul}</div>
      <div className="space-y-2">
        {baris.map(([l, [c, n]], k) => (
          <div key={k} className="grid grid-cols-[1fr_6rem_2.5rem] items-center gap-3 text-sm">
            <span className="text-stone-700">{l}</span>
            <span className="h-2 overflow-hidden rounded-full bg-stone-100"><motion.span className="block h-full rounded-full bg-aksen-500" initial={{ width: 0 }} animate={{ width: `${(c / n) * 100}%` }} transition={{ ...pegas, delay: k * 0.04 }} /></span>
            <span className="text-right font-semibold angka">{c}/{n}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
