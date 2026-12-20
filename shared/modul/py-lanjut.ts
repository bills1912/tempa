/** Modul Belajar Python Level 2–5 dalam format materi + 5 task, dibangun dari pelajaran lama (python-1.ts … python-5.ts). */
import { h, p, poin } from './penjelasan/bantu.ts';
import { kelompokLama } from './py-konversi.ts';
import { PY_PEMULA } from './python-1.ts';
import { PY_NUMPY, PY_PANDAS } from './python-2.ts';
import { PY_EDA } from './python-3.ts';
import { PY_SKLEARN } from './python-4.ts';
import { PY_DARI_NOL, PY_INDUSTRI } from './python-5.ts';
import { modulTask, type MateriMasukan, type Modul, type Soal } from './tipe.ts';

const CARA = [
  h('Cara belajar di modul ini'),
  p('Setiap materi berisi bacaan lalu 5 task. Task awal meminta satu function saja (function lain sudah lengkap di starter dan boleh kamu baca sebagai contoh), task terakhir meminta seluruh pelajaran dari awal. Test memeriksa function yang diminta beserta kerapian PEP 8.'),
];

/** Alat yang dipakai task tetapi belum dijelaskan di bacaan lama: ditambahkan otomatis ke materi yang memakainya. */
const KAMUS: Record<string, string> = {
  capitalize: '`teks.capitalize()` menjadikan huruf pertama besar dan sisanya kecil.',
  'try': '`try: ... except NamaError: ...` menjalankan kode dan menangkap error tertentu bila terjadi.',
  genexp: 'Generator expression `sum(x for x in data)` mirip list comprehension tetapi tanpa kurung siku dan tidak membuat list sementara.',
  raise: '`raise ValueError("pesan")` sengaja memunculkan error bila input tidak valid.',
  fillna: '`df.fillna(nilai)` mengganti NaN dengan nilai tertentu.',
  concat: '`pd.concat([a, b])` menyambung beberapa DataFrame atau Series.',
  assign: '`df.assign(kolom_baru=...)` mengembalikan DataFrame baru dengan kolom tambahan.',
  mul: '`s.mul(100)` sama dengan `s * 100` dalam bentuk method sehingga bisa dirangkai.',
  sub: '`s.sub(x)` sama dengan `s - x`; `re.sub(pola, ganti, teks)` mengganti pola regex.',
  round: '`s.round(2)` membulatkan nilai Series atau DataFrame.',
  rename_axis: '`df.rename_axis("nama")` memberi nama pada index.',
  iterrows: '`df.iterrows()` menelusuri baris sebagai pasangan (index, Series); lambat untuk data besar.',
  difference: '`a.difference(b)` mengambil anggota a yang tidak ada di b (untuk set atau Index).',
  to_dict: '`s.to_dict()` mengubah Series/DataFrame menjadi dict.',
  corrwith: '`df.corrwith(s)` menghitung korelasi setiap kolom terhadap Series s.',
  describe: '`s.describe()` meringkas count, mean, std, min, kuartil, dan max.',
  fit_predict: '`model.fit_predict(X)` melatih lalu langsung mengembalikan label cluster.',
  permutation: '`rng.permutation(n)` mengacak urutan 0..n-1.',
  integers: '`rng.integers(a, b, size)` membuat bilangan bulat acak.',
  default_rng: '`np.random.default_rng(seed)` membuat generator acak yang hasilnya bisa diulang.',
  arange: '`np.arange(n)` membuat array 0..n-1.',
  concatenate: '`np.concatenate([a, b])` menyambung array.',
  flatnonzero: '`np.flatnonzero(mask)` mengembalikan index element yang True.',
  unique: '`np.unique(a)` mengambil nilai unik terurut.',
  maximum: '`np.maximum(a, b)` mengambil nilai terbesar per element.',
  getattr: '`getattr(obj, "nama")` mengambil atribut berdasarkan nama teks.',
  hypot: '`np.hypot(a, b)` menghitung akar(a² + b²) dengan stabil.',
  setdefault: '`d.setdefault(k, [])` mengembalikan d[k], membuatnya dulu bila belum ada.',
  math: '`import math` menyediakan fungsi matematika seperti `math.cos` dan `math.pi`.',
  Series: '`pd.Series(data)` membuat satu kolom data berlabel.',
  dropna: '`s.dropna()` membuang NaN.',
  to_frame: '`s.to_frame()` mengubah Series menjadi DataFrame satu kolom.',
  scipy: '`scipy.stats` berisi uji statistik seperti `mannwhitneyu` dan `chi2_contingency`.',
};

function lengkapiKamus(mt: MateriMasukan): MateriMasukan {
  const teks = JSON.stringify(mt.materi).toLowerCase();
  const ref = mt.task.map((t) => t.ref + "\n" + t.starter).join("\n");
  const pola: Record<string, RegExp> = { 'try': /^\s*try:/m, genexp: /\(\s*[^()]*\bfor\b[^()]*\bin\b/, raise: /\braise\b/, math: /import math/, scipy: /scipy/ };
  const perlu = Object.entries(KAMUS).filter(([k]) => (pola[k] ?? new RegExp(`\\b${k}\\(`)).test(ref) && !teks.includes(k.toLowerCase() === 'genexp' ? 'generator expression' : k.toLowerCase()));
  if (!perlu.length) return mt;
  return { ...mt, materi: [...mt.materi, h('Alat tambahan di task materi ini'), poin(...perlu.map(([, v]) => v))] };
}

function bangun(meta: { id: string; level: 1 | 2 | 3 | 4 | 5; judul: string; ringkas: string; ujian: Soal[] }, lama: Modul): Modul {
  const daftar: MateriMasukan[] = kelompokLama(meta.id, lama.pelajaran).map(lengkapiKamus);
  daftar[0] = { ...daftar[0], materi: [...CARA, ...daftar[0].materi] };
  const akhir = daftar[daftar.length - 1];
  akhir.task[akhir.task.length - 1] = { ...akhir.task[akhir.task.length - 1], tugas: true };
  return modulTask({ id: meta.id, bahasa: 'python', level: meta.level, track: 'fondasi', judul: meta.judul, ringkas: meta.ringkas, ujian: meta.ujian }, daftar);
}

export const PY_L2_LANJUT = bangun({
  id: 'py-lanjut', level: 2, judul: 'Python lanjutan: comprehension, error & class',
  ringkas: 'Comprehension, type hints dan default aman, penanganan error, olah teks, iterasi idiomatis, merapikan kode, serta class, dataclass, dan property.',
  ujian: [
    { tanya: 'Hasil `[x * 2 for x in range(3)]`?', opsi: ['[2, 4, 6]', '[0, 2, 4]', '[0, 1, 2]', '(0, 2, 4)'], jawab: 1, alasan: 'range(3) = 0, 1, 2.' },
    { tanya: 'Mengapa default argument `def f(x=[])` berbahaya?', opsi: ['Membuat function berjalan jauh lebih lambat setiap kali dipanggil', 'List yang sama dipakai ulang di setiap pemanggilan', 'Syntax error', 'Tidak berbahaya'], jawab: 1, alasan: 'Default dievaluasi sekali saat def; pakai None.' },
    { tanya: 'Exception yang muncul pada `int("abc")`?', opsi: ['TypeError', 'ValueError', 'KeyError', 'IndexError'], jawab: 1, alasan: 'Nilai teks tidak valid untuk int.' },
    { tanya: 'Mengapa `except:` tanpa nama exception dianjurkan dihindari?', opsi: ['Membuat program lebih lambat dan memakai lebih banyak memori', 'Menangkap semua error termasuk yang tidak terduga', 'Syntax error', 'Hanya boleh di class'], jawab: 1, alasan: 'E722: tangkap exception spesifik.' },
    { tanya: 'Type hint `def f(x: int) -> str` …', opsi: ['Dipaksa saat runtime', 'Dokumentasi yang dibaca alat; tidak dipaksa runtime', 'Wajib di Python', 'Mengubah x menjadi int'], jawab: 1, alasan: 'Python tidak memeriksa type hint saat runtime.' },
    { tanya: '`sorted(data, key=len)` mengurutkan berdasarkan…', opsi: ['Nilai abjad', 'Panjang setiap element', 'Index', 'Tidak bisa'], jawab: 1, alasan: 'key menentukan dasar pengurutan.' },
    { tanya: '`@dataclass` memberi otomatis…', opsi: ['Database', '`__init__`, `__repr__`, `__eq__`', 'Method statistik', 'Thread'], jawab: 1, alasan: 'Dataclass menulis method dasar.' },
    { tanya: '`@property` membuat method…', opsi: ['Berjalan paralel', 'Diakses seperti atribut tanpa tanda kurung', 'Privat', 'Statis'], jawab: 1, alasan: 'obj.luas, bukan obj.luas().' },
    { tanya: 'Nama class menurut PEP 8?', opsi: ['snake_case', 'CapWords', 'HURUF_BESAR', 'bebas'], jawab: 1, alasan: 'N801.' },
    { tanya: '`{k: v for k, v in pasangan}` disebut…', opsi: ['list comprehension', 'dict comprehension', 'lambda', 'generator'], jawab: 1, alasan: 'Kurung kurawal dengan key: value.' },
  ],
}, PY_PEMULA);

export const PY_L2_NUMPY = bangun({
  id: 'py-numpy-task', level: 2, judul: 'NumPy: berpikir dalam array',
  ringkas: 'Vektorisasi, boolean mask, broadcasting, agregasi per sumbu, dan citra satelit sebagai array (NDVI).',
  ujian: [
    { tanya: 'Keuntungan utama vektorisasi NumPy?', opsi: ['Kode menjadi lebih panjang tetapi lebih mudah dibaca pemula', 'Operasi berjalan di C, jauh lebih cepat dari loop Python', 'Bisa tanpa memori', 'Hanya untuk teks'], jawab: 1, alasan: 'Loop berjalan di kode C yang dioptimasi.' },
    { tanya: '`a[a > 0]` menghasilkan…', opsi: ['Array bool berisi True/False untuk setiap element a', 'Element a yang positif', 'Index positif', 'Error'], jawab: 1, alasan: 'Boolean mask memilih element.' },
    { tanya: 'Untuk menggabung dua kondisi mask dipakai…', opsi: ['`and`', '`&` dengan tanda kurung', '`+`', '`or`'], jawab: 1, alasan: '`(a > 0) & (a < 5)`.' },
    { tanya: 'Shape (3, 1) dan (1, 4) di-broadcast menjadi…', opsi: ['(3, 1)', '(3, 4)', '(1, 4)', 'Error'], jawab: 1, alasan: 'Dimensi 1 direntangkan.' },
    { tanya: '`x.mean(axis=0)` pada matrix (baris, kolom) menghasilkan rata-rata…', opsi: ['Per baris', 'Per kolom', 'Seluruh', 'Diagonal'], jawab: 1, alasan: 'axis=0 meringkas sepanjang baris → satu nilai per kolom.' },
    { tanya: 'NDVI dihitung dengan…', opsi: ['(RED − NIR)/(RED + NIR)', '(NIR − RED)/(NIR + RED)', 'NIR × RED', 'NIR / RED'], jawab: 1, alasan: 'Vegetasi memantulkan NIR kuat.' },
    { tanya: 'Cara aman membagi bila penyebut bisa 0?', opsi: ['Abaikan saja karena NumPy otomatis mengganti hasilnya dengan nol', '`np.divide(a, b, out=..., where=b != 0)`', 'Kalikan 0', 'Pakai int'], jawab: 1, alasan: 'Hindari warning dan nilai inf.' },
    { tanya: 'Batas outlier IQR atas adalah…', opsi: ['Q3 + IQR', 'Q3 + 1.5 × IQR', 'max', 'mean + std'], jawab: 1, alasan: 'Aturan Tukey.' },
    { tanya: 'Min-max scaling menghasilkan rentang…', opsi: ['−1 sampai 1 selalu', '0 sampai 1', 'mean 0 std 1', 'Tidak berubah'], jawab: 1, alasan: '(x − min)/(max − min).' },
    { tanya: 'z-score menghasilkan data dengan…', opsi: ['Rentang 0–1', 'Mean 0 dan std 1', 'Median 0', 'Nilai positif'], jawab: 1, alasan: '(x − mean)/std.' },
  ],
}, PY_NUMPY);

export const PY_L2_PANDAS = bangun({
  id: 'py-pandas-task', level: 2, judul: 'pandas: mengolah tabel',
  ringkas: 'Seleksi dan filter, groupby dan merge, missing value, deret waktu, pivot dan melt, serta membersihkan teks.',
  ujian: [
    { tanya: 'Memilih baris dengan label dipakai…', opsi: ['`.iloc`', '`.loc`', '`.at[0]` saja', '`.ix`'], jawab: 1, alasan: '`.loc` berbasis label, `.iloc` posisi.' },
    { tanya: 'Filter dua kondisi di pandas ditulis…', opsi: ['`df[a and b]`', '`df[(a) & (b)]`', '`df[a, b]`', '`df.filter(a, b)`'], jawab: 1, alasan: 'Operator bitwise dengan tanda kurung.' },
    { tanya: 'Named aggregation contohnya…', opsi: ['`.agg("sum")`', '`.agg(total=("x", "sum"))`', '`.sum(name="total")`', '`.rename(sum)`'], jawab: 1, alasan: 'Nama kolom hasil = fungsi agregasi.' },
    { tanya: 'Mengapa imputasi median dihitung dari data latih saja?', opsi: ['Lebih cepat', 'Agar informasi data uji tidak bocor', 'Wajib pandas', 'Median tidak bisa dihitung di data uji'], jawab: 1, alasan: 'Data leakage.' },
    { tanya: '`df.resample("M")` membutuhkan index bertype…', opsi: ['int', 'datetime', 'str', 'kategori'], jawab: 1, alasan: 'Resample bekerja atas waktu.' },
    { tanya: '`rolling(3).mean()` menghitung…', opsi: ['Rata-rata kumulatif', 'Rata-rata bergerak 3 periode', 'Rata-rata per 3 kolom', 'Median'], jawab: 1, alasan: 'Jendela bergeser.' },
    { tanya: '`pivot_table` mengubah data dari…', opsi: ['Lebar ke panjang', 'Panjang ke lebar', 'Teks ke angka', 'CSV ke JSON'], jawab: 1, alasan: '`melt` kebalikannya.' },
    { tanya: '`pd.crosstab(a, b, normalize="index")` menghasilkan…', opsi: ['Jumlah mentah', 'Proporsi per baris', 'Korelasi', 'Rata-rata'], jawab: 1, alasan: 'Setiap baris berjumlah 1.' },
    { tanya: 'Akses method teks pada Series dipakai…', opsi: ['`.text`', '`.str`', '`.string()`', '`.re`'], jawab: 1, alasan: '`s.str.lower()` dan kawan-kawan.' },
    { tanya: 'Nol yang sebenarnya "tidak diisi" sebaiknya…', opsi: ['Dibiarkan 0', 'Diubah menjadi NaN sebelum statistik', 'Dihapus kolomnya', 'Dikali 100'], jawab: 1, alasan: 'Nol palsu merusak rata-rata.' },
  ],
}, PY_PANDAS);

export const PY_L3_EDA = bangun({
  id: 'py-eda-task', level: 3, judul: 'EDA dari data mentah',
  ringkas: 'Profil dataset, capping outlier, korelasi dan fitur redundan, transformasi dan encoding, agregasi spasial, kualitas data, binning, dan uji statistik.',
  ujian: [
    { tanya: 'Tujuan profil dataset di awal EDA?', opsi: ['Langsung melatih model terbaik agar waktu tidak terbuang', 'Melihat type, missing, unik, dan rentang setiap kolom', 'Membuat grafik', 'Menghapus data'], jawab: 1, alasan: 'Kenali data sebelum menganalisis.' },
    { tanya: 'Winsorizing artinya…', opsi: ['Menghapus seluruh baris yang mengandung outlier dari data', 'Memotong nilai ekstrem ke batas tertentu', 'Normalisasi', 'Imputasi'], jawab: 1, alasan: 'Nilai di luar batas diganti batasnya.' },
    { tanya: 'Dua fitur dengan korelasi 0.98 disebut…', opsi: ['Independen', 'Redundan', 'Target', 'Kategori'], jawab: 1, alasan: 'Hampir membawa informasi sama.' },
    { tanya: 'Transformasi log berguna untuk data…', opsi: ['Yang sudah simetris dan berdistribusi normal sempurna', 'Miring ke kanan (right-skewed)', 'Kategori', 'Negatif'], jawab: 1, alasan: 'Memampatkan ekor panjang.' },
    { tanya: 'One-hot encoding mengubah kategori menjadi…', opsi: ['Satu angka urut sesuai abjad nama kategorinya', 'Kolom 0/1 per kategori', 'Teks', 'Rata-rata'], jawab: 1, alasan: 'Tanpa urutan palsu.' },
    { tanya: '`pd.qcut(x, 5)` membagi data menjadi…', opsi: ['5 interval yang lebarnya sama persis dari min sampai max nilai', '5 kelompok berisi jumlah data kira-kira sama', '5 kolom', '5 baris'], jawab: 1, alasan: 'Kuantil.' },
    { tanya: 'Mann-Whitney U dipakai untuk membandingkan…', opsi: ['Proporsi dua variable kategori dalam tabel kontingensi besar', 'Distribusi numerik dua kelompok tanpa asumsi normal', 'Korelasi', 'Varians'], jawab: 1, alasan: 'Uji non-parametrik.' },
    { tanya: "Cramér's V mengukur…", opsi: ['Korelasi numerik', 'Kekuatan asosiasi dua variable kategori', 'Missing', 'Outlier'], jawab: 1, alasan: 'Turunan chi-kuadrat, 0–1.' },
    { tanya: 'Duplikat baris sebaiknya…', opsi: ['Dibiarkan', 'Diperiksa dan dihapus bila memang ganda', 'Dikali dua', 'Dijadikan target'], jawab: 1, alasan: 'Duplikat membiaskan statistik.' },
    { tanya: 'Agregasi fitur per wilayah dipakai untuk…', opsi: ['Membuat grafik saja', 'Membuat fitur tingkat wilayah, misalnya untuk pemetaan kemiskinan', 'Menghapus data', 'Enkripsi'], jawab: 1, alasan: 'Unit analisis = wilayah.' },
  ],
}, PY_EDA);

export const PY_L4_SKLEARN = bangun({
  id: 'py-sklearn-task', level: 4, judul: 'Machine learning dengan scikit-learn',
  ringkas: 'Split dan metrik, Pipeline dan ColumnTransformer, tuning, clustering, regresi, data tidak seimbang, random forest, ambang keputusan, transformer kustom, dan validasi spasial.',
  ujian: [
    { tanya: 'Mengapa memakai `stratify=y` saat split?', opsi: ['Agar proses split berjalan lebih cepat untuk data yang besar', 'Proporsi kelas sama di latih dan uji', 'Wajib', 'Mengacak fitur'], jawab: 1, alasan: 'Penting untuk kelas tidak seimbang.' },
    { tanya: 'Keuntungan Pipeline?', opsi: ['Membuat grafik evaluasi secara otomatis setelah setiap fit selesai', 'Preprocessing di-fit hanya pada data latih di setiap fold', 'Tidak perlu data', 'Lebih banyak fitur'], jawab: 1, alasan: 'Mencegah kebocoran.' },
    { tanya: 'GridSearchCV mencari…', opsi: ['Baris data terbaik yang paling mudah ditebak oleh model yang diuji', 'Kombinasi hyperparameter terbaik lewat cross-validation', 'Fitur terbaik saja', 'Seed terbaik'], jawab: 1, alasan: 'Setiap kombinasi dievaluasi CV.' },
    { tanya: 'Silhouette score tinggi berarti…', opsi: ['Cluster banyak yang tumpang tindih sehingga batasnya kabur', 'Cluster rapat dan terpisah', 'Data sedikit', 'k terlalu besar'], jawab: 1, alasan: 'Mendekati 1 = baik.' },
    { tanya: 'Ridge regression menambahkan…', opsi: ['Fitur baru', 'Penalti L2 pada koefisien', 'Data baru', 'Pohon'], jawab: 1, alasan: 'Regularisasi.' },
    { tanya: 'Untuk data tidak seimbang, metrik yang lebih jujur dari akurasi adalah…', opsi: ['Mean squared error yang dihitung dari label kelas sebagai angka', 'F1 / recall kelas minoritas', 'R²', 'Jumlah data'], jawab: 1, alasan: 'Akurasi bisa tinggi dengan menebak mayoritas.' },
    { tanya: 'Permutation importance mengukur…', opsi: ['Jumlah node pada setiap pohon yang memakai fitur itu sebagai pemisah', 'Penurunan skor saat fitur diacak', 'Korelasi', 'Waktu latih'], jawab: 1, alasan: 'Model-agnostic.' },
    { tanya: 'ROC-AUC 0.5 berarti…', opsi: ['Sempurna', 'Setara tebakan acak', 'Buruk sekali', 'Overfitting'], jawab: 1, alasan: 'Garis diagonal.' },
    { tanya: 'Transformer kustom sklearn minimal punya method…', opsi: ['run', '`fit` dan `transform`', 'predict saja', 'train'], jawab: 1, alasan: 'Agar bisa masuk Pipeline.' },
    { tanya: 'Mengapa GroupKFold dipakai untuk data spasial?', opsi: ['Lebih cepat', 'Agar wilayah yang sama tidak muncul di latih dan uji', 'Wajib', 'Agar kelas seimbang'], jawab: 1, alasan: 'Autokorelasi spasial membuat skor terlalu optimis.' },
  ],
}, PY_SKLEARN);

export const PY_L5_DARI_NOL = bangun({
  id: 'py-dari-nol-task', level: 5, judul: 'Model dari nol: ML & deep learning dengan NumPy',
  ringkas: 'Gradient descent, regresi logistik, MLP dengan backpropagation, konvolusi dan pooling, Adam, dan K-Means dari nol.',
  ujian: [
    { tanya: 'Gradient descent memperbarui bobot ke arah…', opsi: ['Searah gradien agar loss naik lebih cepat ke puncaknya', 'Kebalikan gradien', 'Acak', 'Nol'], jawab: 1, alasan: 'w ← w − lr × gradien.' },
    { tanya: 'Mengapa sigmoid perlu ditulis stabil?', opsi: ['Agar fungsi berjalan cepat di GPU tanpa perlu NumPy sama sekali', 'Agar `exp` tidak overflow untuk input besar', 'Agar hasil negatif', 'Wajib NumPy'], jawab: 1, alasan: 'Pakai rumus berbeda untuk x positif dan negatif.' },
    { tanya: 'Binary cross-entropy dipakai untuk…', opsi: ['Regresi nilai kontinu seperti harga rumah atau suhu', 'Klasifikasi biner', 'Clustering', 'Konvolusi'], jawab: 1, alasan: 'Loss untuk peluang kelas 1.' },
    { tanya: 'Backpropagation menghitung gradien dengan…', opsi: ['Coba-coba nilai bobot secara acak sampai loss turun sendiri', 'Chain rule dari output ke input', 'Rata-rata', 'Sorting'], jawab: 1, alasan: 'Turunan berantai.' },
    { tanya: 'Konvolusi 3×3 tanpa padding pada citra 5×5 menghasilkan…', opsi: ['5×5', '3×3', '7×7', '1×1'], jawab: 1, alasan: '5 − 3 + 1 = 3.' },
    { tanya: 'Max pooling 2×2 stride 2 pada 4×4 menghasilkan…', opsi: ['4×4', '2×2', '1×1', '8×8'], jawab: 1, alasan: 'Ukuran dibagi dua.' },
    { tanya: 'Adam menggabungkan…', opsi: ['Dropout dan batchnorm', 'Momentum dan skala adaptif per parameter', 'Dua model', 'L1 dan L2'], jawab: 1, alasan: 'Momen pertama dan kedua.' },
    { tanya: 'Cosine schedule membuat learning rate…', opsi: ['Naik terus', 'Turun halus mengikuti kurva cosinus', 'Acak', 'Tetap'], jawab: 1, alasan: 'Annealing.' },
    { tanya: 'k-means++ memilih centroid awal yang…', opsi: ['Acak seragam', 'Berjauhan, berpeluang sebanding jarak kuadrat', 'Selalu titik pertama', 'Rata-rata'], jawab: 1, alasan: 'Inisialisasi lebih baik.' },
    { tanya: 'Iterasi Lloyd pada K-Means terdiri dari…', opsi: ['Sort lalu bagi', 'Assign ke centroid terdekat lalu update centroid', 'Gradien lalu loss', 'Pooling lalu konvolusi'], jawab: 1, alasan: 'Diulang sampai stabil.' },
  ],
}, PY_DARI_NOL);

export const PY_L5_INDUSTRI = bangun({
  id: 'py-industri-task', level: 5, judul: 'Praktik industri: dari debugging hingga proyek utuh',
  ringkas: 'Bug bentuk array, IoU dan NMS, kode siap produksi, proyek akhir, evaluasi deteksi objek, dan efisiensi memori.',
  ujian: [
    { tanya: 'Bug bentuk (shape) paling sering terjadi karena…', opsi: ['Nama variable yang terlalu panjang sehingga sulit dibaca orang', 'Broadcasting tak sengaja antara (n,) dan (n, 1)', 'Indentasi', 'Comment'], jawab: 1, alasan: 'Hasilnya matrix n×n diam-diam.' },
    { tanya: 'IoU dua kotak adalah…', opsi: ['Jumlah luas kedua kotak dikurangi jarak antar pusat keduanya', 'Luas irisan dibagi luas gabungan', 'Jarak pusat', 'Rasio sisi'], jawab: 1, alasan: 'Intersection over Union.' },
    { tanya: 'NMS membuang kotak yang…', opsi: ['Skornya paling tinggi di antara semua kotak yang terdeteksi gambar', 'Tumpang tindih tinggi dengan kotak berskor lebih tinggi', 'Paling kecil', 'Paling besar'], jawab: 1, alasan: 'Menyisakan satu deteksi per objek.' },
    { tanya: 'Reprodusibilitas eksperimen dijaga dengan…', opsi: ['Menghapus semua log agar hasil eksperimen tidak terpengaruh catatan', 'Seed tetap dan konfigurasi tercatat', 'Mengganti data', 'Tidak memakai fungsi'], jawab: 1, alasan: 'Hasil bisa diulang.' },
    { tanya: 'logging lebih baik dari print di produksi karena…', opsi: ['Lebih pendek', 'Punya level, format, dan tujuan output yang bisa diatur', 'Lebih cepat selalu', 'Wajib'], jawab: 1, alasan: 'Bisa disaring dan disimpan.' },
    { tanya: 'Deteksi dihitung TP bila…', opsi: ['Skor > 0', 'IoU dengan ground truth ≥ ambang dan belum dipasangkan', 'Kotak besar', 'Kelas apa saja'], jawab: 1, alasan: 'Satu GT hanya satu TP.' },
    { tanya: 'Precision = …', opsi: ['TP / (TP + FN)', 'TP / (TP + FP)', 'FP / TP', 'TN / N'], jawab: 1, alasan: 'Ketepatan prediksi.' },
    { tanya: 'Menurunkan float64 ke float32 menghemat memori…', opsi: ['10%', 'sekitar setengah', '90%', 'tidak sama sekali'], jawab: 1, alasan: '8 byte menjadi 4 byte.' },
    { tanya: 'Rumus haversine menghitung…', opsi: ['Luas', 'Jarak lingkaran besar di permukaan bumi', 'Ketinggian', 'Arah angin'], jawab: 1, alasan: 'Jarak dari lintang-bujur.' },
    { tanya: 'Mini-batch dipakai agar…', opsi: ['Model lebih besar', 'Pelatihan muat di memori dan gradien lebih stabil daripada satu sampel', 'Data hilang', 'Tidak perlu loss'], jawab: 1, alasan: 'Kompromi antara batch penuh dan SGD.' },
  ],
}, PY_INDUSTRI);

export const PY_LANJUTAN = [PY_L2_LANJUT, PY_L2_NUMPY, PY_L2_PANDAS, PY_L3_EDA, PY_L4_SKLEARN, PY_L5_DARI_NOL, PY_L5_INDUSTRI];
