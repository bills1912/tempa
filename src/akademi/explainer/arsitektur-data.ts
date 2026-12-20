/**
 * Graf arsitektur RF-DETR Large (rfdetr 1.13.2, num_classes = 1, resolusi 704, batch B).
 * Nama modul, jumlah parameter, dan bentuk tensor diambil dari model asli lewat named_modules() + forward hook.
 */

export type JenisSimpul = 'data' | 'modul' | 'op' | 'latih' | 'sawit' | 'param';
export type Simpul = {
  id: string; label: string; sub?: string; x: number; y: number; w?: number; h?: number; jenis?: JenisSimpul;
  path?: string; kelas?: string; param?: number; masuk?: string; keluar?: string; latih?: string;
  kode?: string; teks: string; rinci?: string; rumus?: string[];
};
export type Sisi = [string, string, string?, ('atas' | 'bawah')?];
export type Graf = { id: string; judul: string; sub: string; lebar: number; tinggi: number; simpul: Simpul[]; sisi: Sisi[]; kelompok?: { label: string; x: number; y: number; w: number; h: number; jenis?: JenisSimpul }[]; urutan: string[] };

const UTAMA: Graf = {
  id: 'utama', judul: 'LWDETR (RF-DETR Large)', sub: '33.612.996 parameter · 1 kelas · resolusi 704', lebar: 1300, tinggi: 680,
  kelompok: [
    { label: 'backbone · Joiner (23,8 jt)', x: 140, y: 40, w: 500, h: 330 },
    { label: 'transformer (8,7 jt)', x: 660, y: 40, w: 330, h: 330 },
    { label: 'heads', x: 1010, y: 40, w: 160, h: 330 },
    { label: 'khusus training · SetCriterion (models/criterion.py)', x: 140, y: 395, w: 1150, h: 225, jenis: 'latih' },
  ],
  simpul: [
    { id: 'input', label: 'Input', sub: 'NestedTensor', x: 10, y: 150, jenis: 'data', keluar: 'B×3×704×704', teks: 'Citra ternormalisasi (mean/std ImageNet) dibungkus NestedTensor: tensor + mask padding.', kode: 'samples = nested_tensor_from_tensor_list(images)\nout = model(samples)' },
    { id: 'embed', label: 'Embeddings', sub: 'patch + pos + window', x: 160, y: 90, jenis: 'modul', path: 'backbone.0.encoder.encoder.embeddings', kelas: 'WindowedDinov2WithRegistersEmbeddings', param: 1039872, masuk: 'B×3×704×704', keluar: 'B·4×485×384', teks: 'Conv 16×16 stride 16 memotong citra jadi 1.936 token 384 dimensi, menambah CLS + position embedding, lalu membagi 2×2 window ke dimensi batch.', rinci: 'embed', kode: 'embeddings = self.patch_embeddings(pixel_values)\nembeddings = torch.cat((cls_tokens, embeddings), dim=1)\nembeddings = embeddings + self.interpolate_pos_encoding(...)' },
    { id: 'vit', label: 'Encoder ViT', sub: '12 × WindowedDinov2Layer', x: 320, y: 90, jenis: 'modul', path: 'backbone.0.encoder.encoder.encoder (+ layernorm)', kelas: 'WindowedDinov2WithRegistersEncoder', param: 21302784 + 768, masuk: 'B·4×485×384', keluar: '4 × B×384×44×44', teks: '12 blok transformer. Blok 3, 6, 9 attention global, sisanya per window. Fitur diambil dari stage 3, 6, 9, 12 (setelah LayerNorm akhir).', rinci: 'vit', kode: 'for i, layer_module in enumerate(self.layer):\n    hidden_states = layer_module(hidden_states, run_full_attention=i not in window_block_indexes)\n    all_hidden_states += (hidden_states,)' },
    { id: 'proj', label: 'Projector', sub: 'C2f + LayerNorm', x: 480, y: 90, jenis: 'modul', path: 'backbone.0.projector', kelas: 'MultiScaleProjector', param: 1444864, masuk: '4 × B×384×44×44', keluar: 'B×256×44×44 (P4)', teks: 'Gabung 4 tap (1.536 kanal), padatkan dengan C2f (3 bottleneck 3×3) menjadi 256 kanal, tutup LayerNorm.', rinci: 'proj', kode: 'feats = torch.cat(features, dim=1)\nout = self.stages[0](feats)  # C2f → LayerNorm' },
    { id: 'pos', label: 'Position enc.', sub: 'sinus 2D', x: 480, y: 250, jenis: 'modul', path: 'backbone.1', kelas: 'PositionEmbeddingSine', param: 0, masuk: 'mask B×44×44', keluar: 'B×256×44×44', teks: 'Posisi sinus 2D untuk setiap sel fitur, tanpa parameter. Dipakai encoder two-stage.', kode: 'pos = self.position_embedding(features[0]).to(features[0].tensors.dtype)' },
    { id: 'twostage', label: 'Two-stage', sub: 'proposal → top-K', x: 680, y: 90, jenis: 'modul', path: 'transformer.enc_output · enc_out_*', kelas: 'Transformer (two_stage)', param: 855296 + 6656 + 6682 + 1723956, masuk: 'memory B×1936×256', keluar: 'ref B×(300·13)×4', latih: 'ref B×3900×4 (13 grup)', teks: 'Setiap token memory jadi proposal; per grup g diberi skor (enc_out_class_embed[g]) dan koreksi kotak (enc_out_bbox_embed[g]); top-300 per grup jadi reference box.', rinci: 'twostage', kode: 'output_memory, output_proposals = gen_encoder_output_proposals(memory, ...)\nfor g in range(group_detr): ... topk ...' },
    { id: 'kueri', label: 'Query belajar', sub: 'query_feat + refpoint_embed', x: 680, y: 250, jenis: 'param', path: 'query_feat · refpoint_embed', kelas: 'nn.Embedding × 2', param: 998400 + 15600, keluar: 'tgt 3900×256 · Δref 3900×4', teks: 'Isi query (tgt) adalah embedding yang dipelajari, bukan fitur citra. refpoint_embed adalah delta yang direparameterisasi ke atas kotak top-K: xy = Δxy·wh_K + xy_K, wh = exp(Δwh)·wh_K.', kode: 'tgt = query_feat.unsqueeze(0).expand(bs, -1, -1)\ncxcy = ref_embed[..., :2] * ref_ts[..., 2:] + ref_ts[..., :2]\nwh = ref_embed[..., 2:].exp() * ref_ts[..., 2:]' },
    { id: 'decoder', label: 'Decoder ×4', sub: 'self-attn · deform · FFN', x: 840, y: 170, jenis: 'modul', path: 'transformer.decoder', kelas: 'TransformerDecoder', param: 6084992, masuk: 'tgt B×Q×256 + memory', keluar: 'hs 4×B×Q×256', latih: 'hs 4×B×3900×256', teks: '4 layer post-norm. Reference box TETAP sama di keempat layer (lite_refpoint_refine=True); yang berubah adalah embedding query.', rinci: 'decoder', kode: 'for layer_id, layer in enumerate(self.layers):\n    output = layer(output, memory, query_pos=query_pos, reference_points=refpoints_input, ...)\n    intermediate.append(self.norm(output))' },
    { id: 'cls', label: 'class_embed', sub: 'Linear 256→2', x: 1025, y: 90, jenis: 'modul', path: 'class_embed', kelas: 'nn.Linear', param: 514, masuk: 'hs 4×B×Q×256', keluar: '4×B×Q×2', teks: 'Logit kelas untuk setiap layer decoder (num_classes + 1 kolom). Dipakai PostProcess (layer terakhir) dan loss (semua layer).', rinci: 'heads', kode: 'outputs_class = self.class_embed(hs)' },
    { id: 'box', label: 'bbox_embed', sub: 'MLP 3 lapis + reparam', x: 1025, y: 230, jenis: 'modul', path: 'bbox_embed', kelas: 'MLP', param: 132612, masuk: 'hs 4×B×Q×256', keluar: '4×B×Q×4', teks: 'Delta kotak per layer relatif terhadap reference yang sama: cxcy = Δ·wh_ref + xy_ref, wh = exp(Δ)·wh_ref.', rinci: 'heads', kode: 'delta = self.bbox_embed(hs)\ncxcy = delta[..., :2] * ref[..., 2:] + ref[..., :2]\nwh = delta[..., 2:].exp() * ref[..., 2:]' },
    { id: 'post', label: 'PostProcess', sub: 'sigmoid → top-k', x: 1170, y: 160, w: 120, jenis: 'op', path: 'postprocess', kelas: 'PostProcess', param: 0, masuk: 'logits & boxes layer 4', keluar: 'scores, labels, boxes', teks: 'Hanya grup pertama saat inferensi. Top num_select pasangan (query, kelas), kotak diskalakan ke ukuran asli. Tanpa NMS.', kode: 'prob = out_logits.sigmoid()\ntopk_values, topk_indexes = torch.topk(prob.view(B, -1), num_select)' },
    { id: 'matcher', label: 'HungarianMatcher', sub: 'cost 2·focal + 5·L1 + 2·(−GIoU)', x: 545, y: 470, w: 170, jenis: 'latih', path: 'criterion.matcher', kelas: 'HungarianMatcher', param: 0, masuk: 'pred_logits, pred_boxes + target', keluar: 'indeks (query, pohon) per grup', rinci: 'latih', teks: 'Untuk setiap gambar dan setiap grup, pilih pasangan 1-ke-1 query ↔ pohon dengan cost total paling kecil. Pasangan ini dipakai SEMUA loss di kanan.', rumus: ['C = 2·C_focal + 5·‖b − b̂‖₁ − 2·GIoU(b, b̂)', 'π* = argmin_π Σ_i C(i, π(i))'], kode: 'C = self.cost_bbox * cost_bbox + self.cost_class * cost_class + self.cost_giou * cost_giou\nindices = [linear_sum_assignment(c[i]) for i, c in enumerate(C.split(sizes, -1))]' },
    { id: 'llab', label: 'loss_labels', sub: 'IA-BCE · bobot 1', x: 770, y: 425, w: 160, jenis: 'latih', path: 'SetCriterion.loss_labels', kelas: 'loss_ce', param: 0, masuk: 'pred_logits B×3900×2 + pasangan', keluar: 'loss_ce (skalar)', rinci: 'loss', teks: 'IoU-aware BCE. Query positif tidak diberi target 1, melainkan t = p^α·IoU^(1−α): skor yang diharapkan sebanding dengan seberapa pas kotaknya. Query negatif diboboti p² (focal) supaya latar yang sudah mudah tidak mendominasi.', rumus: ['t = clamp(p^0,25 · IoU^0,75, 0,01)', 'w⁺ = t,  w⁻ = 1 − t (positif) | p² (negatif)', 'L_ce = Σ [w⁻·x − logσ(x)·(w⁺ + w⁻)] / N_box'], kode: 't = prob[pos].pow(alpha) * pos_ious.pow(1 - alpha)\nloss_ce = neg_weights * src_logits - F.logsigmoid(src_logits) * (pos_weights + neg_weights)\nloss_ce = loss_ce.sum() / num_boxes' },
    { id: 'lbox', label: 'loss_boxes', sub: 'L1 ×5 · GIoU ×2', x: 770, y: 535, w: 160, jenis: 'latih', path: 'SetCriterion.loss_boxes', kelas: 'loss_bbox + loss_giou', param: 0, masuk: 'pred_boxes pasangan + target', keluar: 'loss_bbox, loss_giou', rinci: 'loss', teks: 'Hanya untuk query yang dipasangkan. L1 pada (cx, cy, w, h) ternormalisasi menjaga posisi; GIoU menjaga tumpang-tindih dan tetap memberi gradien saat kotak belum bersentuhan.', rumus: ['L_bbox = Σ |b − b̂|₁ / N_box', 'L_giou = Σ (1 − GIoU(b, b̂)) / N_box', 'GIoU = IoU − |C \\ (A ∪ B)| / |C|'], kode: 'loss_bbox = F.l1_loss(src_boxes, target_boxes, reduction="none").sum() / num_boxes\nloss_giou = (1 - torch.diag(generalized_box_iou(xyxy(src), xyxy(tgt)))).sum() / num_boxes' },
    { id: 'total', label: 'Σ weight_dict', sub: 'final + aux _0.._2 + _enc', x: 990, y: 475, w: 160, jenis: 'latih', path: 'criterion.weight_dict', kelas: 'loss total', param: 0, keluar: 'loss (skalar)', rinci: 'loss', teks: 'Tiga loss di atas dihitung 5 kali: layer decoder terakhir, tiga layer awal (aux, sufiks _0, _1, _2), dan proposal encoder two-stage (sufiks _enc). Matcher dijalankan ulang untuk setiap set prediksi.', rumus: ['L = Σ_s∈{final,0,1,2,enc} (1·L_ce + 5·L_bbox + 2·L_giou)ₛ', '(+ loss_heatmap, loss_tugas bila modifikasi sawit aktif)'], kode: 'loss = sum(weight_dict[k] * v for k, v in loss_dict.items() if k in weight_dict)' },
    { id: 'mundur', label: 'backward', sub: 'AdamW · clip 0,1', x: 1170, y: 475, w: 110, jenis: 'op', teks: 'Gradien mengalir balik ke heads, decoder, two-stage, projector, dan backbone (lr_encoder lebih kecil).', kode: 'loss.backward()\ntorch.nn.utils.clip_grad_norm_(model.parameters(), 0.1)\noptimizer.step()' },
    { id: 'hm', label: 'kepala_heatmap', sub: 'Conv3×3 → GN → Conv1×1', x: 170, y: 470, w: 160, jenis: 'sawit', path: 'kepala_heatmap (modifikasi)', kelas: 'KepalaHeatmap', masuk: 'P4 B×256×44×44', keluar: 'B×1×44×44', teks: 'Tambahan Stage 1 sawit, hanya saat training: memprediksi Gaussian di pusat crown dari fitur projector. Dipasang lewat forward hook. Loss-nya focal ala CenterNet.', rumus: ['L_hm = −Σ (1−ŷ)^2·log ŷ  (y = 1)', '      − Σ (1−y)^4·ŷ^2·log(1−ŷ)  (lainnya)'], kode: 'keluaran["pred_heatmap"] = modul.kepala_heatmap(fitur)' },
    { id: 'tugas', label: 'kepala_tugas', sub: '4 head multi-task', x: 355, y: 470, w: 160, jenis: 'sawit', path: 'kepala_tugas (modifikasi)', kelas: 'KepalaTugas', masuk: 'hs[l] ⊕ log luas ⊕ log rasio', keluar: 'pred_kedewasaan, pred_kesehatan, …', teks: 'Tambahan Stage 2: MLP per atribut di atas embedding decoder setiap layer, loss memakai pasangan matcher yang sama dan bobot Kendall.', rumus: ['L_tugas = Σ_k ½·e^(−s_k)·L_k + ½·s_k'], kode: 'keluaran.update(modul.kepala_tugas(hs[-1], keluaran["pred_boxes"]))' },
  ],
  sisi: [['input', 'embed'], ['embed', 'vit'], ['vit', 'proj', '4 tap'], ['proj', 'twostage', 'memory'], ['proj', 'pos'], ['pos', 'twostage'], ['twostage', 'decoder', 'ref · memory'], ['kueri', 'decoder', 'tgt'], ['kueri', 'twostage', 'Δref'], ['decoder', 'cls', 'hs'], ['decoder', 'box', 'hs'], ['twostage', 'box', 'ref'], ['cls', 'post'], ['box', 'post'], ['cls', 'matcher'], ['box', 'matcher'], ['twostage', 'matcher', 'enc'], ['matcher', 'llab'], ['matcher', 'lbox'], ['llab', 'total'], ['lbox', 'total'], ['total', 'mundur'], ['proj', 'hm'], ['decoder', 'tugas'], ['matcher', 'tugas', 'pasangan'], ['hm', 'total', 'loss_heatmap', 'bawah'], ['tugas', 'total', 'loss_tugas', 'bawah']],
  urutan: ['input', 'embed', 'vit', 'proj', 'pos', 'twostage', 'kueri', 'decoder', 'cls', 'box', 'post', 'hm', 'tugas', 'matcher', 'llab', 'lbox', 'total', 'mundur'],
};

const EMBED: Graf = {
  id: 'embed', judul: 'Embeddings', sub: 'backbone.0.encoder.encoder.embeddings · 1.039.872 parameter', lebar: 1100, tinggi: 330,
  simpul: [
    { id: 'px', label: 'pixel_values', x: 10, y: 130, jenis: 'data', keluar: 'B×3×704×704', teks: 'Citra ternormalisasi.' },
    { id: 'conv', label: 'projection', sub: 'Conv2d 3→384 k16 s16', x: 170, y: 130, jenis: 'modul', path: '…embeddings.patch_embeddings.projection', kelas: 'nn.Conv2d', param: 295296, masuk: 'B×3×704×704', keluar: 'B×384×44×44', teks: '384 kernel 16×16×3 tanpa overlap. 3·16·16·384 + 384 = 295.296 parameter.', kode: 'self.projection = nn.Conv2d(3, 384, kernel_size=16, stride=16)' },
    { id: 'flat', label: 'flatten', sub: 'transpose', x: 330, y: 130, jenis: 'op', masuk: 'B×384×44×44', keluar: 'B×1936×384', teks: 'Grid 44×44 diratakan menjadi deret token.', kode: 'embeddings = self.projection(x).flatten(2).transpose(1, 2)' },
    { id: 'cls', label: 'cls_token', sub: 'nn.Parameter', x: 330, y: 20, jenis: 'param', param: 384, keluar: '1×1×384', teks: 'Token ringkasan global warisan DINOv2.', kode: 'cls_tokens = self.cls_token.expand(batch_size, -1, -1)' },
    { id: 'cat', label: 'concat', x: 490, y: 130, jenis: 'op', masuk: 'B×1936×384', keluar: 'B×1937×384', teks: 'CLS ditempel di depan.', kode: 'embeddings = torch.cat((cls_tokens, embeddings), dim=1)' },
    { id: 'pos', label: 'position_embeddings', sub: '1×1937×384', x: 490, y: 240, jenis: 'param', param: 1937 * 384, keluar: '1×1937×384', teks: 'Pretrained untuk grid 44×44 (pas di 704). Diinterpolasi bila resolusi berbeda.', kode: 'embeddings = embeddings + self.interpolate_pos_encoding(embeddings, height, width)' },
    { id: 'plus', label: '+', x: 650, y: 130, w: 70, jenis: 'op', masuk: '2 × B×1937×384', keluar: 'B×1937×384', teks: 'Penjumlahan elemen demi elemen.', kode: 'embeddings + pos' },
    { id: 'win', label: 'window partition', sub: '2×2', x: 770, y: 130, jenis: 'op', masuk: 'B×1937×384', keluar: 'B·4×485×384', teks: 'Grid dipecah 2×2 window 22×22; window jadi dimensi batch, CLS disalin ke tiap window.', kode: 'pixel = pixel.reshape(B * n, h // n, n, w // n, -1).permute(0, 2, 1, 3, 4)\npixel = pixel.reshape(B * n**2, (h // n) * (w // n), -1)' },
    { id: 'out', label: 'ke blok 0', x: 940, y: 130, jenis: 'data', keluar: 'B·4×485×384', teks: 'Masuk ke encoder ViT.' },
  ],
  sisi: [['px', 'conv'], ['conv', 'flat'], ['flat', 'cat'], ['cls', 'cat'], ['cat', 'plus'], ['pos', 'plus'], ['plus', 'win'], ['win', 'out']],
  urutan: ['px', 'conv', 'flat', 'cls', 'cat', 'pos', 'plus', 'win', 'out'],
};

const VIT: Graf = {
  id: 'vit', judul: 'Encoder ViT (12 blok)', sub: 'backbone.0.encoder.encoder.encoder · 21.302.784 parameter · 1.775.232 per blok', lebar: 1180, tinggi: 400,
  simpul: [
    ...Array.from({ length: 12 }, (_, i): Simpul => {
      const global = [3, 6, 9].includes(i);
      return { id: `b${i}`, label: `layer.${i}`, sub: global ? 'attention GLOBAL' : 'attention window', x: 20 + (i % 6) * 190, y: i < 6 ? 60 : 230, w: 150, jenis: global ? 'latih' : 'modul', path: `backbone.0.encoder.encoder.encoder.layer.${i}`, kelas: 'WindowedDinov2WithRegistersLayer', param: 1775232, masuk: global ? 'B×1937×384 (window dibuka)' : 'B·4×485×384', keluar: 'B·4×485×384', rinci: 'blok', teks: global ? `Blok ${i}: window di-unpartition sehingga 1.936 token saling melihat, lalu di-partition lagi.` : `Blok ${i}: attention hanya di dalam window 484 token.${[2, 5, 8, 11].includes(i) ? ` Keluarannya adalah tap stage ${i + 1}.` : ''}`, kode: global ? 'hidden_states = window_unpartition(hidden_states)\nhidden_states = layer(hidden_states)\nhidden_states = window_partition(hidden_states)' : 'hidden_states = layer(hidden_states)  # per window' };
    }),
    { id: 'tap', label: 'stage 3, 6, 9, 12', sub: 'layernorm → reshape', x: 520, y: 340, w: 180, h: 50, jenis: 'data', path: 'backbone.0.encoder.encoder.layernorm', param: 768, keluar: '4 × B×384×44×44', teks: 'Hidden state setelah blok 2, 5, 8, 11 dinormalisasi, CLS dibuang, window digabung kembali menjadi peta 44×44.', kode: 'if stage in self.out_features:\n    hidden_state = self.layernorm(hidden_state)\n    feature_maps += (reshape(hidden_state[:, 1:]),)' },
  ],
  sisi: [...Array.from({ length: 11 }, (_, i): Sisi => [`b${i}`, `b${i + 1}`]), ['b2', 'tap', 's3'], ['b5', 'tap', 's6'], ['b8', 'tap', 's9'], ['b11', 'tap', 's12']],
  urutan: [...Array.from({ length: 12 }, (_, i) => `b${i}`), 'tap'],
};

const BLOK: Graf = {
  id: 'blok', judul: 'Satu blok ViT', sub: 'WindowedDinov2WithRegistersLayer · 1.775.232 parameter · pre-norm + LayerScale', lebar: 1240, tinggi: 420,
  simpul: [
    { id: 'x', label: 'x', x: 10, y: 180, w: 90, jenis: 'data', keluar: 'B·4×485×384', teks: 'Token masuk (per window, atau seluruh gambar di blok global).' },
    { id: 'n1', label: 'norm1', sub: 'LayerNorm 384', x: 130, y: 180, w: 120, jenis: 'modul', param: 768, teks: 'Pre-norm: normalisasi sebelum attention.', kode: 'self.norm1(hidden_states)' },
    { id: 'q', label: 'query', sub: 'Linear 384→384', x: 290, y: 70, w: 130, jenis: 'modul', param: 147840, keluar: '…×6×485×64', teks: '6 head × 64 dimensi.', kode: 'q = self.query(x).view(B, N, 6, 64).transpose(1, 2)' },
    { id: 'k', label: 'key', sub: 'Linear 384→384', x: 290, y: 180, w: 130, jenis: 'modul', param: 147840, keluar: '…×6×485×64', teks: 'Key per head.', kode: 'k = self.key(x).view(B, N, 6, 64).transpose(1, 2)' },
    { id: 'v', label: 'value', sub: 'Linear 384→384', x: 290, y: 290, w: 130, jenis: 'modul', param: 147840, keluar: '…×6×485×64', teks: 'Value per head.', kode: 'v = self.value(x).view(B, N, 6, 64).transpose(1, 2)' },
    { id: 'sdpa', label: 'softmax(QKᵀ/8)·V', sub: 'SDPA', x: 460, y: 180, w: 170, jenis: 'op', masuk: '3 × …×6×485×64', keluar: '…×485×384', teks: 'Scaled dot-product attention (√64 = 8). Matriks skor per head 485×485 di blok window, 1937×1937 di blok global.', kode: 'ctx = F.scaled_dot_product_attention(q, k, v)' },
    { id: 'dense', label: 'output.dense', sub: 'Linear 384→384', x: 660, y: 180, w: 130, jenis: 'modul', param: 147840, teks: 'Proyeksi gabungan head.', kode: 'attn_out = self.output.dense(ctx)' },
    { id: 'ls1', label: 'layer_scale1', sub: 'γ ⊙', x: 820, y: 180, w: 110, jenis: 'param', param: 384, teks: 'Skala per kanal yang dipelajari (LayerScale), menstabilkan ViT dalam.', kode: 'attn_out = self.layer_scale1(attn_out)' },
    { id: 'r1', label: '+ residual', x: 960, y: 180, w: 110, jenis: 'op', teks: 'x = x + attn_out', kode: 'hidden_states = attn_out + hidden_states' },
    { id: 'n2', label: 'norm2', sub: 'LayerNorm 384', x: 460, y: 330, w: 120, jenis: 'modul', param: 768, teks: 'Pre-norm sebelum MLP.', kode: 'layer_output = self.norm2(hidden_states)' },
    { id: 'fc1', label: 'mlp.fc1', sub: 'Linear 384→1536', x: 610, y: 330, w: 130, jenis: 'modul', param: 591360, keluar: '…×485×1536', teks: 'Ekspansi 4×.', kode: 'h = self.mlp.fc1(x)' },
    { id: 'gelu', label: 'GELU', x: 770, y: 330, w: 90, jenis: 'op', teks: 'Aktivasi halus.', kode: 'h = F.gelu(h)' },
    { id: 'fc2', label: 'mlp.fc2', sub: 'Linear 1536→384', x: 890, y: 330, w: 130, jenis: 'modul', param: 590208, teks: 'Kembali ke 384.', kode: 'h = self.mlp.fc2(h)' },
    { id: 'ls2', label: 'layer_scale2 + res', x: 1060, y: 330, w: 160, jenis: 'op', param: 384, keluar: 'B·4×485×384', teks: 'x = x + γ₂ ⊙ MLP(norm2(x)). Keluar ke blok berikutnya.', kode: 'layer_output = self.layer_scale2(layer_output) + hidden_states' },
  ],
  sisi: [['x', 'n1'], ['n1', 'q'], ['n1', 'k'], ['n1', 'v'], ['q', 'sdpa'], ['k', 'sdpa'], ['v', 'sdpa'], ['sdpa', 'dense'], ['dense', 'ls1'], ['ls1', 'r1'], ['x', 'r1', 'residual', 'atas'], ['r1', 'n2'], ['n2', 'fc1'], ['fc1', 'gelu'], ['gelu', 'fc2'], ['fc2', 'ls2'], ['r1', 'ls2', 'residual']],
  urutan: ['x', 'n1', 'q', 'k', 'v', 'sdpa', 'dense', 'ls1', 'r1', 'n2', 'fc1', 'gelu', 'fc2', 'ls2'],
};

const PROJ: Graf = {
  id: 'proj', judul: 'Projector (C2f)', sub: 'backbone.0.projector · 1.444.864 parameter · shortcut bottleneck = False', lebar: 1200, tinggi: 360,
  simpul: [
    { id: 'f', label: '4 tap', sub: '4 × 384×44×44', x: 10, y: 150, w: 120, jenis: 'data', teks: 'Fitur stage 3, 6, 9, 12.' },
    { id: 'cat', label: 'concat', x: 160, y: 150, w: 100, jenis: 'op', keluar: 'B×1536×44×44', teks: 'Gabung di kanal.', kode: 'x = torch.cat(feats, dim=1)' },
    { id: 'cv1', label: 'cv1', sub: 'Conv1×1 1536→256 · LN · SiLU', x: 290, y: 150, w: 170, jenis: 'modul', param: 393728, keluar: 'B×256×44×44', teks: 'Pemadatan pertama.', kode: 'y = self.cv1(x)' },
    { id: 'split', label: 'split', sub: '2 × 128', x: 490, y: 150, w: 100, jenis: 'op', teks: 'Dua cabang 128 kanal: satu dilewatkan apa adanya, satu masuk rantai bottleneck.', kode: 'y = list(y.split((128, 128), 1))' },
    { id: 'm0', label: 'm.0', sub: '2× Conv3×3 128', x: 620, y: 40, w: 130, jenis: 'modul', param: 295424, teks: 'Bottleneck tanpa shortcut: konteks spasial 3×3 dua kali (jangkauan 5×5 sel = 80 px).', kode: 'y.append(self.m[0](y[-1]))' },
    { id: 'm1', label: 'm.1', sub: '2× Conv3×3 128', x: 780, y: 40, w: 130, jenis: 'modul', param: 295424, teks: 'Bottleneck kedua (jangkauan 9×9 sel).', kode: 'y.append(self.m[1](y[-1]))' },
    { id: 'm2', label: 'm.2', sub: '2× Conv3×3 128', x: 940, y: 40, w: 130, jenis: 'modul', param: 295424, teks: 'Bottleneck ketiga (jangkauan 13×13 sel ≈ 208 px).', kode: 'y.append(self.m[2](y[-1]))' },
    { id: 'cat2', label: 'concat', sub: '5 × 128 = 640', x: 780, y: 200, w: 130, jenis: 'op', keluar: 'B×640×44×44', teks: 'Dua cabang awal + tiga keluaran bottleneck.', kode: 'torch.cat(y, 1)' },
    { id: 'cv2', label: 'cv2', sub: 'Conv1×1 640→256 · LN · SiLU', x: 940, y: 200, w: 170, jenis: 'modul', param: 164352, teks: 'Pemadatan akhir.', kode: 'return self.cv2(torch.cat(y, 1))' },
    { id: 'ln', label: 'LayerNorm', sub: 'stages.0.1', x: 940, y: 300, w: 140, h: 50, jenis: 'modul', param: 512, keluar: 'P4 B×256×44×44', teks: 'Normalisasi akhir, siap menjadi memory transformer.', kode: 'out = self.stages[0][1](out)' },
  ],
  sisi: [['f', 'cat'], ['cat', 'cv1'], ['cv1', 'split'], ['split', 'm0'], ['m0', 'm1'], ['m1', 'm2'], ['split', 'cat2', 'y0, y1'], ['m0', 'cat2'], ['m1', 'cat2'], ['m2', 'cat2'], ['cat2', 'cv2'], ['cv2', 'ln']],
  urutan: ['f', 'cat', 'cv1', 'split', 'm0', 'm1', 'm2', 'cat2', 'cv2', 'ln'],
};

const DUA: Graf = {
  id: 'twostage', judul: 'Two-stage query selection', sub: 'transformer · enc_output[g], enc_output_norm[g], enc_out_class_embed[g], enc_out_bbox_embed[g] · g = 0…12 · yang tampak 1 grup; 13 salinan = 2.592.590 parameter', lebar: 1240, tinggi: 380,
  simpul: [
    { id: 'mem', label: 'memory', sub: 'flatten P4', x: 10, y: 150, w: 120, jenis: 'data', keluar: 'B×1936×256', teks: 'Peta P4 diratakan.', kode: 'memory = src.flatten(2).transpose(1, 2)' },
    { id: 'gen', label: 'gen_encoder_output_proposals', sub: 'anchor 5% per token', x: 160, y: 40, w: 210, jenis: 'op', keluar: 'proposals B×1936×4', teks: 'Setiap sel: (cx, cy) pusat sel, (w, h) = 0,05. Tanpa parameter.', kode: 'wh = torch.ones_like(grid) * 0.05 * (2.0 ** lvl)' },
    { id: 'lin', label: 'enc_output[g]', sub: 'Linear 256→256', x: 160, y: 190, w: 150, jenis: 'modul', param: 65792, latih: '13 salinan', teks: 'Satu Linear per grup.', kode: 'tgt = self.enc_output[g](output_memory)' },
    { id: 'ln', label: 'enc_output_norm[g]', sub: 'LayerNorm', x: 340, y: 190, w: 150, jenis: 'modul', param: 512, teks: 'Normalisasi per grup.', kode: 'tgt = self.enc_output_norm[g](tgt)' },
    { id: 'cls', label: 'enc_out_class_embed[g]', sub: 'Linear 256→2', x: 520, y: 120, w: 170, jenis: 'modul', param: 514, keluar: 'B×1936×2', teks: 'Skor "ada objek" setiap proposal. Dilatih dengan loss sufiks _enc.', kode: 'enc_class = self.enc_out_class_embed[g](tgt)' },
    { id: 'topk', label: 'top-K', sub: 'K = 300', x: 720, y: 120, w: 110, jenis: 'op', keluar: 'indeks B×300', teks: 'Proposal berskor tertinggi. Pohon tanpa proposal di sini tidak akan pernah terdeteksi.', kode: 'topk = torch.topk(enc_class.max(-1)[0], num_queries, dim=1)[1]' },
    { id: 'bbox', label: 'enc_out_bbox_embed[g]', sub: 'MLP 256→256→256→4', x: 520, y: 260, w: 180, jenis: 'modul', param: 132612, keluar: 'Δ B×300×4', teks: 'Koreksi kotak untuk proposal terpilih (reparam terhadap anchor).', kode: 'delta = self.enc_out_bbox_embed[g](tgt_topk)\ncxcy = delta[..., :2] * prop[..., 2:] + prop[..., :2]' },
    { id: 'ref', label: 'ref_ts (grup g)', sub: '.detach()', x: 880, y: 190, w: 150, jenis: 'data', keluar: 'B×300×4', latih: '13 grup → B×3900×4', teks: 'Kotak top-K tiap grup digabung. Gradien diputus; proposal punya loss sendiri.', kode: 'refpoint_embed_ts = torch.cat(parts, dim=1).detach()' },
    { id: 'dref', label: '⊕ refpoint_embed', sub: 'reparam delta', x: 1060, y: 190, w: 160, jenis: 'param', param: 15600, keluar: 'reference B×Q×4', teks: 'Delta yang dipelajari ditempel ke kotak top-K. Inilah reference box decoder.', kode: 'wh = ref_embed[..., 2:].exp() * ref_ts[..., 2:]' },
  ],
  sisi: [['mem', 'gen'], ['mem', 'lin'], ['lin', 'ln'], ['ln', 'cls'], ['cls', 'topk'], ['ln', 'bbox'], ['topk', 'bbox', 'gather'], ['gen', 'bbox', 'anchor'], ['bbox', 'ref'], ['ref', 'dref']],
  urutan: ['mem', 'gen', 'lin', 'ln', 'cls', 'topk', 'bbox', 'ref', 'dref'],
};

const DEC: Graf = {
  id: 'decoder', judul: 'Decoder (4 layer)', sub: 'transformer.decoder · 6.084.992 parameter · lite_refpoint_refine = True', lebar: 1180, tinggi: 420,
  simpul: [
    { id: 'ref', label: 'reference', sub: 'dari two-stage', x: 10, y: 40, w: 130, jenis: 'data', keluar: 'B×Q×4', teks: 'Dipakai oleh KEEMPAT layer tanpa diperbarui (lite_refpoint_refine).' },
    { id: 'sine', label: 'gen_sineembed', sub: 'posisi → 512', x: 180, y: 40, w: 140, jenis: 'op', keluar: 'B×Q×512', teks: 'Encoding sinus dari (cx, cy, w, h), 128 dimensi per koordinat.', kode: 'query_sine_embed = gen_sineembed_for_position(refpoints, 128)' },
    { id: 'rph', label: 'ref_point_head', sub: 'MLP 512→256→256', x: 360, y: 40, w: 160, jenis: 'modul', param: 197120, keluar: 'query_pos B×Q×256', teks: 'Positional query. Dihitung SEKALI karena reference tidak berubah.', kode: 'query_pos = self.ref_point_head(query_sine_embed)' },
    { id: 'mem', label: 'memory', sub: 'B×1936×256', x: 720, y: 40, w: 140, jenis: 'data', teks: 'Fitur citra yang diambil sampelnya oleh deformable attention di setiap layer.' },
    { id: 'tgt', label: 'tgt', sub: 'query_feat', x: 10, y: 190, w: 110, jenis: 'data', keluar: 'B×Q×256', teks: 'Isi query awal (embedding yang dipelajari).' },
    ...[0, 1, 2, 3].map((i): Simpul => ({ id: `l${i}`, label: `layers.${i}`, sub: 'self · deform · FFN', x: 180 + i * 230, y: 190, w: 160, jenis: 'modul', path: `transformer.decoder.layers.${i}`, kelas: 'TransformerDecoderLayer', param: 1471840, masuk: 'B×Q×256', keluar: 'B×Q×256', latih: 'self-attn: 13×300×256', rinci: 'lapis', teks: `Layer ${i}: memakai query_pos dan reference yang sama dengan layer lain.`, kode: 'output = layer(output, memory, query_pos=query_pos, reference_points=refpoints_input)' })),
    { id: 'norm', label: 'norm (LayerNorm 256) → hs', sub: 'satu LayerNorm dipakai bersama untuk keluaran setiap layer', x: 180, y: 330, w: 850, h: 56, jenis: 'modul', param: 512, keluar: 'hs 4×B×Q×256', teks: 'Keluaran setiap layer dinormalisasi lalu dikumpulkan (return_intermediate), jadi keempat layer punya prediksi sendiri.', kode: 'intermediate.append(self.norm(output))\nreturn torch.stack(intermediate)' },
  ],
  sisi: [['ref', 'sine'], ['sine', 'rph'], ['tgt', 'l0'], ['l0', 'l1'], ['l1', 'l2'], ['l2', 'l3'], ['rph', 'l0', 'query_pos'], ['rph', 'l1'], ['rph', 'l2'], ['rph', 'l3'], ['ref', 'l0', 'ref (sama di 4 layer)'], ['mem', 'l0'], ['mem', 'l1'], ['mem', 'l2'], ['mem', 'l3'], ['l0', 'norm'], ['l1', 'norm'], ['l2', 'norm'], ['l3', 'norm']],
  urutan: ['ref', 'sine', 'rph', 'mem', 'tgt', 'l0', 'l1', 'l2', 'l3', 'norm'],
};

const LAPIS: Graf = {
  id: 'lapis', judul: 'Satu layer decoder', sub: 'TransformerDecoderLayer.forward_post · 1.471.840 parameter · post-norm', lebar: 1260, tinggi: 420,
  simpul: [
    { id: 'tgt', label: 'tgt', x: 10, y: 190, w: 90, jenis: 'data', keluar: 'B×Q×256', teks: 'Query masuk.' },
    { id: 'qp', label: '+ query_pos', x: 130, y: 70, w: 120, jenis: 'op', teks: 'q = k = tgt + query_pos, v = tgt.', kode: 'q = k = self.with_pos_embed(tgt, query_pos)' },
    { id: 'grp', label: 'split grup', sub: 'training saja', x: 280, y: 70, w: 130, jenis: 'latih', keluar: '13×300×256', teks: 'Saat training, 13 grup dipindah ke dimensi batch sehingga query beda grup tidak saling melihat.', kode: 'q = torch.cat(q.split(num_queries // self.group_detr, dim=1), dim=0)' },
    { id: 'sa', label: 'self_attn', sub: 'MHA 8 head', x: 440, y: 70, w: 130, jenis: 'modul', param: 263168, teks: 'Query berkomunikasi: yang memegang objek sama saling menekan.', kode: 'tgt2 = self.self_attn(q, k, v)[0]' },
    { id: 'n1', label: '+ res · norm1', x: 600, y: 70, w: 130, jenis: 'modul', param: 512, teks: 'Post-norm: residual dulu, lalu LayerNorm.', kode: 'tgt = self.norm1(tgt + self.dropout1(tgt2))' },
    { id: 'ca', label: 'cross_attn', sub: 'MSDeformAttn 16×1×2', x: 780, y: 200, w: 160, jenis: 'modul', param: 156256, rinci: 'deform', masuk: 'query, reference, memory', keluar: 'B×Q×256', teks: 'Ambil fitur di 32 titik sekitar reference box. Klik untuk melihat isinya.', kode: 'tgt2 = self.cross_attn(tgt + query_pos, reference_points, memory, ...)' },
    { id: 'n2', label: '+ res · norm2', x: 980, y: 200, w: 130, jenis: 'modul', param: 512, teks: 'Residual + LayerNorm.', kode: 'tgt = self.norm2(tgt + self.dropout2(tgt2))' },
    { id: 'l1', label: 'linear1', sub: '256→2048 · ReLU', x: 780, y: 330, w: 150, jenis: 'modul', param: 526336, teks: 'FFN ekspansi 8×.', kode: 'h = F.relu(self.linear1(tgt))' },
    { id: 'l2', label: 'linear2', sub: '2048→256', x: 960, y: 330, w: 130, jenis: 'modul', param: 524544, teks: 'Kembali ke 256.', kode: 'tgt2 = self.linear2(self.dropout(h))' },
    { id: 'n3', label: '+ res · norm3', x: 1120, y: 330, w: 130, jenis: 'modul', param: 512, keluar: 'B×Q×256', teks: 'Keluaran layer.', kode: 'tgt = self.norm3(tgt + self.dropout3(tgt2))' },
    { id: 'ref', label: 'reference', sub: 'tetap', x: 560, y: 200, w: 120, h: 50, jenis: 'data', teks: 'Sama di semua layer.' },
    { id: 'mem', label: 'memory', x: 560, y: 270, w: 120, h: 50, jenis: 'data', teks: 'Fitur citra B×1936×256.' },
  ],
  sisi: [['tgt', 'qp'], ['qp', 'grp'], ['grp', 'sa'], ['sa', 'n1'], ['tgt', 'n1', 'residual', 'atas'], ['n1', 'ca'], ['ref', 'ca'], ['mem', 'ca'], ['ca', 'n2'], ['n1', 'n2', 'residual', 'atas'], ['n2', 'l1'], ['l1', 'l2'], ['l2', 'n3'], ['n2', 'n3', 'residual']],
  urutan: ['tgt', 'qp', 'grp', 'sa', 'n1', 'ca', 'n2', 'l1', 'l2', 'n3'],
};

const DEFORM: Graf = {
  id: 'deform', judul: 'MSDeformAttn', sub: 'ops/modules/ms_deform_attn.py · 156.256 parameter · n_heads 16, n_levels 1, n_points 2', lebar: 1200, tinggi: 380,
  simpul: [
    { id: 'q', label: 'query', sub: 'tgt + query_pos', x: 10, y: 80, w: 130, jenis: 'data', keluar: 'B×Q×256', teks: 'Query yang mencari.' },
    { id: 'off', label: 'sampling_offsets', sub: 'Linear 256→64', x: 180, y: 20, w: 150, jenis: 'modul', param: 16448, keluar: 'B×Q×16×1×2×2', teks: '16 head × 2 titik × (Δx, Δy). Berubah setiap layer karena query berubah.', kode: 'off = self.sampling_offsets(query).view(B, Q, 16, 1, 2, 2)' },
    { id: 'aw', label: 'attention_weights', sub: 'Linear 256→32 · softmax', x: 180, y: 150, w: 170, jenis: 'modul', param: 8224, keluar: 'B×Q×16×1×2', teks: 'Bobot setiap titik, softmax per head.', kode: 'aw = F.softmax(self.attention_weights(query).view(B, Q, 16, 2), -1)' },
    { id: 'ref', label: 'reference', x: 180, y: 270, w: 130, jenis: 'data', keluar: 'B×Q×1×4', teks: 'Kotak referensi (cx, cy, w, h).' },
    { id: 'loc', label: 'sampling_locations', sub: 'ref_xy + Δ/n_points · wh/2', x: 400, y: 120, w: 190, jenis: 'op', keluar: 'B×Q×16×1×2×2', teks: 'Lokasi sampel dalam satuan ukuran reference: crown kecil disampel rapat, besar lebih lebar.', kode: 'loc = ref[..., :2] + off / n_points * ref[..., 2:] * 0.5' },
    { id: 'mem', label: 'memory', x: 400, y: 280, w: 120, jenis: 'data', keluar: 'B×1936×256', teks: 'Fitur P4.' },
    { id: 'vp', label: 'value_proj', sub: 'Linear 256→256', x: 560, y: 280, w: 140, jenis: 'modul', param: 65792, keluar: 'B×1936×16×16', teks: 'Value dipecah 16 head × 16 dimensi.', kode: 'value = self.value_proj(input_flatten).view(B, Len, 16, 16)' },
    { id: 'gs', label: 'grid_sample', sub: 'bilinear', x: 660, y: 120, w: 130, jenis: 'op', keluar: 'B×Q×16×2×16', teks: 'Nilai value di setiap lokasi diambil dengan interpolasi bilinear (kernel CUDA khusus atau PyTorch).', kode: 'sampled = F.grid_sample(value_l, 2 * loc - 1, mode="bilinear")' },
    { id: 'sum', label: 'Σ bobot × sampel', x: 840, y: 120, w: 140, jenis: 'op', keluar: 'B×Q×256', teks: 'Jumlah berbobot 2 titik per head, lalu 16 head digabung.', kode: 'out = (sampled * aw).sum(-1).view(B, 256, Q).transpose(1, 2)' },
    { id: 'op', label: 'output_proj', sub: 'Linear 256→256', x: 1020, y: 120, w: 150, jenis: 'modul', param: 65792, keluar: 'B×Q×256', teks: 'Proyeksi akhir.', kode: 'return self.output_proj(out)' },
  ],
  sisi: [['q', 'off'], ['q', 'aw'], ['off', 'loc'], ['ref', 'loc'], ['mem', 'vp'], ['loc', 'gs'], ['vp', 'gs'], ['gs', 'sum'], ['aw', 'sum'], ['sum', 'op']],
  urutan: ['q', 'off', 'aw', 'ref', 'loc', 'mem', 'vp', 'gs', 'sum', 'op'],
};

const HEADS: Graf = {
  id: 'heads', judul: 'Heads + reparameterisasi', sub: 'class_embed (514) · bbox_embed (132.612) · dipakai di 4 layer', lebar: 1100, tinggi: 330,
  simpul: [
    { id: 'hs', label: 'hs', sub: '4×B×Q×256', x: 10, y: 140, w: 120, jenis: 'data', teks: 'Embedding keempat layer.' },
    { id: 'cls', label: 'class_embed', sub: 'Linear 256→2', x: 180, y: 40, w: 150, jenis: 'modul', param: 514, keluar: '4×B×Q×2', teks: 'Logit per kelas.', kode: 'outputs_class = self.class_embed(hs)' },
    { id: 'b0', label: 'layers.0', sub: 'Linear 256→256 · ReLU', x: 180, y: 190, w: 160, jenis: 'modul', param: 65792, teks: 'MLP lapis 1.', kode: 'x = F.relu(self.layers[0](x))' },
    { id: 'b1', label: 'layers.1', sub: 'Linear 256→256 · ReLU', x: 370, y: 190, w: 160, jenis: 'modul', param: 65792, teks: 'MLP lapis 2.', kode: 'x = F.relu(self.layers[1](x))' },
    { id: 'b2', label: 'layers.2', sub: 'Linear 256→4', x: 560, y: 190, w: 140, jenis: 'modul', param: 1028, keluar: 'Δ 4×B×Q×4', teks: 'Delta (Δcx, Δcy, Δw, Δh).', kode: 'delta = self.layers[2](x)' },
    { id: 'ref', label: 'reference', sub: 'sama 4 layer', x: 560, y: 60, w: 130, jenis: 'data', teks: 'Reference tunggal dari two-stage.' },
    { id: 'rp', label: 'reparam', sub: 'Δ·wh + xy · exp(Δ)·wh', x: 740, y: 120, w: 170, jenis: 'op', keluar: 'pred_boxes 4×B×Q×4', teks: 'Kotak setiap layer = delta terhadap reference yang SAMA. Layer berikutnya tidak memakai kotak layer sebelumnya.', kode: 'cxcy = delta[..., :2] * ref[..., 2:] + ref[..., :2]\nwh = delta[..., 2:].exp() * ref[..., 2:]' },
    { id: 'out', label: 'pred_* + aux', x: 940, y: 120, w: 140, jenis: 'data', teks: 'Layer 3 → pred_logits/pred_boxes; layer 0–2 → aux_outputs.', kode: 'out["aux_outputs"] = self._set_aux_loss(outputs_class, outputs_coord)' },
  ],
  sisi: [['hs', 'cls'], ['hs', 'b0'], ['b0', 'b1'], ['b1', 'b2'], ['b2', 'rp'], ['ref', 'rp'], ['cls', 'out'], ['rp', 'out']],
  urutan: ['hs', 'cls', 'b0', 'b1', 'b2', 'ref', 'rp', 'out'],
};

const LATIH: Graf = {
  id: 'latih', judul: 'Matcher & criterion', sub: 'models/matcher.py · models/criterion.py · hanya saat training', lebar: 1150, tinggi: 340,
  simpul: [
    { id: 'pred', label: 'prediksi', sub: 'final + aux + enc', x: 10, y: 60, w: 140, jenis: 'data', teks: 'Lima set prediksi: layer 3, layer 0–2, dan proposal encoder.' },
    { id: 'gt', label: 'target', sub: 'boxes, labels (+ atr_*)', x: 10, y: 220, w: 160, jenis: 'data', teks: 'Anotasi per gambar.' },
    { id: 'cost', label: 'matriks cost', sub: '2·focal + 5·L1 − 2·GIoU', x: 210, y: 140, w: 180, jenis: 'latih', teks: 'Per gambar per grup. Subclass MatcherSawit menambah 2·(1 − NWD).', kode: 'C = self.cost_bbox * bbox_cost + self.cost_class * class_cost + self.cost_giou * giou_cost' },
    { id: 'hung', label: 'linear_sum_assignment', x: 420, y: 140, w: 180, jenis: 'op', keluar: 'indeks (query, pohon)', teks: 'Penugasan 1-ke-1 biaya minimum.', kode: 'indices = linear_sum_assignment(C)' },
    { id: 'lab', label: 'loss_labels', sub: 'IA-BCE', rinci: 'loss', x: 640, y: 40, w: 150, jenis: 'latih', teks: 'Target t = p^0,25·IoU^0,75; negatif diboboti p².', kode: 't = (prob.pow(alpha) * pos_ious.pow(1 - alpha)).clamp(0.01)' },
    { id: 'box', label: 'loss_boxes', sub: 'L1 + GIoU (+ NWD)', rinci: 'loss', x: 640, y: 150, w: 160, jenis: 'latih', teks: 'Regresi kotak pasangan.', kode: 'loss_bbox = F.l1_loss(src_boxes, target_boxes, reduction="none")' },
    { id: 'tug', label: 'heatmap · tugas', sub: 'modifikasi sawit', x: 640, y: 260, w: 160, jenis: 'sawit', teks: 'Loss tambahan KriteriaSawit.', kode: 'if loss == "tugas": return self.loss_tugas(outputs, targets, indices)' },
    { id: 'wd', label: 'Σ weight_dict', rinci: 'loss', sub: 'termasuk _0.._2, _enc', x: 860, y: 150, w: 160, jenis: 'op', keluar: 'loss total', teks: 'Hanya kunci yang ada di weight_dict yang ikut gradien.', kode: 'loss = sum(weight_dict[k] * v for k, v in losses.items() if k in weight_dict)' },
  ],
  sisi: [['pred', 'cost'], ['gt', 'cost'], ['cost', 'hung'], ['hung', 'lab'], ['hung', 'box'], ['hung', 'tug'], ['lab', 'wd'], ['box', 'wd'], ['tug', 'wd']],
  urutan: ['pred', 'gt', 'cost', 'hung', 'lab', 'box', 'tug', 'wd'],
};

const LOSS: Graf = {
  id: 'loss', judul: 'Loss function', sub: 'SetCriterion · dihitung untuk final, aux _0.._2, dan _enc · bobot 1 / 5 / 2', lebar: 1260, tinggi: 470,
  kelompok: [
    { label: 'loss_labels (IA-BCE)', x: 150, y: 20, w: 760, h: 175, jenis: 'latih' },
    { label: 'loss_boxes', x: 150, y: 215, w: 760, h: 175, jenis: 'latih' },
  ],
  simpul: [
    { id: 'pair', label: 'pasangan matcher', sub: 'idx query ↔ pohon', x: 10, y: 180, w: 120, jenis: 'data', teks: 'Hasil HungarianMatcher, per grup.' },
    { id: 'p', label: 'p = σ(logit)', sub: 'semua query', x: 170, y: 60, w: 140, jenis: 'op', masuk: 'pred_logits B×3900×2', keluar: 'prob', teks: 'Probabilitas setiap query untuk setiap kelas.', kode: 'prob = src_logits.sigmoid()' },
    { id: 'iou', label: 'IoU(b, b̂)', sub: 'detach', x: 330, y: 60, w: 130, jenis: 'op', keluar: 'pos_ious', teks: 'IoU kotak prediksi (tanpa gradien) dan kotak target, hanya untuk pasangan.', kode: 'iou_targets, _ = elementwise_box_iou(xyxy(src_boxes.detach()), xyxy(target_boxes))' },
    { id: 't', label: 't = p^α·IoU^(1−α)', sub: 'α = 0,25 · min 0,01', x: 480, y: 60, w: 170, jenis: 'op', rumus: ['t = clamp(p^0,25 · IoU^0,75, 0,01)'], teks: 'Target lunak untuk positif. Kotak bagus + skor tinggi → target mendekati 1; kotak meleset → target kecil sehingga model tidak dipaksa yakin pada kotak buruk.', kode: 't = torch.clamp(prob[pos].pow(alpha) * pos_ious.pow(1 - alpha), 0.01).detach()' },
    { id: 'w', label: 'bobot w⁺, w⁻', sub: 'negatif: p² (γ = 2)', x: 670, y: 60, w: 150, jenis: 'op', rumus: ['positif: w⁺ = t, w⁻ = 1 − t', 'negatif: w⁺ = 0, w⁻ = p²'], teks: 'Negatif yang sudah berskor rendah hampir tidak menyumbang loss (focal).', kode: 'neg_weights = prob ** gamma\npos_weights[pos] = t; neg_weights[pos] = 1 - t' },
    { id: 'ce', label: 'L_ce', sub: '÷ num_boxes', x: 840, y: 60, w: 90, jenis: 'latih', keluar: 'loss_ce', rumus: ['Σ [w⁻·x − logσ(x)·(w⁺ + w⁻)] / N'], teks: 'Bentuk stabil dari −w⁺·log p − w⁻·log(1 − p).', kode: 'loss_ce = (neg_weights * x - F.logsigmoid(x) * (pos_weights + neg_weights)).sum() / num_boxes' },
    { id: 'l1', label: '|b − b̂|₁', sub: 'cx, cy, w, h', x: 330, y: 260, w: 140, jenis: 'op', keluar: 'loss_bbox', rumus: ['L_bbox = Σ |b − b̂|₁ / N'], teks: 'Selisih absolut koordinat ternormalisasi (0–1).', kode: 'loss_bbox = F.l1_loss(src_boxes, target_boxes, reduction="none")' },
    { id: 'gi', label: '1 − GIoU', x: 330, y: 330, w: 140, h: 50, jenis: 'op', keluar: 'loss_giou', rumus: ['GIoU = IoU − |C \\ (A ∪ B)| / |C|'], teks: 'C = kotak terkecil yang memuat A dan B. Penalti ruang kosong di C memberi arah gradien walau IoU = 0.', kode: 'loss_giou = 1 - torch.diag(generalized_box_iou(xyxy(src_boxes), xyxy(target_boxes)))' },
    { id: 'nwd', label: '+ NWD (sawit)', sub: 'crown kecil', x: 520, y: 290, w: 150, jenis: 'sawit', rumus: ['NWD = exp(−W₂(N_a, N_b) / C)'], teks: 'Modifikasi KriteriaSawit: Wasserstein antar-Gaussian kotak, lebih halus dari IoU untuk objek 10–20 px.', kode: 'loss_nwd = (1 - nwd(src_boxes, target_boxes)).sum() / num_boxes' },
    { id: 'kali', label: '× weight_dict', sub: 'ce 1 · bbox 5 · giou 2', x: 960, y: 190, w: 150, jenis: 'op', rumus: ['L_set = 1·L_ce + 5·L_bbox + 2·L_giou'], teks: 'Bobot dari TrainConfig (cls_loss_coef, bbox_loss_coef, giou_loss_coef).', kode: 'weight_dict = {"loss_ce": 1, "loss_bbox": 5, "loss_giou": 2}' },
    { id: 'jml', label: 'Σ 5 set', sub: 'final + _0.._2 + _enc', x: 1130, y: 190, w: 120, jenis: 'latih', keluar: 'loss total', rumus: ['L = L_final + L_0 + L_1 + L_2 + L_enc'], teks: 'Setiap layer decoder dan proposal encoder diawasi langsung.', kode: 'for i, aux in enumerate(outputs["aux_outputs"]):\n    l_dict = {k + f"_{i}": v for k, v in self.get_loss(...).items()}' },
  ],
  sisi: [['pair', 'p'], ['pair', 'iou'], ['p', 't'], ['iou', 't'], ['t', 'w'], ['p', 'w', 'negatif', 'atas'], ['w', 'ce'], ['pair', 'l1'], ['pair', 'gi'], ['l1', 'kali'], ['gi', 'kali'], ['nwd', 'kali'], ['ce', 'kali'], ['kali', 'jml']],
  urutan: ['pair', 'p', 'iou', 't', 'w', 'ce', 'l1', 'gi', 'nwd', 'kali', 'jml'],
};

export const GRAF: Record<string, Graf> = Object.fromEntries([UTAMA, EMBED, VIT, BLOK, PROJ, DUA, DEC, LAPIS, DEFORM, HEADS, LATIH, LOSS].map((g) => [g.id, g]));
