/** Kursus RDF — Bab 1–3: dunia graf, triple, IRI & prefiks, literal. */
import type { Pelajaran } from './tipe.ts';

export const P = '@prefix ex: <http://lontar.desa/> .';

/* ---------------------------------------------------------------- */
const L01: Pelajaran = {
  id: 'rdf-01', judul: 'Desa yang Saling Terhubung', menit: 12,
  ringkas: 'Kenapa tabel saja kadang tidak cukup, dan apa itu graf: simpul, panah, dan label.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Hari pertama di Pustaka Lontar',
      dialog: [
        { siapa: 'narator', teks: 'Senin pagi. Kamu baru ditempatkan sebagai **petugas data** di Pustaka Lontar, perpustakaan sekaligus arsip Desa Lontar. Rak-raknya penuh map, dan di meja ada tiga laptop dengan puluhan file Excel.' },
        { siapa: 'ratna', teks: 'Selamat datang! Saya Ratna, kepala pustaka. Kamu datang tepat waktu, karena Pak Kades baru saja menitipkan pertanyaan yang bikin kami pusing.' },
        { siapa: 'dika', teks: 'Halo! Aku Dika, anak magang. Pertanyaannya kedengarannya sederhana sih: **"Siapa saja warga yang bisa dihubungi untuk menyampaikan kabar ke Pak Tono, petani kopi di Sigama?"**' },
        { siapa: 'kamu', teks: 'Kedengarannya gampang. Datanya ada di mana?' },
        { siapa: 'dika', teks: 'Nah itu masalahnya. Data warga di satu file, data "siapa kenal siapa" di file lain, data desa di file ketiga. Aku sudah dua jam bolak-balik VLOOKUP…' },
        { siapa: 'ratna', teks: 'Pertanyaan Pak Kades sebenarnya tentang **hubungan**: siapa kenal siapa, siapa tinggal di mana. Hari ini saya mau kenalkan cara berpikir baru untuk data yang penuh hubungan. Ayo kita lihat dulu tabelnya.' },
      ],
    },
    {
      jenis: 'cerita', judul: 'Data dalam bentuk tabel',
      panggung: { jenis: 'tabel', judul: 'pertemanan.xlsx', kolom: ['warga', 'kenal'], baris: [['Budi', 'Sari'], ['Budi', 'Tono'], ['Sari', 'Rini'], ['Rini', 'Agus'], ['Agus', 'Tono'], ['Dewi', 'Budi']], sorotBaris: [1, 4] },
      dialog: [
        { siapa: 'dika', teks: 'Ini file pertemanannya. Setiap baris berarti "warga di kolom kiri kenal warga di kolom kanan".' },
        { siapa: 'ratna', teks: 'Untuk tahu siapa yang **langsung** kenal Tono, cukup cari "Tono" di kolom kanan. Ketemu dua: Budi dan Agus (baris yang disorot).' },
        { siapa: 'kamu', teks: 'Lalu siapa yang kenal **Budi atau Agus**? Mereka juga bisa menitip pesan, kan?' },
        { siapa: 'dika', teks: 'Iya, dan di situ aku mulai pusing. Harus cari lagi, lalu lagi, lalu lagi. Kalau di database relasional, setiap "lompatan" berarti satu **JOIN** tabel ke dirinya sendiri.' },
        { siapa: 'ratna', teks: 'Tabel bagus untuk data yang seragam, seperti daftar nama dan umur. Tapi untuk pertanyaan seperti **"siapa terhubung dengan siapa, lewat berapa langkah"**, tabel memaksa kita menyusun ulang hubungan di kepala. Bagaimana kalau hubungannya kita **gambar** saja?' },
      ],
    },
    {
      jenis: 'cerita', judul: 'Menggambar hubungan di papan tulis',
      panggung: { jenis: 'graf', ttl: `${P}
ex:Budi ex:kenal ex:Sari .
ex:Budi ex:kenal ex:Tono .
ex:Sari ex:kenal ex:Rini .
ex:Rini ex:kenal ex:Agus .
ex:Agus ex:kenal ex:Tono .
ex:Dewi ex:kenal ex:Budi .` },
      dialog: [
        { siapa: 'ratna', teks: 'Bu Ratna mengambil spidol. "Setiap warga saya gambar sebagai **lingkaran**. Kalau Budi kenal Sari, saya tarik **panah** dari Budi ke Sari."', tampil: 2 },
        { siapa: 'ratna', teks: 'Budi juga kenal Tono, jadi satu panah lagi dari Budi.', tampil: 3 },
        { siapa: 'ratna', teks: 'Sari kenal Rini, Rini kenal Agus…', tampil: 5 },
        { siapa: 'ratna', teks: '…Agus kenal Tono, dan Dewi kenal Budi.', tampil: 7 },
        { siapa: 'dika', teks: 'Wah! Sekarang kelihatan jelas. Dari **Dewi** ke **Tono** ada jalannya: Dewi → Budi → Tono.', sorot: ['ex:Dewi', 'ex:Budi', 'ex:Tono'] },
        { siapa: 'kamu', teks: 'Dan dari Sari juga bisa: Sari → Rini → Agus → Tono. Lebih panjang, tapi tetap sampai.', sorot: ['ex:Sari', 'ex:Rini', 'ex:Agus', 'ex:Tono'] },
        { siapa: 'ratna', teks: 'Inilah **graf**. Datanya sama persis dengan tabel tadi, tapi hubungannya langsung terlihat. Coba geser-geser lingkarannya di papan; semuanya bisa digeser.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Apa itu graf?',
      isi: `Dalam ilmu komputer, **graf** adalah kumpulan **simpul** (node) yang dihubungkan oleh **sisi** (edge). Jangan tertukar dengan "grafik" seperti diagram batang. Graf adalah peta hubungan.

- **Simpul**: "benda" yang dibicarakan, misalnya warga, desa, buku, atau komoditas.
- **Sisi**: hubungan antara dua simpul, misalnya "kenal", "tinggal di", atau "meminjam".
- **Berarah**: sisi punya arah (panah). "Budi kenal Sari" belum tentu berarti "Sari kenal Budi".
- **Berlabel**: setiap sisi diberi nama hubungannya, jadi kita tahu panah itu berarti "kenal" dan bukan "tetangga".

**Graph database** adalah basis data yang menyimpan data *sebagai* graf. Hubungan bukan lagi sekadar kolom yang perlu di-JOIN, melainkan data utama yang disimpan langsung. Akibatnya, menelusuri hubungan (misalnya "teman dari teman dari teman") jadi alami dan cepat.`,
      poin: [
        'Tabel cocok untuk data **seragam**: setiap baris punya kolom yang sama.',
        'Graf cocok untuk data **penuh hubungan** yang bentuknya beragam dan terus bertambah.',
        'Di graf, menambah jenis hubungan baru tidak perlu mengubah struktur tabel.',
        'Pertanyaan "terhubung lewat berapa langkah?" mudah dijawab dengan menelusuri panah.',
      ],
    },
    {
      jenis: 'jelajah', judul: 'Antarkan pesan ke Pak Tono',
      instruksi: 'Kamu memegang surat dari Pak Kades dan sedang berada di rumah **Dewi**. Surat hanya boleh diteruskan mengikuti **arah panah** "kenal". Klik simpul berkedip kuning untuk melompat sampai ke **Tono**.',
      ttl: `${P}
ex:Budi ex:kenal ex:Sari, ex:Tono .
ex:Sari ex:kenal ex:Rini .
ex:Rini ex:kenal ex:Agus .
ex:Agus ex:kenal ex:Tono .
ex:Dewi ex:kenal ex:Budi, ex:Sari .`,
      mulai: 'ex:Dewi', tujuan: 'ex:Tono',
      penjelasan: 'Inilah **penelusuran graf** (traversal), kegiatan utama di graph database. Mesin basis data melakukan hal yang sama: mulai dari satu simpul, lalu mengikuti panah. Jalur terpendek di sini 2 lompatan (Dewi → Budi → Tono).',
    },
    {
      jenis: 'kuis', pertanyaan: 'Pada gambar graf pertemanan tadi, apa yang diwakili oleh **sebuah panah**?',
      opsi: ['Seorang warga', 'Sebuah hubungan "kenal" dari satu warga ke warga lain', 'Satu file Excel', 'Jumlah teman seorang warga'],
      jawaban: 1,
      penjelasan: 'Panah adalah **sisi** (edge): hubungan berarah dan berlabel antara dua simpul. Warganya sendiri adalah **simpul**.',
    },
    {
      jenis: 'materi', judul: 'Kapan graph database dipakai?',
      isi: `Graph database dipakai di banyak tempat yang mungkin sudah sering kamu temui:

- **Jejaring sosial**: "orang yang mungkin kamu kenal" adalah teman dari temanmu.
- **Knowledge graph**: kotak info di samping hasil pencarian Google, atau Wikidata yang menghubungkan jutaan fakta.
- **Rekomendasi**: "pembeli buku ini juga membeli…".
- **Deteksi kecurangan**: rekening-rekening yang ternyata saling terhubung lewat nomor telepon atau alamat yang sama.
- **Data statistik terbuka (Linked Open Data)**: lembaga statistik dan pemerintah di berbagai negara menerbitkan data yang saling terhubung antarwilayah, indikator, dan periode.

Ada dua keluarga besar graph database: **RDF / triple store** (standar W3C, dipakai untuk knowledge graph dan Linked Data) dan **property graph** (misalnya Neo4j). Di kursus ini kita mulai dari **RDF**, karena standarnya terbuka dan konsepnya rapi untuk dipelajari dari nol. Di akhir kursus kita akan membandingkan keduanya.`,
    },
    {
      jenis: 'kuis', pertanyaan: 'Pertanyaan mana yang **paling** cocok dijawab dengan graph database?',
      opsi: ['Berapa rata-rata umur warga Desa Lontar?', 'Urutkan daftar buku berdasarkan tahun terbit', 'Siapa saja warga yang terhubung dengan Pak Tono lewat paling banyak 3 orang perantara?', 'Hitung total stok beras di gudang'],
      jawaban: 2,
      penjelasan: 'Pertanyaan tentang **jalur hubungan lewat beberapa langkah** adalah kekuatan utama graf. Pertanyaan lain bisa dijawab dengan mudah oleh tabel biasa (meski graph database juga sanggup).',
    },
    {
      jenis: 'cerita',
      dialog: [
        { siapa: 'dika', teks: 'Oke, aku yakin gambar graf memang lebih jelas. Tapi komputer kan tidak bisa membaca papan tulis…' },
        { siapa: 'ratna', teks: 'Betul. Kita butuh cara **menuliskan** graf supaya bisa disimpan, ditukar dengan desa lain, dan ditanyai komputer. Dunia sudah sepakat soal satu standar: **RDF**, Resource Description Framework.' },
        { siapa: 'ratna', teks: 'Kuncinya ada pada satu ide sederhana yang akan kita bahas di pelajaran berikutnya: setiap panah di papan ini adalah satu **kalimat pendek** yang terdiri dari tiga bagian.' },
        { siapa: 'kamu', teks: 'Tiga bagian… seperti subjek, predikat, objek di pelajaran Bahasa Indonesia?' },
        { siapa: 'ratna', teks: 'Persis! Sampai jumpa di pelajaran berikutnya. 😊' },
      ],
    },
  ],
};

/* ---------------------------------------------------------------- */
const L02: Pelajaran = {
  id: 'rdf-02', judul: 'Triple: Kalimat Terkecil', menit: 14,
  ringkas: 'Setiap fakta di RDF ditulis sebagai subjek–predikat–objek. Graf adalah kumpulan triple.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Satu panah, satu kalimat',
      panggung: { jenis: 'graf', ttl: `${P}
ex:Budi ex:kenal ex:Sari .
ex:Sari ex:tinggalDi ex:Lontar .
ex:Budi ex:tinggalDi ex:Lontar .
ex:Budi ex:umur 34 .` },
      dialog: [
        { siapa: 'ratna', teks: 'Ingat kalimat SPOK di sekolah dulu? **Subjek, Predikat, Objek, Keterangan.** RDF hanya memakai tiga bagian pertama: **S–P–O**.', tampil: 1 },
        { siapa: 'ratna', teks: 'Kalimat pertama: **"Budi kenal Sari."** Subjeknya Budi, predikatnya kenal, objeknya Sari. Di graf, ini jadi satu panah.', tampil: 2, sorot: ['ex:Budi', 'ex:Sari'] },
        { siapa: 'dika', teks: 'Jadi setiap panah = satu kalimat tiga bagian. Ada nama khususnya?' },
        { siapa: 'ratna', teks: 'Ada: **triple** (dibaca *tripel*), karena isinya tiga. Kalimat kedua: **"Sari tinggal di Lontar."**', tampil: 3 },
        { siapa: 'ratna', teks: '"Budi tinggal di Lontar." Perhatikan, simpul **Lontar** dipakai bersama oleh dua triple. Itulah yang membuat triple-triple menyatu menjadi satu graf.', tampil: 4, sorot: ['ex:Lontar'] },
        { siapa: 'kamu', teks: 'Kalau "Budi berumur 34 tahun"? 34 kan bukan orang atau tempat.' },
        { siapa: 'ratna', teks: 'Tetap triple! Objeknya saja yang berupa **nilai**, angka 34. Lihat, nilai digambar sebagai **kotak**, bukan kapsul.', tampil: 5, sorot: ['34'] },
        { siapa: 'ratna', teks: 'Jadi rumusnya: **graf RDF = kumpulan triple**. Tidak ada yang lain. Semua data, sebesar apa pun, hanya tumpukan kalimat tiga bagian.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Anatomi sebuah triple',
      isi: `Sebuah triple selalu punya **tepat tiga** bagian, dengan urutan tetap:

1. **Subjek**: siapa atau apa yang dibicarakan (Budi).
2. **Predikat**: hubungan atau sifat yang dinyatakan (kenal, tinggal di, umur).
3. **Objek**: tujuan hubungan atau nilai sifatnya (Sari, Lontar, 34).

Cara membacanya seperti kalimat biasa: *"subjek predikat objek."* Di graf, subjek adalah pangkal panah, objek adalah ujung panah, dan predikat adalah label pada panah.`,
      kode: { bahasa: 'turtle', teks: `# subjek     predikat      objek
ex:Budi       ex:kenal      ex:Sari .
ex:Sari       ex:tinggalDi  ex:Lontar .
ex:Budi       ex:umur       34 .` },
      poin: [
        'Satu triple = satu fakta = satu panah.',
        'Urutan penting: [[ex:Budi ex:kenal ex:Sari]] berbeda dari [[ex:Sari ex:kenal ex:Budi]].',
        'Simpul yang sama di beberapa triple menyambungkan triple menjadi graf.',
        'Predikat menyatakan hubungan (kenal) atau sifat (umur).',
      ],
    },
    {
      jenis: 'rakit', judul: 'Rakit triple pertamamu',
      instruksi: 'Ubah kalimat di bawah menjadi triple. Pilih satu kepingan dari tiap baris: subjek, predikat, lalu objek.',
      kalimat: 'Budi kenal Sari.',
      subjek: ['ex:Sari', 'ex:Budi', 'ex:kenal'], predikat: ['ex:Budi', 'ex:kenal', 'ex:tinggalDi'], objek: ['ex:Budi', 'ex:Sari', 'ex:kenal'],
      jawaban: ['ex:Budi', 'ex:kenal', 'ex:Sari'],
      penjelasan: 'Budi yang dibicarakan (subjek), "kenal" adalah hubungannya (predikat), dan Sari adalah tujuan hubungannya (objek). Lihat panah di panggung: dari Budi menuju Sari.',
    },
    {
      jenis: 'rakit', judul: 'Hati-hati dengan arah',
      instruksi: 'Kalimat ini membicarakan **Sari**. Perhatikan siapa yang menjadi subjek.',
      kalimat: 'Sari tinggal di Desa Lontar.',
      subjek: ['ex:Lontar', 'ex:Sari', 'ex:Budi'], predikat: ['ex:kenal', 'ex:tinggalDi', 'ex:desa'], objek: ['ex:Sari', 'ex:Lontar', 'ex:tinggalDi'],
      jawaban: ['ex:Sari', 'ex:tinggalDi', 'ex:Lontar'],
      penjelasan: 'Panahnya keluar dari Sari menuju Lontar. Kalau dibalik ([[ex:Lontar ex:tinggalDi ex:Sari]]), artinya jadi "Lontar tinggal di Sari", yang tentu tidak masuk akal.',
    },
    {
      jenis: 'kuis', pertanyaan: 'Berapa triple yang dibutuhkan untuk kalimat: **"Budi kenal Sari dan Tono."**?',
      opsi: ['1 triple', '2 triple', '3 triple', 'Tidak bisa ditulis sebagai triple'],
      jawaban: 1,
      penjelasan: 'Ada dua fakta: Budi kenal Sari, **dan** Budi kenal Tono. Setiap fakta = satu triple, jadi totalnya 2 triple (2 panah keluar dari Budi).',
    },
    {
      jenis: 'rakit', judul: 'Objeknya berupa nilai',
      instruksi: 'Kali ini objeknya bukan orang atau tempat, melainkan **angka**.',
      kalimat: 'Umur Tono 51 tahun.',
      subjek: ['ex:Tono', '51', 'ex:umur'], predikat: ['ex:Tono', 'ex:umur', 'ex:tahun'], objek: ['ex:Tono', '51', 'ex:umur'],
      jawaban: ['ex:Tono', 'ex:umur', '51'],
      penjelasan: 'Objek **51** adalah sebuah *nilai* (di RDF disebut **literal**), sehingga digambar sebagai kotak. Literal akan kita pelajari lebih dalam di pelajaran 4.',
    },
    {
      jenis: 'materi', judul: 'Siapa boleh menempati posisi mana?',
      isi: `Tiga posisi di triple punya aturan masing-masing:

- **Subjek** harus berupa *sesuatu yang punya nama* (IRI) atau blank node. **Tidak boleh berupa nilai.** Kalimat seperti "51 umur Tono" tidak sah.
- **Predikat** selalu berupa *nama hubungan* (IRI), seperti [[ex:kenal]] atau [[ex:umur]].
- **Objek** paling bebas: boleh berupa sesuatu (IRI), nilai (literal: teks, angka, tanggal), atau blank node.

Kenapa nilai tidak boleh jadi subjek? Karena nilai seperti angka 51 tidak "memiliki" sifat. Yang memiliki sifat adalah benda yang dibicarakan, misalnya Tono yang *berumur* 51.`,
      awas: 'Kesalahan paling umum pemula: menulis teks atau angka di posisi subjek. Mesin RDF akan menolak data seperti itu.',
    },
    {
      jenis: 'kuis', pertanyaan: 'Manakah yang **tidak boleh** menjadi subjek sebuah triple?',
      opsi: ['[[ex:Tono]]', '[[ex:DesaLontar]]', 'Angka [[51]]', '[[ex:BukuKopi]]'],
      jawaban: 2,
      penjelasan: 'Literal (nilai) seperti 51 hanya boleh berada di posisi **objek**. Subjek harus IRI atau blank node.',
    },
    {
      jenis: 'cerita',
      dialog: [
        { siapa: 'dika', teks: 'Bu, saya punya pertanyaan nakal. Di desa kita ada **dua** orang bernama Budi: Budi Santoso yang guru dan Budi Harahap yang petani. Kalau saya tulis [[ex:Budi ex:umur 34]], Budi yang mana?' },
        { siapa: 'ratna', teks: 'Pertanyaan bagus, sama sekali tidak nakal! Itu masalah yang **sangat serius** di dunia data. Bayangkan kalau data dua desa digabung, lalu ternyata ada ratusan Budi.' },
        { siapa: 'ratna', teks: 'RDF punya jawabannya: setiap benda diberi **nama unik global** bernama IRI. Itu topik pelajaran berikutnya.' },
      ],
    },
  ],
};

/* ---------------------------------------------------------------- */
const L03: Pelajaran = {
  id: 'rdf-03', judul: 'IRI & Prefiks: Nama yang Unik', menit: 15,
  ringkas: 'Memberi setiap benda nama unik global (IRI) dan menyingkatnya dengan prefiks.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Dua Budi, satu masalah',
      panggung: { jenis: 'tabel', judul: 'warga_gabungan.xlsx', kolom: ['nama', 'pekerjaan', 'desa'], baris: [['Budi', 'Guru', 'Lontar'], ['Budi', 'Petani', 'Sigama'], ['Sari', 'Pedagang', 'Lontar']], sorotBaris: [0, 1] },
      dialog: [
        { siapa: 'ratna', teks: 'Lihat tabel gabungan dari dua desa ini. Ada dua baris bernama "Budi". Kalau ada data lain yang hanya bilang "Budi meminjam buku kopi", Budi yang mana?' },
        { siapa: 'kamu', teks: 'Tidak bisa dipastikan. Harus pakai nomor unik, seperti NIK?' },
        { siapa: 'ratna', teks: 'Ide yang tepat. Tapi NIK hanya unik **di Indonesia**, dan hanya untuk orang. RDF ingin sesuatu yang unik **di seluruh dunia**, untuk **apa saja**: orang, desa, buku, bahkan konsep seperti "kenal".' },
        { siapa: 'dika', teks: 'Unik di seluruh dunia… seperti alamat website?' },
        { siapa: 'ratna', teks: 'Tepat sekali! RDF memakai bentuk yang mirip alamat web, namanya **IRI**. Misalnya Budi sang guru: [[<http://lontar.desa/warga/budi-santoso>]]. Karena domain [[lontar.desa]] milik desa kita, tidak akan ada orang lain yang memakai nama yang sama.' },
      ],
    },
    {
      jenis: 'materi', judul: 'IRI — Internationalized Resource Identifier',
      isi: `**IRI** adalah nama unik global untuk sebuah "sumber daya" (*resource*), yaitu apa saja yang ingin kita bicarakan. Bentuknya mirip URL, dan di Turtle ditulis di antara kurung sudut [[< >]].

Hal-hal penting tentang IRI:

- **Ini nama, bukan halaman web.** IRI tidak harus bisa dibuka di browser. Fungsinya sebagai identitas, seperti nomor induk.
- **Unik karena domainnya.** Siapa pun yang memiliki sebuah domain bisa membuat IRI di bawahnya tanpa takut bentrok dengan orang lain.
- **Dipakai untuk subjek, predikat, dan objek.** Bahkan hubungan "kenal" pun punya IRI, misalnya [[<http://lontar.desa/kenal>]].
- **Bisa dipakai bersama.** Kalau dua lembaga memakai IRI yang sama untuk Kota Medan, data mereka otomatis tersambung. Inilah ide **Linked Data**.

Contoh nyata: di Wikidata, Indonesia memiliki IRI [[http://www.wikidata.org/entity/Q252]]. Siapa pun di dunia yang memakai IRI itu sedang membicarakan negara yang sama.`,
      kode: { bahasa: 'turtle', teks: `<http://lontar.desa/warga/budi-santoso> <http://lontar.desa/kenal> <http://lontar.desa/warga/sari> .
<http://lontar.desa/warga/budi-harahap> <http://lontar.desa/tinggalDi> <http://lontar.desa/desa/sigama> .` },
      awas: 'Menulis IRI lengkap setiap kali sangat melelahkan dan mudah salah ketik. Untungnya ada **prefiks**, yang dibahas sebentar lagi.',
    },
    {
      jenis: 'kuis', pertanyaan: 'Apa tujuan utama memakai IRI sebagai nama benda di RDF?',
      opsi: ['Agar data bisa dibuka di browser', 'Agar setiap benda punya nama yang **unik secara global** dan tidak tertukar', 'Agar data lebih cepat disimpan', 'Karena RDF tidak mendukung huruf biasa'],
      jawaban: 1,
      penjelasan: 'IRI menjamin keunikan global. Itulah yang memungkinkan data dari berbagai sumber digabung tanpa ada "Budi" yang tertukar.',
    },
    {
      jenis: 'walkthrough', bahasa: 'turtle', judul: 'Prefiks: menyingkat IRI panjang',
      pengantar: 'Perhatikan bagaimana satu baris [[@prefix]] membuat penulisan triple jadi jauh lebih pendek. Tekan **Langkah berikut** atau **Putar otomatis**.',
      kode: `@prefix ex: <http://lontar.desa/> .

ex:Budi ex:kenal ex:Sari .
ex:Sari ex:tinggalDi ex:Lontar .
<http://lontar.desa/Tono> ex:kenal ex:Budi .`,
      langkah: [
        { baris: [1], teks: 'Baris 1 **mendeklarasikan prefiks**: mulai sekarang, setiap kali kita menulis [[ex:]], artinya [[<http://lontar.desa/>]]. Baris ini belum menghasilkan triple apa pun; ia hanya "kamus singkatan". Perhatikan titik di akhir baris.' },
        { baris: [3], teks: 'Baris 3: [[ex:Budi]] dibaca mesin sebagai [[<http://lontar.desa/Budi>]], [[ex:kenal]] sebagai [[<http://lontar.desa/kenal>]], dan seterusnya. Triple pertama pun masuk ke graf.' },
        { baris: [4], teks: 'Baris 4: triple kedua. Simpul [[ex:Sari]] sudah ada, jadi panah baru menempel padanya. Graf mulai tersambung.' },
        { baris: [5], teks: 'Baris 5 menulis IRI **lengkap** untuk Tono. Hasilnya **sama persis** dengan menulis [[ex:Tono]]. Prefiks hanya singkatan; mesin selalu bekerja dengan IRI lengkap. Lihat graf: Tono ditampilkan sebagai [[ex:Tono]].' },
      ],
    },
    {
      jenis: 'celah', judul: 'Lengkapi deklarasi prefiks',
      instruksi: 'Isi kepingan yang hilang agar data ini sah. Klik sebuah kepingan untuk mengisi celah yang sedang aktif (berkedip). Setelah semua terisi, graf akan muncul di bawah kode.',
      kode: `@prefix ⟦0⟧ <http://lontar.desa/> ⟦1⟧

⟦2⟧ ex:kenal ex:Sari .`,
      pilihan: ['ex:', 'ex', '.', ';', 'ex:Budi', '"Budi"'],
      jawaban: ['ex:', '.', 'ex:Budi'],
      penjelasan: 'Nama prefiks ditulis **dengan titik dua** ([[ex:]]), deklarasinya ditutup **titik**, dan subjek harus IRI ([[ex:Budi]]), bukan teks ([[\"Budi\"]]).',
    },
    {
      jenis: 'kuis', pertanyaan: 'Dengan deklarasi di bawah, [[desa:Sigama]] adalah singkatan dari…', kode: '@prefix desa: <http://data.sumut.id/desa/> .',
      opsi: ['[[<http://lontar.desa/Sigama>]]', '[[<http://data.sumut.id/desa/Sigama>]]', '[[<desa:Sigama>]]', '[[<http://data.sumut.id/Sigama>]]'],
      jawaban: 1,
      penjelasan: 'Mesin mengganti [[desa:]] dengan IRI yang dideklarasikan, lalu menempelkan bagian setelah titik dua: [[http://data.sumut.id/desa/]] + [[Sigama]].',
    },
    {
      jenis: 'materi', judul: 'Kosakata bersama: prefiks terkenal',
      isi: `Kita tidak harus menciptakan semua nama hubungan sendiri. Komunitas RDF sudah membuat **kosakata (vocabulary)** yang dipakai bersama di seluruh dunia. Memakainya membuat data kita langsung dimengerti orang lain.`,
      poin: [
        '[[rdf:]] → [[http://www.w3.org/1999/02/22-rdf-syntax-ns#]]: inti RDF, misalnya [[rdf:type]] ("adalah sebuah").',
        '[[rdfs:]] → skema dasar, misalnya [[rdfs:label]] (nama tampilan) dan [[rdfs:subClassOf]].',
        '[[xsd:]] → tipe data seperti [[xsd:integer]], [[xsd:date]], dan [[xsd:decimal]].',
        '[[foaf:]] → "Friend of a Friend": [[foaf:Person]], [[foaf:name]], [[foaf:knows]].',
        '[[schema:]] → schema.org, kosakata yang dipakai mesin pencari: [[schema:Book]], [[schema:address]].',
        '[[skos:]] → untuk daftar istilah atau klasifikasi, misalnya kode wilayah atau klasifikasi lapangan usaha.',
      ],
      awas: 'Dalam kursus ini kita banyak memakai prefiks buatan sendiri, [[ex:]] (singkatan dari *example*), supaya fokus pada konsep. Di proyek sungguhan, utamakan kosakata bersama bila ada yang cocok.',
    },
    {
      jenis: 'kuis', pertanyaan: 'Kenapa sebaiknya memakai [[foaf:knows]] daripada membuat [[ex:kenal]] sendiri, bila datamu akan dibagikan ke lembaga lain?',
      opsi: ['Karena [[foaf:knows]] lebih pendek', 'Karena lembaga lain sudah mengenal arti [[foaf:knows]], sehingga data langsung bisa dipahami dan digabung', 'Karena [[ex:kenal]] tidak sah di RDF', 'Karena FOAF wajib dipakai'],
      jawaban: 1,
      penjelasan: '[[ex:kenal]] tetap sah, tapi artinya hanya dipahami kita. Kosakata bersama adalah "bahasa yang sama", sehingga data dari banyak sumber bisa langsung digabung.',
    },
  ],
};

/* ---------------------------------------------------------------- */
const L04: Pelajaran = {
  id: 'rdf-04', judul: 'Literal: Teks, Angka, dan Tanggal', menit: 14,
  ringkas: 'Nilai di RDF: string, angka, boolean, tipe data xsd, dan tag bahasa.',
  langkah: [
    {
      jenis: 'cerita', judul: '"51" atau 51?',
      dialog: [
        { siapa: 'dika', teks: 'Bu, saya mencatat umur Tono sebagai [[\"51\"]] pakai tanda petik. Lalu waktu saya urutkan umur warga, hasilnya aneh: **"9"** muncul setelah **"51"**!' },
        { siapa: 'ratna', teks: 'Karena [[\"51\"]] dengan tanda petik adalah **teks**, bukan angka. Teks diurutkan seperti kamus: karakter "9" lebih besar dari "5", jadi "9" ada di belakang.' },
        { siapa: 'kamu', teks: 'Berarti kita perlu memberi tahu komputer jenis nilainya: teks, angka, atau tanggal?' },
        { siapa: 'ratna', teks: 'Betul. Di RDF, nilai disebut **literal**, dan setiap literal punya **tipe data**. Ayo kita bedah satu per satu.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Jenis-jenis literal',
      isi: `Literal adalah **nilai**: sesuatu yang tidak punya identitas sendiri, hanya isi. Literal hanya boleh berada di posisi **objek**.

- **Teks (string)**: [[\"Budi Santoso\"]], ditulis di antara tanda petik.
- **Teks berbahasa**: [[\"Kopi\"@id]] dan [[\"Coffee\"@en]]. Tag bahasa menandai bahasa teksnya.
- **Bilangan bulat**: [[51]], ditulis tanpa petik, otomatis bertipe [[xsd:integer]].
- **Desimal**: [[1.75]], otomatis bertipe [[xsd:decimal]]. Pemisah desimal memakai **titik**, bukan koma.
- **Boolean**: [[true]] atau [[false]].
- **Bertipe eksplisit**: [[\"2026-12-01\"^^xsd:date]]. Tanda [[^^]] berarti "bertipe".`,
      kode: { bahasa: 'turtle', teks: `@prefix ex:  <http://lontar.desa/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .

ex:Tono ex:nama       "Tono Siregar" ;
        ex:umur       51 ;
        ex:luasKebun  1.75 ;
        ex:aktif      true ;
        ex:lahir      "1975-03-14"^^xsd:date .
ex:Kopi ex:label      "Kopi"@id , "Coffee"@en .` },
      ttl: `@prefix ex: <http://lontar.desa/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
ex:Tono ex:nama "Tono Siregar" ; ex:umur 51 ; ex:luasKebun 1.75 ; ex:aktif true ; ex:lahir "1975-03-14"^^xsd:date .
ex:Kopi ex:label "Kopi"@id , "Coffee"@en .`,
      awas: 'Desimal di Turtle memakai **titik** ([[1.75]]). Kalau ditulis [[1,75]], koma dianggap pemisah objek, jadi artinya dua nilai: 1 dan 75!',
    },
    {
      jenis: 'walkthrough', bahasa: 'turtle', judul: 'Membaca literal satu per satu',
      pengantar: 'Ikuti bagaimana mesin membaca setiap baris dan menentukan tipe setiap nilai.',
      kode: `@prefix ex:  <http://lontar.desa/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
ex:BukuKopi ex:judul "Budidaya Kopi Arabika" .
ex:BukuKopi ex:halaman 212 .
ex:BukuKopi ex:harga 85000.50 .
ex:BukuKopi ex:terbit "2019-06-01"^^xsd:date .
ex:BukuKopi ex:tersedia false .
ex:BukuKopi ex:topik "kopi"@id .`,
      langkah: [
        { baris: [1, 2], teks: 'Dua prefiks: [[ex:]] untuk data kita, [[xsd:]] untuk tipe data standar (XML Schema).' },
        { baris: [3], teks: '[[\"Budidaya Kopi Arabika\"]] memakai tanda petik, jadi bertipe **teks** ([[xsd:string]]). Digambar sebagai kotak, karena literal bukan benda.' },
        { baris: [4], teks: '[[212]] tanpa petik dan tanpa titik, jadi **bilangan bulat** ([[xsd:integer]]). Bisa dijumlahkan dan dibandingkan secara numerik.' },
        { baris: [5], teks: '[[85000.50]] punya titik, jadi **desimal** ([[xsd:decimal]]).' },
        { baris: [6], teks: '[[\"2019-06-01\"^^xsd:date]] adalah teks yang **diberi tipe** tanggal. Formatnya wajib ISO: tahun-bulan-hari. Kini mesin tahu ini tanggal, bukan sekadar teks.' },
        { baris: [7], teks: '[[false]] adalah **boolean** (benar/salah), juga tanpa petik.' },
        { baris: [8], teks: '[[\"kopi\"@id]] adalah teks dengan **tag bahasa** Indonesia. Berguna kalau satu benda punya nama dalam beberapa bahasa.' },
      ],
    },
    {
      jenis: 'kuis', pertanyaan: 'Apa tipe data literal berikut?', kode: '"2026-12-01"^^xsd:date',
      opsi: ['Teks biasa', 'Tanggal ([[xsd:date]])', 'Bilangan bulat', 'IRI'],
      jawaban: 1,
      penjelasan: 'Tanda [[^^]] memberi tipe pada literal. Isinya ditulis dalam petik, sedangkan tipenya ([[xsd:date]]) memberi tahu mesin cara memperlakukan nilai itu.',
    },
    {
      jenis: 'celah', judul: 'Nama dalam dua bahasa',
      instruksi: 'Komoditas kopi perlu diberi label dalam bahasa Indonesia dan Inggris. Isi tag bahasa yang tepat, lalu umurnya dalam tipe yang benar.',
      kode: `@prefix ex: <http://lontar.desa/> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .

ex:Kopi rdfs:label "Kopi"⟦0⟧ , "Coffee"⟦1⟧ .
ex:Tono ex:umur ⟦2⟧ .`,
      pilihan: ['@id', '@en', '@indonesia', '51', '"lima puluh satu"', '@english'],
      jawaban: ['@id', '@en', '51'],
      penjelasan: 'Tag bahasa memakai kode bahasa standar (BCP 47): [[@id]] untuk Indonesia, [[@en]] untuk Inggris. Umur sebaiknya **angka** ([[51]]) supaya bisa dihitung dan dibandingkan.',
    },
    {
      jenis: 'kuis', pertanyaan: 'Data berikut ditulis dua orang petugas. Saat diurutkan dari terkecil, mana yang benar-benar diurutkan **sebagai angka**?', kode: 'ex:A ex:umur "9" .\nex:B ex:umur 51 .',
      opsi: ['Keduanya', 'Hanya ex:A', 'Hanya ex:B: [[51]] adalah angka, sedangkan [[\"9\"]] adalah teks', 'Tidak ada'],
      jawaban: 2,
      penjelasan: '[[\"9\"]] dengan petik adalah teks. Supaya bisa dibandingkan secara numerik, tulis tanpa petik: [[9]]. Kesalahan kecil ini sering bikin hasil analisis kacau.',
    },
  ],
};

export default [L01, L02, L03, L04];
