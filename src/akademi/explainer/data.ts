/** Metadata setiap kolom explainer: bentuk tensor (mini & asli), lokasi kode, potongan fungsi, penjelasan. */

export type InfoKolom = {
  id: string;
  judul: string;
  sub: string;
  mini: string;
  asli: string;
  berkas: string;
  fungsi: string;
  kode: string;
  teks: string;
};

export const KOLOM: InfoKolom[] = [
  {
    id: 'input', judul: 'Input', sub: 'citra RGB', mini: '1×3×256×256', asli: 'B×3×704×704',
    berkas: 'datasets/transforms.py · detr.py', fungsi: 'Normalize(mean, std) → NestedTensor',
    kode: `x = (img / 255 - mean) / std\nsamples = nested_tensor_from_tensor_list(x)`,
    teks: 'Tile citra dipecah menjadi tiga kanal warna. Model asli menormalisasi dengan mean/std ImageNet dan bekerja di 704 px.',
  },
  {
    id: 'patch', judul: 'Patch embed', sub: 'Conv 16×16 / 16', mini: '1×8×16×16', asli: 'B×384×44×44',
    berkas: 'models/backbone/dinov2_with_windowed_attn.py', fungsi: 'WindowedDinov2WithRegistersEmbeddings.forward',
    kode: `embeddings = self.patch_embeddings(pixel_values)\nembeddings = embeddings + self.interpolate_pos_encoding(...)\n# dibagi 2×2 window di dimensi batch`,
    teks: 'Setiap patch 16×16×3 = 768 angka dikalikan kernel lalu dijumlah menjadi satu nilai per kanal. Di sini 8 kanal dengan kernel yang bisa dibaca (kehijauan, tepi, pusat-cincin); model asli punya 384 kanal hasil pretraining DINOv2.',
  },
  {
    id: 'b3', judul: 'Blok 3', sub: 'blok 0–2 window', mini: '1×8×16×16', asli: 'B×384×44×44',
    berkas: 'models/backbone/dinov2_with_windowed_attn.py', fungsi: 'Dinov2WithRegistersLayer (blok 0–2: windowed)',
    kode: `attn = softmax(q @ k.T / sqrt(d))  # hanya di dalam window\nx = x + attn @ v\nx = x + mlp(norm(x))`,
    teks: 'Tiga blok pertama hanya melihat window sendiri (8×8 token di sini, 22×22 di model asli). Fitur di sini masih sangat lokal. Ini tap pertama [[out_feature_indexes]].',
  },
  {
    id: 'b6', judul: 'Blok 6', sub: 'blok 3 global', mini: '1×8×16×16', asli: 'B×384×44×44',
    berkas: 'models/backbone/dinov2_with_windowed_attn.py', fungsi: 'blok 3 global, blok 4–5 windowed',
    kode: `if i in window_block_indexes:\n    x = window_partition(x)  # B·4 × 484 × C\nelse:\n    x = window_unpartition(x)  # B × 1936 × C`,
    teks: 'Blok indeks 3 memakai attention global: token di satu window bisa melihat window lain. Pola tanam mulai "tersambung".',
  },
  {
    id: 'b9', judul: 'Blok 9', sub: 'blok 6 global', mini: '1×8×16×16', asli: 'B×384×44×44',
    berkas: 'models/backbone/dinov2_with_windowed_attn.py', fungsi: 'blok 6 global, blok 7–8 windowed',
    kode: `hidden_states = layer_module(hidden_states)\nif stage in out_features:\n    feature_maps.append(reshape(hidden_states))`,
    teks: 'Semakin dalam, token crown makin mirip satu sama lain dan makin berbeda dari tanah, karena attention mencampur token yang serupa.',
  },
  {
    id: 'b12', judul: 'Blok 12', sub: 'blok 9 global', mini: '1×8×16×16', asli: 'B×384×44×44',
    berkas: 'models/backbone/dinov2_with_windowed_attn.py', fungsi: 'blok 9 global, blok 10–11 windowed',
    kode: `features = [f3, f6, f9, f12]  # 4 × B×384×44×44`,
    teks: 'Tap terakhir. Fitur paling semantik: "ini crown" vs "ini latar", dengan detail lokal yang mulai halus.',
  },
  {
    id: 'proj', judul: 'Projector', sub: 'concat → C2f → LN', mini: '1×4×16×16', asli: 'B×256×44×44',
    berkas: 'models/backbone/projector.py', fungsi: 'MultiScaleProjector.forward',
    kode: `x = torch.cat(features, dim=1)  # 4·384 = 1536 kanal\nx = self.c2f(x)                 # → 256 kanal, SiLU di dalam\nx = self.layer_norm(x)`,
    teks: 'Keempat tap digabung (di sini 4×8 = 32 kanal) lalu dipadatkan oleh konvolusi 1×1 + SiLU. Hasilnya peta P4 stride 16 yang menjadi memory transformer.',
  },
  {
    id: 'enc', judul: 'Encoder', sub: 'skor tiap proposal', mini: '1×256 token', asli: 'B×1936 token',
    berkas: 'models/transformer.py', fungsi: 'gen_encoder_output_proposals · enc_out_class_embed',
    kode: `output_memory, proposals = gen_encoder_output_proposals(memory, shapes)\ntgt = enc_output_norm(enc_output(output_memory))\nenc_class = enc_out_class_embed(tgt)  # skor tiap token`,
    teks: 'Setiap token menjadi proposal: anchor di pusat sel (ukuran awal 5% gambar) dengan satu skor "ada pohon". Terang = skor tinggi.',
  },
  {
    id: 'topk', judul: 'Top-K query', sub: 'K proposal terbaik', mini: 'K×4', asli: 'B×(300·13)×4',
    berkas: 'models/transformer.py', fungsi: 'select_top_rows → refpoint_embed',
    kode: `topk = torch.topk(enc_class.max(-1)[0], num_queries, dim=1)[1]\nref = gather(enc_coord, topk)  # reference box decoder\nref = ref.detach()`,
    teks: 'Hanya K proposal berskor tertinggi yang menjadi query. Banyak yang menumpuk di crown yang sama; decoder yang akan merapikannya.',
  },
  {
    id: 'dec', judul: 'Decoder × 4', sub: 'self-attn + deformable', mini: '4×K×D', asli: '4×B×Q·G×256',
    berkas: 'models/transformer.py · ops/modules/ms_deform_attn.py', fungsi: 'TransformerDecoderLayer, MSDeformAttn',
    kode: `tgt = tgt + self_attn(tgt)               # query saling bicara\nloc = ref_xy + off / n_points * ref_wh * 0.5\ntgt = tgt + deform_attn(tgt, loc, memory) # ambil fitur di titik\nbox = reparam(bbox_embed(tgt), ref)      # ref sama di 4 layer`,
    teks: 'Empat layer: query yang menumpuk di pohon yang sama ditekan oleh self-attention, setiap query mengambil sampel di 8 titik yang offset-nya berasal dari embedding query, lalu bbox_embed memprediksi kotak relatif terhadap reference top-K yang TETAP (lite_refpoint_refine).',
  },
  {
    id: 'out', judul: 'Output', sub: 'PostProcess', mini: 'N×(skor, kotak)', asli: 'B×num_select',
    berkas: 'models/postprocess.py', fungsi: 'PostProcess._select_topk, _gather_and_scale_boxes',
    kode: `prob = out_logits.sigmoid()\nscores, idx = prob.flatten(1).topk(num_select)\nboxes = box_cxcywh_to_xyxy(boxes) * [W, H, W, H]`,
    teks: 'Skor sigmoid layer terakhir, disaring threshold. Tanpa NMS: duplikat sudah dibereskan decoder.',
  },
];
