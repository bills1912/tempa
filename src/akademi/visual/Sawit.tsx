/** Panggung visual khusus sawit: head multi-task (ordinal, Kendall, mask label), analisis jarak tanam, tiling + merge. */
import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { cx } from '../../components/ui';
import { acak, buatKebun, citraKebun, delaunay, NAMA_SEHAT, NAMA_UMUR, sigmoid } from './kebun';
import { Angka, Geser, Kartu, Pilih, TombolPutar, Tata, usePutar } from './alat';

/* =========================== MULTI-TASK =========================== */
export function MultiTask() {
  const [bagian, setBagian] = useState<'ordinal' | 'kendall' | 'mask'>('ordinal');
  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-3">
      <Pilih nilai={bagian} opsi={[{ nilai: 'ordinal', label: '1 · Head kedewasaan (ordinal)' }, { nilai: 'kendall', label: '2 · Bobot Kendall' }, { nilai: 'mask', label: '3 · Label kosong (mask)' }]} ubah={setBagian} />
      <div className="min-h-0 flex-1">{bagian === 'ordinal' ? <Ordinal /> : bagian === 'kendall' ? <Kendall /> : <Mask />}</div>
    </div>
  );
}

function Ordinal() {
  const [z, setZ] = useState([2.4, 1.1, -0.6, -2.2]);
  const [y, setY] = useState(2);
  const p = z.map(sigmoid);
  const prediksi = p.filter((v) => v > 0.5).length;
  const loss = p.map((v, k) => (y > k ? -Math.log(v + 1e-8) : -Math.log(1 - v + 1e-8)));
  const monoton = p.every((v, k) => k === 0 || v <= p[k - 1] + 1e-9);
  return (
    <div className="grid h-full gap-3 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-3 rounded-2xl bg-arang-900 p-4">
        <div className="text-[12px] font-bold uppercase tracking-wider text-stone-400">hs[q] (256) ⊕ log luas ⊕ log rasio → MLP → 4 logit "umur &gt; tingkat k?"</div>
        {z.map((v, k) => (
          <div key={k} className="grid grid-cols-[150px_minmax(0,1fr)_80px] items-center gap-3">
            <div className="text-[13px] font-semibold text-stone-200">P(umur &gt; {NAMA_UMUR[k]})</div>
            <div className="h-6 overflow-hidden rounded-md bg-[#2d3340]"><motion.div className={cx('h-full', p[k] > 0.5 ? 'bg-aksen-500' : 'bg-stone-500')} animate={{ width: `${p[k] * 100}%` }} /></div>
            <div className={cx('text-right font-mono text-[12.5px]', y > k ? 'text-emerald-300' : 'text-rose-300')}>{loss[k].toFixed(2)}</div>
          </div>
        ))}
        <div className="flex flex-wrap gap-1.5 pt-2">
          {NAMA_UMUR.map((n, i) => <span key={n} className={cx('rounded-lg px-2.5 py-1 text-[12.5px] font-bold', i === prediksi ? 'bg-aksen-500 text-white' : i === y ? 'bg-emerald-600/30 text-emerald-200 ring-1 ring-emerald-400' : 'bg-[#2d3340] text-stone-400')}>{n}</span>)}
        </div>
        <div className="text-[12.5px] text-stone-400">Prediksi = jumlah probabilitas &gt; 0,5 = <b className="text-white">{NAMA_UMUR[prediksi]}</b>. Angka kanan = BCE tiap ambang terhadap label (hijau: target 1, merah: target 0). Total = {(loss.reduce((a, b) => a + b, 0) / 4).toFixed(3)}.</div>
        <div className="mt-3 rounded-xl bg-[#1a1f29] p-3">
          <div className="mb-2 text-[12px] font-bold uppercase tracking-wider text-stone-400">Penalti jika model yakin menebak kelas k (label = {NAMA_UMUR[y]})</div>
          <div className="grid grid-cols-5 items-end gap-3" style={{ height: 120 }}>
            {NAMA_UMUR.map((n, k) => (
              <div key={n} className="flex h-full flex-col justify-end gap-1">
                <div className="flex flex-1 items-end gap-1">
                  <motion.div className="flex-1 rounded-t bg-aksen-500" animate={{ height: `${(Math.abs(k - y) / 4) * 100}%` }} />
                  <motion.div className="flex-1 rounded-t bg-stone-500" animate={{ height: `${k === y ? 0 : 25}%` }} />
                </div>
                <div className={cx('text-center text-[11px] font-semibold', k === y ? 'text-emerald-300' : 'text-stone-400')}>{n}</div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-4 text-[11.5px] text-stone-400"><span className="flex items-center gap-1"><span className="size-2.5 rounded-sm bg-aksen-500" />ordinal: ambang salah = |k − y|</span><span className="flex items-center gap-1"><span className="size-2.5 rounded-sm bg-stone-500" />cross-entropy: sama untuk semua kelas salah</span></div>
        </div>
        {!monoton && <div className="rounded-xl bg-amber-500/15 px-3 py-2 text-[12.5px] text-amber-200">Probabilitas tidak menurun (tidak konsisten). Itu boleh terjadi di awal training; loss akan mendorongnya kembali monoton.</div>}
      </div>
      <div className="space-y-3">
        <Kartu judul="Label sebenarnya">
          <div className="flex flex-wrap gap-1">{NAMA_UMUR.map((n, i) => <button key={n} onClick={() => setY(i)} className={cx('rounded-lg px-2 py-1 text-[12px] font-bold', i === y ? 'bg-emerald-600 text-white' : 'bg-stone-100 text-stone-500')}>{n}</button>)}</div>
        </Kartu>
        <Kartu judul="Logit z_k">
          <div className="space-y-2">{z.map((v, k) => <Geser key={k} label={`z${k + 1}`} nilai={v} min={-4} max={4} langkah={0.1} ubah={(x) => setZ(z.map((w, i) => (i === k ? x : w)))} format={(x) => x.toFixed(1)} />)}</div>
        </Kartu>
        <p className="text-[12.5px] leading-relaxed text-stone-500">Coba label TBM1 sementara prediksi "Tua": keempat ambang salah. Kalau meleset satu tingkat, hanya satu ambang yang salah. Penalti ordinal sebanding dengan jauhnya kesalahan; cross-entropy biasa menghukum keduanya sama.</p>
      </div>
    </div>
  );
}

function Kendall() {
  const awal = { deteksi: 0.9, kedewasaan: 0.6, kesehatan: 1.4, panen: 2.2 };
  const [L, setL] = useState<Record<string, number>>({ kedewasaan: 0.6, kesehatan: 1.4, panen: 2.2 });
  const [s, setS] = useState<Record<string, number>>({ kedewasaan: 0, kesehatan: 0, panen: 0 });
  const [iter, setIter] = useState(0);
  const { putar, setPutar } = usePutar(() => { setS((v) => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x - 0.25 * 0.5 * (1 - Math.exp(-x) * L[k])]))); setIter((i) => i + 1); }, 120);
  return (
    <div className="grid h-full gap-3 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-3 rounded-2xl bg-arang-900 p-4">
        <div className="font-mono text-[14px] text-white">L = L_deteksi + Σ_t ( ½·e^(−s_t)·L_t + ½·s_t )</div>
        <div className="text-[12.5px] text-stone-400">Turunan terhadap s_t: ½(1 − e^(−s_t)·L_t) = 0 → s_t* = ln L_t, bobot efektif ½e^(−s*) = 1/(2L_t). Iterasi {iter}.</div>
        {Object.keys(L).map((k) => {
          const bobot = 0.5 * Math.exp(-s[k]);
          return (
            <div key={k} className="rounded-xl bg-[#1f2430] p-3">
              <div className="flex items-baseline justify-between"><span className="text-[14px] font-bold capitalize text-white">{k}</span><span className="font-mono text-[12px] text-stone-400">s = {s[k].toFixed(2)} → target {Math.log(L[k]).toFixed(2)}</span></div>
              <div className="mt-2 grid grid-cols-[90px_minmax(0,1fr)_60px] items-center gap-2 text-[12px]">
                <span className="text-stone-400">bobot ½e^(−s)</span>
                <div className="h-4 overflow-hidden rounded bg-[#2d3340]"><motion.div className="h-full bg-aksen-500" animate={{ width: `${Math.min(100, bobot * 100)}%` }} /></div>
                <span className="text-right font-mono text-aksen-200">{bobot.toFixed(3)}</span>
              </div>
            </div>
          );
        })}
        <div className="text-[12px] text-stone-500">L_deteksi = {awal.deteksi} tidak ikut dibobot Kendall (bobot tetap 1), supaya kualitas deteksi Stage 1 tidak dikorbankan.</div>
      </div>
      <div className="space-y-3">
        <TombolPutar putar={putar} setPutar={setPutar} ulang={() => { setS({ kedewasaan: 0, kesehatan: 0, panen: 0 }); setIter(0); }} label="Latih s_t" />
        <Kartu judul="Besar loss tiap task">
          <div className="space-y-2">{Object.keys(L).map((k) => <Geser key={k} label={k} nilai={L[k]} min={0.1} max={4} langkah={0.1} ubah={(v) => setL({ ...L, [k]: v })} format={(v) => v.toFixed(1)} />)}</div>
        </Kartu>
        <p className="text-[12.5px] leading-relaxed text-stone-500">Task dengan loss besar (sulit atau labelnya bising, misalnya proksi panen) otomatis mendapat bobot kecil. Suku ½s mencegah model "curang" dengan membuat semua bobot nol.</p>
      </div>
    </div>
  );
}

function Mask() {
  const r = acak(4);
  const baris = Array.from({ length: 8 }, (_, i) => ({ id: i, umur: r() < 0.3 ? -1 : Math.floor(r() * 5), sehat: r() < 0.4 ? -1 : Math.floor(r() * 3), panen: r() < 0.75 ? -1 : Math.floor(r() * 3) }));
  const sel = (v: number, nama: string[]) => v < 0 ? <span className="rounded bg-stone-100 px-1.5 py-0.5 text-stone-400">−1</span> : <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-800">{nama[v] ?? v}</span>;
  const hitung = (k: 'umur' | 'sehat' | 'panen') => baris.filter((b) => b[k] >= 0).length;
  return (
    <div className="grid h-full gap-3 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="overflow-x-auto rounded-2xl bg-permukaan p-3 ring-1 ring-stone-200/80">
        <table className="w-full text-left text-[13px]">
          <thead className="text-[11px] uppercase tracking-wider text-stone-400"><tr><th className="py-1">Pohon (match)</th><th>kedewasaan</th><th>kesehatan</th><th>panen</th></tr></thead>
          <tbody>{baris.map((b) => <tr key={b.id} className="border-t border-stone-100"><td className="py-1.5 font-mono">query #{b.id * 37 % 500}</td><td>{sel(b.umur, NAMA_UMUR)}</td><td>{sel(b.sehat, NAMA_SEHAT)}</td><td>{sel(b.panen, ['belum TM', 'produktif', 'menurun'])}</td></tr>)}</tbody>
          <tfoot className="text-[12px] font-bold text-stone-600"><tr className="border-t border-stone-200"><td className="py-1.5">ikut loss</td><td>{hitung('umur')} / 8</td><td>{hitung('sehat')} / 8</td><td>{hitung('panen')} / 8</td></tr></tfoot>
        </table>
      </div>
      <div className="space-y-3">
        <Kartu judul="Aturannya">
          <p className="text-[13px] leading-relaxed text-stone-600">Setiap pasangan (query, pohon) dari Hungarian matcher membawa label atribut pohon itu. Label −1 = belum dianotasi. Loss tiap task hanya dihitung pada baris yang labelnya ada, lalu dirata-rata atas baris itu (bukan dibagi jumlah pohon), supaya task yang labelnya jarang tidak tenggelam.</p>
        </Kartu>
        <div className="font-mono text-[12px] text-stone-600">ada = y &gt;= 0<br />loss = CE(logit[ada], y[ada])</div>
      </div>
    </div>
  );
}

/* =========================== JARAK TANAM =========================== */
export function Jarak() {
  const layar = 420, luas = 70, s = layar / luas;
  const [hilang, setHilang] = useState(0.08);
  const [nominal, setNominal] = useState(9);
  const [ukur, setUkur] = useState<'pusat' | 'tepi'>('pusat');
  const [pilih, setPilih] = useState<number | null>(null);
  const pohon = useMemo(() => buatKebun(77, luas, luas, { hilang, sisipan: 0.04, jarak: 9 }), [hilang]);
  const url = useMemo(() => citraKebun(pohon, s, layar, layar, `jarak${hilang}`), [pohon, s, hilang]);
  const { nn, sisi, status } = useMemo(() => {
    const nn = pohon.map((p, i) => {
      let best = Infinity, j = -1;
      pohon.forEach((q, k) => { if (k !== i) { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < best) { best = d; j = k; } } });
      return { d: best, j, tepi: best - p.r - (pohon[j]?.r ?? 0) };
    });
    const tri = delaunay(pohon.map((p) => [p.x, p.y]));
    const kunci = new Set<string>();
    const sisi: { a: number; b: number; d: number }[] = [];
    for (const t of tri) for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]) {
      const k = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!kunci.has(k)) { kunci.add(k); sisi.push({ a, b, d: Math.hypot(pohon[a].x - pohon[b].x, pohon[a].y - pohon[b].y) }); }
    }
    const status = nn.map((x) => (x.d < 0.6 * nominal ? 'rapat' : x.d > 1.4 * nominal ? 'renggang' : 'normal'));
    return { nn, sisi, status };
  }, [pohon, nominal]);
  const tepi = (i: number) => { const q = pohon[i]; const m = 1.0 * nominal; return q.x < m || q.y < m || q.x > luas - m || q.y > luas - m; };
  const isCelah = (e: { a: number; b: number; d: number }) => e.d > 1.5 * nominal && e.d < 3.5 * nominal && !(tepi(e.a) && tepi(e.b));
  const celah = sisi.filter(isCelah);
  const warna = { normal: '#4ade80', rapat: '#f43f5e', renggang: '#facc15' } as const;
  const median = [...nn.map((x) => (ukur === 'pusat' ? x.d : x.tepi))].sort((a, b) => a - b)[Math.floor(nn.length / 2)];
  const p = pilih !== null ? pohon[pilih] : null;
  return (
    <Tata
      gambar={
        <div className="grid size-full place-items-center p-3">
          <div className="relative aspect-square h-full max-h-full max-w-full">
            <img src={url} alt="Kebun" className="absolute inset-0 size-full rounded-xl" draggable={false} />
            <svg viewBox={`0 0 ${layar} ${layar}`} className="absolute inset-0 size-full">
              {sisi.filter((e) => e.d < 3.5 * nominal).map((e, i) => <line key={i} x1={pohon[e.a].x * s} y1={pohon[e.a].y * s} x2={pohon[e.b].x * s} y2={pohon[e.b].y * s} stroke={isCelah(e) ? '#38bdf8' : 'white'} strokeOpacity={isCelah(e) ? 0.95 : 0.22} strokeWidth={isCelah(e) ? 2.2 : 0.8} />)}
              {pohon.map((q, i) => <circle key={q.id} cx={q.x * s} cy={q.y * s} r={pilih === i ? 7 : 4} fill={warna[status[i] as keyof typeof warna]} stroke="#111" strokeWidth={1} className="cursor-pointer" onClick={() => setPilih(i)} />)}
              {p && <line x1={p.x * s} y1={p.y * s} x2={pohon[nn[pilih!].j].x * s} y2={pohon[nn[pilih!].j].y * s} stroke="#fde047" strokeWidth={2.5} />}
            </svg>
          </div>
        </div>
      }
      panel={<>
        <Geser label="Jarak tanam nominal" nilai={nominal} min={7} max={10} langkah={0.5} ubah={setNominal} satuan="m" />
        <Geser label="Pohon hilang" nilai={hilang} min={0} max={0.25} langkah={0.01} ubah={setHilang} format={(v) => `${Math.round(v * 100)}%`} />
        <Pilih label="Ukuran jarak" nilai={ukur} opsi={[{ nilai: 'pusat', label: 'Pusat ke pusat' }, { nilai: 'tepi', label: 'Tepi crown' }]} ubah={setUkur} />
        <div className="grid grid-cols-2 gap-2">
          <Angka label="Pohon" nilai={pohon.length} />
          <Angka label={`Median ${ukur}`} nilai={`${median.toFixed(1)} m`} />
          <Angka label="Rapat / renggang" nilai={`${status.filter((x) => x === 'rapat').length} / ${status.filter((x) => x === 'renggang').length}`} warna="merah" />
          <Angka label="Sisi celah" nilai={celah.length} kecil="biru: 1,5–3,5 × nominal" warna="aksen" />
        </div>
        {p ? (
          <Kartu judul={`Pohon #${p.id}`}>
            <div className="grid grid-cols-2 gap-1 text-[12.5px]">
              <span className="text-stone-500">tetangga terdekat</span><span className="font-mono">{nn[pilih!].d.toFixed(2)} m</span>
              <span className="text-stone-500">jarak tepi crown</span><span className="font-mono">{nn[pilih!].tepi.toFixed(2)} m</span>
              <span className="text-stone-500">status</span><span className="font-semibold">{status[pilih!]}</span>
              <span className="text-stone-500">umur / kesehatan</span><span>{NAMA_UMUR[p.umur]} · {NAMA_SEHAT[p.sehat]}</span>
            </div>
          </Kartu>
        ) : <p className="text-[12.5px] text-stone-500">Klik titik pohon untuk melihat jaraknya.</p>}
        <p className="text-[12.5px] leading-relaxed text-stone-500">Garis putih = triangulasi Delaunay atas pusat pohon. Sisi biru jauh lebih panjang dari 9 m = celah (pohon hilang atau kandidat sisipan). Titik merah = terlalu rapat (biasanya sisipan baru).</p>
      </>}
    />
  );
}

/* =========================== TILING + MERGE =========================== */
export function Tiling() {
  const layar = 480, s = 2.4, luas = layar / s;
  const pohon = useMemo(() => buatKebun(91, luas, luas, { hilang: 0.04 }), [luas]);
  const url = useMemo(() => citraKebun(pohon, s, layar, layar, 'tiling'), [pohon]);
  const [tile, setTile] = useState(160);
  const [overlap, setOverlap] = useState(40);
  const [k, setK] = useState(999);
  const [gabung, setGabung] = useState(false);
  const langkah = tile - overlap;
  const posisi = useMemo(() => {
    const out: [number, number][] = [];
    for (let y = 0; y < layar - overlap; y += langkah) for (let x = 0; x < layar - overlap; x += langkah) out.push([Math.min(x, layar - tile), Math.min(y, layar - tile)]);
    return out.filter((p, i, a) => a.findIndex((q) => q[0] === p[0] && q[1] === p[1]) === i);
  }, [tile, overlap, langkah]);
  const { putar, setPutar } = usePutar(() => setK((v) => (v >= posisi.length ? 0 : v + 1)), 450);
  const sampai = Math.min(k, posisi.length);
  const deteksi = useMemo(() => {
    const r = acak(tile * 7 + overlap);
    const out: { x: number; y: number; t: number; skor: number }[] = [];
    posisi.forEach(([tx, ty], t) => {
      for (const p of pohon) {
        const px = p.x * s, py = p.y * s, rr = p.r * s;
        const dalam = px - rr * 0.5 >= tx && px + rr * 0.5 <= tx + tile && py - rr * 0.5 >= ty && py + rr * 0.5 <= ty + tile;
        if (dalam) out.push({ x: px + (r() - 0.5) * 2.5, y: py + (r() - 0.5) * 2.5, t, skor: 0.5 + r() * 0.5 });
      }
    });
    return out;
  }, [posisi, pohon, tile, overlap]);
  const terlihat = deteksi.filter((d) => d.t < sampai);
  const hasilGabung = useMemo(() => {
    const urut = [...terlihat].sort((a, b) => b.skor - a.skor);
    const simpan: typeof urut = [];
    const radius = 0.4 * 9 * s;
    for (const d of urut) if (!simpan.some((x) => Math.hypot(x.x - d.x, x.y - d.y) < radius)) simpan.push(d);
    return simpan;
  }, [terlihat]);
  const tampil = gabung ? hasilGabung : terlihat;
  const utuh = pohon.filter((p) => p.x * s - p.r * s * 0.5 >= 0 && p.y * s - p.r * s * 0.5 >= 0 && p.x * s + p.r * s * 0.5 <= layar && p.y * s + p.r * s * 0.5 <= layar).length;
  return (
    <Tata
      gambar={
        <div className="grid size-full place-items-center p-3">
          <div className="relative aspect-square h-full max-h-full max-w-full">
            <img src={url} alt="Scene" className="absolute inset-0 size-full rounded-xl" draggable={false} />
            <svg viewBox={`0 0 ${layar} ${layar}`} className="absolute inset-0 size-full">
              {posisi.map(([x, y], i) => <rect key={i} x={x} y={y} width={tile} height={tile} fill={i === sampai - 1 ? 'rgba(249,115,22,0.18)' : 'none'} stroke={i < sampai ? 'var(--a-300)' : 'white'} strokeOpacity={i < sampai ? 0.9 : 0.15} strokeWidth={i === sampai - 1 ? 2.5 : 1} />)}
              {tampil.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={3.4} fill={gabung ? '#4ade80' : `hsl(${(d.t * 67) % 360},80%,60%)`} stroke="#111" strokeWidth={0.8} />)}
            </svg>
          </div>
        </div>
      }
      panel={<>
        <TombolPutar putar={putar} setPutar={setPutar} ulang={() => setK(0)} label="Pindai tile" />
        <Geser label="Ukuran tile" nilai={tile} min={96} max={240} langkah={8} ubah={(v) => { setTile(v); setOverlap(Math.min(overlap, v - 32)); }} satuan="px" />
        <Geser label="Overlap" nilai={overlap} min={0} max={Math.min(96, tile - 32)} langkah={4} ubah={setOverlap} satuan="px" />
        <Pilih label="Hasil" nilai={gabung ? 'ya' : 'tidak'} opsi={[{ nilai: 'tidak', label: 'Mentah per tile' }, { nilai: 'ya', label: 'Setelah merge' }]} ubah={(v) => setGabung(v === 'ya')} />
        <div className="grid grid-cols-2 gap-2">
          <Angka label="Tile" nilai={`${sampai}/${posisi.length}`} />
          <Angka label="Pohon utuh" nilai={utuh} kecil={`${pohon.length - utuh} terpotong tepi scene`} />
          <Angka label="Deteksi mentah" nilai={terlihat.length} warna="kuning" />
          <Angka label="Setelah merge" nilai={hasilGabung.length} warna="hijau" />
        </div>
        <Kartu judul="Aturan merge">
          <p className="text-[13px] leading-relaxed text-stone-600">Urutkan deteksi menurut skor. Simpan satu, buang semua deteksi lain yang pusatnya &lt; 0,4 × 9 m darinya. Overlap terlalu kecil membuat crown di tepi tile terpotong (hilang di kedua tile); overlap ≥ 1,5 × diameter crown aman.</p>
        </Kartu>
      </>}
    />
  );
}
