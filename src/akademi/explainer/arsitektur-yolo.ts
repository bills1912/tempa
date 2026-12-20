/**
 * Graf arsitektur YOLO26-L (ultralytics 8.4.250, cfg/models/26/yolo26.yaml skala l, nc = 1, imgsz 640).
 * Jumlah parameter dan bentuk tensor diambil dari DetectionModel asli lewat forward hook.
 */
import type { Graf, Simpul, Sisi } from './arsitektur-data';

const W = 112;
type Lapis = { i: number; jenis: string; arg: string; param: number; keluar: string; x: number; y: number; dari?: string; rinci?: string; teks: string; kode: string; label?: string };
const LAPIS: Lapis[] = [
  { i: 0, jenis: 'Conv', arg: '3→64 k3 s2', param: 1856, keluar: '64×320×320 (P1/2)', x: 140, y: 50, teks: 'Conv 3×3 stride 2 + BatchNorm + SiLU. Resolusi langsung dibagi dua.', kode: 'self.act(self.bn(self.conv(x)))' },
  { i: 1, jenis: 'Conv', arg: '64→128 k3 s2', param: 73984, keluar: '128×160×160 (P2/4)', x: 265, y: 50, teks: 'Downsample kedua. Setiap sel kini mewakili 4×4 piksel.', kode: 'self.act(self.bn(self.conv(x)))' },
  { i: 2, jenis: 'C3k2', arg: '→256 ×2 · e 0,25', param: 173824, keluar: '256×160×160', x: 390, y: 50, rinci: 'y-c3k2', teks: 'Blok C3k2 pertama. Di skala l/x, ultralytics memaksa c3k=True, jadi blok dalamnya C3k.', kode: 'y = list(self.cv1(x).chunk(2, 1))\ny.extend(m(y[-1]) for m in self.m)\nreturn self.cv2(torch.cat(y, 1))' },
  { i: 3, jenis: 'Conv', arg: '256→256 k3 s2', param: 590336, keluar: '256×80×80 (P3/8)', x: 515, y: 50, teks: 'Masuk level P3 (stride 8). Crown sawit 30–60 px ≈ 4–8 sel di sini.', kode: 'self.act(self.bn(self.conv(x)))' },
  { i: 4, jenis: 'C3k2', arg: '→512 ×2 · e 0,25', param: 691712, keluar: '512×80×80', x: 640, y: 50, rinci: 'y-c3k2', teks: 'Fitur P3 backbone. Disalurkan ke neck lewat Concat lapis 15.', kode: 'return self.cv2(torch.cat(y, 1))' },
  { i: 5, jenis: 'Conv', arg: '512→512 k3 s2', param: 2360320, keluar: '512×40×40 (P4/16)', x: 765, y: 50, teks: 'Level P4 (stride 16). Kanal dibatasi max_channels = 512 di skala l.', kode: 'self.act(self.bn(self.conv(x)))' },
  { i: 6, jenis: 'C3k2', arg: '→512 ×2 · c3k', param: 2234368, keluar: '512×40×40', x: 890, y: 50, rinci: 'y-c3k2', teks: 'Fitur P4 backbone. Disalurkan ke neck lewat Concat lapis 12.', kode: 'return self.cv2(torch.cat(y, 1))' },
  { i: 7, jenis: 'Conv', arg: '512→512 k3 s2', param: 2360320, keluar: '512×20×20 (P5/32)', x: 1015, y: 50, teks: 'Level P5 (stride 32). Satu sel = 32×32 piksel.', kode: 'self.act(self.bn(self.conv(x)))' },
  { i: 8, jenis: 'C3k2', arg: '→512 ×2 · c3k', param: 2234368, keluar: '512×20×20', x: 1140, y: 50, rinci: 'y-c3k2', teks: 'Fitur P5 paling semantik.', kode: 'return self.cv2(torch.cat(y, 1))' },
  { i: 9, jenis: 'SPPF', arg: 'k5 ×3 · shortcut', param: 656896, keluar: '512×20×20', x: 1265, y: 50, rinci: 'y-sppf', teks: 'Spatial Pyramid Pooling Fast: max-pool 5×5 diulang 3 kali lalu digabung, memperluas receptive field tanpa parameter tambahan.', kode: 'y = [self.cv1(x)]\nfor _ in range(3): y.append(self.m(y[-1]))\nreturn self.cv2(torch.cat(y, 1)) + x' },
  { i: 10, jenis: 'C2PSA', arg: '512 · 2 PSABlock', param: 1455616, keluar: '512×20×20', x: 1265, y: 170, rinci: 'y-c2psa', teks: 'Satu-satunya self-attention global di backbone: 400 token P5 saling melihat (4 head).', kode: 'a, b = self.cv1(x).split((self.c, self.c), dim=1)\nb = self.m(b)\nreturn self.cv2(torch.cat((a, b), 1))' },
  { i: 11, jenis: 'Upsample', arg: '×2 nearest', param: 0, keluar: '512×40×40', x: 1140, y: 300, teks: 'Top-down: P5 dibesarkan ke ukuran P4.', kode: 'nn.Upsample(None, 2, "nearest")' },
  { i: 12, jenis: 'Concat', arg: '[−1, 6]', param: 0, keluar: '1024×40×40', x: 1015, y: 300, dari: '6', teks: 'Gabung P5 yang dibesarkan dengan P4 backbone (lapis 6).', kode: 'torch.cat(x, 1)' },
  { i: 13, jenis: 'C3k2', arg: '→512 ×2 · c3k', param: 2496512, keluar: '512×40×40', x: 890, y: 300, rinci: 'y-c3k2', teks: 'Fusi P4 top-down.', kode: 'return self.cv2(torch.cat(y, 1))' },
  { i: 14, jenis: 'Upsample', arg: '×2 nearest', param: 0, keluar: '512×80×80', x: 765, y: 300, teks: 'Top-down ke ukuran P3.', kode: 'nn.Upsample(None, 2, "nearest")' },
  { i: 15, jenis: 'Concat', arg: '[−1, 4]', param: 0, keluar: '1024×80×80', x: 640, y: 300, dari: '4', teks: 'Gabung dengan P3 backbone (lapis 4).', kode: 'torch.cat(x, 1)' },
  { i: 16, jenis: 'C3k2', arg: '→256 ×2 · c3k', param: 756736, keluar: '256×80×80 (P3 keluar)', x: 515, y: 300, rinci: 'y-c3k2', teks: 'Keluaran P3/8 untuk objek kecil: crown muda dan sisipan paling banyak dideteksi di sini.', kode: 'return self.cv2(torch.cat(y, 1))' },
  { i: 17, jenis: 'Conv', arg: '256→256 k3 s2', param: 590336, keluar: '256×40×40', x: 640, y: 440, teks: 'Bottom-up (PAN): P3 diturunkan lagi ke P4.', kode: 'self.act(self.bn(self.conv(x)))' },
  { i: 18, jenis: 'Concat', arg: '[−1, 13]', param: 0, keluar: '768×40×40', x: 765, y: 440, dari: '13', teks: 'Gabung dengan P4 top-down (lapis 13).', kode: 'torch.cat(x, 1)' },
  { i: 19, jenis: 'C3k2', arg: '→512 ×2 · c3k', param: 2365440, keluar: '512×40×40 (P4 keluar)', x: 890, y: 440, rinci: 'y-c3k2', teks: 'Keluaran P4/16 untuk crown dewasa ukuran sedang.', kode: 'return self.cv2(torch.cat(y, 1))' },
  { i: 20, jenis: 'Conv', arg: '512→512 k3 s2', param: 2360320, keluar: '512×20×20', x: 1015, y: 440, teks: 'Bottom-up ke P5.', kode: 'self.act(self.bn(self.conv(x)))' },
  { i: 21, jenis: 'Concat', arg: '[−1, 10]', param: 0, keluar: '1024×20×20', x: 1140, y: 440, dari: '10', teks: 'Gabung dengan keluaran C2PSA (lapis 10).', kode: 'torch.cat(x, 1)' },
  { i: 22, jenis: 'C3k2', arg: '→512 ×1 · attn', param: 1974784, keluar: '512×20×20 (P5 keluar)', x: 1265, y: 440, rinci: 'y-c3k2a', teks: 'Keluaran P5/32. Versi C3k2 dengan attention (Bottleneck + PSABlock), argumen [1024, True, 0.5, True].', kode: 'self.m = nn.ModuleList(nn.Sequential(Bottleneck(...), PSABlock(self.c, attn_ratio=0.5, num_heads=max(self.c // 64, 1))))' },
];

const warna = (j: string): Simpul['jenis'] => (j === 'Conv' || j === 'C3k2' || j === 'SPPF' || j === 'C2PSA' ? 'modul' : 'op');
const simpulLapis: Simpul[] = LAPIS.map((l) => ({
  id: `l${l.i}`, label: `${l.i} · ${l.jenis}`, sub: l.arg, x: l.x, y: l.y, w: W, jenis: warna(l.jenis), path: `model.model.${l.i}`, kelas: l.jenis, param: l.param, keluar: `B×${l.keluar}`, rinci: l.rinci, teks: l.teks, kode: l.kode,
}));

const UTAMA: Graf = {
  id: 'y-utama', judul: 'YOLO26-L (DetectionModel)', sub: '26.177.886 parameter · nc 1 · imgsz 640 · end2end (tanpa NMS) · reg_max 1 (tanpa DFL)', lebar: 1500, tinggi: 960,
  kelompok: [
    { label: 'backbone (lapis 0–10)', x: 130, y: 25, w: 1265, h: 235 },
    { label: 'neck FPN ↑ + PAN ↓ (lapis 11–22)', x: 500, y: 275, w: 895, h: 245 },
    { label: 'head (lapis 23)', x: 500, y: 540, w: 990, h: 120 },
    { label: 'khusus training · E2ELoss (utils/loss.py)', x: 10, y: 690, w: 1480, h: 250, jenis: 'latih' },
  ],
  simpul: [
    { id: 'input', label: 'Input', sub: 'letterbox 640', x: 10, y: 50, w: 110, jenis: 'data', keluar: 'B×3×640×640', teks: 'Citra di-letterbox ke 640, dibagi 255 (tanpa mean/std).', kode: 'im = LetterBox(640)(image=img)\nim = torch.from_numpy(im).permute(2, 0, 1)[None] / 255' },
    ...simpulLapis,
    { id: 'det', label: '23 · Detect', sub: 'one2many (cv2, cv3) + one2one (one2one_cv2, one2one_cv3) · 3 skala', x: 515, y: 570, w: 640, h: 70, jenis: 'modul', path: 'model.model.23', kelas: 'Detect', param: 2800158, masuk: 'P3 256×80², P4 512×40², P5 512×20²', keluar: 'one2one: boxes B×4×8400, scores B×1×8400', latih: 'one2many + one2one (fitur di-detach)', rinci: 'y-detect', teks: 'Dua head kembar. one2many (dilatih dengan banyak positif per objek) hanya dipakai saat training untuk sinyal gradien yang kaya; one2one (satu positif per objek) dipakai saat inferensi sehingga tidak butuh NMS. Kotak = 4 jarak (l, t, r, b) langsung, tanpa DFL.', kode: 'preds = self.forward_head(x, **self.one2many)\none2one = self.forward_head([xi.detach() for xi in x], **self.one2one)\ny = self._inference(preds["one2one" if self.end2end else "one2many"])' },
    { id: 'post', label: 'top-k (max_det)', sub: 'tanpa NMS', x: 1180, y: 570, w: 140, h: 70, jenis: 'op', masuk: 'B×8400×5', keluar: 'B×300×6 [x1 y1 x2 y2 skor kelas]', teks: 'Karena one2one hanya memberi satu kandidat kuat per objek, cukup ambil top-k skor. Inilah YOLO26 "end-to-end". Di ultralytics 8.4.250 jalur ini dipilih dengan predict(nms=False) (AutoBackend end2end = nms is False); tanpa argumen itu predict memakai head one2many + NMS dan fuse() membuang head yang tidak dipakai.', kode: 'scores, conf, idx = self.get_topk_index(scores, self.max_det)\nreturn torch.cat([self._gather(boxes, idx), scores, conf], dim=-1)' },
    { id: 'keluar', label: 'Output', sub: 'kotak + skor', x: 1350, y: 570, w: 120, h: 70, jenis: 'data', keluar: 'B×300×6', teks: 'Filter skor ≥ conf di sisi pengguna.' },
    { id: 'o2m', label: 'head one2many', sub: 'cv2 · cv3', x: 40, y: 750, w: 150, jenis: 'latih', keluar: 'boxes, scores B×·×8400', teks: '1.400.079 parameter (sudah dihitung di Detect). Cabang one-to-many: gradiennya mengalir ke backbone & neck.', kode: 'preds = self.forward_head(x, **self.one2many)' },
    { id: 'o2o', label: 'head one2one', sub: 'fitur .detach()', x: 40, y: 850, w: 150, jenis: 'latih', teks: '1.400.079 parameter (sudah dihitung di Detect). Cabang one-to-one menerima fitur yang di-detach: lossnya hanya melatih head ini, tidak mengganggu backbone.', kode: 'x_detach = [xi.detach() for xi in x] if self.training else x' },
    { id: 'tal1', label: 'TAL topk 10', sub: 'α 0,5 · β 6 · STAL', x: 240, y: 750, w: 150, jenis: 'latih', rinci: 'y-tal', teks: 'TaskAlignedAssigner untuk one2many: 10 anchor terbaik per objek jadi positif.', rumus: ['t = s^0,5 · IoU^6'], kode: 'TaskAlignedAssigner(topk=10, num_classes=nc, alpha=0.5, beta=6.0, stride=stride)' },
    { id: 'tal2', label: 'TAL topk 7 → 1', sub: 'one-to-one', x: 240, y: 850, w: 150, jenis: 'latih', rinci: 'y-tal', teks: 'Untuk one2one: kandidat top-7 lalu disaring top-1 (topk2 = 1) → tepat satu positif per objek.', kode: 'TaskAlignedAssigner(topk=7, topk2=1, alpha=0.5, beta=6.0)' },
    { id: 'lbox', label: 'box · CIoU', sub: '× 7,5', x: 450, y: 720, w: 140, jenis: 'latih', rinci: 'y-loss', teks: 'Loss tumpang-tindih kotak positif, diboboti skor target.', rumus: ['L_box = Σ (1 − CIoU)·w / Σt'], kode: 'loss_iou = ((1.0 - iou) * weight).sum() / target_scores_sum' },
    { id: 'lcls', label: 'cls · BCE', sub: '× 0,5', x: 450, y: 800, w: 140, jenis: 'latih', rinci: 'y-loss', teks: 'BCE terhadap target lunak hasil TAL (bukan 0/1).', rumus: ['L_cls = Σ BCE(ŝ, t) / Σt'], kode: 'loss[1] = self.bce(pred_scores, target_scores).sum() / target_scores_sum' },
    { id: 'll1', label: 'jarak · L1', sub: '× 1,5 (ganti DFL)', x: 450, y: 880, w: 140, jenis: 'latih', rinci: 'y-loss', teks: 'Karena reg_max = 1, DFL diganti L1 pada jarak l, t, r, b ternormalisasi ukuran citra.', rumus: ['L_l1 = Σ |ltrb − ltrb̂|/imgsz · w / Σt'], kode: 'dist = F.l1_loss(pred_dist, target_ltrb, reduction="none").mean(-1, keepdim=True)' },
    { id: 'm2m', label: 'loss one2many', x: 660, y: 760, w: 140, jenis: 'latih', teks: '7,5·box + 0,5·cls + 1,5·l1 untuk cabang one2many.', kode: 'loss_one2many = self.one2many.loss(one2many, batch)' },
    { id: 'm2o', label: 'loss one2one', x: 660, y: 860, w: 140, jenis: 'latih', teks: 'Rumus sama, assigner berbeda.', kode: 'loss_one2one = self.one2one.loss(one2one, batch)' },
    { id: 'e2e', label: 'E2ELoss', sub: 'w_o2m 0,8 → 0,1', x: 870, y: 805, w: 160, jenis: 'latih', rinci: 'y-loss', teks: 'Bobot one2many turun linear sepanjang epoch (ProgLoss): awalnya model belajar dari banyak positif, di akhir fokus ke one2one yang dipakai saat inferensi.', rumus: ['w_o2m(e) = max(1 − e/(E−1), 0)·(0,8 − 0,1) + 0,1', 'w_o2o = 1 − w_o2m', 'L = w_o2m·L_o2m + w_o2o·L_o2o'], kode: 'return loss_one2many[0] * self.o2m + loss_one2one[0] * self.o2o' },
    { id: 'opt', label: 'MuSGD / AdamW', sub: 'optimizer="auto"', x: 1090, y: 805, w: 160, jenis: 'op', teks: 'Mode auto: MuSGD (lr 0,01, momentum 0,9) bila iterasi > 10.000, selain itu AdamW dengan lr hasil fit. MuSGD menggabungkan update Muon untuk matriks bobot dengan SGD.', kode: 'name, lr, momentum = ("MuSGD", 0.01, 0.9) if iterations > 10000 else ("AdamW", lr_fit, 0.9)' },
    { id: 'mundur', label: 'backward', x: 1300, y: 805, w: 120, jenis: 'op', teks: 'Gradien one2many sampai ke backbone; gradien one2one berhenti di head (detach).', kode: 'self.scaler.scale(self.loss).backward()' },
  ],
  sisi: [
    ['input', 'l0'], ...Array.from({ length: 10 }, (_, i): Sisi => [`l${i}`, `l${i + 1}`]),
    ['l10', 'l11'], ['l11', 'l12'], ['l6', 'l12', 'P4'], ['l12', 'l13'], ['l13', 'l14'], ['l14', 'l15'], ['l4', 'l15', 'P3'], ['l15', 'l16'],
    ['l16', 'l17'], ['l17', 'l18'], ['l13', 'l18'], ['l18', 'l19'], ['l19', 'l20'], ['l20', 'l21'], ['l10', 'l21'], ['l21', 'l22'],
    ['l16', 'det', 'P3'], ['l19', 'det', 'P4'], ['l22', 'det', 'P5'], ['det', 'post'], ['post', 'keluar'],
    ['o2m', 'tal1'], ['o2o', 'tal2'], ['tal1', 'lbox'], ['tal1', 'lcls'], ['tal2', 'll1'], ['lbox', 'm2m'], ['lcls', 'm2m'], ['ll1', 'm2o'], ['m2m', 'e2e'], ['m2o', 'e2e'], ['e2e', 'opt'], ['opt', 'mundur'],
  ],
  urutan: ['input', ...LAPIS.map((l) => `l${l.i}`), 'det', 'post', 'keluar', 'o2m', 'o2o', 'tal1', 'tal2', 'lbox', 'lcls', 'll1', 'm2m', 'm2o', 'e2e', 'opt', 'mundur'],
};

const C3K2: Graf = {
  id: 'y-c3k2', judul: 'C3k2', sub: 'contoh lapis 6: c1 = 512, c2 = 512, c = 256, n = 2, c3k = True · 2.234.368 parameter', lebar: 1200, tinggi: 380,
  simpul: [
    { id: 'x', label: 'x', sub: '512×40×40', x: 10, y: 150, w: 110, jenis: 'data', teks: 'Masukan lapis 6.' },
    { id: 'cv1', label: 'cv1', sub: 'Conv 1×1 512→512', x: 150, y: 150, w: 140, jenis: 'modul', param: 263168, teks: 'Proyeksi 1×1 lalu dipecah dua.', kode: 'y = list(self.cv1(x).chunk(2, 1))' },
    { id: 'split', label: 'chunk(2)', sub: '2 × 256', x: 320, y: 150, w: 110, jenis: 'op', teks: 'Satu cabang lolos apa adanya, satu masuk rantai blok.', kode: 'y = list(self.cv1(x).chunk(2, 1))' },
    { id: 'm0', label: 'm.0 · C3k', sub: '256→256', x: 470, y: 50, w: 140, jenis: 'modul', param: 722944, rinci: 'y-c3k', teks: 'Blok C3k pertama (CSP dengan 2 Bottleneck 3×3).', kode: 'y.append(self.m[0](y[-1]))' },
    { id: 'm1', label: 'm.1 · C3k', sub: '256→256', x: 650, y: 50, w: 140, jenis: 'modul', param: 722944, rinci: 'y-c3k', teks: 'Blok C3k kedua.', kode: 'y.append(self.m[1](y[-1]))' },
    { id: 'cat', label: 'concat', sub: '4 × 256 = 1024', x: 650, y: 220, w: 140, jenis: 'op', teks: 'Dua cabang awal + dua keluaran blok.', kode: 'torch.cat(y, 1)' },
    { id: 'cv2', label: 'cv2', sub: 'Conv 1×1 1024→512', x: 840, y: 220, w: 150, jenis: 'modul', param: 525312, keluar: 'B×512×40×40', teks: 'Pemadatan akhir.', kode: 'return self.cv2(torch.cat(y, 1))' },
  ],
  sisi: [['x', 'cv1'], ['cv1', 'split'], ['split', 'm0'], ['m0', 'm1'], ['split', 'cat', 'y0, y1'], ['m0', 'cat'], ['m1', 'cat'], ['cat', 'cv2']],
  urutan: ['x', 'cv1', 'split', 'm0', 'm1', 'cat', 'cv2'],
};

const C3K: Graf = {
  id: 'y-c3k', judul: 'C3k', sub: 'CSP 3 konvolusi, k = 3 · 722.944 parameter (lapis 6)', lebar: 1100, tinggi: 340,
  simpul: [
    { id: 'x', label: 'x', sub: '256 kanal', x: 10, y: 130, w: 100, jenis: 'data', teks: 'Masukan.' },
    { id: 'cv1', label: 'cv1', sub: 'Conv 1×1 256→128', x: 150, y: 50, w: 150, jenis: 'modul', param: 33024, teks: 'Cabang yang diproses.', kode: 'self.m(self.cv1(x))' },
    { id: 'cv2', label: 'cv2', sub: 'Conv 1×1 256→128', x: 150, y: 210, w: 150, jenis: 'modul', param: 33024, teks: 'Cabang pintas (CSP).', kode: 'self.cv2(x)' },
    { id: 'b0', label: 'Bottleneck 0', sub: '3×3 ×2 + shortcut', x: 340, y: 50, w: 150, jenis: 'modul', param: 295424, teks: 'Dua Conv 3×3 128→128 dengan residual.', kode: 'x + self.cv2(self.cv1(x))' },
    { id: 'b1', label: 'Bottleneck 1', sub: '3×3 ×2 + shortcut', x: 530, y: 50, w: 150, jenis: 'modul', param: 295424, teks: 'Receptive field bertambah 4 sel lagi.', kode: 'x + self.cv2(self.cv1(x))' },
    { id: 'cat', label: 'concat', sub: '128 + 128', x: 720, y: 130, w: 110, jenis: 'op', teks: 'Gabung cabang.', kode: 'torch.cat((self.m(self.cv1(x)), self.cv2(x)), 1)' },
    { id: 'cv3', label: 'cv3', sub: 'Conv 1×1 256→256', x: 870, y: 130, w: 150, jenis: 'modul', param: 66048, teks: 'Keluaran C3k.', kode: 'return self.cv3(torch.cat(...))' },
  ],
  sisi: [['x', 'cv1'], ['x', 'cv2'], ['cv1', 'b0'], ['b0', 'b1'], ['b1', 'cat'], ['cv2', 'cat'], ['cat', 'cv3']],
  urutan: ['x', 'cv1', 'cv2', 'b0', 'b1', 'cat', 'cv3'],
};

const SPPF: Graf = {
  id: 'y-sppf', judul: 'SPPF', sub: 'lapis 9 · k = 5, n = 3, shortcut · 656.896 parameter', lebar: 1160, tinggi: 340,
  simpul: [
    { id: 'x', label: 'x', sub: '512×20×20', x: 10, y: 140, w: 110, jenis: 'data', teks: 'Keluaran lapis 8.' },
    { id: 'cv1', label: 'cv1', sub: 'Conv 1×1 512→256 · tanpa aktivasi', x: 150, y: 140, w: 170, jenis: 'modul', param: 131584, teks: 'Di YOLO26 cv1 SPPF memakai Identity (act=False).', kode: 'y = [self.cv1(x)]' },
    { id: 'p1', label: 'MaxPool 5×5', sub: 'RF 5', x: 360, y: 40, w: 130, jenis: 'op', teks: 'Max-pool stride 1 padding 2.', kode: 'y.append(self.m(y[-1]))' },
    { id: 'p2', label: 'MaxPool 5×5', sub: 'RF 9', x: 520, y: 40, w: 130, jenis: 'op', teks: 'Dua pool 5×5 berturut = pool 9×9.', kode: 'y.append(self.m(y[-1]))' },
    { id: 'p3', label: 'MaxPool 5×5', sub: 'RF 13', x: 680, y: 40, w: 130, jenis: 'op', teks: 'Setara pool 13×13 (≈ 416 px di P5).', kode: 'y.append(self.m(y[-1]))' },
    { id: 'cat', label: 'concat', sub: '4 × 256 = 1024', x: 680, y: 200, w: 130, jenis: 'op', teks: 'Piramida pooling.', kode: 'torch.cat(y, 1)' },
    { id: 'cv2', label: 'cv2', sub: 'Conv 1×1 1024→512', x: 850, y: 200, w: 150, jenis: 'modul', param: 525312, teks: 'Padatkan kembali.', kode: 'self.cv2(torch.cat(y, 1))' },
    { id: 'res', label: '+ x', sub: 'shortcut', x: 1030, y: 200, w: 100, jenis: 'op', keluar: 'B×512×20×20', teks: 'Argumen keempat True = residual.', kode: 'return self.cv2(torch.cat(y, 1)) + x' },
  ],
  sisi: [['x', 'cv1'], ['cv1', 'p1'], ['p1', 'p2'], ['p2', 'p3'], ['cv1', 'cat'], ['p1', 'cat'], ['p2', 'cat'], ['p3', 'cat'], ['cat', 'cv2'], ['cv2', 'res'], ['x', 'res', 'shortcut', 'atas']],
  urutan: ['x', 'cv1', 'p1', 'p2', 'p3', 'cat', 'cv2', 'res'],
};

const C2PSA: Graf = {
  id: 'y-c2psa', judul: 'C2PSA', sub: 'lapis 10 · c = 256 · 2 × PSABlock · 4 head, key_dim 32, head_dim 64', lebar: 1240, tinggi: 400,
  simpul: [
    { id: 'x', label: 'x', sub: '512×20×20', x: 10, y: 160, w: 110, jenis: 'data', teks: 'Keluaran SPPF.' },
    { id: 'cv1', label: 'cv1 + split', sub: 'Conv 1×1 512→512 → a, b', x: 150, y: 160, w: 170, jenis: 'modul', param: 263168, teks: 'a lolos, b masuk attention.', kode: 'a, b = self.cv1(x).split((self.c, self.c), dim=1)' },
    { id: 'qkv', label: 'qkv', sub: 'Conv 1×1 256→512', x: 360, y: 40, w: 140, jenis: 'modul', param: 132096, teks: 'q dan k 32 dimensi per head, v 64 dimensi per head: 4·(32+32+64) = 512.', kode: 'q, k, v = qkv.view(B, 4, 128, N).split([32, 32, 64], dim=2)' },
    { id: 'att', label: 'softmax(qᵀk/√32)', sub: '400 × 400 per head', x: 540, y: 40, w: 170, jenis: 'op', teks: 'Attention global atas 20×20 = 400 token. Semua kebun dalam satu tile bisa saling dibandingkan.', rumus: ['A = softmax(qᵀk · 32^−½)'], kode: 'attn = (q.transpose(-2, -1) @ k) * self.scale\nattn = attn.softmax(dim=-1)\nx = (v @ attn.transpose(-2, -1)).view(B, C, H, W)' },
    { id: 'pe', label: 'pe', sub: 'DWConv 3×3 pada v', x: 540, y: 160, w: 170, jenis: 'modul', param: 2816, teks: 'Positional encoding konvolusional: attention sendiri tidak tahu posisi.', kode: 'x = x + self.pe(v.reshape(B, C, H, W))' },
    { id: 'proj', label: 'proj + res', sub: 'Conv 1×1 256→256', x: 750, y: 100, w: 150, jenis: 'modul', param: 66048, teks: 'b = b + Attention(b).', kode: 'x = x + self.attn(x) if self.add else self.attn(x)' },
    { id: 'ffn', label: 'ffn + res', sub: '256→512→256', x: 930, y: 100, w: 140, jenis: 'modul', param: 263680, teks: 'Feed-forward 1×1 dengan residual.', kode: 'x = x + self.ffn(x) if self.add else self.ffn(x)' },
    { id: 'rep', label: '× 2 PSABlock', x: 930, y: 220, w: 140, jenis: 'op', param: 464640, teks: 'Dua blok berturut (464.640 parameter per blok).' },
    { id: 'cv2', label: 'concat a + cv2', sub: 'Conv 1×1 512→512', x: 1090, y: 160, w: 140, jenis: 'modul', param: 263168, keluar: 'B×512×20×20', teks: 'Gabung cabang a dan b yang sudah diperhatikan.', kode: 'return self.cv2(torch.cat((a, b), 1))' },
  ],
  sisi: [['x', 'cv1'], ['cv1', 'qkv', 'b'], ['qkv', 'att'], ['qkv', 'pe', 'v'], ['att', 'proj'], ['pe', 'proj'], ['proj', 'ffn'], ['ffn', 'rep'], ['rep', 'cv2'], ['cv1', 'cv2', 'a', 'atas']],
  urutan: ['x', 'cv1', 'qkv', 'att', 'pe', 'proj', 'ffn', 'rep', 'cv2'],
};

const C3K2A: Graf = {
  id: 'y-c3k2a', judul: 'C3k2 dengan attention', sub: 'lapis 22 · n = 1 · Bottleneck + PSABlock · 1.974.784 parameter', lebar: 1100, tinggi: 340,
  simpul: [
    { id: 'x', label: 'x', sub: '1024×20×20', x: 10, y: 130, w: 110, jenis: 'data', teks: 'Concat lapis 21.' },
    { id: 'cv1', label: 'cv1 + chunk', sub: '1024→512 → 2×256', x: 150, y: 130, w: 160, jenis: 'modul', param: 525312, teks: 'Pecah dua.', kode: 'y = list(self.cv1(x).chunk(2, 1))' },
    { id: 'bn', label: 'Bottleneck', sub: '3×3 ×2', x: 350, y: 40, w: 140, jenis: 'modul', param: 590592, teks: 'Konteks lokal.', kode: 'Bottleneck(self.c, self.c, shortcut)' },
    { id: 'psa', label: 'PSABlock', sub: 'attention global', x: 530, y: 40, w: 140, jenis: 'modul', param: 464640, rinci: 'y-c2psa', teks: 'Attention atas 400 token P5 tepat sebelum head.', kode: 'PSABlock(self.c, attn_ratio=0.5, num_heads=max(self.c // 64, 1))' },
    { id: 'cat', label: 'concat', sub: '3 × 256', x: 710, y: 130, w: 120, jenis: 'op', teks: 'Dua cabang + keluaran blok.', kode: 'torch.cat(y, 1)' },
    { id: 'cv2', label: 'cv2', sub: '768→512', x: 870, y: 130, w: 140, jenis: 'modul', param: 394240, keluar: 'B×512×20×20', teks: 'Keluaran P5.', kode: 'return self.cv2(torch.cat(y, 1))' },
  ],
  sisi: [['x', 'cv1'], ['cv1', 'bn'], ['bn', 'psa'], ['psa', 'cat'], ['cv1', 'cat'], ['cat', 'cv2']],
  urutan: ['x', 'cv1', 'bn', 'psa', 'cat', 'cv2'],
};

const DETECT: Graf = {
  id: 'y-detect', judul: 'Detect (end-to-end)', sub: 'lapis 23 · 2.800.158 parameter · reg_max 1 · nc 1 · stride 8/16/32', lebar: 1260, tinggi: 480,
  kelompok: [
    { label: 'one2many (training)', x: 150, y: 20, w: 520, h: 210, jenis: 'latih' },
    { label: 'one2one (inferensi)', x: 150, y: 245, w: 520, h: 210 },
  ],
  simpul: [
    { id: 'f', label: 'P3, P4, P5', sub: '80² · 40² · 20²', x: 10, y: 200, w: 120, jenis: 'data', teks: '3 level fitur: 6.400 + 1.600 + 400 = 8.400 anchor.' },
    { id: 'cv2', label: 'cv2[i] (kotak)', sub: 'Conv3×3→64 ×2 → Conv1×1 →4', x: 170, y: 60, w: 210, jenis: 'modul', param: 849420, keluar: 'B×4×8400 (l, t, r, b)', teks: 'Satu cabang per skala (P3: 184.836; P4/P5: 332.292). Keluaran 4 jarak langsung, bukan distribusi DFL.', kode: 'box = self.cv2[i](x[i])' },
    { id: 'cv3', label: 'cv3[i] (kelas)', sub: '(DWConv3×3 + Conv1×1) ×2 → Conv1×1 →nc', x: 170, y: 150, w: 250, jenis: 'modul', param: 550659, keluar: 'B×1×8400', teks: 'Cabang kelas ringan berbasis depthwise conv.', kode: 'cls = self.cv3[i](x[i])' },
    { id: 'det', label: '.detach()', x: 170, y: 340, w: 100, jenis: 'op', teks: 'Head one2one menerima salinan fitur tanpa gradien.', kode: 'x_detach = [xi.detach() for xi in x] if self.training else x' },
    { id: 'o2', label: 'one2one_cv2[i]', sub: 'struktur = cv2', x: 300, y: 280, w: 170, jenis: 'modul', param: 849420, teks: 'Kotak cabang one-to-one.', kode: 'self.one2one_cv2 = copy.deepcopy(self.cv2)' },
    { id: 'o3', label: 'one2one_cv3[i]', sub: 'struktur = cv3', x: 300, y: 380, w: 170, jenis: 'modul', param: 550659, teks: 'Skor cabang one-to-one.', kode: 'self.one2one_cv3 = copy.deepcopy(self.cv3)' },
    { id: 'dec', label: 'dist2bbox', sub: 'anchor ± ltrb·stride', x: 720, y: 300, w: 170, jenis: 'op', keluar: 'xyxy B×4×8400', rumus: ['x1 = a_x − l, y1 = a_y − t', 'x2 = a_x + r, y2 = a_y + b'], teks: 'Anchor = pusat sel (+0,5). Kotak langsung dalam xyxy saat end2end.', kode: 'dbox = self.decode_bboxes(box, self.anchors.unsqueeze(0)) * self.strides' },
    { id: 'sig', label: 'sigmoid', x: 720, y: 400, w: 110, h: 50, jenis: 'op', teks: 'Skor kelas.', kode: 'cls.sigmoid()' },
    { id: 'topk', label: 'get_topk_index', sub: 'max_det = 300', x: 930, y: 350, w: 160, jenis: 'op', keluar: 'B×300×6', teks: 'Top-k global atas 8.400 × nc. Tanpa NMS.', kode: 'scores, conf, idx = self.get_topk_index(scores, self.max_det)' },
    { id: 'lm', label: 'ke loss one2many', x: 720, y: 100, w: 160, jenis: 'latih', teks: 'Hanya saat training.' },
  ],
  sisi: [['f', 'cv2'], ['f', 'cv3'], ['f', 'det'], ['det', 'o2'], ['det', 'o3'], ['cv2', 'lm'], ['cv3', 'lm'], ['o2', 'dec'], ['o3', 'sig'], ['dec', 'topk'], ['sig', 'topk']],
  urutan: ['f', 'cv2', 'cv3', 'lm', 'det', 'o2', 'o3', 'dec', 'sig', 'topk'],
};

const TAL: Graf = {
  id: 'y-tal', judul: 'TaskAlignedAssigner (+ STAL)', sub: 'utils/tal.py · α = 0,5, β = 6 · one2many topk 10 · one2one topk 7 → topk2 1', lebar: 1200, tinggi: 360,
  simpul: [
    { id: 'gt', label: 'kotak target', x: 10, y: 60, w: 120, jenis: 'data', teks: 'Anotasi crown.' },
    { id: 'stal', label: 'STAL', sub: 'sisi < 16 px → 16 px', x: 170, y: 60, w: 160, jenis: 'latih', rumus: ['wh ← max(wh, stride_val = 16)'], teks: 'Small-Target-Aware Label assignment: kotak yang lebih kecil dari stride P4 diperbesar SEMENTARA saat memilih kandidat, sehingga crown kecil tetap kebagian anchor.', kode: 'wh.masked_fill_((wh < self.stride_val) & mask_gt.bool(), self.stride_val)' },
    { id: 'cand', label: 'anchor di dalam kotak', x: 370, y: 60, w: 170, jenis: 'op', teks: 'Hanya pusat anchor di dalam kotak (yang sudah diperbesar) yang boleh jadi kandidat.', kode: 'mask_in_gts = self.select_candidates_in_gts(anc_points, gt_bboxes, mask_gt)' },
    { id: 'pred', label: 'prediksi (detach)', sub: 'skor & kotak', x: 10, y: 220, w: 140, jenis: 'data', teks: 'Skor sigmoid & kotak anchor.' },
    { id: 'met', label: 'metric', sub: 's^α · IoU^β', x: 580, y: 140, w: 140, jenis: 'op', rumus: ['t = s^0,5 · IoU^6'], teks: 'Anchor yang skornya tinggi DAN kotaknya pas mendapat nilai tinggi; IoU dipangkatkan 6 sehingga lokasi sangat menentukan.', kode: 'align_metric = bbox_scores.pow(self.alpha) * overlaps.pow(self.beta)' },
    { id: 'topk', label: 'top-k per objek', sub: '10 (o2m) / 7→1 (o2o)', x: 760, y: 140, w: 170, jenis: 'op', teks: 'one2many: 10 positif per objek. one2one: 7 kandidat lalu dipangkas ke 1 (topk2).', kode: 'max_overlaps_idx = torch.topk(align_metric, self.topk2, dim=-1, largest=True).indices' },
    { id: 'tgt', label: 'target_scores', sub: 'dinormalisasi', x: 970, y: 140, w: 160, jenis: 'data', rumus: ['t̂ = t · max IoU / max t  (per objek)'], teks: 'Target lunak untuk BCE dan bobot loss kotak.', kode: 'norm_align_metric = (align_metric * pos_overlaps / (pos_align_metrics + self.eps)).amax(-2)' },
  ],
  sisi: [['gt', 'stal'], ['stal', 'cand'], ['cand', 'met'], ['pred', 'met'], ['met', 'topk'], ['topk', 'tgt']],
  urutan: ['gt', 'stal', 'cand', 'pred', 'met', 'topk', 'tgt'],
};

const LOSS: Graf = {
  id: 'y-loss', judul: 'Loss function YOLO26', sub: 'v8DetectionLoss ×2 (one2many, one2one) digabung E2ELoss · gain box 7,5 · cls 0,5 · dfl/l1 1,5', lebar: 1240, tinggi: 400,
  simpul: [
    { id: 'tgt', label: 'target TAL', sub: 'skor lunak, kotak, fg_mask', x: 10, y: 170, w: 160, jenis: 'data', teks: 'Dari assigner.' },
    { id: 'ciou', label: '1 − CIoU', sub: 'anchor positif', x: 220, y: 40, w: 150, jenis: 'op', rumus: ['CIoU = IoU − ρ²/c² − α·v'], teks: 'Complete IoU: IoU dikurangi jarak pusat ternormalisasi dan beda rasio aspek.', kode: 'iou = bbox_iou(pred, target, xywh=False, CIoU=True)' },
    { id: 'bce', label: 'BCE', sub: 'SEMUA anchor', x: 220, y: 170, w: 150, jenis: 'op', rumus: ['−[t·log σ(x) + (1−t)·log(1−σ(x))]'], teks: 'Anchor negatif ikut (target 0).', kode: 'self.bce = nn.BCEWithLogitsLoss(reduction="none")' },
    { id: 'l1', label: 'L1 jarak', sub: 'l, t, r, b / imgsz', x: 220, y: 300, w: 150, jenis: 'op', rumus: ['mean |d − d̂| (ternormalisasi)'], teks: 'Pengganti DFL di YOLO26.', kode: 'F.l1_loss(pred_dist, target_ltrb, reduction="none").mean(-1)' },
    { id: 'w', label: '× bobot t, ÷ Σt', x: 420, y: 170, w: 140, jenis: 'op', teks: 'Kotak dan L1 diboboti skor target; semua dibagi jumlah skor target.', kode: 'weight = target_scores[fg].sum(-1, keepdim=True)' },
    { id: 'gain', label: '× gain', sub: 'box 7,5 · cls 0,5 · l1 1,5', x: 600, y: 170, w: 170, jenis: 'op', rumus: ['L_v8 = 7,5·L_box + 0,5·L_cls + 1,5·L_l1'], teks: 'Hyperparameter box, cls, dfl di default.yaml.', kode: 'loss[0] *= self.hyp.box; loss[1] *= self.hyp.cls; loss[2] *= self.hyp.dfl' },
    { id: 'e2e', label: 'E2ELoss', sub: 'ProgLoss', x: 820, y: 170, w: 150, jenis: 'latih', rumus: ['L = w_o2m·L_o2m + (1 − w_o2m)·L_o2o', 'w_o2m: 0,8 → 0,1 linear per epoch'], teks: 'Bobot dipindahkan bertahap dari one2many ke one2one.', kode: 'self.o2m = self.decay(self.updates)\nself.o2o = max(self.total - self.o2m, 0)' },
    { id: 'bs', label: '× batch size', x: 1020, y: 170, w: 130, jenis: 'op', keluar: 'loss (skalar)', teks: 'Loss dikali ukuran batch sebelum backward.', kode: 'return loss.sum() * batch_size' },
  ],
  sisi: [['tgt', 'ciou'], ['tgt', 'bce'], ['tgt', 'l1'], ['ciou', 'w'], ['bce', 'w'], ['l1', 'w'], ['w', 'gain'], ['gain', 'e2e'], ['e2e', 'bs']],
  urutan: ['tgt', 'ciou', 'bce', 'l1', 'w', 'gain', 'e2e', 'bs'],
};

export const GRAF_YOLO: Record<string, Graf> = Object.fromEntries([UTAMA, C3K2, C3K, SPPF, C2PSA, C3K2A, DETECT, TAL, LOSS].map((g) => [g.id, g]));
