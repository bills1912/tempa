/** Kursus RF-DETR — Bab 1 (gambaran besar) & Bab 2 (backbone: dari piksel menjadi token). */
import type { Pelajaran } from './tipe.ts';
import { KODE_PATCH, SUMBER, kuis } from './rfdetr-bantu.ts';

const R01: Pelajaran = {
  id: 'rd-01',
  judul: 'Misi kebun: dari citra menjadi kotak',
  ringkas: 'Kenapa RF-DETR, apa bedanya dengan YOLO, dan peta lengkap arsitekturnya.',
  menit: 25,
  langkah: [
    {
      jenis: 'cerita', judul: 'Permintaan dari koperasi sawit',
      dialog: [
        { siapa: 'narator', teks: 'Lab GeoAI Pustaka Lontar baru saja menerima citra **WorldView-3** satu kebun sawit 1.200 ha, resolusi 0,3–0,5 m per piksel.' },
        { siapa: 'ratna', teks: 'Koperasi minta empat hal: **jumlah pohon**, **umur** per blok, pohon yang **sakit atau mati**, dan **jarak tanam** yang bermasalah. Kita mulai dari yang paling dasar: menemukan setiap pohon.' },
        { siapa: 'dika', teks: 'Saya sudah melatih RF-DETR Large pakai API bawaan. Skornya lumayan, tapi di blok yang rapat banyak pohon yang tidak terdeteksi.' },
        { siapa: 'kamu', teks: 'Berarti kita harus paham dulu isi modelnya, bukan cuma memanggil [[train()]].' },
        { siapa: 'ratna', teks: 'Tepat. Di kursus ini kita bedah RF-DETR dari piksel sampai kotak. Kamu akan melihat bagaimana citra dipotong jadi patch, bagaimana token saling memperhatikan, bagaimana query memilih pohon, dan bagaimana loss mengajari semuanya. Setelah itu baru kita modifikasi untuk sawit.' },
        { siapa: 'dika', teks: 'Dan semua modifikasinya dari Colab, tanpa mengedit source package. Itu janji kita.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Deteksi sebagai himpunan (set prediction)',
      isi: `Detektor klasik seperti YOLO memprediksi **ribuan kotak kandidat** dari anchor/grid, lalu membuang duplikat dengan **NMS** (Non-Maximum Suppression). Di kebun sawit yang crown-nya saling bersentuhan, NMS bisa membuang pohon asli karena kotaknya overlap dengan tetangga.

Keluarga **DETR** (DEtection TRansformer) bekerja berbeda. Model mengeluarkan **himpunan berukuran tetap**: Q prediksi dari Q **object query**. Saat training, setiap pohon dipasangkan **tepat satu-satu** dengan satu query lewat **Hungarian matching**. Query yang tidak kebagian pohon belajar mengatakan "tidak ada objek". Hasilnya model belajar sendiri untuk tidak membuat duplikat, sehingga **tidak perlu NMS**.

**RF-DETR** (Roboflow, ICLR 2026) adalah DETR real-time yang dibangun dari LW-DETR:

- backbone **DINOv2** (Vision Transformer hasil self-supervised pada 142 juta gambar) dengan windowed attention,
- **projector** multi-skala ringan,
- encoder **two-stage** yang memilih proposal terbaik sebagai query awal,
- decoder dengan **deformable attention** yang hanya melihat beberapa titik di sekitar setiap kotak,
- trik training **Group DETR** dan loss **IA-BCE**.

Varian **Large** (versi 2026) hasil Neural Architecture Search: DINOv2-S, patch 16, 2×2 window, 4 decoder layer, 300 query, resolusi 704.`,
      poin: [
        'Satu query = paling banyak satu objek. Jumlah query = batas atas pohon per gambar.',
        'Tidak ada NMS: duplikat dicegah oleh matching 1-ke-1 saat training.',
        'Skor kelas di RF-DETR juga mengukur kualitas kotak (IA-BCE), bukan hanya "ini pohon".',
        'Semua bagian bisa di-patch dari luar package: criterion, matcher, head, dataset.',
      ],
    },
    {
      jenis: 'visual', judul: 'Peta arsitektur RF-DETR Large', komponen: 'arsitektur',
      pengantar: 'Setiap kotak adalah satu tahap di source code. Tekan **Alirkan data** untuk melihat bentuk tensor berubah dari citra 704×704 sampai menjadi deteksi. Klik kotak mana pun untuk melihat file, class/function, dan bentuk tensor masuk-keluarnya.',
      tugas: [
        'Putar mode **Inferensi** sampai selesai. Catat bentuk tensor setelah **Patch embed**.',
        'Ganti ke mode **Training**. Tahap mana yang menggantikan PostProcess?',
        'Klik **Top-K query** dan baca kenapa jumlah query penting untuk kebun rapat.',
      ],
      catatan: 'B = batch, Q = num_queries, G = group_detr (13). Saat training jumlah query aktif Q·G; saat inferensi hanya Q (grup pertama).',
    },
    {
      jenis: 'visual', judul: 'RF-DETR Explainer: data mengalir lewat setiap layer', komponen: 'explainer',
      pengantar: 'Model mini di browser menjalankan alur RF-DETR sungguhan pada citra kebun: patch embedding, 12 blok ViT, projector, encoder two-stage, top-K, empat layer decoder, dan PostProcess. Aliran berjalan otomatis; **arahkan kursor** ke peta mana pun untuk melihat bentuk tensor dan fungsi kodenya, **klik** untuk membuka animasi detail (kernel bergeser, attention per token, pengurutan top-K, titik sampel decoder).',
      tugas: [
        'Biarkan aliran berjalan sekali penuh, lalu arahkan kursor ke peta **Patch embed** kanal 0.',
        'Klik peta itu dan lihat kernel 16×16 bergeser mengisi peta token satu per satu.',
        'Buka **Decoder × 4**, pilih query yang skornya turun, dan cari garis ungu penekannya.',
        'Ganti citra ke **Rapat + sisipan**, lalu turunkan num_queries sampai pohon mulai terlewat.',
      ],
      catatan: 'Model mini memakai 256 px, 8 kanal dengan kernel yang bisa dibaca, dan satu grup query. Bentuk tensor model asli ada di setiap tooltip.',
    },
    kuis('Kenapa RF-DETR tidak membutuhkan NMS?', ['Karena memakai anchor yang tidak pernah overlap', 'Karena setiap objek dipasangkan dengan tepat satu query saat training (Hungarian matching), sehingga model belajar tidak membuat duplikat', 'Karena threshold skornya sangat tinggi', 'Karena backbone DINOv2 sudah menghapus duplikat'], 1, 'Matching 1-ke-1 menghukum query kedua yang menunjuk pohon yang sama (ia dianggap no-object). Lama-lama query belajar "berbagi tugas" sendiri.'),
    kuis('Satu tile berisi 420 pohon, model memakai num_queries = 300. Berapa pohon paling banyak yang bisa terdeteksi?', ['420', '300', '150', 'Tidak terbatas, karena ada 13 grup'], 1, 'Saat inferensi hanya grup pertama (300 query) yang dipakai, dan setiap query paling banyak satu objek. 120 pohon pasti terlewat. Ini disebut query starvation.'),
  ],
};

const R02: Pelajaran = {
  id: 'rd-02',
  judul: 'Patch embedding: piksel menjadi token',
  ringkas: 'Jendela 16×16 bergerak di atas citra, setiap patch menjadi vektor 384 dimensi.',
  menit: 30,
  langkah: [
    {
      jenis: 'materi', judul: 'Gambar dipotong-potong menjadi kata',
      isi: `Transformer bekerja pada **urutan token**, seperti kata dalam kalimat. Supaya gambar bisa diproses, Vision Transformer (ViT) memotongnya menjadi **patch** persegi berukuran P×P piksel. Untuk RF-DETR Large, **P = 16**.

Setiap patch berisi 16×16×3 = **768 angka**. Angka itu diratakan lalu dikalikan matriks bobot menjadi vektor **384 dimensi** (lebar DINOv2-S). Secara implementasi ini adalah **Conv2d(3, 384, kernel=16, stride=16)**: konvolusi yang tidak tumpang-tindih, sama persis dengan satu Linear yang diterapkan ke setiap patch.

Pada resolusi 704: 704 ÷ 16 = **44 patch per sisi**, total **1.936 token**.

Setelah itu ditambahkan:

- **token [CLS]** (ringkasan global, warisan DINOv2),
- **position embedding**: vektor yang memberi tahu "patch ini ada di baris 12, kolom 30". Tanpanya transformer tidak tahu susunan ruang. DINOv2 dilatih pada grid lain, jadi position embedding **diinterpolasi** ke grid 44×44.`,
      rumus: [
        { r: 'N_token = (H / P) × (W / P) = (704/16)² = 44² = 1.936', arti: 'Jumlah token naik **kuadratik** terhadap resolusi. Resolusi 896 menghasilkan 3.136 token.' },
        { r: 'token = W · vec(patch) + b,   W ∈ ℝ^(384 × 768)', arti: '768 = 16·16·3 nilai piksel (setelah normalisasi mean/std ImageNet).' },
      ],
      awas: 'Untuk sawit: crown dewasa pada GSD 0,5 m hanya ±18 px, atau **satu patch**. Bentuk pelepah, tekstur, dan gradasi warna teraduk menjadi satu vektor. Ini alasan utama kita melakukan tiling + upsample di Bab 5.',
    },
    {
      jenis: 'visual', judul: 'Jendela 16×16 yang bergerak', komponen: 'patch',
      pengantar: 'Kotak oranye adalah jendela patch. Panel kanan menunjukkan tiga tahap untuk patch yang sedang disorot: **piksel 16×16**, **vektor 768 angka**, dan **token 384 dimensi** hasil proyeksi linear. Proyeksinya dihitung sungguhan dari piksel citra; hanya bobotnya yang acak.',
      tugas: [
        'Tekan **Geser jendela** dan perhatikan token berubah saat jendela masuk ke crown versus tanah.',
        'Ganti **Skala crown** ke Asli GSD 0,5 m. Berapa patch yang menutupi satu crown sekarang?',
        'Tampilkan **Window 2×2**: grid dibagi empat window yang nanti diproses terpisah.',
      ],
    },
    {
      jenis: 'bedah', judul: 'Bedah: embedding dengan window', sumber: `${SUMBER} · models/backbone/dinov2_with_windowed_attn.py`, kode: KODE_PATCH,
      pengantar: 'Fungsi [[forward]] milik [[WindowedDinov2WithRegistersEmbeddings]]. Ikuti bentuk tensor untuk batch 4 gambar 704×704.',
      langkah: [
        { baris: [1, 2], teks: 'Masukan adalah batch citra ternormalisasi.', tensor: [{ nama: 'pixel_values', bentuk: '4×3×704×704', arti: 'B × kanal × tinggi × lebar' }] },
        { baris: [3], teks: '[[patch_embeddings]] = Conv2d kernel 16, stride 16, lalu diratakan. Setiap patch menjadi satu baris.', tensor: [{ nama: 'embeddings', bentuk: '4×1936×384', arti: '44·44 token, masing-masing 384 dimensi' }] },
        { baris: [4, 5], teks: 'Token [CLS] ditempel di depan setiap gambar.', tensor: [{ nama: 'embeddings', bentuk: '4×1937×384' }] },
        { baris: [6], teks: 'Position embedding DINOv2 diinterpolasi ke grid 44×44 lalu **dijumlahkan**. Bentuk tidak berubah, tetapi setiap token kini "tahu" posisinya.' },
        { baris: [7, 8, 9, 10], teks: 'Untuk Large, [[num_windows = 2]]. Grid patch 44×44.', tensor: [{ nama: 'n, h, w', bentuk: '2 × 44 × 44' }] },
        { baris: [11, 12], teks: 'CLS dipisah. Token piksel dikembalikan ke bentuk grid 2D.', tensor: [{ nama: 'piksel', bentuk: '4×44×44×384' }] },
        { baris: [13], teks: 'Trik reshape: baris dipecah menjadi (window-baris, baris-dalam-window), kolom menjadi (window-kolom, kolom-dalam-window). Window-baris digabung ke dimensi batch.', tensor: [{ nama: 'piksel', bentuk: '8×22×2×22×384', arti: '[B·wb, baris, wk, kolom, C]' }] },
        { baris: [14], teks: '[[permute]] memindahkan window-kolom ke depan sehingga isi satu window bersebelahan di memori.', tensor: [{ nama: 'piksel', bentuk: '8×2×22×22×384' }] },
        { baris: [15], teks: 'Sekarang setiap **window menjadi "gambar" tersendiri** di dimensi batch: 4 gambar × 4 window = 16, masing-masing 22·22 = 484 token.', tensor: [{ nama: 'piksel', bentuk: '16×484×384', arti: 'self-attention berjalan per baris batch, jadi otomatis hanya di dalam window' }] },
        { baris: [16, 17], teks: 'CLS disalin ke setiap window. Blok ViT windowed cukup memanggil attention biasa. Untuk blok global, tensor di-reshape balik menjadi 4×1936.', tensor: [{ nama: 'embeddings', bentuk: '16×485×384' }] },
      ],
    },
    kuis('Pada resolusi 768 (patch 16), berapa jumlah token gambar (tanpa CLS)?', ['1.936', '2.304', '2.916', '3.136'], 1, '768/16 = 48 patch per sisi, 48² = 2.304 token.'),
    kuis('Kenapa resolusi RF-DETR Large harus kelipatan 32?', ['Karena GPU hanya bisa memproses ukuran kelipatan 32', 'Karena jumlah patch per sisi (H/16) harus habis dibagi jumlah window per sisi (2)', 'Karena DINOv2 dilatih pada 320 px', 'Karena NMS memerlukannya'], 1, 'Grid patch dibagi 2×2 window, jadi H/16 harus genap. H harus kelipatan 16 × 2 = 32. Varian lama (patch 14, 4 window) butuh kelipatan 56.'),
  ],
};

const R03: Pelajaran = {
  id: 'rd-03',
  judul: 'Windowed vs global attention',
  ringkas: 'Kenapa sebagian blok hanya melihat window-nya, dan blok mana yang melihat seluruh kebun.',
  menit: 25,
  langkah: [
    {
      jenis: 'materi', judul: 'Self-attention dan biayanya',
      isi: `Di setiap blok ViT, setiap token membuat **query**, **key**, dan **value**. Bobot attention token i ke token j = softmax(q_i · k_j / √d). Token i lalu menjadi rata-rata berbobot dari value semua token. Dengan cara ini sebuah patch di tengah crown bisa "bertanya" ke patch di pelepahnya: apakah bentuknya bintang? apakah warnanya kuning?

Biayanya: setiap pasangan token dihitung, jadi **kuadratik** terhadap jumlah token. Pada 1.936 token, itu ±3,75 juta pasangan per head per blok.

**Windowed attention** membatasi pasangan ke dalam window 22×22 (484 token): 4 × 484² ≈ 0,94 juta pasangan, **4× lebih murah**. Kekurangannya, patch di window kiri atas tidak bisa melihat window kanan bawah.

RF-DETR menyelang-nyeling: blok **3, 6, 9** (indeks dari 0) memakai **global attention**, sembilan blok lainnya windowed. Fitur untuk detektor diambil dari blok **3, 6, 9, 12** ([[out_feature_indexes]]).`,
      rumus: [
        { r: 'Attn(Q,K,V) = softmax(QKᵀ / √d) · V', arti: 'd = dimensi per head (384 / 6 head = 64 di DINOv2-S).' },
        { r: 'global: T² = 1.936² ≈ 3,75 jt   |   window: 4 × 484² ≈ 0,94 jt', arti: 'Per head per blok. Memori dan waktu sebanding dengan angka ini.' },
      ],
      poin: [
        'Window = efisiensi. Global = konteks jarak jauh (barisan tanam, pola segitiga 9 m).',
        'Blok windowed: compute_window_block_indexes([3,6,9,12]) = [0,1,2,4,5,7,8,10,11].',
      ],
    },
    {
      jenis: 'visual', judul: 'Siapa melihat siapa', komponen: 'atensi',
      pengantar: 'Kotak kuning adalah token query. Warna oranye menunjukkan bobot attention-nya ke token lain (ilustrasi: token yang warnanya mirip dan dekat diberi bobot lebih). Pilih blok di bawah gambar.',
      tugas: [
        'Pilih **blok 2** (windowed). Klik token di dekat garis tengah. Apakah ia bisa melihat crown di seberang garis?',
        'Pilih **blok 3** (global). Klik token yang sama. Apa yang berubah?',
        'Klik token di tanah kosong, lalu di tengah crown. Bandingkan pola bobotnya.',
      ],
    },
    kuis('Pada blok windowed RF-DETR Large (704 px), sebuah token bisa melakukan attention ke berapa token gambar?', ['1.936', '484', '256', '16'], 1, 'Satu window berisi 22×22 = 484 token. Token hanya melihat window-nya sendiri.'),
    kuis('Apa fungsi tiga blok global attention bagi deteksi sawit?', ['Mempercepat inferensi', 'Menyambungkan informasi antar-window sehingga konteks seperti barisan tanam dan pola segitiga ikut terbaca', 'Mengurangi jumlah parameter', 'Menggantikan position embedding'], 1, 'Tanpa blok global, fitur di tepi window tidak tahu apa yang ada di window sebelah. Konteks pola tanam membantu membedakan crown asli dari semak di antara barisan.'),
  ],
};

const R04: Pelajaran = {
  id: 'rd-04',
  judul: 'Projector dan aliran bentuk tensor',
  ringkas: 'Dari empat peta fitur ViT menjadi satu memory 256 kanal, lalu ke decoder.',
  menit: 20,
  langkah: [
    {
      jenis: 'materi', judul: 'Multi-scale projector',
      isi: `Empat peta fitur dari blok 3, 6, 9, 12 (masing-masing 384×44×44) **digabung pada kanal** menjadi 1.536 kanal. Blok **C2f** (cross-stage partial bottleneck ala YOLOv8) memadatkannya menjadi **256 kanal**, diakhiri LayerNorm. Hasilnya peta fitur **P4** (stride 16) berukuran 256×44×44.

Kenapa empat blok? Blok awal menyimpan detail lokal (tepi pelepah, tekstur), blok akhir menyimpan makna (ini crown, itu jalan). Detektor butuh keduanya.

Large hanya memakai **satu level** (P4). Varian lama memakai P3 dan P5 juga. Konsekuensi untuk sawit: resolusi spasial fitur = 1/16 input. Crown 18 px tanpa upsample hanya menempati ±1 sel fitur. Setelah upsample (crown ±50 px), ia menempati ±3×3 sel.

Peta 256×44×44 diratakan menjadi **memory** 1.936×256: daftar token yang akan "ditanya" oleh decoder.`,
      rumus: [{ r: 'memory = LN(C2f(concat[f₃, f₆, f₉, f₁₂]))   ∈ ℝ^(B × 1936 × 256)', arti: 'File: models/backbone/projector.py, class MultiScaleProjector.' }],
    },
    {
      jenis: 'visual', judul: 'Kalkulator bentuk tensor', komponen: 'tensor',
      pengantar: 'Atur resolusi, batch, jumlah query, dan grup. Bentuk dan jumlah elemen setiap tahap dihitung ulang. Panel kanan memperkirakan memori skor attention, yang sering menjadi penyebab out of memory.',
      tugas: [
        'Naikkan resolusi dari 704 ke 896. Berapa kali lipat memori attention global?',
        'Ganti mode ke **Inferensi**. Apa yang terjadi pada jumlah query aktif?',
        'Set Q = 900 dan G = 13, lalu turunkan G ke 8. Bandingkan memori self-attention decoder.',
      ],
    },
    kuis('Berapa jumlah kanal setelah empat peta fitur ViT (masing-masing 384 kanal) digabung, sebelum C2f?', ['384', '768', '1.536', '256'], 2, '4 × 384 = 1.536. C2f lalu memadatkannya ke 256 (hidden_dim decoder).'),
    kuis('Saat inferensi dengan num_queries = 500 dan group_detr = 13, berapa query yang benar-benar diproses decoder?', ['6.500', '500', '13', '38'], 1, 'Grup tambahan hanya ada saat training. Saat eval, [[refpoint_embed.weight[:num_queries] ]] hanya mengambil grup pertama.'),
  ],
};

export default [R01, R02, R03, R04];
