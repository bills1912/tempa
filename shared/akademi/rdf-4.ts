/** Kursus RDF — Bab 7: SPARQL lanjut (agregat, UNION & BIND, property path, ASK & pembaruan). */
import type { Pelajaran } from './tipe.ts';
import { P } from './rdf-1.ts';
import { DESA, Q } from './rdf-3.ts';

export const KEBUN = `${P}

ex:Tono a ex:Petani ; ex:nama "Tono" ; ex:tinggalDi ex:Sigama ; ex:komoditas ex:Kopi  ; ex:luasHa 1.75 .
ex:Rini a ex:Petani ; ex:nama "Rini" ; ex:tinggalDi ex:Sigama ; ex:komoditas ex:Kopi  ; ex:luasHa 2.5 .
ex:Agus a ex:Petani ; ex:nama "Agus" ; ex:tinggalDi ex:Lontar ; ex:komoditas ex:Sawit ; ex:luasHa 3.0 .
ex:Wati a ex:Petani ; ex:nama "Wati" ; ex:tinggalDi ex:Lontar ; ex:komoditas ex:Kopi  ; ex:luasHa 0.8 .
ex:Joni a ex:Petani ; ex:nama "Joni" ; ex:tinggalDi ex:Sigama ; ex:komoditas ex:Sawit ; ex:luasHa 1.2 .
ex:Lina a ex:Petani ; ex:nama "Lina" ; ex:tinggalDi ex:Sigama ; ex:komoditas ex:Kopi  ; ex:luasHa 1.0 .`;

/* ---------------------------------------------------------------- */
const L14: Pelajaran = {
  id: 'rdf-14', judul: 'Menghitung: COUNT, SUM, dan GROUP BY', menit: 20,
  ringkas: 'Fungsi agregat, pengelompokan, dan HAVING untuk menyaring kelompok.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Laporan untuk kecamatan',
      dialog: [
        { siapa: 'narator', teks: 'Seminggu kemudian, kecamatan meminta rekap: **berapa jumlah petani di setiap desa**, dan **berapa total luas kebun per komoditas**.' },
        { siapa: 'dika', teks: 'Ini sih kerjaan pivot table di Excel!' },
        { siapa: 'ratna', teks: 'SPARQL juga punya pivot: **GROUP BY** untuk mengelompokkan, dan fungsi **agregat** seperti [[COUNT]], [[SUM]], [[AVG]], [[MIN]], [[MAX]] untuk menghitung isi setiap kelompok.' },
      ],
    },
    {
      jenis: 'walkthrough', bahasa: 'sparql', judul: 'Dari baris menjadi kelompok',
      pengantar: 'Perhatikan langkah agregat: 6 baris petani diringkas menjadi 2 baris, satu untuk setiap desa.',
      data: `${P}
ex:Tono ex:tinggalDi ex:Sigama .
ex:Rini ex:tinggalDi ex:Sigama .
ex:Agus ex:tinggalDi ex:Lontar .
ex:Wati ex:tinggalDi ex:Lontar .
ex:Joni ex:tinggalDi ex:Sigama .
ex:Lina ex:tinggalDi ex:Sigama .`,
      kode: `${Q}
SELECT ?desa (COUNT(?w) AS ?jumlah)
WHERE {
  ?w ex:tinggalDi ?desa .
}
GROUP BY ?desa
ORDER BY DESC(?jumlah)`,
      catatan: ['Pola biasa: setiap petani menghasilkan satu baris berisi [[?w]] dan [[?desa]].'],
    },
    {
      jenis: 'materi', judul: 'Aturan main agregat',
      isi: `Bentuk umumnya:`,
      kode: { bahasa: 'sparql', teks: `SELECT ?kelompok (FUNGSI(?nilai) AS ?namaBaru)
WHERE { … }
GROUP BY ?kelompok
HAVING (syarat pada kelompok)` },
      poin: [
        '[[COUNT(?x)]] menghitung banyak nilai, [[COUNT(*)]] menghitung banyak baris, dan [[COUNT(DISTINCT ?x)]] menghitung nilai unik.',
        '[[SUM]], [[AVG]], [[MIN]], dan [[MAX]] bekerja pada angka.',
        'Hasil fungsi **wajib** diberi nama baru: [[(COUNT(?w) AS ?jumlah)]], lengkap dengan kurungnya.',
        '**Aturan emas:** variabel biasa di SELECT harus juga ada di GROUP BY.',
        '[[HAVING]] seperti FILTER, tetapi untuk **kelompok**, misalnya [[HAVING (COUNT(?w) > 2)]].',
        'Tanpa GROUP BY, seluruh hasil dianggap **satu kelompok** (cocok untuk "total semua").',
      ],
      awas: 'Kesalahan klasik: [[SELECT ?desa ?nama (COUNT(?w) AS ?n) … GROUP BY ?desa]]. [[?nama]] tidak dikelompokkan, jadi mesin bingung nama mana yang harus ditampilkan untuk satu desa. Mesin Tempa akan menolak dan menjelaskan.',
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Jumlah petani per desa', urut: true,
      instruksi: `Pakai data kebun. Tampilkan **desa** dan **jumlah petani** di desa itu, urutkan dari jumlah terbanyak.`,
      data: KEBUN,
      awal: `${Q}

SELECT ?desa
WHERE {
  ?w a ex:Petani ;
     ex:tinggalDi ?desa .
}`,
      solusi: `${Q}
SELECT ?desa (COUNT(?w) AS ?jumlah) WHERE { ?w a ex:Petani ; ex:tinggalDi ?desa . } GROUP BY ?desa ORDER BY DESC(?jumlah)`,
      wajib: [{ re: 'GROUP\\s+BY', pesan: 'Memakai **GROUP BY**' }, { re: 'COUNT', pesan: 'Memakai **COUNT**' }],
      petunjuk: ['Tambahkan [[(COUNT(?w) AS ?jumlah)]] di SELECT.', 'Setelah kurung kurawal: [[GROUP BY ?desa]] lalu [[ORDER BY DESC(?jumlah)]].'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Total luas per komoditas',
      instruksi: `Hitung **total luas kebun** ([[ex:luasHa]]) untuk setiap **komoditas**. Tampilkan dua kolom: komoditas dan totalnya.`,
      data: KEBUN,
      awal: `${Q}

SELECT ?komoditas
WHERE {
  ?w ex:komoditas ?komoditas ;
     ex:luasHa ?luas .
}`,
      solusi: `${Q}
SELECT ?komoditas (SUM(?luas) AS ?total) WHERE { ?w ex:komoditas ?komoditas ; ex:luasHa ?luas . } GROUP BY ?komoditas`,
      wajib: [{ re: 'SUM', pesan: 'Memakai **SUM**' }],
      petunjuk: ['[[(SUM(?luas) AS ?total)]]', 'Jangan lupa [[GROUP BY ?komoditas]].'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Desa sentra kopi',
      instruksi: `Desa disebut **sentra kopi** bila punya **lebih dari 2** petani kopi ([[ex:komoditas ex:Kopi]]). Tampilkan desa sentra kopi beserta jumlah petani kopinya.`,
      data: KEBUN,
      awal: `${Q}

SELECT ?desa (COUNT(?w) AS ?n)
WHERE {
  ?w ex:komoditas ex:Kopi ;
     ex:tinggalDi ?desa .
}
GROUP BY ?desa`,
      solusi: `${Q}
SELECT ?desa (COUNT(?w) AS ?n) WHERE { ?w ex:komoditas ex:Kopi ; ex:tinggalDi ?desa . } GROUP BY ?desa HAVING (COUNT(?w) > 2)`,
      wajib: [{ re: 'HAVING', pesan: 'Memakai **HAVING**' }],
      petunjuk: ['Syarat pada **kelompok** ditulis dengan HAVING setelah GROUP BY.', '[[HAVING (COUNT(?w) > 2)]]'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Kueri ini ditolak. Mengapa?', kode: `SELECT ?desa ?nama (COUNT(?w) AS ?n) WHERE {
  ?w ex:tinggalDi ?desa ; ex:nama ?nama .
} GROUP BY ?desa`,
      opsi: ['COUNT harus huruf kecil', '[[?nama]] ada di SELECT tetapi tidak ikut GROUP BY', 'Tidak boleh ada dua pola', 'AS tidak boleh dipakai'],
      jawaban: 1,
      penjelasan: 'Satu desa punya banyak nama warga. Kalau [[?nama]] tidak dikelompokkan atau diagregasi (misalnya dengan [[GROUP_CONCAT]] atau [[SAMPLE]]), mesin tidak tahu nama mana yang harus ditampilkan.',
    },
  ],
};

/* ---------------------------------------------------------------- */
const L15: Pelajaran = {
  id: 'rdf-15', judul: 'UNION & BIND: Menggabung dan Menghitung', menit: 16,
  ringkas: 'Menggabungkan beberapa alternatif pola dan membuat nilai baru.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Guru atau pedagang',
      dialog: [
        { siapa: 'ratna', teks: 'Ada program literasi keuangan untuk **guru atau pedagang**. Semua pola di WHERE bersifat "DAN". Bagaimana menulis "ATAU"?' },
        { siapa: 'kamu', teks: 'Pakai FILTER dengan [[||]]?' },
        { siapa: 'ratna', teks: 'Bisa juga, tapi ada cara yang lebih umum: **UNION**. Tulis dua kelompok pola, lalu hasil keduanya digabung. Ini sangat berguna bila bentuk polanya berbeda.' },
      ],
    },
    {
      jenis: 'walkthrough', bahasa: 'sparql', judul: 'Dua cabang, satu hasil',
      pengantar: 'Setiap cabang UNION dijalankan sendiri-sendiri, lalu barisnya **ditumpuk** menjadi satu.',
      data: `${P}
ex:Budi a ex:Guru ; ex:nama "Budi" .
ex:Sari a ex:Pedagang ; ex:nama "Sari" .
ex:Tono a ex:Petani ; ex:nama "Tono" .
ex:Dewi a ex:Guru ; ex:nama "Dewi" .`,
      kode: `${Q}
SELECT ?nama
WHERE {
  { ?w a ex:Guru . }
  UNION
  { ?w a ex:Pedagang . }
  ?w ex:nama ?nama .
}`,
    },
    {
      jenis: 'materi', judul: 'UNION dan BIND',
      isi: `**UNION** menggabungkan hasil dari dua (atau lebih) kelompok pola. Setiap kelompok ditulis dalam kurung kurawal sendiri.

**BIND** membuat **variabel baru** dari hasil perhitungan, misalnya menghitung umur 10 tahun lagi atau menggabungkan teks:`,
      kode: { bahasa: 'sparql', teks: `SELECT ?nama ?umurNanti ?sapaan WHERE {
  ?w ex:nama ?nama ; ex:umur ?umur .
  BIND(?umur + 10 AS ?umurNanti)
  BIND(CONCAT("Yth. ", ?nama) AS ?sapaan)
}` },
      poin: ['Ekspresi juga bisa langsung di SELECT: [[SELECT (?umur + 10 AS ?umurNanti)]].', '[[CONCAT]] menggabungkan teks; [[STR(?x)]] mengubah angka atau IRI menjadi teks.', '[[IF(syarat, a, b)]] memilih nilai berdasarkan syarat.'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Peserta literasi keuangan',
      instruksi: `Tampilkan **nama** semua warga yang merupakan [[ex:Guru]] **atau** [[ex:Pedagang]]. Gunakan **UNION**.`,
      data: DESA,
      awal: `${Q}

SELECT ?nama
WHERE {

  ?w ex:nama ?nama .
}`,
      solusi: `${Q}
SELECT ?nama WHERE { { ?w a ex:Guru } UNION { ?w a ex:Pedagang } ?w ex:nama ?nama . }`,
      wajib: [{ re: 'UNION', pesan: 'Memakai **UNION**' }],
      petunjuk: ['[[{ ?w a ex:Guru . } UNION { ?w a ex:Pedagang . }]]'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Usia saat lulus pelatihan',
      instruksi: `Pelatihan berlangsung **2 tahun**. Tampilkan **nama** dan **umur saat lulus** (umur sekarang + 2) untuk semua [[ex:Petani]]. Beri nama kolom keduanya [[?umurLulus]].`,
      data: DESA,
      awal: `${Q}

SELECT ?nama ?umurLulus
WHERE {
  ?w a ex:Petani ; ex:nama ?nama ; ex:umur ?umur .

}`,
      solusi: `${Q}
SELECT ?nama ?umurLulus WHERE { ?w a ex:Petani ; ex:nama ?nama ; ex:umur ?umur . BIND(?umur + 2 AS ?umurLulus) }`,
      petunjuk: ['[[BIND(?umur + 2 AS ?umurLulus)]]'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Apa hasil [[BIND(CONCAT(\"Desa \", \"Lontar\") AS ?x)]]?',
      opsi: ['[[?x]] berisi [[\"Desa Lontar\"]]', '[[?x]] berisi [[ex:Lontar]]', 'Galat, karena CONCAT hanya untuk angka', '[[?x]] kosong'],
      jawaban: 0,
      penjelasan: 'CONCAT menyambung teks apa adanya, termasuk spasi di akhir [[\"Desa \"]].',
    },
  ],
};

/* ---------------------------------------------------------------- */
const L16: Pelajaran = {
  id: 'rdf-16', judul: 'Property Path: Menelusuri Jalan Panjang', menit: 18,
  ringkas: 'Mengikuti rantai hubungan sepanjang apa pun dengan / ^ + * ?.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Pertanyaan Pak Kades, akhirnya',
      panggung: { jenis: 'graf', ttl: `${P}
ex:Dewi ex:kenal ex:Budi .
ex:Budi ex:kenal ex:Sari , ex:Tono .
ex:Sari ex:kenal ex:Rini .
ex:Rini ex:kenal ex:Agus .
ex:Tono ex:kenal ex:Agus .` },
      dialog: [
        { siapa: 'ratna', teks: 'Masih ingat pertanyaan Pak Kades di hari pertama? Siapa saja yang bisa dijangkau lewat rantai "kenal", **berapa pun panjangnya**?' },
        { siapa: 'dika', teks: 'Kalau pakai join, saya harus tahu panjang rantainya dulu: 2 lompatan butuh 2 pola, 3 lompatan butuh 3 pola…' },
        { siapa: 'ratna', teks: 'Karena itu SPARQL punya **property path**. Cukup tulis [[ex:kenal+]], yang artinya "ikuti panah kenal **satu kali atau lebih**".', sorot: ['ex:Dewi'] },
        { siapa: 'ratna', teks: 'Dari Dewi: Budi (1 lompatan), Sari dan Tono (2), Rini dan Agus (3). Semuanya terjangkau dengan **satu pola** saja!', sorot: ['ex:Budi', 'ex:Sari', 'ex:Tono', 'ex:Rini', 'ex:Agus'] },
        { siapa: 'kamu', teks: 'Ini kekuatan graph database yang Ibu ceritakan di awal!' },
      ],
    },
    {
      jenis: 'walkthrough', bahasa: 'sparql', judul: 'Satu pola, banyak lompatan',
      pengantar: 'Pola [[ex:Dewi ex:kenal+ ?x]] menelusuri semua jalur keluar dari Dewi sampai habis, sambil mencatat simpul yang sudah dikunjungi agar tidak berputar-putar.',
      data: `${P}
ex:Dewi ex:kenal ex:Budi .
ex:Budi ex:kenal ex:Sari , ex:Tono .
ex:Sari ex:kenal ex:Rini .
ex:Rini ex:kenal ex:Agus .
ex:Tono ex:kenal ex:Agus .`,
      kode: `${Q}
SELECT ?x
WHERE {
  ex:Dewi ex:kenal+ ?x .
}`,
    },
    {
      jenis: 'materi', judul: 'Operator property path',
      isi: `Property path ditulis di posisi **predikat**:`,
      poin: [
        '[[a/b]]: **urutan**, yaitu ikuti a lalu b. Contoh [[ex:kenal/ex:nama]] memberi nama kenalan.',
        '[[^a]]: **kebalikan**, yaitu ikuti panah a dengan arah terbalik. [[?x ^ex:kenal ex:Tono]] berarti "?x dikenal oleh Tono".',
        '[[a+]]: satu kali **atau lebih**.',
        '[[a*]]: **nol** kali atau lebih (termasuk dirinya sendiri).',
        '[[a?]]: nol atau satu kali.',
        '[[a|b]]: **alternatif**, yaitu a atau b.',
      ],
      kode: { bahasa: 'sparql', teks: `# Nama desa tempat tinggal kenalan Budi
SELECT ?namaDesa WHERE {
  ex:Budi ex:kenal/ex:tinggalDi/ex:nama ?namaDesa .
}` },
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Jangkauan kabar dari Budi',
      instruksi: `Tampilkan **nama** semua orang yang bisa dijangkau dari [[ex:Budi]] lewat rantai [[ex:kenal]] **sepanjang apa pun** (minimal 1 lompatan). Tampilkan tanpa duplikat.`,
      data: DESA,
      awal: `${Q}

SELECT DISTINCT ?nama
WHERE {

}`,
      solusi: `${Q}
SELECT DISTINCT ?nama WHERE { ex:Budi ex:kenal+ ?x . ?x ex:nama ?nama . }`,
      wajib: [{ re: 'kenal\\s*\\+|kenal\\+', pesan: 'Memakai property path [[ex:kenal+]]' }],
      petunjuk: ['[[ex:Budi ex:kenal+ ?x .]]', 'Lalu ambil namanya: [[?x ex:nama ?nama .]] (atau langsung [[ex:kenal+/ex:nama]]).'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Desa para kenalan Budi',
      instruksi: `Dalam **satu pola** (pakai [[/]]), tampilkan **nama desa** tempat tinggal orang-orang yang **langsung** dikenal Budi.`,
      data: DESA,
      awal: `${Q}

SELECT ?namaDesa
WHERE {

}`,
      solusi: `${Q}
SELECT ?namaDesa WHERE { ex:Budi ex:kenal/ex:tinggalDi/ex:nama ?namaDesa . }`,
      wajib: [{ re: 'ex:kenal\\s*/', pesan: 'Memakai urutan path dengan [[/]]' }],
      petunjuk: ['Rantainya: kenal → tinggalDi → nama.', '[[ex:Budi ex:kenal/ex:tinggalDi/ex:nama ?namaDesa .]]'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Pola mana yang mencari **siapa saja yang kenal Agus** (panah menuju Agus), dengan Agus sebagai subjek?',
      opsi: ['[[ex:Agus ex:kenal ?x]]', '[[ex:Agus ^ex:kenal ?x]]', '[[ex:Agus ex:kenal+ ?x]]', '[[ex:Agus ex:kenal* ?x]]'],
      jawaban: 1,
      penjelasan: 'Tanda [[^]] membalik arah. [[ex:Agus ^ex:kenal ?x]] sama artinya dengan [[?x ex:kenal ex:Agus]].',
    },
  ],
};

/* ---------------------------------------------------------------- */
const L17: Pelajaran = {
  id: 'rdf-17', judul: 'ASK, INSERT, dan DELETE', menit: 18,
  ringkas: 'Bertanya ya/tidak, serta menambah, menghapus, dan mengubah data dengan SPARQL Update.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Warga baru dan warga pindah',
      dialog: [
        { siapa: 'narator', teks: 'Kabar dari kantor desa: ada warga baru bernama **Fajar**, dan **Tono pindah** dari Sigama ke Lontar.' },
        { siapa: 'dika', teks: 'Berarti datanya harus diubah. Apa saya edit file Turtle-nya pakai Notepad?' },
        { siapa: 'ratna', teks: 'Di sistem sungguhan, data disimpan di **triple store** (graph database RDF), dan kita mengubahnya dengan **SPARQL Update**: [[INSERT DATA]], [[DELETE DATA]], dan [[DELETE … INSERT … WHERE]].' },
        { siapa: 'ratna', teks: 'Satu lagi bentuk kueri yang praktis: **ASK**. Ia hanya menjawab [[true]] atau [[false]], misalnya "apakah Fajar sudah tercatat?"' },
      ],
    },
    {
      jenis: 'materi', judul: 'Bentuk-bentuk SPARQL Update',
      isi: `Perintah pembaruan **tidak** memakai SELECT:`,
      kode: { bahasa: 'sparql', teks: `PREFIX ex: <http://lontar.desa/>

# 1. Tambah triple pasti (tanpa variabel)
INSERT DATA { ex:Fajar a ex:Warga ; ex:nama "Fajar" . } ;

# 2. Hapus triple pasti
DELETE DATA { ex:Budi ex:noHP "0812-1111" . } ;

# 3. Ubah berdasarkan pola (pakai variabel)
DELETE { ?w ex:tinggalDi ?lama . }
INSERT { ?w ex:tinggalDi ex:Lontar . }
WHERE  { ?w ex:nama "Tono" ; ex:tinggalDi ?lama . }` },
      poin: [
        'Beberapa perintah dipisah dengan **titik koma** [[;]].',
        '[[INSERT DATA]] dan [[DELETE DATA]] tidak boleh berisi variabel.',
        'Untuk "mengubah" nilai: **hapus yang lama, sisipkan yang baru**. Di RDF tidak ada perintah UPDATE nilai seperti di SQL.',
        '[[ASK { pola }]] menjawab [[true]] bila pola ditemukan setidaknya sekali.',
      ],
      awas: 'Hati-hati dengan [[DELETE … WHERE]] yang polanya terlalu umum: bisa menghapus lebih banyak data dari yang kamu kira. Biasakan menjalankan pola WHERE-nya dulu sebagai SELECT untuk melihat apa yang akan kena.',
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Apakah Rini kenal Agus?',
      instruksi: `Pakai **ASK** untuk memeriksa apakah ada triple [[ex:Rini ex:kenal ex:Agus]] di data.`,
      data: DESA,
      awal: `${Q}

`,
      solusi: `${Q}
ASK { ex:Rini ex:kenal ex:Agus . }`,
      petunjuk: ['[[ASK { … }]] tidak butuh SELECT maupun WHERE.', '[[ASK { ex:Rini ex:kenal ex:Agus . }]]'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Selamat datang, Fajar!',
      instruksi: `Tambahkan warga baru dengan **INSERT DATA**:

- [[ex:Fajar]] adalah [[ex:Pedagang]]
- nama "Fajar", umur 27
- tinggal di [[ex:Lontar]]

Setelah dijalankan, graf di panggung akan menunjukkan triple barunya (disorot).`,
      data: DESA,
      awal: `${Q}

INSERT DATA {

}`,
      solusi: `${Q}
INSERT DATA { ex:Fajar a ex:Pedagang ; ex:nama "Fajar" ; ex:umur 27 ; ex:tinggalDi ex:Lontar . }`,
      petunjuk: ['Di dalam INSERT DATA, tulis triple seperti di Turtle: [[ex:Fajar a ex:Pedagang ; …]]', 'Jangan lupa titik di akhir, dan umur sebagai angka.'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Tono pindah ke Lontar',
      instruksi: `Ubah tempat tinggal **Tono** menjadi [[ex:Lontar]] memakai **DELETE … INSERT … WHERE**. Tempat tinggal lamanya harus terhapus (jangan tulis [[ex:Sigama]] langsung; gunakan variabel).`,
      data: DESA,
      awal: `${Q}

DELETE { }
INSERT { }
WHERE  { }`,
      solusi: `${Q}
DELETE { ex:Tono ex:tinggalDi ?lama . }
INSERT { ex:Tono ex:tinggalDi ex:Lontar . }
WHERE  { ex:Tono ex:tinggalDi ?lama . }`,
      wajib: [{ re: '\\?\\w+', pesan: 'Memakai variabel untuk tempat tinggal lama' }, { re: 'WHERE', pesan: 'Memakai WHERE' }],
      petunjuk: ['WHERE: [[ex:Tono ex:tinggalDi ?lama .]]', 'DELETE triple yang sama, INSERT [[ex:Tono ex:tinggalDi ex:Lontar .]]'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Bagaimana cara "mengubah" umur Budi dari 34 menjadi 35 di RDF?',
      opsi: ['[[UPDATE ex:Budi SET ex:umur = 35]]', 'Hapus triple umur lama lalu sisipkan triple umur baru (DELETE/INSERT)', 'Cukup INSERT umur 35, karena yang lama otomatis tertimpa', 'Tidak bisa diubah'],
      jawaban: 1,
      penjelasan: 'RDF hanyalah kumpulan triple. Kalau hanya INSERT, Budi akan punya **dua** umur (34 dan 35). Yang benar: DELETE yang lama, lalu INSERT yang baru.',
    },
  ],
};

export default [L14, L15, L16, L17];
