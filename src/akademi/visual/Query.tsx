/** Panggung visual query: kelaparan query (tile vs num_queries), deformable attention per layer, Group DETR. */
import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { cx } from '../../components/ui';
import { acak, buatKebun, citraKebun } from './kebun';
import { Angka, Geser, Kartu, Pilih, TombolPutar, Tata, fmt, usePutar } from './alat';

/* =========================== QUERY STARVATION =========================== */
export function Kelaparan() {
  const [gsd, setGsd] = useState(0.5);
  const [tile, setTile] = useState(704);
  const [rapat, setRapat] = useState(143);
  const [Q, setQ] = useState(300);
  const R = 704, layar = 440;
  const sisiM = tile * gsd;
  const jarak = Math.sqrt(10000 / (rapat * Math.sin(Math.PI / 3)));
  const pohon = useMemo(() => buatKebun(5, sisiM, sisiM, { jarak, hilang: 0.03 }), [sisiM, jarak]);
  const s = layar / sisiM;
  const url = useMemo(() => citraKebun(pohon, s, layar, layar, `lapar${sisiM.toFixed(1)}-${jarak.toFixed(2)}`), [pohon, s, sisiM, jarak]);
  const urut = useMemo(() => { const r = acak(3); return pohon.map((p) => ({ p, skor: r() * 0.4 + p.r / 6 })).sort((a, b) => b.skor - a.skor); }, [pohon]);
  const n = pohon.length;
  const dapat = Math.min(n, Q);
  const crownPx = (2 * 4.6 / gsd) * (R / tile);
  const ha = (sisiM * sisiM) / 10000;
  const lapar = n > Q;
  return (
    <Tata
      gambar={
        <div className="grid size-full place-items-center p-3">
          <div className="relative aspect-square h-full max-h-full max-w-full">
            <img src={url} alt="Tile kebun" className="absolute inset-0 size-full rounded-xl" draggable={false} />
            <svg viewBox={`0 0 ${layar} ${layar}`} className="absolute inset-0 size-full">
              {urut.map(({ p }, i) => i < Q
                ? <circle key={p.id} cx={p.x * s} cy={p.y * s} r={Math.max(2, p.r * s * 0.95)} fill="none" stroke="#4ade80" strokeWidth={Math.max(0.6, Math.min(1.6, s * 0.25))} />
                : <g key={p.id} stroke="#f43f5e" strokeWidth={Math.max(0.8, Math.min(2, s * 0.3))}><line x1={p.x * s - 3} y1={p.y * s - 3} x2={p.x * s + 3} y2={p.y * s + 3} /><line x1={p.x * s + 3} y1={p.y * s - 3} x2={p.x * s - 3} y2={p.y * s + 3} /></g>)}
            </svg>
            {lapar && <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="absolute left-3 top-3 rounded-xl bg-rose-600/90 px-3 py-1.5 text-[13px] font-bold text-white shadow">{n - Q} pohon tidak punya query</motion.div>}
          </div>
        </div>
      }
      panel={<>
        <Geser label="GSD sensor" nilai={gsd} min={0.3} max={0.6} langkah={0.05} ubah={setGsd} satuan="m/px" format={(v) => v.toFixed(2)} />
        <Geser label="Ukuran tile asli" nilai={tile} min={128} max={1024} langkah={32} ubah={setTile} satuan="px" />
        <Geser label="Kerapatan" nilai={rapat} min={120} max={170} ubah={setRapat} satuan="pohon/ha" />
        <Geser label="num_queries" nilai={Q} min={100} max={1000} langkah={50} ubah={setQ} />
        <div className="grid grid-cols-2 gap-2">
          <Angka label="Luas tile" nilai={`${fmt(ha)} ha`} kecil={`${fmt(sisiM, 0)} × ${fmt(sisiM, 0)} m`} />
          <Angka label="Pohon" nilai={n} kecil={`jarak tanam ${jarak.toFixed(1)} m`} warna={lapar ? 'merah' : 'hijau'} />
          <Angka label="Terdeteksi maks" nilai={dapat} kecil={`${((dapat / Math.max(n, 1)) * 100).toFixed(0)}% recall maks`} warna={lapar ? 'merah' : 'hijau'} />
          <Angka label="Crown di input" nilai={`${crownPx.toFixed(0)} px`} kecil={`${(crownPx / 16).toFixed(1)} patch`} warna={crownPx < 32 ? 'kuning' : 'stone'} />
        </div>
        <Kartu judul="Bacaan">
          <p className="text-[13px] leading-relaxed text-stone-600">Tile di-resize ke 704 px. Tile besar = banyak pohon <b>dan</b> crown mengecil di input. Coba tile 256 pada GSD 0,5: pohon turun ke ±230 dan crown jadi ±50 px (3 patch). Aturan praktis: <code className="kode-inline">num_queries ≥ 1,5 × pohon maks per tile</code>.</p>
        </Kartu>
      </>}
    />
  );
}

/* =========================== DEFORMABLE ATTENTION =========================== */
export function Deformable() {
  const layar = 360, s = 10;
  const pohon = useMemo(() => buatKebun(41, layar / s, layar / s, { hilang: 0 }), []);
  const url = useMemo(() => citraKebun(pohon, s, layar, layar, 'deform'), [pohon]);
  const target = pohon.reduce((a, b) => (Math.hypot(b.x * s - layar / 2, b.y * s - layar / 2) < Math.hypot(a.x * s - layar / 2, a.y * s - layar / 2) ? b : a));
  const [lapis, setLapis] = useState(0);
  const [head, setHead] = useState(4);
  const { putar, setPutar } = usePutar(() => setLapis((l) => (l + 1) % 5), 1300);
  const tx = target.x * s, ty = target.y * s, tw = target.r * 2 * s;
  const langkah = [
    { cx: tx + 26, cy: ty - 18, w: tw * 1.9, h: tw * 1.5 },
    { cx: tx + 12, cy: ty - 8, w: tw * 1.45, h: tw * 1.25 },
    { cx: tx + 5, cy: ty - 3, w: tw * 1.15, h: tw * 1.08 },
    { cx: tx + 1.5, cy: ty - 1, w: tw * 1.03, h: tw * 1.01 },
    { cx: tx, cy: ty, w: tw, h: tw },
  ];
  const ref = langkah[0];
  const pred = langkah[lapis];
  const titik = useMemo(() => {
    const r = acak(17 + lapis);
    return Array.from({ length: head }, (_, h) => Array.from({ length: 2 }, () => {
      const sudut = (h / head) * Math.PI * 2 + r() * 0.8;
      const jauh = (0.25 + r() * 0.55) * (1 - lapis * 0.15);
      return { dx: Math.cos(sudut) * jauh, dy: Math.sin(sudut) * jauh, w: 0.3 + r() * 0.7 };
    })).flat();
  }, [lapis, head]);
  return (
    <Tata
      gambar={
        <div className="grid size-full place-items-center p-3">
          <div className="relative aspect-square h-full max-h-full max-w-full">
            <img src={url} alt="Peta fitur" className="absolute inset-0 size-full rounded-xl opacity-90" draggable={false} />
            <svg viewBox={`0 0 ${layar} ${layar}`} className="absolute inset-0 size-full">
              {Array.from({ length: 23 }, (_, i) => <g key={i}><line x1={i * 16} y1={0} x2={i * 16} y2={layar} stroke="white" strokeOpacity={0.1} /><line x1={0} y1={i * 16} x2={layar} y2={i * 16} stroke="white" strokeOpacity={0.1} /></g>)}
              <rect x={tx - tw / 2} y={ty - tw / 2} width={tw} height={tw} fill="none" stroke="#4ade80" strokeWidth={1.5} strokeDasharray="4 3" />
              {titik.map((t, i) => {
                const px = pred.cx + t.dx * ref.w, py = pred.cy + t.dy * ref.h;
                return (
                  <g key={i}>
                    <motion.line animate={{ x1: ref.cx, y1: ref.cy, x2: px, y2: py }} stroke="#fdba74" strokeOpacity={0.55} strokeWidth={1} />
                    <motion.circle animate={{ cx: px, cy: py, r: 2 + t.w * 3.5 }} fill="#fb923c" stroke="white" strokeWidth={0.6} />
                  </g>
                );
              })}
              <rect x={ref.cx - ref.w / 2} y={ref.cy - ref.h / 2} width={ref.w} height={ref.h} fill="none" stroke="white" strokeWidth={1.6} strokeDasharray="5 4" />
              <circle cx={ref.cx} cy={ref.cy} r={3.5} fill="white" />
              {lapis > 0 && <motion.rect animate={{ x: pred.cx - pred.w / 2, y: pred.cy - pred.h / 2, width: pred.w, height: pred.h }} transition={{ type: 'spring', stiffness: 120, damping: 18 }} fill="none" stroke="var(--a-300)" strokeWidth={2.2} />}
              <motion.circle animate={{ cx: pred.cx, cy: pred.cy }} r={4} fill="#fde047" />
            </svg>
          </div>
        </div>
      }
      bawah={
        <div className="flex gap-1 rounded-2xl bg-permukaan p-2 ring-1 ring-stone-200/80">
          {['Proposal encoder', 'Layer 1', 'Layer 2', 'Layer 3', 'Layer 4'].map((l, i) => (
            <button key={l} onClick={() => { setLapis(i); setPutar(false); }} className={cx('flex-1 rounded-xl px-2 py-1.5 text-[12px] font-bold', i === lapis ? 'bg-aksen-600 text-white' : 'bg-stone-100 text-stone-500')}>{l}</button>
          ))}
        </div>
      }
      panel={<>
        <TombolPutar putar={putar} setPutar={setPutar} ulang={() => setLapis(0)} label="Jalankan per layer" />
        <Geser label="Head yang ditampilkan" nilai={head} min={1} max={16} ubah={setHead} />
        <Kartu judul="Satu query, satu layer">
          <p className="text-[13px] leading-relaxed text-stone-600">Putih putus-putus = <b>reference box</b> dari two-stage. Di RF-DETR (<code className="kode-inline">lite_refpoint_refine=True</code>) kotak ini <b>tidak berubah</b> di keempat layer. Yang berubah adalah embedding query: offset yang diprediksinya untuk <b>2 titik sampel</b> per head (lingkaran, dalam satuan ukuran reference) makin mengarah ke crown, dan <code className="kode-inline">bbox_embed</code> setiap layer memprediksi delta terhadap reference yang sama (kotak berwarna).</p>
        </Kartu>
        <div className="grid grid-cols-2 gap-2">
          <Angka label="Titik / query" nilai="32" kecil="16 head × 2 titik × 1 level" warna="aksen" />
          <Angka label="Full attention" nilai="1.936" kecil="semua token @704" warna="kuning" />
        </div>
        <Kartu judul="Rumus lokasi sampel">
          <div className="font-mono text-[12.5px] text-stone-700">p = ref_xy + Δp · ref_wh / (2·n_points)</div>
          <div className="mt-1 text-[12px] text-stone-500">src/rfdetr/models/ops/modules/ms_deform_attn.py · MSDeformAttn.forward</div>
        </Kartu>
      </>}
    />
  );
}

/* =========================== GROUP DETR =========================== */
export function Grup() {
  const [G, setG] = useState(13);
  const [latih, setLatih] = useState(true);
  const Q = 6, gt = 3;
  const g = latih ? G : 1;
  const warna = (i: number) => `hsl(${(i * 360) / 13}, 70%, 58%)`;
  const cocok = useMemo(() => {
    const r = acak(9);
    return Array.from({ length: 13 }, () => { const a = [0, 1, 2, 3, 4, 5].sort(() => r() - 0.5); return a.slice(0, gt); });
  }, []);
  const ukuran = g * Q;
  return (
    <Tata
      gambar={
        <div className="flex size-full flex-col gap-4 p-4 lg:flex-row">
          <div className="min-w-0 flex-1">
            <div className="mb-2 text-[12px] font-bold uppercase tracking-wider text-stone-400">Query per grup → pohon (GT)</div>
            <div className="space-y-1.5">
              {Array.from({ length: g }, (_, gi) => (
                <motion.div key={gi} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-1.5">
                  <span className="w-12 text-right font-mono text-[11px] text-stone-400">grup {gi}</span>
                  {Array.from({ length: Q }, (_, qi) => {
                    const k = cocok[gi].indexOf(qi);
                    return (
                      <span key={qi} className="grid size-6 place-items-center rounded-full text-[10px] font-bold" style={{ background: k >= 0 ? warna(gi) : '#2d3340', color: k >= 0 ? '#111' : '#6b7280' }}>
                        {k >= 0 ? ['A', 'B', 'C'][k] : '∅'}
                      </span>
                    );
                  })}
                </motion.div>
              ))}
            </div>
          </div>
          <div className="lg:w-[46%]">
            <div className="mb-2 text-[12px] font-bold uppercase tracking-wider text-stone-400">Mask self-attention decoder ({ukuran}×{ukuran})</div>
            <svg viewBox={`0 0 ${ukuran} ${ukuran}`} className="aspect-square w-full rounded-lg bg-[#161a22]">
              {Array.from({ length: g }, (_, gi) => <rect key={gi} x={gi * Q} y={gi * Q} width={Q} height={Q} fill={warna(gi)} opacity={0.85} />)}
            </svg>
            <p className="mt-2 text-[12px] text-stone-400">Kotak berwarna = boleh saling melihat. Query beda grup tidak saling melihat, sehingga tiap grup bekerja seperti detektor terpisah yang berbagi bobot.</p>
          </div>
        </div>
      }
      panel={<>
        <Pilih label="Mode" nilai={latih ? 'latih' : 'inferensi'} opsi={[{ nilai: 'latih', label: 'Training' }, { nilai: 'inferensi', label: 'Inferensi' }]} ubah={(v) => setLatih(v === 'latih')} />
        <Geser label="group_detr" nilai={G} min={1} max={13} ubah={setG} />
        <div className="grid grid-cols-2 gap-2">
          <Angka label="Query positif" nilai={g * gt} kecil={`${gt} pohon × ${g} grup`} warna="hijau" />
          <Angka label="Query total" nilai={g * Q} kecil={`${Q} × ${g}`} />
        </div>
        <Kartu judul="Kenapa membantu">
          <p className="text-[13px] leading-relaxed text-stone-600">Matching 1-ke-1 hanya memberi <b>satu</b> query positif per pohon, sehingga sinyal belajar sedikit dan DETR lambat konvergen. Dengan G grup, setiap pohon punya G query positif (satu per grup) <b>tanpa</b> perlu NMS saat inferensi, karena yang dipakai hanya grup pertama.</p>
        </Kartu>
        <Kartu judul="Biaya">
          <p className="text-[13px] leading-relaxed text-stone-600">Memori decoder ∝ Q × G. Dengan 900 query, turunkan G ke 6–8. Menurunkan G aman untuk bobot pretrained; menaikkannya tidak (shape <code className="kode-inline">refpoint_embed</code> berubah).</p>
        </Kartu>
      </>}
    />
  );
}
