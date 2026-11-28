/* Mode Cerita — Saga "Detektif Data: Kasus Gudang 17" (SQL). */
import type { Tantangan } from './tipe.ts';
import { kisah } from './cerita-alat.ts';

const R = String.raw;
const C: Tantangan[] = [];

const SETUP_KASUS = R`
CREATE TABLE pegawai (id INTEGER PRIMARY KEY, nama TEXT, divisi TEXT);
INSERT INTO pegawai VALUES
 (1, 'Andi', 'Gudang'), (2, 'Butet', 'Keuangan'), (3, 'Citra', 'Gudang'),
 (4, 'Dodi', 'Keamanan'), (5, 'Erna', 'Gudang'), (6, 'Fajar', 'IT');
CREATE TABLE akses (id INTEGER PRIMARY KEY, pegawai_id INTEGER, pintu TEXT, waktu TEXT);
INSERT INTO akses VALUES
 (1, 1, 'Gudang 17', '2026-11-20 08:05'), (2, 3, 'Gudang 17', '2026-11-20 09:40'),
 (3, 2, 'Lobi', '2026-11-20 09:55'), (4, 5, 'Gudang 17', '2026-11-20 21:47'),
 (5, 6, 'Ruang Server', '2026-11-20 22:10'), (6, 4, 'Gudang 17', '2026-11-20 22:31'),
 (7, 1, 'Gudang 17', '2026-11-20 23:58'), (8, 3, 'Gudang 17', '2026-11-21 00:12'),
 (9, 2, 'Gudang 17', '2026-11-20 22:05'), (10, 6, 'Gudang 17', '2026-11-19 22:30');
CREATE TABLE shift (pegawai_id INTEGER, tanggal TEXT, mulai TEXT, selesai TEXT);
INSERT INTO shift VALUES
 (1, '2026-11-20', '07:00', '15:00'), (3, '2026-11-20', '08:00', '16:00'),
 (4, '2026-11-20', '22:00', '23:59'), (5, '2026-11-20', '14:00', '22:00');
`;

C.push(kisah({
  id: 'dd-1-malam', lang: 'sql', track: 'data', kesulitan: 1, minutes: 8,
  title: 'Siapa yang masuk malam itu?',
  cerita: {
    kisah: 'detektif', bab: 1, gaya: 'lanjutkan',
    pembuka: 'Pagi 21 November, Gudang 17 milik PT Samudra Logistik kedapatan kehilangan 12 peti suku cadang. Inspektur Bayu menunjukmu sebagai analis data kasus ini.\n\n"Mulai dari yang paling dasar," katanya sambil menyeruput kopi. "Siapa saja yang membuka pintu Gudang 17 pada malam 20 November, antara jam 22:00 sampai 23:59?"',
    penutup: 'Tiga nama muncul di layar. Inspektur Bayu menuliskannya di papan tulis dan melingkarinya dengan spidol merah. "Bagus. Sekarang kita cek alibi mereka."',
  },
  kasus: 'Saring log akses berdasarkan pintu dan rentang waktu.',
  brief: [
    'Tabel [[pegawai(id, nama, divisi)]] dan [[akses(id, pegawai_id, pintu, waktu)]] dengan waktu teks [[YYYY-MM-DD HH:MM]].',
    'Lengkapi query: tampilkan [[nama, waktu]] untuk akses pintu [[Gudang 17]] dengan waktu dari [[2026-11-20 22:00]] sampai [[2026-11-20 23:59]] (inklusif), urut waktu.',
  ],
  konsep: ['Teks waktu ISO bisa dibandingkan langsung secara leksikografis: [[waktu BETWEEN a AND b]].', 'JOIN menghubungkan id pegawai dengan namanya.'],
  standar: ['Rentang inklusif', 'Urutan deterministik'],
  hints: ["AND a.waktu BETWEEN '2026-11-20 22:00' AND '2026-11-20 23:59'"],
  setup: SETUP_KASUS,
  starter: R`SELECT p.nama, a.waktu
FROM akses a
JOIN pegawai p ON p.id = a.pegawai_id
WHERE a.pintu = 'Gudang 17'
  -- TODO: tambahkan syarat waktu malam 20 November (22:00–23:59)
ORDER BY a.waktu;
`,
  ref: R`SELECT p.nama, a.waktu
FROM akses a
JOIN pegawai p ON p.id = a.pegawai_id
WHERE a.pintu = 'Gudang 17'
  AND a.waktu BETWEEN '2026-11-20 22:00' AND '2026-11-20 23:59'
ORDER BY a.waktu;
`,
  sqlChecks: [{ name: 'Memakai syarat waktu', re: "2026-11-20 22:00" }],
}));

C.push(kisah({
  id: 'dd-2-alibi', lang: 'sql', track: 'data', kesulitan: 2, minutes: 15,
  title: 'Memeriksa alibi',
  cerita: {
    kisah: 'detektif', bab: 2, gaya: 'teka-teki',
    pembuka: 'Inspektur Bayu mengetuk papan tulis. "Masuk gudang bukan berarti bersalah. Yang mencurigakan adalah orang yang masuk DI LUAR jam shift-nya — atau yang tidak punya shift sama sekali hari itu."\n\nData shift ada di tabel terpisah. Cocokkan, dan cari semua akses Gudang 17 tanggal 20 November yang tidak bisa dijelaskan.',
    penutup: 'Dua nama tersisa: satu dari divisi Keuangan, satu lagi masuk tepat sebelum tengah malam. "Keuangan di gudang jam sepuluh malam?" gumam Inspektur Bayu. "Menarik."',
  },
  kasus: 'LEFT JOIN untuk menemukan data yang "tidak cocok".',
  brief: [
    'Tabel tambahan [[shift(pegawai_id, tanggal, mulai, selesai)]] dengan jam teks [[HH:MM]].',
    'Tampilkan [[nama, divisi, waktu]] untuk akses pintu Gudang 17 bertanggal 2026-11-20 yang jamnya di luar shift pegawai itu pada tanggal itu, ATAU pegawainya tidak punya shift tanggal itu. Urut waktu.',
  ],
  konsep: ['[[LEFT JOIN]] tetap mempertahankan baris kiri walau tak ada pasangan; kolom kanannya NULL.', '[[substr(waktu, 1, 10)]] mengambil tanggal, [[substr(waktu, 12, 5)]] mengambil jam.', 'Syarat pencocokan tanggal ditaruh di ON, bukan WHERE, agar LEFT JOIN tidak berubah jadi INNER JOIN.'],
  standar: ['Pegawai tanpa shift ikut terdeteksi', 'Batas shift inklusif'],
  hints: ['LEFT JOIN shift s ON s.pegawai_id = a.pegawai_id AND s.tanggal = substr(a.waktu, 1, 10)', "WHERE a.pintu = 'Gudang 17' AND substr(a.waktu, 1, 10) = '2026-11-20' AND (s.pegawai_id IS NULL OR substr(a.waktu, 12, 5) NOT BETWEEN s.mulai AND s.selesai)"],
  setup: SETUP_KASUS,
  starter: R`SELECT p.nama, p.divisi, a.waktu
FROM akses a
JOIN pegawai p ON p.id = a.pegawai_id
WHERE a.pintu = 'Gudang 17'
ORDER BY a.waktu;
`,
  ref: R`SELECT p.nama, p.divisi, a.waktu
FROM akses a
JOIN pegawai p ON p.id = a.pegawai_id
LEFT JOIN shift s
  ON s.pegawai_id = a.pegawai_id AND s.tanggal = substr(a.waktu, 1, 10)
WHERE a.pintu = 'Gudang 17'
  AND substr(a.waktu, 1, 10) = '2026-11-20'
  AND (s.pegawai_id IS NULL OR substr(a.waktu, 12, 5) NOT BETWEEN s.mulai AND s.selesai)
ORDER BY a.waktu;
`,
  sqlChecks: [{ name: 'Memakai LEFT JOIN', re: '\\bLEFT\\s+(OUTER\\s+)?JOIN\\b' }],
}));

C.push(kisah({
  id: 'dd-3-transfer', lang: 'sql', track: 'data', kesulitan: 3, minutes: 25,
  title: 'Jejak transfer beruntun',
  cerita: {
    kisah: 'detektif', bab: 3, gaya: 'teka-teki',
    pembuka: 'Tim forensik keuangan mengirim data transfer bank malam itu. Pola klasik penadah barang curian: memecah uang menjadi banyak transfer kecil dalam waktu singkat.\n\nInspektur Bayu: "Cari setiap rekening yang mengirim 3 transfer atau lebih dalam jendela 60 menit mana pun. Aku butuh rekeningnya, dan waktu transfer pertama dari jendela paling awal yang memenuhi syarat itu."',
    penutup: 'Dua rekening muncul — salah satunya atas nama sepupu tersangka. Polisi segera mengajukan pemblokiran keduanya. Window function yang kamu tulis menyelesaikan dalam milidetik apa yang biasanya butuh sehari analisis manual.',
  },
  kasus: 'Deteksi frekuensi tinggi dengan window function berbasis rentang waktu.',
  brief: [
    'Tabel [[transfer(id, dari, ke, jumlah, waktu)]] dengan waktu [[YYYY-MM-DD HH:MM:SS]].',
    'Untuk setiap transfer t, hitung banyaknya transfer dari rekening yang sama dengan waktu dalam [[[t, t + 60 menit]]] (inklusif). Rekening mencurigakan jika ada t dengan hitungan ≥ 3.',
    'Tampilkan [[dari, mulai]] — [[mulai]] = waktu t paling awal yang memenuhi syarat — satu baris per rekening, urut [[dari]].',
  ],
  konsep: ["[[strftime('%s', waktu)]] mengubah waktu jadi detik epoch sehingga bisa dipakai di frame RANGE.", '[[COUNT(*) OVER (PARTITION BY dari ORDER BY detik RANGE BETWEEN CURRENT ROW AND 3600 FOLLOWING)]] menghitung transfer di jendela ke depan.', 'Bungkus dalam CTE, lalu [[GROUP BY dari]] + [[MIN(waktu)]].'],
  standar: ['Satu baris per rekening', 'Jendela inklusif 60 menit', 'Tanpa self-join kuadratik'],
  hints: ["WITH w AS (SELECT dari, waktu, COUNT(*) OVER (PARTITION BY dari ORDER BY CAST(strftime('%s', waktu) AS INTEGER) RANGE BETWEEN CURRENT ROW AND 3600 FOLLOWING) AS n FROM transfer)", 'SELECT dari, MIN(waktu) AS mulai FROM w WHERE n >= 3 GROUP BY dari ORDER BY dari;'],
  setup: R`CREATE TABLE transfer (id INTEGER PRIMARY KEY, dari TEXT, ke TEXT, jumlah INTEGER, waktu TEXT);
INSERT INTO transfer (dari, ke, jumlah, waktu) VALUES
 ('REK-A', 'REK-X', 4900000, '2026-11-20 23:10:00'),
 ('REK-A', 'REK-Y', 4800000, '2026-11-20 23:40:00'),
 ('REK-B', 'REK-X', 1500000, '2026-11-20 20:00:00'),
 ('REK-A', 'REK-Z', 4950000, '2026-11-21 00:10:00'),
 ('REK-B', 'REK-Y', 1500000, '2026-11-20 21:30:00'),
 ('REK-C', 'REK-X', 900000, '2026-11-20 22:00:00'),
 ('REK-C', 'REK-Y', 900000, '2026-11-20 22:20:00'),
 ('REK-C', 'REK-Z', 900000, '2026-11-20 23:00:00'),
 ('REK-B', 'REK-Z', 1500000, '2026-11-20 22:45:00'),
 ('REK-A', 'REK-W', 4700000, '2026-11-21 00:20:00'),
 ('REK-D', 'REK-X', 2000000, '2026-11-20 10:00:00'),
 ('REK-D', 'REK-X', 2000000, '2026-11-20 10:30:00'),
 ('REK-D', 'REK-X', 2000000, '2026-11-20 11:00:01');`,
  starter: R`SELECT dari, waktu
FROM transfer
ORDER BY dari, waktu;
`,
  ref: R`WITH w AS (
  SELECT dari, waktu,
         COUNT(*) OVER (
           PARTITION BY dari
           ORDER BY CAST(strftime('%s', waktu) AS INTEGER)
           RANGE BETWEEN CURRENT ROW AND 3600 FOLLOWING
         ) AS n
  FROM transfer
)
SELECT dari, MIN(waktu) AS mulai
FROM w
WHERE n >= 3
GROUP BY dari
ORDER BY dari;
`,
  sqlChecks: [{ name: 'Memakai window function (OVER)', re: '\\bOVER\\b' }],
}));

C.push(kisah({
  id: 'dd-4-rantai', lang: 'sql', track: 'data', kesulitan: 4, minutes: 35,
  title: 'Rantai perpindahan peti',
  cerita: {
    kisah: 'detektif', bab: 4, gaya: 'game',
    pembuka: 'Babak final. Sistem RFID mencatat setiap kali peti berpindah lokasi. Peti nomor P-17 keluar dari Gudang 17 malam itu, lalu berpindah-pindah tangan sampai lenyap.\n\nInspektur Bayu: "Telusuri jejaknya dari Gudang 17. Setiap perpindahan berikutnya harus BERANGKAT dari lokasi tujuan sebelumnya dan terjadi SETELAH perpindahan sebelumnya. Hati-hati — ada catatan palsu yang ditanam pelaku untuk mengecoh."',
    penutup: 'Jejak berakhir di sebuah ruko di Belawan. Polisi menggerebek dan menemukan seluruh 12 peti. Inspektur Bayu menjabat tanganmu: "Kasus ditutup. Recursive CTE-mu yang menangkap mereka."',
  },
  kasus: 'Telusuri rantai dengan recursive CTE dan syarat urutan waktu.',
  brief: [
    'Tabel [[pindah(id, peti, dari, ke, waktu)]]. Mulai dari perpindahan peti [[P-17]] yang [[dari = Gudang 17]].',
    'Langkah berikutnya: perpindahan peti P-17 yang [[dari]] = [[ke]] langkah sebelumnya DAN [[waktu]] lebih besar dari waktu langkah sebelumnya.',
    'Tampilkan [[langkah, dari, ke, waktu]] (langkah dimulai dari 1), urut langkah.',
  ],
  konsep: ['[[WITH RECURSIVE]]: bagian anchor (langkah 1) [[UNION ALL]] bagian rekursif yang JOIN ke hasil sebelumnya.', 'Syarat waktu di bagian rekursif menyaring catatan palsu yang "mundur ke masa lalu".'],
  standar: ['Rekursif, bukan JOIN manual berulang', 'Syarat waktu ketat'],
  hints: ["WITH RECURSIVE jejak(langkah, dari, ke, waktu) AS (SELECT 1, dari, ke, waktu FROM pindah WHERE peti = 'P-17' AND dari = 'Gudang 17'", "UNION ALL SELECT j.langkah + 1, p.dari, p.ke, p.waktu FROM jejak j JOIN pindah p ON p.peti = 'P-17' AND p.dari = j.ke AND p.waktu > j.waktu)", 'SELECT * FROM jejak ORDER BY langkah;'],
  setup: R`CREATE TABLE pindah (id INTEGER PRIMARY KEY, peti TEXT, dari TEXT, ke TEXT, waktu TEXT);
INSERT INTO pindah (peti, dari, ke, waktu) VALUES
 ('P-17', 'Gudang 17', 'Pos Satpam Timur', '2026-11-20 23:05'),
 ('P-09', 'Gudang 17', 'Dok 2', '2026-11-20 10:00'),
 ('P-17', 'Pos Satpam Timur', 'Truk BK 8123 XY', '2026-11-20 23:20'),
 ('P-17', 'Truk BK 8123 XY', 'Gudang Transit Medan', '2026-11-21 01:10'),
 ('P-17', 'Pos Satpam Timur', 'Kantor Pusat', '2026-11-20 20:00'),
 ('P-17', 'Gudang Transit Medan', 'Ruko Belawan No. 8', '2026-11-21 04:45'),
 ('P-17', 'Kantor Pusat', 'Dok 3', '2026-11-20 20:30'),
 ('P-09', 'Dok 2', 'Truk BK 8123 XY', '2026-11-20 11:00');`,
  starter: R`SELECT 1 AS langkah, dari, ke, waktu
FROM pindah
WHERE peti = 'P-17' AND dari = 'Gudang 17';
`,
  ref: R`WITH RECURSIVE jejak(langkah, dari, ke, waktu) AS (
  SELECT 1, dari, ke, waktu
  FROM pindah
  WHERE peti = 'P-17' AND dari = 'Gudang 17'
  UNION ALL
  SELECT j.langkah + 1, p.dari, p.ke, p.waktu
  FROM jejak j
  JOIN pindah p
    ON p.peti = 'P-17' AND p.dari = j.ke AND p.waktu > j.waktu
)
SELECT langkah, dari, ke, waktu
FROM jejak
ORDER BY langkah;
`,
  sqlChecks: [{ name: 'Memakai WITH RECURSIVE', re: '\\bWITH\\s+RECURSIVE\\b' }],
}));

export default C;
