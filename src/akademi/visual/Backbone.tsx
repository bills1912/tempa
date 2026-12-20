/** Panggung visual backbone: patch embedding (jendela bergerak), windowed vs global attention, aliran bentuk tensor. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { cx } from '../../components/ui';
import { acak, buatKebun, citraKebun, pikselCitra } from './kebun';
import { Angka, Geser, Kartu, Pilih, TombolPutar, Tata, fmt, usePutar } from './alat';

const P = 16;

function useCitra(benih: number, pxPerM: number, sisi: number) {
  return useMemo(() => {
    const pohon = buatKebun(benih, sisi / pxPerM, sisi / pxPerM, { hilang: 0.05, sakit: 0.12, muda: 0.15 });
    return { pohon, url: citraKebun(pohon, pxPerM, sisi, sisi, `k${benih}`) };
  }, [benih, pxPerM, sisi]);
}

function usePiksel(url: string, sisi: number) {
  const [data, setData] = useState<Uint8ClampedArray | null>(null);
  useEffect(() => { let hidup = true; pikselCitra(url, sisi, sisi).then((d) => hidup && setData(d)); return () => { hidup = false; }; }, [url, sisi]);
  return data;
}

/* =========================== PATCH EMBEDDING =========================== */
export function Patch() {
  const [upsample, setUpsample] = useState(true);
  const sisi = 176, n = sisi / P;
  const { url } = useCitra(11, upsample ? 5 : 2, sisi);
  const piksel = usePiksel(url, sisi);
  const [k, setK] = useState(n * 4 + 5);
  const [jendela, setJendela] = useState(false);
  const { putar, setPutar } = usePutar(() => setK((x) => (x + 1) % (n * n)), 380);
  const px = k % n, py = Math.floor(k / n);
  const W = useMemo(() => { const r = acak(99); return Float32Array.from({ length: 384 * 768 }, () => (r() - 0.5) * 0.09); }, []);
  const { vektor, token } = useMemo(() => {
    const v = new Float32Array(768);
    if (piksel) for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) {
      const i = ((py * P + y) * sisi + px * P + x) * 4;
      for (let c = 0; c < 3; c++) v[(y * P + x) * 3 + c] = (piksel[i + c] / 255 - [0.485, 0.456, 0.406][c]) / [0.229, 0.224, 0.225][c];
    }
    const t = new Float32Array(384);
    for (let j = 0; j < 384; j++) { let s = 0; for (let i = 0; i < 768; i++) s += W[j * 768 + i] * v[i]; t[j] = s; }
    return { vektor: v, token: t };
  }, [piksel, px, py, W]);
  const zoom = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = zoom.current?.getContext('2d');
    if (!c || !piksel) return;
    const img = c.createImageData(P, P);
    for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) {
      const i = ((py * P + y) * sisi + px * P + x) * 4, o = (y * P + x) * 4;
      img.data[o] = piksel[i]; img.data[o + 1] = piksel[i + 1]; img.data[o + 2] = piksel[i + 2]; img.data[o + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  }, [piksel, px, py]);
  const maksT = Math.max(...Array.from(token, Math.abs), 1e-6);
  return (
    <Tata
      gambar={
        <div className="grid size-full place-items-center p-3">
          <div className="relative aspect-square h-full max-h-full max-w-full">
            <img src={url} alt="Citra kebun sawit tiruan" className="absolute inset-0 size-full rounded-xl [image-rendering:pixelated]" draggable={false} />
            <svg viewBox={`0 0 ${sisi} ${sisi}`} className="absolute inset-0 size-full">
              {jendela && [0, 1].flatMap((a) => [0, 1].map((b) => (
                <rect key={`${a}${b}`} x={(b * sisi) / 2} y={(a * sisi) / 2} width={sisi / 2} height={sisi / 2} fill={['#f97316', '#22c55e', '#3b82f6', '#a855f7'][a * 2 + b]} opacity={0.16} />
              )))}
              {Array.from({ length: n + 1 }, (_, i) => <g key={i}><line x1={i * P} y1={0} x2={i * P} y2={sisi} stroke="white" strokeOpacity={0.28} strokeWidth={0.4} /><line x1={0} y1={i * P} x2={sisi} y2={i * P} stroke="white" strokeOpacity={0.28} strokeWidth={0.4} /></g>)}
              {Array.from({ length: n * n }, (_, i) => <rect key={i} x={(i % n) * P} y={Math.floor(i / n) * P} width={P} height={P} fill="transparent" className="cursor-pointer" onClick={() => { setK(i); setPutar(false); }} />)}
              <motion.rect width={P} height={P} fill="none" stroke="var(--a-300)" strokeWidth={1.6} animate={{ x: px * P, y: py * P }} transition={{ type: 'spring', stiffness: 300, damping: 28 }} pointerEvents="none" />
            </svg>
          </div>
        </div>
      }
      panel={<>
        <div className="flex items-center justify-between"><TombolPutar putar={putar} setPutar={setPutar} ulang={() => setK(0)} label="Geser jendela" /><span className="angka font-mono text-xs text-stone-500">patch ({py}, {px}) · #{k}</span></div>
        <Pilih label="Skala crown" nilai={upsample ? 'ya' : 'tidak'} opsi={[{ nilai: 'tidak', label: 'Asli GSD 0,5 m' }, { nilai: 'ya', label: 'Upsample ×2,5' }]} ubah={(v) => setUpsample(v === 'ya')} />
        <Pilih label="Window attention" nilai={jendela ? 'ya' : 'tidak'} opsi={[{ nilai: 'tidak', label: 'Sembunyikan' }, { nilai: 'ya', label: 'Tampilkan 2×2' }]} ubah={(v) => setJendela(v === 'ya')} />
        <Kartu judul="1 · Piksel patch 16×16×3">
          <canvas ref={zoom} width={P} height={P} className="aspect-square w-full rounded-lg [image-rendering:pixelated]" />
        </Kartu>
        <Kartu judul="2 · Diratakan: 768 angka (dinormalisasi)">
          <div className="flex h-10 items-center gap-px overflow-hidden rounded-md bg-stone-900">
            {Array.from({ length: 96 }, (_, i) => { const v = vektor[i * 8]; return <div key={i} className="w-full" style={{ height: `${Math.min(100, Math.abs(v) * 38)}%`, background: ['#ef4444', '#22c55e', '#3b82f6'][(i * 8) % 3] }} />; })}
          </div>
          <div className="mt-1 text-[11.5px] text-stone-500">(ditampilkan 1 dari setiap 8 angka; warna = kanal R/G/B)</div>
        </Kartu>
        <Kartu judul="3 · Conv 16×16 stride 16 = Linear 768 → 384">
          <div className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-px overflow-hidden rounded-md">
            {Array.from(token, (v, i) => <div key={i} className="aspect-square" style={{ background: v >= 0 ? `rgba(249,115,22,${Math.abs(v) / maksT})` : `rgba(59,130,246,${Math.abs(v) / maksT})` }} />)}
          </div>
          <div className="mt-1 text-[11.5px] text-stone-500">Token 384 dimensi (bobot acak untuk ilustrasi; di model asli bobot DINOv2 hasil pretraining). Oranye = positif, biru = negatif.</div>
        </Kartu>
        <div className="grid grid-cols-2 gap-2">
          <Angka label="Patch / sisi @704" nilai="44" kecil="704 ÷ 16" />
          <Angka label="Token @704" nilai="1.936" kecil="44 × 44" />
        </div>
      </>}
    />
  );
}

/* =========================== WINDOWED vs GLOBAL ATTENTION =========================== */
const GLOBAL = new Set([3, 6, 9]);
export function Atensi() {
  const sisi = 256, n = sisi / P, setengah = n / 2;
  const { url } = useCitra(23, 4, sisi);
  const piksel = usePiksel(url, sisi);
  const [blok, setBlok] = useState(2);
  const [q, setQ] = useState(5 * n + 6);
  const global = GLOBAL.has(blok);
  const fitur = useMemo(() => {
    if (!piksel) return null;
    return Array.from({ length: n * n }, (_, t) => {
      const tx = t % n, ty = Math.floor(t / n);
      let r = 0, g = 0, b = 0;
      for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const i = ((ty * P + y) * sisi + tx * P + x) * 4; r += piksel[i]; g += piksel[i + 1]; b += piksel[i + 2]; }
      const m = P * P;
      return [r / m, g / m, b / m, (g / m) - (r / m)];
    });
  }, [piksel]);
  const bobot = useMemo(() => {
    if (!fitur) return new Float32Array(n * n);
    const fq = fitur[q], qx = q % n, qy = Math.floor(q / n);
    const w = new Float32Array(n * n);
    let jumlah = 0;
    for (let t = 0; t < n * n; t++) {
      const tx = t % n, ty = Math.floor(t / n);
      const satuWindow = Math.floor(tx / setengah) === Math.floor(qx / setengah) && Math.floor(ty / setengah) === Math.floor(qy / setengah);
      if (!global && !satuWindow) continue;
      const f = fitur[t];
      const beda = (f[0] - fq[0]) ** 2 + (f[1] - fq[1]) ** 2 + (f[2] - fq[2]) ** 2 + 4 * (f[3] - fq[3]) ** 2;
      const jarak = ((tx - qx) ** 2 + (ty - qy) ** 2) / (global ? 400 : 60);
      w[t] = Math.exp(-beda / 320 - jarak);
      jumlah += w[t];
    }
    for (let t = 0; t < n * n; t++) w[t] /= jumlah;
    return w;
  }, [fitur, q, global]);
  const maks = Math.max(...Array.from(bobot), 1e-9);
  const T = 1936, Tw = 484;
  return (
    <Tata
      gambar={
        <div className="grid size-full place-items-center p-3">
          <div className="relative aspect-square h-full max-h-full max-w-full">
            <img src={url} alt="Citra kebun" className="absolute inset-0 size-full rounded-xl" draggable={false} />
            <svg viewBox={`0 0 ${sisi} ${sisi}`} className="absolute inset-0 size-full">
              {Array.from({ length: n * n }, (_, t) => (
                <rect key={t} x={(t % n) * P} y={Math.floor(t / n) * P} width={P} height={P} onClick={() => setQ(t)} className="cursor-pointer"
                  fill={bobot[t] > 0 ? `rgba(249,115,22,${0.12 + 0.75 * (bobot[t] / maks)})` : 'rgba(10,12,18,0.62)'} stroke="white" strokeOpacity={0.12} strokeWidth={0.4} />
              ))}
              <line x1={sisi / 2} y1={0} x2={sisi / 2} y2={sisi} stroke="white" strokeWidth={global ? 0.6 : 1.6} strokeDasharray={global ? '3 3' : undefined} />
              <line x1={0} y1={sisi / 2} x2={sisi} y2={sisi / 2} stroke="white" strokeWidth={global ? 0.6 : 1.6} strokeDasharray={global ? '3 3' : undefined} />
              <rect x={(q % n) * P} y={Math.floor(q / n) * P} width={P} height={P} fill="none" stroke="#fde047" strokeWidth={2} pointerEvents="none" />
            </svg>
          </div>
        </div>
      }
      bawah={
        <div className="flex gap-1 overflow-x-auto rounded-2xl bg-permukaan p-2 ring-1 ring-stone-200/80">
          {Array.from({ length: 12 }, (_, b) => (
            <button key={b} onClick={() => setBlok(b)} className={cx('flex min-w-[52px] flex-1 flex-col items-center rounded-xl px-1 py-1.5 text-[11px] font-bold', b === blok ? 'bg-aksen-600 text-white' : GLOBAL.has(b) ? 'bg-violet-100 text-violet-700' : 'bg-stone-100 text-stone-500')}>
              <span>blok {b}</span><span className="text-[10px] font-semibold opacity-80">{GLOBAL.has(b) ? 'global' : 'window'}</span>
            </button>
          ))}
        </div>
      }
      panel={<>
        <Kartu judul="Yang sedang terjadi">
          <div className={cx('font-judul text-lg font-extrabold', global ? 'text-violet-700' : 'text-aksen-700')}>Blok {blok}: attention {global ? 'GLOBAL' : 'di dalam window'}</div>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-stone-600">
            {global ? 'Token kuning bisa melihat seluruh gambar. Di sinilah informasi dari window lain (barisan pohon tetangga, pola segitiga 9 m) masuk.' : 'Token kuning hanya melihat token di window-nya sendiri (kotak gelap = tidak terlihat). Murah, tetapi buta terhadap konteks di luar window.'}
          </p>
          <p className="mt-1.5 text-[12.5px] text-stone-500">Klik token mana pun untuk menjadikannya query. Warna oranye = bobot attention (ilustrasi: mirip warna & dekat).</p>
        </Kartu>
        <div className="grid grid-cols-2 gap-2">
          <Angka label="Pasangan / head (window)" nilai={fmt(4 * Tw * Tw)} kecil="4 window × 484²" warna="aksen" />
          <Angka label="Pasangan / head (global)" nilai={fmt(T * T)} kecil="1.936²" warna="kuning" />
        </div>
        <Kartu judul="Kenapa campuran?">
          <p className="text-[13px] leading-relaxed text-stone-600">Windowed attention 4× lebih hemat (Σ 4·484² vs 1.936²). Tiga blok global (3, 6, 9) cukup untuk menyambungkan seluruh gambar. Nilai ini diturunkan dari <code className="kode-inline">out_feature_indexes=[3,6,9,12]</code>: blok yang fiturnya diambil = global, sisanya windowed.</p>
        </Kartu>
      </>}
    />
  );
}

/* =========================== ALIRAN BENTUK TENSOR =========================== */
export function Tensor() {
  const [R, setR] = useState(704);
  const [B, setB] = useState(4);
  const [Q, setQ] = useState(500);
  const [G, setG] = useState(13);
  const [latih, setLatih] = useState(true);
  const t = R / 16, Gm = latih ? G : 1;
  const tahap = [
    { nama: 'Input', bentuk: `${B}×3×${R}×${R}`, n: B * 3 * R * R, ket: 'citra ternormalisasi' },
    { nama: 'Patch embed', bentuk: `${B}×${t * t}×384`, n: B * t * t * 384, ket: `${t}×${t} patch → token 384-d` },
    { nama: 'Bagi 2×2 window', bentuk: `${B * 4}×${(t / 2) ** 2}×384`, n: B * t * t * 384, ket: 'window jadi dimensi batch' },
    { nama: 'Fitur blok 3,6,9,12', bentuk: `4 × ${B}×384×${t}×${t}`, n: 4 * B * t * t * 384, ket: 'diambil dari 4 blok' },
    { nama: 'Projector (P4)', bentuk: `${B}×256×${t}×${t}`, n: B * 256 * t * t, ket: 'concat 1.536 → C2f → 256' },
    { nama: 'Memory', bentuk: `${B}×${t * t}×256`, n: B * t * t * 256, ket: 'diratakan untuk transformer' },
    { nama: 'Top-K query', bentuk: `${B}×${Q * Gm}×4`, n: B * Q * Gm * 4, ket: `${Q} per grup × ${Gm} grup` },
    { nama: 'Decoder hs', bentuk: `4×${B}×${Q * Gm}×256`, n: 4 * B * Q * Gm * 256, ket: '4 layer, semua disimpan' },
    { nama: 'pred_logits', bentuk: `${B}×${Q * Gm}×C`, n: B * Q * Gm * 2, ket: 'skor kelas' },
    { nama: 'pred_boxes', bentuk: `${B}×${Q * Gm}×4`, n: B * Q * Gm * 4, ket: 'cx, cy, w, h ∈ [0,1]' },
  ];
  const maks = Math.log10(Math.max(...tahap.map((x) => x.n)));
  const attnWindow = B * 6 * 4 * ((t / 2) ** 2) ** 2 * 2;
  const attnGlobal = B * 6 * (t * t) ** 2 * 2;
  const attnDec = B * 8 * Gm * Q * Q * 2;
  return (
    <Tata
      gambar={
        <div className="gulir-gelap h-full space-y-1.5 overflow-y-auto p-4">
          {tahap.map((x, i) => (
            <motion.div key={x.nama} layout className="grid grid-cols-[130px_minmax(0,1fr)] items-center gap-3">
              <div className="text-right"><div className="text-[12.5px] font-bold text-white">{x.nama}</div><div className="text-[10.5px] text-stone-400">{x.ket}</div></div>
              <div className="min-w-0">
                <motion.div className="h-5 rounded-md bg-gradient-to-r from-aksen-500 to-aksen-300" animate={{ width: `${Math.max(4, (Math.log10(x.n) / maks) * 100)}%` }} transition={{ type: 'spring', stiffness: 160, damping: 22, delay: i * 0.02 }} />
                <div className="mt-0.5 flex justify-between font-mono text-[11px]"><span className="text-aksen-200">{x.bentuk}</span><span className="text-stone-400">{fmt(x.n, 0)} elemen</span></div>
              </div>
            </motion.div>
          ))}
          <div className="pt-1 text-[11px] text-stone-500">Panjang batang skala log₁₀ jumlah elemen.</div>
        </div>
      }
      panel={<>
        <Pilih label="Mode" nilai={latih ? 'latih' : 'inferensi'} opsi={[{ nilai: 'latih', label: 'Training' }, { nilai: 'inferensi', label: 'Inferensi' }]} ubah={(v) => setLatih(v === 'latih')} />
        <Geser label="Resolusi (kelipatan 32)" nilai={R} min={512} max={1024} langkah={32} ubah={setR} satuan="px" />
        <Geser label="Batch B" nilai={B} min={1} max={16} ubah={setB} />
        <Geser label="num_queries Q" nilai={Q} min={100} max={900} langkah={50} ubah={setQ} />
        <Geser label="group_detr G" nilai={G} min={1} max={13} ubah={setG} />
        <div className="grid grid-cols-2 gap-2">
          <Angka label="Token" nilai={fmt(t * t, 0)} kecil={`(${R}/16)²`} />
          <Angka label="Query aktif" nilai={fmt(Q * Gm, 0)} kecil={latih ? `Q × ${G}` : 'grup pertama saja'} />
        </div>
        <Kartu judul="Memori skor attention (bf16, perkiraan)">
          <div className="space-y-1 font-mono text-[12.5px]">
            <div className="flex justify-between"><span className="text-stone-500">1 blok windowed</span><span>{fmt(attnWindow / 2 ** 20, 0)} MB</span></div>
            <div className="flex justify-between"><span className="text-stone-500">1 blok global</span><span className="font-bold text-amber-700">{fmt(attnGlobal / 2 ** 20, 0)} MB</span></div>
            <div className="flex justify-between"><span className="text-stone-500">self-attn decoder</span><span>{fmt(attnDec / 2 ** 20, 0)} MB</span></div>
          </div>
          <p className="mt-2 text-[12px] text-stone-500">Naikkan resolusi 704 → 896: token ×1,62, memori attention global ×2,6. Itu sebabnya resolusi besar butuh A100.</p>
        </Kartu>
      </>}
    />
  );
}
