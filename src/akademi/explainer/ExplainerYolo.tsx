/** Explainer YOLO26: tab aliran data (mesin mini) dan arsitektur (graf modul YOLO26-L asli). */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ImageUp } from 'lucide-react';
import { cx } from '../../components/ui';
import { N } from './mesin';
import { GambarKotak, Peta, type Skema } from './Peta';
import { DetailUmum, Lapisan, type KolomLapisan } from './Lapisan';
import { KOLOM_YOLO } from './yolo-data';
import { KANAL_YOLO, SKALA_NAMA, jalankanYolo, type HasilYolo } from './yolo-mesin';
import { GRAF_YOLO } from './arsitektur-yolo';
import { PRESET, citraPreset, citraUnggah, type Citra } from './Explainer';

const ArsitekturModel = lazy(() => import('./ArsitekturModel'));

export default function ExplainerYolo() {
  const [mode, setMode] = useState<'lapisan' | 'arsitektur'>('lapisan');
  return (
    <div className="space-y-3">
      <div className="inline-flex rounded-2xl bg-stone-100 p-1 ring-1 ring-stone-200/80">
        {([['lapisan', 'Aliran data per lapisan'], ['arsitektur', 'Arsitektur model (modul & kode)']] as const).map(([id, label]) => (
          <button key={id} onClick={() => setMode(id)} className={cx('h-9 rounded-xl px-4 text-[13px] font-bold transition-colors', mode === id ? 'bg-permukaan text-aksen-700 shadow-sm ring-1 ring-stone-200' : 'text-stone-500 hover:text-stone-800')}>{label}</button>
        ))}
      </div>
      {mode === 'lapisan' ? <LapisanYolo /> : <Suspense fallback={<div className="grid h-64 place-items-center text-sm text-stone-400">Memuat arsitektur…</div>}><ArsitekturModel graf={GRAF_YOLO} akar="y-utama" /></Suspense>}
    </div>
  );
}

function LapisanYolo() {
  const [preset, setPreset] = useState(0);
  const [citra, setCitra] = useState<Citra | null>(null);
  const [K, setK] = useState(100);
  const [ambang, setAmbang] = useState(0.4);
  const berkas = useRef<HTMLInputElement>(null);
  useEffect(() => { setCitra(citraPreset(preset)); }, [preset]);
  const hasil = useMemo(() => (citra ? jalankanYolo(citra.data, K) : null), [citra, K]);
  const kolom = useMemo(() => (citra && hasil ? susunKolom(hasil, citra, ambang, K) : null), [hasil, citra, ambang, K]);
  if (!citra || !hasil || !kolom) return <div className="grid h-64 place-items-center text-sm text-stone-400">Menjalankan model mini…</div>;
  const deteksi = hasil.topk.filter((a) => a.o2o >= ambang);
  const banyakO2m = hasil.anchor.filter((a) => a.o2m >= ambang).length;
  const nyata = citra.pohon?.filter((p) => p.x * citra.s > 0 && p.y * citra.s > 0 && p.x * citra.s < N && p.y * citra.s < N).length;
  return (
    <Lapisan
      kolom={kolom}
      kendali={<>
        {PRESET.map((p, i) => <button key={p.nama} onClick={() => setPreset(i)} className={cx('h-9 rounded-xl px-3 text-[13px] font-bold transition-colors', preset === i && citra.pohon ? 'bg-aksen-600 text-white' : 'bg-permukaan text-stone-600 ring-1 ring-stone-200 hover:ring-aksen-300')}>{p.nama}</button>)}
        <button onClick={() => berkas.current?.click()} className="flex h-9 items-center gap-1.5 rounded-xl bg-permukaan px-3 text-[13px] font-bold text-stone-600 ring-1 ring-stone-200 hover:ring-aksen-300"><ImageUp className="size-4" /> Unggah citra</button>
        <input ref={berkas} type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setCitra(await citraUnggah(f)); e.target.value = ''; }} />
      </>}
      status={<>
        <label className="flex items-center gap-2 font-semibold text-stone-600">max_det<input type="range" min={10} max={300} step={10} value={K} onChange={(e) => setK(Number(e.target.value))} className="w-28 accent-[var(--a-500)]" /><span className="angka w-8 font-mono text-stone-900">{K}</span></label>
        <label className="flex items-center gap-2 font-semibold text-stone-600">conf<input type="range" min={0.1} max={0.9} step={0.05} value={ambang} onChange={(e) => setAmbang(Number(e.target.value))} className="w-28 accent-[var(--a-500)]" /><span className="angka w-9 font-mono text-stone-900">{ambang.toFixed(2)}</span></label>
        <span className="font-semibold text-stone-600">anchor ≥ conf: one2many <b className="font-mono text-orange-600">{banyakO2m}</b> · one2one <b className="font-mono text-emerald-700">{deteksi.length}</b>{nyata !== undefined && <> · pohon sebenarnya <b className="font-mono text-stone-900">{nyata}</b></>}</span>
      </>}
      detail={(k, i, pindah) => <DetailUmum kolom={kolom} k={k} i={i} pindah={pindah} tambahan={k === 6 ? <AtensiC2psa hasil={hasil} /> : k >= 9 ? <BandingO2 hasil={hasil} citra={citra} ambang={ambang} /> : undefined} />}
    />
  );
}

function susunKolom(h: HasilYolo, citra: Citra, ambang: number, K: number): KolomLapisan[] {
  const cls = 'size-full rounded-[3px]';
  const peta = (data: Float32Array, sisi: number, skema: Skema = 'beda') => <Peta data={data} sisi={sisi} skema={skema} className={cls} />;
  const kanal = (L: { sisi: number; peta: Float32Array[] }, nama: string) => L.peta.map((m, c) => ({ node: peta(m, L.sisi), nama: `${nama} · kanal ${c}: ${KANAL_YOLO[c].nama}` }));
  const deteksi = h.topk.filter((a) => a.o2o >= ambang);
  return [
    { info: KOLOM_YOLO[0], ukuran: 74, sel: h.rgb.map((m, i) => ({ node: peta(m, N, (['merah', 'hijau', 'biru'] as Skema[])[i]), nama: ['Kanal merah (R)', 'Kanal hijau (G)', 'Kanal biru (B)'][i] })) },
    { info: KOLOM_YOLO[1], ukuran: 34, sel: kanal(h.stem, 'P2') },
    { info: KOLOM_YOLO[2], ukuran: 34, sel: kanal(h.p3, 'P3') },
    { info: KOLOM_YOLO[3], ukuran: 34, sel: kanal(h.p4, 'P4') },
    { info: KOLOM_YOLO[4], ukuran: 34, sel: kanal(h.p5, 'P5') },
    { info: KOLOM_YOLO[5], ukuran: 50, sel: h.sppf.map((m, i) => ({ node: peta(m, 8), nama: ['cv1(x): kehijauan P5', 'MaxPool ke-1', 'MaxPool ke-2', 'MaxPool ke-3'][i] + (i ? ' (k5 di model asli, k3 di peta mini 8×8)' : '') })) },
    { info: KOLOM_YOLO[6], ukuran: 34, sel: kanal(h.c2psa, 'C2PSA') },
    { info: KOLOM_YOLO[7], ukuran: 50, sel: [
      { node: peta(h.fpnP4.peta[0], h.fpnP4.sisi), nama: 'P4 top-down (lapis 13) · kehijauan' },
      { node: peta(h.fpnP4.peta[4], h.fpnP4.sisi), nama: 'P4 top-down · puncak crown' },
      { node: peta(h.fpnP3.peta[0], h.fpnP3.sisi), nama: 'P3 keluar (lapis 16) · kehijauan' },
      { node: peta(h.fpnP3.peta[4], h.fpnP3.sisi), nama: 'P3 keluar · puncak crown' },
    ] },
    { info: KOLOM_YOLO[8], ukuran: 50, sel: [
      { node: peta(h.panP4.peta[0], h.panP4.sisi), nama: 'P4 keluar (lapis 19) · kehijauan' },
      { node: peta(h.panP4.peta[4], h.panP4.sisi), nama: 'P4 keluar · puncak crown' },
      { node: peta(h.panP5.peta[0], h.panP5.sisi), nama: 'P5 keluar (lapis 22) · kehijauan' },
      { node: peta(h.panP5.peta[4], h.panP5.sisi), nama: 'P5 keluar · puncak crown' },
    ] },
    { info: KOLOM_YOLO[9], ukuran: 64, sel: h.o2m.map((m, s) => ({ node: peta(m, [32, 16, 8][s], 'urut'), nama: `one2many ${SKALA_NAMA[s]}` })) },
    { info: KOLOM_YOLO[10], ukuran: 64, sel: h.o2o.map((m, s) => ({ node: peta(m, [32, 16, 8][s], 'urut'), nama: `one2one ${SKALA_NAMA[s]}` })) },
    { info: KOLOM_YOLO[11], ukuran: 50, sel: h.ltrb.map((m, k) => ({ node: peta(m, 32, 'urut'), nama: `jarak ${['kiri (l)', 'atas (t)', 'kanan (r)', 'bawah (b)'][k]} di P3` })) },
    { info: KOLOM_YOLO[12], ukuran: 132, sel: [{ node: <GambarKotak url={citra.url} kotak={deteksi.map((a) => ({ k: a.kotak, warna: '#22c55e' }))} className={cls} tebal={3} />, nama: `${deteksi.length} deteksi (top-${K}, conf ≥ ${ambang.toFixed(2)})` }] },
  ];
}

function BandingO2({ hasil, citra, ambang }: { hasil: HasilYolo; citra: Citra; ambang: number }) {
  const m = hasil.anchor.filter((a) => a.o2m >= ambang);
  const o = hasil.anchor.filter((a) => a.o2o >= ambang);
  const warna = ['#f97316', '#a855f7', '#0ea5e9'];
  return (
    <div className="grid gap-3 rounded-2xl bg-permukaan p-3 ring-1 ring-stone-200 sm:grid-cols-2">
      {[['one2many (training)', m], ['one2one (inferensi)', o]].map(([judul, daftar]) => (
        <div key={judul as string}>
          <div className="mb-1 text-[12px] font-bold text-stone-700">{judul as string} · {(daftar as typeof m).length} kotak ≥ conf</div>
          <GambarKotak url={citra.url} kotak={(daftar as typeof m).map((a) => ({ k: a.kotak, warna: warna[a.skala] }))} className="w-full rounded-xl" tebal={1.4} />
        </div>
      ))}
      <p className="text-[12px] text-stone-500 sm:col-span-2">Warna = skala anchor: <b style={{ color: warna[0] }}>P3</b>, <b style={{ color: warna[1] }}>P4</b>, <b style={{ color: warna[2] }}>P5</b>. Kiri: satu crown memberi banyak kotak bertumpuk (perlu NMS kalau dipakai untuk inferensi). Kanan: satu kotak per crown, langsung jadi keluaran.</p>
    </div>
  );
}

function AtensiC2psa({ hasil }: { hasil: HasilYolo }) {
  const [tok, setTok] = useState(27);
  const a = useMemo(() => hasil.atensi(tok), [hasil, tok]);
  return (
    <div className="rounded-2xl bg-permukaan p-3 ring-1 ring-stone-200">
      <div className="mb-2 text-[12px] font-bold text-stone-700">Bobot attention token #{tok} (klik sel lain)</div>
      <div className="grid max-w-[320px] grid-cols-8 gap-0.5">
        {Array.from(a).map((v, j) => <button key={j} onClick={() => setTok(j)} className={cx('aspect-square rounded-sm', j === tok && 'ring-2 ring-aksen-500')} style={{ background: `rgba(249,115,22,${Math.min(1, v * 12)})` }} />)}
      </div>
    </div>
  );
}
