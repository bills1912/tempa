/** Kursus RF-DETR — Bab 4: training (Hungarian matching, IA-BCE, loss kotak & NWD, weight_dict, audit notebook lama). */
import type { Pelajaran } from './tipe.ts';
import { KODE_IABCE, KODE_LAMA, KODE_MATCHER, SUMBER, kuis } from './rfdetr-bantu.ts';

const R08: Pelajaran = {
  id: 'rd-08',
  judul: 'Hungarian matching: siapa memegang pohon mana',
  ringkas: 'Matriks cost focal + L1 + GIoU, assignment minimum, dan kenapa cost harus konsisten dengan loss.',
  menit: 30,
  langkah: [
    {
      jenis: 'materi', judul: 'Masalah penugasan',
      isi: `Sebelum loss dihitung, model harus tahu **query mana yang bertanggung jawab atas pohon mana**. Untuk setiap gambar dan setiap grup dibuat matriks cost C berukuran Q × N (query × pohon). Lalu dicari pasangan 1-ke-1 dengan total cost **minimum**. Ini masalah penugasan klasik yang diselesaikan algoritma **Hungarian** ([[scipy.optimize.linear_sum_assignment]], atau solver batch di GPU pada versi baru).

Cost terdiri dari tiga suku dengan bobot bawaan RF-DETR:

- **focal class cost** (λ=2): murah jika query yakin "ini pohon",
- **L1 kotak** (λ=5) pada cx, cy, w, h ternormalisasi,
- **−GIoU** (λ=2): murah jika kotak overlap baik.

Query yang tidak kebagian pohon menjadi **no-object** dan hanya dilatih menurunkan skornya.

**Prinsip konsistensi**: apa yang dihukum loss sebaiknya juga menentukan matching. Jika loss memakai CIoU tetapi matcher memakai GIoU, atau loss memberi bobot kelas tinggi sementara matcher memberi bobot rendah, keduanya menarik ke arah berbeda dan matching menjadi tidak stabil antar-iterasi.`,
      rumus: [
        { r: 'C_ij = 2·C_focal(p_i) + 5·‖b_i − b̂_j‖₁ − 2·GIoU(b_i, b̂_j)', arti: 'i = query, j = pohon. Bobot dari ModelDefaults: set_cost_class/bbox/giou.' },
        { r: 'C_focal(p) = α(1−p)^γ(−log p) − (1−α)p^γ(−log(1−p)),  α=0,25, γ=2', arti: 'Selisih "biaya menyebutnya positif" dan "biaya menyebutnya negatif".' },
        { r: 'σ* = argmin_σ Σ_j C_σ(j), j', arti: 'σ = penugasan 1-ke-1 dari pohon ke query.' },
      ],
    },
    {
      jenis: 'visual', judul: 'Seret kotak, lihat penugasan berubah', komponen: 'hungarian',
      pengantar: 'Kotak hijau = tiga pohon (A, B, C). Lima kotak lain = prediksi query (q0–q4), angka = skornya. Garis kuning = penugasan dengan total cost minimum. Seret kotak prediksi dan atur bobot cost di panel kanan.',
      tugas: [
        'Seret q2 tepat ke atas pohon A. Apakah penugasan A berpindah dari q0?',
        'Set λ GIoU = 0 dan λ L1 = 0. Sekarang matching hanya ditentukan skor. Apa yang terjadi?',
        'Jauhkan q3 dari C sampai tidak overlap, lalu naikkan **λ NWD**. Bandingkan cost q3–C sebelum dan sesudah.',
      ],
    },
    {
      jenis: 'bedah', judul: 'Bedah: matriks cost', sumber: `${SUMBER} · models/matcher.py`, kode: KODE_MATCHER,
      pengantar: 'Versi "compact": cost hanya dihitung antara query dan pohon di gambar yang sama (bukan seluruh batch).',
      langkah: [
        { baris: [1, 2], teks: 'Ambil logit kelas setiap query untuk kelas milik setiap pohon.', tensor: [{ nama: 'target_logits', bentuk: 'B×3900×N', arti: 'N = jumlah pohon maks per gambar di batch' }] },
        { baris: [3, 4, 5, 6], teks: 'Focal cost: biaya positif dikurangi biaya negatif. Query berskor tinggi → cost kelas rendah (bisa negatif).' },
        { baris: [7], teks: 'Jarak L1 antara setiap pasangan kotak (cdist p=1) di koordinat ternormalisasi.', tensor: [{ nama: 'bbox_cost', bentuk: 'B×3900×N' }] },
        { baris: [8, 9], teks: 'GIoU berpasangan, diberi tanda minus (GIoU tinggi = cost rendah).' },
        { baris: [10, 11], teks: 'Jumlahkan dengan bobot. **Di sinilah kita menyisipkan suku NWD** lewat subclass [[MatcherSawit]] yang meng-override method ini.', tensor: [{ nama: 'C', bentuk: '3900×ΣN' }] },
        { baris: [13], teks: 'Solver dijalankan per gambar **per grup** (3900 = 13 × 300), sehingga setiap pohon mendapat 13 query positif.' },
      ],
    },
    kuis('Pada awal training, kotak prediksi belum overlap dengan pohon mana pun. Suku cost mana yang hampir tidak membedakan kandidat?', ['L1', 'Focal class', 'GIoU', 'Semuanya sama baiknya'], 2, 'Jika tidak overlap, IoU = 0 untuk semua kandidat dan GIoU hanya dibedakan oleh kotak pembungkus. Itu sebabnya kita menambah NWD, yang tetap halus terhadap jarak pusat.'),
  ],
};

const R09: Pelajaran = {
  id: 'rd-09',
  judul: 'IA-BCE: skor yang tahu kualitas kotaknya',
  ringkas: 'Target klasifikasi = campuran skor dan IoU, plus bobot negatif ala focal.',
  menit: 25,
  langkah: [
    {
      jenis: 'materi', judul: 'Target yang tidak selalu 1',
      isi: `Dengan BCE atau focal biasa, query yang di-match **selalu** diberi target 1, walaupun kotaknya meleset jauh. Akibatnya skor tinggi tidak menjamin kotak bagus. Saat menghitung pohon dengan threshold, kotak buruk ikut lolos.

**IA-BCE** (IoU-aware BCE, dari Align-DETR, dipakai LW-DETR & RF-DETR) mengganti target positif:`,
      rumus: [
        { r: 't = clamp( p^α · u^(1−α), 0,01 )    α = 0,25', arti: 'p = skor query saat ini, u = IoU kotaknya dengan pohon pasangannya. t di-detach (tidak dialiri gradien).' },
        { r: 'L = Σ_pos BCE(p, t) + Σ_neg p² · BCE(p, 0)', arti: 'Negatif diboboti p²: negatif yang sudah yakin (p kecil) hampir tidak dihitung, seperti focal γ=2.' },
        { r: 'BCE(p, y) dengan logit x:  neg·x − (pos + neg)·logσ(x)', arti: 'Bentuk yang stabil secara numerik yang ditulis di kode (pos = t, neg = 1 − t untuk positif; neg = p² untuk negatif).' },
      ],
      poin: [
        'Karena α = 0,25, IoU mendominasi target (pangkat 0,75).',
        'Skor menjadi estimasi kualitas lokalisasi, sehingga ranking top-k dan threshold F1 lebih andal.',
        'Jangan ganti IA-BCE dengan focal biasa untuk tugas counting.',
      ],
    },
    {
      jenis: 'visual', judul: 'Bermain dengan target IA-BCE', komponen: 'iabce',
      pengantar: 'Atur skor p dan IoU u. Grafik kiri: target t terhadap IoU. Grafik kanan: loss positif terhadap skor, minimum tepat di p = t.',
      tugas: ['Set u = 0,2 (kotak buruk). Berapa skor yang "diinginkan" IA-BCE?', 'Set u = 0,95. Bandingkan loss IA-BCE dan BCE biasa.', 'Naikkan α ke 0,8. Apa yang terjadi pada pengaruh IoU?'],
    },
    {
      jenis: 'bedah', judul: 'Bedah: loss_labels (cabang IA-BCE)', sumber: `${SUMBER} · models/criterion.py`, kode: KODE_IABCE,
      pengantar: 'Dijalankan untuk layer terakhir, setiap layer aux, dan proposal encoder.',
      langkah: [
        { baris: [1, 2, 3], teks: '[[idx]] = (indeks batch, indeks query) dari hasil matcher.', tensor: [{ nama: 'src_logits', bentuk: 'B×3900×C' }] },
        { baris: [4, 5], teks: 'Label dan kotak pohon yang dipasangkan, berurutan sama dengan idx.', tensor: [{ nama: 'target_boxes', bentuk: 'M×4', arti: 'M = jumlah pasangan (13 × pohon)' }] },
        { baris: [6, 7, 8], teks: 'IoU elemen-per-elemen antara kotak prediksi (di-detach) dan pohonnya.', tensor: [{ nama: 'pos_ious', bentuk: 'M' }] },
        { baris: [9, 10, 11], teks: 'Bobot awal: semua query negatif dengan bobot p².', tensor: [{ nama: 'neg_weights', bentuk: 'B×3900×C' }] },
        { baris: [12, 13], teks: 'Target IA-BCE untuk sel (query, kelas) positif.', tensor: [{ nama: 't', bentuk: 'M' }] },
        { baris: [14, 15], teks: 'Sel positif: bobot positif t, bobot negatif 1 − t. Ini BCE dengan target lunak t.' },
        { baris: [16, 17], teks: 'Bentuk stabil BCE, lalu dibagi jumlah pohon (× grup). Hasilnya [[loss_ce]].' },
      ],
    },
    kuis('Query di-match dengan IoU 0,3 dan skor 0,8. Dibandingkan BCE biasa, apa yang dilakukan IA-BCE?', ['Mendorong skor naik ke 1', 'Mendorong skor turun ke sekitar target t ≈ 0,8^0,25·0,3^0,75 ≈ 0,38', 'Mengabaikan query itu', 'Menjadikannya negatif'], 1, 'Kotak buruk tidak boleh berskor tinggi. Skor turun mendekati t, sehingga nanti tersaring oleh threshold.'),
  ],
};

const R10: Pelajaran = {
  id: 'rd-10',
  judul: 'Loss kotak untuk crown kecil: L1, GIoU, NWD',
  ringkas: 'Kenapa IoU rapuh pada objek kecil dan bagaimana NWD memperbaikinya.',
  menit: 30,
  langkah: [
    {
      jenis: 'materi', judul: 'Keluarga IoU dan masalah objek kecil',
      isi: `RF-DETR memakai **5·L1 + 2·(1 − GIoU)** pada pasangan yang di-match.

- **IoU** = luas irisan / luas gabungan. Bernilai 0 dan **gradien nol** saat kotak tidak overlap.
- **GIoU** = IoU − (luas pembungkus − luas gabungan)/luas pembungkus. Masih bergradien saat tidak overlap, tetapi landai.
- **DIoU** = IoU − jarak_pusat² / diagonal_pembungkus². Menambah tarikan langsung ke pusat.
- **CIoU** = DIoU − α·v, dengan v mengukur beda rasio aspek. Untuk crown yang hampir bujur sangkar, v ≈ 0, jadi CIoU ≈ DIoU.

Masalahnya pada objek kecil: geser 3 px pada crown 20 px menurunkan IoU ke ±0,74; pada crown 64 px hampir tidak terasa. Loss IoU terlalu "galak" untuk objek kecil dan terlalu "lunak" untuk objek besar.

**NWD** (Normalized Wasserstein Distance, Wang dkk. 2021) memodelkan kotak sebagai Gaussian 2D dan mengukur jarak Wasserstein-2 antar-Gaussian, lalu menormalisasinya dengan konstanta C.`,
      rumus: [
        { r: 'W₂² = (cx_a−cx_b)² + (cy_a−cy_b)² + ((w_a−w_b)/2)² + ((h_a−h_b)/2)²', arti: 'Jarak pusat + beda ukuran. Bentuk tertutup untuk Gaussian diagonal N([cx,cy], diag(w²/4, h²/4)).' },
        { r: 'NWD = exp(−√W₂² / C)      L_NWD = 1 − NWD', arti: 'C = median sisi crown dalam koordinat ternormalisasi (dihitung dari dataset). Tidak berubah oleh multi-scale training.' },
        { r: 'L_box = 5·L1 + 2·(1−GIoU) + 1,5·(1−NWD)', arti: 'NWD **ditambahkan**, bukan mengganti. Head pretrained sudah terbiasa dengan skala gradien L1 dan GIoU.' },
      ],
    },
    {
      jenis: 'visual', judul: 'Seret kotak, bandingkan semua metrik', komponen: 'kotak',
      pengantar: 'Kotak hijau = crown target. Seret kotak oranye. Panel kanan menampilkan IoU, GIoU, DIoU, CIoU, NWD, dan L1. Grafik menunjukkan loss terhadap pergeseran pusat (dalam satuan sisi crown).',
      tugas: ['Set sisi crown 16 px dan geser kotak 4 px. Bandingkan IoU dan NWD.', 'Geser sampai kotak tidak overlap. Kurva mana yang masih naik?', 'Ubah skala kotak ke 1,3 tanpa menggeser. Kenapa CIoU hampir sama dengan DIoU?'],
    },
    {
      jenis: 'celah', bahasa: 'python', judul: 'Lengkapi fungsi NWD',
      instruksi: 'Isi tiga celah supaya fungsi sesuai rumus NWD. Input [[a]] dan [[b]] berformat cx, cy, w, h ternormalisasi.',
      kode: `def nwd(a, b, c):
    jarak_pusat = (a[..., :2] - b[..., :2]).pow(2).sum(-1)
    jarak_ukuran = ((a[..., 2:] - b[..., 2:]) / ⟦0⟧).pow(2).sum(-1)
    w2 = (jarak_pusat + jarak_ukuran).clamp_min(1e-12)
    return torch.⟦1⟧(-torch.sqrt(w2) / ⟦2⟧)`,
      pilihan: ['2', '4', 'exp', 'log', 'c', 'w2'], jawaban: ['2', 'exp', 'c'],
      penjelasan: 'Standar deviasi Gaussian = w/2, jadi beda ukuran dibagi 2. Jarak dinormalisasi dengan C, lalu exp(−·) menghasilkan kemiripan 0..1. [[clamp_min]] mencegah gradien tak hingga dari sqrt(0).',
    },
    kuis('Kenapa C pada NWD dihitung dari ukuran crown dalam koordinat **ternormalisasi** (bukan piksel)?', ['Supaya lebih cepat', 'Supaya nilainya tidak berubah ketika multi-scale training mengubah ukuran input', 'Karena GIoU juga ternormalisasi', 'Karena DINOv2 memerlukannya'], 1, 'Box di RF-DETR selalu dalam [0,1]. Jika gambar dibesarkan, box ternormalisasi tetap sama, sehingga C yang sama tetap bermakna.'),
  ],
};

const R11: Pelajaran = {
  id: 'rd-11',
  judul: 'weight_dict, aux loss, dan audit notebook lama',
  ringkas: 'Kenapa sebagian modifikasi di notebook pertama tidak pernah aktif.',
  menit: 30,
  langkah: [
    {
      jenis: 'materi', judul: 'Bagaimana total loss dirakit',
      isi: `[[SetCriterion.forward]] menghitung loss untuk **setiap** keluaran:

- layer decoder terakhir: [[loss_ce]], [[loss_bbox]], [[loss_giou]]
- tiga layer sebelumnya: [[loss_ce_0]], [[loss_ce_1]], [[loss_ce_2]], dst.
- proposal encoder: [[loss_ce_enc]], [[loss_bbox_enc]], [[loss_giou_enc]]

Total loss di [[RFDETRModelModule]] = Σ **weight_dict[k] × loss[k]** untuk setiap k yang ada di weight_dict. Kunci yang **tidak** ada di weight_dict dihitung tetapi **tidak** ikut dioptimasi.

weight_dict dibuat sekali di [[build_criterion_and_postprocessors]]: bobot dasar disalin ke semua sufiks _0.._{L−2} dan _enc. Jadi mengubah [[weight_dict['loss_ce']]] **hanya** mengubah layer terakhir.`,
      awas: 'Saat menambah loss baru (NWD, heatmap, tugas multi-task), daftarkan kuncinya dengan semua sufiks yang relevan. Kalau lupa, loss terhitung dan tercatat di log, tetapi tidak mempengaruhi gradien.',
    },
    {
      jenis: 'bedah', judul: 'Audit: patch di notebook pertama', sumber: 'rf_detr_sawit.ipynb (notebook lama)', kode: KODE_LAMA,
      pengantar: 'Kita baca ulang patch lama dengan pengetahuan dari bab-bab sebelumnya. Ada beberapa masalah yang membuat hasil training hampir sama dengan model bawaan.',
      langkah: [
        { baris: [1, 2], teks: 'Membungkus [[RFDETRModelModule.__init__]]: pola yang **benar**. Notebook baru tetap memakai pola ini.' },
        { baris: [3, 4, 5], teks: 'Cost kelas diturunkan ke 1 dari default 2, sementara bobot loss kelas dinaikkan (baris 8). Matcher dan loss jadi menarik ke arah berbeda.' },
        { baris: [6], teks: 'Patch per-instance. Berjalan karena [[get_loss]] membaca [[self.loss_boxes]] setiap panggilan, **kecuali** saat [[compile=True]]: jalur loss ter-batch melewati loss_boxes sepenuhnya. CIoU juga disimpan di kunci [[loss_giou]] sementara matcher tetap memakai GIoU.' },
        { baris: [7], teks: 'Atribut [[focal_gamma]] tidak ada di SetCriterion. IA-BCE memakai γ = 2 yang ditulis langsung di kode. **No-op.**' },
        { baris: [8, 9, 10], teks: 'Hanya kunci layer terakhir yang berubah. [[loss_ce_0..2]] dan [[loss_*_enc]] tetap 1/5/2. Setiap layer jadi memakai bobot berbeda.' },
        { baris: [12, 13, 14], teks: '**Salah ketik**: [[get_model_confg]]. Konstruktor RFDETR memanggil [[get_model_config]], jadi override ini **tidak pernah dipanggil**.' },
        { baris: [15, 16, 17], teks: 'Akibatnya training berjalan di **704 px / 300 query** (default Large), bukan 896 / 400. Cara yang benar: [[RFDETRLarge(resolution=896, num_queries=400)]].' },
      ],
    },
    {
      jenis: 'celah', bahasa: 'python', judul: 'Daftarkan bobot ke semua layer',
      instruksi: 'Fungsi ini menambahkan bobot loss baru ke weight_dict untuk layer terakhir, setiap layer auxiliary, dan proposal encoder. Decoder punya [[dec_layers]] layer.',
      kode: `def lengkapi_bobot(kriteria, kunci, bobot, dec_layers):
    kriteria.weight_dict[kunci] = bobot
    for i in range(⟦0⟧):
        kriteria.weight_dict[f"{kunci}_{i}"] = bobot
    kriteria.weight_dict[f"{kunci}⟦1⟧"] = bobot`,
      pilihan: ['dec_layers - 1', 'dec_layers', '_enc', '_aux'], jawaban: ['dec_layers - 1', '_enc'],
      penjelasan: 'Layer terakhir tidak bersufiks, jadi aux hanya dec_layers − 1 buah (Large: _0, _1, _2). Proposal encoder memakai sufiks _enc.',
    },
    kuis('Notebook lama mendefinisikan get_model_confg (salah ketik). Resolusi berapa yang sebenarnya dipakai saat training RFDETRLarge?', ['896', '704', '560', '640'], 1, 'Override tidak pernah dipanggil, jadi config default RFDETRLargeConfig berlaku: resolution 704, num_queries 300.'),
    kuis('Kamu menambah loss_nwd hanya dengan weight_dict["loss_nwd"] = 1.5. Apa akibatnya?', ['NWD aktif di semua layer', 'NWD hanya mengoptimasi layer terakhir; loss_nwd_0.._2 dan loss_nwd_enc dihitung tetapi tidak ikut total loss', 'Training error', 'NWD menggantikan GIoU'], 1, 'Total loss hanya menjumlahkan kunci yang ada di weight_dict. Daftarkan semua sufiks.'),
  ],
};

export default [R08, R09, R10, R11];
