/**
 * RF-DETR Explainer (gaya CNN Explainer): overview semua tahap dengan peta aktivasi hasil hitungan mesin mini,
 * aliran data otomatis, tooltip berisi fungsi kode tiap layer, dan tampilan detail saat diklik.
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FileCode2, ImageUp, MousePointerClick, Pause, Play, X } from 'lucide-react';
import { cx } from '../../components/ui';
import { KodeSorot, TeksAkademi } from '../umum';
import { buatKebun, lukisKebun, type Pohon } from '../visual/kebun';
import { KOLOM, type InfoKolom } from './data';
import { D, KANAL, KANAL_PROYEKTOR, N, T, TAP, jalankan, type Hasil } from './mesin';
import { GambarKotak, Peta, type Skema } from './Peta';

const Detail = lazy(() => import('./Detail'));
const ArsitekturModel = lazy(() => import('./ArsitekturModel'));

const PRESET = [
  { nama: 'Kebun dewasa', benih: 12, o: {} },
  { nama: 'Rapat + sisipan', benih: 31, o: { sisipan: 0.12, jarak: 8 } },
  { nama: 'TBM muda', benih: 7, o: { muda: 0.75 } },
  { nama: 'Sakit & mati', benih: 44, o: { sakit: 0.3, mati: 0.12 } },
];
const SKALA = 4.5;

export type Citra = { url: string; data: Uint8ClampedArray; pohon: Pohon[] | null; s: number };

function citraPreset(i: number): Citra {
  const p = PRESET[i];
  const kanvas = document.createElement('canvas');
  kanvas.width = N; kanvas.height = N;
  const c = kanvas.getContext('2d')!;
  const pohon = buatKebun(p.benih, N / SKALA, N / SKALA, p.o);
  lukisKebun(c, pohon, SKALA, N, N, p.benih);
  return { url: kanvas.toDataURL(), data: c.getImageData(0, 0, N, N).data, pohon, s: SKALA };
}

async function citraUnggah(f: File): Promise<Citra> {
  const bmp = await createImageBitmap(f);
  const kanvas = document.createElement('canvas');
  kanvas.width = N; kanvas.height = N;
  const c = kanvas.getContext('2d')!;
  const sisi = Math.min(bmp.width, bmp.height);
  c.drawImage(bmp, (bmp.width - sisi) / 2, (bmp.height - sisi) / 2, sisi, sisi, 0, 0, N, N);
  return { url: kanvas.toDataURL(), data: c.getImageData(0, 0, N, N).data, pohon: null, s: SKALA };
}

/* ---------------- tata letak overview (koordinat tetap, digulir menyamping) ---------------- */
const LEBAR = 1260, TINGGI = 470;
type Sel = { x: number; y: number; s: number };
function susun(n: number, s: number, gap: number, x: number): Sel[] {
  const total = n * s + (n - 1) * gap;
  return Array.from({ length: n }, (_, i) => ({ x, y: (TINGGI - total) / 2 + 20 + i * (s + gap), s }));
}
const POSISI: Sel[][] = [
  susun(3, 74, 18, 18),
  susun(D, 38, 8, 160),
  susun(D, 38, 8, 248),
  susun(D, 38, 8, 336),
  susun(D, 38, 8, 424),
  susun(D, 38, 8, 512),
  susun(4, 54, 16, 612),
  susun(1, 104, 0, 726),
  susun(1, 104, 0, 870),
  susun(4, 68, 10, 1014),
  susun(1, 132, 0, 1114),
];

export function useHasil(citra: Citra | null, K: number) {
  return useMemo(() => (citra ? jalankan(citra.data, K) : null), [citra, K]);
}

export default function Explainer({ ringkas = false }: { ringkas?: boolean }) {
  const [mode, setMode] = useState<'lapisan' | 'arsitektur'>('lapisan');
  return (
    <div className="space-y-3">
      <div className="inline-flex rounded-2xl bg-stone-100 p-1 ring-1 ring-stone-200/80">
        {([['lapisan', 'Aliran data per lapisan'], ['arsitektur', 'Arsitektur model (modul & kode)']] as const).map(([id, label]) => (
          <button key={id} onClick={() => setMode(id)} className={cx('h-9 rounded-xl px-4 text-[13px] font-bold transition-colors', mode === id ? 'bg-permukaan text-aksen-700 shadow-sm ring-1 ring-stone-200' : 'text-stone-500 hover:text-stone-800')}>{label}</button>
        ))}
      </div>
      {mode === 'lapisan' ? <ExplainerLapisan ringkas={ringkas} /> : (
        <Suspense fallback={<div className="grid h-64 place-items-center text-sm text-stone-400">Memuat arsitektur…</div>}><ArsitekturModel /></Suspense>
      )}
    </div>
  );
}

function ExplainerLapisan({ ringkas = false }: { ringkas?: boolean }) {
  const [preset, setPreset] = useState(0);
  const [citra, setCitra] = useState<Citra | null>(null);
  const [K, setK] = useState(70);
  const [ambang, setAmbang] = useState(0.5);
  const [tahap, setTahap] = useState(0);
  const [putar, setPutar] = useState(true);
  const [cepat, setCepat] = useState(1);
  const [hover, setHover] = useState<{ k: number; i: number } | null>(null);
  const [detail, setDetail] = useState<{ k: number; i: number } | null>(null);
  const berkas = useRef<HTMLInputElement>(null);
  useEffect(() => { setCitra(citraPreset(preset)); setTahap(0); }, [preset]);
  const hasil = useHasil(citra, K);
  useEffect(() => {
    if (!putar || hover || detail) return;
    const t = window.setTimeout(() => setTahap((x) => (x >= KOLOM.length + 1 ? 0 : x + 1)), (tahap >= KOLOM.length ? 2600 : 1500) / cepat);
    return () => clearTimeout(t);
  }, [putar, tahap, cepat, hover, detail]);

  if (!citra || !hasil) return <div className="grid h-64 place-items-center text-sm text-stone-400">Menjalankan model mini…</div>;
  const deteksi = hasil.keluaran.filter((q) => q.skor >= ambang);
  const tampil = (k: number) => !putar || tahap >= k;
  const aktifKolom = putar && tahap < KOLOM.length ? tahap : -1;

  const isiSel = (k: number, i: number): { node: ReactNode; nama: string } => {
    const cls = 'size-full rounded-[3px]';
    if (k === 0) return { node: <Peta data={hasil.rgb[i]} sisi={N} skema={(['merah', 'hijau', 'biru'] as Skema[])[i]} className={cls} />, nama: ['Kanal merah (R)', 'Kanal hijau (G)', 'Kanal biru (B)'][i] };
    if (k >= 1 && k <= 5) { const data = k === 1 ? hasil.embed[i] : hasil.blok[TAP[k - 2]][i]; return { node: <Peta data={data} sisi={T} skema="beda" className={cls} />, nama: `Kanal ${i}: ${KANAL[i].nama}` }; }
    if (k === 6) return { node: <Peta data={hasil.proyektor[i]} sisi={T} skema="beda" className={cls} />, nama: `P4 kanal ${i}: ${KANAL_PROYEKTOR[i].nama}` };
    if (k === 7) return { node: <Peta data={hasil.skorEnc} sisi={T} skema="urut" className={cls} />, nama: 'Skor proposal tiap token' };
    if (k === 8) return { node: <GambarKotak url={citra.url} kotak={hasil.topk.map((q) => ({ k: q.kotak, skor: q.skor }))} className={cls} tebal={2.5} />, nama: `${K} query terpilih` };
    if (k === 9) return { node: <GambarKotak url={citra.url} kotak={hasil.dekoder[i].kueri.map((q) => ({ k: q.kotak, skor: q.skor, warna: q.skor >= ambang ? '#22c55e' : '#f97316' }))} className={cls} tebal={3} />, nama: `Decoder layer ${i + 1}` };
    return { node: <GambarKotak url={citra.url} kotak={deteksi.map((q) => ({ k: q.kotak, warna: '#22c55e' }))} className={cls} tebal={3} />, nama: `${deteksi.length} deteksi (skor ≥ ${ambang.toFixed(2)})` };
  };

  const garis: ReactNode[] = [];
  const titik: ReactNode[] = [];
  for (let k = 1; k < POSISI.length; k++) {
    const kiri = POSISI[k - 1], kanan = POSISI[k];
    const terang = aktifKolom === k || (hover && (hover.k === k || hover.k === k - 1));
    const jalan = tampil(k);
    kiri.forEach((a, ia) => kanan.forEach((b, ib) => {
      const fokus = hover && ((hover.k === k && hover.i === ib) || (hover.k === k - 1 && hover.i === ia));
      const x1 = a.x + a.s, y1 = a.y + a.s / 2, x2 = b.x, y2 = b.y + b.s / 2;
      garis.push(
        <line key={`${k}-${ia}-${ib}`} x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={fokus ? 'var(--a-500)' : terang ? 'var(--a-300)' : '#d6d3d1'} strokeOpacity={fokus ? 0.9 : terang ? 0.55 : jalan ? 0.35 : 0.12} strokeWidth={fokus ? 1.4 : 0.7}
          strokeDasharray={aktifKolom === k ? '4 5' : undefined} className={aktifKolom === k ? 'garis-alir' : undefined} />,
      );
      if (!jalan) return;
      const cepatGaris = aktifKolom === k || fokus;
      const dur = (cepatGaris ? 1.1 : 2.4) / cepat;
      const n = cepatGaris ? 2 : 1;
      for (let j = 0; j < n; j++) {
        titik.push(
          <circle key={`t${k}-${ia}-${ib}-${j}`} r={cepatGaris ? 2.8 : 2} fill="var(--a-500)" opacity={cepatGaris ? 0.95 : 0.55}>
            <animateMotion dur={`${dur}s`} repeatCount="indefinite" begin={`${-((ia * 7 + ib * 3) % 10) / 10 * dur - (j / n) * dur}s`} path={`M${x1},${y1} L${x2},${y2}`} />
          </circle>,
        );
      }
    }));
  }
  const infoHover = hover ? KOLOM[hover.k] : null;
  const posHover = hover ? POSISI[hover.k][hover.i] : null;

  return (
    <div className="space-y-4">
      <style>{`.garis-alir{animation:alir-ex 0.6s linear infinite}@keyframes alir-ex{to{stroke-dashoffset:-18}}`}</style>
      <div className="flex flex-wrap items-center gap-2">
        {PRESET.map((p, i) => (
          <button key={p.nama} onClick={() => setPreset(i)} className={cx('h-9 rounded-xl px-3 text-[13px] font-bold transition-colors', preset === i && citra.pohon ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-600 ring-1 ring-stone-200 hover:ring-aksen-300')}>{p.nama}</button>
        ))}
        <button onClick={() => berkas.current?.click()} className="flex h-9 items-center gap-1.5 rounded-xl bg-permukaan px-3 text-[13px] font-bold text-stone-600 ring-1 ring-stone-200 hover:ring-aksen-300"><ImageUp className="size-4" /> Unggah citra</button>
        <input ref={berkas} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { setCitra(await citraUnggah(f)); setTahap(0); } e.target.value = ''; }} />
        <div className="ml-auto flex items-center gap-2">
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => { if (!putar) setTahap(0); setPutar(!putar); }} className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl bg-stone-900 px-3.5 text-[13px] font-bold text-permukaan">
            {putar ? <><Pause className="size-4" /> Jeda aliran</> : <><Play className="size-4" /> Putar aliran</>}
          </motion.button>
          <button onClick={() => setCepat((c) => (c === 1 ? 2 : c === 2 ? 0.5 : 1))} className="h-9 rounded-xl bg-permukaan px-3 text-[12px] font-bold text-stone-500 ring-1 ring-stone-200 angka">{cepat}×</button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl bg-permukaan px-4 py-2.5 text-[12.5px] ring-1 ring-stone-200/80">
        <label className="flex items-center gap-2 font-semibold text-stone-600">num_queries (K)<input type="range" min={10} max={120} step={5} value={K} onChange={(e) => setK(Number(e.target.value))} className="w-32 accent-[var(--a-500)]" /><span className="angka w-7 font-mono text-stone-900">{K}</span></label>
        <label className="flex items-center gap-2 font-semibold text-stone-600">threshold<input type="range" min={0.1} max={0.9} step={0.05} value={ambang} onChange={(e) => setAmbang(Number(e.target.value))} className="w-32 accent-[var(--a-500)]" /><span className="angka w-9 font-mono text-stone-900">{ambang.toFixed(2)}</span></label>
        <span className="flex items-center gap-1.5 text-stone-500">nilai<span className="h-2.5 w-24 rounded-full" style={{ background: 'linear-gradient(90deg,#3b82f6,#fff,#f97316)' }} />+</span>
        {citra.pohon && <span className="font-semibold text-stone-600">pohon sebenarnya <b className="font-mono text-stone-900">{citra.pohon.filter((p) => p.x * citra.s > 0 && p.y * citra.s > 0 && p.x * citra.s < N && p.y * citra.s < N).length}</b> · terdeteksi <b className="font-mono text-emerald-700">{deteksi.length}</b></span>}
        <span className="flex items-center gap-1 text-stone-400"><MousePointerClick className="size-3.5" /> arahkan kursor untuk info, klik untuk detail</span>
      </div>

      <div className="gulir-gelap relative overflow-x-auto rounded-[24px] bg-permukaan ring-1 ring-stone-200/80">
        <div className="relative" style={{ width: LEBAR, height: TINGGI }} onMouseLeave={() => setHover(null)}>
          <svg width={LEBAR} height={TINGGI} className="absolute inset-0">
            {garis}
            {titik}
          </svg>
          {KOLOM.map((info, k) => (
            <button key={info.id} onClick={() => setDetail({ k, i: 0 })} className="absolute text-center" style={{ left: POSISI[k][0].x + POSISI[k][0].s / 2 - 42, top: 6, width: 84 }}>
              <div className={cx('text-[12.5px] font-extrabold', aktifKolom === k ? 'text-aksen-600' : 'text-stone-800')}>{info.judul}</div>
              <div className="text-[10px] leading-tight text-stone-400">{info.sub}</div>
            </button>
          ))}
          {POSISI.map((kolom, k) => kolom.map((p, i) => {
            const { node } = isiSel(k, i);
            return (
              <motion.button key={`${k}-${i}`} className={cx('absolute overflow-hidden rounded-[4px] bg-stone-100 ring-offset-1', aktifKolom === k ? 'ring-2 ring-aksen-400' : hover?.k === k && hover.i === i ? 'ring-2 ring-aksen-500' : 'ring-1 ring-stone-300')}
                style={{ left: p.x, top: p.y, width: p.s, height: p.s }}
                animate={{ opacity: tampil(k) ? 1 : 0.12, scale: aktifKolom === k ? [1, 1.06, 1] : 1 }} transition={{ duration: 0.5 }}
                onMouseEnter={() => setHover({ k, i })} onFocus={() => setHover({ k, i })} onClick={() => setDetail({ k, i })} aria-label={`${KOLOM[k].judul} ${i}`}>
                {node}
              </motion.button>
            );
          }))}
          <AnimatePresence>
            {infoHover && posHover && hover && (
              <Tooltip key={`${hover.k}-${hover.i}`} info={infoHover} nama={isiSel(hover.k, hover.i).nama} x={posHover.x + posHover.s + 12 > LEBAR - 340 ? posHover.x - 332 : posHover.x + posHover.s + 12} y={Math.min(TINGGI - 300, Math.max(8, posHover.y - 30))} />
            )}
          </AnimatePresence>
        </div>
      </div>
      {!ringkas && <Penjelasan buka={(k) => setDetail({ k, i: 0 })} />}
      <AnimatePresence>
        {detail && (
          <motion.div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-stone-900/50 p-3 backdrop-blur-sm sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDetail(null)}>
            <motion.div className="relative w-full max-w-[1280px] rounded-[28px] bg-kanvas p-4 shadow-melayang sm:p-6" initial={{ y: 24, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 24, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setDetail(null)} className="absolute right-4 top-4 grid size-9 place-items-center rounded-xl bg-permukaan text-stone-500 ring-1 ring-stone-200 hover:text-stone-900" aria-label="Tutup"><X className="size-4" /></button>
              <Suspense fallback={<div className="grid h-64 place-items-center text-sm text-stone-400">Memuat…</div>}>
                <Detail kolom={detail.k} indeks={detail.i} hasil={hasil} citra={citra} ambang={ambang} setAmbang={setAmbang} pindah={(k, i) => setDetail({ k, i })} />
              </Suspense>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Tooltip({ info, nama, x, y }: { info: InfoKolom; nama: string; x: number; y: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
      className="pointer-events-none absolute z-20 w-[320px] rounded-2xl bg-permukaan p-3.5 text-left shadow-melayang ring-1 ring-stone-200" style={{ left: x, top: y }}>
      <div className="text-[11px] font-bold uppercase tracking-wider text-aksen-600">{info.judul}</div>
      <div className="text-[14px] font-extrabold leading-snug text-stone-900">{nama}</div>
      <div className="mt-2 grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 font-mono text-[11.5px]">
        <span className="text-stone-400">mini</span><span className="text-stone-800">{info.mini}</span>
        <span className="text-stone-400">asli</span><span className="font-bold text-aksen-700">{info.asli}</span>
      </div>
      <div className="mt-2 flex items-start gap-1 text-[11.5px] text-stone-500"><FileCode2 className="mt-0.5 size-3.5 shrink-0" /><span className="min-w-0 break-all"><span className="font-mono">{info.berkas}</span><br /><span className="font-mono font-bold text-stone-800">{info.fungsi}</span></span></div>
      <KodeSorot kode={info.kode} bahasa="python" nomor={false} className="mt-2 !rounded-xl !py-2 !text-[11.5px] !leading-[1.6]" />
      <TeksAkademi teks={info.teks} className="mt-2 text-[12.5px] text-stone-600" />
      <div className="mt-1.5 text-[11px] font-semibold text-aksen-600">Klik untuk tampilan detail</div>
    </motion.div>
  );
}

function Penjelasan({ buka }: { buka: (k: number) => void }) {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {KOLOM.map((k, i) => (
        <button key={k.id} onClick={() => buka(i)} className="rounded-2xl bg-permukaan p-4 text-left ring-1 ring-stone-200/80 transition hover:-translate-y-0.5 hover:ring-aksen-300">
          <div className="flex items-baseline gap-2"><span className="grid size-6 place-items-center rounded-lg bg-aksen-100 text-[11px] font-bold text-aksen-700">{i + 1}</span><span className="font-extrabold text-stone-900">{k.judul}</span><span className="ml-auto font-mono text-[11px] text-stone-400">{k.asli}</span></div>
          <TeksAkademi teks={k.teks} className="mt-2 text-[13px] text-stone-600" />
        </button>
      ))}
      <div className="rounded-2xl bg-amber-50 p-4 text-[13px] leading-relaxed text-amber-900 ring-1 ring-amber-200 md:col-span-2 xl:col-span-3">
        <b>Yang disederhanakan.</b> Semua angka di halaman ini dihitung sungguhan di browser, tetapi oleh <b>model mini</b> yang meniru alur RF-DETR: resolusi 256 (bukan 704), 8 kanal dengan kernel yang bisa dibaca (bukan 384 kanal DINOv2), attention tanpa proyeksi Q/K/V terlatih dan tanpa MLP, satu grup query, dan decoder yang memakai kehijauan citra sebagai fitur. Bentuk tensor model asli ditampilkan di setiap tooltip. Tujuannya memperlihatkan <b>ke mana data bergerak dan apa yang dilakukan setiap fungsi</b>, bukan meniru akurasi model terlatih.
      </div>
    </div>
  );
}

export type PropsDetail = { kolom: number; indeks: number; hasil: Hasil; citra: Citra; ambang: number; setAmbang: (v: number) => void; pindah: (k: number, i: number) => void };
