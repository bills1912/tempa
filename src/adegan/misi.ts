/**
 * Konfigurasi adegan per misi Mode Cerita: diorama, mode, dan "tahap kode" yang dikenali dari ketikan.
 * Tahap dicek dengan regex atas kode yang komentarnya sudah dibuang (kode TIDAK pernah dieksekusi di sini).
 * Setiap tahap harus terpenuhi oleh solusi referensi dan sebaiknya tidak oleh starter (diuji otomatis).
 */
export type Diorama = 'gudang' | 'kedai' | 'satelit' | 'pelabuhan' | 'benteng' | 'papan-detektif';
export type KonfigAdegan = { diorama: Diorama; mode: string; judul: string; tahap: [string, RegExp][] };

export const ADEGAN_MISI: Record<string, KonfigAdegan> = {
  // ---------- Robot Gudang ----------
  'rg-1-langkah': { diorama: 'gudang', mode: 'rg-1', judul: 'Modul gerak BOT-7', tahap: [['Arah kiri (0, -1)', /["']L["']\s*:\s*\(\s*0\s*,\s*-1\s*\)/], ['Arah kanan (0, 1)', /["']R["']\s*:\s*\(\s*0\s*,\s*1\s*\)/], ['gerak() → posisi baru', /return\s*\(?\s*pos\[0\]\s*\+\s*dr/]] },
  'rg-2-dinding': { diorama: 'gudang', mode: 'rg-2', judul: 'Sensor BOT-7', tahap: [['Sensor dinding', /(!=|==)\s*["']#["']|not\s+in\s*\(?\s*["']#/], ['Deteksi koin $', /==\s*["']\$["']/], ['Catat koin unik', /koin\.add\(/]] },
  'rg-3-sensor': { diorama: 'gudang', mode: 'rg-3', judul: 'Sensor tetangga', tahap: [['Loop 4 arah', /for\s+\w+\s*,\s*\w+\s+in\s+ARAH/], ['Cek batas peta', /<\s*len\(\s*peta/], ['Hindari # dan ^', /not\s+in\s+TERLARANG/], ['Persimpangan ≥ 3', /len\(\s*tetangga\([\s\S]*?\)\s*\)\s*>=\s*3/]] },
  'rg-4-rute': { diorama: 'gudang', mode: 'rg-4', judul: 'Navigasi BFS', tahap: [['Ambil dari antrean', /\.popleft\(\)/], ['Catat asal petak', /asal\[\w+\]\s*=/], ['Rute dibalik', /\[::-1\]|\.reverse\(\)/], ['Kasus buntu', /not\s+in\s+asal/]] },
  'rg-5-kunci': { diorama: 'gudang', mode: 'rg-5', judul: 'BFS kunci & pintu', tahap: [['State (posisi, kunci)', /False\s*\)/], ['Ambil kunci K', /["']K["']/], ['Pintu D butuh kunci', /["']D["']/], ['BFS antrean', /\.popleft\(\)/], ['Rekonstruksi rute', /\[::-1\]|\.reverse\(\)/]] },
  'rg-6-koin': { diorama: 'gudang', mode: 'rg-6', judul: 'BFS bitmask', tahap: [['Nomori koin $', /["']\$["']/], ['Bitmask 1 << i', /1\s*<<|<<\s*\w/], ['Target semua koin', /==\s*penuh|\(1\s*<<\s*len/], ['BFS antrean', /\.popleft\(\)/]] },
  // ---------- Kedai Kopi ----------
  'kk-1-struk': { diorama: 'kedai', mode: 'struk', judul: 'Program kasir', tahap: [['Pemisah ribuan :,', /:,\}/], ['Koma → titik', /replace\(\s*["'],["']\s*,\s*["']\.["']\s*\)/], ['Harga × jumlah', /\+=.*\*\s*jumlah|\+=\s*jumlah\s*\*/]] },
  'kk-2-jam-sibuk': { diorama: 'kedai', mode: 'grafik', judul: 'Analisis jam sibuk', tahap: [['Counter per jam', /Counter\(\s*jam\(/], ['Nilai puncak', /max\(\s*hitung\.values\(\)/], ['Seri → jam terkecil', /min\(/]] },
  'kk-3-diskon': { diorama: 'kedai', mode: 'promo', judul: 'Mesin promo', tahap: [['Subtotal', /subtotal\s*\+=/], ['Member 10%', /0\.10?\b/], ['Happy hour 14–16', /\b14\b/], ['Diskon terbesar', /max\(/], ['Batas 25.000', /25000|25_000/], ['Bulat ke 100', /\/\/\s*100\s*\*\s*100/], ['Tolak item asing', /raise\s+ValueError/]] },
  'kk-4-barista': { diorama: 'kedai', mode: 'antrean', judul: 'Penjadwal barista', tahap: [['Heap barista', /heapq\.(heapify|heappush|heappop)/], ['Urut kedatangan', /sorted\(/], ['Mulai = max(datang, bebas)', /max\(/], ['Rata-rata tunggu', /round\(/]] },
  'kk-5-stok': { diorama: 'kedai', mode: 'stok', judul: 'Stok bahan', tahap: [['Salin stok', /\w+\s*=\s*(dict\(\s*stok\s*\)|stok\.copy\(\)|\{\s*\*\*stok)/], ['Isi ulang', /["']isi["']/], ['Cek semua bahan', /\bany\(|\ball\(/], ['Kurangi bahan', /-=/], ['Daftar belanja', /sorted\(/]] },
  'kk-6-paket': { diorama: 'kedai', mode: 'paket', judul: 'Paket hemat (DP)', tahap: [['Tabel per total harga', /\{\s*0\s*:/], ['Batas anggaran', />\s*anggaran|<=\s*anggaran/], ['Pilih yang lebih baik', /min\(|<\s*\(/], ['Nama terurut', /sorted\(/]] },
  // ---------- Satelit ----------
  'ms-1-ndvi': { diorama: 'satelit', mode: 'ndvi', judul: 'Pengolah NDVI', tahap: [['Rumus NDVI', /\(\s*nir\s*-\s*red\s*\)\s*\/\s*penyebut/], ['Bulatkan 3 desimal', /round\([\s\S]*,\s*3\s*\)/], ['Kelas vegetasi jarang', /vegetasi jarang/], ['Kelas vegetasi rapat', /vegetasi rapat/]] },
  'ms-2-awan': { diorama: 'satelit', mode: 'awan', judul: 'Masker awan', tahap: [['Awan > ambang', /\w\s*>\s*ambang/], ['Dilasi 8 arah', /\(\s*-1\s*,\s*0\s*,\s*1\s*\)|range\(\s*-1\s*,\s*2\s*\)/], ['Persentase awan', /100\s*\*|\*\s*100/]] },
  'ms-3-zona': { diorama: 'satelit', mode: 'zona', judul: 'Statistik zona', tahap: [['Lewati NoData', /is\s+None/], ['Kelompokkan per kelas', /setdefault|defaultdict|append\(/], ['Rata-rata 3 desimal', /round\([\s\S]*,\s*3\s*\)/], ['Urut abjad', /sorted\(/]] },
  'ms-4-pulau': { diorama: 'satelit', mode: 'pulau', judul: 'Penghitung pulau', tahap: [['Stack iteratif', /stack|\.pop\(\)/], ['Tandai dikunjungi', /dikunjungi|visited|seen/], ['Bounding box', /min\(\s*\w+\s*,|max\(\s*\w+\s*,/], ['Urut menurun', /reverse\s*=\s*True/]] },
  'ms-5-banjir': { diorama: 'satelit', mode: 'banjir', judul: 'Deteksi banjir', tahap: [['Genangan baru', /==\s*1\s+and[\s\S]*==\s*0|and\s+not/], ['8 arah', /\(\s*-1\s*,\s*0\s*,\s*1\s*\)|range\(\s*-1\s*,\s*2\s*\)/], ['Filter luas', /[<>]=?\s*luas_min/], ['Titik pusat', /sum\([\s\S]*\)\s*\/\s*\w/], ['Urut luas', /\.sort\(|sorted\(/]] },
  // ---------- Pelabuhan ----------
  'np-1-timbang': { diorama: 'pelabuhan', mode: 'timbang', judul: 'Rekap timbangan', tahap: [['Akumulasi per jenis', /total\[jenis\]\s*=|\+=\s*kg/], ['Bulatkan 1 desimal', /round\([\s\S]*,\s*1\s*\)/], ['Urut berat ↓', /-\s*\w+\[1\]|reverse\s*=\s*True/]] },
  'np-2-pasang': { diorama: 'pelabuhan', mode: 'pasang', judul: 'Jendela pasang', tahap: [['Saring jam aman', /\[\s*\w+\s+for\s+\w+\s*,\s*\w+\s+in\s+data\s+if/], ['Reset saat surut', /else\s*:\s*\n\s*sekarang\s*=\s*0/]] },
  'np-3-sandar': { diorama: 'pelabuhan', mode: 'sandar', judul: 'Jadwal dermaga', tahap: [['Urutkan jadwal', /sorted\(\s*jadwal|\.sort\(/], ['Gabung tumpang tindih', /<=\s*hasil\[-1\]\[1\]/], ['Kejadian +1/−1', /-1\s*\)/], ['Puncak bersamaan', /max\(\s*puncak/]] },
  'np-4-lelang': { diorama: 'pelabuhan', mode: 'lelang', judul: 'Juru lelang', tahap: [['Saring harga dasar', />=\s*harga_dasar/], ['Harga ↓, waktu ↑', /-\s*t\[1\]|key\s*=\s*lambda/], ['Alokasi parsial', /min\(\s*kg/], ['Total pendapatan', /sum\(/]] },
  'np-5-gelombang': { diorama: 'pelabuhan', mode: 'gelombang', judul: 'Deque monoton', tahap: [['Deque', /deque\(\s*\)/], ['Buang nilai lebih kecil', /while\s+dq\s+and/], ['Keluar jendela', /\.popleft\(\)/], ['Catat terbaik', /terbaik\s*=\s*\(/]] },
  'np-6-rute': { diorama: 'pelabuhan', mode: 'rute', judul: 'Dijkstra antar pulau', tahap: [['Graf dua arah', /setdefault\(\s*b|graf\[b\]/], ['Antrean prioritas', /heappush/], ['Hindari pelabuhan tutup', /in\s+tertutup|in\s+set\(\s*tutup/], ['Tandai selesai', /selesai\.add|\.add\(\s*simpul/]] },
  // ---------- Detektif (papan) ----------
  'dd-3-transfer': { diorama: 'papan-detektif', mode: 'transfer', judul: 'Analisis transfer', tahap: [['CTE (WITH)', /\bWITH\b/i], ['COUNT(*) OVER', /COUNT\(\*\)\s+OVER/i], ['Jendela 3600 detik', /3600/], ['Saring ≥ 3', />=\s*3/], ['MIN per rekening', /\bMIN\(/i]] },
  'dd-4-rantai': { diorama: 'papan-detektif', mode: 'rantai', judul: 'Jejak peti', tahap: [['WITH RECURSIVE', /WITH\s+RECURSIVE/i], ['UNION ALL', /UNION\s+ALL/i], ['Sambung dari = ke', /\.dari\s*=\s*\w+\.ke|\.ke\s*=\s*\w+\.dari/i], ['Waktu maju', /\.waktu\s*>\s*\w+\.waktu|\.waktu\s*<\s*\w+\.waktu/i]] },
  // ---------- Benang Merah Koperasi (SPARQL) ----------
  'bm-1-pengurus': { diorama: 'papan-detektif', mode: 'jaringan', judul: 'Pengurus koperasi', tahap: [['Pola anggota', /a\s+ex:Anggota/], ['Ambil nama', /ex:nama\s+\?\w+/], ['Ambil jabatan', /ex:jabatan\s+\?\w+/]] },
  'bm-2-lingkar': { diorama: 'papan-detektif', mode: 'jaringan', judul: 'Lingkar kenalan', tahap: [['Mulai dari Marlina', /ex:Marlina\s+ex:kenal/], ['Property path +', /ex:kenal\s*[+*]/], ['Tanpa duplikat', /SELECT\s+DISTINCT/i]] },
  'bm-3-aliran': { diorama: 'papan-detektif', mode: 'jaringan', judul: 'Aliran kas', tahap: [['Join penerima', /ex:ke\s+\?(\w+)[\s\S]*\?\1\s+ex:nama/], ['SUM per penerima', /SUM\s*\(/i], ['GROUP BY', /GROUP\s+BY/i], ['HAVING > 20 juta', /HAVING[\s\S]*20000000/i]] },
  'bm-4-cangkang': { diorama: 'papan-detektif', mode: 'jaringan', judul: 'Pemilik akhir', tahap: [['Perusahaan penerima kas', /ex:KasKoperasi/], ['dimilikiOleh+', /dimilikiOleh\s*[+*]/], ['Ujung = anggota', /a\s+ex:Anggota/], ['Urut total', /ORDER\s+BY\s+DESC/i]] },
  'bm-5-atm': { diorama: 'papan-detektif', mode: 'jaringan', judul: 'Jejak ATM', tahap: [['Pemilik akhir', /dimilikiOleh\s*[+*]/], ['Penarikan ATM', /a\s+ex:Penarikan/], ['Jarak GeoSPARQL', /geof:distance/], ['Batas 1,5 km', /<\s*1500/], ['Rentang Oktober', /2026-10-01/]] },
  // ---------- Benteng Siber ----------
  'bs-1-caesar': { diorama: 'benteng', mode: 'caesar', judul: 'Mesin sandi', tahap: [['Modulo 26', /%\s*26/], ['Aman n negatif (+26)', /\+\s*26\s*\)\s*%\s*26/], ['Kembalikan huruf', /String\.fromCharCode/]] },
  'bs-2-sandi': { diorama: 'benteng', mode: 'gerbang', judul: '8 gembok gerbang', tahap: [['panjang < 12', /length\s*<\s*12/], ['huruf besar', /\[A-Z\]/], ['huruf kecil', /\[a-z\]/], ['angka', /\\d|\[0-9\]/], ['simbol', /\[\^A-Za-z0-9/], ['nama pengguna', /includes\(\s*nama/], ['berulang 3×', /\(\.\)\\1\\1/], ['sandi umum', /UMUM\.includes/]] },
  'bs-3-laju': { diorama: 'benteng', mode: 'laju', judul: 'Token bucket', tahap: [['Ember per kunci', /new\s+Map\(/], ['Isi ulang dari waktu', /\/\s*1000/], ['Batas kapasitas', /Math\.min\(/], ['Kurangi token', /-=\s*biaya/]] },
  'bs-4-penyusup': { diorama: 'benteng', mode: 'penyusup', judul: 'Pemburu penyusup', tahap: [['Urai baris', /\.split\(/], ['Buang waktu rusak', /isNaN/], ['Urut waktu', /\.sort\(/], ['SUKSES mereset', /SUKSES/], ['Jendela 10 menit', /600000|600\s*\*\s*1000|10\s*\*\s*60/], ['Ambang 5', />=\s*(5|AMBANG)/]] },
  'bs-5-inventori': { diorama: 'benteng', mode: 'inventori', judul: 'Laporan inventaris', tahap: [['filter pertahanan', /\.filter\(/], ['map ke nama', /\.map\([\s\S]*?\.nama/], ['reduce berat', /\.reduce\(/]] },
  'bs-6-papan': { diorama: 'benteng', mode: 'papan', judul: 'Papan peringkat', tahap: [['Salin sebelum urut', /\[\s*\.\.\.\s*peserta\s*\]|peserta\.slice\(/], ['Urut skor·waktu·nama', /localeCompare/], ['Peringkat seri', /\.waktu\s*===\s*\w+\.waktu/], ['Selisih peringkat', /new\s+Map\(/]] },
};

/** Buang komentar (# Python, // dan /* *\/ JS, -- SQL) tanpa merusak isi string. */
export function tanpaKomentar(kode: string, lang: string): string {
  let out = '';
  let i = 0;
  let kutip: string | null = null;
  const n = kode.length;
  while (i < n) {
    const c = kode[i]!;
    if (kutip) {
      out += c;
      if (c === '\\' && lang !== 'sql') { out += kode[i + 1] ?? ''; i += 2; continue; }
      if (c === kutip) kutip = null;
      i++; continue;
    }
    if (c === '"' || c === "'" || (c === '`' && lang === 'javascript')) { kutip = c; out += c; i++; continue; }
    const awal = (s: string) => kode.startsWith(s, i);
    if (((lang === 'python' || lang === 'sparql') && c === '#') || (lang === 'javascript' && awal('//')) || (lang === 'sql' && awal('--'))) {
      while (i < n && kode[i] !== '\n') i++;
      continue;
    }
    if (lang === 'javascript' && awal('/*')) { const j = kode.indexOf('*/', i + 2); i = j < 0 ? n : j + 2; continue; }
    out += c; i++;
  }
  return out;
}

export function bacaTahap(konfig: KonfigAdegan, kode: string, lang: string) {
  const bersih = tanpaKomentar(kode, lang);
  return konfig.tahap.map(([label, re]) => ({ label, ok: re.test(bersih) }));
}
