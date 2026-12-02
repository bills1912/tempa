/**
 * Uji Bab — satu set soal latihan (≥10 soal) di akhir setiap bab kursus RDF untuk mematangkan konsep.
 * Skor dihitung dari soal yang benar pada percobaan pertama (kuis, rakit, celah); latihan kode dihitung saat lulus.
 */
import type { Langkah, Pelajaran } from './tipe.ts';
import { P } from './rdf-1.ts';
import { DESA, PUSTAKA, Q } from './rdf-3.ts';
import { KEBUN } from './rdf-4.ts';
import { DATA_KOPI, SKEMA_DESA } from './rdf-5.ts';
import { PG, QG, WILAYAH } from './rdf-6.ts';
import { BANJIR_LENGKAP, GRID, KATALOG, OBSERVASI, QS, QX } from './rdf-7.ts';

const PR = `${P}
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .`;
const QR = `${Q}
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>`;

/** Posisi jawaban benar diacak secara deterministik (dari teks soal) agar tidak berpola; opsi angka tetap urut. */
function kuis(pertanyaan: string, opsi: string[], jawaban: number, penjelasan: string, kode?: string): Langkah {
  const o = [...opsi];
  if (!o.every((x) => /^[\d.,]+$/.test(x))) {
    let h = 3;
    for (const c of pertanyaan) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const ke = h % o.length;
    [o[jawaban], o[ke]] = [o[ke], o[jawaban]];
    jawaban = ke;
  }
  return { jenis: 'kuis', pertanyaan, opsi: o, jawaban, penjelasan, ...(kode ? { kode } : {}) };
}

const pembuka = (bab: string, topik: string, jumlah: number): Langkah => ({
  jenis: 'cerita', judul: `Uji Bab: ${bab}`,
  dialog: [
    { siapa: 'ratna', teks: `Sebelum lanjut, mari kita kunci pemahaman bab **${bab}**: ${topik}.` },
    { siapa: 'narator', teks: `Ada **${jumlah} soal**. Skor dihitung dari jawaban yang **benar pada percobaan pertama**. Kalau salah, kamu tetap bisa mencoba lagi untuk lanjut, dan uji ini bisa diulang kapan saja.` },
  ],
});

function uji(id: string, bab: string, topik: string, soal: Langkah[]): Pelajaran {
  return {
    id, uji: true, judul: `Uji Bab: ${bab}`, menit: Math.max(10, Math.round(soal.length * 1.5)),
    ringkas: `${soal.length} soal untuk mematangkan konsep: ${topik}.`,
    langkah: [pembuka(bab, topik, soal.length), ...soal],
  };
}

/* ================================================================ Bab 1 */
const U1 = uji('uji-1', 'Dunia yang terhubung', 'simpul, panah, label, dan kapan graf lebih cocok dari tabel', [
  kuis('Dalam graf, **simpul** (node) mewakili…', ['Hubungan atau interaksi yang menghubungkan dua benda', 'Benda atau konsep, misalnya orang, desa, atau buku', 'Nama kolom dalam tabel yang menampung data warga', 'Nomor urut baris data saat dimasukkan ke sistem'], 1,
    'Simpul adalah "benda"-nya. Hubungan antar-benda digambar sebagai panah (sisi/edge).'),
  kuis('Panah **Budi → Sari** berlabel "kenal". Apa arti arah panahnya?', ['Sari kenal Budi', 'Keduanya pasti saling kenal', 'Budi kenal Sari', 'Budi dan Sari tinggal serumah'], 2,
    'Panah keluar dari subjek (Budi) menuju objek (Sari). Arah penting: "Budi kenal Sari" tidak otomatis berarti sebaliknya.'),
  kuis('Pertanyaan mana yang **paling** diuntungkan oleh struktur graf?', ['Berapa total penduduk Desa Lontar, dijumlah per dusun?', 'Siapa teman dari teman Budi sampai 4 lompatan?', 'Berapa rata-rata umur seluruh warga yang terdaftar?', 'Urutkan semua warga berdasarkan nama dari A ke Z'], 1,
    'Penelusuran hubungan berantai (multi-hop) adalah kekuatan utama graf. Pertanyaan agregat sederhana bisa dijawab tabel dengan baik.'),
  kuis('Label pada panah (misalnya "tinggalDi") berfungsi untuk…', ['Memberi warna simpul agar graf mudah dibaca', 'Menjelaskan jenis hubungannya', 'Menghitung jarak garis lurus dua simpul', 'Menyimpan nomor baris asal data di tabel'], 1,
    'Tanpa label, kita hanya tahu dua benda terhubung, tetapi tidak tahu bagaimana. Label memberi makna pada hubungan.'),
  kuis('Mengapa menyimpan "daftar teman" dalam satu sel tabel (misalnya "Sari, Tono") bermasalah?', ['Sulit dicari, dihitung, dan ditelusuri', 'Sel tabel tidak boleh berisi tanda koma', 'Tabel tidak bisa menyimpan nama orang', 'Tidak ada masalah, justru paling rapi'], 0,
    'Nilai yang dijejalkan dalam satu sel tidak bisa ditelusuri ("teman dari Sari siapa?") tanpa memotong teks. Di graf, setiap hubungan adalah panah tersendiri.'),
  kuis('Satu orang boleh punya berapa panah keluar dalam graf?', ['Tepat satu', 'Paling banyak dua', 'Sebanyak yang dibutuhkan', 'Tidak boleh punya panah keluar'], 2,
    'Graf fleksibel: Budi bisa kenal 10 orang, tinggal di satu desa, mengajar di satu sekolah, dan seterusnya.'),
  kuis('Menambah jenis hubungan baru (misalnya "mengajar") ke graf yang sudah berjalan…', ['Harus mengubah struktur seluruh tabel lebih dulu', 'Cukup menambah panah baru berlabel "mengajar"', 'Tidak mungkin dilakukan', 'Mengharuskan data lama dihapus'], 1,
    'Graf tidak butuh skema kaku di awal. Hubungan baru langsung bisa ditambahkan tanpa merombak data lama.'),
  kuis('Contoh dunia nyata mana yang **paling** alami digambarkan sebagai graf?', ['Daftar harga harian beras di pasar kecamatan', 'Jaringan jalan dan jembatan antar-desa', 'Satu angka inflasi bulanan yang dirilis tiap awal bulan', 'Rekap absensi pegawai kantor dalam satu hari'], 1,
    'Jalan menghubungkan desa dengan desa: simpul (desa) dan sisi (jalan). Rute dan keterjangkauan adalah persoalan graf klasik.'),
  { jenis: 'rakit', judul: 'Gambarkan satu hubungan', instruksi: 'Ubah kalimat menjadi satu hubungan: dari siapa, labelnya apa, menuju siapa.', kalimat: 'Rini tinggal di Desa Sigama.',
    subjek: ['ex:Sigama', 'ex:Rini', 'ex:tinggalDi'], predikat: ['ex:kenal', 'ex:tinggalDi', 'ex:Rini'], objek: ['ex:Rini', 'ex:Sigama', 'ex:Lontar'],
    jawaban: ['ex:Rini', 'ex:tinggalDi', 'ex:Sigama'], penjelasan: 'Panah keluar dari Rini, berlabel tinggalDi, menuju Sigama.' },
  { jenis: 'jelajah', judul: 'Telusuri kabar dari mulut ke mulut', instruksi: 'Kabar panen raya dimulai dari **Dewi**. Kabar hanya menyebar mengikuti panah "kenal". Klik simpul berkedip sampai kabar sampai ke **Agus**.',
    ttl: `${P}
ex:Dewi ex:kenal ex:Budi .
ex:Budi ex:kenal ex:Sari , ex:Tono .
ex:Sari ex:kenal ex:Rini .
ex:Tono ex:kenal ex:Agus .
ex:Rini ex:kenal ex:Agus .`, mulai: 'ex:Dewi', tujuan: 'ex:Agus',
    penjelasan: 'Jalur terpendek 3 lompatan: Dewi → Budi → Tono → Agus. Ada juga jalur 4 lompatan lewat Sari dan Rini. Menelusuri jalur seperti ini disebut **traversal**.' },
]);

/* ================================================================ Bab 2 */
const U2 = uji('uji-2', 'Kalimat tiga bagian', 'triple, IRI, prefiks, dan literal', [
  kuis('Tiga bagian sebuah triple secara berurutan adalah…', ['objek – predikat – subjek', 'subjek – predikat – objek', 'predikat – subjek – objek', 'kelas – properti – nilai'], 1,
    'Triple dibaca seperti kalimat sederhana: subjek, predikat, objek.'),
  kuis('Posisi mana yang **boleh** berisi literal seperti [[\"Budi\"]] atau [[34]]?', ['Subjek', 'Predikat', 'Objek', 'Ketiganya'], 2,
    'Literal hanya boleh di posisi objek. Subjek harus IRI atau blank node, sedangkan predikat selalu IRI.'),
  kuis('Mengapa RDF memakai **IRI** (misalnya [[<http://lontar.desa/Budi>]]) dan bukan sekadar "Budi"?', ['Agar penulisan nama lebih pendek dan hemat memori', 'Agar setiap benda punya nama unik secara global', 'Karena nama orang dilarang dipakai di data RDF', 'Agar semua data otomatis bisa dibuka di peramban'], 1,
    'Ada banyak "Budi" di dunia. IRI memberi identitas unik sehingga data dari banyak sumber bisa digabung tanpa tertukar.'),
  kuis('Setelah [[@prefix ex: <http://lontar.desa/> .]], IRI lengkap dari [[ex:Sigama]] adalah…', ['[[<ex:Sigama>]]', '[[<http://lontar.desa/Sigama>]]', '[[<http://Sigama.lontar.desa/>]]', '[[\"http://lontar.desa/Sigama\"]]'], 1,
    'Prefiks hanya singkatan: [[ex:]] diganti teks IRI-nya, lalu disambung nama lokal "Sigama".'),
  kuis('Literal [[\"1990-05-17\"^^xsd:date]] berarti…', ['Teks biasa yang kebetulan formatnya mirip tanggal', 'Nilai bertipe tanggal, bisa dibandingkan sebagai tanggal', 'IRI yang menunjuk ke sebuah kalender daring tertentu', 'Ekspresi hitung: 1990 dikurangi 5 lalu dikurangi 17'], 1,
    'Tipe data ([[^^xsd:date]]) memberi tahu mesin cara menafsirkan nilainya.'),
  kuis('Apa beda [[\"Kopi\"@id]] dan [[\"Coffee\"@en]]?', ['Tidak ada beda, keduanya disimpan sebagai teks sama', 'Teks dengan tag bahasa berbeda: Indonesia dan Inggris', 'Yang pertama dianggap angka, yang kedua dianggap teks', 'Yang kedua adalah IRI, sedangkan yang pertama literal'], 1,
    'Tag bahasa memungkinkan satu benda punya label dalam banyak bahasa.'),
  { jenis: 'rakit', judul: 'Objek berupa angka', instruksi: 'Ubah kalimat menjadi triple. Perhatikan mana yang IRI dan mana yang literal.', kalimat: 'Umur Dewi 39 tahun.',
    subjek: ['ex:Dewi', '39', 'ex:umur'], predikat: ['ex:Dewi', 'ex:umur', '"umur"'], objek: ['ex:umur', 'ex:Dewi', '39'],
    jawaban: ['ex:Dewi', 'ex:umur', '39'], penjelasan: 'Subjek dan predikat berupa IRI, objeknya literal angka 39.' },
  { jenis: 'rakit', judul: 'Hubungan antar-benda', instruksi: 'Pilih kepingan yang tepat. Kali ini objeknya adalah benda lain (IRI), bukan teks.', kalimat: 'Sari kenal Rini.',
    subjek: ['ex:Rini', 'ex:Sari', '"Sari"'], predikat: ['ex:kenal', 'ex:nama', 'ex:Sari'], objek: ['"Rini"', 'ex:Rini', 'ex:kenal'],
    jawaban: ['ex:Sari', 'ex:kenal', 'ex:Rini'], penjelasan: 'Rini adalah orang (benda), jadi ditulis sebagai IRI [[ex:Rini]], bukan teks [[\"Rini\"]].' },
  { jenis: 'celah', judul: 'Literal bertipe', instruksi: 'Lengkapi agar tanggal lahir tercatat sebagai tanggal sungguhan dan nama tercatat dalam bahasa Indonesia.',
    kode: `@prefix ex: <http://lontar.desa/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

ex:Budi ex:lahir "1990-05-17"⟦0⟧ .
ex:Budi ex:julukan "Pak Guru"⟦1⟧ .`,
    pilihan: ['^^xsd:date', '@id', '^^xsd:integer', '@en', 'xsd:date'], jawaban: ['^^xsd:date', '@id'],
    penjelasan: 'Tipe data ditulis dengan [[^^]] lalu IRI tipenya; tag bahasa ditulis dengan [[@]] diikuti kode bahasa.' },
  { jenis: 'latihan', mode: 'turtle', judul: 'Tiga fakta tentang Wati', instruksi: `Tulis tiga triple (boleh tanpa singkatan) tentang **Wati**:

- Wati tinggal di [[ex:Lontar]].
- Umur Wati **31** (angka).
- Nama Wati [[\"Wati\"]].`,
    awal: `${P}

`, solusi: `${P}

ex:Wati ex:tinggalDi ex:Lontar .
ex:Wati ex:umur 31 .
ex:Wati ex:nama "Wati" .`,
    cek: [
      { pesan: 'Wati tinggal di Lontar', ada: 'ex:Wati ex:tinggalDi ex:Lontar .' },
      { pesan: 'Umur Wati 31 sebagai angka', ada: 'ex:Wati ex:umur 31 .' },
      { pesan: 'Nama "Wati"', ada: 'ex:Wati ex:nama "Wati" .' },
    ],
    petunjuk: ['Setiap triple diakhiri titik.', 'Angka ditulis tanpa tanda kutip: [[ex:Wati ex:umur 31 .]]'] },
]);

/* ================================================================ Bab 3 */
const U3 = uji('uji-3', 'Menulis graf dengan Turtle', 'sintaks Turtle, titik koma, koma, "a", kelas, dan blank node', [
  kuis('Dalam Turtle, tanda **titik koma** ([[;]]) berarti…', ['Akhir semua data', 'Subjek sama, lanjut ke predikat berikutnya', 'Subjek dan predikat sama, lanjut ke objek berikutnya', 'Komentar'], 1,
    'Titik koma mengulang subjek. Koma mengulang subjek **dan** predikat.'),
  kuis('Berapa triple yang dihasilkan kode berikut?', ['2', '3', '4', '5'], 2,
    'Tono a Petani (1), nama (2), kenal Agus (3), kenal Rini (4). Koma menghasilkan triple kenal yang kedua.',
    `ex:Tono a ex:Petani ;
    ex:nama "Tono" ;
    ex:kenal ex:Agus , ex:Rini .`),
  kuis('Kata kunci [[a]] dalam [[ex:Tono a ex:Petani]] adalah singkatan dari…', ['[[ex:adalah]]', '[[rdf:type]]', '[[rdfs:subClassOf]]', '[[owl:sameAs]]'], 1,
    '[[a]] adalah singkatan bawaan Turtle untuk [[rdf:type]], yaitu "anggota kelas".'),
  kuis('Konvensi penamaan yang lazim di RDF adalah…', ['Kelas diawali huruf kecil, properti diawali huruf besar', 'Kelas diawali huruf besar, properti diawali huruf kecil', 'Semua nama ditulis huruf besar agar mudah dibedakan', 'Tidak ada kebiasaan; setiap tim bebas tanpa pola apa pun'], 1,
    'Bukan aturan wajib, tetapi konvensi ini membuat data mudah dibaca: Kelas seperti kata benda, properti seperti kata kerja.'),
  kuis('Kapan **blank node** ([[[ ... ]]]) paling cocok dipakai?', ['Untuk orang penting yang namanya sering dirujuk data lain', 'Untuk bagian pendukung yang tak perlu dirujuk, misalnya alamat', 'Untuk semua subjek agar data tidak perlu memakai IRI lagi', 'Untuk menggantikan deklarasi prefiks di bagian awal berkas'], 1,
    'Blank node adalah "benda tanpa nama global". Ia cocok untuk bagian dari sesuatu yang tidak perlu IRI sendiri.'),
  kuis('Baris yang diawali [[#]] dalam Turtle adalah…', ['Deklarasi prefiks yang wajib di awal berkas', 'Komentar yang diabaikan mesin', 'Penanda blank node yang tidak bernama', 'Tag bahasa untuk literal di baris itu'], 1, 'Komentar membantu manusia, mesin melewatinya.'),
  kuis('Kode berikut **tidak sah**. Apa penyebabnya?', ['Deklarasi prefiks salah tulis dan perlu diganti', 'Pernyataan terakhir tidak diakhiri titik', 'Literal tidak boleh berupa angka di posisi objek', 'Huruf besar tidak boleh dipakai pada nama lokal'], 1,
    'Setiap pernyataan Turtle harus ditutup dengan titik.', `@prefix ex: <http://lontar.desa/> .
ex:Agus ex:umur 23 ;
        ex:tinggalDi ex:Lontar`),
  { jenis: 'celah', judul: 'Singkat dengan titik koma & koma', instruksi: 'Lengkapi tanda baca agar Budi kenal Sari **dan** Tono, lalu tinggal di Lontar, dalam satu pernyataan.',
    kode: `@prefix ex: <http://lontar.desa/> .

ex:Budi ex:kenal ex:Sari ⟦0⟧ ex:Tono ⟦1⟧
        ex:tinggalDi ex:Lontar ⟦2⟧`,
    pilihan: [',', ';', '.', 'a', ':'], jawaban: [',', ';', '.'],
    penjelasan: 'Koma untuk objek kedua dari predikat yang sama, titik koma untuk pindah predikat, titik untuk menutup.' },
  { jenis: 'celah', judul: 'Blank node alamat', instruksi: 'Lengkapi agar alamat Sari ditulis sebagai blank node.',
    kode: `@prefix ex: <http://lontar.desa/> .

ex:Sari ex:alamat ⟦0⟧ ex:jalan "Jl. Kopi 3" ; ex:rt 2 ⟦1⟧ .`,
    pilihan: ['[', ']', '(', ')', '{', '}'], jawaban: ['[', ']'],
    penjelasan: 'Blank node bersarang ditulis dengan kurung siku [[[ ... ]]].' },
  { jenis: 'latihan', mode: 'turtle', judul: 'Catat buku dengan singkatan', instruksi: `Catat buku baru dalam **satu pernyataan** memakai [[a]], titik koma, dan koma:

- [[ex:B6]] adalah [[ex:Buku]], judul [[\"Kopi Lestari\"]], tahun **2024**.
- Penulisnya ([[ex:penulis]]) dua orang: [[ex:Rini]] dan [[ex:Dewi]].`,
    awal: `${P}

ex:B6 `, solusi: `${P}

ex:B6 a ex:Buku ;
    ex:judul "Kopi Lestari" ;
    ex:tahun 2024 ;
    ex:penulis ex:Rini , ex:Dewi .`,
    cek: [
      { pesan: 'B6 bertipe Buku', ada: 'ex:B6 a ex:Buku .' },
      { pesan: 'Judul dan tahun', ada: 'ex:B6 ex:judul "Kopi Lestari" ; ex:tahun 2024 .' },
      { pesan: 'Dua penulis', ada: 'ex:B6 ex:penulis ex:Rini , ex:Dewi .' },
      { pesan: 'Memakai koma untuk dua penulis', re: 'ex:penulis\\s+ex:\\w+\\s*,\\s*ex:\\w+' },
    ],
    petunjuk: ['Mulai dengan [[ex:B6 a ex:Buku ;]]', 'Dua penulis: [[ex:penulis ex:Rini , ex:Dewi .]]'] },
  { jenis: 'latihan', mode: 'turtle', judul: 'Kebun dengan koordinat', instruksi: `Catat kebun [[ex:K9]] milik [[ex:Agus]] ([[ex:pemilik]]) dengan lokasi berupa **blank node** yang punya [[ex:lat]] **1.41** dan [[ex:lon]] **99.63**.`,
    awal: `${P}

`, solusi: `${P}

ex:K9 ex:pemilik ex:Agus ;
    ex:lokasi [ ex:lat 1.41 ; ex:lon 99.63 ] .`,
    cek: [
      { pesan: 'Pemilik K9 adalah Agus', ada: 'ex:K9 ex:pemilik ex:Agus .' },
      { pesan: 'Lokasi berupa blank node dengan lat & lon', ada: 'ex:K9 ex:lokasi _:l . _:l ex:lat 1.41 ; ex:lon 99.63 .' },
    ],
    petunjuk: ['[[ex:lokasi [ ex:lat 1.41 ; ex:lon 99.63 ] .]]'] },
]);

/* ================================================================ Bab 4 */
const U4 = uji('uji-4', 'Bertanya dengan SPARQL', 'SELECT, join, FILTER, OPTIONAL, ORDER BY, LIMIT, dan DISTINCT', [
  kuis('Di SPARQL, [[?nama]] adalah…', ['Literal teks yang dicari persis di dalam data', 'Variabel yang akan diisi oleh mesin', 'Prefiks pendek untuk menyingkat IRI', 'Komentar yang diabaikan saat kueri berjalan'], 1, 'Tanda tanya menandai variabel.'),
  kuis('Dua pola [[?w ex:tinggalDi ?d .]] dan [[?d ex:nama ?n .]] tersambung karena…', ['Keduanya diakhiri tanda titik di ujung pola', 'Variabel ?d dipakai di kedua pola', 'Ada kata kunci WHERE yang membungkusnya', 'Pola ditulis berurutan dari atas ke bawah'], 1,
    'Variabel yang sama harus bernilai sama di semua pola. Begitulah SPARQL menyambung (join).'),
  kuis('Apa yang terjadi pada warga yang **tidak punya** noHP bila kueri memakai [[OPTIONAL { ?w ex:noHP ?hp }]]?', ['Baris warga itu hilang dari hasil kueri', 'Baris tetap muncul, kolom ?hp kosong', 'Kueri berhenti dan menampilkan pesan galat', 'Kolom ?hp otomatis diisi angka nol'], 1,
    'OPTIONAL mempertahankan baris walau pola di dalamnya tidak cocok.'),
  kuis('Fungsi [[DISTINCT]] dipakai untuk…', ['Mengurutkan hasil dari nilai terkecil ke terbesar', 'Membuang baris yang sama persis (duplikat)', 'Membatasi jumlah baris yang ditampilkan di layar', 'Menyaring nilai negatif dari kolom angka saja'], 1, 'SELECT DISTINCT menghapus baris kembar.'),
  kuis('[[ORDER BY DESC(?umur) LIMIT 2]] menghasilkan…', ['2 warga termuda', '2 warga tertua', 'Semua warga kecuali 2', 'Warga berumur 2 tahun'], 1, 'DESC mengurutkan dari terbesar, LIMIT mengambil 2 teratas.'),
  kuis('Asumsi **dunia terbuka** (open world) berarti…', ['Data yang tidak ada dianggap belum diketahui, bukan pasti salah', 'Semua orang boleh mengubah data tanpa perlu izin pemiliknya', 'Data wajib dipublikasikan ke internet agar bisa ditanya', 'Kueri dijamin selalu mengembalikan setidaknya satu baris'], 0,
    'Tidak tercatat punya HP bukan berarti tidak punya HP, hanya belum diketahui.'),
  { jenis: 'celah', judul: 'Lengkapi kueri', instruksi: 'Lengkapi kueri untuk menampilkan nama warga berumur di atas 40, dari yang tertua.',
    kode: `PREFIX ex: <http://lontar.desa/>
SELECT ?nama WHERE {
  ?w ex:nama ?nama ; ex:umur ?u .
  ⟦0⟧(?u > 40)
}
⟦1⟧ DESC(?u)`,
    pilihan: ['FILTER', 'ORDER BY', 'OPTIONAL', 'LIMIT', 'GROUP BY'], jawaban: ['FILTER', 'ORDER BY'],
    penjelasan: 'FILTER menyaring baris, ORDER BY mengurutkan.' },
  { jenis: 'latihan', mode: 'sparql', judul: 'Warga Desa Sigama', instruksi: 'Tampilkan **nama** semua warga yang tinggal di [[ex:Sigama]].', data: DESA,
    awal: `${Q}

SELECT ?nama
WHERE {

}`, solusi: `${Q}
SELECT ?nama WHERE { ?w ex:tinggalDi ex:Sigama ; ex:nama ?nama . }`,
    petunjuk: ['[[?w ex:tinggalDi ex:Sigama ; ex:nama ?nama .]]'] },
  { jenis: 'latihan', mode: 'sparql', judul: 'Siapa kenal petani?', instruksi: 'Tampilkan **nama orang** yang kenal seorang [[ex:Petani]], beserta **nama petaninya**. Dua kolom: penanya dan petani.', data: DESA,
    awal: `${Q}

SELECT ?orang ?petani
WHERE {

}`, solusi: `${Q}
SELECT ?orang ?petani WHERE { ?a ex:kenal ?b ; ex:nama ?orang . ?b a ex:Petani ; ex:nama ?petani . }`,
    petunjuk: ['Sambung dengan variabel yang sama: [[?a ex:kenal ?b . ?b a ex:Petani .]]', 'Ambil nama keduanya: [[?a ex:nama ?orang . ?b ex:nama ?petani .]]'] },
  { jenis: 'latihan', mode: 'sparql', judul: 'Nama diawali huruf R atau S', instruksi: 'Tampilkan **nama** warga yang diawali huruf **R** atau **S**, urut **alfabet**.', data: DESA, urut: true,
    awal: `${Q}

SELECT ?nama
WHERE {
  ?w a ?kelas ; ex:nama ?nama .
}`, solusi: `${Q}
SELECT ?nama WHERE { ?w ex:umur ?u ; ex:nama ?nama . FILTER(STRSTARTS(?nama, "R") || STRSTARTS(?nama, "S")) } ORDER BY ?nama`,
    petunjuk: ['[[FILTER(STRSTARTS(?nama, "R") || STRSTARTS(?nama, "S"))]]', 'Hanya warga yang punya umur; nama desa juga punya ex:nama, jadi batasi dengan pola [[ex:umur]] atau kelas.', '[[ORDER BY ?nama]]'] },
  { jenis: 'latihan', mode: 'sparql', judul: 'Nomor HP bila ada', instruksi: 'Tampilkan **nama** semua warga yang tinggal di [[ex:Lontar]] dan **nomor HP**-nya bila tercatat. Warga tanpa HP tetap muncul.', data: DESA,
    awal: `${Q}

SELECT ?nama ?hp
WHERE {
  ?w ex:tinggalDi ex:Lontar ; ex:nama ?nama ; ex:noHP ?hp .
}`, solusi: `${Q}
SELECT ?nama ?hp WHERE { ?w ex:tinggalDi ex:Lontar ; ex:nama ?nama . OPTIONAL { ?w ex:noHP ?hp } }`,
    wajib: [{ re: 'OPTIONAL', pesan: 'Memakai OPTIONAL' }],
    petunjuk: ['Pindahkan pola noHP ke dalam [[OPTIONAL { ... }]].'] },
]);

/* ================================================================ Bab 5 */
const U5 = uji('uji-5', 'SPARQL tingkat lanjut', 'agregat, GROUP BY/HAVING, UNION, BIND, property path, ASK, dan pembaruan data', [
  kuis('Saat memakai [[GROUP BY ?desa]], kolom yang boleh muncul di SELECT adalah…', ['Semua variabel bebas yang ada di pola WHERE', 'Variabel pengelompokan dan hasil agregat', 'Hanya ?desa, agregat harus di kueri terpisah', 'Tidak ada, GROUP BY tidak menampilkan kolom'], 1,
    'Variabel lain belum tentu bernilai tunggal per kelompok, jadi harus dibungkus agregat.'),
  kuis('Beda [[FILTER]] dan [[HAVING]] adalah…', ['Tidak ada beda; keduanya bisa saling menggantikan di posisi mana pun', 'FILTER menyaring baris sebelum agregat; HAVING menyaring kelompok sesudahnya', 'HAVING selalu lebih cepat sehingga FILTER sebaiknya tidak dipakai lagi', 'FILTER khusus untuk teks, sedangkan HAVING khusus untuk angka dan tanggal'], 1, 'HAVING bekerja pada hasil agregat, misalnya [[HAVING (COUNT(?x) > 2)]].'),
  kuis('Property path [[ex:kenal+]] berarti…', ['Tepat satu lompatan, tidak lebih', 'Satu lompatan atau lebih', 'Nol atau satu lompatan saja', 'Arah panah dibalik dari objek'], 1, '[[+]] satu atau lebih, [[*]] nol atau lebih, [[?]] nol atau satu, [[^]] membalik arah.'),
  kuis('[[?anak ^ex:orangTuaDari ?ortu]] sama artinya dengan…', ['[[?anak ex:orangTuaDari ?ortu]]', '[[?ortu ex:orangTuaDari ?anak]]', '[[?ortu ex:anakDari ?anak]]', 'Tidak sah'], 1, 'Tanda [[^]] membalik arah panah.'),
  kuis('[[ASK { ex:Tono ex:kenal ex:Agus }]] mengembalikan…', ['Tabel berisi nama-nama yang cocok', 'Nilai true atau false', 'Graf baru berisi triple hasil kueri', 'Jumlah triple yang ada di dalam data'], 1, 'ASK hanya menjawab ya atau tidak.'),
  kuis('[[UNION]] dipakai ketika…', ['Ingin dua pola sama-sama terpenuhi pada baris yang sama', 'Ingin hasil dari pola A atau pola B', 'Ingin mengurutkan hasil berdasarkan dua kolom sekaligus', 'Ingin menghapus triple yang cocok dengan dua pola'], 1, 'UNION menggabungkan hasil dari beberapa alternatif pola.'),
  { jenis: 'latihan', mode: 'sparql', judul: 'Luas kebun per komoditas', urut: true, instruksi: 'Hitung **total luas (ha)** per komoditas. Tampilkan komoditas dan total, urut dari total **terbesar**.', data: KEBUN,
    awal: `${Q}

SELECT ?komoditas (SUM(?luas) AS ?total)
WHERE {

}`, solusi: `${Q}
SELECT ?komoditas (SUM(?luas) AS ?total) WHERE { ?p ex:komoditas ?komoditas ; ex:luasHa ?luas . } GROUP BY ?komoditas ORDER BY DESC(?total)`,
    petunjuk: ['[[GROUP BY ?komoditas]]', '[[ORDER BY DESC(?total)]]'] },
  { jenis: 'latihan', mode: 'sparql', judul: 'Desa dengan lebih dari 2 petani kopi', instruksi: 'Tampilkan **desa** yang punya **lebih dari 2** petani kopi ([[ex:komoditas ex:Kopi]]) beserta jumlahnya.', data: KEBUN,
    awal: `${Q}

SELECT ?desa (COUNT(?p) AS ?jumlah)
WHERE {
  ?p ex:komoditas ex:Kopi ; ex:tinggalDi ?desa .
}
GROUP BY ?desa`, solusi: `${Q}
SELECT ?desa (COUNT(?p) AS ?jumlah) WHERE { ?p ex:komoditas ex:Kopi ; ex:tinggalDi ?desa . } GROUP BY ?desa HAVING (COUNT(?p) > 2)`,
    wajib: [{ re: 'HAVING', pesan: 'Memakai HAVING' }], petunjuk: ['Tambahkan [[HAVING (COUNT(?p) > 2)]] setelah GROUP BY.'] },
  { jenis: 'latihan', mode: 'sparql', judul: 'Jaringan kenalan Dewi', instruksi: 'Tampilkan **nama** semua orang yang bisa dicapai dari [[ex:Dewi]] lewat satu atau lebih panah [[ex:kenal]].', data: DESA,
    awal: `${Q}

SELECT ?nama
WHERE {
  ex:Dewi ex:kenal ?x .
  ?x ex:nama ?nama .
}`, solusi: `${Q}
SELECT DISTINCT ?nama WHERE { ex:Dewi ex:kenal+ ?x . ?x ex:nama ?nama . }`,
    wajib: [{ re: 'kenal\\s*[+*]', pesan: 'Memakai property path ex:kenal+' }], petunjuk: ['Ganti [[ex:kenal]] menjadi [[ex:kenal+]].', 'Tambahkan DISTINCT bila ada nama kembar.'] },
  { jenis: 'latihan', mode: 'sparql', judul: 'Hitung umur 10 tahun lagi', instruksi: 'Tampilkan **nama** setiap guru ([[ex:Guru]]) dan **umurnya 10 tahun lagi** dengan [[BIND]].', data: DESA,
    awal: `${Q}

SELECT ?nama ?nanti
WHERE {
  ?g a ex:Guru ; ex:nama ?nama ; ex:umur ?u .

}`, solusi: `${Q}
SELECT ?nama ?nanti WHERE { ?g a ex:Guru ; ex:nama ?nama ; ex:umur ?u . BIND(?u + 10 AS ?nanti) }`,
    wajib: [{ re: 'BIND', pesan: 'Memakai BIND' }], petunjuk: ['[[BIND(?u + 10 AS ?nanti)]]'] },
  { jenis: 'latihan', mode: 'sparql', judul: 'Catat kenalan baru', instruksi: 'Agus baru berkenalan dengan Dewi. Tambahkan triple [[ex:Agus ex:kenal ex:Dewi]] memakai **SPARQL Update**.', data: DESA,
    awal: `${Q}

`, solusi: `${Q}
INSERT DATA { ex:Agus ex:kenal ex:Dewi . }`,
    petunjuk: ['[[INSERT DATA { ex:Agus ex:kenal ex:Dewi . }]]'] },
]);

/* ================================================================ Bab 6 */
const U6 = uji('uji-6', 'Skema & ontologi', 'RDFS, subClassOf, domain/range, inferensi, dan kosakata bersama', [
  kuis('Diketahui [[ex:Kopi rdfs:subClassOf ex:Perkebunan]] dan [[ex:K1 a ex:Kopi]]. Kesimpulannya…', ['[[ex:Perkebunan a ex:K1]]', '[[ex:K1 a ex:Perkebunan]]', '[[ex:Kopi a ex:Perkebunan]]', 'Tidak ada'], 1, 'Anggota subkelas otomatis anggota kelas induknya.'),
  kuis('[[rdfs:domain]] pada properti [[ex:mengajar]] bernilai [[ex:Guru]]. Bila tertulis [[ex:Sari ex:mengajar ex:Kelas3]], mesin RDFS akan…', ['Menolak data karena Sari tercatat sebagai pedagang', 'Menyimpulkan [[ex:Sari a ex:Guru]]', 'Menghapus triple yang dianggap melanggar aturan', 'Mengabaikan domain karena hanya berupa komentar'], 1,
    'Di RDFS, domain dan range adalah aturan **inferensi**, bukan validasi. Untuk validasi pakai SHACL.'),
  kuis('[[rdfs:range]] dari [[ex:tinggalDi]] adalah [[ex:Desa]]. Dari [[ex:Budi ex:tinggalDi ex:Lontar]] dapat disimpulkan…', ['[[ex:Budi a ex:Desa]]', '[[ex:Lontar a ex:Desa]]', '[[ex:Desa a ex:Lontar]]', 'Tidak ada'], 1, 'Range berlaku untuk **objek** properti.'),
  kuis('Mengapa memakai kosakata bersama seperti **FOAF** atau **schema.org**?', ['Supaya ukuran data lebih kecil dan hemat penyimpanan', 'Supaya semua pihak memakai istilah yang sama', 'Karena format Turtle mewajibkan kosakata tersebut', 'Supaya kueri berjalan lebih lambat tetapi lebih aman'], 1, 'Kosakata bersama adalah "bahasa umum" antar-data.'),
  kuis('[[rdfs:subClassOf]] bersifat **transitif**. Artinya…', ['A ⊂ B dan B ⊂ C maka A ⊂ C', 'A ⊂ B maka B ⊂ A', 'Setiap kelas subkelas dirinya sendiri saja', 'Tidak bisa berantai'], 0, 'Rantai subkelas terus diikuti sampai puncak.'),
  kuis('Properti mana yang dipakai untuk **nama tampilan** yang ramah manusia?', ['[[rdfs:comment]]', '[[rdfs:label]]', '[[rdf:type]]', '[[rdfs:range]]'], 1, '[[rdfs:label]] untuk nama tampilan, [[rdfs:comment]] untuk penjelasan.'),
  kuis('Salah satu **prinsip Linked Data** adalah…', ['Pakai IRI HTTP agar benda bisa dicari, dan tautkan ke IRI lain', 'Simpan semua data dalam berkas PDF agar tidak bisa diubah orang', 'Jangan pernah memakai prefiks agar IRI selalu tertulis lengkap', 'Semua data harus ditulis dalam bahasa Inggris agar mudah dipahami'], 0, 'Prinsip Tim Berners-Lee: IRI sebagai nama, HTTP agar bisa diakses, informasi berguna saat diakses, dan tautan ke IRI lain.'),
  kuis('Inferensi RDFS **tidak** bisa melakukan apa?', ['Menyimpulkan kelas induk dari rantai subClassOf', 'Menyimpulkan tipe subjek dari rdfs:domain', 'Menolak data yang melanggar aturan', 'Menyimpulkan tipe objek dari rdfs:range'], 2, 'RDFS hanya menambah fakta; ia tidak pernah menolak data.'),
  { jenis: 'latihan', mode: 'sparql', judul: 'Semua petani (dengan inferensi)', inferensi: true, instruksi: 'Inferensi aktif. Tampilkan **nama** semua [[ex:Petani]], termasuk yang tercatat sebagai PetaniKopi.', data: SKEMA_DESA,
    awal: `${QR}

SELECT ?nama
WHERE {

}`, solusi: `${QR}
SELECT ?nama WHERE { ?p a ex:Petani ; ex:nama ?nama . }`,
    petunjuk: ['[[?p a ex:Petani ; ex:nama ?nama .]] Inferensi akan menemukan Tono juga.'] },
  { jenis: 'latihan', mode: 'turtle', judul: 'Skema properti', instruksi: `Tulis skema untuk properti [[ex:mengajar]]:

- domain [[ex:Guru]], range [[ex:Kelas]],
- label [[\"mengajar\"@id]].

Lalu buat [[ex:GuruHonorer]] sebagai subkelas [[ex:Guru]].`,
    awal: `${PR}

`, solusi: `${PR}

ex:mengajar rdfs:domain ex:Guru ;
    rdfs:range ex:Kelas ;
    rdfs:label "mengajar"@id .
ex:GuruHonorer rdfs:subClassOf ex:Guru .`,
    cek: [
      { pesan: 'Domain dan range ex:mengajar', ada: 'ex:mengajar rdfs:domain ex:Guru ; rdfs:range ex:Kelas .' },
      { pesan: 'Label berbahasa Indonesia', ada: 'ex:mengajar rdfs:label "mengajar"@id .' },
      { pesan: 'GuruHonorer subkelas Guru', ada: 'ex:GuruHonorer rdfs:subClassOf ex:Guru .' },
    ],
    petunjuk: ['[[ex:mengajar rdfs:domain ex:Guru ; rdfs:range ex:Kelas ; rdfs:label "mengajar"@id .]]'] },
]);

/* ================================================================ Bab 7 */
const U7 = uji('uji-7', 'Graf spasial dengan GeoSPARQL', 'WKT, urutan koordinat, fungsi jarak/topologi, dan hierarki wilayah', [
  kuis('Dalam WKT CRS84, [[POINT(99.6 1.38)]] berarti…', ['lintang 99.6, bujur 1.38', 'bujur 99.6, lintang 1.38', 'x dan y dalam meter', 'tinggi dan lebar'], 1, 'Bujur (x) lebih dulu, lalu lintang (y).'),
  kuis('Pola standar GeoSPARQL untuk menempelkan lokasi ke fitur adalah…', ['[[fitur geo:asWKT "..."]] langsung tanpa perantara', '[[fitur geo:hasGeometry ?g . ?g geo:asWKT "..."]]', '[[fitur ex:lat ... ; ex:lon ...]] tanpa geometri sama sekali', '[[fitur rdfs:label "POINT(...)"]] sebagai label tampilan'], 1, 'Fitur → geometri → WKT. Satu fitur bisa punya beberapa geometri.'),
  kuis('Poligon WKT yang **sah** harus…', ['Punya tepat dua titik sebagai sudut kiri bawah dan kanan atas', 'Titik pertama dan terakhir sama (tertutup)', 'Ditulis dengan kurung siku, bukan kurung biasa', 'Memakai koma di antara bujur dan lintang tiap titik'], 1, '[[POLYGON((a, b, c, a))]]: cincin tertutup, minimal 4 pasangan.'),
  kuis('Fungsi untuk mengecek "jejak citra menyentuh kebun" adalah…', ['[[geof:sfWithin]]', '[[geof:sfIntersects]]', '[[geof:area]]', '[[geof:sfDisjoint]]'], 1, 'Intersects bernilai true bila ada bagian yang bersinggungan atau berpotongan.'),
  kuis('[[geof:sfContains(?desa, ?kebun)]] sama artinya dengan…', ['[[geof:sfWithin(?desa, ?kebun)]]', '[[geof:sfWithin(?kebun, ?desa)]]', '[[geof:sfDisjoint(?desa, ?kebun)]]', '[[geof:distance(?desa, ?kebun) > 0]]'], 1, 'Desa memuat kebun ⇔ kebun di dalam desa.'),
  kuis('Satuan apa yang dihasilkan [[geof:area(?batas, uom:hectare)]] untuk petak 100 m × 100 m?', ['100', '1', '10.000', '0,01'], 1, '100 m × 100 m = 10.000 m² = 1 hektare.'),
  kuis('Mengapa menyimpan **kode wilayah resmi** dalam IRI desa itu penting?', ['Supaya IRI lebih panjang dan terlihat lebih resmi', 'Nama bisa sama atau berubah; kode unik memudahkan integrasi', 'Karena format WKT mewajibkan kode wilayah di dalamnya', 'Supaya peta otomatis berwarna sesuai wilayah administrasi'], 1, 'Kode wilayah adalah kunci penyambung data statistik dan spasial.'),
  kuis('Kueri "semua desa di provinsi" bila hierarki ditulis satu tingkat ([[desa ex:bagianDari kecamatan]], dst.) memakai…', ['[[ex:bagianDari+ ex:Sumut]]', '[[geof:sfWithin]] saja', '[[UNION]] sebanyak jumlah desa', '[[LIMIT]]'], 0, 'Property path [[+]] menelusuri rantai sedalam apa pun.'),
  { jenis: 'latihan', mode: 'sparql', judul: 'Kebun dekat sungai', urut: true, instruksi: 'Tampilkan **kebun** yang jaraknya **kurang dari 500 meter** dari [[ex:SungaiBarumun]] dan **jaraknya** (meter, [[ROUND]]), urut dari yang **terdekat**.', data: WILAYAH,
    awal: `${QG}

SELECT ?kebun ?jarak
WHERE {
  ?kebun a ex:Kebun ; geo:hasGeometry/geo:asWKT ?titik .

}`, solusi: `${QG}
SELECT ?kebun ?jarak WHERE {
  ?kebun a ex:Kebun ; geo:hasGeometry/geo:asWKT ?titik .
  ex:SungaiBarumun geo:hasGeometry/geo:asWKT ?sungai .
  BIND(ROUND(geof:distance(?titik, ?sungai, uom:metre)) AS ?jarak)
  FILTER(?jarak < 500)
} ORDER BY ?jarak`,
    wajib: [{ re: 'geof:distance', pesan: 'Memakai geof:distance' }], petunjuk: ['Ambil garis sungai: [[ex:SungaiBarumun geo:hasGeometry/geo:asWKT ?sungai .]]', '[[BIND(ROUND(geof:distance(?titik, ?sungai, uom:metre)) AS ?jarak)]] lalu [[FILTER(?jarak < 500)]].'] },
  { jenis: 'latihan', mode: 'sparql', judul: 'Desa yang dilalui sungai', instruksi: 'Tampilkan **nama desa** yang poligonnya **dilalui** garis Sungai Barumun.', data: WILAYAH,
    awal: `${QG}

SELECT ?nama
WHERE {
  ?desa a ex:Desa ; ex:nama ?nama ; geo:hasGeometry/geo:asWKT ?batas .

}`, solusi: `${QG}
SELECT ?nama WHERE {
  ?desa a ex:Desa ; ex:nama ?nama ; geo:hasGeometry/geo:asWKT ?batas .
  ex:SungaiBarumun geo:hasGeometry/geo:asWKT ?sungai .
  FILTER(geof:sfIntersects(?sungai, ?batas))
}`,
    wajib: [{ re: 'geof:sfIntersects', pesan: 'Memakai geof:sfIntersects' }], petunjuk: ['Sungai tidak berada seluruhnya di satu desa, jadi gunakan [[geof:sfIntersects]].'] },
  { jenis: 'latihan', mode: 'sparql', judul: 'Luas desa per kecamatan', instruksi: 'Hitung **total luas desa (hektare)** per **nama kecamatan**, dibulatkan dengan [[ROUND]] **setelah** dijumlah. Tampilkan nama kecamatan dan luasnya.', data: WILAYAH,
    awal: `${QG}

SELECT ?kecamatan ?luas
WHERE {
  ?desa a ex:Desa ; ex:bagianDari ?kec ; geo:hasGeometry/geo:asWKT ?batas .
  ?kec ex:nama ?kecamatan .
}`, solusi: `${QG}
SELECT ?kecamatan (ROUND(SUM(geof:area(?batas, uom:hectare))) AS ?luas) WHERE {
  ?desa a ex:Desa ; ex:bagianDari ?kec ; geo:hasGeometry/geo:asWKT ?batas .
  ?kec ex:nama ?kecamatan .
} GROUP BY ?kecamatan`,
    wajib: [{ re: 'geof:area', pesan: 'Memakai geof:area' }], petunjuk: ['Agregat bisa membungkus fungsi: [[SUM(geof:area(?batas, uom:hectare))]]', '[[(ROUND(SUM(...)) AS ?luas)]] lalu [[GROUP BY ?kecamatan]].'] },
]);

/* ================================================================ Bab 8 */
const U8 = uji('uji-8', 'Citra satelit & big data', 'katalog citra, SAR vs optik, observasi SOSA/PROV, arsitektur hibrida, dan analisis dampak', [
  kuis('Mengapa Sentinel-1 (SAR) andal untuk memetakan banjir saat musim hujan?', ['Resolusinya mencapai 1 cm per piksel', 'Radar menembus awan dan bisa dipakai malam hari', 'Citranya berwarna seperti foto biasa', 'Gratis, sedangkan Sentinel-2 berbayar'], 1, 'SAR memancarkan gelombang mikro sendiri; air tenang tampak gelap.'),
  kuis('NDVI dihitung dengan rumus…', ['(Merah − NIR) / (Merah × NIR)', '(NIR − Merah) / (NIR + Merah)', 'NIR + Merah + Biru', 'Merah / 2'], 1, 'Vegetasi sehat memantulkan NIR tinggi dan menyerap merah, sehingga NDVI-nya tinggi.'),
  kuis('Dalam SOSA, [[sosa:hasFeatureOfInterest]] menunjuk ke…', ['Satelit atau sensor yang memotret', 'Benda yang diamati, misalnya kebun', 'Nilai angka hasil pengukuran', 'Tanggal dan jam pengukuran'], 1, 'Feature of interest = objek pengamatan.'),
  kuis('[[prov:wasDerivedFrom ex:S2A_20251125]] pada observasi NDVI berguna untuk…', ['Mempercepat kueri karena data sudah diindeks per citra', 'Menelusuri asal-usul angka ke citra sumbernya', 'Mengubah nilai NDVI menjadi NDWI secara otomatis', 'Menghapus citra lama setelah observasi selesai dibuat'], 1, 'PROV mencatat jejak asal-usul data.'),
  kuis('Pada arsitektur hibrida, **piksel** citra sebaiknya disimpan di…', ['Triple store, satu triple per piksel', 'File raster seperti COG/Zarr', 'Kolom komentar Turtle', 'Email'], 1, 'Graf menyimpan ringkasan dan hubungan; raster menyimpan piksel.'),
  kuis('**Named graph** per bulan pengolahan bermanfaat karena…', ['Membuat data tidak bisa dihapus oleh siapa pun', 'Satu periode bisa dimuat ulang tanpa mengganggu periode lain', 'Menggantikan kebutuhan akan fungsi GeoSPARQL', 'Mengurangi jumlah kelas yang perlu didefinisikan'], 1, 'Pengelompokan per sumber/periode memudahkan versi dan pemrosesan ulang.'),
  kuis('NDVI sebuah kebun sawit turun drastis, tetapi kebun tidak tergenang. Langkah terbaik?', ['Langsung simpulkan kebun itu terdampak banjir', 'Gabungkan bukti lain sebelum menyimpulkan', 'Hapus observasi tersebut karena dianggap pencilan', 'Ganti ke satelit lain sampai hasilnya sesuai harapan'], 1, 'Penurunan NDVI adalah indikasi, bukan bukti.'),
  { jenis: 'latihan', mode: 'sparql', judul: 'Citra terbaru per platform', urut: true, instruksi: 'Tampilkan setiap **platform** dan **tanggal akuisisi terbarunya** ([[MAX]]), urut berdasarkan nama platform.', data: KATALOG,
    awal: `${QX}

SELECT ?platform ?terbaru
WHERE {
  ?c a ex:Citra ; ex:platform ?platform ; ex:tanggal ?tgl .
}`, solusi: `${QX}
SELECT ?platform (MAX(?tgl) AS ?terbaru) WHERE { ?c a ex:Citra ; ex:platform ?platform ; ex:tanggal ?tgl . } GROUP BY ?platform ORDER BY ?platform`,
    petunjuk: ['[[(MAX(?tgl) AS ?terbaru)]] dengan [[GROUP BY ?platform]]', '[[ORDER BY ?platform]]'] },
  { jenis: 'latihan', mode: 'sparql', judul: 'Kebun kopi dengan NDVI rendah', urut: true, instruksi: 'Tampilkan **kebun kopi** ([[ex:komoditas ex:Kopi]]) yang NDVI observasi **25 November 2025**-nya **di bawah 0,5**, beserta nilainya, urut dari yang **terendah**.', data: OBSERVASI,
    awal: `${QS}

SELECT ?kebun ?ndvi
WHERE {
  ?o sosa:hasFeatureOfInterest ?kebun ; sosa:hasSimpleResult ?ndvi .
}`, solusi: `${QS}
SELECT ?kebun ?ndvi WHERE {
  ?o sosa:hasFeatureOfInterest ?kebun ; sosa:resultTime "2025-11-25"^^xsd:date ; sosa:hasSimpleResult ?ndvi .
  ?kebun ex:komoditas ex:Kopi .
  FILTER(?ndvi < 0.5)
} ORDER BY ?ndvi`,
    petunjuk: ['Batasi tanggal: [[sosa:resultTime "2025-11-25"^^xsd:date]]', 'Batasi komoditas: [[?kebun ex:komoditas ex:Kopi .]]', '[[FILTER(?ndvi < 0.5)]] lalu [[ORDER BY ?ndvi]].'] },
  { jenis: 'latihan', mode: 'sparql', judul: 'Sel hutan yang bertahan', instruksi: 'Hitung **jumlah sel** yang tetap [[ex:Hutan]] pada 2021 **dan** 2025, per kecamatan. Tampilkan kecamatan dan jumlah.', data: GRID,
    awal: `${QX}

SELECT ?kec (COUNT(?sel) AS ?jumlah)
WHERE {

}`, solusi: `${QX}
SELECT ?kec (COUNT(?sel) AS ?jumlah) WHERE { ?sel ex:kecamatan ?kec ; ex:tutupan2021 ex:Hutan ; ex:tutupan2025 ex:Hutan . } GROUP BY ?kec`,
    petunjuk: ['[[?sel ex:tutupan2021 ex:Hutan ; ex:tutupan2025 ex:Hutan .]]', '[[GROUP BY ?kec]]'] },
  { jenis: 'latihan', mode: 'sparql', judul: 'Total penduduk terdampak', instruksi: 'Hitung **total penduduk** dari semua desa yang **bersinggungan** dengan genangan. Hasilnya satu angka.', data: BANJIR_LENGKAP,
    awal: `${QX}

SELECT (SUM(?jiwa) AS ?total)
WHERE {

}`, solusi: `${QX}
SELECT (SUM(?jiwa) AS ?total) WHERE {
  ?g a ex:Genangan ; geo:hasGeometry/geo:asWKT ?air .
  ?desa a ex:Desa ; ex:penduduk ?jiwa ; geo:hasGeometry/geo:asWKT ?batas .
  FILTER(geof:sfIntersects(?batas, ?air))
}`,
    wajib: [{ re: 'geof:sfIntersects', pesan: 'Memakai geof:sfIntersects' }], petunjuk: ['Sama seperti proyek banjir bagian 2, lalu bungkus penduduk dengan [[SUM(?jiwa)]].'] },
]);

/* ================================================================ Bab 9 */
const U9 = uji('uji-9', 'Proyek & langkah berikutnya', 'memodelkan knowledge graph, RDF vs property graph, OWL, SHACL, triple store, dan GraphRAG', [
  kuis('Saat memodelkan data kelompok tani, langkah **pertama** yang paling tepat adalah…', ['Langsung menulis kueri SPARQL untuk semua pertanyaan', 'Menentukan kelas dan hubungan dari pertanyaan pengguna', 'Mendesain logo dan nama aplikasi knowledge graph', 'Memilih warna simpul dan panah untuk visualisasi'], 1, 'Mulai dari pertanyaan yang ingin dijawab, lalu tentukan kelas dan properti.'),
  kuis('Neo4j dan bahasa Cypher termasuk aliran…', ['RDF dengan standar W3C', 'Property graph (LPG)', 'Basis data relasional', 'Basis data dokumen'], 1, 'Property graph menempelkan properti langsung pada simpul dan sisi.'),
  kuis('Kelebihan utama RDF dibanding property graph untuk **integrasi data antarlembaga** adalah…', ['Kuerinya selalu lebih pendek dari Cypher', 'IRI global dan kosakata standar bersama', 'Selalu lebih cepat untuk semua jenis kueri', 'Tidak butuh data sama sekali untuk bekerja'], 1, 'Identitas global dan standar W3C memudahkan penggabungan lintas sumber.'),
  kuis('Standar untuk **memvalidasi** bentuk data (misalnya setiap petani wajib punya satu nama) adalah…', ['RDFS', 'SHACL', 'Turtle', 'GeoSPARQL'], 1, 'SHACL memeriksa dan bisa menolak data yang melanggar bentuk.'),
  kuis('OWL menambahkan kemampuan yang tidak ada di RDFS, misalnya…', ['Menulis komentar panjang di dalam data', 'Properti transitif/simetris dan kelas yang saling lepas', 'Mendeklarasikan prefiks di awal berkas', 'Menyimpan literal angka desimal'], 1, 'OWL adalah bahasa ontologi yang lebih ekspresif.'),
  kuis('**GraphRAG** memakai knowledge graph untuk…', ['Menggambar peta tematik dari data wilayah', 'Memberi LLM fakta terstruktur yang bisa ditelusuri', 'Mengompres citra satelit sebelum disimpan', 'Menggantikan SPARQL dengan bahasa alami'], 1, 'Graf menjadi sumber fakta yang terhubung untuk model bahasa.'),
  kuis('Pustaka Python yang umum untuk membaca/menulis Turtle dan menjalankan SPARQL adalah…', ['pandas', 'rdflib', 'matplotlib', 'requests'], 1, 'rdflib (dan pyoxigraph) adalah pilihan populer.'),
  kuis('**RDF-star / RDF 1.2** memungkinkan…', ['Menulis triple tanpa subjek agar lebih ringkas', 'Membuat pernyataan tentang sebuah triple', 'Menghapus kebutuhan akan prefiks sepenuhnya', 'Menyimpan berkas video langsung di dalam graf'], 1, 'Ini mendekatkan RDF ke kemampuan properti-pada-sisi milik property graph.'),
  kuis('Situs untuk berlatih SPARQL pada knowledge graph nyata berskala sangat besar adalah…', ['Wikidata Query Service', 'Google Docs dengan format tabel', 'Aplikasi kalkulator bawaan ponsel', 'Spreadsheet data penduduk desa'], 0, 'Wikidata menyediakan endpoint SPARQL publik.'),
  { jenis: 'latihan', mode: 'sparql', judul: 'Produktivitas kebun per kelompok', urut: true, instruksi: 'Hitung **produktivitas rata-rata** (kg per ha) kebun anggota tiap kelompok tani. Produktivitas tiap kebun = produksiKg / luasHa. Tampilkan **nama kelompok** dan rata-ratanya **dibulatkan** ([[ROUND]]), urut dari yang **tertinggi**.', data: DATA_KOPI,
    awal: `${QR}

SELECT ?kelompok ?rata
WHERE {
  ?p ex:anggota ?kt ; ex:punyaKebun ?k .
}`, solusi: `${QR}
SELECT ?kelompok (ROUND(AVG(?prod / ?luas)) AS ?rata) WHERE {
  ?p ex:anggota ?kt ; ex:punyaKebun ?k .
  ?kt ex:nama ?kelompok .
  ?k ex:produksiKg ?prod ; ex:luasHa ?luas .
} GROUP BY ?kelompok ORDER BY DESC(?rata)`,
    petunjuk: ['Ambil nama kelompok dan data kebun: [[?kt ex:nama ?kelompok . ?k ex:produksiKg ?prod ; ex:luasHa ?luas .]]', 'Agregat atas ekspresi: [[(ROUND(AVG(?prod / ?luas)) AS ?rata)]]', '[[GROUP BY ?kelompok ORDER BY DESC(?rata)]]'] },
]);

export const UJI_BAB: Pelajaran[] = [U1, U2, U3, U4, U5, U6, U7, U8, U9];
void PUSTAKA; void PG;
