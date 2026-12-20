/** Kursus RF-DETR — Uji Bab (10 soal per bab), skor = benar pada percobaan pertama. */
import type { Pelajaran } from './tipe.ts';
import { kuis } from './rfdetr-bantu.ts';

const uji = (id: string, judul: string, langkah: Pelajaran['langkah']): Pelajaran => ({ id, judul, ringkas: 'Sepuluh soal untuk mematangkan konsep bab ini.', menit: 15, uji: true, langkah });

export const UJI_RFDETR: Pelajaran[] = [
  uji('rd-uji-1', 'Uji Bab 1: Gambaran besar RF-DETR', [
    kuis('Apa keluaran DETR untuk satu gambar?', ['Peta segmentasi per piksel untuk setiap kelas yang ada', 'Q prediksi kelas + kotak, satu per query', 'Ribuan kotak anchor yang kemudian difilter dengan NMS', 'Satu label kelas untuk seluruh gambar'], 1, 'DETR mengeluarkan Q prediksi; query tanpa objek memprediksi "no-object".'),
    kuis('Backbone RF-DETR Large versi 2026 adalah…', ['ResNet-50 dengan Feature Pyramid Network', 'DINOv2-S windowed, patch 16', 'Swin Transformer Tiny dengan shifted window', 'DINOv2-B dengan patch 14 dan 4 window'], 1, 'Large hasil NAS memakai dinov2_windowed_small, patch 16, 2×2 window.'),
    kuis('Resolusi bawaan RF-DETR Large adalah…', ['560', '640', '704', '896'], 2, 'RFDETRLargeConfig.resolution = 704.'),
    kuis('Berapa decoder layer pada RF-DETR Large?', ['2', '3', '4', '6'], 2, 'dec_layers = 4.'),
    kuis('Mengapa crown sawit yang bersentuhan menjadi masalah bagi detektor berbasis NMS?', ['NMS tidak bisa menghitung IoU untuk objek berbentuk bulat seperti crown', 'Overlap tinggi membuat pohon asli terbuang', 'NMS terlalu lambat di GPU sehingga tile harus diperkecil', 'NMS hanya bekerja untuk dataset dengan satu kelas'], 1, 'DETR menghindari ini dengan matching 1-ke-1 saat training.'),
    kuis('Jumlah maksimum pohon yang bisa dideteksi per gambar ditentukan oleh…', ['Jumlah head attention di setiap decoder layer', 'num_queries (grup pertama)', 'Ukuran batch saat training di Colab', 'Jumlah decoder layer yang dipakai saat inferensi'], 1, 'Satu query paling banyak satu objek.'),
    kuis('Tahap mana yang hanya ada saat training?', ['Projector multi-skala dengan blok C2f', 'Hungarian matcher dan criterion', 'Pemilihan top-K query dari proposal encoder', 'Deformable cross-attention di setiap decoder layer'], 1, 'Matching dan loss hanya dibutuhkan untuk menghitung gradien.'),
    kuis('Apa peran PostProcess?', ['Menjalankan NMS berbasis IoU untuk membuang duplikat', 'Sigmoid, top-k, skala kotak ke piksel', 'Menghitung loss untuk setiap decoder layer', 'Memotong gambar besar menjadi tile dengan overlap'], 1, 'Tanpa NMS; hanya seleksi top-k dan skala ulang kotak.'),
    kuis('File source mana yang berisi class LWDETR?', ['models/transformer.py', 'models/lwdetr.py', 'models/criterion.py', 'training/module_model.py'], 1, 'LWDETR (model inti) ada di models/lwdetr.py; detr.py berisi API RFDETR/RFDETRLarge.'),
    kuis('Kenapa skor RF-DETR cocok dipakai untuk menghitung pohon dengan threshold?', ['Karena skornya selalu bernilai tepat 0 atau tepat 1 setelah training', 'IA-BCE membuat skor ikut mengukur IoU', 'Karena skor dihitung dengan softmax atas seluruh query di gambar', 'Karena nilai threshold ikut dipelajari model selama training'], 1, 'Kotak buruk otomatis berskor rendah.'),
  ]),
  uji('rd-uji-2', 'Uji Bab 2: Backbone', [
    kuis('Berapa token gambar pada resolusi 640 dengan patch 16?', ['1.600', '1.936', '2.304', '1.024'], 0, '(640/16)² = 40² = 1.600.'),
    kuis('Patch embedding DINOv2 secara implementasi adalah…', ['MaxPool 16×16 diikuti fungsi aktivasi GELU', 'Conv2d kernel 16, stride 16', 'Satu blok self-attention penuh atas semua piksel', 'Bilinear resize ke 44×44 lalu LayerNorm'], 1, 'Konvolusi tanpa overlap = proyeksi linear setiap patch.'),
    kuis('Dimensi token DINOv2-S adalah…', ['256', '384', '768', '1.024'], 1, 'ViT-S: 384 dimensi, 6 head.'),
    kuis('Blok ViT mana yang memakai global attention di RF-DETR Large?', ['0, 4, dan 8', '3, 6, 9', 'Semua dua belas blok', 'Hanya blok terakhir (11)'], 1, 'Komplemen dari out_feature_indexes [3,6,9,12] menjadi blok windowed.'),
    kuis('Pada 704 px, setiap window berisi berapa token?', ['121', '484', '968', '1.936'], 1, '22 × 22 = 484.'),
    kuis('Kenapa position embedding perlu diinterpolasi?', ['Karena warna citra satelit berbeda dari foto biasa', 'Grid pretraining berbeda dari 44×44', 'Karena pembagian window berubah di setiap epoch training', 'Karena patch size berubah antara training dan inferensi'], 1, 'Grid posisi pretrained diubah ukurannya ke grid resolusi kita.'),
    kuis('Berapa kanal masukan blok C2f di projector Large?', ['384', '768', '1.536', '256'], 2, '4 peta × 384.'),
    kuis('Stride peta fitur P4 terhadap input adalah…', ['4', '8', '16', '32'], 2, 'Satu sel fitur = satu patch 16 px.'),
    kuis('Crown 18 px pada input patch-16 terwakili sekitar…', ['0,1 patch', '1 patch', '9 patch', '36 patch'], 1, 'Itu sebabnya kita upsample tile.'),
    kuis('Menaikkan resolusi 704 → 896 menaikkan memori skor attention global sekitar…', ['1,3×', '1,6×', '2,6×', '4×'], 2, 'Token ×1,62, attention ∝ token² ≈ ×2,6.'),
  ]),
  uji('rd-uji-3', 'Uji Bab 3: Query dan decoder', [
    kuis('Pada skema two-stage, query awal decoder berasal dari…', ['Vektor acak yang diinisialisasi ulang di setiap batch', 'Top-K proposal encoder', 'Anchor tetap dengan sembilan ukuran dan rasio berbeda', 'Hasil NMS dari prediksi decoder di iterasi sebelumnya'], 1, 'Proposal terbaik menjadi reference point.'),
    kuis('Ukuran awal proposal encoder sebelum dikoreksi adalah…', ['16 piksel, sama dengan ukuran satu patch', '5% sisi gambar', '10% sisi gambar dikali nomor level fitur', 'Sama dengan ukuran satu window attention'], 1, 'wh = 0.05 · 2^lvl.'),
    kuis('Tile 704 px pada GSD 0,5 m dan 143 pohon/ha berisi sekitar…', ['±180 pohon', '±600 pohon', '±1.770 pohon', '±4.000 pohon'], 2, '352 m × 352 m = 12,4 ha × 143.'),
    kuis('Self-attention di decoder berfungsi untuk…', ['Mengambil fitur citra di sekitar reference box', 'Komunikasi antar-query', 'Menghitung loss klasifikasi untuk setiap query', 'Mengganti position embedding dari backbone'], 1, 'Cross-attention yang mengambil fitur citra.'),
    kuis('Jumlah head deformable cross-attention di Large adalah…', ['8', '16', '6', '32'], 1, 'ca_nheads = 16, dec_n_points = 2.'),
    kuis('Di RF-DETR (lite_refpoint_refine=True), reference box yang dipakai layer decoder ke-4 adalah…', ['Kotak hasil prediksi layer decoder ke-3', 'Reference two-stage, sama dengan layer 1', 'Kotak ground truth yang dipasangkan matcher', 'Rata-rata kotak prediksi dari tiga layer awal'], 1, 'Reference tidak diperbarui antar-layer; yang berubah adalah embedding query.'),
    kuis('Pada bbox reparameterization, ukuran kotak baru dihitung sebagai…', ['wh_ref + Δ', 'exp(Δ) · wh_ref', 'sigmoid(Δ)', 'Δ · 704'], 1, 'Pusat: Δ·wh_ref + xy_ref; ukuran: exp(Δ)·wh_ref.'),
    kuis('Dengan group_detr = 13, berapa query positif untuk 20 pohon dalam satu gambar?', ['20', '33', '260', '13'], 2, 'Satu per grup per pohon.'),
    kuis('Mengubah group_detr dari 13 ke 8 pada checkpoint pretrained…', ['Merusak bobot decoder sehingga harus dilatih ulang', 'Aman', 'Mewajibkan training backbone dari nol', 'Menambah head baru yang harus diinisialisasi'], 1, 'Baris query yang berlebih dibuang. Menaikkan yang tidak aman.'),
    kuis('Prediksi dari layer decoder selain yang terakhir disebut…', ['enc_outputs', 'aux_outputs', 'hs_enc', 'postprocess'], 1, 'Loss-nya bersufiks _0, _1, _2.'),
  ]),
  uji('rd-uji-4', 'Uji Bab 4: Matching dan loss', [
    kuis('Bobot cost bawaan matcher RF-DETR (class, L1, GIoU) adalah…', ['1, 1, 1', '2, 5, 2', '1, 5, 2', '5, 2, 2'], 1, 'set_cost_class 2, set_cost_bbox 5, set_cost_giou 2.'),
    kuis('Target positif IA-BCE adalah…', ['1', 'IoU', 'p^α · u^(1−α)', 'p · u'], 2, 'α = 0,25.'),
    kuis('Query negatif di IA-BCE diboboti…', ['1', 'p²', '(1−p)²', 'IoU'], 1, 'Mirip focal γ = 2.'),
    kuis('Ketika dua kotak tidak overlap, gradien loss mana yang nol?', ['1 − GIoU', '1 − IoU', '1 − NWD', 'L1'], 1, 'IoU = 0 konstan.'),
    kuis('Pada crown yang hampir bujur sangkar, CIoU hampir sama dengan…', ['IoU', 'GIoU', 'DIoU', 'NWD'], 2, 'Suku rasio aspek v ≈ 0.'),
    kuis('NWD = exp(−√W₂² / C). Apa arti C?', ['Jumlah kelas yang dideteksi model', 'Skala ≈ ukuran objek rata-rata', 'Confidence threshold untuk inferensi', 'Jumlah channel fitur di projector'], 1, 'Di notebook: median sisi crown ternormalisasi.'),
    kuis('weight_dict["loss_giou"] = 3 mengubah bobot GIoU untuk…', ['Semua layer decoder dan encoder sekaligus', 'Layer terakhir saja', 'Proposal encoder saja (sufiks _enc)', 'Tidak ada, karena kuncinya salah'], 1, 'Sufiks _0.._2 dan _enc perlu diubah sendiri.'),
    kuis('Kenapa patch focal_gamma pada notebook lama tidak berpengaruh?', ['Karena nilainya kebetulan sama dengan default library', 'Atributnya tidak ada; γ = 2 tertulis di kode', 'Karena criterion dibuat ulang setelah patch dijalankan', 'Karena EMA menimpa semua atribut criterion'], 1, 'No-op.'),
    kuis('Prinsip konsistensi matching berarti…', ['Semua bobot cost dan loss harus sama dengan 1', 'Yang dihukum loss juga menentukan pasangan', 'Matcher harus memakai CIoU, bukan GIoU', 'Loss tidak boleh dipakai saat matching dilakukan'], 1, 'Kalau tidak, matching tidak stabil antar-iterasi.'),
    kuis('Dalam versi compact, cost dihitung antara…', ['Semua query dan semua pohon di seluruh batch', 'Query dan pohon dari gambar yang sama', 'Setiap pasangan pohon di gambar yang sama', 'Setiap pasangan query di grup yang sama'], 1, 'Pasangan lintas gambar tidak pernah valid.'),
  ]),
  uji('rd-uji-5', 'Uji Bab 5: Sawit dan multi-task', [
    kuis('Prioritas tuning pertama untuk crown sawit di citra 0,5 m adalah…', ['Mengganti GIoU dengan CIoU di semua layer', 'Tiling + upsample, query cukup', 'Menaikkan bobot loss klasifikasi menjadi 1,5', 'Mengganti optimizer AdamW dengan SGD momentum'], 1, 'Masalah utama ada di geometri input.'),
    kuis('Augmentasi D4 aman untuk citra nadir karena…', ['Citra satelit selalu berbentuk bujur sangkar sempurna', 'Tidak ada arah "atas" pada citra nadir', 'D4 tidak mengubah nilai piksel sama sekali', 'RF-DETR mewajibkan D4 untuk semua dataset'], 1, '8 simetri persegi menghasilkan citra yang tetap realistis.'),
    kuis('Kenapa hue jitter dijaga kecil?', ['Supaya training berjalan lebih cepat di GPU L4', 'Warna adalah sinyal kesehatan', 'Supaya bobot DINOv2 tidak lupa pretraining', 'Karena citra Maxar hanya punya tiga band'], 1, 'Hue besar merusak label kesehatan untuk Stage 2.'),
    kuis('Head center-heatmap aktif…', ['Saat training dan saat inferensi', 'Hanya saat training', 'Hanya saat inferensi tiling', 'Hanya di Stage 2 fase C'], 1, 'Tidak ada biaya latensi.'),
    kuis('Head kedewasaan ordinal dengan 5 kelas mengeluarkan berapa logit?', ['5', '4', '1', '10'], 1, 'K − 1 ambang.'),
    kuis('Label atribut −1 artinya…', ['Pohon sudah mati dan harus diganti', 'Belum dianotasi, tidak ikut loss', 'Kelas "lainnya" untuk atribut tersebut', 'Pohon berada di luar batas tile'], 1, 'Masking.'),
    kuis('Pada uncertainty weighting, nilai optimum s_t adalah…', ['0', 'ln L_t', 'L_t', '1/L_t'], 1, 'Turunan ½(1 − e^(−s)L) = 0.'),
    kuis('Mengapa kesiapan panen per pohon tidak bisa diklaim dari RGB satelit 0,3–0,5 m?', ['Karena label panen terlalu mahal untuk dikumpulkan', 'Tandan 1–2 piksel dan tertutup pelepah', 'Karena RF-DETR tidak mendukung lebih dari satu task', 'Karena satelit Maxar tidak memotret area perkebunan'], 1, 'Gunakan proksi produktivitas dengan label tingkat blok.'),
    kuis('Sisi Delaunay sepanjang 2 × jarak tanam menandakan…', ['Dua pohon yang ditanam terlalu rapat', 'Celah: pohon hilang atau sisipan', 'Kesalahan nilai GSD saat konversi ke meter', 'Pohon tua yang crown-nya sangat lebar'], 1, 'Pola segitiga normal punya sisi ±9 m.'),
    kuis('Teknik apa yang dipakai untuk menambah output model tanpa mengedit LWDETR?', ['Mengedit file lwdetr.py langsung di folder site-packages', 'Forward hook + submodule head', 'Menulis ulang seluruh model dari awal di notebook', 'Mengganti backbone DINOv2 dengan ResNet'], 1, 'Hook membaca hs dan menambah key pred_* ke dict output.'),
  ]),
];
