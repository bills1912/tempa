/** Kursus RF-DETR — Bab 3: query, encoder two-stage, decoder deformable, Group DETR. */
import type { Pelajaran } from './tipe.ts';
import { KODE_HEAD, KODE_PROPOSAL, SUMBER, kuis } from './rfdetr-bantu.ts';

const R05: Pelajaran = {
  id: 'rd-05',
  judul: 'Two-stage: setiap token adalah calon pohon',
  ringkas: 'Proposal dari encoder, pemilihan top-K, dan bahaya query starvation di kebun rapat.',
  menit: 30,
  langkah: [
    {
      jenis: 'cerita', judul: 'Blok yang "bolong"',
      dialog: [
        { siapa: 'dika', teks: 'Ini hasil deteksi blok B7. Bagian kiri lengkap, bagian kanan kosong sama sekali. Padahal pohonnya jelas.' },
        { siapa: 'ratna', teks: 'Tile-nya berapa piksel, dan GSD-nya berapa?' },
        { siapa: 'dika', teks: 'Tile 1024, GSD 0,5. Di-resize ke 704.' },
        { siapa: 'kamu', teks: '1024 × 0,5 = 512 m per sisi. Itu ±26 ha. Dengan 143 pohon per hektar, ada sekitar 3.700 pohon dalam satu tile.' },
        { siapa: 'ratna', teks: 'Dan query-nya 300. Model tidak salah melihat; ia kehabisan query. Mari kita lihat dari mana query itu berasal.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Dari memory ke query',
      isi: `RF-DETR memakai skema **two-stage** (warisan Deformable DETR/DINO):

1. Setiap token memory (1.936 token pada 704 px) menjadi **proposal**: anchor di pusat sel grid dengan ukuran awal **5% sisi gambar** (0,05 × 704 ≈ 35 px).
2. Head kecil memberi setiap proposal **skor kelas** ([[enc_out_class_embed]]) dan **koreksi kotak** ([[enc_out_bbox_embed]]).
3. Diambil **top-K** proposal terbaik, dengan K = [[num_queries]], **per grup**. Kotaknya menjadi **reference point** awal decoder.

Jadi query bukan vektor acak: ia adalah **proposal terbaik dari encoder**. Proposal ini juga dilatih dengan loss sendiri (sufiks [[_enc]] di weight_dict).

Untuk sawit ada dua implikasi:

- **Query starvation**: jika pohon di tile lebih banyak dari K, sebagian pohon tidak punya query sama sekali.
- **Ukuran anchor awal**: 35 px kira-kira sebesar crown setelah upsample (±50 px). Crown 12 px tanpa upsample jauh lebih kecil dari anchor, sehingga regresi kotak harus bekerja lebih keras.`,
      rumus: [
        { r: 'luas tile = (piksel × GSD)²   →   pohon ≈ luas[ha] × 143', arti: '143 pohon/ha = pola segitiga 9 m: 10.000 / (9² · sin 60°).' },
        { r: 'num_queries ≥ 1,5 × pohon maks per tile', arti: 'Margin 50% karena di awal training banyak query masih menempel ke objek yang sama.' },
      ],
    },
    {
      jenis: 'visual', judul: 'Simulator query starvation', komponen: 'kelaparan',
      pengantar: 'Lingkaran hijau = pohon yang masih kebagian query. Tanda silang merah = pohon yang mustahil terdeteksi karena query habis. Panel kanan menghitung luas tile, jumlah pohon, dan ukuran crown setelah di-resize ke 704 px.',
      tugas: [
        'Set GSD 0,5 dan tile 1024. Berapa persen recall maksimum dengan 300 query?',
        'Turunkan tile ke 256. Perhatikan jumlah pohon **dan** ukuran crown di input.',
        'Cari kombinasi tile & num_queries yang membuat semua pohon hijau dan crown ≥ 3 patch.',
      ],
    },
    {
      jenis: 'bedah', judul: 'Bedah: proposal dan top-K', sumber: `${SUMBER} · models/transformer.py`, kode: KODE_PROPOSAL,
      pengantar: 'Pembuatan proposal dari grid fitur, lalu pemilihan top-K per grup. Contoh: batch 4, resolusi 704 (grid 44×44), num_queries 300.',
      langkah: [
        { baris: [1, 2, 3], teks: 'Untuk setiap level fitur (Large hanya punya satu: P4) dibuat grid proposal.', tensor: [{ nama: 'memory', bentuk: '4×1936×256' }] },
        { baris: [4, 5], teks: 'Koordinat setiap sel grid (x, y).', tensor: [{ nama: 'grid', bentuk: '44×44×2' }] },
        { baris: [6], teks: 'Pusat sel dinormalisasi ke [0, 1]: (indeks + 0,5) / ukuran grid.', tensor: [{ nama: 'proposals_grid', bentuk: '1×44×44×2' }] },
        { baris: [7, 8], teks: 'Lebar dan tinggi awal **0,05** (5% gambar). Setiap proposal = (cx, cy, 0,05, 0,05).', tensor: [{ nama: 'output_proposals', bentuk: '4×1936×4', arti: 'satu anchor per token' }] },
        { baris: [11, 12], teks: 'Per grup: memory dilewatkan Linear + LayerNorm milik grup itu.', tensor: [{ nama: 'tgt', bentuk: '4×1936×256' }] },
        { baris: [13], teks: 'Skor kelas setiap proposal.', tensor: [{ nama: 'enc_class', bentuk: '4×1936×C' }] },
        { baris: [14], teks: 'Ambil indeks 300 proposal berskor tertinggi (skor maksimum lintas kelas).', tensor: [{ nama: 'topk', bentuk: '4×300', arti: 'indeks token terpilih' }] },
        { baris: [15, 16], teks: 'Ambil fitur dan anchor milik token terpilih.', tensor: [{ nama: 'tgt_k', bentuk: '4×300×256' }, { nama: 'prop_k', bentuk: '4×300×4' }] },
        { baris: [17, 18, 19], teks: '**Bbox reparameterization**: pusat digeser sebanding ukuran anchor (Δ·wh), ukuran dikali exp(Δ). Cara ini membuat koreksi bebas skala.', tensor: [{ nama: 'delta', bentuk: '4×300×4' }] },
        { baris: [20], teks: 'Reference point awal decoder. [[detach()]] memutus gradien supaya decoder tidak mendorong balik ke pemilihan proposal. Proposal punya loss sendiri ([[loss_*_enc]]).', tensor: [{ nama: 'refpoint_g', bentuk: '4×300×4', arti: '13 grup digabung → 4×3900×4' }] },
      ],
    },
    kuis('Tile 512 px pada GSD 0,3 m dengan kerapatan 143 pohon/ha. Berapa perkiraan jumlah pohonnya?', ['±140', '±340', '±530', '±1.770'], 1, '512 × 0,3 = 153,6 m; luas 2,36 ha; × 143 ≈ 337 pohon. num_queries 300 sudah tidak cukup.'),
    kuis('Apa ukuran awal (w, h) setiap proposal encoder sebelum dikoreksi?', ['16×16 piksel', '5% dari sisi gambar', 'Ukuran rata-rata objek di dataset', 'Satu window penuh'], 1, '[[wh = ones * 0.05 * 2**lvl]]. Pada 704 px itu ±35 px. Koreksinya dipelajari oleh enc_out_bbox_embed.'),
  ],
};

const R06: Pelajaran = {
  id: 'rd-06',
  judul: 'Decoder: deformable attention & prediksi per layer',
  ringkas: 'Setiap query hanya mengambil 32 titik sampel di sekitar reference box yang tetap, dan setiap layer memberi prediksi sendiri.',
  menit: 30,
  langkah: [
    {
      jenis: 'materi', judul: 'Satu layer decoder',
      isi: `Decoder RF-DETR Large punya **4 layer**. Setiap layer melakukan tiga hal pada setiap query:

1. **Self-attention antar-query** (8 head). Query saling berkomunikasi: "aku sudah memegang pohon ini, kamu cari yang lain." Ini cara DETR menghindari duplikat. Attention dibatasi **di dalam grup** (lihat pelajaran berikut).
2. **Deformable cross-attention** (16 head, 2 titik per head, 1 level). Daripada melihat 1.936 token, setiap head memprediksi **offset** dua titik di sekitar reference box, mengambil fitur di titik itu dengan interpolasi bilinear, lalu menjumlahkannya dengan bobot. Total hanya **32 titik per query**.
3. **FFN** (256 → 2048 → 256).

Di Deformable DETR asli, reference box diperbarui setelah setiap layer (**iterative box refinement**). RF-DETR mematikannya: [[lite_refpoint_refine=True]], jadi reference box dari two-stage dipakai **apa adanya oleh keempat layer**, dan [[query_pos]] (hasil [[ref_point_head]]) cukup dihitung sekali. Yang berkembang dari layer ke layer adalah **embedding query**. Karena offset titik sampel diprediksi dari query, titik sampel makin mengarah ke crown walau reference-nya tetap. Kotak setiap layer = [[bbox_embed]](hs_l) direparameterisasi terhadap reference yang sama. Pilihan ini lebih murah dan stabil; ketelitian kotak dibebankan ke two-stage yang sudah memberi proposal bagus.

Setiap layer juga menghasilkan prediksi sendiri ([[aux_outputs]]) yang ikut dihitung loss-nya. Keuntungannya, decoder bisa "dipotong" saat inferensi, dan ini yang dipakai NAS di paper RF-DETR.`,
      rumus: [
        { r: 'p_hk = ref_xy + Δp_hk / n_points · ref_wh · 0,5', arti: 'Lokasi sampel ke-k head ke-h. Offset dalam satuan ukuran reference box, jadi crown kecil diambil sampelnya rapat dan crown besar lebih lebar.' },
        { r: 'out_q = Σ_h W_h · Σ_k A_hk · fitur(p_hk)', arti: 'A_hk = bobot attention (softmax atas titik-titik head h).' },
      ],
    },
    {
      jenis: 'visual', judul: 'Satu query mendekati crown', komponen: 'deformable',
      pengantar: 'Kotak hijau putus-putus = crown sebenarnya. Kotak tebal = reference box query. Lingkaran oranye = titik sampel deformable attention (ukuran = bobot). Reference box (putih) tetap; putar untuk melihat titik sampel dan prediksi kotak tiap layer makin pas walau reference tidak bergeser.',
      tugas: [
        'Tekan **Jalankan per layer**. Di layer mana prediksi kotak sudah hampir pas, padahal reference tidak bergerak?',
        'Naikkan **Head yang ditampilkan** ke 16. Ada berapa titik sampel?',
        'Perhatikan titik sampel bergeser ke crown: itu kerja offset yang diprediksi dari embedding query.',
      ],
    },
    {
      jenis: 'bedah', judul: 'Bedah: LWDETR.forward', sumber: `${SUMBER} · models/lwdetr.py`, kode: KODE_HEAD,
      pengantar: 'Dari citra ke dict prediksi. Contoh: batch 4, 704 px, num_queries 300, 13 grup, mode training.',
      langkah: [
        { baris: [1, 2, 3], teks: 'Backbone (DINOv2 + projector) menghasilkan peta fitur P4 dan position encoding.', tensor: [{ nama: 'srcs[0]', bentuk: '4×256×44×44' }] },
        { baris: [4, 5, 6], teks: 'Saat training, **semua** query dari 13 grup dipakai. [[refpoint_embed]] dan [[query_feat]] adalah parameter yang dipelajari, lalu digabung dengan proposal top-K encoder di dalam transformer.', tensor: [{ nama: 'refpoint', bentuk: '3900×4' }, { nama: 'query_feat', bentuk: '3900×256' }] },
        { baris: [7, 8, 9], teks: 'Saat inferensi hanya 300 baris pertama (grup 0).' },
        { baris: [10], teks: 'Transformer menjalankan two-stage selection dan 4 layer decoder. [[hs]] menyimpan embedding **setiap** layer.', tensor: [{ nama: 'hs', bentuk: '4×4×3900×256', arti: 'layer × batch × query × dim' }, { nama: 'ref_unsigmoid', bentuk: '4×4×3900×4' }] },
        { baris: [11, 12, 13, 14], teks: 'Reparameterisasi kotak: delta relatif terhadap reference. Pusat bergeser Δ·wh, ukuran dikali exp(Δ).', tensor: [{ nama: 'outputs_coord', bentuk: '4×4×3900×4', arti: 'cx, cy, w, h ternormalisasi' }] },
        { baris: [15], teks: '[[class_embed]] satu Linear 256 → jumlah kelas.', tensor: [{ nama: 'outputs_class', bentuk: '4×4×3900×C' }] },
        { baris: [16], teks: 'Prediksi utama = layer terakhir.', tensor: [{ nama: 'pred_logits', bentuk: '4×3900×C' }, { nama: 'pred_boxes', bentuk: '4×3900×4' }] },
        { baris: [17], teks: 'Tiga layer sebelumnya menjadi [[aux_outputs]] (loss bersufiks _0, _1, _2).' },
        { baris: [18, 19], teks: 'Proposal encoder ikut dikembalikan sebagai [[enc_outputs]] (loss bersufiks _enc). Inilah titik yang nanti kita "kait" dengan forward hook untuk menambah head multi-task.' },
      ],
    },
    kuis('Berapa titik sampel yang diambil satu query dalam satu layer deformable cross-attention RF-DETR Large?', ['1.936', '256', '32', '4'], 2, '16 head × 2 titik × 1 level fitur = 32. Bandingkan dengan 1.936 token kalau memakai attention penuh.'),
    kuis('Kenapa offset sampel dihitung relatif terhadap ukuran reference box?', ['Supaya lebih cepat di GPU', 'Supaya pola sampling otomatis menyesuaikan skala objek: crown kecil disampel rapat, crown besar disampel lebar', 'Karena DINOv2 memerlukannya', 'Supaya tidak perlu position embedding'], 1, 'Satu set bobot offset bisa dipakai untuk TBM kecil maupun TM besar.'),
  ],
};

const R07: Pelajaran = {
  id: 'rd-07',
  judul: 'Group DETR: 13 detektor yang berbagi bobot',
  ringkas: 'Lebih banyak query positif saat training tanpa NMS saat inferensi.',
  menit: 20,
  langkah: [
    {
      jenis: 'materi', judul: 'Masalah supervisi 1-ke-1',
      isi: `Dengan matching 1-ke-1, setiap pohon hanya memberi sinyal positif ke **satu** query. Ratusan query lain hanya belajar "bukan objek". Sinyal positifnya sedikit, sehingga DETR terkenal lambat konvergen.

**Group DETR** membuat **G salinan** set query (RF-DETR: G = 13) yang memakai bobot decoder yang **sama**. Self-attention dibatasi di dalam grup, dan Hungarian matching dilakukan **per grup**. Setiap pohon jadi punya 13 query positif, satu di setiap grup. Saat inferensi hanya grup pertama yang dipakai, sehingga tetap tidak ada duplikat dan tidak perlu NMS.

Biayanya ada di memori: decoder memproses Q × G query. Dengan Q = 900, menurunkan G ke 6–8 menghemat banyak VRAM. **Menurunkan G aman** untuk bobot pretrained (baris tambahan dibuang). **Menaikkan G tidak aman**: [[refpoint_embed]] berubah bentuk dan baris barunya acak.`,
      poin: [
        'Jumlah query positif per step = G × jumlah pohon.',
        'num_boxes (pembagi loss) juga dikali G, jadi skala loss tetap.',
        'Config: ModelConfig.group_detr (default 13).',
      ],
    },
    {
      jenis: 'visual', judul: 'Grup, matching, dan mask attention', komponen: 'grup',
      pengantar: 'Kiri: setiap baris adalah satu grup query; huruf menunjukkan query yang dipasangkan ke pohon A, B, C. Kanan: pola self-attention decoder; hanya kotak berwarna yang saling melihat. Di kode, ini bukan mask: 13 grup dipindah ke dimensi batch ([[13×300×256]]) sehingga attention otomatis terpisah per grup.',
      tugas: ['Geser group_detr dari 1 ke 13 dan amati jumlah query positif.', 'Ganti ke mode **Inferensi**. Berapa grup yang tersisa?'],
    },
    kuis('Kenapa query dari grup berbeda tidak boleh saling melihat di self-attention?', ['Untuk menghemat memori saja', 'Supaya setiap grup berperilaku seperti detektor independen; kalau saling melihat, grup bisa "berbagi" pohon dan pola anti-duplikat rusak', 'Karena jumlah head tidak cukup', 'Karena grup memakai bobot berbeda'], 1, 'Pemisahan grup (lewat reshape ke dimensi batch) menjaga agar setiap grup belajar mendeteksi semua pohon sendiri. Saat inferensi kita hanya memakai satu grup, jadi grup itu harus mandiri.'),
  ],
};

export default [R05, R06, R07];
