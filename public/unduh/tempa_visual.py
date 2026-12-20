"""
tempa_visual.py — ekspor model deteksi (RF-DETR atau YOLO26) menjadi satu paket JSON untuk Visualizer Model Tempa.

Isi paket:
  * arsitektur  : pohon modul (kelas, jumlah parameter, bentuk tensor masuk/keluar, urutan eksekusi)
  * jejak       : peta aktivasi tahap-tahap penting untuk beberapa citra contoh + deteksinya
  * evaluasi    : mAP@[.50:.95], mAP50, mAP75, AP per ukuran, kurva P-R, kurva F1-conf, confusion matrix,
                  galat hitung pohon per citra, contoh citra terbaik & terburuk
  * riwayat     : (opsional) metrik per epoch dari results.csv (Ultralytics) atau metrics.csv (RF-DETR)

Pemakaian di Colab:
    !wget -q https://<alamat-tempa>/unduh/tempa_visual.py
    from tempa_visual import ekspor
    ekspor(model, data="/content/dataset/valid", keluaran="sawit.tempa.json")

`model`  : objek `rfdetr.RFDETRLarge` (atau varian lain) yang sudah memuat bobot, atau `ultralytics.YOLO`.
`data`   : folder split validasi. Format COCO (berisi _annotations.coco.json) atau YOLO
           (folder images/ dengan labels/ di sebelahnya, atau berkas data.yaml).
Semua komputasi berjalan di mesin Anda; Tempa hanya membaca berkas JSON-nya di browser.
"""
from __future__ import annotations

import base64
import csv
import glob
import io
import json
import math
import os
import time
from typing import Any

import numpy as np
import torch
from PIL import Image

VERSI = 1
EKSTENSI = (".jpg", ".jpeg", ".png", ".bmp", ".tif", ".tiff", ".webp")


# ----------------------------------------------------------------------------- deteksi jenis model
def _jenis(model) -> str:
    nama = type(model).__module__
    if nama.startswith("ultralytics"):
        return "yolo"
    if nama.startswith("rfdetr"):
        return "rfdetr"
    raise ValueError(f"Model {type(model)} belum didukung: pakai rfdetr.RFDETR* atau ultralytics.YOLO")


def _modul_torch(model, jenis: str) -> torch.nn.Module:
    return model.model if jenis == "yolo" else model.model.model


# ----------------------------------------------------------------------------- data validasi
def _baca_coco(folder: str):
    js = json.load(open(os.path.join(folder, "_annotations.coco.json")))
    kat = {c["id"]: c["name"] for c in js["categories"]}
    per = {im["id"]: {"berkas": os.path.join(folder, im["file_name"]), "w": im["width"], "h": im["height"], "gt": []} for im in js["images"]}
    for a in js["annotations"]:
        x, y, w, h = a["bbox"]
        per[a["image_id"]]["gt"].append((x, y, x + w, y + h, kat.get(a["category_id"], str(a["category_id"]))))
    dipakai = sorted({g[4] for v in per.values() for g in v["gt"]})
    return list(per.values()), dipakai


def _baca_yolo(folder: str):
    nama_kelas = None
    if folder.endswith((".yaml", ".yml")):
        import yaml
        cfg = yaml.safe_load(open(folder))
        akar = cfg.get("path", os.path.dirname(folder))
        val = cfg.get("val") or cfg.get("valid")
        folder = val if os.path.isabs(val) else os.path.join(akar, val)
        n = cfg.get("names")
        nama_kelas = [n[k] for k in sorted(n)] if isinstance(n, dict) else list(n)
    berkas = sorted(f for f in glob.glob(os.path.join(folder, "*")) if f.lower().endswith(EKSTENSI))
    if not berkas and os.path.isdir(os.path.join(folder, "images")):
        berkas = sorted(f for f in glob.glob(os.path.join(folder, "images", "*")) if f.lower().endswith(EKSTENSI))
    data = []
    for f in berkas:
        label = f.replace(os.sep + "images" + os.sep, os.sep + "labels" + os.sep)
        label = os.path.splitext(label)[0] + ".txt"
        w, h = Image.open(f).size
        gt = []
        if os.path.exists(label):
            for baris in open(label).read().split("\n"):
                p = baris.split()
                if len(p) >= 5:
                    c, x, y, bw, bh = int(p[0]), *map(float, p[1:5])
                    nk = nama_kelas[c] if nama_kelas and c < len(nama_kelas) else str(c)
                    gt.append(((x - bw / 2) * w, (y - bh / 2) * h, (x + bw / 2) * w, (y + bh / 2) * h, nk))
        data.append({"berkas": f, "w": w, "h": h, "gt": gt})
    dipakai = sorted({g[4] for v in data for g in v["gt"]})
    return data, dipakai


def _baca_data(data: str):
    if os.path.exists(os.path.join(data, "_annotations.coco.json")):
        return _baca_coco(data)
    return _baca_yolo(data)


# ----------------------------------------------------------------------------- prediksi seragam
def _nama_kelas(model, jenis):
    if jenis == "yolo":
        n = model.names
        return {int(k): v for k, v in n.items()} if isinstance(n, dict) else dict(enumerate(n))
    nk = getattr(model, "class_names", None)
    if isinstance(nk, dict):
        return {int(k): v for k, v in nk.items()}
    if isinstance(nk, (list, tuple)):
        return dict(enumerate(nk))
    return {}


def _prediksi(model, jenis: str, berkas: str, ambang: float, imgsz: int | None, nms=None):
    if jenis == "yolo":
        kw = {"conf": ambang, "verbose": False, "max_det": 300}
        if nms is not None:
            kw["nms"] = nms
        if imgsz:
            kw["imgsz"] = imgsz
        r = model.predict(berkas, **kw)[0]
        b = r.boxes
        return b.xyxy.cpu().numpy(), b.conf.cpu().numpy(), b.cls.cpu().numpy().astype(int)
    det = model.predict(Image.open(berkas).convert("RGB"), threshold=ambang)
    return np.asarray(det.xyxy), np.asarray(det.confidence), np.asarray(det.class_id).astype(int)


# ----------------------------------------------------------------------------- metrik ala COCO
def _iou(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    if len(a) == 0 or len(b) == 0:
        return np.zeros((len(a), len(b)))
    x1 = np.maximum(a[:, None, 0], b[None, :, 0]); y1 = np.maximum(a[:, None, 1], b[None, :, 1])
    x2 = np.minimum(a[:, None, 2], b[None, :, 2]); y2 = np.minimum(a[:, None, 3], b[None, :, 3])
    inter = np.clip(x2 - x1, 0, None) * np.clip(y2 - y1, 0, None)
    la = (a[:, 2] - a[:, 0]) * (a[:, 3] - a[:, 1]); lb = (b[:, 2] - b[:, 0]) * (b[:, 3] - b[:, 1])
    return inter / (la[:, None] + lb[None, :] - inter + 1e-9)


RENTANG = {"semua": (0, 1e10), "kecil": (0, 32 ** 2), "sedang": (32 ** 2, 96 ** 2), "besar": (96 ** 2, 1e10)}
REC = np.linspace(0, 1, 101)


def _ap_satu(pred, gt, kelas, thr, rentang, maks_det=100):
    """AP (101 titik) untuk satu kelas, satu ambang IoU, satu rentang luas — aturan pencocokan mengikuti COCOeval."""
    lo, hi = rentang
    skor_semua, tp_semua, jumlah_gt = [], [], 0
    for P, G in zip(pred, gt):
        pb = P["kotak"][P["kelas"] == kelas]; ps = P["skor"][P["kelas"] == kelas]
        urut = np.argsort(-ps)[:maks_det]; pb, ps = pb[urut], ps[urut]
        gb = G["kotak"][G["kelas"] == kelas]
        luas_g = (gb[:, 2] - gb[:, 0]) * (gb[:, 3] - gb[:, 1]) if len(gb) else np.zeros(0)
        abai = (luas_g < lo) | (luas_g > hi)
        jumlah_gt += int((~abai).sum())
        o = np.argsort(abai)  # gt yang dihitung lebih dulu
        gb, abai = gb[o], abai[o]
        ious = _iou(pb, gb)
        dipakai = np.zeros(len(gb), bool)
        for i in range(len(pb)):
            terbaik, j_terbaik = min(thr, 1 - 1e-10), -1
            for j in range(len(gb)):
                if dipakai[j]:
                    continue
                if j_terbaik > -1 and not abai[j_terbaik] and abai[j]:
                    break
                if ious[i, j] < terbaik:
                    continue
                terbaik, j_terbaik = ious[i, j], j
            if j_terbaik >= 0:
                dipakai[j_terbaik] = True
                if abai[j_terbaik]:
                    continue
                skor_semua.append(ps[i]); tp_semua.append(1)
            else:
                luas_p = (pb[i, 2] - pb[i, 0]) * (pb[i, 3] - pb[i, 1])
                if lo <= luas_p <= hi:
                    skor_semua.append(ps[i]); tp_semua.append(0)
    if jumlah_gt == 0:
        return None, None, None
    o = np.argsort(-np.asarray(skor_semua), kind="mergesort")
    tp = np.asarray(tp_semua)[o] if len(o) else np.zeros(0)
    tpc, fpc = np.cumsum(tp), np.cumsum(1 - tp)
    rec = tpc / jumlah_gt
    pre = tpc / np.maximum(tpc + fpc, 1e-9)
    for k in range(len(pre) - 1, 0, -1):
        pre[k - 1] = max(pre[k - 1], pre[k])
    q = np.zeros(101)
    idx = np.searchsorted(rec, REC, side="left")
    for r, i in enumerate(idx):
        if i < len(pre):
            q[r] = pre[i]
    return float(q.mean()), q, float(rec[-1]) if len(rec) else 0.0


def _evaluasi(pred, gt, kelas_list, maks_det=100):
    thr = np.round(np.arange(0.5, 0.96, 0.05), 2)
    hasil = {"per_kelas": [], "kurva_pr": []}
    rata = {k: [] for k in ("map", "map50", "map75", "kecil", "sedang", "besar", "ar")}
    for c, nama in enumerate(kelas_list):
        aps, q50, rec_maks = [], None, []
        for t in thr:
            ap, q, r = _ap_satu(pred, gt, c, t, RENTANG["semua"], maks_det)
            if ap is None:
                break
            aps.append(ap); rec_maks.append(r)
            if t == 0.5:
                q50 = q
        if not aps:
            continue
        ukuran = {}
        for kunci in ("kecil", "sedang", "besar"):
            v = [a for a in (_ap_satu(pred, gt, c, t, RENTANG[kunci], maks_det)[0] for t in thr) if a is not None]
            ukuran[kunci] = float(np.mean(v)) if v else None
        baris = {"kelas": nama, "map": float(np.mean(aps)), "map50": aps[0], "map75": aps[5], "ar": float(np.mean(rec_maks)), **ukuran,
                 "jumlah": int(sum(int((g["kelas"] == c).sum()) for g in gt))}
        hasil["per_kelas"].append(baris)
        hasil["kurva_pr"].append({"kelas": nama, "iou": 0.5, "recall": REC.round(3).tolist(), "presisi": np.round(q50, 4).tolist()})
        for k in rata:
            if baris.get(k) is not None:
                rata[k].append(baris[k])
    hasil["metrik"] = {k: (float(np.mean(v)) if v else None) for k, v in rata.items()}
    return hasil


def _kurva_f1(pred, gt, kelas_list):
    conf = np.linspace(0, 1, 101)
    tp = np.zeros(101); fp = np.zeros(101); fn = np.zeros(101)
    for P, G in zip(pred, gt):
        for k, c in enumerate(conf):
            m = P["skor"] >= c
            pb, pk = P["kotak"][m], P["kelas"][m]
            ious = _iou(pb, G["kotak"])
            pakai = np.zeros(len(G["kotak"]), bool)
            t = 0
            for i in np.argsort(-P["skor"][m]):
                cocok = np.where((ious[i] >= 0.5) & (~pakai) & (G["kelas"] == pk[i]))[0]
                if len(cocok):
                    pakai[cocok[np.argmax(ious[i, cocok])]] = True; t += 1
            tp[k] += t; fp[k] += len(pb) - t; fn[k] += len(G["kotak"]) - t
    p = tp / np.maximum(tp + fp, 1e-9); r = tp / np.maximum(tp + fn, 1e-9); f1 = 2 * p * r / np.maximum(p + r, 1e-9)
    terbaik = int(np.argmax(f1))
    return {"conf": conf.round(2).tolist(), "presisi": p.round(4).tolist(), "recall": r.round(4).tolist(), "f1": f1.round(4).tolist(),
            "conf_terbaik": float(conf[terbaik]), "f1_terbaik": float(f1[terbaik]), "presisi_terbaik": float(p[terbaik]), "recall_terbaik": float(r[terbaik])}


def _konfusi(pred, gt, kelas_list, conf):
    n = len(kelas_list)
    M = np.zeros((n + 1, n + 1), int)
    for P, G in zip(pred, gt):
        m = P["skor"] >= conf
        pb, pk = P["kotak"][m], P["kelas"][m]
        ious = _iou(pb, G["kotak"])
        pakai_g = np.zeros(len(G["kotak"]), bool); pakai_p = np.zeros(len(pb), bool)
        pasangan = sorted(((ious[i, j], i, j) for i in range(len(pb)) for j in range(len(G["kotak"])) if ious[i, j] >= 0.5), reverse=True)
        for _, i, j in pasangan:
            if not pakai_p[i] and not pakai_g[j]:
                pakai_p[i] = pakai_g[j] = True
                M[G["kelas"][j], pk[i]] += 1
        for j in np.where(~pakai_g)[0]:
            M[G["kelas"][j], n] += 1
        for i in np.where(~pakai_p)[0]:
            M[n, pk[i]] += 1
    return {"label": list(kelas_list) + ["latar"], "nilai": M.tolist(), "baris": "target", "kolom": "prediksi", "conf": conf}


# ----------------------------------------------------------------------------- citra & peta
def _jpeg(img: Image.Image, sisi=512, mutu=82) -> str:
    img = img.convert("RGB"); img.thumbnail((sisi, sisi))
    b = io.BytesIO(); img.save(b, "JPEG", quality=mutu)
    return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()


def _peta(t: torch.Tensor, sisi_maks=64, maks=False) -> dict:
    """Satu peta 2D → uint8 base64 + min/max (ukuran dibatasi sisi_maks; peta skor diringkas dengan max-pool agar puncak tidak luntur)."""
    t = t.detach().float().cpu()
    h, w = t.shape
    if max(h, w) > sisi_maks:
        f = math.ceil(max(h, w) / sisi_maks)
        pool = torch.nn.functional.max_pool2d if maks else torch.nn.functional.avg_pool2d
        t = pool(t[None, None], f, f, ceil_mode=True)[0, 0]
        h, w = t.shape
    lo, hi = float(t.min()), float(t.max())
    q = ((t - lo) / (hi - lo + 1e-12) * 255).round().clamp(0, 255).to(torch.uint8).numpy()
    return {"h": h, "w": w, "min": lo, "max": hi, "data": base64.b64encode(q.tobytes()).decode()}


def _pilih_kanal(f: torch.Tensor, n=8):
    """f: C×H×W → n kanal dengan variasi spasial terbesar (yang paling 'bercerita')."""
    v = f.flatten(1).float().std(1)
    idx = torch.argsort(v, descending=True)[:n]
    return [(int(i), f[i]) for i in idx]


def _tahap(id_, judul, sub, modul, bentuk, peta, teks=""):
    return {"id": id_, "judul": judul, "sub": sub, "modul": modul, "bentuk": bentuk, "teks": teks, "peta": peta}


def _tensor_yolo(berkas, imgsz):
    from ultralytics.data.augment import LetterBox
    import cv2
    im = cv2.imread(berkas)
    im = LetterBox(new_shape=(imgsz, imgsz), auto=False)(image=im)
    x = torch.from_numpy(np.ascontiguousarray(im[..., ::-1].transpose(2, 0, 1))).float()[None] / 255
    return x


def _jejak_yolo(model, berkas, imgsz):
    net = model.model
    imgsz = imgsz or int(getattr(net, "args", {}).get("imgsz", 640) if isinstance(getattr(net, "args", None), dict) else 640)
    simpan = {}
    titik = {2: "Stem P2", 4: "P3 /8", 6: "P4 /16", 8: "P5 /32", 9: "SPPF", 10: "C2PSA", 13: "FPN P4", 16: "P3 keluar", 19: "P4 keluar", 22: "P5 keluar"}
    titik = {i: j for i, j in titik.items() if i < len(net.model) - 1}
    kait = [net.model[i].register_forward_hook(lambda m, i, o, k=i: simpan.__setitem__(k, o)) for i in titik]
    det = net.model[-1]
    kait.append(det.register_forward_hook(lambda m, i, o: simpan.__setitem__("det", (i, o))))
    p = next(net.parameters())
    try:
        with torch.no_grad():
            net(_tensor_yolo(berkas, imgsz).to(p.device, p.dtype))
    finally:
        for k in kait:
            k.remove()
    r = model.predict(berkas, conf=0.001, verbose=False, max_det=300, imgsz=imgsz)[0]
    tahap = []
    for i, judul in titik.items():
        o = simpan[i][0]
        tahap.append(_tahap(f"l{i}", judul, f"lapis {i} · {type(net.model[i]).__name__}", f"model.model.{i}", list(simpan[i].shape),
                            [{"nama": f"kanal {c}", **_peta(f)} for c, f in _pilih_kanal(o)]))
    masuk, keluar = simpan["det"]
    fitur = masuk[0]
    preds = keluar[1] if isinstance(keluar, tuple) else keluar
    ukuran = [f.shape[-2:] for f in fitur]
    for cabang in ("one2many", "one2one"):
        if isinstance(preds, dict) and cabang in preds:
            s = preds[cabang]["scores"][0].sigmoid().max(0).values
            peta, mulai = [], 0
            for (h, w), st in zip(ukuran, det.stride.tolist()):
                peta.append({"nama": f"{cabang} stride {int(st)}", **_peta(s[mulai:mulai + h * w].view(h, w), maks=True)}); mulai += h * w
            tahap.append(_tahap(cabang, f"Skor {cabang}", "Detect" + (" · inferensi" if cabang == "one2one" else " · training"), "model.model.23", list(preds[cabang]["scores"].shape), peta))
    return tahap, r.boxes.xyxy.cpu().numpy(), r.boxes.conf.cpu().numpy(), r.boxes.cls.cpu().numpy().astype(int), r.orig_shape


def _jejak_rfdetr(model, berkas):
    lw = model.model.model
    simpan = {}
    kait = [
        lw.backbone[0].encoder.register_forward_hook(lambda m, i, o: simpan.__setitem__("enc", o)),
        lw.backbone[0].projector.register_forward_hook(lambda m, i, o: simpan.__setitem__("proj", o)),
        lw.transformer.enc_out_class_embed[0].register_forward_hook(lambda m, i, o: simpan.__setitem__("skor", o)),
        lw.register_forward_hook(lambda m, i, o: simpan.__setitem__("out", o)),
    ]
    img = Image.open(berkas).convert("RGB")
    try:
        det = model.predict(img, threshold=0.001)
    finally:
        for k in kait:
            k.remove()
    tahap = []
    enc = simpan["enc"]
    enc = enc if isinstance(enc, (list, tuple)) else [enc]
    taps = getattr(getattr(model.model, "args", None), "out_feature_indexes", None) or list(range(1, len(enc) + 1))
    for k, f in enumerate(enc):
        f = f.tensors if hasattr(f, "tensors") else f
        if f.dim() == 4:
            tahap.append(_tahap(f"tap{k}", f"Tap {k + 1}", f"stage {taps[k] if k < len(taps) else k + 1}", "backbone.0.encoder", list(f.shape),
                                [{"nama": f"kanal {c}", **_peta(x)} for c, x in _pilih_kanal(f[0])]))
    p = simpan["proj"]
    p = p[0] if isinstance(p, (list, tuple)) else p
    tahap.append(_tahap("proj", "Projector", "C2f + LN", "backbone.0.projector", list(p.shape), [{"nama": f"kanal {c}", **_peta(x)} for c, x in _pilih_kanal(p[0])]))
    s = simpan["skor"][0].sigmoid().max(-1).values
    h, w = p.shape[-2:]
    if s.numel() == h * w:
        tahap.append(_tahap("enc", "Skor proposal", "two-stage", "transformer.enc_out_class_embed.0", list(simpan["skor"].shape), [{"nama": "skor maks per token", **_peta(s.view(h, w), maks=True)}]))
    out = simpan["out"]
    lapis = [*(out.get("aux_outputs") or []), {"pred_logits": out["pred_logits"], "pred_boxes": out["pred_boxes"]}]
    W, H = img.size
    dek = []
    for l, o in enumerate(lapis):
        sk = o["pred_logits"][0].sigmoid().max(-1).values
        top = torch.argsort(sk, descending=True)[:60]
        b = o["pred_boxes"][0][top]
        dek.append({"lapis": l + 1, "kotak": [[float(x - w2 / 2), float(y - h2 / 2), float(x + w2 / 2), float(y + h2 / 2)] for x, y, w2, h2 in b.tolist()], "skor": sk[top].tolist()})
    return tahap, np.asarray(det.xyxy), np.asarray(det.confidence), np.asarray(det.class_id).astype(int), (H, W), dek


# ----------------------------------------------------------------------------- arsitektur
def _bentuk(x):
    if torch.is_tensor(x):
        return list(x.shape)
    if hasattr(x, "tensors"):
        return _bentuk(x.tensors)
    if isinstance(x, (list, tuple)):
        b = [_bentuk(v) for v in x[:6]]
        b = [v for v in b if v is not None]
        return b or None
    if isinstance(x, dict):
        return {k: _bentuk(v) for k, v in list(x.items())[:6] if _bentuk(v) is not None} or None
    return None


def _arsitektur(net: torch.nn.Module, jalankan):
    nama_ke = {m: n for n, m in net.named_modules()}
    info = {n: {"masuk": None, "keluar": None, "urut": None} for n in nama_ke.values()}
    hitung = [0]

    def pra(m, i):
        n = nama_ke[m]
        if info[n]["urut"] is None:
            info[n]["urut"] = hitung[0]; hitung[0] += 1

    def pasca(m, i, o):
        n = nama_ke[m]
        if info[n]["keluar"] is None:
            info[n]["masuk"] = _bentuk(i); info[n]["keluar"] = _bentuk(o)

    kait = [m.register_forward_pre_hook(pra) for m in nama_ke] + [m.register_forward_hook(pasca) for m in nama_ke]
    try:
        jalankan()
    finally:
        for k in kait:
            k.remove()
    modul = []
    for m, n in nama_ke.items():
        sendiri = sum(p.numel() for p in m.parameters(recurse=False))
        total = sum(p.numel() for p in m.parameters())
        anak = [nama_ke[c] for c in m.children()]
        e = {"nama": n, "kelas": type(m).__name__, "param": total, "param_sendiri": sendiri, "anak": anak, **info[n]}
        if hasattr(m, "f") and hasattr(m, "i"):
            e["dari"] = m.f
        modul.append(e)
    return modul


# ----------------------------------------------------------------------------- riwayat
def _riwayat(path):
    if not path or not os.path.exists(path):
        return None
    baris = list(csv.DictReader(open(path)))
    kolom = {}
    for b in baris:
        for k, v in b.items():
            k = (k or "").strip()
            try:
                f = float(v)
            except (TypeError, ValueError):
                continue
            if math.isfinite(f):
                kolom.setdefault(k, []).append(f)
    ep = kolom.get("epoch")
    if not ep:
        return None
    # RF-DETR menulis beberapa baris per epoch: gabungkan nilai terakhir yang tersedia per epoch
    per_epoch: dict[int, dict] = {}
    for b in baris:
        try:
            e = int(float(b.get("epoch", "")))
        except ValueError:
            continue
        d = per_epoch.setdefault(e, {})
        for k, v in b.items():
            try:
                f = float(v)
                if math.isfinite(f) and k != "epoch":
                    d[(k or "").strip()] = f
            except (TypeError, ValueError):
                pass
    return [{"epoch": e, **v} for e, v in sorted(per_epoch.items())]


def _cari_riwayat(model, jenis):
    if jenis == "yolo":
        t = getattr(model, "trainer", None)
        d = getattr(t, "save_dir", None) if t else None
        if d and os.path.exists(os.path.join(d, "results.csv")):
            return os.path.join(d, "results.csv")
        ck = getattr(model, "ckpt_path", None) or ""
        kand = os.path.join(os.path.dirname(os.path.dirname(ck)), "results.csv") if ck else ""
        return kand if os.path.exists(kand) else None
    return None


# ----------------------------------------------------------------------------- utama
def ekspor(model, data: str, keluaran: str = "model.tempa.json", citra_contoh: int = 3, maks_citra: int = 500,
           imgsz: int | None = None, riwayat: str | None = None, nama: str | None = None, maks_det: int = 100,
           bandingkan_e2e: bool = True) -> str:
    """maks_det: deteksi per citra yang dihitung untuk AP (COCO = 100). Naikkan bila satu tile berisi lebih dari 100 pohon.
    bandingkan_e2e: khusus YOLO26 — selain mode bawaan predict (head one2many + NMS), evaluasi juga head one2one tanpa NMS (nms=False)."""
    t0 = time.time()
    jenis = _jenis(model)
    net = _modul_torch(model, jenis)
    net.eval()
    daftar, kelas_gt = _baca_data(data)
    daftar = daftar[:maks_citra]
    if not daftar:
        raise ValueError(f"Tidak ada citra di {data}")
    kelas_model = _nama_kelas(model, jenis)
    kelas_list = kelas_gt or sorted(set(kelas_model.values()))
    idx_nama = {n: i for i, n in enumerate(kelas_list)}
    peringatan = []

    def ke_indeks(ids):
        hasil = []
        for c in ids:
            n = kelas_model.get(int(c), str(int(c)))
            if n not in idx_nama:
                n = kelas_list[0] if len(kelas_list) == 1 else n
            hasil.append(idx_nama.get(n, -1))
        return np.asarray(hasil, int)

    print("[tempa] merekam arsitektur…")
    b0 = daftar[0]["berkas"]
    param_total = int(sum(p.numel() for p in net.parameters()))
    with torch.no_grad():
        if jenis == "yolo":
            p0 = next(net.parameters())
            modul = _arsitektur(net, lambda: net(_tensor_yolo(b0, imgsz or 640).to(p0.device, p0.dtype)))
        else:
            modul = _arsitektur(net, lambda: model.predict(Image.open(b0).convert("RGB"), threshold=0.5))
    import copy
    punya_o2o = jenis == "yolo" and getattr(net.model[-1], "one2one_cv2", None) is not None
    model_e2e = copy.deepcopy(model) if (punya_o2o and bandingkan_e2e) else None
    print(f"[tempa] {jenis}: memprediksi {len(daftar)} citra…")
    pred, gt = [], []
    for k, d in enumerate(daftar):
        b, s, c = _prediksi(model, jenis, d["berkas"], 0.001, imgsz)
        ci = ke_indeks(c)
        if (ci < 0).any() and "kelas" not in str(peringatan):
            peringatan.append("Ada kelas prediksi yang tidak ada di anotasi; diabaikan dalam evaluasi.")
        m = ci >= 0
        pred.append({"kotak": np.asarray(b, float).reshape(-1, 4)[m], "skor": np.asarray(s, float)[m], "kelas": ci[m]})
        gt.append({"kotak": np.asarray([g[:4] for g in d["gt"]], float).reshape(-1, 4), "kelas": np.asarray([idx_nama[g[4]] for g in d["gt"]], int)})
        if (k + 1) % 50 == 0:
            print(f"[tempa]   {k + 1}/{len(daftar)}")

    print("[tempa] menghitung metrik…")
    ev = _evaluasi(pred, gt, kelas_list, maks_det)
    ev["mode"] = "one2many + NMS (bawaan predict)" if punya_o2o else ("PostProcess top-k" if jenis == "rfdetr" else "bawaan predict")
    if model_e2e is not None:
        print("[tempa] membandingkan head one2one tanpa NMS (nms=False)…")
        pred2 = []
        for d in daftar:
            b, s, c = _prediksi(model_e2e, jenis, d["berkas"], 0.001, imgsz, nms=False)
            ci = ke_indeks(c); m = ci >= 0
            pred2.append({"kotak": np.asarray(b, float).reshape(-1, 4)[m], "skor": np.asarray(s, float)[m], "kelas": ci[m]})
        ev2 = _evaluasi(pred2, gt, kelas_list, maks_det)
        f2 = _kurva_f1(pred2, gt, kelas_list)
        mae2 = float(np.mean([abs(int((P["skor"] >= f2["conf_terbaik"]).sum()) - len(G["kotak"])) for P, G in zip(pred2, gt)]))
        ev["banding"] = {"mode": "one2one tanpa NMS (nms=False)", "metrik": ev2["metrik"], "kurva_f1": f2, "mae": mae2}
    ev["maks_det"] = maks_det
    f1 = _kurva_f1(pred, gt, kelas_list)
    ev["kurva_f1"] = f1
    ev["konfusi"] = _konfusi(pred, gt, kelas_list, f1["conf_terbaik"])
    per_citra = []
    for d, P, G in zip(daftar, pred, gt):
        m = P["skor"] >= f1["conf_terbaik"]
        per_citra.append({"berkas": os.path.basename(d["berkas"]), "gt": int(len(G["kotak"])), "pred": int(m.sum())})
    galat = [abs(p["pred"] - p["gt"]) for p in per_citra]
    ev["hitung"] = {"mae": float(np.mean(galat)), "mape": float(np.mean([abs(p["pred"] - p["gt"]) / max(p["gt"], 1) for p in per_citra])),
                    "total_gt": int(sum(p["gt"] for p in per_citra)), "total_pred": int(sum(p["pred"] for p in per_citra)), "per_citra": per_citra}
    ev["jumlah_citra"] = len(daftar)
    ev["jumlah_objek"] = int(sum(len(g["kotak"]) for g in gt))

    def f1_citra(P, G, conf):
        m = P["skor"] >= conf
        ious = _iou(P["kotak"][m], G["kotak"])
        tp = 0
        pakai = np.zeros(len(G["kotak"]), bool)
        for i in np.argsort(-P["skor"][m]):
            j = np.where((ious[i] >= 0.5) & ~pakai)[0]
            if len(j):
                pakai[j[np.argmax(ious[i, j])]] = True; tp += 1
        n_p, n_g = int(m.sum()), len(G["kotak"])
        return (2 * tp / max(n_p + n_g, 1)), tp, n_p - tp, n_g - tp

    skor_citra = [f1_citra(P, G, f1["conf_terbaik"]) for P, G in zip(pred, gt)]
    urut = np.argsort([s[0] for s in skor_citra])
    pilih = list(dict.fromkeys([*urut[:3].tolist(), *urut[::-1][:3].tolist()]))
    contoh = []
    for i in pilih:
        d, P, G = daftar[i], pred[i], gt[i]
        m = P["skor"] >= f1["conf_terbaik"]
        contoh.append({"berkas": os.path.basename(d["berkas"]), "citra": _jpeg(Image.open(d["berkas"])), "w": d["w"], "h": d["h"],
                       "f1": skor_citra[i][0], "tp": skor_citra[i][1], "fp": skor_citra[i][2], "fn": skor_citra[i][3],
                       "gt": [[*(np.asarray(b) / [d["w"], d["h"], d["w"], d["h"]]).round(4).tolist(), int(c)] for b, c in zip(G["kotak"], G["kelas"])],
                       "pred": [[*(np.asarray(b) / [d["w"], d["h"], d["w"], d["h"]]).round(4).tolist(), round(float(s), 3), int(c)] for b, s, c in zip(P["kotak"][m], P["skor"][m], P["kelas"][m])]})
    ev["contoh"] = contoh

    print("[tempa] merekam jejak aktivasi…")
    jejak = []
    for d in daftar[:citra_contoh]:
        if jenis == "yolo":
            tahap, b, s, c, (H, W) = _jejak_yolo(model, d["berkas"], imgsz)
            dek = None
        else:
            tahap, b, s, c, (H, W), dek = _jejak_rfdetr(model, d["berkas"])
        ci = ke_indeks(c)
        jejak.append({"berkas": os.path.basename(d["berkas"]), "citra": _jpeg(Image.open(d["berkas"]), 384), "w": W, "h": H, "tahap": tahap, "dekoder": dek,
                      "deteksi": [[*(np.asarray(bb) / [W, H, W, H]).round(4).tolist(), round(float(ss), 3), int(cc)] for bb, ss, cc in zip(b, s, ci) if ss >= 0.05][:300],
                      "gt": [[*(np.asarray(g[:4]) / [d["w"], d["h"], d["w"], d["h"]]).round(4).tolist(), idx_nama[g[4]]] for g in d["gt"]]})

    rw = _riwayat(riwayat or _cari_riwayat(model, jenis))
    try:
        import importlib.metadata as md
        versi_lib = md.version("ultralytics" if jenis == "yolo" else "rfdetr")
    except Exception:
        versi_lib = "?"
    paket = {
        "format": "tempa-visual", "versi": VERSI, "dibuat": time.strftime("%Y-%m-%d %H:%M:%S"),
        "model": {"jenis": jenis, "nama": nama or type(model).__name__, "kelas": kelas_list, "param": param_total,
                  "pustaka": ("ultralytics " if jenis == "yolo" else "rfdetr ") + versi_lib, "imgsz": imgsz or getattr(getattr(model, "model", None), "resolution", None)},
        "arsitektur": modul, "jejak": jejak, "evaluasi": ev, "riwayat": rw, "peringatan": peringatan,
    }

    def bersih(o):
        if isinstance(o, dict):
            return {k: bersih(v) for k, v in o.items()}
        if isinstance(o, (list, tuple)):
            return [bersih(v) for v in o]
        if isinstance(o, (np.floating, float)):
            return None if not math.isfinite(float(o)) else round(float(o), 6)
        if isinstance(o, np.integer):
            return int(o)
        return o

    with open(keluaran, "w") as f:
        json.dump(bersih(paket), f, separators=(",", ":"))
    ukuran = os.path.getsize(keluaran) / 1e6
    m = ev["metrik"]
    print(f"[tempa] selesai dalam {time.time() - t0:.0f} dtk → {keluaran} ({ukuran:.1f} MB)")
    print(f"[tempa] mAP50-95 {m['map']:.3f} · mAP50 {m['map50']:.3f} · F1 terbaik {f1['f1_terbaik']:.3f} @ conf {f1['conf_terbaik']:.2f}")
    return keluaran
