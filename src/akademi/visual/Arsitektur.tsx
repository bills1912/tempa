/** Peta arsitektur RF-DETR Large yang bisa diklik dan "dialiri" data dari citra sampai deteksi. */
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FileCode2 } from 'lucide-react';
import { cx } from '../../components/ui';
import { TeksAkademi } from '../umum';
import { Kartu, Pilih, TombolPutar, usePutar } from './alat';

type Simpul = { id: string; label: string; sub: string; x: number; y: number; berkas: string; kode: string; masuk: string; keluar: string; teks: string; latih?: boolean };

const SIMPUL: Simpul[] = [
  { id: 'citra', label: 'Citra', sub: '704×704 RGB', x: 70, y: 70, berkas: 'datasets/transforms.py', kode: 'Normalize(mean, std) → NestedTensor', masuk: 'tile satelit (mis. 256 px di-upsample)', keluar: 'B×3×704×704', teks: 'Tile citra diubah ukurannya ke resolusi model, dinormalisasi dengan mean/std ImageNet, lalu dibungkus **NestedTensor** (tensor + mask padding).' },
  { id: 'patch', label: 'Patch embed', sub: 'Conv 16×16, stride 16', x: 290, y: 70, berkas: 'models/backbone/dinov2_with_windowed_attn.py', kode: 'WindowedDinov2WithRegistersEmbeddings.forward', masuk: 'B×3×704×704', keluar: 'B·4×(22·22)×384', teks: 'Gambar dipotong menjadi grid **44×44 patch** (16 px). Setiap patch diproyeksikan menjadi vektor 384 dimensi (DINOv2-S), lalu ditambah position embedding. Grid dibagi **2×2 window** dan setiap window diperlakukan seperti gambar tersendiri di dimensi batch.' },
  { id: 'vit', label: 'ViT × 12 blok', sub: 'windowed + global', x: 510, y: 70, berkas: 'models/backbone/dinov2_with_windowed_attn.py', kode: 'WindowedDinov2WithRegistersBackbone', masuk: 'B·4×484×384', keluar: '4 × B×384×44×44', teks: 'Blok 0,1,2,4,5,7,8,10,11 memakai **attention di dalam window** (484 token). Blok **3, 6, 9** memakai **attention global** (1.936 token) sehingga konteks antar-window (pola tanam) tersambung. Fitur diambil dari blok `out_feature_indexes = [3, 6, 9, 12]`.' },
  { id: 'proj', label: 'Projector', sub: 'concat → C2f → LayerNorm', x: 730, y: 70, berkas: 'models/backbone/projector.py', kode: 'MultiScaleProjector', masuk: '4 × B×384×44×44', keluar: 'B×256×44×44 (P4, stride 16)', teks: 'Empat peta fitur digabung pada kanal (4×384 = 1.536), lalu dipadatkan oleh blok **C2f** (gaya YOLOv8) menjadi 256 kanal. RF-DETR Large memakai satu level saja: **P4** (stride 16).' },
  { id: 'enc', label: 'Encoder two-stage', sub: 'tiap token = proposal', x: 730, y: 230, berkas: 'models/transformer.py', kode: 'gen_encoder_output_proposals → enc_output → enc_out_class_embed / enc_out_bbox_embed', masuk: 'memory B×1936×256', keluar: 'skor & kotak 1.936 proposal', teks: 'Tidak ada encoder transformer berat. Setiap token memory menjadi **proposal**: anchor di posisi token, diberi skor kelas dan koreksi kotak oleh head kecil.' },
  { id: 'topk', label: 'Top-K query', sub: 'Q per grup', x: 510, y: 230, berkas: 'models/transformer.py', kode: 'torch.topk(enc_outputs_class.max(-1)) per grup', masuk: '1.936 proposal', keluar: 'refpoint B×(Q·G)×4', teks: 'Proposal terbaik dipilih sebanyak `num_queries` **per grup**. Kotaknya menjadi **reference point** awal decoder. Jika pohon di tile lebih banyak dari Q, sisanya tidak pernah punya query: *query starvation*.' },
  { id: 'dec', label: 'Decoder × 4', sub: 'self-attn + deformable', x: 290, y: 230, berkas: 'models/transformer.py · ops/modules/ms_deform_attn.py', kode: 'TransformerDecoderLayer, MSDeformAttn', masuk: 'query B×(Q·G)×256 + memory', keluar: 'hs 4×B×(Q·G)×256', teks: 'Setiap layer: **self-attention** antar-query (dipisah per grup lewat reshape ke dimensi batch) supaya query tidak berebut objek yang sama, lalu **deformable cross-attention** yang hanya mengambil 16 head × 2 titik sampel di sekitar reference point, lalu FFN. Reference box TIDAK diperbarui antar-layer (lite_refpoint_refine=True); setiap layer memprediksi kotak relatif terhadap reference yang sama.' },
  { id: 'head', label: 'Heads', sub: 'class_embed · bbox_embed', x: 70, y: 230, berkas: 'models/lwdetr.py', kode: 'LWDETR.forward: class_embed(hs), bbox_embed(hs) + reparam', masuk: 'hs', keluar: 'pred_logits B×Q×C · pred_boxes B×Q×4', teks: '`class_embed` (Linear) memberi logit kelas. `bbox_embed` (MLP 3 layer) memberi **delta** terhadap reference: pusat = Δxy·wh_ref + xy_ref, ukuran = exp(Δwh)·wh_ref (*bbox reparameterization*). Dihitung di **setiap** layer decoder.' },
  { id: 'post', label: 'PostProcess', sub: 'sigmoid → top-k', x: 70, y: 390, berkas: 'models/postprocess.py', kode: 'PostProcess._select_topk, _gather_and_scale_boxes', masuk: 'logits & boxes grup pertama', keluar: 'scores, labels, boxes (piksel)', teks: 'Saat inferensi hanya grup pertama yang dipakai. Skor = sigmoid(logit). Diambil top `num_select` pasangan (query, kelas), dan kotak dikali ukuran gambar asli. **Tanpa NMS.**' },
  { id: 'det', label: 'Deteksi', sub: 'pohon sawit', x: 290, y: 390, berkas: 'detr.py', kode: 'RFDETR.predict → supervision.Detections', masuk: 'scores, boxes', keluar: 'xyxy, confidence, class_id', teks: 'Hasil akhir per gambar. Untuk sawit: setiap kotak = satu pohon, lalu dihitung, dipetakan, dan dianalisis jarak tanamnya.' },
  { id: 'match', label: 'Hungarian matcher', sub: 'hanya saat training', x: 510, y: 390, berkas: 'models/matcher.py', kode: 'HungarianMatcher._match_many', masuk: 'prediksi semua layer + GT', keluar: 'pasangan (query, pohon)', teks: 'Cost = 2·focal + 5·L1 + 2·(−GIoU). Pasangan 1-ke-1 dengan total cost minimum dicari **per grup**, sehingga setiap pohon punya 13 query positif saat training.', latih: true },
  { id: 'loss', label: 'SetCriterion', sub: 'IA-BCE + L1 + GIoU', x: 730, y: 390, berkas: 'models/criterion.py', kode: 'SetCriterion.forward / loss_labels / loss_boxes', masuk: 'pasangan', keluar: 'loss_ce, loss_bbox, loss_giou (+ _0.._2, _enc)', teks: 'Loss dihitung untuk layer terakhir, setiap layer auxiliary (sufiks _0, _1, _2), dan proposal encoder (_enc). Total = Σ bobot × loss.', latih: true },
];
const ALIR_INFERENSI = ['citra', 'patch', 'vit', 'proj', 'enc', 'topk', 'dec', 'head', 'post', 'det'];
const ALIR_LATIH = ['citra', 'patch', 'vit', 'proj', 'enc', 'topk', 'dec', 'head', 'match', 'loss'];
const SISI: [string, string][] = [['citra', 'patch'], ['patch', 'vit'], ['vit', 'proj'], ['proj', 'enc'], ['enc', 'topk'], ['topk', 'dec'], ['dec', 'head'], ['head', 'post'], ['post', 'det'], ['head', 'match'], ['match', 'loss']];
const W = 170, H = 74;
const per = new Map(SIMPUL.map((s) => [s.id, s]));

export default function Arsitektur() {
  const [mode, setMode] = useState<'inferensi' | 'latih'>('inferensi');
  const alur = mode === 'inferensi' ? ALIR_INFERENSI : ALIR_LATIH;
  const [k, setK] = useState(0);
  const [pilih, setPilih] = useState<string | null>(null);
  const { putar, setPutar } = usePutar(() => setK((x) => (x + 1) % alur.length), 1400);
  const aktif = pilih ?? alur[k];
  const s = per.get(aktif)!;
  const posisi = per.get(alur[k])!;
  return (
    <div className="flex h-full min-h-0 flex-col gap-3 p-3 xl:flex-row">
      <div className="relative min-h-[320px] min-w-0 flex-1 overflow-hidden rounded-2xl bg-arang-900">
        <svg viewBox="40 28 880 452" className="size-full">
          <defs>
            <marker id="panah-ars" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#6b7280" /></marker>
          </defs>
          {SISI.map(([a, b]) => {
            const A = per.get(a)!, B = per.get(b)!;
            const dalamAlur = alur.indexOf(a) >= 0 && alur.indexOf(b) === alur.indexOf(a) + 1;
            const dx = B.x - A.x, dy = B.y - A.y;
            const x1 = dy !== 0 ? A.x + W / 2 : A.x + (dx > 0 ? W : 0), y1 = dy !== 0 ? A.y + (dy > 0 ? H : 0) : A.y + H / 2;
            const x2 = dy !== 0 ? B.x + W / 2 : B.x + (dx > 0 ? 0 : W), y2 = dy !== 0 ? B.y + (dy > 0 ? 0 : H) : B.y + H / 2;
            return <line key={a + b} x1={x1} y1={y1} x2={x2} y2={y2} stroke={dalamAlur ? 'var(--a-400)' : '#3b4150'} strokeWidth={dalamAlur ? 2.4 : 1.5} strokeDasharray={per.get(b)!.latih ? '6 5' : undefined} markerEnd="url(#panah-ars)" />;
          })}
          {SIMPUL.map((n) => {
            const on = n.id === aktif;
            const lewat = alur.includes(n.id);
            return (
              <g key={n.id} onClick={() => { setPilih(n.id); setPutar(false); }} className="cursor-pointer">
                <motion.rect x={n.x} y={n.y} width={W} height={H} rx={16} animate={{ fill: on ? 'var(--a-600)' : n.latih ? '#2a2233' : '#1f2430', stroke: on ? 'var(--a-300)' : lewat ? '#4b5263' : '#2d3340' }} strokeWidth={on ? 2.5 : 1.2} opacity={lewat ? 1 : 0.45} />
                <text x={n.x + W / 2} y={n.y + 31} textAnchor="middle" className="fill-white text-[15px] font-bold">{n.label}</text>
                <text x={n.x + W / 2} y={n.y + 52} textAnchor="middle" className="fill-stone-400 text-[11.5px]" style={{ fill: on ? '#ffe8d6' : undefined }}>{n.sub}</text>
              </g>
            );
          })}
          <motion.circle r={9} fill="var(--a-300)" animate={{ cx: posisi.x + W / 2, cy: posisi.y - 8 }} transition={{ type: 'spring', stiffness: 120, damping: 18 }} />
          <motion.text animate={{ x: posisi.x + W / 2, y: posisi.y - 22 }} transition={{ type: 'spring', stiffness: 120, damping: 18 }} textAnchor="middle" className="fill-aksen-200 font-mono text-[11px] font-bold">{per.get(alur[k])!.keluar}</motion.text>
        </svg>
      </div>
      <div className="gulir-gelap flex min-w-0 flex-col gap-3 overflow-y-auto xl:w-[320px] xl:shrink-0">
        <Pilih label="Mode" nilai={mode} opsi={[{ nilai: 'inferensi', label: 'Inferensi' }, { nilai: 'latih', label: 'Training' }]} ubah={(m) => { setMode(m); setK(0); setPilih(null); }} />
        <div className="flex items-center justify-between gap-2">
          <TombolPutar putar={putar} setPutar={(v) => { setPilih(null); setPutar(v); }} ulang={() => { setK(0); setPilih(null); }} label="Alirkan data" />
          <div className="flex gap-1">
            <button onClick={() => { setPilih(null); setK((x) => Math.max(0, x - 1)); }} className="h-9 rounded-xl border border-stone-200 bg-permukaan px-3 text-sm font-bold text-stone-600">‹</button>
            <button onClick={() => { setPilih(null); setK((x) => Math.min(alur.length - 1, x + 1)); }} className="h-9 rounded-xl border border-stone-200 bg-permukaan px-3 text-sm font-bold text-stone-600">›</button>
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-3">
            <Kartu judul={<span className={cx(s.latih && 'text-purple-500')}>{s.latih ? 'Khusus training' : `Tahap ${alur.indexOf(s.id) + 1} dari ${alur.length}`}</span>}>
              <div className="font-judul text-xl font-extrabold text-stone-900">{s.label}</div>
              <TeksAkademi teks={s.teks} className="mt-2 text-[13.5px] text-stone-600" />
            </Kartu>
            <Kartu judul="Bentuk tensor (B = batch, Q = num_queries, G = 13 grup)">
              <div className="space-y-1.5 font-mono text-[12.5px]">
                <div><span className="text-stone-400">masuk </span><span className="text-stone-800">{s.masuk}</span></div>
                <div><span className="text-stone-400">keluar </span><span className="font-bold text-aksen-700">{s.keluar}</span></div>
              </div>
            </Kartu>
            <Kartu judul={<span className="flex items-center gap-1"><FileCode2 className="size-3.5" /> Di source rfdetr</span>}>
              <div className="font-mono text-[12px] text-stone-500">src/rfdetr/{s.berkas}</div>
              <div className="mt-1 font-mono text-[12.5px] font-bold text-stone-800">{s.kode}</div>
            </Kartu>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
