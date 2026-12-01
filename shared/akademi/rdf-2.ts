/** Kursus RDF — Bab 4–5: menulis Turtle, singkatan ; , a, kelas, blank node. */
import type { Pelajaran } from './tipe.ts';
import { P } from './rdf-1.ts';

/* ---------------------------------------------------------------- */
const L05: Pelajaran = {
  id: 'rdf-05', judul: 'Menulis Turtle Pertamamu', menit: 18,
  ringkas: 'Format Turtle: prefiks, satu pernyataan per kalimat, titik, dan komentar. Langsung praktik.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Saatnya menulis sendiri',
      dialog: [
        { siapa: 'ratna', teks: 'Selama ini kamu sudah melihat potongan-potongan Turtle. Sekarang giliranmu menulis file data sendiri.' },
        { siapa: 'dika', teks: 'Turtle itu singkatan apa, Bu? Kura-kura?' },
        { siapa: 'ratna', teks: '**T**erse **R**DF **T**riple **L**anguage, bahasa ringkas untuk menulis triple RDF. Logonya memang kura-kura. 🐢 Ada format lain seperti RDF/XML, JSON-LD, dan N-Triples, tapi Turtle paling enak dibaca manusia.' },
        { siapa: 'kamu', teks: 'Aturan dasarnya apa saja?' },
        { siapa: 'ratna', teks: 'Lebih sedikit dari yang kamu kira. Ayo kita jalankan sebuah file pelan-pelan, baris demi baris.' },
      ],
    },
    {
      jenis: 'walkthrough', bahasa: 'turtle', judul: 'Anatomi file Turtle',
      pengantar: 'Ini file Turtle lengkap pertama kita. Perhatikan apa yang terjadi pada graf di setiap baris.',
      kode: `# Data warga Desa Lontar — dicatat oleh petugas data
@prefix ex: <http://lontar.desa/> .

ex:Budi ex:kenal ex:Sari .
ex:Sari ex:kenal ex:Tono .

# Umur ditulis sebagai angka
ex:Tono ex:umur 51 .
ex:Tono ex:nama "Tono" .`,
      langkah: [
        { baris: [1], teks: 'Baris yang diawali [[#]] adalah **komentar**: catatan untuk manusia yang diabaikan mesin. Pakai komentar untuk menjelaskan isi file.' },
        { baris: [2], teks: 'Deklarasi prefiks. Biasanya semua [[@prefix]] diletakkan di bagian **paling atas** file.' },
        { baris: [3], teks: 'Baris kosong juga diabaikan. Spasi dan baris kosong bebas dipakai untuk merapikan.' },
        { baris: [4], teks: 'Pernyataan pertama: **subjek predikat objek**, lalu ditutup **titik** [[.]]. Titik berarti "kalimat selesai".' },
        { baris: [5], teks: 'Pernyataan kedua. Simpul [[ex:Sari]] sekarang punya panah masuk (dari Budi) dan panah keluar (ke Tono).' },
        { baris: [7, 8], teks: 'Komentar, lalu triple dengan objek berupa **angka**. Ingat: angka tanpa petik.' },
        { baris: [9], teks: 'Triple dengan objek **teks**. Graf sekarang berisi 4 triple. Seluruh file Turtle hanyalah daftar kalimat seperti ini.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Aturan emas Turtle',
      isi: `Hanya ada beberapa aturan yang harus diingat untuk mulai:

1. Deklarasikan prefiks dulu: [[@prefix ex: <http://...> .]] (perhatikan titik dua pada nama prefiks dan titik di akhir).
2. Setiap pernyataan berbentuk **subjek predikat objek** dan diakhiri **titik**.
3. IRI ditulis lengkap dalam [[< >]] atau disingkat dengan prefiks: [[ex:Budi]].
4. Teks dalam tanda petik, angka tanpa petik.
5. Spasi, tab, dan baris baru bebas dipakai; mesin tidak peduli.
6. [[#]] memulai komentar sampai akhir baris.`,
      awas: 'Galat paling sering: **lupa titik** di akhir pernyataan, dan **memakai prefiks yang belum dideklarasikan**. Untungnya, editor di Tempa akan menunjukkan baris yang salah beserta penjelasannya.',
    },
    {
      jenis: 'latihan', mode: 'turtle', judul: 'Tiga fakta pertama',
      instruksi: `Tuliskan tiga fakta berikut dalam Turtle. Graf di kanan akan tumbuh **langsung** setiap kali kamu mengetik.

1. Budi kenal Sari.
2. Sari kenal Tono.
3. Umur Tono 51 (sebagai angka).

Pakai prefiks [[ex:]] yang sudah disediakan.`,
      awal: `@prefix ex: <http://lontar.desa/> .

# Tulis triple-mu di bawah ini
`,
      solusi: `@prefix ex: <http://lontar.desa/> .

ex:Budi ex:kenal ex:Sari .
ex:Sari ex:kenal ex:Tono .
ex:Tono ex:umur 51 .`,
      cek: [
        { pesan: 'Ada triple [[ex:Budi ex:kenal ex:Sari]]', ada: 'ex:Budi ex:kenal ex:Sari .' },
        { pesan: 'Ada triple [[ex:Sari ex:kenal ex:Tono]]', ada: 'ex:Sari ex:kenal ex:Tono .' },
        { pesan: 'Umur Tono ditulis sebagai **angka** 51', ada: 'ex:Tono ex:umur 51 .' },
      ],
      petunjuk: ['Setiap fakta ditulis dalam satu baris: [[subjek predikat objek .]]', 'Jangan lupa titik di akhir setiap baris.', 'Angka ditulis tanpa tanda petik: [[ex:Tono ex:umur 51 .]]'],
    },
    {
      jenis: 'kuis', pertanyaan: 'File ini **gagal** dibaca. Apa penyebabnya?', kode: `@prefix ex: <http://lontar.desa/> .
ex:Budi ex:kenal ex:Sari
ex:Sari ex:kenal ex:Tono .`,
      opsi: ['Prefiks salah tulis', 'Baris 2 tidak diakhiri titik, sehingga mesin mengira [[ex:Sari]] di baris 3 masih bagian kalimat sebelumnya', 'Tidak boleh ada dua triple tentang Sari', 'Seharusnya memakai tanda petik'],
      jawaban: 1,
      penjelasan: 'Karena baris baru tidak berarti apa-apa bagi Turtle, mesin terus membaca: [[ex:Budi ex:kenal ex:Sari ex:Sari …]]. Ini tidak masuk akal, jadi ia berhenti dan melapor galat. Selalu tutup pernyataan dengan titik.',
    },
    {
      jenis: 'latihan', mode: 'turtle', judul: 'Jadi detektif galat 🔍',
      instruksi: `Dika menulis data ini, tapi ada **tiga kesalahan**. Perbaiki sampai tidak ada kotak merah dan semua pemeriksaan hijau.

Isi yang dimaksud Dika:
- Rini tinggal di Desa Sigama ([[ex:Sigama]]).
- Nama Rini adalah teks "Rini Nasution".
- Rini kenal Agus.`,
      awal: `@prefix ex <http://lontar.desa/> .

ex:Rini ex:tinggalDi ex:Sigama
ex:Rini ex:nama Rini Nasution .
ex:Rini ex:kenal ex:Agus .`,
      solusi: `@prefix ex: <http://lontar.desa/> .

ex:Rini ex:tinggalDi ex:Sigama .
ex:Rini ex:nama "Rini Nasution" .
ex:Rini ex:kenal ex:Agus .`,
      cek: [
        { pesan: 'Rini tinggal di Sigama', ada: 'ex:Rini ex:tinggalDi ex:Sigama .' },
        { pesan: 'Nama Rini berupa teks "Rini Nasution"', ada: 'ex:Rini ex:nama "Rini Nasution" .' },
        { pesan: 'Rini kenal Agus', ada: 'ex:Rini ex:kenal ex:Agus .' },
      ],
      petunjuk: ['Baca pesan galat di kotak merah: ia menunjuk baris dan kolomnya. Perbaiki satu per satu dari atas.', 'Nama prefiks di deklarasi harus diakhiri titik dua: [[ex:]].', 'Teks harus diapit tanda petik, dan setiap pernyataan diakhiri titik.'],
    },
  ],
};

/* ---------------------------------------------------------------- */
const L06: Pelajaran = {
  id: 'rdf-06', judul: 'Singkatan Turtle: titik koma, koma, dan "a"', menit: 16,
  ringkas: 'Menulis banyak fakta tentang satu subjek tanpa mengulang, dan rdf:type disingkat "a".',
  langkah: [
    {
      jenis: 'cerita', judul: 'Dika mulai capek mengetik',
      dialog: [
        { siapa: 'dika', teks: 'Bu, saya sedang mencatat data Budi. Sudah tujuh baris, semuanya diawali [[ex:Budi]]. Jari saya pegal. 😩' },
        { siapa: 'ratna', teks: 'Turtle punya tiga singkatan yang akan membuatmu senang. Pertama **titik koma** [[;]]: "subjeknya sama, lanjut ke predikat berikutnya".' },
        { siapa: 'ratna', teks: 'Kedua, **koma** [[,]]: "subjek dan predikatnya sama, ini objek berikutnya". Ketiga, huruf **[[a]]**, singkatan dari [[rdf:type]] yang artinya "adalah sebuah".' },
        { siapa: 'kamu', teks: 'Mirip tanda baca di kalimat biasa ya: "Budi kenal Sari, Tono; tinggal di Lontar."' },
        { siapa: 'ratna', teks: 'Persis seperti itu. Mari kita lihat bekerja.' },
      ],
    },
    {
      jenis: 'walkthrough', bahasa: 'turtle', judul: 'Satu subjek, banyak fakta',
      pengantar: 'Semua baris berikut membicarakan Budi, tapi [[ex:Budi]] hanya ditulis **sekali**. Perhatikan tanda di akhir setiap baris.',
      kode: `@prefix ex: <http://lontar.desa/> .

ex:Budi a ex:Guru ;
        ex:nama "Budi Santoso" ;
        ex:umur 34 ;
        ex:kenal ex:Sari , ex:Tono , ex:Rini ;
        ex:tinggalDi ex:Lontar .`,
      langkah: [
        { baris: [3], teks: '[[ex:Budi a ex:Guru]] berarti **"Budi adalah seorang Guru"**. [[a]] adalah singkatan dari [[rdf:type]]. Di akhir baris ada [[;]], artinya "masih tentang Budi, lanjut".' },
        { baris: [4], teks: 'Tidak perlu menulis [[ex:Budi]] lagi. Mesin ingat subjeknya masih Budi, jadi [[ex:nama \"Budi Santoso\"]] menjadi triple kedua.' },
        { baris: [5], teks: 'Masih Budi, dengan triple umur.' },
        { baris: [6], teks: 'Di sini ada **koma**: subjek (Budi) **dan** predikat (kenal) sama, objeknya tiga. Satu baris ini menghasilkan **3 triple** sekaligus.' },
        { baris: [7], teks: 'Baris terakhir ditutup **titik**, artinya kalimat tentang Budi selesai. Total: 7 triple dari 5 baris kode.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Tabel singkatan',
      isi: `Ketiga singkatan ini hanya mempersingkat penulisan. Triple yang dihasilkan **persis sama** dengan versi panjang.`,
      kode: { bahasa: 'turtle', teks: `# ---- versi panjang ----
ex:Budi rdf:type ex:Guru .
ex:Budi ex:kenal ex:Sari .
ex:Budi ex:kenal ex:Tono .
ex:Budi ex:umur 34 .

# ---- versi singkat (hasilnya sama) ----
ex:Budi a ex:Guru ;
        ex:kenal ex:Sari , ex:Tono ;
        ex:umur 34 .` },
      poin: [
        '[[;]] (titik koma): subjek sama, **predikat baru**.',
        '[[,]] (koma): subjek **dan** predikat sama, **objek baru**.',
        '[[.]] (titik): kalimat selesai, subjek berikutnya bebas.',
        '[[a]]: singkatan [[rdf:type]], dibaca "adalah sebuah".',
      ],
      awas: 'Huruf [[a]] hanya bermakna [[rdf:type]] bila berada di posisi **predikat**. Ia tidak perlu prefiks.',
    },
    {
      jenis: 'celah', judul: 'Pasang tanda bacanya',
      instruksi: 'Lengkapi tanda baca agar data Sari menghasilkan 4 triple: Sari seorang Pedagang, kenal Budi **dan** Rini, serta berumur 28.',
      kode: `@prefix ex: <http://lontar.desa/> .

ex:Sari ⟦0⟧ ex:Pedagang ⟦1⟧
        ex:kenal ex:Budi ⟦2⟧ ex:Rini ⟦3⟧
        ex:umur 28 ⟦4⟧`,
      pilihan: ['a', ';', ',', '.', ';', 'is'],
      jawaban: ['a', ';', ',', ';', '.'],
      penjelasan: '[[a]] untuk tipe, [[;]] pindah ke predikat berikutnya, [[,]] untuk objek kedua dari predikat yang sama, dan [[.]] menutup kalimat.',
    },
    {
      jenis: 'kuis', pertanyaan: 'Berapa triple yang dihasilkan kode ini?', kode: 'ex:Agus a ex:Petani ;\n        ex:kenal ex:Tono , ex:Rini ;\n        ex:umur 23 .',
      opsi: ['2', '3', '4', '5'],
      jawaban: 2,
      penjelasan: '(1) Agus a Petani, (2) Agus kenal Tono, (3) Agus kenal Rini, (4) Agus umur 23. Koma menambah satu objek, dan titik koma menambah satu predikat.',
    },
    {
      jenis: 'latihan', mode: 'turtle', judul: 'Ringkas data Tono',
      instruksi: `Data Tono di editor ditulis versi panjang (6 baris, semua diawali [[ex:Tono]]). Tulis ulang memakai **[[a]]**, **titik koma**, dan **koma** sehingga [[ex:Tono]] hanya ditulis **sekali**. Isi graf harus tetap sama.`,
      awal: `@prefix ex: <http://lontar.desa/> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .

ex:Tono rdf:type ex:Petani .
ex:Tono ex:nama "Tono" .
ex:Tono ex:umur 51 .
ex:Tono ex:kenal ex:Agus .
ex:Tono ex:kenal ex:Budi .
ex:Tono ex:tinggalDi ex:Sigama .`,
      solusi: `@prefix ex: <http://lontar.desa/> .

ex:Tono a ex:Petani ;
        ex:nama "Tono" ;
        ex:umur 51 ;
        ex:kenal ex:Agus , ex:Budi ;
        ex:tinggalDi ex:Sigama .`,
      cek: [
        { pesan: 'Tono tetap bertipe [[ex:Petani]]', ada: 'ex:Tono a ex:Petani .' },
        { pesan: 'Nama, umur, dan tempat tinggal Tono tetap ada', ada: 'ex:Tono ex:nama "Tono" ; ex:umur 51 ; ex:tinggalDi ex:Sigama .' },
        { pesan: 'Tono kenal Agus dan Budi', ada: 'ex:Tono ex:kenal ex:Agus , ex:Budi .' },
        { pesan: '[[ex:Tono]] hanya ditulis **sekali**', re: '(?<![\\s\\S])(?![\\s\\S]*ex:Tono[\\s\\S]*ex:Tono)[\\s\\S]*ex:Tono' },
        { pesan: 'Memakai [[a]], titik koma, dan koma', re: '(^|\\s)a\\s[\\s\\S]*;[\\s\\S]*,' },
      ],
      petunjuk: ['Mulai dengan [[ex:Tono a ex:Petani ;]], lalu baris berikutnya cukup predikat dan objek.', 'Dua objek untuk [[ex:kenal]] dipisah koma: [[ex:kenal ex:Agus , ex:Budi ;]]', 'Baris terakhir ditutup titik, bukan titik koma.'],
    },
  ],
};

/* ---------------------------------------------------------------- */
const L07: Pelajaran = {
  id: 'rdf-07', judul: 'Kelas: Mengelompokkan Benda', menit: 15,
  ringkas: 'rdf:type dan kelas, konvensi penamaan, serta memodelkan buku dan peminjaman.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Rak-rak di Pustaka Lontar',
      panggung: { jenis: 'graf', ttl: `${P}
ex:Budi a ex:Warga .
ex:Sari a ex:Warga .
ex:BukuKopi a ex:Buku .
ex:BukuSawit a ex:Buku .
ex:Lontar a ex:Desa .
ex:Budi ex:meminjam ex:BukuKopi .
ex:Budi ex:tinggalDi ex:Lontar .` },
      dialog: [
        { siapa: 'ratna', teks: 'Di perpustakaan, buku dikelompokkan ke rak: novel, pertanian, sejarah. Di RDF, kelompok seperti itu disebut **kelas**.', tampil: 1 },
        { siapa: 'ratna', teks: 'Budi dan Sari termasuk kelas [[ex:Warga]]. Kita tulis dengan [[a]]: [[ex:Budi a ex:Warga]].', tampil: 3, sorot: ['ex:Warga'] },
        { siapa: 'ratna', teks: 'Buku kopi dan buku sawit termasuk kelas [[ex:Buku]]. Lontar termasuk kelas [[ex:Desa]].', tampil: 6, sorot: ['ex:Buku', 'ex:Desa'] },
        { siapa: 'dika', teks: 'Jadi kelas itu juga simpul biasa di graf? Saya kira sesuatu yang istimewa.' },
        { siapa: 'ratna', teks: 'Betul, kelas juga simpul biasa dengan IRI sendiri! Itu salah satu keindahan RDF: data dan "skemanya" ditulis dengan cara yang sama, yaitu triple.' },
        { siapa: 'ratna', teks: 'Lalu hubungan antar-benda: Budi meminjam buku kopi, Budi tinggal di Lontar.', tampil: 8 },
        { siapa: 'kamu', teks: 'Sekarang dengan sekali lihat, saya tahu Budi itu warga, yang dipinjam itu buku, dan Lontar itu desa.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Kelas, instans, dan konvensi nama',
      isi: `- **Kelas**: kategori atau jenis, misalnya [[ex:Warga]], [[ex:Buku]], [[ex:Desa]].
- **Instans**: anggota sebuah kelas, misalnya [[ex:Budi]] adalah instans dari [[ex:Warga]].
- Hubungan "adalah sebuah" ditulis [[rdf:type]], atau singkatnya [[a]].
- Satu benda boleh punya **beberapa kelas**: Budi bisa [[ex:Warga]] **dan** [[ex:Guru]].

**Konvensi penamaan** (tidak wajib, tapi dipakai hampir semua orang):
- Kelas memakai **HurufBesarDiAwal** (*PascalCase*): [[ex:PetaniKopi]].
- Predikat memakai **hurufKecilDiAwal** (*camelCase*): [[ex:tinggalDi]], [[ex:tahunTerbit]].
- Instans bebas, biasanya mirip kelas: [[ex:Budi]], [[ex:BukuKopi]].`,
      kode: { bahasa: 'turtle', teks: `ex:Budi a ex:Warga , ex:Guru .        # dua kelas sekaligus
ex:BukuKopi a ex:Buku ;
            ex:judul "Budidaya Kopi Arabika" ;
            ex:tahunTerbit 2019 .` },
    },
    {
      jenis: 'kuis', pertanyaan: 'Menurut konvensi penamaan, manakah yang kemungkinan besar sebuah **kelas**?',
      opsi: ['[[ex:tinggalDi]]', '[[ex:KelompokTani]]', '[[ex:luasKebun]]', '[[ex:kenal]]'],
      jawaban: 1,
      penjelasan: 'Kelas diawali huruf besar ([[ex:KelompokTani]]). Yang diawali huruf kecil biasanya predikat (hubungan atau sifat).',
    },
    {
      jenis: 'latihan', mode: 'turtle', judul: 'Catat sebuah buku dan peminjamnya',
      instruksi: `Pustaka Lontar baru menerima buku. Catat dalam Turtle:

1. [[ex:BukuKopi]] adalah sebuah [[ex:Buku]].
2. Judulnya teks "Budidaya Kopi Arabika", tahun terbitnya angka 2019 (predikat [[ex:judul]] dan [[ex:tahunTerbit]]).
3. [[ex:Rini]] adalah [[ex:Warga]] **dan** [[ex:Petani]].
4. Rini meminjam buku itu ([[ex:meminjam]]).

Gunakan [[a]] dan singkatan [[;]] / [[,]] sebanyak mungkin.`,
      awal: `${P}

`,
      solusi: `${P}

ex:BukuKopi a ex:Buku ;
            ex:judul "Budidaya Kopi Arabika" ;
            ex:tahunTerbit 2019 .
ex:Rini a ex:Warga , ex:Petani ;
        ex:meminjam ex:BukuKopi .`,
      cek: [
        { pesan: 'BukuKopi bertipe [[ex:Buku]]', ada: 'ex:BukuKopi a ex:Buku .' },
        { pesan: 'Judul dan tahun terbit (tahun sebagai angka)', ada: 'ex:BukuKopi ex:judul "Budidaya Kopi Arabika" ; ex:tahunTerbit 2019 .' },
        { pesan: 'Rini adalah Warga dan Petani', ada: 'ex:Rini a ex:Warga , ex:Petani .' },
        { pesan: 'Rini meminjam BukuKopi', ada: 'ex:Rini ex:meminjam ex:BukuKopi .' },
      ],
      petunjuk: ['Mulai dengan [[ex:BukuKopi a ex:Buku ;]]', 'Dua kelas untuk Rini dipisah koma: [[ex:Rini a ex:Warga , ex:Petani ;]]'],
    },
  ],
};

/* ---------------------------------------------------------------- */
const L08: Pelajaran = {
  id: 'rdf-08', judul: 'Blank Node: Benda Tanpa Nama', menit: 14,
  ringkas: 'Mencatat struktur bersarang (misalnya alamat) tanpa harus memberi IRI dengan [ ].',
  langkah: [
    {
      jenis: 'cerita', judul: 'Alamat yang punya banyak bagian',
      dialog: [
        { siapa: 'dika', teks: 'Bu, alamat Budi itu ada RT, RW, dusun, dan desanya. Apa saya harus membuat IRI untuk alamatnya, seperti [[ex:AlamatBudi]]?' },
        { siapa: 'ratna', teks: 'Boleh saja, tapi alamat itu tidak akan pernah kita sebut dari tempat lain. Ia hanya "bagian" dari Budi. Untuk benda seperti ini RDF punya **blank node**: simpul **tanpa nama** (tanpa IRI).' },
        { siapa: 'kamu', teks: 'Simpul tanpa nama? Lalu bagaimana menulisnya?' },
        { siapa: 'ratna', teks: 'Pakai kurung siku [[[ ]]]. Isinya predikat dan objek milik si benda tanpa nama itu. Lihat walkthrough berikut.' },
      ],
    },
    {
      jenis: 'walkthrough', bahasa: 'turtle', judul: 'Kurung siku membuat simpul tanpa nama',
      pengantar: 'Blank node digambar sebagai **lingkaran putus-putus**. Namanya ([[_:b1]]) dibuat otomatis oleh mesin dan hanya berlaku di dalam file ini.',
      kode: `${P}

ex:Budi ex:nama "Budi Santoso" ;
        ex:alamat [
            ex:rt 3 ;
            ex:rw 1 ;
            ex:dusun "Dusun II" ;
            ex:desa ex:Lontar
        ] .`,
      langkah: [
        { baris: [3], teks: 'Triple biasa: nama Budi.' },
        { baris: [4], teks: '[[ex:alamat [ …]]: objeknya bukan IRI, melainkan **simpul baru tanpa nama**. Mesin memberinya nama sementara [[_:b1]].' },
        { baris: [5, 6], teks: 'Semua yang ada di dalam [[[ ]]] adalah sifat **milik blank node itu**, bukan milik Budi: RT 3, RW 1.' },
        { baris: [7, 8], teks: 'Dusun (teks) dan desa (IRI [[ex:Lontar]]). Blank node bisa menunjuk ke simpul bernama.' },
        { baris: [9], teks: 'Kurung ditutup, lalu titik mengakhiri kalimat tentang Budi. Hasilnya: Budi → (alamat tanpa nama) → RT, RW, dusun, desa.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Kapan memakai blank node?',
      isi: `Blank node cocok untuk **struktur pembantu** yang tidak perlu disebut dari luar: alamat, koordinat, rentang waktu, atau pengukuran dengan satuannya.

Ada dua cara menulisnya:
- **Kurung siku** [[[ ex:rt 3 ; ex:rw 1 ]]]: paling umum dan paling rapi.
- **Label** [[_:alamat1]]: berguna bila blank node perlu disebut di beberapa kalimat dalam file yang sama.`,
      kode: { bahasa: 'turtle', teks: `# Dua cara, hasil sama
ex:Budi ex:alamat [ ex:rt 3 ; ex:rw 1 ] .

ex:Budi ex:alamat _:a1 .
_:a1 ex:rt 3 ;
     ex:rw 1 .` },
      awas: 'Kelemahan blank node: karena tidak bernama, ia **tidak bisa dirujuk dari file atau sistem lain**, dan menggabungkan data yang mengandung blank node lebih rumit. Kalau suatu benda penting dan sering dibicarakan (misalnya desa atau kelompok tani), beri dia IRI.',
    },
    {
      jenis: 'latihan', mode: 'turtle', judul: 'Lokasi kebun Tono',
      instruksi: `Catat kebun milik Tono:

- [[ex:Tono ex:punyaKebun ex:KebunTono1]]
- Kebun itu punya **lokasi** ([[ex:lokasi]]) berupa **blank node** dengan lintang [[ex:lat]] 1.52 dan bujur [[ex:lon]] 99.47 (keduanya desimal).
- Luas kebun ([[ex:luasHa]]) 1.75.

Gunakan kurung siku [[[ ]]] untuk lokasinya.`,
      awal: `${P}

ex:Tono ex:punyaKebun ex:KebunTono1 .
`,
      solusi: `${P}

ex:Tono ex:punyaKebun ex:KebunTono1 .
ex:KebunTono1 ex:luasHa 1.75 ;
              ex:lokasi [ ex:lat 1.52 ; ex:lon 99.47 ] .`,
      cek: [
        { pesan: 'Tono punya kebun [[ex:KebunTono1]]', ada: 'ex:Tono ex:punyaKebun ex:KebunTono1 .' },
        { pesan: 'Luas kebun 1.75 ha', ada: 'ex:KebunTono1 ex:luasHa 1.75 .' },
        { pesan: 'Lokasi berupa simpul (blank node) dengan lat 1.52 dan lon 99.47', ada: 'ex:KebunTono1 ex:lokasi [ ex:lat 1.52 ; ex:lon 99.47 ] .' },
        { pesan: 'Memakai kurung siku [[[ ]]]', re: '\\[[^\\]]*ex:lat' },
      ],
      petunjuk: ['Tulis [[ex:KebunTono1 ex:lokasi [ … ] .]]', 'Di dalam kurung siku: [[ex:lat 1.52 ; ex:lon 99.47]]. Desimal memakai titik.'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Manakah yang **paling tidak cocok** dijadikan blank node?',
      opsi: ['Koordinat sebuah kebun', 'Desa Lontar, yang dirujuk oleh ratusan warga dan dataset lain', 'Rincian RT/RW sebuah alamat', 'Rentang tanggal sebuah kegiatan'],
      jawaban: 1,
      penjelasan: 'Desa Lontar adalah benda penting yang dirujuk dari banyak tempat, jadi harus punya IRI tetap. Blank node cocok untuk struktur kecil yang hanya menjadi "bagian" dari benda lain.',
    },
    {
      jenis: 'cerita',
      dialog: [
        { siapa: 'ratna', teks: 'Selamat! Kamu sudah bisa **menulis** graf RDF: triple, IRI, prefiks, literal, singkatan, kelas, dan blank node.' },
        { siapa: 'dika', teks: 'Tapi Bu, pertanyaan Pak Kades belum terjawab juga. Kita baru menyimpan datanya.' },
        { siapa: 'ratna', teks: 'Karena itu bab berikutnya adalah bagian paling seru: **bertanya pada graf** dengan bahasa kueri **SPARQL**. Siapkan kopimu! ☕' },
      ],
    },
  ],
};

export default [L05, L06, L07, L08];
