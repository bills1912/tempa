/** Kursus RF-DETR — helper bersama & potongan kode yang dibedah (disederhanakan dari rfdetr 1.13.2, lisensi Apache-2.0). */
import type { Langkah } from './tipe.ts';

/** Kuis dengan posisi jawaban benar diacak deterministik dari teks soal. */
export function kuis(pertanyaan: string, opsi: string[], jawaban: number, penjelasan: string, kode?: string): Langkah {
  const o = [...opsi];
  let h = 7;
  for (const c of pertanyaan) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  const ke = h % o.length;
  [o[jawaban], o[ke]] = [o[ke], o[jawaban]];
  return { jenis: 'kuis', pertanyaan, opsi: o, jawaban: ke, penjelasan, ...(kode ? { kode } : {}) };
}

export const SUMBER = 'Disederhanakan dari source rfdetr 1.13.2 (Apache-2.0)';

export const KODE_PATCH = `def forward(self, pixel_values):
    batch_size, _, height, width = pixel_values.shape
    embeddings = self.patch_embeddings(pixel_values)
    cls_tokens = self.cls_token.expand(batch_size, -1, -1)
    embeddings = torch.cat((cls_tokens, embeddings), dim=1)
    embeddings = embeddings + self.interpolate_pos_encoding(embeddings, height, width)
    if self.config.num_windows > 1:
        n = self.config.num_windows
        h = height // self.config.patch_size
        w = width // self.config.patch_size
        cls = embeddings[:, :1]
        piksel = embeddings[:, 1:].view(batch_size, h, w, -1)
        piksel = piksel.reshape(batch_size * n, h // n, n, w // n, -1)
        piksel = piksel.permute(0, 2, 1, 3, 4)
        piksel = piksel.reshape(batch_size * n**2, (h // n) * (w // n), -1)
        embeddings = torch.cat((cls.repeat(n**2, 1, 1), piksel), dim=1)
    return embeddings`;

export const KODE_PROPOSAL = `def gen_encoder_output_proposals(memory, spatial_shapes):
    proposals = []
    for lvl, (height, width) in enumerate(spatial_shapes):
        grid_y, grid_x = torch.meshgrid(torch.arange(height), torch.arange(width), indexing="ij")
        grid = torch.cat([grid_x.unsqueeze(-1), grid_y.unsqueeze(-1)], -1)
        proposals_grid = (grid.unsqueeze(0) + 0.5) / torch.tensor([width, height])
        wh = torch.ones_like(proposals_grid) * 0.05 * (2.0 ** lvl)
        proposals.append(torch.cat((proposals_grid, wh), -1).reshape(memory.shape[0], -1, 4))
    return memory, torch.cat(proposals, 1)

for g in range(group_detr):
    tgt = self.enc_output_norm[g](self.enc_output[g](output_memory))
    enc_class = self.enc_out_class_embed[g](tgt)
    topk = torch.topk(enc_class.max(-1)[0], num_queries, dim=1)[1]
    tgt_k = torch.gather(tgt, 1, topk.unsqueeze(-1).repeat(1, 1, d_model))
    prop_k = torch.gather(output_proposals, 1, topk.unsqueeze(-1).repeat(1, 1, 4))
    delta = self.enc_out_bbox_embed[g](tgt_k)
    cxcy = delta[..., :2] * prop_k[..., 2:] + prop_k[..., :2]
    wh = delta[..., 2:].exp() * prop_k[..., 2:]
    refpoint_g = torch.cat([cxcy, wh], -1).detach()`;

export const KODE_HEAD = `def forward(self, samples):
    features, poss, _ = self.backbone(samples)
    srcs, masks = zip(*[f.decompose() for f in features])
    if self.training:
        refpoint = self.refpoint_embed.weight
        query_feat = self.query_feat.weight
    else:
        refpoint = self.refpoint_embed.weight[: self.num_queries]
        query_feat = self.query_feat.weight[: self.num_queries]
    hs, ref_unsigmoid, hs_enc, ref_enc = self.transformer(srcs, masks, poss, refpoint, query_feat)[:4]
    delta = self.bbox_embed(hs)
    cxcy = delta[..., :2] * ref_unsigmoid[..., 2:] + ref_unsigmoid[..., :2]
    wh = delta[..., 2:].exp() * ref_unsigmoid[..., 2:]
    outputs_coord = torch.concat([cxcy, wh], dim=-1)
    outputs_class = self.class_embed(hs)
    out = {"pred_logits": outputs_class[-1], "pred_boxes": outputs_coord[-1]}
    out["aux_outputs"] = self._set_aux_loss(outputs_class, outputs_coord)
    out["enc_outputs"] = {"pred_logits": cls_enc, "pred_boxes": ref_enc}
    return out`;

export const KODE_MATCHER = `def _compute_compact_detection_cost_matrix(self, outputs, targets):
    target_logits = torch.gather(outputs["pred_logits"], 2, target_ids)
    prob = target_logits.sigmoid()
    neg = (1 - self.focal_alpha) * prob**2 * -(1 - prob + 1e-8).log()
    pos = self.focal_alpha * (1 - prob)**2 * -(prob + 1e-8).log()
    class_cost = pos - neg
    bbox_cost = torch.cdist(outputs["pred_boxes"], target_boxes, p=1)
    giou_cost = -generalized_box_iou(box_cxcywh_to_xyxy(outputs["pred_boxes"]),
                                     box_cxcywh_to_xyxy(target_boxes))
    C = self.cost_bbox * bbox_cost + self.cost_class * class_cost + self.cost_giou * giou_cost
    return C

indices = linear_sum_assignment(C_per_gambar_per_grup)`;

export const KODE_IABCE = `def loss_labels(self, outputs, targets, indices, num_boxes):
    src_logits = outputs["pred_logits"]
    idx = self._get_src_permutation_idx(indices)
    target_classes_o = torch.cat([t["labels"][J] for t, (_, J) in zip(targets, indices)])
    target_boxes = torch.cat([t["boxes"][i] for t, (_, i) in zip(targets, indices)])
    alpha, gamma = self.focal_alpha, 2
    src_boxes = outputs["pred_boxes"][idx]
    pos_ious, _ = elementwise_box_iou(cxcywh_to_xyxy(src_boxes.detach()), cxcywh_to_xyxy(target_boxes))
    prob = src_logits.sigmoid()
    pos_weights = torch.zeros_like(src_logits)
    neg_weights = prob ** gamma
    pos_ind = (*idx, target_classes_o)
    t = (prob[pos_ind].pow(alpha) * pos_ious.pow(1 - alpha)).clamp(0.01).detach()
    pos_weights[pos_ind] = t
    neg_weights[pos_ind] = 1 - t
    loss_ce = neg_weights * src_logits - F.logsigmoid(src_logits) * (pos_weights + neg_weights)
    return {"loss_ce": loss_ce.sum() / num_boxes}`;

export const KODE_LAMA = `def _patched_module_init(self, *args, **kwargs):
    _orig_module_init(self, *args, **kwargs)
    self.criterion.matcher.cost_class = 1.0
    self.criterion.matcher.cost_bbox = 5.5
    self.criterion.matcher.cost_giou = 2.5
    self.criterion.loss_boxes = types.MethodType(ptciou_loss_boxes, self.criterion)
    self.criterion.focal_gamma = 2.0
    self.criterion.weight_dict['loss_ce'] = 1.5
    self.criterion.weight_dict['loss_bbox'] = 5.5
    self.criterion.weight_dict['loss_giou'] = 2.5

class PalmFruitCrownDetector(RFDETRLarge):
    def get_model_confg(self, **kwargs):
        config = super().get_model_confg(**kwargs)
        config.resolution = 896
        config.num_queries = 400
        return config`;

export const KODE_PASANG = `def _init_sawit(self, *args, **kwargs):
    RFDETRModelModule._asli_init_sawit(self, *args, **kwargs)
    lw = self.model
    pasang_kepala(lw, KONFIG)
    kr = self.criterion
    kr.__class__ = KriteriaSawit
    object.__setattr__(kr, "kepala_ref", getattr(lw, "kepala_tugas", None))
    m = kr.matcher
    m.__class__ = MatcherSawit
    m.biaya_nwd, m.c_nwd = KONFIG["biaya_matcher"]["cost_nwd"], KONFIG["c_nwd"]
    jumlah_aux = len(lw.transformer.decoder.layers) - 1
    for kunci in ("loss_ce", "loss_bbox", "loss_giou", "loss_nwd"):
        _lengkapi_bobot(kr, kunci, KONFIG["bobot_loss"][kunci], jumlah_aux)
    kr.losses = kr.losses + ["heatmap"]

RFDETRModelModule.__init__ = _init_sawit`;

export const KODE_KEPALA = `class KepalaTugas(nn.Module):
    def __init__(self, cfg, d=256):
        super().__init__()
        self.kepala = nn.ModuleDict()
        self.log_vars = nn.ParameterDict()
        for nama, c in cfg.items():
            keluar = c["kelas"] - 1 if c["ordinal"] else c["kelas"]
            self.kepala[nama] = nn.Sequential(nn.Linear(d + 2, d), nn.GELU(), nn.Linear(d, keluar))
            self.log_vars[nama] = nn.Parameter(torch.zeros(()))

    def forward(self, hs, kotak):
        luas = torch.log(kotak[..., 2] * kotak[..., 3]).unsqueeze(-1)
        rasio = torch.log(kotak[..., 2] / kotak[..., 3]).unsqueeze(-1)
        x = torch.cat([hs, luas, rasio], -1)
        return {f"pred_{n}": self.kepala[n](x) for n in self.kepala}

def _kait_lwdetr(modul, masukan, keluaran):
    hs = modul.transformer._hs_sawit
    keluaran.update(modul.kepala_tugas(hs[-1], keluaran["pred_boxes"]))
    for i, aux in enumerate(keluaran["aux_outputs"]):
        aux.update(modul.kepala_tugas(hs[i], aux["pred_boxes"]))
    return keluaran

y = torch.cat([t["atr_kesehatan"][j] for t, (_, j) in zip(targets, indices)])
ada = y >= 0
lt = F.cross_entropy(logit[idx][ada], y[ada])
loss = 0.5 * torch.exp(-s) * lt + 0.5 * s`;
