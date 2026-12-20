/** Kursus RF-DETR — Bab 5: optimasi sawit (geometri data, heatmap), Stage 2 multi-task, jarak tanam & tiling, patch dari Colab. */
import type { Pelajaran } from './tipe.ts';
import { KODE_KEPALA, KODE_PASANG, kuis } from './rfdetr-bantu.ts';

const R12: Pelajaran = {
  id: 'rd-12',
  judul: 'Stage 1: geometri data & center-heatmap',
  ringkas: 'Tiling + upsample agar crown menutupi 3×3 patch, lalu head heatmap yang memaksa fitur mengenali pusat crown.',
  menit: 30,
  langkah: [
    {
      jenis: 'cerita', judul: 'Tuning yang paling murah',
      dialog: [
        { siapa: 'dika', teks: 'Saya sudah coba ganti GIoU ke CIoU, naikkan bobot kelas, turunkan LR encoder. Hampir tidak ada bedanya.' },
        { siapa: 'ratna', teks: 'Karena masalahnya ada sebelum loss. Berapa piksel satu crown setelah masuk model?' },
        { siapa: 'kamu', teks: 'Tile 704 di GSD 0,5, crown 9 m... ±18 piksel. Satu patch.' },
        { siapa: 'ratna', teks: 'Satu token untuk satu pohon. Bentuk bintang pelepahnya hilang, warna pusat dan tepi teraduk. Loss secanggih apa pun tidak bisa mengembalikan informasi yang sudah hilang di patch embedding.' },
        { siapa: 'dika', teks: 'Jadi potong tile lebih kecil lalu perbesar.' },
        { siapa: 'ratna', teks: 'Ya. Tile 256 → 704 membuat crown ±50 px, sekitar 3×3 patch, dan jumlah pohon per tile turun di bawah jumlah query. Setelah itu baru kita tambahkan perhatian di level piksel lewat center-heatmap.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Resep geometri data',
      isi: `Urutan prioritas tuning Stage 1:

1. **Tile + upsample**: tile asli 256–320 px diperbesar ke 704 (×2,2–2,75). Crown ±50 px = ±3×3 patch. Token berbeda melihat pusat, pelepah, dan tepi crown, dan attention bisa mempelajari pola radialnya.
2. **num_queries ≥ 1,5 × pohon maksimum per tile**. Notebook menghitungnya otomatis dari anotasi.
3. **Overlap tile ≥ 1,5 × diameter crown**. Crown yang tersisa < 50% di tepi tile dibuang dari anotasi.
4. **Augmentasi D4** (8 simetri persegi): citra nadir tidak punya arah "atas". Hue dijaga kecil (±5) karena warna adalah sinyal kesehatan di Stage 2.
5. Baru setelah itu: **NWD** (loss + matcher) dan **center-heatmap**.

**Center-heatmap**: head kecil (Conv3×3 → GroupNorm → GELU → Conv1×1) pada fitur projector (stride 16) memprediksi peta Gaussian di pusat setiap crown. Loss-nya penalty-reduced focal loss ala CenterNet. Head hanya aktif saat training, jadi tidak ada biaya inferensi. Efeknya, fitur yang dipakai encoder untuk memilih top-K query dipaksa menyandikan "di sini pusat pohon".`,
      rumus: [
        { r: 'y(x) = max_k exp(−‖x − c_k‖² / 2σ_k²),   σ_k = r_k / 3', arti: 'r_k = jari-jari crown di grid fitur. c_k = sel pusat (integer) sehingga puncaknya tepat 1.' },
        { r: 'L_hm = −1/N Σ [ (1−p)²log p  jika y=1 ;  (1−y)⁴ p² log(1−p)  lainnya ]', arti: 'N = jumlah pusat. Sel dekat pusat (y tinggi) hanya dihukum ringan.' },
      ],
    },
    {
      jenis: 'visual', judul: 'Target heatmap di grid fitur', komponen: 'heatmap',
      pengantar: 'Setiap sel adalah satu token fitur stride 16. Sel kuning = pusat crown (target 1). Oranye = Gaussian di sekitarnya. Atur σ untuk melihat seberapa lebar "zona hampir benar".',
      tugas: ['Ganti tampilan ke **Target**. Apakah crown TBM kecil mendapat puncak sendiri?', 'Turunkan pembagi σ ke 1,5. Apa risikonya jika Gaussian tetangga saling menutupi?'],
    },
    kuis('Crown 18 px masuk model patch 16 tanpa upsample. Apa masalah utamanya?', ['Loss GIoU menjadi negatif', 'Seluruh crown terwakili kira-kira satu token, sehingga bentuk, tekstur, dan gradasi warnanya teraduk menjadi satu vektor', 'Model kehabisan VRAM', 'Augmentasi D4 tidak bisa dipakai'], 1, 'Informasi yang hilang di patch embedding tidak bisa dipulihkan oleh loss. Perbesar crown sampai ±3×3 patch.'),
  ],
};

const R13: Pelajaran = {
  id: 'rd-13',
  judul: 'Stage 2: satu model, empat atribut',
  ringkas: 'Head kedewasaan, kesehatan, jarak, dan panen di atas embedding decoder, dengan mask label dan bobot Kendall.',
  menit: 35,
  langkah: [
    {
      jenis: 'materi', judul: 'Arsitektur multi-task',
      isi: `Setiap query yang mendeteksi pohon sudah membawa embedding **hs** (256 dimensi) hasil deformable attention di sekitar crown-nya: warna, tekstur, bentuk pelepah. Embedding yang sama dipakai untuk menebak atributnya. Jadi tetap **satu model**: hanya ditambah beberapa MLP kecil di samping [[class_embed]] dan [[bbox_embed]].

Input setiap head = hs ⊕ **log luas kotak** ⊕ **log rasio w/h**. Luas crown adalah prediktor umur yang kuat (crown membesar sampai ±8 tahun), jadi diberikan langsung.

| Head | Kelas | Loss |
|---|---|---|
| kedewasaan | TBM1, TBM2-3, TM muda, TM dewasa, tua | ordinal (CORAL-style), K−1 logit |
| kesehatan | sehat, menguning, mati, gejala Ganoderma | CE + bobot 1/√n |
| jarak | normal, rapat, tepi celah, sisipan | CE |
| panen | belum TM, TM produktif, TM menurun | CE (proksi, label blok) |

Tiga aturan penting:

- Loss atribut memakai **pasangan Hungarian yang sama** dengan deteksi, di setiap layer decoder. Cost atribut **tidak** dimasukkan ke matcher.
- Label kosong ditulis **−1** dan di-mask; satu pohon boleh hanya punya sebagian label.
- Bobot antar-task dipelajari dengan **uncertainty weighting** (Kendall dkk. 2018). Loss deteksi tidak ikut dibobot supaya Stage 1 tidak dikorbankan.`,
      awas: 'Batas fisik citra satelit RGB: tandan buah (±0,5 m) hanya 1–2 piksel dan tertutup pelepah, sehingga **kesiapan panen per pohon tidak teramati langsung**. Head panen adalah proksi produktivitas. Gejala Ganoderma yang terbaca dari RGB hanya gejala lanjut (crown menipis/menguning); deteksi dini butuh hiperspektral atau LiDAR.',
    },
    {
      jenis: 'visual', judul: 'Ordinal, Kendall, dan mask', komponen: 'multitask',
      pengantar: 'Tiga panel: (1) head kedewasaan ordinal, ubah logit dan label; (2) bobot Kendall, latih s_t dan lihat bobot efektif setiap task; (3) bagaimana label kosong dikeluarkan dari loss.',
      tugas: ['Di panel ordinal, set label TBM1 dan buat prediksi "Tua". Berapa ambang yang salah?', 'Di panel Kendall, naikkan loss panen ke 4 lalu latih. Ke mana bobotnya bergerak?', 'Di panel mask, hitung berapa baris yang ikut loss panen.'],
    },
    {
      jenis: 'bedah', judul: 'Bedah: KepalaTugas dan hook', sumber: 'rf_detr_sawit_v2.ipynb · bagian 4 (kode milik kita)', kode: KODE_KEPALA,
      pengantar: 'Head ditempel ke model **tanpa mengedit LWDETR**: forward hook membaca hs dari transformer lalu menambahkan prediksi ke dict output.',
      langkah: [
        { baris: [1, 2, 3, 4, 5], teks: 'Satu ModuleDict berisi MLP per task, dan ParameterDict berisi s_t (log varians Kendall) per task.' },
        { baris: [6, 7, 8, 9], teks: 'Task ordinal dengan K kelas butuh K−1 logit ("lebih dari tingkat k?"). Task biasa butuh K logit. Input d + 2 = embedding + luas + rasio.', tensor: [{ nama: 'kepala[kesehatan]', bentuk: '258→256→4' }] },
        { baris: [11, 12, 13, 14], teks: 'Fitur geometri dari kotak (di-detach di kode asli supaya head tidak menggeser kotak).', tensor: [{ nama: 'x', bentuk: 'B×Q×258' }] },
        { baris: [15], teks: 'Satu output per task aktif.', tensor: [{ nama: 'pred_kedewasaan', bentuk: 'B×Q×4' }, { nama: 'pred_kesehatan', bentuk: 'B×Q×4' }] },
        { baris: [17, 18], teks: 'Hook di LWDETR. hs ditangkap oleh hook kedua pada [[transformer]] (output[0]) dan disimpan sementara di atribut modul.', tensor: [{ nama: 'hs', bentuk: '4×B×Q×256' }] },
        { baris: [19, 20, 21, 22], teks: 'Prediksi ditambahkan ke layer terakhir **dan** setiap aux layer, supaya loss atribut juga mengawasi layer awal (sama seperti loss deteksi).' },
        { baris: [24, 25, 26], teks: 'Di criterion: ambil label pohon pasangan, buang yang −1, lalu cross-entropy hanya pada sisanya.', tensor: [{ nama: 'y', bentuk: 'M' }] },
        { baris: [27], teks: 'Kendall: ½e^(−s)·L + ½s. Optimum s* = ln L, sehingga task dengan loss besar mendapat bobot kecil.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Training bertahap',
      isi: `Head baru diinisialisasi acak, dan gradien awalnya besar. Jika langsung dilatih bersama seluruh model, gradien itu bisa merusak detektor yang sudah bagus. Maka:

| Fase | Yang dilatih | LR |
|---|---|---|
| A | Stage 1 penuh (detektor) | default |
| B | hanya head tugas + heatmap | ×10 (grup optimizer sendiri) |
| C | + decoder layer 2–3 + class_embed + bbox_embed | 2e-5 |

Implementasinya: callback Lightning [[BekukanBertahap]] mengatur [[requires_grad]] di awal setiap epoch. Semua parameter sudah masuk optimizer sejak awal; parameter beku hanya tidak punya gradien, dan AdamW melewatinya. Aktifkan task hanya bila setiap kelasnya punya ≥200 label. Label jarak bisa dibuat otomatis dari analisis geometri (pelajaran berikut).`,
    },
    kuis('Kenapa loss atribut dihitung memakai indeks Hungarian yang sama dengan deteksi, bukan dengan matcher terpisah?', ['Supaya lebih cepat', 'Supaya atribut menempel pada query yang memang memegang pohon itu; matcher terpisah bisa memberi atribut pohon A ke query yang mendeteksi pohon B', 'Karena matcher tidak bisa menangani label −1', 'Karena Kendall memerlukannya'], 1, 'Query yang mendeteksi pohon harus juga menjelaskan atribut pohon itu. Saat inferensi, atribut dibaca dari query yang sama dengan kotaknya.'),
    kuis('Dengan uncertainty weighting, loss panen (label bising) tetap tinggi sepanjang training. Apa yang terjadi pada bobot efektifnya ½e^(−s)?', ['Naik', 'Turun, karena s bergerak ke ln L yang besar', 'Tetap 0,5', 'Menjadi negatif'], 1, 'Turunan nol saat s = ln L. Loss besar → s besar → bobot kecil. Task bising tidak mendominasi gradien.'),
  ],
};

const R14: Pelajaran = {
  id: 'rd-14',
  judul: 'Inferensi kebun: tiling, merge, jarak tanam',
  ringkas: 'Dari tile ke scene utuh, menggabungkan duplikat, lalu membaca pola tanam dengan Delaunay.',
  menit: 25,
  langkah: [
    {
      jenis: 'visual', judul: 'Memindai scene dengan tile', komponen: 'tiling',
      pengantar: 'Scene besar dipotong menjadi tile dengan overlap, setiap tile diprediksi, lalu deteksi digabung. Warna titik = tile asalnya. Pohon di zona overlap terdeteksi dua sampai empat kali.',
      tugas: ['Tekan **Pindai tile** dan lihat deteksi mentah bertambah.', 'Ganti ke **Setelah merge**. Bandingkan dengan jumlah pohon asli.', 'Set overlap 0. Apakah ada pohon di garis potong yang hilang?'],
    },
    {
      jenis: 'materi', judul: 'Merge dan analisis jarak',
      isi: `**Merge**: urutkan deteksi menurut skor; simpan satu, buang deteksi lain yang pusatnya dalam radius 0,4 × jarak tanam (±3,6 m). Lebih andal daripada NMS berbasis IoU untuk crown yang saling bersentuhan.

**Jarak tanam** dari pusat pohon dalam meter (piksel × GSD, atau transform rasterio untuk GeoTIFF):

- jarak ke tetangga terdekat (kd-tree),
- **jarak tepi crown** = jarak pusat − r₁ − r₂ (melanjutkan proyek jarak tanam sebelumnya),
- status: rapat (< 0,6 × 9 m), renggang (> 1,4 × 9 m), normal,
- **triangulasi Delaunay**: pola segitiga sama sisi 9 m terlihat sebagai jaring segitiga seragam. Sisi 1,5–3,5 × 9 m menandai **celah** (pohon hilang, kandidat sisipan).`,
    },
    {
      jenis: 'visual', judul: 'Membaca pola tanam', komponen: 'jarak',
      pengantar: 'Titik = pusat pohon (hijau normal, merah rapat, kuning renggang). Garis = triangulasi Delaunay; biru tebal = celah. Klik pohon untuk melihat jarak pusat dan jarak tepinya.',
      tugas: ['Naikkan **Pohon hilang** ke 20%. Bagaimana jumlah sisi celah berubah?', 'Ganti ukuran ke **Tepi crown**. Kenapa median-nya jauh lebih kecil dari 9 m?'],
    },
    kuis('Kenapa merge antar-tile memakai jarak pusat, bukan IoU?', ['Karena IoU tidak bisa dihitung antar-tile', 'Karena crown yang bersentuhan bisa punya IoU tinggi walau pohonnya berbeda, sementara dua deteksi pohon yang sama selalu berpusat hampir sama', 'Karena lebih lambat', 'Karena RF-DETR tidak menghasilkan kotak'], 1, 'Untuk objek padat berbentuk bulat, jarak pusat adalah kriteria identitas yang lebih tepat.'),
  ],
};

const R15: Pelajaran = {
  id: 'rd-15',
  judul: 'Memasang semuanya dari Colab',
  ringkas: 'Teknik patch tanpa mengedit package, hyperparameter final, dan memilih L4 atau A100.',
  menit: 30,
  langkah: [
    {
      jenis: 'bedah', judul: 'Bedah: _init_sawit', sumber: 'rf_detr_sawit_v2.ipynb · bagian 4 (kode milik kita)', kode: KODE_PASANG,
      pengantar: 'Satu fungsi yang membungkus konstruktor modul training RF-DETR dan memasang semua modifikasi.',
      langkah: [
        { baris: [1, 2], teks: 'Panggil konstruktor asli dulu: model, bobot pretrained, criterion, dan postprocess dibuat seperti biasa.' },
        { baris: [3, 4], teks: 'Tempel head heatmap (dan head tugas di Stage 2) sebagai submodule LWDETR, lalu daftarkan tiga forward hook. Submodule otomatis ikut [[state_dict]], optimizer, EMA, dan checkpoint.' },
        { baris: [5, 6], teks: '**Ganti class instance**: objek criterion yang sama, tetapi method-nya sekarang dari [[KriteriaSawit]]. Tidak ada re-init, jadi weight_dict dan matcher tetap. [[super()]] memanggil logika asli. Bonus: jalur loss ter-batch otomatis nonaktif karena [[type(self) is not SetCriterion]].' },
        { baris: [7], teks: '[[object.__setattr__]] menyimpan referensi head **tanpa** mendaftarkannya sebagai submodule criterion, supaya parameternya tidak terhitung dua kali.' },
        { baris: [8, 9, 10], teks: 'Matcher juga diganti class-nya. Hanya [[_compute_compact_detection_cost_matrix]] yang di-override; [[forward]] tidak, sehingga jalur matching cepat di GPU tetap dipakai.' },
        { baris: [11, 12, 13], teks: 'Bobot didaftarkan untuk layer terakhir, setiap aux layer, dan encoder. Kesalahan notebook lama tidak terulang.' },
        { baris: [14], teks: 'Loss baru didaftarkan di [[losses]] sehingga [[get_loss]] memanggilnya untuk setiap layer.' },
        { baris: [16], teks: 'Pasang. Semua [[RFDETRLarge.train()]] berikutnya memakai modul yang sudah dimodifikasi.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Hyperparameter final dan pilihan GPU',
      isi: `| Parameter | Nilai | Alasan |
|---|---|---|
| resolution | 704 (L4), 768–896 (A100) | memori attention global naik kuadratik terhadap token |
| num_queries | 1,5 × pohon maks/tile | mencegah query starvation |
| group_detr | 13, atau 8 jika Q > 500 | memori decoder ∝ Q × G |
| lr / lr_encoder | 1e-4 / 1,2e-4 | LR rendah menjaga pengetahuan DINOv2; backbone tetap perlu adaptasi ke citra satelit |
| lr_vit_layer_decay | 0,8 | blok awal hampir beku, blok akhir paling banyak berubah |
| batch × accum | 4 × 4 | batch efektif 16; LayerNorm membuat akumulasi setara batch besar |
| epochs | 150 + early stopping EMA | dataset kecil + multi-scale butuh > 100 epoch |
| scheduler | konstan + EMA | sesuai paper; EMA berperan sebagai annealing |

**L4 vs A100**: attention dan deformable sampling bersifat memory-bound. A100 punya bandwidth ±5× dan BF16 ±2,6× L4, sehingga biasanya 2–3× lebih cepat per langkah. Tarif compute unit Colab ±3,2× lebih mahal, jadi biaya per pekerjaan kurang lebih sama. A100 membeli **waktu** dan **VRAM** (resolusi 896, Q 800+, batch 16). Pakai L4 untuk eksplorasi dan ablasi, A100 untuk run final. Ukur sendiri dengan sel benchmark di notebook.`,
    },
    kuis('Kenapa kita mengganti class criterion ([[kr.__class__ = KriteriaSawit]]) daripada membuat criterion baru?', ['Karena Python melarang membuat criterion baru', 'Supaya objek yang sudah dikonfigurasi (weight_dict, matcher, num_classes, group_detr) tetap dipakai tanpa harus meniru signature __init__ yang bisa berubah antar-versi', 'Supaya lebih cepat di GPU', 'Karena Lightning hanya menerima objek lama'], 1, 'Teknik ini tahan terhadap perubahan konstruktor di versi rfdetr berikutnya, selama nama method yang di-override tetap sama. Itu sebabnya notebook juga mencetak signature method lewat inspect.'),
    kuis('Kapan A100 benar-benar diperlukan untuk RF-DETR Large sawit?', ['Selalu, L4 tidak bisa menjalankan Large', 'Saat resolusi ≥ 768–896, query 800+, atau batch 16 tanpa akumulasi, dan saat waktu tunggu lebih penting daripada biaya', 'Hanya untuk inferensi', 'Hanya untuk Stage 2 fase B'], 1, 'L4 24 GB cukup untuk 704 px, Q ≤ 600, batch 4×4. A100 memberi ruang VRAM dan kecepatan untuk run final.'),
  ],
};

export default [R12, R13, R14, R15];
