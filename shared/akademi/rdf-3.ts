/** Kursus RDF — Bab 6: SPARQL dasar (SELECT, join, FILTER, OPTIONAL, ORDER BY/LIMIT/DISTINCT). */
import type { Pelajaran } from './tipe.ts';
import { P } from './rdf-1.ts';

export const Q = 'PREFIX ex: <http://lontar.desa/>';

/** Dataset utama Desa Lontar & Sigama (dipakai banyak latihan). */
export const DESA = `${P}

ex:Budi a ex:Guru ; ex:nama "Budi" ; ex:umur 34 ; ex:tinggalDi ex:Lontar ;
        ex:kenal ex:Sari , ex:Tono ; ex:noHP "0812-1111" .
ex:Sari a ex:Pedagang ; ex:nama "Sari" ; ex:umur 28 ; ex:tinggalDi ex:Lontar ;
        ex:kenal ex:Rini .
ex:Tono a ex:Petani ; ex:nama "Tono" ; ex:umur 51 ; ex:tinggalDi ex:Sigama ;
        ex:kenal ex:Agus .
ex:Rini a ex:Petani ; ex:nama "Rini" ; ex:umur 45 ; ex:tinggalDi ex:Sigama ;
        ex:kenal ex:Agus ; ex:noHP "0813-2222" .
ex:Agus a ex:Petani ; ex:nama "Agus" ; ex:umur 23 ; ex:tinggalDi ex:Lontar .
ex:Dewi a ex:Guru ; ex:nama "Dewi" ; ex:umur 39 ; ex:tinggalDi ex:Sigama ;
        ex:kenal ex:Budi .
ex:Lontar ex:nama "Desa Lontar" .
ex:Sigama ex:nama "Desa Sigama" .`;

export const PUSTAKA = `${P}

ex:B1 a ex:Buku ; ex:judul "Budidaya Kopi Arabika" ; ex:tahun 2019 ; ex:halaman 212 .
ex:B2 a ex:Buku ; ex:judul "Panduan Sawit Rakyat" ; ex:tahun 2015 ; ex:halaman 140 .
ex:B3 a ex:Buku ; ex:judul "Kopi dari Hulu ke Hilir" ; ex:tahun 2022 ; ex:halaman 310 .
ex:B4 a ex:Buku ; ex:judul "Hama Padi dan Cara Mengatasinya" ; ex:tahun 2010 ; ex:halaman 96 .
ex:B5 a ex:Buku ; ex:judul "Kopi Robusta untuk Pemula" ; ex:tahun 2017 ; ex:halaman 128 .`;

/* ---------------------------------------------------------------- */
const L09: Pelajaran = {
  id: 'rdf-09', judul: 'SPARQL: Bertanya pada Graf', menit: 18,
  ringkas: 'Kueri pertama: SELECT, WHERE, variabel, dan ide "pola triple berlubang".',
  langkah: [
    {
      jenis: 'cerita', judul: 'Triple yang berlubang',
      panggung: { jenis: 'graf', ttl: `${P}
ex:Budi ex:kenal ex:Sari , ex:Tono .
ex:Agus ex:kenal ex:Tono .
ex:Dewi ex:kenal ex:Budi .
ex:Sari ex:kenal ex:Rini .` },
      dialog: [
        { siapa: 'ratna', teks: 'Pak Kades bertanya: **"Siapa yang kenal Tono?"** Coba ubah pertanyaan itu menjadi triple.' },
        { siapa: 'kamu', teks: 'Hmm… [[??? ex:kenal ex:Tono]]. Subjeknya yang belum diketahui.' },
        { siapa: 'ratna', teks: 'Tepat! Itulah inti SPARQL: tulis triple, lalu ganti bagian yang ingin dicari dengan **variabel**, yaitu nama yang diawali tanda tanya: [[?orang ex:kenal ex:Tono]].' },
        { siapa: 'dika', teks: 'Lalu mesin mencari semua panah "kenal" yang menuju Tono, dan mengisi [[?orang]] dengan pangkal panahnya?', sorot: ['ex:Tono'] },
        { siapa: 'ratna', teks: 'Ya. Mesin menempelkan pola itu ke seluruh graf seperti mencari potongan puzzle yang pas. Di sini ada dua yang pas: Budi dan Agus.', sorot: ['ex:Budi', 'ex:Agus', 'ex:Tono'] },
        { siapa: 'ratna', teks: 'SPARQL (dibaca *sparkel*) adalah bahasa kueri standar W3C untuk RDF. Kalau SQL untuk tabel, SPARQL untuk graf.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Anatomi kueri SELECT',
      isi: `Kueri SPARQL paling dasar terdiri dari tiga bagian:`,
      kode: { bahasa: 'sparql', teks: `PREFIX ex: <http://lontar.desa/>      # 1. prefiks (TANPA titik di akhir!)

SELECT ?orang                         # 2. kolom yang ingin ditampilkan
WHERE {                               # 3. pola yang dicari
  ?orang ex:kenal ex:Tono .
}` },
      poin: [
        '**PREFIX** sama seperti [[@prefix]] di Turtle, tetapi tanpa [[@]] dan **tanpa titik**.',
        '**SELECT** menyebut variabel yang ingin ditampilkan sebagai kolom. [[SELECT *]] berarti semua variabel.',
        '**WHERE { … }** berisi pola triple. Bagian tetap harus sama persis; variabel boleh apa saja.',
        'Hasilnya berupa **tabel**: satu baris untuk setiap cara pola bisa cocok dengan graf.',
      ],
      awas: 'Perbedaan kecil yang sering menjebak: di Turtle [[@prefix ex: <…> .]] pakai titik, sedangkan di SPARQL [[PREFIX ex: <…>]] **tanpa** titik.',
    },
    {
      jenis: 'walkthrough', bahasa: 'sparql', judul: 'Lihat mesin mencocokkan pola',
      pengantar: 'Perhatikan triple yang **menyala** di graf: itulah triple yang cocok dengan pola. Tabel di bawah graf menunjukkan isi variabel pada setiap langkah.',
      data: `${P}
ex:Budi ex:kenal ex:Sari , ex:Tono .
ex:Agus ex:kenal ex:Tono .
ex:Dewi ex:kenal ex:Budi .
ex:Sari ex:kenal ex:Rini .`,
      kode: `${Q}
SELECT ?orang
WHERE {
  ?orang ex:kenal ex:Tono .
}`,
      catatan: ['Predikat ([[ex:kenal]]) dan objek ([[ex:Tono]]) sudah tetap, jadi hanya panah "kenal" yang menuju Tono yang cocok. Panah Budi → Sari tidak cocok karena objeknya bukan Tono.'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Siapa saja kenalan Budi?',
      instruksi: `Kali ini kebalikannya: Budi sudah diketahui, yang dicari adalah **siapa saja yang dikenal Budi**. Tampilkan satu kolom berisi orang-orang yang dikenal [[ex:Budi]].

Data desa bisa dilihat di tab **Graf** atau **Data Turtle** pada panggung kanan.`,
      data: DESA,
      awal: `${Q}

SELECT ?x
WHERE {
  # tulis polanya di sini
}`,
      solusi: `${Q}
SELECT ?x WHERE { ex:Budi ex:kenal ?x . }`,
      petunjuk: ['Subjeknya tetap ([[ex:Budi]]), predikatnya tetap ([[ex:kenal]]), objeknya yang dicari.', 'Polanya: [[ex:Budi ex:kenal ?x .]]'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Pola mana yang menjawab **"Siapa saja yang tinggal di Sigama?"**',
      opsi: ['[[ex:Sigama ex:tinggalDi ?w .]]', '[[?w ex:tinggalDi ex:Sigama .]]', '[[?w ?p ?o .]]', '[[ex:tinggalDi ?w ex:Sigama .]]'],
      jawaban: 1,
      penjelasan: 'Warga (yang dicari) adalah subjek, [[ex:tinggalDi]] predikatnya, dan Sigama objeknya. Pola pertama terbalik arahnya, sedangkan pola terakhir menaruh predikat di posisi subjek.',
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Daftar semua nama',
      instruksi: `Pak Kades minta **daftar semua nama** yang tercatat. Tampilkan **dua kolom**: benda yang punya nama, dan namanya (predikat [[ex:nama]]).

Satu pola cukup. Kali ini subjek **dan** objeknya sama-sama variabel.`,
      data: DESA,
      awal: `${Q}

SELECT
WHERE {

}`,
      solusi: `${Q}
SELECT ?s ?nama WHERE { ?s ex:nama ?nama . }`,
      petunjuk: ['Pakai dua variabel, misalnya [[?s]] dan [[?nama]], lalu sebutkan keduanya setelah SELECT.', 'Polanya: [[?s ex:nama ?nama .]]. Hasilnya juga mencakup nama desa, dan itu memang benar!'],
    },
  ],
};

/* ---------------------------------------------------------------- */
const L10: Pelajaran = {
  id: 'rdf-10', judul: 'Beberapa Pola = Menyambung (Join)', menit: 18,
  ringkas: 'Variabel yang sama di beberapa pola menyambungkan hasil, seperti menelusuri panah berantai.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Bukan IRI, tapi namanya',
      dialog: [
        { siapa: 'dika', teks: 'Kueri kemarin hasilnya [[ex:Budi]], [[ex:Agus]]. Pak Kades bilang, "Saya mau **nama**nya, bukan kode-kode aneh itu."' },
        { siapa: 'ratna', teks: 'Wajar. Jadi kita butuh dua langkah: (1) cari siapa yang kenal Tono, (2) untuk **orang yang sama**, ambil namanya.' },
        { siapa: 'kamu', teks: 'Berarti dua pola, dan keduanya memakai variabel yang sama?' },
        { siapa: 'ratna', teks: 'Itu kuncinya. Variabel yang **sama** di dua pola harus berisi nilai yang **sama**. Mesin otomatis "menyambung" kedua pola. Di SQL namanya JOIN; di SPARQL cukup pakai nama variabel yang sama.' },
      ],
    },
    {
      jenis: 'walkthrough', bahasa: 'sparql', judul: 'Dua pola bersambung',
      pengantar: 'Perhatikan: setelah pola pertama, [[?w]] sudah terikat. Di pola kedua, mesin hanya mencari nama **untuk nilai ?w itu**. Sari tidak masuk karena tidak lolos pola pertama.',
      data: `${P}
ex:Budi ex:kenal ex:Tono ; ex:nama "Budi" .
ex:Agus ex:kenal ex:Tono ; ex:nama "Agus" .
ex:Sari ex:kenal ex:Rini ; ex:nama "Sari" .
ex:Tono ex:nama "Tono" .`,
      kode: `${Q}
SELECT ?nama
WHERE {
  ?w ex:kenal ex:Tono .
  ?w ex:nama ?nama .
}`,
      catatan: ['Pola pertama mengikat [[?w]] ke orang-orang yang kenal Tono.', 'Untuk setiap baris, [[?w]] sudah punya nilai. Pola kedua menjadi, misalnya, [[ex:Budi ex:nama ?nama]], lalu mesin mencari namanya.'],
    },
    {
      jenis: 'materi', judul: 'Join dengan variabel bersama',
      isi: `Setiap pola dalam WHERE harus **terpenuhi sekaligus** (seperti "DAN"). Variabel yang muncul di beberapa pola menjadi "lem" yang menyambungkan pola-pola itu.

Cara mesin bekerja, langkah demi langkah:
1. Mulai dengan satu baris kosong.
2. Untuk setiap pola, setiap baris yang ada diperluas dengan triple yang cocok. Baris yang tidak menemukan pasangan **dibuang**.
3. Setelah semua pola dicoba, baris yang tersisa adalah hasilnya.

Seperti di Turtle, titik koma juga berlaku di SPARQL untuk subjek yang sama:`,
      kode: { bahasa: 'sparql', teks: `SELECT ?nama ?umur WHERE {
  ?w a ex:Petani ;          # ?w adalah petani
     ex:nama ?nama ;        # … namanya ?nama
     ex:umur ?umur .        # … umurnya ?umur
}` },
      poin: ['Satu variabel = satu nilai yang konsisten di seluruh pola dalam satu baris hasil.', 'Pola yang menelusuri panah berantai (A → B → C) memakai variabel di tengah sebagai penyambung.'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Profil para petani',
      instruksi: `Tampilkan **nama** dan **umur** semua warga yang merupakan [[ex:Petani]]. Hasilnya dua kolom.`,
      data: DESA,
      awal: `${Q}

SELECT ?nama ?umur
WHERE {
  ?w a ex:Petani .
}`,
      solusi: `${Q}
SELECT ?nama ?umur WHERE { ?w a ex:Petani ; ex:nama ?nama ; ex:umur ?umur . }`,
      petunjuk: ['Pola pertama sudah ada. Tambahkan pola untuk nama dan umur dengan subjek yang sama ([[?w]]).', 'Bisa dengan titik koma: [[?w a ex:Petani ; ex:nama ?nama ; ex:umur ?umur .]]'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Teman dari teman Budi',
      instruksi: `Siapa yang dikenal oleh orang-orang yang dikenal Budi? (Teman dari teman.) Tampilkan **nama** mereka.

Telusuri dua panah: [[ex:Budi]] → ?teman → ?temanDariTeman, lalu ambil nama ujungnya.`,
      data: DESA,
      awal: `${Q}

SELECT ?nama
WHERE {
  ex:Budi ex:kenal ?teman .

}`,
      solusi: `${Q}
SELECT ?nama WHERE { ex:Budi ex:kenal ?teman . ?teman ex:kenal ?t2 . ?t2 ex:nama ?nama . }`,
      petunjuk: ['Tambahkan pola [[?teman ex:kenal ?t2 .]] dengan [[?teman]] sebagai penyambung.', 'Terakhir ambil nama: [[?t2 ex:nama ?nama .]]'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Pada kueri ini, mengapa Sari **tidak** muncul di hasil, padahal ia punya nama?', kode: `SELECT ?nama WHERE {
  ?w ex:kenal ex:Tono .
  ?w ex:nama ?nama .
}`,
      opsi: ['Karena nama Sari ditulis dengan huruf kecil', 'Karena Sari tidak kenal Tono, sehingga barisnya gugur di pola pertama', 'Karena SPARQL hanya mengembalikan 2 baris', 'Karena Sari adalah Pedagang'],
      jawaban: 1,
      penjelasan: 'Semua pola harus terpenuhi bersama. Sari tidak punya triple [[ex:kenal ex:Tono]], jadi ia tidak pernah lolos ke pola kedua.',
    },
  ],
};

/* ---------------------------------------------------------------- */
const L11: Pelajaran = {
  id: 'rdf-11', judul: 'FILTER: Menyaring Hasil', menit: 18,
  ringkas: 'Menyaring baris dengan perbandingan, logika, dan fungsi teks.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Program pelatihan untuk petani senior',
      dialog: [
        { siapa: 'ratna', teks: 'Dinas Pertanian membuka pelatihan untuk warga **berumur di atas 40 tahun**. Pak Kades minta daftarnya.' },
        { siapa: 'dika', teks: 'Pola triple kan hanya mencocokkan nilai yang **sama persis**. Bagaimana menulis "lebih dari 40"?' },
        { siapa: 'ratna', teks: 'Untuk itu ada **FILTER**: syarat tambahan yang diuji pada setiap baris hasil. Baris yang tidak memenuhi syarat dibuang.' },
      ],
    },
    {
      jenis: 'walkthrough', bahasa: 'sparql', judul: 'FILTER bekerja setelah pola',
      pengantar: 'Pola mengumpulkan semua warga beserta umurnya. Baru setelah itu **FILTER** menyaring baris satu per satu.',
      data: `${P}
ex:Budi ex:nama "Budi" ; ex:umur 34 .
ex:Tono ex:nama "Tono" ; ex:umur 51 .
ex:Rini ex:nama "Rini" ; ex:umur 45 .
ex:Agus ex:nama "Agus" ; ex:umur 23 .`,
      kode: `${Q}
SELECT ?nama ?umur
WHERE {
  ?w ex:nama ?nama ;
     ex:umur ?umur .
  FILTER(?umur > 40)
}`,
    },
    {
      jenis: 'materi', judul: 'Isi kotak peralatan FILTER',
      isi: `FILTER berisi **ekspresi** yang bernilai benar atau salah. Beberapa yang paling sering dipakai:`,
      poin: [
        'Perbandingan: [[=  !=  <  >  <=  >=]], misalnya [[FILTER(?umur >= 17)]].',
        'Logika: [[&&]] (dan), [[||]] (atau), [[!]] (bukan), misalnya [[FILTER(?umur > 20 && ?umur < 40)]].',
        'Teks: [[CONTAINS(?judul, \"Kopi\")]], [[STRSTARTS]], [[STRENDS]], [[LCASE]], [[UCASE]].',
        'Pola teks: [[REGEX(?judul, \"^kopi\", \"i\")]]; [[\"i\"]] berarti tidak membedakan huruf besar/kecil.',
        'Daftar: [[FILTER(?desa IN (ex:Lontar, ex:Sigama))]].',
        'Tipe: [[isIRI(?x)]], [[isLiteral(?x)]], [[LANG(?label) = \"id\"]], [[STR(?x)]] untuk mengubah ke teks.',
      ],
      awas: 'Ingat pelajaran literal: [[FILTER(?umur > 40)]] hanya bekerja benar bila umur disimpan sebagai **angka**. Kalau disimpan sebagai teks [[\"45\"]], perbandingannya jadi perbandingan teks dan hasilnya bisa menyesatkan.',
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Warga muda',
      instruksi: `Untuk program Karang Taruna, tampilkan **nama** dan **umur** warga yang umurnya **di bawah 30** tahun.`,
      data: DESA,
      awal: `${Q}

SELECT ?nama ?umur
WHERE {
  ?w ex:nama ?nama ;
     ex:umur ?umur .
}`,
      solusi: `${Q}
SELECT ?nama ?umur WHERE { ?w ex:nama ?nama ; ex:umur ?umur . FILTER(?umur < 30) }`,
      wajib: [{ re: 'FILTER', pesan: 'Memakai **FILTER**' }],
      petunjuk: ['Tambahkan baris FILTER di dalam kurung kurawal, setelah pola.', '[[FILTER(?umur < 30)]]'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Cari buku tentang kopi',
      instruksi: `Ini katalog Pustaka Lontar. Tampilkan **judul** dan **tahun** semua buku yang judulnya **mengandung kata "Kopi"**.`,
      data: PUSTAKA,
      awal: `${Q}

SELECT ?judul ?tahun
WHERE {
  ?b a ex:Buku ;
     ex:judul ?judul ;
     ex:tahun ?tahun .
}`,
      solusi: `${Q}
SELECT ?judul ?tahun WHERE { ?b a ex:Buku ; ex:judul ?judul ; ex:tahun ?tahun . FILTER(CONTAINS(?judul, "Kopi")) }`,
      wajib: [{ re: 'FILTER', pesan: 'Memakai **FILTER**' }],
      petunjuk: ['Fungsi [[CONTAINS(teks, \"kata\")]] bernilai benar bila teks mengandung kata itu.', '[[FILTER(CONTAINS(?judul, \"Kopi\"))]]'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Buku terbitan baru yang tebal',
      instruksi: `Tampilkan **judul** buku yang terbit **tahun 2017 atau sesudahnya** **dan** tebalnya **lebih dari 150 halaman**.`,
      data: PUSTAKA,
      awal: `${Q}

SELECT ?judul
WHERE {
  ?b ex:judul ?judul ;
     ex:tahun ?tahun ;
     ex:halaman ?hal .

}`,
      solusi: `${Q}
SELECT ?judul WHERE { ?b ex:judul ?judul ; ex:tahun ?tahun ; ex:halaman ?hal . FILTER(?tahun >= 2017 && ?hal > 150) }`,
      petunjuk: ['Gabungkan dua syarat dengan [[&&]].', '[[FILTER(?tahun >= 2017 && ?hal > 150)]]'],
    },
    {
      jenis: 'kuis', pertanyaan: 'FILTER mana yang memilih warga berumur **antara 25 dan 40** (termasuk 25 dan 40)?',
      opsi: ['[[FILTER(?umur > 25 || ?umur < 40)]]', '[[FILTER(?umur >= 25 && ?umur <= 40)]]', '[[FILTER(25 < ?umur < 40)]]', '[[FILTER(?umur = 25..40)]]'],
      jawaban: 1,
      penjelasan: 'Dua syarat yang harus benar **bersamaan** digabung dengan [[&&]], dan "termasuk" berarti memakai [[>=]] dan [[<=]]. Pilihan pertama memakai [[||]] (atau), sehingga semua umur lolos.',
    },
  ],
};

/* ---------------------------------------------------------------- */
const L12: Pelajaran = {
  id: 'rdf-12', judul: 'OPTIONAL: Data yang Belum Lengkap', menit: 16,
  ringkas: 'Menampilkan data walau sebagian informasi tidak ada, dan memahami asumsi dunia terbuka.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Nomor HP yang hilang',
      dialog: [
        { siapa: 'dika', teks: 'Bu, saya membuat daftar warga beserta nomor HP-nya. Tapi dari enam warga, yang muncul cuma **dua**! Empat orang hilang!' },
        { siapa: 'ratna', teks: 'Karena hanya Budi dan Rini yang nomor HP-nya tercatat. Pola [[?w ex:noHP ?hp]] **wajib** terpenuhi, jadi warga tanpa nomor HP dibuang.' },
        { siapa: 'kamu', teks: 'Padahal kita tetap mau semua warga tampil. Kalau nomornya ada, ditampilkan; kalau tidak, kosong saja.' },
        { siapa: 'ratna', teks: 'Untuk itulah ada **OPTIONAL**: "coba cocokkan pola ini; kalau tidak ketemu, jangan buang barisnya".' },
      ],
    },
    {
      jenis: 'walkthrough', bahasa: 'sparql', judul: 'OPTIONAL tidak membuang baris',
      pengantar: 'Lihat langkah OPTIONAL: jumlah baris **tidak berkurang**. Warga tanpa nomor HP tetap ada, dengan kolom [[?hp]] kosong (—).',
      data: `${P}
ex:Budi ex:nama "Budi" ; ex:noHP "0812-1111" .
ex:Sari ex:nama "Sari" .
ex:Tono ex:nama "Tono" .
ex:Rini ex:nama "Rini" ; ex:noHP "0813-2222" .`,
      kode: `${Q}
SELECT ?nama ?hp
WHERE {
  ?w ex:nama ?nama .
  OPTIONAL { ?w ex:noHP ?hp . }
}`,
    },
    {
      jenis: 'materi', judul: 'Asumsi dunia terbuka',
      isi: `Dalam RDF, **tidak tercatat ≠ tidak ada**. Kalau graf tidak berisi nomor HP Sari, artinya **kita belum tahu** nomornya, bukan Sari tidak punya HP. Prinsip ini disebut **Open World Assumption** (asumsi dunia terbuka).

Ini berbeda dari database relasional yang biasanya memakai asumsi dunia tertutup (data yang tidak ada dianggap salah atau tidak ada).

Karena data RDF sering tidak lengkap dan berasal dari banyak sumber, **OPTIONAL** sangat sering dipakai. Untuk mencari yang "belum tercatat", gabungkan OPTIONAL dengan [[!BOUND(?x)]], atau pakai [[FILTER NOT EXISTS { … }]]:`,
      kode: { bahasa: 'sparql', teks: `# Cara 1: OPTIONAL + BOUND
SELECT ?nama WHERE {
  ?w ex:nama ?nama .
  OPTIONAL { ?w ex:noHP ?hp . }
  FILTER(!BOUND(?hp))
}

# Cara 2: FILTER NOT EXISTS
SELECT ?nama WHERE {
  ?w ex:nama ?nama .
  FILTER NOT EXISTS { ?w ex:noHP ?hp . }
}` },
      poin: ['[[BOUND(?x)]] bernilai benar bila [[?x]] terisi.', 'Satu blok OPTIONAL boleh berisi beberapa pola; semuanya harus cocok bersama agar kolomnya terisi.'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Buku telepon desa',
      instruksi: `Tampilkan **nama** semua warga yang punya umur (supaya nama desa tidak ikut) beserta **nomor HP**-nya **bila ada**. Semua 6 warga harus tampil.`,
      data: DESA,
      awal: `${Q}

SELECT ?nama ?hp
WHERE {
  ?w ex:nama ?nama ;
     ex:umur ?umur ;
     ex:noHP ?hp .
}`,
      solusi: `${Q}
SELECT ?nama ?hp WHERE { ?w ex:nama ?nama ; ex:umur ?umur . OPTIONAL { ?w ex:noHP ?hp } }`,
      wajib: [{ re: 'OPTIONAL', pesan: 'Memakai **OPTIONAL**' }],
      petunjuk: ['Pindahkan pola nomor HP ke dalam [[OPTIONAL { … }]].', 'Ganti [[;]] sebelum [[ex:noHP]] dengan [[.]], lalu tulis [[OPTIONAL { ?w ex:noHP ?hp . }]].'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Siapa yang belum tercatat nomornya?',
      instruksi: `Petugas akan mendatangi warga yang **nomor HP-nya belum tercatat**. Tampilkan **nama** mereka (hanya warga yang punya umur).`,
      data: DESA,
      awal: `${Q}

SELECT ?nama
WHERE {
  ?w ex:nama ?nama ;
     ex:umur ?umur .
}`,
      solusi: `${Q}
SELECT ?nama WHERE { ?w ex:nama ?nama ; ex:umur ?umur . FILTER NOT EXISTS { ?w ex:noHP ?hp } }`,
      petunjuk: ['Pakai OPTIONAL lalu [[FILTER(!BOUND(?hp))]], atau langsung [[FILTER NOT EXISTS { ?w ex:noHP ?hp }]].'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Graf tidak berisi triple tentang nomor HP Agus. Menurut asumsi dunia terbuka, kesimpulan yang benar adalah…',
      opsi: ['Agus pasti tidak punya HP', 'Kita belum tahu apakah Agus punya HP', 'Data Agus rusak', 'Agus harus dihapus dari graf'],
      jawaban: 1,
      penjelasan: 'Tidak tercatat berarti **belum diketahui**. Itu sebabnya OPTIONAL dan pola "cari yang belum tercatat" sangat berguna untuk melengkapi data.',
    },
  ],
};

/* ---------------------------------------------------------------- */
const L13: Pelajaran = {
  id: 'rdf-13', judul: 'Mengurutkan & Merapikan Hasil', menit: 14,
  ringkas: 'ORDER BY, LIMIT, OFFSET, dan DISTINCT.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Tiga warga tertua',
      dialog: [
        { siapa: 'ratna', teks: 'Untuk acara HUT desa, Pak Kades ingin memberi penghargaan kepada **tiga warga tertua**.' },
        { siapa: 'dika', teks: 'Berarti diurutkan dari umur terbesar, lalu diambil tiga teratas.' },
        { siapa: 'ratna', teks: 'Persis. **ORDER BY DESC(?umur)** untuk mengurutkan dari besar ke kecil, lalu **LIMIT 3** untuk mengambil tiga baris pertama.' },
      ],
    },
    {
      jenis: 'walkthrough', bahasa: 'sparql', judul: 'Urutkan, lalu potong',
      pengantar: 'Perhatikan urutan kerjanya: pola dulu, lalu **diurutkan**, baru **dipotong**. Kalau dipotong dulu, hasilnya bisa salah!',
      data: `${P}
ex:Budi ex:nama "Budi" ; ex:umur 34 .
ex:Tono ex:nama "Tono" ; ex:umur 51 .
ex:Rini ex:nama "Rini" ; ex:umur 45 .
ex:Agus ex:nama "Agus" ; ex:umur 23 .
ex:Dewi ex:nama "Dewi" ; ex:umur 39 .`,
      kode: `${Q}
SELECT ?nama ?umur
WHERE {
  ?w ex:nama ?nama ;
     ex:umur ?umur .
}
ORDER BY DESC(?umur)
LIMIT 3`,
    },
    {
      jenis: 'materi', judul: 'Pengubah hasil (solution modifiers)',
      isi: `Bagian-bagian ini ditulis **setelah** kurung kurawal WHERE:`,
      poin: [
        '[[ORDER BY ?x]] mengurutkan naik (kecil → besar, A → Z). [[ORDER BY DESC(?x)]] mengurutkan turun.',
        'Boleh beberapa kunci urut: [[ORDER BY ?desa DESC(?umur)]].',
        '[[LIMIT n]] mengambil paling banyak n baris.',
        '[[OFFSET n]] melewati n baris pertama, berguna untuk halaman 2, 3, dan seterusnya.',
        '[[SELECT DISTINCT]] membuang baris kembar.',
      ],
      kode: { bahasa: 'sparql', teks: `SELECT DISTINCT ?desa WHERE {
  ?w ex:tinggalDi ?desa .
}
ORDER BY ?desa` },
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Tiga warga tertua', urut: true,
      instruksi: `Tampilkan **nama** dan **umur** tiga warga tertua, **diurutkan dari yang paling tua**.`,
      data: DESA,
      awal: `${Q}

SELECT ?nama ?umur
WHERE {
  ?w ex:nama ?nama ;
     ex:umur ?umur .
}
`,
      solusi: `${Q}
SELECT ?nama ?umur WHERE { ?w ex:nama ?nama ; ex:umur ?umur . } ORDER BY DESC(?umur) LIMIT 3`,
      petunjuk: ['Setelah kurung kurawal, tulis [[ORDER BY DESC(?umur)]].', 'Lalu [[LIMIT 3]].'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Desa mana saja yang tercatat?',
      instruksi: `Tampilkan **daftar desa** tempat warga tinggal (predikat [[ex:tinggalDi]]), **tanpa duplikat**. Hasilnya satu kolom.`,
      data: DESA,
      awal: `${Q}

SELECT ?desa
WHERE {
  ?w ex:tinggalDi ?desa .
}`,
      solusi: `${Q}
SELECT DISTINCT ?desa WHERE { ?w ex:tinggalDi ?desa . }`,
      wajib: [{ re: 'DISTINCT', pesan: 'Memakai **DISTINCT**' }],
      petunjuk: ['Tanpa DISTINCT, setiap warga menghasilkan satu baris, sehingga desa yang sama muncul berkali-kali.', 'Tulis [[SELECT DISTINCT ?desa]].'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Daftar warga diurutkan berdasarkan nama, dan setiap halaman menampilkan 10 baris. Bagaimana mengambil **halaman ke-3**?',
      opsi: ['[[LIMIT 3]]', '[[LIMIT 10 OFFSET 20]]', '[[LIMIT 30]]', '[[OFFSET 3]]'],
      jawaban: 1,
      penjelasan: 'Halaman 1 = baris 1–10, halaman 2 = baris 11–20, halaman 3 = baris 21–30. Jadi lewati 20 baris ([[OFFSET 20]]) lalu ambil 10 ([[LIMIT 10]]).',
    },
  ],
};

export default [L09, L10, L11, L12, L13];
